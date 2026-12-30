import type {Etapa} from '../../lib/aula/roteiro';
import type {ResultadosSessao} from '../../lib/aula/registroFinal';
import {guideFor,progressFor,storyBeat} from '../../lib/aula/lessonStories';

export function LessonJourney({id,steps,index,results}:{id:string;steps:Etapa[];index:number;results:ResultadosSessao}){
 const guide=guideFor(id);
 if(!guide)return null;
 const [name,art]=guide;
 const [title,prompt]=storyBeat(steps[index]);
 const {ex,voc}=progressFor(steps,results);
 const review=ex.review+voc.review;
 const ending=steps[index].tipo==='fechamento';
 const reaction=ending&&ex.seen+voc.seen>0?'-smile':review?'-hint':'';
 return <aside data-journey="" aria-label="Session notebook" style={{border:'1px solid var(--piloto-borda)',borderRadius:18,padding:12,minWidth:0}}>
  <div style={{display:'flex',alignItems:'center',gap:12}}>
   <img alt="" src={'/scenes/'+art+reaction+'.svg'} width={76} height={76} style={{borderRadius:16,objectFit:'cover',width:'clamp(60px,16vw,94px)',height:'auto',aspectRatio:1,flexShrink:0}}/>
   <div style={{lineHeight:1.38}}><strong>{name} · {title}</strong><div>{prompt}</div></div>
  </div>
  <details open={ending||undefined}>
   <summary style={{cursor:'pointer',paddingTop:12,minHeight:44,fontWeight:650}}>Practice notes{ex.total>0?' · '+ex.seen+' of '+ex.total+' exercises':voc.total>0?' · '+voc.seen+' of '+voc.total+' words':''}</summary>
   {([[ex,'Exercises answered'],[voc,'Words self-rated']] as const).map(([data,label])=>data.total>0&&
    <div key={label} style={{marginBlock:8}}>
     {label} · {data.seen}/{data.total}
     <progress aria-label={label} max={data.total} value={data.seen} style={{display:'block',width:'100%',height:10,accentColor:'var(--piloto-verde)'}}/>
    </div>)}
   <div>{ex.review} to revisit from first attempts · {voc.review} words marked for review</div>
   {steps[index+1]&&<div>Next · {storyBeat(steps[index+1])[0]}</div>}
   <small>Moving through the lesson changes your place. These counts change only when you finish a set or rate a word.</small>
  </details>
 </aside>;
}
