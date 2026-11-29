import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { falar } from '../lib/audio';
import { LOCALE } from '../i18n';
import styles from './PraticaGramatica.module.css';

interface ItemPratica {
  frase: string;
  enunciado: string;
  opcoes: [string, string, string];
  certa: number;
  explicacao: string;
}

const ITENS_PT: Record<string, ItemPratica[]> = {
  en: [
    {
      frase: 'She works here.',
      enunciado: 'Qual opção completa corretamente a frase no presente simples?',
      opcoes: ['She works here.', 'She work here.', 'She working here.'],
      certa: 0,
      explicacao: 'Na 3ª pessoa do singular (he, she, it), o verbo no presente ganha -s: works.',
    },
    {
      frase: 'Do you live in Brazil?',
      enunciado: 'Como abrir esta pergunta direta no presente?',
      opcoes: ['You live in Brazil?', 'Do you live in Brazil?', 'Does you live in Brazil?'],
      certa: 1,
      explicacao: 'Em inglês, perguntas no presente com you pedem o auxiliar Do antes do sujeito.',
    },
  ],
  es: [
    {
      frase: 'Estoy en casa hoy.',
      enunciado: 'Qual verbo indica lugar temporário ou localização neste momento?',
      opcoes: ['Soy en casa hoy.', 'Estoy en casa hoy.', 'Tengo en casa hoy.'],
      certa: 1,
      explicacao: 'Assim como em português, estar localiza onde alguém está; ser define identidade.',
    },
    {
      frase: 'Me gusta estudiar aquí.',
      enunciado: 'Qual forma concorda com a ação infinitiva estudiar?',
      opcoes: ['Me gusta estudiar aquí.', 'Me gustan estudiar aquí.', 'Yo gusto estudiar aquí.'],
      certa: 0,
      explicacao: 'Em espanhol, o verbo gustar concorda com o que agrada (singular: gusta).',
    },
  ],
  fr: [
    {
      frase: 'Je ne parle pas vite.',
      enunciado: 'Como negar corretamente o verbo em francês padrão?',
      opcoes: ['Je pas parle vite.', 'Je ne parle vite.', 'Je ne parle pas vite.'],
      certa: 2,
      explicacao: 'A negação envolve o verbo em duas partes: ne antes do verbo e pas logo depois.',
    },
    {
      frase: 'Nous sommes prêts.',
      enunciado: 'Qual forma do verbo être combina com nous?',
      opcoes: ['Nous êtes prêts.', 'Nous sommes prêts.', 'Nous sont prêts.'],
      certa: 1,
      explicacao: 'Para nous («nós»), o verbo être usa sempre a forma sommes.',
    },
  ],
  it: [
    {
      frase: 'Lo studente legge un libro.',
      enunciado: 'Qual artigo masculino singular vem antes de palavra começada por s + consoante?',
      opcoes: ['Il studente legge.', 'Lo studente legge un libro.', 'L’ studente legge.'],
      certa: 1,
      explicacao: 'Antes de s + consoante (como studente) ou z, o italiano usa o artigo lo em vez de il.',
    },
    {
      frase: 'Parliamo italiano insieme.',
      enunciado: 'Qual terminação marca a 1ª pessoa do plural (noi)?',
      opcoes: ['Parliamo italiano insieme.', 'Parlate italiano insieme.', 'Parlano italiano insieme.'],
      certa: 0,
      explicacao: 'A terminação -iamo sempre marca nós (noi) no presente do indicativo italiano.',
    },
  ],
  de: [
    {
      frase: 'Das Mädchen liest ein Buch.',
      enunciado: 'Qual é o artigo gramatical correto para Mädchen («menina»)?',
      opcoes: ['Die Mädchen liest.', 'Der Mädchen liest.', 'Das Mädchen liest ein Buch.'],
      certa: 2,
      explicacao: 'Diminutivos terminados em -chen em alemão são sempre neutros (das), independentemente do sexo.',
    },
    {
      frase: 'Heute lerne ich Deutsch.',
      enunciado: 'Quando a frase começa por Heute («hoje»), onde fica o verbo conjugado?',
      opcoes: ['Heute ich lerne Deutsch.', 'Heute lerne ich Deutsch.', 'Heute Deutsch ich lerne.'],
      certa: 1,
      explicacao: 'Na oração declarativa alemã, o verbo conjugado ocupa estritamente a 2ª posição (regra V2).',
    },
  ],
  ru: [
    {
      frase: 'Я читаю книгу.',
      enunciado: 'Por que книга («livro») muda para книгу na frase «Eu leio um livro»?',
      opcoes: ['Está no caso acusativo (objeto direto).', 'Está no plural feminino.', 'Concorda com o pronome Я.'],
      certa: 0,
      explicacao: 'Substantivos femininos em -а trocam para -у quando sofrem a ação direta do verbo (acusativo).',
    },
    {
      frase: 'У меня есть время.',
      enunciado: 'Como o russo expressa posse («Eu tenho tempo»)?',
      opcoes: ['Я имею время (forma padrão coloquial).', 'У меня есть время.', 'Мне есть время.'],
      certa: 1,
      explicacao: 'A estrutura natural do russo para «ter» é «junto a mim existe…» (У меня есть…).',
    },
  ],
};

const ITENS_EN: Record<string, ItemPratica[]> = {
  br: [
    {
      frase: 'Estou cansado hoje.',
      enunciado: 'Which verb expresses a temporary state rather than a permanent trait?',
      opcoes: ['Sou cansado hoje.', 'Estou cansado hoje.', 'Fico cansado hoje sempre.'],
      certa: 1,
      explicacao: 'Brazilian Portuguese splits English "to be" into ser (identity/trait) and estar (state/location).',
    },
    {
      frase: 'Você fala português?',
      enunciado: 'How do you ask a yes/no question with você in Brazilian Portuguese?',
      opcoes: ['Fala você português?', 'Do você fala português?', 'Você fala português?'],
      certa: 2,
      explicacao: 'Portuguese needs no auxiliary like "do": keep Subject + Verb order and use rising question intonation.',
    },
  ],
  es: [
    {
      frase: 'Estoy en casa hoy.',
      enunciado: 'Which verb indicates current location?',
      opcoes: ['Soy en casa hoy.', 'Estoy en casa hoy.', 'Hay en casa hoy.'],
      certa: 1,
      explicacao: 'Spanish uses estar for physical location, while ser identifies essence or origin.',
    },
    {
      frase: 'Me gusta estudiar aquí.',
      enunciado: 'Which form agrees with the infinitive estudiar?',
      opcoes: ['Me gusta estudiar aquí.', 'Me gustan estudiar aquí.', 'Yo gusto estudiar aquí.'],
      certa: 0,
      explicacao: 'With gustar, the verb agrees with what pleases you — singular gusta before an infinitive.',
    },
  ],
  fr: [
    {
      frase: 'Je ne parle pas vite.',
      enunciado: 'How do you frame standard French negation around the verb?',
      opcoes: ['Je pas parle vite.', 'Je ne parle vite.', 'Je ne parle pas vite.'],
      certa: 2,
      explicacao: 'Standard French wraps the conjugated verb inside ne … pas.',
    },
    {
      frase: 'Nous sommes prêts.',
      enunciado: 'Which form of être matches nous?',
      opcoes: ['Nous êtes prêts.', 'Nous sommes prêts.', 'Nous sont prêts.'],
      certa: 1,
      explicacao: 'Nous ("we") always takes sommes in the present tense of être.',
    },
  ],
  de: [
    {
      frase: 'Das Mädchen liest ein Buch.',
      enunciado: 'Which grammatical article fits Mädchen ("girl")?',
      opcoes: ['Die Mädchen liest.', 'Der Mädchen liest.', 'Das Mädchen liest ein Buch.'],
      certa: 2,
      explicacao: 'German nouns ending in the diminutive -chen are always neuter (das).',
    },
    {
      frase: 'Heute lerne ich Deutsch.',
      enunciado: 'When Heute ("today") starts the clause, where must the conjugated verb sit?',
      opcoes: ['Heute ich lerne Deutsch.', 'Heute lerne ich Deutsch.', 'Heute Deutsch ich lerne.'],
      certa: 1,
      explicacao: 'In a German statement, the conjugated verb strictly holds the second slot (V2 rule), moving ich after lerne.',
    },
  ],
  ru: [
    {
      frase: 'Я читаю книгу.',
      enunciado: 'Why does книга ("book") change to книгу after читаю ("I read")?',
      opcoes: ['Direct objects take the accusative case.', 'It marks plural feminine.', 'It agrees with Я.'],
      certa: 0,
      explicacao: 'Feminine nouns ending in -а shift to -у in the accusative case as direct objects.',
    },
    {
      frase: 'У меня есть время.',
      enunciado: 'How does everyday Russian express "I have time"?',
      opcoes: ['Мне время.', 'У меня есть время.', 'Меня время есть.'],
      certa: 1,
      explicacao: 'Russian expresses possession literally as "by me there is…" (У меня есть…).',
    },
  ],
};

export function PraticaGramatica({ idioma }: { idioma: string }) {
  const pt = LOCALE.codigo === 'pt-BR';
  const itens = (pt ? ITENS_PT : ITENS_EN)[idioma] ?? (pt ? ITENS_PT.en : ITENS_EN.es);
  const [indice, setIndice] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [ouvindo, setOuvindo] = useState(false);

  useEffect(() => {
    setIndice(0);
    setEscolha(null);
  }, [idioma]);

  const item = itens[indice] ?? itens[0];
  const lang = idioma === 'br' ? 'pt-BR' : idioma;

  const ouvir = async () => {
    setOuvindo(true);
    try { await falar(item.frase, idioma); } finally { setOuvindo(false); }
  };

  return (
    <section className={styles.caixa} aria-labelledby="gram-pratica-t">
      <div className={styles.cab}>
        <h2 id="gram-pratica-t">{pt ? 'Teste esta lógica agora (com áudio)' : 'Test this grammar logic now (with audio)'}</h2>
        <span className={styles.progresso}>{pt ? `Questão ${indice + 1} de ${itens.length}` : `Question ${indice + 1} of ${itens.length}`}</span>
      </div>
      <div className={styles.fraseLinha}>
        <p className={styles.fraseAlvo} lang={lang}>{item.frase}</p>
        <button type="button" className={styles.ouvir} onClick={ouvir} disabled={ouvindo}>
          {ouvindo ? (pt ? 'Tocando…' : 'Playing…') : (pt ? 'Ouvir frase' : 'Listen')}
        </button>
      </div>
      <p className={styles.pergunta}>{item.enunciado}</p>
      <div className={styles.opcoes} role="group" aria-label={pt ? 'Opções de resposta' : 'Answer options'}>
        {item.opcoes.map((op, k) => {
          const estado = escolha === null ? '' : k === item.certa ? styles.certa : k === escolha ? styles.errada : '';
          return (
            <button
              key={op}
              type="button"
              className={`${styles.opcao} ${estado}`.trim()}
              aria-pressed={escolha === k}
              onClick={() => setEscolha(k)}
              lang={lang}
            >
              {op}
            </button>
          );
        })}
      </div>
      {escolha !== null && (
        <p className={styles.retorno} role="status">
          <strong>{escolha === item.certa ? (pt ? 'Correto: ' : 'Correct: ') : (pt ? 'Quase: ' : 'Not quite: ')}</strong>
          {item.explicacao}
        </p>
      )}
      <div className={styles.acoes}>
        {itens.length > 1 && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => { setIndice((n) => (n + 1) % itens.length); setEscolha(null); }}
          >
            {pt ? (indice === itens.length - 1 ? 'Ver primeira questão' : 'Próxima questão') : (indice === itens.length - 1 ? 'Back to question 1' : 'Next question')}
          </button>
        )}
        <Link className="btn btn-primary" to={`/curso/${idioma}/dia/1`}>
          {pt ? 'Praticar na sessão 1 grátis' : 'Practise in free session 1'}
        </Link>
      </div>
    </section>
  );
}
