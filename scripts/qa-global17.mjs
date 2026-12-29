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
const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url()+' '+width);
async function go(path,host='linvuu.com'){
 const url='https://'+host+path;
 assert.equal((await p.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
 await p.waitForTimeout(850);
 await p.locator('.analytics-consent-recusar').first().click({timeout:400}).catch(()=>{});
 await fit();
 assert.equal(await p.locator('link[rel=canonical]').first().getAttribute('href'),url);
}
await go('/por-que-linvuu');
const sample=p.locator('#method-sample');
await sample.waitFor();
await sample.locator('summary').first().click();
for(const id of ['br','es','fr','de','ru']){
 await sample.locator('select').selectOption(id);
 assert.equal(await sample.locator('details').last().evaluate(el=>el.open),false);
 await sample.locator('audio').evaluate(async el=>{await el.play();el.pause()});
 await sample.locator('summary').last().click();
 await sample.locator('details p strong').waitFor();
 assert.equal(await sample.locator('a').getAttribute('href'),'/curso/'+id+'/dia/1');
 await fit();
}
console.log(width,'all five examples');
await go('/sobre');
const graph=(await p.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
for(const id of ['felipe','luiza']){
 const name=await p.locator('#'+id+' h3').innerText();
 assert.ok(graph.includes(name),name);
 assert.ok(graph.includes(await p.locator('#'+id+' a').first().getAttribute('href')));
}
await go('/assinatura');
await p.getByText('Will I meet a teacher?',{exact:true}).first().waitFor();
for(const host of ['linvuu.com','linvuu.com.br']){
 await go('/contato',host);
 await p.locator('a[href="mailto:contato@'+host+'"]').first().waitFor({state:'attached'});
 const wa=new URL(await p.locator('.contato-card a[href^="https://wa.me/"]').first().getAttribute('href'));
 assert.equal(wa.pathname,'/5512996332770');
 assert.ok(wa.searchParams.get('text'));
}
assert.deepEqual(errors,[]);console.log(width,'authors, FAQ and both contact pages OK');
await ctx.close();
}
}finally{await browser.close()}
