// Verifica que bots de busca e IA recebem HTTP 200 e HTML pré-renderizado (com <h1>) nos dois domínios.
// Uso local (sobe servidor local de dist/): node scripts/testar-bots-ia.mjs
// Uso contra produção: node scripts/testar-bots-ia.mjs --producao
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';

const PRODUCAO = process.argv.includes('--producao');
const BOTS = [
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Applebot',
];
const ROTAS = ['/', '/cursos', '/assinatura', '/gramatica'];
const DOMINIOS = [
  { host: 'linvuu.com.br', base: 'https://linvuu.com.br' },
  { host: 'linvuu.com', base: 'https://linvuu.com' },
];

async function testarProducao() {
  for (const dom of DOMINIOS) {
    for (const bot of BOTS) {
      for (const rota of ROTAS) {
        const res = await fetch(`${dom.base}${rota}`, {
          headers: { 'user-agent': bot },
          redirect: 'manual',
        });
        assert.equal(res.status, 200, `${dom.host}${rota} [${bot}]: status ${res.status}`);
        const html = await res.text();
        assert.match(html, /<h1[\s>]/i, `${dom.host}${rota} [${bot}]: sem <h1> no HTML cru`);
      }
    }
  }
  console.log(`OK (produção): ${DOMINIOS.length * BOTS.length * ROTAS.length} checagens de bots verdes.`);
}

async function testarLocal() {
  const porta = 43000 + Math.floor(Math.random() * 6000);
  const env = { ...process.env, NODE_ENV: 'production', PORT: String(porta), DOTENV_CONFIG_PATH: '__sem_credenciais__' };
  for (const k of Object.keys(env)) if (/^(STRIPE_|FIREBASE_|GOOGLE_|REVENUECAT_|VITE_FIREBASE_)/.test(k)) env[k] = '';
  const servidor = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], { env, stdio: 'ignore' });

  const pegar = (host, caminho, ua) =>
    new Promise((resolve, reject) => {
      const req = http.request(
        { host: '127.0.0.1', port: porta, path: caminho, method: 'GET', headers: { host, 'x-forwarded-host': host, 'x-forwarded-proto': 'https', 'user-agent': ua } },
        (r) => {
          const partes = [];
          r.on('data', (c) => partes.push(c));
          r.on('end', () => resolve({ status: r.statusCode, body: Buffer.concat(partes).toString('utf8') }));
        },
      );
      req.on('error', reject);
      req.setTimeout(15000, () => req.destroy(new Error(`timeout ${host}${caminho}`)));
      req.end();
    });

  try {
    for (let i = 0; i < 300; i++) {
      try { if ((await pegar('linvuu.com.br', '/healthz', 'Googlebot')).status === 200) break; } catch { /* aguardando */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    for (const dom of DOMINIOS) {
      for (const bot of BOTS) {
        for (const rota of ROTAS) {
          const r = await pegar(dom.host, rota, bot);
          assert.equal(r.status, 200, `${dom.host}${rota} [${bot}]: status ${r.status}`);
          assert.match(r.body, /<h1[\s>]/i, `${dom.host}${rota} [${bot}]: sem <h1> no HTML cru`);
        }
      }
    }
    console.log(`OK (local): ${DOMINIOS.length * BOTS.length * ROTAS.length} checagens de bots verdes.`);
  } finally {
    servidor.kill();
  }
}

if (PRODUCAO) await testarProducao();
else await testarLocal();
