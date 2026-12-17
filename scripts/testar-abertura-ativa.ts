import assert from 'node:assert/strict';
import { PILOTOS_541 } from '../src/lib/aula/piloto541.ts';

const posicoes = new Set<number>();
for (const [id, item] of Object.entries(PILOTOS_541)) {
  assert.equal(item.opcoes.filter(x => x === item.resposta).length, 1, id);
  assert.equal(new Set(item.opcoes).size, item.opcoes.length, id);
  assert.ok(!item.varie.toLowerCase().includes(item.modelo.toLowerCase()), id);
  for (const opcao of item.opcoes) {
    if (opcao !== item.resposta) assert.ok(item.erros[opcao], id);
  }
  posicoes.add(item.opcoes.indexOf(item.resposta));
}
assert.ok(posicoes.size >= 3, 'Variar a posição correta entre as atividades');
console.log(Object.keys(PILOTOS_541).length, 'aberturas verificadas');
