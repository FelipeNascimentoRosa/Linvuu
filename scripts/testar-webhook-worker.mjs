// Executa o mesmo adaptador HTTP de produção no workerd local. Nunca faz deploy.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import Stripe from 'stripe';
const raiz = process.cwd();
const config = path.join(raiz, '.wrangler', 'webhook-qa.json');
fs.mkdirSync(path.dirname(config), { recursive: true });
fs.writeFileSync(config, JSON.stringify({ name: 'linvuu-webhook-qa-local', main: path.join(raiz, 'scripts/fixtures/worker-webhook.ts'), compatibility_date: '2026-12-15', compatibility_flags: ['nodejs_compat'], workers_dev: false }));
const p = spawn('npx', ['--no-install', 'wrangler', 'dev', '--local', '--config', `"${config}"`, '--port', '8792'], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, shell: true });
let logs = '';
p.stdout.on('data', d => { logs += d; }); p.stderr.on('data', d => { logs += d; });
const base = 'http://127.0.0.1:8792';
const stripe = new Stripe('sk_test_fixture_local');
async function enviar(body, assinatura) {
  return fetch(base + '/api/stripe/webhook', { signal: AbortSignal.timeout(15_000), method: 'POST', headers: {
    'Content-Type': 'application/json', 'Stripe-Signature': assinatura ?? stripe.webhooks.generateTestHeaderString({ payload: body, secret: 'whsec_fixture_local' }),
  }, body });
}
try {
  let pronto = false;
  for (let i = 0; i < 90; i++) {
    if (p.exitCode !== null) break;
    try { if ((await fetch(base + '/estado', { signal: AbortSignal.timeout(1000) })).ok) { pronto = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  assert(pronto, 'workerd local deve iniciar');
  const corpo = '{\n  "id": "evt_bruto", "type":"checkout.session.completed", "data":{"object":{"customer":"cus_teste","metadata":{"texto":"ação 日本"}}}\n}';
  const assinatura = stripe.webhooks.generateTestHeaderString({ payload: corpo, secret: 'whsec_fixture_local' });
  assert.equal((await enviar(corpo + ' ', assinatura)).status, 400, 'bytes alterados rejeitados');
  const respostas = await Promise.all([enviar(corpo), enviar(corpo)]);
  assert.deepEqual(respostas.map(r => r.status).sort(), [200, 503], 'concorrência não confirma processamento ainda em andamento');
  assert.equal((await enviar(corpo)).status, 200);
  assert.deepEqual(await (await fetch(base + '/estado')).json(), { chamadas: 1, concluidos: 1 });
  const falha = JSON.stringify({ id: 'evt_falha', type: 'invoice.paid', data: { object: { customer: 'cus_falha' } } });
  assert.equal((await enviar(falha)).status, 500);
  assert.equal((await enviar(falha)).status, 500);
  assert.deepEqual(await (await fetch(base + '/estado')).json(), { chamadas: 3, concluidos: 1 });
  console.log('OK: workerd/httpServerHandler preserva bytes UTF-8; assinatura, concorrência, reentrega e falha durável. Sem Stripe externo.');
} catch (e) {
  fs.writeFileSync(path.join(raiz, '.wrangler', 'webhook-qa.log'), logs);
  throw e;
} finally {
  if (process.platform === 'win32') {
    const matar = spawn('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    await new Promise(r => matar.once('exit', r));
  } else p.kill();
}
