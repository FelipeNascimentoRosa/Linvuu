import {useEffect,useRef,useState} from 'react';
import {HomeCourseLink} from './HomeCourseLink';
import clips from '../lib/listeningClips.json';
import {analytics,DEMO_LANGUAGE as preference,EVENTO_CONSENTIMENTO} from '../lib/analytics';

const cast:Record<string,[string,string][]> = {
 br:[['coffee','Sami serves coffee and pão de queijo.'],['rafael','Leo shows a photo of a friend.']],
 es:[['terrace','Ana takes your order on a sunny terrace.'],['es-studio','Leo greets a colleague at the studio.']],
 de:[['hello','Sami waves from across the square.'],['de-office','Lia meets a colleague in the office.']],
 fr:[['riverside','Leo greets a friend by the river.'],['hello','Sami introduces himself in the square.']],
 ru:[['bakery','Inês stands behind the bakery counter.'],['br','Ana holds up a family picture.']]
};
type Scene=[number,string,string,string,string,string,string,string,string];
const scenes:Record<string,Scene[]>={
 br:[
 [0,'Café','Fine, thanks. Coffee?','Accept the coffee.','Sim, por favor.','Não, obrigado.','Sim accepts. Não turns it down.','Now ask for tea instead. Tea is chá.','Um chá, por favor.'],
 [1,'Friends','Who is he?','Introduce Rafael.','Ele é Rafael.','Eu sou Rafael.','Ele é introduces him. Eu sou introduces you.','Now introduce Ana. Use ela for she.','Ela é Ana.']],
 es:[
 [0,'Café','And some ham?','Decline politely.','No, gracias.','Sí, por favor.','Gracias softens a refusal. Sí accepts the offer.','Ask for just a coffee. Use solo and un café.','Solo un café, por favor.'],
 [1,'At work','Good morning, Mr Ruiz. How are you?','Keep the formal tone.','Bien, ¿y usted?','Bien, ¿y tú?','Usted matches the formal greeting. Tú fits a friend.','Now ask a friend how they are. Change está to estás.','¿Cómo estás?']],
 de:[
 [0,'Friends','Hello, Anna! How are you?','Ask your friend back.','Gut, und dir?','Gut, und Ihnen?','Dir is informal. Ihnen is the polite form.','Now thank a colleague and ask back formally.','Gut, danke! Und Ihnen?'],
 [1,'Introductions','Where are you from, Paul?','Say you’re from Brazil.','Aus Brasilien.','Nach Brasilien.','Aus gives your origin. Nach gives a destination here.','Now say you’re from Canada. Start with Ich komme.','Ich komme aus Kanada.']],
 fr:[
 [0,'Friends','Hi, Camille! How’s it going?','Ask a close friend back.','Bien, et toi ?','Bien, et vous ?','Toi fits a close friend. Vous is formal or plural.','Now thank a stranger and ask back politely.','Bien, merci. Et vous ?'],
 [2,'Introductions','Yes, I’m French. And you, are you French?','Reply as a Brazilian woman.','Je suis brésilienne.','Je suis brésilien.','Brésilienne is feminine. Brésilien is masculine.','Now introduce yourself as a Brazilian man.','Je suis brésilien.']],
 ru:[
 [0,'Bakery','Is this a cake?','Correct them. It’s a muffin.','Нет, это кекс.','Да, это торт.','Нет corrects the guess. Это points to the item without a separate word for “is”.','Now say it’s bread. Bread is хлеб.','Нет, это хлеб.'],
 [1,'Family','Who is this?','Introduce your mother.','Это мама.','Это папа.','Мама means mum. Папа means dad. Both end in -а.','Now introduce your sister. Sister is сестра́.','Это сестра́.']]
};

export function useDemoLanguage(active:boolean,choose:(id:string)=>void){
 const latest=useRef(choose);latest.current=choose;
 useEffect(()=>{
 if(!active)return;
 function clear(){try{if(analytics.choice()!=='yes')localStorage.removeItem(preference)}catch{/* optional */}}
 clear();
 try{const id=localStorage.getItem(preference);if(analytics.choice()==='yes'&&id&&Object.hasOwn(scenes,id))latest.current(id)}catch{/* optional */}
 window.addEventListener(EVENTO_CONSENTIMENTO,clear);window.addEventListener('storage',clear);
 return ()=>{window.removeEventListener(EVENTO_CONSENTIMENTO,clear);window.removeEventListener('storage',clear)};
 },[active]);
}
export function rememberDemo(id:string){
 try{if(analytics.choice()==='yes')localStorage.setItem(preference,id)}catch{/* optional */}
}
export function FirstTurn({id,name,lang}:{id:string;name:string;lang:string}){
 const [index,select]=useState(0);
 const [answer,setAnswer]=useState(''),[playing,play]=useState(false),[failed,fail]=useState(false);
 const player=useRef<HTMLAudioElement>(null);
 const [n,,translation,prompt,yes,no,why,next,model]=scenes[id][index];
 const clip=clips[id as keyof typeof clips][n];
 const options=(id.charCodeAt(0)+index)%2?[yes,no]:[no,yes];
 const props={page:'home',study_language:id};
 const [art,alt]=cast[id][index];
 const expression=answer===yes?'-smile':answer?'-hint':'';
 return <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,410px),1fr))',alignItems:'center'}}>
 <div style={{position:'relative',alignSelf:'stretch',minHeight:'clamp(156px,46vw,440px)'}}>
 <img src={'/scenes/'+art+expression+'.svg'} alt={alt} width={480} height={360} fetchPriority="high"
  style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 45%'}}/>
 <div style={{position:'absolute',bottom:10,left:12,margin:0,borderRadius:30,background:'var(--sc-paper)',padding:3,gap:2,maxWidth:'94%'}} className="br-var-pills" role="group" aria-label="Choose a situation">{scenes[id].map((s,i)=><button type="button" className={'br-var-pill'+(i===index?' on':'')} key={s[1]} aria-pressed={i===index} onClick={()=>{
 if(index===i)return;
 player.current?.pause();play(false);fail(false);setAnswer('');select(i);
 }}>{s[1]}</button>)}</div>
 </div>
 <div key={index} className="first-turn" style={{padding:'clamp(14px,2.5vw,32px)',margin:0,minWidth:0}}>
 <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
 <div style={{minWidth:0}}>
 <p className="br-frase" style={{fontSize:'clamp(22px,2.3vw,34px)',lineHeight:1.16}} lang={lang}>{clip.lines[0]}</p>
 <p className="br-nota">{translation}</p>
 </div>
 <audio ref={player} preload="none" src={clip.audio[0]} onPlaying={()=>{play(true);void analytics.capture('audio_played',{...props,origin:'hero-gravacao'})}} onPause={()=>play(false)} onEnded={()=>play(false)} onError={()=>fail(true)}/>
 <button className="br-ouvir" title={playing?'Pause':'Listen and repeat'} style={{padding:0,width:54,height:54,flexShrink:0,justifyContent:'center',background:'var(--piloto-verde)',color:'var(--piloto-menta)'}} type="button" aria-label={(playing?'Pause audio in ':'Listen and repeat in ')+name} onClick={()=>{
 const a=player.current;if(!a)return;
 if(!a.paused){a.pause();return}
 if(a.error)a.load();fail(false);void a.play().catch(()=>{if(a===player.current)fail(true)});
 }}><span aria-hidden="true">{playing?'Ⅱ':'▶'}</span></button>
 </div>
 {failed&&<p role="alert">Audio unavailable. Read the line above or try again.</p>}
 <p id="turn-task" style={{marginTop:6}}><strong>{prompt}</strong></p>
 <div className="br-var-pills" role="group" aria-labelledby="turn-task">{options.map(option=><button type="button" key={option} lang={lang} aria-pressed={answer===option} style={{flex:'1 1 auto',borderRadius:14,minHeight:48,fontWeight:600,paddingInline:8}} className={'br-var-pill'+(answer===option?' on':'')} onClick={()=>{
 if(answer===option)return;
 setAnswer(option);void analytics.capture('guide_attempt',props);
 }}>{option}</button>)}</div>
 <div role="status" style={{fontSize:"1rem",lineHeight:1.4}}>{answer&&<p><strong>{answer===yes?'That fits. ':'Try again. '}</strong>{why}</p>}</div>
 {answer===yes&&<><label htmlFor="turn-own"><strong>Your turn.</strong> {next}</label>
 <input id="turn-own" type="text" autoComplete="off" maxLength={160} spellCheck={false} placeholder="Say it or type it here" style={{minWidth:0,width:"100%",borderRadius:12,border:"1px solid currentColor",padding:"10px 12px",font:"inherit",background:"var(--papel-claro)",color:"var(--verde-floresta)"}}/>
 <details onToggle={e=>{if(e.currentTarget.open)void analytics.capture('guide_model_opened',props)}}><summary>Compare with a possible reply</summary><strong lang={lang}>{model}</strong></details></>}
 <div className="br-palco-prox" style={{marginTop:4,paddingTop:10}}>
  <HomeCourseLink cta="home_comecar" className="br-hero-cta" to={'/curso/'+id+'/dia/1'}>Start {name} <span aria-hidden="true">→</span></HomeCourseLink>
  <p className="br-hero-fino">Two free lessons · No card needed</p>
 </div>
 </div>
 </div>
}
