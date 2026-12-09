// Dois domínios, um serviço. linvuu.com.br é o site em português (Brasil); linvuu.com é o site internacional (inglês na raiz).
// Aqui ficam as regras que impedem conteúdo duplicado entre eles e escolhem sitemap, robots e URL base de cada requisição.
import type { Express, Request, Response, NextFunction } from 'express';
import { SITE_URL, SITE_GLOBAL_URL } from '../src/config/site.ts';
import { comPerfil, perfilDoHost, type Perfil } from '../src/i18n/locales.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';

const HOST_BR = new URL(SITE_URL).hostname;
const HOST_GLOBAL = new URL(SITE_GLOBAL_URL).hostname;

/** Perfil de domínio da requisição. Hosts desconhecidos (previews *.vercel.app, localhost) seguem o perfil brasileiro, como sempre. */
export const perfilDaRequisicao = (req: Request): Perfil => perfilDoHost(req.hostname || '');
/** Executa fn (síncrona) com o perfil do domínio da requisição. */
export const noPerfilDe = <T>(req: Request, fn: () => T): T => comPerfil(perfilDaRequisicao(req), fn);

/** URL base (https://host) da requisição quando é um dos nossos domínios; senão a configurada (APP_URL) ou o site brasileiro. */
export function baseDaRequisicao(req: Request, padrao: string): string {
  const h = (req.hostname || '').toLowerCase();
  return h === HOST_BR || h === HOST_GLOBAL ? `https://${h}` : padrao;
}

/**
 * O que o servidor deve responder antes de montar a página, ou null para seguir. Pura, para teste.
 * Regra dos dois domínios: explicação em português = linvuu.com.br; explicação em inglês = linvuu.com.
 * Todo endereço antigo ou do domínio errado vai ao endereço canônico num único salto (sem cadeia):
 *  - www e barra final saem;
 *  - /en/... (edição inglesa) é do .com; /es/... (sem edição própria) cai no domínio em que foi pedido;
 *  - conteúdo que só existe no outro domínio (ex.: /curso/br no .com.br, /livros/ru no .com) segue para lá.
 * Se o caminho não existe em nenhum dos dois, devolve null e a página responde 404.
 */
export function redirecionamentoDeDominio(host: string, caminho: string, consulta: string): string | null {
  const h = host.toLowerCase();
  const apex = h.replace(/^www\./, '');
  const ehCloneVercel = apex === 'linvuu.vercel.app';
  if (apex !== HOST_BR && apex !== HOST_GLOBAL && !ehCloneVercel) return null;
  const q = consulta ? `?${consulta}` : '';
  let p = caminho.length > 1 ? caminho.replace(/\/+$/, '') || '/' : caminho;
  const atual = `https://${h}${p}${q}`;
  const prefixo = p.match(/^\/(en|es)(?=\/|$)/)?.[1];
  if (prefixo) p = p.slice(3) || '/';
  // Endereços antigos do curso de português para estrangeiros.
  if (/^\/(portugues|brazilian-portuguese)$/.test(p)) p = '/curso/br';
  let destino: 'br' | 'global' = prefixo === 'en' ? 'global' : (apex === HOST_BR || ehCloneVercel) ? 'br' : 'global';
  if (indisponivelNoDominio(destino, p)) {
    const outro = destino === 'br' ? 'global' : 'br';
    if (indisponivelNoDominio(outro, p)) return ehCloneVercel ? `${SITE_URL}${p}${q}` : null;
    destino = outro;
  }
  const novo = `${destino === 'br' ? SITE_URL : SITE_GLOBAL_URL}${p}${q}`;
  return novo === atual ? null : novo;
}

export function registrarDominio(app: Express) {
  app.use((req: Request, res: Response, next: NextFunction) => {
    const host = (req.hostname || '').toLowerCase();
    if (host.endsWith('.vercel.app') && host !== 'linvuu.vercel.app') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { next(); return; }
    if (/^\/(api|audio|assets|healthz|\.well-known)(\/|$)/.test(req.path) || /\.[a-z0-9]{2,5}$/i.test(req.path)) { next(); return; }
    const q = req.originalUrl.indexOf('?');
    const alvo = redirecionamentoDeDominio(req.hostname || '', req.path, q >= 0 ? req.originalUrl.slice(q + 1) : '');
    if (alvo) { res.redirect(301, alvo); return; }
    next();
  });
}
