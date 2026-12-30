import {LessonLink} from './LessonLink';
import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {brazilScenes} from '../lib/brazilScenes';
import {guideAction} from '../lib/globalJourney';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import {SESSOES_GRATIS,SESSOES_POR_AULA} from '../config/planos';

const guide=(slug:string)=>'/gramatica/br/'+slug+'#brazil-practice';
export function BrazilIndex(){
 return <section className="curso-materiais" aria-labelledby="brazil-scenes">
 <h2 id="brazil-scenes" className="pagina-h2">Seven conversations to try in Brazilian Portuguese</h2>
 <p>Start with a person, a place or a story. Say your own line before you compare it with an example. No microphone needed.</p>
 <ol className="curso-materiais-lista">{brazilScenes.map(scene=><li key={scene.slug}><Link to={guide(scene.slug)}>{scene.title}</Link><span>{scene.place} · <i lang="pt-BR">{scene.line}</i></span></li>)}</ol>
 </section>
}
export function BrazilJump({slug}:{slug:string}){
 return brazilScenes.some(x=>x.slug===slug)?<p className="mat-p"><a href="#brazil-practice">Try a conversation without answer choices ↓</a></p>:null;
}
function Voice({line}:{line:string}){
 const [voice,setVoice]=useState<SpeechSynthesisVoice>(),[busy,setBusy]=useState(false),[error,fail]=useState(false);
 const active=useRef<SpeechSynthesisUtterance|null>(null);
 useEffect(()=>{
  const api=window.speechSynthesis;
  if(!api||!window.SpeechSynthesisUtterance)return;
  const sync=()=>setVoice(api.getVoices().find(v=>v.lang.replace('_','-').toLowerCase()==='pt-br'));
  sync();api.addEventListener?.('voiceschanged',sync);
  return ()=>{api.removeEventListener?.('voiceschanged',sync);if(active.current){active.current=null;api.cancel()}};
 },[]);
 function toggle(){
  if(!voice)return;
  if(active.current){active.current=null;window.speechSynthesis.cancel();setBusy(false);return}
  const msg=new SpeechSynthesisUtterance(line);msg.lang='pt-BR';msg.voice=voice;msg.rate=.85;
  active.current=msg;fail(false);setBusy(true);
  function end(bad:boolean){if(active.current===msg){active.current=null;setBusy(false);fail(bad)}}
  msg.onend=()=>end(false);msg.onerror=()=>end(true);
  try{window.speechSynthesis.speak(msg)}catch{end(true)}
 }
 return <>{voice&&<button type="button" className="btn btn-ghost" onClick={toggle}>{busy?'Stop':'Listen · device voice'}</button>}
 {error&&<p role="status">Audio unavailable. Continue with the written line.</p>}</>
}
function Reply({prompt,model,note,second}:{prompt:string;model:string;note:string;second?:boolean}){
 const [open,toggle]=useState(false);
 const draft=useRef<HTMLTextAreaElement>(null);
 return <div>
 <h3 className="mat-h3">{second?'Change the situation':'Make your own sentence'}</h3>
 <p className="mat-p">{prompt}</p>
 <label>Say it aloud or write in Portuguese
 <textarea lang="pt-BR" rows={2} className="ph-no-capture" data-clarity-mask="true" autoComplete="off" spellCheck={false} ref={draft} style={{display:'block',width:'100%',boxSizing:'border-box',fontSize:16,padding:12,marginBlock:10,borderRadius:8}}/></label>
 <button type="button" aria-expanded={open} className="btn btn-ghost" onClick={()=>{
 if(!open){if(draft.current?.value.trim())guideAction('guide_attempt');guideAction('guide_model_opened')}
 toggle(!open);
 }}>{open?'Hide the example':'Compare my answer'}</button>
 {open&&<div role="status"><p className="mat-p"><strong lang="pt-BR">{model}</strong></p><p className="mat-p">{note}</p></div>}
 </div>
}
export function BrazilPractice({slug}:{slug:string}){
 const destination=useDestinoSessao();
 const i=brazilScenes.findIndex(x=>x.slug===slug);
 if(i<0)return null;
 const x=brazilScenes[i],next=brazilScenes[(i+1)%brazilScenes.length];
 const lesson=Math.ceil(x.day/SESSOES_POR_AULA),session=(x.day-1)%SESSOES_POR_AULA+1;
 const to=destination('br',x.day);
 return <section key={slug} data-clarity-mask="true" id="brazil-practice" aria-labelledby="brazil-title" className="gg-pratica" tabIndex={-1}>
 <p><strong>{x.place}</strong> · Conversation {i+1} of {brazilScenes.length}</p>
 <h2 className="mat-h2" style={{marginTop:16}} id="brazil-title">{x.title}</h2>
 <p className="mat-p"><strong lang="pt-BR">{x.line}</strong><br/>{x.gloss}</p>
 <Voice line={x.line}/>
 <p className="mat-p" style={{marginTop:16}}>{x.why}</p>
 <Reply prompt={x.task} model={x.model} note={x.check}/>
 <Reply second prompt={x.transfer} model={x.answer} note={x.note}/>
 <p className="mat-p">Your wording can differ. Compare the meaning and verb forms yourself. This page does not grade your writing or speech.</p>
 <p className="mat-p"><Link to={guide(next.slug)}>Next conversation · {next.title} →</Link></p>
 <p className="mat-p"><LessonLink courseId={'br'} day={x.day} to={to}>{to==='/assinatura'?'See plans for ':''}Lesson {lesson}, session {session} {x.day>SESSOES_GRATIS?'(subscription)':'(free)'}</LessonLink></p>
 <p className="mat-p"><Link to={'/livros/br/capitulo/'+(x.day===3?1:2)+'#chapter-practice'}>Free book practice · {x.day===3?'spelling':'introducing someone'}</Link> · <Link to="/curso/br#brazil-scenes">All seven conversations</Link></p>
 </section>
}
