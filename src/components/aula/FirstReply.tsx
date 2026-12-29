import {MarkReply} from './ReplyReview';
import {useEffect,useRef,useState} from 'react';
import {analytics} from '../../lib/analytics';
import {compareReply,openings} from '../../lib/aula/firstReply';
import clips from '../../lib/listeningClips.json';
import {reading} from '../../lib/listeningStress';
import {Janela} from './Janela';
import css from './SessaoCiclos.module.css';

type EventName='reply_first_attempt'|'reply_second_attempt'|'reply_with_support'|'reply_model'|'reply_new_context'|'abertura_ouvir';
export function FirstReply({id,uid,rate}:{id:string;uid:string|null;rate:number}){
 const lesson=openings[id];
 const storage='linvuu:reply:v1:'+JSON.stringify([id,uid]);
 const [step,select]=useState(()=>{
  try{const n=Number(sessionStorage.getItem(storage));return n===1||n===2?n:0}catch{return 0}
 });
 const heading=useRef<HTMLHeadingElement>(null);
 const [missing,hide]=useState(false);
 const cafe=(id==='br'||id==='es')&&!missing;
 function move(n:number){
  try{sessionStorage.setItem(storage,String(n))}catch{/* optional per-tab bookmark */}
  select(n);
  requestAnimationFrame(()=>heading.current?.focus());
 }
 return <section id="first-reply" className={css.piloto} data-cafe={cafe} aria-labelledby="reply-heading">
 <div className={css.ilustra}>{cafe?<img className={css.cafeteria} src="/brand/linvuu-cafe.webp" alt="" onError={()=>hide(true)}/>:<Janela idioma={id} mudou={step>0}/>}</div>
 <div className={css.atividade}>
 <div><p className={css.pilotoSit}>{lesson.name} · {step+1} of 3 · {['Your first reply','Change one detail','Make it your own'][step]}</p>
 <h3 className={css.pilotoObj} id="reply-heading" ref={heading} tabIndex={-1}>{lesson.steps[step].scene}</h3></div>
 <Turn key={step} id={id} step={step} rate={rate} move={move}/>
 </div>
 </section>
}

function Turn({id,step,rate,move}:{id:string;step:number;rate:number;move:(n:number)=>void}){
 const lesson=openings[id],task=lesson.steps[step];
 const clip=clips[id as keyof typeof clips][lesson.clip];
 const [text,write]=useState('');
 const [hint,showHint]=useState(false);
 const [feedback,show]=useState('');
 const [models,reveal]=useState(false);
 const [playing,play]=useState(-1);
 const [failed,fail]=useState(false);
 const field=useRef<HTMLInputElement>(null);
 const player=useRef<HTMLAudioElement>(null);
 const [guided,mark]=useState(false);
 const supported=useRef(false),attempts=useRef(0);
 const sent=useRef(new Set<EventName>());
 const last=useRef<string|undefined>(undefined);
 function track(cta:EventName){
  if(sent.current.has(cta))return;
  sent.current.add(cta);
  void analytics.capture('cta_clicked',{page:'lesson',study_language:id,lesson:1,cta});
 }
 useEffect(()=>{
  const audio=player.current;
  return ()=>{if(audio){audio.onended=null;audio.onerror=null;audio.pause()}};
 },[]);
 function stop(){
  const a=player.current;
  if(a){a.onended=null;a.onerror=null;a.pause()}
  play(-1);
 }
 function listen(n:number){
  const a=player.current;
  stop();
  if(!a||playing===n)return;
  fail(false);play(n);a.src=clip.audio[n];a.playbackRate=rate;
  const error=()=>{if(a.onerror===error){stop();fail(true)}};
  a.onerror=error;a.onended=stop;
  a.play().then(()=>{if(n===0)track('abertura_ouvir')}).catch(error);
 }
 function compare(spoken:boolean){
  const result=compareReply(task,text);
  if(!spoken&&result.kind==='empty')return;
  if(last.current===(spoken?'spoken':text.trim()))return;
  last.current=spoken?'spoken':text.trim();
  mark(supported.current);attempts.current++;
  if(attempts.current===1){
   track('reply_first_attempt');
   if(supported.current)track('reply_with_support');
   if(step===2)track('reply_new_context');
  }else if(attempts.current===2)track('reply_second_attempt');
  stop();
  show(spoken?'Check your own reply. Nothing was recorded.':result.message);
 }
 function modelsToggle(){
  stop();
  if(!models){supported.current=true;track('reply_model')}
  reveal(!models);
 }
 function retry(){
  stop();write('');show('');reveal(false);showHint(false);last.current=undefined;
  field.current?.focus();
 }
 return <>
 {step===0&&<>
 <audio ref={player} preload="none"/>
 <div className={css.pilotoSomLinha}>
 <button type="button" className={css.pilotoSomBtn} aria-pressed={playing===0} onClick={()=>listen(0)}>{playing===0?'Stop':'Listen to them'}</button>
 <span lang={lesson.lang}>{reading(id,clip.lines[0])}</span>
 </div>
 <p className={css.dica}>{lesson.meaning}</p>
 {failed&&<p role="status">Audio unavailable. Read the line or try again.</p>}
 </>}
 <div className={css.mudanca} data-clarity-mask="true">
 <label htmlFor="own-reply" className={css.pilotoVarie}><strong>{task.goal}</strong></label>
 <form onSubmit={e=>{e.preventDefault();compare(false)}}>
 <input id="own-reply" ref={field} className="ph-no-capture" lang={lesson.lang} autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={240} value={text} placeholder={id==='ru'?'Cyrillic or Latin letters':'Write your reply'} onChange={e=>{write(e.target.value);show('');last.current=undefined;if(models)stop();reveal(false)}}/>
 <button disabled={!/[\p{L}\p{N}]/u.test(text)} type="submit">Check wording</button>
 </form>
 <div className={css.pilotoSomLinha}>
 <button type="button" onClick={()=>compare(true)}>I said or signed it</button>
 <button type="button" aria-expanded={hint} onClick={()=>{supported.current=true;showHint(!hint)}}>{hint?'Hide hint':'Hint'}</button>
 </div>
 {hint&&<p className={css.dica}>{task.hint}</p>}
 <div role="status">{feedback&&<div className={css.pilotoSolucao}>
 <p><strong>{feedback}</strong></p><p>{task.grammar}</p><p>{task.check}</p>
 </div>}</div>
 {feedback&&<MarkReply key={attempts.current} id={id} step={step} guided={guided}/>}
 <div className={css.pilotoSomLinha}>
 <button type="button" aria-expanded={models} onClick={modelsToggle}>{models?'Hide examples':'Show examples'}</button>
 {(feedback||models)&&<button type="button" onClick={retry}>Retry from memory</button>}
 </div>
 {models&&<div className={css.pilotoSolucao}>
 {task.examples.slice(0,2).map(ex=><p key={ex} lang={lesson.lang}>{ex}</p>)}
 {!feedback&&<p>{task.grammar}</p>}
 {step===0&&<button type="button" onClick={()=>listen(1)}>{playing===1?'Stop':'Hear the first example'}</button>}
 </div>}
 </div>
 <div className={css.pilotoSomLinha}>
 {step>0&&<button type="button" className={css.pilotoSomBtn} onClick={()=>move(step-1)}>Previous situation</button>}
 <button type="button" className={css.pilotoSomBtn} onClick={()=>move((step+1)%3)}>{['Change the situation →','Try a new context →','Start again'][step]}</button>
 </div>
 <small>Optional practice. No recording or automatic grade. Continue the lesson below whenever you’re ready.</small>
 </>
}
