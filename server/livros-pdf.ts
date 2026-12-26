import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { Express, Request, Response } from 'express';
import { analisarCabecalhoRange } from './faixa-bytes';
import { cfLivrosBucket } from './cf-fs';
import { perfilDaRequisicao } from './dominio';
import livrosPdf from './licencas-pdf.json';
import { createHash } from 'node:crypto';
import { Transform } from 'node:stream';

export function carimbo(uid: string, livro: string, posicao: number, inicio: number) {
  const codigo = Buffer.from(createHash('sha256').update(JSON.stringify(['linvuu-v1', livro, uid])).digest('hex').slice(0,16).toUpperCase());
  let cursor = inicio;
  return new Transform({
    transform(chunk: Buffer, _enc, done) {
      const de = Math.max(cursor, posicao);
      const ate = Math.min(cursor + chunk.length, posicao + codigo.length);
      const saida = de < ate ? Buffer.from(chunk) : chunk;
      if (de < ate) codigo.copy(saida, de - cursor, de - posicao, ate - posicao);
      cursor += chunk.length;
      done(null, saida);
    },
  });
}

type Autorizar = (req: Request, res: Response) => Promise<boolean>;

export function registrarPdf(app: Express, autorizar: Autorizar) {
  app.get('/api/livros/:id/pdf', async (req, res) => {
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'X-Content-Type-Options': 'nosniff',
    });
    const livro = livrosPdf.find(l => l.id === req.params.id);
    if (!livro || (livro.id === 'br') !== (perfilDaRequisicao(req) === 'global')) {
      res.sendStatus(404);
      return;
    }
    if (!await autorizar(req, res)) return;
    const uid = res.locals.uid;
    if (!uid) { res.sendStatus(503); return; }
    const bucket = cfLivrosBucket();
    if (!bucket) { res.sendStatus(503); return; }
    const total = livro.bytes;
    const faixa = analisarCabecalhoRange(req.method === 'HEAD' ? undefined : req.get('Range'));
    let range: {offset: number; length: number} | undefined;
    if (faixa.tipo === 'invalida' || (faixa.tipo === 'faixa' && (faixa.start ?? 0) >= total)) {
      res.status(416).set('Content-Range', 'bytes */' + total).end();
      return;
    }
    if (faixa.tipo === 'faixa') {
      const offset = faixa.start ?? Math.max(0, total - (faixa.suffix ?? total));
      const end = Math.min(total - 1, faixa.end ?? total - 1);
      range = { offset, length: end - offset + 1 };
    }
    try {
      const obj = req.method === 'HEAD' ? await bucket.head(livro.key) : await bucket.get(livro.key, { range });
      if (!obj) { res.sendStatus(404); return; }
      const file = 'body' in obj ? obj as import('./cf-fs').CfR2ObjectBody : undefined;
      if (obj.size !== total || (range && (file?.range?.offset !== range.offset || file.range.length !== range.length))) {
        await file?.body.cancel();
        res.sendStatus(502);
        return;
      }
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Linvuu-' + livro.id + '.pdf"',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(range?.length ?? total),
      });
      if (range) res.status(206).set('Content-Range', 'bytes ' + range.offset + '-' + (range.offset + range.length - 1) + '/' + total);
      if (!file) { res.end(); return; }
      await pipeline(Readable.fromWeb(file.body as unknown as import('node:stream/web').ReadableStream), carimbo(uid, livro.id, livro.offset, range?.offset ?? 0), res);
      if (!range) console.info(JSON.stringify({ event: 'pdf_licensed_download_ok' }));
    } catch {
      if (res.headersSent || res.destroyed) res.destroy();
      else res.status(503).end();
    }
  });
}
