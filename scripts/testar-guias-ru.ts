import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {guiasRu} from '../src/lib/guiasRu.ts';

const sitemap = readFileSync('content/sitemaps/br.xml','utf8');
assert.equal(new Set(guiasRu.map(g=>g.slug)).size,8);
for (const guia of guiasRu) {
  assert.ok(sitemap.includes('/gramatica/ru/'+guia.slug+'<'));
  assert.equal(guia.rodadas.length,2);
  assert.equal(new Set(guia.opcoes).size,guia.opcoes.length);
  for (const r of guia.rodadas) {
    assert.equal(r.frase.split('_').length,2);
    assert.ok(guia.opcoes.includes(r.resposta));
    assert.ok(r.dica && r.regra && r.varie && /[а-яё]/i.test(r.modelo));
  }
}
console.log('8 guias, 16 rodadas e modelos, destinos no sitemap OK');
