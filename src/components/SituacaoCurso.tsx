import { precosDo } from '../config/planos';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import { situacoes, primeiroPasso, firstStep } from '../lib/situacoes';
import './situacao-curso.css';

type Props = {id:string; nome:string; idiomas?:{id:string;nome:string}[]; escolher?:(id:string)=>void};

export function SituacaoCurso({id,nome,idiomas,escolher}:Props) {
  const en = LOCALE.codigo === 'en';
  const preco = precosDo(en ? 'en' : 'pt-BR').mensal;
  const [indice, mudar] = useState(0);
  const [resposta, responder] = useState('');
  const lista = situacoes[id];
  if (!lista || (en ? id==='it'||id==='en' : id==='br')) return null;
  const cena = lista[indice];
  const texto = en && cena.english ? cena.english : cena.local;
  const acertou = resposta===cena.yes;
  const alternativas = (id.charCodeAt(0)+indice)%2 ? [cena.no,cena.yes] : [cena.yes,cena.no];
  const lang = id==='br'?'pt-BR':id;
  return <section className="lv-cena" id="sua-vez" aria-labelledby="lv-cena-title">
    <div className="lv-cena-intro">
      {idiomas && escolher ? <label>{en?'Language':'Idioma'}
        <select value={id} onChange={e=>escolher(e.target.value)}>{idiomas.map(i=><option key={i.id} value={i.id}>{i.nome}</option>)}</select>
      </label> : <strong>{nome}</strong>}
      <h2 id="lv-cena-title">{en?'Where will you use it?':'Onde você quer usar o idioma?'}</h2>
      <div className="lv-cena-escolhas" role="group" aria-labelledby="lv-cena-title">
        {lista.map((item,i)=><button type="button" key={i} aria-pressed={i===indice} onClick={()=>{if(i!==indice){mudar(i);responder('');}}}>{en && item.english ? item.english.label : item.local.label}</button>)}
      </div>
      <p><b>{en?'Lessons 1 and 2 are free.':'Aulas 1 e 2 grátis.'}</b> {en?firstStep[id]:primeiroPasso[id]}</p>
      <p>{cena.lesson>2 ? (en?'With a subscription, explore this topic in lesson ':'Na assinatura, pratique esse tema na aula ')+cena.lesson+'.' : (en?'Try this topic in your first lesson.':'Experimente esse tema já na primeira aula.')}</p>
      <p className="lv-cena-preco"><b>{en?preco+'/month':preco+'/mês'}</b> {en?'for all five languages. Renews monthly. Cancel anytime.':'pelos seis idiomas. Renovação mensal. Cancele quando quiser.'}</p>
    </div>
    <div className="lv-cena-pratica" key={indice}>
      <small>{en?'Try a real situation':'Sua vez de responder'}</small>
      <h3 id="lv-cena-pergunta">{texto.scene}</h3>
      <div role="group" aria-labelledby="lv-cena-pergunta">
        {alternativas.map((op,i)=><button type="button" lang={lang} key={op} aria-pressed={op===resposta} disabled={acertou && op!==resposta} onClick={()=>responder(op)}><span aria-hidden="true">{op===resposta?(acertou?'✓':'×'):String.fromCharCode(65+i)}</span>{op}</button>)}
      </div>
      <div role="status">{resposta && <p><b>{acertou?(en?'That works!':'Acertou!'):(en?'Try again.':'Tente outra vez.')}</b> {texto.feedback}</p>}</div>
      {acertou && <details><summary>{texto.next} <u>{en?'Check your answer':'Conferir'}</u></summary><strong lang={lang}>{cena.model}</strong></details>}
      <div className="lv-cena-acoes">
        <Link to={'/curso/'+id+'/dia/1'} data-cta="cena_aula">{en?'Start lesson 1 free':'Fazer a aula 1 grátis'} →</Link>
        <Link to="/assinatura" state={en?{practice:"/curso/"+id}:undefined} data-cta="cena_planos">{en?'See plans':'Ver planos'}</Link>
      </div>
    </div>
  </section>;
}
