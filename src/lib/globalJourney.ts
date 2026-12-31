import {entryChannel} from './journeyOrigin';
import { analytics, rotaAnalytics, EVENTO_CONSENTIMENTO } from './analytics';
import { useEffect } from 'react';

// A janela só identifica a última família no separador, nunca armazena URL, tema ou resposta.
const key='linvuu:global01:v1';
const ttl=30*60_000;
let current:string|undefined;
let last=0;
let lessonSent=false;
const isGlobal=()=>typeof document!=='undefined' && document.documentElement.lang==='en' && import.meta.env?.VITE_ALVO!=='apk';
const enabled=()=>isGlobal() && analytics.configured() && analytics.choice()==='yes';

export function forgetJourney(){
  current=undefined;last=0;lessonSent=false;
  try{sessionStorage.removeItem(key)}catch{/* opcional */}
}

export function enterPage(path:string){
  const props=rotaAnalytics(path);
  if(!isGlobal()){
    if(!props)return;
    void analytics.capture('page_viewed',props);
    if(props.page==='course')void analytics.capture('course_viewed',props);
    if(props.page==='lesson')void analytics.capture('lesson_started',props);
    return;
  }
  if(!enabled())return;
  if(!props){forgetJourney();return}
  const now=Date.now();
  const page=path.replace(/\/+$/,'')||'/';
  if(current===page && now>=last && now-last<ttl)return;
  const firstInDocument=current===undefined;
  const reload=firstInDocument && performance.getEntriesByType('navigation').some(n=>(n as PerformanceNavigationTiming).type==='reload');
  current=page;last=now;lessonSent=false;
  const family=[props.page,props.study_language,props.lesson].join(':');
  try{
    const prev=JSON.parse(sessionStorage.getItem(key)||'null');
    if(reload && prev?.family===family && now>=prev.at && now-prev.at<ttl){
      lessonSent=prev.started===true;
      return;
    }
  }catch{/* ausência de memória não bloqueia a página */}
  try{sessionStorage.setItem(key,JSON.stringify({family,at:now}))}catch{/* opcional */}
  // A new document can carry referral information. Internal routes retain only the site category.
  const channel=firstInDocument?entryChannel(document.referrer):'linvuu';
  void analytics.capture('page_viewed',{...props,entry_channel:channel});
  if(props.page==='course')void analytics.capture('course_viewed',props);
}

// Só conta a sessão montada. A URL por si só pode ser um paywall, carregamento ou erro.
export function useReadyLesson(id:string|undefined,day:number,ready:boolean){
  useEffect(()=>{
    if(!ready || !id || !isGlobal())return;
    const start=()=>{
      if(!enabled())return;
      const path='/curso/'+id+'/dia/'+day;
      if(location.pathname.replace(/\/+$/,'')!==path)return;
      enterPage(path);
      if(lessonSent)return;
      lessonSent=true;
      try{sessionStorage.setItem(key,JSON.stringify({family:'lesson:'+id+':'+day,at:last,started:true}))}catch{/* opcional */}
      void analytics.capture('lesson_started',{page:'lesson',study_language:id,lesson:day});
    };
    start();
    window.addEventListener(EVENTO_CONSENTIMENTO,start);
    return ()=>window.removeEventListener(EVENTO_CONSENTIMENTO,start);
  },[id,day,ready]);
}

export function guideAction(action:'guide_attempt'|'guide_model_opened'){
  if(!enabled())return;
  const props=rotaAnalytics(location.pathname);
  if(props && ['travel','frequency','listening','grammar_guide'].includes(props.page)){
    void analytics.capture(action,props);
  }
}
export function onModelToggle(e:{currentTarget:HTMLDetailsElement}){
  if(e.currentTarget.open)guideAction('guide_model_opened');
}
