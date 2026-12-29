import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [390,320,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:Number(process.env.QA_PORT||4399),path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5500);
p.setDefaultTimeout(10000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
const {noteKey,day}=await import('../src/lib/aula/replyReview.ts');
const go=async path=>{await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(850);await p.locator('.analytics-consent-recusar').first().click({timeout:350}).catch(()=>{})};
for(const id of width===390?['br','es','fr','de','ru']:['ru','fr']){
const path='/curso/'+id,key=noteKey(id,null);
const card=p.locator('#reply-review');
const button=name=>card.getByRole('button',{name}).click();
await go(path+'/dia/1');
const section=p.locator('#first-reply');
if(width===320)await section.getByText('Hint',{exact:true}).click();
await section.getByText('I said or signed it').click();
const mark=p.locator('[data-review-mark]');
if(width===320)assert.equal(await mark.getByText(/on my own/).count(),0);
await mark.locator('button').first().click();
await mark.getByText('See my practice').click();
await card.waitFor();
assert.match(await card.innerText(),width===320?/24 hours/:/72 hours/);
await button(/Correction/);
assert.match(await card.innerText(),width===320?/72 hours/:/24 hours/);
await button(/Try a new/);
const goal=await card.getByRole('status').last().innerText();
await button(/Leave without/);
await button(/Try a new/);await button(/Compare after/);await button(/on my own/);
await p.evaluate(([k,d])=>{const x=JSON.parse(localStorage[k]);assertLocal(x.scene===3);x.at-=30*d;localStorage[k]=JSON.stringify(x);function assertLocal(ok){if(!ok)throw Error('missing scene')}},[key,day]);
await go(path);await card.getByText(/Welcome back/).waitFor();
await button(/Try a new/);assert.notEqual(await card.getByRole('status').last().innerText(),goal);
await button(/Compare after/);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await button(/need more/);console.log(width,id,'OK');
}
if(width===390){
await ctx.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})});
await go('/curso/de/dia/1');
await p.locator('#first-reply').getByText('I said or signed it').click();
await p.locator('[data-review-mark] button').first().click();
await p.getByText(/Storage unavailable/).waitFor();
console.log('blocked storage OK');
}
assert.deepEqual(errors,[]);await ctx.close();
}
}finally{await browser.close()}
