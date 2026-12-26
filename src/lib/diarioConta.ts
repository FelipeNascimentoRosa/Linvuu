import { carregarAuth } from './firebase';
import { api } from './api';
import { analytics } from './analytics';
import { usuarioDoProgresso, marcarDia, diaConcluido } from './progresso';
import { sincronizarConta } from './progressoConta';
import { isoDia, sessaoValida, type Diario } from './diario';
import { EVENTO_RITMO, diaCivil } from './ritmo';

const idiomas=['ru','en','it','fr','de','es','br'];
const prefixo='linvuu:ciclos:v1:';
const historico='linvuu:ritmo:v1:';
const dominio=()=>location.hostname==='linvuu.com'?'linvuu.com':'linvuu.com.br';
function ler(k:string){
  try {return JSON.parse(localStorage.getItem(k)??'null')}catch{return null}
}
function datas(k:string):number[]{
  const v=ler(k);
  return Array.isArray(v)?v.filter(n=>Number.isInteger(n)&&n>=diaCivil()-399&&n<=diaCivil()+1):[];
}
function migrar(uid:string){
  const dono='uid:'+uid;
  let mudou=false;
  const chave='linvuu:dias-concluidos:v1';
  const livres=ler(chave);
  if(Array.isArray(livres)){
    const restantes=[];
    for(const k of livres){
      if(typeof k!=='string'||!/^(ru|en|it|fr|de|es|br):[1-8]$/.test(k)){restantes.push(k);continue}
      const [idioma,dia]=k.split(':');
      if(!diaConcluido(idioma,+dia))marcarDia(idioma,+dia,true,false);
      if(!diaConcluido(idioma,+dia)){restantes.push(k);continue}
      mudou=true;
      void sincronizarConta(idioma);
    }
    localStorage.setItem(chave,JSON.stringify(restantes));
  }
  for(const idioma of idiomas){

    for(let n=0;n<8;n++){
      const k=idioma+':'+(1+Math.floor(n/4))+':S'+(1+n%4);
      const b='linvuu:blocos:v1:', bloco=ler(b+k);
      if(Number.isInteger(bloco)&&bloco>0){
        const alvo=b+dono+':'+k;
        localStorage.setItem(alvo,String(Math.max(bloco,Number(ler(alvo)||0))));
        localStorage.removeItem(b+k);
        mudou=true;
      }
      const v=ler(prefixo+k), destino=prefixo+dono+':'+k;
      if(!Number.isInteger(v?.pos))continue;
      const antigo=ler(destino);
      if(!antigo||antigo.pos<v.pos)localStorage.setItem(destino,JSON.stringify(v));
      localStorage.removeItem(prefixo+k);
      mudou=true;
    }
  }
  const dias=datas(historico+'visitante');
  if(dias.length){
    localStorage.setItem(historico+dono,JSON.stringify([...new Set([...datas(historico+dono),...dias])]));
    localStorage.removeItem(historico+'visitante');
    mudou=true;
  }
  if(mudou)void analytics.capture('guest_progress_migrated',{domain:dominio()});
}

export function conectarDiario(uid:string){
  let vivo=true, timer:number, fila=Promise.resolve();
  const ativo=()=>vivo&&usuarioDoProgresso()===uid;
  const base=prefixo+'uid:'+uid+':', chave=historico+'uid:'+uid;
  async function enviar(){
    if(!ativo())return;
    const {auth}=await carregarAuth();
    const user=auth.currentUser;
    if(user?.uid!==uid)return;
    const token=await user.getIdToken();
    const posicoes:Record<string,number>={};
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      const b='linvuu:blocos:v1:uid:'+uid+':';
      if(k?.startsWith(b)&&sessaoValida.test(k.slice(b.length))){
        const bloco=ler(k);
        if(Number.isInteger(bloco)&&bloco>0&&bloco<=500)posicoes['bloco:'+k.slice(b.length)]=bloco;
      }
      if(!k?.startsWith(base)||!sessaoValida.test(k.slice(base.length)))continue;
      const pos=ler(k)?.pos;
      if(Number.isInteger(pos)&&pos>0&&pos<=500)posicoes[k.slice(base.length)]=pos;
    }
    const entradas=Object.entries(posicoes);
    for(let i=0;i<Math.max(1,entradas.length);i+=100){
      if(!ativo()||auth.currentUser?.uid!==uid)return;
      const dias=datas(chave).filter(n=>n<=diaCivil()).map(isoDia);
      const body=JSON.stringify({dias,fuso:Intl.DateTimeFormat().resolvedOptions().timeZone,posicoes:Object.fromEntries(entradas.slice(i,i+100))});
      const resp=await fetch(api('/api/progresso/diario'),{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body});
      if(!resp.ok)return;
      const d:Diario & {novosMarcos:number[]}=await resp.json();
      if(!ativo()||auth.currentUser?.uid!==uid)return;
      const unidos=[...new Set([...datas(chave),...d.diasPraticados.map(x=>Date.parse(x)/86400000)])].sort((a,b)=>a-b).slice(-400);
      localStorage.setItem(chave,JSON.stringify(unidos));
      localStorage.setItem(chave+':melhor',String(d.melhorSequencia));
      let avancou=false;
      const progresso='linvuu:progresso:v1:uid:'+uid;
      const sessoes=ler(progresso)??{};
      let alterado=false;
      for(const [k,pos] of Object.entries(d.posicoes)){
        if(k.startsWith('bloco:')&&sessaoValida.test(k.slice(6))){
          const id=k.slice(6);
          if(pos>(sessoes[id]?.bloco??0)){
            sessoes[id]={completa:false,em:'',...sessoes[id],bloco:pos};
            alterado=true;
          }
          continue;
        }
        const atual=ler(base+k);
        if(sessaoValida.test(k)&&pos>(atual?.pos??0)){avancou=true;localStorage.setItem(base+k,JSON.stringify({...atual,pos}))}
      }
      if(alterado)localStorage.setItem(progresso,JSON.stringify(sessoes));
      window.dispatchEvent(new Event(EVENTO_RITMO));
      if(avancou||alterado)window.dispatchEvent(new Event('linvuu:retomada'));
      for(const milestone of d.novosMarcos)void analytics.capture('streak_milestone_reached',{milestone,domain:dominio()});
    }
    void analytics.capture('cross_device_sync_completed',{domain:dominio()});
  }
  const iniciar=()=>{fila=fila.then(enviar).catch(()=>{})};
  const agendar=()=>{clearTimeout(timer);timer=window.setTimeout(iniciar,800)};
  try{migrar(uid)}catch{/* armazenamento bloqueado */}
  if(import.meta.env.VITE_ALVO!=='apk'){
    void import('./revisaoWeb/armazem').then(({armazemRevisao,sincronizarRevisao})=>{
      if(!ativo())return;
      for(const idioma of idiomas){
        if(armazemRevisao.adotarVisitante(idioma)){
          void sincronizarRevisao(idioma);
          void analytics.capture('guest_progress_migrated',{domain:dominio()});
        }
      }
    }).catch(()=>{});
  }
  iniciar();
  const eventos=['online','focus','linvuu:pratica-local'];
  eventos.forEach(e=>window.addEventListener(e,agendar));
  return ()=>{vivo=false;clearTimeout(timer);eventos.forEach(e=>window.removeEventListener(e,agendar))};
}
