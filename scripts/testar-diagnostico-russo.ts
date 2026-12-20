import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itens, orientar, proxima, revisao, sequencias, type Resposta } from '../src/lib/diagnosticoRusso.ts';

const sitemap = readFileSync('content/sitemaps/br.xml', 'utf8');
assert.equal(itens.length, 26);
assert.equal(new Set(itens.map(x => x.tema)).size, itens.length);
for (const nome of ['Nominativo', 'Acusativo', 'Genitivo', 'Dativo', 'Instrumental', 'Prepositivo']) {
  for (const [etapa, numero] of ['singular', 'plural'].entries()) {
    assert.ok(itens.some(i => i.tema === nome + ' ' + numero && i.etapa === etapa));
  }
}
for (const x of itens) {
  assert.ok(sitemap.includes('/gramatica/ru/' + x.guia + '</loc>'), x.guia);
  assert.equal(new Set(x.opcoes).size, x.opcoes.length);
  if (x.montar) {
    assert.equal(sequencias[x.tema].length, 3);
    for (const indice of sequencias[x.tema]) assert.ok(x.opcoes[indice]);
  } else assert.ok(x.opcoes[x.certa]);
}
const h = (n: number): Resposta[] => Array(n).fill('acerto');
assert.equal(proxima(h(8)), 'seguir');
assert.equal(proxima([...h(6), 'erro', 'erro', 'erro']), 'seguir');
assert.equal(proxima([...h(5), 'erro', 'erro', 'erro', 'pulei']), 'pausa');
assert.equal(proxima([...h(9), ...Array(10).fill('pulei')]), 'pausa');
assert.equal(proxima(h(26)), 'fim');
assert.deepEqual(revisao(h(3)), []);
assert.equal(orientar(h(26)).prioridade, undefined);
const misto = h(26);
misto[3] = 'erro';
misto[5] = 'erro';
misto[10] = 'pulei';
assert.equal(orientar(misto).prioridade.tema, 'Genitivo singular');
assert.match(orientar(misto).pratica, /singular e no plural/);
misto[1] = 'pulei';
assert.equal(orientar(misto).prioridade.tema, 'Gênero dos substantivos');
for (let n = 0; n < itens.length; n++) {
  const respostas = h(n);
  respostas.push('erro');
  assert.equal(orientar(respostas).prioridade, itens[n]);
  assert.ok(orientar(respostas).pratica);
}
console.log('Diagnóstico RU validado, incluindo casos, guias, limites e prioridades.');
