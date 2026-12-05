// Gate automatizado de acessibilidade Web (WCAG 2.2 AA) com axe-core + Playwright.
// Sobe o servidor de produção local sobre `dist/`, simula os dois domínios (.com.br e .com),
// testa desktop e celular, e inclui a alternância claro/escuro na Área do Aluno.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { glossariosPublicados } from './glossario-gate.mjs';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core');
const axeSource = fs.readFileSync(axePath, 'utf8');

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RAIZ, 'dist');
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('ERRO: dist/ não encontrado. Rode `npm run build:website` antes de `npm run testar:a11y`.');
  process.exit(1);
}

const PREFIXOS_Sensiveis = ['STRIPE_', 'FIREBASE_', 'GOOGLE_', 'RESEND_', 'R2_', 'CLOUDFLARE_', 'POSTHOG_', 'CLARITY_'];
const envLimpo = { ...process.env, NODE_ENV: 'production', DOTENV_CONFIG_PATH: '__sem_credenciais__' };
for (const k of Object.keys(envLimpo)) {
  if (PREFIXOS_Sensiveis.some((p) => k.startsWith(p))) delete envLimpo[k];
}

const PORTA = 43000 + Math.floor(Math.random() * 5000);
const BASE_LOCAL = `http://127.0.0.1:${PORTA}`;

const srv = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], {
  cwd: RAIZ,
  env: { ...envLimpo, PORT: String(PORTA) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let logsSrv = '';
srv.stdout.on('data', (d) => { logsSrv += d.toString(); });
srv.stderr.on('data', (d) => { logsSrv += d.toString(); });

async function esperarServidor() {
  const ate = Date.now() + 20_000;
  while (Date.now() < ate) {
    try {
      const r = await fetch(`${BASE_LOCAL}/healthz`);
      if (r.ok) return;
    } catch {}
    await new Promise((ok) => setTimeout(ok, 250));
  }
  throw new Error(`Servidor não respondeu em ${BASE_LOCAL}/healthz.\nLogs:\n${logsSrv}`);
}

// Glossário: só entra o que passou pela revisão humana (trava G12); sem nenhum idioma publicado, não há página para testar.
const GLOSSARIOS = glossariosPublicados(RAIZ);
const rotasGlossario = (ingles) => { const ids = GLOSSARIOS.filter((id) => (id === 'br') === ingles); return ids.length ? ['/glossario', ...ids.map((id) => `/glossario/${id}`)] : []; };

const CENARIOS = [
  { host: 'linvuu.com.br', locale: 'pt-BR', rotas: ['/', '/cursos', '/assinatura', '/curso/en/dia/1', '/materiais-gratuitos/alfabeto-russo', '/gramatica/es/falsos-amigos', '/livros/it/capitulo/2', '/ex-alunos-udemy', '/gramatica/en/present-simple-rotina-e-habitos', '/curso/en/frases', '/revisao', ...rotasGlossario(false)], rotaTema: '/curso/en/dia/1' },
  { host: 'linvuu.com', locale: 'en-US', rotas: ['/', '/cursos', '/assinatura', '/curso/br/dia/1', '/livros/br/capitulo/2', '/gramatica/br/sounds-and-spelling', ...rotasGlossario(true)], rotaTema: '/curso/br/dia/1' },
];

const VIEWPORTS = [
  { nome: 'desktop', width: 1280, height: 800 },
  { nome: 'mobile', width: 390, height: 844 },
];

const TAGS_WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const IMPACTOS_BLOQUEANTES = new Set(['critical', 'serious']);
// Boas práticas que a segunda opinião da IBM (Equal Access) e o axe apontaram em 05/12/2026 e que ficaram em zero: não podem voltar.
const REGRAS_EXTRAS = ['empty-table-header', 'landmark-unique'];

async function rodarAxe(page, titulo) {
  await page.addScriptTag({ content: axeSource });
  const resultado = await page.evaluate(async (tags) => {
    // @ts-ignore axe injetado acima
    return window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
  }, TAGS_WCAG);

  const extras = await page.evaluate(async (regras) => window.axe.run(document, { runOnly: { type: 'rule', values: regras } }), REGRAS_EXTRAS);
  const bloqueantes = [...resultado.violations.filter((v) => IMPACTOS_BLOQUEANTES.has(v.impact ?? '')), ...extras.violations];
  const avisos = resultado.violations.filter((v) => !IMPACTOS_BLOQUEANTES.has(v.impact ?? '') && !REGRAS_EXTRAS.includes(v.id));

  const mark = bloqueantes.length === 0 ? 'OK  ' : 'FAIL';
  console.log(`${mark} ${titulo} — ${bloqueantes.length} critical/serious, ${avisos.length} moderate/minor`);

  for (const v of bloqueantes) {
    console.error(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nó(s))`);
    for (const n of v.nodes.slice(0, 3)) {
      console.error(`    - alvo: ${n.target.join(', ')}`);
      if (n.failureSummary) console.error(`      ${n.failureSummary.replace(/\n+/g, ' | ')}`);
    }
  }
  return bloqueantes.length;
}

let browser;
let totalBloqueantes = 0;

try {
  await esperarServidor();
  const exe = process.env.CHROME_EXECUTABLE_PATH || undefined;
  browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });

  for (const cen of CENARIOS) {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        locale: cen.locale,
        bypassCSP: true,
      });
      await ctx.addInitScript(() => {
        try { localStorage.setItem('linvuu:sugestao-idioma-dispensada', '1'); } catch {}
      });
      await ctx.route('**/*', async (route) => {
        const u = new URL(route.request().url());
        if (u.hostname === 'linvuu.com' || u.hostname === 'linvuu.com.br') {
          const res = await route.fetch({
            url: `${BASE_LOCAL}${u.pathname}${u.search}`,
            headers: { ...route.request().headers(), host: u.hostname },
          });
          return route.fulfill({ response: res });
        }
        return route.abort();
      });

      const page = await ctx.newPage();

      for (const rota of cen.rotas) {
        const url = `https://${cen.host}${rota}`;
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        if (rota === cen.rotaTema) {
          const btnVel = page.locator('.sessao-vel-btn');
          await btnVel.waitFor();
          if ((await btnVel.getAttribute('aria-pressed')) !== 'false') throw new Error(`Botão de velocidade iniciou pressionado em ${url}`);
          await btnVel.click();
          if ((await btnVel.getAttribute('aria-pressed')) !== 'true') throw new Error(`Botão de velocidade não ativou 0.75x em ${url}`);
          await btnVel.click();
          if ((await btnVel.getAttribute('aria-pressed')) !== 'false') throw new Error(`Botão de velocidade não voltou a 1x em ${url}`);
        }
        totalBloqueantes += await rodarAxe(page, `${cen.host}${rota} [${vp.nome}, claro]`);
        if (rota === '/curso/en/frases') {
          // Seções Baralho e Previsão, com três frases já vistas gravadas neste navegador (sem estado, a curva não aparece).
          await page.evaluate(async () => {
            const b = await (await fetch('/api/gramatica/en/baralho')).json();
            const agora = new Date().toISOString();
            const f = { due: new Date(Date.now() + 4 * 864e5).toISOString(), stability: 4, difficulty: 5, elapsed_days: 0, scheduled_days: 4, learning_steps: 0, reps: 1, lapses: 0, state: 2, last_review: agora };
            localStorage.setItem('linvuu:frases:v1:visitante:en', JSON.stringify({ versao: 1, cartoes: Object.fromEntries(b.cartoes.slice(0, 3).map((c) => [c.id, f])), registro: [] }));
          });
          await page.reload({ waitUntil: 'networkidle' });
          for (const nome of ['Baralho', 'Previsão']) {
            await page.getByRole('button', { name: nome, exact: true }).click();
            await page.waitForTimeout(250);
            if (nome === 'Previsão' && !(await page.locator('svg.pb-curva').count())) throw new Error(`A curva de esquecimento não apareceu em ${url} [${vp.nome}]`);
            totalBloqueantes += await rodarAxe(page, `${cen.host}${rota} seção ${nome} [${vp.nome}, claro]`);
          }
        }
      }

      // Alterna para tema escuro na Área do Aluno e audita novamente.
      await page.goto(`https://${cen.host}${cen.rotaTema}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      const expandir = page.locator('button.aa-recolher[aria-expanded="false"]').first();
      if (await expandir.count()) {
        await expandir.click();
        await page.waitForTimeout(200);
      }
      const botaoEscuro = page.locator('.aa-tema button[aria-pressed="false"]').first();
      await botaoEscuro.click();
      await page.waitForTimeout(250);
      const temaAtual = await page.locator('.area-aluno').getAttribute('data-tema');
      if (temaAtual !== 'escuro') {
        throw new Error(`Falha ao alternar tema escuro em ${cen.host}${cen.rotaTema} [${vp.nome}]: data-tema=${temaAtual}`);
      }
      totalBloqueantes += await rodarAxe(page, `${cen.host}${cen.rotaTema} [${vp.nome}, escuro]`);

      await ctx.close();
    }
  }
} finally {
  if (browser) await browser.close();
  srv.kill();
}

if (totalBloqueantes > 0) {
  console.error(`\nFalhou: ${totalBloqueantes} tipo(s) de violação WCAG 2.2 AA critical/serious encontrada(s).`);
  process.exit(1);
}
console.log('\nPASS: zero violações WCAG 2.2 AA critical/serious nos dois domínios.');
