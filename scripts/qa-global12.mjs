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
p.setDefaultTimeout(6500);
for(const [chapter,day] of [[1,2],[2,5]]){
 const url='https://linvuu.com/livros/br/capitulo/'+chapter;
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1100);
 const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.press('Enter');
 await p.locator('a[href="#chapter-practice"]').press('Enter');
 const task=p.locator('#chapter-practice');
 await task.locator('summary').press('Enter');
 await task.locator('details[open] strong').waitFor();
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 await task.locator('a').press('Enter');
 await p.waitForURL('**/curso/br/dia/'+day);
 await p.getByRole('link',{name:'Back to chapter '+chapter+' practice'}).press('Enter');
 await p.waitForURL(url+'#chapter-practice');
 await task.waitFor();await p.waitForFunction(()=>Math.abs(document.querySelector('#chapter-practice')?.getBoundingClientRect().top-84)<3);
 assert(await task.evaluate(e=>e.getBoundingClientRect().top<innerHeight&&e.getBoundingClientRect().bottom>70));
}
console.log(width,'OK');await ctx.close();
}
}finally{await browser.close()}


