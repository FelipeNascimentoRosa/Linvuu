import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [320,390,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5500);
p.setDefaultTimeout(6500);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.emulateMedia({reducedMotion:'reduce'});
await p.goto('https://linvuu.com/curso/br',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1100);
const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.click();
const links=await p.locator('a[href$="#brazil-practice"]').evaluateAll(a=>a.map(el=>el.href));
assert.equal(new Set(links).size,7);
await p.locator('a[href$="#brazil-practice"]').first().press('Enter');
const box=p.locator('#brazil-practice');
for(const [i,url] of links.entries()){
 await p.waitForURL(url);await box.waitFor();
 await p.waitForFunction(()=>{const e=document.querySelector('#brazil-practice');return e&&e.getBoundingClientRect().top>=65&&e.getBoundingClientRect().top<innerHeight});
 assert.equal(await box.locator('textarea').count(),2);assert.equal(await box.locator('[role=status]').count(),0);
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 for(let j=0;j<2;j++){
 const input=box.locator('textarea').nth(j);
 assert.equal(await input.inputValue(),'');await input.fill('A gente chegou cedo.');
 const button=box.locator('button[aria-expanded]').nth(j);
 await button.press('Enter');await box.locator('[role=status]').waitFor();
 assert(!p.url().includes('chegou'));assert.equal(await input.inputValue(),'A gente chegou cedo.');
 await button.press('Enter');
 }
 assert.equal(await box.getByText('Next conversation',{exact:false}).getAttribute('href'),new URL(links[(i+1)%7]).pathname+'#brazil-practice');
 if(i!==6)await box.getByText('Next conversation',{exact:false}).press('Enter');
}
assert.deepEqual(errors,[]);console.log(width,'7 scenes, 14 comparisons OK');await ctx.close();
}
}finally{await browser.close()}

