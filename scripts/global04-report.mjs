import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
// Non-overlapping 30-minute windows beginning with a consented homepage view.
export function measure(rows){
 const sessions=new Map(),times=[],languages={};
 let visits=0,attempts=0,lessons=0;
 for(const row of rows.slice().sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp))){
  const p=row.properties,t=Date.parse(row.timestamp),id=row.distinct_id;
  if(!id||!Number.isFinite(t)||p?.platform!=='web'||p.environment!=='production'||p.domain!=='linvuu.com')continue;
  const session=sessions.get(id);
  if(!session||t-session.start>=1800000){
   if(row.event==='page_viewed'&&p.page==='home'){visits++;sessions.set(id,{start:t})}
   continue;
  }
  if(!session.lang&&row.event==='guide_attempt'&&p.page==='home'&&['br','es','fr','de','ru'].includes(p.study_language)){
   session.lang=p.study_language;attempts++;times.push((t-session.start)/1000);
   (languages[session.lang]??={attempts:0,lessons:0}).attempts++;
  }
  if(session.lang&&!session.done&&row.event==='lesson_started'&&p.study_language===session.lang&&p.lesson===1){
   session.done=true;lessons++;languages[session.lang].lessons++;
  }
 }
 times.sort((a,b)=>a-b);
 return {visits,attempts,lessons,attemptRate:visits?attempts/visits:null,lessonRate:attempts?lessons/attempts:null,
 medianSeconds:times.length?(times[Math.floor(times.length/2)]+times[Math.floor((times.length-1)/2)])/2:null,languages};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(process.argv[2]?measure(JSON.parse(readFileSync(process.argv[2],'utf8'))):'Unknown: no consented event export.');
}
