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
 ...trips.map(({path,language:l,stop:s,index:i})=>item(path,s.label,l.id,'Dialogue',[...travelLines[l.id][i],...travelLines.en[i]],needs[s.slug]+' conversation speak travel')),
 ...Object.entries(titles).map(([path,raw])=>{
 const id=path.split('/')[2]||(path==='/russo-online'?'ru':'');
 const q=questions.find(x=>x.path===path),p=pockets.find(x=>x.path===path);
 const kind=p?'Vocabulary':path.includes('listening-practice')?'Listening':path.includes('/capitulo/')?'Free chapter':path.includes('/dia/')?'Lesson':path.startsWith('/curso/')?'Course':path.startsWith('/gramatica')?'Grammar':'Library';
 const alias=p?'frequency common words dictionary':kind==='Free chapter'?'read book sample textbook':kind==='Listening'?'audio hear pronunciation':path==='/assinatura'?'plans price subscription payment':path==='/contato'?'support help':'';
 return item(path,path==='/assinatura'?'Plans and pricing':raw.replace(/ · Linvuu$/,''),id,kind,p?words[id].map(w=>w.join(' — ')):q?[...q.pairs.flatMap(pair=>pair.slice(0,2)),q.summary]:[],alias);
 })
];
export function findResources(input:string,language:string,category:string){
 const query=normalize(input),tokens=query.split(' ').filter(t=>t&&!['the','a','an','to','i','how','do','in','for','my','at','is'].includes(t));
 const keys=tokens.length?tokens:query.split(' ');
 if(input.trim()&&!query)return [];
 return catalog.filter(r=>(!language||r.id===language)&&(!category||r.kind===category)&&keys.every(k=>r.text.includes(k)))
 .map(r=>{
 const exact=input.trim().toLowerCase();
 const literal=exact?r.terms.findIndex(s=>s.toLowerCase().includes(exact)):-1;
 const match=literal>=0?literal:query?r.phrases.findIndex(s=>s.includes(query)):-1;
 const score=!query?0:r.title.toLowerCase().includes(exact)?130:literal>=0&&exact!==query?120:r.heading.includes(query)?100:match>=0?80:keys.reduce((n,k)=>n+Number(r.heading.includes(k)),0);
 return {...r,score,example:r.terms[match]};
 }).sort((a,b)=>b.score-a.score);
}


