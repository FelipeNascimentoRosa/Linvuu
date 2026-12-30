import {LessonLink} from './LessonLink';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import {PracticeReply} from './PracticeReply';

const scenes=[
 ['du-ihr-vs-sie','Restaurant','Ask for a table','der Tisch · die Tische',
 'Ask a member of staff politely whether they have a table for two. Start with the verb.',
 ['Haben','Sie','einen Tisch','für zwei Personen?'],
 'A yes-or-no question starts with the verb. Formal Sie takes haben. Der Tisch becomes einen Tisch as the object of haben.',
 ['Ask a friend if they have a reservation.','Hast du reserviert?','Hast du eine Reservierung?','Use du with one friend. Die Reservierung becomes eine Reservierung. The plural is die Reservierungen.'],
 ['Ask two friends together.','Habt ihr reserviert?','Habt ihr einen Tisch reserviert?','Informal plural ihr takes habt. Formal Sie can address one or more people.']],
 ['nicht-vs-kein','Restaurant','Change the order','der Käse · die Käsesorten (types of cheese)',
 'Say you don’t eat cheese. Begin with the subject.',
 ['Ich','esse','keinen Käse.'],
 'English can use “don’t” for both a food and a preference. Here you rule out cheese entirely. Masculine accusative gives keinen.',
 ['Ask for a salad without cheese.','Einen Salat ohne Käse, bitte.','Ich hätte gern einen Salat ohne Käse.','Der Salat becomes einen Salat. For two, ask for zwei Salate. Ohne names the ingredient to leave out.'],
 ['Now the salad is fine but the soup is cold. Say the soup isn’t hot.','Die Suppe ist nicht heiß.','Heiß ist die Suppe nicht.','Nicht negates heiß. The second version stresses the temperature. Die Suppe becomes die Suppen in the plural.']],
 ['zum-bahnhof-vs-am-bahnhof','Station','Find your friend','der Bahnhof · die Bahnhöfe / der Park · die Parks',
 'Walk through the park to the station. Start with “I” and give the route before the destination.',
 ['Ich','gehe','durch den Park','zum Bahnhof.'],
 'Durch takes the accusative. Zu takes the dative even with a destination. Zum means zu dem. Once you arrive, say Ich bin am Bahnhof.',
 ['You enter the park, then jog inside it. Give both sentences and explain the case change in your own words.','Ich gehe in den Park. Ich jogge im Park.','Ich laufe in den Park. Dann laufe ich im Park.','In den Park gives the goal. Im Park gives the setting. In both versions you move twice.'],
 ['Invent another route. Choose a different destination and say where you wait.','Ich gehe zur Schule. Ich warte vor der Schule.','Ich gehe zum Hotel. Ich warte im Hotel.','Die Schule becomes zur Schule and das Hotel becomes zum Hotel. The waiting place takes dative here because vor and in describe location.']],
 ['gestern-perfekt-word-order','Station','Report a late train','der Zug · die Züge',
 'The train left late yesterday evening. Put the time phrase first.',
 ['Gestern Abend','ist','der Zug','spät','abgefahren.'],
 'Gestern Abend fills one slot. The auxiliary ist comes next. In the present you would split abfahren into Der Zug fährt spät ab.',
 ['You arrived at ten. Start with yesterday.','Gestern bin ich um zehn angekommen.','Gestern bin ich um zehn Uhr angekommen.','Ich bin becomes gestern bin ich. Ankommen takes sein.'],
 ['Then you called home. Put dann first.','Dann habe ich zu Hause angerufen.','Dann habe ich meine Familie angerufen.','Use haben for the call. An stays attached in angerufen.']],
 ['accusative-vs-dative-in','Home','Unpack the boxes','die Küche · die Küchen / der Karton · die Kartons',
 'Carry the box into the kitchen. Begin with “I”.',
 ['Ich','trage','den Karton','in die Küche.'],
 'Den Karton is the object. In die Küche marks the destination. Once inside, say Ich bin in der Küche.',
 ['Put a key on the table and tell your flatmate where it is.','Ich lege den Schlüssel auf den Tisch. Er liegt auf dem Tisch.','Ich lege den Schlüssel auf den Tisch. Jetzt liegt er auf dem Tisch.','Auf den marks the new position. Auf dem locates the key. Der Schlüssel and die Schlüssel sound alike apart from the article.'],
 ['You are walking around inside the kitchen. Explain why movement alone does not decide the case.','Ich gehe in der Küche auf und ab.','Ich laufe in der Küche herum.','The kitchen is the setting for the whole walk. Both replies use dative despite the movement.']],
 ['weil-vs-denn-word-order','Home','Explain a move','die Wohnung · die Wohnungen',
 'Complete “Ich ziehe um,” with weil. Say the flat is too small.',
 ['weil','die Wohnung','zu klein','ist.'],
 'In standard written German, weil sends the finite verb to the end. In the main clause, umziehen splits into ziehe and um.',
 ['Give the same reason with denn.','Ich ziehe um, denn die Wohnung ist zu klein.','Ich ziehe um, denn meine Wohnung ist zu klein.','Denn joins two main clauses. Count from die Wohnung. Ist occupies the next slot.'],
 ['Start with yesterday. Tell a friend you moved because you needed more space.','Gestern bin ich umgezogen, weil ich mehr Platz brauchte.','Gestern bin ich umgezogen, denn ich brauchte mehr Platz.','For moving house use bin umgezogen. The two connectors put brauchte in different places.']]
] as const;
const url=(slug:string)=>'/gramatica/de/'+slug+'#german-practice';

export function GermanIndex(){
 return <section id="german-scenes" aria-labelledby="de-scenes-heading">
 <h2 className="pagina-h2" id="de-scenes-heading">Three free German workshops</h2>
 <p>Build a sentence, then change the situation and answer in your own words.</p>
 {scenes.map(([slug,place,title],i)=>i%2===0&&<p key={slug}><strong>{place}</strong> · <Link to={url(slug)}>{title}</Link> → <Link to={url(scenes[i+1][0])}>{scenes[i+1][2]}</Link></p>)}
 </section>
}

export function GermanPractice({slug,lesson,session}:{slug:string;lesson:number;session:number}){
 const destination=useDestinoSessao();
 const [order,setOrder]=useState<number[]>([]);
 const i=scenes.findIndex(s=>s[0]===slug);
 if(i<0)return null;
 const [,place,title,nouns,prompt,parts,why,first,second]=scenes[i];
 const next=scenes[(i+1)%scenes.length];
 const to=destination('de',(lesson-1)*4+session);
 const complete=order.length===parts.length;
 const match=complete&&order.every((v,j)=>v===j);
 return <section id="german-practice" tabIndex={-1} className="gg-pratica" aria-labelledby="german-title" data-clarity-mask="true">
 <p>{place} · German scene {i+1} of 6</p>
 <h2 id="german-title" className="mat-h2" style={{marginTop:12}}>{title}</h2>
 <p lang="de">{nouns}</p><p>{prompt}</p>
 <div className="chips">{parts.map((_,j)=>{
 const k=(j+2)%parts.length;
 return <button type="button" className="chip" key={k} lang="de" disabled={order.includes(k)} onClick={()=>setOrder([...order,k])}>{parts[k]}</button>
 })}</div>
 <div role="status" aria-atomic="true">
 <p lang="de">{order.map(k=>parts[k]).join(' ')}</p>
 {complete&&<p>{match?'That fits the prompt. ':'Check the requested starting point and the verb position. '}{why}</p>}
 </div>
 <div className="chips"><button type="button" className="chip" disabled={!order.length} onClick={()=>setOrder(order.slice(0,-1))}>Undo</button>
 <button type="button" className="chip" disabled={!order.length} onClick={()=>setOrder([])}>Start over</button></div>
 <details><summary>Check the sentence</summary><p lang="de">{parts.join(' ')}</p><p>{why}</p></details>
 <p className="mat-p">Now speak or type your own replies. Compare the meaning yourself. Your free answers are not graded.</p>
 <PracticeReply lang="de" turn={first}/><PracticeReply lang="de" turn={second}/>
 <p><Link to={url(next[0])}>Next scene · {next[2]} →</Link></p>
 <p><LessonLink courseId={'de'} day={(lesson-1)*4+session} to={to}>{to==='/assinatura'?'See plans for ':''}German lesson {lesson}, session {session} (subscription)</LessonLink> · <Link to="/curso/de#german-scenes">All workshops</Link></p>
 </section>
}
