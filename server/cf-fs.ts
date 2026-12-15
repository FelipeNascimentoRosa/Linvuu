// Camada de leitura para Cloudflare Workers: substitui leituras de disco (`fs`) por
// 1) pacote em memória (`cf-hot-content.json`) para metadados síncronos de arranque,
// 2) R2 (`CONTENT_BUCKET`) sob demanda com cache em memória para aulas/gramáticas/livros,
// 3) Workers Static Assets (`ASSETS`) para `index.html`, `robots*.txt`, `llms*.txt`, `.vite/manifest.json` e prerender.

export interface CfAssetsBinding {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface CfR2BucketBinding {
  get(key: string): Promise<{ text(): Promise<string> } | null>;
  head(key: string): Promise<unknown | null>;
}

type CfBindings = {
  ASSETS?: CfAssetsBinding;
  CONTENT_BUCKET?: CfR2BucketBinding;
};

type HotBundle = {
  files: Record<string, string>;
  dirs: Record<string, string[]>;
};

let bindings: CfBindings = {};
let hotBundle: HotBundle = { files: {}, dirs: {} };
const r2Cache = new Map<string, string | null>();
const assetCache = new Map<string, string | null>();

export const ehCloudflareWorker = (): boolean =>
  Boolean((globalThis as { __CF_WORKER__?: boolean }).__CF_WORKER__) ||
  (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers');

export function configurarCloudflare(b: CfBindings, hot?: HotBundle): void {
  (globalThis as { __CF_WORKER__?: boolean }).__CF_WORKER__ = true;
  bindings = b;
  if (hot) hotBundle = hot;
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
  if (r2Cache.has(k)) return r2Cache.get(k)!;
  const mem = cfMemGet(k);
  if (mem !== null && mem !== '') {
    r2Cache.set(k, mem);
    return mem;
  }
  if (!bindings.CONTENT_BUCKET) return null;
  const obj = await bindings.CONTENT_BUCKET.get(k);
  const txt = obj ? await obj.text() : null;
  r2Cache.set(k, txt);
  return txt;
}

export async function cfR2Exists(relPath: string): Promise<boolean> {
  const k = norm(relPath);
  if (cfMemExists(k)) return true;
  if (r2Cache.has(k)) return r2Cache.get(k) !== null;
  if (!bindings.CONTENT_BUCKET) return false;
  const h = await bindings.CONTENT_BUCKET.head(k);
  return h !== null;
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
