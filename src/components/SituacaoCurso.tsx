import {sceneCast} from '../lib/sceneCast';
import {falar} from '../lib/audio';
import { precosDo } from '../config/planos';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import { situacoes, primeiroPasso, firstStep } from '../lib/situacoes';
import './situacao-curso.css';

function Listen({text,id}:{text:string,id:string}){
  const current=useRef<AbortController|null>(null);
  const [status,set]=useState('');
  useEffect(()=>()=>current.current?.abort(),[]);
  async function play(){
    if(current.current){current.current.abort();current.current=null;set('');return}
    const controller=new AbortController();
    current.current=controller;
    set('Loading…');
    const result=await falar(text,id,source=>set(source==='gravacao'?'Playing':'Device voice'),controller.signal).catch(()=>'erro');
    if(controller.signal.aborted)return;
    current.current=null;
    set(result==='erro'?'Audio unavailable. Read the reply above.':'');
  }
  return <><button type="button" onClick={play}>{current.current?'Stop':'Listen to the reply'}</button><span aria-live="polite"> {status}</span></>;
}

type Props = {destaque?:boolean; id:string; nome:string; idiomas?:{id:string;nome:string}[]; escolher?:(id:string)=>void};

export function SituacaoCurso({destaque,id,nome,idiomas,escolher}:Props) {
  const en = LOCALE.codigo === 'en';
  const preco = precosDo(en ? 'en' : 'pt-BR').mensal;
  const [indice, mudar] = useState(0);
  const [resposta, responder] = useState('');
  const [hint,showHint] = useState(false);
  const cast=destaque?sceneCast[id]?.[indice]:undefined;
  const lista = situacoes[id];
  if (!lista || (en ? id==='it'||id==='en' : id==='br')) return null;
  const cena = lista[indice];
  const texto = en && cena.english ? cena.english : cena.local;
  const acertou = resposta===cena.yes;
  const expression=acertou?'-smile':resposta||hint?'-hint':'';
  const alternativas = (id.charCodeAt(0)+indice)%2 ? [cena.no,cena.yes] : [cena.yes,cena.no];
  const lang = id==='br'?'pt-BR':id;
  const oferta = <>
      <p><b>{en?'Lessons 1 and 2 are free.':'Aulas 1 e 2 grátis.'}</b> {en?firstStep[id]:primeiroPasso[id]}</p>
      <p>{cena.lesson>2 ? (en?'With a subscription, explore this topic in lesson ':'Na assinatura, pratique esse tema na aula ')+cena.lesson+'.' : (en?'Try this topic in your first lesson.':'Experimente esse tema já na primeira aula.')}</p>
      <p className="lv-cena-preco"><b>{en?preco+'/month':preco+'/mês'}</b> {en?'for all five languages. Renews monthly. Cancel anytime.':'pelos seis idiomas. Renovação mensal. Cancele quando quiser.'}</p>
  </>;
  return <section className="lv-cena" style={destaque ? {marginBlock:'1rem',fontFamily:'var(--font-body)',gap:'1rem'} : undefined} id="sua-vez" aria-labelledby="lv-cena-title">
    <div className="lv-cena-intro">
      {destaque ? <h2 id="lv-cena-title" style={{font:'inherit',fontWeight:700,margin:0}}>Pick a scene and try a reply</h2> : <>{idiomas && escolher ? <label>{en?'Language':'Idioma'}
        <select value={id} onChange={e=>escolher(e.target.value)}>{idiomas.map(i=><option key={i.id} value={i.id}>{i.nome}</option>)}</select>
      </label> : <strong>{nome}</strong>}
      <h2 id="lv-cena-title">{en?'Where will you use it?':'Onde você quer usar o idioma?'}</h2></>}
      <div className="lv-cena-escolhas" role="group" aria-labelledby="lv-cena-title">
        {lista.map((item,i)=><button type="button" key={i} aria-pressed={i===indice} onClick={event=>{
          if(i===indice)return;
          mudar(i);
          responder('');
          showHint(false);
          if(destaque && event.currentTarget.getBoundingClientRect().top<80){
            event.currentTarget.scrollIntoView({block:'start',behavior:'instant'});
          }
        }} style={destaque?{scrollMarginTop:'6rem'}:undefined}>{en && item.english ? item.english.label : item.local.label}</button>)}
      </div>
      {destaque ? cast && <img src={`/scenes/${cast.art}${expression}.svg`} width="480" height="360" alt={cast.alt} style={{width:'min(100%,clamp(216px,33vw,480px))',height:'auto',borderRadius:'1.25rem',marginInline:'auto',display:'block'}} /> : oferta}
    </div>
    <div className="lv-cena-pratica" key={indice} style={destaque ? {background:'var(--piloto-verde)'} : undefined}>
      {cast ? <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
        <small>{nome} · {texto.label}</small>
        <button type="button" style={{width:'auto',minHeight:44,margin:0,fontSize:'1rem',flexShrink:0}}
          aria-expanded={hint} onClick={()=>showHint(!hint)}>{hint?'Hide hint':'Hint'}</button>
      </div> : <small>{en?'Try a real situation':'Sua vez de responder'}</small>}
      <h3 id="lv-cena-pergunta" style={destaque ? {fontFamily:'var(--font-display-cirilico)',marginTop:'.5rem'} : undefined}>{texto.scene}</h3>
      <div role="group" aria-labelledby="lv-cena-pergunta">
        {alternativas.map((op,i)=><button type="button" lang={lang} key={op} aria-pressed={op===resposta} disabled={acertou && op!==resposta} onClick={()=>{showHint(false);responder(op)}}><span aria-hidden="true">{op===resposta?(acertou?'✓':'×'):String.fromCharCode(65+i)}</span>{op}</button>)}
      </div>
      <div role="status">
        {cast&&hint&&<p>{cast.hint}</p>}
        {cast&&acertou&&<p style={{borderLeft:'3px solid var(--piloto-menta)',paddingLeft:'1rem'}}><strong lang={lang}>{cast.reply}</strong><br/>{cast.meaning}</p>}
        {resposta && <p><b>{acertou?(en?'That works!':'Acertou!'):(en?'Try again.':'Tente outra vez.')}</b> {texto.feedback}</p>}</div>
      {acertou && <details><summary>{destaque && 'Your turn. '}{texto.next} <u>{en?'Check your answer':'Conferir'}</u></summary><strong lang={lang}>{cena.model}</strong>{destaque && <Listen text={cena.model} id={id}/>}</details>}
      <div className="lv-cena-acoes">
        <Link to={'/curso/'+id+'/dia/1'} data-cta="cena_aula">{en?'Start lesson 1 free':'Fazer a aula 1 grátis'} →</Link>
        <Link to="/assinatura" state={en?{practice:"/curso/"+id, lessonDay:(cena.lesson-1)*4+1}:undefined} data-cta="cena_planos">{en?'See plans':'Ver planos'}</Link>
      </div>
    </div>
    {destaque && <div style={{gridColumn:'1 / -1'}}>{oferta}</div>}
  </section>;
}
