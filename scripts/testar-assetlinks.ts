// Garante que /.well-known/assetlinks.json só publica impressões digitais válidas e nunca inventa uma.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import express from 'express';
import { CERTIFICADO_TESTE_SHA256, assetLinks, registrarAssetLinks } from '../server/assetlinks';

const FP = Array.from({ length: 32 }, (_, i) => i.toString(16).padStart(2, '0').toUpperCase()).join(':');
const testeArquivo = fs.readFileSync('design/apk/teste-certificado-sha256.txt', 'utf8').trim().toUpperCase().match(/.{2}/g)!.join(':');
assert.equal(CERTIFICADO_TESTE_SHA256, testeArquivo, 'certificado de testes corresponde ao arquivo fixado');

assert.equal(assetLinks('', ''), null, 'sem configuração não há arquivo');
assert.equal(assetLinks('', 'off'), null, 'com testes desativados e sem loja não há arquivo');
assert.equal(assetLinks('abc', ''), null, 'formato inválido na loja é recusado');
assert.equal(assetLinks('', 'abc'), null, 'formato inválido nos testes é recusado');
assert.equal(assetLinks(`${FP},xx`, ''), null, 'uma entrada inválida invalida o conjunto');

const ok = assetLinks(` ${FP.toLowerCase()} , ${FP} `, '');
assert(ok && ok.length === 1, 'impressão válida da loja (minúsculas aceitas)');
assert.deepEqual(ok[0].relation, ['delegate_permission/common.handle_all_urls']);
assert.equal(ok[0].target.namespace, 'android_app');
assert.equal(ok[0].target.package_name, 'com.linvuu.app');
assert.deepEqual(ok[0].target.sha256_cert_fingerprints, [FP], 'duplicadas são removidas');

const soTeste = assetLinks('', CERTIFICADO_TESTE_SHA256);
assert(soTeste && soTeste.length === 1, 'somente APK de testes');
assert.equal(soTeste[0].target.package_name, 'com.linvuu.app.teste');
assert.deepEqual(soTeste[0].target.sha256_cert_fingerprints, [CERTIFICADO_TESTE_SHA256]);

const ambos = assetLinks(FP, CERTIFICADO_TESTE_SHA256);
assert(ambos && ambos.length === 2, 'loja e testes juntos');
assert.equal(ambos[0].target.package_name, 'com.linvuu.app');
assert.equal(ambos[1].target.package_name, 'com.linvuu.app.teste');

const pedir = (porta: number) => new Promise<{ status: number; corpo: string; tipo: string }>((resolve, reject) => {
  http.get({ port: porta, path: '/.well-known/assetlinks.json', host: '127.0.0.1' }, (res) => {
    let corpo = ''; res.on('data', (c) => (corpo += c));
    res.on('end', () => resolve({ status: res.statusCode ?? 0, corpo, tipo: String(res.headers['content-type']) }));
  }).on('error', reject);
});
const app = express(); registrarAssetLinks(app);
const server = app.listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const porta = (server.address() as { port: number }).port;
try {
  delete process.env.ANDROID_PLAY_SHA256;
  process.env.ANDROID_TEST_SHA256 = 'off';
  const sem = await pedir(porta);
  assert.equal(sem.status, 503, 'sem certificado: 503, nunca 200 com dado inventado');

  delete process.env.ANDROID_TEST_SHA256;
  const padraoTeste = await pedir(porta);
  assert.equal(padraoTeste.status, 200, 'em fase de testes publica o pacote com.linvuu.app.teste');
  assert.match(padraoTeste.tipo, /^application\/json/);
  const jsonTeste = JSON.parse(padraoTeste.corpo);
  assert.equal(jsonTeste[0].target.package_name, 'com.linvuu.app.teste');
  assert.equal(jsonTeste[0].target.sha256_cert_fingerprints[0], CERTIFICADO_TESTE_SHA256);

  process.env.ANDROID_PLAY_SHA256 = FP;
  process.env.ANDROID_TEST_SHA256 = 'off';
  const com = await pedir(porta);
  assert.equal(com.status, 200);
  assert.match(com.tipo, /^application\/json/);
  const jsonLoja = JSON.parse(com.corpo);
  assert.equal(jsonLoja[0].target.package_name, 'com.linvuu.app');
  assert.equal(jsonLoja[0].target.sha256_cert_fingerprints[0], FP);
} finally {
  server.close();
  delete process.env.ANDROID_PLAY_SHA256;
  delete process.env.ANDROID_TEST_SHA256;
}
console.log('assetlinks: conforme');
