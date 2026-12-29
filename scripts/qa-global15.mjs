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
if(width===320)await ctx.route('**/*.mp3',route=>route.abort());
const {openings}=await import('../src/lib/aula/firstReply.ts');
for(const [id,{steps}] of Object.entries(openings)){
const url='https://linvuu.com/curso/'+id+'/dia/1';
if(width===390){
 await p.goto('https://linvuu.com/gramatica/'+id+'/beginner-listening-practice',{waitUntil:'domcontentloaded'});
 const a=p.getByRole('link',{name:'Build your own reply in lesson 1'});
 await a.waitFor({state:'attached'}).catch(async e=>{console.log(p.url(),await p.title(),(await p.locator('body').innerText()).slice(0,160));throw e});
 await p.locator('.analytics-consent-recusar').first().click({timeout:750}).catch(()=>{});await a.click();
}else await p.goto(url,{waitUntil:'domcontentloaded'});
const area=p.locator('#first-reply'), field=p.locator('#own-reply');
const click=name=>area.getByRole('button',{name}).first().click();
await field.waitFor();await p.waitForTimeout(800);
await p.locator('.analytics-consent-recusar').first().click({timeout:500}).catch(()=>{});
assert.equal(await area.getByText(steps[0].examples[0],{exact:true}).count(),0);
await click('Listen to them');
if(width===320)await area.getByText(/Audio unavailable/).waitFor();
else await p.waitForFunction(()=>document.querySelector('#first-reply audio').currentTime>0);
await field.fill(steps[0].traps[0][0]);await click('Check wording');
await area.getByText(steps[0].traps[0][1],{exact:true}).waitFor();
await click('Show examples');await click('Retry from memory');
assert.equal(await field.inputValue(),'');
await field.fill(steps[0].examples[1]);await field.press('Enter');
await area.getByText(/Your words match/).waitFor();
await click('Change the situation');await click('I said or signed it');
await click('Try a new context');await field.fill('another possible answer');await click('Check wording');
await area.getByText(/another way/).waitFor();await click('Show examples');
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+width);
await p.reload({waitUntil:'domcontentloaded'});await field.waitFor();
await area.getByText(steps[2].scene,{exact:true}).waitFor();
assert.equal(await field.inputValue(),'');
assert.equal(await area.getByText(steps[2].examples[0],{exact:true}).count(),0);
assert.ok(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('linvuu:ciclos:v1')).every(k=>{const x=JSON.parse(localStorage[k]);return !x.aberturaOk&&!x.pos})));
console.log(width,id,'OK');
}
assert.deepEqual(errors,[]);await ctx.close();
}
}finally{await browser.close()}
