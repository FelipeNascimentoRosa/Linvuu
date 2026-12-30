import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';

const cues:Record<string,string[]>={
 br:['What drink is offered at the end?','Does the first word accept or decline?','Who is the speaker asking about?','Catch the name, then find out what is new.','Is the question for one person or more?','Which two words mean “we”?'],
 es:['What food is offered?','Which word limits the order to one item?','Catch the surname and the polite form of “you”.','Which two words return the question?','Who is being greeted?','How are the two people connected?'],
 fr:['Which name comes between the greeting and the question?','Which two words turn the question back?','What drink do you hear after the pause?','Find the word that makes the praise stronger.','How does the last nationality sound different from the first?','Which country does the speaker identify with?'],
 de:['Which name follows the greeting?','Listen for the last two words. Who answers next?','Is Paul being asked about his name or his origin?','Which country do you hear?','Which title comes before the surname?','Catch the full name and country.'],
 ru:['What food does the speaker think this is?','Catch the correction after the first word.','Is this asking about a person or a thing?','Which family member is identified?','Catch the name and the short question.','Which name comes after the introduction?']
};
const decks:Record<string,()=>Promise<{default:string[][]}>>={
 br:()=>import('../lib/audioDeck-br.json'),es:()=>import('../lib/audioDeck-es.json'),
 de:()=>import('../lib/audioDeck-de.json'),fr:()=>import('../lib/audioDeck-fr.json'),
 ru:()=>import('../lib/audioDeck-ru.json')
};
const folded=(s:string)=>s.toLowerCase().normalize('NFC').replace(/\u0301/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function AudioLab({id,lang,name}:{id:string;lang:string;name:string}){
 const [data,set]=useState<string[][]>([]);
 const [round,reload]=useState(0),[error,fail]=useState(false);
 useEffect(()=>{
  let current=true;
  decks[id]().then(m=>{if(current)set(m.default)}).catch(()=>{if(current)fail(true)});
  return ()=>{current=false};
 },[id,round]);
 return <section id="audio-library" tabIndex={-1} style={{scrollMarginTop:90}} className="listen-scene" aria-labelledby="audio-lab-heading">
 <h2 id="audio-lab-heading">{name} audio library</h2>
 <p>Choose a collection or search for a phrase. In each round, listen to up to five clips and keep the ones you want to review.</p>
 {error?<button onClick={()=>{fail(false);reload(round+1)}}>Retry loading the library</button>:!data.length?<p role="status">Loading clips…</p>:<Session data={data} lang={lang} id={id}/>}
 </section>
}

function Session({data,lang,id}:{data:string[][];lang:string;id:string}){
 const [query,search]=useState('');
 const [hint,giveHint]=useState(false);
 const [group,filter]=useState(''),[offset,page]=useState(0);
 const [review,setReview]=useState<string[][]|null>(null);
 const [missed,mark]=useState<string[][]>([]);
 const [index,select]=useState(0);
 const [slow,speed]=useState(false),[repeat,echo]=useState(false);
 const rows=data.filter(r=>(!group||r[0]===group)&&folded(r[1]+' '+r[2]).includes(folded(query)));
 const [browsed,browse]=useState(false);
 const batch=review??rows.slice(offset,offset+5);
 const row=batch[index];
 const audio=useRef<HTMLAudioElement>(null);
 const token=useRef(0);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [status,say]=useState('Ready'),[active,busy]=useState(false);
 const [shown,reveal]=useState(false),[draft,write]=useState('');
 const [heard,finish]=useState(false),[assisted,read]=useState(false);
 const [independent,count]=useState(0);
 const focus=useRef<HTMLHeadingElement>(null);
 function stop(message='Stopped'){
  token.current++;clearTimeout(timer.current);
  const a=audio.current;
  if(a){a.onended=null;a.onerror=null;a.pause()}
  say(message);busy(false);
 }
 useEffect(()=>{
  const a=audio.current;
  function other(e:Event){if(e.target!==a&&a?.onended)stop()}
  document.addEventListener('play',other,true);
  return ()=>{document.removeEventListener('play',other,true);token.current++;clearTimeout(timer.current);if(a){a.onended=null;a.onerror=null;a.pause()}};
 },[]);
 function play(){
  if(active){stop();return}
  const a=audio.current;if(!a||!row)return;
  const current=++token.current;
  busy(true);
  function start(n:number){
   if(!a||current!==token.current)return;
   say(repeat?'Playing '+n+' of 2':'Playing');
   const failed=()=>{if(current===token.current)stop('Audio unavailable. Retry or read the transcript.')};
   a.src=row[3];a.playbackRate=slow ? 0.75 : 1;
   a.onerror=failed;
   timer.current=setTimeout(failed,30000);
   a.onended=()=>{
    if(current!==token.current)return;
    clearTimeout(timer.current);finish(true);
    if(repeat&&n===1){
     say('Your turn · repeat aloud');
     timer.current=setTimeout(()=>start(2),Math.min(12000,Math.max(2200,a.duration*1200)));
    }else stop('Finished');
   };
   a.play().catch(failed);
  }
  start(1);
 }
 function reset(i=0){
  stop('Ready');giveHint(false);select(i);reveal(false);finish(false);read(false);write('');
  if(!i){mark([]);count(0)}
 }
 function advance(again:boolean,button:HTMLButtonElement){
  if(again)mark(old=>[...old,row]);
  if(!again&&heard&&!assisted&&!browsed)count(n=>n+1);
  reset(index+1);
  const current=token.current;
  requestAnimationFrame(()=>{
   const activeElement=document.activeElement;
   if(current===token.current&&(activeElement===button||activeElement===document.body))focus.current?.focus();
  });
 }
 const next=offset+5>=rows.length?0:offset+5;
 const day=row?.[4].match(/^Day (\d+)$/)?.[1];
 return <>
 <audio ref={audio} preload="none"/>

 <label>Collection <select style={{maxWidth:'100%',padding:10,font:'inherit',color:'var(--fg-1)',background:'var(--papel-claro)'}} value={group} onChange={e=>{filter(e.target.value);search('');browse(false);page(0);setReview(null);reset()}}>
 <option value="">All {data.length} clips</option>
 {Array.from(new Set(data.map(r=>r[0]))).map(g=><option key={g} value={g}>{g} ({data.filter(r=>r[0]===g).length})</option>)}
 </select></label>
 <p><label>Find a clip by word or English meaning<input type="search" className="ph-no-capture" data-clarity-mask="true" autoComplete="off" value={query} style={{width:'100%',boxSizing:'border-box',padding:10,fontSize:16}} onChange={e=>{search(e.target.value);browse(Boolean(e.target.value));page(0);setReview(null);reset()}}/></label></p>
 {query&&<p role="status">{rows.length} matches · <button onClick={()=>{search('');browse(false);page(0);setReview(null);reset()}}>Clear search</button></p>}
 {rows.length>0&&<>
 <h3 ref={focus} style={{scrollMarginTop:90}} tabIndex={-1}>{row?(review?'Review':'Round '+(1+offset/5))+' · Clip '+(index+1)+' of '+batch.length:'Round complete'}</h3>
 {row?<><progress aria-label="Clips reviewed in this round" value={index} max={batch.length} style={{width:'100%',height:10,accentColor:'var(--piloto-verde)'}}/><br/><small>{row[0]} · {row[3].includes('kot-lvova')?'Human recording · Lvova · CC0':'MP3 · includes synthetic voices'}</small>
 <div className="listen-row" style={{marginBlock:12}}>
 <button className="listen-primary" onClick={play}>{active?'Stop':'Play clip'}</button>
 <button disabled={active} aria-pressed={slow} onClick={()=>speed(!slow)}>Slow · 0.75×</button>
 <button disabled={active} aria-pressed={repeat} onClick={()=>echo(!repeat)}>Play twice</button>
 </div>
 <p role="status">{status}</p>
 {heard&&!shown&&<small>Audio completed. Try recalling the line before opening the transcript.</small>}
 {row[0]==='Conversations'&&!shown&&<p><button aria-expanded={hint} onClick={()=>{giveHint(!hint);read(true)}}>Listening hint</button> {hint&&cues[id][data.indexOf(row)]}</p>}
 <label>What did you catch? Speak or type in {lang==='pt-BR'?'Portuguese':'the language you heard'}.
 <textarea maxLength={240} lang={lang} className="ph-no-capture" data-clarity-mask="true" autoComplete="off" spellCheck={false} rows={2} style={{display:'block',fontSize:16,width:'100%',boxSizing:'border-box',marginBlock:10,padding:10}} value={draft} onChange={e=>write(e.target.value)}/></label>
 <button aria-expanded={shown} onClick={()=>{if(!heard)read(true);reveal(!shown)}}>{shown?'Hide transcript':'Check transcript'}</button>
 {shown&&<div>
 <p><strong lang={lang}>{row[1]}</strong><br/>{row[2]}</p><p><small>{row[4]}</small></p>
 {draft.trim()&&<p role="status">{folded(draft)===folded(row[1])?'The words match the transcript.':'Compare your wording with the line above. Play it slowly and listen for the difference.'}</p>}
 <p>{assisted||browsed?'Support used.':'How much did you understand before reading?'} Your choice is a self-check.</p>
 <div className="listen-row">
 <button onClick={event=>advance(true,event.currentTarget)}>Review again</button>
 <button onClick={event=>advance(false,event.currentTarget)}>{assisted||browsed?'Continue with support':'I understood it'}</button>
 </div>
 {day&&<p><Link to={'/curso/'+id+'/dia/'+day}>Open the free lesson · Day {day}</Link></p>}
 </div>}
 <p><small>Changing collections starts a new round. Your written reply stays on this screen.</small></p>
 </>:<>
 <p>{independent} of {batch.length} marked understood after listening first. {missed.length} selected for review.</p>
 <div className="listen-row">
 {missed.length>0&&<button className="listen-primary" onClick={()=>{setReview(missed);reset()}}>Review selected clips</button>}
 <button onClick={()=>{setReview(null);page(next);reset()}}>{next?'Next round':'Start from the beginning'}</button>
 </div></>}
 {!review&&rows.length>5&&<p><label>Jump to a round <select style={{padding:9,font:'inherit'}} value={offset} onChange={e=>{page(Number(e.target.value));reset()}}>{Array.from({length:Math.ceil(rows.length/5)},(_,i)=><option key={i} value={5*i}>{i+1}</option>)}</select></label></p>}
 </>}
 </>;
}
