import assert from 'node:assert/strict';
import { opcoesDeSentido } from '../src/lib/aula/sentidos.ts';

const itens = (...textos: string[]) => textos.map(pt => ({pt}));
const pt = itens('olá', 'Oi!', 'bom dia', 'água');
assert.deepEqual(opcoesDeSentido(pt, 0, false), ['olá', 'bom dia', 'água']);
assert.deepEqual(opcoesDeSentido(pt, 1, false), ['bom dia', 'água', 'Oi!']);
assert.deepEqual(opcoesDeSentido(itens('Hi', 'hello!', 'hey'), 0, true), []);
assert.deepEqual(opcoesDeSentido(itens('Hi', 'hello!', 'water'), 0, true), ['Hi', 'water']);
assert.deepEqual(opcoesDeSentido(itens('avó', 'avô'), 0, false), ['avó', 'avô']);
assert.deepEqual(opcoesDeSentido(itens('a', 'A!'), 0, false), []);
