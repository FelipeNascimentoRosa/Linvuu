import {PracticeLink} from '../components/PracticeLink';
import {guideAction,onModelToggle} from '../lib/globalJourney';
import {useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {usePageTitle} from '../lib/usePageTitle';
import type {Pocket} from '../lib/pockets';
import {questions} from '../lib/englishQuestions';
import br from '../lib/pocket-br.json';
import es from '../lib/pocket-es.json';
import fr from '../lib/pocket-fr.json';
import de from '../lib/pocket-de.json';
import ru from '../lib/pocket-ru.json';
import './Pocket.css';

const lists:Record<string,string[][]>={br,es,fr,de,ru};
const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export default function PocketPage({g}:{g:Pocket}) {
  usePageTitle(g.title,g.description,['en']);
  const words=lists[g.id];
  const [query,search]=useState('');
  const [block,choose]=useState(0);
  const [deck,deal]=useState<number[]>([]);
  const [i,move]=useState(0);
  const [missed,mark]=useState<number[]>([]);
  const [shown,reveal]=useState(false);
  const panel=useRef<HTMLHeadingElement>(null);
  const focus=()=>requestAnimationFrame(()=>panel.current?.focus());
  const start=(next:number[])=>{deal(next);mark([]);move(0);reveal(false);focus()};
  const active=words[deck[i]];
  const matches=words.map(([word,meaning],rank)=>({word,meaning,rank})).filter(w=>fold(w.word+' '+w.meaning).includes(fold(query.trim())));
  const code=g.id==='br'?'pt_br':g.id;
  return <div className="pagina mat pocket">
    <nav aria-label="Breadcrumb"><Link to="/materiais-gratuitos">Free materials</Link> / <Link to={"/curso/"+g.id}>{g.name}</Link></nav>
    <h1 className="pagina-h1">{g.title}</h1>
    <p>From film and TV subtitles · <a href="#source">How we ranked the words</a></p>
    <PracticeLink>Find a word or practise recall</PracticeLink>
    <section className="pocket-scene">
      <h2 lang={g.lang}>{g.phrase}</h2><p>{g.meaning}</p>
      <details onToggle={onModelToggle}><summary>Try <span lang={g.lang}>{g.swap}</span> · Check your answer</summary>
        <p><strong lang={g.lang}>{g.model}</strong> {g.translation}</p><p>{g.tip}</p></details>
    </section>
    <h2 id="practice" ref={panel} tabIndex={-1}>{deck.length ? 'Recall practice' : 'Find a word'}</h2>
    {!deck.length ? <>
      <div className="pocket-tools">
        <label>Search in {g.name} or English<input type="search" value={query} onChange={e=>search(e.target.value)} /></label>
        <label>Practice set<select value={block} onChange={e=>choose(Number(e.target.value))}>{Array.from({length:20},(_,n)=><option key={n} value={n}>{n*10+1} – {n*10+10}</option>)}</select></label>
        <button onClick={()=>start(Array.from({length:10},(_,n)=>block*10+n))}>Practise ten</button>
      </div>
      <p role="status">{matches.length ? matches.length+' of 200 words' : 'No matches. Try a shorter word or clear the search.'}</p>
      <p><Link to={'/gramatica/'+g.id+'/beginner-listening-practice'}>Try three short conversations with audio</Link></p>
      <ol className="pocket-list" role="list">{matches.map(({rank,word,meaning})=><li key={rank} value={rank+1}><span>{rank+1}</span><strong lang={g.lang}>{word}</strong><span>{meaning}</span></li>)}</ol>
    </> : <section className="pocket-scene">
      <div aria-live="polite" aria-atomic="true">{active ? <>
        <p>Word {i+1} of {deck.length} · Say the meaning first.</p>
        <h3 lang={g.lang}>{active[0]}</h3>{shown && <p>{active[1]}</p>}
      </> : <><h3>Set complete</h3><p>You marked {deck.length-missed.length} of {deck.length} as remembered.</p></>}</div>
      <div className="pocket-actions">{active ? !shown ? <button onClick={()=>{guideAction('guide_model_opened');reveal(true);focus()}}>Show meaning</button> :
        [false,true].map(again=><button key={String(again)} onClick={()=>{guideAction('guide_attempt');if(again)mark([...missed,deck[i]]);move(i+1);reveal(false);focus()}}>{again?'Review again':'I remembered'}</button>) :
        missed.length ? <button onClick={()=>start(missed)}>Review {missed.length} again</button> :
        block<19 && <button onClick={()=>{choose(block+1);start(Array.from({length:10},(_,n)=>(block+1)*10+n))}}>Next ten</button>}
        <button onClick={()=>start([])}>Back to list</button></div>
    </section>}
    <section className="pocket-next"><h2>Can you hear those words in a sentence?</h2>
      <p>In lesson 1, listen once without reading. Replay the line, then say it with one word changed.</p>
      <Link to={'/curso/'+g.id+'/dia/1'}>Try {g.name} lesson 1 free</Link>
      <Link to={'/curso/'+g.id}>See the full course</Link>
      <Link to={'/gramatica/'+g.id}>Explore grammar</Link>
    </section>
    <details id="source"><summary>How we chose the words and what the ranks mean</summary>
      <p>These are frequent written forms in OpenSubtitles 2018, not a universal ranking. We kept inflections and spelling variants, skipped numbers, punctuation fragments, German “s” and Russian “п”, and adjusted some capitals. Meanings are short cues, not full definitions.</p>
      <p>Word list adapted with English glosses from Hermit Dave’s <a href={'https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/'+code+'/'+code+'_50k.txt'}>FrequencyWords</a>. The adapted list is available under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
    </details>
    <h2>Go deeper</h2>{questions.filter(q=>q.path.split('/')[2]===g.id).map(q=><p key={q.path}><Link to={q.path}>{q.heading}</Link></p>)}
  </div>;
}
