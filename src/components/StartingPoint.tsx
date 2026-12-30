import {LessonLink} from './LessonLink';
import {useState,useRef,useEffect} from 'react';
import {Link} from 'react-router-dom';
import clips from '../lib/listeningClips.json';
import {analytics} from '../lib/analytics';
import {precosDo,SESSOES_GRATIS,SESSOES_POR_AULA} from '../config/planos';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import s from './DiagnosticoNivel.module.css';

const paths={
 br:['Brazilian Portuguese','First words and greetings','Pronouns and ser',153,'Who is he?','Where is he?','Is she ready?','Say “I’m from Brazil.”','Eu sou do Brasil.','Put these events in order: Quando cheguei, a aula já tinha começado.','The class started before I arrived. Tinha começado marks the earlier action.','Sou do Brasil.'],
 es:['Spanish','The alphabet and first greetings','Pronouns and ser',153,'How are you, Mr Ruiz?','Where do you live, Mr Ruiz?','What is your name, Mr Ruiz?','Introduce a friend named Ana.','Ella es Ana.','Which happened first? Cuando llamé, Ana ya había salido.','Ana left before I called. Había salido marks the earlier action.','Te presento a Ana.'],
 fr:['French','The alphabet and first greetings','Je suis, tu es, il est',153,'Would a coffee be fine?','How much is the coffee?','Is the café open?','Tell someone your name is Sam.','Je m’appelle Sam.','Explain the missed connection: Quand elle est arrivée, le bus était déjà parti.','The bus left before she arrived. Était parti places the departure earlier.','Moi, c’est Sam.'],
 de:['German','Easy vowels and consonants','Ich heiße…',185,'Where are you from, Paul?','Where are you going, Paul?','How are you, Paul?','Say “My name is Sam.”','Ich heiße Sam.','Join the ideas: Das ist der Mann. Er wohnt hier.','Das ist der Mann, der hier wohnt. Der is the subject. Wohnt moves to the end.','Mein Name ist Sam.'],
 ru:['Russian','Listen before you speak · Group 1','Hello, world! · Alphabet group 3',197,'Who is this?','Where is this?','What time is it?','Introduce yourself as Sasha.','Меня зовут Саша.','Which sentence says the book is finished? Я читал книгу. / Я прочитал книгу.','Я прочитал книгу. The perfective прочитал presents a completed reading.','Я Саша.']
} as const;
type Id=keyof typeof paths;
const goals=['Travel','Family','Study','Conversation'];
const prompts=['You need a room for two nights. Ask for it, then change the number of nights.',
 'Talk about a relative. Change one person or detail and repeat the sentence.',
 'Ask for a word to be written down. Then ask about another word.',
 'Ask the other person to speak more slowly. Then try the first conversation again.'];
const models:Record<Id,string[]>={
 br:['Queria um quarto por duas noites.','A gente mora perto da minha irmã.','Pode escrever essa palavra?','Pode falar mais devagar?'],
 es:['Quisiera una habitación para dos noches.','Mi hermana conoce a mi amigo Pablo.','¿Puede escribir esa palabra?','¿Puede hablar más despacio?'],
 fr:['Je voudrais une chambre pour deux nuits.','Mon frère habite ici depuis deux ans.','Vous pouvez écrire ce mot ?','Vous pouvez parler plus lentement ?'],
 de:['Ich hätte gern ein Zimmer für zwei Nächte.','Das ist meine Schwester. Kennst du sie?','Können Sie das Wort aufschreiben?','Können Sie bitte langsamer sprechen?'],
 ru:['Мне нужен номер на две ночи.','Это моя сестра. Ты её знаешь?','Можете написать это слово?','Говорите, пожалуйста, помедленнее.']
};
const tools=['/travel-phrasebook/','/gramatica/','/gramatica/','/gramatica/'];
const slugs={br:'brazilian-portuguese',es:'spanish',fr:'french',de:'german',ru:'russian'};
const family={br:'a-gente-vs-nos',es:'saber-vs-conocer',fr:'depuis-vs-pendant',de:'du-ihr-vs-sie',ru:'ty-vs-vy-and-menya-zovut'};
const actions=['Ask for a room at a hotel','Talk about people you know','Build a word list for class','Answer a speaker without the transcript'];
function resource(id:Id,g:number){
 return tools[g]+(g===0?slugs[id]+'/hotel':id+'/'+[ '',family[id],'200-most-common-words','beginner-listening-practice'][g]);
}
export function CourseRange({code}:{code:string}){
 if(!Object.hasOwn(paths,code))return null;
 const id=code as Id;
 const [name,first,,,meaning,,,,,challenge,answer]=paths[id];
 return <details className={s.range}><summary>{name} · {id==='de'?'Beginner to B2':id==='ru'?'Beginner to B1':'A1 to B1'} · Try two tasks</summary>
 <p><strong>First conversation.</strong> {first}. What is the speaker asking?</p>
 <p lang={id==='br'?'pt-BR':id}>{clips[id][1].lines[0]}</p><details><summary>Check the meaning</summary><p>{meaning}</p></details>
 <p><strong>B1.</strong> {challenge}</p><details><summary>Check the B1 task</summary><p>{answer}</p></details>
 <Link to={'/curso/'+id}>Explore {name} lessons →</Link></details>
}
export function StartingPoint({initial}:{initial?:string}){
 const start=initial&&Object.hasOwn(paths,initial)?initial as Id:null;
 const [id,setId]=useState<Id>(start??'br');
 const [editing,edit]=useState(false);
 const [step,go]=useState(-1),[goal,setGoal]=useState(0),[known,setKnown]=useState(false);
 const [read,setRead]=useState(false),[heard,setHeard]=useState(false),[failed,fail]=useState(false);
 const [choice,pick]=useState(-1),[word,mark]=useState(-1),[shown,reveal]=useState(false),[solo,rate]=useState(false);
 const modal=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),player=useRef<HTMLAudioElement>(null);
 const [name,first,second,b1,meaning,wrong,other,task,example,challenge,explanation,alternate]=paths[id];
 const clip=clips[id][1],lang=id==='br'?'pt-BR':id;
 const destination=useDestinoSessao();
 const options=[meaning,wrong,other],offset=Object.keys(paths).indexOf(id)%3;
 const agree=known&&choice===0&&word===0&&solo;
 const day=agree?1+SESSOES_POR_AULA:1;
 useEffect(()=>{const audio=player.current;return ()=>audio?.pause()},[step]);
 function reset(){pick(-1);mark(-1);reveal(false);rate(false);setRead(false);setHeard(false);fail(false)}
 useEffect(()=>{
 const el=modal.current;if(!el)return;
 if(step<0){el.close();return}
 if(!el.open)el.showModal();
 el.scrollTop=0;heading.current?.focus({preventScroll:true});
 },[step]);
 const link=(n:number,label:string)=><LessonLink courseId={id} day={n} className={s.ctaFinal} to={destination(id,n)} onClick={()=>go(-1)}>{label}</LessonLink>;
 const recognition:Record<Id,string[]>={br:['Eu sou Ana.','Eu é Ana.'],es:['Soy de Madrid.','Estoy de Madrid.'],fr:['Je suis Sam.','Je es Sam.'],de:['Ich heiße Sam.','Ich heißt Sam.'],ru:['Это мама.','Это маму.']};
 const correct=recognition[id][0];
 return <section id="starting-lesson" className={s.faixa} aria-label="Choose a starting lesson">
 <div className={s.faixaTexto}><strong>Where should you start?</strong><p>Try a short check in English. You can read instead of listening. No microphone or account needed.</p></div>
 <button type="button" className={s.abrirBtn} onClick={()=>{reset();edit(false);if(start)setId(start);go(start?1:0)}}>Find my starting lesson</button>
 <dialog ref={modal} className={s.modal} onCancel={()=>go(-1)} aria-labelledby="check-title">
 {step>=0&&<div className={s.corpo}>
 <div className={s.topo}><h2 tabIndex={-1} ref={heading} id="check-title">{step===0?'Choose a language':name+' · '+['','Your goal','Experience','Meaning','Patterns','Your turn','Starting point'][step]}</h2>
 <button className={s.fechar} aria-label="Close check" onClick={()=>go(-1)}>×</button></div>
 {step===0&&<div className={s.grade}>{(Object.keys(paths) as Id[]).map(k=><button key={k} className={s.opcao} onClick={()=>{if(k!==id)reset();setId(k);go(1)}}>{paths[k][0]}</button>)}</div>}
 {step===1&&<><p>What would you like to do first? We’ll keep a practice link for that goal with your result.</p><div className={s.grade}>{goals.map((g,i)=><button className={s.opcao} key={g} aria-pressed={goal===i} onClick={()=>{setGoal(i);go(editing?6:2);edit(false)}}>{g} · {actions[i]}</button>)}</div></>}
 {step===2&&<><p>Have you used {name} before?</p><div className={s.grade}>{['I’m starting fresh','I’ve studied or spoken it before'].map((t,i)=><button key={t} className={s.opcao} aria-pressed={known===!!i} onClick={()=>{setKnown(!!i);go(3)}}>{t}</button>)}</div></>}
 {step===3&&<>
 <p>What does the speaker ask?</p>
 <audio preload="none" ref={player} src={clip.audio[0]} onEnded={()=>setHeard(true)} onPlaying={()=>void analytics.capture('audio_played',{page:'diagnostic',study_language:id,origin:'diagnostic-gravacao'})} onError={()=>fail(true)}/>
 <div className={s.acoesFim}><button className={s.audioBtn} onClick={()=>{if(player.current?.error)player.current.load();fail(false);void player.current?.play().catch(()=>fail(true))}}>Play audio clip</button>
 <button className={s.opcao} onClick={()=>setRead(true)}>Read instead</button></div>
 {failed&&<p role="alert">Audio unavailable. Choose Read instead or try again.</p>}
 {read&&<p lang={lang}>{clip.lines[0]}</p>}
 {(read||heard)&&<div className={s.grade}>{[0,1,2].map(i=><button className={s.opcao} key={i} onClick={()=>{pick((i+offset)%3);go(4)}}>{options[(i+offset)%3]}</button>)}</div>}</>}
 {step===4&&<><p>Which sentence is grammatically correct?</p><div className={s.grade}>{recognition[id].slice().sort((a,b)=>a.localeCompare(b,lang)).map(t=><button key={t} lang={lang} className={s.opcao} onClick={()=>{mark(Number(t!==correct));go(5)}}>{t}</button>)}</div></>}
 {step===5&&<><p>{task} Say it aloud or write it privately before checking.</p>
 {!shown?<button className={s.abrirBtn} onClick={()=>reveal(true)}>Compare my answer</button>:<>
 <p lang={lang}>{example} / {alternate}</p><p>These are two possible answers. How did it go?</p>
 <div className={s.grade}>{['I needed the example','I made my own sentence first'].map((t,i)=><button key={t} className={s.opcao} onClick={()=>{rate(!!i);void analytics.capture('guide_attempt',{page:'diagnostic',study_language:id});go(6)}}>{t}</button>)}</div></>}
 </>}
 {step===6&&<div className={s.resultado}>
 <div className={s.badgeNivel}><strong>Lesson {agree?2:1} · {agree?second:first}</strong>
 <p>{agree?'You recognised both patterns and reported making a sentence independently. Try the second lesson.':!known?'Start with the sounds and first exchanges.':choice!==0?'Build confidence with short questions before moving on.':word!==0?'Start with short sentence patterns and repeat them with a new subject.':'Use the first lesson to practise recalling a line without a model.'}</p></div>
 <p>{read?'Reading (listening not tested)':'Listening'} · {choice===0?'Matched':'Review'}: {meaning}</p>
 <p>Recognition · {word===0?'Matched':'Review'}: <span lang={lang}>{correct}</span></p>
 <p>Production · {solo?'Independent':'With support'} (self-reported). This is a study suggestion, not a proficiency rating.</p>
 <div className={s.acoesFim}>{link(day,'Start the suggested lesson free')}</div>
 <LessonLink courseId={id} day={agree?1:5} to={destination(id,agree?1:5)} onClick={()=>go(-1)}>{agree?'Start from zero':'Try Lesson 2 instead'}</LessonLink>
 <div key={goal}><strong>{goals[goal]} · Try it now</strong>
 <p>{prompts[goal]}</p>
 <details><summary>Compare with an example</summary><p lang={lang}>{models[id][goal]}</p></details>
 <Link onClick={()=>go(-1)} to={resource(id,goal)}>{actions[goal]} →</Link></div>
 <details><summary>Already comfortable? Try a B1 task</summary><p>{challenge}</p><details><summary>Check the answer</summary><p>{explanation}</p></details>
 <LessonLink courseId={id} day={b1} onClick={()=>go(-1)} to={destination(id,b1)}>{destination(id,b1)==="/assinatura"?"See plans for B1 practice":"Open the B1 session · subscription required"}</LessonLink></details>
 <button className={s.opcao} onClick={()=>{edit(true);go(1)}}>Change goal</button>
 <p>Each lesson has {SESSOES_POR_AULA} sessions of 30 minutes. Your first {SESSOES_GRATIS} sessions are free. Full access costs {precosDo('en').mensal} per month.</p>
 </div>}
 {step>0&&step<6&&<div className={s.acoesFim}>
 <button className={s.opcao} onClick={()=>{if(editing){edit(false);go(6)}else go(step-1)}}>Back</button>{link(1,'Start from zero')}</div>}
 </div>}</dialog></section>
}
