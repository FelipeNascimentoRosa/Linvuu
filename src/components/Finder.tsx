import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigationType} from 'react-router-dom';
import {travelLanguages} from '../lib/travel';
import './Finder.css';

const categories=['Dialogue','Grammar','Vocabulary','Listening','Free chapter','Course','Lesson','Library'];
type Search=typeof import('../lib/globalSearch');
export function Finder({mobile=false}:{mobile?:boolean}){
 return <button type="button" className={'find-open'+(mobile?' find-text':'')} aria-haspopup="dialog" aria-label="Search lessons and materials" onClick={()=>window.dispatchEvent(new Event('lv-find'))}>
 <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Search</span></button>
}
export function SearchPanel(){
 const location=useLocation(),action=useNavigationType();
 const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),list=useRef<HTMLDivElement>(null);
 const [engine,setEngine]=useState<Search>(),[error,fail]=useState(false);
 const [text,query]=useState(''),[lang,language]=useState(''),[type,category]=useState('');
 const saved=useRef({origin:'',key:'',scroll:0,page:0,path:''});
 function load(){fail(false);void import('../lib/globalSearch').then(setEngine).catch(()=>fail(true))}
 useEffect(()=>{
  function open(event:Event){
   if(event instanceof CustomEvent && typeof event.detail?.language==='string'){
    language(event.detail.language);category('');query('');
   }
   if(!engine)load();
   dialog.current?.showModal();input.current?.focus();
  }
  window.addEventListener('lv-find',open);
  return ()=>window.removeEventListener('lv-find',open);
 },[engine]);
 useEffect(()=>{
  const prev=saved.current;
  if(action==='POP'&&prev.key===location.key&&prev.origin===location.pathname+location.hash&&engine){
   dialog.current?.showModal();
   const frame=requestAnimationFrame(()=>{
    window.scrollTo({top:prev.page,behavior:'instant'});
    if(list.current){
     list.current.scrollTop=prev.scroll;
     Array.from(list.current.querySelectorAll('a')).find(a=>a.dataset.resource===prev.path)?.focus({preventScroll:true});
    }
   });
   return ()=>cancelAnimationFrame(frame);
  }
 },[location.pathname,location.hash,location.key,action,engine]);
 const results=engine?.findResources(text,lang,type)??[];
 const reset=()=>{query('');category('');language('');input.current?.focus()};
 useEffect(()=>{if(list.current)list.current.scrollTop=0},[text,lang,type]);
 return <dialog className="find-panel" ref={dialog} aria-labelledby="find-heading">
 <div className="find-title"><h2 id="find-heading">What do you want to say?</h2><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
 <input ref={input} type="search" enterKeyHint="go" aria-describedby="find-hint" onKeyDown={e=>{
 if(e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey)return;
 const first=list.current?.querySelector('a');
 if(e.key==='ArrowDown' && first){e.preventDefault();first.focus()}
 if(e.key==='Enter' && text.trim() && first){e.preventDefault();first.click()}
 }} aria-label="Search in English or the language you’re learning" data-clarity-mask="true" className="ph-no-capture" autoComplete="off" maxLength={100} placeholder="Try “I missed the train” or “школе”" value={text} onChange={e=>query(e.target.value)}/>
 <small id="find-hint">Type to search · Enter opens the first match · ↓ to browse</small>
 <div className="find-filters"><select aria-label="Language" value={lang} onChange={e=>language(e.target.value)}><option value="">All languages</option>{travelLanguages.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select>
 <select aria-label="Material" value={type} onChange={e=>category(e.target.value)}><option value="">All materials</option>{categories.map(t=><option key={t}>{t}</option>)}</select></div>
 <div className="find-title"><span role="status">{error?'Search unavailable':!engine?'Loading…':results.length===1?'1 result':results.length+' results'}</span><button type="button" onClick={reset}>Clear all</button></div>
 <div onKeyDown={e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const current=e.target as HTMLElement;
 if(current.tagName!=='A')return;
 e.preventDefault();
 const next=e.key==='ArrowUp'?current.previousElementSibling??input.current:current.nextElementSibling;
 if(next instanceof HTMLElement)next.focus();
 }} className="find-list" aria-label="Search results" role="navigation" ref={list} data-clarity-mask="true">
 {error?<button type="button" onClick={load}>Try again</button>:engine&&!results.length?<p>Try “order food”, “pronunciation” or a single word. Clear filters to search all languages. {type==='Free chapter'&&'Free book chapters are available in Brazilian Portuguese.'}</p>:null}
 {results.map(r=><Link key={r.path+r.id+r.scene} to={r.path} state={r.scene===undefined?undefined:{scene:r.scene,language:r.id}} data-resource={r.path+r.id+r.scene} onClick={e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 saved.current={origin:location.pathname+location.hash,key:location.key,scroll:list.current?.scrollTop??0,page:window.scrollY,path:r.path+r.id+r.scene};
 requestAnimationFrame(()=>document.getElementById("conteudo-principal")?.focus({preventScroll:true}));
 dialog.current?.close();
 }}><small>{[r.language,r.kind].filter(Boolean).join(' · ')}</small><strong>{r.title} <span aria-hidden="true">→</span></strong>{r.example&&<span>{r.example}</span>}</Link>)}
 </div></dialog>
}

