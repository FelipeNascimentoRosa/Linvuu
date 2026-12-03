/** Revisão espaçada das frases de ouro (modelo puro, sem DOM nem relógio próprio: tudo recebe `agora`).
 *
 *  - Motor: o mesmo adaptador do ts-fsrs do resto do app (retenção 0,9, fuzz, dia civil LOCAL), mas sem passos em minutos
 *    (`criarMotorEmDias`): quem estuda uma vez por dia recebe sempre um intervalo em dias, e o cartão vence à meia-noite local.
 *  - Fila do dia: vencidos (os mais atrasados primeiro) + novas até a cota do dia, 1 nova a cada 3 revisões.
 *  - A cota conta ESTREIAS registradas hoje, não cartões novos na tela: recarregar a página não reabre a cota.
 *  - Estado do aluno: só neste aparelho (e na conta, quando houver login, por aparelho). Nada é enviado ao servidor. */
import { cartaoNovo, criarMotorEmDias, diaCivil, NOTAS, rotuloIntervalo, validarFsrs, type Fsrs, type Nota } from '../revisao/fsrsAdaptador';
import type { Baralho, CartaoFrase } from '../gramaticaBaralho';

export const NOVAS_POR_DIA = 3;
export const LIMITE_REGISTRO = 1500;
export const MADURA_DIAS = 21;
const motor = criarMotorEmDias();

export interface Marca { id: string; nota: Nota; em: string; nova: boolean }
export interface EstadoFrases { versao: 1; cartoes: Record<string, Fsrs>; registro: Marca[] }
export const estadoVazio = (): EstadoFrases => ({ versao: 1, cartoes: {}, registro: [] });

const ehData = (v: unknown) => typeof v === 'string' && Number.isFinite(Date.parse(v));
const validarMarca = (m: unknown): m is Marca => !!m && typeof m === 'object' && typeof (m as Marca).id === 'string' && (NOTAS as readonly string[]).includes((m as Marca).nota) && ehData((m as Marca).em) && typeof (m as Marca).nova === 'boolean';

/** Lê o que veio do disco. O que não passa no validador é descartado, nunca consertado. */
export function normalizarEstado(bruto: unknown): EstadoFrases {
  if (!bruto || typeof bruto !== 'object' || (bruto as EstadoFrases).versao !== 1) return estadoVazio();
  const { cartoes, registro } = bruto as EstadoFrases;
  const c: Record<string, Fsrs> = {};
  if (cartoes && typeof cartoes === 'object' && !Array.isArray(cartoes)) for (const [id, f] of Object.entries(cartoes)) if (/^[a-z0-9-]+:[a-z0-9]+$/.test(id) && validarFsrs(f)) c[id] = f;
  const r = Array.isArray(registro) ? registro.filter(validarMarca).slice(-LIMITE_REGISTRO) : [];
  return { versao: 1, cartoes: c, registro: r };
}

/** Junta dois estados (o do visitante e o da conta). Cada cartão fica uma vez, com a revisão mais recente; as marcas se somam sem repetir. */
export function fundirEstados(a: EstadoFrases, b: EstadoFrases): EstadoFrases {
  const cartoes: Record<string, Fsrs> = { ...a.cartoes };
  for (const [id, f] of Object.entries(b.cartoes)) { const x = cartoes[id]; if (!x || Date.parse(f.last_review) > Date.parse(x.last_review)) cartoes[id] = f; }
  const vistas = new Set<string>();
  const registro = [...a.registro, ...b.registro].filter((m) => { const k = `${m.id}|${m.em}`; return vistas.has(k) ? false : (vistas.add(k), true); })
    .sort((x, y) => Date.parse(x.em) - Date.parse(y.em)).slice(-LIMITE_REGISTRO);
  return { versao: 1, cartoes, registro };
}

export const estreiasHoje = (e: EstadoFrases, agora: number) => e.registro.filter((m) => m.nova && diaCivil(Date.parse(m.em)) === diaCivil(agora)).length;
export const cotaDeNovas = (e: EstadoFrases, agora: number, porDia = NOVAS_POR_DIA) => Math.max(0, porDia - estreiasHoje(e, agora));

const venceu = (f: Fsrs, agora: number) => Date.parse(f.due) <= agora;
/** Cartões do baralho que já estão em estudo e venceram, os mais atrasados primeiro. */
export function vencidos(b: Baralho, e: EstadoFrases, agora: number, unidade?: string): CartaoFrase[] {
  return b.cartoes.filter((c) => (!unidade || c.slug === unidade) && e.cartoes[c.id] && venceu(e.cartoes[c.id], agora))
    .sort((x, y) => Date.parse(e.cartoes[x.id].due) - Date.parse(e.cartoes[y.id].due));
}
export const novos = (b: Baralho, e: EstadoFrases, unidade?: string): CartaoFrase[] => b.cartoes.filter((c) => (!unidade || c.slug === unidade) && !e.cartoes[c.id]);

export interface ItemFila { id: string; nova: boolean; /** segunda passada da mesma sessão depois de «De novo»: não mexe no agendamento */ reforco: boolean }
/** Fila da sessão. Com `unidade` (vindo de um guia), o aluno pediu aquelas frases: todas entram, sem a cota do dia. */
export function montarFila(b: Baralho, e: EstadoFrases, agora: number, opc: { unidade?: string; porDia?: number } = {}): ItemFila[] {
  const rev = vencidos(b, e, agora, opc.unidade);
  const nov = opc.unidade ? novos(b, e, opc.unidade) : novos(b, e).slice(0, cotaDeNovas(e, agora, opc.porDia));
  const fila: ItemFila[] = [];
  let n = 0;
  rev.forEach((c, i) => { fila.push({ id: c.id, nova: false, reforco: false }); if ((i + 1) % 3 === 0 && n < nov.length) fila.push({ id: nov[n++].id, nova: true, reforco: false }); });
  for (; n < nov.length; n++) fila.push({ id: nov[n].id, nova: true, reforco: false });
  return fila;
}

export const baseDoCartao = (e: EstadoFrases, id: string, agora: number): Fsrs => e.cartoes[id] ?? cartaoNovo(agora);
export interface Previsao { rotulo: string; due: string }
/** O que cada botão agendaria, para mostrar o intervalo antes de o aluno escolher. */
export function previsoes(e: EstadoFrases, id: string, agora: number): Record<Nota, Previsao> {
  const p = motor.proximos(baseDoCartao(e, id, agora), agora);
  return Object.fromEntries(NOTAS.map((n) => [n, { rotulo: rotuloIntervalo(p[n], agora), due: p[n].due }])) as Record<Nota, Previsao>;
}
/** Grava a nota: agenda pelo FSRS e registra a marca (a estreia é a primeira avaliação do cartão). */
export function avaliarCartao(e: EstadoFrases, id: string, nota: Nota, agora: number): EstadoFrases {
  const nova = !e.cartoes[id];
  const proximo = motor.proximos(baseDoCartao(e, id, agora), agora)[nota];
  return { versao: 1, cartoes: { ...e.cartoes, [id]: proximo }, registro: [...e.registro, { id, nota, em: new Date(agora).toISOString(), nova }].slice(-LIMITE_REGISTRO) };
}

export interface Contagens { total: number; novos: number; vencidas: number; emEstudo: number; maduras: number; cota: number }
export function contagens(b: Baralho, e: EstadoFrases, agora: number): Contagens {
  const doBaralho = b.cartoes.filter((c) => e.cartoes[c.id]);
  return { total: b.cartoes.length, novos: b.cartoes.length - doBaralho.length, vencidas: vencidos(b, e, agora).length, emEstudo: doBaralho.length, maduras: doBaralho.filter((c) => e.cartoes[c.id].scheduled_days >= MADURA_DIAS).length, cota: cotaDeNovas(e, agora) };
}
/** Quantas frases vencem em cada dia civil local, de hoje (que inclui o atrasado) a hoje + dias − 1. */
export function previsaoDosDias(b: Baralho, e: EstadoFrases, agora: number, dias = 7): number[] {
  const hoje = diaCivil(agora);
  const saida = new Array<number>(dias).fill(0);
  for (const c of b.cartoes) { const f = e.cartoes[c.id]; if (!f) continue; const k = Math.max(0, diaCivil(Date.parse(f.due)) - hoje); if (k < dias) saida[k]++; }
  return saida;
}
/** Vencidas agora entre TODOS os cartões gravados (não precisa do baralho): alimenta o cartão da página do curso. */
export const vencidasGravadas = (e: EstadoFrases, agora: number) => Object.values(e.cartoes).filter((f) => venceu(f, agora)).length;
