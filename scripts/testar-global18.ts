import assert from 'node:assert/strict';
import {referringPractice,practicePath,recallPractice,rememberPractice} from '../src/lib/practiceReturn';
const values=new Map<string,string>();
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
 getItem:(k:string)=>values.get(k),setItem:(k:string,v:string)=>values.set(k,v),removeItem:(k:string)=>values.delete(k)
}});
for(const id of ['br','fr','ru','es','de']){
 for(const path of ['/curso/'+id,'/curso/'+id+'/dia/9','/gramatica/'+id+'/beginner-listening-practice']){
 rememberPractice(path);assert.deepEqual(recallPractice(),{path,id});
 }
}
for(const path of ['//host','https://example.org','/curso/en','/curso/ru/dia/0','/curso/br?token=a','/curso/ru/../conta','/gramatica/de/foo#private']){
 assert.equal(practicePath(path),undefined);
}
const k=[...values.keys()][0];
values.set(k,JSON.stringify({at:Date.now()-7200001,path:'/curso/de'}));
assert.equal(recallPractice(),undefined);
values.set(k,'{');assert.equal(recallPractice(),undefined);
Object.defineProperty(globalThis,'sessionStorage',{get(){throw Error('blocked')}});
rememberPractice('/curso/br');assert.equal(recallPractice(),undefined);
console.log('15 paths, invalid routes, expiry and unavailable storage OK');

const origin='https://linvuu.com';
assert.equal(referringPractice(origin+'/curso/de?x=private#fragment',origin)?.path,'/curso/de');
assert.equal(referringPractice('https://other.example/curso/de',origin),undefined);
assert.equal(referringPractice('',origin),undefined);

import {offerFragment} from '../src/lib/practiceReturn';
const travel='/travel-phrasebook/russian/airport';
assert.deepEqual(offerFragment('#practice/ru/149'+travel),{path:travel,id:'ru',day:149});
for(const hash of ['#practice/es/1'+travel,'#practice/ru/1//host','#practice/ru/0/curso/ru','#practice/de/3/gramatica/fr'])assert.equal(offerFragment(hash),undefined);
