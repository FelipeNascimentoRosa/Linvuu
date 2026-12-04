// Trava G12 do glossário, versão para scripts Node (seo.mjs, glossario-revisar.mjs, testes).
// A versão do servidor é src/lib/glossarioServidor.ts: as duas precisam dar o mesmo hash e a mesma decisão
// (scripts/testar-glossario.ts compara). Um idioma só é público com revisão humana registrada em
// content/glossario/revisoes.json (revisor, data e o hash do conteúdo exatamente como está agora).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const IDIOMAS_GLOSSARIO = ['en', 'es', 'fr', 'it', 'de', 'ru', 'br'];
export const pastaGlossario = (raiz) => path.join(raiz, 'content', 'glossario');

export const hashDoGlossario = (g) => crypto.createHash('sha256').update(JSON.stringify([g.lang, g.title, g.desc, g.groups])).digest('hex');

export function lerGlossario(raiz, idioma) {
  try { return JSON.parse(fs.readFileSync(path.join(pastaGlossario(raiz), `${idioma}.json`), 'utf8')); } catch { return null; }
}
export function lerRevisoes(raiz) {
  try { return JSON.parse(fs.readFileSync(path.join(pastaGlossario(raiz), 'revisoes.json'), 'utf8')).revisoes ?? {}; } catch { return {}; }
}
export const revisaoValida = (g, r) => !!r && typeof r.revisor === 'string' && r.revisor.trim().length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(String(r.data)) && r.hash === hashDoGlossario(g);

/** Idiomas com revisão válida, na ordem de IDIOMAS_GLOSSARIO. */
export function glossariosPublicados(raiz) {
  const rev = lerRevisoes(raiz);
  return IDIOMAS_GLOSSARIO.filter((id) => { const g = lerGlossario(raiz, id); return !!g && revisaoValida(g, rev[id]); });
}

/** Faixas de SEO do projeto (título + « · Linvuu» entre 35 e 60; descrição entre 120 e 160). */
export function problemasDeSeo(g) {
  const p = [];
  const t = `${g.title} · Linvuu`.length;
  if (t < 35 || t > 60) p.push(`título com ${t} caracteres (faixa 35–60 com « · Linvuu»)`);
  if (g.desc.length < 120 || g.desc.length > 160) p.push(`descrição com ${g.desc.length} caracteres (faixa 120–160)`);
  return p;
}
