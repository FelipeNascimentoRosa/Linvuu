import {useState} from 'react';
import {openings} from '../lib/aula/firstReply';
import clips from '../lib/listeningClips.json';
import { Link } from 'react-router-dom';
import '../livros.css';
import { LOCALE } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { POR_QUE } from '../lib/porQue';
import { AcaoDaPagina } from '../components/AcaoDaPagina';

/** "Por que estudar na Linvuu?": gancho, quatro quadrados coloridos (o que se estuda quando é necessário), seis motivos curtos e um CTA. pt-BR no .com.br, EN no .com. */
export default function PorQue() {
  const x = POR_QUE[LOCALE.codigo];
  usePageTitle(x.seoTitulo ?? x.titulo, x.seoDescricao ?? x.descricao, ['pt-BR', 'en'], false);
  return (
    <div className="pagina lvr pq">
      <header className="lvr-topo">
        <h1 className="pagina-h1">{x.titulo}</h1>
        <p className="pq-gancho">{x.gancho}</p>
        <p className="lead pq-lead">{x.lead}</p>
        <AcaoDaPagina />
      </header>

      <section className="pq-bloco" aria-labelledby="pq-nec-t">
        <h2 id="pq-nec-t" className="pq-h2">{x.necessarioTitulo}</h2>
        <ul className="pq-quadros">
          {x.necessario.map((m) => (
            <li key={m.id} id={m.id} className="pq-quadro">
              <h3>{m.titulo}</h3>
              <p>{m.texto}</p>
            </li>
          ))}
        </ul>
        {LOCALE.codigo==='en'&&<MethodSample/>}
      </section>

      <section className="pq-bloco" aria-label={x.motivosRotulo}>
        <ul className="pq-motivos">
          {x.motivos.map((m) => (
            <li key={m.id} id={m.id} className="pq-motivo">
              <h2>{m.titulo}</h2>
              <p>{m.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pq-fim" aria-labelledby="pq-fim-t">
        <h2 id="pq-fim-t">{x.ctaTitulo}</h2>
        <Link className="pq-botao" to={x.ctaBotao.link}>{x.ctaBotao.texto} <span aria-hidden="true">→</span></Link>
        <p>
          {x.ctaSegmentos.map((s, i) => (s.link ? <Link key={i} to={s.link}>{s.texto}</Link> : <span key={i}>{s.texto}</span>))}
        </p>
      </section>
    </div>
  );
}

function MethodSample(){
  const [id,pick]=useState('br');
  const [error,setError]=useState(false);
  const lesson=openings[id],clip=clips[id as keyof typeof clips][lesson.clip],task=lesson.steps[0];
  return <div className="lvr-cena" id="method-sample">
    <details><summary>Check your café order</summary><p lang="pt-BR">Um café e duas garrafas de água, por favor.</p></details>
    <h2 className="lvr-h2">Take the next turn</h2>
    <label>Choose a language{' '}
      <select value={id} style={{maxWidth:'100%',font:'inherit',minHeight:44}} onChange={e=>{setError(false);pick(e.target.value)}}>
        {Object.entries(openings).map(([code,l])=><option key={code} value={code}>{l.name}</option>)}
      </select>
    </label>
    <div key={id}>
      <p className="lvr-p"><strong lang={lesson.lang}>{clip.lines[0]}</strong> · {lesson.meaning}</p>
      <audio controls preload="none" style={{maxWidth:'100%'}} src={clip.audio[0]} aria-label={lesson.name+' dialogue, synthetic voice'} onError={()=>setError(true)}/>
      {error&&<p role="status">Audio unavailable. Use the line above to practise.</p>}
      <p className="lvr-p">{task.goal}</p>
      <details><summary>Compare your reply</summary>
        <p lang={lesson.lang}><strong>{task.examples[0]}</strong></p>
        <p>{task.grammar}</p>
      </details>
      <p className="lvr-p"><Link to={'/curso/'+id+'/dia/1'}>Continue in lesson 1 · {lesson.name}</Link></p>
    </div>
  </div>
}
