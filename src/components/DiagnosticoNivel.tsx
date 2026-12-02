import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { Newsletter } from './Newsletter';
import s from './DiagnosticoNivel.module.css';

type IdiomaDiag = 'en' | 'es' | 'de' | 'fr' | 'it' | 'ru' | 'br';
type Questao = {
  pergunta: string;
  audioFrase?: { texto: string; lang: string };
  opcoes: readonly string[];
  correta: number;
};

type RoteiroDiag = {
  rotulo: string;
  habitos: readonly [string, string];
  questoes: readonly [Questao, Questao, Questao];
};

const ROTEIROS_BR: Record<Exclude<IdiomaDiag, 'br'>, RoteiroDiag> = {
  en: {
    rotulo: 'Inglês',
    habitos: [
      'Traduzir perguntas sem o auxiliar «Do/Does» antes do sujeito («You like coffee?» em vez de «Do you like coffee?»).',
      'Ler o «e» final de palavras como «please» e «make» em vez de alongar a vogal anterior.',
    ],
    questoes: [
      { pergunta: 'Ouça a frase. O que a pessoa pediu?', audioFrase: { texto: 'Hello. A coffee, please.', lang: 'en' }, opcoes: ['Um café, por favor', 'A conta, por favor', 'Uma mesa perto da janela'], correta: 0 },
      { pergunta: 'Como perguntar corretamente em inglês se a pessoa gosta de café?', opcoes: ['You like coffee?', 'Do you like coffee?', 'Likes you coffee?'], correta: 1 },
      { pergunta: 'Qual resposta evita o falso amigo «actually» (que brasileiros confundem com «atualmente»)?', opcoes: ['Na verdade / realmente', 'Hoje em dia / atualmente', 'Rápido / imediatamente'], correta: 0 },
    ],
  },
  es: {
    rotulo: 'Espanhol',
    habitos: [
      'Dizer «yo gusto» no lugar de «me gusta» (em espanhol, o que agrada funciona como sujeito).',
      'Confundir «muy» (antes de adjetivo/advérbio) com «mucho» (quantidade ou com verbo).',
    ],
    questoes: [
      { pergunta: 'Ouça o cumprimento. Qual som o «h» inicial tem em espanhol?', audioFrase: { texto: 'Hola. Un café, por favor.', lang: 'es' }, opcoes: ['É mudo («ôla»)', 'Tem som forte de «r»', 'Soa como «rr» aspirado'], correta: 0 },
      { pergunta: 'Como dizer «Eu gosto muito deste café»?', opcoes: ['Yo gusto mucho este café.', 'Me gusta mucho este café.', 'Me gusto muy este café.'], correta: 1 },
      { pergunta: 'Qual frase usa «muy» ou «mucho» corretamente?', opcoes: ['Hoy hace mucho calor.', 'Hoy hace muy calor.', 'Estoy mucho cansado.'], correta: 0 },
    ],
  },
  de: {
    rotulo: 'Alemão',
    habitos: [
      'Deixar o verbo conjugado no 3º lugar quando a frase começa por tempo ou lugar («Heute ich...»).',
      'Ler «ei» como «êi» em vez de «ái», ou «ie» como «iê» em vez de «i» longo.',
    ],
    questoes: [
      { pergunta: 'Ouça o pedido. Por que «Tag» e «Kaffee» têm inicial maiúscula?', audioFrase: { texto: 'Guten Tag. Einen Kaffee, bitte.', lang: 'de' }, opcoes: ['Todo substantivo em alemão começa com maiúscula', 'Só palavras masculinas levam maiúscula', 'É regra apenas para cumprimentos'], correta: 0 },
      { pergunta: 'Começando a frase com «Heute» (hoje), onde fica o verbo conjugado?', opcoes: ['Heute ich trinke Kaffee.', 'Heute trinke ich Kaffee.', 'Trinke heute Kaffee ich.'], correta: 1 },
      { pergunta: 'Como soa «ie» em alemão (como em «wie» = como)?', opcoes: ['«i» longo', '«ái»', '«ôi»'], correta: 0 },
    ],
  },
  fr: {
    rotulo: 'Francês',
    habitos: [
      'Pronunciar «s», «t» ou «d» finais que normalmente ficam mudos na fala natural.',
      'Ignorar o papel da ligação sonora (liaison) e das vogais nasais fechadas.',
    ],
    questoes: [
      { pergunta: 'Ouça a frase. O que acontece com as últimas letras de «s’il vous plaît»?', audioFrase: { texto: 'Bonjour. Un café, s’il vous plaît.', lang: 'fr' }, opcoes: ['O «s» de vous e o «t» de plaît ficam mudos', 'Todas as consoantes finais soam fortes', 'O «r» de bonjour desaparece'], correta: 0 },
      { pergunta: 'Como negar educadamente com a estrutura padrão em francês?', opcoes: ['Je ne sais pas', 'Je pas sais', 'Je non sais'], correta: 0 },
      { pergunta: 'Em francês, «Je voudrais...» serve principalmente para:', opcoes: ['Pedir algo com educação («Eu gostaria...»)', 'Contar algo do passado distante', 'Dar uma ordem seca'], correta: 0 },
    ],
  },
  it: {
    rotulo: 'Italiano',
    habitos: [
      'Trocar o som suave de «c/g + e/i» pelo som duro ou ignorar o «h» em «che / spaghetti».',
      'Confiar em falsos cognatos com o português (como «prendere» e «salire»).',
    ],
    questoes: [
      { pergunta: 'Ouça. Como soa «gi» em «Buongiorno»?', audioFrase: { texto: 'Buongiorno. Un caffè, per favore.', lang: 'it' }, opcoes: ['Suave como «dj»', 'Duro como «gu»', 'Igual a «rr»'], correta: 0 },
      { pergunta: 'Para manter som duro de «k» antes de «e» ou «i» (como «o quê?»), escreve-se:', opcoes: ['ce', 'che', 'ge'], correta: 1 },
      { pergunta: 'Qual fórmula educada encaixa naturalmente ao pedir em um bar na Itália?', opcoes: ['Vorrei un caffè, per favore.', 'Prendo dare caffè.', 'Io piaccio questo caffè.'], correta: 0 },
    ],
  },
  ru: {
    rotulo: 'Russo',
    habitos: [
      'Ler letras cirílicas parecidas com o alfabeto latino («Р», «В», «Н», «С») como se fossem letras latinas.',
      'Ignorar a mudança de vogal átona («о» soando próximo de «a» quando fora da sílaba tônica).',
    ],
    questoes: [
      { pergunta: 'Ouça a frase. Que som tem a letra cirílica «Р» em russo?', audioFrase: { texto: 'Здравствуйте. Мне кофе, пожалуйста.', lang: 'ru' }, opcoes: ['Som de «R» vibrante', 'Som de «P»', 'Fica muda'], correta: 0 },
      { pergunta: 'Na frase «Мне кофе, пожалуйста», «мне» significa:', opcoes: ['Para mim (caso dativo no pedido)', 'Meu nome é', 'Eu moro em'], correta: 0 },
      { pergunta: 'Em «Спасибо» (obrigado), a primeira sílaba átona com «o»:', opcoes: ['Não leva tônica — e «Спасибо» termina com «o» átono soando leve', 'Tem som nasal igual ao francês', 'Sempre vira «u» fechado'], correta: 0 },
    ],
  },
};

const ROTEIROS_EN: Record<Exclude<IdiomaDiag, 'en' | 'it'>, RoteiroDiag> = {
  br: {
    rotulo: 'Brazilian Portuguese',
    habitos: [
      'Saying «Eu sou trinta anos» (word-for-word «I am 30») instead of «Eu tenho 30 anos».',
      'Missing Brazilian palatalization («d/t» before «i/e» gliding to «dj/tch») and nasal vowels («ão», final «-m»).',
    ],
    questoes: [
      { pergunta: 'Listen to the greeting. What happens to the «d» in «bom dia» across most of Brazil?', audioFrase: { texto: 'Oi, bom dia. Um café, por favor.', lang: 'pt-BR' }, opcoes: ['It glides smoothly toward «dj» («DJEE-ah»)', 'It drops completely', 'It turns into a hard Spanish «th»'], correta: 0 },
      { pergunta: 'How do you express age naturally in Brazilian Portuguese?', opcoes: ['Eu sou 25 anos.', 'Eu tenho 25 anos.', 'Eu estou 25 anos.'], correta: 1 },
      { pergunta: 'Which distinction matters most between «ser» and «estar»?', opcoes: ['«ser» = lasting trait/origin · «estar» = temporary state/location', '«ser» = plural · «estar» = singular', 'Only Brazilian slang uses «estar»'], correta: 0 },
    ],
  },
  es: {
    rotulo: 'Spanish',
    habitos: [
      'Using «yo gusto» for “I like” instead of flipping the subject with «me gusta».',
      'Treating «ser» and «estar» as interchangeable when describing location or state.',
    ],
    questoes: [
      { pergunta: 'Listen to the phrase. How is initial «H» pronounced in «Hola»?', audioFrase: { texto: 'Hola. Un café, por favor.', lang: 'es' }, opcoes: ['Silent', 'Like English «h» in house', 'Rolled like «r»'], correta: 0 },
      { pergunta: 'How do you say “I like this coffee” naturally?', opcoes: ['Yo gusto este café.', 'Me gusta este café.', 'Me gusto este café.'], correta: 1 },
      { pergunta: 'How do you ask “Where is the hotel?”?', opcoes: ['¿Dónde es el hotel?', '¿Dónde está el hotel?', '¿Dónde tiene el hotel?'], correta: 1 },
    ],
  },
  de: {
    rotulo: 'German',
    habitos: [
      'Keeping English Subject-Verb order after starting a sentence with “Today” or “Here”.',
      'Mixing «ei» («eye») and «ie» («ee») vowel pairs while reading aloud.',
    ],
    questoes: [
      { pergunta: 'Listen. Why are “Tag” and “Kaffee” capitalized mid-sentence?', audioFrase: { texto: 'Guten Tag. Einen Kaffee, bitte.', lang: 'de' }, opcoes: ['All nouns are capitalized in German', 'Only polite requests use capitals', 'Only masculine words are capitalized'], correta: 0 },
      { pergunta: 'When “Heute” (today) opens the sentence, which order is grammatical?', opcoes: ['Heute trinke ich Kaffee.', 'Heute ich trinke Kaffee.', 'Ich heute Kaffee trinke.'], correta: 0 },
      { pergunta: 'Which vowel pair sounds like English “ee” in “see”?', opcoes: ['ie', 'ei', 'eu'], correta: 0 },
    ],
  },
  fr: {
    rotulo: 'French',
    habitos: [
      'Pronouncing silent final «s», «t», or «d» endings as in English.',
      'Missing negative framing («ne ... pas») wrapped around the conjugated verb.',
    ],
    questoes: [
      { pergunta: 'Listen. What happens to the ending letters in «s’il vous plaît»?', audioFrase: { texto: 'Bonjour. Un café, s’il vous plaît.', lang: 'fr' }, opcoes: ['Final «s» and «t» stay silent', 'Every ending consonant is stressed', 'Only «vous» drops the v'], correta: 0 },
      { pergunta: 'How do you say “I don’t know” cleanly?', opcoes: ['Je ne sais pas', 'Je pas sais', 'Je non sais'], correta: 0 },
      { pergunta: 'What is «Je voudrais...» used for in cafés and shops?', opcoes: ['A polite “I would like…” request', 'A past-tense story', 'Plural greetings only'], correta: 0 },
    ],
  },
  ru: {
    rotulo: 'Russian',
    habitos: [
      'Reading Cyrillic look-alike letters («Р», «В», «Н», «С») with English values instead of /r/, /v/, /n/, /s/.',
      'Adding English-style dummy auxiliaries instead of relying on word endings (cases).',
    ],
    questoes: [
      { pergunta: 'Listen. What sound does Cyrillic «Р» make?', audioFrase: { texto: 'Здравствуйте. Мне кофе, пожалуйста.', lang: 'ru' }, opcoes: ['Rolled “r”', 'English “p”', 'Silent'], correta: 0 },
      { pergunta: 'Why does «Мне кофе, пожалуйста» work cleanly without a verb?', opcoes: ['«Мне» (“to me”, dative case) expresses the request directly', 'Verbs are forbidden in cafés', '«Кофе» is a verb here'], correta: 0 },
      { pergunta: 'What English sound matches Cyrillic «В»?', opcoes: ['“v” as in very', '“b” as in boy', '“w” as in water'], correta: 0 },
    ],
  },
};

export function DiagnosticoNivel({ idiomaInicial }: { idiomaInicial?: string }) {
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const opcoesIdioma: IdiomaDiag[] = ehCom ? ['br', 'ru', 'fr', 'es', 'de'] : ['en', 'es', 'de', 'fr', 'it', 'ru'];
  const inicialValido = idiomaInicial && opcoesIdioma.includes(idiomaInicial as IdiomaDiag)
    ? (idiomaInicial as IdiomaDiag)
    : opcoesIdioma[0];

  const [aberto, setAberto] = useState(false);
  const [etapa, setEtapa] = useState<number>(idiomaInicial ? 1 : 0);
  const [idioma, setIdioma] = useState<IdiomaDiag>(inicialValido);
  const [objetivo, setObjetivo] = useState('');
  const [historico, setHistorico] = useState('');
  const [respostas, setRespostas] = useState<number[]>([]);
  const [tocando, setTocando] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const destino = useDestinoSessao();

  useEffect(() => { setIdioma(inicialValido); }, [inicialValido]);
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  const roteiro = ehCom
    ? (ROTEIROS_EN[idioma as keyof typeof ROTEIROS_EN] ?? ROTEIROS_EN.br)
    : (ROTEIROS_BR[idioma as keyof typeof ROTEIROS_BR] ?? ROTEIROS_BR.en);

  const objetivos = ehCom
    ? ['Work & career meetings', 'Travel without freezing', 'Living / studying abroad', 'Culture & books at the source']
    : ['Trabalho e carreira', 'Viajar sem depender dos outros', 'Morar ou estudar fora', 'Consumir livros e vídeos na fonte'];

  const historicos = ehCom
    ? ['Starting from scratch', 'Used apps for months, still freeze speaking', 'Started courses before and quit', 'Understand reading, freeze when speaking']
    : ['Nunca estudei este idioma', 'Já usei apps, mas travo na hora de falar', 'Já comecei outros cursos e desisti', 'Entendo leitura, mas não consigo montar frase falando'];

  const iniciar = () => {
    setRespostas([]);
    setObjetivo('');
    setHistorico('');
    setEtapa(idiomaInicial ? 1 : 0);
    setAberto(true);
  };

  const responderQuestao = (idx: number) => {
    const qIdx = etapa - 3;
    const prox = [...respostas];
    prox[qIdx] = idx;
    setRespostas(prox);
    setEtapa(etapa + 1);
  };

  const acertos = roteiro.questoes.reduce((n, q, i) => n + (respostas[i] === q.correta ? 1 : 0), 0);
  const avancarParaAula2 = acertos >= 2 && historico !== historicos[0];
  const diaRecomendado = avancarParaAula2 ? 5 : 1;

  const tocarAudio = async (texto: string, lang: string) => {
    setTocando(true);
    try {
      await falar(texto, lang);
      void analytics.capture('audio_played', { page: 'diagnostic', study_language: idioma });
    } catch { /* fallback silencioso */ }
    finally { setTocando(false); }
  };

  return (
    <section className={s.faixa} aria-labelledby="diag-banner-title">
      <div className={s.faixaTexto}>
        <strong id="diag-banner-title">
          {ehCom ? 'Not sure where to start? Take a 90-second placement check' : 'Não sabe seu nível nem por onde começar?'}
        </strong>
        <p>
          {ehCom
            ? '3 quick listening & sentence checks show your starting session and the English habits to watch.'
            : 'Em 90 segundos (5 passos rápidos com áudio), descubra exatamente de qual sessão partir e quais hábitos do português destravar primeiro.'}
        </p>
      </div>
      <button type="button" className={s.abrirBtn} onClick={iniciar}>
        {ehCom ? 'Find my starting lesson (90s)' : 'Descobrir por onde começar (90s)'}
      </button>

      <dialog ref={dialogRef} className={s.modal} onClose={() => setAberto(false)} aria-labelledby="diag-modal-title">
        {aberto && <div className={s.corpo}>
          <div className={s.topo}>
            <div>
              <h2 id="diag-modal-title">{ehCom ? `90-second check · ${roteiro.rotulo}` : `Diagnóstico rápido · ${roteiro.rotulo}`}</h2>
              {etapa <= 5 && (
                <p className={s.passoInfo}>
                  {ehCom ? `Step ${etapa + 1} of 6` : `Passo ${etapa + 1} de 6`}
                </p>
              )}
            </div>
            <button type="button" className={s.fechar} aria-label={ehCom ? 'Close check' : 'Fechar diagnóstico'} onClick={() => setAberto(false)}>✕</button>
          </div>

          {etapa === 0 && (
            <>
              <p className={s.pergunta}>{ehCom ? 'Which language do you want to test right now?' : 'Qual idioma você quer testar agora?'}</p>
              <div className={`${s.grade} ${s.grid2}`}>
                {opcoesIdioma.map((cod) => {
                  const nomeRot = ehCom
                    ? ROTEIROS_EN[cod as keyof typeof ROTEIROS_EN]?.rotulo
                    : ROTEIROS_BR[cod as keyof typeof ROTEIROS_BR]?.rotulo;
                  return (
                    <button key={cod} type="button" className={s.opcao} aria-pressed={idioma === cod} onClick={() => { setIdioma(cod); setEtapa(1); }}>
                      {nomeRot}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {etapa === 1 && (
            <>
              <p className={s.pergunta}>{ehCom ? 'What is your main goal with this language?' : 'Qual é seu objetivo principal com esse idioma?'}</p>
              <div className={s.grade}>
                {objetivos.map((o) => (
                  <button key={o} type="button" className={s.opcao} aria-pressed={objetivo === o} onClick={() => { setObjetivo(o); setEtapa(2); }}>
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}

          {etapa === 2 && (
            <>
              <p className={s.pergunta}>{ehCom ? 'Which description fits you best today?' : 'O que melhor descreve sua situação hoje?'}</p>
              <div className={s.grade}>
                {historicos.map((h) => (
                  <button key={h} type="button" className={s.opcao} aria-pressed={historico === h} onClick={() => { setHistorico(h); setEtapa(3); }}>
                    {h}
                  </button>
                ))}
              </div>
            </>
          )}

          {etapa >= 3 && etapa <= 5 && (() => {
            const q = roteiro.questoes[etapa - 3];
            return (
              <>
                <p className={s.pergunta}>{q.pergunta}</p>
                {q.audioFrase && (
                  <div className={s.audioLinha}>
                    <button type="button" className={s.audioBtn} disabled={tocando} onClick={() => tocarAudio(q.audioFrase!.texto, q.audioFrase!.lang)}>
                      <span aria-hidden="true">▶</span> {tocando ? (ehCom ? 'Playing…' : 'Ouvindo…') : (ehCom ? 'Play audio clip' : 'Ouvir frase')}
                    </button>
                  </div>
                )}
                <div className={s.grade}>
                  {q.opcoes.map((opc, i) => (
                    <button key={opc} type="button" className={s.opcao} onClick={() => responderQuestao(i)}>
                      {opc}
                    </button>
                  ))}
                </div>
              </>
            );
          })()}

          {etapa > 5 && (
            <div className={s.resultado}>
              <div className={s.badgeNivel}>
                <strong>
                  {ehCom
                    ? `Recommended start: Lesson ${avancarParaAula2 ? '2 (Session 5)' : '1 (Session 1)'} · ${acertos}/3`
                    : `Seu ponto de partida: Aula ${avancarParaAula2 ? '2 (Sessão 5)' : '1 (Sessão 1)'} · ${acertos}/3`}
                </strong>
                <p>
                  {avancarParaAula2
                    ? (ehCom
                      ? 'You already spot key patterns. Start at Lesson 2 to jump straight into active phrasing and spoken traps.'
                      : 'Você já reconhece a base inicial. Comece direto na Aula 2 (Sessão 5) para acelerar produção e pronúncia.')
                    : (ehCom
                      ? 'Start from Lesson 1 (Session 1) to lock core sounds, word order, and avoid early mother-tongue traps.'
                      : 'Comece na Aula 1 (Sessão 1) para blindar pronúncia, ordem da frase e corrigir hábitos do português já nos primeiros 15 minutos.')}
                </p>
              </div>

              <div>
                <p className={s.pergunta}>{ehCom ? 'Two habits to watch from day one:' : 'Dois hábitos que vamos corrigir logo de início:'}</p>
                <ul className={s.habitos}>
                  {roteiro.habitos.map((hab) => <li key={hab}>{hab}</li>)}
                </ul>
              </div>

              <div className={s.acoesFim}>
                <Link className={s.ctaFinal} to={destino(idioma, diaRecomendado)} data-cta="curso_comecar" onClick={() => setAberto(false)}>
                  {ehCom ? `Go to recommended session (free)` : `Ir para minha sessão recomendada (grátis)`} <span aria-hidden="true">→</span>
                </Link>
                <button type="button" className={s.reiniciar} onClick={iniciar}>
                  {ehCom ? 'Retake check' : 'Refazer diagnóstico'}
                </button>
              </div>

              <div className={s.captura}>
                <p>
                  {ehCom
                    ? 'Want your 14-day study map and key grammar reminders by email? Leave your address below (optional):'
                    : 'Quer receber seu mapa de estudo de 14 dias e resumos das primeiras aulas por e-mail? Opcional:'}
                </p>
                <Newsletter origem={`diagnostico-${idioma}`} />
              </div>
            </div>
          )}
        </div>}
      </dialog>
    </section>
  );
}
