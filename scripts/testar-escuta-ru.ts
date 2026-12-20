import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { temas, treino } from '../src/lib/escutaRusso.ts';
import { palavrasDoGuia } from '../src/lib/materiais.ts';
import { RUSSO } from '../src/lib/alfabeto/ru.ts';

const palavras = palavrasDoGuia(RUSSO).map(x => x.txt);
const abertas = [1, 2].map(n => readFileSync('content/idiomas/ru/aulas/aula-00' + n + '.json', 'utf8')).join('');
assert.equal(treino.length, 12);
assert.equal(new Set(treino.map(x => x.audio)).size, 12);
temas.forEach((_, i) => assert.equal(treino.filter(x => x.tema === i).length, 3));
for (const x of treino) {
  assert.ok(x.opcoes[x.correta] && x.pratica && x.sentido);
  assert.equal(x.opcoes.length, new Set(x.opcoes).size);
  assert.ok(statSync('public' + x.audio).size > 1000);
  if (x.tema < 3) {
    assert.ok(palavras.includes(x.texto));
  } else {
    const original = x.texto.replace(/\u0301/g, '');
    assert.ok(abertas.includes(original));
    let h = 0x811c9dc5;
    for (const c of new TextEncoder().encode(original)) h = Math.imul(h ^ c, 0x01000193) >>> 0;
    assert.equal(x.audio, '/audio/v2/ru/' + h.toString(16).padStart(8, '0') + '.mp3');
  }
}
console.log('Escuta RU validada. Quatro temas, nove palavras e três frases das aulas abertas.');
