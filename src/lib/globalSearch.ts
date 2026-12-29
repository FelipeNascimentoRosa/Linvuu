import {daily} from './conversationPlan';
import {dialogue} from './conversations';
import {routes,topics} from './libraryIntents';
import clips from './listeningClips.json';
import titles from './globalTitles.json';
import {trips,travelLanguages} from './travel';
import {travelLines} from './travelLines';
import {questions} from './englishQuestions';
import {pockets} from './pockets';
import br from './pocket-br.json';
import de from './pocket-de.json';
import es from './pocket-es.json';
import fr from './pocket-fr.json';
import ru from './pocket-ru.json';

const words:Record<string,string[][]>={br,de,es,fr,ru};
const needs:Record<string,string>={
 airport:'plane airplane flying flight terminal departure arrival gate seat',
 'passport-control':'baggage luggage immigration border customs visa vacation',
 hotel:'hostel accommodation book a room reservation check in checkout stay',
 pharmacy:'chemist drugstore medicine prescription',
 'public-transport':'bus train subway metro ticket tram station underground',
 restaurant:'food meal dinner menu order coffee bill eat cafe',
 directions:'lost city map street way walking',
 shopping:'buy cost price change pay card cash store',
 returns:'refund exchange receipt broken',
 'lost-property':'missing lost found wallet bag phone'
};
export const normalize=(s:string)=>s.toLowerCase().replaceAll('ё','е').normalize('NFD').replaceAll('и\u0306','й').replace(/\p{M}/gu,'').replaceAll('ß','ss').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

function item(path:string,title:string,id:string,kind:string,terms:string[],alias=''){
 const lang=travelLanguages.find(l=>l.id===id);
 const heading=normalize([title,kind,lang?.name,alias].join(' '));
 const phrases=terms.map(normalize);
 return {path,title,id,kind,language:lang?.name,heading,terms,phrases,text:heading+' '+phrases.join(' ')};
}
export const catalog=[
 ...trips.map(({path,language:l,stop:s,index:i})=>item(path,s.label,l.id,'Dialogue',[...travelLines[l.id][i],...travelLines.en[i],
 ...(s.slug==='public-transport'?[routes[l.id][9],'I missed the train.',routes[l.id][10],'When does the next train leave?']:[])],needs[s.slug]+' conversation speak travel')),
 ...Object.entries(titles).map(([path,raw])=>{
 const id=path.split('/')[2]||(path==='/russo-online'?'ru':'');
 const q=questions.find(x=>x.path===path),p=pockets.find(x=>x.path===path);
 const kind=path.startsWith('/glossario')?'Vocabulary':p?'Vocabulary':path.includes('listening-practice')?'Listening':path.includes('/capitulo/')?'Free chapter':path.includes('/dia/')?'Lesson':path.startsWith('/curso/')?'Course':path.startsWith('/gramatica')?'Grammar':'Library';
 const slug=path.split('/').pop()!;
 const alias=path.startsWith('/glossario/br/')?'pronunciation audio listen meaning':(topics[slug]&&topics[slug]+' grammar rule')|| (p?'frequency common words dictionary':kind==='Free chapter'?'read book sample textbook':kind==='Listening'?'audio hear pronunciation':path==='/assinatura'?'plans price subscription payment':path==='/contato'?'support help':'');
 return item(path,path==='/assinatura'?'Plans and pricing':raw.replace(/ · Linvuu$/,''),id,kind,p?words[id].map(w=>w.join(' — ')):q?[...q.pairs.flatMap(pair=>pair.slice(0,2)),q.summary,q.heading]:
 kind==='Listening'?clips[id as keyof typeof clips].flatMap(c=>c.lines):[],alias);
 })
];
const everydayTerms=['family dinner visiting invitation dessert','remote work meeting microphone muted video call sound hear','appointment reschedule change time','housing home rent heating electricity included apartment','study deadline extension assignment draft university'];
const extras=travelLanguages.flatMap(l=>daily.map((label,j)=>({
 ...item('/travel-phrasebook#everyday',label,l.id,'Dialogue',[...dialogue[l.id][10+j],...dialogue.en[10+j]],everydayTerms[j]),
 scene:10+j
})));
const filler=new Set('the a an to i how do does did can you in for my at is what why where when would could please say ask get by about difference between and mean means meaning of explain use am are it'.split(' '));
const synonyms:Record<string,string>={asking:'ask',ordering:'order',pronounce:'pronunciation',pronouncing:'pronunciation',sounds:'listening',trains:'train',tickets:'ticket',miss:'missed',beginners:'beginner',cases:'case'};
export function findResources(input:string,language:string,category:string){
 const query=normalize(input);
 if(input.trim()&&!query)return [];
 const words=query.split(' ');
 const named=travelLanguages.find(l=>words.includes(normalize(l.name).split(' ').pop()!));
 const stripped=words.filter(w=>!named||!normalize(named.name).split(' ').includes(w));
 const target=stripped.join(' ').replace(/ in$/,'').match(/^(?:what does|meaning of) (.+?)(?: mean)?$/)?.[1];
 const raw=target?target.split(' '):stripped.filter(w=>!filler.has(w)&&!(w==='go'&&stripped.includes('verb')));
 const keys=(raw.length?raw:stripped).map(w=>synonyms[w]||w);
 const core=keys.join(' ');
 const meaning=/\b(mean|means|meaning|translate)\b/.test(query);
 const exact=input.trim().toLowerCase();
 const pool=core.length>=4?[...catalog,...extras]:catalog;
 return pool.filter(r=>(!language||r.id===language)&&(!named||r.id===named.id)&&(!category||r.kind===category)
 &&(r.text.includes(query)||keys.every(k=>r.text.includes(k))))
 .map(r=>{
 const literal=exact?r.terms.findIndex(s=>s.toLowerCase().includes(exact)):-1;
 const whole=core?r.phrases.findIndex(s=>s===core||s.startsWith(core+' ')):-1;
 const match=literal>=0?literal:whole>=0?whole:core?r.phrases.findIndex(s=>s.includes(core)):-1;
 const heading=normalize(r.title);
 const score=!query?0:r.title.toLowerCase().includes(exact)?130:literal>=0&&exact!==query?120:
 core&&heading.startsWith(core+' ')?115:core&&r.heading.includes(core)?100:
 whole>=0?90:match>=0?80:keys.reduce((n,k)=>n+Number(r.heading.includes(k)),0);
 const headword=meaning&&r.kind==='Vocabulary'&&r.phrases.some(s=>s.split(' ')[0]===core);
 const boost=headword?55:core==='pronunciation'&&r.kind==='Listening'?70:meaning&&r.path.startsWith('/glossario/br/')?40:
 core==='grammar'&&r.path==='/gramatica/'+r.id?100:
 !core&&named&&r.kind==='Course'?100:0;
 return {...r,scene:'scene' in r&&typeof r.scene==='number'?r.scene:undefined,score:score+boost,example:r.terms[match]??(keys.includes('missed')&&r.path.endsWith('/public-transport')?routes[r.id][9]:undefined)};
 }).sort((a,b)=>b.score-a.score);
}
