import { useEffect, useRef, useState } from 'react';
import { GravadorVoz } from '../components/GravadorVoz';
import { treino, temas, type Escuta } from '../lib/escutaRusso';

function Faixa({ indice, avancar, ultima }: { indice: number; avancar: (r: Escuta) => void; ultima: boolean }) {
  const x = treino[indice];
  const player = useRef<HTMLAudioElement>(null);
  const retorno = useRef<HTMLDivElement>(null);
  const [ouviu, ouvir] = useState(false);
  const [som, estado] = useState<'livre' | 'abrindo' | 'tocando' | 'erro'>('livre');
  const [aberto, abrir] = useState(false);
  const [ocupado, gravando] = useState(false);
  const [escolha, marcar] = useState<number>();
  const feito = escolha !== undefined;
  const resultado = escolha === -1 ? 'texto' : escolha === x.correta ? 'ouvi' : 'rever';
  const ativo = som === 'abrindo' || som === 'tocando';
  useEffect(() => {
    const el = player.current;
    return () => { el?.pause(); };
  }, []);
  function tocar(taxa: number) {
    const el = player.current;
    if (!el || ocupado) return;
    if (ativo) { el.pause(); estado('livre'); return; }
    if (som === 'erro') el.load();
    el.currentTime = 0;
    el.playbackRate = taxa;
    estado('abrindo');
    void el.play().catch(e => { if (e.name !== 'AbortError') estado('erro'); });
  }
  function responder(i: number) {
    player.current?.pause();
    estado('livre');
    marcar(i);
    requestAnimationFrame(() => retorno.current?.focus());
  }
  return <>
    <audio ref={player} src={x.audio} preload="none" onPlaying={() => { estado('tocando'); ouvir(true); }}
      onEnded={() => estado('livre')} onError={() => estado('erro')} />
    <h3>{x.pergunta}</h3>
    <div className="ru-ouvir">
      <button className="btn btn-primary" disabled={ocupado} onClick={() => tocar(1)}>
        {ativo ? 'Parar áudio' : som === 'erro' ? 'Tentar novamente' : ouviu ? 'Ouvir de novo' : 'Ouvir em russo'}
      </button>
      <button className="ru-link" disabled={ativo || ocupado} onClick={() => tocar(0.75)}>Ouvir devagar · 0,75×</button>
    </div>
    {som === 'erro' && <p role="alert">O áudio não abriu. Tente novamente ou consulte o texto.</p>}
    {!feito ? <>
      {ouviu && <div className="ru-escolha">{x.opcoes.map((op, i) =>
        <button key={op} lang={/^[А-Яа-яЁё]/.test(op) ? 'ru' : 'pt-BR'} onClick={() => responder(i)}>{op}</button>)}</div>}
      <button className="ru-link" onClick={() => responder(-1)}>Ver texto sem pontuar</button>
    </> : <div className="ru-retorno" tabIndex={-1} ref={retorno}>
      <strong>{resultado === 'ouvi' ? 'Você acertou' : resultado === 'texto' ? 'Leitura com apoio' : 'Para revisar'} · {x.opcoes[x.correta]}</strong>
      {resultado === 'rever' && <p>Você marcou “{x.opcoes[escolha]}”.</p>}
      <p lang="ru">{x.texto}</p>
      <p>{x.sentido}</p>
      <p>{x.pratica}</p>
      <details onToggle={ev => { abrir(ev.currentTarget.open); if (!ev.currentTarget.open) gravando(false); }}>
        <summary>Comparar minha voz</summary>
        <p>Escute o modelo, grave até 20 segundos e compare. Só você avalia a fala. O áudio fica neste aparelho e é descartado ao fechar ou avançar.</p>
        <div onClickCapture={() => { player.current?.pause(); estado('livre'); }}>
          {aberto && (typeof MediaRecorder !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'
            ? <GravadorVoz idioma="ru" aoUsar={gravando} />
            : <p>Este navegador não oferece gravação. Repita em voz alta e ouça o modelo outra vez.</p>)}
        </div>
      </details>
      <button className="btn btn-primary" onClick={() => avancar(resultado)}>{ultima ? 'Ver meu resultado' : 'Próximo áudio'}</button>
    </div>}
  </>;
}

export default function EscutaRusso() {
  const titulo = useRef<HTMLHeadingElement>(null);
  const [fila, iniciar] = useState<number[]>([]);
  const [historico, salvar] = useState<Escuta[]>([]);
  const n = historico.length;
  const fim = n > 0 && n === fila.length;
  const atual = treino[fila[n]];
  const rever = fila.filter((_, i) => historico[i] !== 'ouvi');
  function focar() { requestAnimationFrame(() => titulo.current?.focus()); }
  function abrir(ids: number[]) { iniciar(ids); salvar([]); focar(); }
  return <section className="ru-diag ru-lab" id="escuta-russo" aria-labelledby="ru-lab-titulo">
    <small>Laboratório de pronúncia e escuta{atual && ' · ' + (n + 1) + ' de ' + fila.length}</small>
    <h2 id="ru-lab-titulo" ref={titulo} tabIndex={-1}>{atual ? temas[atual.tema] : fim ? 'Seu resultado de escuta' : 'O que você entende sem ler?'}</h2>
    {!fila.length && <>
      <p>Ouça primeiro. Depois confira o russo e a tradução, repita em voz alta e compare com a sua voz. Microfone opcional.</p>
      <button className="btn btn-primary" onClick={() => abrir(treino.map((_, i) => i))}>Começar os 12 desafios</button>
      <details><summary>Escolher um treino de 3 áudios</summary>
        <div className="ru-escolha">{temas.map((t, i) => <button key={t} onClick={() => abrir(treino.flatMap((x, k) => x.tema === i ? [k] : []))}>{t}</button>)}</div>
      </details>
    </>}
    {atual && <>
      <progress aria-label="Áudios concluídos" max={fila.length} value={n} />
      <Faixa key={fila[n]} indice={fila[n]} ultima={n + 1 === fila.length}
        avancar={r => { salvar([...historico, r]); focar(); }}/>
    </>}
    {fim && <>
      <p>{n - rever.length} de {n} acertos de escuta · {historico.filter(r => r === 'texto').length} com texto. Sua pronúncia não recebe nota.</p>
      {temas.map((t, k) => {
        const ids = fila.filter(i => treino[i].tema === k);
        return ids.length > 0 && <p className="ru-faixa" key={t}><b>{t}</b>{ids.filter(i => !rever.includes(i)).length} de {ids.length}</p>;
      })}
      {rever.length > 0 ? <button className="btn btn-primary" onClick={() => abrir(rever)}>Repetir erros e leituras ({rever.length})</button> :
        <p>{[
          'Agora diga as três palavras de memória. Bata uma palma só na sílaba forte de cada uma.',
          'Repita сын, мясо e люди. Compare a posição da língua no início de cada palavra.',
          'Repita хлеб, друг e выход. Termine nos sons P, K e T, sem acrescentar uma vogal.',
          'Agora diga seu nome e pergunte como a outra pessoa está, sem consultar o texto.',
        ][treino[fila[n - 1]].tema]}</p>}
      <p><a href="/curso/ru/dia/5">Continuar na aula 2 · Olá, mundo!</a></p>
      <button className="ru-link" onClick={() => abrir([])}>Escolher outro treino</button>
    </>}
  </section>;
}
