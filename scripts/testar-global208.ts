import assert from 'node:assert/strict';
import {entryChannel} from '../src/lib/journeyOrigin';
import {measureGlobal208} from './global208-report';

assert.equal(entryChannel('https://www.google.co.uk/search?q=private'),'google');
assert.equal(entryChannel('https://search.brave.com/search?q=private'),'other_search');
assert.equal(entryChannel('https://l.instagram.com/'),'social');
assert.equal(entryChannel('https://mygoogle.com/'),'external');
assert.equal(entryChannel('https://google.com.attacker.invalid/'),'external');
assert.equal(entryChannel('https://linvuu.com.br/curso/ru'),'linvuu');
assert.equal(entryChannel('mailto:private@example.com'),'direct_or_unknown');
assert.equal(entryChannel(''),'direct_or_unknown');

const domain={domain:'linvuu.com',platform:'web',environment:'production'};
function row(id:string,event:string,timestamp:string,props:Record<string,unknown>={}){
 return {distinct_id:id,event,timestamp,properties:{...domain,...props}};
}
const events=[
 row('a','page_viewed','2027-01-01T00:00:00Z',{page:'home',entry_channel:'google'}),
 row('a','page_viewed','2027-01-01T00:01:00Z',{page:'home'}),
 row('a','guide_attempt','2027-01-01T00:01:01Z',{page:'home'}),
 row('a','lesson_started','2027-01-01T00:02:00Z',{study_language:'fr',lesson:1}),
 row('a','cta_clicked','2027-01-01T00:03:00Z',{study_language:'fr',lesson:1,cta:'reply_first_attempt'}),
 row('a','view_pricing','2027-01-01T00:04:00Z',{page:'home'}),
 row('a','page_viewed','2027-01-01T00:04:10Z',{page:'plans'}),
 row('a','view_pricing','2027-01-01T00:04:30Z',{page:'plans'}),
 row('a','checkout_started','2027-01-01T00:06:00Z',{billing_plan:'anual'}),
 row('a','purchase_verified_client','2027-01-01T00:07:00Z',{billing_plan:'anual',currency:'USD',value:149}),
 row('a','purchase_completed','2027-01-01T00:08:00Z',{billing_plan:'anual',currency:'USD',value:149}),
 row('a','purchase_completed','2027-01-01T00:08:00Z',{billing_plan:'anual',currency:'USD',value:149}),
 row('a','lesson_started','2027-01-02T00:02:00Z',{study_language:'ru',lesson:2}),
 row('b','page_viewed','2027-01-02T00:00:00Z',{page:'listening',study_language:'ru'}),
 row('b','lesson_started','2027-01-02T05:05:00Z',{study_language:'ru',lesson:3}),
 row('b','page_viewed','2027-01-03T07:06:00Z',{page:'lesson',study_language:'ru'}),
 row('b','lesson_started','2027-01-03T07:06:00Z',{study_language:'ru',lesson:4}),
 row('b','purchase_completed','2027-01-02T00:01:00Z',{billing_plan:'mensal',currency:'USD',value:19.99}),
 row('b','checkout_started','2027-01-02T00:02:00Z',{billing_plan:'mensal'}),
 row('c','page_viewed','2027-01-02T00:00:00Z',{page:'home',environment:'test'}),
 row('d','page_viewed','2027-01-02T00:00:00Z',{page:'home',domain:'linvuu.com.br'}),
 row('e','page_viewed','2027-01-01T00:00:00Z',{page:'home',platform:'android'}),
 row('f','page_viewed','2027-01-03T00:00:00Z',{page:'home'}),
];
const times=['2027-01-01','2027-01-03','2027-01-10'].map(Date.parse);
assert.throws(()=>measureGlobal208(events,times[0],times[1],times[2]-1));
const result=measureGlobal208(events.reverse(),times[0],times[1],times[2]);
assert.deepEqual(result.total,{entries:2,homeAttempts:1,lessonStarts:2,lessonOneStarts:1,firstReplies:1,studyReturns:1,pricingViews:1,checkouts:2,confirmedBuyers:1,entryToLesson:1,firstLessonToReply:1,lessonToReturn:.5,entryToCheckout:1,checkoutToConfirmed:.5});
assert.equal(result.byEntry[0].channel,'google');
assert.equal(result.byEntry[1].channel,'unobserved');
assert.equal(measureGlobal208([],times[0],times[1],times[2]).total.entryToLesson,null);
console.log('GLOBAL-20.8: origem agregada, coorte completa, retorno, compra confirmada, duplicatas e testes excluídos.');
