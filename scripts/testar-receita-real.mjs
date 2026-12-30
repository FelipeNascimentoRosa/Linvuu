// node --experimental-test-module-mocks --import tsx scripts/testar-receita-real.mjs
// Prova ponta-a-ponta dos Passos 1, 2, 3 e 4 contra os handlers REAIS de server/billing.ts + G1 (AUDIO_BUCKET).
import { mock } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { ReadableStream } from 'node:stream/web';
import express from 'express';
import Stripe from 'stripe';

const WEBHOOK_SECRET = 'whsec_test_receita_real_123456';
Object.assign(process.env, {
  NODE_ENV: 'production',
  FIREBASE_PROJECT_ID: 'demo-local',
  STRIPE_SECRET_KEY: 'sk_test_receita_real',
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_PRICE_ID: 'price_BRmensalReal1',
  STRIPE_PRICE_ID_PLUS: 'price_BRplusReal1',
  STRIPE_PRICE_ID_USD: 'price_USmensalReal1',
});

const realStripe = new Stripe('sk_test_receita_real');
let ultimoCheckoutParams = null;
let chamadasCheckoutCreate = 0;
let sessaoRetorno = null;

const registrosPorUid = new Map();
const pagamentosPorCustomer = new Map();
const assinaturasPorCustomer = new Map();
const conversoesEnviadas = [];

const stripeMock = {
  webhooks: realStripe.webhooks,
  customers: {
    search: async ({ query }) => {
      const uid = query.split("'")[3] ?? 'desconhecido';
      return { data: [{ id: `cus_${uid}`, metadata: { uid } }] };
    },
    retrieve: async (id) => ({ id, metadata: { uid: id.replace(/^cus_/, '') } }),
    create: async ({ metadata }) => ({ id: `cus_${metadata?.uid ?? 'novo'}` }),
  },
  charges: { retrieve: async (id) => ({ id, customer: 'cus_u_fluxo_completo', payment_intent: 'pi_sub_1' }) },
  invoicePayments: { list: async () => ({ has_more: false, data: [{ invoice: 'in_sub_1' }] }) },
  invoices: { retrieve: async (id) => ({ id, customer: 'cus_u_fluxo_completo', parent: { subscription_details: { subscription: 'sub_1' } } }) },
  subscriptions: {
    list: async ({ customer }) => ({ data: assinaturasPorCustomer.get(customer) ?? [] }),
    retrieve: async (id) => ({ id, customer: 'cus_u_fluxo_completo', status: 'active' }),
    cancel: async (subId) => {
      for (const lista of assinaturasPorCustomer.values()) {
        for (const s of lista) if (s.id === subId) s.status = 'canceled';
      }
      return { id: subId, status: 'canceled' };
    },
  },
  checkout: {
    sessions: {
      retrieve: async () => sessaoRetorno,
      list: ({ customer, payment_intent }) => {
        if (payment_intent) {
          const achadas = [...pagamentosPorCustomer.values()].flat().filter((s) => s.payment_intent?.id === payment_intent);
          return { data: achadas };
        }
        return { autoPagingToArray: async () => pagamentosPorCustomer.get(customer ?? '') ?? [] };
      },
      create: async (params) => {
        chamadasCheckoutCreate += 1;
        ultimoCheckoutParams = params;
        return { id: `cs_test_${chamadasCheckoutCreate}`, url: `https://checkout.stripe.test/pay/${chamadasCheckoutCreate}` };
      },
    },
  },
  billingPortal: {
    sessions: {
      create: async (params) => ({ url: `https://billing.stripe.test/portal?return=${encodeURIComponent(params.return_url)}` }),
    },
  },
};

mock.module('stripe', { defaultExport: class { constructor() { return stripeMock; } } });
const substituir = (mod, namedExports) => mock.module(mod, { namedExports });
const recibos = new Set();
substituir('../server/webhook-recibos.ts', { recibosWebhook: {
  reservar: async id => recibos.has(id) ? { estado: 'concluido' } : { estado: 'processar', dono: id },
  concluir: async id => { recibos.add(id); }, liberar: async () => {},
} });
substituir('firebase-admin/auth', { getAuth: () => ({ verifyIdToken: async (tok) => ({ uid: tok, email: `${tok}@linvuu.test` }) }) });
substituir('../server/firebase-admin.ts', { firebaseAdmin: () => ({}), projetoFirebase: 'demo-local' });
substituir('../server/play.ts', { consultarPlay: async () => null, playConfigurado: () => false });
substituir('../server/funil.ts', { registrarFunil: async () => {} });
substituir('../server/conversoes.ts', {
  validarMedicao: (m) => (m && typeof m === 'object' ? { ...m } : {}),
  enviarCompra: async (id) => { conversoesEnviadas.push(id); return 1; },
});
substituir('../server/acesso.ts', {
  lerRegistro: async (uid) => registrosPorUid.get(uid) ?? null,
  gravarRegistro: async (uid, dados) => {
    registrosPorUid.set(uid, { ...(registrosPorUid.get(uid) ?? {}), ...dados });
  },
  acessoDoRegistro: (r) => (r?.acesso?.ativa ? r.acesso : null),
  reservarConversao: async (id) => !conversoesEnviadas.includes(id),
  liberarConversao: async () => {},
});

const { configurarCloudflare } = await import('../server/cf-fs.ts');
const mp3PagoV2 = new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x10, 0x20, 0x30, 0x40, 0x50, 0x60]);
let leiturasAudioBucket = 0;

import livrosPdf from '../server/licencas-pdf.json' with { type: 'json' };
let leiturasPdf = 0;
const consultarPdf = uid => httpReq('linvuu.com.br', '/api/livros/ru/pdf', { uid, headers: { range: 'bytes=0-4' } });
configurarCloudflare({
  LIVROS_BUCKET: {
    get: async (key, { range }) => {
      leiturasPdf++;
      const livro = livrosPdf.find(l => l.key === key);
      assert.ok(livro && ['ru', 'br'].includes(livro.id));
      assert.deepEqual(range, { offset: 0, length: 5 });
      return { size: livro.bytes, range, body: new ReadableStream({ start(c) { c.enqueue(Buffer.from('%PDF-')); c.close(); } }) };
    },
  },
  CONTENT_BUCKET: {
    head: async (k) => (k === 'server/conteudo/gramatica-ru.html' ? { size: 42 } : null),
    get: async (k) => {
      if (/^content\/idiomas\/ru\/(en\/)?dia-009\.json$/.test(k)) {
        return { text: async () => JSON.stringify({ idioma: 'ru', explicacaoEm: k.includes('/en/') ? 'en' : 'pt', dia: 9 }) };
      }
      if (k !== 'server/conteudo/gramatica-ru.html') return null;
      const html = '<html><body><h1>Gramatica Russa</h1></body></html>';
      return {
        text: async () => html,
        size: html.length,
        body: new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(html)); c.close(); } }),
      };
    },
  },
  AUDIO_BUCKET: {
    head: async (k) => {
      leiturasAudioBucket += 1;
      return k === 'audio-privado-v2/en/0a1b2c3d.mp3' ? { size: mp3PagoV2.byteLength, httpEtag: '"v2-en"' } : null;
    },
    get: async (k, opts) => {
      leiturasAudioBucket += 1;
      if (k !== 'audio-privado-v2/en/0a1b2c3d.mp3') return null;
      const offset = opts?.range?.offset ?? 0;
      const length = opts?.range?.length ?? (mp3PagoV2.byteLength - offset);
      const fatia = mp3PagoV2.slice(offset, offset + length);
      return {
        text: async () => '',
        size: mp3PagoV2.byteLength,
        httpEtag: '"v2-en"',
        range: opts?.range ? { offset, length } : undefined,
        body: new ReadableStream({ start(c) { c.enqueue(fatia); c.close(); } }),
      };
    },
  },
}, { files: {}, dirs: {} });

const { registrarCobranca, registrarNotificacoesCobranca, registrarLivroProtegido } = await import('../server/billing.ts');
const { diagnosticarDependenciasBilling } = await import('../server/billing-dependencias.ts');

const app = express();
registrarNotificacoesCobranca(app);
app.use(express.json());
registrarCobranca(app, (req) => `https://${req.hostname}`);
registrarLivroProtegido(app);

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const port = server.address().port;

async function httpReq(host, rota, opts = {}) {
  const rawBody = opts.body !== undefined ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined;
  const headers = {
    host,
    ...(rawBody !== undefined ? { 'content-type': 'application/json' } : {}),
    ...(opts.uid ? { authorization: `Bearer ${opts.uid}` } : {}),
    ...(opts.headers ?? {}),
  };
  const req = request({ hostname: '127.0.0.1', port, path: rota, method: opts.method ?? (rawBody ? 'POST' : 'GET'), headers });
  if (rawBody !== undefined) req.end(rawBody);
  else req.end();
  const [res] = await once(req, 'response');
  const chunks = [];
  for await (const c of res) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  const buf = Buffer.concat(chunks);
  const ct = res.headers['content-type'] ?? '';
  return {
    status: res.statusCode ?? 0,
    headers: res.headers,
    buf,
    json: ct.includes('json') ? JSON.parse(buf.toString('utf8')) : null,
    text: buf.toString('utf8'),
  };
}

try {
  // Passo 1: Chave de API presente + sem segredo de webhook => 503 sem chamar SDK
  const webhookSalvo = process.env.STRIPE_WEBHOOK_SECRET;
  delete process.env.STRIPE_WEBHOOK_SECRET;
  const chamadasAntes = chamadasCheckoutCreate;
  const rSemWebhook = await httpReq('linvuu.com.br', '/api/billing/checkout', { uid: 'u_passo1', body: { plano: 'mensal' } });
  assert.equal(rSemWebhook.status, 503, 'Sem STRIPE_WEBHOOK_SECRET deve bloquear checkout com 503');
  assert.equal(chamadasCheckoutCreate, chamadasAntes, 'Não pode chamar stripe.checkout.sessions.create sem webhook secret');
  process.env.STRIPE_WEBHOOK_SECRET = webhookSalvo;

  for (const caso of [
    { env: 'STRIPE_PRICE_ID', host: 'linvuu.com.br', plano: 'mensal' },
    { env: 'STRIPE_PRICE_ID_PLUS', host: 'linvuu.com.br', plano: 'plus' },
    { env: 'STRIPE_PRICE_ID_USD', host: 'linvuu.com', plano: 'mensal' },
  ]) {
    const prev = process.env[caso.env];
    delete process.env[caso.env];
    const r = await httpReq(caso.host, '/api/billing/checkout', { uid: 'u_passo1_preco', body: { plano: caso.plano } });
    assert.equal(r.status, 503, `Ausência de ${caso.env} em ${caso.host} (${caso.plano}) deve retornar 503`);
    assert.equal(chamadasCheckoutCreate, chamadasAntes);
    process.env[caso.env] = prev;
  }

  const diag1712 = diagnosticarDependenciasBilling(['APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON', 'STRIPE_PRICE_ID', 'STRIPE_PRICE_ID_PLUS', 'STRIPE_PRICE_ID_USD']);
  assert.deepEqual(diag1712.todasAusentes, ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET']);

  // Passo 2: Parâmetros efetivos enviados ao SDK + proteção contra campos livres + FUNDADORES
  const planosEsperados = [
    { host: 'linvuu.com.br', plano: 'mensal', mode: 'subscription', price: 'price_BRmensalReal1', locale: 'pt-BR', promo: true },
    { host: 'linvuu.com.br', plano: 'plus', mode: 'subscription', price: 'price_BRplusReal1', locale: 'pt-BR', promo: false },
    { host: 'linvuu.com.br', plano: 'anual', mode: 'payment', currency: 'brl', amount: 59880, locale: 'pt-BR', promo: false, methods: ['card', 'boleto'] },
    { host: 'linvuu.com.br', plano: 'anual-pix', mode: 'payment', currency: 'brl', amount: 50000, locale: 'pt-BR', promo: false, methods: ['pix'] },
    { host: 'linvuu.com', plano: 'mensal', mode: 'subscription', price: 'price_USmensalReal1', locale: 'en', promo: false },
    { host: 'linvuu.com', plano: 'anual', mode: 'payment', currency: 'usd', amount: 14900, locale: 'en', promo: false },
  ];

  for (const esp of planosEsperados) {
    const uid = `u_p2_${esp.host}_${esp.plano}`;
    const r = await httpReq(esp.host, '/api/billing/checkout', {
      uid,
      body: { plano: esp.plano, unit_amount: 1, price: 'price_hack', currency: 'eur', uid: 'uid_hack', ativa: true, via: 'assinatura', origin: 'https://evil.example' },
    });
    assert.equal(r.status, 200, `${esp.host} ${esp.plano} deve abrir checkout`);
    assert.equal(ultimoCheckoutParams.mode, esp.mode);
    assert.equal(ultimoCheckoutParams.locale, esp.locale);
    assert.equal(ultimoCheckoutParams.client_reference_id, uid);
    assert.equal(ultimoCheckoutParams.metadata.uid, uid);
    assert.equal(ultimoCheckoutParams.metadata.site, `https://${esp.host}`);
    assert.equal(ultimoCheckoutParams.success_url, `https://${esp.host}/assinatura?ok=1&session_id={CHECKOUT_SESSION_ID}`);
    assert.equal(ultimoCheckoutParams.cancel_url, `https://${esp.host}/assinatura${esp.host==='linvuu.com'?'?cancelled=1&plano='+ultimoCheckoutParams.metadata.plano:''}`);
    assert.equal(ultimoCheckoutParams.allow_promotion_codes, esp.promo);
    const li = ultimoCheckoutParams.line_items[0];
    if (esp.price) assert.equal(li.price, esp.price);
    if (esp.amount) {
      assert.equal(li.price_data.unit_amount, esp.amount);
      assert.equal(li.price_data.currency, esp.currency);
    }
    if (esp.methods) assert.deepEqual(ultimoCheckoutParams.allowed_payment_method_types, esp.methods);
    if (esp.plano === 'anual' && esp.host === 'linvuu.com.br') {
      assert.equal(ultimoCheckoutParams.payment_method_options.card.installments.enabled, true);
    }
  }

  // Passo 3 e 4: Webhook local + persistência por UID + G1 AUDIO_BUCKET + livro
  const uidAluno = 'u_fluxo_completo';
  const cusAluno = `cus_${uidAluno}`;
  const uidSegundaConta = 'u_segunda_conta';
  const audioUrl = '/api/audio/en/0a1b2c3d.mp3';

  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, false);
  for (const host of ['linvuu.com.br', 'linvuu.com']) {
    assert.equal((await httpReq(host, '/api/aula/ru/9')).status, 401);
    assert.equal((await httpReq(host, '/api/aula/ru/9', { uid: uidAluno })).status, 403);
  }
  const leiturasAntes = leiturasAudioBucket;
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno })).status, 403);
  assert.equal(leiturasAudioBucket, leiturasAntes);
  assert.equal((await httpReq('linvuu.com.br', '/api/livros/gramatica-ru', { uid: uidAluno })).status, 402);
  assert.equal((await consultarPdf(uidAluno)).status, 402);

  async function mandarWebhook(eventoObj, assinaturaFalsa = false) {
    const payload = JSON.stringify(eventoObj);
    const sig = assinaturaFalsa ? 't=123,v1=000000' : realStripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET });
    return httpReq('linvuu.com.br', '/api/stripe/webhook', { method: 'POST', body: payload, headers: { 'stripe-signature': sig } });
  }

  assert.equal((await mandarWebhook({ id: 'evt_bad', type: 'checkout.session.completed', data: { object: { customer: cusAluno } } }, true)).status, 400);

  for(const type of ['checkout.session.async_payment_failed','checkout.session.expired','invoice.payment_failed']){
    const id='evt_'+type.replaceAll('.','_');
    const result=await mandarWebhook({id,type,data:{object:{id:'cs_'+id,customer:cusAluno,payment_status:'unpaid',paid:false}}});
    assert.equal(result.status,200,type);
    assert.equal((await httpReq('linvuu.com','/api/aula/ru/9',{uid:uidAluno})).status,403,type);
  }
  const agoraSec = Math.floor(Date.now() / 1000);
  pagamentosPorCustomer.set(cusAluno, [{ id: 'cs_pix_1', mode: 'payment', created: agoraSec - 30, payment_status: 'unpaid', metadata: { plano: 'anual-pix', uid: uidAluno } }]);
  assert.equal((await mandarWebhook({ id: 'evt_pix_pend', type: 'checkout.session.completed', data: { object: { id: 'cs_pix_1', customer: cusAluno, payment_status: 'unpaid' } } })).status, 200);
  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, false);
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno })).status, 403);

  pagamentosPorCustomer.get(cusAluno)[0].payment_status = 'paid';
  pagamentosPorCustomer.get(cusAluno)[0].payment_intent = { id: 'pi_pix_1', latest_charge: { created: agoraSec, amount: 50000, amount_refunded: 0, refunded: false, disputed: false } };
  assert.equal((await mandarWebhook({ id: 'evt_pix_ok', type: 'checkout.session.async_payment_succeeded', data: { object: { id: 'cs_pix_1', customer: cusAluno, payment_status: 'paid', payment_intent: 'pi_pix_1' } } })).status, 200);

  assert.equal(conversoesEnviadas.length, 1);
  const convAntes = conversoesEnviadas.length;
  assert.equal((await mandarWebhook({ id: 'evt_pix_ok', type: 'checkout.session.async_payment_succeeded', data: { object: { id: 'cs_pix_1', customer: cusAluno, payment_status: 'paid', payment_intent: 'pi_pix_1' } } })).status, 200);
  assert.equal(conversoesEnviadas.length, convAntes);

  assert.equal(registrosPorUid.get(uidAluno)?.acesso?.ativa, true);
  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, true);
  const rAudio200 = await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno });
  assert.equal(rAudio200.status, 200);
  assert.match(String(rAudio200.headers['content-type']), /^audio\/mpeg/);
  assert.equal(rAudio200.headers['cache-control'], 'private, no-store');
  assert.deepEqual(new Uint8Array(rAudio200.buf), mp3PagoV2);

  const rAudio206 = await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno, headers: { Range: 'bytes=2-5' } });
  assert.equal(rAudio206.status, 206);
  assert.equal(rAudio206.headers['content-range'], 'bytes 2-5/10');
  assert.deepEqual(new Uint8Array(rAudio206.buf), mp3PagoV2.slice(2, 6));

  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno, headers: { Range: 'bytes=99-120' } })).status, 416);
  assert.equal((await httpReq('linvuu.com.br', '/api/livros/gramatica-ru', { uid: uidAluno })).status, 200);
  assert.equal((await consultarPdf(uidAluno)).status, 206);
  for (const host of ['linvuu.com.br', 'linvuu.com']) {
    sessaoRetorno = { customer: cusAluno, client_reference_id: uidAluno, payment_status: 'paid', currency: host.endsWith('.br') ? 'brl' : 'usd', metadata: { site: `https://${host}`, plano: 'anual' } };
    const rota = '/api/billing/confirmacao?session_id=cs_test_retorno';
    assert.equal((await httpReq(host, rota)).status, 401);
    assert.equal((await httpReq(host, rota, { uid: uidSegundaConta })).status, 404);
    assert.equal((await httpReq(host, rota, { uid: uidAluno })).json.pago, true);
    assert.equal((await httpReq(host, rota, { uid: uidAluno })).json.ativa, true);
    const outro = host.endsWith('.br') ? 'linvuu.com' : 'linvuu.com.br';
    assert.equal((await httpReq(outro, rota, { uid: uidAluno })).status, 404);
    sessaoRetorno.payment_status = 'unpaid';
    assert.equal((await httpReq(host, rota, { uid: uidAluno })).json.pago, false);
    assert.equal((await httpReq(host, rota, { uid: uidAluno })).json.ativa, false);
  }
  for (const host of ['linvuu.com.br', 'linvuu.com']) {
    const aula = await httpReq(host, '/api/aula/ru/9', { uid: uidAluno });
    assert.equal(aula.status, 200);
    assert.equal(aula.json.explicacaoEm, host.endsWith('.br') ? 'pt' : 'en');
    assert.equal(aula.headers['cache-control'], 'private, no-store');
  }
  assert.equal((await httpReq('linvuu.com', '/api/livros/br/pdf', { uid: uidAluno, headers: { range: 'bytes=0-4' } })).status, 206);
  assert.equal((await httpReq('linvuu.com', audioUrl, { uid: uidAluno, headers: { range: 'bytes=0-4' } })).status, 206);

  const leiturasAntesConta2 = leiturasAudioBucket;
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidSegundaConta })).status, 403);
  assert.equal(leiturasAudioBucket, leiturasAntesConta2);
  assert.equal((await httpReq('linvuu.com.br', '/api/livros/gramatica-ru', { uid: uidSegundaConta })).status, 402);
  assert.equal((await consultarPdf(uidSegundaConta)).status, 402);

  // Estorno revoga acesso, áudio e livro
  pagamentosPorCustomer.get(cusAluno)[0].payment_intent.latest_charge.refunded = true;
  pagamentosPorCustomer.get(cusAluno)[0].payment_intent.latest_charge.amount_refunded = 50000;
  // Outro Worker já processou o estorno. Este processo ainda tem acesso em memória;
  // uma requisição de áudio deve observar o registro novo sem visitar /status.
  registrosPorUid.set(uidAluno, { ...registrosPorUid.get(uidAluno),
    acesso: { ativa: false, via: null, status: null, ate: null, cancelaEm: null } });
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno })).status, 403, 'revogação em outro Worker invalida memória local');
  assert.equal((await mandarWebhook({ id: 'evt_refund', type: 'charge.refunded', data: { object: { id: 'ch_1', customer: cusAluno, payment_intent: 'pi_pix_1', amount: 50000, amount_refunded: 50000, refunded: true } } })).status, 200);
  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, false);
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno })).status, 403);
  assert.equal((await httpReq('linvuu.com.br', '/api/livros/gramatica-ru', { uid: uidAluno })).status, 402);
  assert.equal((await consultarPdf(uidAluno)).status, 402);

  assert.equal(leiturasPdf, 2);
  for (const host of ['linvuu.com.br', 'linvuu.com']) {
    assert.equal((await httpReq(host, '/api/aula/ru/9', { uid: uidAluno })).status, 403);
  }
  assert.equal((await httpReq('linvuu.com', '/api/livros/br/pdf', { uid: uidAluno })).status, 402);
  assert.equal((await httpReq('linvuu.com', audioUrl, { uid: uidAluno })).status, 403);
  // Confirmação atrasada após estorno não deve reabrir o acesso.
  const statusAluno = async () => (await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa;
  assert.equal((await mandarWebhook({ id: 'evt_pix_tardio', type: 'checkout.session.async_payment_succeeded',
    data: { object: { id: 'cs_pix_1', customer: cusAluno, payment_status: 'paid', payment_intent: 'pi_pix_1' } } })).status, 200);
  assert.equal(await statusAluno(), false);
  assert.equal((await httpReq('linvuu.com.br', audioUrl, { uid: uidAluno })).status, 403);

  // Cancelamento seguido por evento antigo de ativação.
  const assinatura = (id, type, status) => mandarWebhook({ id, type, data: { object: { id: 'sub_cancel', customer: cusAluno, status } } });
  assinaturasPorCustomer.set(cusAluno, [{ id: 'sub_cancel', status: 'active' }]);
  assert.equal((await assinatura('evt_ativa', 'customer.subscription.created', 'active')).status, 200);
  assert.equal(await statusAluno(), true);
  assinaturasPorCustomer.set(cusAluno, [{ id: 'sub_cancel', status: 'canceled' }]);
  assert.equal((await assinatura('evt_cancel', 'customer.subscription.deleted', 'canceled')).status, 200);
  assert.equal(await statusAluno(), false);
  assert.equal((await assinatura('evt_atrasado', 'customer.subscription.updated', 'active')).status, 200);
  assert.equal(await statusAluno(), false);

  // Assinatura mensal ativa -> disputa -> revogação
  assinaturasPorCustomer.set(cusAluno, [{ id: 'sub_1', status: 'active' }]);
  assert.equal((await mandarWebhook({ id: 'evt_sub_ok', type: 'customer.subscription.created', data: { object: { id: 'sub_1', customer: cusAluno, status: 'active' } } })).status, 200);
  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, true);
  assert.equal((await mandarWebhook({ id: 'evt_sub_disputa', type: 'charge.dispute.created', data: { object: { id: 'dp_1', charge: 'ch_sub_1' } } })).status, 200);
  assert.equal((await httpReq('linvuu.com.br', '/api/billing/status', { uid: uidAluno })).json.ativa, false);

  console.log('OK: handlers de cobrança e acesso com dependências simuladas.');
} finally {
  server.close();
}
