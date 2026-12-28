import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [320,390,1024,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();
p.setDefaultTimeout(5000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('https://linvuu.com/',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1300);
const decline=p.locator('.analytics-consent-recusar');
if(await decline.isVisible())await decline.press('Enter');
const button=p.locator('.lv-head-in .find-open'),dialog=p.locator('.find-panel'),input=dialog.locator('input'),links=dialog.locator('a');
const key=k=>p.keyboard.press(k);
const overflow=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
assert(!await overflow());
assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('globalSearch'))));
await button.press('Enter');await dialog.waitFor();
await links.first().waitFor();
console.log(width,await links.count(),await dialog.boundingBox());
assert.equal(await links.count(),137);
assert(await input.evaluate(el=>el===document.activeElement));
for(const lang of ['br','es','fr','de','ru']){
 await dialog.locator('select').first().selectOption(lang);
 await input.fill('subway');
 assert((await links.first().getAttribute('href')).endsWith('/public-transport'));
}
await dialog.locator('select').first().selectOption('');
await input.fill('zzzzzzzz');assert.equal(await links.count(),0);
await key('Escape');if(await dialog.isVisible())await key('Escape');
await dialog.waitFor({state:'hidden'});
assert(await button.evaluate(el=>el===document.activeElement));
for(const [q,path] of [['passport','/travel-phrasebook/brazilian-portuguese/passport-control'],['школе','/gramatica/ru/v-shkolu-vs-v-shkole'],['chapter','/livros/br/capitulo/1']]){
 await button.press('Enter');await input.press('Control+a');await p.keyboard.insertText(q);
 for(let i=0;i<4;i++)await key('Tab');
 assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),path);
 await key('Enter');await p.waitForURL('https://linvuu.com'+path);await p.waitForTimeout(550);
 await p.goBack();await dialog.waitFor();await p.waitForTimeout(350);
 assert.equal(await input.inputValue(),q);
 assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),path);
 await dialog.locator('button').first().press('Enter');
}
await p.goto('https://linvuu.com/not-a-real-global-page',{waitUntil:'domcontentloaded'});
await p.locator('.pagina .find-open').press('Enter');await dialog.waitFor();
assert(!await overflow());assert.deepEqual(errors,[]);await ctx.close();
console.log(width,'OK');
}
}finally{await browser.close()}
