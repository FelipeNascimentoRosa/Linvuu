import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const dir = 'public/idiomas/otimizadas';
let total = 0, original = 0;
for (const file of readdirSync(dir)) {
  const bytes = readFileSync(dir+'/'+file);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0,12);
  assert.ok(file.endsWith('-'+hash+'.webp'));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(readFileSync('src/lib/fotoWebp.ts','utf8').includes(file));
  const size = statSync('public/idiomas/'+file.slice(0,-18)+'.jpg').size;
  assert.ok(bytes.length<size);
  total+=bytes.length;
  original+=size;
}
assert.ok(total>0);
console.log({original,total});
for (const file of readdirSync('dist/assets',{recursive:true}).filter(f=>/\.(js|css|woff2)$/.test(f))) assert.match(file,/-[A-Za-z0-9_-]{8}\.\w+(\.br)?$/);
for (const [domain,perfil] of [['br','br'],['com','global']]) {
  const xml = readFileSync('content/sitemaps/'+domain+'.xml','utf8');
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
  const base = 'dist/prerender/'+perfil;
  const links = new Set();
  for (const name of readdirSync(base,{recursive:true}).filter(f=>f.endsWith('.html'))) {
    const html = readFileSync(base+'/'+name,'utf8');
    for (const m of html.matchAll(/<a [^>]*?href="(\/[^"?#]*)/g)) links.add(m[1]);
  }
  assert.deepEqual(paths.filter(p=>!links.has(p)),[]);
  console.log(domain,paths.length,'URLs com links internos');
}
