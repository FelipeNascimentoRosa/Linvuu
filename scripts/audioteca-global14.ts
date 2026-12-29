import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {travelLanguages,stops} from '../src/lib/travel';
import {travelLines} from '../src/lib/travelLines';
import {dialogue} from '../src/lib/conversations';
import {questions} from '../src/lib/englishQuestions';
import {turns} from '../src/lib/listeningTurns';
import {pronunciaEspecial} from '../src/lib/pronuncia-russo';
import {reading} from '../src/lib/listeningStress';
import {speechText} from '../src/lib/speechText';
import {daily} from '../src/lib/conversationPlan';

const json=(f:string)=>JSON.parse(fs.readFileSync(f,'utf8'));
const clean=(s:string)=>s.normalize('NFC').replace(/\u0301/g,'').trim();
function hash(text:string){
 let h=0x811c9dc5;
 for(const c of new TextEncoder().encode(clean(text)))h=Math.imul(h^c,0x01000193)>>>0;
 return h.toString(16).padStart(8,'0');
}
const queue:string[][]=[],files=new Set<string>();
const clips=json('src/lib/listeningClips.json');
const tracks:Record<string,string>={};
const out=process.env.LINVUU_RELATORIOS||'.relatorios/GLOBAL-14';
fs.mkdirSync(out,{recursive:true});
function generated(file:string,data:unknown){
 const output=JSON.stringify(data,null,2)+'\n';
 if(process.argv.includes('--write'))fs.writeFileSync(file,output);
 else assert.deepEqual(json(file),data,file);
}
for(const {id,lang} of travelLanguages){
 const base='public/audio/',v1=new Set(json(base+id+'/index.json')),v2=new Set(json(base+'v2/'+id+'/index.json'));
 const manifest=json(base+'v2/'+id+'/manifest.json').arquivos;
 const rows:string[][]=[],used=new Set<string>();
 function exists(url:string){return fs.existsSync('public'+url)&&fs.statSync('public'+url).size>500}
 const counts:Record<string,number[]>={};
 function add(group:string,text:string,en:string,source:string){
  const spoken=speechText(id,text),h=hash(text);
  const special=pronunciaEspecial(id,h);let file=special?'/audio'+special:'';
  if(!file)for(const k of new Set([hash(spoken),h])){
   const newer='/audio/v2/'+id+'/'+k+'.mp3',old='/audio/'+id+'/'+k+'.mp3';
   if(v2.has(k)&&manifest[k]&&exists(newer)&&manifest[k].bytes===fs.statSync('public'+newer).size){file=newer;break}
   if(v1.has(k)&&exists(old)){file=old;break}
  }
  if(file)assert(exists(file),file);
  (counts[group]??=[0,0])[file?0:1]++;
  queue.push([id,lang,group,source,text,spoken,en,h,file,file?'public MP3':'needs review']);
  if(file){
   files.add(file);
   if(group==='Travel')tracks[id+':'+text]=file;
   if(!used.has(file)&&en&&text.length<135&&!/[|/]/.test(text)){
    used.add(file);rows.push([group,reading(id,text),en,file,source]);
   }
  }
  return file;
 }
 for(const [i,scene] of clips[id].entries()){
  scene.lines.forEach((s:string,j:number)=>{
   const file=add('Conversations',s,String(turns[id][i][j+1]),'Day '+scene.day);
   assert.equal(file,scene.audio[j],s);
  });
 }
 for(const [i,lines] of travelLines[id].entries())lines.forEach((s,j)=>add('Travel',s,travelLines.en[i][j],stops[i].label));
 dialogue[id].forEach((lines,i)=>lines.forEach((s,j)=>add('Role play',s,dialogue.en[i][j],stops[i]?.label??daily[i-10])));
 for(const q of questions.filter(q=>q.path.startsWith('/gramatica/'+id+'/')))for(const [s,en] of q.pairs)add('Grammar',s,en,q.title);
 for(const [w,en] of json('src/lib/pocket-'+id+'.json'))add('Words',w,en,'Pocket guide');
 for(let day=1;day<=8;day++){
  const root='content/idiomas/'+id+'/';
  const lesson=json(root+'dia-'+String(day).padStart(3,'0')+'.json');
  const dict=id==='br'?{}:json(root+'i18n/en/aula-'+String(Math.ceil(day/4)).padStart(3,'0')+'.json');
  for(const block of lesson.sessao.blocos){
   const items=block.tipo==='dialogo'?block.linhas:block.tipo==='palavras'?block.itens:[];
   for(const x of items||[]){
    const text=x.ru?.replace(/^—\s*/,'').trim(),en=(id==='br'?x.pt:dict[x.pt])?.replace(/^—\s*/,'').trim();
    if(text&&en&&clean(x.audio||text)===clean(text))add('Free lessons',text,en,'Day '+day);
   }
  }
 }
 console.log(id,JSON.stringify(counts),rows.length);
 generated('src/lib/audioDeck-'+id+'.json',rows);
}
generated('src/lib/travelRecordings.json',tracks);
const csv=(rows:string[][])=>[['id','locale','section','source','display','speech','english','hash','file','status'],...rows].map(r=>r.map(x=>JSON.stringify(x)).join(';')).join('\n');
fs.writeFileSync(path.join(out,'audio.csv'),csv(queue));
const pending=new Map(queue.filter(r=>!r[8]).map(r=>[r[0]+':'+r[7],r]));
fs.writeFileSync(path.join(out,'pending.csv'),csv([...pending.values()]));
console.log({entries:queue.length,files:files.size,pending:pending.size,travel:Object.keys(tracks).length});
