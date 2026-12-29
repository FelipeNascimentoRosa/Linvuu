import assert from 'node:assert/strict';
import {dialogue} from '../src/lib/conversations';
import {daily,corrections,twists,relatedLesson} from '../src/lib/conversationPlan';
import {travelLanguages,stops} from '../src/lib/travel';
import {findResources} from '../src/lib/globalSearch';

const size=stops.length+daily.length;
assert.equal(size,15);
for(const list of [corrections,twists,dialogue.en])assert.equal(list.length,size);
for(const {id,name} of travelLanguages){
 assert.equal(dialogue[id].length,size);
 for(const [i,row] of dialogue[id].entries()){
  assert.equal(new Set(row).size,6);
  assert.ok(row.every(x=>x.trim().length>0));
  assert(relatedLesson(id,i)>2);
  if(i<10)continue;
  const term=['family dinner','remote work','reschedule appointment','rent heating','study deadline'][i-10];
  const hit=findResources(term+' in '+name,'','Dialogue')[0];
  assert.equal(hit?.scene,i,term+' '+name);
  assert.equal(hit.id,id);
 }
}
console.log('75 exchanges, distinct paths, 25 everyday search matches and lesson destinations OK');
