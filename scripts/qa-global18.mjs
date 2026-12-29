import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [390,320,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(!['linvuu.com','linvuu.com.br'].includes(u.hostname))return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:Number(process.env.QA_PORT||4399),path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&['linvuu.com','linvuu.com.br'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5500);
p.setDefaultTimeout(10000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('https://linvuu.com/curso/de',{waitUntil:'domcontentloaded'});
if(width===320){
 const path=await p.locator('[data-cta="cena_planos"]').first().getAttribute('href');
 await p.goto(new URL(path,p.url()).href,{referer:p.url(),waitUntil:'domcontentloaded'});
}else{
 await p.waitForFunction(()=>history.state?.idx!=null);
 await p.locator('[data-cta="cena_planos"]').first().press('Enter');
}
await p.waitForURL('**/assinatura');
const back=p.locator('[data-practice-return]');
assert.equal(await back.getAttribute('href'),'/curso/de');
await p.getByRole('region',{name:'What you get'}).waitFor();
for(const [id,price] of [['mensal','19.99'],['anual','149.00']]){
 const button=p.locator('[data-cta="assinatura_'+id+'"]');
 assert.ok((await button.getAttribute('aria-label')).includes(price));
 assert.ok((await button.locator('..').innerText()).includes(price));
}
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await back.press('Enter');await p.waitForURL('**/curso/de');
await p.goto('https://linvuu.com/assinatura',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>history.state?.idx!=null);
await p.locator('[data-cta="assinatura_anual"]').press('Enter');
await p.waitForURL('**/cadastro?*');
assert.equal(new URL(p.url()).searchParams.get('proximo'),'/assinatura?plano=anual&auto=1');
assert.deepEqual(errors,[]);console.log(width,'USD, return, keyboard OK');await ctx.close();
}
}finally{await browser.close()}
