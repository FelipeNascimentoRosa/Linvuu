// QA_PORT=4399 node scripts/qa-global204.mjs  |  LIVE=1 node scripts/qa-global204.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import axe from 'axe-core';
import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const folder = process.env.QA_SHOTS || join(process.platform === 'win32'
  ? 'C:/site/Linvuu-review/GLOBAL204' : join(tmpdir(), 'linvuu-global204'), live ? 'live' : 'local');
await mkdir(folder, {recursive:true});
console.log('Screenshots', folder);
const browser = await chromium.launch();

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

try{
 for(const width of [390,320,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',proxy);
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto('https://linvuu.com/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>history.state?.idx!=null);
  await p.locator('.analytics-consent-recusar').first().click({timeout:1600}).catch(()=>{});
  await p.evaluate(()=>document.fonts.ready);
  const hero=p.locator('.turn-hero');
  const img=hero.locator('img');
  const tabs=hero.locator('[role=tab]');
  const choices=hero.locator('[aria-labelledby=turn-task] button');
  const model=hero.locator('details');
  const cta=hero.locator('.br-hero-cta');
  assert.equal(await tabs.count(),5);
  await p.evaluate(axe.source);
  async function audit(){
   const issues=await p.evaluate(async()=> (await window.axe.run('.turn-hero',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary]));
   assert.deepEqual(issues,[]);
  }
  async function checkImage(state){
   await img.evaluate(el=>el.decode());
   assert.equal(await img.evaluate(el=>el.naturalWidth),480);
   assert.ok((await img.getAttribute('src')).endsWith(state+'.svg'));
   assert.ok(await img.getAttribute('alt'));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await audit();
  for(const [n,id] of ['br','es','de','fr','ru'].entries()){
   if(n)await tabs.nth(n-1).press('ArrowRight');
   assert.equal(await p.locator('#br-aba-'+id).getAttribute('aria-selected'),'true');
   assert.equal(await cta.getAttribute('href'),'/curso/'+id+'/dia/1');
   for(let i=0;i<2;i++){
    const scene=hero.locator('[aria-label="Choose a situation"] button').nth(i);
    if(i)await scene.press('Enter');
    await checkImage('');
    assert.equal(await model.count(),0);
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    if(!i&&id==='br'){
     await p.screenshot({path:join(folder,width+'-home.png')});
     const y=(await choices.first().boundingBox()).y;
     const button=await cta.boundingBox();
     console.log(width,'first reply',Math.round(y),'CTA bottom',Math.round(button.y+button.height));
     if(width===390||width===1440)assert.ok(button.y+button.height<=844);
    }
    const wrong=(id.charCodeAt(0)+i)%2;
    await choices.nth(wrong).press('Enter');
    await checkImage('-hint');
    await choices.nth(1-wrong).press('Enter');
    await checkImage('-smile');
    const own=hero.locator('#turn-own');
    assert.equal(await own.inputValue(),'');
    await own.fill('privateExample204');
    await model.locator('summary').press('Enter');
    assert.equal(await own.inputValue(),'privateExample204');
    assert.ok(await model.locator('strong').isVisible());
    if(id==='br'&&!i)await audit();
    assert.equal(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('privateExample204')),false);
   }
  }
  assert.deepEqual(errors,[]);
  await ctx.close();
 }
}finally{await browser.close()}
console.log('GLOBAL-20.4 OK');
