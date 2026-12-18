import { useDificuldade } from './Memoria';
import { temMp3Publico } from '../../lib/audio';
import { useEffect, useRef, useState } from 'react';
import { laboratorio, respostas, type Experimento } from '../../lib/aula/laboratorio';
import { useEstudio } from './PraticaAtiva';
import css from './Laboratorio.module.css';

function Paisagem({ indice }: { indice: number }) {
  return <svg className={css.vista} viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g fill="var(--cena-nata)">
      {indice === 2 ? [[55,12],[109,31],[183,22],[290,19],[338,38],[216,10]].map(([x,y])=><path key={x} transform={'translate('+x+' '+y+')'} d="M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z"/>) :
      <path opacity=".7" d="M22 34q0-8 10-7q5-20 23-5q13-3 14 12Zm207-11q3-9 14-7q6-15 20-2q9-1 12 9Z"/>}
    </g>
    <g className={css.astro} style={{transform:'translate('+[95,188,273][indice]+'px, '+[43,56,30][indice]+'px)'}}>
      {indice===2 ? <path fill="var(--cena-nata)" d="M0-19A19 19 0 1 0 19 0A17 17 0 0 1 0-19"/> :
        <><circle r="34" opacity=".34" fill="var(--cena-nata)"/><circle r="23" fill="var(--cena-sol)"/></>}
    </g>
    <path fill="var(--cena-lago)" opacity=".7" d="M0 45Q50 74 99 61T215 69Q276 33 360 45V120H0Z"/>
    <g fill="var(--cena-fundo)">
      {Array.from({length:12},(_,i)=><g key={i} transform={'translate('+i*31+' '+[65,77,86,90,73,83,77,93,83,69,56,72][i]+')'}>
        <path d="M0 0L15-11L31 0V65H0Z"/><path fill="var(--cena-canela)" d="M-3 1L15-14L34 1H30L15-9L1 1Z"/>
        {[5,13,21].map(x=><path key={x} transform={'translate('+x+' 6)'} fill={indice===0?'var(--cena-reflexo)':'var(--cena-sol)'} d="M0 0h4v7H0Zm0 14h4v7H0Z"/>)}
      </g>)}
    </g>
    <path fill="var(--cena-tinta)" d="M0 100Q75 91 170 110T360 93V120H0Z"/>
  </svg>;
}

export function Laboratorio({idioma, dia, en}: {idioma:string; dia:number; en:boolean}) {
  const lab = laboratorio(idioma,dia,en);
  return lab ? <Jogo lab={lab} idioma={idioma} en={en}/> : null;
}

function Jogo({lab, idioma, en}: {lab:Experimento; idioma:string; en:boolean}) {
  const dificuldade = useDificuldade('lab');
  const [pos, mudar] = useState(0);
  const [semente, variar] = useState(0);
  const [ordem, iniciar] = useState<number[]>([]);
  const [rodada, avancar] = useState(0);
  const [tentativa, escolher] = useState('');
  const [erros, anotar] = useState<number[]>([]);
  const area = useRef<HTMLDivElement>(null);
  const lang = idioma==='br'?'pt-BR':idioma;
  const desafio = ordem.length > 0;
  const fim = desafio && rodada === ordem.length;
  const indice = desafio && !fim ? ordem[rodada] : pos;
  const [,frase,efeito,pergunta,certa] = lab.linhas[indice];
  const [antes,alvo,depois] = frase.split('|');
  const texto = frase.replaceAll('|','');
  const [gravacao, definir] = useState<{frase:string; audio:string}>();
  const audio = gravacao?.frase === texto ? gravacao.audio : '';
  useEffect(() => {
    if (desafio) return;
    let ativo = true;
    const simples = texto.replace(/[¡!.?]/g, '').trim();
    const opcoes = [texto, simples, simples.toLowerCase()];
    if (lab.tipo === 'artigo') opcoes.push(simples.split(' ')[1]);
    void (async () => {
      for (const opcao of new Set(opcoes)) {
        if (!ativo) return;
        if (await temMp3Publico(opcao, idioma)) {
          if (ativo) definir({frase:texto, audio:opcao});
          return;
        }
      }
    })();
    return () => { ativo = false; };
  }, [texto, idioma, desafio, lab.tipo]);
  const {som,ouvir,encerrar} = useEstudio(audio,idioma,()=>{});
  const ok = tentativa === certa;
  const tocando = som==='tocando'||som==='carregando';
  const t = (pt:string,ing:string)=>en?ing:pt;
  const opcoes = respostas(lab,indice);
  const deslocar = (opcoes.indexOf(certa) + rodada + semente) % opcoes.length;
  const comparacao = lab.linhas.find(l=>lab.tipo==='artigo' ? l[4].split(' ')[0]===tentativa.split(' ')[0] : l[4]===tentativa);
  function trocar() {
    encerrar();
    escolher('');
    requestAnimationFrame(()=>area.current?.focus({preventScroll:true}));
  }
  function comecar(lista:number[]) {
    trocar();
    variar(Math.floor(Math.random()*6));
    iniciar(lista);
    avancar(0);
    anotar([]);
  }
  return <div ref={area} className={css.lab} data-lab={lab.tipo} tabIndex={-1} role="group" aria-label={lab.titulo}>
    <div className={css.cabecalho}>
      <strong>{fim ? t('Rodada concluída','Round complete') : desafio ? t('Sua vez','Your turn')+' · '+(rodada+1)+' / '+ordem.length : lab.titulo}</strong>
      {desafio && <button type="button" onClick={()=>comecar([])}>{t('Explorar','Explore')}</button>}
    </div>
    {!desafio ? <>
      {lab.tipo==='hora' && <div className={css.ceu} data-hora={indice}><Paisagem indice={indice}/></div>}
      <div className={css.controles}>
        {lab.linhas.map(([nome],i)=><button key={nome} lang={lab.tipo==='pessoa'||lab.tipo==='acento'?lang:undefined} type="button" aria-pressed={pos===i} onClick={()=>{encerrar();mudar(i);}}>{nome}</button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className={css.frase} lang={lang}>{antes}<mark key={pos}>{alvo}</mark>{depois}</div>
        <p>{efeito}</p>
      </div>
      <div className={css.rodape}>
        {audio && <button type="button" aria-pressed={tocando} onClick={ouvir}>{tocando?t('Parar','Stop'):lab.tipo==='artigo' && !audio.includes(' ')?t('Ouvir palavra','Listen to word'):t('Ouvir','Listen')}</button>}
        <button type="button" onClick={()=>comecar([(pos+1)%3,(pos+2)%3,pos])}>{t('Testar sem pistas','Try without hints')} →</button>
      </div>
      {som==='erro' && <p role="status">{t('Áudio indisponível. Você pode continuar lendo.','Audio unavailable. You can keep reading.')}</p>}
    </> : fim ? <div className={css.prova} role="status">
      <p>{t('Acertos de primeira','Right on the first try')} · {ordem.length-erros.length}/{ordem.length}</p>
      <button type="button" onClick={()=>comecar(erros.length?erros:[2,0,1])}>{erros.length?t('Refazer só os erros','Retry missed items'):t('Jogar de novo','Play again')}</button>
    </div> : <div className={css.prova}>
      <p aria-live="polite" lang={lab.tipo==='pessoa' && idioma!=='ru'?lang:undefined}>{pergunta}</p>
      <div className={css.respostas}>
        {[...opcoes.slice(deslocar),...opcoes.slice(0,deslocar)].map(op=><button key={op} type="button" lang={lang} disabled={ok} aria-pressed={tentativa===op} onClick={()=>{
          if (!tentativa && op !== certa) dificuldade(indice, opcoes.indexOf(op));
          escolher(op);
          if(op!==certa&&!erros.includes(indice)) anotar([...erros,indice]);
        }}>{op}</button>)}
      </div>
      <div role="status">
        {ok ? <strong>✓ {t('Acertou!','Correct!')} <span lang={lang}>{lab.tipo==='pessoa' && idioma!=='ru' ? pergunta.replace('___',certa).replace(/ \([^)]+\)/,'') : certa}</span></strong> : tentativa && <span>{lab.tipo==='hora' ? comparacao?.[2] : lab.tipo==='acento' ? t('A força está na outra sílaba.','The stress is on the other syllable.') : <><span lang={lang}>{comparacao?.[1].replaceAll('|','')}</span> · {comparacao?.[2]}</>} {t('Tente de novo.','Try again.')}</span>}
      </div>
      {ok && <button type="button" onClick={()=>{trocar();avancar(rodada+1);}}>{rodada+1===ordem.length?t('Ver resultado','See results'):t('Próximo desafio','Next challenge')} →</button>}
    </div>}
  </div>;
}
