// QA_PORT=4399 node scripts/qa-global206.mjs  |  LIVE=1 node scripts/qa-global206.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import axe from 'axe-core';
import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const folder = process.env.QA_SHOTS || join(process.platform === 'win32'
  ? 'C:/site/Linvuu-review/GLOBAL206' : join(tmpdir(), 'linvuu-global206'), live ? 'live' : 'local');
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
const {turns}=await import('../src/lib/listeningTurns.ts');
const {listeningScenes}=await import('../src/lib/listeningScenes.ts');
try {
 for(const width of [390,320,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  try{
   await ctx.route('**/*',proxy);
   const p=await ctx.newPage();
   const errors=[];
   p.on('pageerror',error=>errors.push(error.message));
   p.setDefaultTimeout(13000);
   const root='https://linvuu.com';
   async function settled(){
    await p.waitForFunction(()=>history.state?.idx!=null);
    await p.locator('.analytics-consent-recusar').click({timeout:600}).catch(()=>{});
    await p.evaluate(()=>document.fonts.ready);
   }
   async function axeCheck(selector){
    if(width!==390)return;
    await p.evaluate(axe.source);
    const findings=await p.evaluate(async selector=>(await window.axe.run(selector,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary]),selector);
    assert.deepEqual(findings,[]);
   }
   async function fit(){
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
   for(const id of ids){
    await p.goto(root+'/materiais-gratuitos',{waitUntil:'domcontentloaded'});
    const start=p.getByRole('region',{name:'Find something to practise'});
    const field=start.getByLabel('Study language');
    await field.waitFor();await settled();
    await field.selectOption(id);
    const guide='/gramatica/'+id+'/beginner-listening-practice';
    const hear=start.getByRole('link',{name:'Hear a conversation'});
    assert.equal(await hear.getAttribute('href'),guide+'#practice');
    assert.equal(await start.getByRole('link',{name:'Find an audio clip'}).getAttribute('href'),guide+'#audio-library');
    assert.equal(await start.getByRole('link',{name:'Look up 200 common words'}).getAttribute('href'),'/gramatica/'+id+'/200-most-common-words');
    await start.locator('img').evaluate(el=>el.decode());
    if(id==='br'){
     await fit();await axeCheck('main');
     await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
     await p.screenshot({path:join(folder,width+'-library.png')});
    }
    await hear.press('Enter');
    await p.waitForURL(root+guide+'#practice');
    const scene=p.locator('#practice');
    await scene.locator('img').evaluate(el=>el.decode());
    assert.equal(await scene.locator('img').getAttribute('src'),'/scenes/'+listeningScenes[id][0]+'.svg');
    // Reading first cannot increment the count for independent listening.
    await scene.getByText('Read the conversation').press('Enter');
    const correct=turns[id][0][5];
    const options=scene.locator('div[aria-labelledby="listen-q-0"] button');
    await options.nth(correct).press('Enter');
    await scene.locator('img[src$="-smile.svg"]').evaluate(el=>el.decode());
    assert.match(await p.locator('.listen-guide > [role=status]').first().innerText(),/0 correct after listening first/);
    const response=scene.getByRole('textbox');
    await response.fill('private attempt 206');
    await scene.getByText('Check one possible answer').press('Enter');
    assert.equal(await response.inputValue(),'private attempt 206');
    assert.ok(await p.evaluate(()=>!JSON.stringify([sessionStorage,localStorage]).includes('private attempt 206')));
    const lesson=scene.getByRole('link',{name:/Practise this exchange/});
    const next=await lesson.getAttribute('href');
    assert.match(next,new RegExp('^/curso/'+id+'/dia/[1-8]$'));
    if(width===390&&id==='ru'){
     await scene.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
     await p.screenshot({path:join(folder,width+'-listening.png')});
    }
    await fit();await axeCheck('#practice');
    if(width===390){
     const nextScene=p.locator('#listening-situation-2');
     await nextScene.getByRole('button',{name:/^Listen/}).press('Enter');
     await nextScene.getByText(/Audio completed/).waitFor({timeout:22000});
     await nextScene.locator('[aria-labelledby="listen-q-1"] button').nth(turns[id][1][5]).press('Enter');
     assert.match(await p.locator('.listen-guide > [role=status]').first().innerText(),/1 correct after listening first/);
    }
    const lab=p.locator('#audio-library');
    await lab.locator('textarea').waitFor();
    await lab.getByText('Check transcript').press('Enter');
    await lab.getByRole('button',{name:'Continue with support'}).press('Enter');
    assert.equal(await lab.locator('progress').getAttribute('value'),'1');
    await lab.locator('select').first().focus();
    await lab.locator('select').first().selectOption('Conversations');
    assert.equal(await lab.locator('select').first().evaluate(el=>el===document.activeElement),true);
    assert.equal(await lab.locator('progress').getAttribute('value'),'0');
    await p.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:'Free materials'}).press('Enter');
    await p.waitForURL(root+'/materiais-gratuitos',{waitUntil:'domcontentloaded'});
    await field.waitFor();
    assert.equal(await field.inputValue(),id);
    await hear.press('Enter');await p.waitForURL(root+guide+'#practice');
    await lesson.press('Enter');await p.waitForURL(root+next);
    console.log(width,id,'OK');
   }
   assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
 }
}finally{await browser.close()}
console.log('GLOBAL-20.6 OK');
