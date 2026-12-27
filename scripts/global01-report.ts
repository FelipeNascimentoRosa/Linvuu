import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const day=86400000;
const languages=['br','es','fr','de','ru'];
const families=['travel','frequency','listening','grammar_guide','book_sample','course','lesson'];
type Row={event:string;distinct_id:string;timestamp:string;properties:Record<string,unknown>};
type Counts={entries:number;attempts:number;models:number;lessons:number;offers:number;checkouts:number;buyers:number;returns:number};
const empty=():Counts=>({entries:0,attempts:0,models:0,lessons:0,offers:0,checkouts:0,buyers:0,returns:0});

// Uma entrada por navegador consentido. O fim da coorte é exclusivo.
// A exportação precisa cobrir a coorte inteira e os sete dias seguintes.
export function summarize(rows:Row[],start:number,end:number,through:number){
 if(![start,end,through].every(Number.isFinite)||end<=start||through<end+7*day)throw Error('Janela inválida ou coorte ainda sem sete dias completos');
 const byBrowser=new Map<string,Row[]>();
 for(const row of rows){
  const p=row.properties;
  if(!p||p.environment!=='production'||p.platform!=='web'||p.domain!=='linvuu.com'||!row.distinct_id)continue;
  const t=Date.parse(row.timestamp);
  if(!Number.isFinite(t)||t<start||t>=end+7*day)continue;
  const events=byBrowser.get(row.distinct_id)??[];
  events.push(row);byBrowser.set(row.distinct_id,events);
 }
 const groups=new Map<string,Counts>();
 for(const events of byBrowser.values()){
  events.sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
  const first=events.find(r=>r.event==='page_viewed'&&families.includes(String(r.properties.page))&&languages.includes(String(r.properties.study_language)));
  if(!first)continue;
  const time=Date.parse(first.timestamp);
  if(time>=end)continue;
  const {page,study_language:lang}=first.properties;
  const key=page+'|'+lang;
  const c=groups.get(key)??empty();groups.set(key,c);c.entries++;
  const window=events.filter(e=>Date.parse(e.timestamp)>=time&&Date.parse(e.timestamp)<time+7*day);
  const same=window.filter(e=>e.properties.study_language===lang);
  if(same.some(e=>e.event==='guide_attempt'&&e.properties.page===page))c.attempts++;
  if(same.some(e=>e.event==='guide_model_opened'&&e.properties.page===page))c.models++;
  if(same.some(e=>e.event==='lesson_started'))c.lessons++;
  if(window.some(e=>e.event==='page_viewed'&&e.properties.page==='plans'||e.event==='view_pricing'))c.offers++;
  if(same.some(e=>e.event==='page_viewed'&&Date.parse(e.timestamp)>=time+day))c.returns++;
  const checkouts=window.filter(e=>e.event==='checkout_started');
  if(checkouts.length)c.checkouts++;
  if(window.some(e=>e.event==='purchase_completed'&&e.properties.currency==='USD'&&Number(e.properties.value)>0&&checkouts.some(ch=>Date.parse(ch.timestamp)<=Date.parse(e.timestamp)&&ch.properties.billing_plan===e.properties.billing_plan)))c.buyers++;
 }
 return [...groups].map(([key,c])=>({family:key.split('|')[0],language:key.split('|')[1],...c}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [file,from,to,until]=process.argv.slice(2);
 if(!file){console.log('Desconhecido: sem exportação de eventos. Consulte docs/GLOBAL-01.md.');}
 else{
  const result=summarize(JSON.parse(readFileSync(file,'utf8')),Date.parse(from),Date.parse(to),Date.parse(until));
  if(!result.length)console.log('Sem coorte observável. Confira o período e a cobertura.');else console.table(result);
 }
}
