// Trava G12 do Guia de bolso para os scripts em Node puro (sitemap, llms.txt, ferramenta de revisão).
// O hash precisa ser idêntico ao de src/lib/guiaBolsoServidor.ts (hashDaSituacao): os testes conferem os dois.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const IDIOMAS_BOLSO = { en: { url: 'ingles', nome: 'inglês' }, es: { url: 'espanhol', nome: 'espanhol' },
  fr: { url: 'frances', nome: 'francês' }, it: { url: 'italiano', nome: 'italiano' }, de: { url: 'alemao', nome: 'alemão' }, ru: { url: 'russo', nome: 'russo' } };
export const pastaBolso = (raiz) => path.join(raiz, 'content', 'guia-bolso');
export const caminhoBolso = (idioma, slug) => `/guia-de-bolso/${IDIOMAS_BOLSO[idioma].url}${slug ? `/${slug}` : ''}`;

export const hashDaSituacao = (s) =>
  crypto.createHash('sha256').update(JSON.stringify([s.idioma, s.slug, s.nome, s.titulo, s.h1, s.descricao, s.intro, s.blocos, s.dialogo, s.palavras, s.armadilha])).digest('hex');

export function lerSituacoes(raiz, idioma) {
  const dir = path.join(pastaBolso(raiz), idioma);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).sort((a, b) => a.ordem - b.ordem);
}

export function lerRevisoes(raiz) {
  try { return JSON.parse(fs.readFileSync(path.join(pastaBolso(raiz), 'revisoes.json'), 'utf8')).revisoes ?? {}; } catch { return {}; }
}

export const revisaoValida = (s, r) => !!r && typeof r.revisor === 'string' && r.revisor.trim().length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(String(r.data)) && r.hash === hashDaSituacao(s);

/** Situações publicadas (revisadas), por idioma: [{ idioma, slug, nome, descricao }]. */
export function situacoesPublicadas(raiz) {
  const rev = lerRevisoes(raiz);
  return Object.keys(IDIOMAS_BOLSO).flatMap((id) => lerSituacoes(raiz, id).filter((s) => revisaoValida(s, rev[`${id}/${s.slug}`])));
}

/** Problemas que impedem publicar (as mesmas regras de títulos e descrições do CI). */
export function problemasDeSeo(s) {
  const p = [];
  const t = `${s.titulo} · Linvuu`.length;
  if (t < 35 || t > 60) p.push(`${s.slug}: title com ${t} caracteres (35–60)`);
  if (s.descricao.length < 120 || s.descricao.length > 160) p.push(`${s.slug}: descrição com ${s.descricao.length} caracteres (120–160)`);
  if (!s.blocos?.length || s.blocos.some((b) => !b.frases?.length)) p.push(`${s.slug}: bloco sem frases`);
  return p;
}
