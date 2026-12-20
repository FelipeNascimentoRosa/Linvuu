import { trilhaRu } from './trilhaRusso';

export type Jornada = { etapa: number; completas: number; fila: number[]; rever: number[] };
export const chaveTrilha = (uid?: string) => 'linvuu:trilha-ru:v1:' + (uid ? 'uid:' + uid : 'visitante');
export function iniciarEtapa(etapa = 0, completas = 0): Jornada {
  return { etapa, completas, fila: trilhaRu[etapa].desafios.map((_, i) => i), rever: [] };
}

export function restaurarTrilha(texto: string | null): Jornada {
  if (texto) try {
    const j: Jornada = JSON.parse(texto);
    const valido = (v: number, max: number) => Number.isInteger(v) && v >= 0 && v <= max;
    if (!valido(j.etapa, trilhaRu.length - 1) || !valido(j.completas, trilhaRu.length) || j.etapa > j.completas) return iniciarEtapa();
    const max = trilhaRu[j.etapa].desafios.length - 1;
    if ([j.fila, j.rever].every(ids => Array.isArray(ids) && new Set(ids).size === ids.length && ids.every(i => valido(i, max)))) {
      return { etapa: j.etapa, completas: j.completas, fila: j.fila, rever: j.rever };
    }
  } catch { /* O aluno pode continuar mesmo se o registro local estiver danificado. */ }
  return iniciarEtapa();
}

export function avancarTrilha(j: Jornada, acertou: boolean): Jornada {
  if (!j.fila.length) return j;
  const [atual, ...resto] = j.fila;
  const rever = acertou || j.rever.includes(atual) ? j.rever : [...j.rever, atual];
  return { ...j, fila: acertou ? resto : [...resto, atual], rever };
}

export function concluirEtapa(j: Jornada): Jornada {
  return j.fila.length ? j : { ...j, completas: Math.max(j.completas, j.etapa + 1) };
}
