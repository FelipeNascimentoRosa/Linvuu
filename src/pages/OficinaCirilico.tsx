import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { contrastes, desafios, fases, rodada } from '../lib/alfabeto/missoesRu';
import { audioVocabularioRusso } from '../lib/materiais';
import { parar } from '../lib/audio';

export default function OficinaCirilico() {
  const [fila, definir] = useState(() => rodada());
  const [pos, mover] = useState(0);
  const [erros, revisar] = useState<number[]>([]);
  const [resposta, escolher] = useState<number>();
  const [pista, mostrar] = useState(false);
  const [ajudas, contar] = useState(0);
  const [repetindo, repetir] = useState(false);
  const [voz, estado] = useState<'livre' | 'espera' | 'tocando' | 'erro'>('livre');
  const [som, selecionar] = useState('');
  const [ouviu, escutou] = useState(false);
  const jogador = useRef<HTMLAudioElement | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const retorno = useRef<HTMLDivElement>(null);
  const atual = desafios[fila[pos]];
  const fim = pos >= fila.length;
  const feito = resposta !== undefined;
  const revelar = feito || pista || !atual?.escuta;
  const fase = atual?.fase ?? fases.length - 1;
  const [nome, letras, ensino] = fases[fase];
  function silenciar() {
    const anterior = jogador.current;
    jogador.current = null;
    anterior?.pause();
  }
  useEffect(() => () => silenciar(), []);
  function ouvir(exemplo = '') {
    parar();
    silenciar();
    if (som === exemplo && (voz === 'tocando' || voz === 'espera')) { estado('livre'); return; }
    selecionar(exemplo);
    const audio = new Audio(audioVocabularioRusso(exemplo || atual.palavra));
    jogador.current = audio;
    estado('espera');
    const falhou = () => { if (jogador.current === audio) estado('erro'); };
    audio.onerror = falhou;
    audio.onplaying = () => { if (jogador.current === audio) { estado('tocando'); if (!exemplo) escutou(true); } };
    audio.onended = () => { if (jogador.current === audio) estado('livre'); };
    void audio.play().catch(falhou);
  }
  function responder(i: number) {
    if (feito) return;
    escolher(i);
    if (i !== atual.resposta || pista) revisar([...erros, fila[pos]]);
    if (pista) contar(ajudas + 1);
    requestAnimationFrame(() => retorno.current?.focus());
  }
  function avancar(indice: number, refazer?: number[]) {
    silenciar();
    estado('livre');
    if (refazer) {
      definir(rodada(refazer));
      repetir(refazer.length > 0);
      revisar([]);
      contar(0);
    }
    selecionar('');
    escutou(false);
    mover(indice);
    escolher(undefined);
    mostrar(false);
    requestAnimationFrame(() => titulo.current?.focus());
  }
  return <section className="mat-cir" id="ler-cirilico" aria-labelledby="cir-titulo">
    <div className="mat-cir-topo">
      <div className="mat-cir-linha"><span>{repetindo ? 'Revisão' : 'Desafio de leitura'}</span>
        <span>{pos + Number(feito)} de {fila.length}</span></div>
      <div className="mat-cir-trilho" aria-hidden="true">{fases.map(([t], i) =>
        <span key={t} className={fim || i < fase ? 'passou' : i === fase ? 'agora' : ''}/>)}</div>
      <h2 id="cir-titulo" tabIndex={-1}>{fim ? 'Sua leitura em russo' : nome}</h2>
      {!fim && <><div lang="ru" className="mat-cir-letras">{letras}</div><p>{ensino}</p></>}
    </div>
    <div className="mat-cir-corpo">
      {fim ? <>
        <h3>{fila.length - erros.length} de {fila.length} sem pista nesta rodada</h3>
        {ajudas > 0 && <p>Você consultou a escrita em {ajudas} {ajudas === 1 ? 'questão' : 'questões'} de escuta.</p>}
        {erros.length > 0 ? <>
          <p>Repita só as palavras em que errou ou usou uma pista.</p>
          <p className="mat-cir-lista" lang="ru">{erros.map(i => desafios[i].palavra).join(' · ')}</p>
          <button className="btn btn-primary" onClick={() => avancar(0, erros)}>Rever só as pendências ({erros.length})</button>
        </> : <p>Agora experimente ler sem ajuda. Na placa <b lang="ru">ВЫХОД ИЗ МЕТРО</b>, procure as duas palavras que você aprendeu.</p>}
        <details><summary>Desvendar ВЫХОД ИЗ МЕТРО</summary><p><span lang="ru">Вы́ход из метро́</span> significa saída do metrô. A palavra <span lang="ru">из</span> indica de onde você sai.</p></details>
        <p><a href="/russo-online#escuta-russo">Treinar pronúncia e escuta →</a></p>
        <p><Link to="/curso/ru/dia/1">Praticar na primeira aula de russo →</Link></p>
        <p><a href="/russo-online#diagnostico-russo">Fazer o diagnóstico de russo</a></p>
        <button className="mat-cir-link" onClick={() => avancar(0, [])}>Jogar desde o começo</button>
      </> : <>
        <div className="mat-cir-som">
          {revelar && <strong lang="ru">{atual.palavra}</strong>}
          <button className="btn btn-primary" onClick={() => ouvir()} aria-busy={!som && voz === 'espera'}>
            {som ? 'Ouvir palavra' : voz === 'tocando' ? 'Parar áudio' : voz === 'espera' ? 'Cancelar áudio' : voz === 'erro' ? 'Tentar ouvir de novo' : 'Ouvir palavra'}
          </button>
          {!revelar && <button className="mat-cir-link" onClick={() => mostrar(true)}>Ver a escrita como pista</button>}
        </div>
        {voz === 'erro' && <p role="alert">O áudio não abriu. Você pode tentar novamente ou seguir pela leitura.</p>}
        {!revelar && !ouviu && <small>Ouça a palavra ou abra a pista para escolher.</small>}
        <h3 id="cir-pergunta">{atual.pergunta}</h3>
        <div className="mat-cir-opcoes" role="group" aria-labelledby="cir-pergunta">
          {atual.escolhas.map((v, i) => <button key={v} disabled={feito || (!revelar && !ouviu)} onClick={() => responder(i)}
            className={feito && i === atual.resposta ? 'correta' : resposta === i ? 'rever' : ''}
            lang={/^[А-ЯЁ]+$/.test(v) ? 'ru' : 'pt-BR'}>
            {feito && i === atual.resposta ? '✓ ' : resposta === i ? '× ' : ''}{v}
          </button>)}
        </div>
        {feito && <div className="mat-cir-retorno" ref={retorno} tabIndex={-1}>
          <b>{resposta === atual.resposta ? pista ? 'Acertou com a pista' : 'Você acertou' : 'Resposta correta · ' + atual.escolhas[atual.resposta]}</b>
          <p>{atual.dica}</p>
          {contrastes[fase] && <details className="mat-cir-pares">
            <summary>{fase === 2 ? 'Ouvir os cinco pares em palavras' : 'Comparar И, Ы e Й'}</summary>
            <div>{contrastes[fase].map(([letra, exemplo]) => <button key={letra}
              onClick={() => ouvir(exemplo)} aria-label={'Ouvir ' + exemplo}
              aria-pressed={som === exemplo && (voz === 'tocando' || voz === 'espera')}>
              <b lang="ru">{letra}</b> <span lang="ru">{exemplo}</span>
            </button>)}</div>
          </details>}
          <button className="btn btn-primary" onClick={() => avancar(pos + 1)}>{pos + 1 === fila.length ? 'Ver resultado' : 'Continuar'}</button>
        </div>}
      </>}
    </div>
  </section>;
}
