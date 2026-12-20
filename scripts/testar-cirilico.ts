import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { contrastes, desafios, fases, rodada } from '../src/lib/alfabeto/missoesRu.ts';
import { RUSSO, LETRAS_RU } from '../src/lib/alfabeto/ru.ts';
import { palavrasDoGuia, audioVocabularioRusso } from '../src/lib/materiais.ts';
const palavras = new Set(palavrasDoGuia(RUSSO).map(w => w.txt));
assert.equal(LETRAS_RU.length, 33);
assert.equal(desafios.length, 22);
assert.equal(new Set(desafios.map(d => d.palavra)).size, 22);
for (let n = 0; n < fases.length; n++) assert.ok(desafios.some(d => d.fase === n));
for (const d of desafios) {
  assert.ok(fases[d.fase] && d.escolhas[d.resposta] && d.dica);
  assert.equal(new Set(d.escolhas).size, 3);
}
assert.equal(contrastes[2].map(x => x[0]).join(''), 'АЯОЁУЮЭЕЫИ');
assert.equal(contrastes[3].map(x => x[0]).join(''), 'ИЫЙ');
for (const [l, palavra] of Object.values(contrastes).flat()) assert.ok(palavra.toUpperCase().includes(l));
for (const w of [...desafios.map(d => d.palavra), ...Object.values(contrastes).flat().map(x => x[1])]) {
  assert.ok(palavras.has(w), w);
  assert.ok(statSync('public' + audioVocabularioRusso(w)).size > 1000, w);
}
assert.equal(rodada().length, desafios.length);
assert.deepEqual(rodada([3, 5, 3]), [3, 5]);
console.log('Cirílico: seis etapas, 22 questões, contrastes, áudios e revisão validados.');
