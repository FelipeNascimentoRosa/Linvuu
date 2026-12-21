import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {situacoes, chamadaCurso, primeiroPasso, firstStep} from '../src/lib/situacoes.ts';
import {AULAS_GRATIS} from '../src/config/planos.ts';
import {ctaValido} from '../src/config/ctas.ts';
const cursos=JSON.parse(readFileSync('content/indice.json','utf8')).cursos;
const traducoes=JSON.parse(readFileSync('content/indice.en.json','utf8'));
assert.equal(AULAS_GRATIS,2);
assert.ok(ctaValido('cena_aula') && ctaValido('cena_planos'));
for(const en of [false,true]){
  const ids=en?['br','es','de','fr','ru']:['en','es','de','fr','ru','it'];
  for(const id of ids){
    assert.ok(chamadaCurso(id,en) && (en?firstStep:primeiroPasso)[id]);
    assert.equal(situacoes[id].length,2);
    for(const c of situacoes[id]){
      const texto=en && id!=='br'?c.english:c.local;
      assert.ok(texto?.label && texto.scene && texto.feedback && texto.next);
      assert.ok(c.yes && c.no && c.yes!==c.no && c.model);
      assert.equal(cursos[id].grupos[c.lesson-1].aula,c.lesson);
      if(en && id!=='br') assert.ok(traducoes[id].aulas.includes(c.lesson));
    }
  }
}
console.log('11 cursos, 22 situações, amostra, CTAs e disponibilidade OK');
