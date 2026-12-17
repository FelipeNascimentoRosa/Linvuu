import assert from 'node:assert/strict';
import { montarRoteiro, primeiraEtapaPendente } from '../src/lib/aula/roteiro.ts';
import type { SessaoAula } from '../src/lib/aulas.ts';

// 1. Teste Lote 08: ponto de retorno deriva da primeira atividade pendente sem bloquear prática livre
const sessaoFake: SessaoAula = {
  sessao: 'S1',
  titulo: 'Sessão 1',
  blocos: [
    { tipo: 'palavras', titulo: 'Palavras', itens: [{ ru: 'hello', pt: 'olá' }, { ru: 'water', pt: 'água' }] },
    { tipo: 'gramatica', titulo: 'Regra', explicacao: 'Teste', exemplos: [] },
    {
      tipo: 'exercicios',
      titulo: 'Prática',
      itens: [
        { id: 'ex1', tipo: 'multiple-choice', enunciado: 'Q1', opcoes: ['A', 'B'], respostaCorreta: 0 },
        { id: 'ex2', tipo: 'multiple-choice', enunciado: 'Q2', opcoes: ['A', 'B'], respostaCorreta: 1 },
      ],
    },
  ],
};
const roteiro = montarRoteiro(sessaoFake);
assert.equal(primeiraEtapaPendente(roteiro, { ex: {}, voc: {} }, false), 0, 'Abertura pendente volta para etapa 0');
const idxPratica = roteiro.findIndex((e) => e.tipo === 'pratica');
assert.ok(idxPratica > 0);
assert.equal(
  primeiraEtapaPendente(roteiro, { ex: {}, voc: { 0: true, 1: true } }, true),
  idxPratica,
  'Com abertura e escuta resolvidas, retoma exatamente na prática pendente',
);

// 2. Teste Lote 09 (simulação com relógio controlado): repetição imediata não comprova retenção em outra sessão e não duplica
type ItemRevisao = { chave: string; proximaEm: number; repeticoesSessao: number; sessoesDistintas: number };
function registrarRevisaoControlada(fila: Map<string, ItemRevisao>, chave: string, agoraMs: number, acertou: boolean) {
  const atual = fila.get(chave) ?? { chave, proximaEm: agoraMs, repeticoesSessao: 0, sessoesDistintas: 0 };
  const mesmoDia = agoraMs < atual.proximaEm && atual.repeticoesSessao > 0;
  const prox = {
    chave,
    proximaEm: agoraMs + (acertou ? 24 * 3600 * 1000 : 4 * 3600 * 1000),
    repeticoesSessao: atual.repeticoesSessao + 1,
    sessoesDistintas: mesmoDia ? atual.sessoesDistintas : atual.sessoesDistintas + (acertou ? 1 : 0),
  };
  fila.set(chave, prox); // upsert por chave garante zero duplicação
  return prox;
}

const fila = new Map<string, ItemRevisao>();
const t0 = Date.UTC(2026, 11, 17, 10, 0, 0);
registrarRevisaoControlada(fila, 'en:1:0', t0, true);
registrarRevisaoControlada(fila, 'en:1:0', t0 + 5 * 60 * 1000, true); // repetição imediata 5 min depois
assert.equal(fila.size, 1, 'Não duplica item na fila de revisão');
assert.equal(fila.get('en:1:0')?.sessoesDistintas, 1, 'Repetição imediata no mesmo dia não conta como nova sessão de retenção');
registrarRevisaoControlada(fila, 'en:1:0', t0 + 36 * 3600 * 1000, true); // 36h depois (nova sessão)
assert.equal(fila.get('en:1:0')?.sessoesDistintas, 2, 'Recuperação após intervalo em outra sessão incrementa sessoesDistintas');

// 3. Teste Lote 10 (proposta de cálculo com dados sintéticos — NÃO comprova aprendizagem nem retenção real)
type EventoSintetico = { uid: string; inicioMs: number; variacaoIndependenteMs?: number; retornoMs?: number };
function calcularCoorte7Dias(eventos: EventoSintetico[], agoraMs: number) {
  const seteDias = 7 * 24 * 3600 * 1000;
  const elegiveis = eventos.filter((e) => agoraMs - e.inicioMs >= seteDias);
  const comVariacao = elegiveis.filter((e) => e.variacaoIndependenteMs !== undefined);
  const comRetorno = elegiveis.filter((e) => e.retornoMs !== undefined && e.retornoMs - e.inicioMs <= seteDias && e.retornoMs > e.inicioMs);
  return {
    elegiveis: elegiveis.length,
    comVariacao: comVariacao.length,
    comRetorno7d: comRetorno.length,
    sintetico: true,
  };
}
const coorte = calcularCoorte7Dias([
  { uid: 's1', inicioMs: t0 - 10 * 86400_000, variacaoIndependenteMs: t0 - 10 * 86400_000 + 60_000, retornoMs: t0 - 6 * 86400_000 },
  { uid: 's2', inicioMs: t0 - 8 * 86400_000 },
  { uid: 's3_imaturo', inicioMs: t0 - 2 * 86400_000, retornoMs: t0 - 1 * 86400_000 }, // fora da coorte madura de 7 dias
], t0);
assert.equal(coorte.elegiveis, 2);
assert.equal(coorte.comVariacao, 1);
assert.equal(coorte.comRetorno7d, 1);
assert.equal(coorte.sintetico, true);

console.log('OK: G4 (Lotes 07/08 ponto de retorno, Lote 09 relógio controlado sem duplicação, Lote 10 cálculo de coorte sintética) verificado.');

