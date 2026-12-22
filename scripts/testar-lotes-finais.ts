import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {verbetes,verbeteDaRota} from '../src/lib/verbetes.ts';
import {diaCivil,ritmo,registrarPratica} from '../src/lib/ritmo.ts';
import {trocarUsuarioProgresso} from '../src/lib/usuarioProgresso.ts';

assert.equal(new Set(verbetes.map(v=>v.rota)).size,50);
for(const v of verbetes){
  const normal=(s:string)=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
  const g=JSON.parse(readFileSync('content/glossario/'+v.id+'.json','utf8'));
  assert.ok(g.groups.some((x:{cat:string;words:string[][]})=>x.cat===v.grupo&&x.words.some(([w,t])=>w===v.palavra&&t===v.tr)));
  assert.ok(statSync('public'+v.audio).size>500);
  assert.ok(v.f1!==v.f2&&v.t1!==v.t2&&v.dica.length>20);
  assert.ok(normal(v.f1).includes(normal(v.palavra)),v.f1);
  const d=JSON.parse(readFileSync('content/idiomas/'+v.id+'/dia-'+String(v.dia).padStart(3,'0')+'.json','utf8'));
  assert.ok(normal(JSON.stringify(d.sessao)).match(/[\p{L}]+/gu)?.includes(normal(v.palavra)),v.rota);
  assert.equal(verbeteDaRota(v.rota,!v.en),undefined);
  const xml=readFileSync('content/sitemaps/'+(v.en?'com':'br')+'.xml','utf8');
  assert.ok(xml.includes(v.rota+'</loc>'));
}
assert.equal(diaCivil(new Date(2026,0,1,0,1))-diaCivil(new Date(2025,11,31,23,59)),1);
assert.deepEqual(ritmo([1,2,3,3,9],5),{atual:0,melhor:3,pausa:2});
for(const n of [7,30,90]){
  const dias=Array.from({length:n},(_,i)=>i);
  assert.equal(ritmo(dias,n).atual,n);
  assert.equal(ritmo(dias,n+1).atual,0);
}
const dados=new Map<string,string>();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>dados.get(k),setItem:(k:string,v:string)=>dados.set(k,v)}});
trocarUsuarioProgresso('a');registrarPratica();registrarPratica();
assert.equal(ritmo().atual,1);
trocarUsuarioProgresso('b');assert.equal(ritmo().atual,0);
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('blocked')}});
registrarPratica();assert.equal(ritmo().atual,0);
console.log('50 verbetes, traduções, áudios, aulas, domínios, dias civis, marcos e contas conferidos.');
