import {useState} from 'react';
import {Link} from 'react-router-dom';
import {onModelToggle} from '../lib/globalJourney';

export function ListeningReply({id,lang,index,day,task,model}:{id:string;lang:string;index:number;day:number;task:string;model:string}){
 const [draft,write]=useState('');
 return <div data-listening-reply="" style={{marginBlock:'1rem',padding:'12px 0',borderBlockStart:'1px solid var(--linha)'}}>
   <label htmlFor={'listen-reply-'+index}><strong>Your turn.</strong> {task}</label>
   <input id={'listen-reply-'+index} type="text" lang={lang} className="ph-no-capture" data-clarity-mask="true"
     value={draft} onChange={event=>write(event.target.value)} placeholder="Say it or type it here" autoComplete="off"
     spellCheck={false} maxLength={180} style={{display:'block',width:'100%',padding:10,marginBlock:8,minHeight:44,font:'inherit',color:'var(--fg-1)',background:'var(--papel-claro)'}}/>
   <details onToggle={onModelToggle}><summary>Check one possible answer</summary><p lang={lang}>{model}</p></details>
   <Link to={'/curso/'+id+'/dia/'+day}>Practise this exchange in lesson {Math.ceil(day/4)}, session {(day-1)%4+1} · Free</Link>
 </div>;
}
