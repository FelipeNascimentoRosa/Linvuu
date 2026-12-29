import {day,noteKey,due,readNote} from '../src/lib/aula/replyReview.ts';
import assert from 'node:assert/strict';
import {measure} from './global16-cohort.mjs';
const first=Date.parse('2026-03-08T01:30:00-05:00');
const a=noteKey('br','A');
const device1=new Map(),device2=new Map();
for(const device of [device1,device2]){
 globalThis.localStorage={getItem:k=>device.get(k)};
 assert.equal(readNote(a),null);
 if(device===device1){
 device.set(a,JSON.stringify({at:first,rating:'help',scene:1}));
 for(const k of [noteKey('br',null),noteKey('br','B'),noteKey('ru','A')])assert.equal(readNote(k),null);
 assert.equal(due(readNote(a),first+day),0);
 assert.equal(due({...readNote(a),rating:'solo'},first+day),2*day);
 }
}
device2.set(a,'{');assert.equal(readNote(a),null);
assert.equal(device1.size,1);
const rows=[{first,reviews:[{at:first+day,rating:'help'},{at:first+7*day,rating:'solo'}]},{first:first+7*day,reviews:[]}];
assert.equal(measure(rows,first+8*day-1).D7.share,null);
assert.deepEqual(measure(rows,first+8*day),{D1:{yes:1,total:1,share:1},D7:{yes:1,total:1,share:1},selfReportedIndependent:{yes:1,total:2,share:0.5}});
console.log('Profiles, devices, elapsed time, mature windows OK');
