import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { bibliotecaRu, buscarRu, capitulosRu, temasRu, destinosRu } from '../src/lib/bibliotecaRu.ts';

const livro = JSON.parse(readFileSync('content/livros/ru/sumario.json','utf8'));
const mapa = readFileSync('content/sitemaps/br.xml','utf8');
assert.equal(new Set(bibliotecaRu.map(q=>q.id)).size, bibliotecaRu.length);
assert.equal(new Set(bibliotecaRu.map(q=>q.cap)).size, livro.length);
for (const [i] of temasRu.entries()) assert.ok(bibliotecaRu.filter(q=>q.tema===i).length>=8);
for (const q of bibliotecaRu) {
  const cap = capitulosRu[q.cap-1];
  assert.equal(cap.titulo, livro[q.cap-1].titulo);
  assert.equal(cap.pagina, livro[q.cap-1].pagina);
  assert.ok(mapa.includes('/gramatica/ru/'+cap.slug+'<'),cap.slug);
  assert.ok(destinosRu[q.destino][0].startsWith('/'));
  assert.ok(q.traducao && q.tarefa && q.solucao && q.resposta);
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(q.exemplo.normalize('NFC').replace(/\u0301/g,''))) h=Math.imul(h^c,0x01000193)>>>0;
  assert.ok(q.audio.endsWith('/'+h.toString(16).padStart(8,'0')+'.mp3'));
  assert.ok(statSync('public'+q.audio).size>500);
}
for (const [termo,id] of Object.entries({'Ы':'som-y','й':'tres-is','verbo ser':'ser','conjugacao':'presente','иду́':'escola','genitivo':'genitivo','depois do alfabeto':'depois','ш щ':'chiado'})) {
  assert.ok(buscarRu(termo).some(q=>q.id===id), termo);
}
assert.equal(buscarRu('й').length,1);
assert.equal(buscarRu('zzzz').length,0);
console.log('Biblioteca validada', bibliotecaRu.length, 'perguntas', livro.length, 'capítulos');
