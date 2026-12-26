// Camada de leitura para Cloudflare Workers: substitui leituras de disco (`fs`) por
// 1) pacote em memória (`cf-hot-content.json`) para metadados síncronos de arranque,
// 2) R2 (`CONTENT_BUCKET`) sob demanda com cache em memória para aulas/gramáticas/livros,
// 3) Workers Static Assets (`ASSETS`) para `index.html`, `robots*.txt`, `llms*.txt`, `.vite/manifest.json` e prerender,
// 4) R2 (`AUDIO_BUCKET`) para streaming direto de áudio privado sem expor URL pública ou copiar tudo em memória.

export interface CfAssetsBinding {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface CfR2ObjectBody {
  text(): Promise<string>;
  body: ReadableStream<Uint8Array>;
  size: number;
  etag?: string;
  httpEtag?: string;
  range?: { offset: number; length: number };
}

export interface CfR2BucketBinding {
  get(key: string, options?: { range?: { offset?: number; length?: number; suffix?: number } }): Promise<CfR2ObjectBody | null>;
  head(key: string): Promise<{ size: number; etag?: string; httpEtag?: string } | null>;
}

type CfBindings = {
  ASSETS?: CfAssetsBinding;
  CONTENT_BUCKET?: CfR2BucketBinding;
  LIVROS_BUCKET?: CfR2BucketBinding;
  AUDIO_BUCKET?: CfR2BucketBinding;
};

type HotBundle = {
  files: Record<string, string>;
  dirs: Record<string, string[]>;
};

let bindings: CfBindings = {};
let hotBundle: HotBundle = { files: {}, dirs: {} };
// Por instancia. Somente texto do acervo, nunca resposta HTTP ou decisao de acesso.
const limiteTexto = 8 * 1024 * 1024;
const r2Cache = new Map<string, { texto: string | null; expira: number; peso: number }>();
let pesoTotal = 0;
function remover(k: string) {
  pesoTotal -= r2Cache.get(k)?.peso ?? 0;
  r2Cache.delete(k);
}
const assetCache = new Map<string, string | null>();

export const ehCloudflareWorker = (): boolean =>
  Boolean((globalThis as { __CF_WORKER__?: boolean }).__CF_WORKER__) ||
  (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers');

export function configurarCloudflare(b: CfBindings, hot?: HotBundle): void {
  (globalThis as { __CF_WORKER__?: boolean }).__CF_WORKER__ = true;
  r2Cache.clear();
  pesoTotal = 0;
  bindings = b;
  if (hot) hotBundle = hot;
}

export const cfLivrosBucket = () => bindings.LIVROS_BUCKET;
export const cfContentBucket = () => bindings.CONTENT_BUCKET;

export function cfAudioBucket(): CfR2BucketBinding | undefined {
  return bindings.AUDIO_BUCKET;
}

export function cfTemAudioBucket(): boolean {
  return Boolean(bindings.AUDIO_BUCKET);
}

const norm = (p: string): string => p.replace(/\\/g, '/').replace(/^\/+/, '');

export function cfMemGet(relPath: string): string | null {
  const k = norm(relPath);
  return Object.prototype.hasOwnProperty.call(hotBundle.files, k) ? hotBundle.files[k] : null;
}

export function cfMemExists(relPath: string): boolean {
  return Object.prototype.hasOwnProperty.call(hotBundle.files, norm(relPath));
}

export function cfMemReaddir(relDir: string): string[] {
  const k = norm(relDir).replace(/\/+$/, '');
  return hotBundle.dirs[k] ?? [];
}

export async function cfR2Get(relPath: string): Promise<string | null> {
  const k = norm(relPath);
  const mem = cfMemGet(k);
  if (mem) return mem;
  if (!bindings.CONTENT_BUCKET) return null;
  const item = r2Cache.get(k);
  if (item && item.expira > Date.now()) {
    r2Cache.delete(k);
    r2Cache.set(k, item);
    return item.texto;
  }
  const obj = await bindings.CONTENT_BUCKET.get(k);
  const texto = obj ? await obj.text() : null;
  // Estimativa UTF-16. Recalcular depois do await pois outra leitura pode ter terminado.
  const peso = 2 * (k.length + (texto?.length ?? 0));
  remover(k);
  if (peso <= limiteTexto) {
    while (r2Cache.size >= 256 || pesoTotal + peso > limiteTexto) {
      remover(r2Cache.keys().next().value!);
    }
    pesoTotal += peso;
    r2Cache.set(k, { texto, peso, expira: Date.now() + (texto === null ? 30_000 : 900_000) });
  }
  return texto;
}

export async function cfAssetGet(relPath: string): Promise<string | null> {
  const k = norm(relPath);
  if (assetCache.has(k)) return assetCache.get(k)!;
  if (!bindings.ASSETS) return null;
  const res = await bindings.ASSETS.fetch(new Request(`https://assets.local/${k}`));
  if (!res.ok) {
    assetCache.set(k, null);
    return null;
  }
  const txt = await res.text();
  assetCache.set(k, txt);
  return txt;
}

export async function cfAssetResponse(relPath: string): Promise<Response | null> {
  if (!bindings.ASSETS) return null;
  const k = norm(relPath);
  const res = await bindings.ASSETS.fetch(new Request(`https://assets.local/${k}`));
  return res.ok ? res : null;
}
