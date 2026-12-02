/** Registro final da sessão em ciclos na revisão espaçada (só Web; o APK tem a revisão própria).
 *
 *  Tudo o que foi praticado entra no FSRS: o bloco de exercícios (com ou sem erro; fala autoavaliada conta) e o bloco de
 *  vocabulário (cada palavra: «Lembrei» ou «Preciso rever»; palavra sem avaliação conta como «rever», porque lembrar não foi demonstrado).
 *  Import dinâmico atrás de `VITE_ALVO`: o APK não leva este código. */
import type { SessaoAula } from '../aulas';
import { palavrasComoExercicios } from './itensRevisaveis';

export interface ResultadosSessao { ex: Record<number, boolean>; voc: Record<number, boolean> }
export interface ResumoRegistro {
  /** o registro foi gravado (ou já existia para esta versão do conteúdo) */
  gravado: boolean;
  /** itens a rever hoje (erros e palavras marcadas «Preciso rever») */
  pendentes: number;
  /** primeira volta espaçada agendada (ISO), a mais próxima entre os blocos da sessão */
  proxima: string | null;
  /** exercícios corrigidos pela máquina: acertos e total (fala autoavaliada não entra na conta) */
  acertos: number; total: number;
}
export const SEM_REGISTRO: ResumoRegistro = { gravado: false, pendentes: 0, proxima: null, acertos: 0, total: 0 };

export async function registrarSessao(idioma: string, aula: number, sessao: SessaoAula, r: ResultadosSessao): Promise<ResumoRegistro> {
  if (import.meta.env.VITE_ALVO === 'apk') return SEM_REGISTRO;
  try {
    const [{ armazemRevisao, sincronizarRevisao }, { registrarPratica, numeroDaSessao }, { pendentesRevisao }, { fsrsDoRegistro }, { corrigivel }] = await Promise.all([
      import('../revisaoWeb/armazem'), import('../revisaoWeb/pratica'), import('../revisao/revisaoModelo'), import('../revisao/espacadoModelo'), import('../revisaoWeb/pratica'),
    ]);
    const n = numeroDaSessao(sessao.sessao);
    if (!n) return SEM_REGISTRO;
    const alvos: { bloco: number; itens: ReturnType<typeof palavrasComoExercicios>; respostas: Record<number, boolean> }[] = [];
    const idxEx = sessao.blocos.findIndex((b) => b.tipo === 'exercicios');
    const blocoEx = idxEx >= 0 ? sessao.blocos[idxEx] : undefined;
    if (blocoEx?.tipo === 'exercicios') alvos.push({ bloco: idxEx + 1, itens: blocoEx.itens, respostas: r.ex });
    const idxPal = sessao.blocos.findIndex((b) => b.tipo === 'palavras');
    const blocoPal = idxPal >= 0 ? sessao.blocos[idxPal] : undefined;
    if (blocoPal?.tipo === 'palavras') {
      const itens = palavrasComoExercicios(blocoPal.itens);
      alvos.push({ bloco: idxPal + 1, itens, respostas: Object.fromEntries(itens.map((_, i) => [i, r.voc[i] === true])) });
    }
    let gravou = false;
    for (const a of alvos) { if (registrarPratica(armazemRevisao, { idioma, aula, sessao: n, bloco: a.bloco }, a.itens, a.respostas)) gravou = true; }
    if (gravou) void sincronizarRevisao(idioma);
    const registros = armazemRevisao.ler(idioma).filter((x) => x.aula === aula && x.sessao === n && alvos.some((a) => a.bloco === x.bloco));
    let pendentes = 0; let proxima: string | null = null;
    for (const x of registros) {
      if (x.revisao) pendentes += pendentesRevisao(x.revisao).length;
      const f = x.revisao ? fsrsDoRegistro(x.espacado ?? null, x.revisao.em) : null;
      if (f && (!proxima || f.due < proxima)) proxima = f.due;
    }
    let acertos = 0, total = 0;
    if (blocoEx?.tipo === 'exercicios') blocoEx.itens.forEach((e, i) => { if (corrigivel(e) && typeof r.ex[i] === 'boolean') { total++; if (r.ex[i]) acertos++; } });
    return { gravado: registros.length > 0, pendentes, proxima, acertos, total };
  } catch {
    return SEM_REGISTRO;
  }
}
