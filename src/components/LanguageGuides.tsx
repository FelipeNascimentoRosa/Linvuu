import {trips} from '../lib/travel';
import './LanguageGuides.css';
import {Link} from 'react-router-dom';
import {questions} from '../lib/englishQuestions';
import {pockets} from '../lib/pockets';

export function LanguageGuides({id}:{id:string}) {
  const guide=pockets.find(g=>g.id===id);
  if(!guide) return null;
  return <details className="pocket-menu">
    <summary>Free {guide.name} guides</summary>
    <Link to={'/gramatica/'+id+'/beginner-listening-practice'}>Listen to three short conversations</Link>
    <Link to={trips.find(t=>t.language.id===id)!.path}>Travel phrases from the airport to the city</Link>
    <Link to={trips.find(t=>t.language.id===id && t.index===5)!.path}>Order a meal in your own words</Link>
    <Link to={guide.path}>{guide.title}</Link>
    {questions.filter(q=>q.path.split('/')[2]===id).map(q=><Link key={q.path} to={q.path}>{q.heading}</Link>)}
  </details>;
}
