import { usuarioDoProgresso } from './usuarioProgresso';

export type MetaSemanal = 2 | 3 | 5;
export const EVENTO_META_SEMANAL = 'linvuu:meta-semanal';
const CHAVE = 'linvuu:meta-semanal:v1';

interface EstadoMeta {
  meta: MetaSemanal;
  semana: string;
  dias: string[];
}

const chave = () => {
  const uid = usuarioDoProgresso();
  return uid ? `${CHAVE}:uid:${uid}` : CHAVE;
};

/** Calcula identificador ISO da semana local (YYYY-Www) para agrupar sessões concluídas sem depender de servidor. */
export function semanaAtual(data = new Date()): string {
  const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const inicioAno = new Date(d.getFullYear(), 0, 1);
  const semana = Math.ceil(((d.getTime() - inicioAno.getTime()) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-W${String(semana).padStart(2, '0')}`;
}

function lerEstado(): EstadoMeta {
  const atual = semanaAtual();
  try {
    const raw = JSON.parse(localStorage.getItem(chave()) ?? '{}') as Partial<EstadoMeta>;
    const meta: MetaSemanal = raw.meta === 2 || raw.meta === 3 || raw.meta === 5 ? raw.meta : 3;
    const dias = raw.semana === atual && Array.isArray(raw.dias)
      ? raw.dias.filter((x): x is string => typeof x === 'string' && /^[a-z]{2,3}:[1-9]\d*$/.test(x))
      : [];
    return { meta, semana: atual, dias: [...new Set(dias)] };
  } catch {
    return { meta: 3, semana: atual, dias: [] };
  }
}

function salvarEstado(estado: EstadoMeta) {
  try {
    localStorage.setItem(chave(), JSON.stringify(estado));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(EVENTO_META_SEMANAL));
    }
  } catch {
    /* navegador sem armazenamento local */
  }
}

export function lerMetaSemanal(): { meta: MetaSemanal; concluidasSemana: number; semana: string } {
  const s = lerEstado();
  return { meta: s.meta, concluidasSemana: s.dias.length, semana: s.semana };
}

export function definirMetaSemanal(meta: MetaSemanal): void {
  const s = lerEstado();
  salvarEstado({ ...s, meta });
}

export function registrarSessaoSemana(idioma: string, dia: number): void {
  if (!/^[a-z]{2,3}$/.test(idioma) || !Number.isInteger(dia) || dia < 1) return;
  const s = lerEstado();
  const item = `${idioma}:${dia}`;
  if (s.dias.includes(item)) return;
  salvarEstado({ ...s, dias: [...s.dias, item] });
}
