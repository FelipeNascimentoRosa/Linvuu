import assert from 'node:assert/strict';
import { once } from 'node:events';
import { get } from 'node:http';
import express from 'express';

Object.assign(process.env, { NODE_ENV: 'production', FIREBASE_PROJECT_ID: 'demo-local', STRIPE_SECRET_KEY: 'local' });
const { configurarCloudflare, cfR2Get } = await import('../server/cf-fs.ts');
const arquivos = new Map();
const chamadas = [];
const bucket = {
  async head(k) { chamadas.push('HEAD ' + k); return arquivos.has(k) ? { size: 1 } : null; },
  async get(k) {
    chamadas.push('GET ' + k);
    const v = arquivos.get(k);
    return v === undefined ? null : { text: async () => v };
  },
};
const { readFileSync } = await import('node:fs');
const hot = JSON.parse(readFileSync('server/cf-hot-content.json', 'utf8'));
assert.ok(hot.dirs['content/idiomas'].includes('fr'));
assert.ok(!Object.keys(hot.files).some(k => k.startsWith('content/idiomas/')));
configurarCloudflare({ CONTENT_BUCKET: bucket, AUDIO_BUCKET: bucket }, hot);
const { registrarCobranca } = await import('../server/billing.ts');
const app = express();
registrarCobranca(app, req => 'https://' + req.hostname);
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const pt = 'linvuu.com.br', en = 'linvuu.com';
async function verificar(host, path, status, esperadas, valor) {
  chamadas.length = 0;
  const res = await new Promise((resolve, reject) => get({
    hostname: '127.0.0.1', port: server.address().port, headers: { host }, path,
  }, resolve).on('error', reject));
  let texto = '';
  for await (const parte of res) texto += parte;
  console.log(host, path, res.statusCode, chamadas.length, chamadas.map(x => x.split(' ')[0]).join('+'));
  assert.equal(res.statusCode, status);
  if (valor) {
    assert.equal(JSON.parse(texto).valor, valor);
    assert.match(res.headers['cache-control'], /private, no-store/);
  }
  if (path.includes('gramatica')) assert.equal(JSON.parse(texto).topicos.length, 1);
  assert.deepEqual(chamadas, esperadas);
}
try {
  const base = 'content/idiomas/en/dia-001.json', trad = 'content/idiomas/fr/en/dia-001.json';
  const br = 'content/idiomas/br/dia-001.json', gram = 'content/gramatica/fr.en.json';
  for (const k of [base, trad, br, 'content/idiomas/en/dia-009.json']) arquivos.set(k, JSON.stringify({ valor: k }));
  arquivos.set(gram, JSON.stringify({ categorias: [], topicos: [1,9].map(dia => ({ dia, explicacaoEm: 'en' })) }));
  await verificar(pt, '/api/aula/en/1', 200, ['GET '+base], base);
  await verificar(pt, '/api/aula/en/1', 200, [], base);
  await verificar(en, '/api/aula/fr/1', 200, ['GET '+trad], trad);
  await verificar(en, '/api/aula/br/1', 200, ['GET '+br], br);
  await verificar(en, '/api/gramatica/fr', 200, ['GET '+gram]);
  await verificar(pt, '/api/aula/en/9', 401, []);
  await verificar(en, '/api/aula/en/1', 404, []);
  await verificar(en, '/api/aula/it/248', 404, []);
  await verificar(pt, '/api/aula/br/1', 404, []);
} finally {
  server.close();
}

const agora = Date.now;
let tempo = agora();
Date.now = () => tempo;
try {
  configurarCloudflare({ CONTENT_BUCKET: bucket });
  assert.equal(await cfR2Get('novo'), null);
  arquivos.set('novo', 'v1');
  assert.equal(await cfR2Get('novo'), null);
  tempo += 30_001;
  assert.equal(await cfR2Get('novo'), 'v1');
  arquivos.set('novo', 'v2');
  tempo += 900_001;
  assert.equal(await cfR2Get('novo'), 'v2');
  for (let i = 0; i < 255; i++) await cfR2Get('ausente-'+i);
  await cfR2Get('novo');
  await cfR2Get('extra');
  chamadas.length = 0;
  await cfR2Get('novo');
  await cfR2Get('ausente-0');
  assert.deepEqual(chamadas, ['GET ausente-0']);
  arquivos.set('grande', 'x'.repeat(4194304));
  chamadas.length = 0;
  await cfR2Get('grande');
  await cfR2Get('grande');
  assert.deepEqual(chamadas, ['GET grande','GET grande']);
  configurarCloudflare({ CONTENT_BUCKET: bucket });
  arquivos.set('novo', 'v3');
  assert.equal(await cfR2Get('novo'), 'v3');
  console.log('OK: expiracao, LRU, texto acima do limite e troca de bucket');
} finally {
  Date.now = agora;
}
