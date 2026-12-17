import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { ReadableStream } from 'node:stream/web';
import { criarRotaAudio } from '../server/audio-rota.ts';
import { avisarSeSemAudioPrivado, lerAudioDoBucketR2 } from '../server/audio-privado.ts';
import { cfTemAudioBucket, configurarCloudflare, type CfR2BucketBinding } from '../server/cf-fs.ts';

function criarBucketFicticio(objetos: Map<string, Uint8Array>, opcoes: { falhar?: boolean } = {}) {
  let leituras = 0;
  const bucket: CfR2BucketBinding = {
    async head(key) {
      leituras += 1;
      if (opcoes.falhar) throw new Error('storage-indisponivel');
      const data = objetos.get(key);
      if (!data) return null;
      return { size: data.byteLength, httpEtag: `"etag-${key}"` };
    },
    async get(key, opts) {
      leituras += 1;
      if (opcoes.falhar) throw new Error('storage-indisponivel');
      const data = objetos.get(key);
      if (!data) return null;
      const offset = opts?.range?.offset ?? 0;
      const length = opts?.range?.length ?? (data.byteLength - offset);
      const fatia = data.slice(offset, offset + length);
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          // Entrega em dois chunks para comprovar streaming sem cópia integral
          const meio = Math.max(1, Math.floor(fatia.byteLength / 2));
          if (fatia.byteLength > 1) {
            controller.enqueue(fatia.slice(0, meio));
            controller.enqueue(fatia.slice(meio));
          } else if (fatia.byteLength === 1) {
            controller.enqueue(fatia);
          }
          controller.close();
        },
      });
      return {
        body: stream as unknown as globalThis.ReadableStream<Uint8Array>,
        size: data.byteLength,
        httpEtag: `"etag-${key}"`,
        range: opts?.range ? { offset, length } : undefined,
        async text() { return Buffer.from(fatia).toString('utf8'); },
      };
    },
  };
  return { bucket, totalLeituras: () => leituras };
}

await (async () => {
  const mp3FicticioV2 = new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05]); // 10 bytes
  const mp3FicticioV1 = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x09, 0x08]);
  const objetos = new Map<string, Uint8Array>([
    ['audio-privado-v2/es/0a1b2c3d.mp3', mp3FicticioV2],
    ['audio-privado/es/11223344.mp3', mp3FicticioV1],
  ]);

  let falharStorage = false;
  const { bucket, totalLeituras } = criarBucketFicticio(objetos, {
    get falhar() { return falharStorage; },
  } as { falhar?: boolean });
  // Proxy para controlar falha dinâmica
  const bucketDinamico: CfR2BucketBinding = {
    head: (k) => falharStorage ? Promise.reject(new Error('R2 down')) : bucket.head(k),
    get: (k, o) => falharStorage ? Promise.reject(new Error('R2 down')) : bucket.get(k, o),
  };

  configurarCloudflare({ AUDIO_BUCKET: bucketDinamico });
  assert.equal(cfTemAudioBucket(), true);

  // Sem aviso falso de configuração em produção quando AUDIO_BUCKET está presente
  const origErr = console.error;
  const avisos: string[] = [];
  console.error = (...args: unknown[]) => avisos.push(args.map(String).join(' '));
  try {
    avisarSeSemAudioPrivado({ NODE_ENV: 'production' } as NodeJS.ProcessEnv);
  } finally {
    console.error = origErr;
  }
  assert.equal(avisos.length, 0, 'Não deve emitir aviso falso quando AUDIO_BUCKET está ligado');

  const contasAtivas = new Set<string>(['uid-assinante-1']);
  const app = express();
  app.get('/api/audio/:idioma/:arquivo', criarRotaAudio({
    acessoLivreLocal: () => false,
    autorizar: async (req, res) => {
      const uid = req.get('x-test-uid');
      if (!uid) { res.status(401).json({ error: 'Entre na sua conta.' }); return false; }
      if (!contasAtivas.has(uid)) { res.status(403).json({ error: 'Assinatura necessária.' }); return false; }
      return true;
    },
    r2Configurado: () => false,
    buscarR2: async () => { throw new Error('não deveria usar URL pré-assinada S3'); },
    buscarDisco: () => { throw new Error('não deveria cair em disco no Worker'); },
    audioBucketDisponivel: () => cfTemAudioBucket(),
    buscarAudioBucket: (idioma, arquivo, range) => lerAudioDoBucketR2(idioma, arquivo, range, bucketDinamico),
  }));

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as { port: number };
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Pedido inválido não lê bucket
    const antesInv = totalLeituras();
    const rInv = await fetch(`${base}/api/audio/es/../../etc/passwd`);
    assert.equal(rInv.status, 404);
    const rInvHash = await fetch(`${base}/api/audio/es/naoehhash.mp3`);
    assert.equal(rInvHash.status, 404);
    assert.equal(totalLeituras(), antesInv);

    // 2. Anônimo não lê bucket (401)
    const rAnon = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`);
    assert.equal(rAnon.status, 401);
    assert.equal(rAnon.headers.get('cache-control'), 'private, no-store');
    assert.equal(totalLeituras(), antesInv);

    // 3. Autenticado sem assinatura não lê bucket (403)
    const rSemAssinatura = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, { headers: { 'x-test-uid': 'uid-sem-plano' } });
    assert.equal(rSemAssinatura.status, 403);
    assert.equal(totalLeituras(), antesInv);

    // 4. Autorizado lê v2 (200), audio/mpeg, Cache-Control private no-store, sem redirect público
    const rOk = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, { headers: { 'x-test-uid': 'uid-assinante-1' }, redirect: 'manual' });
    assert.equal(rOk.status, 200);
    assert.equal(rOk.headers.get('content-type')?.startsWith('audio/mpeg'), true);
    assert.equal(rOk.headers.get('cache-control'), 'private, no-store');
    assert.equal(rOk.headers.get('accept-ranges'), 'bytes');
    assert.equal(rOk.headers.get('location'), null);
    assert.deepEqual(new Uint8Array(await rOk.arrayBuffer()), mp3FicticioV2);

    assert.equal(totalLeituras() - antesInv, 1);

    // 5. Fallback para v1 quando v2 não existe
    const rV1 = await fetch(`${base}/api/audio/es/11223344.mp3`, { headers: { 'x-test-uid': 'uid-assinante-1' } });
    assert.equal(rV1.status, 200);
    assert.deepEqual(new Uint8Array(await rV1.arrayBuffer()), mp3FicticioV1);

    // 6. Range válido -> 206 Partial Content
    const rRangeOk = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, {
      headers: { 'x-test-uid': 'uid-assinante-1', Range: 'bytes=2-5' },
    });
    assert.equal(rRangeOk.status, 206);
    assert.equal(rRangeOk.headers.get('content-range'), 'bytes 2-5/10');
    assert.equal(rRangeOk.headers.get('content-length'), '4');
    assert.deepEqual(new Uint8Array(await rRangeOk.arrayBuffer()), mp3FicticioV2.slice(2, 6));

    // 7. Range inválido -> 416 Range Not Satisfiable
    const rRangeBad = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, {
      headers: { 'x-test-uid': 'uid-assinante-1', Range: 'bytes=99-120' },
    });
    assert.equal(rRangeBad.status, 416);
    assert.equal(rRangeBad.headers.get('content-range'), 'bytes */10');

    // 8. Objeto ausente -> 404
    const rAusente = await fetch(`${base}/api/audio/es/ffffffff.mp3`, { headers: { 'x-test-uid': 'uid-assinante-1' } });
    assert.equal(rAusente.status, 404);

    // 9. Falha no storage -> 500 controlado
    falharStorage = true;
    const origErr2 = console.error;
    console.error = () => {};
    try {
      const rFalha = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, { headers: { 'x-test-uid': 'uid-assinante-1' } });
      assert.equal(rFalha.status, 500);
    } finally {
      console.error = origErr2;
      falharStorage = false;
    }

    // 10. Segunda conta sem assinatura após a primeira autorizada -> 403 e não lê bucket
    const leiturasAntesConta2 = totalLeituras();
    const rConta2 = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, { headers: { 'x-test-uid': 'uid-conta-2' } });
    assert.equal(rConta2.status, 403);
    assert.equal(totalLeituras(), leiturasAntesConta2);

    // 11. Cancelamento da conta 1 -> 403 imediato e não lê bucket
    contasAtivas.delete('uid-assinante-1');
    const rCancelado = await fetch(`${base}/api/audio/es/0a1b2c3d.mp3`, { headers: { 'x-test-uid': 'uid-assinante-1' } });
    assert.equal(rCancelado.status, 403);
    assert.equal(totalLeituras(), leiturasAntesConta2);

    console.log('OK: G1 AUDIO_BUCKET nativo validado (auth, streaming, v2/v1, Range 206/416, 404, 500, isolamento contas, cancelamento e aviso zero).');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
})();
