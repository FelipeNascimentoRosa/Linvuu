import {LessonLink} from '../components/LessonLink';
import {Conversation,Everyday} from '../components/Conversation';
import {speechText} from '../lib/speechText';
import {routes} from '../lib/libraryIntents';
import {PracticeLink} from '../components/PracticeLink';
import {guideAction,onModelToggle} from '../lib/globalJourney';
import {workshops} from '../lib/travelWorkshops';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import {stops} from '../lib/travel';
import recordings from '../lib/travelRecordings.json';
import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {travelLanguages,travelAt,trips,travelHome,travelTitle,travelDescription} from '../lib/travel';
import {travelLines} from '../lib/travelLines';
import {usePageTitle} from '../lib/usePageTitle';
import NaoEncontrada from './NaoEncontrada';
import './Travel.css';

type Trip=typeof trips[number];
const fold=(v:string)=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const key='linvuu:travel:v1';
const tracks:Record<string,string>=recordings;
function savedKeys():string[]{
  try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value.filter(k=>typeof k==='string'):[]}catch{return []}
}
const tips:Record<string,string[]>={
  br:['Portão means boarding gate. Saída is the way out of the building.','Vou ficar means “I’ll stay”. Swap cinco for dois to say two days.','A diária is the rate for one night. Troco is the money you get back.','Estou com dor de works with both cabeça and garganta.','Descer literally means to go down. On a bus, it means to get off.'],
  es:['Puerta alone can mean a door. At an airport, look for puerta de embarque.','Me quedo means “I’m staying”. Change cinco to tres for a three-day stay.','Habitaciones are rooms. Camas are beds. Ask for dos camas if you want to share a room.','Use me duele with one body part. The definite article replaces English “my”.','Billete is common in Spain. In many parts of Latin America you’ll hear boleto.'],
  fr:['A correspondance is a connection. Follow correspondances if you have another flight.','Je reste takes the duration directly. Try Je reste deux jours.','A chambre is a room. A lit is a bed. A dortoir is a shared sleeping space.','J’ai mal à la works for both tête and gorge.','An arrêt is a stop. A station is where you catch the metro.'],
  de:['Ausgang is the exit. For a connecting flight, look for Anschlussflüge.','Use Ich bleibe plus a length of time. Try Ich bleibe zwei Tage.','Zimmer looks the same in the singular and plural. Zwei tells the receptionist you need two.','German puts the body part first in Kopfschmerzen and Halsschmerzen.','Umsteigen means to change trains or buses. Aussteigen means to get off.'],
  ru:['Вы́ход means exit. Вы́ход на поса́дку is the boarding gate.','На пять дней is for five days. To say two days, change both words to два дня.','Номера́ means rooms, but after два you need но́мера. Listen for the stress shift.','The body part comes after боли́т. Try switching from голова́ to го́рло.','Идёт can describe a bus route. Вы́йти means to get off in this question.'],
};
function RouteMap({current}:{current?:Trip}){
  return <nav aria-label="Travel stages" className="trip-map">{travelLanguages.filter(l=>!current||l.id===current.language.id).map(l=>
    <section key={l.id} id={l.slug}><h2>{l.name}</h2><ol>{trips.filter(t=>t.language.id===l.id).map(t=><li key={t.path}><Link to={t.path} aria-current={t.path===current?.path?'page':undefined}>{t.stop.label}</Link></li>)}</ol></section>)}</nav>;
}
function Stage({trip}:{trip:Trip}){
  const {language:l,index,stop}=trip;
  const [saved,setSaved]=useState<string[]>(savedKeys);
  const [only,filter]=useState(false),[query,search]=useState(''),[slow,slower]=useState(false);
  const [active,playing]=useState(''),[message,notify]=useState('');
  const token=useRef(0);
  const player=useRef<HTMLAudioElement>(null);

  const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
  const [available,enable]=useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>{
    const el=player.current;
    return ()=>{token.current++;clearTimeout(timer.current);if(el){el.onended=null;el.onerror=null;el.pause()}}
  },[]);
  useEffect(()=>{
    if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance)return;
    const synth=window.speechSynthesis;
    const sync=()=>setVoices(synth.getVoices());
    enable(true);sync();synth.addEventListener?.('voiceschanged',sync);
    return ()=>{token.current++;synth.removeEventListener?.('voiceschanged',sync);synth.cancel()};
  },[]);
  const voice=voices.find(v=>v.lang.replace('_','-')===l.lang)??voices.find(v=>v.lang.split(/[-_]/)[0]===l.lang.split('-')[0]);
  function speak(k:string,text:string){
    const n=++token.current;clearTimeout(timer.current);
    if(available)speechSynthesis.cancel();
    const audio=player.current;
    audio?.pause();
    playing('');notify('');
    if(active===k)return;
    const file=tracks[l.id+':'+text];
    if(file&&audio){
      audio.src=file;
      audio.playbackRate=slow?0.75:1;
      playing(k);
      const fail=()=>{if(n===token.current){playing('');notify('Recording unavailable. Try again or show the written phrase.')}};
      audio.onended=()=>{if(n===token.current)playing('')};
      audio.onerror=fail;
      audio.play().catch(fail);
      return;
    }
    if(!voice){notify('No matching device voice. Use the written phrase.');return}
    const msg=new SpeechSynthesisUtterance(speechText(l.id,text));
    msg.lang=l.lang;if(voice)msg.voice=voice;msg.rate=slow ? 0.73 : 1;
    const timeout=timer.current=setTimeout(()=>{if(token.current===n){speechSynthesis.cancel();end(true)}},25000);
    function end(error:boolean){window.clearTimeout(timeout);if(token.current!==n)return;playing('');if(error)notify('Playback unavailable. Read the phrase or install a matching speech voice on your device.')};
    msg.onend=()=>end(false);msg.onerror=()=>end(true);playing(k);
    try{speechSynthesis.speak(msg)}catch{end(true)}
  }
  const all=trips.filter(t=>t.language.id===l.id).flatMap(t=>travelLines[l.id][t.index].map((text,i)=>({text,i,t,k:t.path+'#'+i,en:travelLines.en[t.index][i]})));
  const results=all.filter(r=>(only?saved.includes(r.k):query.trim()||r.t.index===index)&&fold(r.text+' '+r.en).includes(fold(query.trim())));
  const workshop=workshops[l.id]?.[index-5];
  const destination=useDestinoSessao();
  const [phase,setPhase]=useState(0);
  const [draft,write]=useState('');
  const [second,writeSecond]=useState('');
  const next=trips.find(t=>t.language.id===l.id&&t.index===index+1);
  return <>
    <nav aria-label="Breadcrumb"><Link to={travelHome}>Travel phrasebook</Link> / <Link to={"/curso/"+l.id}>{l.name}</Link> · {index+1} of {stops.length}</nav>
    <h1 className="pagina-h1">{l.name} · {stop.label}</h1>
    <p className="lead">{stop.intro}</p>
    <nav className="trip-jump" aria-label="Use this phrasebook">
      <a href="#quick">Quick reference</a><a href="#conversation">Conversation</a>
      <a href="#practice">Recall</a>
    </nav>
    <Conversation language={l} index={index}/>
    <PracticeLink>Practise your reply</PracticeLink>
    {stop.slug==='public-transport' && <section id="missed-train" tabIndex={-1} aria-labelledby="missed-title" style={{maxWidth:'58ch'}}>
      <h2 id="missed-title">What if I missed the train?</h2>
      <p><strong lang={l.lang}>{routes[l.id][9]}</strong> I missed the train.</p>
      {l.id==='ru'&&<p>A woman says <span lang="ru">Я опозда́ла на по́езд.</span></p>}
      <p>Tell the clerk what happened. Now ask when the next train leaves.</p>
      <details><summary>Check the follow-up question</summary><p lang={l.lang}>{routes[l.id][10]}</p></details>
      <p><Link to={'/curso/'+l.id+'/dia/1'}>Start free lesson 1 in {l.name}</Link></p>
    </section>}
    <details><summary>All {stops.length} stops</summary><RouteMap current={trip}/></details>
    {workshop && <aside id="practice" tabIndex={-1} aria-label="Speaking practice">
      <h2>What would you say?</h2>
      <p><strong lang={l.lang}>{travelLines[l.id][index][0]}</strong></p>
      <details><summary>What did they ask?</summary>{travelLines.en[index][0]}</details>
      <p>{stop.challenge} Say it aloud or type it below. Compare your wording with one possible reply.</p>
      <label>Your reply in {l.name}
        <input type="text" className="ph-no-capture" lang={l.lang} autoComplete="off" value={draft} onChange={e=>write(e.target.value)}/>
      </label>
      <p><button aria-expanded={phase>0} onClick={()=>{if(!phase){if(draft.trim())guideAction('guide_attempt');guideAction('guide_model_opened')}setPhase(phase?0:1)}}>{phase?'Hide the example':'Compare my reply'}</button></p>
      <div hidden={!phase}>
        <strong lang={l.lang}>{travelLines[l.id][index][1]}</strong>
        <p>{workshop[1]}</p>
        <h3>Change the situation</h3>
        <p>{workshop[2]}</p>
        <label>Try it in {l.name}<input type="text" className="ph-no-capture" lang={l.lang} autoComplete="off" value={second} onChange={e=>writeSecond(e.target.value)}/></label>
        <p><button aria-expanded={phase===2} onClick={()=>{if(phase!==2){if(second.trim())guideAction('guide_attempt');guideAction('guide_model_opened')}setPhase(phase===2?1:2)}}>{phase===2?'Hide the comparison':'Check what changed'}</button></p>
        <div hidden={phase!==2}>
          <strong lang={l.lang}>{workshop[3]}</strong><p>{workshop[4]}</p>
          <button onClick={()=>{write('');writeSecond('');setPhase(0)}}>Try again without help</button>
        </div>
      </div>
      <p><small>Self-check only. Your words stay on this page. No microphone or automatic grading.</small></p>
    </aside>}
    <h2 id="quick" tabIndex={-1}>Quick reference</h2>
    <div className="trip-tools">
      <label>Search all {all.length} phrases<input type="search" placeholder={'English or '+l.name} value={query} onChange={e=>search(e.target.value)}/></label>
      <button aria-pressed={only} onClick={()=>filter(!only)}>Saved ({all.filter(r=>saved.includes(r.k)).length})</button>
      <label><input type="checkbox" checked={slow} onChange={e=>slower(e.target.checked)}/> Slow voice</label>
    </div>
    <audio ref={player} preload="none"/>
    <small>{available&&voice?'MP3 includes synthetic recordings. Device voice uses speech synthesis ('+voice.lang+').':'Only MP3 clips can play here. No matching device voice is available. All phrases are written below.'}</small>
    <div role="status">{message || (!results.length?'No phrases here. Clear the search or turn off Saved.':'')}</div>
    <ul className="trip-list" role="list">{results.map(({k,text,en,t,i})=><li key={k}>
      <div><strong lang={l.lang}>{text}</strong><span>{en}</span>
        {t.index===1&&[0,2,4].includes(i)&&<small>Officer</small>}
        {t.index!==index&&<Link to={t.path}>{t.stop.label}</Link>}</div>
      <div className="trip-actions">
        {(tracks[l.id+':'+text]||(available&&voice))&&<button data-source={tracks[l.id+':'+text]?'recording':'voice'} aria-label={(active===k?'Stop: ':tracks[l.id+':'+text]?'Play MP3: ':'Device voice: ')+en} onClick={()=>speak(k,text)}>{active===k?'Stop':tracks[l.id+':'+text]?'Play MP3':'Device voice'}</button>}
        <button aria-label={'Save: '+en} aria-pressed={saved.includes(k)} onClick={()=>{
          const update=saved.includes(k)?saved.filter(x=>x!==k):[...saved,k];
          setSaved(update);try{localStorage.setItem(key,JSON.stringify(update));notify('')}catch{notify('Saved for this page only. Device storage is unavailable.')}
        }}>{saved.includes(k)?'Saved':'Save'}</button>
      </div>
    </li>)}</ul>
    {!workshop ? <aside id="practice" tabIndex={-1}><h2>Try it without looking</h2><p>{stop.challenge}</p>
      <details onToggle={onModelToggle}><summary>Check your answer</summary><strong lang={l.lang}>{travelLines[l.id][index][stop.answer]}</strong></details>
      <p>{tips[l.id][index]}</p></aside> : <aside>
      <h2>Take it into a full lesson</h2>
      <p>Practise with dialogues, grammar in English and exercises in the {l.name} course. The first two lessons are free.</p>
      <LessonLink courseId={l.id} day={(workshop[0]-1)*4+1} to={destination(l.id,(workshop[0]-1)*4+1)}>Related lesson {workshop[0]} · {l.name} course (subscription)</LessonLink>
    </aside>}
    <div className="trip-next">{next?<Link to={next.path}>Next stop · {next.stop.label} →</Link>:<Link to={travelHome}>Return to the phrasebooks</Link>}
      <Link to={'/gramatica/'+l.id+'/beginner-listening-practice'}>Hear recorded {l.name} conversations</Link>
      <Link to={'/curso/'+l.id+'/dia/1'}>Start {l.name} lesson 1 free</Link></div>
  </>;
}
export default function Travel(){
  const location=useLocation();
  const path=location.pathname.replace(/\/+$/,'');
  const trip=travelAt(path);
  usePageTitle(trip?.title??travelTitle,trip?.description??travelDescription,['en'],!trip&&path!==travelHome);
  if(!trip&&path!==travelHome)return <NaoEncontrada/>;
  return <div className="pagina travel">{trip?<Stage key={path} trip={trip}/>:<>
    <h1 className="pagina-h1">Free travel phrasebooks</h1>
    <p className="lead">Start on the plane or jump to the place you need. Each language has {stops.length*8} phrases. Choose either reply at every stop, switch roles and clear up a misunderstanding. Save a few on this device and play them aloud with a compatible speech voice.</p>
    <nav className="trip-jump" aria-label="Jump to a language">{travelLanguages.map(l=><a key={l.id} href={'#'+l.slug}>{l.name}</a>)}</nav>
    <a href="#everyday">Family, work, appointments, housing and study ↓</a>
    <Everyday key={location.key}/>
    <RouteMap/>
    <Link to="/materiais-gratuitos#pocket-guides">Explore vocabulary and listening practice</Link>
  </>}</div>;
}
