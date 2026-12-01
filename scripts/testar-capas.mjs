// Toda capa de 600 px precisa ter a variante de 300 px (usada no srcset do card da home); capas novas sem variante quebram o CI.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const pasta = path.resolve(import.meta.dirname, '..', 'public', 'livros');
const capas = fs.readdirSync(pasta).filter((n) => /-600\.webp$/.test(n));
assert.ok(capas.length >= 7, `capas de 600 px encontradas: ${capas.length}`);
const faltando = capas.filter((n) => !fs.existsSync(path.join(pasta, n.replace(/-600\.webp$/, '-300.webp'))));
assert.deepEqual(faltando, [], `capas sem variante de 300 px (rode npm run capas:300): ${faltando.join(', ')}`);
for (const n of capas) {
  const pequena = fs.statSync(path.join(pasta, n.replace(/-600\.webp$/, '-300.webp'))).size;
  const grande = fs.statSync(path.join(pasta, n)).size;
  assert.ok(pequena < grande, `${n}: a variante de 300 px (${pequena} B) precisa ser menor que a de 600 px (${grande} B)`);
}
const card = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'components', 'CursoCard.tsx'), 'utf8');
assert.ok(/srcSet=\{`[^`]*-300\.webp 300w[^`]*-600\.webp 600w`\}/.test(card) && card.includes('sizes="84px"'), 'o card usa srcset de 300 e 600 px com sizes="84px"');
console.log(`capas: ${capas.length} capas de 600 px, todas com variante de 300 px menor, e o card usa srcset.`);
