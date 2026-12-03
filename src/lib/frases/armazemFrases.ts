/** Armazém do baralho de frases no navegador: `localStorage` (`linvuu:frases:v1:<dono>:<idioma>`), um arquivo por idioma e por dono
 *  (visitante ou uid). Nada vai ao servidor. Ao entrar na conta, o que foi feito como visitante é fundido na conta, cartão a cartão. */
import { usuarioDoProgresso } from '../progresso';
import { estadoVazio, fundirEstados, normalizarEstado, vencidasGravadas, type EstadoFrases } from './baralhoModelo';

export const EVENTO_FRASES = 'linvuu:frases-web';
export const VISITANTE = 'visitante';
const PREFIXO = 'linvuu:frases:v1';
type Disco = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const IDIOMA = /^[a-z]{2}$/;
const chave = (dono: string, idioma: string) => `${PREFIXO}:${dono}:${idioma}`;

export function criarArmazemFrases(disco: Disco, dono: () => string, avisar: () => void = () => {}) {
  const lerDe = (d: string, idioma: string): EstadoFrases => {
    if (!IDIOMA.test(idioma)) return estadoVazio();
    try { return normalizarEstado(JSON.parse(disco.getItem(chave(d, idioma)) ?? 'null')); } catch { return estadoVazio(); }
  };
  const ler = (idioma: string) => lerDe(dono(), idioma);
  const gravar = (idioma: string, e: EstadoFrases): boolean => {
    if (!IDIOMA.test(idioma)) return false;
    try { disco.setItem(chave(dono(), idioma), JSON.stringify(e)); avisar(); return true; } catch { return false; }
  };
  /** Com login: traz o que o visitante já tinha feito neste aparelho e apaga o arquivo do visitante. */
  const adotarVisitante = (idioma: string): boolean => {
    const d = dono();
    if (d === VISITANTE || !IDIOMA.test(idioma)) return false;
    const v = lerDe(VISITANTE, idioma);
    if (!Object.keys(v.cartoes).length && !v.registro.length) return false;
    if (!gravar(idioma, fundirEstados(lerDe(d, idioma), v))) return false;
    try { disco.removeItem(chave(VISITANTE, idioma)); } catch { /* o arquivo antigo fica; a fusão é idempotente */ }
    return true;
  };
  const vencidas = (idioma: string, agora = Date.now()) => vencidasGravadas(ler(idioma), agora);
  return { ler, gravar, adotarVisitante, vencidas };
}

const disco = (): Disco => (typeof localStorage !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => { throw new Error('sem armazenamento'); }, removeItem: () => {} });
export const armazemFrases = criarArmazemFrases(
  { getItem: (k) => disco().getItem(k), setItem: (k, v) => disco().setItem(k, v), removeItem: (k) => disco().removeItem(k) },
  () => usuarioDoProgresso() ?? VISITANTE,
  () => { try { window.dispatchEvent(new Event(EVENTO_FRASES)); } catch { /* fora do navegador */ } },
);
