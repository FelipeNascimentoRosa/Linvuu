import {LessonLink} from './LessonLink';
import {useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {analytics} from '../lib/analytics';
import {guideAction} from '../lib/globalJourney';
import {useDestinoSessao} from '../lib/useDestinoSessao';
const scenes=[
 ['saber-vs-conocer','At a party','¿Conoces a Inés?','Sí, sé que trabaja aquí.','Knowing where Inés works doesn’t say whether you’ve met her. Clear up the misunderstanding.','Say you know who she is but haven’t met her.','Sé quién es, pero no la conozco.','Sé quién es, pero todavía no nos conocemos.','Quién introduces information. La in la conozco refers to Inés.','Now you’re the host. Ask a friend whether they know your brother, then offer to introduce him.','¿Conoces a mi hermano? Te lo presento.','¿Conocés a mi hermano? Te lo presento.','The second uses vos with conocés, common around Buenos Aires. With tú, use conoces. Keep the personal a in both.'],
 ['ser-vs-estar-meaning','A first meeting','¿Qué tal tu nuevo compañero?','Es aburrido.','You meant that he feels bored, but you just called him boring. Repair the introduction.','Say he’s bored today. Don’t judge his personality.','Hoy está aburrido.','Se está aburriendo.','Está aburrido describes his state. Se está aburriendo describes what is happening to him.','Switch speakers. You meant that your colleague is ready to leave, not that she’s clever. What do you say?','Está lista para salir.','Ya está lista.','Es lista describes her as clever. Está lista tells us she’s ready. This contrast works with listo, not every adjective.'],
 ['gustar-me-gusta-vs-me-gustan','At the market','¿Te gusta esta camisa?','Me gustan los colores.','The seller thinks you like the shirt. You like only the colours.','Clarify that you like the colours but not the shirt.','Me gustan los colores, pero no me gusta la camisa.','Los colores me gustan, pero la camisa no.','English “I like” stays the same. In Spanish the colours are plural, so use gustan. Moving them to the front does not change agreement.','Now speak for yourself and a friend. You both like the shoes but prefer to wait.','Nos gustan los zapatos, pero preferimos esperar.','A los dos nos gustan los zapatos, pero vamos a esperar.','Nos changes who feels the preference. Los zapatos still calls for gustan. A las dos also works for two women.'],
 ['por-vs-para-in-spanish','On the way','¿Este autobús va para el centro?','Pasa por el centro.','The bus passes through the centre. You still don’t know where the route ends.','Ask whether the route ends downtown or just passes through.','¿Termina en el centro o solo pasa por allí?','¿Va hasta el centro o pasa por el centro y sigue?','Para can indicate direction or destination. It does not guarantee the last stop. Ask about the end explicitly.','Change scenes. A friend thinks you paid twenty euros on Ana’s behalf. Explain that you paid twenty euros for a gift intended for Ana.','Pagué veinte euros por un regalo para Ana.','Compré un regalo para Ana por veinte euros.','Por introduces the exchange. Para identifies the recipient. In Buenos Aires, you may hear colectivo for a city bus. In Mexico, camión can mean a bus in local context.'],
 ['lo-la-se-lo-se-la','At the checkout','¿Le diste la bolsa a Luis?','Sí, se lo di.','The cashier hears a reference to a masculine noun, perhaps the receipt. You meant the bag.','Correct yourself. Say you gave Luis the bag without repeating bolsa.','Perdón, se la di.','Sí, se la di a Luis.','English “it” hides the noun’s gender. La tracks bolsa, not Luis. Se replaces le before la.','Ask if the customer gave the receipt to Ana. Replace el recibo with a pronoun.','¿Se lo diste a Ana?','¿Se lo dio a Ana?','The first works with tú and with vos in many regions. The second can address a customer as usted. Lo still represents the receipt.'],
 ['preterite-vs-imperfect','A missed connection','¿Por qué no contestaste?','Esperé el tren.','Your friend needs to know what was happening at the moment of the call. Put the call inside the scene.','Say you were boarding the train when your friend called.','Subía al tren cuando me llamaste.','Estaba subiendo al tren cuando me llamaste.','Subí presents boarding as a whole. Subía and estaba subiendo let us hear the call while you were getting on.','You’re the friend now. Explain that you called twice this morning. It’s still morning.','Esta mañana te llamé dos veces.','Esta mañana te he llamado dos veces.','Both report completed calls. The simple form is common in much of Latin America. The compound form is common in this setting in much of Spain. Usage varies within each region.']
];
const translations=[
 ['Do you know Inés?','Yes, I know she works here.'],
 ['What’s your new colleague like?','He’s boring.'],
 ['Do you like this shirt?','I like the colours.'],
 ['Is this bus heading downtown?','It goes through downtown.'],
 ['Did you give Luis the bag?','Yes, I gave it to him.'],
 ['Why didn’t you answer?','I waited for the train.']
];
const url=(slug:string)=>'/gramatica/es/'+slug+'#spanish-practice';
export function SpanishIndex(){
 return <section className="curso-materiais" aria-labelledby="spanish-scenes"><h2 className="pagina-h2" id="spanish-scenes">Six conversations where one word changes the message</h2>
 <p>Read both sides, clear up a misunderstanding, then switch roles. Compare your Spanish with two possible replies.</p>
 <ul className="curso-materiais-lista">{scenes.map(([slug,title,a])=><li key={slug}><Link to={url(slug)}>{title} · <span lang="es">{a}</span></Link></li>)}</ul></section>
}
function Turn({lines,second=false}:{lines:string[];second?:boolean}){
 const [prompt,a,b,note]=lines;
 const input=useRef<HTMLTextAreaElement>(null);
 const [open,show]=useState(false),[rated,rate]=useState(false);
 function compare(independent:boolean){
  if(!open){
   if(input.current?.value.trim())guideAction('guide_attempt');
   if(second&&!rated){
    void analytics.capture(independent?'spanish_transfer_self_reported':'spanish_transfer_supported',{page:'grammar_guide',study_language:'es'});
    rate(true);
   }
   guideAction('guide_model_opened');
  }
  show(!open);
 }
 return <div>
 <h3 className="mat-h3">{second?'Switch roles':'Repair the message'}</h3>
 <p className="mat-p">{prompt}</p>
 <label>Say it aloud or write in Spanish
 <textarea ref={input} rows={2} autoComplete="off" spellCheck={false} lang="es" className="ph-no-capture" data-clarity-mask="true" style={{display:'block',width:'100%',boxSizing:'border-box',fontSize:16,padding:12,marginBlock:10,borderRadius:8}}/></label>
 <div className="chips">
 {second&&!rated&&<button type="button" className="chip" onClick={()=>compare(true)}>I answered without a hint</button>}
 <button type="button" className="chip" aria-expanded={open} onClick={()=>compare(false)}>{open?'Hide examples':second&&!rated?'I need an example':'Compare two replies'}</button>
 </div>
 {open&&<div role="status"><ol><li lang="es">{a}</li><li lang="es">{b}</li></ol><p className="mat-p">{note}</p></div>}
 </div>
}
export function SpanishPractice({slug,lesson,session}:{slug:string;lesson:number;session:number}){
 const destination=useDestinoSessao();
 const i=scenes.findIndex(s=>s[0]===slug);if(i<0)return null;
 const scene=scenes[i],next=scenes[(i+1)%scenes.length];
 const to=destination('es',(lesson-1)*4+session);
 return <section id="spanish-practice" tabIndex={-1} className="gg-pratica" aria-labelledby="spanish-title" data-clarity-mask="true">
 <p>Conversation {i+1} of 6 · Spanish</p>
 <h2 className="mat-h2" id="spanish-title" style={{marginTop:12}}>{scene[1]}</h2>
 <p className="mat-p"><strong>Speaker A</strong> · <span lang="es">{scene[2]}</span></p>
 <p className="mat-p"><strong>Speaker B</strong> · <span lang="es">{scene[3]}</span></p>
 <details><summary>Read the exchange in English</summary><p>A · {translations[i][0]}</p><p>B · {translations[i][1]}</p></details>
 <p className="mat-p">{scene[4]}</p>
 <Turn lines={scene.slice(5,9)}/><Turn lines={scene.slice(9)} second/>
 <p className="mat-p">Compare the meaning, not just the exact wording. You assess your own reply. No speech or writing is graded.</p>
 <p className="mat-p"><Link to={url(next[0])}>Next conversation · {next[1]} →</Link></p>
 <p className="mat-p"><LessonLink courseId={'es'} day={(lesson-1)*4+session} to={to}>{to==='/assinatura'?'See plans for ':''}Spanish lesson {lesson}, session {session} (subscription)</LessonLink> · <Link to="/curso/es#spanish-scenes">All conversations</Link></p>
 </section>
}
