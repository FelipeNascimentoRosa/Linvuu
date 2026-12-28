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
p.setDefaultTimeout(10000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.emulateMedia({reducedMotion:'reduce'});
await p.goto('https://linvuu.com/curso/de',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.click();
const links=p.locator('a[href$="#german-practice"]');
const urls=await links.evaluateAll(a=>a.map(el=>el.href));
assert.equal(new Set(urls).size,6);
await links.first().press('Enter');
const box=p.locator('#german-practice');
for(const [i,url] of urls.entries()){
 await p.waitForURL(url);
 await box.getByText('German scene '+(i+1)+' of 6').waitFor();
 await p.waitForFunction(()=>{const e=document.querySelector('#german-practice');return e&&e.getBoundingClientRect().top>=60&&e.getBoundingClientRect().top<innerHeight});
 await p.waitForFunction(expected=>document.querySelector('link[rel=canonical]')?.href===expected,url.split('#')[0]);
 assert.equal(await p.locator('link[rel=canonical]').first().getAttribute('href'),url.split('#')[0]);
 await p.waitForLoadState('load');await p.waitForTimeout(1200);
 const tiles=box.locator('button[lang=de]');
 const n=await tiles.count();
 for(let j=0;j<n;j++)await tiles.nth(j).press('Enter');
 await box.getByText('Check the requested',{exact:false}).waitFor();
 await box.getByText('Undo',{exact:true}).press('Enter');
 await box.getByText('Start over',{exact:true}).press('Enter');
 for(let j=0;j<n;j++)await tiles.nth((j+n-2)%n).press('Enter');
 await box.getByText('That fits the prompt.',{exact:false}).waitFor(); await box.locator('summary').press('Enter');
 await box.locator('details [lang=de]').waitFor();
 for(let t=0;t<2;t++){
 const field=box.locator('textarea').nth(t);
 assert.equal(await field.inputValue(),'');
 await field.fill('Danke!');
 await box.getByText('Compare two replies').first().press('Enter');
 await box.getByRole('status').nth(t+1).waitFor();
 }
 assert.equal(await box.locator('li').count(),4);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(i<5)await box.getByText('Next scene').press('Enter');
}
assert.deepEqual(errors,[]);
console.log(width,'6 conversations OK');
await ctx.close();
}
}finally{await browser.close()}

