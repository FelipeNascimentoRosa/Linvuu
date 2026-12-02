// Captura as telas do caminho (home, cursos, curso, Aula 1, paywall, livros, por que) nos dois domínios, em celular (390×844) e desktop (1280×800).
// Usa o servidor de produção local sobre `dist/` como `medir-fluxo.mjs`.   node scripts/capturar-fluxo.mjs --pasta=docs/estrategia/capturas --prefixo=depois
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const pasta = arg('pasta', 'docs/estrategia/capturas'); const prefixo = arg('prefixo', 'depois');
fs.mkdirSync(pasta, { recursive: true });
const ALVOS = [
  { host: 'linvuu.com.br', locale: 'pt-BR', sufixo: 'pt', rotas: [['/', 'home'], ['/cursos', 'cursos'], ['/curso/ru', 'curso-ru'], ['/curso/ru/dia/1', 'aula1-ru'], ['/curso/ru/dia/9', 'paywall-ru'], ['/livros', 'livros'], ['/por-que-linvuu', 'por-que']] },
  { host: 'linvuu.com', locale: 'en-US', sufixo: 'en', rotas: [['/', 'home'], ['/cursos', 'cursos'], ['/curso/br', 'curso-br'], ['/curso/br/dia/1', 'aula1-br'], ['/curso/br/dia/9', 'paywall-br']] },
];
const VPS = [{ nome: 'celular', width: 390, height: 844 }, { nome: 'desktop', width: 1280, height: 800 }];
const PORTA = 33000 + Math.floor(Math.random() * 5000); const BASE = `http://127.0.0.1:${PORTA}`;
const env = { ...process.env, NODE_ENV: 'production', DOTENV_CONFIG_PATH: '__sem_credenciais__' };
for (const k of Object.keys(env)) if (['STRIPE_', 'FIREBASE_', 'GOOGLE_', 'RESEND_', 'R2_', 'CLOUDFLARE_', 'POSTHOG_', 'CLARITY_'].some((p) => k.startsWith(p))) delete env[k];
const srv = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], { cwd: RAIZ, env: { ...env, PORT: String(PORTA) }, stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 120; i++) { try { if ((await fetch(`${BASE}/healthz`)).ok) break; } catch { /* subindo */ } await new Promise((r) => setTimeout(r, 250)); }
  browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
  for (const alvo of ALVOS) for (const vp of VPS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: alvo.locale, hasTouch: vp.nome === 'celular', isMobile: vp.nome === 'celular' });
    await ctx.addInitScript(() => { try { localStorage.setItem('linvuu:sugestao-idioma-dispensada', '1'); } catch { /* sem storage */ } });
    await ctx.route('**/*', async (route) => {
      const u = new URL(route.request().url());
      if (u.hostname !== alvo.host) return route.abort();
      try { const res = await route.fetch({ url: `${BASE}${u.pathname}${u.search}`, headers: { ...route.request().headers(), host: alvo.host } }); return await route.fulfill({ response: res }); } catch { /* fechado */ }
    });
    const page = await ctx.newPage();
    for (const [rota, nome] of alvo.rotas) {
      await page.goto(`https://${alvo.host}${rota}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(pasta, `${prefixo}-${vp.nome}-${nome}-${alvo.sufixo}.png`) }); // só a primeira tela, como o visitante a vê
    }
    await ctx.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {}); await ctx.close();
  }
} finally { if (browser) await browser.close(); srv.kill(); }
console.log(`capturas em ${pasta}`);
