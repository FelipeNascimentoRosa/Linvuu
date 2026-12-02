// Mede o fluxo do visitante (home → curso → Aula 1 → fechamento → paywall) nos dois domínios, em desktop (1280×800) e celular (390×844).
// Sobe o servidor de produção local sobre `dist/` (rode `npm run build:website` antes) e simula o Host de cada domínio, como
// `testar-aula-ciclos-e2e.mjs`. Não escreve nada em `content/`, não usa credenciais, cadastro nem pagamento.
//   node scripts/medir-fluxo.mjs [--so=pt|en] [--partes=jornadas,fim,paginas] [--saida=arquivo.json] [--rede=rapida|4g]
// Mede: (1) jornadas até o primeiro botão de áudio da Aula 1 (cliques, rolagens, segundos); (2) o fim da sessão 1 e o paywall;
// (3) por página: ação principal acima da dobra, rolagem horizontal a 360 px, contraste (axe color-contrast);
// (4) links internos que respondem 3xx. «Segundos» são de máquina (sem tempo de leitura humana); com --rede=4g cada requisição
// ganha 150 ms de latência + banda de 1,6 Mbit/s e a CPU é estrangulada 4× (aproximação, não teste de laboratório).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!fs.existsSync(path.join(RAIZ, 'dist', 'index.html'))) { console.error('ERRO: dist/ não encontrado. Rode `npm run build:website`.'); process.exit(1); }
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const so = arg('so');
const PARTES = (arg('partes') || 'jornadas,fim,paginas').split(',');
const REDE = arg('rede') === '4g' ? '4g' : 'rapida';

const DOMINIOS = [
  { host: 'linvuu.com.br', locale: 'pt-BR', lingua: 'pt', curso: 'ru', tabCurso: true, nome: 'Russo no .com.br' },
  { host: 'linvuu.com', locale: 'en-US', lingua: 'en', curso: 'br', tabCurso: true, nome: 'Português do Brasil no .com' },
].filter((d) => !so || d.lingua === so);
const VIEWPORTS = [{ nome: 'desktop', width: 1280, height: 800 }, { nome: 'celular', width: 390, height: 844 }];
const ROTAS = {
  'linvuu.com.br': ['/', '/cursos', '/curso/ru', '/curso/ru/dia/1', '/curso/ru/dia/9', '/gramatica/ru', '/livros', '/livros/ru', '/sobre', '/por-que-linvuu', '/contato', '/entrar', '/cadastro', '/assinatura', '/materiais-gratuitos', '/russo-online', '/privacidade', '/termos', '/ex-alunos-udemy'],
  'linvuu.com': ['/', '/cursos', '/curso/br', '/curso/ru', '/curso/es', '/curso/br/dia/1', '/curso/br/dia/9', '/gramatica/br', '/livros', '/livros/br', '/entrar', '/cadastro', '/assinatura', '/privacidade', '/termos'],
};
/** Páginas legais e de conta não precisam de ação principal de venda. */
const SEM_ACAO_ESPERADA = new Set(['/privacidade', '/termos']);

const PREFIXOS = ['STRIPE_', 'FIREBASE_', 'GOOGLE_', 'RESEND_', 'R2_', 'CLOUDFLARE_', 'POSTHOG_', 'CLARITY_'];
const env = { ...process.env, NODE_ENV: 'production', DOTENV_CONFIG_PATH: '__sem_credenciais__' };
for (const k of Object.keys(env)) if (PREFIXOS.some((p) => k.startsWith(p))) delete env[k];
const PORTA = 38000 + Math.floor(Math.random() * 5000);
const BASE = `http://127.0.0.1:${PORTA}`;
const srv = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], { cwd: RAIZ, env: { ...env, PORT: String(PORTA) }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = '';
srv.stdout.on('data', (d) => { logs += d; }); srv.stderr.on('data', (d) => { logs += d; });
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
async function esperarServidor() {
  const ate = Date.now() + 30_000;
  while (Date.now() < ate) { try { if ((await fetch(`${BASE}/healthz`)).ok) return; } catch { /* subindo */ } await dormir(250); }
  throw new Error(`servidor não respondeu\n${logs}`);
}

async function novoContexto(browser, dom, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: dom.locale, bypassCSP: true, hasTouch: vp.nome === 'celular', isMobile: vp.nome === 'celular' });
  await ctx.addInitScript(() => { try { localStorage.setItem('linvuu:sugestao-idioma-dispensada', '1'); } catch { /* sem storage */ } });
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== dom.host) return route.abort();
    try {
      const res = await route.fetch({ url: `${BASE}${u.pathname}${u.search}`, headers: { ...route.request().headers(), host: dom.host }, maxRedirects: 0 });
      if (REDE === '4g') { const bytes = (await res.body()).length; await dormir(150 + (bytes * 8) / 1600); }
      return await route.fulfill({ response: res });
    } catch { /* contexto fechado no meio da requisição */ }
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  if (REDE === '4g') { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  return { ctx, page };
}

/** Elementos clicáveis de um seletor: visível, tamanho > 0, e se está livre (não coberto) na tela atual. */
const estadoAlvo = (page, seletor) => page.evaluate((sel) => {
  const el = [...document.querySelectorAll(sel)].find((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.disabled; });
  if (!el) return null;
  const r = el.getBoundingClientRect(); const vh = innerHeight;
  const absY = r.top + scrollY + r.height / 2;
  const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)); const cy = r.top + r.height / 2;
  const livre = cy >= 0 && cy < vh && (document.elementFromPoint(cx, cy) === el || el.contains(document.elementFromPoint(cx, cy)));
  // rolagens (gestos de ~75% da tela) necessárias para trazer o centro do alvo até 65% da altura da tela
  const rolagens = livre ? 0 : Math.max(1, Math.ceil(Math.max(0, absY - vh * 0.65) / (vh * 0.75)));
  return { texto: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48), href: el.getAttribute('href'), livre, rolagens, y: Math.round(absY) };
}, seletor);

const fechar = async (ctx) => { await ctx.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {}); await ctx.close().catch(() => {}); };

async function clicar(page, seletor, passos, rotulo, esperaDepois) {
  await page.waitForSelector(seletor, { state: 'visible', timeout: 4000 }).catch(() => { /* registrado abaixo */ });
  const alvo = await estadoAlvo(page, seletor);
  if (!alvo) { passos.push({ rotulo, erro: `não encontrei ${seletor}` }); return false; }
  const t0 = Date.now();
  await page.locator(seletor).filter({ visible: true }).first().click({ timeout: 8000 }).catch(async () => { await page.locator(seletor).first().scrollIntoViewIfNeeded(); await page.locator(seletor).first().click({ timeout: 8000 }); });
  if (esperaDepois) await page.waitForSelector(esperaDepois, { state: 'visible', timeout: 15000 }).catch(() => { /* registrado pelo próximo passo */ });
  await page.waitForLoadState('networkidle').catch(() => { /* ok */ });
  passos.push({ rotulo, alvo: alvo.texto, href: alvo.href, rolagens: alvo.rolagens, ms: Date.now() - t0, url: new URL(page.url()).pathname });
  return true;
}

/** Da página da aula (sessão 1): «Continuar» até existir botão de áudio e clica no primeiro. */
async function ateOPrimeiroAudio(page, passos) {
  for (let i = 0; i < 12; i++) {
    await page.waitForSelector('#etapa-titulo', { timeout: 15000 }).catch(() => { /* aula sem etapas */ });
    if (await estadoAlvo(page, 'button.som')) {
      const ok = await clicar(page, 'button.som', passos, 'ouvir o primeiro áudio da aula');
      if (ok) await page.waitForTimeout(150);
      return ok;
    }
    const tituloAntes = await page.locator('#etapa-titulo').innerText().catch(() => '');
    if (!(await clicar(page, '.sessao-nav .btn-primary', passos, `Continuar (etapa ${i + 1})`, '#etapa-titulo'))) return false;
    // espera a etapa seguinte aparecer (título diferente) para não contar um segundo «Continuar» antes da hora
    await page.waitForFunction((t) => document.querySelector('#etapa-titulo')?.textContent?.trim() !== t.trim(), tituloAntes, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(300);
    await page.waitForSelector('button.som', { state: 'visible', timeout: 800 }).catch(() => {}); // as frases só ganham botão depois que o índice de áudio carrega
  }
  passos.push({ rotulo: 'sem áudio nas 12 primeiras etapas', erro: true });
  return false;
}

function resumir(nome, passos, tInicio, extra = {}) {
  const ok = passos.length > 0 && !passos.some((p) => p.erro) && passos.at(-1).rotulo.startsWith('ouvir');
  return { nome, ok, cliques: passos.filter((p) => !p.erro).length, rolagens: passos.reduce((s, p) => s + (p.rolagens || 0), 0), segundos: +((Date.now() - tInicio) / 1000).toFixed(1), passos, ...extra };
}

async function jornadas(browser, dom, vp) {
  let ctx; let page;
  // cada jornada começa num contexto novo: a aula guarda a etapa em que o aluno parou e a segunda jornada herdaria a primeira
  const nova = async () => { if (ctx) await fechar(ctx); ({ ctx, page } = await novoContexto(browser, dom, vp)); };
  const saida = [];
  const id = dom.curso;
  const abrirHome = async () => { const t = Date.now(); await page.goto(`https://${dom.host}/`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('h1', { state: 'visible' }); await page.waitForLoadState('networkidle').catch(() => {}); return Date.now() - t; };

  /** Escolhe a aba do idioma na home, se ela ainda não for a que já vem marcada (quem não precisa trocar não clica). */
  const escolherAba = async (passos) => {
    if (!dom.tabCurso) return;
    if (await page.locator(`#br-aba-${id}[aria-selected="true"]`).count()) return;
    await clicar(page, `#br-aba-${id}`, passos, `escolher a aba do idioma (${id})`, `#br-aba-${id}[aria-selected="true"]`);
  };
  /** Depois de um clique na home: se caiu na página do curso, usa o botão de começar dela; se caiu direto na aula, segue; senão, erro. */
  const seguirAteOAudio = async (passos) => {
    const u = passos.at(-1)?.url;
    if (u === `/curso/${id}`) {
      await page.waitForSelector('[data-cta="curso_comecar"], [data-cta="curso_continuar"]', { state: 'visible', timeout: 3000 }).catch(() => {});
      if (await estadoAlvo(page, '[data-cta="curso_comecar"]')) await clicar(page, '[data-cta="curso_comecar"]', passos, 'botão da página do curso', '#etapa-titulo');
      else passos.push({ rotulo: 'a página do curso não tem botão principal para começar', erro: true });
    } else if (u !== `/curso/${id}/dia/1`) passos.push({ rotulo: `o clique levou a ${u}, não ao curso ${id}`, erro: true });
    if (!passos.some((p) => p.erro)) await ateOPrimeiroAudio(page, passos);
  };

  // J1: botão principal do topo da home
  { await nova(); const passos = []; const t = Date.now(); const home = await abrirHome();
    await escolherAba(passos);
    await clicar(page, '.br-hero-cta', passos, 'botão principal do topo', 'h1.pagina-h1, #etapa-titulo');
    await seguirAteOAudio(passos);
    saida.push(resumir('J1 botão principal do topo da home', passos, t, { homeMs: home })); }

  // J2: link secundário do palco da home (sob o áudio de demonstração)
  { await nova(); const passos = []; const t = Date.now(); const home = await abrirHome();
    await escolherAba(passos);
    if (await estadoAlvo(page, '.br-palco-prox a')) { await clicar(page, '.br-palco-prox a', passos, 'link do palco da home', 'h1.pagina-h1, #etapa-titulo'); await seguirAteOAudio(passos); }
    else passos.push({ rotulo: 'o palco da home não tem link de continuação', erro: true });
    saida.push(resumir('J2 link do palco da home', passos, t, { homeMs: home })); }

  // J3: cartão do catálogo na home
  { await nova(); const passos = []; const t = Date.now(); const home = await abrirHome();
    await clicar(page, `a[data-cta="home_curso"][href$="/curso/${id}/dia/1"]`, passos, 'cartão do curso no catálogo da home', '#etapa-titulo');
    if (!passos.some((p) => p.erro)) await ateOPrimeiroAudio(page, passos);
    saida.push(resumir('J3 cartão do catálogo na home', passos, t, { homeMs: home })); }

  // J4: quem chega direto na página do curso (busca do Google)
  { await nova(); const passos = []; const t = Date.now();
    await page.goto(`https://${dom.host}/curso/${id}`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('h1', { state: 'visible' }); await page.waitForLoadState('networkidle').catch(() => {});
    const cta = await estadoAlvo(page, '[data-cta="curso_comecar"], [data-cta="curso_continuar"]');
    if (cta) await clicar(page, '[data-cta="curso_comecar"], [data-cta="curso_continuar"]', passos, 'botão da página do curso', '#etapa-titulo');
    else passos.push({ rotulo: 'a página do curso não tem botão principal para começar', erro: true });
    if (!passos.some((p) => p.erro)) await ateOPrimeiroAudio(page, passos);
    saida.push(resumir('J4 entrada direta pela página do curso', passos, t)); }

  // J5: áudio de demonstração da própria home (não é a Aula 1, serve de referência)
  { await nova(); const passos = []; const t = Date.now(); await abrirHome();
    await escolherAba(passos);
    await clicar(page, '.br-ouvir', passos, 'ouvir o áudio de demonstração da home');
    const r = resumir('J5 áudio de demonstração da home (referência)', passos, t); r.ok = !passos.some((p) => p.erro); saida.push(r); }

  await fechar(ctx);
  return saida;
}

/** Conclui a sessão 1 como aluno (mesmos seletores do e2e) e mede o fechamento e a próxima sessão. */
async function fimDaSessao(browser, dom, vp) {
  const { ctx, page } = await novoContexto(browser, dom, vp);
  const id = dom.curso; const t0 = Date.now();
  await page.goto(`https://${dom.host}/curso/${id}/dia/1`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#etapa-titulo', { timeout: 15000 });
  let etapas = 0; let concluiu = false;
  // clique de verdade; se outro elemento cobrir o botão (acontece no celular), usa o clique do DOM e anota o problema
  const ativar = async (loc) => { try { await loc.click({ timeout: 1500 }); } catch { cobertos++; await loc.evaluate((el) => el.click()); } };
  let cobertos = 0;
  const resolver = async () => {
    for (let t = 0; t < 10; t++) {
      const cont = page.locator('.sessao-nav .btn-primary');
      if (await cont.count() && await cont.isEnabled()) return;
      if (await page.locator('.ex-resumo').count()) return;
      if (await page.locator('.ex-autoavaliar button').count()) { await page.locator('.ex-autoavaliar button').first().click().catch(() => {}); continue; }
      if (!(await page.locator('.ex-enunciado').count())) return;
      if (await page.locator('.ex-op[role=radio]').count()) { await page.locator('.ex-op[role=radio]').first().click().catch(() => {}); await page.locator('.ex-acoes .btn-primary').first().click().catch(() => {}); await page.locator('.ex-acoes .btn-primary').first().click().catch(() => {}); }
      else if (await page.locator('input.ex-texto').count()) { await page.locator('input.ex-texto').first().fill('x'); await page.locator('input.ex-texto').first().press('Enter'); await page.locator('.ex-acoes .btn-primary').first().click().catch(() => {}); }
      else if (await page.locator('.ex-montada').count()) {
        const peca = page.locator('.ex-opcoes .ex-op:not([role]):not([disabled])').first();
        if (await peca.count()) await peca.click().catch(() => {});
        const acao = page.locator('.ex-acoes .btn-primary').first();
        if (await acao.count() && await acao.isEnabled()) await acao.click().catch(() => {});
      } else { await page.locator('.ex-acoes .btn-primary').first().click().catch(() => {}); }
      await page.waitForTimeout(60);
    }
  };
  for (let i = 0; i < 60; i++) {
    etapas++;
    if (await page.locator('.exercicio').count()) await resolver();
    const respiro = page.locator('[class*=respiro] button').first();
    if (await respiro.count()) { await respiro.click().catch(() => {}); continue; }
    const concluir = page.locator('button.btn-primary', { hasText: /Concluir sessão|Finish session/ });
    if (await concluir.count()) { await ativar(concluir); concluiu = true; break; }
    const prox = page.locator('.sessao-nav .btn-primary');
    if (!(await prox.count()) || !(await prox.isEnabled())) break;
    await ativar(prox); await page.waitForTimeout(60);
  }
  const r = { etapas, concluiu, botoesCobertos: cobertos, segundos: +((Date.now() - t0) / 1000).toFixed(1) };
  if (concluiu) {
    await page.waitForSelector('a[data-cta="fim_sessao_proxima"], a[data-cta="fim_aula_proxima"]', { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(500);
    r.fechamento = await telaPrimeiraDobra(page);
    r.proximaSessao = await estadoAlvo(page, 'a[data-cta="fim_sessao_proxima"], a[data-cta="fim_aula_proxima"]');
    if (r.proximaSessao) {
      const passos = []; await clicar(page, 'a[data-cta="fim_sessao_proxima"], a[data-cta="fim_aula_proxima"]', passos, 'próxima sessão', '#etapa-titulo');
      r.cliqueProxima = passos[0];
    }
  }
  // paywall (visitante sem conta na sessão 9, primeira sessão paga)
  await page.goto(`https://${dom.host}/curso/${id}/dia/9`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800);
  r.paywall = await telaPrimeiraDobra(page);
  r.paywall.temBloqueio = await page.locator('.bloqueio-aula').count() > 0;
  await fechar(ctx);
  return r;
}

/** Ações da primeira tela: botões/links de ação visíveis e livres, fora do cabeçalho, do rodapé e do aviso de cookies. */
const telaPrimeiraDobra = (page) => page.evaluate(() => {
  const vh = innerHeight;
  const ignorar = (e) => e.closest('.lv-head, .lv-mobile, footer, .navegacao, [class*=analytics-consent], [role=dialog]');
  const visivel = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const acima = (e) => { const r = e.getBoundingClientRect(); const cy = r.top + r.height / 2; const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)); if (cy < 0 || cy >= vh) return false; const t = document.elementFromPoint(cx, cy); return t === e || e.contains(t); };
  // «ação» = botão/link de ação (principal ou de cartão de lista) ou campo de formulário; links soltos no texto e do cabeçalho não contam
  const sel = '.btn-primary, [data-cta], .br-hero-cta, .br-why-cta, a.btn:not(.btn-ghost), .pw-plano-link, .mat-cartao-link, .lvr-cartao, .curso-card-titulo-link, .pq-botao, input:not([type=hidden]):not([type=search]):not([type=checkbox]), textarea';
  const todos = [...document.querySelectorAll(sel)].filter((e) => visivel(e) && !ignorar(e));
  const rot = (e) => (e.getAttribute('aria-label') || e.getAttribute('name') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const acao = [...new Set(todos.filter(acima).map(rot))];
  const bn = document.querySelector('[class*=analytics-consent]'); const rb = bn?.getBoundingClientRect();
  return { acoesAcimaDaDobra: acao, nAcimaDaDobra: acao.length, nNaPagina: new Set(todos.map(rot)).size, alturaAvisoCookies: rb && rb.height > 0 && rb.top < vh ? Math.round(rb.height) : 0, alturaTela: vh };
});

async function auditarPagina(browser, dom, rota, vpNome, vpLargura, vpAltura) {
  const { ctx, page } = await novoContexto(browser, dom, { nome: vpNome, width: vpLargura, height: vpAltura });
  const r = { rota, viewport: `${vpNome} ${vpLargura}` };
  try {
    const resp = await page.goto(`https://${dom.host}${rota}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1200);
    r.status = resp?.status(); r.urlFinal = new URL(page.url()).pathname;
    r.h1 = (await page.locator('h1').first().innerText().catch(() => '')).slice(0, 60);
    r.rolagemHorizontal = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth, estoura: document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 }));
    Object.assign(r, await telaPrimeiraDobra(page));
    await page.addScriptTag({ content: axeSource });
    const ax = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } }));
    r.contraste = ax.violations.flatMap((v) => v.nodes).length;
    r.contrasteExemplo = ax.violations.flatMap((v) => v.nodes).slice(0, 2).map((n) => `${n.target.join(' ')} ${(n.any[0]?.message || '').slice(0, 90)}`);
    r.hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href').split('#')[0]).filter((h) => h && !h.startsWith('//')))]);
  } catch (e) { r.erro = String(e).slice(0, 160); }
  await fechar(ctx);
  return r;
}

/** Pede cada link ao servidor com o Host do domínio (o fetch do Node ignora o cabeçalho Host) e anota o que responde 3xx ou 4xx. */
const pedir = (host, href) => new Promise((resolve) => {
  const req = http.request({ host: '127.0.0.1', port: PORTA, path: href, method: 'GET', headers: { host, accept: 'text/html' } }, (res) => { res.resume(); resolve({ status: res.statusCode, destino: res.headers.location ?? null }); });
  req.on('error', () => resolve(null)); req.end();
});
async function statusDosLinks(host, hrefs) {
  const anotados = [];
  for (const h of hrefs) {
    const r = await pedir(host, h);
    if (r && r.status >= 300) anotados.push({ href: h, status: r.status, destino: r.destino });
  }
  return anotados;
}

const resultado = { data: new Date().toISOString().slice(0, 10), rede: REDE, dominios: {} };
let browser;
try {
  await esperarServidor();
  browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
  for (const dom of DOMINIOS) {
    const d = { jornadas: {}, fim: {}, paginas: [], linksComRedirecionamento: [] };
    for (const vp of VIEWPORTS) {
      console.log(`\n== ${dom.host} · ${vp.nome} ==`);
      d.jornadas[vp.nome] = PARTES.includes('jornadas') ? await jornadas(browser, dom, vp) : [];
      for (const j of d.jornadas[vp.nome]) {
        console.log(`  ${j.ok ? 'ok ' : 'NAO'} ${j.nome}: ${j.cliques} cliques, ${j.rolagens} rolagens, ${j.segundos}s${j.ok ? '' : ' — ' + (j.passos.find((p) => p.erro)?.rotulo ?? '')}`);
        for (const p of j.passos) console.log(`      · ${p.rotulo}${p.alvo ? ` «${p.alvo}»` : ''}${p.rolagens ? ` (rolar ${p.rolagens}x)` : ''}${p.ms ? ` ${p.ms}ms` : ''}${p.url ? ` → ${p.url}` : ''}`);
      }
      if (!PARTES.includes('fim')) continue;
      d.fim[vp.nome] = await fimDaSessao(browser, dom, vp).catch((e) => ({ erro: String(e).slice(0, 200), concluiu: false }));
      const f = d.fim[vp.nome];
      console.log(`  fim da sessão 1: concluiu=${f.concluiu} etapas=${f.etapas} ${f.segundos}s | fechamento: ${f.fechamento?.nAcimaDaDobra ?? '-'} ação(ões) acima da dobra | paywall (dia 9): ${f.paywall?.nAcimaDaDobra ?? '-'} ação(ões) acima da dobra, bloqueio=${f.paywall?.temBloqueio}`);
    }
    const hrefs = new Set();
    for (const [nome, w, h] of PARTES.includes('paginas') ? [['celular', 360, 740], ['desktop', 1280, 800]] : []) {
      for (const rota of ROTAS[dom.host]) {
        const p = await auditarPagina(browser, dom, rota, nome, w, h);
        d.paginas.push({ ...p, hrefs: undefined, esperaSemAcao: SEM_ACAO_ESPERADA.has(rota) });
        (p.hrefs || []).forEach((x) => hrefs.add(x));
        console.log(`  ${nome} ${w} ${rota}: ${p.erro ? 'ERRO ' + p.erro : `HTTP ${p.status}${p.urlFinal !== rota ? ' → ' + p.urlFinal : ''} | ações acima da dobra: ${p.nAcimaDaDobra} | rolagem horizontal: ${p.rolagemHorizontal?.estoura ? 'SIM (' + p.rolagemHorizontal.scrollWidth + ')' : 'não'} | contraste: ${p.contraste}`}`);
      }
    }
    d.linksComRedirecionamento = await statusDosLinks(dom.host, [...hrefs]);
    d.totalLinksInternos = hrefs.size;
    console.log(`  links internos distintos: ${hrefs.size}; com 3xx/4xx: ${d.linksComRedirecionamento.length}`);
    for (const l of d.linksComRedirecionamento) console.log(`    ${l.status} ${l.href}${l.destino ? ' → ' + l.destino : ''}`);
    resultado.dominios[dom.host] = d;
  }
} finally {
  if (browser) await browser.close();
  srv.kill();
}
if (arg('saida')) { fs.writeFileSync(arg('saida'), JSON.stringify(resultado, null, 1)); console.log(`\nJSON: ${arg('saida')}`); }
