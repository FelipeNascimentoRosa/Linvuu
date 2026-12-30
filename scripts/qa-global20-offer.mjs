// QA_PORT=4399 node scripts/qa-global20.mjs  |  LIVE=1 node scripts/qa-global20.mjs
import assert from 'node:assert/strict';
import http from 'node:http';

import { chromium } from 'playwright';

const live = process.env.LIVE === '1';
const browser = await chromium.launch();
const failures = [];
async function proxy(route) {
  const req = route.request();
  const u = new URL(req.url());
  if (req.method() !== 'GET' || !['linvuu.com','linvuu.com.br'].includes(u.hostname)) return route.abort();
  if (live) return route.continue();
  try {
    const response = await new Promise((resolve,reject) => {
      http.get({host:'127.0.0.1', port:Number(process.env.QA_PORT || 4399),
        path:u.pathname+u.search, headers:{host:u.hostname,'x-forwarded-proto':'https'}},resolve)
        .on('error',reject);
    });
    const chunks = [];
    for await (const chunk of response) chunks.push(chunk);
    await route.fulfill({status:response.statusCode, contentType:response.headers['content-type'],
      headers:response.headers.location ? {location:response.headers.location} : {},
      body:Buffer.concat(chunks)});
  } catch { await route.abort().catch(()=>{}); }
}

const targets=[
{"url":"https://linvuu.com/gramatica/ru/cyrillic-letters-that-look-english","cta":"See plans for Russian lesson 4, session 2 (subscription)","language":"Russian"},
{"url":"https://linvuu.com/gramatica/ru/russian-accusative-animate-inanimate","cta":"See plans for Russian lesson 14, session 1 (subscription)","language":"Russian"},
{"url":"https://linvuu.com/gramatica/de/zum-bahnhof-vs-am-bahnhof","cta":"See plans for German lesson 28, session 2 (subscription)","language":"German"},
{"url":"https://linvuu.com/gramatica/de/gestern-perfekt-word-order","cta":"See plans for German lesson 23, session 1 (subscription)","language":"German"},
{"url":"https://linvuu.com/gramatica/fr/du-cafe-vs-un-cafe","cta":"See plans for French lesson 9, session 1 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/fr/pas-de-vs-pas-du","cta":"See plans for French lesson 4, session 2 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/es/lo-la-se-lo-se-la","cta":"See plans for Spanish lesson 25, session 2 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/es/preterite-vs-imperfect","cta":"See plans for Spanish lesson 22, session 1 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/br/tem-vs-ha-there-is","cta":"See plans for Lesson 5, session 3 (subscription)","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/gramatica/br/saber-vs-conhecer","cta":"Brazilian Portuguese lesson 12, session 3 (subscription)","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/gramatica/br/estar-gerund-vs-a-infinitive","cta":"See plans for Lesson 17, session 2 (subscription)","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/gramatica/es/saber-vs-conocer","cta":"See plans for Spanish lesson 12, session 3 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/es/ser-vs-estar-meaning","cta":"See plans for Spanish lesson 10, session 3 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/es/gustar-me-gusta-vs-me-gustan","cta":"See plans for Spanish lesson 16, session 1 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/es/por-vs-para-in-spanish","cta":"See plans for Spanish lesson 31, session 2 (subscription)","language":"Spanish"},
{"url":"https://linvuu.com/gramatica/fr/depuis-vs-pendant","cta":"See plans for French lesson 23, session 1 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/fr/cest-vs-il-est","cta":"See plans for French lesson 5, session 3 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/fr/avoir-vs-etre-passe-compose","cta":"See plans for French lesson 16, session 3 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/fr/y-vs-en-pronouns","cta":"See plans for French lesson 14, session 2 (subscription)","language":"French"},
{"url":"https://linvuu.com/gramatica/de/accusative-vs-dative-in","cta":"See plans for German lesson 29, session 2 (subscription)","language":"German"},
{"url":"https://linvuu.com/gramatica/de/nicht-vs-kein","cta":"See plans for German lesson 14, session 2 (subscription)","language":"German"},
{"url":"https://linvuu.com/gramatica/de/weil-vs-denn-word-order","cta":"See plans for German lesson 36, session 1 (subscription)","language":"German"},
{"url":"https://linvuu.com/gramatica/ru/v-shkolu-vs-v-shkole","cta":"See plans for Russian lesson 16, session 3 (subscription)","language":"Russian"},
{"url":"https://linvuu.com/gramatica/ru/u-menya-yest-vs-net","cta":"See plans for Russian lesson 7, session 3 (subscription)","language":"Russian"},
{"url":"https://linvuu.com/gramatica/ru/idti-vs-khodit-russian-motion","cta":"See plans for Russian lesson 24, session 2 (subscription)","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/airport","cta":"See plans for Brazilian Portuguese lesson 34 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/passport-control","cta":"See plans for Brazilian Portuguese lesson 34 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook","cta":"See plans for Brazilian Portuguese lesson 7 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/hotel","cta":"See plans for Brazilian Portuguese lesson 34 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/public-transport","cta":"See plans for Brazilian Portuguese lesson 11 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/pharmacy","cta":"See plans for Brazilian Portuguese lesson 33 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/restaurant","cta":"See plans for Brazilian Portuguese lesson 8 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/directions","cta":"See plans for Brazilian Portuguese lesson 11 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/shopping","cta":"See plans for Brazilian Portuguese lesson 15 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/returns","cta":"See plans for Brazilian Portuguese lesson 23 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/brazilian-portuguese/lost-property","cta":"See plans for Brazilian Portuguese lesson 19 · subscription","language":"Brazilian Portuguese"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/airport","cta":"See plans for Spanish lesson 34 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/hotel","cta":"See plans for Spanish lesson 34 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/passport-control","cta":"See plans for Spanish lesson 34 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/pharmacy","cta":"See plans for Spanish lesson 33 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/public-transport","cta":"See plans for Spanish lesson 34 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/restaurant","cta":"See plans for Spanish lesson 8 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/directions","cta":"See plans for Spanish lesson 11 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/returns","cta":"See plans for Spanish lesson 24 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/lost-property","cta":"See plans for Spanish lesson 17 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/spanish/shopping","cta":"See plans for Spanish lesson 15 · subscription","language":"Spanish"},
{"url":"https://linvuu.com/travel-phrasebook/french/airport","cta":"See plans for French lesson 27 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/passport-control","cta":"See plans for French lesson 27 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/hotel","cta":"See plans for French lesson 27 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/pharmacy","cta":"See plans for French lesson 26 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/public-transport","cta":"See plans for French lesson 27 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/restaurant","cta":"See plans for French lesson 9 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/directions","cta":"See plans for French lesson 8 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/shopping","cta":"See plans for French lesson 12 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/returns","cta":"See plans for French lesson 14 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/french/lost-property","cta":"See plans for French lesson 15 · subscription","language":"French"},
{"url":"https://linvuu.com/travel-phrasebook/german/airport","cta":"See plans for German lesson 19 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/passport-control","cta":"See plans for German lesson 19 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/hotel","cta":"See plans for German lesson 19 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/pharmacy","cta":"See plans for German lesson 43 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/public-transport","cta":"See plans for German lesson 19 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/restaurant","cta":"See plans for German lesson 7 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/directions","cta":"See plans for German lesson 9 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/shopping","cta":"See plans for German lesson 15 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/returns","cta":"See plans for German lesson 14 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/german/lost-property","cta":"See plans for German lesson 21 · subscription","language":"German"},
{"url":"https://linvuu.com/travel-phrasebook/russian/airport","cta":"See plans for Russian lesson 38 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/passport-control","cta":"See plans for Russian lesson 38 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/hotel","cta":"See plans for Russian lesson 38 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/pharmacy","cta":"See plans for Russian lesson 34 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/public-transport","cta":"See plans for Russian lesson 38 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/restaurant","cta":"See plans for Russian lesson 20 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/directions","cta":"See plans for Russian lesson 39 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/shopping","cta":"See plans for Russian lesson 37 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/returns","cta":"See plans for Russian lesson 25 · subscription","language":"Russian"},
{"url":"https://linvuu.com/travel-phrasebook/russian/lost-property","cta":"See plans for Russian lesson 19 · subscription","language":"Russian"}
];
let ok=0;
async function worker(){
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 p.setDefaultTimeout(8500);
 await p.route('**/*',proxy);
 while(targets.length){
 const {url,cta,language}=targets.shift();
 try{
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>history.state?.idx!=null);
 const link=p.getByRole('link',{name:cta,exact:true}).first();
 const href=await link.getAttribute('href');
 assert.ok(href.startsWith('/assinatura#practice/'),href);
 await link.press('Enter');
 const offer=p.locator('[data-offer-context]').first();
 const [,lesson,session='1']=cta.match(/lesson (\d+)(?:, session (\d+))?/i);
 async function verify(){
 await offer.waitFor();
 const text=await offer.innerText();
 assert.ok(text.includes(language)&&text.includes('Lesson '+lesson+', session '+session),text);
 }
 await verify();
 if(ok%10===0){
 await p.reload({waitUntil:'domcontentloaded'});await verify();
 await p.goto('about:blank');await p.goto(new URL(href,url).href,{waitUntil:'domcontentloaded'});await verify();
 }
 await p.locator('[data-practice-return]').first().press('Enter');
 await p.waitForURL(url);
 ok++;
 }catch(e){failures.push([url,e.message.slice(0,160)]);console.log(failures.at(-1));if(failures.length>=6)break}
 }
 await p.close();
}
async function switchLanguage(){
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 await p.route('**/*',proxy);
 await p.goto('https://linvuu.com/travel-phrasebook',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>history.state?.idx!=null);
 const fields=p.locator('#everyday select');
 for(const [id,label,index] of [['de','German','11'],['ru','Russian','13'],['es','Spanish','2'],['br','Brazilian Portuguese','14'],['fr','French','12']]){
 await fields.first().selectOption(id);
 await fields.last().selectOption(index);
 const link=p.locator('#everyday a[href^="/assinatura#practice/"]');
 await link.first().press('Enter');
 await p.locator('[data-offer-context]').filter({hasText:label}).waitFor({timeout:9000});
 await p.reload({waitUntil:'domcontentloaded'});
 await p.locator('[data-practice-return]').first().press('Enter');
 await p.waitForFunction(([id,index])=>{const f=document.querySelectorAll('#everyday select');return f[0]?.value===id&&f[1]?.value===index},[id,index],{timeout:8000});
 }
 await p.goto('https://linvuu.com/assinatura',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>history.state?.idx!=null);
 assert.equal(await p.locator('[data-offer-context]').count(),0);
 await p.close();console.log('Five language and scene changes OK');
}
try{await switchLanguage();await Promise.all(Array.from({length:live?2:3},worker))}finally{await browser.close()}
console.log(ok,'of 76');assert.equal(ok,76);
