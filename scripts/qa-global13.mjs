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
const root='https://linvuu.com/travel-phrasebook';
const stage=root+'/russian/hotel';
await p.goto(root);await p.waitForTimeout(process.env.LIVE?1900:700);
const reject=p.locator('.analytics-consent-recusar');
if(await reject.isVisible())await reject.click();
const deck=p.locator('#everyday');
const box=p.locator('#conversation');
const widthOK=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());
const saved='/travel-phrasebook/russian/hotel#2';
await p.evaluate(k=>localStorage.setItem('linvuu:travel:v1',JSON.stringify([k])),saved);
const choices=box.locator('.trip-jump button');
for(const id of ['br','es','fr','de','ru']){
 await deck.locator('select').first().selectOption(id);
 for(const i of (width===390?Array.from({length:15},(_,j)=>j):[0,4,9,10,11,12,13,14])){
  await deck.locator('select').last().selectOption(String(i));
  assert.equal(await choices.count(),2);
  await choices.first().press('Enter');
  const response=box.getByRole('status').first().locator('strong');
  const first=await response.innerText();
  await choices.last().press('Enter');
  assert.notEqual(await response.innerText(),first);
  assert.equal(await box.locator('input').inputValue(),'');
  await box.locator('input').fill('test');
  await box.getByText('Compare a correction').press('Enter');
  await box.getByText('Change one detail').press('Enter');
  assert.equal(await box.locator('input').inputValue(),'');
  assert.equal(await box.getByText('Compare a correction').count(),0);
  assert(await box.locator('a').getAttribute('href'));
  await widthOK();
  await deck.getByText('Quick reference',{exact:true}).press('Enter');
  assert.equal(await box.locator('strong').count(),6);
  await deck.getByText('Conversation',{exact:true}).press('Enter');
 }
}
await p.goto(stage);await p.waitForTimeout(process.env.LIVE?1800:650);
await p.locator('a[href="#quick"]').press('Enter');
await p.locator('.trip-tools button').press('Enter');
assert.equal(await p.locator('.trip-list li').count(),1);
assert.match(await p.locator('.trip-list strong').innerText(),/отде/);
await widthOK();
await p.locator('a[href="#conversation"]').press('Enter');
await choices.first().press('Enter');
await box.getByText('Switch roles').waitFor();
assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('linvuu:travel:v1'))),[saved]);
await p.locator('.lv-head-in .find-open').press('Enter');
await p.locator('.find-panel input').fill('remote work in French');
await p.locator('.find-list a').first().press('Enter');
await p.waitForURL(root+'#everyday');
await box.locator('h2').filter({hasText:'A remote meeting · French'}).waitFor();
assert.deepEqual(errors,[]);
console.log(width,'OK',width===390?75:40,'scenes, two paths, role switch, saved line, search');
await ctx.close();
}
}finally{await browser.close()}
