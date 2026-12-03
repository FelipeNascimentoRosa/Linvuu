// Leitura dos guias de gramática no servidor (fs). NUNCA importar isto no código do navegador: os JSON ficam fora do bundle.
import fs from 'node:fs';
import path from 'node:path';
import { caminhoGuia, inicialMaiuscula, sinal, TEXTOS_GUIA, type Guia, type ItemIndiceGuia, type SecaoGuia, type TabelaGuia } from './gramaticaGuias.ts';

const pasta = (raiz: string) => path.join(raiz, 'content', 'gramatica-paginas');
const indices = new Map<string, ItemIndiceGuia[]>();
const guias = new Map<string, Guia | null>();

/** Todos os guias publicados (de todos os idiomas), na ordem dos capítulos. */
export function indiceDosGuias(raiz: string | undefined): ItemIndiceGuia[] {
  if (!raiz) return [];
  let i = indices.get(raiz);
  if (!i) {
    try { i = JSON.parse(fs.readFileSync(path.join(pasta(raiz), 'indice.json'), 'utf8')) as ItemIndiceGuia[]; } catch { i = []; }
    indices.set(raiz, i);
  }
  return i;
}
export const guiasDoIdioma = (raiz: string | undefined, idioma: string) => indiceDosGuias(raiz).filter((x) => x.idioma === idioma);

/** Um guia pelo idioma e slug; só existe se estiver no índice (nunca monta caminho a partir de entrada solta). */
export function guiaPor(raiz: string | undefined, idioma: string, slug: string): Guia | null {
  if (!raiz || !/^[a-z]{2}$/.test(idioma) || !/^[a-z0-9-]+$/.test(slug)) return null;
  if (!indiceDosGuias(raiz).some((x) => x.idioma === idioma && x.slug === slug)) return null;
  const k = `${raiz}|${idioma}/${slug}`;
  if (!guias.has(k)) {
    try { guias.set(k, JSON.parse(fs.readFileSync(path.join(pasta(raiz), idioma, `${slug}.json`), 'utf8')) as Guia); } catch { guias.set(k, null); }
  }
  return guias.get(k) ?? null;
}

/** Guia anterior e próximo do mesmo idioma (ligação entre capítulos). */
export function vizinhosDoGuia(raiz: string | undefined, idioma: string, slug: string): { anterior?: ItemIndiceGuia; proximo?: ItemIndiceGuia } {
  const l = guiasDoIdioma(raiz, idioma); const i = l.findIndex((x) => x.slug === slug);
  return i < 0 ? {} : { anterior: l[i - 1], proximo: l[i + 1] };
}

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tabelaHtml = (t: TabelaGuia, lang: string) => `<table><thead><tr>${t.cabecalho.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.linhas.map((l) => `<tr>${l.map((c) => `<td lang="${lang}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const secaoHtml = (s: SecaoGuia | undefined, lang: string) => (s ? (s.titulo ? `<h3>${esc(s.titulo)}</h3>` : '') + s.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('') + (s.tabelas ?? []).map((t) => tabelaHtml(t, lang)).join('') : '');

/**
 * HTML simples do guia, para quem não executa JavaScript (rastreadores e IAs). Mesmo conteúdo da página (src/pages/GuiaGramatica.tsx);
 * o treino, a chave e o glossário não são publicados. A língua estudada fica marcada com `lang` nos trechos que a usam.
 */
export function guiaParaHtml(g: Guia, vizinhos: { anterior?: ItemIndiceGuia; proximo?: ItemIndiceGuia }, outros: ItemIndiceGuia[]): string {
  const T = TEXTOS_GUIA[g.emIngles ? 'en' : 'pt-BR'];
  const lang = g.lang;
  const falas = g.cena?.falas.length ? `<h2>${T.cena}</h2><p>${esc(g.cena.contexto)}</p><ul>${g.cena.falas.map((f) => `<li><strong>${esc(f.quem)}:</strong> <span lang="${lang}">${esc(f.fala)}</span></li>`).join('')}</ul>${g.cena.traducao ? `<p>${esc(g.cena.traducao)}</p>` : ''}` : '';
  return `<p>${esc(g.meta || g.descricao)}</p>`
    + falas
    + (g.secoes.armadilha ? `<h2>${T.armadilha}</h2>${secaoHtml(g.secoes.armadilha, lang)}` : '')
    + (g.secoes.descubra ? `<h2>${T.descubra}</h2>${secaoHtml(g.secoes.descubra, lang)}` : '')
    + (g.em30.length ? `<h2>${T.em30}</h2><ol>${g.em30.map((x) => `<li>${esc(sinal(x))}</li>`).join('')}</ol>` : '')
    + (g.porDentro.length ? `<h2>${T.porDentro}</h2>${g.porDentro.map((s) => secaoHtml(s, lang)).join('')}` : '')
    + (g.frases.length ? `<h2>${T.frases}</h2><ul>${g.frases.map((f) => `<li><span lang="${lang}">${esc(f.alvo)}</span> — ${esc(f.pt)}</li>`).join('')}</ul>` : '')
    + (g.erro ? `<h2>${T.erro}</h2>${g.erro.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}${g.erro.tabela ? tabelaHtml(g.erro.tabela, lang) : ''}` : '')
    + (g.resumo.length ? `<h2>${T.resumo}</h2><ul>${g.resumo.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '')
    + `<p><a href="/curso/${g.idioma}/dia/1">${T.cursoGratis}</a> · <a href="/livros/${g.idioma}">${esc(T.livro(g.nomeIdioma))}</a> · <a href="/gramatica/${g.idioma}">${esc(T.hub(inicialMaiuscula(g.nomeIdioma)))}</a></p>`
    + `<nav aria-label="${esc(T.outros(g.nomeIdioma))}"><ul>${[vizinhos.anterior, vizinhos.proximo].filter(Boolean).map((v) => `<li><a href="${caminhoGuia(v!.idioma, v!.slug)}">${esc(v!.titulo)}</a></li>`).join('')}${outros.map((o) => `<li><a href="${caminhoGuia(o.idioma, o.slug)}">${esc(o.titulo)}</a></li>`).join('')}</ul></nav>`;
}
