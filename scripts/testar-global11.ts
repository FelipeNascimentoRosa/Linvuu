import assert from 'node:assert/strict';
import {catalog,findResources} from '../src/lib/globalSearch';
import {questions} from '../src/lib/englishQuestions';
import {routes,topics} from '../src/lib/libraryIntents';
import {travelLanguages} from '../src/lib/travel';

assert.equal(new Set(catalog.map(r=>r.path)).size,catalog.length);
assert.deepEqual(Object.keys(topics).sort(),questions.map(q=>q.path.split('/').pop()!).sort());
for(const {id,name} of travelLanguages){
 const route=routes[id];
 for(const [query,ending] of [
 ['I missed the train','/public-transport'],['order food','/restaurant'],
 ['how do I ask for directions','/directions'],['pronunciation','/beginner-listening-practice'],
 ['grammar','/gramatica/'+id],['200 words','/200-most-common-words']
 ]){
  const hit=findResources(query+' in '+name,'','')[0];
  assert(hit?.id===id&&hit.path.endsWith(ending),query+' '+name+' '+hit?.path);
 }
 for(const [phrase,end] of [[route[2],route[0]],[route[7],'beginner-listening-practice'],[route[9],'public-transport']]){
  assert(findResources(phrase,id,'').some(x=>x.path.endsWith(end)),phrase);
 }
}
for(const [q,path] of [
 ['what does a gente mean','a-gente-vs-nos'],['what does la mean in Spanish','es/200-most-common-words'],
 ['what does pas mean in French','fr/200-most-common-words'],['where does the verb go in German','gestern-perfekt-word-order'],
 ['how do I introduce myself in Russian','ty-vs-vy-and-menya-zovut'],['школе','v-shkolu-vs-v-shkole'],
 ['how to pronounce pão in Portuguese','glossario/br/pao'],['can I pay by card in German','german/shopping'],
 ['what is the difference between ser and estar in Spanish','ser-vs-estar-meaning'],
 ['Russian grammar','gramatica/ru'],['what does что mean','ru/200-most-common-words']
])assert(findResources(q,'','')[0]?.path.endsWith(path),q);
assert.equal(findResources('Russian grammar','es','').length,0);
assert.equal(findResources('!!','','').length,0);
console.log('Language, intent, accent handling and destination coverage OK');
