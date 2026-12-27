import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await chromium.launch();
try{
for(const width of [390,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(6500);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
for(const id of ['br','es','fr','de','ru']){
 await p.goto('https://linvuu.com/',{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(1100);
 const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.click();
 await p.locator('#br-aba-'+id).press('Enter');
 const hero=p.locator('.turn-hero');
 for(let i=0;i<2;i++){
 await hero.locator('[aria-label="Choose a situation"] button').nth(i).press('Enter');
 const turn=hero.locator('.first-turn');
 const audio=turn.locator('audio');
 const listen=turn.locator('.br-ouvir');
 await listen.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.first-turn audio').currentTime>0);
 assert((await audio.getAttribute('src')).includes('/'+id+'/'));
 const answers=turn.locator('[aria-labelledby="turn-task"] button');
 const wrong=(id.charCodeAt(0)+i)%2;
 if(i===0&&id==='br')console.log('first answer y',width,(await answers.first().boundingBox()).y);
 await answers.nth(wrong).press('Enter');
 assert((await turn.locator('[role=status]').innerText()).includes('Try again'));
 await answers.nth(1-wrong).press('Enter');
 await turn.locator('summary').press('Enter');await turn.locator('details strong').waitFor();
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 }
 const cta=hero.locator('.br-hero-cta');await cta.press('Enter');await p.waitForURL('**/curso/'+id+'/dia/1');
 await p.waitForTimeout(750);
 assert.equal(await p.evaluate(()=>localStorage.getItem('linvuu:demo-language:v1')),null);
 console.log(width,id,'OK');
}
assert.deepEqual(errors,[]);await ctx.close()
}
}finally{await browser.close()}
