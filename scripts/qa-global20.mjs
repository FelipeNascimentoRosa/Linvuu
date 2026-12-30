// QA_PORT=4399 node scripts/qa-global20.mjs  |  LIVE=1 node scripts/qa-global20.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import axe from 'axe-core';
import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const folder = process.env.QA_SHOTS || join(process.platform === 'win32'
  ? 'C:/site/Linvuu-review/GLOBAL20' : join(tmpdir(), 'linvuu-global20'), live ? 'live' : 'local');
await mkdir(folder, {recursive:true});
console.log('Screenshots', folder);
const browser = await chromium.launch();
const failures = [];
async function proxy(route) {
  const req = route.request();
  const u = new URL(req.url());
  if (req.method() !== 'GET' || !['linvuu.com','linvuu.com.br'].includes(u.hostname)) return route.abort();
  if (live) return route.continue();
  try {
    const response = await new Promise((resolve,reject) => {
      http.get({host:'127.0.0.1', port:Number(process.env.QA_PORT || 4399),
        path:u.pathname+u.search, headers:{host:u.hostname,'x-forwarded-proto':'https'}},resolve)
        .on('error',reject);
    });
    const chunks = [];
    for await (const chunk of response) chunks.push(chunk);
    await route.fulfill({status:response.statusCode, contentType:response.headers['content-type'],
      headers:response.headers.location ? {location:response.headers.location} : {},
      body:Buffer.concat(chunks)});
  } catch { await route.abort().catch(()=>{}); }
}

async function check(p, id, width, en, label) {
  const url = 'https://' + (en ? 'linvuu.com' : 'linvuu.com.br') + '/curso/' + id;
  const shot = stage => p.screenshot({path:join(folder,label+'-'+stage+'.png'),animations:'disabled'});
  const fit = async stage => {
    const overflow = await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=1, stage+' overflow '+overflow+'px');
  };
  const audit = async stage => {
    const violations = await p.evaluate(async () => (await window.axe.run({
      runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
    })).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary]));
    if (violations.length) failures.push([label,stage,violations]);
  };
  assert.equal((await p.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
  await p.waitForFunction(()=>history.state?.idx!=null);
  const practice = p.locator('.lv-cena-pratica');
  const answers = practice.locator('button[lang]');
  const first = answers.first();
  await first.waitFor();
  await p.locator('.analytics-consent-recusar').first().click({timeout:700}).catch(()=>{});
  await p.evaluate(async()=>{await document.fonts.ready; window.scrollTo({top:0,behavior:'instant'});});
  await shot('start');
  assert.equal(p.url(),url);
  assert.equal(await p.locator('html').getAttribute('lang'),en?'en':'pt-BR');
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),url);
  assert.equal(await p.locator('h1').count(),1);
  await fit('start');
  assert.equal(await answers.count(),2);
  assert.equal(await answers.evaluateAll((nodes,lang)=>nodes.every(n=>n.lang===lang),id==='br'?'pt-BR':id),true);
  const lesson = p.locator('.lv-cena-acoes a[data-cta=cena_aula]');
  const plans = p.locator('.lv-cena-acoes a[data-cta=cena_planos]');
  if (!en) {
    assert.match(await lesson.innerText(),/aula 1 grátis/i);
    assert.match(await plans.innerText(),/ver planos/i);
    assert.equal(await plans.getAttribute('href'),'/assinatura');
  }
  if(en){
    const art=p.locator('#sua-vez img');
    assert.equal(await art.getAttribute('src'),'/scenes/'+id+'.svg');
    assert.equal(await art.evaluate(async el=>{await el.decode();return el.naturalWidth}),480);
  }
  async function expression(suffix){
    const art=p.locator('#sua-vez img');
    assert.equal(await art.getAttribute('src'),'/scenes/'+suffix+'.svg');
    assert.ok(await art.getAttribute('alt'));
    await art.evaluate(el=>el.decode());
  }
  if(en){
    await practice.getByRole('button',{name:'Hint',exact:true}).press('Enter');
    await expression(id+'-hint');
    await practice.getByText('Hide hint').press('Enter');
    await expression(id);
  }
  if (en && width===390) {
    const box = await first.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return {top:r.top,bottom:r.bottom,visible:r.top>=0 && r.bottom<=innerHeight &&
        el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)) && !el.disabled};
    });
    console.log(label,box);
    if (!box.visible) failures.push([label,'first answer below fold or covered',box]);
  }
  if (en) { await p.evaluate(axe.source); await audit('start'); }
  // Reach both answers by tabbing, then submit by keyboard only.
  await first.focus();
  await p.keyboard.press('Tab');
  assert.ok(await answers.nth(1).evaluate(el=>el===document.activeElement));
  await p.keyboard.press('Shift+Tab');
  assert.ok(await first.evaluate(el=>el===document.activeElement && el.matches(':focus-visible')));
  await p.keyboard.press('Enter');
  const status = practice.locator('[role=status]');
  await status.filter({hasText:/\S/}).waitFor();
  const summary = practice.locator('details > summary');
  if (!await summary.isVisible()) {
    await fit('retry');
    await p.keyboard.press('Tab');
    assert.ok(await answers.nth(1).evaluate(el=>el===document.activeElement));
    await p.keyboard.press('Space');
  }
  await summary.waitFor();
  await summary.focus();
  await p.keyboard.press('Enter');
  await practice.locator('details[open] strong[lang]').waitFor();
  await fit('model');
  assert.equal(await lesson.getAttribute('href'),'/curso/'+id+'/dia/1');
  assert.equal(new URL(await plans.getAttribute('href'),url).pathname,'/assinatura');
  if (en) {
    await shot('model');
    if (width===390) await audit('model');
    await expression(id+'-smile');
    const second={br:'br-cafe',es:'es-studio',fr:'fr-bistro',de:'de-office',ru:'ru-family'}[id];
    const tabs=p.locator('.lv-cena-escolhas button');
    await tabs.nth(1).press('Enter');
    await expression(second);
    assert.equal(await status.innerText(),'');
    await fit('second');
    const bounds=await p.locator('#sua-vez img').boundingBox();
    assert.ok(bounds.y>=64 && bounds.y+bounds.height<=844,JSON.stringify(bounds));
    await shot('second');
    await practice.getByRole('button',{name:'Hint',exact:true}).press('Enter');
    await expression(second+'-hint');
    const correct={br:'Quanto custa?',es:'Trabajo en ventas.',fr:'L’addition, s’il vous plaît.',de:'Ich arbeite in der IT.',ru:'Э́то моя́ сестра́.'}[id];
    await answers.filter({hasNotText:correct}).press('Enter');
    await status.filter({hasText:'Try again'}).waitFor();
    await expression(second+'-hint');
    await answers.filter({hasText:correct}).press('Enter');
    await expression(second+'-smile');
    await status.locator('strong[lang]').waitFor();
    await summary.press('Enter');
    await practice.locator('details[open] strong[lang]').waitFor();
    await fit('second model');
    await shot('second-model');
    if(width===390)await audit('second model');
    await tabs.first().press('Enter');
    await expression(id);
    assert.equal(await status.innerText(),'');
  }
}

try {
  for (const width of [390,320,1440]) {
    for (const en of [true,false]) {
      for (const id of en ? ['br','es','fr','de','ru'] : ['en','es','fr','de','ru','it']) {
        const label = [en?'com':'com-br',id,width].join('-');
        const ctx = await browser.newContext({viewport:{width,height:width===1440?900:844},
          serviceWorkers:'block',reducedMotion:width===320?'reduce':'no-preference'});
        await ctx.route('**/*',proxy);
        const p = await ctx.newPage();
        p.setDefaultTimeout(10000);
        p.on('pageerror',e=>failures.push([label,e.message]));
        try { await check(p,id,width,en,label); console.log(label,'checked'); }
        catch (err) {
          console.error(label,err.message);
          failures.push([label,err.stack]);
          await p.screenshot({path:join(folder,label+'-error.png')}).catch(()=>{});
        } finally { await ctx.close(); }
      }
    }
  }
} finally { await browser.close(); }
assert.equal(failures.length,0,JSON.stringify(failures,null,2));
console.log('GLOBAL-20 OK');
