import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {entryChannels} from '../src/lib/journeyOrigin.ts';

type EventRow = {
  event: string;
  distinct_id: string;
  timestamp: string;
  properties: Record<string, unknown>;
};
type Timed = EventRow & {at:number};
type Counts = {
  entries:number;
  homeAttempts:number;
  lessonStarts:number;
  lessonOneStarts:number;
  firstReplies:number;
  studyReturns:number;
  pricingViews:number;
  checkouts:number;
  confirmedBuyers:number;
};
const day=86_400_000;
const studyLanguages = ['br','es','fr','de','ru'];
const entryPages = ['home','materials','books','book','book_sample','courses','course','grammar','grammar_guide','travel_index','travel','frequency','listening','lesson','plans'];
const counts = (): Counts => ({
  entries:0,homeAttempts:0,lessonStarts:0,lessonOneStarts:0,firstReplies:0,studyReturns:0,pricingViews:0,checkouts:0,confirmedBuyers:0
});

function ratios(c: Counts) {
  const rate = (n:number,d:number) => d>0 ? n/d : null;
  return {
    entryToLesson:rate(c.lessonStarts,c.entries),
    firstLessonToReply:rate(c.firstReplies,c.lessonOneStarts),
    lessonToReturn:rate(c.studyReturns,c.lessonStarts),
    entryToCheckout:rate(c.checkouts,c.entries),
    checkoutToConfirmed:rate(c.confirmedBuyers,c.checkouts),
  };
}

export function measureGlobal208(rows: EventRow[],start:number,end:number,through:number) {
  if (![start,end,through].every(Number.isFinite) || end<=start || through<end+7*day) {
    throw new Error('A exportação deve cobrir o período da coorte e os sete dias seguintes completos.');
  }

  const browsers=new Map<string,Timed[]>();
  let received=0;
  for(const row of rows){
    const p=row?.properties;
    if(!p || p.domain!=='linvuu.com' || p.platform!=='web' || p.environment!=='production')continue;
    const at=Date.parse(row.timestamp);
    if(!row.distinct_id || !Number.isFinite(at) || at<start || at>=end+7*day) continue;
    const events=browsers.get(row.distinct_id)??[];
    events.push({...row,at});
    browsers.set(row.distinct_id,events);
    received++;
  }

  const total=counts();
  const groups=new Map<string,Counts>();
  for(const events of browsers.values()){
    events.sort((a,b)=>a.at-b.at);
    const entry=events.find(row=>row.event==='page_viewed'&&entryPages.includes(String(row.properties.page)));
    if(!entry || entry.at>=end)continue;
    const window=events.filter(row=>row.at>=entry.at&&row.at<entry.at+7*day);
    const lesson=window.find(row=>row.event==='lesson_started'&&studyLanguages.includes(String(row.properties.study_language)));
    const lessonOne=window.find(row=>row.event==='lesson_started'&&row.properties.lesson===1&&studyLanguages.includes(String(row.properties.study_language)));
    const sameStudy=(row:Timed)=>!!lesson&&row.properties.study_language===lesson.properties.study_language;
    const startOfLesson=lesson?.at ?? Infinity;
    const checkout=window.filter(row=>row.event==='checkout_started'&&['mensal','anual'].includes(String(row.properties.billing_plan)));
    const flags = {
      entries:true,
      homeAttempts:entry.properties.page==='home'&&window.some(row=>row.event==='guide_attempt'&&row.properties.page==='home'),
      lessonStarts:!!lesson,
      lessonOneStarts:!!lessonOne,
      firstReplies:window.some(row=>row.event==='cta_clicked'&&row.properties.cta==='reply_first_attempt'&&row.properties.lesson===1&&lessonOne!==undefined&&row.properties.study_language===lessonOne.properties.study_language&&row.at>=lessonOne.at),
      studyReturns:window.some(row=>row.event==='lesson_started'&&sameStudy(row)&&row.at>=startOfLesson+day),
      pricingViews:window.some(row=>row.event==='view_pricing'&&row.properties.page==='plans'),
      checkouts:checkout.length>0,
      confirmedBuyers:window.some(row=>row.event==='purchase_completed'&&row.properties.currency==='USD'&&typeof row.properties.value==='number'&&row.properties.value>0&&checkout.some(c=>c.at<=row.at&&c.properties.billing_plan===row.properties.billing_plan)),
    };

    const origin=entryChannels.find(channel=>channel===entry.properties.entry_channel)??'unobserved';
    const language=studyLanguages.find(id=>id===entry.properties.study_language)??'unselected';
    const key=String(entry.properties.page)+'|'+origin+'|'+language;
    const group=groups.get(key)??counts();
    for(const stage of Object.keys(flags) as (keyof Counts)[]){
      if(flags[stage]){total[stage]++;group[stage]++;}
    }
    groups.set(key,group);
  }

  return {
    start:new Date(start).toISOString(),endExclusive:new Date(end).toISOString(),
    observedThroughExclusive:new Date(through).toISOString(),
    matchingEvents:received,
    total:{...total,...ratios(total)},
    byEntry:[...groups].map(([key,c])=>{
      const [page,channel,studyLanguage]=key.split('|');
      return {page,channel,studyLanguage,...c,...ratios(c)};
    }).sort((a,b)=>b.entries-a.entries||a.page.localeCompare(b.page)),
  };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [file,from,to,until]=process.argv.slice(2);
  if(!file||!from||!to||!until){
    console.error('Use: node --import tsx scripts/global208-report.ts exportacao.json inicio-UTC fim-exclusivo-UTC cobertura-exclusiva-UTC');
    process.exitCode=1;
  }else{
    const rows=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    if(!Array.isArray(rows))throw new Error('A exportação precisa ser uma lista JSON de eventos.');
    const report=measureGlobal208(rows,Date.parse(from),Date.parse(to),Date.parse(until));
    console.log(JSON.stringify(report,null,2));
  }
}
