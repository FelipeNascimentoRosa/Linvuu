import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { praticas } from '../src/lib/guiasPratica.ts';

const cursos = JSON.parse(readFileSync('content/indice.json','utf8')).cursos;
const arquivos = new Set<string>();
for (const [rota,p] of Object.entries(praticas)) {
  assert.ok(p);
  const id = rota.split('/')[0];
  assert.ok(statSync('content/gramatica-paginas/'+rota+'.json').size);
  assert.equal(cursos[id].grupos[p.aula-1].dias[0],(p.aula-1)*4+1);
  assert.equal(p.quiz.length,3);
  assert.equal(p.exemplos.length,6);
  assert.equal(p.faq.length,4);
  for (const [frase,a,b,motivo] of p.quiz) {
    assert.ok(frase && a && b && motivo && a!==b);
  }
  for (const [texto,tr,url] of p.exemplos) {
    let hash=0x811c9dc5;
    for (const byte of new TextEncoder().encode(texto.normalize('NFC').replace(/\u0301/g,'').trim())) hash=Math.imul(hash^byte,0x01000193)>>>0;
    assert.ok(tr && url.endsWith('/'+id+'/'+hash.toString(16).padStart(8,'0')+'.mp3'),texto);
    assert.ok(statSync('public'+url).size>500,url);
    arquivos.add(url);
  }
}
assert.equal(arquivos.size,48);
console.log('8 guias, 48 gravações, 24 questões e 32 dúvidas conferidos.');
