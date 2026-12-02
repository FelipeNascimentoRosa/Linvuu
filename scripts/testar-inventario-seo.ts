import assert from 'node:assert/strict';
import fs from 'node:fs';
import { matchPath } from 'react-router-dom';
import { redirecionamentoDeDominio } from '../server/dominio.ts';
import { ALFABETOS } from '../src/lib/materiais.ts';
import { DUVIDAS, caminhoDuvida } from '../src/lib/duvidas.ts';
import { aplicarMeta, carregarDadosMeta, metaDaRota } from '../src/lib/metaRota.ts';
import { destinoSessao } from '../src/lib/destinoSessao.ts';
import { LOCALES_POR_PERFIL, caminhoEm, comPerfil, perfilDoHost, urlAbsolutaEm } from '../src/i18n/locales.ts';
import { SESSOES_GRATIS } from '../src/config/planos.ts';

const d = carregarDadosMeta(process.cwd());
assert.ok(d, 'metadados carregados');
const base = fs.readFileSync('index.html', 'utf8');
const SITEMAP_BR = fs.readFileSync('content/sitemaps/br.xml', 'utf8');
const SITEMAP_GLOBAL = fs.readFileSync('content/sitemaps/com.xml', 'utf8');
let sessoes = 0, pagas = 0, gratuitas = 0;
const inventario: { url: string; status: number; noindex: boolean; tipo: string }[] = [];
for (const [perfil, loc] of LOCALES_POR_PERFIL) comPerfil(perfil, () => {
  for (const c of d.cursos) {
    const ind = d.indice[c.id];
    assert.ok(ind, `índice de ${c.id}`);
    const titulos = new Set<string>();
    for (let n = 1; n <= ind.total; n++) {
      const p = caminhoEm(loc.codigo, `/curso/${c.id}/dia/${n}`);
      const m = metaDaRota(p, d);
      const g = ind.grupos?.find(x => n >= x.dias[0] && n <= x.dias[1]);
      assert.ok(g, `sessão ${p} pertence a uma aula`);
      // Regra desde 11/11/2026: a sessão nunca é página de busca — a página de busca do curso é o hub (`/curso/<id>`).
      // A sessão continua servida a quem estuda (é a aula grátis que o hub anuncia), mas não recebe tráfego do Google.
      assert.equal(m.status, 200, p);
      // Exceção de 13/11/2026: a sessão 1 é indexável exatamente onde o curso inteiro está explicado (e só ali está no sitemap).
      const noSitemap = (loc.codigo === 'en' ? SITEMAP_GLOBAL : SITEMAP_BR).includes(`${urlAbsolutaEm(loc.codigo, p)}</loc>`);
      if (n === 1) assert.equal(!m.semIndice, noSitemap, `sessão 1 indexável ⇔ no sitemap: ${p}`);
      else {
        assert.ok(m.semIndice, `sessão fora do índice: ${p}`);
        assert.ok(!noSitemap, `sessão 2+ fora do sitemap: ${p}`);
      }
      assert.equal(m.caminho, p);
      assert.ok(!titulos.has(m.titulo!), `título único para cada sessão: ${p}`);
      titulos.add(m.titulo!);
      const h = aplicarMeta(base, m, 'https://linvuu.com.br', d);
      assert.ok(h.includes(`rel="canonical" href="${urlAbsolutaEm(loc.codigo, p)}"`), p);
      if (m.semIndice) {
        assert.ok(h.includes('name="robots" content="noindex"'), p);
        assert.ok(!h.includes('<main data-prerender>'), `sessão não pré-renderizada: ${p}`);
        assert.ok(!h.includes('hreflang='), `noindex não anuncia alternativas: ${p}`);
      } else {
        assert.ok(!h.includes('name="robots" content="noindex"'), p);
        assert.equal(h.includes("hreflang="), (m.em?.length ?? 0) > 1, `sessão 1 indexável anuncia alternativas só se existe o par: ${p}`);
      }
      const anonimo = destinoSessao(c.id, n, false);
      assert.equal(anonimo, n > SESSOES_GRATIS ? '/assinatura' : `/curso/${c.id}/dia/${n}`);
      assert.equal(destinoSessao(c.id, n, true), `/curso/${c.id}/dia/${n}`, 'conta conserva navegação; autorização continua no backend');
      assert.equal(destinoSessao(c.id, n, false, true), `/curso/${c.id}/dia/${n}`, 'app conserva navegação');
      inventario.push({ url: p, status: m.status, noindex: !!m.semIndice, tipo: n > SESSOES_GRATIS ? 'paga' : 'amostra' });
      sessoes++;
      if (n > SESSOES_GRATIS) pagas++; else gratuitas++;
    }
    for (const n of [0, ind.total + 1, -1, 1.5]) {
      const p = caminhoEm(loc.codigo, `/curso/${c.id}/dia/${n}`);
      assert.equal(metaDaRota(p, d).status, 404, p);
    }
  }
  for (const p of ['/entrar', '/cadastro', '/livro/gramatica-ru', '/pagina-inexistente-auditoria']) {
    const m = metaDaRota(caminhoEm(loc.codigo, p), d);
    assert.ok(m.semIndice, p);
  }
});

// Dois sitemaps: .com.br (português) e .com (inglês e espanhol). Cada URL é verificada no perfil do seu próprio domínio.
// Links internos dos materiais gratuitos de cada curso (src/lib/materiaisRelacionados.ts): cada destino precisa existir de verdade,
// e toda pagina profunda do sitemap do .com.br precisa receber ao menos 3 links internos (curso, livro ou guia, e o indice).
{
  const { ALFABETO_DO_CURSO, DUVIDA_DO_CURSO, materiaisDoCurso } = await import('../src/lib/materiaisRelacionados.ts');
  const { ALFABETOS } = await import('../src/lib/materiais.ts');
  const { DUVIDAS } = await import('../src/lib/duvidas.ts');
  const { LIVROS_META } = await import('../src/lib/livros.ts');
  for (const [id, slug] of Object.entries(ALFABETO_DO_CURSO)) assert.ok(ALFABETOS.some((a) => a.id === id && a.slug === slug), `alfabeto ${id}/${slug} existe`);
  for (const a of ALFABETOS) assert.equal(ALFABETO_DO_CURSO[a.id], a.slug, `curso ${a.id} aponta para o seu alfabeto`);
  for (const [id, d] of Object.entries(DUVIDA_DO_CURSO)) assert.ok(DUVIDAS.some((x) => x.idioma === id && x.slug === d.slug && x.titulo === d.titulo), `duvida ${id}/${d.slug} existe com o mesmo titulo`);
  for (const d of DUVIDAS) assert.equal(DUVIDA_DO_CURSO[d.idioma]?.slug, d.slug, `curso ${d.idioma} aponta para a duvida ${d.slug}`);
  const comLivro = new Set(LIVROS_META.map((l) => l.id));
  const sitemapBrXml = fs.readFileSync('content/sitemaps/br.xml', 'utf8');
  const noSitemap = new Set([...sitemapBrXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  for (const id of ['en', 'es', 'de', 'fr', 'it', 'ru']) {
    for (const m of materiaisDoCurso(id, id, comLivro.has(id))) assert.ok(noSitemap.has(m.para), `${m.para} (curso ${id}) esta no sitemap`);
  }
}
// Descricoes dos seis cards de idioma (content/cursos.json), usadas tambem como meta description: de 120 a 160 caracteres, aberturas diferentes, gancho proprio de cada idioma.
{
  const cursos = JSON.parse(fs.readFileSync('content/cursos.json', 'utf8'));
  const lista: { id: string; descricao: string }[] = (cursos.cursos ?? cursos).filter((c: { id: string }) => c.id !== 'br');
  const ganchos: Record<string, RegExp> = { en: /Do\/Does/, es: /portunhol/, de: /der, die, das/, fr: /liaison/, it: /Som e escrita/, ru: /cirílico/ };
  assert.equal(lista.length, 6, 'seis cursos de idioma');
  const aberturas = new Set<string>();
  for (const c of lista) {
    assert.ok(c.descricao.length >= 120 && c.descricao.length <= 160, `${c.id}: descricao com ${c.descricao.length} caracteres (faixa 120–160, como a meta description)`);
    assert.match(c.descricao, ganchos[c.id], `${c.id}: gancho do idioma presente`);
    aberturas.add(c.descricao.split(/[\s:,]+/).slice(0, 2).join(' ').toLowerCase());
  }
  assert.equal(aberturas.size, 6, 'as seis descricoes abrem de forma diferente');
}
// Um sitemap por dominio, fora de public/: nenhum sitemap pode virar URL propria e nada alem de br.xml e com.xml existe.
assert.deepEqual(fs.readdirSync('public').filter((f) => f.startsWith('sitemap')), [], 'public/ nao pode ter sitemap');
assert.deepEqual(fs.readdirSync('content/sitemaps').sort(), ['br.xml', 'com.xml'], 'content/sitemaps tem so br.xml e com.xml');
const sitemapBr = SITEMAP_BR;
const sitemapEn = SITEMAP_GLOBAL;
assert.ok([...sitemapBr.matchAll(/<loc>(.*?)<\/loc>/g)].every((m) => new URL(m[1]).hostname === 'linvuu.com.br'));
assert.ok([...sitemapEn.matchAll(/<loc>(.*?)<\/loc>/g)].every((m) => new URL(m[1]).hostname === 'linvuu.com'));
const sitemap = sitemapBr + sitemapEn;
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(urls).size, urls.length, 'sitemap sem duplicatas');
// 11/11/2026: nenhuma sessão de aula é anunciada — o índice do curso é o hub, não as 3.680 sessões.
// 13/11/2026 (Felipe): exceção única para a sessão 1, a porta de entrada grátis de cada curso completo.
assert.ok(!urls.some(u => /\/dia\/(?!1$)\d+$/.test(u)), `sitemap não lista sessão de aula além da 1: ${urls.find(u => /\/dia\/(?!1$)\d+$/.test(u))}`);
for (const u of urls) {
  const { pathname: p, hostname } = new URL(u);
  comPerfil(perfilDoHost(hostname), () => {
    const m = metaDaRota(p, d);
    assert.equal(m.status, 200, u);
    assert.ok(!m.semIndice, u);
    assert.equal(u, urlAbsolutaEm(m.locale!.codigo, m.caminho), u);
  });
}
// Sentido inverso (regra única de indexação): toda página de curso, gramática ou sessão que o servidor declara
// indexável está no sitemap, e o cluster hreflang do sitemap é exatamente o que o servidor publica no HTML.
const blocos = [...sitemap.matchAll(/<url><loc>(.*?)<\/loc>([\s\S]*?)<\/url>/g)];
const anotSitemap = new Map(blocos.map((b) => [b[1], [...b[2].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((x) => `${x[1]}=${x[2]}`).sort().join(' ')]));
for (const [u, anot] of anotSitemap) {
  const entries = anot ? anot.split(' ') : [];
  for (const entry of entries) {
    const [lang, target] = entry.split('=');
    if (lang === 'x-default') continue;
    assert.ok(anotSitemap.has(target), `alternativa ausente do sitemap: ${u} → ${target}`);
    assert.equal(anotSitemap.get(target), anot, `hreflang nao reciproco: ${u} → ${target}`);
  }
}
let indexaveis = 0;
for (const [perfil, loc] of LOCALES_POR_PERFIL) for (const c of d.cursos) comPerfil(perfil, () => {
  const rotas = [`/curso/${c.id}`, `/gramatica/${c.id}`];
  for (const r of rotas) {
    const p = caminhoEm(loc.codigo, r);
    const m = metaDaRota(p, d);
    const u = urlAbsolutaEm(loc.codigo, p);
    if (m.status !== 200 || m.semIndice) { assert.ok(!anotSitemap.has(u), `noindex fora do sitemap: ${u}`); continue; }
    indexaveis++;
    assert.ok(anotSitemap.has(u), `indexável ausente do sitemap: ${u}`);
    const h = aplicarMeta(base, m, 'https://linvuu.com.br', d);
    const links = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((x) => `${x[1]}=${x[2]}`).sort().join(' ');
    assert.equal(anotSitemap.get(u), links, `hreflang HTML/XML: ${u}`);
  }
});
assert.ok(indexaveis > 0);

// Expande as famílias concretas do App pelo catálogo, independentemente do XML.
const padroesWeb = [...fs.readFileSync('src/App.tsx', 'utf8').matchAll(/<Route path="([^"]+)"/g)]
  .map(([, p]) => p).filter(p => p !== '*' && p !== '/conta'); // fallback e rota exclusiva do APK
const caminhos = new Set(padroesWeb.filter(p => !p.includes(':')));
for (const c of d.cursos) {
  for (const p of [`/curso/${c.id}`, `/curso/${c.id}/revisao`, `/gramatica/${c.id}`]) caminhos.add(p);
  for (let n = 1; n <= d.indice[c.id].total; n++) caminhos.add(`/curso/${c.id}/dia/${n}`);
}
for (const [id, livro] of Object.entries(d.livros)) {
  caminhos.add(`/livros/${id}`);
  for (const n of Object.keys(livro.caps)) caminhos.add(`/livros/${id}/capitulo/${n}`);
}
for (const a of ALFABETOS) caminhos.add(`/materiais-gratuitos/${a.slug}`);
for (const x of DUVIDAS) caminhos.add(caminhoDuvida(x));
for (const p of padroesWeb) assert.ok([...caminhos].some(u => matchPath(p, u)), `família web sem inventário: ${p}`);
for (const p of caminhos) assert.ok(padroesWeb.some(r => matchPath(r, p)), `caminho sem rota web: ${p}`);

for (const [perfil, loc] of LOCALES_POR_PERFIL) comPerfil(perfil, () => {
  const raiz = urlAbsolutaEm(loc.codigo, '/');
  const host = new URL(raiz).hostname;
  const esperado = [...caminhos].flatMap(p => {
    if (redirecionamentoDeDominio(host, p, '')) return [];
    const m = metaDaRota(p, d);
    return m.status === 200 && !m.semIndice ? [urlAbsolutaEm(loc.codigo, p)] : [];
  }).sort();
  const publicado = urls.filter(u => new URL(u).hostname === host).sort();
  assert.equal(publicado.length, perfil === 'br' ? 57 : 30, `${host}: tamanho do sitemap`);
  assert.deepEqual(publicado, esperado, `${host}: rotas indexáveis e sitemap nos dois sentidos`);
});
console.log(`Inventário web: ${caminhos.size} caminhos por domínio; sitemaps com 57 (.com.br) e 30 (.com).`);

comPerfil('global', () => {
  const it = d.indice.it;
  const grupos = it.grupos!;
  const traducao = it.tr!.en;
  const metade = Math.ceil(grupos.length / 2);
  for (const [n, cursoNoindex, gramaticaNoindex] of [
    [metade - 1, true, true], [metade, true, false], [grupos.length - 1, true, false], [grupos.length, false, false],
  ] as const) {
    const indice = { ...d.indice, it: { ...it, tr: { ...it.tr, en: { ...traducao, aulas: grupos.slice(0, n).map(g => g.aula) } } } };
    const catalogo = { ...d, indice };
    assert.equal(!!metaDaRota('/curso/it', catalogo).semIndice, cursoNoindex, `hub italiano com ${n} aulas traduzidas`);
    assert.equal(!!metaDaRota('/gramatica/it', catalogo).semIndice, gramaticaNoindex, `gramática italiana com ${n} aulas traduzidas`);
    assert.equal(!!metaDaRota('/curso/it/dia/1', catalogo).semIndice, cursoNoindex, `sessão 1 italiana com ${n} aulas traduzidas`);
  }
});
for (const p of ['/curso/en', '/curso/en/dia/1', '/gramatica/en', '/desconhecida']) {
  const m = metaDaRota(p, null);
  assert.equal(m.status, 503, 'falha dos metadados não vira soft 404/200');
  assert.ok(m.semIndice);
}
const incompleto = { ...d, indice: { ...d.indice, en: { ...d.indice.en, grupos: [] } } };
assert.equal(metaDaRota('/curso/en/dia/1', incompleto).status, 503);
const out = process.argv.indexOf('--json');
if (out >= 0) fs.writeFileSync(process.argv[out + 1], JSON.stringify({ sessoes, pagas, gratuitas, sitemap: urls.length, inventario }, null, 2));
console.log(JSON.stringify({ sessoes, pagas, gratuitas, sitemap: urls.length, resultado: 'conforme' }));
