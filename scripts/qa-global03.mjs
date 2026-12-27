import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [320,390,1024,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5500);
const go=async path=>{await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(950)};
await go('/');
const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.press('Enter');
await p.locator('.lv-head-in .find-open').press('Enter');
const input=p.locator('.find-panel input');
await input.fill('dative');await p.locator('.find-list a').first().waitFor();
await input.press('ArrowDown');assert(await p.locator('.find-list a').first().evaluate(e=>e===document.activeElement));
await p.keyboard.press('ArrowUp');assert(await input.evaluate(e=>e===document.activeElement));
await p.keyboard.press('Enter');await p.waitForURL('**/accusative-vs-dative-in');
for(const path of ['', '/travel-phrasebook/russian/hotel','/travel-phrasebook/german/restaurant','/gramatica/fr/beginner-listening-practice','/gramatica/es/200-most-common-words']){
if(path)await go(path);
const link=p.locator('.lv-practice');await link.waitFor();
assert((await link.boundingBox()).height>=44);
await link.press('Enter');await p.waitForTimeout(650);
assert.equal(await p.evaluate(()=>document.activeElement.id),'practice');
assert.equal(await p.locator('#practice').count(),1);
assert(await p.evaluate(()=>{const top=document.activeElement.getBoundingClientRect().top;return top>=document.querySelector('.lv-head').getBoundingClientRect().bottom-1&&top<innerHeight&&document.documentElement.scrollWidth<=innerWidth}));
if(!path){await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.activeElement.tagName==='BUTTON'));await p.keyboard.press('Enter');await p.locator('p[aria-live] strong').first().waitFor()}
}
console.log(width,'OK');await ctx.close();
}
}finally{await browser.close()}


