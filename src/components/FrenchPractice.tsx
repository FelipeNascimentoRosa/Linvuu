import {useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {guideAction} from '../lib/globalJourney';
import {useDestinoSessao} from '../lib/useDestinoSessao';

const scenes=[
 ['du-cafe-vs-un-cafe','Order for two','v2/fr/256db0a8','Pardon, monsieur… Un café, c’est bon ?','Excuse me, sir… Would a coffee be OK?',
 'Listen for the pause after monsieur. In c’est, ce loses its vowel before est. The t stays silent before bon.',
 ['Say you drink coffee and ask for one cup.','Je bois du café. Un café, merci.','Oui, je prends du café. Une tasse, merci.','Du leaves the amount open. Un or une counts a serving or a cup.'],
 ['A friend joins you. Order two coffees, one with milk.','Deux cafés, dont un avec du lait, merci.','Un café noir et un café au lait, s’il vous plaît.','In deux cafés the number carries the plural aloud. The s on cafés is for the reader.']],
 ['pas-de-vs-pas-du','Turn down a refill','v2/fr/c6935507','Je ne suis pas fatigué.','I’m not tired.',
 'The vowel in ne is faint. Listen for the n before suis. The s in pas is silent before f. Fatiguée sounds the same as fatigué.',
 ['A colleague offers coffee to wake you up. Decline it and ask for tea.','Non merci, je ne veux pas de café. Je voudrais un thé.','Pas de café pour moi, merci. Un thé, s’il vous plaît.','A short refusal is polite with merci. De rules out coffee. Un counts the replacement drink.'],
 ['Now clarify that you like coffee but never drink it at night.','J’aime le café, mais je n’en bois jamais le soir.','J’aime bien le café, mais je ne bois jamais de café le soir.','Le names a preference. En stands in for de café. In casual speech you may hear j’en bois jamais. Keep ne in careful writing.']],
 ['y-vs-en-pronouns','Accept a cinema invitation','v2/fr/eaf2ee9e','Ça te dirait d’aller au cinéma ?','Would you feel like going to the movies?',
 'De becomes d’ before aller. The t of dirait stays silent before d’. Te suits a friend. For a polite invitation try Ça vous dirait… ?',
 ['You’re going there tonight. Accept without repeating au cinéma.','Oui, j’y vais ce soir.','Bonne idée ! On y va ce soir ?','Y points back to the cinema. Je becomes j’ before y. The second reply proposes a time.'],
 ['Tickets are on sale. Offer to buy two without saying billets again.','J’en prends deux, si tu veux.','Tu veux que j’en achète deux ?','En replaces the tickets, but keep deux. Lesson 14 introduces places in session 2 and quantities in session 3.']],
 ['depuis-vs-pendant','Check in at reception','fr/5e15d229','Vous restez combien de temps ?','How long are you staying?',
 'No z between vous and restez. The ending -ez sounds like é. Neither p nor s sounds in temps. In a formal email you could write Combien de temps restez-vous ?',
 ['Give the full length of a three-night stay.','Je reste trois nuits.','Je reste ici pendant trois nuits.','Pendant frames the whole stay and is optional here. A bounded stay can still be ahead of you.'],
 ['It’s Wednesday. Say you’ve been here since Monday, then give your arrival as two days ago.','Je suis ici depuis lundi. Je suis arrivé il y a deux jours.','Je suis là depuis lundi. Je suis arrivée il y a deux jours.','English uses “have been”. French keeps the present for the ongoing stay. Il y a dates the arrival. The extra e is silent.']],
 ['cest-vs-il-est','Introduce a colleague','v2/fr/4fb09c9b','Vous êtes madame Martin.','You’re Ms Martin.',
 'The z joining vous to êtes is a liaison. The t belongs to êtes itself. You still hear it before madame, but the final s is silent.',
 ['Point out Ms Martin to someone else. Then say she’s a doctor.','C’est madame Martin. Elle est médecin.','Là, c’est madame Martin. Elle est médecin.','C’est introduces a name. Elle est gives the profession without an article.'],
 ['Now praise her work as a doctor.','C’est une excellente médecin.','Elle est très compétente.','Use c’est with the full noun phrase. With elle est you can describe her directly. Compétente has an audible final t.']],
 ['avoir-vs-etre-passe-compose','Explain yesterday’s delay','v2/fr/8bd7dada','Le vol a été annulé.','The flight was cancelled.',
 'The l of vol runs into a. You also hear it in vol on its own, so this is linking an existing sound, not liaison. A été is the past of être. Annulé tells what happened to the flight.',
 ['Say you arrived at the airport yesterday and missed the flight. Imagine a different flight that did leave.','Hier, je suis arrivé à l’aéroport et j’ai raté mon vol.','Je suis arrivée à l’aéroport hier, mais j’ai manqué mon vol.','Arriver takes être. Rater and manquer here take avoir. The written e in arrivée does not change its sound.'],
 ['Which happened first? Say the plane had already left when you arrived.','Quand je suis arrivé, l’avion était déjà parti.','L’avion était déjà parti quand je suis arrivée.','The departure came first in both versions. For the earlier event change est parti to était parti. Lesson 38 ends A2 with a mock exam. Lesson 39 opens B1 with the plus-que-parfait.']]
] as const;

const url=(slug:string)=>'/gramatica/fr/'+slug+'#french-practice';
export function FrenchIndex(){
 return <section id="french-scenes" aria-labelledby="fr-scenes-heading">
 <h2 className="pagina-h2" id="fr-scenes-heading">Six French conversations to try for free</h2>
 <p>Listen or read, then answer twice as the situation changes. Start at the café or pick a scene.</p>
 <ol>{scenes.map(([slug,title])=><li key={slug}><Link to={url(slug)}>{title}</Link></li>)}</ol>
 </section>
}

function Reply({turn}:{turn:readonly [string,string,string,string]}){
 const input=useRef<HTMLTextAreaElement>(null);
 const [open,setOpen]=useState(false);
 const [prompt,a,b,why]=turn;
 return <div style={{marginBlock:20}}>
 <label><strong>{prompt}</strong>
 <textarea lang="fr" className="ph-no-capture" data-clarity-mask="true" ref={input} autoComplete="off" rows={2} style={{display:'block',width:'100%',boxSizing:'border-box',fontSize:16,padding:12,marginBlock:10,borderRadius:8}}/></label>
 <button type="button" className="chip" aria-expanded={open} onClick={()=>{
 if(!open){
 if(input.current?.value.trim())guideAction('guide_attempt');
 guideAction('guide_model_opened');
 }
 setOpen(!open);
 }}>{open?'Hide replies':'Compare two replies'}</button>
 {open&&<div role="status"><ol lang="fr"><li>{a}</li><li>{b}</li></ol><p>{why}</p></div>}
 </div>
}

export function FrenchPractice({slug,lesson,session}:{slug:string;lesson:number;session:number}){
 const destination=useDestinoSessao();
 const [error,setError]=useState(false);
 const [slow,setSlow]=useState(false);
 const audio=useRef<HTMLAudioElement>(null);
 const i=scenes.findIndex(s=>s[0]===slug);
 if(i<0)return null;
 const [,title,path,line,meaning,sound,first,second]=scenes[i];
 const next=scenes[(i+1)%scenes.length];
 const to=destination('fr',(lesson-1)*4+session);
 return <section id="french-practice" tabIndex={-1} className="gg-pratica" aria-labelledby="french-title" data-clarity-mask="true">
 <p>French conversation {i+1} of 6</p>
 <h2 id="french-title" className="mat-h2" style={{marginTop:12}}>{title}</h2>
 <audio ref={audio} aria-label="French conversation starter" controls preload="none" style={{width:'100%',maxWidth:370,display:'block'}} src={'/audio/'+path+'.mp3'} onError={()=>setError(true)} onPlaying={()=>setError(false)} onRateChange={e=>setSlow(e.currentTarget.playbackRate===0.75)}/>
 {error?<p role="alert">Audio unavailable. Read the transcript below or <button type="button" className="chip" onClick={()=>{audio.current?.load();audio.current?.play().catch(()=>setError(true))}}>retry audio</button>.</p>:
 <button type="button" className="chip" aria-pressed={slow} onClick={()=>{if(audio.current)audio.current.playbackRate=slow?1:0.75}}>Slow playback (0.75×)</button>}
 <details open={error||undefined}><summary>Read the transcript and listen for the sounds</summary>
 <p lang="fr">{line}</p><p>{meaning}</p><p>{sound}</p></details>
 <p className="mat-p">Speak or type in French. Compare your meaning with the examples. No recording or automatic grading.</p>
 <Reply turn={first}/><Reply turn={second}/>
 <p><Link to={url(next[0])}>Next conversation · {next[1]} →</Link></p>
 <p><Link to={to}>{to==='/assinatura'?'See plans for ':''}French lesson {lesson}, session {session} (subscription)</Link> · <Link to="/curso/fr#french-scenes">All conversations</Link></p>
 </section>
}
