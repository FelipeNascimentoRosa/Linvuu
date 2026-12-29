import assert from 'node:assert/strict';
import {openings,compareReply} from '../src/lib/aula/firstReply';
import clips from '../src/lib/listeningClips.json';
assert.deepEqual(Object.keys(openings).sort(),['br','de','es','fr','ru']);
let count=0;
for(const [id,{clip,steps}] of Object.entries(openings)){
 const line=clips[id as keyof typeof clips][clip].lines[1];
 assert.equal(compareReply(steps[0],line).kind,'match',line);
 assert.equal(steps.length,3);
 for(const t of steps){
 for(const x of t.examples){assert.equal(compareReply(t,x).kind,'match',x);count++}
 for(const x of t.latin??[])assert.equal(compareReply(t,x).kind,'latin',x);
 for(const [x] of t.traps)assert.equal(compareReply(t,x).kind,'hint',x);
 assert.equal(compareReply(t,'...').kind,'empty');
 assert.equal(compareReply(t,'another reply').kind,'open');
 }
}
console.log('15 situations OK',count,'examples');
