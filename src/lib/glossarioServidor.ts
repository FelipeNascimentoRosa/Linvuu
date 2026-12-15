// Leitura do glossário no servidor (fs) e a TRAVA G12. NUNCA importar isto no código do navegador: os JSON ficam fora do bundle.
//
// Um idioma é público só se content/glossario/revisoes.json tiver, para ele, uma revisão com revisor, data e o hash do
// conteúdo exatamente como está agora. Qualquer edição das palavras, dos assuntos, do título ou da descrição muda o hash e
// fecha a página de novo até uma nova revisão. Quem grava a revisão é scripts/glossario-revisar.mjs, depois da leitura humana.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cfMemGet, ehCloudflareWorker } from '../../server/cf-fs.ts';
import { IDIOMAS_GLOSSARIO, type Glossario, type ItemIndiceGlossario, type RevisaoGlossario } from './glossario.ts';

const pasta = (raiz: string) => path.join(raiz, 'content', 'glossario');
const lidos = new Map<string, Glossario | null>();
const revisoesLidas = new Map<string, Record<string, RevisaoGlossario>>();

/** Hash do que o revisor lê: título, descrição e todos os grupos com suas palavras, na ordem. */
export const hashDoGlossario = (g: Pick<Glossario, 'lang' | 'title' | 'desc' | 'groups'>): string =>
  crypto.createHash('sha256').update(JSON.stringify([g.lang, g.title, g.desc, g.groups])).digest('hex');

/** O arquivo do idioma, publicado ou não. Só para o servidor decidir, para a ferramenta de revisão e para os testes. */
export function lerGlossario(raiz: string | undefined, idioma: string): Glossario | null {
  if (!raiz || !(IDIOMAS_GLOSSARIO as readonly string[]).includes(idioma)) return null;
  const k = `${raiz}|${idioma}`;
  if (!lidos.has(k)) {
    let g: Glossario | null = null;
    try { const raw = ehCloudflareWorker() ? cfMemGet(`content/glossario/${idioma}.json`) : fs.readFileSync(path.join(pasta(raiz), `${idioma}.json`), 'utf8'); g = raw ? JSON.parse(raw) as Glossario : null; } catch { g = null; }
    lidos.set(k, g);
  }
  return lidos.get(k) ?? null;
}

export function lerRevisoes(raiz: string | undefined): Record<string, RevisaoGlossario> {
  if (!raiz) return {};
  if (!revisoesLidas.has(raiz)) {
    let r: Record<string, RevisaoGlossario> = {};
    try { const raw = ehCloudflareWorker() ? cfMemGet('content/glossario/revisoes.json') : fs.readFileSync(path.join(pasta(raiz), 'revisoes.json'), 'utf8'); r = raw ? (JSON.parse(raw) as { revisoes?: Record<string, RevisaoGlossario> }).revisoes ?? {} : {}; } catch { r = {}; }
    revisoesLidas.set(raiz, r);
  }
  return revisoesLidas.get(raiz)!;
}

/** A revisão vale quando tem revisor, data (AAAA-MM-DD) e o hash do conteúdo de agora. */
export function revisaoValida(g: Glossario, r: RevisaoGlossario | undefined): boolean {
  return !!r && typeof r.revisor === 'string' && r.revisor.trim().length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(String(r.data)) && r.hash === hashDoGlossario(g);
}

/** O glossário só existe para o público se passou pela revisão humana (G12). Sem ela devolve `null`, como se não existisse. */
export function glossarioPublico(raiz: string | undefined, idioma: string): Glossario | null {
  const g = lerGlossario(raiz, idioma);
  return g && revisaoValida(g, lerRevisoes(raiz)[idioma]) ? g : null;
}

export const contarPalavras = (g: Glossario) => g.groups.reduce((n, x) => n + x.words.length, 0);

/** Idiomas publicados (já revisados), na ordem de IDIOMAS_GLOSSARIO. */
export function indiceDosGlossarios(raiz: string | undefined): ItemIndiceGlossario[] {
  const saida: ItemIndiceGlossario[] = [];
  for (const id of IDIOMAS_GLOSSARIO) {
    const g = glossarioPublico(raiz, id);
    if (g) saida.push({ idioma: id, nome: g.name, palavras: contarPalavras(g), grupos: g.groups.length, assuntos: g.groups.map((s) => s.cat) });
  }
  return saida;
}

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const idioma_de = (lang: string) => (lang === 'br' ? 'pt-BR' : lang);

/** HTML simples do glossário, para quem não executa JavaScript (rastreadores e IAs): mesmo conteúdo da página (src/pages/Glossario.tsx). */
export function glossarioParaHtml(g: Glossario, rotulos: { palavra: string; traducao: string; categorias: string; voltar: string }): string {
  const lang = idioma_de(g.lang);
  const ancora = (i: number) => `assunto-${i + 1}`;
  return `<p>${esc(g.desc)}</p>`
    + `<nav aria-label="${esc(rotulos.categorias)}"><ul>${g.groups.map((x, i) => `<li><a href="#${ancora(i)}">${esc(x.cat)}</a></li>`).join('')}</ul></nav>`
    + g.groups.map((x, i) => `<h2 id="${ancora(i)}">${esc(x.cat)}</h2><table><thead><tr><th scope="col">${esc(rotulos.palavra)}</th><th scope="col">${esc(rotulos.traducao)}</th></tr></thead><tbody>${x.words.map(([a, b]) => `<tr><td lang="${lang}">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`).join('')
    + `<p><a href="/glossario">${esc(rotulos.voltar)}</a></p>`;
}
