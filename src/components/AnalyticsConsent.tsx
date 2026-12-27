import {enterPage,forgetJourney} from '../lib/globalJourney';
import {useCallback,useEffect,useState,useRef} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {LOCALE} from '../i18n';
import {analytics,ANALYTICS_CHOICE,EVENTO_CONSENTIMENTO,type AnalyticsChoice} from '../lib/analytics';
import {metaPixel, rotaSeguraParaPixel} from '../lib/metaPixel';
import {tiktokPixel} from '../lib/tiktokPixel';
import {clarity} from '../lib/clarity';
import {ctaDoAlvo,registrarCta} from '../lib/cta';
import {APK} from '../plataforma';
import './analytics-consent.css';
const texts={
 'pt-BR':{title:'Preferências de análise',text:'Podemos usar o PostHog e o Microsoft Clarity para entender a navegação e melhorar o site? O Clarity grava a sessão sem o texto digitado em formulários. Não enviamos nome, e-mail nem respostas. É opcional e você pode mudar sua escolha aqui.',yes:'Permitir análise',no:'Não permitir',privacy:'Privacidade',saved:'Preferência salva.',curto:'Cookies para medir e melhorar o site. Você escolhe.'},
 en:{title:'Analytics preferences',text:'May we use PostHog and Microsoft Clarity to understand navigation and improve the site? Clarity records the session without text typed into forms. We do not send your name, email or answers. This is optional; you can change your choice here.',yes:'Allow analytics',no:'Decline analytics',privacy:'Privacy',saved:'Preference saved.',curto:'Cookies to measure and improve the site. Your call.'}};
const ads={
 'pt-BR':{title:'Preferências de publicidade',text:'Podemos usar os pixels da Meta e do TikTok para medir anúncios? Eles recebem dados de navegação e podem usar cookies.',yes:'Permitir',no:'Recusar'},
 en:{title:'Advertising preferences',text:'May we use the Meta and TikTok pixels to measure ads? They receive browsing data and may use cookies.',yes:'Allow',no:'Decline'}};
const extra={'pt-BR':{fechar:'Fechar',reabrir:'Preferências de cookies',preferencias:'Detalhar',aceitar:'Aceitar',recusar:'Recusar'},en:{fechar:'Close',reabrir:'Cookie preferences',preferencias:'Details',aceitar:'Accept',recusar:'Decline'}};
const EVENTO_PREFERENCIAS='linvuu:preferencias-privacidade';
/** No site, o painel só aparece enquanto falta uma escolha; depois, reabre por este botão (rodapé e página de privacidade). */
export function BotaoPreferencias({className}:{className?:string}){
 if(APK)return null;
 return <button type="button" className={className?`link lv-preferencias ${className}`:'link lv-preferencias'} onClick={()=>window.dispatchEvent(new Event(EVENTO_PREFERENCIAS))}>{extra[LOCALE.codigo].reabrir}</button>;
}
export function AnalyticsConsent(){
 const t=texts[LOCALE.codigo],ad=ads[LOCALE.codigo],x=extra[LOCALE.codigo],[aberto,setAberto]=useState(false),{pathname,search}=useLocation(),[choice,setChoice]=useState<AnalyticsChoice>(()=>analytics.choice()),[adChoice,setAdChoice]=useState<AnalyticsChoice>(()=>metaPixel.choice());
 useEffect(()=>{
  const sync=(e:StorageEvent)=>{
   if(e.key!==ANALYTICS_CHOICE && e.key!==null)return;
   const v=analytics.choice();
   if(v!=='yes'){forgetJourney();clarity.recusar()}
   setChoice(v);
  };
  window.addEventListener('storage',sync);
  return ()=>window.removeEventListener('storage',sync);
 },[]);
 useEffect(()=>{if(choice==='yes')enterPage(pathname);else if(choice==='no')forgetJourney()},[pathname,choice]);
 // Clique em botão medido (lote 6). Fica aqui porque este componente está montado no site inteiro.
 // O evento do PostHog continua dependendo do consentimento; o contador do servidor não guarda quem clicou.
 useEffect(()=>{const aoClicar=(e:MouseEvent)=>{const cta=ctaDoAlvo(e.target);if(cta)registrarCta(cta);};document.addEventListener('click',aoClicar,true);return()=>document.removeEventListener('click',aoClicar,true);},[]);
 useEffect(()=>{if(APK)return;if(choice==='yes')clarity.permitir();else if(choice==='no')clarity.recusar();},[choice]);
 useEffect(()=>{if(!APK&&adChoice==='yes'){metaPixel.pageView();tiktokPixel.pageView();try{if(rotaSeguraParaPixel(pathname,search)&&sessionStorage.getItem('linvuu:reg-pendente')==='1'){sessionStorage.removeItem('linvuu:reg-pendente');metaPixel.completeRegistration();tiktokPixel.completeRegistration();}}catch{/* ok */}}},[pathname,search,adChoice]);
 const observer=useRef<ResizeObserver|null>(null);
 const medir=useCallback((el:HTMLElement|null)=>{observer.current?.disconnect();observer.current=null;const raiz=document.documentElement;if(!el||APK){raiz.style.removeProperty('--lv-consent-h');return;}const ro=new ResizeObserver(()=>raiz.style.setProperty('--lv-consent-h',`${Math.ceil(el.getBoundingClientRect().height)+16}px`));observer.current=ro;ro.observe(el);},[]);
 useEffect(()=>()=>{document.documentElement.style.removeProperty('--lv-consent-h');},[]);
 // Foco do teclado nunca fica atrás do aviso (WCAG 2.4.11): se cair embaixo dele, a página rola até aparecer.
 useEffect(()=>{if(APK)return;const f=(e:FocusEvent)=>{const a=e.target as HTMLElement|null,av=document.querySelector<HTMLElement>('.analytics-consent[data-flutuante="true"]');if(!a||!av||av.contains(a))return;const r=a.getBoundingClientRect(),topo=av.getBoundingClientRect().top;if(r.bottom>topo-8)window.scrollBy({top:r.bottom-topo+24,behavior:'instant' as ScrollBehavior});};document.addEventListener('focusin',f);return()=>document.removeEventListener('focusin',f);},[]);
 useEffect(()=>{const abrir=()=>setAberto(true);window.addEventListener(EVENTO_PREFERENCIAS,abrir);return()=>window.removeEventListener(EVENTO_PREFERENCIAS,abrir);},[]);
 if(!analytics.configured()&&APK)return null;
 const pendente=(analytics.configured()&&choice===null)||(!APK&&adChoice===null);
 // Site: escolha feita = painel fora da página (não ocupa texto nem espaço; nada se desloca). O app mantém o painel no fluxo.
 if(!APK&&!pendente&&!aberto){document.documentElement.style.removeProperty('--lv-consent-h');return (choice||adChoice)?<span className="sr-only" role="status">{t.saved}</span>:null;}
 const avisarEscolha=()=>window.dispatchEvent(new Event(EVENTO_CONSENTIMENTO));
 const choose=(v:'yes'|'no')=>{analytics.choose(v);if(v==='no')forgetJourney();setChoice(analytics.choice());avisarEscolha();};
 const chooseAd=(v:'yes'|'no')=>{metaPixel.choose(v);tiktokPixel.choose(v);setAdChoice(metaPixel.choice());avisarEscolha();};
 // Primeira visita: uma linha só, dois botões, um clique. O detalhe por finalidade fica em "Detalhar".
 const tudo=(v:'yes'|'no')=>{choose(v);chooseAd(v);};
 if(!APK&&pendente&&!aberto)return <aside ref={medir} className="analytics-consent analytics-consent-bar" data-flutuante="true" aria-label={t.title}>
  <p className="analytics-consent-curto">{t.curto}</p>
  <div className="analytics-actions">
   <button type="button" className="btn btn-ghost analytics-consent-aceitar" onClick={()=>tudo('yes')}>{x.aceitar}</button>
   <button type="button" className="btn btn-ghost analytics-consent-recusar" onClick={()=>tudo('no')}>{x.recusar}</button>
   <button type="button" className="btn btn-ghost analytics-consent-detalhar" onClick={()=>setAberto(true)}>{x.preferencias}</button>
  </div>
 </aside>;
 return <aside ref={medir} className="analytics-consent" data-pending={pendente} data-flutuante={APK?undefined:'true'} aria-label={t.title}>
 {analytics.configured()&&<details className="analytics-consent-analytics" open={choice===null}><summary>{t.title}</summary><p>{t.text} <Link to="/privacidade">{t.privacy}</Link></p><div className="analytics-actions"><button type="button" className="btn btn-ghost" aria-pressed={choice==='yes'} onClick={()=>choose('yes')}>{t.yes}</button><button type="button" className="btn btn-ghost" aria-pressed={choice==='no'} onClick={()=>choose('no')}>{t.no}</button></div></details>}
 {!APK&&<details className="analytics-consent-ads" open={adChoice===null}><summary>{ad.title}</summary><p>{ad.text} <Link to="/privacidade">{t.privacy}</Link></p><div className="analytics-actions"><button type="button" className="btn btn-ghost" aria-pressed={adChoice==='yes'} onClick={()=>chooseAd('yes')}>{ad.yes}</button><button type="button" className="btn btn-ghost" aria-pressed={adChoice==='no'} onClick={()=>chooseAd('no')}>{ad.no}</button></div></details>}
 {(choice||adChoice)&&<span className="sr-only" role="status">{t.saved}</span>}
 {!APK&&aberto&&!pendente&&<div className="analytics-actions analytics-fechar"><button type="button" className="btn btn-ghost" onClick={()=>setAberto(false)}>{x.fechar}</button></div>}</aside>;
}
