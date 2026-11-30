import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HomeCourseLink } from './HomeCourseLink';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';
import '../pages/brochura.css';

type Exemplo = { lang: string; frase: string; regra: string };

const EXEMPLOS_BR: Record<string, Exemplo> = {
  en: { lang: 'en', frase: 'Do you want coffee or tea?', regra: 'Pergunta no presente abre com «Do», antes do sujeito.' },
  es: { lang: 'es', frase: 'Me gusta mucho este café.', regra: '«Me gusta» é «agrada a mim», nunca «yo gusto».' },
  de: { lang: 'de', frase: 'Heute trinke ich Kaffee.', regra: 'O verbo conjugado fica sempre na 2ª posição.' },
  fr: { lang: 'fr', frase: 'Je voudrais un café, s’il vous plaît.', regra: 'Consoantes finais somem na fala; o acento marca a vogal.' },
  it: { lang: 'it', frase: 'Vorrei due caffè, per favore.', regra: '«c» e «g» suaves antes de e/i; com «h», ficam duros.' },
  ru: { lang: 'ru', frase: 'Мне, пожалуйста, один кофе.', regra: '«Мне» já diz «a mim»: nenhum verbo extra.' },
};
const EXEMPLOS_EN: Record<string, Exemplo> = {
  br: { lang: 'pt-BR', frase: 'Oi, tudo bem? Um café, por favor.', regra: 'Spoken Brazil favors «tô» and clear word order.' },
  es: { lang: 'es', frase: 'Me gusta mucho este café.', regra: '«Me gusta» means “it pleases me”, never «yo gusto».' },
  de: { lang: 'de', frase: 'Heute trinke ich Kaffee.', regra: 'The conjugated verb always sits in position 2.' },
  fr: { lang: 'fr', frase: 'Je voudrais un café, s’il vous plaît.', regra: 'Final consonants drop in speech; accents mark the vowel.' },
  ru: { lang: 'ru', frase: 'Мне, пожалуйста, один кофе.', regra: '«Мне» already means “to me”: no extra verb.' },
};

const T = {
  pt: {
    eyebrow: 'Linvuu · Cursos de idiomas', hint: 'Role para abrir', aria: 'Brochura Linvuu',
    next: ['Abrir a brochura', 'Abrir o último painel', 'Dobrar de novo'], turn: 'Virar', turned: 'Voltar à capa', prev: 'Dobrar',
    coverK: 'Idiomas explicados em português', coverTitle: 'Fale de verdade.', coverSub: '6 idiomas · áudio em cada frase',
    n1: '01 · Imersão', h1: 'Ouça sem adivinhar', p1: 'Áudio nítido em cada frase.', ouvir: 'Ouvir frase', ouvindo: 'Ouvindo…',
    l1: ['Áudio em toda frase', 'Tradução ao lado'],
    n2: '02 · Repetição', h2: 'Revisão no tempo da memória', p2: 'Volta só o que você errou, antes de esquecer.',
    menu: [['Revisão espaçada', 'FSRS'], ['Vidas', 'nenhuma'], ['Sessão', '30 min']],
    n3: '03 · Gramática', h3: 'A regra, em português', from: 'Duas aulas grátis em cada idioma, sem cartão.',
    cta: 'Começar grátis', terms: [['Aulas', '2 grátis'], ['Cartão', 'não pede']],
    flapK: 'Dentro', toc: ['Imersão', 'Repetição', 'Gramática'], flapQ: 'Chega de colecionar apps.',
    backLine: 'Idiomas explicados em português', backList: ['2 aulas grátis por idioma', 'linvuu.com.br'],
  },
  en: {
    eyebrow: 'Linvuu · Language courses', hint: 'Scroll to open', aria: 'Linvuu brochure',
    next: ['Open the brochure', 'Open the last panel', 'Fold it up again'], turn: 'Turn it over', turned: 'Back to the cover', prev: 'Fold back',
    coverK: 'Languages explained for you', coverTitle: 'Speak for real.', coverSub: '5 languages · audio on every phrase',
    n1: '01 · Immersion', h1: 'Listen, don’t guess', p1: 'Clear audio on every phrase.', ouvir: 'Hear phrase', ouvindo: 'Playing…',
    l1: ['Audio on every phrase', 'Translation alongside'],
    n2: '02 · Repetition', h2: 'Review timed to memory', p2: 'Only what you missed comes back, before you forget.',
    menu: [['Spaced review', 'FSRS'], ['Hearts', 'none'], ['Session', '30 min']],
    n3: '03 · Grammar', h3: 'The rule, in your language', from: 'Two free lessons in every language, no card.',
    cta: 'Start free', terms: [['Lessons', '2 free'], ['Card', 'not asked']],
    flapK: 'Inside', toc: ['Immersion', 'Repetition', 'Grammar'], flapQ: 'Stop collecting apps.',
    backLine: 'Languages explained for you', backList: ['2 free lessons per language', 'linvuu.com'],
  },
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function BrochuraHome({ idioma, oi, ehCom, titulo, abas }: { idioma: string; oi: string; ehCom: boolean; titulo: string; abas: ReactNode }) {
  const t = ehCom ? T.en : T.pt;
  const ex = (ehCom ? EXEMPLOS_EN : EXEMPLOS_BR)[idioma] ?? (ehCom ? EXEMPLOS_EN.br : EXEMPLOS_BR.en);
  const rootRef = useRef<HTMLElement>(null);
  const [ouvindo, setOuvindo] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const track = root.querySelector<HTMLElement>('.lv-brochura__track');
    const sheet = root.querySelector<HTMLElement>('.lv-brochura__sheet');
    const next = root.querySelector<HTMLButtonElement>('.lv-brochura__next');
    const prev = root.querySelector<HTMLButtonElement>('.lv-brochura__prev');
    const turnBtn = root.querySelector<HTMLButtonElement>('.lv-brochura__turnbtn');
    if (!track || !sheet) return;
    const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let mode = '', state = 0, turned = false, cur = 0, goal = 0, raf = 0, auto = false;

    const setTurn = (on: boolean) => { turned = on; root.classList.toggle('is-turned', on); if (turnBtn) turnBtn.textContent = on ? t.turned : t.turn; };
    const setState = (s: number) => {
      state = s;
      root.classList.toggle('is-s0', s === 0); root.classList.toggle('is-s1', s === 1); root.classList.toggle('is-open', s === 2);
      if (next) { next.textContent = t.next[s]; next.setAttribute('aria-expanded', s === 2 ? 'true' : 'false'); }
      if (prev) prev.textContent = t.prev;
      if (s > 0 && turned) setTurn(false);
    };
    const P = { s1: 0.46, open: 0.86 };
    const progress = () => {
      const r = track.getBoundingClientRect(); const range = r.height - window.innerHeight;
      return range > 0 ? clamp(-r.top / range, 0, 1) : 0;
    };
    const paint = (p: number) => {
      const W = root.clientWidth, pw = sheet.offsetWidth / 3 || 300;
      const closedX = Math.max(W * 0.2, W * 0.02 + pw / 2 + 24), midX = pw / 2;
      const mv = ease(seg(p, 0.04, 0.2)), a = ease(seg(p, 0.14, 0.42)), c = ease(seg(p, 0.5, 0.78)), back = ease(seg(p, 0.5, 0.78));
      let x = closedX + (midX - closedX) * mv; x = x + (0 - x) * back;
      const tt = 1 - ease(seg(p, 0.04, 0.3)); const st = root.style;
      st.setProperty('--x', x.toFixed(1)); st.setProperty('--t', tt.toFixed(3));
      st.setProperty('--a', (180 - 180 * a).toFixed(2)); st.setProperty('--c', (-180 + 180 * c).toFixed(2));
      st.setProperty('--za', (2 * (1 - a)).toFixed(2)); st.setProperty('--zc', (1 * (1 - c)).toFixed(2));
      st.setProperty('--sa', (Math.sin(Math.PI * a) * 0.28).toFixed(3)); st.setProperty('--sc', (Math.sin(Math.PI * c) * 0.28).toFixed(3));
      st.setProperty('--sw', (1 + a + c).toFixed(3));
      st.setProperty('--io', (1 - seg(p, 0.02, 0.12)).toFixed(3)); st.setProperty('--io-x', (-40 * seg(p, 0.02, 0.12)).toFixed(1));
      const s = p < 0.3 ? 0 : p < 0.64 ? 1 : 2;
      if (s !== state) setState(s); else if (s === 0 && p > 0.02 && turned) setTurn(false);
    };
    const frame = () => {
      raf = 0; const d = goal - cur; cur = Math.abs(d) < 0.0008 ? goal : cur + d * 0.2; paint(cur);
      if (cur !== goal) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      if (mode !== 'h') { if (mode === 'v') autoOpen(); return; }
      goal = progress(); if (!raf) raf = requestAnimationFrame(frame);
    };
    const scrollToP = (p: number) => {
      const r = track.getBoundingClientRect();
      window.scrollBy({ top: r.top + p * (r.height - window.innerHeight), behavior: reduce ? 'auto' : 'smooth' });
    };
    let timer = 0;
    const autoOpen = () => {
      if (auto || state !== 0) return;
      const desk = root.querySelector<HTMLElement>('.lv-brochura__desk') ?? sheet; const r = desk.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.3 && r.bottom > 0) {
        auto = true; setState(1);
        timer = window.setTimeout(() => { if (state === 1) setState(2); }, reduce ? 0 : 1300);
      }
    };
    const step = (dir: number) => {
      if (mode === 'static') return;
      let s = clamp(state + dir, 0, 2); if (dir > 0 && state === 2) s = 0;
      auto = true;
      if (mode === 'h') scrollToP(s === 0 ? 0 : s === 1 ? P.s1 : P.open); else setState(s);
    };
    const onNext = () => step(1), onPrev = () => step(-1);
    const onTurn = () => { if (state === 0) setTurn(!turned); };
    const onSheet = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('button, a')) return; if (state < 2) step(1); };
    const layout = () => {
      const desktop = window.matchMedia('(min-width:860px)').matches;
      const w = desktop ? 860 : 0;
      const m = reduce ? 'static' : desktop ? 'h' : 'v';
      if (m === mode) return; mode = m;
      root.classList.toggle('is-h', m === 'h' || (m === 'static' && w >= 860));
      root.classList.toggle('is-v', m === 'v' || (m === 'static' && w < 860));
      root.classList.toggle('is-static', m === 'static');
      const st = root.style;
      ['--x', '--t', '--a', '--c', '--za', '--zc', '--sa', '--sc', '--sw', '--io', '--io-x'].forEach((k) => st.removeProperty(k));
      if (m === 'h') { cur = goal = progress(); paint(cur); }
      else if (m === 'static') {
        if (w >= 860) { [['--x', '0'], ['--t', '0'], ['--a', '0'], ['--c', '0'], ['--za', '0'], ['--zc', '0'], ['--sw', '3'], ['--io', '1']].forEach(([k, v]) => st.setProperty(k, v)); }
        setState(2);
      } else setState(state);
    };
    const onResize = () => { layout(); onScroll(); };
    next?.addEventListener('click', onNext); prev?.addEventListener('click', onPrev); turnBtn?.addEventListener('click', onTurn);
    sheet.addEventListener('click', onSheet);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layout) : null; ro?.observe(root);
    setTurn(false); setState(0); layout();
    return () => {
      next?.removeEventListener('click', onNext); prev?.removeEventListener('click', onPrev); turnBtn?.removeEventListener('click', onTurn);
      sheet.removeEventListener('click', onSheet);
      document.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
      window.removeEventListener('resize', onResize); ro?.disconnect();
      if (raf) cancelAnimationFrame(raf); if (timer) clearTimeout(timer);
    };
  }, [t]);

  const tocar = async () => {
    setOuvindo(true);
    try { await falar(ex.frase, ex.lang); void analytics.capture('audio_played', { page: 'home', study_language: idioma }); }
    catch { /* silencioso */ }
    finally { setOuvindo(false); }
  };

  return (
    <section ref={rootRef} className="lv-brochura is-s0" aria-labelledby="br-h1">
      <div className="lv-brochura__track">
        <div className="lv-brochura__stage">
          <div className="lv-brochura__intro">
            <p className="lv-brochura__eyebrow">{t.eyebrow}</p>
            <h1 id="br-h1" className="lv-brochura__title">{titulo}</h1>
            <div className="lv-brochura__langs">{abas}</div>
            <p className="lv-brochura__hint"><i className="lv-brochura__mouse" aria-hidden="true" /><span>{t.hint}</span></p>
          </div>
          <div className="lv-brochura__desk">
            <i className="lv-brochura__shadow" aria-hidden="true" />
            <div className="lv-brochura__sheet">
              <div className="lv-brochura__turn">
                <div className="lv-brochura__panel lv-brochura__panel--a">
                  <div className="lv-brochura__face lv-brochura__face--in lv-brochura__face--stay">
                    <i className="lv-brochura__ph lv-brochura__ph--oi" aria-hidden="true"><b lang={ex.lang}>{oi}</b></i>
                    <div className="lv-brochura__copy">
                      <p className="lv-brochura__num">{t.n1}</p>
                      <h2 className="lv-brochura__h">{t.h1}</h2>
                      <p className="lv-brochura__frase" lang={ex.lang}>{ex.frase}</p>
                      <button type="button" className="lv-brochura__ouvir" onClick={tocar} disabled={ouvindo}><span aria-hidden="true">▶</span> {ouvindo ? t.ouvindo : t.ouvir}</button>
                      <ul className="lv-brochura__lista">{t.l1.map((i) => <li key={i}>{i}</li>)}</ul>
                    </div>
                    <i className="lv-brochura__shade" aria-hidden="true" />
                  </div>
                  <div className="lv-brochura__face lv-brochura__face--out lv-brochura__cover">
                    <i className="lv-brochura__ph lv-brochura__ph--full" aria-hidden="true" />
                    <i className="lv-brochura__veil" aria-hidden="true" />
                    <div className="lv-brochura__cover-top">
                      <i className="lv-brochura__mono" aria-hidden="true" data-mono="L" />
                      <p className="lv-brochura__brand">Linvuu</p>
                    </div>
                    <div className="lv-brochura__saudacoes" aria-hidden="true">
                      <span>Hello</span><span>Hola</span><span>Bonjour</span><span>Ciao</span><span>Hallo</span><span>Привет</span>
                    </div>
                    <div className="lv-brochura__cover-bot">
                      <p className="lv-brochura__cover-k">{t.coverK}</p>
                      <p className="lv-brochura__cover-title">{t.coverTitle}</p>
                      <p className="lv-brochura__cover-sub">{t.coverSub}</p>
                    </div>
                    <i className="lv-brochura__shade" aria-hidden="true" />
                  </div>
                </div>
                <div className="lv-brochura__panel lv-brochura__panel--b">
                  <div className="lv-brochura__face lv-brochura__face--in lv-brochura__face--treat">
                    <div className="lv-brochura__copy">
                      <p className="lv-brochura__num">{t.n2}</p>
                      <h2 className="lv-brochura__h">{t.h2}</h2>
                      <p className="lv-brochura__p">{t.p2}</p>
                      <ul className="lv-brochura__menu">{t.menu.map(([a, b]) => <li key={a}><span>{a}</span><i /><span>{b}</span></li>)}</ul>
                    </div>
                    <i className="lv-brochura__ph lv-brochura__ph--int" aria-hidden="true"><b>1 d</b><b>3 d</b><b>8 d</b><b>21 d</b></i>
                  </div>
                  <div className="lv-brochura__face lv-brochura__face--out lv-brochura__back">
                    <i className="lv-brochura__mono lv-brochura__mono--ink" aria-hidden="true" data-mono="L" />
                    <p className="lv-brochura__back-brand">Linvuu</p>
                    <p className="lv-brochura__back-line">{t.backLine}</p>
                    <i className="lv-brochura__rule" aria-hidden="true" />
                    <ul className="lv-brochura__lista" style={{ border: 0 }}>{t.backList.map((i) => <li key={i}>{i}</li>)}</ul>
                  </div>
                </div>
                <div className="lv-brochura__panel lv-brochura__panel--c">
                  <div className="lv-brochura__face lv-brochura__face--in lv-brochura__face--price">
                    <p className="lv-brochura__num">{t.n3}</p>
                    <h2 className="lv-brochura__h">{t.h3}</h2>
                    <p className="lv-brochura__p">{ex.regra}</p>
                    <i className="lv-brochura__rule" aria-hidden="true" />
                    <p className="lv-brochura__from">{t.from}</p>
                    <dl className="lv-brochura__terms">{t.terms.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
                    <HomeCourseLink cta="home_comecar" to={`/curso/${idioma}/dia/1`} className="lv-brochura__cta">{t.cta} <span aria-hidden="true">→</span></HomeCourseLink>
                    <i className="lv-brochura__shade" aria-hidden="true" />
                  </div>
                  <div className="lv-brochura__face lv-brochura__face--out lv-brochura__flap">
                    <p className="lv-brochura__flap-k">{t.flapK}</p>
                    <ol className="lv-brochura__toc">{t.toc.map((i) => <li key={i}>{i}</li>)}</ol>
                    <p className="lv-brochura__flap-q">{t.flapQ}</p>
                    <i className="lv-brochura__shade" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lv-brochura__ctl">
            <button className="lv-brochura__next" type="button" aria-expanded="false" />
            <button className="lv-brochura__turnbtn" type="button" />
            <button className="lv-brochura__prev" type="button" />
            <span className="lv-brochura__dots" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </div>
      </div>
    </section>
  );
}
