import assert from 'node:assert/strict';
import { laboratorio, respostas } from '../src/lib/aula/laboratorio.ts';

let total = 0;
for (const id of ['en', 'br', 'es', 'fr', 'de', 'it', 'ru']) {
  for (const en of [true, false]) {
    if ((id === 'en' && en) || (id === 'br' && !en)) continue;
    for (const dia of [1, id === 'de' ? 6 : id === 'ru' ? 4 : 5, ...(id === 'de' ? [4] : [])]) {
      const lab = laboratorio(id, dia, en);
      assert(lab);
      assert.equal(lab.linhas.length, 3);
      for (const [i, linha] of lab.linhas.entries()) {
        const op = respostas(lab, i);
        assert.equal(op.length, new Set(op).size);
        assert(op.length >= 2 && op.includes(linha[4]));
        assert.equal(linha[1].split('|').length, 3);
        assert(linha.every(t => t.trim()));
        total++;
      }
    }
    assert.equal(laboratorio(id, 9, en), null);
  }
}
assert.equal(total, 78);
console.log(total, 'desafios com resposta única');
