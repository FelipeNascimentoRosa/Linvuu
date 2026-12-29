import {Link} from 'react-router-dom';
import {travelLanguages} from '../lib/travel';
import {routes} from '../lib/libraryIntents';

export function IntentLibrary({language='',start=0}:{language?:string;start?:number}){
 const langs=travelLanguages.filter(l=>!language||language===l.id);
 if(!langs.length)return null;
 return <section aria-labelledby="intent-heading" id="intent-library" style={{marginBlock:20,maxWidth:'66ch'}}>
 <h2 className="pagina-h2" id="intent-heading">{['Which rule do you need?','What does it mean?','What do you need to say?'][start]}</h2>
 <p>{language?'Try a question or search this language.':'Choose a language for a quick example and a way to practise.'}</p>
 <button className="btn btn-ghost" type="button" aria-haspopup="dialog" onClick={()=>window.dispatchEvent(new CustomEvent('lv-find',{detail:{language}}))}>Search by word or question</button>
 {langs.map(({id,name,lang,slug})=>{
 const [guide,rule,line,why,meaning,word,translation,clip,hint,missed]=routes[id];
 const base='/gramatica/'+id+'/';
 const panels=[
 ['Rule',rule,line,why,base+guide,'Compare examples'],
 ['Meaning',meaning,word,translation,base+'200-most-common-words','Explore 200 words'],
 ['Situation','How do I say I missed the train?',missed,id==='ru'?'A woman would say Я опозда́ла на по́езд. Ask when the next one leaves.':'Now ask when the next train leaves.','/travel-phrasebook/'+slug+'/public-transport','At the station'],
 ['Sound','Can I catch the reply?',clip,hint,base+'beginner-listening-practice','Listen with a transcript']
 ];
 const content=<>
 {panels.slice(start).concat(panels.slice(0,start)).map(([kind,title,sample,note,path,label])=>
 <article key={kind} style={{paddingBlock:12,borderBottom:'1px solid currentColor'}}>
 <small>{kind}</small><h3 className="mat-h3" style={{marginBlock:6}}>{title}</h3>
 <p style={{marginBlock:6}}><strong lang={lang}>{sample}</strong> {note}</p>
 <div style={{display:'flex',gap:'6px 18px',flexWrap:'wrap'}}>
 <Link to={path}>{label}</Link>
 <Link to={path+(kind==='Situation'?'#missed-train':'#practice')} aria-label={'Practise '+kind.toLowerCase()+' in '+name}>Practise →</Link>
 </div>
 </article>)}
 <p><Link to={'/curso/'+id+'/dia/1'}>Start free lesson 1 in {name}</Link> · <Link to={'/curso/'+id}>Course outline</Link></p>
 </>;
 return <details key={id} style={{borderBottom:'1px solid currentColor'}}>
 <summary style={{cursor:'pointer',paddingBlock:14}}><strong>{name}</strong> · <span lang={lang}>{panels[start][2]}</span></summary>
 {content}</details>;
 })}
 </section>
}
