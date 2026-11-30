import { useEffect, useRef, useState } from 'react';
import { HomeCourseLink } from './HomeCourseLink';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

type ExemploEngrenagem = {
  lang: string;
  decorada: string;
  decoradaTrad: string;
  travamento: string;
  regra: string;
  fraseAlvo: string;
  opcoes: readonly [string, string];
  correta: 0 | 1;
  explicacao: string;
};

const EXEMPLOS_BR: Record<string, ExemploEngrenagem> = {
  en: {
    lang: 'en',
    decorada: 'I drink water.',
    decoradaTrad: 'Você clica em pecinhas soltas por meses e acerta na tela.',
    travamento: 'Na hora de perguntar ao colega se ele prefere café ou chá, a palavra trava porque ninguém explicou quem abre a pergunta.',
    regra: 'Em inglês, perguntas no presente simples não invertem só o tom de voz: o auxiliar «Do» abre a frase antes do sujeito.',
    fraseAlvo: 'Do you want coffee or tea?',
    opcoes: ['Do you want coffee or tea?', 'You want coffee or tea?'],
    correta: 0,
    explicacao: 'Sem o «Do» na frente, a pergunta parece afirmação surpresa. Com uma regra só, você já monta dezenas de perguntas novas.',
  },
  es: {
    lang: 'es',
    decorada: 'El gato bebe leche.',
    decoradaTrad: 'Apps de jogo ensinam substantivos isolados para acumular pontos.',
    travamento: 'Quando você quer dizer que gostou muito do lugar em uma viagem, sai «yo gusto mucho» — erro clássico do português.',
    regra: 'Em espanhol, quem provoca o gosto vai como sujeito no fim («me gusta» = agrada a mim), nunca «yo gusto».',
    fraseAlvo: 'Me gusta mucho este café.',
    opcoes: ['Me gusta mucho este café.', 'Yo gusto mucho este café.'],
    correta: 0,
    explicacao: 'Invertendo a perspectiva uma vez, você destrava «me gusta», «nos gusta» e «me encanta» sem decorar listas.',
  },
  de: {
    lang: 'de',
    decorada: 'Der Mann isst Brot.',
    decoradaTrad: 'Repetição solta mostra só frases curtas na ordem direta.',
    travamento: 'Quando você coloca «hoje» ou «aqui» no começo da conversa real, erra a posição inteira do verbo.',
    regra: 'Em alemão, na frase principal o verbo conjugado é um pino fixo na 2ª posição: se «Heute» entra na frente, o verbo cola nele.',
    fraseAlvo: 'Heute trinke ich Kaffee.',
    opcoes: ['Heute trinke ich Kaffee.', 'Heute ich trinke Kaffee.'],
    correta: 0,
    explicacao: 'Dominou a trava da 2ª posição, você já consegue começar qualquer frase pelo tempo ou lugar sem travar.',
  },
  fr: {
    lang: 'fr',
    decorada: 'Je suis un homme.',
    decoradaTrad: 'Repetir sílabas isoladas sem aviso fonético engana o ouvido.',
    travamento: 'Ao pedir a conta ou agradecer em Paris, você pronuncia letras finais que deveriam ser mudas e ninguém entende na primeira.',
    regra: 'No francês, o «s» e o «t» finais somem quase sempre, mas o acento em «café» mantém a vogal aberta e clara.',
    fraseAlvo: 'Je voudrais un café, s’il vous plaît.',
    opcoes: ['Consoante final («s», «t») quase sempre fica muda', 'Todo «s» e «t» no fim soa forte como no espanhol'],
    correta: 0,
    explicacao: 'Entender o corte das consoantes finais limpa de uma vez dezenas de expressões educadas no dia a dia.',
  },
  it: {
    lang: 'it',
    decorada: 'La mela è rossa.',
    decoradaTrad: 'Decorar palavras parecidas com o português dá falsa segurança.',
    travamento: 'Na hora de falar no plural ou usar «spaghetti / ciao», você troca sons suaves por duros e confunde a pronúncia.',
    regra: 'Em italiano, «c» e «g» ficam suaves antes de «e/i» («ciao», «giorno»). Para voltar ao som duro, entra um «h» no meio («che», «spaghetti»).',
    fraseAlvo: 'Vorrei due caffè, per favore.',
    opcoes: ['Vorrei due caffè, per favore.', 'Voglio prendere molti caffès.'],
    correta: 0,
    explicacao: 'A lógica «c/g + e/i = suave; + h = duro» resolve quase toda a leitura e pronúncia do italiano logo na Aula 1.',
  },
  ru: {
    lang: 'ru',
    decorada: 'Это кот и дом.',
    decoradaTrad: 'Apps gamificados jogam letras cirílicas aleatórias sem separar sons.',
    travamento: 'Ao pedir algo em uma mesa ou café, você tenta traduzir «eu tenho / me dê» palavra por palavra e trava.',
    regra: 'O russo não depende de verbos extras para pedidos educados: a forma do pronome («мне», a mim) já carrega a direção da frase.',
    fraseAlvo: 'Мне, пожалуйста, один кофе.',
    opcoes: ['«Мне» já marca «para mim» sem verbo extra', 'O russo exige sempre 3 verbos auxiliares no pedido'],
    correta: 0,
    explicacao: 'Quando a função da terminação fica clara, o medo do alfabeto e dos casos desaparece nas primeiras sessões.',
  },
};

const EXEMPLOS_EN: Record<string, ExemploEngrenagem> = {
  br: {
    lang: 'pt-BR',
    decorada: 'Eu como maçã.',
    decoradaTrad: 'Tile-matching apps mix Portugal vocabulary with isolated words.',
    travamento: 'When speaking in Brazil, stiff textbook phrasing and European contractions sound unnatural right away.',
    regra: 'Real Brazilian Portuguese uses «estou»/«tô» cleanly in conversation and prefers «para mim»/natural word order.',
    fraseAlvo: 'Oi, tudo bem? Um café, por favor.',
    opcoes: ['Natural rhythm + nasal vowel «ã/m» cues from day one', 'Memorizing Lisbon-only idioms without sound contrast'],
    correta: 0,
    explicacao: 'Our Brazilian Portuguese course is built around spoken Brazil — not generic European translations.',
  },
  es: {
    lang: 'es',
    decorada: 'El niño come pan.',
    decoradaTrad: 'Endless word-tile repetition trains passive matching on a screen.',
    travamento: 'In a real conversation you freeze between «ser» and «estar», or translate English «I like» word for word.',
    regra: 'Spanish splits permanent identity («ser») from state/location («estar»), and flips «gustar» around the thing liked.',
    fraseAlvo: 'Me gusta mucho este café.',
    opcoes: ['Me gusta mucho este café.', 'Yo gusto mucho este café.'],
    correta: 0,
    explicacao: 'Once you see why Spanish flips «gustar», every preference phrase clicks without guesswork.',
  },
  de: {
    lang: 'de',
    decorada: 'Der Hund trinkt Wasser.',
    decoradaTrad: 'Flashcard apps repeat Subject-Verb-Object phrases forever.',
    travamento: 'As soon as you start with “Today” or “Here”, you misplace the verb because English keeps the subject first.',
    regra: 'In German main clauses, the conjugated verb is locked in position 2 — put time first and the verb moves right behind it.',
    fraseAlvo: 'Heute trinke ich Kaffee.',
    opcoes: ['Heute trinke ich Kaffee.', 'Heute ich trinke Kaffee.'],
    correta: 0,
    explicacao: 'One structural rule unlocks natural German word order across hundreds of everyday sentences.',
  },
  fr: {
    lang: 'fr',
    decorada: 'Le chat noir dort.',
    decoradaTrad: 'Drilling random nouns hides why spoken French drops endings.',
    travamento: 'You recognize words on paper but cannot parse or pronounce basic polite requests smoothly.',
    regra: 'French drops most silent final consonants («s», «t») unless linked, keeping the rhythm tied to stressed final vowels.',
    fraseAlvo: 'Je voudrais un café, s’il vous plaît.',
    opcoes: ['Final «s» and «t» usually stay silent', 'Pronounce every ending letter separately'],
    correta: 0,
    explicacao: 'Seeing pronunciation rules beside each phrase eliminates guessing from lesson 1.',
  },
  ru: {
    lang: 'ru',
    decorada: 'Вот мой стол.',
    decoradaTrad: 'Drilling isolated Cyrillic letters slows down real speech.',
    travamento: 'Trying to force English word-by-word order («I want to me…») stalls simple everyday requests.',
    regra: 'Russian encodes direction directly in case forms («мне» = to me), letting polite requests stay short and crisp.',
    fraseAlvo: 'Мне, пожалуйста, один кофе.',
    opcoes: ['«Мне» marks “to me” directly via case form', 'Russian requires English-style dummy auxiliaries'],
    correta: 0,
    explicacao: 'Understanding cases as tools — not dry tables — lets you read and speak calmly from day one.',
  },
};

export function ComparadorFraseViva({ idioma }: { idioma: string }) {
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const mapa = ehCom ? EXEMPLOS_EN : EXEMPLOS_BR;
  const ex = mapa[idioma] ?? (ehCom ? EXEMPLOS_EN.br : EXEMPLOS_BR.en);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [ouvindo, setOuvindo] = useState(false);
  const [atoAtivo, setAtoAtivo] = useState<0 | 1 | 2>(0);
  const atosRef = useRef<Array<HTMLElement | null>>([null, null, null]);

  useEffect(() => { setEscolha(null); }, [idioma]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number((entry.target as HTMLElement).dataset.ato);
          if (idx === 0 || idx === 1 || idx === 2) setAtoAtivo(idx);
        }
      },
      { threshold: 0.55, rootMargin: '-15% 0px -35% 0px' },
    );
    for (const el of atosRef.current) if (el) obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const irParaAto = (idx: 0 | 1 | 2) => {
    setAtoAtivo(idx);
    atosRef.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const tocar = async () => {
    setOuvindo(true);
    try {
      await falar(ex.fraseAlvo, ex.lang);
      void analytics.capture('audio_played', { page: 'home', study_language: idioma });
    } catch { /* fallback silencioso na vitrine */ }
    finally { setOuvindo(false); }
  };

  const passos = ehCom
    ? [
        { num: '01', titulo: 'Loose phrases', rotulo: 'Why mass repetition stalls' },
        { num: '02', titulo: 'Structure + voice', rotulo: 'Contrastive rule & audio' },
        { num: '03', titulo: 'Active build + FSRS', rotulo: 'Assemble & retain it' },
      ]
    : [
        { num: '01', titulo: 'Frase decorada', rotulo: 'Por que a repetição trava' },
        { num: '02', titulo: 'Regra + áudio', rotulo: 'Engenharia contrastiva' },
        { num: '03', titulo: 'Montagem + FSRS', rotulo: 'Prática e retenção real' },
      ];

  return (
    <div className="br-engrenagem" aria-labelledby="br-eng-title">
      <h3 id="br-eng-title" className="br-eng-title">
        {ehCom
          ? 'Why months of mass repetition still leave you speechless'
          : 'Por que anos de repetição em massa ainda deixam você travado na hora de falar'}
      </h3>
      <p className="br-eng-sub">
        {ehCom
          ? 'Scroll through the 3 steps below: see why isolated tiles fail, hear the structural rule in action, and assemble a real sentence.'
          : 'Role pelos 3 passos abaixo: veja onde o treino solto falha, ouça a regra em ação na fala real e teste a montagem agora.'}
      </p>

      <div className="br-scrolly">
        <aside className="br-scrolly-palco" aria-label={ehCom ? 'Three-step method viewer' : 'Visor do método em 3 atos'}>
          <div className="br-scrolly-passos" role="tablist" aria-label={ehCom ? 'Method steps' : 'Atos do método'}>
            {passos.map((p, idx) => {
              const i = idx as 0 | 1 | 2;
              return (
                <button
                  key={p.num}
                  type="button"
                  role="tab"
                  aria-selected={atoAtivo === i}
                  aria-current={atoAtivo === i ? 'step' : undefined}
                  className="br-scrolly-passo"
                  onClick={() => irParaAto(i)}
                >
                  <span className="br-scrolly-num">{p.num}</span>
                  <span>{p.titulo}</span>
                </button>
              );
            })}
          </div>

          <div className="br-scrolly-quadro" aria-live="polite">
            <p className="br-scrolly-etiqueta">{passos[atoAtivo].rotulo}</p>
            {atoAtivo === 0 && (
              <>
                <p className="br-eng-amostra" lang={ex.lang}>“{ex.decorada}”</p>
                <p className="br-eng-trava">{ex.travamento}</p>
              </>
            )}
            {atoAtivo === 1 && (
              <>
                <div className="br-eng-audio">
                  <span className="br-eng-alvo" lang={ex.lang}>{ex.fraseAlvo}</span>
                  <button type="button" className="br-eng-ouvir" onClick={tocar} disabled={ouvindo}>
                    <span aria-hidden="true">▶</span> {ouvindo ? (ehCom ? 'Playing…' : 'Ouvindo…') : (ehCom ? 'Hear phrase' : 'Ouvir frase')}
                  </button>
                </div>
                <p className="br-eng-regra">{ex.regra}</p>
              </>
            )}
            {atoAtivo === 2 && (
              <>
                <p className="br-eng-amostra" lang={ex.lang}>{ex.fraseAlvo}</p>
                <p className="br-eng-regra">
                  {escolha !== null
                    ? ex.explicacao
                    : ehCom
                      ? 'Test the rule in step 03 beside this panel, then lock it in with FSRS spaced repetition.'
                      : 'Teste a regra no passo 03 ao lado e leve só o que errar para a revisão FSRS (sem perder vidas nem dias seguidos).'}
                </p>
                <HomeCourseLink cta="home_comecar" to={`/curso/${idioma}/dia/1`} className="br-text-link">
                  {ehCom ? 'Start Lesson 1 free' : 'Praticar na Aula 1 grátis'} <span aria-hidden="true">→</span>
                </HomeCourseLink>
              </>
            )}
          </div>
        </aside>

        <div className="br-scrolly-atos">
          <article
            ref={(el) => { atosRef.current[0] = el; }}
            data-ato="0"
            data-ativo={atoAtivo === 0}
            className="br-scrolly-ato br-eng-card br-eng-card-cego"
          >
            <span className="br-scrolly-ato-num">01</span>
            <h4>{ehCom ? 'Act 1 — Mass-repetition apps' : 'Ato 1 — O que apps de jogo repetem'}</h4>
            <p className="br-eng-amostra" lang={ex.lang}>“{ex.decorada}”</p>
            <p className="br-eng-texto">{ex.decoradaTrad}</p>
            <p className="br-eng-trava">{ex.travamento}</p>
          </article>

          <article
            ref={(el) => { atosRef.current[1] = el; }}
            data-ato="1"
            data-ativo={atoAtivo === 1}
            className="br-scrolly-ato br-eng-card br-eng-card-vivo"
          >
            <span className="br-scrolly-ato-num">02</span>
            <h4>{ehCom ? 'Act 2 — Phonetics & structure in your language' : 'Ato 2 — Explicação contrastiva + áudio real'}</h4>
            <p className="br-eng-regra">{ex.regra}</p>
            <div className="br-eng-audio">
              <span className="br-eng-alvo" lang={ex.lang}>{ex.fraseAlvo}</span>
              <button type="button" className="br-eng-ouvir" onClick={tocar} disabled={ouvindo}>
                <span aria-hidden="true">▶</span> {ouvindo ? (ehCom ? 'Playing…' : 'Ouvindo…') : (ehCom ? 'Hear phrase' : 'Ouvir frase')}
              </button>
            </div>
          </article>

          <article
            ref={(el) => { atosRef.current[2] = el; }}
            data-ato="2"
            data-ativo={atoAtivo === 2}
            className="br-scrolly-ato br-eng-card br-eng-card-vivo"
          >
            <span className="br-scrolly-ato-num">03</span>
            <h4>{ehCom ? 'Act 3 — Build & retain with FSRS' : 'Ato 3 — Montagem ativa + memória FSRS'}</h4>
            <p className="br-eng-texto">
              {ehCom
                ? 'Choose the natural sentence below. In full lessons, mistakes are scheduled with FSRS spaced repetition instead of cutting your lives.'
                : 'Escolha a construção correta abaixo. Nas aulas, só o que você erra volta no tempo exato do FSRS — zero punição.'}
            </p>
            <div className="br-eng-opcoes" role="group" aria-label={ehCom ? 'Test the rule now' : 'Teste a regra agora'}>
              {ex.opcoes.map((opc, idx) => (
                <button
                  key={opc}
                  type="button"
                  className="br-desafio-btn"
                  aria-pressed={escolha === idx}
                  data-estado={escolha === null ? undefined : idx === ex.correta ? 'ok' : escolha === idx ? 'err' : undefined}
                  onClick={() => { setEscolha(idx); setAtoAtivo(2); }}
                >
                  {opc}
                </button>
              ))}
            </div>
            {escolha !== null && (
              <div className="br-eng-resp" role="status" aria-live="polite">
                <p>
                  <strong>{ehCom ? (escolha === ex.correta ? 'Exactly. ' : 'Look closer — ') : (escolha === ex.correta ? 'É isso. ' : 'Repare — ')}</strong>
                  {ex.explicacao}
                </p>
                <HomeCourseLink cta="home_comecar" to={`/curso/${idioma}/dia/1`} className="br-text-link">
                  {ehCom ? 'Start Lesson 1 free' : 'Praticar na Aula 1 grátis'} <span aria-hidden="true">→</span>
                </HomeCourseLink>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
