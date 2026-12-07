/** Destino interno para um App Link recebido pelo app. Só aceita https nos dois domínios e nos caminhos declarados no AndroidManifest. */
const HOSTS = new Set(['linvuu.com.br', 'linvuu.com']);
const PREFIXOS = ['/curso', '/assinatura'] as const;

export interface DestinoLink {
  locale: 'pt-BR' | 'en';
  rota: string;
  caminhoCompleto: string;
}

export function destinoDoLink(url: string): DestinoLink | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'https:' || !HOSTS.has(u.hostname)) return null;
  if (!PREFIXOS.some((p) => u.pathname === p || u.pathname.startsWith(p + '/'))) return null;
  if (u.hostname === 'linvuu.com.br' && (u.pathname === '/curso/br' || u.pathname.startsWith('/curso/br/'))) return null;
  if (u.hostname === 'linvuu.com' && (u.pathname === '/curso/en' || u.pathname.startsWith('/curso/en/'))) return null;
  const locale = u.hostname === 'linvuu.com' ? 'en' : 'pt-BR';
  const rota = u.pathname + u.search + u.hash;
  const caminhoCompleto = locale === 'en' ? `/en${rota}` : rota;
  return { locale, rota, caminhoCompleto };
}

export function rotaDoLink(url: string): string | null {
  return destinoDoLink(url)?.rota ?? null;
}
