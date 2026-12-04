import { useState } from 'react';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

// Seções da home que mostram o método (04/12/2026), adaptadas do pacote «home impecável»: fatos, quatro pilares, como é uma aula
// e a prova da gramática com áudio. Só afirmações que o site cumpre: nada de «4 vezes por semana» (o site não promete frequência),
// nada de contagem de alunos ou preço. A prova usa texto copiado dos guias publicados (content/gramatica-paginas/es e fr).

const TX = {
  'pt-BR': {
    fatos: ['Cerca de 30 minutos por sessão', 'Trilha do zero ao B1', 'Áudio em cada frase', '2 aulas grátis em cada idioma'],
    metodoK: 'O método', metodoH: 'Quatro pilares. Um só caminho.',
    metodoL: 'Cada pilar existe porque é assim que adulto aprende idioma. A Linvuu junta os quatro em um só lugar.',
    pilares: [
      { t: 'Imersão', d: 'Frases reais com áudio em cada uma. Você ouve o idioma como ele é falado, desde o primeiro dia.' },
      { t: 'Repetição', d: 'Revisão espaçada: cada frase volta pouco antes de você esquecer. O algoritmo FSRS decide, não a sorte.' },
      { t: 'Conversação', d: 'Diálogos de situações reais em todas as aulas. Você usa o idioma desde a primeira sessão.' },
      { t: 'Gramática', d: 'Cada regra explicada em português, nascida de uma frase real. Você entende o porquê e não decora tabela.' },
    ],
    aulaK: 'A rotina', aulaH: 'Como é uma aula',
    aulaL: 'Sessões de cerca de 30 minutos, em blocos curtos. A revisão, o áudio e o vocabulário acompanham o seu ritmo.',
    passos: [
      { t: 'Frases reais com áudio', d: 'A aula abre com um diálogo que acontece de verdade: na rua, no albergue, no mercado.' },
      { t: 'Conversação guiada', d: 'Você usa essas frases em trocas reais desde a primeira sessão. Falar é o exercício, não a recompensa.' },
      { t: 'A regra, explicada em português', d: 'O padrão por trás das frases, em 30 segundos, sem tabela para decorar.' },
      { t: 'Revisão antes de esquecer', d: 'As frases entram na revisão espaçada e voltam na hora em que você quase as esqueceria.' },
    ],
    trilhaT: 'A trilha', trilhaL: 'Sem pular etapa.',
    niveis: [['A1', 'Primeiras frases', 'Perguntar, responder, se apresentar.'], ['A2', 'Conversa cotidiana', 'Mercado, viagem, rotina, planos.'], ['B1', 'Independência', 'Opinar, contar histórias, negociar.']],
    trilhaN: 'De 14 a 28 capítulos de gramática por idioma, cada um com cena real, frases com áudio e a regra em português.',
    provaK: 'A diferença', provaH: 'A regra nasce da frase',
    provaL: 'Conteúdo real dos guias de gramática. Toque no alto-falante para ouvir a frase.',
    regra: 'A regra, em 30 segundos', ouvir: 'Ouvir a frase', ouvindo: 'Ouvindo…', erro: 'Não foi possível tocar o áudio agora. Tente novamente.', guia: 'Abrir o guia completo',
  },
  en: {
    fatos: ['About 30 minutes per session', 'A path from zero to B1', 'Audio on every sentence', '2 free lessons in every language'],
    metodoK: 'The method', metodoH: 'Four pillars. One path.',
    metodoL: 'Each pillar is there because it is how adults actually learn a language. Linvuu puts all four in one place.',
    pilares: [
      { t: 'Immersion', d: 'Real sentences with audio on each one. You hear the language the way it is spoken, from day one.' },
      { t: 'Repetition', d: 'Spaced review: each sentence comes back just before you forget it. The FSRS algorithm decides, not luck.' },
      { t: 'Conversation', d: 'Dialogues from real situations in every lesson. You use the language from the first session.' },
      { t: 'Grammar', d: 'Every rule explained in English, born from a real sentence. You understand why instead of memorizing tables.' },
    ],
    aulaK: 'The routine', aulaH: 'What a lesson looks like',
    aulaL: 'Sessions of about 30 minutes, in short blocks. Review, audio and vocabulary follow your own pace.',
    passos: [
      { t: 'Real sentences with audio', d: 'The lesson opens with a dialogue that really happens: on the street, at the hostel, at the market.' },
      { t: 'Guided conversation', d: 'You use those sentences in real exchanges from the first session. Speaking is the exercise, not the reward.' },
      { t: 'The rule, explained in English', d: 'The pattern behind the sentences, in 30 seconds, with no table to memorize.' },
      { t: 'Review before you forget', d: 'Sentences enter spaced review and come back right when you would almost forget them.' },
    ],
    trilhaT: 'The path', trilhaL: 'No skipped steps.',
    niveis: [['A1', 'First sentences', 'Ask, answer, introduce yourself.'], ['A2', 'Everyday conversation', 'Market, travel, routine, plans.'], ['B1', 'Independence', 'Give opinions, tell stories, negotiate.']],
    trilhaN: 'Each grammar chapter has a real scene, sentences with audio and the rule explained in English.',
    provaK: '', provaH: '', provaL: '', regra: '', ouvir: '', ouvindo: '', erro: '', guia: '',
  },
} as const;

// Texto copiado dos guias publicados. Se trocar, copie do JSON do guia, nunca escreva de cabeça.
const PROVAS = [
  { lang: 'es', cap: 'Espanhol · A1–A2 · Capítulo 10', cena: ['Daniela', 'Pablo, ¿ya has visitado el Alcázar?'], frase: '¿Ya has visitado el museo?', pt: 'Você já visitou o museu?',
    regra: 'Perfecto = haber + particípio: he hablado, has comido, ha vivido. O particípio não muda: he hablado, hemos hablado.', fonte: 'Pretérito perfecto e indefinido', to: '/gramatica/es/preterito-perfecto-e-indefinido' },
  { lang: 'fr', cap: 'Francês · A1–A2 · Capítulo 11', cena: ['Inès', 'Alors, ce week-end ? Tu es sorti ?'], frase: 'Tu as déjà mangé ?', pt: 'Você já comeu?',
    regra: 'Passé composé = auxiliar no presente + particípio passado: j’ai mangé, je suis allé. Quase todos os verbos usam avoir.', fonte: 'Passé composé', to: '/gramatica/fr/passe-compose' },
] as const;

function Prova({ p, x }: { p: (typeof PROVAS)[number]; x: (typeof TX)['pt-BR'] }) {
  const [estado, setEstado] = useState<'' | 'tocando' | 'erro'>('');
  const ouvir = async () => {
    if (estado === 'tocando') return;
    setEstado('tocando');
    try { await falar(p.frase, p.lang); void analytics.capture('audio_played', { page: 'home_prova', study_language: p.lang }); setEstado(''); }
    catch { setEstado('erro'); }
  };
  return (
    <article className="hm-prova">
      <p className="hm-prova-cap">{p.cap}</p>
      <p className="hm-cena"><strong>{p.cena[0]}:</strong> <span lang={p.lang}>{p.cena[1]}</span></p>
      <div className="hm-frase">
        <button type="button" className="hm-som" onClick={ouvir} disabled={estado === 'tocando'} aria-label={`${x.ouvir}: ${p.frase}`}>
          <span aria-hidden="true">{estado === 'tocando' ? '…' : '▶'}</span>
        </button>
        <div><p lang={p.lang} className="hm-alvo">{p.frase}</p><p className="hm-trad">{p.pt}</p></div>
      </div>
      <p role="status" className="hm-erro">{estado === 'erro' ? x.erro : ''}</p>
      <div className="hm-regra"><p className="hm-regra-t">{x.regra}</p><p>{p.regra}</p><p className="hm-fonte">Capítulo «{p.fonte}»</p></div>
      <a className="br-text-link" href={p.to}>{x.guia}</a>
    </article>
  );
}

/** Fatos, pilares, aula e (só no .com.br) a prova com áudio. Vai logo depois do catálogo de idiomas. */
export function HomeMetodo() {
  const pt = LOCALE.codigo === 'pt-BR';
  const x = TX[pt ? 'pt-BR' : 'en'];
  return (
    <>
      <ul className="hm-fatos" aria-label={pt ? 'Em números' : 'At a glance'}>
        {x.fatos.map((f) => <li key={f}>{f}</li>)}
      </ul>

      <div className="br-band br-band-paper">
        <section className="br-section br-motion-item hm-sec" id="metodo" aria-labelledby="hm-metodo">
          <div className="hm-cab"><p className="hm-eyebrow">{x.metodoK}</p><h2 id="hm-metodo">{x.metodoH}</h2><p>{x.metodoL}</p></div>
          <div className="hm-pilares">
            {x.pilares.map((p, i) => (
              <div className="hm-card" key={p.t}><span className="hm-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{p.t}</h3><p>{p.d}</p></div>
            ))}
          </div>
        </section>
      </div>

      <div className="br-band br-band-mist">
        <section className="br-section br-motion-item hm-sec" id="aula" aria-labelledby="hm-aula">
          <div className="hm-cab"><p className="hm-eyebrow">{x.aulaK}</p><h2 id="hm-aula">{x.aulaH}</h2><p>{x.aulaL}</p></div>
          <div className="hm-aula">
            <ol className="hm-passos">
              {x.passos.map((p, i) => <li key={p.t}><span className="hm-passo-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><div><h3>{p.t}</h3><p>{p.d}</p></div></li>)}
            </ol>
            <aside className="hm-trilha" aria-label={x.trilhaT}>
              <h3>{x.trilhaT}</h3><p>{x.trilhaL}</p>
              <ol>{x.niveis.map(([n, t, d]) => <li key={n}><span className="hm-nivel">{n}</span><div><strong>{t}</strong><span>{d}</span></div></li>)}</ol>
              <p className="hm-trilha-n">{pt ? x.trilhaN : TX.en.trilhaN}</p>
            </aside>
          </div>
        </section>
      </div>

      {pt && (
        <div className="br-band br-band-paper">
          <section className="br-section br-motion-item hm-sec" id="prova" aria-labelledby="hm-prova">
            <div className="hm-cab"><p className="hm-eyebrow">{TX['pt-BR'].provaK}</p><h2 id="hm-prova">{TX['pt-BR'].provaH}</h2><p>{TX['pt-BR'].provaL}</p></div>
            <div className="hm-provas">{PROVAS.map((p) => <Prova key={p.lang} p={p} x={TX['pt-BR']} />)}</div>
          </section>
        </div>
      )}
    </>
  );
}
