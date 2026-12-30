import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [320,390,1440]){const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:844}});
const events=[];
await ctx.route('**/*',async route=>{
 const req=route.request(),u=new URL(req.url());
 if(u.pathname==='/i/v0/e/'){
  if(req.method()==='POST')events.push(req.postDataJSON());
  return route.fulfill({headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS'},body:'{}'});
 }
 if(u.hostname!=='linvuu.com'||req.method()!=='GET')return route.abort();
 if(process.env.LIVE==='1')return route.continue();
 await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{
 const b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{
 let body=Buffer.concat(b);
 if(req.isNavigationRequest())body=Buffer.from(body.toString().replace('</head>','<meta name="linvuu-analytics" data-host="https://us.i.posthog.com" content="phc_global01_test123"></head>'));
 await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})});
});
const p=await ctx.newPage();
p.setDefaultTimeout(6000);
const count=name=>events.filter(x=>x.event===name).length;
const go=async path=>{await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500)};
const preferences=()=>p.evaluate(()=>window.dispatchEvent(new Event('linvuu:preferencias-privacidade')));
await go('/curso/es');
const links=p.locator('a[href$="#spanish-practice"]');assert.equal(await links.count(),6);
const addresses=await links.evaluateAll(a=>a.map(el=>el.href));
await p.locator('.analytics-consent-recusar').press('Enter');
await links.first().press('Enter');
const box=p.locator('#spanish-practice');
for(const [i,url] of addresses.entries()){
 await p.waitForURL(url);await box.waitFor();await box.getByText('Conversation '+(i+1)+' of 6').waitFor();
 await p.waitForFunction(()=>{const el=document.getElementById('spanish-practice');return el&&el.getBoundingClientRect().top>=64&&el.getBoundingClientRect().top<innerHeight});
 if(i===1){
  assert.equal(events.length,0);
  await preferences();await p.click('.analytics-consent-analytics summary');await p.locator('.analytics-consent-analytics button').first().click();
  await p.locator('.analytics-fechar button').click();
 }
 assert.equal(await box.locator('textarea').count(),2);
 assert.equal(await box.locator('[role=status]').count(),0);
 const field=box.locator('textarea').first();assert.equal(await field.inputValue(),'');
 await field.fill('testPrivate852');await box.getByText('Compare two replies').press('Enter');
 assert.equal(await box.locator('[role=status] li').count(),2);
 await box.getByText(i%2?'I answered without a hint':'I need an example').press('Enter');
 assert.equal(await box.locator('[role=status] li').count(),4);
 await box.getByText('Hide examples').last().press('Enter');
 await box.getByText('Compare two replies').press('Enter');
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 assert.equal(await box.locator('a[href^="/assinatura#practice/es/"]').count(),1);
 await box.getByText('Next conversation').press('Enter');
}
await p.waitForTimeout(450);
assert.equal(count('spanish_transfer_self_reported'),3);assert.equal(count('spanish_transfer_supported'),2);
assert(!JSON.stringify(events).includes('testPrivate852'));
console.log(width,'6 scenes, 24 replies, consent and transfer OK');
await ctx.close();
}
}finally{await browser.close()}

