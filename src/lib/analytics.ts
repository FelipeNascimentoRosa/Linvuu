// Eventos explícitos via API pública de captura. Sem SDK, autocapture ou replay.
import { CTAS, type Cta } from '../config/ctas';
/** Disparado quando alguém escolhe no aviso de cookies; outras faixas (ex.: sugestão de idioma) esperam por ele para não competir com o aviso. */
export const EVENTO_CONSENTIMENTO='linvuu:consentimento';
export const ANALYTICS_CHOICE='linvuu:analytics:v1', ANALYTICS_ID='linvuu:analytics-id:v1';
export type AnalyticsChoice='yes'|'no'|null;
export type AnalyticsEvent='guest_progress_migrated'|'streak_milestone_reached'|'cross_device_sync_completed'|'page_viewed'|'course_viewed'|'lesson_started'|'practice_completed'|'lesson_completed'|'checkout_started'|'purchase_verified_client'|'checkout_returned'|'checkout_error'|'view_pricing'|'select_plan'|'signup_completed'|'lead_captured'|'paywall_seen'|'audio_played'|'cta_clicked'|'review_started'|'review_rated'|'review_completed'|'testimonial_started'|'testimonial_rated'|'testimonial_completed'|'quiz_answered'|'pwa_installed'|'web_vital';
type Config={token:string;host:string;platform:'web'|'android';environment:'production'|'test';locale:string;version:string};
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export function criarAnalytics(config:Config,store:Store,pedir:typeof fetch=fetch){
 let count=0;const requests=new Set<AbortController>();
 const configured=()=>/^phc_[A-Za-z0-9_-]{10,}$/.test(config.token)&&['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(config.host);
 const choice=():AnalyticsChoice=>{try{const v=store.getItem(ANALYTICS_CHOICE);return v==='yes'||v==='no'?v:null;}catch{return null;}};
 const choose=(value:'yes'|'no')=>{try{store.setItem(ANALYTICS_CHOICE,value);if(value==='no'){store.removeItem(ANALYTICS_ID);for(const c of requests)c.abort();requests.clear();}}catch{/* sem persistência, não coletar */}};
 async function capture(event:AnalyticsEvent,props:Record<string,unknown>={}){
  if(!configured()||choice()!=='yes'||count>=120)return false;
  if(!['guest_progress_migrated','streak_milestone_reached','cross_device_sync_completed','page_viewed','course_viewed','lesson_started','practice_completed','lesson_completed','checkout_started','purchase_verified_client','checkout_returned','checkout_error','view_pricing','select_plan','signup_completed','lead_captured','paywall_seen','audio_played','cta_clicked','review_started','review_rated','review_completed','testimonial_started','testimonial_rated','testimonial_completed','quiz_answered','pwa_installed','web_vital'].includes(event))return false;
  let id:string;try{id=store.getItem(ANALYTICS_ID)??'';if(!/^[a-f0-9-]{36}$/.test(id)){id=crypto.randomUUID();store.setItem(ANALYTICS_ID,id);}}catch{return false;}
  // Nunca aceitar URLs, texto livre, UIDs Firebase, respostas ou mensagens de erro.
  const properties:Record<string,unknown>={platform:config.platform,environment:config.environment,interface_language:typeof document==='undefined'?config.locale:document.documentElement.lang||config.locale,version:config.version,$process_person_profile:false,$geoip_disable:true};
  if((event==='view_pricing'||event==='select_plan') && (props.plan_highlight==='mensal'||props.plan_highlight==='anual'))properties.plan_highlight=props.plan_highlight;
  if(typeof props.page==='string'&&['materials','books','book','book_sample','home','courses','course','lesson','grammar','diagnostic','account','login','signup','plans','privacy','terms'].includes(props.page))properties.page=props.page;
  if(typeof props.study_language==='string'&&['en','es','fr','it','de','ru','br'].includes(props.study_language))properties.study_language=props.study_language;
  if(event==='quiz_answered'&&[1,2,3].includes(Number(props.question))&&typeof props.correct==='boolean'){properties.question=Number(props.question);properties.correct=props.correct;}
  if(Number.isInteger(props.lesson)&&Number(props.lesson)>0&&Number(props.lesson)<=10000)properties.lesson=props.lesson;
  // Revisão espaçada: só a nota da lista fechada (Again/Hard/Good/Easy) e quantos blocos; nunca o bloco, a questão ou a resposta.
  if(typeof props.rating==='string'&&['again','hard','good','easy'].includes(props.rating))properties.rating=props.rating;
  if(Number.isInteger(props.blocks)&&Number(props.blocks)>0&&Number(props.blocks)<=1000)properties.blocks=props.blocks;
  // Depoimentos/avaliações de alunos: apenas quantidade de estrelas (1..5), nunca misturada com `rating` do SRS.
  if(Number.isInteger(props.stars)&&Number(props.stars)>=1&&Number(props.stars)<=5)properties.stars=props.stars;
  if(typeof props.billing_plan==='string'&&['mensal','trimestral','trimestral-pix','anual','anual-pix','plus'].includes(props.billing_plan))properties.billing_plan=props.billing_plan;
  if(event==='streak_milestone_reached'&&[7,30,90].includes(Number(props.milestone)))properties.milestone=Number(props.milestone);
  if(typeof props.domain==='string'&&['linvuu.com.br','linvuu.com'].includes(props.domain))properties.domain=props.domain;
  if(typeof props.currency==='string'&&['BRL','USD'].includes(props.currency))properties.currency=props.currency;
  if(typeof props.origin==='string'&&/^[a-z0-9-]{1,40}$/.test(props.origin))properties.origin=props.origin;
  // Botão clicado: só o identificador da lista fechada (src/config/ctas.ts), nunca o rótulo nem o href.
  if(typeof props.cta==='string'&&(CTAS as readonly string[]).includes(props.cta))properties.cta=props.cta as Cta;
  if(typeof props.metric==='string'&&['LCP','INP','CLS'].includes(props.metric))properties.metric=props.metric;
  if(typeof props.cwv_rating==='string'&&['good','needs-improvement','poor'].includes(props.cwv_rating))properties.cwv_rating=props.cwv_rating;
  if(typeof props.value==='number'&&Number.isFinite(props.value)&&props.value>=0&&props.value<=600000)properties.value=props.value;
  const controller=new AbortController();requests.add(controller);count++;const timeout=setTimeout(()=>controller.abort(),5000);
  try{const r=await pedir(config.host+'/i/v0/e/',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:config.token,distinct_id:id,event,properties,timestamp:new Date().toISOString()}),signal:controller.signal});return r.ok;}catch{return false;}finally{clearTimeout(timeout);requests.delete(controller);}
 }
 return {choice,choose,capture,configured};
}
const env=(import.meta.env??{}) as Record<string,string|undefined>;
const apk=env.VITE_ALVO==='apk';
const storage:Store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
const publica = !apk && typeof document!=='undefined' ? document.querySelector<HTMLMetaElement>('meta[name="linvuu-analytics"]') : null;
export const analytics=criarAnalytics({token:publica?.content || env.VITE_POSTHOG_TOKEN || '',host:publica?.dataset.host || env.VITE_POSTHOG_HOST || '',platform:apk?'android':'web',environment:apk||env.VITE_ANALYTICS_ENV==='test'?'test':'production',locale:typeof document==='undefined'?'pt-BR':document.documentElement.lang||'pt-BR',version:env.VITE_APK_BUILD_ID??'web'},storage);
export function rotaAnalytics(path:string){
 const pages:Record<string,string>={'/materiais-gratuitos':'materials','/livros':'books','/':'home','/cursos':'courses','/gramatica':'grammar','/conta':'account','/assinatura':'plans','/entrar':'login','/cadastro':'signup','/privacidade':'privacy','/termos':'terms'};
 const book=path.match(/^\/livros\/(en|es|fr|it|de|ru|br)(?:\/capitulo\/([12]))?\/?$/);
 if(book)return {page:book[2]?'book_sample':'book',study_language:book[1]};
 const m=path.match(/^\/curso\/(en|es|fr|it|de|ru|br)(?:\/dia\/([1-9]\d{0,3}))?\/?$/);
 if(m)return {page:m[2]?'lesson':'course',study_language:m[1],...(m[2]?{lesson:Number(m[2])}:{})};
 if(/^\/gramatica\/(en|es|fr|it|de|ru|br)$/.test(path))return {page:'grammar',study_language:path.split('/')[2]};
 return pages[path]?{page:pages[path]}:null;
}
