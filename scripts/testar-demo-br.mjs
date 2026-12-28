import { createServer } from 'vite';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined });
const vite = await createServer({ server: { host: '127.0.0.1', port: 5199, hmr: false } });
try {
  await vite.listen();
  const base = vite.resolvedUrls.local[0];
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(10000);
  p.on('pageerror', e => console.error(e.message));
  const pedidos = [];
  let falhar = false;
  await p.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!['linvuu.com', 'linvuu.com.br'].includes(url.hostname)) return route.abort();
    if (url.pathname.includes('/audio/')) pedidos.push(url.pathname);
    if (falhar && url.pathname.endsWith('.mp3')) return route.abort();
    if (url.pathname.startsWith('/api/')) return route.fulfill({status:404,body:'{}'});
    return route.continue({url: new URL(url.pathname + url.search, base).href});
  });
  await p.addInitScript(() => {
    window.fins = [];
    window.eventos = [];
    document.addEventListener('ended',e=>{if(e.target instanceof HTMLAudioElement)window.fins.push(new URL(e.target.currentSrc).pathname)},true);
    const Original = window.Audio;
    window.Audio = function(src) {
      const a = new Original(src);
      a.addEventListener('ended', () => window.fins.push(new URL(a.currentSrc).pathname));
      return a;
    };
    speechSynthesis.speak = u => u.onerror({ error:'synthesis-failed' });
  });
  await p.goto('http://linvuu.com/', {waitUntil:'domcontentloaded'});
  await p.locator('.br-ouvir').waitFor();
  await p.evaluate(async () => {
    const {analytics} = await import('/src/lib/analytics.ts');
    analytics.capture = async (event, props) => { if(event === 'audio_played') window.eventos.push(props); };
  });
  const mp3 = '/audio/v2/br/5bb50adc.mp3';
  async function testar(botao, local) {
    const expected=local==='hero'?'/audio/v2/br/493afed9.mp3':local==='diagnostic'?'/audio/v2/br/36f72924.mp3':mp3;
    const n = await p.evaluate(() => window.fins.length);
    await botao.click();
    await p.waitForFunction(n => window.fins.length > n,n);
    assert.equal(await p.evaluate(() => window.fins.at(-1)),expected);
    assert.equal(await p.evaluate(() => window.eventos.at(-1)?.origin),local+'-gravacao');
    console.log(local,expected,'OK');
  }
  const hero = p.locator('.br-ouvir');
  await testar(hero,'hero');
  await testar(p.locator('.br-eng-ouvir'),'method');
  await p.getByText('Find my starting lesson').click();
  for (let i=0;i<2;i++) await p.locator('dialog[open] button[aria-pressed]').first().click();
  await testar(p.getByText('Play audio clip'),'diagnostic');
  assert.equal(await p.evaluate(() => window.eventos.length),3);
  assert.ok(pedidos.every(u => u.startsWith('/audio/v2/br/')),pedidos.join(', '));
  await p.keyboard.press('Escape');
  await hero.click();
  await p.locator('#br-aba-es').click();
  await p.locator('#br-aba-es[aria-selected=true]').waitFor();
  await p.locator('#br-aba-br').click();
  falhar = true;
  const antes = await p.evaluate(() => window.eventos.length);
  await hero.click();
  await p.locator('.first-turn [role=alert]').waitFor();
  assert.equal(await p.evaluate(() => window.eventos.length),antes);
  falhar = false;
  await testar(hero,'hero');
  assert.equal(await p.locator('.first-turn [role=alert]').count(),0);
  console.log('troca, falha e nova tentativa OK');
  await p.goto('http://linvuu.com.br/', {waitUntil:'domcontentloaded'});
  await hero.click();
  await p.waitForFunction(() => window.fins.length === 1);
  assert.match(await p.evaluate(() => window.fins[0]), /^\/audio\/(v2\/)?en\//);
  console.log('controle .com.br OK');
} finally { await browser.close(); await vite.close(); }
