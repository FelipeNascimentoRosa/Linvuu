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
const root='https://linvuu.com';
const ids=['br','es','fr','de','ru'];
const lib=p.locator('#intent-library');
const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());
for(const page of ['/gramatica','/glossario','/materiais-gratuitos',...ids.map(id=>'/gramatica/'+id),'/glossario/br']){
 const response=await p.goto(root+page,{waitUntil:'domcontentloaded'});
 assert.equal(response.status(),200);
 const count=page.split('/').length===2?5:1;
 const html=process.env.LIVE?await response.text():await p.locator("#intent-library").evaluate(el=>el.outerHTML);
 assert(html.includes('id="intent-library"'),page+' initial HTML');
 assert.equal((html.match(/aria-label="Practise (rule|meaning|situation|sound) in /g)||[]).length,4*count,page);
 await lib.waitFor();await p.waitForLoadState('load');await p.waitForTimeout(process.env.LIVE?1800:450);
 const decline=p.locator('.analytics-consent-recusar');
 if(await decline.isVisible())await decline.press('Enter');
 assert.equal(await lib.locator('details').count(),count);
 for(let j=0;j<count;j++){
  const row=lib.locator('details').nth(j);
  await row.locator('summary').press('Enter');
  assert.equal(await row.locator('article').count(),4);
  await checkWidth();
 }
 if(count===1){
  await lib.locator('button').press('Enter');
  const dialog=p.locator('.find-panel');await dialog.waitFor();
  assert.equal(await dialog.locator('select').first().inputValue(),page.split('/').pop());
  await dialog.locator('input').fill('I missed the train');
  await dialog.locator('a[href$="/public-transport"]').waitFor();
  await dialog.getByText('Close',{exact:true}).click();await dialog.waitFor({state:'hidden'});
 }
 if(page==='/glossario/br')continue;
 const idx=page==='/gramatica'?0:page==='/glossario'?1:page==='/materiais-gratuitos'?3:2;
 const link=lib.locator('a[aria-label^="Practise '+['rule','meaning','situation','sound'][idx]+'"]').first();
 const dest=await link.getAttribute('href');
 await link.press('Enter');await p.waitForURL(root+dest);
 const anchor=p.locator('#'+dest.split('#')[1]);await anchor.waitFor();
 if(idx===2){
  await anchor.locator('summary').press('Enter');
  await anchor.locator('details p').waitFor();
 }
 await checkWidth();
 await p.goBack();await lib.waitFor();
}
assert.deepEqual(errors,[]);
console.log(width,'9 indexes, 8 practice paths OK');
await ctx.close();
}
}finally{await browser.close()}
