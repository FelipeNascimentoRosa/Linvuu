import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { trilhaRu } from '../src/lib/trilhaRusso.ts';
import { iniciarEtapa, avancarTrilha, concluirEtapa, chaveTrilha, restaurarTrilha } from '../src/lib/rotaRusso.ts';

const livro = JSON.parse(readFileSync('content/livros/ru/sumario.json', 'utf8'));
const sitemap = readFileSync('content/sitemaps/br.xml', 'utf8');
const indice = JSON.parse(readFileSync('public/audio/v2/ru/index.json', 'utf8'));
assert.deepEqual(trilhaRu.map(p => p.cap), [1, 2, 3, 4, 9, 7, 12, 9, 7, 6, 8, 10]);
assert.equal(trilhaRu.flatMap(p => p.desafios).length, 41);
assert.equal(new Set([chaveTrilha(), chaveTrilha('a'), chaveTrilha('b')]).size, 3);
for (const s of [null, 'null', '{', '{}', '{"etapa":3,"completas":0,"fila":[],"rever":[]}', '{"etapa":0,"completas":0,"fila":[-1],"rever":[]}']) {
  assert.deepEqual(restaurarTrilha(s), iniciarEtapa());
}
for (const [i, p] of trilhaRu.entries()) {
  assert.equal(livro[p.cap - 1].pagina, p.pagina);
  assert.ok(sitemap.includes('/gramatica/ru/' + p.guia + '</loc>'));
  assert.equal(JSON.parse(readFileSync('content/gramatica-paginas/ru/' + p.guia + '.json', 'utf8')).num, p.cap);
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(p.som.normalize('NFC').replace(/\u0301/g, ''))) h = Math.imul(h ^ c, 0x01000193) >>> 0;
  const id = h.toString(16).padStart(8, '0');
  assert.ok(indice.includes(id) && statSync('public/audio/v2/ru/' + id + '.mp3').size > 1000, p.som);
  for (const d of p.desafios) {
    assert.equal(new Set(d.alternativas).size, 3);
    assert.ok(d.alternativas.includes(d.certa) && d.porque && d.pergunta);
  }
  let j = iniciarEtapa(i, i);
  assert.deepEqual(concluirEtapa(j), j);
  j = avancarTrilha(j, false);
  assert.equal(j.fila.at(-1), 0);
  for (let n = 0; n < p.desafios.length; n++) j = avancarTrilha(restaurarTrilha(JSON.stringify(j)), true);
  assert.equal(j.fila.length, 0);
  assert.deepEqual(j.rever, [0]);
  assert.equal(concluirEtapa(j).completas, i + 1);
  assert.equal(concluirEtapa({ ...j, completas: 12 }).completas, 12);
}
console.log('Trilha RU · 12 etapas, 41 questões, 12 MP3s, capítulos, guias, revisão e retomada OK.');
