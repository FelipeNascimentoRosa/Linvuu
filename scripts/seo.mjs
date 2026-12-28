// Gera content/sitemaps/{br,com}.xml e public/robots.txt nos dois domínios (.com.br em português, .com em inglês), com as versões alternativas (hreflang).
// O conjunto de URLs deriva do mesmo modelo de indexação do servidor (src/lib/metaRota.ts), para o sitemap não
// divergir do site servido: hub de curso só é indexável no idioma em que TODAS as aulas estão explicadas, e a
// gramática só onde o arquivo dela existe nesse idioma (sem o curso do próprio público — LOCALES.oculto — nem 'em-breve');
// as sessões de aula NÃO entram: desde 11/11/2026 a sessão é `noindex` (o curso é indexado no hub `/curso/<id>`),
// porque as 3.680 sessões dos dois domínios somaram ~25 impressões em 27 dias no Search Console e nenhuma foi indexada.
// Fora do sitemap ficam as rotas marcadas noindex, incluindo /excluir-conta.
import fs from 'node:fs';
import path from 'node:path';
import { glossariosPublicados } from './glossario-gate.mjs';
import { caminhoBolso, IDIOMAS_BOLSO, situacoesPublicadas } from './guia-bolso-gate.mjs';

const raiz = path.resolve(import.meta.dirname, '..');
// Dois domínios: português no .com.br; inglês (raiz) no .com. `legado` = prefixo antigo, só para ler content/lastmod.json.
const SITE_BR = 'https://linvuu.com.br', SITE_GLOBAL = 'https://linvuu.com';
const LOCALES = [{ c: 'pt-BR', p: '', legado: '', site: SITE_BR, l: 'pt', oculto: 'br' }, { c: 'en', p: '', legado: '/en', site: SITE_GLOBAL, l: 'en', oculto: 'en' }];
const { cursos } = JSON.parse(fs.readFileSync(path.join(raiz, 'content', 'cursos.json'), 'utf8'));
const indice = JSON.parse(fs.readFileSync(path.join(raiz, 'content', 'indice.json'), 'utf8')).cursos;
const tr = Object.fromEntries(['en'].map((l) => { const f = path.join(raiz, 'content', `indice.${l}.json`); return [l, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}]; }));
const fonte = (id) => indice[id]?.fonte ?? 'pt';

/** Caminhos (sem prefixo) e em quais idiomas cada um entra. */
const grupos = [];
const todos = (c) => LOCALES.map((l) => l.c);
/** x-default de um grupo: inglês (o .com, internacional) se estiver no cluster; senão PT; senão o idioma-fonte do curso; senão o primeiro. Espelha alternativosDe (metaRota.ts). */
const alvoPadrao = (g) => {
  const anot = g.anot ?? g.em;
  if (anot.includes('en')) return 'en';
  if (anot.includes('pt-BR')) return 'pt-BR';
  const id = g.p.match(/^\/(?:curso|gramatica)\/([a-z]{2})/)?.[1];
  const cod = id ? (fonte(id) === 'pt' ? 'pt-BR' : fonte(id)) : undefined;
  return cod && anot.includes(cod) ? cod : anot[0];
};
// Sitemap enxuto (decisão de 15/10/2026): só as páginas com texto próprio e valor de busca. As páginas centrais
// entram nos três idiomas; o resto é em português. O sitemap lista URLs canonicas desejadas; nao limita as URLs que o Google pode descobrir.
// `anot` = cluster hreflang declarado nas anotações (espelha o HTML de metaRota.ts); `em` é a lista de URLs
// com entrada própria. A assinatura é indexável nos três idiomas (página localizada genuína nas três —
// sem noindex desde a correção de integridade hreflang), por isso entra com <loc> próprio em todas.
grupos.push({ p: '/', em: todos() }, { p: '/cursos', em: todos(), anot: todos() }, { p: '/assinatura', em: todos(), anot: todos() });
// Sobre, Por que Linvuu e Contato: em todas as línguas (texto próprio em cada uma — Contato passou a existir em inglês em 09/11/2026). Ex-alunos: só em português. /livros: nas duas (cada domínio lista os seus livros). Cada capítulo de amostra publicado (content/livros/<idioma>/cap-NN.json) entra no sitemap.
grupos.push({ p: '/russo-online', em: ['pt-BR', 'en'], anot: ['pt-BR', 'en'] }, { p: '/sobre', em: todos(), anot: todos() }, { p: '/por-que-linvuu', em: todos(), anot: todos() }, { p: '/contato', em: todos(), anot: todos() }, { p: '/ex-alunos-udemy', em: ['pt-BR'] }, { p: '/revisao', em: ['pt-BR'] }, { p: '/livros', em: todos(), anot: todos() });
// Materiais gratuitos (guias de alfabeto: russo, alemão, francês, italiano, espanhol), em português: só no .com.br.
// Os slugs vêm de src/lib/alfabeto/<id>.ts (slug: "alfabeto-...").
// Desde 19/11/2026 o hub também existe no .com, em inglês (os guias continuam só em português, no .com.br).
grupos.push({ p: '/materiais-gratuitos', em: todos(), anot: todos() });
for (const f of fs.readdirSync(path.join(raiz, 'src', 'lib', 'alfabeto')).filter((x) => x !== 'base.ts').sort()) {
  const slug = fs.readFileSync(path.join(raiz, 'src', 'lib', 'alfabeto', f), 'utf8').match(/slug: "(alfabeto-[a-z]+)"/)?.[1];
  if (slug) grupos.push({ p: `/materiais-gratuitos/${slug}`, em: ['pt-BR'] });
}
// Páginas de dúvida (src/lib/duvidas.ts, 23/11/2026): uma pergunta por página, em português, só no .com.br e sem
// hreflang (não existe versão em inglês). Lidas por expressão regular, como os guias de alfabeto acima.
const {tsImport}=await import('tsx/esm/api');
const {questions: ENGLISH_QUESTIONS} = await tsImport('../src/lib/englishQuestions.ts', import.meta.url);
const {trips,travelHome} = await tsImport('../src/lib/travel.ts', import.meta.url);
for(const p of [travelHome,...trips.map(t=>t.path)]) grupos.push({p,em:['en']});
const {pockets} = await tsImport('../src/lib/pockets.ts', import.meta.url);
const {listening} = await tsImport('../src/lib/listening.ts', import.meta.url);
for(const guide of [...pockets,...listening]) grupos.push({ p: guide.path, em: ['en'] });
const englishQuestions = ENGLISH_QUESTIONS.map((q) => [q.path, q.path]);
for (const [, p] of englishQuestions) grupos.push({ p, em: ['en'] });
const DUVIDAS = [...fs.readFileSync(path.join(raiz, 'src', 'lib', 'duvidas.ts'), 'utf8').matchAll(/idioma: '([a-z]{2})',[\s\S]*?slug: '([a-z0-9-]+)',\s*titulo: '([^']+)'/g)].map(([, idioma, slug, titulo]) => ({ idioma, slug, titulo }));
for (const x of DUVIDAS) grupos.push({ p: `/gramatica/${x.idioma}/${x.slug}`, em: ['pt-BR'] });
// Guias de gramática, um por capítulo dos livros (content/gramatica-paginas/indice.json, src/lib/gramaticaGuias.ts): os de português
// só no .com.br e o de inglês (curso `br`) só no .com, sem hreflang (não há versão no outro idioma).
const GUIAS = (() => { const f = path.join(raiz, 'content', 'gramatica-paginas', 'indice.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; })();
for (const x of GUIAS) grupos.push({ p: `/gramatica/${x.idioma}/${x.slug}`, em: [x.idioma === 'br' ? 'en' : 'pt-BR'] });
// Hub da gramática: desde 12/11/2026 é uma página de verdade (src/pages/Gramatica.tsx sem id lista as gramáticas
// do domínio), com o mesmo título no <head> e no <h1>; por isso entra no sitemap nas duas línguas.
grupos.push({ p: '/gramatica', em: todos(), anot: todos() });
// Glossário (src/lib/glossario.ts): só entram os idiomas com revisão humana válida (trava G12, scripts/glossario-gate.mjs).
// Os em português ficam no .com.br e o do curso `br` (em inglês) no .com; o hub entra nos domínios que têm ao menos um idioma publicado.
const {verbetes}=await tsImport('../src/lib/verbetes.ts',import.meta.url);
const GLOSSARIOS = glossariosPublicados(raiz);
for(const v of verbetes) if(GLOSSARIOS.includes(v.id)) grupos.push({p:v.rota,em:[v.en?'en':'pt-BR'],rev:'2026-12-22'});
for (const id of GLOSSARIOS) grupos.push({ p: `/glossario/${id}`, em: [id === 'br' ? 'en' : 'pt-BR'] });
// O hub de cada domínio lista conteúdo diferente (português no .com.br, só o curso `br` no .com): grupos separados, sem hreflang entre eles.
if (GLOSSARIOS.some((id) => id !== 'br')) grupos.push({ p: '/glossario', em: ['pt-BR'] });
if (GLOSSARIOS.includes('br')) grupos.push({ p: '/glossario', em: ['en'] });
// Guia de bolso (src/lib/guiaBolso.ts): só no .com.br e só as situações com revisão humana válida (trava G12, scripts/guia-bolso-gate.mjs).
const BOLSO = situacoesPublicadas(raiz);
if (BOLSO.length) grupos.push({ p: '/guia-de-bolso', em: ['pt-BR'] });
for (const id of [...new Set(BOLSO.map((s) => s.idioma))]) grupos.push({ p: caminhoBolso(id), em: ['pt-BR'] });
for (const s of BOLSO) grupos.push({ p: caminhoBolso(s.idioma, s.slug), em: ['pt-BR'] });
// As páginas legais indexáveis existem nos dois idiomas; exclusão de conta fica fora do sitemap por política de robots.
grupos.push({ p: '/privacidade', em: todos(), anot: todos() }, { p: '/termos', em: todos(), anot: todos() });
const dirLivros = path.join(raiz, 'content', 'livros');
if (fs.existsSync(dirLivros)) for (const id of fs.readdirSync(dirLivros).sort()) {
  // Apenas os capítulos de amostra: a presença de outro arquivo não o torna público.
  const caps = fs.readdirSync(path.join(dirLivros, id)).map((f) => f.match(/^cap-(\d+)\.json$/)?.[1]).filter(Boolean).map(Number).filter((n) => n === 1 || n === 2).sort((a, b) => a - b);
  if (!caps.length) continue;
  // O livro br (português para quem fala inglês) é escrito em inglês: mora só no .com. Os demais, só no .com.br.
  const emLivro = id === 'br' ? ['en'] : ['pt-BR'];
  grupos.push({ p: `/livros/${id}`, em: emLivro });
  for (const n of caps) grupos.push({ p: `/livros/${id}/capitulo/${n}`, em: emLivro });
}
// Hub de curso, gramática e aulas grátis, derivados do modelo de indexação do servidor
// (src/lib/metaRota.ts): hub e gramática são indexáveis em cada idioma em que o curso é
// oferecido — todos excepto o do próprio público desse idioma (LOCALES.oculto) e os cursos
// 'em-breve'. As sessões grátis (dias 1 a 8 = as duas primeiras aulas de cada curso) só são
// indexáveis no idioma em que a explicação daquela aula existe: o idioma-fonte do curso ou
// uma tradução com essa aula em content/indice.<idioma>.json. É a mesma regra que decide o
// noindex em produção (temNo, em metaRota.ts), lida dos mesmos ficheiros de conteúdo — assim,
// quando uma tradução for publicada, as URLs entram no sitemap sem nova lista manual.
const EXPLICACAO = { 'pt-BR': 'pt', en: 'en' };
// Mesma regra de metaRota.ts (explicacaoCompleta / gramaticaExisteEm); scripts/testar-inventario-seo.ts confere as duas nos dois sentidos.
const completo = (id, loc) => fonte(id) === EXPLICACAO[loc.c] || ((indice[id]?.grupos ?? []).length > 0 && (indice[id].grupos).every((g) => (tr[EXPLICACAO[loc.c]]?.[id]?.aulas ?? []).includes(g.aula)));
const temGramatica = (id, loc) => fonte(id) === EXPLICACAO[loc.c] || (fs.existsSync(path.join(raiz, 'content', 'gramatica', `${id}.${EXPLICACAO[loc.c]}.json`)) && (indice[id]?.grupos ?? []).length > 0 && (tr[EXPLICACAO[loc.c]]?.[id]?.aulas ?? []).length * 2 >= indice[id].grupos.length);
for (const c of cursos.filter((x) => x.status !== 'em-breve')) {
  const oferecidos = LOCALES.filter((l) => l.oculto !== c.id);
  const emHub = oferecidos.filter((l) => completo(c.id, l)).map((l) => l.c);
  const emGram = oferecidos.filter((l) => temGramatica(c.id, l)).map((l) => l.c);
  if (emHub.length) grupos.push({ p: `/curso/${c.id}`, em: emHub });
  if (emGram.length) grupos.push({ p: `/gramatica/${c.id}`, em: emGram });
  // Sessão 1 (decisão de 13/11/2026): indexável onde o curso inteiro está explicado na língua da página (a sessão 1 é
  // da aula 1; curso completo implica a aula 1 explicada). Mesma regra de metaRota.ts (temNo com n = 1).
  if (emHub.length) grupos.push({ p: `/curso/${c.id}/dia/1`, em: emHub });
}
const url = (c, p) => { const l = LOCALES.find((x) => x.c === c); return `${l.site}${l.p ? (p === '/' ? l.p : l.p + p) : p}`; };
// chave do manifesto de lastmod: o caminho no esquema antigo (/, /en, /es), único por idioma
const chaveLastmod = (c, p) => { const l = LOCALES.find((x) => x.c === c); return l.legado ? (p === '/' ? l.legado : l.legado + p) : p; };
const linhasBr = [], linhasGlobal = [];
// lastmod só com data verificável: content/lastmod.json é gerado a partir do histórico git
// (scripts/gerar-lastmod.mjs) com a última alteração dos ficheiros-fonte de cada página.
// URL sem data no manifesto fica sem lastmod — anunciar alterações que não aconteceram
// faz o Google ignorar o sinal.
const manifestoLastmod = (() => { const f = path.join(raiz, 'content', 'lastmod.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; })();
for (const g of grupos) for (const c of g.em) {
  const anot = g.anot ?? g.em;
  const pares = anot.filter((idioma) => g.em.includes(idioma));
  const alt = pares.length > 1 ? [...pares.map((idioma) => `\n    <xhtml:link rel="alternate" hreflang="${idioma}" href="${url(idioma, g.p)}" />`), `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url(alvoPadrao({ ...g, anot: pares }), g.p)}" />`].join('') : '';
  const lm = g.rev ?? manifestoLastmod[chaveLastmod(c, g.p)];
  const data = typeof lm === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(lm) ? `\n    <lastmod>${lm}</lastmod>` : '';
  (LOCALES.find((x) => x.c === c).site === SITE_BR ? linhasBr : linhasGlobal).push(`  <url><loc>${url(c, g.p)}</loc>${data}${alt}\n  </url>`);
}
const xml = (linhas) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${linhas.join('\n')}\n</urlset>\n`;
// Um sitemap por dominio, FORA de public/ (nenhum nome de sitemap vira URL propria): content/sitemaps/br.xml e com.xml.
// O servidor entrega o do Host em /sitemap.xml, o unico endereco publico.
fs.mkdirSync(path.join(raiz, 'content', 'sitemaps'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'content', 'sitemaps', 'br.xml'), xml(linhasBr));
fs.writeFileSync(path.join(raiz, 'content', 'sitemaps', 'com.xml'), xml(linhasGlobal));
// A página de gramática carrega suas amostras abertas desta API; o acesso pago continua protegido no servidor.
const robots = (site, en) => {
  const cabecalho = en
    ? `# Linvuu (${site}) — explicit search and AI crawler policy (GEO-10)\n# Public catalog, free sample lessons, free book chapters and /llms.txt are open to search and AI bots; /conta, /api/ (except /api/gramatica/ and /api/glossario, which the public grammar and glossary pages render from) and /admin/ remain disallowed.`
    : `# Linvuu (${site}) — politica explicita de bots de busca e IA (GEO-10)\n# Catalogo publico, aulas e capitulos gratuitos e /llms.txt estao liberados para busca e IA; /conta, /api/ (exceto /api/gramatica/ e /api/glossario, de que as paginas publicas de gramatica e glossario dependem) e /admin/ permanecem bloqueados.`;
  const agents = ['*', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'Amazonbot', 'DuckAssistBot', 'Meta-ExternalAgent', 'Meta-WebIndexer', 'MistralAI-User', 'CCBot', 'Bytespider'];
  const regras = 'Allow: /\nAllow: /llms.txt\nAllow: /llms-full.txt\nDisallow: /conta$\nDisallow: /conta/\nDisallow: /conta?\nAllow: /api/gramatica/\nAllow: /api/glossario\nAllow: /api/guia-de-bolso\nDisallow: /api/\nDisallow: /admin/';
  return `${cabecalho}\n\n${agents.map((agent) => `User-agent: ${agent}\n${regras}`).join('\n\n')}\n\nSitemap: ${site}/sitemap.xml\n`;
};
fs.writeFileSync(path.join(raiz, 'public', 'robots.txt'), robots(SITE_BR, false));
fs.writeFileSync(path.join(raiz, 'public', 'robots-global.txt'), robots(SITE_GLOBAL, true));
console.log(`sitemap .com.br: ${linhasBr.length} endereços (pt-BR) · sitemap .com: ${linhasGlobal.length} endereços (en)`);

// llms.txt dos dois domínios, gerados aqui das MESMAS listas do sitemap (decisão de 13/11/2026 + Lote 3 GEO):
// cada domínio mantém sua política estrita de livros (.com só /livros/br; .com.br só os 6 livros em português).
// Preços lidos exclusivamente de src/config/planos.ts; links em Markdown, como exige a regra llms-txt.
{
  const GEO_VERSAO = '2026-12-22';
  const { perguntasDaHome } = await tsImport('../src/lib/perguntasHome.ts', import.meta.url);
  const { praticas } = await tsImport('../src/lib/guiasPratica.ts', import.meta.url);
  const faqHome = (loc, site) => perguntasDaHome(loc).map(([q,a]) =>
    '- ' + md(q, site + '/#faq') + ' ' + a).join('\n');

  // Só o resumo e as respostas já publicados em cada domínio. Não exportar gabaritos ou aulas.
  const respostas = (loc, site, completo = false) => {
    const en = loc === 'en';
    const titulo = en ? '## Grammar questions with audio practice' : '## Gramática com áudio e exercícios';
    const itens = GUIAS.flatMap(g => {
      const chave = g.idioma + '/' + g.slug;
      const p = praticas[chave];
      const rota = '/gramatica/' + chave;
      if (!p || !noSitemap(loc, rota)) return [];
      const url = site + rota;
      const idioma = nomes[g.idioma][en ? 'en' : 'pt'];
      const rotulo = idioma + ' · ' + g.titulo;
      if (!completo) return ['- ' + md(rotulo, url)];
      return [['### ' + md(rotulo, url), p.resposta,
        ...p.faq.map(([q,a], i) => '- ' + md(q, url + '#faq-' + (i+1)) + ' ' + a),
        md(en ? 'Listen and practise' : 'Ouvir e praticar', url + '#pratica-guia')
      ].join('\n\n')];
    });
    return [titulo, ...itens].join(completo ? '\n\n' : '\n');
  };
  const planos = fs.readFileSync(path.join(raiz, 'src', 'config', 'planos.ts'), 'utf8');
  const centavos = (nome) => Object.fromEntries([...planos.match(new RegExp(`export const ${nome} = \\{([^}]*)\\}`))[1].matchAll(/'?([\w-]+)'?:\s*(\d+)/g)].map(([, k, v]) => [k, Number(v)]));
  const BRL = centavos('CENTAVOS'), USD = centavos('CENTAVOS_USD');
  const fund = planos.match(/codigo: '(\w+)', precoMes: '([^']+)', validade: '([^']+)'/);
  const real = (c) => 'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/,00$/, '');
  const dolar = (c) => 'US$' + (c / 100).toFixed(2);
  const lista = JSON.parse(fs.readFileSync(path.join(raiz, 'content', 'cursos.json'), 'utf8'));
  const nomes = Object.fromEntries((Array.isArray(lista) ? lista : lista.cursos).map((c) => [c.id, { pt: c.nome, en: c.i18n?.en?.nome ?? c.nome }]));
  const noSitemap = (loc, p) => grupos.some((g) => g.p === p && g.em.includes(loc));
  const md = (t, u) => `[${t}](${u})`;
  const cursosDe = (loc, site, en) => cursos.filter((c) => noSitemap(loc, `/curso/${c.id}`)).map((c) => {
    const n = nomes[c.id]?.[en ? 'en' : 'pt'] ?? c.id;
    const aulas = indice[c.id]?.grupos?.length;
    const gram = noSitemap(loc, `/gramatica/${c.id}`) ? ` · ${md(en ? `${n} grammar` : `Gramática de ${n.toLowerCase()}`, `${site}/gramatica/${c.id}`)}` : '';
    const alcance = c.id === 'de' ? (en ? 'A1 to B1, plus four additional B2 lessons' : 'do A1 ao B1, mais quatro aulas de nível B2') : (en ? 'A1 to B1' : 'do A1 ao B1');
    return `- ${md(en ? `${n} course` : `Curso de ${n.toLowerCase()}`, `${site}/curso/${c.id}`)}${aulas ? (en ? ` (${aulas} lessons, ${alcance})` : ` (${aulas} aulas, ${alcance})`) : ''}: ${md(en ? 'free first lesson' : 'primeira aula grátis', `${site}/curso/${c.id}/dia/1`)}${gram}`;
  });
  const livrosDe = (loc, site, en) => grupos
    .map((g) => ({ id: g.p.match(/^\/livros\/([a-z]{2})$/)?.[1], ok: g.em.includes(loc) }))
    .filter((x) => x.id && x.ok)
    .map(({ id }) => {
      const n = nomes[id]?.[en ? 'en' : 'pt'] ?? id;
      const titulo = id === 'br' && en ? 'Olá Portuguese: Brazilian Portuguese grammar book for English speakers' : (en ? `${n} grammar book` : `Livro de gramática de ${n.toLowerCase()}`);
      return `- ${md(titulo, `${site}/livros/${id}`)}: ${md(en ? 'chapter 1' : 'capítulo 1', `${site}/livros/${id}/capitulo/1`)} · ${md(en ? 'chapter 2' : 'capítulo 2', `${site}/livros/${id}/capitulo/2`)}`;
    });
  const br = `# Linvuu (Brasil)

> Cursos de idiomas e livros de gramática explicados em português, do zero ao B1, com áudio em cada frase. Escritos por Felipe Nascimento Rosa e Luiza Nascimento Rosa. As 2 primeiras aulas de cada curso são grátis, sem cartão.

Versão: ${GEO_VERSAO} · Domínio canônico: ${SITE_BR} · Ementas completas: ${md('llms-full.txt', `${SITE_BR}/llms-full.txt`)}

## Resumo citável
A Linvuu (${SITE_BR}) é uma escola online de idiomas criada por Felipe Nascimento Rosa e Luiza Nascimento Rosa para falantes de português. Oferece 6 cursos explicados em português (inglês, espanhol, alemão, francês, italiano e russo, do zero ao B1) e 6 livros próprios de gramática, com as 2 primeiras aulas e os 2 primeiros capítulos gratuitos. Planos em reais: Mensal ${real(BRL.mensal)}, Anual ${real(BRL.anual)} (ou ${real(BRL['anual-pix'])} no Pix) e Linvuu Plus ${real(BRL.plus)}.

## Como funciona
- Cada aula tem 4 sessões de 30 minutos: ouvir e ler, entender a regra comparada com o português, praticar com correção imediata.
- Áudio nas frases, palavras e diálogos.
- Trilha do A1 ao B1 do Quadro Europeu Comum de Referência. Não prometemos fluência nem prazo.

## Cursos explicados em português
${cursosDe('pt-BR', SITE_BR, false).join('\n')}
- ${md('Todos os cursos', `${SITE_BR}/cursos`)}
- ${md('Gramáticas', `${SITE_BR}/gramatica`)}
- ${md('Aulas de russo ao vivo, com professor', `${SITE_BR}/russo-online`)}

## Dúvidas de gramática
${DUVIDAS.map((x) => `- ${md(x.titulo, `${SITE_BR}/gramatica/${x.idioma}/${x.slug}`)}`).join('\n')}

## Revisão espaçada
- ${md('Revisão espaçada das frases de ouro', `${SITE_BR}/revisao`)}: as frases prontas dos guias de gramática voltam no dia em que a chance prevista de lembrar cai para 90%. Agendamento pelo FSRS (algoritmo aberto de repetição espaçada, biblioteca ts-fsrs, licença MIT), intervalo máximo de um ano, até 3 frases novas por dia. O progresso fica no navegador do aluno, sem cadastro.

## Livros de gramática (6 livros em português)
- ${md('Catálogo dos livros', `${SITE_BR}/livros`)}: os capítulos 1 e 2 de cada livro são de leitura gratuita.
${livrosDe('pt-BR', SITE_BR, false).join('\n')}

## Materiais gratuitos
- ${md('Guias de alfabeto e pronúncia', `${SITE_BR}/materiais-gratuitos`)}: russo, alemão, francês, italiano e espanhol, com áudio e teste rápido, sem cadastro.
- ${md('Glossário por idioma', `${SITE_BR}/glossario`)}: vocabulário de inglês, espanhol, francês, italiano, alemão e russo agrupado por assunto, com a tradução em português e áudio em cada palavra, sem cadastro.
${BOLSO.length ? `- ${md('Guia de bolso', `${SITE_BR}/guia-de-bolso`)}: frases prontas por situação (aeroporto, hotel, farmácia, restaurante e outras) em ${[...new Set(BOLSO.map((s) => IDIOMAS_BOLSO[s.idioma].nome))].join(', ')}, com tradução em português e áudio em cada frase, sem cadastro.\n` : ''}
## Planos e preços
- ${md('Página de planos', `${SITE_BR}/assinatura`)}
- Mensal: ${real(BRL.mensal)} por mês, renovação automática.${fund ? ` Com o código ${fund[1]} (ex-alunos da Udemy): ${fund[2]} por mês, válido até ${fund[3]}.` : ''}
- Anual: ${real(BRL.anual)} (até 12× no cartão ou boleto) ou ${real(BRL['anual-pix'])} no Pix; pagamento único.
- Linvuu Plus: ${real(BRL.plus)} por mês, renovação automática.
- Reembolso integral em até 7 dias.

${respostas('pt-BR', SITE_BR)}

## Perguntas frequentes
${faqHome('pt-BR', SITE_BR)}

## Quem escreve
- ${md('Autores', `${SITE_BR}/sobre`)}
- ${md('Por que estudar com a Linvuu', `${SITE_BR}/por-que-linvuu`)}
- ${md('Contato', `${SITE_BR}/contato`)}: contato@linvuu.com.br

## Versão em inglês
- ${md('Cursos explicados em inglês, para quem fala inglês', SITE_GLOBAL)}
`;
  const gl = `# Linvuu (International)

> Online language courses for English speakers, from zero to B1, explained in English with audio for every sentence. Written by Felipe Nascimento Rosa and Luiza Nascimento Rosa. The first 2 lessons of every course are free, no card required.

Version: ${GEO_VERSAO} · Canonical domain: ${SITE_GLOBAL} · Full syllabus catalog: ${md('llms-full.txt', `${SITE_GLOBAL}/llms-full.txt`)}

## Citable summary
Linvuu (${SITE_GLOBAL}) is an online language school authored by Felipe Nascimento Rosa and Luiza Nascimento Rosa for English speakers. It provides structured zero-to-B1 courses with sentence audio and comparative grammar alongside the Brazilian Portuguese grammar book Olá Portuguese, offering the first 2 lessons and 2 book chapters free without a credit card. Card plans in USD: Monthly ${dolar(USD.mensal)} or Annual ${dolar(USD.anual)}.

## How it works
- Each lesson has 4 sessions of 30 minutes: listen and read, understand the rule compared with English, practise with instant correction.
- Audio for sentences, words and dialogues.
- A path from A1 to B1 of the Common European Framework of Reference. We do not promise fluency or a deadline.

## Courses explained in English
${cursosDe('en', SITE_GLOBAL, true).join('\n')}
- ${md('All courses', `${SITE_GLOBAL}/cursos`)}
- ${md('Grammar guides', `${SITE_GLOBAL}/gramatica`)}
- ${md('Live online Russian lessons with a teacher', `${SITE_GLOBAL}/russo-online`)}

## Grammar questions answered in English (${ENGLISH_QUESTIONS.length} contrast guides)
${ENGLISH_QUESTIONS.map((q) => `- ${md(`${q.heading} (${q.language}, ${q.cefr})`, `${SITE_GLOBAL}${q.path}`)}: ${q.description}`).join('\n')}

## Books
- ${md('Books catalog', `${SITE_GLOBAL}/livros`)}: only Olá Portuguese (Brazilian Portuguese grammar in English) is published on ${SITE_GLOBAL}; books for the other six languages are published exclusively in Portuguese on linvuu.com.br.
${livrosDe('en', SITE_GLOBAL, true).join('\n')}

## Free materials
- ${md('Free first lessons & open-licensed language library', `${SITE_GLOBAL}/materiais-gratuitos`)}: the first two lessons of every course free, all 20 English grammar contrast guides, and curated U.S. Public Domain (FSI Language Courses, Project Gutenberg Shelf 46, LibriVox) and Creative Commons (Standard Ebooks CC0, Tatoeba CC BY 2.0 FR / CC0, Open English WordNet CC BY 4.0) language collections with verified source attribution.
- ${md('Portuguese glossary', `${SITE_GLOBAL}/glossario`)}: Brazilian Portuguese vocabulary grouped by topic, with the English translation and audio for every word, no account needed.

## Plans and prices
- ${md('Pricing page', `${SITE_GLOBAL}/assinatura`)}
- Prices are in US dollars, paid by card.
- Monthly: ${dolar(USD.mensal)} a month, renews automatically.
- Annual: ${dolar(USD.anual)}, one-time payment for 12 months.
- Full refund within 7 days.

${respostas('en', SITE_GLOBAL)}

## Frequently asked questions
${faqHome('en', SITE_GLOBAL)}

## About
- ${md('Authors', `${SITE_GLOBAL}/sobre`)}
- ${md('Why study with Linvuu', `${SITE_GLOBAL}/por-que-linvuu`)}
- ${md('Contact', `${SITE_GLOBAL}/contato`)}: contato@linvuu.com

## Portuguese version
- ${md('Courses explained in Portuguese, for Portuguese speakers', SITE_BR)}
`;
  // O catálogo completo usa somente títulos de aulas e categorias, não o conteúdo pago.
  const catalogoCompleto = (loc, site, ingles) => {
    const blocos = cursos.filter((c) => noSitemap(loc, `/curso/${c.id}`)).map((c) => {
      const nome = nomes[c.id]?.[ingles ? 'en' : 'pt'] ?? c.id;
      const gruposCurso = indice[c.id]?.grupos ?? [];
      const titulos = gruposCurso.map((g) => {
        const titulo = ingles && fonte(c.id) !== 'en' ? tr.en?.[c.id]?.g?.[g.aula] : g.titulo;
        return `- ${ingles ? 'Lesson' : 'Aula'} ${g.aula} (${g.nivel}; ${ingles ? 'sessions' : 'sessões'} ${g.dias[0]}–${g.dias[1]}): ${titulo ?? g.titulo}`;
      });
      const arquivo = path.join(raiz, 'content', 'gramatica', `${c.id}${ingles && fonte(c.id) !== 'en' ? '.en' : ''}.json`);
      let categorias = [];
      if (noSitemap(loc, `/gramatica/${c.id}`) && fs.existsSync(arquivo)) categorias = JSON.parse(fs.readFileSync(arquivo, 'utf8')).categorias ?? [];
      return [`## ${nome}`, `${site}/curso/${c.id}`, ...titulos, ...(categorias.length ? [`${ingles ? 'Grammar categories' : 'Categorias de gramática'}: ${categorias.join(', ')}`] : [])].join('\n');
    });
    return blocos.join('\n\n');
  };
  fs.writeFileSync(path.join(raiz, 'public', 'llms.txt'), br);
  fs.writeFileSync(path.join(raiz, 'public', 'llms-global.txt'), gl);
  // Guias de gramática (um por capítulo dos livros): título, nível e o que a página ensina, agrupados por idioma. Só nas versões completas.
  const guiasLlms = (site, ingles) => {
    const por = {};
    for (const x of GUIAS.filter((g) => (g.idioma === 'br') === ingles)) (por[x.idioma] ??= []).push(x);
    return Object.entries(por).map(([id, l]) => `## ${nomes[id]?.[ingles ? 'en' : 'pt'] ?? id}\n${l.map((x) => `- ${md(x.titulo, `${site}/gramatica/${x.idioma}/${x.slug}`)} (${x.nivel}): ${x.descricao}`).join('\n')}`).join('\n\n');
  };
  fs.writeFileSync(path.join(raiz, 'public', 'llms-full.txt'), `${br.replace(respostas('pt-BR', SITE_BR), respostas('pt-BR', SITE_BR, true))}\n# Ementas dos cursos\n\n${catalogoCompleto('pt-BR', SITE_BR, false)}\n${GUIAS.some((g) => g.idioma !== 'br') ? `\n# Guias de gramática (um por capítulo dos livros)\n\n${guiasLlms(SITE_BR, false)}\n` : ''}`);
  fs.writeFileSync(path.join(raiz, 'public', 'llms-full-global.txt'), `${gl.replace(respostas('en', SITE_GLOBAL), respostas('en', SITE_GLOBAL, true))}\n# Course syllabuses\n\n${catalogoCompleto('en', SITE_GLOBAL, true)}\n${GUIAS.some((g) => g.idioma === 'br') ? `\n# Grammar guides (one per book chapter)\n\n${guiasLlms(SITE_GLOBAL, true)}\n` : ''}`);
}
