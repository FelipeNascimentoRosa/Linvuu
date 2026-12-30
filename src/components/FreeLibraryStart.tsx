import {useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {listening} from '../lib/listening';
import {pockets} from '../lib/pockets';
import {routes} from '../lib/libraryIntents';
import {travelLanguages} from '../lib/travel';
import {listeningScenes} from '../lib/listeningScenes';

export function FreeLibraryStart(){
  const {state}=useLocation();
  const [language,choose]=useState(()=>listening.find(item=>item.id===state?.libraryLanguage)?.id??listening[0].id);
  const current=listening.find(item=>item.id===language)!;
  const pocket=pockets.find(item=>item.id===language)!;
  const travel=travelLanguages.find(item=>item.id===language)!;
  const [rule,question,line,why]=routes[language];

  return <section aria-labelledby="free-start" style={{marginBlock:24,border:'1px solid var(--linha)',borderRadius:20,overflow:'hidden',background:'var(--papel-claro)'}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,290px),1fr))'}}>
      <img src={'/scenes/'+listeningScenes[language][0]+'.svg'} alt="" width={480} height={360} style={{width:'100%',height:'100%',maxHeight:320,objectFit:'cover',aspectRatio:'7/4'}}/>
      <div style={{padding:'clamp(16px,3vw,32px)'}}>
        <h2 id="free-start" className="mat-h2" style={{marginTop:0}}>Find something to practise</h2>
        <label htmlFor="free-study-language"><strong>Study language</strong></label>
        <select id="free-study-language" value={language} onChange={event=>choose(event.target.value)} style={{display:'block',width:'100%',minHeight:46,padding:8,marginBlock:'6px 14px',font:'inherit',color:'var(--fg-1)',background:'var(--papel-claro)'}}>
          {listening.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}
        </select>
        <div role="group" aria-label={'Practise '+current.name} style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <Link className="btn btn-primary" to={current.path+'#practice'}>Hear a conversation</Link>
          <Link className="btn btn-ghost" to={current.path+'#audio-library'}>Find an audio clip</Link>
        </div>
        <p><Link to={pocket.path}>Look up 200 common words</Link> · <Link to={'/travel-phrasebook/'+travel.slug+'/airport'}>Practise for a trip</Link></p>
      </div>
    </div>
    <div style={{padding:'14px clamp(16px,3vw,28px)',borderTop:'1px solid var(--linha)'}}>
      <p style={{margin:0}}><Link to={'/gramatica/'+language+'/'+rule}><strong>{question}</strong></Link> <span lang={current.lang}>{line}</span> {why}</p>
    </div>
  </section>;
}
