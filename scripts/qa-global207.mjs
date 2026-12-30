// QA_PORT=4399 node scripts/qa-global207.mjs  |  LIVE=1 node scripts/qa-global207.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import axe from 'axe-core';
import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const folder = process.env.QA_SHOTS || join(process.platform === 'win32'
  ? 'C:/site/Linvuu-review/GLOBAL207' : join(tmpdir(), 'linvuu-global207'), live ? 'live' : 'local');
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

const ids=['br','es','fr','de','ru'];
try{
 for(const width of [390,320,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  try{
   await ctx.route('**/*',proxy);
   const p=await ctx.newPage();
   const errors=[];
   p.on('pageerror',error=>errors.push(error.message));
   p.setDefaultTimeout(18000);
   const root='https://linvuu.com';
   for(const id of ids){
    const first='/curso/'+id+'/dia/1',last='/curso/'+id+'/dia/8';
    const context='#practice/'+id+'/9'+last;
    if(width===390){
     await p.goto(root+first,{waitUntil:'domcontentloaded'});
     await p.locator('#first-reply').waitFor();
    }
    await p.goto(root+last,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>history.state?.idx!=null);
    const compare=p.locator('.dia-nav [data-cta="sessao_ver_planos"]');
    await compare.waitFor();
    assert.equal(await compare.getAttribute('href'),'/assinatura'+context);
    await p.locator('.analytics-consent-recusar').first().click({timeout:950}).catch(()=>{});
    await compare.scrollIntoViewIfNeeded();
    await compare.click();
    try { await p.waitForURL(root+'/assinatura'+context,{waitUntil:'domcontentloaded'}); }
    catch(error){console.log(p.url(),errors,await p.locator('h1').allTextContents());await p.screenshot({path:join(folder,width+'-'+id+'-error.png')});throw error;}
    const plans=p.locator('#opcoes-planos');
    await plans.waitFor();
    assert.match(await p.locator('[data-offer-context]').innerText(),/Lesson 3, session 1/);
    assert.equal(await p.locator('[data-practice-return]').getAttribute('href'),last);
    assert.equal(await p.getByRole('link',{name:'Open a free lesson'}).getAttribute('href'),first);
    assert.equal(await p.locator('[data-lesson-resume]').count(),0);
    assert.match(await plans.innerText(),/US\$19\.99/);
    assert.match(await plans.innerText(),/US\$149\.00/);
    assert.match(await plans.innerText(),/Renews until you cancel/);
    assert.match(await plans.innerText(),/One payment in USD for 12 months/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(id==='ru'){
     await p.evaluate(axe.source);
     const findings=await p.evaluate(async()=>(await window.axe.run('#opcoes-planos',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary]));
     assert.deepEqual(findings,[]);
     await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
     await p.screenshot({path:join(folder,width+'-offer.png')});
     await plans.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
     await p.screenshot({path:join(folder,width+'-pricing.png')});
    }
    const annual=p.locator('[data-cta=assinatura_anual]');
    await annual.press('Enter');
    await p.waitForURL('**/cadastro?*');
    const next=new URL(p.url()).searchParams.get('proximo');
    assert.equal(next,'/assinatura?plano=anual&auto=1'+context);
    await p.locator('.conta-ok').getByText(/12-month pass · US\$149\.00/).waitFor();
    const signIn=p.locator('.conta-troca a');
    await signIn.press('Enter');
    await p.waitForURL('**/entrar?*');
    assert.equal(new URL(p.url()).searchParams.get('proximo'),next);
    await p.goto(root+'/assinatura?cancelled=1&plano=anual'+context,{waitUntil:'domcontentloaded'});
    await p.getByText('You returned from checkout.',{exact:false}).waitFor();
    assert.equal(await p.locator('[data-practice-return]').getAttribute('href'),last);
    if(width===390){
     await p.goto(root+'/curso/'+id+'/dia/9',{waitUntil:'domcontentloaded'});
     const paywall=p.getByRole('link',{name:'Compare plans and continue'});
     assert.equal(await paywall.getAttribute('href'),'/assinatura#practice/'+id+'/9/curso/'+id+'/dia/9');
    }
    assert.deepEqual(errors,[]);
    console.log(width,id,'OK');
   }
  } finally {await ctx.close()}
 }
}finally{await browser.close()}
console.log('GLOBAL-20.7 OK');
