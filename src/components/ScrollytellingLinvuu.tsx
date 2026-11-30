import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { HomeCourseLink } from './HomeCourseLink';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import styles from './ScrollytellingLinvuu.module.css';

interface CenaIdioma {
  lang: string;
  frase: string;
  pecas: readonly [{ rotulo: string; texto: string }, { rotulo: string; texto: string }, { rotulo: string; texto: string }];
  appsFazem: string;
  linvuuExplica: string;
  nota: string;
}

const CENAS_BR: Record<string, CenaIdioma> = {
  en: {
    lang: 'en',
    frase: 'Do you work near here?',
    pecas: [
      { rotulo: '1 · Auxiliar que abre', texto: 'Do' },
      { rotulo: '2 · Pessoa + verbo', texto: 'you work' },
      { rotulo: '3 · Lugar', texto: 'near here?' },
    ],
    appsFazem: 'Outros apps mandam você tocar em frases prontas sem dizer que toda pergunta no presente exige o «Do» antes do sujeito.',
    linvuuExplica: 'Na Linvuu você vê o auxiliar «Do» como chave de ignição: troque «work» por qualquer outro verbo e já pergunta sem decorar.',
    nota: 'Regra contrastiva direta com o português + áudio em cada frase.',
  },
  es: {
    lang: 'es',
    frase: 'Me gusta estudiar aquí.',
    pecas: [
      { rotulo: '1 · Quem sente', texto: 'Me' },
      { rotulo: '2 · O verbo concorda com o objeto', texto: 'gusta' },
      { rotulo: '3 · A ação', texto: 'estudiar aquí.' },
    ],
    appsFazem: 'Outros apps traduzem palavra por palavra e o aluno brasileiro cai em «yo gusto mucho» na conversa real.',
    linvuuExplica: 'Mostramos o espelho real do espanhol («me agrada…»): dominando esse giro, você destrava «encanta» e «parece» juntos.',
    nota: 'Foco nos tropeços reais de quem já fala português.',
  },
  de: {
    lang: 'de',
    frase: 'Heute lerne ich Deutsch.',
    pecas: [
      { rotulo: '1 · Tempo na frente', texto: 'Heute' },
      { rotulo: '2 · Verbo travado na 2ª posição', texto: 'lerne' },
      { rotulo: '3 · Sujeito depois', texto: 'ich Deutsch.' },
    ],
    appsFazem: 'Jogos soltos só treinam frases começadas pelo sujeito; quando você tenta abrir com «hoje», erra a ordem inteira.',
    linvuuExplica: 'Explicamos a regra V2 logo no início: o verbo conjugado é o eixo fixo da 2ª posição e puxa o resto ao redor.',
    nota: 'Sintaxe alemã explicada passo a passo em português.',
  },
  fr: {
    lang: 'fr',
    frase: 'Je ne parle pas vite.',
    pecas: [
      { rotulo: '1 · Abertura da negação', texto: 'Je ne' },
      { rotulo: '2 · Verbo cercado', texto: 'parle' },
      { rotulo: '3 · Fechamento + vogal final', texto: 'pas vite.' },
    ],
    appsFazem: 'Exercícios mecânicos misturam som e escrita sem avisar quais letras finais somem na fala francesa.',
    linvuuExplica: 'Você enxerga o bloco de dois lados («ne … pas») e o guia sonoro mostra onde o ouvido deve parar antes da letra muda.',
    nota: 'Pronúncia real + estrutura clara desde a Aula 1.',
  },
  it: {
    lang: 'it',
    frase: 'Lo studente legge qui.',
    pecas: [
      { rotulo: '1 · Artigo antes de s+consoante', texto: 'Lo' },
      { rotulo: '2 · Substantivo', texto: 'studente' },
      { rotulo: '3 · Som duro/suave', texto: 'legge qui.' },
    ],
    appsFazem: 'Listas soltas jogam «il» e «lo» aleatoriamente até você errar e perder vidas no aplicativo.',
    linvuuExplica: 'Explicamos o motivo fonético em 2 linhas: antes de s + consoante ou z, o italiano escolhe «lo» para fluir sem travar.',
    nota: 'Italiano estruturado sem tentativa e erro cega.',
  },
  ru: {
    lang: 'ru',
    frase: 'Я читаю книгу.',
    pecas: [
      { rotulo: '1 · Sujeito (nominativo)', texto: 'Я читаю' },
      { rotulo: '2 · Sufixo muda o alvo', texto: 'книгу' },
      { rotulo: '3 · Forma original', texto: '(de книга)' },
    ],
    appsFazem: 'Apps mostram «книга» hoje e «книгу» amanhã sem explicar por que o fim da palavra trocou de letra.',
    linvuuExplica: 'Você vê os 6 casos como funções na frase: quem sofre a ação no feminino (-а → -у) fica legível na primeira semana.',
    nota: 'Cirílico + lógica dos casos explicados por professores premiados na SPbGU.',
  },
};

const CENAS_EN: Record<string, CenaIdioma> = {
  br: {
    lang: 'pt-BR',
    frase: 'Você trabalha aqui perto?',
    pecas: [
      { rotulo: '1 · Subject first', texto: 'Você' },
      { rotulo: '2 · No auxiliary “do”', texto: 'trabalha' },
      { rotulo: '3 · Question tone', texto: 'aqui perto?' },
    ],
    appsFazem: 'Generic apps skip why Brazilian Portuguese drops “do” and mixes ser vs. estar inside everyday conversations.',
    linvuuExplica: 'We contrast Portuguese directly with English word order, so you ask questions naturally from day one.',
    nota: 'Real Brazilian Portuguese — taught in clear English with sentence audio.',
  },
  es: {
    lang: 'es',
    frase: 'Me gusta estudiar aquí.',
    pecas: [
      { rotulo: '1 · Person affected', texto: 'Me' },
      { rotulo: '2 · Verb agrees with activity', texto: 'gusta' },
      { rotulo: '3 · Infinitive', texto: 'estudiar aquí.' },
    ],
    appsFazem: 'Gamified drills leave you guessing why “me gusta” never conjugates like “I like”.',
    linvuuExplica: 'We flip the English mental model once so gustar, encantar and parecer unlock together.',
    nota: 'Built cleanly for English speakers with sentence audio.',
  },
  de: {
    lang: 'de',
    frase: 'Heute lerne ich Deutsch.',
    pecas: [
      { rotulo: '1 · Time phrase first', texto: 'Heute' },
      { rotulo: '2 · Verb locked in slot 2', texto: 'lerne' },
      { rotulo: '3 · Subject pivots after', texto: 'ich Deutsch.' },
    ],
    appsFazem: 'Phrase tapping hides why “ich” jumps behind “lerne” the moment a sentence starts with “Heute”.',
    linvuuExplica: 'One clear V2 diagram shows why German anchors the conjugated verb in slot 2 every time.',
    nota: 'Structural German clarity from lesson one.',
  },
  fr: {
    lang: 'fr',
    frase: 'Je ne parle pas vite.',
    pecas: [
      { rotulo: '1 · Opening frame', texto: 'Je ne' },
      { rotulo: '2 · Conjugated verb', texto: 'parle' },
      { rotulo: '3 · Closing bracket', texto: 'pas vite.' },
    ],
    appsFazem: 'Isolated audio clips rarely map silent final consonants to the spelling on screen.',
    linvuuExplica: 'You see the two-part negation bracket and exact pronunciation contrasts side by side.',
    nota: 'Clear rules plus spoken clarity on every sentence.',
  },
  ru: {
    lang: 'ru',
    frase: 'Я читаю книгу.',
    pecas: [
      { rotulo: '1 · Subject + verb', texto: 'Я читаю' },
      { rotulo: '2 · Accusative object', texto: 'книгу' },
      { rotulo: '3 · Dictionary stem', texto: '(from книга)' },
    ],
    appsFazem: 'Flashcards force you to memorize книга and книгу as separate words with zero case logic.',
    linvuuExplica: 'We explain how each ending marks the grammatical role, turning Cyrillic + cases into a clear system.',
    nota: 'Contrastive Russian taught step by step.',
  },
};

export function ScrollytellingLinvuu({ idioma }: { idioma: string }) {
  const pt = LOCALE.codigo === 'pt-BR';
  const reduzido = useReducedMotion();
  const cena = (pt ? CENAS_BR : CENAS_EN)[idioma] ?? (pt ? CENAS_BR.en : CENAS_EN.br);

  const trilhaRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trilhaRef,
    offset: ['start start', 'end end'],
  });
  const progresso = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const [ato, setAto] = useState<0 | 1 | 2>(0);
  const [tocando, setTocando] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduzido) return;
    if (v < 0.34) setAto(0);
    else if (v < 0.68) setAto(1);
    else setAto(2);
  });

  useEffect(() => {
    if (reduzido) setAto(0);
  }, [reduzido]);

  // Parallax + scrub de camadas guiado pela barra de rolagem
  const esquerdaX = useTransform(progresso, [0, 0.35], reduzido ? [0, 0] : [18, -8]);
  const centroY = useTransform(progresso, [0, 0.35], reduzido ? [0, 0] : [12, -10]);
  const direitaX = useTransform(progresso, [0, 0.35], reduzido ? [0, 0] : [-18, 8]);
  const caminhoFsrs = useTransform(progresso, [0.58, 0.94], reduzido ? [1, 1] : [0.15, 1]);

  const irParaAto = (k: 0 | 1 | 2) => {
    setAto(k);
    const el = trilhaRef.current;
    if (!el || reduzido || typeof window === 'undefined' || window.innerWidth < 900) return;
    const topo = el.getBoundingClientRect().top + window.scrollY;
    const alcance = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: topo + alcance * (k === 0 ? 0.05 : k === 1 ? 0.5 : 0.92), behavior: 'smooth' });
  };

  const ouvir = async () => {
    setTocando(true);
    try { await falar(cena.frase, cena.lang); } finally { setTocando(false); }
  };

  const atos = pt
    ? [
        { num: '01', titulo: 'Da frase decorada às engrenagens reais', resumo: 'Role a página para ver uma frase comum se abrir em blocos reutilizáveis — em vez de adivinhar no escuro.' },
        { num: '02', titulo: 'Por que funciona assim no seu idioma', resumo: 'Cada regra é comparada direto com o português, com áudio claro para treinar ouvido e fala juntos.' },
        { num: '03', titulo: 'Memória medida pela curva FSRS', resumo: 'Em vez de sequência artificial ou vidas perdidas, o sistema devolve o conteúdo exato antes de você esquecer.' },
      ]
    : [
        { num: '01', titulo: 'From memorized phrases to living syntax', resumo: 'Scroll to watch an everyday sentence unlock into reusable grammatical gears instead of guesswork.' },
        { num: '02', titulo: 'Contrasted straight with English logic', resumo: 'Every rule shows what stays the same, what pivots, and how it sounds in clear spoken audio.' },
        { num: '03', titulo: 'Long-term recall powered by FSRS', resumo: 'No streak anxiety or lost hearts — spaced repetition brings structures back right before memory fades.' },
      ];

  const atual = atos[ato];

  return (
    <section className={styles.secao} aria-labelledby="scrolly-titulo">
      <div ref={trilhaRef} className={styles.trilha}>
        <div className={styles.palco}>
          <div className={styles.rail}>
            <p className={styles.kicker}>{pt ? 'Como a Linvuu destrava você (role para ver)' : 'How Linvuu builds fluency step by step'}</p>
            <h2 id="scrolly-titulo" className={styles.titulo}>{atual.titulo}</h2>
            <p className={styles.lead}>{atual.resumo}</p>
            <div className={styles.barraFundo} aria-hidden="true">
              <motion.div className={styles.barraPreenchida} style={{ scaleX: reduzido ? 1 : progresso }} />
            </div>
            <div className={styles.abas} role="group" aria-label={pt ? 'Etapas da explicação' : 'Walkthrough stages'}>
              {atos.map((item, k) => (
                <button
                  key={item.num}
                  type="button"
                  className={styles.aba}
                  aria-pressed={ato === k}
                  onClick={() => irParaAto(k as 0 | 1 | 2)}
                >
                  <span className={styles.num}>{item.num}</span>
                  <span>{item.titulo}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.tela}>
            <div className={styles.telaTopo}>
              <span>{pt ? `Ato ${atual.num} de 03` : `Step ${atual.num} of 03`}</span>
              <span>{cena.nota}</span>
            </div>

            {ato === 0 && (
              <>
                <div className={styles.fraseBox}>
                  <span className={styles.fraseRotulo}>{pt ? 'Em apps comuns: um bloco fechado para repetir' : 'In typical apps: a locked phrase to tap'}</span>
                  <p className={styles.fraseAlvo} lang={cena.lang}>{cena.frase}</p>
                </div>
                <div className={styles.pecas}>
                  <motion.div className={styles.peca} style={{ x: esquerdaX }}>
                    <span className={styles.pecaTag}>{cena.pecas[0].rotulo}</span>
                    <span className={styles.pecaPalavra} lang={cena.lang}>{cena.pecas[0].texto}</span>
                  </motion.div>
                  <motion.div className={`${styles.peca} ${styles.pecaFoco}`} style={{ y: centroY }}>
                    <span className={styles.pecaTag}>{cena.pecas[1].rotulo}</span>
                    <span className={styles.pecaPalavra} lang={cena.lang}>{cena.pecas[1].texto}</span>
                  </motion.div>
                  <motion.div className={styles.peca} style={{ x: direitaX }}>
                    <span className={styles.pecaTag}>{cena.pecas[2].rotulo}</span>
                    <span className={styles.pecaPalavra} lang={cena.lang}>{cena.pecas[2].texto}</span>
                  </motion.div>
                </div>
                <p className={styles.notaTela}>{pt ? 'Quando você vê a peça-chave destacada, muda o sujeito ou o verbo e monta suas próprias frases.' : 'Once the pivot gear stands out, swapping the subject or verb lets you build your own sentences.'}</p>
              </>
            )}

            {ato === 1 && (
              <>
                <div className={styles.fraseBox}>
                  <div className={styles.audioLinha}>
                    <p className={styles.fraseAlvo} lang={cena.lang}>{cena.frase}</p>
                    <button type="button" className={styles.ouvirBtn} onClick={ouvir} disabled={tocando}>
                      <span aria-hidden="true">{tocando ? '❚❚' : '▶'}</span>
                      <span>{tocando ? (pt ? 'Tocando…' : 'Playing…') : (pt ? 'Ouvir frase real' : 'Listen')}</span>
                    </button>
                  </div>
                </div>
                <div className={styles.comparativo}>
                  <div className={styles.compItem}>
                    <strong>{pt ? 'Onde outros cursos pulam: ' : 'What other apps skip: '}</strong>
                    {cena.appsFazem}
                  </div>
                  <div className={`${styles.compItem} ${styles.compLinvuu}`}>
                    <strong>{pt ? 'Como a Linvuu explica: ' : 'How Linvuu explains it: '}</strong>
                    {cena.linvuuExplica}
                  </div>
                </div>
              </>
            )}

            {ato === 2 && (
              <div className={styles.graficoWrap}>
                <svg className={styles.graficoSvg} viewBox="0 0 420 155" role="img" aria-label={pt ? 'Comparação entre esquecimento comum e revisão espaçada FSRS da Linvuu ao longo de 30 dias' : 'Comparison between common forgetting curve and Linvuu FSRS retention over 30 days'}>
                  <path className={styles.linhaEsquecer} d="M 16 26 Q 110 92, 230 124 T 404 138" />
                  <motion.path
                    className={styles.linhaFsrs}
                    d="M 16 26 Q 68 48, 102 36 Q 154 52, 198 30 Q 268 40, 312 24 L 404 20"
                    style={{ pathLength: caminhoFsrs }}
                  />
                </svg>
                <div className={styles.marcos}>
                  <span className={styles.marco}>{pt ? 'Dia 1 · Aula + regra' : 'Day 1 · Rule + audio'}</span>
                  <span className={styles.marco}>{pt ? 'Dia 4 · 1ª revisão no ponto' : 'Day 4 · First timed recall'}</span>
                  <span className={styles.marco}>{pt ? 'Dia 12 · Uso natural' : 'Day 12 · Natural recall'}</span>
                  <span className={styles.marco}>{pt ? 'Dia 30 · Fixado no FSRS' : 'Day 30 · FSRS locked'}</span>
                </div>
                <div className={styles.ctaLinha}>
                  <p className={styles.notaTela}>{pt ? 'Sessões de ~30 minutos com as 2 primeiras aulas completas grátis.' : 'Focused 30-minute sessions — first 2 full lessons free.'}</p>
                  <HomeCourseLink cta="home_comecar" to={`/curso/${idioma}/dia/1`} className="btn btn-primary">
                    {pt ? 'Começar Aula 1 grátis' : 'Start Lesson 1 free'} <span aria-hidden="true">→</span>
                  </HomeCourseLink>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
