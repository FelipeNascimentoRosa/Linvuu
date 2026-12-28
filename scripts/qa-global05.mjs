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
p.setDefaultTimeout(6000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
const go=async path=>{await p.goto('https://linvuu.com'+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000)};
await go('/cursos');
const reject=p.locator('.analytics-consent-recusar');if(await reject.isVisible())await reject.click();
assert.equal(await p.locator('.catalogo-idioma>details').count(),5);
const dialog=p.locator('dialog[open]');
const press=async label=>{await dialog.getByRole('button',{name:label}).press('Enter');await p.waitForTimeout(75);assert(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1))};
const open=()=>p.getByRole('button',{name:'Find my starting lesson'}).press('Enter');
const cases=[
 ['br','Brazilian Portuguese','Who is he?','Eu sou Ana.'],
 ['es','Spanish','How are you, Mr Ruiz?','Soy de Madrid.'],
 ['fr','French','Would a coffee be fine?','Je suis Sam.'],
 ['de','German','Where are you from, Paul?','Ich heiße Sam.'],
 ['ru','Russian','Who is this?','Это мама.']
];
for(const [id,name,meaning,correct] of cases){
 await open();await press(name);
 await press('Travel ·');await press('I’ve studied');
 if(width===390){await press('Play audio clip')}else await press('Read instead');
 await press(meaning);await press(correct);await press('Compare my answer');await press('I made my own');
 const suggestion=dialog.getByText('Start the suggested lesson free');
 assert.equal(await suggestion.getAttribute('href'),'/curso/'+id+'/dia/5');
 assert((await dialog.innerText()).includes(width===390?'Listening · Matched':'listening not tested'));
 assert.equal(await dialog.locator('a[href="/assinatura"]').count(),1);
 for(const goal of ['Travel','Family','Study','Conversation']){
  await press('Change goal');await press(goal+' ·');
  await dialog.getByText('Compare with an example').press('Enter');
  assert(await dialog.locator('details[open] p[lang]').isVisible());
  assert.equal(await suggestion.getAttribute('href'),'/curso/'+id+'/dia/5');
 }
 assert.equal(await dialog.getByText('Answer a speaker').getAttribute('href'),'/gramatica/'+id+'/beginner-listening-practice');
 assert.equal(await suggestion.getAttribute('href'),'/curso/'+id+'/dia/5');
 await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
}
for(const [id] of cases){
 await go('/curso/'+id);await open();await press('Family ·');await press('starting fresh');
 const zero=dialog.getByText('Start from zero');assert.equal(await zero.getAttribute('href'),'/curso/'+id+'/dia/1');
 await zero.press('Enter');await p.waitForURL('**/curso/'+id+'/dia/1');
}
assert.deepEqual(errors,[]);console.log(width,'OK');await ctx.close()
}
}finally{await browser.close()}
