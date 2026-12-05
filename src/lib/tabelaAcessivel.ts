/**
 * Nome acessível de tabelas com rolagem (a caixa é uma região focável) e das células de cabeçalho em branco.
 * Achados da segunda opinião de acessibilidade (IBM Equal Access, 05/12/2026) e do axe (landmark-unique, empty-table-header):
 * 204 regiões com aria-label vazio, centenas de regiões com o mesmo nome e 14 cabeçalhos de coluna sem texto.
 */
/** "Título: coluna 1, coluna 2, coluna 3". O título nunca fica vazio e as colunas distinguem tabelas do mesmo bloco. */
export function nomeDaTabela(titulo: string | undefined, cabecalho: readonly string[], padrao: string): string {
  const base = (titulo ?? '').trim() || padrao;
  const colunas = cabecalho.map((c) => c.trim()).filter(Boolean).slice(0, 3).join(', ');
  return colunas ? `${base}: ${colunas}` : base;
}
/** Numera os nomes repetidos de uma lista ("Tabela: a, b", "Tabela: a, b (2)", …) para que cada região tenha um nome só. */
export function nomesUnicos(nomes: readonly string[]): string[] {
  const total = new Map<string, number>(), visto = new Map<string, number>();
  nomes.forEach((n) => total.set(n, (total.get(n) ?? 0) + 1));
  return nomes.map((n) => { if ((total.get(n) ?? 0) < 2) return n; const k = (visto.get(n) ?? 0) + 1; visto.set(n, k); return k === 1 ? n : `${n} (${k})`; });
}
/** Texto lido por leitor de tela quando o cabeçalho da coluna é uma célula em branco (canto da tabela). */
export const CABECALHO_EM_BRANCO = 'Item';
