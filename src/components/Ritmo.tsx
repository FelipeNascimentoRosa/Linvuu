import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {LOCALE} from '../i18n';
import {diaCivil,EVENTO_RITMO,marcos,ritmo} from '../lib/ritmo';
import {verbetes} from '../lib/verbetes';
import './ritmo.css';

export default function Ritmo({idioma}:{idioma?:string}){
  const en=LOCALE.codigo==='en';
  const [,atualizar]=useState(0);
  useEffect(()=>{
    const tick=()=>atualizar(n=>n+1);
    const eventos=[EVENTO_RITMO,'storage','focus','linvuu:dias'];
    eventos.forEach(e=>window.addEventListener(e,tick));
    const timer=window.setInterval(tick,60000);
    return ()=>{eventos.forEach(e=>window.removeEventListener(e,tick));window.clearInterval(timer)};
  },[]);
  const {atual,melhor,pausa}=ritmo();
  const palavras=verbetes.filter(v=>v.id===idioma&&v.en===en);
  const desafio=palavras[Math.floor((diaCivil()+3)/7)%palavras.length];
  if(!idioma&&!melhor)return null;
  return <section className="lv-ritmo">
    <strong>{en?'Study streak':'Dias seguidos'} · {atual}</strong>
    <p>{en?'Best on this device':'Recorde neste dispositivo'} · {melhor}</p>
    <div>{marcos.map(n=><span key={n} data-ok={melhor>=n}>{melhor>=n?'✓ ':''}{n} {en?'days':'dias'}</span>)}</div>
    <small>{en?'Finish a session or rate a review card to count the day.':'Conclua uma sessão ou avalie um cartão de revisão para contar o dia.'}</small>
    {pausa!==null&&pausa>=3&&<p><Link to="/revisao">{en?'Welcome back. Review one phrase':'Que bom ter você de volta. Revise uma frase'}</Link></p>}
    {desafio&&<details key={desafio.rota}>
      <summary>{en?'Weekly challenge':'Desafio da semana'}</summary>
      <p>{desafio.t2}</p>
      <p>{en?'Say it aloud. Then change one detail.':'Diga em voz alta e depois mude um detalhe.'}</p>
      <Link to={desafio.rota}>{en?'Listen and compare':'Ouvir e comparar'} →</Link>
    </details>}
  </section>
}
