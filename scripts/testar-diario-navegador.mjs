import {mock} from 'node:test';
import assert from 'node:assert/strict';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {createServer} from 'vite';
import {chromium} from 'playwright';
import express from 'express';
import {civil,isoDia} from '../src/lib/diario.ts';
if(!process.env.FIRESTORE_EMULATOR_HOST?.startsWith('127.0.0.1:'))throw Error('emulator only');
const projectId='demo-linvuu-regras';
const adm=initializeApp({projectId});
mock.module('../server/firebase-admin.ts',{namedExports:{firebaseAdmin:()=>adm,projetoFirebase:projectId}});
mock.module('../server/billing.ts',{namedExports:{usuario:async req=>req.headers.authorization?{uid:'qa'}:null}});
mock.module('../server/funil.ts',{namedExports:{registrarFunil:async()=>{}}});
const {registrarProgresso}=await import('../server/progresso.ts');
const app=express();
app.use(express.json());
registrarProgresso(app);
app.get('/',(_req,res)=>res.send('<html lang="en"><body></body></html>'));
app.get('/src/lib/firebase.ts',(_req,res)=>res.type('js').send("export const carregarAuth=async()=>({auth:{currentUser:{uid:'qa',getIdToken:async()=>'qa'}}})"));
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
app.use(vite.middlewares);
const server=app.listen(4781,'127.0.0.1');
const browser=await chromium.launch();
try{
const db=getFirestore(adm);
const hoje=civil('America/Sao_Paulo');
await db.doc('users/qa/progresso/diario').set({diasPraticados:Array.from({length:6},(_,i)=>isoDia(hoje-i-1))});
for(const mobile of [true,false]){
 const pg=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},timezoneId:'America/Sao_Paulo'});
 pg.on('pageerror',e=>console.log(e.message));
 await pg.goto('http://127.0.0.1:4781');
 const resposta=pg.waitForResponse(r=>r.url().endsWith('/api/progresso/diario'),{timeout:10000});
 await pg.evaluate(async celular=>{
  const p=await import('/src/lib/progresso.ts');
  const c=await import('/src/lib/aula/ciclosSalvo.ts');
  const d=await import('/src/lib/diarioConta.ts');
  if(celular){p.marcarDia('ru',1,true);c.gravarSalvoCiclos('ru:1:S1',{pos:4,ex:{},voc:{}})}
  p.definirUsuarioProgresso('qa');
  d.conectarDiario('qa');
 },mobile);
 const r=await resposta;
 assert.equal(r.status(),200);
 assert.deepEqual((await r.json()).marcosAlcancados,[7]);
 await pg.waitForFunction(()=>localStorage.getItem('linvuu:ritmo:v1:uid:qa:melhor')==='7');
 assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('linvuu:ciclos:v1:uid:qa:ru:1:S1')).pos),4);
 console.log(mobile?'mobile':'desktop','OK 7 dias, bloco 4');
 await pg.close();
}
}finally{await browser.close();server.close();await vite.close();await getFirestore(adm).terminate()}
