// Percorre a Aula 1 (sessão 1) inteira como aluno, nos dois domínios, em desktop e celular, SÓ com o teclado (Tab, Enter, Espaço),
// e confere em CADA etapa: foco no título da etapa, axe-core (WCAG 2.2 AA, zero critical/serious), alvos de toque ≥ 44×44 px no
// celular, `lang` nos trechos do idioma estudado, `aria-expanded` nos cartões de evocação e botões de áudio sem rótulo quebrado.
// Sobe o servidor de produção local sobre `dist/` (rode `npm run build:website` antes), como `testar:a11y`.
//   node scripts/testar-aula-ciclos-e2e.mjs [--so=pt|en] [--captura=pasta]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!fs.existsSync(path.join(RAIZ, 'dist', 'index.html'))) { console.error('ERRO: dist/ não encontrado. Rode `npm run build:website`.'); process.exit(1); }
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const so = arg('so');
const capturas = arg('captura');
if (capturas) fs.mkdirSync(capturas, { recursive: true });

const CENARIOS = [
  { host: 'linvuu.com.br', locale: 'pt-BR', rota: process.env.ROTA_PT ?? '/curso/ru/dia/1', lingua: 'pt' },
  { host: 'linvuu.com', locale: 'en-US', rota: '/curso/ru/dia/1', lingua: 'en' },
].filter((c) => !so || c.lingua === so);
const VIEWPORTS = [{ nome: 'desktop', width: 1280, height: 800 }, { nome: 'mobile', width: 390, height: 844 }];
const PREFIXOS = ['STRIPE_', 'FIREBASE_', 'GOOGLE_', 'RESEND_', 'R2_', 'CLOUDFLARE_', 'POSTHOG_', 'CLARITY_'];
const env = { ...process.env, NODE_ENV: 'production', DOTENV_CONFIG_PATH: '__sem_credenciais__' };
for (const k of Object.keys(env)) if (PREFIXOS.some((p) => k.startsWith(p))) delete env[k];
const PORTA = 43000 + Math.floor(Math.random() * 5000);
const BASE = `http://127.0.0.1:${PORTA}`;
const srv = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], { cwd: RAIZ, env: { ...env, PORT: String(PORTA) }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = '';
srv.stdout.on('data', (d) => { logs += d; }); srv.stderr.on('data', (d) => { logs += d; });
const falhas = [];
const falha = (m) => { falhas.push(m); console.error(`  FALHA ${m}`); };

async function esperarServidor() {
  const ate = Date.now() + 25_000;
  while (Date.now() < ate) { try { if ((await fetch(`${BASE}/healthz`)).ok) return; } catch { /* ainda subindo */ } await new Promise((r) => setTimeout(r, 250)); }
  throw new Error(`servidor não respondeu\n${logs}`);
}

async function axe(page, rotulo) {
  await page.addScriptTag({ content: axeSource });
  const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
  for (const v of r.violations.filter((x) => ['critical', 'serious'].includes(x.impact))) falha(`${rotulo}: axe [${v.impact}] ${v.id} — ${v.help} (${v.nodes[0]?.target.join(' ')}) ${(v.nodes[0]?.failureSummary || '').split('\n').join(' | ').slice(0, 200)}`);
}

/** Alvos de toque do conteúdo da aula com menos de 44×44 px (botões, links, campos, rádios visíveis). */
async function alvosPequenos(page) {
  return page.evaluate(() => {
    const raiz = document.querySelector('main') ?? document.body;
    const sel = 'button, a[href], input:not([type=hidden]), select, textarea, [role=radio], summary';
    return [...raiz.querySelectorAll(sel)].filter((el) => {
      // caixa de seleção dentro de <label>: o alvo de toque é o rótulo inteiro
      const alvo = el.tagName === 'INPUT' && el.closest('label') ? el.closest('label') : el;
      const r = alvo.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none' || el.closest('[hidden]')) return false;
      // links em texto corrido (dentro de parágrafo) ficam fora da regra de alvo mínimo (WCAG 2.5.8: exceção «inline»)
      if (el.tagName === 'A' && el.closest('p, li') && !el.classList.contains('btn')) return false;
      return r.width < 44 - 0.5 || r.height < 44 - 0.5;
    }).slice(0, 4).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${(el.getAttribute('aria-label') || el.closest('label')?.textContent || el.textContent || '').trim().slice(0, 28)}" ${Math.round((el.tagName === 'INPUT' && el.closest('label') ? el.closest('label') : el).getBoundingClientRect().width)}×${Math.round((el.tagName === 'INPUT' && el.closest('label') ? el.closest('label') : el).getBoundingClientRect().height)}`);
  });
}

/** Foco no próximo controle e ativa por teclado: Tab até achar o botão com este texto/atributo e aperta Enter. */
async function ativarPorTeclado(page, localizador, { maxTabs = 250 } = {}) {
  const alvo = page.locator(localizador).first();
  if (!(await alvo.count())) return false;
  const id = await alvo.evaluate((el) => { el.dataset.e2eAlvo = '1'; return true; });
  void id;
  await page.locator('#etapa-titulo').focus(); // o foco parte do título da etapa, como depois de «Continuar»
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement?.dataset?.e2eAlvo === '1')) {
      await page.evaluate(() => { document.querySelectorAll('[data-e2e-alvo]').forEach((e) => delete e.dataset.e2eAlvo); });
      await page.keyboard.press('Enter');
      return true;
    }
  }
  await page.evaluate(() => { document.querySelectorAll('[data-e2e-alvo]').forEach((e) => delete e.dataset.e2eAlvo); });
  return false;
}

async function percorrer(page, cen, vp) {
  const tag = `${cen.host} ${vp.nome}`;
  await page.goto(`https://${cen.host}${cen.rota}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#etapa-titulo', { timeout: 15000 });
  const vistos = [];
  let dicasVistas = 0;
  let errarDeProposito = true;
  // gabaritos da sessão 1 (por enunciado) no idioma do cenário, para errar de propósito em exercícios de opções
  const dia = JSON.parse(fs.readFileSync(path.join(RAIZ, 'content', 'idiomas', 'ru', cen.lingua === 'en' ? 'en' : '.', 'dia-001.json'), 'utf8'));
  const gabaritos = new Map(dia.sessao.blocos.filter((b) => b.tipo === 'exercicios').flatMap((b) => b.itens).filter((e) => e.opcoes && e.gabarito !== undefined && e.tipo !== 'sentence-ordering').map((e) => [e.enunciado.trim(), e.gabarito]));
  for (let passo = 0; passo < 60; passo++) {
    const titulo = (await page.locator('#etapa-titulo').innerText()).trim();
    const rotuloEtapa = `${tag} etapa ${passo + 1} «${titulo.slice(0, 28)}»`;
    vistos.push(titulo);
    // foco: depois da primeira etapa, ao mudar de etapa o foco vai para o título
    if (passo > 0) {
      const foco = await page.evaluate(() => document.activeElement?.id);
      if (foco !== 'etapa-titulo') falha(`${rotuloEtapa}: o foco não foi para o título (foi para «${foco || document.activeElement?.tagName}»)`);
    }
    if (passo === 0) {
      const vel = page.locator('.sessao-vel-btn');
      if (process.env.ESPERA) await page.waitForTimeout(Number(process.env.ESPERA));
      const a0 = await vel.getAttribute('aria-pressed');
      await page.evaluate(() => { window.__montagens = 0; new MutationObserver((m) => { for (const x of m) for (const n of x.removedNodes) if (n.nodeType === 1 && (n.matches?.('.sessao-vel-btn') || n.querySelector?.('.sessao-vel-btn'))) window.__montagens++; }).observe(document.body, { childList: true, subtree: true }); });
      await page.evaluate(() => { window.__cliques = []; const pos = () => { const b = document.querySelector('.sessao-vel-btn')?.getBoundingClientRect(); return b ? `${Math.round(b.x)},${Math.round(b.y)} sy=${Math.round(scrollY)} h=${document.documentElement.scrollHeight}` : '-'; }; window.__cliques.push(`antes@${pos()}`); document.addEventListener('pointerdown', (e) => window.__cliques.push(`down:${e.target.tagName}@${pos()}`), true); document.addEventListener('pointerup', (e) => window.__cliques.push(`up:${e.target.tagName}.${String(e.target.className).slice(0, 14)}@${pos()}`), true); document.addEventListener('click', (e) => window.__cliques.push(`click:${e.target.tagName}.${String(e.target.className).slice(0, 30)}`), true); });
      await vel.click();
      const a1 = await vel.getAttribute('aria-pressed');
      await page.waitForTimeout(300);
      const a2 = await vel.getAttribute('aria-pressed');
      const extra = await page.evaluate(() => `ls=${localStorage.getItem('linvuu:vel-audio')} botoes=${document.querySelectorAll('.sessao-vel-btn').length} texto=${document.querySelector('.sessao-vel-btn')?.textContent} remocoes=${window.__montagens} cliques=${JSON.stringify(window.__cliques)}`);
      console.log(`  ritmo do áudio: antes=${a0} logo-depois=${a1} 300ms-depois=${a2} ${extra}`);
      if (a2 !== 'true') falha(`${rotuloEtapa}: o botão de ritmo não ativou 0,75×`);
      await vel.click();
    }
    // cartões de evocação: botão nativo com aria-expanded; revelar por teclado
    const reveladores = page.locator('li[class*=cartao] button[aria-expanded][aria-controls]');
    const nCartoes = await reveladores.count();
    for (let k = 0; k < Math.min(nCartoes, 2); k++) {
      const b = reveladores.nth(k);
      if ((await b.getAttribute('aria-expanded')) !== 'false') continue;
      await b.focus(); await page.keyboard.press('Enter');
      if ((await b.getAttribute('aria-expanded')) !== 'true') falha(`${rotuloEtapa}: Enter não revelou o cartão ${k + 1}`);
      const pressionados = page.locator('[role=group] button[aria-pressed]').nth(0);
      if (await pressionados.count()) { await pressionados.focus(); await page.keyboard.press('Space'); }
    }
    // idioma estudado marcado com lang
    const semLang = await page.evaluate(() => [...document.querySelectorAll('.ru, [class*=palavra], [class*=estrangeiro]')].filter((el) => !el.closest('[lang]') || el.closest('[lang]')?.lang === document.documentElement.lang).slice(0, 3).map((el) => (el.textContent || '').slice(0, 24)));
    if (semLang.length) falha(`${rotuloEtapa}: texto do idioma estudado sem lang próprio: ${semLang.join(' | ')}`);
    // botões de áudio: nome acessível não vazio
    const mudos = await page.evaluate(() => [...document.querySelectorAll('button.som')].filter((b) => !(b.getAttribute('aria-label') || '').trim()).length);
    if (mudos) falha(`${rotuloEtapa}: ${mudos} botão(ões) de áudio sem nome acessível`);
    if (vp.nome === 'mobile') { const pequenos = await alvosPequenos(page); if (pequenos.length) falha(`${rotuloEtapa}: alvo de toque < 44×44: ${pequenos.join('; ')}`); }
    await axe(page, rotuloEtapa);
    if (capturas) await page.screenshot({ path: path.join(capturas, `${cen.lingua}-${vp.nome}-${String(passo + 1).padStart(2, '0')}.png`), fullPage: true });

    // resolver a etapa por teclado: exercícios (opção 1 + Enter) até o botão Continuar liberar
    const resolverExercicios = async () => {
      for (let t = 0; t < 40; t++) {
        const continuar = page.locator('.sessao-nav .btn-primary');
        if (await continuar.count() && await continuar.isEnabled()) return;
        const feito = await page.locator('.ex-resumo').count();
        if (feito) return;
        const autoav = page.locator('.ex-autoavaliar button').first();
        if (await autoav.count()) { await ativarPorTeclado(page, '.ex-autoavaliar button', { maxTabs: 40 }); continue; }
        const enunciado = page.locator('.ex-enunciado');
        if (!(await enunciado.count())) return;
        if (await page.locator('.ex-op[role=radio]').count()) {
          // 1 em cada 2 exercícios de opções, o teste ERRA de propósito (a 1ª opção que não é o gabarito) para exercitar a dica
          let tecla = 'Digit1';
          if (errarDeProposito) {
            const enun = (await page.locator('.ex-enunciado').innerText()).trim();
            const gab = gabaritos.get(enun);
            const textos = await page.locator('.ex-op[role=radio]').allInnerTexts();
            const k = gab ? textos.findIndex((x) => x.trim() !== gab) : -1;
            if (k >= 0) tecla = `Digit${k + 1}`;
          }
          errarDeProposito = !errarDeProposito;
          await page.keyboard.press(tecla); await page.keyboard.press('Enter');
          // retorno em duas camadas: com `dica`, o erro mostra só a pista; os controles continuam acessíveis por teclado
          if (await page.locator('.ex-feedback.dica').count()) {
            dicasVistas++;
            await axe(page, `${rotuloEtapa} (dica)`);
            const feedback = page.locator('.ex-feedback.dica');
            if ((await feedback.getAttribute('role')) !== 'status') falha(`${rotuloEtapa}: a dica não está em role=status`);
            if (!(await page.locator('.ex-autoavaliar button', { hasText: /Tentar de novo|Try again/ }).count()) || !(await page.locator('.ex-autoavaliar button', { hasText: /Ver a explicação|Show the explanation/ }).count())) falha(`${rotuloEtapa}: faltam «Tentar de novo» ou «Ver a explicação» depois da dica`);
            if (await page.locator('.ex-op.certa').count()) falha(`${rotuloEtapa}: a resposta certa apareceu antes da explicação`);
            if (vp.nome === 'mobile') { const pequenos = await alvosPequenos(page); if (pequenos.length) falha(`${rotuloEtapa} (dica): alvo de toque < 44×44: ${pequenos.join('; ')}`); }
            await page.keyboard.press('Enter'); // Enter na dica = tentar de novo
            await page.waitForTimeout(60);
            if ((await page.evaluate(() => document.activeElement?.id)) !== 'ex-enunciado') falha(`${rotuloEtapa}: depois de «Tentar de novo» o foco não voltou ao enunciado`);
            continue;
          }
          await page.keyboard.press('Enter');
        }
        else if (await page.locator('input.ex-texto').count()) { await page.locator('input.ex-texto').first().fill('x'); await page.locator('input.ex-texto').first().press('Enter'); await page.keyboard.press('Enter'); }
        else if (await page.locator('.ex-montada').count()) {
          const peca = page.locator('.ex-opcoes .ex-op:not([role]):not([disabled])').first();
          if (await peca.count()) await ativarPorTeclado(page, '.ex-opcoes .ex-op:not([role]):not([disabled])', { maxTabs: 40 });
          const acao = page.locator('.ex-acoes .btn-primary').first();
          if (await acao.count() && await acao.isEnabled()) await ativarPorTeclado(page, '.ex-acoes .btn-primary', { maxTabs: 40 });
        }
        else { const verificar = page.locator('.ex-acoes .btn-primary').first(); if (await verificar.count()) { await verificar.focus(); await page.keyboard.press('Enter'); } }
      }
    };
    if (await page.locator('.exercicio').count()) await resolverExercicios();
    if (await page.locator('.respiro button, [class*=respiro] button').count()) { await page.locator('[class*=respiro] button').first().focus(); await page.keyboard.press('Enter'); continue; }

    const concluir = page.locator('button.btn-primary', { hasText: /Concluir sessão|Finish session/ });
    if (await concluir.count()) {
      await concluir.focus(); await page.keyboard.press('Enter');
      await page.waitForSelector('a[data-cta="fim_sessao_proxima"], a[data-cta="fim_aula_proxima"]', { timeout: 5000 }).catch(() => falha(`${rotuloEtapa}: depois de concluir não apareceu o link da próxima sessão`));
      await page.waitForTimeout(800); // as transições de cor dos botões terminam antes de medir o contraste
      await axe(page, `${rotuloEtapa} (concluída)`);
      break;
    }
    const prox = page.locator('.sessao-nav .btn-primary');
    if (!(await prox.count()) || !(await prox.isEnabled())) { const estado = await page.locator('.exercicio').first().innerText().catch(() => '(sem .exercicio)'); falha(`${rotuloEtapa}: não há como continuar por teclado. Estado: ${estado.replace(/\s+/g, ' ').slice(0, 220)}`); break; }
    if (!(await ativarPorTeclado(page, '.sessao-nav .btn-primary'))) { falha(`${rotuloEtapa}: Tab não alcançou «Continuar»`); break; }
    await page.waitForTimeout(80);
  }
  console.log(`  ${tag}: ${vistos.length} etapas percorridas só com teclado; ${dicasVistas} dicas conferidas`);
  if (!dicasVistas) falha(`${tag}: nenhuma dica foi exercitada (o conteúdo da Aula 1 tem dica em todo exercício corrigível)`);
}

let browser;
try {
  await esperarServidor();
  browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
  for (const cen of CENARIOS) for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: cen.locale, bypassCSP: true, hasTouch: vp.nome === 'mobile', isMobile: vp.nome === 'mobile' });
    await ctx.addInitScript(() => { try { localStorage.setItem('linvuu:sugestao-idioma-dispensada', '1'); } catch { /* sem storage */ } });
    await ctx.route('**/*', async (route) => {
      const u = new URL(route.request().url());
      if (u.hostname === 'linvuu.com' || u.hostname === 'linvuu.com.br') {
        const res = await route.fetch({ url: `${BASE}${u.pathname}${u.search}`, headers: { ...route.request().headers(), host: u.hostname } });
        return route.fulfill({ response: res });
      }
      return route.abort();
    });
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(String(e)));
    await percorrer(page, cen, vp);
    for (const e of erros) falha(`${cen.host} ${vp.nome}: erro de JavaScript na página: ${e.slice(0, 160)}`);
    await ctx.close();
  }
} finally {
  if (browser) await browser.close();
  srv.kill();
}
if (falhas.length) { console.error(`\nFalhou: ${falhas.length} problema(s) na Aula 1.`); process.exit(1); }
console.log('\nPASS: Aula 1 completa só com teclado, foco no título a cada etapa, axe sem critical/serious, alvos ≥ 44 px no celular, lang nos trechos estrangeiros.');
