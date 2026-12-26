import { useState } from 'react';
import { Link } from 'react-router-dom';
import { questions } from '../lib/englishQuestions';
import { usePageTitle } from '../lib/usePageTitle';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { SESSOES_GRATIS } from '../config/planos';

export default function EnglishQuestion({ q }: { q: typeof questions[number] }) {
  usePageTitle(q.title, q.summary, ['en']);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const destination = useDestinoSessao();
  const id = q.path.split('/')[2];
  const day = (q.lesson - 1) * 4 + q.session;
  return <div className="pagina mat">
    <nav className="mat-trilha" aria-label="Breadcrumb"><Link to="/gramatica">Grammar</Link> / <Link to={'/gramatica/'+id}>{q.language}</Link></nav>
    <article className="mat-aula">
      <header className="mat-topo"><h1 className="pagina-h1">{q.heading}</h1><p className="lead">{q.summary}</p>
        <a href="#practice">Try the two questions</a></header>
      <h2 className="mat-h2">Compare the sentences</h2>
      <p className="mat-p">{q.scene}</p>
      {q.pairs.map(([sentence, translation, reason]) => <section key={sentence}>
        <h3 className="mat-h3" lang={q.lang}>{sentence}</h3>
        <p className="mat-p"><em>{translation}</em><br/>{reason}</p>
      </section>)}
      <h2 className="mat-h2">{q.tip}</h2><p className="mat-p">{q.note}</p>
      <h2 id="practice" className="mat-h2">Choose the meaning that fits</h2>
      {q.tasks.map(([prompt, choices, correct, why], i) => <section key={prompt}>
        <h3 className="mat-h3" id={'task-'+i}>{prompt}</h3>
        <div className="chips" role="group" aria-labelledby={'task-'+i}>{choices.map((choice,j) =>
          <button type="button" key={choice} lang={q.lang} className={answers[i] === j ? 'chip on' : 'chip'} aria-pressed={answers[i] === j} onClick={() => setAnswers(old => ({...old,[i]:j}))}>{choice}</button>)}</div>
        <p className="mat-p" aria-live="polite">{answers[i] !== undefined && <><strong>{answers[i] === correct ? 'Correct. ' : 'Try again. '}</strong>{why}</>}</p>
      </section>)}
      <h2 className="mat-h2">Now say it without the options</h2><p className="mat-p">{q.transfer}</p>
      <details><summary>Check your sentence</summary><p className="mat-p" lang={q.lang}>{q.model}</p></details>
      <section className="mat-depois"><h2 className="mat-h2">Keep practising</h2>
        <p><Link to={destination(id,day)}>{q.language} lesson {q.lesson}, session {q.session}{day > SESSOES_GRATIS ? ' (subscription)' : ' (free)'}</Link></p>
        <p><Link to={'/curso/'+id+'/dia/1'}>Start lesson 1 free with audio</Link></p>
      </section>
    </article>
  </div>;
}
