import { useEffect, useRef, useState } from 'react';
import { HomeCourseLink } from './HomeCourseLink';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

type ExemploBrochura = {
  lang: string;
  imersaoFrase: string;
  imersaoNota: string;
  repeticaoNota: string;
  gramaticaRegra: string;
};

const EXEMPLOS_BR: Record<string, ExemploBrochura> = {
  en: {
    lang: 'en',
    imersaoFrase: 'Do you want coffee or tea?',
    imersaoNota: 'Áudio nítido em cada frase para treinar vogais curtas e longas antes da fala rápida.',
    repeticaoNota: 'O FSRS agenda revisões só do que você errou, no momento exato antes de esquecer — zero vidas perdidas.',
    gramaticaRegra: 'Em inglês, perguntas no presente não mudam só a entonação: o auxiliar «Do» abre a frase antes do sujeito.',
  },
  es: {
    lang: 'es',
    imersaoFrase: 'Me gusta mucho este café.',
    imersaoNota: 'Áudio claro para distinguir «j», «ll/y» e o ritmo real do espanhol sem pressa artificial.',
    repeticaoNota: 'A revisão espaçada devolve apenas os falsos amigos e estruturas que ainda falham na sua memória.',
    gramaticaRegra: 'Em espanhol, quem provoca o gosto vai como sujeito no fim («me gusta» = agrada a mim), nunca «yo gusto».',
  },
  de: {
    lang: 'de',
    imersaoFrase: 'Heute trinke ich Kaffee.',
    imersaoNota: 'Pronúncia de cada exemplo para treinar «ei/ie», tremas e consoantes fortes sem adivinhar.',
    repeticaoNota: 'Sem reiniciar fases: cada erro gera revisão programada pela curva real de esquecimento (FSRS).',
    gramaticaRegra: 'Na frase principal em alemão, o verbo conjugado fica sempre na 2ª posição — se o tempo vem antes, o verbo cola nele.',
  },
  fr: {
    lang: 'fr',
    imersaoFrase: 'Je voudrais un café, s’il vous plaît.',
    imersaoNota: 'Ouça o ritmo natural para perceber consoantes finais mudas e ligações sonoras reais.',
    repeticaoNota: 'O treino retorna somente nos sons e formas em que o ouvido brasileiro costuma hesitar.',
    gramaticaRegra: 'No francês, «s», «t», «d» e «x» finais somem na fala; o acento em «café» mantém a vogal aberta.',
  },
  it: {
    lang: 'it',
    imersaoFrase: 'Vorrei due caffè, per favore.',
    imersaoNota: 'Áudio em velocidade didática para distinguir duplas consoantes e sílabas tônicas reais.',
    repeticaoNota: 'Sem pontos artificiais: o sistema fixa cada padrão gramatical na memória de longo prazo.',
    gramaticaRegra: 'Em italiano, «c» e «g» soam suaves antes de «e/i» («ciao»); entra um «h» para manter o som duro («spaghetti»).',
  },
  ru: {
    lang: 'ru',
    imersaoFrase: 'Мне, пожалуйста, один кофе.',
    imersaoNota: 'Cirílico ligado direto ao som de cada frase, sem decorar letras isoladas no escuro.',
    repeticaoNota: 'Cada terminação de caso volta no intervalo certo do FSRS até sair sem esforço.',
    gramaticaRegra: 'O russo dispensa verbos extras no pedido: a forma do pronome («мне», a mim) já carrega o sentido.',
  },
};

const EXEMPLOS_EN: Record<string, ExemploBrochura> = {
  br: {
    lang: 'pt-BR',
    imersaoFrase: 'Oi, tudo bem? Um café, por favor.',
    imersaoNota: 'Natural Brazilian rhythm and nasal cues («ão», «ém») on every sentence from lesson 1.',
    repeticaoNota: 'FSRS schedules only the patterns you missed right before recall fades — zero hearts or streaks.',
    gramaticaRegra: 'Spoken Brazil keeps «estou/tô» clean and favors «para mim» with clear word order instead of stiff European forms.',
  },
  es: {
    lang: 'es',
    imersaoFrase: 'Me gusta mucho este café.',
    imersaoNota: 'Clear audio on every phrase so you hear Spanish phrasing cleanly instead of guessing clips.',
    repeticaoNota: 'Spaced repetition brings back «ser/estar» and tricky endings only when memory weakens.',
    gramaticaRegra: 'Spanish flips «gustar» around the thing liked: «me gusta» literally means “it pleases me”, never «yo gusto».',
  },
  de: {
    lang: 'de',
    imersaoFrase: 'Heute trinke ich Kaffee.',
    imersaoNota: 'Sentence-level audio highlights vowel length, umlauts, and stress right alongside text.',
    repeticaoNota: 'FSRS targets weak word-order habits automatically without forcing mindless daily streaks.',
    gramaticaRegra: 'In German main clauses, the conjugated verb stays locked in position 2 when time or place opens the sentence.',
  },
  fr: {
    lang: 'fr',
    imersaoFrase: 'Je voudrais un café, s’il vous plaît.',
    imersaoNota: 'Hear how spoken French drops silent endings and links words smoothly in natural speech.',
    repeticaoNota: 'Reviews focus strictly on sound and agreement traps you actually missed.',
    gramaticaRegra: 'French usually drops final «s» and «t» unless linked; stressed final vowels anchor the phrase rhythm.',
  },
  ru: {
    lang: 'ru',
    imersaoFrase: 'Мне, пожалуйста, один кофе.',
    imersaoNota: 'Cyrillic reading paired directly with steady spoken audio from your very first session.',
    repeticaoNota: 'Case endings return via FSRS only at the optimal recall boundary.',
    gramaticaRegra: 'Russian encodes “to me” directly in case endings («мне»), keeping everyday polite requests concise.',
  },
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function ComparadorFraseViva({ idioma }: { idioma: string }) {
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const mapa = ehCom ? EXEMPLOS_EN : EXEMPLOS_BR;
  const ex = mapa[idioma] ?? (ehCom ? EXEMPLOS_EN.br : EXEMPLOS_BR.en);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState<0 | 1 | 2>(0);
  const [ouvindo, setOuvindo] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || typeof window === 'undefined') return;

    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const aplicarVars = (p: number) => {
      const n = clamp01(p);
      const t = 1 - easeInOut(clamp01(n / 0.34));
      const pA = easeInOut(clamp01((n - 0.04) / 0.36));
      const pC = easeInOut(clamp01((n - 0.44) / 0.38));
      const aDeg = (1 - pA) * 58;
      const cDeg = -(1 - pC) * 58;
      const sA = (Math.sin(Math.PI * pA) * 0.28).toFixed(3);
      const sC = (Math.sin(Math.PI * pC) * 0.28).toFixed(3);
      stage.style.setProperty('--t', t.toFixed(3));
      stage.style.setProperty('--a', `${aDeg.toFixed(2)}deg`);
      stage.style.setProperty('--c', `${cDeg.toFixed(2)}deg`);
      stage.style.setProperty('--sa', sA);
      stage.style.setProperty('--sc', sC);
      setEtapa(n < 0.32 ? 0 : n < 0.68 ? 1 : 2);
    };

    if (reduzir || window.innerWidth < 900) {
      stage.style.setProperty('--t', '0');
      stage.style.setProperty('--a', '0deg');
      stage.style.setProperty('--c', '0deg');
      stage.style.setProperty('--sa', '0');
      stage.style.setProperty('--sc', '0');
      setEtapa(2);
      return;
    }

    let cur = 0;
    let goal = 0;
    let raf = 0;

    const calcularGoal = () => {
      const r = track.getBoundingClientRect();
      const disp = track.offsetHeight - window.innerHeight;
      if (disp <= 0) return 1;
      return clamp01(-r.top / disp);
    };

    const tick = () => {
      goal = calcularGoal();
      cur += (goal - cur) * 0.2;
      if (Math.abs(goal - cur) < 0.002) cur = goal;
      aplicarVars(cur);
      if (Math.abs(goal - cur) >= 0.002) raf = requestAnimationFrame(tick);
      else raf = 0;
    };

    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    goal = calcularGoal();
    cur = goal;
    aplicarVars(cur);

    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar, { passive: true });
    return () => {
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const irPara = (alvo: 0 | 1 | 2) => {
    setEtapa(alvo);
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;
    if (window.innerWidth < 900 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const disp = track.offsetHeight - window.innerHeight;
    if (disp <= 0) return;
    const frac = alvo === 0 ? 0.16 : alvo === 1 ? 0.50 : 0.92;
    const topo = window.scrollY + track.getBoundingClientRect().top + disp * frac;
    window.scrollTo({ top: topo, behavior: 'smooth' });
  };

  const tocar = async () => {
    setOuvindo(true);
    try {
      await falar(ex.imersaoFrase, ex.lang);
      void analytics.capture('audio_played', { page: 'home', study_language: idioma });
    } catch { /* fallback silencioso */ }
    finally { setOuvindo(false); }
  };

  const pilares = ehCom
    ? ['Immersion', 'Repetition', 'Grammar']
    : ['Imersão', 'Repetição', 'Gramática'];

  return (
    <div ref={trackRef} className="br-unfold-track" aria-labelledby="br-eng-title">
      <div ref={stageRef} className="br-unfold-stage">
        <div className="br-unfold-topo">
          <div>
            <p className="br-unfold-eyebrow">
              {ehCom ? 'Three pieces, unfolded on scroll' : 'Três peças abertas na ordem certa'}
            </p>
            <h3 id="br-eng-title" className="br-unfold-titulo">
              {ehCom ? 'Each pillar opens when it helps.' : 'Cada peça entra na hora certa.'}
            </h3>
          </div>
          <div className="br-unfold-controles" role="tablist" aria-label={ehCom ? 'Method stages' : 'Etapas da brochura'}>
            {pilares.map((nome, idx) => {
              const i = idx as 0 | 1 | 2;
              return (
                <button
                  key={nome}
                  type="button"
                  role="tab"
                  aria-selected={etapa === i}
                  className="br-unfold-pill"
                  onClick={() => irPara(i)}
                >
                  {nome}
                </button>
              );
            })}
          </div>
        </div>

        <div className="br-unfold-desk">
          <div className="br-unfold-spread">
            <article className="br-unfold-panel br-unfold-a">
              <div className="br-unfold-shade br-unfold-shade-a" aria-hidden="true" />
              <span className="br-panel-tag">{ehCom ? 'IMMERSION' : 'IMERSÃO'}</span>
              <h4>{ehCom ? 'Listen and repeat calmly' : 'Ouça sem adivinhar'}</h4>
              <p className="br-panel-frase" lang={ex.lang}>{ex.imersaoFrase}</p>
              <button type="button" className="br-eng-ouvir" onClick={tocar} disabled={ouvindo}>
                <span aria-hidden="true">▶</span> {ouvindo ? (ehCom ? 'Playing…' : 'Ouvindo…') : (ehCom ? 'Hear phrase' : 'Ouvir frase')}
              </button>
              <p className="br-panel-copy">{ex.imersaoNota}</p>
            </article>

            <article className="br-unfold-panel br-unfold-b">
              <span className="br-panel-tag">{ehCom ? 'REPETITION' : 'REPETIÇÃO'}</span>
              <h4>{ehCom ? 'Memory timed by FSRS' : 'Revisão no tempo da memória'}</h4>
              <p className="br-panel-copy">{ex.repeticaoNota}</p>
              <p className="br-panel-meta">
                {ehCom
                  ? 'Zero hearts · zero fake streaks · 30-minute sessions'
                  : 'Sem vidas · sem streak artificial · sessões de 30 min'}
              </p>
            </article>

            <article className="br-unfold-panel br-unfold-c">
              <div className="br-unfold-shade br-unfold-shade-c" aria-hidden="true" />
              <span className="br-panel-tag br-panel-tag-c">{ehCom ? 'GRAMMAR' : 'GRAMÁTICA'}</span>
              <h4>{ehCom ? 'Contrastive rules, not charts' : 'A regra direto com o português'}</h4>
              <p className="br-panel-copy">{ex.gramaticaRegra}</p>
              <HomeCourseLink cta="home_comecar" to={`/curso/${idioma}/dia/1`} className="br-unfold-cta">
                {ehCom ? 'Start Lesson 1 free' : 'Começar Aula 1 grátis'} <span aria-hidden="true">→</span>
              </HomeCourseLink>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
