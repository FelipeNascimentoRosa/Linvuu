import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { analytics } from '../lib/analytics';
import type { Pratica } from '../lib/guiasPratica';
import './pratica-guia.css';

export default function PraticaGuia({ p, idioma }: { p: Pratica; idioma: string }) {
  const en = idioma === 'br';
  const lang = en ? 'pt-BR' : idioma;
  const audio = useRef<HTMLAudioElement>(null);
  const [som, tocar] = useState(-1);
  const [erro, falhou] = useState(false);
  const [passo, avancar] = useState(0);
  const [escolha, marcar] = useState('');
  const [acertos, pontuar] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const pergunta = p.quiz[passo];
  function seguir(n:number) {
    marcar('');
    avancar(n);
    if (!n) pontuar(0);
    titulo.current?.focus();
  }
  async function ouvir(i:number, url:string) {
    const a = audio.current;
    if (!a) return;
    a.pause();
    tocar(-1);
    falhou(false);
    if (som === i) return;
    a.src = url;
    tocar(i);
    try { await a.play(); }
    catch (e) {
      if ((e as Error).name !== 'AbortError') { tocar(-1); falhou(true); }
    }
  }
  return <section className="pg-treino" id="pratica-guia" aria-labelledby="pg-titulo">
    <h2 id="pg-titulo" className="gg-h2">{en ? 'Listen, then try it' : 'Ouça e depois tente sozinho'}</h2>
    <audio ref={audio} onEnded={()=>tocar(-1)} />
    <table>
      <thead><tr><th scope="col">{en ? 'Português' : 'Exemplo'}</th><th scope="col">{en ? 'English' : 'Em português'}</th></tr></thead>
      <tbody>{p.exemplos.map(([texto,tr,url],i)=><tr key={url}>
        <td><button type="button" aria-pressed={som===i} onClick={()=>ouvir(i,url)}>
          <span aria-hidden="true">{som===i?'Ⅱ':'▶'}</span>
          <span className="pg-sr">{som===i?(en?'Pause ':'Pausar '):(en?'Listen to ':'Ouvir ')}</span>
          <span lang={lang}>{texto}</span>
        </button></td><td>{tr}</td>
      </tr>)}</tbody>
    </table>
    {erro && <p role="alert">{en?'Audio unavailable. Tap the example to retry.':'Áudio indisponível. Toque no exemplo para tentar de novo.'}</p>}
    <div className="pg-jogo">
      <h3 ref={titulo} tabIndex={-1}>{pergunta ? (en?'Question ':'Questão ')+(passo+1)+' / '+p.quiz.length : (en?'Correct answers · ':'Acertos · ')+acertos+' / '+p.quiz.length}</h3>
      {pergunta ? <>
        <p className="pg-frase">{pergunta[0]}</p>
        {!escolha && ((passo+p.aula)%2 ? [pergunta[2],pergunta[1]] : [pergunta[1],pergunta[2]]).map(op=>
          <button type="button" key={op} onClick={()=>{
            const correct = op===pergunta[1];
            marcar(op);
            if (correct) pontuar(n=>n+1);
            void analytics.capture('quiz_answered',{study_language:idioma,lesson:p.aula,question:passo+1,correct});
          }}>{op}</button>)}
        <div role="status">{escolha && <p><strong>{escolha===pergunta[1]?(en?'Correct! ':'Acertou! '):(en?'You chose ':'Você marcou ')+escolha+'. '+(en?'Answer · ':'Resposta · ')+pergunta[1]+'. '}</strong>{pergunta[3]}</p>}</div>
        {escolha && <button type="button" onClick={()=>seguir(passo+1)}>{passo+1===p.quiz.length?(en?'See results':'Ver resultado'):(en?'Next question':'Próxima pergunta')}</button>}
      </> : <button type="button" onClick={()=>seguir(0)}>{en?'Try again':'Tentar de novo'}</button>}
    </div>
    <p className="gg-p"><Link to={'/curso/'+idioma+'/dia/'+((p.aula-1)*4+1)}>{en?'Practise in lesson ':'Praticar na aula '}{p.aula} · {p.aula===1?'grátis':en?'subscription required':'assinatura'} →</Link></p>
    <section id="guia-faq" aria-labelledby="pg-faq">
      <h2 id="pg-faq" className="gg-h2">{en?'Common questions':'Dúvidas frequentes'}</h2>
      {p.faq.map(([q,a],i)=><div key={q} className="pg-resposta" id={'faq-'+(i+1)}>
        <h3><a href={'#faq-'+(i+1)}>{q}</a></h3><p className="gg-p">{a}</p></div>)}
    </section>
  </section>;
}
