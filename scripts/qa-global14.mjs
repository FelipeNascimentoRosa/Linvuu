import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import http from 'node:http';
const browser=await (process.env.KIT?webkit:chromium).launch();
try{
for(const width of (process.env.KIT?[390]:[320,390,1440])){
const ctx=await browser.newContext({...(process.env.KIT?devices['iPhone 13']:width===390?devices['Pixel 5']:{}),viewport:{width,height:844},serviceWorkers:'block'});
if(!process.env.LIVE)await ctx.route('**/*',async route=>{let u=new URL(route.request().url());if(u.hostname!=='linvuu.com')return route.abort();await new Promise(resolve=>{http.get({host:'127.0.0.1',port:4399,path:u.pathname+u.search,headers:{host:u.hostname,'x-forwarded-proto':'https'}},res=>{let b=[];res.on('data',c=>b.push(c));res.on('end',async()=>{await route.fulfill({status:res.statusCode,contentType:res.headers['content-type'],body:Buffer.concat(b)}).catch(()=>{});resolve()})}).on('error',()=>{route.abort();resolve()})})});
if(process.env.LIVE)await ctx.route('**/*',route=>route.request().method()==='GET'&&new URL(route.request().url()).hostname==='linvuu.com'?route.continue():route.abort());
const p=await ctx.newPage();p.setDefaultTimeout(5500);
p.setDefaultTimeout(13000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
const root='https://linvuu.com';
const lab=p.locator('#audio-library');
const play=lab.locator('button.listen-primary').first();
const status=lab.locator('p[role=status]').last();
const ids=width===390?['br','es','fr','de','ru']:['fr','ru'];
const load=async path=>{
 await p.goto(root+path,{waitUntil:'load'});
 await p.waitForTimeout(process.env.LIVE?1450:500);
 const reject=p.locator('.analytics-consent-recusar');
 if(await reject.isVisible())await reject.click();
};
for(const id of ids){
 await load('/gramatica/'+id+'/beginner-listening-practice#audio-library');
 await play.waitFor();
 assert.equal(await lab.locator('textarea').inputValue(),'');
 await lab.getByText('Slow · 0.75×',{exact:true}).click();
 await play.click();
 await status.filter({hasText:'Finished'}).waitFor();
 assert.equal(await lab.locator('audio').evaluate(a=>a.playbackRate),.75);
 await lab.getByText('Check transcript').click();
 if(id==='ru')assert((await lab.locator('strong').first().innerText()).includes('́'));
 await lab.getByText('Review again').click();
 await lab.getByText('Listening hint').click();
 await lab.getByText('Check transcript').click();
 await lab.getByText('Continue with support').click();
 for(let i=0;i<3;i++){
  await lab.getByText('Check transcript').click();
  await lab.getByText('Continue with support').click();
 }
 await lab.getByText('Review selected clips').click();
 await lab.getByText('Review · Clip 1 of 1').waitFor();
 await lab.locator('select').first().selectOption('Words');
 await lab.locator('input').fill('zzzzxxxx');
 await lab.getByText('Clear search').click();
 await play.dblclick();await p.waitForTimeout(150);
 assert(await lab.locator('audio').evaluate(a=>a.paused));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
await lab.locator('select').first().selectOption('Conversations');
await lab.locator('audio').evaluate(a=>{window.ends=0;a.addEventListener('ended',()=>window.ends++)});await lab.getByText('Play twice').click();
await play.click();
await status.filter({hasText:'Your turn'}).waitFor();
await p.waitForFunction(()=>window.ends===2);
await status.filter({hasText:'Finished'}).waitFor();
await lab.locator('select').first().selectOption('Travel');if(process.env.KIT)await lab.locator('audio').evaluate(a=>{a.play=()=>{delete a.play;return Promise.reject(new Error('Simulated playback failure'))}});else await p.route('**/*.mp3',r=>r.abort());
await play.click();
await status.filter({hasText:'unavailable'}).waitFor();
await lab.getByText('Check transcript').click();
await lab.locator('strong').first().waitFor();
await p.unroute('**/*.mp3');
await play.click();
await p.locator('.listen-guide nav a').first().click();
await p.waitForURL(root+'/materiais-gratuitos');
await lab.waitFor({state:'detached'});
await p.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel(){}}})});
await load('/travel-phrasebook/spanish/airport');
assert.equal(await p.locator('[data-source=voice]').count(),0);
await p.locator('[data-source=recording]').first().waitFor();
await p.addInitScript(()=>{Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}});Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'es-ES'}],cancel(){},speak(m){window.spoken=m.text;m.onend()}}})});
await load('/travel-phrasebook/spanish/airport');
await p.locator('[data-source=voice]').first().click();
assert.match(await p.evaluate(()=>window.spoken),/doce A/);
assert.deepEqual(errors,[]);
console.log(width,ids,'playback, text, loop, failure, navigation, simulated device voice OK');
await ctx.close();
}
}finally{await browser.close()}
