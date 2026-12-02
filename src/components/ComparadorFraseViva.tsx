import { useState } from 'react';
import { HomeCourseLink } from './HomeCourseLink';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

type ExemploMetodo = {
  id: string;
  nome: string;
  lang: string;
  frase: string;
  traducao: string;
  regra: string;
};

const EXEMPLOS_BR: readonly ExemploMetodo[] = [
  {
    id: 'en',
    nome: 'Inglês',
    lang: 'en',
    frase: 'Do you want coffee or tea?',
    traducao: 'Você quer café ou chá?',
    regra: 'Em inglês, perguntas no presente não mudam só a entonação: o auxiliar «Do» abre a frase antes do sujeito.',
  },
  {
    id: 'es',
    nome: 'Espanhol',
    lang: 'es',
    frase: 'Me gusta mucho este café.',
    traducao: 'Eu gosto muito deste café.',
    regra: 'Em espanhol, quem provoca o gosto vai como sujeito no fim («me gusta» = agrada a mim), nunca «yo gusto».',
  },
  {
    id: 'de',
    nome: 'Alemão',
    lang: 'de',
    frase: 'Heute trinke ich Kaffee.',
    traducao: 'Hoje eu tomo café.',
    regra: 'Na frase principal em alemão, o verbo conjugado fica sempre na 2ª posição — se o tempo vem antes, o verbo cola nele.',
  },
  {
    id: 'fr',
    nome: 'Francês',
    lang: 'fr',
    frase: 'Je voudrais un café, s’il vous plaît.',
    traducao: 'Eu gostaria de um café, por favor.',
    regra: 'No francês, «s», «t», «d» e «x» finais somem na fala; o acento em «café» mantém a vogal aberta.',
  },
  {
    id: 'it',
    nome: 'Italiano',
    lang: 'it',
    frase: 'Vorrei due caffè, per favore.',
    traducao: 'Eu gostaria de dois cafés, por favor.',
    regra: 'Em italiano, «c» e «g» soam suaves antes de «e/i» («ciao»); entra um «h» para manter o som duro («spaghetti»).',
  },
  {
    id: 'ru',
    nome: 'Russo',
    lang: 'ru',
    frase: 'Мне, пожалуйста, один кофе.',
    traducao: 'Para mim, por favor, um café.',
    regra: 'O russo dispensa verbos extras no pedido: a forma do pronome («мне», a mim) já carrega o sentido.',
  },
];

const EXEMPLOS_EN: readonly ExemploMetodo[] = [
  {
    id: 'br',
    nome: 'Brazilian Portuguese',
    lang: 'pt-BR',
    frase: 'Oi, tudo bem? Um café, por favor.',
    traducao: 'Hi, how are you? A coffee, please.',
    regra: 'Spoken Brazilian Portuguese keeps «tô/estou» natural and uses clear word order with nasal vowel cues from day 1.',
  },
  {
    id: 'es',
    nome: 'Spanish',
    lang: 'es',
    frase: 'Me gusta mucho este café.',
    traducao: 'I really like this coffee.',
    regra: 'Spanish flips «gustar» around the thing liked: «me gusta» literally means “it pleases me”, never «yo gusto».',
  },
  {
    id: 'de',
    nome: 'German',
    lang: 'de',
    frase: 'Heute trinke ich Kaffee.',
    traducao: 'Today I drink coffee.',
    regra: 'In German main clauses, the conjugated verb stays locked in position 2 when time or place opens the sentence.',
  },
  {
    id: 'fr',
    nome: 'French',
    lang: 'fr',
    frase: 'Je voudrais un café, s’il vous plaît.',
    traducao: 'I would like a coffee, please.',
    regra: 'French usually drops final «s» and «t» unless linked; stressed final vowels anchor the phrase rhythm.',
  },
  {
    id: 'ru',
    nome: 'Russian',
    lang: 'ru',
    frase: 'Мне, пожалуйста, один кофе.',
    traducao: 'One coffee for me, please.',
    regra: 'Russian encodes “to me” directly in case endings («мне»), keeping everyday polite requests concise.',
  },
];

export function ComparadorFraseViva({
  idioma,
  onEscolherIdioma,
}: {
  idioma: string;
  onEscolherIdioma: (id: string) => void;
}) {
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const lista = ehCom ? EXEMPLOS_EN : EXEMPLOS_BR;
  const ex = lista.find((item) => item.id === idioma) ?? lista[0];
  const [ouvindo, setOuvindo] = useState(false);

  const tocar = async () => {
    setOuvindo(true);
    try {
      await falar(ex.frase, ex.lang);
      void analytics.capture('audio_played', { page: 'home', study_language: ex.id });
    } catch { /* fallback silencioso */ }
    finally { setOuvindo(false); }
  };

  return (
    <div className="br-metodo">
      <div
        className="br-metodo-tabs"
        role="group"
        aria-label={ehCom ? 'Language for live example' : 'Idioma da demonstração do método'}
      >
        {lista.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === ex.id}
            className="br-metodo-tab"
            onClick={() => onEscolherIdioma(item.id)}
          >
            {item.nome}
          </button>
        ))}
      </div>

      <div className="br-metodo-grid">
        <article className="br-metodo-col">
          <span className="br-metodo-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
            </svg>
          </span>
          <h3>{ehCom ? 'You hear and understand the whole sentence' : 'Você ouve e entende a frase inteira'}</h3>
          <p className="br-metodo-copy">
            {ehCom
              ? 'Instead of translating isolated words, every lesson gives you crisp audio on every sentence from day 1.'
              : 'Em vez de traduzir palavras soltas, cada aula traz áudio nítido em todas as frases para treinar o ouvido desde o dia 1.'}
          </p>
          <p className="br-panel-frase" lang={ex.lang}>{ex.frase}</p>
          <p className="br-metodo-trad">{ex.traducao}</p>
          <button
            type="button"
            className="br-eng-ouvir"
            onClick={tocar}
            disabled={ouvindo}
            aria-label={ouvindo ? undefined : (ehCom ? `Hear phrase in selected language (${ex.nome})` : `Ouvir frase no idioma escolhido (${ex.nome})`)}
          >
            <span aria-hidden="true">▶</span>{' '}
            {ouvindo
              ? (ehCom ? 'Playing…' : 'Ouvindo…')
              : (ehCom ? 'Hear phrase in selected language' : 'Ouvir frase no idioma escolhido')}
          </button>
        </article>

        <article className="br-metodo-col">
          <span className="br-metodo-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
          </span>
          <h3>{ehCom ? 'You keep what you studied yesterday' : 'Você não esquece o que estudou ontem'}</h3>
          <p className="br-metodo-copy">
            {ehCom
              ? 'The system pinpoints where you hesitated and brings the review back right before memory fades — zero lost lives or games.'
              : 'O sistema identifica exatamente onde você errou e traz a revisão de volta pouco antes de a memória falhar — sem vidas perdidas nem joguinhos.'}
          </p>
          <p className="br-panel-meta">
            {ehCom ? 'Smart spaced repetition · 30 min/day' : 'Repetição espaçada inteligente · 30 min/dia'}
          </p>
        </article>

        <article className="br-metodo-col">
          <span className="br-metodo-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </span>
          <h3>{ehCom ? 'Grammar explained from English' : 'Gramática explicada a partir do português'}</h3>
          <p className="br-metodo-copy">
            {ehCom
              ? 'We explain why the language behaves differently from English, eliminating common traps in focused 30-minute sessions.'
              : 'Explicamos por que o idioma funciona diferente do português, cortando os erros mais comuns de brasileiros em sessões de 30 minutos.'}
          </p>
          <p className="br-metodo-regra">{ex.regra}</p>
          <HomeCourseLink cta="home_comecar" to={`/curso/${ex.id}/dia/1`} className="br-unfold-cta">
            {ehCom ? 'Start Lesson 1 free' : 'Fazer Aula 1 grátis'} <span aria-hidden="true">→</span>
          </HomeCourseLink>
        </article>
      </div>
    </div>
  );
}
