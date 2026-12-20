import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { casos, chaves, formas, guias, palavra, plurais, trilhas } from '../src/lib/casosRu.ts';

const sitemap = readFileSync('content/sitemaps/br.xml', 'utf8');
for (const guia of guias) assert.ok(sitemap.includes('/gramatica/ru/' + guia + '</loc>'));
assert.equal(casos.length, 6);
assert.equal(trilhas.length, 4);
const substantivos = [
  'шко́ла шко́лу шко́ле шко́ле шко́лой шко́лы шко́лы шко́лы шко́лах шко́лам шко́лами школ',
  'студе́нт студе́нта студе́нте студе́нту студе́нтом студе́нта студе́нты студе́нтов студе́нтах студе́нтам студе́нтами студе́нтов',
  'окно́ окно́ окне́ окну́ окно́м окна́ о́кна о́кна о́кнах о́кнам о́кнами о́кон',
  'тетра́дь тетра́дь тетра́ди тетра́ди тетра́дью тетра́ди тетра́ди тетра́ди тетра́дях тетра́дям тетра́дями тетра́дей',
];
const adjetivos = [
  'но́вая но́вую но́вой но́вой но́вой но́вой но́вые но́вые но́вых но́вым но́выми но́вых',
  'но́вый но́вого но́вом но́вому но́вым но́вого но́вые но́вых но́вых но́вым но́выми но́вых',
  'большо́е большо́е большо́м большо́му больши́м большо́го больши́е больши́е больши́х больши́м больши́ми больши́х',
  'си́няя си́нюю си́ней си́ней си́ней си́ней си́ние си́ние си́них си́ним си́ними си́них',
];
for (const [t, trilha] of trilhas.entries()) {
  assert.equal(trilha.cenas.length, 6);
  for (const [c, x] of trilha.cenas.entries()) {
    assert.equal(new Set([x.papel, ...x.outras]).size, 3);
    assert.ok(chaves[t][c].endsWith('?'));
    for (const texto of [x.pt, plurais[t][c]]) assert.match(texto, /^[^_]*_[^_]+_[^_]*$/);
    for (const n of [0, 1]) {
      const k = c + 6 * n;
      const alvo = adjetivos[t].split(' ')[k] + ' ' + substantivos[t].split(' ')[k];
      assert.equal(palavra(x.formas[n]), alvo);
      assert.equal(x.formas[n].split('|').length, 3);
      const op = formas(t, c, n);
      assert.equal(op[0], alvo);
      assert.equal(new Set(op).size, 3);
      assert.equal(x.frases[n].split('_').length, 2);
      assert.doesNotMatch(x.frases[n], /[A-Za-zÀ-ÿ]/);
    }
  }
}
console.log('Casos RU · 24 funções, 48 frases e 96 formas verificadas.');
