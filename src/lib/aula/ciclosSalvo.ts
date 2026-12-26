import type { ResultadosSessao } from './registroFinal';
import { usuarioDoProgresso } from '../usuarioProgresso';

/** Estado local da sessão em ciclos, isolado por conta (`usuarioDoProgresso`) para duas contas
 *  no mesmo aparelho nunca compartilharem respostas nem posição. */
export type SalvoCiclos = ResultadosSessao & { pos: number; aberturaOk?: boolean; errouAbertura?: boolean };

export function chaveLocalCiclos(c: string): string {
  const u = usuarioDoProgresso();
  return u ? `linvuu:ciclos:v1:uid:${u}:${c}` : `linvuu:ciclos:v1:${c}`;
}

export function lerSalvoCiclos(c: string): SalvoCiclos {
  try {
    const v = JSON.parse(localStorage.getItem(chaveLocalCiclos(c)) ?? 'null');
    if (v && typeof v === 'object') {
      return {
        pos: Number.isInteger(v.pos) && v.pos >= 0 ? v.pos : 0,
        ex: v.ex && typeof v.ex === 'object' ? v.ex : {},
        voc: v.voc && typeof v.voc === 'object' ? v.voc : {},
        aberturaOk: !!v.aberturaOk,
        errouAbertura: !!v.errouAbertura,
      };
    }
  } catch { /* armazenamento bloqueado ou JSON inválido: começa do zero */ }
  return { pos: 0, ex: {}, voc: {} };
}

export function gravarSalvoCiclos(c: string, v: SalvoCiclos): void {
  try {
    const anterior=lerSalvoCiclos(c);
    localStorage.setItem(chaveLocalCiclos(c), JSON.stringify({...v,pos:Math.max(v.pos,anterior.pos)}));
    if(v.pos>anterior.pos)window.dispatchEvent(new Event('linvuu:pratica-local'));
  } catch { /* cheio ou bloqueado */ }
}
