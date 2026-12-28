import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {destinoSessao} from '../src/lib/destinoSessao';
import {precosDo,SESSOES_GRATIS} from '../src/config/planos';
import clips from '../src/lib/listeningClips.json';
const ids=['br','es','fr','de','ru'] as const;
for(const [i,id] of ids.entries()){
 const dir='content/idiomas/'+id+(id==='br'?'/':'/en/');
 const items=readdirSync(dir).filter(f=>/^dia-\d+.json$/.test(f)).map(f=>JSON.parse(readFileSync(dir+f,'utf8')));
 assert.equal(items.length,[248,248,248,288,312][i]);
 const b1=[153,153,153,185,197][i];
 assert.equal(items.find(x=>x.dia===b1)?.nivel,'b1');
 assert.equal(items.filter(x=>x.nivel==='b2').length,id==='de'?16:0);
 for(const day of [1,5]){
  const session=items.find(x=>x.dia===day);
  assert.match(session.objetivo,/30 min/);
  assert.equal(destinoSessao(id,day,false),'/curso/'+id+'/dia/'+day);
 }
 assert.equal(destinoSessao(id,b1,false),'/assinatura');
 assert.equal(destinoSessao(id,b1,true),'/curso/'+id+'/dia/'+b1);
 assert(readFileSync('public'+clips[id][1].audio[0]).length>1000);
}
assert.equal(SESSOES_GRATIS,8);
console.log('GLOBAL-05 · 5 courses, 1,344 sessions, guest and account routes OK',precosDo('en').mensal);
