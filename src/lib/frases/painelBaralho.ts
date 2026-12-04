/** Painel do baralho de frases de ouro (seções «Baralho» e «Previsão»): modelo puro, sem DOM nem relógio próprio.
 *
 *  - A chance de lembrar vem da curva de esquecimento do FSRS-6 que o próprio ts-fsrs traz (`forgetting_curve`, com os
 *    parâmetros do app), não de uma exponencial feita à mão: por definição do FSRS, a lembrança cai a 90% quando passa
 *    um intervalo igual à estabilidade, e o teste confere isso.
 *  - «Firmes» usa a mesma régua da tela inicial (intervalo agendado de 21 dias ou mais, `MADURA_DIAS`).
 *  - Nada é enviado a servidor: tudo sai do estado deste aparelho. */
import { forgetting_curve } from 'ts-fsrs';
import { diaCivil, MS_DIA, PARAMETROS, type Fsrs } from '../revisao/fsrsAdaptador';
import { MADURA_DIAS, vencidos, type EstadoFrases } from './baralhoModelo';
import type { Baralho, CartaoFrase } from '../gramaticaBaralho';

/** Chance prevista de lembrar (0 a 1) no instante `em`. */
export const lembranca = (f: Fsrs, em: number): number =>
  forgetting_curve(PARAMETROS.w, Math.max(0, (em - Date.parse(f.last_review)) / MS_DIA), Math.max(f.stability, 0.01));

export type Filtro = 'todos' | 'novas' | 'aprendendo' | 'revisao' | 'firmes';
export const FILTROS: readonly Filtro[] = ['todos', 'novas', 'aprendendo', 'revisao', 'firmes'];
export type EstadoCartao = 'nova' | 'aprendendo' | 'revisao' | 'reaprendendo';

export interface Linha {
  cartao: CartaoFrase;
  estado: EstadoCartao;
  /** Meia-vida da memória, em dias; `null` se a frase ainda não foi vista. */
  estabilidade: number | null;
  /** 1 a 10; `null` se ainda não foi vista. */
  dificuldade: number | null;
  /** Dias civis até vencer (0 = hoje, negativo = atrasada); `null` se ainda não foi vista. */
  dias: number | null;
  /** Chance de lembrar agora; `null` se ainda não foi vista. */
  lembranca: number | null;
}

const ESTADO: Record<number, EstadoCartao> = { 1: 'aprendendo', 2: 'revisao', 3: 'reaprendendo' };
const sem = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const linhaDe = (c: CartaoFrase, e: EstadoFrases, agora: number): Linha => {
  const f = e.cartoes[c.id];
  if (!f) return { cartao: c, estado: 'nova', estabilidade: null, dificuldade: null, dias: null, lembranca: null };
  return { cartao: c, estado: ESTADO[f.state] ?? 'revisao', estabilidade: f.stability, dificuldade: f.difficulty, dias: diaCivil(Date.parse(f.due)) - diaCivil(agora), lembranca: lembranca(f, agora) };
};

const passa = (l: Linha, f: Fsrs | undefined, filtro: Filtro): boolean =>
  filtro === 'todos' ? true
    : filtro === 'novas' ? !f
      : filtro === 'aprendendo' ? l.estado === 'aprendendo' || l.estado === 'reaprendendo'
        : filtro === 'revisao' ? l.estado === 'revisao'
          : !!f && f.scheduled_days >= MADURA_DIAS;

/** Frases do baralho com o estado de memória de cada uma, filtradas por estado e por busca (sem acento, na frase, na tradução e no título do guia). */
export function linhasDoBaralho(b: Baralho, e: EstadoFrases, agora: number, busca = '', filtro: Filtro = 'todos'): Linha[] {
  const q = sem(busca.trim());
  const titulos = new Map(b.unidades.map((u) => [u.slug, sem(u.titulo)]));
  const saida: Linha[] = [];
  for (const c of b.cartoes) {
    const l = linhaDe(c, e, agora);
    if (!passa(l, e.cartoes[c.id], filtro)) continue;
    if (q && !sem(c.alvo).includes(q) && !sem(c.pt).includes(q) && !(titulos.get(c.slug) ?? '').includes(q)) continue;
    saida.push(l);
  }
  return saida;
}

export interface Painel {
  total: number; novas: number; vencidas: number; aprendendo: number; firmes: number;
  /** Média da chance de lembrar, só entre as frases já vistas; `null` se nenhuma foi vista. */
  recallMedio: number | null;
  /** Média da estabilidade, em dias, só entre as já vistas; `null` se nenhuma foi vista. */
  estabilidadeMedia: number | null;
}

export function painelDoBaralho(b: Baralho, e: EstadoFrases, agora: number): Painel {
  const vistas = b.cartoes.map((c) => e.cartoes[c.id]).filter((f): f is Fsrs => !!f);
  const media = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
  return {
    total: b.cartoes.length,
    novas: b.cartoes.length - vistas.length,
    vencidas: vencidos(b, e, agora).length,
    aprendendo: vistas.filter((f) => f.state === 1 || f.state === 3).length,
    firmes: vistas.filter((f) => f.scheduled_days >= MADURA_DIAS).length,
    recallMedio: media(vistas.map((f) => lembranca(f, agora))),
    estabilidadeMedia: media(vistas.map((f) => f.stability)),
  };
}

/** Lembrança média prevista, dia a dia, de hoje (índice 0) até hoje + `dias`, SE o aluno parasse de revisar. `null` se nenhuma frase foi vista. */
export function curvaDeEsquecimento(b: Baralho, e: EstadoFrases, agora: number, dias = 30): number[] | null {
  const vistas = b.cartoes.map((c) => e.cartoes[c.id]).filter((f): f is Fsrs => !!f);
  if (!vistas.length) return null;
  return Array.from({ length: dias + 1 }, (_, d) => vistas.reduce((s, f) => s + lembranca(f, agora + d * MS_DIA), 0) / vistas.length);
}
