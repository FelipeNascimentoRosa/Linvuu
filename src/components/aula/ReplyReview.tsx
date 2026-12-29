import {useState} from 'react';
import {useAuth} from '../../lib/AuthContext';
import {openings} from '../../lib/aula/firstReply';
import {practice,noteKey,readNote,due,type Note,type Rating} from '../../lib/aula/replyReview';
import {analytics} from '../../lib/analytics';

function record(key:string,n:Note){
 try{localStorage.setItem(key,JSON.stringify(n));return true}catch{return false}
}
function Assess({guided,save}:{guided:boolean;save:(r:Rating)=>void}){
 return <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
 {!guided&&<button className="btn btn-primary" type="button" onClick={()=>save('solo')}>I could do it on my own</button>}
 <button className="btn" type="button" onClick={()=>save('help')}>{guided?'I used support':'I need more practice'}</button>
 </div>
}
export function MarkReply({id,step,guided}:{id:string;step:number;guided:boolean}){
 const {usuario,carregando}=useAuth();
 const [status,set]=useState('');
 if(carregando||!practice[id])return null;
 const key=noteKey(id,usuario?.uid??null);
 return <div data-review-mark="">
 <p>How did that go? Save a reminder on this browser only. Your words stay out of the reminder.</p>
 <Assess guided={guided} save={rating=>set(record(key,{rating,scene:step,at:Date.now()})?rating:'error')}/>
 <div role="status">{status==='error'?'Storage unavailable. You can keep practising.':status&&<>Saved. Try another sentence in {status==='solo'?'3 days':'24 hours'}. <a href={'/curso/'+id+'#reply-review'}>See my practice</a></>}</div>
 </div>
}
export function ReplyReview({id}:{id:string}){
 const {usuario,carregando}=useAuth();
 const k=noteKey(id,usuario?.uid??null);
 return !carregando&&practice[id]?<Card key={k} id={id} storage={k}/>:null
}
function Card({id,storage}:{id:string;storage:string}){
 const [note,set]=useState(()=>readNote(storage));
 const [phase,change]=useState<'ready'|'try'|'check'|'done'>('ready');
 const [failed,error]=useState(false);
 if(!note)return null;
 const p=practice[id],lesson=openings[id];
 const next=note.scene===3?4:3;
 const delay=due(note);
 const example=note.scene<3?lesson.steps[note.scene].examples[0]:p[note.scene===3?2:4];
 function update(n:Note){
 error(!record(storage,n));set(n);
 }
 function event(cta:string){void analytics.capture('cta_clicked',{page:'lesson',lesson:1,study_language:id,cta})}
 return <section id="reply-review" aria-label="My speaking practice" style={{border:'1px solid currentColor',borderRadius:16,padding:'1rem',marginBlock:'1rem',overflowWrap:'anywhere'}}>
 <small>Lesson 1 · Self-check · This browser only</small>
 <h2>{note.rating==='solo'?'Practised on my own ·':'With support ·'} {p[0]}</h2>
 <div role="status">{failed?'This change could not be saved.':phase==='done'?'Self-check saved. ':''}
 {delay?'Try again in about '+Math.ceil(delay/3600000)+' hours.':Date.now()-note.at>=14*86400000?'Welcome back. Start with one sentence.':'Ready for a fresh sentence.'}</div>
 {phase!=='try'&&phase!=='check'?<>
 <details><summary>Last practice example</summary>{note.scene<3&&<p>{lesson.steps[note.scene].goal}</p>}<p lang={lesson.lang}>{example}</p></details>
 <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>
 <button type="button" className="btn btn-primary" onClick={()=>{change('try');event('reply_review_start')}}>Try a new sentence</button>
 <button type="button" className="btn" onClick={()=>update({...note,rating:note.rating==='solo'?'help':'solo'})}>{note.rating==='solo'?'Correction: I needed help':'Correction: I did it alone'}</button>
 </div></>:<>
 <p role="status"><strong>{p[next===3?1:3]}</strong> Say it, sign it or write it down.</p>
 {phase==='try'?<button type="button" className="btn btn-primary" onClick={()=>change('check')}>Compare after trying</button>:<>
 <p lang={lesson.lang}>{p[next===3?2:4]}</p>
 <p>{p[5]} Other wording may work. Think back to your reply before you saw this example.</p>
 <Assess guided={false} save={rating=>{update({scene:next,rating,at:Date.now()});change('done');event('reply_review_'+rating)}}/>
 </>}
 <button type="button" className="btn" onClick={()=>change('ready')}>Leave without changing my review</button>
 </>}
 </section>
}
