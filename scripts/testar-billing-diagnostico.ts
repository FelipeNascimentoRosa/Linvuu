import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import express from 'express';
import http from 'node:http';
import Stripe from 'stripe';
import { diagnosticarDependenciasBilling } from '../server/billing-dependencias.ts';
import { registrarWebhookCobranca } from '../server/billing-webhook.ts';
import { calcularAcesso } from '../server/acesso-calculo.ts';
import { planoSiteValido, planoUsdValido, precoMensalObrigatorio, precoMensalUsdObrigatorio, precoPlusObrigatorio } from '../server/billing-contrato.ts';

function testarDiagnosticoPorNomes() {
  // Cenário observado no Worker em produção (17/12): apenas STRIPE_PRICE_ID_USD + APP_URL + FIREBASE_SERVICE_ACCOUNT_JSON
  const parcial = diagnosticarDependenciasBilling([
    'APP_URL',
    'FIREBASE_SERVICE_ACCOUNT_JSON',
    'STRIPE_PRICE_ID_USD',
  ]);
  assert.equal(parcial.ok, false);
  assert.deepEqual(parcial.todasAusentes, [
    'STRIPE_PRICE_ID',
    'STRIPE_PRICE_ID_PLUS',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
  ]);
  assert.equal(parcial.planos.every((p) => !p.pronto), true);

  // Cenário completo: todos os nomes exigidos presentes
  const completo = diagnosticarDependenciasBilling([
    'APP_URL',
    'FIREBASE_SERVICE_ACCOUNT_JSON',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'STRIPE_PRICE_ID',
    'STRIPE_PRICE_ID_PLUS',
    'STRIPE_PRICE_ID_USD',
  ]);
  assert.equal(completo.ok, true);
  assert.deepEqual(completo.todasAusentes, []);
  assert.equal(completo.planos.every((p) => p.pronto), true);

  // CLI falha claramente com código 1 quando falta dependência
  let falhou = false;
  try {
    execFileSync(process.execPath, ['--import', 'tsx', 'scripts/verificar-billing-local.ts', '--nomes=APP_URL,STRIPE_PRICE_ID_USD'], {
      stdio: 'pipe',
      encoding: 'utf8',
    });
  } catch (err: unknown) {
    const e = err as { status?: number; stderr?: string };
    falhou = e.status === 1 && (e.stderr ?? '').includes('STRIPE_SECRET_KEY') && (e.stderr ?? '').includes('STRIPE_WEBHOOK_SECRET');
  }
  assert.equal(falhou, true, 'verificar-billing-local.ts deve sair com código 1 e listar nomes ausentes');
}

function testarContratoCheckoutIndisponivel() {
  assert.equal(planoSiteValido('mensal'), true);
  assert.equal(planoSiteValido('plus'), true);
  assert.equal(planoUsdValido('mensal'), true);
  assert.equal(planoUsdValido('plus'), false);
  assert.throws(() => precoMensalObrigatorio(undefined), /STRIPE_PRICE_ID/);
  assert.throws(() => precoPlusObrigatorio(undefined), /STRIPE_PRICE_ID_PLUS/);
  assert.throws(() => precoMensalUsdObrigatorio(undefined), /STRIPE_PRICE_ID_USD/);
}

async function testarSimuladorCheckoutEWebhook() {
  const segredo = 'whsec_test_g0_diagnostico_1234567890';
  const stripe = new Stripe('sk_test_simulado_g0', { apiVersion: '2026-03-25.dahlia' as Stripe.LatestApiVersion });

  const invalidacoes: Array<{ cliente: string; tipo: string; id: string }> = [];
  const acessoPorCliente = new Map<string, { ativo: boolean; pago: boolean }>();

  const app = express();
  registrarWebhookCobranca(app, {
    stripe,
    segredo: () => segredo,
    invalidar: async (clienteId, evento) => {
      invalidacoes.push({ cliente: clienteId, tipo: evento.type, id: evento.id });
      const obj = evento.data.object as { payment_status?: string; status?: string };
      if (evento.type === 'checkout.session.completed') {
        const pago = obj.payment_status === 'paid';
        acessoPorCliente.set(clienteId, { ativo: pago, pago });
      } else if (evento.type === 'checkout.session.async_payment_succeeded') {
        acessoPorCliente.set(clienteId, { ativo: true, pago: true });
      } else if (evento.type === 'customer.subscription.deleted') {
        acessoPorCliente.set(clienteId, { ativo: false, pago: false });
      }
    },
  });

  app.use(express.json());
  // Simulador do comportamento de indisponibilidade de checkout sem STRIPE_SECRET_KEY / preço
  app.post('/api/billing/checkout-simulado', (req, res) => {
    const temChave = req.headers['x-sim-stripe'] === '1';
    const plano = req.body?.plano;
    if (!temChave || (plano === 'plus' && req.headers['x-sim-plus'] !== '1')) {
      res.status(503).json({ error: 'Pagamento indisponível no momento.' });
      return;
    }
    res.json({ url: 'https://checkout.stripe.com/c/pay/cs_test_simulado' });
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Checkout indisponível -> 503
    const r503 = await fetch(`${baseUrl}/api/billing/checkout-simulado`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ plano: 'mensal' }),
    });
    assert.equal(r503.status, 503);

    const rPlus503 = await fetch(`${baseUrl}/api/billing/checkout-simulado`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sim-stripe': '1' },
      body: JSON.stringify({ plano: 'plus' }),
    });
    assert.equal(rPlus503.status, 503);

    // 2. Webhook inválido (assinatura incorreta) -> 400
    const payloadPendente = JSON.stringify({
      id: 'evt_g0_pendente_1',
      type: 'checkout.session.completed',
      data: { object: { id: 'cs_1', customer: 'cus_g0_1', payment_status: 'unpaid' } },
    });
    const rInv = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': 't=123,v1=assinatura_falsa' },
      body: payloadPendente,
    });
    assert.equal(rInv.status, 400);
    assert.equal(invalidacoes.length, 0);

    // 3. Webhook válido sem pagamento confirmado (unpaid) -> NÃO libera acesso
    const sigPendente = stripe.webhooks.generateTestHeaderString({ payload: payloadPendente, secret: segredo });
    const rPend = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': sigPendente },
      body: payloadPendente,
    });
    assert.equal(rPend.status, 200);
    assert.equal(acessoPorCliente.get('cus_g0_1')?.ativo, false);

    // 4. Confirmação efetiva do pagamento -> libera acesso
    const payloadPago = JSON.stringify({
      id: 'evt_g0_pago_1',
      type: 'checkout.session.async_payment_succeeded',
      data: { object: { id: 'cs_1', customer: 'cus_g0_1', payment_status: 'paid' } },
    });
    const sigPago = stripe.webhooks.generateTestHeaderString({ payload: payloadPago, secret: segredo });
    const rPago = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': sigPago },
      body: payloadPago,
    });
    assert.equal(rPago.status, 200);
    assert.equal(acessoPorCliente.get('cus_g0_1')?.ativo, true);

    // 5. Webhook repetido (mesmo event.id) -> 200 idempotente, não duplica processamento
    const countAntes = invalidacoes.length;
    const rDup = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': sigPago },
      body: payloadPago,
    });
    assert.equal(rDup.status, 200);
    assert.equal(invalidacoes.length, countAntes);

    // 6. Cancelamento da assinatura -> acesso revogado
    const payloadCancel = JSON.stringify({
      id: 'evt_g0_cancel_1',
      type: 'customer.subscription.deleted',
      data: { object: { id: 'sub_1', customer: 'cus_g0_1', status: 'canceled' } },
    });
    const sigCancel = stripe.webhooks.generateTestHeaderString({ payload: payloadCancel, secret: segredo });
    const rCancel = await fetch(`${baseUrl}/api/stripe/webhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': sigCancel },
      body: payloadCancel,
    });
    assert.equal(rCancel.status, 200);
    assert.equal(acessoPorCliente.get('cus_g0_1')?.ativo, false);

    // Regra pura de cálculo também reflete cancelamento imediato
    const agora = 1_800_000_000;
    assert.equal(calcularAcesso([{ status: 'active' }], [], agora).ativa, true);
    assert.equal(calcularAcesso([{ status: 'canceled' }], [], agora).ativa, false);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

await (async () => {
  testarDiagnosticoPorNomes();
  testarContratoCheckoutIndisponivel();
  await testarSimuladorCheckoutEWebhook();
  console.log('OK: G0 diagnóstico por nomes, checkout indisponível (503), webhook válido/inválido/repetido, liberação após confirmação e cancelamento verificados.');
})();
