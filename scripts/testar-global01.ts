import assert from 'node:assert/strict';
import {summarize} from './global01-report.ts';
import {trips} from '../src/lib/travel.ts';
import {questions} from '../src/lib/englishQuestions.ts';
import {listening} from '../src/lib/listening.ts';
import {pockets} from '../src/lib/pockets.ts';
import {rotaAnalytics,criarAnalytics} from '../src/lib/analytics.ts';
import {readFileSync} from 'node:fs';
for(const [family,items] of [['travel',trips],['grammar_guide',questions],['frequency',pockets],['listening',listening]] as const){
 for(const item of items){
  const props=rotaAnalytics(item.path);
  assert.equal(props?.page,family);
  assert.ok(props?.study_language);
  assert.doesNotMatch(JSON.stringify(props),/pharmacy|airport|passport|\//);
 }
}
for(const item of JSON.parse(readFileSync('content/gramatica-paginas/indice.json','utf8'))){
 if(item.idioma==='br')assert.equal(rotaAnalytics('/gramatica/br/'+item.slug)?.page,'grammar_guide');
}
for(const path of ['/travel-phrasebook/russian/private','/gramatica/ru/secret','/gramatica/br/xxx','/curso/ru?text=secret','constructor'])assert.equal(rotaAnalytics(path),null);
const d=86400000;
function ev(event:string,day:number,page='travel',id='a'){
 return {event,timestamp:new Date(day*d).toISOString(),distinct_id:id,properties:{domain:'linvuu.com',platform:'web',environment:'production',page,study_language:'ru',currency:'USD',billing_plan:'mensal',value:19}};
}
const rows=[ev('page_viewed',0),ev('page_viewed',0),ev('guide_attempt',0),ev('guide_model_opened',0),ev('lesson_started',.5,'lesson'),ev('page_viewed',1,'lesson'),ev('checkout_started',2,'plans'),ev('checkout_returned',2),ev('purchase_verified_client',2),ev('page_viewed',0,'travel','b'),ev('page_viewed',7,'travel','b'),ev('purchase_completed',2,'plans','b')];
assert.equal(summarize(rows,0,d,8*d)[0].buyers,0);
rows.push(ev('purchase_completed',3),ev('purchase_completed',3));
assert.deepEqual(summarize(rows.reverse(),0,d,8*d),[{family:'travel',language:'ru',entries:2,attempts:1,models:1,lessons:1,offers:0,checkouts:1,buyers:1,returns:1}]);
assert.throws(()=>summarize(rows,0,d,6*d));
const mem=new Map<string,string>();let blocked=false;
const client=criarAnalytics({token:'phc_'+'0'.repeat(15),host:'https://us.i.posthog.com',platform:'web',environment:'test',locale:'en',version:'web'},
 {getItem:k=>mem.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error();mem.set(k,v)},removeItem:k=>{if(blocked)throw Error();mem.delete(k)}},
 async()=>{throw Error('offline')});
client.choose('yes');mem.set('linvuu:demo-language:v1','ru');client.choose('no');assert(!mem.has('linvuu:demo-language:v1'));
client.choose('yes');blocked=true;client.choose('no');assert.equal(client.choice(),'no');
console.log('GLOBAL-01: rotas, minimização, coorte, confirmação e recusa OK');

