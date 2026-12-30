// QA_PORT=4399 node scripts/qa-global205.mjs  |  LIVE=1 node scripts/qa-global205.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import axe from 'axe-core';
import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const folder = process.env.QA_SHOTS || join(process.platform === 'win32'
  ? 'C:/site/Linvuu-review/GLOBAL205' : join(tmpdir(), 'linvuu-global205'), live ? 'live' : 'local');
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

const {openings}=await import('../src/lib/aula/firstReply.ts');
const {progressFor}=await import('../src/lib/aula/lessonStories.ts');
const steps=[{tipo:'pratica',indices:[3,7,5]},{tipo:'pratica',indices:[3,7]},{tipo:'escuta',primeiro:2,itens:[{},{}]}];
assert.deepEqual(progressFor(steps,{ex:{3:true,7:false,8:true},voc:{2:false,1:true}}),{
 ex:{seen:2,total:3,review:1},voc:{seen:1,total:2,review:1}
});
try{
 for(const width of [390,320,1440]){
  for(const [id,lesson] of Object.entries(openings)){
   const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
   try{
    await ctx.route('**/*',proxy);
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(11000);
    const area=p.locator('#first-reply'),field=p.locator('#own-reply'),tabs=area.locator('[aria-label="Story scenes"] button');
    async function go(day){
      await p.goto('https://linvuu.com/curso/'+id+'/dia/'+day,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>history.state?.idx!=null);
      await p.locator('.analytics-consent-recusar').first().click({timeout:500}).catch(()=>{});
    }
    async function check(selector){
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     if(width!==390)return;
     await p.evaluate(async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished))});
     await p.evaluate(axe.source);
     const issues=await p.evaluate(async selector=>(await window.axe.run(selector,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary]),selector);
     assert.deepEqual(issues,[]);
    }
    async function imageState(suffix){
      const img=area.locator('img');
      await img.evaluate(el=>el.decode());
      assert.equal(await img.evaluate(el=>el.naturalWidth),480);
      const slug=await area.locator('[data-story]').getAttribute('data-story');
      assert.equal(await img.getAttribute('src'),'/scenes/'+slug+suffix+'.svg');
    }
    const press=name=>area.getByRole('button',{name,exact:true}).press('Enter');
    await go(1);await field.waitFor();
    assert.equal(await tabs.count(),3);
    await tabs.last().press('Enter');
    assert.equal(await area.getByText('Tried').count(),0);
    for(const [i,task] of lesson.steps.entries()){
      await tabs.nth(i).press('Enter');
      await area.getByText(task.scene,{exact:true}).waitFor();
      assert.equal(await field.inputValue(),'');
      await imageState('');
      await check('#first-reply');
      await p.screenshot({path:join(folder,id+'-'+width+'-'+i+'.png')});
      if(i===1)await press('Hint');
      await field.fill('unlisted personal reply');await field.press('Enter');
      await imageState('-hint');
      assert.equal(await tabs.nth(i).getByText(i===1?'With help':'Tried').count(),1);
      await field.fill(task.examples[0]);await field.press('Enter');
      await imageState('-smile');
      await area.getByText(task.grammar,{exact:true}).waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    const notes=p.locator('[data-journey]');
    await p.locator('.sessao-nav .btn-primary').first().press('Enter');
    await notes.waitFor();
    await notes.locator('summary').press('Enter');
    await check('[data-journey]');
    const position=await p.locator('#etapa-titulo').innerText();
    await p.locator('.sessao-nav .btn-ghost').first().press('Enter');
    await field.waitFor();
    assert.equal(await tabs.nth(1).getByText('With help').count(),1);
    assert.ok(await p.evaluate(()=>!JSON.stringify(sessionStorage).includes('unlisted personal reply')));
    assert.equal(await field.inputValue(),'');
    await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>history.state?.idx!=null);await notes.waitFor();assert.equal(await notes.count(),1);
    assert.equal(await p.locator('#etapa-titulo').innerText(),position);
    if(width===390){
      await go(2);
      await notes.waitFor();await check('[data-journey]');
      await notes.locator('summary').press('Enter');
      await notes.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await p.screenshot({path:join(folder,id+'-notes.png')});
    }
    await go(5);
    const classic=p.locator('[data-classic-story]');
    await classic.waitFor();
    await classic.locator('summary').press('Enter');
    await check('[data-classic-story]');
    await classic.locator('button').first().press('Enter');
    await classic.getByText('I tried my sentence').press('Enter');
    await p.locator('.passos-nav .passo').nth(1).press('Enter');
    assert.match(await classic.locator('summary').innerText(),/2\/3/);
    await p.reload({waitUntil:'domcontentloaded'});
    await classic.waitFor();
    assert.match(await classic.locator('summary').innerText(),/2\/3/);
    await classic.locator('summary').press('Enter');
    await classic.getByText('I tried a new version').press('Enter');
    assert.match(await classic.locator('summary').innerText(),/3\/3/);
    await classic.locator('img').evaluate(el=>el.decode());
    await classic.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await p.screenshot({path:join(folder,id+'-'+width+'-classic.png')});
    await classic.getByText('Start over').press('Enter');
    assert.match(await classic.locator('summary').innerText(),/0\/3/);
    assert.deepEqual(errors,[]);
    console.log(width,id,'OK');
   }finally{await ctx.close()}
  }
 }
}finally{await browser.close()}
console.log('GLOBAL-20.5 OK');
