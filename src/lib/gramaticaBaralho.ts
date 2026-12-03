// Baralho de frases de ouro: as frases públicas de cada guia de gramática (src/lib/gramaticaGuias.ts) como cartões de revisão espaçada.
// Módulo puro (sem fs, sem DOM): tipos e o identificador estável do cartão, usados no servidor (montagem) e no navegador (sessão).
// Só entram as frases que o guia já publica. Treino, chave e glossário do livro continuam fora.

export interface CartaoFrase {
  /** Estável entre edições do guia: `<slug>:<hash do texto na língua estudada>`. Mudar a ordem das frases não perde o progresso. */
  id: string;
  /** Frase na língua estudada. */
  alvo: string;
  /** Tradução, na língua do site. */
  pt: string;
  /** Guia de onde a frase vem. */
  slug: string;
}
export interface UnidadeBaralho {
  slug: string; num: number; titulo: string; nivel: string;
  /** A regra em 30 segundos (no máximo 3 itens): aparece em «ver a regra» no verso do cartão. */
  em30: string[];
}
export interface Baralho {
  idioma: string;
  /** BCP 47 da língua estudada. */
  lang: string;
  emIngles: boolean;
  nome: string;
  unidades: UnidadeBaralho[];
  /** Na ordem natural do livro (capítulo, depois posição na tabela). */
  cartoes: CartaoFrase[];
}

/** FNV-1a de 32 bits em base 36: curto, sem dependência e igual no servidor e no navegador. */
export function hashFrase(texto: string): string {
  let h = 0x811c9dc5;
  const t = texto.normalize('NFC').trim();
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
export const idFrase = (slug: string, alvo: string) => `${slug}:${hashFrase(alvo)}`;
export const caminhoFrases = (idioma: string) => `/curso/${idioma}/frases`;
