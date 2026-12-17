import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { r2Configurado, chaveAudioR2 } from './audio-r2';
import { cfAudioBucket, cfTemAudioBucket, ehCloudflareWorker, type CfR2BucketBinding } from './cf-fs';

/**
 * Onde ficam os MP3 das sessões pagas. Eles NÃO vivem neste repositório (público): estão no repositório privado
 * Linvuu-Audio, baixado no build para `.audio-privado/` (scripts/audio-privado.mjs). `AUDIO_PRIVADO_DIR` aponta para outra pasta
 * (desenvolvimento, testes). `server/` é a origem antiga, mantida como reserva até o histórico ser limpo (docs/AUDIO-PRIVADO.md).
 * Dentro de cada raiz: `audio-privado-v2/<idioma>/` (voz ElevenLabs) tem prioridade sobre `audio-privado/<idioma>/` (voz antiga).
 */
export function raizesDoAudioPrivado(env: NodeJS.ProcessEnv = process.env, cwd: string = process.cwd()): string[] {
  const raizes: string[] = [];
  if (env.AUDIO_PRIVADO_DIR) raizes.push(path.resolve(env.AUDIO_PRIVADO_DIR));
  raizes.push(path.resolve(cwd, '.audio-privado'), path.resolve(cwd, 'server'));
  return raizes;
}

/** Caminho do MP3 pago, ou null se o nome for inválido ou o arquivo não existir em nenhuma raiz. */
export function arquivoDoAudioPrivado(idioma: string, arquivo: string, raizes: string[] = raizesDoAudioPrivado()): string | null {
  if (!/^[a-z]{2}$/.test(idioma) || !/^[0-9a-f]{8}\.mp3$/.test(arquivo)) return null;
  for (const raiz of raizes) {
    for (const pasta of ['audio-privado-v2', 'audio-privado']) {
      const arq = path.resolve(raiz, pasta, idioma, arquivo);
      if (fs.existsSync(arq)) return arq;
    }
  }
  return null;
}

export type FaixaBytes =
  | { tipo: 'completa' }
  | { tipo: 'invalida' }
  | { tipo: 'faixa'; start?: number; end?: number; suffix?: number };

export function analisarCabecalhoRange(cabecalho: string | undefined): FaixaBytes {
  if (!cabecalho || !cabecalho.trim()) return { tipo: 'completa' };
  const m = /^bytes=(\d*)-(\d*)$/i.exec(cabecalho.trim());
  if (!m) return { tipo: 'invalida' };
  const [, iniStr, fimStr] = m;
  if (!iniStr && !fimStr) return { tipo: 'invalida' };
  if (!iniStr) {
    const suffix = Number(fimStr);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return { tipo: 'invalida' };
    return { tipo: 'faixa', suffix };
  }
  const start = Number(iniStr);
  if (!Number.isSafeInteger(start) || start < 0) return { tipo: 'invalida' };
  if (!fimStr) return { tipo: 'faixa', start };
  const end = Number(fimStr);
  if (!Number.isSafeInteger(end) || end < start) return { tipo: 'invalida' };
  return { tipo: 'faixa', start, end };
}

export type RespostaBucketAudio =
  | { status: 200; stream: NodeJS.ReadableStream; contentLength: number; etag?: string }
  | { status: 206; stream: NodeJS.ReadableStream; contentLength: number; contentRange: string; etag?: string }
  | { status: 416; totalSize: number };

/**
 * Lê áudio pago diretamente do binding nativo `AUDIO_BUCKET` do Worker por streaming,
 * sem cópia integral em memória e sem expor URL pública.
 */
export async function lerAudioDoBucketR2(
  idioma: string,
  arquivo: string,
  rangeHeader?: string,
  bucketOverride?: CfR2BucketBinding,
): Promise<RespostaBucketAudio | null> {
  if (!/^[a-z]{2}$/.test(idioma) || !/^[0-9a-f]{8}\.mp3$/.test(arquivo)) return null;
  const bucket = bucketOverride ?? cfAudioBucket();
  if (!bucket) return null;

  const faixa = analisarCabecalhoRange(rangeHeader);
  for (const variante of ['v2', 'v1'] as const) {
    const chave = chaveAudioR2(variante, idioma, arquivo);
    // A reprodução pelo app pede o MP3 inteiro. Evite um HEAD extra por variante.
    if (faixa.tipo === 'completa') {
      const obj = await bucket.get(chave);
      if (!obj) continue;
      return {
        status: 200,
        stream: Readable.fromWeb(obj.body as unknown as import('node:stream/web').ReadableStream),
        contentLength: obj.size,
        etag: obj.httpEtag ?? obj.etag,
      };
    }
    const meta = await bucket.head(chave);
    if (!meta) continue;

    const total = meta.size;
    if (faixa.tipo === 'invalida' || !total) return { status: 416, totalSize: total };

    if (faixa.tipo === 'faixa') {
      if (total <= 0) return { status: 416, totalSize: 0 };
      let offset: number;
      let length: number;
      if (faixa.suffix !== undefined) {
        const qtd = Math.min(faixa.suffix, total);
        offset = total - qtd;
        length = qtd;
      } else {
        offset = faixa.start!;
        if (offset >= total) return { status: 416, totalSize: total };
        const end = faixa.end !== undefined ? Math.min(faixa.end, total - 1) : total - 1;
        length = end - offset + 1;
      }
      const obj = await bucket.get(chave, { range: { offset, length } });
      if (!obj) return null;
      const stream = Readable.fromWeb(obj.body as unknown as import('node:stream/web').ReadableStream);
      const realOffset = obj.range?.offset ?? offset;
      const realLength = obj.range?.length ?? length;
      return {
        status: 206,
        stream,
        contentLength: realLength,
        contentRange: `bytes ${realOffset}-${realOffset + realLength - 1}/${total}`,
        etag: obj.httpEtag ?? obj.etag ?? meta.httpEtag ?? meta.etag,
      };
    }
  }
  return null;
}

/** Em produção, avisa no log se nenhuma origem tem áudio: sem ele toda sessão paga ficaria sem som. */
export function avisarSeSemAudioPrivado(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV !== 'production') return;
  // No Cloudflare Worker com binding nativo AUDIO_BUCKET, ou com R2 S3 configurado, o disco não precisa do áudio.
  if ((ehCloudflareWorker() && cfTemAudioBucket()) || r2Configurado(env)) return;
  const existe = raizesDoAudioPrivado(env).some((r) => fs.existsSync(path.join(r, 'audio-privado-v2')) || fs.existsSync(path.join(r, 'audio-privado')));
  if (!existe) console.error('[Linvuu] áudio pago ausente: vincule AUDIO_BUCKET no Worker ou configure R2/AUDIO_PRIVADO_DIR.');
}
