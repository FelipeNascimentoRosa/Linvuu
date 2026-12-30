import {LessonLink} from './LessonLink';
import {useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {dialogue} from '../lib/conversations';
import {daily,corrections,relatedLesson,twists} from '../lib/conversationPlan';
import {stops,travelLanguages,trips} from '../lib/travel';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import {guideAction} from '../lib/globalJourney';

type Language=typeof travelLanguages[number];
const labels=[...stops.map(s=>s.label),...daily];

export function Conversation({language:l,index,quick=false}:{language:Language;index:number;quick?:boolean}){
 const [branch,choose]=useState(0);
 const [help,translate]=useState(false);
 const [answer,write]=useState('');
 const [open,reveal]=useState(false);
 const [twist,vary]=useState(false);
 
 const destination=useDestinoSessao();
 const lesson=relatedLesson(l.id,index);
 const to=destination(l.id,(lesson-1)*4+1);
 const row=dialogue[l.id][index],en=dialogue.en[index];
 const pair=(i:number)=><div key={i} style={{marginBlock:12}}>
 <strong lang={l.lang}>{row[i]}</strong><br/>{en[i]}</div>;
 return <section id="conversation" tabIndex={-1} aria-labelledby="conversation-label" style={{maxWidth:'60ch',marginBlock:18}}>
 <h2 id="conversation-label">{labels[index]} · {l.name}</h2>
 {l.id==='br'&&<p><small>Brazilian Portuguese · In conversation, pra often replaces para.</small></p>}
 {l.id==='es'&&<p><small>Spanish · Spain usage here includes billete for a ticket and cremallera for a zipper. You may hear boleto and cierre in Latin America.</small></p>}
 {quick?<>{[0,1,2,3,4,5].map(pair)}</>:<>
 <p><strong lang={l.lang}>{row[0]}</strong></p>
 <button type="button" aria-pressed={help} onClick={()=>translate(!help)}>{help?'Hide English':'Show English'}</button>
 {help&&<p>{en[0]}</p>}
 <p>Choose a reply. See how the other person responds, then try the other path.</p>
 <div className="trip-jump">{[1,3].map(n=><button key={n} type="button" aria-pressed={branch===n} onClick={()=>{if(n===branch)return;vary(false);choose(n);write('');reveal(false)}}>
 <span lang={l.lang}>{row[n]}</span>{help&&<span> · {en[n]}</span>}</button>)}</div>
 <div role="status" aria-atomic="true">{branch>0&&<p>They reply · <strong lang={l.lang}>{row[branch+1]}</strong>{help&&<> · {en[branch+1]}</>}</p>}</div>
 {branch>0&&<div data-clarity-mask="true">
 <h3>Switch roles</h3>
 <p>{twist?twists[index]:corrections[index]}</p>
 <label>Say it or type your correction in {l.name}
 <input style={{width:'100%',boxSizing:'border-box'}} className="ph-no-capture" lang={l.lang} autoComplete="off" value={answer} onChange={e=>write(e.target.value)}/></label>
 {!twist&&<p><button type="button" aria-expanded={open} onClick={()=>{
 if(!open){if(answer.trim())guideAction('guide_attempt');guideAction('guide_model_opened')}
 reveal(!open);
 }}>{open?'Hide the correction':'Compare a correction'}</button></p>}
 {open&&<div role="status">{pair(5)}<button type="button" onClick={()=>{vary(true);reveal(false);write('');translate(false);document.querySelector<HTMLInputElement>('#conversation input')?.focus()}}>Change one detail</button></div>}
 <button type="button" onClick={()=>{vary(false);choose(0);translate(false);write('');reveal(false);document.getElementById('conversation')?.focus()}}>Start again</button>
 <small>Self-check only. No recording or automatic grading.</small>
 </div>}</>}
 <p><LessonLink scene={index} courseId={l.id} day={(lesson-1)*4+1} to={to}>{to==='/assinatura'?'See plans for ':''}{l.name} lesson {lesson} · subscription</LessonLink></p>
 </section>
}

export function Everyday(){
 const {state}=useLocation();
 const [id,setId]=useState<string>(travelLanguages.find(x=>x.id===state?.language)?.id??'br');
 const [index,select]=useState<number>(Number.isInteger(state?.scene)&&labels[state.scene]?state.scene:10);
 const [quick,mode]=useState(false);
 const l=travelLanguages.find(x=>x.id===id)!;
 const path=trips.find(t=>t.language.id===id&&t.index===index)?.path;
 return <section id="everyday" tabIndex={-1} aria-labelledby="daily-heading" style={{maxWidth:'62ch'}}>
 <h2 id="daily-heading">Travel and everyday conversations</h2>
 <div className="trip-jump">
 <label>Language<br/><select style={{color:'var(--fg-1)',background:'var(--papel-claro)',font:'inherit',maxWidth:'100%',padding:9}} value={id} onChange={e=>setId(e.target.value)}>{travelLanguages.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <label style={{minWidth:0}}>Situation<br/><select style={{color:'var(--fg-1)',background:'var(--papel-claro)',font:'inherit',maxWidth:'100%',padding:9}} value={index} onChange={e=>select(Number(e.target.value))}>
 {['Everyday life','Travel'].map((name,g)=><optgroup key={name} label={name}>{labels.map((label,i)=>(g?i<10:i>=10)&&<option value={i} key={i}>{label}</option>)}</optgroup>)}
 </select></label></div>
 <p className="trip-jump">
 <button type="button" aria-pressed={!quick} onClick={()=>mode(false)}>Conversation</button>
 <button type="button" aria-pressed={quick} onClick={()=>mode(true)}>Quick reference</button></p>
 <Conversation language={l} index={index} key={id+':'+index+':'+quick} quick={quick}/>
 {path&&<Link to={path+'#quick'}>Open the phrase list and saved lines →</Link>}
 </section>
}
