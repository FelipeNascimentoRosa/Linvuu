import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { falar } from '../lib/audio';
import './desafio-guia.css';

type Rodada = {
  objetivo: string;
  frase: string;
  resposta: string;
  dica: string;
  regra: string;
  varie: string;
  modelo: string;
};
type Desafio = { opcoes: string[]; soPalavra?: boolean; rodadas: Rodada[] };

const desafios: Partial<Record<string, Desafio>> = {
  'en/verbo-to-be-apresentacoes': {
    opcoes: ['is', 'am', 'are'],
    rodadas: [
      { objetivo: 'Apresente-se como estudante.', frase: 'I _ a student.', resposta: 'am', dica: 'Você está falando de si. Lembre de I am Brazilian.', regra: 'I combina com am. Na conversa, I am vira I’m.', varie: 'Agora diga que você é professor. Troque student por teacher.', modelo: 'I am a teacher.' },
      { objetivo: 'Conte que ela está feliz.', frase: 'She _ happy.', resposta: 'is', dica: 'She é uma só pessoa. Pense na forma que acompanha he e it.', regra: 'She pede is. Aqui o verbo indica como ela está.', varie: 'E se ela estiver cansada? Use tired no lugar de happy.', modelo: 'She is tired.' },
      { objetivo: 'Avise que vocês estão prontos.', frase: 'We _ ready.', resposta: 'are', dica: 'We inclui você e mais alguém. Use a mesma forma de they.', regra: 'We, you e they combinam com are.', varie: 'Agora diga “Estamos felizes” sem olhar a resposta.', modelo: 'We are happy.' },
    ],
  },
  'en/in-on-at-horas-dias-e-datas': {
    opcoes: ['in', 'on', 'at'], soPalavra: true,
    rodadas: [
      { objetivo: 'Marque o encontro para as oito.', frase: 'Let’s meet _ eight.', resposta: 'at', dica: 'Oito é um ponto exato no relógio. Pense em at noon, que significa ao meio-dia.', regra: 'At marca a hora exata. At eight significa às oito.', varie: 'Diga a frase em voz alta. Agora marque para as dez usando ten.', modelo: 'Let’s meet at ten.' },
      { objetivo: 'Mude o encontro para sexta-feira.', frase: 'Let’s meet _ Friday.', resposta: 'on', dica: 'Friday é um dia específico, como em on Monday.', regra: 'Para um dia da semana, use on.', varie: 'Troque Friday por Saturday e diga a nova frase.', modelo: 'Let’s meet on Saturday.' },
      { objetivo: 'Combine de se encontrar em junho.', frase: 'Let’s meet _ June.', resposta: 'in', dica: 'June é um mês inteiro, como em in May.', regra: 'Para um mês, use in. Para um dia específico, use on.', varie: 'Como você marcaria o encontro para sexta às oito? Diga a frase inteira.', modelo: 'Let’s meet on Friday at eight.' },
    ],
  },
  'br/possessives-demonstratives-and-gostar': {
    opcoes: ['meu', 'minha', 'de'],
    rodadas: [
      { objetivo: 'Say you like music.', frase: 'Eu gosto _ música.', resposta: 'de', dica: 'Think of the pair gostar de. Keep the little word after the verb.', regra: 'Gostar needs de before the thing you like.', varie: 'Say it aloud. Try coffee instead of music using café.', modelo: 'Eu gosto de café.' },
      { objetivo: 'Say you spoke to your mother yesterday.', frase: 'Ontem eu falei com a _ mãe.', resposta: 'minha', dica: 'Mãe is feminine. Look for a possessive ending in a.', regra: 'Minha agrees with mãe, regardless of who is speaking.', varie: 'Now talk about your sister. Replace mãe with irmã.', modelo: 'Ontem eu falei com a minha irmã.' },
      { objetivo: 'Say your brother lent you money.', frase: '_ irmão me emprestou dinheiro.', resposta: 'meu', dica: 'Irmão is masculine. Use the possessive that goes with pai.', regra: 'Meu goes with irmão. With irmã, use minha.', varie: 'Try the whole sentence with “my sister” instead.', modelo: 'Minha irmã me emprestou dinheiro.' },
    ],
  },
};

function Estrela({ feliz }: { feliz: boolean }) {
  return <svg aria-hidden="true" className="dg-estrela" viewBox="0 0 100 90" fill="none">
    <path d="M5 32l24 6M3 51l19-2M14 68l13-8" stroke="#72efc2" strokeWidth="4" strokeLinecap="round"/>
    <g transform="rotate(12 56 45)">
      <path d="M52 9Q57 0 63 10L73 28L92 32Q101 34 94 42L80 56L82 76Q83 84 74 80L56 71L36 80Q27 84 29 74L32 55L19 41Q12 33 22 31L42 28Z" fill="#ffcd54" stroke="#fff2ac" strokeWidth="3"/>
      <path d={feliz ? 'M40 44q4-9 8 0M64 44q4-9 8 0' : 'M44 39v6M68 39v6'} stroke="#123637" strokeWidth="5" strokeLinecap="round"/>
      <path d="M50 51q6 9 13 0" stroke="#123637" strokeWidth="3" strokeLinecap="round"/>
      <path d="M36 50h5M72 50h5" stroke="#eb7945" strokeWidth="4" strokeLinecap="round"/>
    </g>
  </svg>;
}

export default function DesafioGuia({ idioma, slug, praticaRu }: { idioma: string; slug: string; praticaRu?: Desafio }) {
  const jogo = praticaRu ?? desafios[idioma + '/' + slug];
  const en = idioma === 'br';
  const [i, mudar] = useState(0);
  const [escolha, escolher] = useState('');
  const [som, tocar] = useState<'parado' | 'tocando' | 'erro'>('parado');
  const controle = useRef<AbortController | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const ouvir = useRef<HTMLButtonElement>(null);
  useEffect(() => () => controle.current?.abort(), []);
  if (!jogo) return null;
  const r = jogo.rodadas[i];
  const certo = escolha === r.resposta;
  const ultima = i === jogo.rodadas.length - 1;
  const [inicio, fim] = r.frase.split('_');
  const palavra = inicio || praticaRu ? r.resposta : r.resposta[0].toUpperCase() + r.resposta.slice(1);
  const audio = jogo.soPalavra ? r.resposta : inicio + palavra + fim;
  async function escutar() {
    if (som === 'tocando') { controle.current?.abort(); tocar('parado'); return; }
    const pedido = new AbortController();
    controle.current = pedido;
    tocar('tocando');
    const resultado = await falar(audio, idioma, undefined, pedido.signal).catch(() => 'erro');
    if (!pedido.signal.aborted) tocar(resultado === 'erro' ? 'erro' : 'parado');
  }
  function avancar() {
    controle.current?.abort();
    tocar('parado');
    escolher('');
    mudar(ultima ? 0 : i + 1);
    requestAnimationFrame(() => titulo.current?.focus());
  }
  return <section className="dg" aria-labelledby="dg-titulo">
    <div className="dg-trilha">
      <span>{en ? 'Your turn' : 'Sua vez'}</span>
      <span className="dg-barras" aria-hidden="true">{jogo.rodadas.map((x, n) => <i key={x.frase} className={n < i || (n === i && certo) ? 'dg-feita' : ''} />)}</span>
      <span>{i + 1} / {jogo.rodadas.length}</span>
    </div>
    <div className="dg-pergunta">
      <h2 id="dg-titulo" ref={titulo} tabIndex={-1}>{r.objetivo}</h2>
      <Estrela feliz={certo}/>
    </div>
    <div className="dg-frase" lang={praticaRu ? 'ru' : en ? 'pt-BR' : 'en'}>{inicio}<strong>{certo ? palavra : '…'}</strong>{fim}</div>
    {!certo && <div className="dg-opcoes">{jogo.opcoes.map(o => <button key={o} type="button" lang={praticaRu ? 'ru' : en ? 'pt-BR' : 'en'} aria-pressed={escolha === o}
      onClick={() => { escolher(o); if (o === r.resposta) requestAnimationFrame(() => ouvir.current?.focus({ preventScroll: true })); }}>{o}</button>)}</div>}
    <div role="status" aria-live="polite" aria-atomic="true">
      {escolha && <div className="dg-retorno" key={escolha}>
        <b>{certo ? (ultima ? (praticaRu ? 'Duas frases completas!' : en ? 'All three complete!' : 'Três frases completas!') : (en ? 'You got it!' : 'Acertou!')) : (en ? 'Try again.' : 'Tente de novo.')}</b> {certo ? r.regra : r.dica}
      </div>}
    </div>
    {certo && <>
      <div className="dg-acoes">
        {!praticaRu && <button type="button" ref={ouvir} onClick={escutar}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/></svg>
          {som === 'tocando' ? (en ? 'Stop' : 'Parar') : en ? 'Listen' : jogo.soPalavra ? 'Ouvir ' + palavra : 'Ouvir frase'}
        </button>}
        <button type="button" ref={praticaRu ? ouvir : undefined} onClick={avancar}>{ultima ? (en ? 'Play again' : 'Refazer') : (en ? 'Next →' : 'Próxima →')}</button>
      </div>
      {som === 'erro' && <div role="alert">{en ? 'Audio unavailable. Try again.' : 'Áudio indisponível. Tente novamente.'}</div>}
      <div className="dg-varie">{r.varie}</div>
      <details key={r.frase}><summary>{en ? 'Check your new sentence' : 'Conferir a nova frase'}</summary>
        <strong lang={praticaRu ? 'ru' : en ? 'pt-BR' : 'en'}>{r.modelo}</strong>
      </details>
      {ultima && praticaRu && <a className="dg-curso" href="/gramatica/ru#guias-russo">Escolher outro guia →</a>}
      {ultima && !praticaRu && <Link className="dg-curso" to={'/curso/' + idioma + '/dia/1'}>{en ? 'Start your first free Portuguese lesson →' : 'Começar a primeira aula grátis de inglês →'}</Link>}
    </>}
  </section>;
}
