import {LessonLink} from './LessonLink';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useDestinoSessao} from '../lib/useDestinoSessao';
import {PracticeReply} from './PracticeReply';

const scenes=[
 ['cyrillic-letters-that-look-english','Read a market sign','РЫ́НОК','Which sounds belong to Р and Н?',
 ['p and h','r and n'],1,'Р is the Russian r and Н is n. The accent marks the first vowel.',
 'Read the word for a wound. Which begins with r and has n in the middle?',['ра́на','па́па'],0,'Read the two open syllables ра́-на. Па́па means dad.',
 ['Read НОРА aloud, stressing the last vowel. Then say “Here is a burrow.”','Вот нора́.','Вот она́, нора́.','Н gives n, Р gives r. The first о is unstressed. The second reply points it out more emphatically.'],
 ['Say “Everyone is here”, then change it to “Everything is here”.','Все здесь. Всё здесь.','Все тут. Всё тут.','Keep the dots in всё. They change what you hear and what you mean.']],
 ['ty-vs-vy-and-menya-zovut','Introduce yourself','Как вас зову́т?','One adult you just met asks this. Who does вас refer to?',
 ['You, politely','The speaker'],0,'Вас is the person being addressed. The plural verb literally means “they call”.',
 'Reply as Anna. Choose the form that means “me”.',['Я зову́т А́нна.','Меня́ зову́т А́нна.'],1,'English starts with “my name”. Russian puts the person being called in the object form меня́.',
 ['Ask a child their name, then ask an adult politely.','Как тебя́ зову́т? Как вас зову́т?','А тебя́ как зову́т? А вас как зову́т?','А turns the question back to the other person. Зову́т stays fixed.'],
 ['Introduce yourself and say what you do. Use your own name and job if you like.','Меня́ зову́т Ива́н. Я рабо́таю врачо́м.','Меня́ зову́т А́нна. Я рабо́таю учи́телем.','With рабо́тать, the job can take the instrumental. Compare Я врач with Я рабо́таю врачо́м.']],
 ['russian-accusative-animate-inanimate','Change your order','Да́йте, пожа́луйста, но́вую кни́гу.','Which part names the thing being handed over?',
 ['The request verb','The new book'],1,'Ask “Give what?” before looking at endings. The book is the direct object.',
 'Swap in a new map, но́вая ка́рта. Which words follow да́йте?',['но́вую ка́рту','но́вая ка́рта'],0,'Both the adjective and noun follow the object into the accusative.',
 ['Order black coffee, then cold water. Start from чёрный ко́фе and холо́дная вода́.','Мне чёрный ко́фе, пожа́луйста. И холо́дную во́ду.','Да́йте, пожа́луйста, чёрный ко́фе и холо́дную во́ду.','Ко́фе does not decline. Notice ё in чёрный and the stress shift in вода́ → во́ду.'],
 ['You see a student and a table. Now make both plural.','Я ви́жу студе́нта и стол. Я ви́жу студе́нтов и столы́.','Я ви́жу студе́нтку и стол. Я ви́жу студе́нток и столы́.','Animate plural objects look like the genitive. The tables keep the nominative plural form.']],
 ['u-menya-yest-vs-net','Find a missing ticket','У меня́ есть биле́т.','What does биле́т name here?',
 ['Something present','The owner'],0,'У меня́ identifies the holder. The ticket is the thing that exists.',
 'You check again. No ticket.',['У меня́ нет биле́т.','У меня́ нет биле́та.'],1,'Нет puts the missing item in the genitive. The owner phrase stays the same.',
 ['Say you have a passport but no ticket.','У меня́ есть па́спорт, но нет биле́та.','Па́спорт у меня́ есть, а биле́та нет.','The second version contrasts the items by bringing them forward.'],
 ['Give your friend the ticket. Then say your friend has it.','Я даю́ биле́т дру́гу. У дру́га есть биле́т.','Я даю́ биле́т подру́ге. У подру́ги есть биле́т.','The recipient takes dative. After у the holder takes genitive.']],
 ['v-shkolu-vs-v-shkole','Explain the route','Я иду́ в шко́лу.','What job does the school do in this sentence?',
 ['Setting for an activity','Destination'],1,'The question is куда́? The school is the goal, so в takes accusative.',
 'You are already inside the school and walking along a corridor. Which opening locates you?',['В шко́ле','В шко́лу'],0,'Где? The school is the setting. Movement can happen entirely inside it.',
 ['You head to the library and then work there. Say both sentences and explain the change.','Я иду́ в библиоте́ку. Я рабо́таю в библиоте́ке.','Я иду́ в библиоте́ку. В библиоте́ке я рабо́таю.','В библиоте́ку gives the destination. В библиоте́ке locates the work. English changes “to” to “in”. Russian keeps в.'],
 ['Say where the teachers work, first at one school, then at several.','Учителя́ рабо́тают в шко́ле. Учителя́ рабо́тают в шко́лах.','Они́ рабо́тают в одно́й шко́ле. Они́ рабо́тают в ра́зных шко́лах.','Location stays prepositional. В шко́лах is plural. Compare на уро́ках (in lessons) and о шко́лах (about schools).']],
 ['idti-vs-khodit-russian-motion','Change the journey','Ка́ждый день я хожу́ в шко́лу.','What does ка́ждый день tell you?',
 ['This is a routine','This is one trip in progress'],0,'Хожу́ fits repeated walks. The goal remains в шко́лу.',
 'You are on a bus to school right now.',['Я иду́ в шко́лу.','Я е́ду в шко́лу.'],1,'For this trip by transport use е́ду. Иду́ would put you on foot.',
 ['Describe a regular bus journey to work, then the trip you are making now.','Обы́чно я е́зжу на рабо́ту на авто́бусе. Сейча́с я е́ду на рабо́ту.','Я ча́сто е́зжу на рабо́ту на авто́бусе. Сейча́с я е́ду туда́.','Е́зжу gives a pattern. Е́ду follows a single journey. The verb changes independently of the destination.'],
 ['Explain a change of plan. You usually walk but today you are riding because it’s raining.','Обы́чно я хожу́ пешко́м, но сего́дня е́ду на авто́бусе, потому́ что идёт дождь.','Я обы́чно хожу́ пешко́м. Сего́дня идёт дождь, поэ́тому я е́ду на метро́.','Потому́ что introduces the reason. Поэ́тому introduces the consequence. Try another destination and give your own reason.']]
] as const;
const url=(slug:string)=>'/gramatica/ru/'+slug+'#russian-practice';

export function RussianIndex(){
 return <section style={{maxWidth:"58ch"}} id="russian-scenes" aria-labelledby="ru-scenes-heading">
 <h2 className="pagina-h2" id="ru-scenes-heading">From Cyrillic to a change of plans</h2>
 <p>Try six free scenes in English. Read a sign, change an order and explain how you get to school. You can answer aloud without a Russian keyboard.</p>
 <ol>{scenes.map(([slug,title])=><li key={slug}><Link to={url(slug)}>{title}</Link></li>)}</ol>
 <details><summary>How Felipe teaches the cases</summary>
 <p>Start with the alphabet. Learn a noun with its gender, match an adjective to it and add a present-tense verb. Then give the noun a job. In <span lang="ru">Я пишу́ ру́чкой</span> (I write with a pen), the pen is the tool. That’s the instrumental.</p>
 <p>Locate one thing with the prepositional. Compare singular and plural subjects in the nominative. Return to places and topics with <span lang="ru">в, на, о</span> in the plural. Then ask what you want (accusative), who receives it (dative) and what’s missing (genitive).</p>
 <p>At A2, revisit all six cases in both numbers and add verbs of motion. At B1, explain a change of plan using prepositions, reflexive verbs and a reason. This practice route sits alongside the numbered course.</p>
 </details>
 <details><summary>About Felipe and the Russian grammar book</summary>
 <p>Felipe Nascimento Rosa draws on eight years of private teaching. He and Luiza Nascimento Rosa wrote <cite lang="pt-BR">Gramática russa A1–A2</cite> in Portuguese. These English exercises start with the same question. What is the noun doing here?</p>
 <p>The Linvuu subscription is self-study in English. <a href="https://www.udemy.com/user/felipe-valeeva-rosa/">Felipe’s Udemy profile</a> lists separate teaching work. <Link to="/russo-online">Private lessons in Portuguese</Link> are arranged separately.</p>
 </details>
 </section>
}

function Choice({prompt,options,correct,why}:{prompt:string;options:readonly string[];correct:number;why:string}){
 const [pick,setPick]=useState<number>();
 return <div style={{marginBlock:16}}><p><strong>{prompt}</strong></p>
 <div className="chips">{options.map((o,j)=><button key={o} type="button" className="chip" aria-pressed={pick===j} lang={/[а-яё]/i.test(o)?'ru':'en'} onClick={()=>setPick(j)}>{o}</button>)}</div>
 <p role="status">{pick!==undefined&&<>{pick===correct?'That fits. ':'Try again. '}{why}</>}</p></div>
}

export function RussianPractice({slug,lesson,session}:{slug:string;lesson:number;session:number}){
 const destination=useDestinoSessao();
 const i=scenes.findIndex(s=>s[0]===slug);
 if(i<0)return null;
 const [,title,line,prompt,options,right,why,change,forms,key,note,first,second]=scenes[i];
 const next=scenes[(i+1)%scenes.length];
 const to=destination('ru',(lesson-1)*4+session);
 return <section style={{maxWidth:"58ch"}} id="russian-practice" tabIndex={-1} className="gg-pratica" aria-labelledby="russian-title" data-clarity-mask="true">
 <p>Russian scene {i+1} of 6</p>
 <h2 id="russian-title" className="mat-h2" style={{marginTop:12}}>{title}</h2>
 <p lang="ru" className="mat-h3">{line}</p>
 <Choice prompt={prompt} options={options} correct={right} why={why}/>
 <Choice prompt={change} options={forms} correct={key} why={note}/>
 <p>Say or type your own reply. Check your meaning against the examples. No recording or automatic grading of free answers.</p>
 <PracticeReply lang="ru" turn={first}/><PracticeReply lang="ru" turn={second}/>
 <p><Link to={url(next[0])}>Next scene · {next[1]} →</Link></p>
 <p><LessonLink courseId={'ru'} day={(lesson-1)*4+session} to={to}>{to==='/assinatura'?'See plans for ':''}Russian lesson {lesson}, session {session} (subscription)</LessonLink> · <Link to="/curso/ru#russian-scenes">All scenes</Link></p>
 </section>
}
