// Guia de bolso no servidor (fs) e a TRAVA G12. NUNCA importar isto no código do navegador: os JSON ficam fora do bundle.
//
// Uma situação é pública só se content/guia-bolso/revisoes.json tiver, para «<idioma>/<slug>», revisor, data e o hash do
// conteúdo exatamente como está agora. Qualquer edição muda o hash e tira a página do ar até uma nova revisão.
// Quem grava a revisão é scripts/guia-bolso-revisar.mjs, depois da leitura humana.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cfMemGet, cfMemReaddir, ehCloudflareWorker } from '../../server/cf-fs.ts';
import { caminhoBolso, contarFrases, IDIOMAS_BOLSO, TEXTOS_BOLSO, type IdiomaBolso, type ItemIndiceBolso, type RevisaoBolso, type SituacaoBolso } from './guiaBolso.ts';

const pasta = (raiz: string) => path.join(raiz, 'content', 'guia-bolso');
const cache = new Map<string, SituacaoBolso[]>();
const revisoesLidas = new Map<string, Record<string, RevisaoBolso>>();

/** Hash do que o revisor lê: tudo menos a ordem. Mudou uma vírgula, a revisão deixa de valer. */
export const hashDaSituacao = (s: SituacaoBolso): string =>
  crypto.createHash('sha256').update(JSON.stringify([s.idioma, s.slug, s.nome, s.titulo, s.h1, s.descricao, s.intro, s.blocos, s.dialogo, s.palavras, s.armadilha])).digest('hex');

/** Todas as situações do idioma, publicadas ou não, na ordem do campo `ordem`. */
export function lerSituacoes(raiz: string | undefined, idioma: string): SituacaoBolso[] {
  if (!raiz || !(idioma in IDIOMAS_BOLSO)) return [];
  const k = `${raiz}|${idioma}`;
  if (!cache.has(k)) {
    const dir = path.join(pasta(raiz), idioma);
    let lista: SituacaoBolso[] = [];
    try {
      lista = ehCloudflareWorker() ? cfMemReaddir(`content/guia-bolso/${idioma}`).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(cfMemGet(`content/guia-bolso/${idioma}/${f}`)!) as SituacaoBolso) : fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as SituacaoBolso);
    } catch { lista = []; }
    cache.set(k, lista.sort((a, b) => a.ordem - b.ordem));
  }
  return cache.get(k)!;
}

export function lerRevisoesBolso(raiz: string | undefined): Record<string, RevisaoBolso> {
  if (!raiz) return {};
  if (!revisoesLidas.has(raiz)) {
    let r: Record<string, RevisaoBolso> = {};
    try { const raw = ehCloudflareWorker() ? cfMemGet('content/guia-bolso/revisoes.json') : fs.readFileSync(path.join(pasta(raiz), 'revisoes.json'), 'utf8'); r = raw ? (JSON.parse(raw) as { revisoes?: Record<string, RevisaoBolso> }).revisoes ?? {} : {}; } catch { r = {}; }
    revisoesLidas.set(raiz, r);
  }
  return revisoesLidas.get(raiz)!;
}

export function revisaoBolsoValida(s: SituacaoBolso, r: RevisaoBolso | undefined): boolean {
  return !!r && typeof r.revisor === 'string' && r.revisor.trim().length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(String(r.data)) && r.hash === hashDaSituacao(s);
}

/** Só as situações revisadas existem para o público. */
export function situacoesPublicas(raiz: string | undefined, idioma: string): SituacaoBolso[] {
  const rev = lerRevisoesBolso(raiz);
  return lerSituacoes(raiz, idioma).filter((s) => revisaoBolsoValida(s, rev[`${idioma}/${s.slug}`]));
}
export const situacaoPublica = (raiz: string | undefined, idioma: string, slug: string): SituacaoBolso | null =>
  situacoesPublicas(raiz, idioma).find((s) => s.slug === slug) ?? null;

export const itemDoIndice = (s: SituacaoBolso): ItemIndiceBolso => ({ idioma: s.idioma, slug: s.slug, nome: s.nome, titulo: s.titulo, descricao: s.descricao, frases: contarFrases(s), ordem: s.ordem });

/** Índice público de todos os idiomas (só o que passou pela revisão). */
export function indiceDoGuia(raiz: string | undefined): ItemIndiceBolso[] {
  return (Object.keys(IDIOMAS_BOLSO) as IdiomaBolso[]).flatMap((id) => situacoesPublicas(raiz, id).map(itemDoIndice));
}

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Miolo do HTML da situação (o conteudoRota de metaRota.ts põe o h1 e o <main>), para quem não executa JavaScript (rastreadores e IAs): mesmo conteúdo da página (src/pages/GuiaBolso.tsx). */
export function situacaoParaHtml(s: SituacaoBolso, outras: SituacaoBolso[]): string {
  const T = TEXTOS_BOLSO;
  const lang = IDIOMAS_BOLSO[s.idioma as IdiomaBolso]?.lang ?? s.idioma;
  const par = ([a, b]: [string, string]) => `<li><span lang="${lang}">${esc(a)}</span> — ${esc(b)}</li>`;
  return `<p>${esc(s.intro)}</p>`
    + s.blocos.map((b) => `<h2>${esc(b.titulo)}</h2><ul>${b.frases.map(par).join('')}</ul>`).join('')
    + `<h2>${esc(T.dialogo)}</h2><ul>${s.dialogo.map((f) => `<li><strong>${esc(f.quem)}:</strong> <span lang="${lang}">${esc(f.alvo)}</span> — ${esc(f.pt)}</li>`).join('')}</ul>`
    + `<h2>${esc(T.palavras)}</h2><ul>${s.palavras.map(par).join('')}</ul>`
    + `<h2>${esc(s.armadilha.titulo)}</h2><p>${esc(s.armadilha.texto)}</p>`
    + (outras.length ? `<h2>${esc(T.outras)}</h2><ul>${outras.map((o) => `<li><a href="${caminhoBolso(o.idioma, o.slug)}">${esc(o.nome)}</a></li>`).join('')}</ul>` : '')
    + `<p><a href="/curso/${esc(s.idioma)}">${esc(T.continuarCta(IDIOMAS_BOLSO[s.idioma as IdiomaBolso]?.nome ?? s.idioma))}</a> · <a href="${caminhoBolso()}">${esc(T.todas)}</a></p>`;
}
