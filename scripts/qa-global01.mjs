import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
const events=[];
await ctx.route('**/*',async route=>{
 const req=route.request(),u=new URL(req.url());
 if(u.pathname==='/i/v0/e/'){
  if(req.method()==='POST')events.push(req.postDataJSON());
  return route.fulfill({headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS'},body:'{}'});
 }
 if(u.hostname!=='linvuu.com'||req.method()!=='GET')return route.abort();
 if(process.env.LIVE==='1')return route.continue();
 await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{
 const b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{
 let body=Buffer.concat(b);
 if(req.isNavigationRequest())body=Buffer.from(body.toString().replace('</head>','<meta name="linvuu-analytics" data-host="https://us.i.posthog.com" content="phc_global01_test123"></head>'));
 await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})});
});
const p=await ctx.newPage();
p.setDefaultTimeout(6000);
const count=name=>events.filter(x=>x.event===name).length;
const go=async (path,referer)=>{await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded',...(referer?{referer}:{})});await p.waitForTimeout(1500)};
const preferences=()=>p.evaluate(()=>window.dispatchEvent(new Event('linvuu:preferencias-privacidade')));
try{
await go('/travel-phrasebook/german/restaurant?private=hiddenTest');
await p.click('.analytics-consent-recusar');
await p.reload();await p.waitForTimeout(1000);assert.equal(events.length,0);
await go('/travel-phrasebook/german/restaurant','https://www.google.com/search?q=privateRefererTest');
await preferences();await p.click('.analytics-consent-analytics summary');await p.locator('.analytics-consent-analytics button').first().click();await p.waitForTimeout(500);
assert.equal(count('page_viewed'),1);
assert.equal(events.find(event=>event.event==='page_viewed').properties.entry_channel,'google');
assert.equal(events.find(event=>event.event==='page_viewed').properties.journey_version,2);
assert(!JSON.stringify(events).includes('privateRefererTest'));
await p.reload();await p.waitForTimeout(1200);assert.equal(count('page_viewed'),1);
const box=p.locator('aside[aria-label="Speaking practice"]').first();
await box.locator('input').first().fill('hiddenTest');
await box.locator('button').first().click();await p.waitForTimeout(400);
assert.equal(count('guide_attempt'),1);assert.equal(count('guide_model_opened'),1);
assert(!JSON.stringify(events).includes('hiddenTest'));
await go('/curso/de/dia/1');assert.equal(count('lesson_started'),1);
await p.reload();await p.waitForTimeout(1500);assert.equal(count('lesson_started'),1);
await go('/curso/de/dia/9');assert.equal(count('lesson_started'),1);
await go('/assinatura?ok=1');assert.equal(count('purchase_completed'),0);
await p.setViewportSize({width:320,height:600});
await go('/assinatura');
assert.equal(count('view_pricing'),0);
await p.locator('#opcoes-planos').scrollIntoViewIfNeeded();
await p.waitForTimeout(600);
assert.equal(count('view_pricing'),1);
assert.equal(events.find(event=>event.event==='view_pricing').properties.page,'plans');
await preferences();await p.click('.analytics-consent-analytics summary');await p.locator('.analytics-consent-analytics button').last().click();
const before=events.length;await go('/curso/de');assert.equal(events.length,before);
assert.equal(await p.evaluate(()=>sessionStorage.getItem('linvuu:global01:v1')),null);
console.log('GLOBAL-01 OK');
}finally{console.log(events.map(x=>x.event+'/'+x.properties.page))}
}finally{await browser.close()}

