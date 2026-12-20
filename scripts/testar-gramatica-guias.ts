// Guias de gramática (um por capítulo dos livros): conteúdo, domínio, sitemap e links.
// node --import tsx scripts/testar-gramatica-guias.ts
//   1. índice e arquivos batem; contagem por idioma; capítulos vazios NÃO são publicados;
//   2. cada guia: slug curado, título e descrição nas faixas do Google, conteúdo mínimo, nada do treino pago, sem acento solto nem emoji;
//      russo: vem do livro do repositório (content/livros-privado/ru), cada parágrafo idêntico à fonte corrigida;
//   3. português só no .com.br e inglês (curso `br`) só no .com, sem hreflang;
//   4. sitemap e llms-full listam cada guia no domínio certo e só nele; todo guia recebe links dos irmãos e do hub;
//   5. o código do navegador não importa content/ (os JSON saem por /api/gramatica/<idioma>/<slug>).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carregarDadosMeta, metaDaRota, alternativosDe, conteudoRota } from '../src/lib/metaRota.ts';
import { comPerfil } from '../src/i18n/locales.ts';
import { DUVIDAS } from '../src/lib/duvidas.ts';
import { caminhoGuia, type Guia, type ItemIndiceGuia } from '../src/lib/gramaticaGuias.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';

const raiz = process.cwd();
const busca = JSON.parse(fs.readFileSync(path.join(raiz, 'scripts/gramatica-busca.json'), 'utf8'));
const dir = path.join(raiz, 'content', 'gramatica-paginas');
const d = carregarDadosMeta(raiz);
assert.ok(d, 'dados de meta carregados');
const indice = JSON.parse(fs.readFileSync(path.join(dir, 'indice.json'), 'utf8')) as ItemIndiceGuia[];

// 1. Índice × arquivos
const ESPERADO: Record<string, number> = { en: 28, es: 14, fr: 14, it: 14, de: 26, ru: 15, br: 14 };
const contagem: Record<string, number> = {};
for (const x of indice) contagem[x.idioma] = (contagem[x.idioma] ?? 0) + 1;
assert.deepEqual(contagem, ESPERADO, `guias por idioma: ${JSON.stringify(contagem)}`);
const emDisco = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => fs.readdirSync(path.join(dir, e.name)).map((f) => `${e.name}/${f.replace(/\.json$/, '')}`)).sort();
assert.deepEqual(emDisco, indice.map((x) => `${x.idioma}/${x.slug}`).sort(), 'arquivos em disco = índice');
const excluidos = JSON.parse(fs.readFileSync(path.join(dir, 'excluidos.json'), 'utf8')) as { chave: string; motivo: string }[];
assert.deepEqual(excluidos.map((e) => e.chave), ['de/12', 'de/20'], 'só os dois capítulos vazios do pacote ficam fora');
assert.ok(excluidos.every((e) => e.motivo), 'os excluídos têm motivo registrado');
// Russo: cada texto publicado existe, igual, no livro do repositório (depois das correções de extração de gramatica-ru-livro.mjs).
const { corrigeRu } = await import('./gramatica-ru-livro.mjs') as { corrigeRu: (s: string) => string };
const { erroDoLivro } = await import('./gramatica-erros-livro.mjs') as { erroDoLivro: (md: string) => { paragrafos: string[]; linhas: string[][] } | null };
const fonteRu = new Set<string>();
for (const f of fs.readdirSync(path.join(raiz, 'content', 'livros-privado', 'ru')).filter((x) => /^cap-\d+\.json$/.test(x))) {
  const blocos = (JSON.parse(fs.readFileSync(path.join(raiz, 'content', 'livros-privado', 'ru', f), 'utf8')) as { blocos: { t: string; texto?: string; cabecalho?: string[]; linhas?: string[][] }[] }).blocos;
  for (const b of blocos) for (const t of b.t === 'tabela' ? [...(b.cabecalho ?? []), ...(b.linhas ?? []).flat()] : [b.texto ?? '']) { const c = corrigeRu(t); fonteRu.add(c); fonteRu.add(c.replace(/^\d+\.\s+/, '')); }
}

// 2. Cada guia
const duvidas = new Set(DUVIDAS.map((x) => `${x.idioma}/${x.slug}`));
const vistos = new Set<string>();
const guias: Guia[] = [];
let minusculas = 0;
for (const it of indice) {
  const k = `${it.idioma}/${it.slug}`;
  assert.ok(!vistos.has(k), `${k}: endereço repetido`); vistos.add(k);
  assert.ok(!duvidas.has(k), `${k}: colide com uma página de dúvida curada`);
  assert.match(it.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${k}: slug`);
  assert.ok(it.slug.length <= 70, `${k}: slug com ${it.slug.length} caracteres`);
  const g = JSON.parse(fs.readFileSync(path.join(dir, it.idioma, `${it.slug}.json`), 'utf8')) as Guia & Record<string, unknown>;
  guias.push(g);
  assert.equal(g.idioma, it.idioma, `${k}: idioma`); assert.equal(g.slug, it.slug, `${k}: slug no arquivo`);
  assert.ok(g.titulo.length + 9 >= 30 && g.titulo.length + 9 <= 60, `${k}: título com ${g.titulo.length + 9} caracteres com « · Linvuu» (faixa 30–60): ${g.titulo}`);
  assert.ok(g.descricao.length >= 120 && g.descricao.length <= 160, `${k}: descrição com ${g.descricao.length} caracteres`);
  if (busca[k]?.meta) {
    assert.equal(g.meta, busca[k].meta, k);
    assert.equal(g.h1, busca[k].h1, k);
  }
  assert.ok(g.h1.length > 10, `${k}: h1`);
  assert.equal(g.emIngles, it.idioma === 'br', `${k}: só o curso br é em inglês`);
  assert.ok(g.palavras >= 300, `${k}: ${g.palavras} palavras públicas (mínimo 300)`);
  assert.ok(g.porDentro.length >= 1 && g.porDentro.some((s) => s.paragrafos.length > 0), `${k}: sem conteúdo em «por dentro»`);
  // O treino, a chave, o glossário e o retorno são do livro e do curso: só a contagem pode estar no arquivo.
  for (const proibido of ['pratica', 'chave', 'glossario', 'retorno', 'treinoItens']) assert.ok(!(proibido in g), `${k}: «${proibido}» é conteúdo pago e não pode estar no guia público`);
  assert.deepEqual(Object.keys(g.treino).sort(), ['glossario', 'itens'], `${k}: treino só com contagens`);
  const tudo = JSON.stringify([g.secoes, g.porDentro, g.erro, g.frases, g.em30, g.resumo, g.cena]);
  // Acento agudo combinante só vale sobre vogal (a tônica russa, «меня́ есть»); fora dela é sinal solto do PDF.
  assert.ok(!/(?<![аеёиоуыэюяАЕЁИОУЫЭЮЯaeiouyAEIOUY])\u0301/u.test(tudo) && !/[\u0453\u045C\u015B]/u.test(tudo), `${k}: acento solto (defeito de extração do PDF)`);
  if (it.idioma !== 'ru') assert.ok(!/\u0301\s\p{L}/u.test(tudo), `${k}: acento solto antes de espaço`);
  assert.ok(!/[\u274C\u2705\u2714\u26A0\u{1F300}-\u{1FAFF}]/u.test(tudo), `${k}: emoji na página (o site não usa)`);
  const paragrafos = [...Object.values(g.secoes).flatMap((s) => s?.paragrafos ?? []), ...g.porDentro.flatMap((s) => s.paragrafos), ...(g.erro?.paragrafos ?? [])];
  if (it.idioma === 'ru') {
    // Fonte limpa (listas de palavras começam em minúscula de propósito): a prova é a fidelidade ao livro, texto a texto.
    const fora = [...paragrafos, ...g.resumo, ...g.frases.flatMap((f) => [f.alvo, f.pt]), ...g.porDentro.flatMap((s) => (s.tabelas ?? []).flatMap((t) => [...t.cabecalho, ...t.linhas.flat()]))].filter((t) => !fonteRu.has(t));
    assert.deepEqual(fora.slice(0, 3), [], `${k}: ${fora.length} textos que não estão no livro`);
  } else {
    const baixos = paragrafos.filter((p) => /^\p{Ll}/u.test(p)).length;
    assert.ok(baixos <= 3, `${k}: ${baixos} parágrafos começando em minúscula (frase cortada pelo PDF)`);
    minusculas += baixos;
  }
  if (it.idioma === 'en') {
    // Erro típico do inglês: cópia do livro (gramatica-erros-livro.mjs), tabela íntegra com as três colunas preenchidas.
    const e = erroDoLivro(fs.readFileSync(path.join(raiz, 'content', 'livros-privado', 'en', `cap-${String(g.num).padStart(2, '0')}.md`), 'utf8'));
    assert.ok(e, `${k}: o livro não tem a tabela de erro típico`);
    assert.deepEqual(g.erro, { paragrafos: e.paragrafos, tabela: { cabecalho: ['ERRADO', 'CERTO', 'POR QUÊ'], linhas: e.linhas } }, `${k}: erro típico diferente do livro`);
    assert.ok(e.linhas.length >= 3 && e.linhas.every((l) => l.length === 3 && l.every((c) => c.trim())), `${k}: tabela de erro com célula vazia`);
  }
  for (const f of g.frases) assert.ok(f.alvo.trim() && f.pt.trim() && !/^[·•]/.test(f.alvo.trim()) && !/gramática prática/i.test(`${f.alvo} ${f.pt}`) && !/^\d+$/.test(f.pt.trim()), `${k}: «frase de ouro» é rodapé ou resto de página do PDF: ${f.alvo.slice(0, 50)}`);
  if (g.erro?.tabela?.linhas.length) { const l0 = g.erro.tabela.linhas[0]; const marca = `${l0[0]} ${l0[1] ?? ''}`.trim(); assert.ok(!g.erro.paragrafos.some((p) => p.includes(marca)), `${k}: a 1ª linha da tabela de erros está colada na introdução`); }
  if (g.erro?.tabela) for (const l of g.erro.tabela.linhas) assert.equal(l.length, g.erro.tabela.cabecalho.length, `${k}: linha do erro típico com número de colunas diferente do cabeçalho`);
  if (!g.emIngles) assert.ok(!/\b(the|and|which)\b.{0,40}\b(is|are|you)\b/i.test(g.descricao), `${k}: descrição em português sem resíduo de inglês`);
}
assert.ok(minusculas <= 40, `${minusculas} parágrafos começando em minúscula no total`);

// 3. Domínios
const pt = guias.find((g) => g.slug === 'present-simple-rotina-e-habitos')!;
const br = guias.find((g) => g.slug === 'sounds-and-spelling')!;
assert.ok(pt && br, 'guias de referência existem');
for (const g of guias) {
  const c = caminhoGuia(g.idioma, g.slug);
  const dono = g.emIngles ? 'global' : 'br'; const outro = g.emIngles ? 'br' : 'global';
  assert.equal(indisponivelNoDominio(dono, c), false, `${c}: disponível no domínio dele`);
  assert.equal(indisponivelNoDominio(outro, c), true, `${c}: indisponível no outro domínio`);
  comPerfil(dono, () => {
    const m = metaDaRota(c, d);
    assert.equal(m.status, 200, `${c}: status`); assert.ok(!m.semIndice, `${c}: indexável`);
    assert.equal(m.titulo, g.titulo, `${c}: título`); assert.equal(m.descricao, g.descricao, `${c}: descrição`);
    assert.deepEqual(m.em, [g.emIngles ? 'en' : 'pt-BR'], `${c}: só o próprio idioma`);
    assert.deepEqual(alternativosDe(m, g.emIngles ? 'https://linvuu.com' : 'https://linvuu.com.br', d), [], `${c}: sem hreflang`);
    const html = conteudoRota(m, d, m.locale!);
    assert.equal((html.match(/<h1>/g) ?? []).length, 1, `${c}: um único h1`);
    assert.ok(html.includes(`href="/livros/${g.idioma}"`) && html.includes(`href="/curso/${g.idioma}/dia/1"`), `${c}: ponte para o livro e o curso`);
    const temTrechoNaLingua = (g.cena?.falas.length ?? 0) > 0 || g.frases.length > 0 || JSON.stringify([g.secoes, g.porDentro, g.erro]).includes('"tabela');
    assert.ok(!temTrechoNaLingua || html.includes(`lang="${g.lang}"`), `${c}: trecho na língua estudada marcado com lang`);
    assert.ok(!/<h2>[^<]*(Treino|Chave|Glossário|Drill|Answer key)/i.test(html), `${c}: nada do treino no HTML`);
    assert.ok(g.frases.length === 0 || html.includes(g.frases[0].alvo.replace(/&/g, '&amp;')), `${c}: frases no HTML do servidor`);
  });
  comPerfil(outro, () => { const m = metaDaRota(c, d); assert.ok(m.status === 404 || m.semIndice, `${c}: no outro domínio não é indexável`); });
}
assert.equal(indisponivelNoDominio('global', '/gramatica/es/falsos-amigos'), true, 'dúvidas curadas continuam só no .com.br');
comPerfil('br', () => assert.equal(metaDaRota('/gramatica/en/nao-existe-este-guia', d).status, 404, 'slug inexistente: 404'));

// 4. Sitemap, llms e ligação interna
const sbr = fs.readFileSync(path.join(raiz, 'content', 'sitemaps', 'br.xml'), 'utf8');
const scom = fs.readFileSync(path.join(raiz, 'content', 'sitemaps', 'com.xml'), 'utf8');
const lbr = fs.readFileSync(path.join(raiz, 'public', 'llms-full.txt'), 'utf8');
const lcom = fs.readFileSync(path.join(raiz, 'public', 'llms-full-global.txt'), 'utf8');
for (const g of guias) {
  const c = caminhoGuia(g.idioma, g.slug);
  const [dentro, fora, ldentro, lfora, site] = g.emIngles ? [scom, sbr, lcom, lbr, 'https://linvuu.com'] : [sbr, scom, lbr, lcom, 'https://linvuu.com.br'];
  assert.ok(dentro.includes(`<loc>${site}${c}</loc>`), `${c} no sitemap do domínio (rode node scripts/seo.mjs)`);
  assert.ok(!fora.includes(c), `${c} fora do sitemap do outro domínio`);
  assert.ok(ldentro.includes(`${site}${c}`), `${c} no llms-full do domínio`);
  assert.ok(!lfora.includes(c), `${c} fora do llms-full do outro domínio`);
}
for (const id of Object.keys(ESPERADO)) {
  const irmaos = indice.filter((x) => x.idioma === id);
  assert.ok(irmaos.length - 1 >= 3, `${id}: cada guia recebe ao menos 3 links dos irmãos`);
  comPerfil(id === 'br' ? 'global' : 'br', () => {
    const m = metaDaRota(`/gramatica/${id}`, d);
    const html = conteudoRota(m, d, m.locale!);
    for (const x of irmaos) assert.ok(html.includes(`href="${caminhoGuia(x.idioma, x.slug)}"`), `hub /gramatica/${id} não lista ${x.slug}`);
  });
}

// 5. O navegador não recebe os JSON
for (const f of ['src/lib/gramaticaGuias.ts', 'src/pages/GuiaGramatica.tsx', 'src/components/GuiasDoIdioma.tsx']) {
  const t = fs.readFileSync(path.join(raiz, f), 'utf8');
  assert.ok(!/from ['"][^'"]*(content\/|node:fs)/.test(t) && !/import\(['"][^'"]*content\//.test(t), `${f} não pode importar content/ nem fs`);
}
console.log(`OK: ${indice.length} guias (${Object.entries(contagem).map(([i, n]) => `${i} ${n}`).join(' · ')}), ${excluidos.length} capítulos fora, ${minusculas} parágrafos a revisar, sitemap e llms por domínio.`);
