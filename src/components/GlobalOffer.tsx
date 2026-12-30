import {Link} from 'react-router-dom';
import {AULAS_GRATIS,precosDo} from '../config/planos';

export function globalPlanTerms(plan:'mensal'|'anual'){
  const price=precosDo('en');
  return plan==='mensal'
    ? {name:'Monthly',amount:price.mensal,terms:'Billed monthly in USD. Renews until you cancel.'}
    : {name:'12-month pass',amount:price.anual,terms:'One payment in USD for 12 months. Access ends automatically.'};
}

export function GlobalOffer({firstLesson}:{firstLesson:string}){
  return <section aria-label="What you get" className="nota" style={{padding:'clamp(16px,3vw,28px)'}}>
    <h2 className="pagina-h2" id="offer-compare">One plan covers all five courses</h2>
    <p>Learn to change a sentence and understand why its grammar changes with it. Every course connects dialogues, English explanations, audio, exercises and books.</p>
    <p>Start with {AULAS_GRATIS} free lessons in each language. Try them without a card.</p>
    <div style={{display:'flex',alignItems:'center',flexWrap:'wrap',gap:'10px 18px'}}>
      <Link to={firstLesson}>Open a free lesson</Link>
      <Link to="/livros">Browse book samples</Link>
      <a href="#opcoes-planos">Compare prices ↓</a>
    </div>
  </section>;
}
