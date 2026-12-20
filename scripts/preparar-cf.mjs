import fs from 'node:fs';
import path from 'node:path';

const RAIZ = process.cwd();
const files = {};
const dirs = {};

function addFile(rel, content) {
  const k = rel.replace(/\\/g, '/').replace(/^\/+/, '');
  files[k] = content ?? fs.readFileSync(path.join(RAIZ, k), 'utf8');
}

function addDirTree(relDir) {
  const full = path.join(RAIZ, relDir);
  if (!fs.existsSync(full)) return;
  const entries = fs.readdirSync(full, { withFileTypes: true });
  dirs[relDir.replace(/\\/g, '/')] = entries.map((e) => e.name);
  for (const e of entries) {
    const sub = path.posix.join(relDir.replace(/\\/g, '/'), e.name);
    if (e.isDirectory()) addDirTree(sub);
    else if (e.isFile()) addFile(sub);
  }
}

for (const f of [
  'content/lastmod.json',
  'content/cursos.json',
  'content/indice.json',
  'content/indice.en.json',
  'content/sitemaps/br.xml',
  'content/sitemaps/com.xml',
]) {
  if (fs.existsSync(path.join(RAIZ, f))) addFile(f);
}

// Somente nomes: permite validar a disponibilidade antes do login sem consultar o R2.
const idiomas = 'content/idiomas';
dirs[idiomas] = fs.readdirSync(idiomas).filter(id => /^[a-z]{2}$/.test(id));
for (const id of dirs[idiomas]) {
  for (const dir of [idiomas + '/' + id, idiomas + '/' + id + '/en']) {
    dirs[dir] = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^dia-\d{3}\.json$/.test(f)) : [];
  }
}

// Livros: apenas sumario.json e capítulos grátis (cap-01, cap-02)
const livrosDir = path.join(RAIZ, 'content', 'livros');
if (fs.existsSync(livrosDir)) {
  for (const d of fs.readdirSync(livrosDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const rel = `content/livros/${d.name}`;
    const list = fs.readdirSync(path.join(RAIZ, rel));
    dirs[rel] = list;
    for (const f of list) {
      if (f === 'sumario.json' || /^cap-0[12]\.json$/.test(f)) addFile(`${rel}/${f}`);
    }
  }
}

// Glossário, guias de gramática, guia de bolso (pequenos e usados sincronamente na API/SSR)
for (const pasta of ['content/glossario', 'content/gramatica-paginas', 'content/guia-bolso']) {
  addDirTree(pasta);
}

// Marcadores de existência para gramática (conteúdo completo fica no R2)
const gramDir = path.join(RAIZ, 'content', 'gramatica');
if (fs.existsSync(gramDir)) {
  for (const f of fs.readdirSync(gramDir)) {
    if (f.endsWith('.json')) files[`content/gramatica/${f}`] = '';
  }
}

const out = path.join(RAIZ, 'server', 'cf-hot-content.json');
fs.writeFileSync(out, JSON.stringify({ files, dirs }));
console.log(`cf-hot-content.json: ${Object.keys(files).length} entries, ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);

if (process.argv.includes('--upload-r2')) {
  const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '44f32f38da003c4209d6fcaf073720c8';
  const BUCKET = 'linvuu-content';
  const toml = fs.readFileSync(path.join(process.env.APPDATA, 'xdg.config/.wrangler/config/default.toml'), 'utf8');
  const m = toml.match(/oauth_token\s*=\s*"([^"]+)"/);
  if (!m) throw new Error('Wrangler OAuth token not found');
  const token = m[1];

  const todos = [];
  function walk(dirRel) {
    const full = path.join(RAIZ, dirRel);
    if (!fs.existsSync(full)) return;
    for (const e of fs.readdirSync(full, { withFileTypes: true })) {
      const sub = `${dirRel}/${e.name}`;
      if (e.isDirectory()) walk(sub);
      else if (e.isFile()) todos.push(sub);
    }
  }
  walk('content');
  if (fs.existsSync(path.join(RAIZ, 'server', 'conteudo', 'gramatica-ru.html'))) {
    todos.push('server/conteudo/gramatica-ru.html');
  }
  console.log(`Uploading ${todos.length} files to R2 bucket ${BUCKET}...`);
  let done = 0, failed = 0;
  const CONC = 30;
  async function worker(queue) {
    while (queue.length) {
      const key = queue.pop();
      const body = fs.readFileSync(path.join(RAIZ, key));
      const ct = key.endsWith('.json') ? 'application/json; charset=utf-8'
        : key.endsWith('.xml') ? 'application/xml; charset=utf-8'
        : key.endsWith('.html') ? 'text/html; charset=utf-8'
        : 'application/octet-stream';
      for (let tent = 0; tent < 3; tent++) {
        try {
          const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/r2/buckets/${BUCKET}/objects/${key.split('/').map(encodeURIComponent).join('/')}`, {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': ct },
            body,
          });
          if (r.ok) { done++; break; }
          if (tent === 2) { failed++; console.error('FAIL', key, r.status); }
        } catch (err) {
          if (tent === 2) { failed++; console.error('ERR', key, err.message); }
        }
      }
      if ((done + failed) % 500 === 0) console.log(`Progress: ${done + failed}/${todos.length} (failed: ${failed})`);
    }
  }
  const q = [...todos];
  await Promise.all(Array.from({ length: CONC }, () => worker(q)));
  console.log(`Done! Uploaded: ${done}, Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

