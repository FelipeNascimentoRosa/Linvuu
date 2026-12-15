import assert from 'node:assert/strict';
import { definirUsuarioProgresso, diasConcluidos, marcarDia, salvarSessao, lerSessao } from '../src/lib/progresso';
import { gravarSalvoCiclos, lerSalvoCiclos } from '../src/lib/aula/ciclosSalvo';

const dados = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => dados.set(k, v) },
  window: new EventTarget(),
});
marcarDia('en', 1, true);
definirUsuarioProgresso('aluno-a');
assert.deepEqual(diasConcluidos('en'), [], 'visitante não é importado para a conta');
marcarDia('en', 2, true);
salvarSessao('en:1:S1', { bloco: 3, completa: false });
definirUsuarioProgresso('aluno-b');
assert.deepEqual(diasConcluidos('en'), [], 'segunda conta não herda dias');
assert.equal(lerSessao('en:1:S1'), undefined, 'segunda conta não herda posição');
marcarDia('en', 3, true);
definirUsuarioProgresso('aluno-a');
assert.deepEqual(diasConcluidos('en'), [2]);
assert.equal(lerSessao('en:1:S1')?.bloco, 3);
definirUsuarioProgresso(null);
assert.deepEqual(diasConcluidos('en'), [1], 'logout preserva apenas o progresso visitante');
// Lote 4: isolamento de ciclos em andamento (visitante vs 2 contas), JSON corrompido e storage bloqueado
definirUsuarioProgresso(null);
gravarSalvoCiclos('en:1:S1', { pos: 2, ex: { 0: true }, voc: {}, aberturaOk: true });
definirUsuarioProgresso('aluno-a');
assert.equal(lerSalvoCiclos('en:1:S1').pos, 0, 'conta A não herda posição do visitante');
gravarSalvoCiclos('en:1:S1', { pos: 5, ex: { 1: false }, voc: { 0: true }, aberturaOk: true });
definirUsuarioProgresso('aluno-b');
assert.equal(lerSalvoCiclos('en:1:S1').pos, 0, 'conta B não herda posição da conta A');
assert.equal(lerSalvoCiclos('en:1:S1').aberturaOk, undefined, 'conta B não herda abertura da conta A');
definirUsuarioProgresso('aluno-a');
assert.equal(lerSalvoCiclos('en:1:S1').pos, 5);
assert.equal(lerSalvoCiclos('en:1:S1').aberturaOk, true);
dados.set('linvuu:ciclos:v1:uid:aluno-a:en:1:S1', '{corrompido');
assert.deepEqual(lerSalvoCiclos('en:1:S1'), { pos: 0, ex: {}, voc: {} }, 'JSON corrompido cai para padrão seguro');
const origLs = globalThis.localStorage;
Object.assign(globalThis, { localStorage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } });
assert.deepEqual(lerSalvoCiclos('en:1:S1'), { pos: 0, ex: {}, voc: {} }, 'storage bloqueado não quebra');
gravarSalvoCiclos('en:1:S1', { pos: 1, ex: {}, voc: {} });
Object.assign(globalThis, { localStorage: origLs });
console.log('ok: progresso e ciclos isolados entre visitante e duas contas (+ JSON corrompido e storage bloqueado)');
