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
/** Texto lido por leitor de tela quando o cabeçalho da coluna é uma célula em branco (canto da tabela). */
export const CABECALHO_EM_BRANCO = 'Item';
