import {useRef,useState} from 'react';
import {guideAction} from '../lib/globalJourney';
export function PracticeReply({turn,lang}:{lang:'de'|'fr'|'ru';turn:readonly [string,string,string,string]}){
 const input=useRef<HTMLTextAreaElement>(null);
 const [open,setOpen]=useState(false);
 const [prompt,a,b,why]=turn;
 return <div style={{marginBlock:20}}>
 <label><strong>{prompt}</strong>
 <textarea lang={lang} className="ph-no-capture" data-clarity-mask="true" ref={input} autoComplete="off" rows={2} style={{display:'block',width:'100%',boxSizing:'border-box',fontSize:16,padding:12,marginBlock:10,borderRadius:8}}/></label>
 <button type="button" className="chip" aria-expanded={open} onClick={()=>{
 if(!open){
 if(input.current?.value.trim())guideAction('guide_attempt');
 guideAction('guide_model_opened');
 }
 setOpen(!open);
 }}>{open?'Hide replies':'Compare two replies'}</button>
 {open&&<div role="status"><ol lang={lang}><li>{a}</li><li>{b}</li></ol><p>{why}</p></div>}
 </div>
}


