// Usuário dono do progresso local (null = visitante). Módulo próprio, sem dependências, para que progresso.ts e
// metaSemanal.ts leiam o mesmo estado sem importar um ao outro (o ciclo apontado pelo madge em 04/12/2026).
let usuarioAtual: string | null = null;
export const usuarioDoProgresso = () => usuarioAtual;
/** Troca o usuário; devolve true quando mudou. Quem chama (progresso.ts) avisa a página. */
export function trocarUsuarioProgresso(uid: string | null): boolean {
  if (usuarioAtual === uid) return false;
  usuarioAtual = uid;
  return true;
}
