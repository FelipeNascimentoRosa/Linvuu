import fs from 'node:fs';
import path from 'node:path';

const raiz = process.cwd();
const outDir = path.resolve(process.env.LINVUU_INVENTARIO_DIR || process.env.LINVUU_RELATORIOS || '.relatorios/G2');
fs.mkdirSync(outDir, { recursive: true });

const cursos = ['en', 'es', 'ru', 'de', 'fr', 'it', 'br'];
const linhas: string[] = ['categoria,chave,idioma,interface,status,detalhe'];

// 1. MP3s públicos em public/audio/<idioma>/*.mp3
const mp3PublicosSet = new Set<string>();
const audioDir = path.join(raiz, 'public', 'audio');
const indexados = new Set<string>();
let faltam = 0;
let semIndice = 0;
for (const prefixo of ['', 'v2/']) {
  for (const idioma of [...cursos, 'pt']) {
    const pasta = path.join(audioDir, prefixo, idioma);
    const base = prefixo + idioma + '/';
    const indice = path.join(pasta, 'index.json');
    if (!fs.existsSync(indice)) {
      semIndice++;
      linhas.push(['indice', base, idioma, 'ambos', 'AUSENTE', 'index.json'].join(','));
    }
    for (const arq of fs.existsSync(pasta) ? fs.readdirSync(pasta) : []) {
      if (arq.endsWith('.mp3')) mp3PublicosSet.add(base + arq);
    }
    if (!fs.existsSync(indice)) continue;
    const hashes: unknown = JSON.parse(fs.readFileSync(indice, 'utf8'));
    if (!Array.isArray(hashes)) throw new Error('Índice inválido ' + base);
    for (const hash of hashes) {
      if (!/^[0-9a-f]{8}$/.test(hash)) throw new Error('Hash inválido ' + base);
      const chave = base + hash + '.mp3';
      indexados.add(chave);
      if (!mp3PublicosSet.has(chave)) {
        faltam++;
        linhas.push(['mp3-publico', chave, idioma, 'ambos', 'AUSENTE', 'index.json'].join(','));
      }
    }
  }
}
const fora = [...mp3PublicosSet].filter(k => !indexados.has(k));
for (const k of fora) linhas.push(['mp3-publico', k, k.split('/').at(-2), 'ambos', 'SEM_INDICE', 'verificar uso direto'].join(','));

// 2. Manifesto de áudios privados
const manifestoPath = path.join(raiz, 'content', 'audio-privado-manifesto.json');
let totalManifestoPrivado = 0;
if (fs.existsSync(manifestoPath)) {
  const man = JSON.parse(fs.readFileSync(manifestoPath, 'utf8'));
  for (const hashes of Object.values(man.idiomas)) {
    if (!Array.isArray(hashes)) throw new Error('Manifesto inválido');
    totalManifestoPrivado += hashes.length;
  }
  linhas.push(`manifesto,audio-privado-manifesto.json,todos,ambos,OK,${totalManifestoPrivado} entradas no manifesto`);
}

// 3. Lições em content/idiomas/<idioma>/dia-*.json e referências MP3
let totalDias = 0;
let totalDiasEn = 0;
let refsPub = 0;
let refsPubQuebradas = 0;
let refsPrivIndisponiveis = 0;
const colisoes: string[] = [];
const chavesVistas = new Set<string>();
const quebradas: string[] = [];

function varrerPastaDias(dir: string, callbackJson: (arq: string, raw: string) => void): number {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      if (item !== 'en') count += varrerPastaDias(full, callbackJson);
    } else if (/^dia-\d+\.json$/.test(item)) {
      count += 1;
      callbackJson(full, fs.readFileSync(full, 'utf8'));
    }
  }
  return count;
}

for (const c of cursos) {
  const dirCurso = path.join(raiz, 'content', 'idiomas', c);
  const dias = varrerPastaDias(dirCurso, (full, raw) => {
    const rel = path.relative(raiz, full).replace(/\\/g, '/');
    if (chavesVistas.has(rel)) colisoes.push(rel);
    chavesVistas.add(rel);
    for (const m of raw.matchAll(/\/audio\/([a-z]{2})\/([0-9a-f]{8}\.mp3)/g)) {
      refsPub += 1;
      const k = `${m[1]}/${m[2]}`;
      if (!mp3PublicosSet.has(k)) {
        refsPubQuebradas += 1;
        quebradas.push(`${rel}->${k}`);
        linhas.push(`mp3-publico,${k},${m[1]},ambos,AUSENTE,referenciado em ${rel}`);
      }
    }
    for (const m of raw.matchAll(/\/api\/audio\/([a-z]{2})\/([0-9a-f]{8}\.mp3)/g)) {
      const k = `${m[1]}/${m[2]}`;
      const v2 = path.join(raiz, '.audio-privado', 'audio-privado-v2', m[1], m[2]);
      const v1 = path.join(raiz, '.audio-privado', 'audio-privado', m[1], m[2]);
      if (!fs.existsSync(v2) && !fs.existsSync(v1)) refsPrivIndisponiveis += 1;
      void k;
    }
  });
  totalDias += dias;
  const dirEn = path.join(dirCurso, 'en');
  const diasEn = varrerPastaDias(dirEn, () => {});
  totalDiasEn += diasEn;
  linhas.push(`curso,${c},${c},pt-BR,${dias > 0 ? 'OK' : 'AUSENTE'},${dias} dias`);
  if (c !== 'en' && c !== 'br') {
    linhas.push(`curso,${c}/en,${c},en,${diasEn > 0 ? 'OK' : 'AUSENTE'},${diasEn} dias traduzidos`);
  }
}

// 4. Guias de gramática e livros
let totalGuias = 0;
const gramDir = path.join(raiz, 'content', 'gramatica');
if (fs.existsSync(gramDir)) {
  for (const f of fs.readdirSync(gramDir)) {
    const p = path.join(gramDir, f);
    if (fs.statSync(p).isDirectory()) {
      const q = fs.readdirSync(p).filter((x) => x.endsWith('.json') || x.endsWith('.md')).length;
      totalGuias += q;
      linhas.push(`gramatica,${f},${f},ambos,OK,${q} arquivos`);
    } else if (f.endsWith('.json') || f.endsWith('.md')) {
      totalGuias += 1;
    }
  }
}
const gramPagDir = path.join(raiz, 'content', 'gramatica-paginas');
const totalGramPag = fs.existsSync(gramPagDir) ? fs.readdirSync(gramPagDir).length : 0;
const livrosDir = path.join(raiz, 'content', 'livros');
const totalLivros = fs.existsSync(livrosDir) ? fs.readdirSync(livrosDir).length : 0;
const livrosPrivDir = path.join(raiz, 'content', 'livros-privado');
const totalLivrosPriv = fs.existsSync(livrosPrivDir) ? fs.readdirSync(livrosPrivDir).length : 0;
const livrosPublicDir = path.join(raiz, 'public', 'livros');
const capasLivros = fs.existsSync(livrosPublicDir) ? fs.readdirSync(livrosPublicDir).filter((f) => f.endsWith('.webp')).length : 0;

linhas.push(`gramatica-paginas,content/gramatica-paginas,todos,ambos,OK,${totalGramPag} arquivos`);
linhas.push(`livros-conteudo,content/livros,todos,ambos,OK,${totalLivros} entradas`);
linhas.push(`livros-privado,content/livros-privado,todos,ambos,OK,${totalLivrosPriv} entradas`);
linhas.push(`livros-capas,public/livros,todos,ambos,OK,${capasLivros} capas webp`);
linhas.push(`bucket-pdf,linvuu-livros-pdf,todos,ambos,INDISPONIVEL_NO_WORKER,bucket R2 privado sem binding/rota no wrangler.jsonc`);

fs.writeFileSync(path.join(outDir, 'inventario-conteudo.csv'), linhas.join('\n') + '\n', 'utf8');

const resumo = `# G2 — Inventário local de conteúdo, MP3s, guias e livros

- **Dias-fonte em \`content/idiomas/\`:** ${totalDias}
- **Dias traduzidos para EN em \`content/idiomas/*/en/\`:** ${totalDiasEn}
- **MP3s públicos em \`public/audio/\`:** ${mp3PublicosSet.size}
- **Índices de aula v1 e v2** — ${indexados.size} caminhos distintos, ${faltam} ausentes, ${fora.length} MP3s fora dos índices, ${semIndice} índices ausentes. Materiais avulsos excluídos.
- **URLs públicas literais verificadas:** ${refsPub} (quebradas: ${refsPubQuebradas})
- **Entradas no \`content/audio-privado-manifesto.json\`:** ${totalManifestoPrivado}
- **URLs literais de MP3s privados (\`/api/audio/\`) (existência remota não verificada):** ${refsPrivIndisponiveis}
- **Guias (\`content/gramatica/\` + \`content/gramatica-paginas/\`):** ${totalGuias} + ${totalGramPag}
- **Livros (\`content/livros/\`, \`content/livros-privado/\`, \`public/livros/*.webp\`):** ${totalLivros} / ${totalLivrosPriv} / ${capasLivros}
- **Colisões de chave:** ${colisoes.length}
- **Entrega de PDFs:** Não há rota web/Worker entregando PDFs; o site entrega vitrine HTML + capas \`.webp\` (\`/livros\`) e HTML protegido (\`/api/livros/gramatica-ru\` via \`CONTENT_BUCKET\`). O bucket \`linvuu-livros-pdf\` é privado e não possui binding no \`wrangler.jsonc\`.
`;
fs.writeFileSync(path.join(outDir, 'resumo-inventario.md'), resumo, 'utf8');
console.log(resumo);
