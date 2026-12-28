import {useEffect,useRef,useState} from 'react';
import clips from '../lib/listeningClips.json';
import {analytics,DEMO_LANGUAGE as preference,EVENTO_CONSENTIMENTO} from '../lib/analytics';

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
 return <>
 <div className="br-var-pills" role="group" aria-label="Choose a situation">{scenes[id].map((s,i)=><button type="button" className={'br-var-pill'+(i===index?' on':'')} key={s[1]} aria-pressed={i===index} onClick={()=>{
 if(index===i)return;
 player.current?.pause();play(false);fail(false);setAnswer('');select(i);
 }}>{s[1]}</button>)}</div>
 <div key={index} className="first-turn">
 <p className="br-frase" lang={lang}>{clip.lines[0]}</p>
 <p className="br-nota">{translation}</p>
 <audio ref={player} preload="none" src={clip.audio[0]} onPlaying={()=>{play(true);void analytics.capture('audio_played',{...props,origin:'hero-gravacao'})}} onPause={()=>play(false)} onEnded={()=>play(false)} onError={()=>fail(true)}/>
 <button className="br-ouvir" type="button" aria-label={(playing?'Pause audio in ':'Listen and repeat in ')+name} onClick={()=>{
 const a=player.current;if(!a)return;
 if(!a.paused){a.pause();return}
 if(a.error)a.load();fail(false);void a.play().catch(()=>{if(a===player.current)fail(true)});
 }}>{playing?'Ⅱ Pause':'▶ Listen and repeat'}</button>
 {failed&&<p role="alert">Audio unavailable. Read the line above or try again.</p>}
 <p id="turn-task"><strong>{prompt}</strong></p>
 <div className="br-var-pills" role="group" aria-labelledby="turn-task">{options.map(option=><button type="button" key={option} lang={lang} aria-pressed={answer===option} className={'br-var-pill'+(answer===option?' on':'')} onClick={()=>{
 if(answer===option)return;
 setAnswer(option);void analytics.capture('guide_attempt',props);
 }}>{option}</button>)}</div>
 <div role="status">{answer&&<p><strong>{answer===yes?'That fits. ':'Try again. '}</strong>{why}</p>}</div>
 {answer===yes&&<><p><strong>Your turn.</strong> {next}</p><details onToggle={e=>{if(e.currentTarget.open)void analytics.capture('guide_model_opened',props)}}><summary>Say it, then check one answer</summary><strong lang={lang}>{model}</strong></details></>}
 </div>
 </>
}
