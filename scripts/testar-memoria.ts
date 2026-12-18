import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chaveMemoria, diaMs, lerFila, observar, responder, selecionar, type Marca, type Sinal} from '../src/lib/aula/memoria.ts';
import {pergunta} from '../src/lib/aula/desafiosMemoria.ts';
import {laboratorio} from '../src/lib/aula/laboratorio.ts';
import {PILOTOS_541} from '../src/lib/aula/piloto541.ts';
import {montarRoteiro} from '../src/lib/aula/roteiro.ts';
import type {SessaoAula} from '../src/lib/aulas.ts';

const agora = 1800000000000;
const pos:Sinal={dia:1,etapa:0,tipo:'abertura',item:0,confundiu:1};
const inicial=observar([],pos,agora);
assert.equal(observar(inicial,pos,agora+1),inicial);
assert.deepEqual(selecionar(inicial,{dia:1,etapa:1},agora),[]);
assert.equal(selecionar(inicial,{dia:1,etapa:2},agora).length,1);
assert.equal(selecionar(inicial,{dia:2,etapa:0},agora).length,1);
assert.equal(selecionar(inicial,pos,agora+180000).length,1);
let t=agora+180000;
let fila=inicial;
for(const dias of [1,3,7,21]){
  const antiga=fila[0];
  fila=responder(fila,antiga,'acerto',t);
  assert.equal(responder(fila,antiga,'acerto',t+1),fila);
  t+=dias*diaMs;
  assert.equal(selecionar(fila,{dia:5,etapa:7},t-1).length,0);
  assert.equal(selecionar(fila,pos,t).length,1);
}
assert.deepEqual(responder(fila,fila[0],'acerto',t),[]);
for(const r of ['erro','depois'] as const){
  const proxima=responder(fila,fila[0],r,t);
  assert.equal(proxima[0].nivel,r==='erro'?0:4);
  assert.equal(proxima[0].prazo,t+(r==='erro'?10:30)*60000);
  assert.deepEqual(selecionar(proxima,{dia:2,etapa:7},t+1),[]);
}
for(const valor of ['[null,{}]','null','[1]','invalido','{}'])assert.deepEqual(lerFila(valor,t),[]);
assert.deepEqual(lerFila(JSON.stringify(inicial),agora+121*diaMs),[]);
assert.deepEqual(lerFila(JSON.stringify([...inicial,...inicial]),agora),inicial);
const donos=[null,'aluno-A','aluno-B'];
const chaves=donos.flatMap(u=>['es','fr'].flatMap(c=>['en','pt'].map(e=>chaveMemoria(u,c,e))));
assert.equal(new Set(chaves).size,12);
let varias:Marca[]=[];
for(let i=0;i<75;i++)varias=observar(varias,{...pos,item:i},agora);
assert.equal(varias.length,64);
varias=observar(varias,{...pos,tipo:'escuta'},agora);
assert.equal(new Set(selecionar(varias,pos,t).map(m=>m.tipo)).size,2);
assert.equal(selecionar(varias,pos,t).length,3);
let total=0;
for(const par of Object.keys(PILOTOS_541)){
  const [idioma,exp]=par.split(':');
  const en=exp==='en';
  for(let dia=1;dia<=6;dia++){
    const verificar=(m:Marca,sessao?:SessaoAula)=>{
      for(const nivel of [0,1,2,3,4]){
        const q=pergunta({...m,nivel},idioma,en,sessao);
        assert(q,par+' '+JSON.stringify(m));
        assert(q.pedido && q.correta && q.opcoes.length>=2);
        assert.equal(q.opcoes.filter(x=>x===q.correta).length,1);
        if(m.tipo==='abertura'){
          assert(!q.opcoes.some(op=>op.includes('Water juice')));
          assert.equal(q.correta, nivel%2?PILOTOS_541[par].modelo:PILOTOS_541[par].resposta);
        }
        total++;
      }
    };
    if(dia===1)verificar(inicial[0]);
    const lab=laboratorio(idioma,dia,en);
    lab?.linhas.forEach((_,item)=>verificar({...inicial[0],dia,item,tipo:'lab'}));
    if(dia!==1 && !(idioma==='ru'&&[2,3].includes(dia)) && !(idioma==='de'&&dia===4))continue;
    const s:SessaoAula=JSON.parse(readFileSync('content/idiomas/'+idioma+(en&&idioma!=='br'?'/en':'')+'/dia-00'+dia+'.json','utf8')).sessao;
    montarRoteiro(s).forEach((e,etapa)=>{
      if(e.tipo==='escuta'&&dia===1&&e.itens.length>1)verificar({...inicial[0],dia,etapa,tipo:'escuta'},s);
      if(e.tipo==='bloco'&&e.bloco.tipo==='dialogo')verificar({...inicial[0],dia,etapa,tipo:'dialogo'},s);
    });
  }
}
console.log('Memória OK',total,'cenários de pergunta, 32 dias de agenda, isolamento e repetição.');
