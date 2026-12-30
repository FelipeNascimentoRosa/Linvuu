import {LessonLink} from '../components/LessonLink';
import {RussianPractice} from '../components/RussianPractice';
import {GermanPractice} from '../components/GermanPractice';
import {FrenchPractice} from '../components/FrenchPractice';
import {SpanishPractice} from '../components/SpanishPractice';
import {BrazilJump,BrazilPractice} from '../components/BrazilPractice';
import {PracticeLink} from '../components/PracticeLink';
import {guideAction,onModelToggle} from '../lib/globalJourney';
import {pockets} from '../lib/pockets';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { questions, type EnglishQuestionItem } from '../lib/englishQuestions';
import { usePageTitle } from '../lib/usePageTitle';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { SESSOES_GRATIS } from '../config/planos';
import { falar, parar, temMp3Publico } from '../lib/audio';
import { CABECALHO_EM_BRANCO, nomeDaTabela } from '../lib/tabelaAcessivel';

function ListenSentence({ sentence, idioma }: { sentence: string; idioma: string }) {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    let alive = true;
    temMp3Publico(sentence, idioma).then(ok => { if (alive) setAvailable(ok); }).catch(() => {});
    return () => { alive = false; };
  }, [sentence, idioma]);
  if (!available) return null;
  return (
    <button
      type="button"
      className="mat-ouvir"
      data-tocando={playing || undefined}
      aria-label={`Listen: ${sentence}`}
      title="Listen"
      onClick={async () => {
        if (playing) return;
        setPlaying(true);
        try { await falar(sentence, idioma); } finally { setPlaying(false); }
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M5 9v6h4l5 4V5L9 9H5z" fill="currentColor" />
        <path d="M16.5 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export default function EnglishQuestion({ q }: { q: EnglishQuestionItem }) {
  usePageTitle(q.title, q.description, ['en']);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const destination = useDestinoSessao();
  const id = q.path.split('/')[2];
  const day = (q.lesson - 1) * 4 + q.session;
  const guide = pockets.find(g=>g.id===id);
  const siblings = questions.filter(other => other.path.split('/')[2] === id && other.path !== q.path);

  useEffect(() => {
    setAnswers({});
    return () => parar();
  }, [q.path]);

  return (
    <div className="pagina mat">
      <nav className="mat-trilha" aria-label="Breadcrumb">
        <Link to="/gramatica">Grammar</Link> / <Link to={'/gramatica/' + id}>{q.language}</Link>
      </nav>
      <article className="mat-aula">
        <header className="mat-topo">
          <h1 className="pagina-h1">{q.heading}</h1>
          <p className="lead">{q.summary}</p>
          <p className="mat-meta">{q.cefr} · <PracticeLink>Try the two questions</PracticeLink></p>
        {id==='fr' && <p className="mat-p"><a href="#french-practice">Listen or read and answer in French ↓</a></p>}
        {id==='de' && <p className="mat-p"><a href="#german-practice">Build a German sentence and practise ↓</a></p>}
        {id==='ru' && <p className="mat-p"><a href="#russian-practice">Try a Russian scene ↓</a></p>}
        {id==='es' && <p className="mat-p"><a href="#spanish-practice">Switch roles in a conversation ↓</a></p>}
          {id==='br' && <BrazilJump slug={q.path.split('/').pop()!}/> }
        </header>

        <h2 className="mat-h2">Compare the sentences</h2>
        <p className="mat-p">{q.scene}</p>
        {q.pairs.map(([sentence, translation, reason]) => (
          <section key={sentence}>
            <h3 className="mat-h3">
              <ListenSentence sentence={sentence} idioma={id} /><span lang={q.lang}>{sentence}</span>
            </h3>
            <p className="mat-p"><em>{translation}</em><br />{reason}</p>
          </section>
        ))}

        <h2 className="mat-h2">At a glance</h2>
        <div className="mat-tabela-caixa" role="region" aria-label={nomeDaTabela(q.table.caption, [...q.table.columns], 'Comparison table')} tabIndex={0}>
          <table className="mat-tabela">
            <caption>{q.table.caption}</caption>
            <thead>
              <tr>
                {q.table.columns.map((col, idx) => (
                  <th key={idx} scope="col">{col || <span className="sr-only">{CABECALHO_EM_BRANCO}</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} lang={cIdx === 0 ? q.lang : undefined}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mat-h2">{q.tip}</h2>
        <p className="mat-p">{q.note}</p>



        <h2 id="practice" tabIndex={-1} className="mat-h2">Choose the meaning that fits</h2>
        {q.tasks.map(([prompt, choices, correct, why], i) => (
          <section key={prompt}>
            <h3 className="mat-h3" id={'task-' + i}>{prompt}</h3>
            <div className="chips" role="group" aria-labelledby={'task-' + i}>
              {choices.map((choice, j) => (
                <button
                  type="button"
                  key={choice}
                  lang={q.lang}
                  className={answers[i] === j ? 'chip on' : 'chip'}
                  aria-pressed={answers[i] === j}
                  onClick={() => {if(answers[i]!==j)guideAction('guide_attempt');setAnswers(old => ({ ...old, [i]: j }))}}
                >
                  {choice}
                </button>
              ))}
            </div>
            <p className="mat-p" aria-live="polite">
              {answers[i] !== undefined && (
                <><strong>{answers[i] === correct ? 'Correct. ' : 'Try again. '}</strong>{why}</>
              )}
            </p>
          </section>
        ))}

        <h2 className="mat-h2">Your turn</h2>
        <p className="mat-p">{q.transfer}</p>
        <details onToggle={onModelToggle}>
          <summary>Check your sentence</summary>
          <p className="mat-p" lang={q.lang}>{q.model}</p>
        </details>

        {id==='fr' && <FrenchPractice key={q.path} slug={q.path.split('/').pop()!} lesson={q.lesson} session={q.session}/>}
        {id==='de' && <GermanPractice key={q.path} slug={q.path.split('/').pop()!} lesson={q.lesson} session={q.session}/>}
        {id==='ru' && <RussianPractice key={q.path} slug={q.path.split('/').pop()!} lesson={q.lesson} session={q.session}/>}
        {id==='es' && <SpanishPractice slug={q.path.split('/').pop()!} lesson={q.lesson} session={q.session}/>}
        {id==='br' && <BrazilPractice slug={q.path.split('/').pop()!}/> }
        <section className="mat-depois" aria-labelledby="keep-practising-heading">
          <h2 id="keep-practising-heading" className="mat-h2">Keep practising</h2>
          <p><LessonLink courseId={id} day={day} to={destination(id, day)}>{q.language} lesson {q.lesson}, session {q.session}{day > SESSOES_GRATIS ? ' (subscription)' : ' (free)'}</LessonLink></p>
          <p><Link to={'/curso/' + id + '/dia/1'}>Start {q.language} lesson 1 free with audio</Link></p>
          <p><Link to={'/gramatica/'+id+'/beginner-listening-practice'}>Try three listening challenges</Link></p>
          {guide && <p><Link to={guide.path}>{guide.title}</Link></p>}
        </section>
        {siblings.length > 0 && (
          <section className="mat-depois" aria-labelledby="more-guides-heading">
            <h2 id="more-guides-heading" className="mat-h2">More {q.language} questions</h2>
            <ul className="mat-lista">
              {siblings.map(other => (
                <li key={other.path}><Link to={other.path}>{other.heading}</Link></li>
              ))}
            </ul>
          </section>
        )}

        <details>
          <summary>Further reading · {q.corpus[0]}</summary>
          <p>{q.corpus[1]}</p>
          <Link to="/materiais-gratuitos#open-library">Browse the library</Link>
        </details>

      </article>
    </div>
  );
}
