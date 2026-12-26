import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import express from 'express';
import { configurarCloudflare, type CfR2BucketBinding } from '../server/cf-fs';
import livrosPdf from '../server/licencas-pdf.json';
import { registrarPdf } from '../server/livros-pdf';
import { edicoesPdf } from '../src/lib/edicoesPdf';

let leituras = 0;
let falha = '';
const bucket: CfR2BucketBinding = {
  async head(key) {
    leituras++;
    const livro = livrosPdf.find(l => l.key === key);
    if (!livro || falha === 'ausente') return null;
    if (falha === 'erro') throw Error();
    return { size: livro.bytes };
  },
  async get(key, opts) {
    const meta = await bucket.head(key);
    if (!meta) return null;
    const offset = opts?.range?.offset ?? 0;
    const length = opts?.range?.length ?? meta.size;
    const bytes = new Uint8Array(length);
    if (offset === 0 && length >= 5) bytes.set(Buffer.from('%PDF-'));
    return {
      size: meta.size, range: opts?.range ? { offset, length } : undefined,
      text: async () => '', body: new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } }),
    };
  },
};
const app = express();
registrarPdf(app, async (req, res) => {
  if (req.headers.authorization === 'Bearer assinante') { res.locals.uid='qa'; return true; }
  res.sendStatus(req.headers.authorization ? 402 : 401);
  return false;
});
const servidor = app.listen(0, '127.0.0.1');
await once(servidor, 'listening');
const addr = servidor.address();
assert(addr && typeof addr !== 'string');
const port = addr.port;
async function consultar(id: string, status: number, range = '', user = 'assinante', method = 'GET', global = id === 'br') {
  const req = request({ port, hostname:'127.0.0.1', path:'/api/livros/' + id + '/pdf', method,
    headers:{host:global ? 'linvuu.com' : 'linvuu.com.br', ...(range && {range}), ...(user && {authorization:'Bearer ' + user})} });
  req.end();
  const [r] = await once(req, 'response');
  assert.equal(r.statusCode, status, id);
  assert.equal(r.headers['cache-control'], 'private, no-store');
  assert.equal(r.headers.location, undefined);
  let bytes = 0;
  for await (const parte of r) bytes += parte.length;
  return {h:r.headers,bytes};
}
try {
  assert.equal(livrosPdf.length, 7);
  await consultar('en',503);
  configurarCloudflare({LIVROS_BUCKET:bucket});
  for (const l of livrosPdf) {
    assert(edicoesPdf[l.id].paginas > 0);
    const antes = leituras;
    await consultar(l.id,401,'','');
    await consultar(l.id,402,'bytes=0-4','outra');
    await consultar(l.id,404,'','assinante','GET',l.id !== 'br');
    await consultar(l.id,416,'bytes=' + l.bytes + '-');
    assert.equal(leituras,antes);
    const head = await consultar(l.id,200,'','assinante','HEAD');
    assert.equal(head.h['content-length'], String(l.bytes));
    assert.equal(head.bytes,0);
    const r = await consultar(l.id,206,'bytes=-20');
    assert.equal(r.h['content-range'],'bytes '+(l.bytes-20)+'-'+(l.bytes-1)+'/'+l.bytes);
    assert.equal(r.bytes,20);
    assert.equal(r.h['content-type'],'application/pdf');
    assert.equal(r.h['content-disposition'],'attachment; filename="Linvuu-'+l.id+'.pdf"');
  }
  assert.equal((await consultar('it',200)).bytes,livrosPdf.find(l => l.id === 'it')!.bytes);
  await consultar('it',402,'','revogada');
  await consultar('sem-livro',404);
  falha='ausente'; await consultar('ru',404);
  falha='erro'; await consultar('ru',503);
  console.log('OK: sete livros, domínio, autorização, HEAD, 206, 416, revogação e falha do R2.');
} finally { servidor.close(); }
import { carimbo } from '../server/livros-pdf';
import { Readable } from 'node:stream';
async function trecho(uid:string, inicio:number, fim:number) {
 const original=Buffer.from('prefixoLINVUU0000000000final');
 const partes=[];
 for await(const parte of Readable.from([...original.subarray(inicio,fim)].map(n=>Buffer.from([n]))).pipe(carimbo(uid,'ru',7,inicio))) partes.push(parte);
 return Buffer.concat(partes);
}
const completo=await trecho('primeiro',0,28);
assert.match(completo.toString(),/^prefixo[A-F0-9]{16}final$/);
assert.notDeepEqual(completo,await trecho('segundo',0,28));
for(let i=0;i<28;i++)assert.deepEqual(await trecho('primeiro',i,i+4),completo.subarray(i,i+4));
