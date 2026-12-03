// Baralho de frases de ouro, ponta a ponta no navegador real (Playwright), em desktop e celular:
// percorre a sessão só com o teclado, confere nota, intervalos, De novo com reforço, persistência, cota diária,
// a ponte a partir do guia e o noindex. Exige o site servido (npm run build && npm start).
// Uso: LINVUU_HOST_LOCAL=http://127.0.0.1:3099 node --import tsx scripts/testar-frases-e2e.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const local = process.env.LINVUU_HOST_LOCAL;
assert.ok(local, 'defina LINVUU_HOST_LOCAL (ex.: http://127.0.0.1:3099)');
const CHAVE = 'linvuu:frases:v1:visitante:en';

// 1. API e meta (sem navegador)
const baralho = await (await fetch(`${local}/api/gramatica/en/baralho`)).json();
assert.ok(baralho.cartoes.length >= 100 && baralho.unidades.length >= 10, `baralho de inglês: ${baralho.cartoes.length} cartões`);
const russo = await (await fetch(`${local}/api/gramatica/ru/baralho`)).json();
assert.ok(russo.cartoes.length >= 100 && russo.cartoes.every((c) => /[Ѐ-ӿ]/.test(c.alvo)), `baralho de russo (livro do repositório): ${russo.cartoes.length} cartões`);
const resumo = await (await fetch(`${local}/api/gramatica/baralhos`)).json();
const somaBaralhos = (await Promise.all(resumo.map(async (r) => (await (await fetch(`${local}/api/gramatica/${r.idioma}/baralho`)).json()).cartoes.length))).reduce((n, x) => n + x, 0);
assert.ok(resumo.length >= 6 && resumo.reduce((n, r) => n + r.cartoes, 0) === somaBaralhos, `/revisao: o resumo soma o mesmo que os baralhos (${somaBaralhos})`);
const revisao = await (await fetch(`${local}/revisao`)).text();
assert.match(revisao, /<h1[^>]*>Revisão espaçada das frases de ouro<\/h1>/, '/revisao: h1 no HTML servido');
assert.ok(!/noindex/i.test(revisao.match(/<meta name="robots"[^>]*>/i)?.[0] ?? ''), '/revisao é indexável');
assert.equal((await fetch(`${local}/api/gramatica/br/baralho`)).status, 404, 'curso br: guias sem frases de ouro, sem baralho');
const html = await (await fetch(`${local}/curso/en/frases`)).text();
assert.match(html, /<meta name="robots" content="[^"]*noindex/i, 'a rota do baralho é noindex');
assert.equal((await fetch(`${local}/curso/br/frases`)).status, 404, 'curso sem frases de ouro: 404');
assert.equal((await fetch(`${local}/curso/ru/frases`)).status, 200, 'russo: baralho aberto');

const navegador = await chromium.launch();
for (const [nome, viewport] of [['desktop', { width: 1280, height: 900 }], ['celular', { width: 390, height: 844 }]]) {
  const ctx = await navegador.newContext({ viewport, locale: 'pt-BR' });
  await ctx.addInitScript(() => { try { localStorage.setItem('linvuu:sugestao-idioma-dispensada', '1'); } catch { /* sem armazenamento */ } });
  const pg = await ctx.newPage();
  const estado = () => pg.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), CHAVE);
  const texto = (sel) => pg.locator(sel).first().innerText();
  const pronto = () => pg.waitForSelector('text=Começar (3 frases)', { timeout: 15000 });
  const sem = (m) => `${nome}: ${m}`;

  // 2. Tela inicial: sem estado, 3 novas
  await pg.goto(`${local}/curso/en/frases`);
  await pronto();
  assert.equal(await estado(), null, sem('nada gravado antes de estudar'));
  assert.match(await texto('.frases-numeros'), /Novas hoje\s*3/, sem('3 novas hoje'));
  assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, sem('sem rolagem horizontal'));

  // 3. Sessão pelo teclado
  await pg.click('text=Começar (3 frases)');
  await pg.waitForSelector('.frases-alvo');
  assert.equal(await pg.evaluate(() => document.activeElement?.textContent), 'Mostrar tradução', sem('o foco vai para «Mostrar tradução»'));
  assert.match(await texto('.ex-n'), /^1 de 3/, sem('progresso 1 de 3'));
  const lang = await pg.getAttribute('.frases-alvo', 'lang');
  assert.equal(lang, 'en', sem('frase marcada com lang=en'));
  await pg.keyboard.press('Space');
  await pg.waitForSelector('.frases-notas');
  const botoes = await pg.$$eval('.frases-notas button', (bs) => bs.map((b) => ({ rot: b.getAttribute('aria-label'), h: b.getBoundingClientRect().height })));
  assert.equal(botoes.length, 4, sem('4 notas'));
  for (const b of botoes) { assert.match(b.rot, /volta em \d+ (dia|dias|mês|meses)\. Tecla [1-4]$/, sem(`aria-label com o intervalo: ${b.rot}`)); assert.ok(b.h >= 47.5, sem(`alvo de toque ≥ 48px (${b.h})`)); }
  assert.equal(await pg.locator('.frases-regra summary').count(), 1, sem('«Ver a regra» presente'));
  await pg.keyboard.press('3');
  await pg.waitForFunction(() => /^2 de 3/.test(document.querySelector('.ex-n')?.textContent ?? ''));
  let e = await estado();
  assert.equal(e.registro.length, 1); assert.equal(e.registro[0].nota, 'good'); assert.equal(e.registro[0].nova, true);
  const c1 = Object.values(e.cartoes)[0];
  const due = new Date(c1.due);
  assert.equal(due.getHours() * 60 + due.getMinutes(), 0, sem('vence à meia-noite local'));
  assert.ok(c1.scheduled_days >= 2 && c1.scheduled_days <= 4, sem(`«Bom» na estreia agenda ~3 dias (${c1.scheduled_days})`));

  // 4. «De novo» volta no fim da fila como reforço, sem nova marca
  await pg.keyboard.press('Space'); await pg.waitForSelector('.frases-notas');
  await pg.keyboard.press('1');
  await pg.waitForFunction(() => /^3 de 3/.test(document.querySelector('.ex-n')?.textContent ?? ''));
  await pg.keyboard.press('Space'); await pg.waitForSelector('.frases-notas');
  await pg.keyboard.press('4');
  await pg.waitForSelector('.frases-etiqueta-reforco');
  assert.match(await texto('.ex-n'), /1 para reforçar/, sem('contagem de reforço'));
  await pg.keyboard.press('Space'); await pg.waitForSelector('.frases-notas-2');
  assert.equal(await pg.locator('.frases-notas-2 button').count(), 2, sem('reforço: 2 botões'));
  e = await estado();
  assert.equal(e.registro.length, 3, sem('o reforço não gera marca de avaliação'));
  await pg.keyboard.press('3');
  await pg.waitForSelector('text=Sessão concluída');
  e = await estado();
  assert.equal(e.registro.length, 3, sem('3 avaliações no total'));
  assert.deepEqual(e.registro.map((m) => m.nota), ['good', 'again', 'easy']);
  const paraAmanha = Object.values(e.cartoes).filter((c) => c.scheduled_days === 1).length;
  assert.equal(paraAmanha, 1, sem('o «De novo» volta em 1 dia (cartão novo não conta lapso)'));
  assert.match(await texto('.revisao-numeros'), /Amanhã volta 1 frase/, sem('amanhã volta 1 frase'));
  assert.equal(await pg.evaluate(() => document.activeElement?.id), 'frases-resumo-t', sem('foco no título do resumo'));

  // 5. Recarregar não reabre a cota do dia
  await pg.goto(`${local}/curso/en/frases`);
  await pg.waitForSelector('.frases-numeros');
  assert.match(await texto('.frases-numeros'), /Novas hoje\s*0/, sem('cota esgotada depois de recarregar'));
  assert.equal(await pg.locator('text=/^Começar \\(/').count(), 0, sem('sem botão Começar'));
  assert.ok(await pg.locator('text=Mais 3 frases novas').count() >= 1, sem('oferece «Mais 3 frases novas»'));

  // 6. Ponte a partir do guia: só as frases daquela unidade, sem a cota
  const un = baralho.unidades[1];
  await pg.goto(`${local}/gramatica/en/${un.slug}`);
  const href = await pg.getAttribute('a[data-cta="guia_frases"]', 'href');
  assert.equal(href, `/curso/en/frases?unidade=${un.slug}`, sem('link do guia para o baralho'));
  await pg.goto(`${local}${href}`);
  await pg.waitForSelector('.frases-numeros');
  const nUnidade = baralho.cartoes.filter((c) => c.slug === un.slug).length;
  assert.ok(await pg.locator(`text=Começar (${nUnidade} frases)`).count() === 1, sem(`começa com as ${nUnidade} frases da unidade`));
  assert.equal(await pg.locator('#frases-unidade').inputValue(), un.slug, sem('seletor já na unidade'));
  await ctx.close();
}
await navegador.close();
console.log(`OK: baralho de frases de ouro no navegador (desktop e celular): teclado, intervalos, reforço sem marca, persistência, cota diária, ponte do guia, noindex.`);
