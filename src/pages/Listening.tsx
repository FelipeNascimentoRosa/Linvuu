import {listeningScenes} from '../lib/listeningScenes';
import {ListeningReply} from '../components/ListeningReply';
import {reading} from '../lib/listeningStress';
import {AudioLab} from '../components/AudioLab';
import {PracticeLink} from '../components/PracticeLink';
import {guideAction} from '../lib/globalJourney';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';
import type { listening } from '../lib/listening';
import { turns } from '../lib/listeningTurns';
import clips from '../lib/listeningClips.json';
import './Listening.css';

type Guide = typeof listening[number];
export default function Listening({guide}:{guide:Guide}) {
  const {id,lang,name,title,description}=guide;
  usePageTitle(title,description,['en']);
  const scenes=clips[id as keyof typeof clips];
  const player=useRef<HTMLAudioElement>(null);
  const run=useRef(0);
  const [playing,setPlaying]=useState(-1);
  const [failed,setFailed]=useState(-1);
  const [answers,answer]=useState<Record<number,number>>({});
  const [first,record]=useState<Record<number,boolean>>({});
  const heard=useRef(new Set<number>()), assisted=useRef(new Set<number>());
  const [listened,tally]=useState(0);
  const [lineNumber,showLine]=useState(0);

  useEffect(()=>{
    const el=player.current;
    function other(e:Event){if(e.target!==el&&el?.onended)stop()}
    document.addEventListener('play',other,true);
    return ()=>{document.removeEventListener('play',other,true);run.current++;el?.pause()}
  },[]);
  function stop(){
    run.current++;
    if(player.current){player.current.onended=null;player.current.onerror=null;player.current.pause()}
    setPlaying(-1);
  }
  function listen(index:number,rate:number){
    stop();
    const audio=player.current;
    if(!audio)return;
    const token=run.current;
    setFailed(-1);
    setPlaying(index);
    function fail(){if(token===run.current){stop();setFailed(index)}}
    function line(n:number){
      if(!audio || token!==run.current)return;
      showLine(n+1);audio.src=scenes[index].audio[n];
      audio.playbackRate=rate;
      audio.onended=()=>{
        if(token!==run.current)return;
        if(n===0)line(1);
        else{heard.current.add(index);stop()}
      };
      audio.onerror=fail;
      audio.play().catch(fail);
    }
    line(0);
  }
  const score=Object.values(first).filter(Boolean).length;
  return <div className="pagina mat listen-guide">
    <nav aria-label="Breadcrumb"><Link to="/materiais-gratuitos" state={{libraryLanguage:id}}>Free materials</Link> / <Link to={'/curso/'+id}>{name}</Link></nav>
    <h1 className="pagina-h1">{title}</h1>
    <p className="lead">Listen for one detail. Pick an answer, then take the second speaker’s place. You can also read the conversation first.</p>
    <div className="listen-row"><PracticeLink>Start listening</PracticeLink><a href="#audio-library">Find a clip in the audio library ↓</a></div>
    <nav aria-label="Listening situations" className="listen-row" style={{marginBlock:12}}>
      {turns[id].map(([label],index)=><a key={label} href={'#'+(index===0?'practice':'listening-situation-'+(index+1))}>{label}</a>)}
    </nav>
    <audio ref={player} preload="none" />
    <p role="status">{Object.keys(first).length} of 3 answered · {score} correct on the first try · {listened} correct after listening first without text</p>
    <p role="status">{playing>=0?'Playing line '+lineNumber+' of 2':'MP3 practice · includes synthetic voices'}</p>
    {turns[id].map(([label,a,b,prompt,options,correct,why,task,model],index)=>{
      const clip=scenes[index],choice=answers[index],done=choice===correct;
      return <section id={index===0?"practice":"listening-situation-"+(index+1)} style={{scrollMarginTop:90}} tabIndex={-1} key={label} className="listen-scene" aria-labelledby={'scene-'+index}>
        <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:12}}>
          <img src={'/scenes/'+listeningScenes[id][index]+(choice===undefined?'':done?'-smile':'-hint')+'.svg'} alt="" width={100} height={100} loading={index===0?'eager':'lazy'} style={{width:'clamp(72px,19vw,112px)',height:'auto',aspectRatio:1,objectFit:'cover',borderRadius:12,flexShrink:0}}/>
          <div><h2 id={'scene-'+index} style={{margin:0}}>{label}</h2><small>{heard.current.has(index)?'Audio completed · ':''}{choice===undefined?'Listen for one detail':done?'Ready to try your own reply':'Try the question again'}</small></div>
        </div>
        <div className="listen-row" role="group" aria-labelledby={"scene-"+index}>
          <button type="button" aria-label={(playing===index?"Stop":"Listen")+" · "+label} className="listen-primary" onClick={()=>playing===index?stop():listen(index,1)}>{playing===index?'Stop':'Listen'}</button>
          <button type="button" aria-label={"Slow · 0.75× · "+label} onClick={()=>listen(index,.75)}>Slow · 0.75×</button>
        </div>
        {failed===index && <p role="alert">The audio didn’t load. Try Listen again or open the transcript below.</p>}
        <details onClickCapture={e=>{if((e.target as HTMLElement).closest('summary')&&!e.currentTarget.open)assisted.current.add(index)}} onToggle={e=>{if(e.currentTarget.open)assisted.current.add(index)}}><summary>Read the conversation</summary>
          {clip.lines.map((txt,n)=><p key={txt}><strong lang={lang}>{reading(id,txt)}</strong><br/>{[a,b][n]}</p>)}
        </details>
        <h3 id={'listen-q-'+index}>{prompt}</h3>
        <div role="group" aria-labelledby={'listen-q-'+index} className="listen-row">
          {options.split('|').map((text,j)=><button type="button" key={text} aria-pressed={choice===j} onClick={()=>{
            if(choice!==j)guideAction('guide_attempt');
            if(choice===undefined){
              record(old=>({...old,[index]:j===correct}));
              if(j===correct&&heard.current.has(index)&&!assisted.current.has(index))tally(n=>n+1);
            }
            answer(old=>({...old,[index]:j}));
          }}>{text}</button>)}
        </div>
        <div role="status">{choice!==undefined && <p><strong>{done?'Correct. ':'Listen again. '}</strong>{why}</p>}</div>
        <ListeningReply id={id} lang={lang} index={index} day={clip.day} task={task} model={model}/>
      </section>
    })}
    <AudioLab id={id} name={name} lang={lang}/>
    <h2>What comes after listening?</h2>
    <p>Try the first two lessons free. In the full course, work through dialogues, grammar and exercises with explanations in English.</p>
    <div className="listen-row"><Link to={'/curso/'+id+'/dia/1'}>Build your own reply in lesson 1</Link><Link to={'/curso/'+id}>Explore the {name} course</Link><Link to="/assinatura" state={{practice:guide.path}}>Compare plans</Link></div>
    <Link to={'/gramatica/'+id+'/200-most-common-words'}>Review 200 common words</Link>
  </div>;
}
