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
const axe=await import('axe-core');
const go=async(path)=>{
 await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>history.state?.idx!=null);
 await p.locator('.analytics-consent-recusar').first().click({timeout:350}).catch(()=>{});
 assert.equal(await p.locator('html').getAttribute('lang'),'en');
 await p.locator('h1').first().waitFor();
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path);
};
for(const path of ['/entrar','/cadastro','/excluir-conta','/termos','/privacidade','/contato']){
 await go(path);
 if(path==='/entrar'||path==='/cadastro'){
 assert.equal(await p.locator('#c-senha').getAttribute('autocomplete'),path==='/entrar'?'current-password':'new-password');
 if(await p.locator('#c-email').isEnabled()){
 await p.locator('.conta form button[type=submit]').press('Enter');
 await p.locator('#account-error').waitFor();
 await p.waitForFunction(()=>document.activeElement?.getAttribute('aria-invalid')==='true');
 }
 }
 if(path==='/excluir-conta'){
 await p.fill('#exclusao-email','example@example.org');
 const href=await p.getByText('Prepare deletion email',{exact:true}).getAttribute('href');
 assert.ok(href.startsWith('mailto:contato@linvuu.com?')&&decodeURIComponent(href).includes('example@example.org'));
 }
 if(width===390){
 await p.evaluate(axe.default.source);
 const issues=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target]));
 console.log(path,JSON.stringify(issues));
 assert.deepEqual(issues,[]);
 }
}
console.log(width,'public pages OK');assert.deepEqual(errors,[]);await ctx.close();
}
}finally{await browser.close()}
