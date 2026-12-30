import {useState} from 'react';
import type {SessaoAula,Bloco} from '../../lib/aulas';
import {guideFor} from '../../lib/aula/lessonStories';

const directions:Record<Bloco['tipo'],string>={
 intro:'Picture the person you’ll be talking to. What would you like to tell them?',
 revisao:'Try one line from memory before looking at your notes.',
 palavras:'Choose a word you can use in a conversation today.',
 alfabeto:'Pick a letter and find it again in a word. What sound does it make there?',
 dialogo:'Take one role. Before the next turn, imagine what you would say.',
 texto:'Look for one detail you could tell a friend about later.',
 gramatica:'Change one part of an example. Which other words need to change with it?',
 exercicios:'Try the exercise first. Then explain what made you choose that form.',
 producao:'Say or sign your own line. Now change the person, place or time.'
};

// Optional self-report. Only a choice index and a stage are kept in this tab.
export function ClassicStory({id,session,index,storage}:{id:string;session:SessaoAula;index:number;storage:string}){
 const words=[...new Set(session.blocos.flatMap(b=>b.tipo==='palavras'?b.itens.map(x=>x.ru):[]))].slice(0,4);
 const [choice,select]=useState(()=>{
  try{
   const saved=JSON.parse(sessionStorage.getItem(storage)||'null');
   if(Number.isInteger(saved?.word)&&saved.word>=0&&saved.word<Math.max(words.length,1)&&[1,2,3].includes(saved.stage))return {word:Number(saved.word),stage:Number(saved.stage)};
  }catch{/* The activity also works without storage. */}
  return {word:0,stage:0};
 });
 const guide=guideFor(id);
 if(!guide)return null;
 const {word,stage}=choice;
 const [name,art]=guide;
 const block=session.blocos[index];
 function change(next:number,selected=word){
  select({word:selected,stage:next});
  try{
   if(next)sessionStorage.setItem(storage,JSON.stringify({word:selected,stage:next}));
   else sessionStorage.removeItem(storage);
  }catch{/* Tab-only state. */}
 }
 return <aside data-classic-story="" aria-label="Conversation challenge" style={{border:'1px solid currentColor',borderRadius:18,padding:12,marginBlock:14}}>
  <div style={{display:'flex',gap:12,alignItems:'center'}}>
   <img width={78} height={78} alt="" src={'/scenes/'+art+(stage===3?'-smile':stage?'-hint':'')+'.svg'} style={{objectFit:'cover',borderRadius:14,flexShrink:0,width:'clamp(58px,16vw,90px)',height:'auto',aspectRatio:1}}/>
   <div style={{lineHeight:1.4,minWidth:0}}><strong>{name} · {index+1}/{session.blocos.length}</strong><div>{directions[block.tipo]}</div></div>
  </div>
  <details>
   <summary style={{cursor:'pointer',paddingBlock:12,fontWeight:650}}>Make it yours · {stage}/3</summary>
   <progress aria-label="Optional speaking challenge" max={3} value={stage} style={{width:'100%',height:10}}/>
   <div aria-live="polite" style={{overflowWrap:'anywhere',marginBlock:8}}>
    {stage===0?(words.length?'Choose a word from this session to use in your own sentence.':'Choose a phrase from this session to use in your own sentence.'):
      <>{words.length>0&&<strong lang={id==='br'?'pt-BR':id}>{words[word]} · </strong>}
       {stage===1?'Say or sign a sentence with it. Make it true for you.':stage===2?'Change one detail. Say the new sentence without looking at a model.':'You reported two versions. Could someone tell what changed?'}</>}
   </div>
   {stage===0&&words.length>0?<div style={{display:'flex',flexWrap:'wrap',gap:8}}>{words.map((w,i)=>
    <button key={w} className="btn btn-ghost" type="button" style={{whiteSpace:'normal',overflowWrap:'anywhere',maxWidth:'100%'}} lang={id==='br'?'pt-BR':id} onClick={()=>change(1,i)}>{w}</button>)}</div>:
    <button type="button" className="btn btn-ghost" onClick={()=>change((stage+1)%4)}>{['I chose a phrase','I tried my sentence','I tried a new version','Start over'][stage]}</button>}
   <div><small>Optional self-check. No recording or grade.</small></div>
  </details>
 </aside>;
}
