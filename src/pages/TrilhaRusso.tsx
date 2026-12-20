import { useEffect, useRef, useState } from 'react';
import { useUsuarioOpcional } from '../lib/AuthContext';
import { hashTexto, parar } from '../lib/audio';
import { trilhaRu } from '../lib/trilhaRusso';
import { avancarTrilha, chaveTrilha, concluirEtapa, iniciarEtapa, restaurarTrilha, type Jornada } from '../lib/rotaRusso';

const conquistas = ['Ler palavras em cirílico', 'Reconhecer o gênero', 'Combinar nome e adjetivo', 'Conjugar no presente',
  'Dizer com quem ou com quê', 'Localizar e falar sobre algo', 'Passar do singular ao plural', 'Falar de companhia no plural',
  'Escolher a preposição', 'Distinguir objeto e destino', 'Indicar quem recebe', 'Expressar ausência, posse e origem'];

const numero = (n: number) => String(n).padStart(2, '0');
function Exemplo({ som, sentido }: { som: string; sentido: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [estado, mudar] = useState<'livre' | 'espera' | 'tocando' | 'erro'>('livre');
  const ativo = estado === 'espera' || estado === 'tocando';
  useEffect(() => {
    const audio = ref.current;
    return () => { audio?.pause(); };
  }, []);
  function tocar() {
    const el = ref.current;
    if (!el) return;
    if (ativo) { el.pause(); mudar('livre'); return; }
    parar();
    if (estado === 'erro') el.load();
    el.currentTime = 0;
    mudar('espera');
    void el.play().catch(e => { if (e.name !== 'AbortError') mudar('erro'); });
  }
  return <div className="tr-voz">
    <audio ref={ref} preload="none" src={'/audio/v2/ru/' + hashTexto(som) + '.mp3'}
      onPlaying={() => mudar('tocando')} onEnded={() => mudar('livre')} onError={() => mudar('erro')} />
    <div><strong lang="ru">{som}</strong><span>{sentido}</span></div>
    <button type="button" onClick={tocar} aria-busy={estado === 'espera'}>
      {ativo ? 'Parar áudio' : estado === 'erro' ? 'Tentar de novo' : 'Ouvir exemplo'}
    </button>
    {estado === 'erro' && <small role="alert">Áudio indisponível. Continue pela leitura ou tente novamente.</small>}
  </div>;
}

function Percurso({ chave }: { chave: string }) {
  const [j, atualizar] = useState(() => iniciarEtapa());
  const [local, disco] = useState(true);
  const [resposta, responder] = useState<string>();
  const [modelo, mostrar] = useState(false);
  const [final, fechar] = useState(false);
  const [volta, girar] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const nota = useRef<HTMLDivElement>(null);
  const mapa = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    try {
      const salvo = restaurarTrilha(localStorage.getItem(chave));
      atualizar(salvo);
      fechar(!salvo.fila.length && salvo.etapa < salvo.completas);
    } catch { disco(false); }
  }, [chave]);
  const p = trilhaRu[j.etapa];
  const indice = j.fila[0];
  const q = p.desafios[indice];
  const ultima = j.etapa === trilhaRu.length - 1;
  const certo = resposta === q?.certa;
  const pronto = j.completas === trilhaRu.length;
  const total = p.desafios.length;
  const pos = (indice + j.etapa + volta + 1) % 3;
  const opcoes = q ? [...q.alternativas.slice(pos), ...q.alternativas.slice(0, pos)] : [];
  function gravar(proximo: Jornada, fim = false) {
    atualizar(proximo);
    fechar(fim);
    mostrar(false);
    responder(undefined);
    if (mapa.current) mapa.current.open = false;
    try { localStorage.setItem(chave, JSON.stringify(proximo)); disco(true); } catch { disco(false); }
    requestAnimationFrame(() => titulo.current?.focus());
  }
  function ir(i: number) { gravar(iniciarEtapa(i, j.completas)); }
  const guia = '/gramatica/ru/' + p.guia;
  const recurso = j.etapa === 0 ? ['/materiais-gratuitos/alfabeto-russo#ler-cirilico', 'Jogar com as letras'] :
    j.etapa < 4 ? ['/russo-online#escuta-russo', 'Treinar a escuta'] : ['/russo-online#casos-russos', 'Praticar no simulador dos seis casos'];
  return <section className="tr-ru" id="trilha-russo" aria-labelledby="tr-titulo">
    <header>
      <div className="tr-linha"><b>Russo passo a passo</b><span>{j.completas} de 12 etapas concluídas</span></div>
      <div className="tr-marcas" aria-hidden="true">{trilhaRu.map((x, i) => <span key={x.titulo} className={i < j.completas ? 'feita' : i === j.etapa ? 'atual' : ''}/>)}</div>
      <h2 id="tr-titulo" ref={titulo} tabIndex={-1}>{numero(j.etapa + 1)} · {p.titulo}</h2>
      <details ref={mapa}><summary>Ver as 12 etapas</summary>
        <ol>{trilhaRu.map((x, i) => <li key={x.titulo} aria-current={i === j.etapa ? 'step' : undefined}>
          {i < j.completas ? '✓ ' : ''}{x.titulo}{i === j.etapa ? ' · aqui' : ''}
        </li>)}</ol>
      </details>
    </header>
    <div className="tr-miolo">
      {!local && <p role="status">O navegador bloqueou o salvamento. Você pode praticar até sair da página.</p>}
      <Exemplo key={j.etapa} som={p.som} sentido={p.sentido} />
      <p>{p.regra}</p>
      <div className="tr-referencias">
        <a href={p.cap <= 2 ? '/livros/ru/capitulo/' + p.cap : guia}>{p.cap <= 2 ? 'Ler no livro' : 'Ler o guia do livro'} · cap. {p.cap}, p. {p.pagina}</a>
        <a href={recurso[0]}>{recurso[1]} →</a>
      </div>
      {q ? <>
        <small>{j.rever.includes(indice) ? 'Tente novamente' : 'Sua vez'} · {total - j.fila.length} de {total} resolvidos</small>
        <h3 id="tr-pergunta">{q.pergunta}</h3>
        <div className="tr-opcoes" role="group" aria-labelledby="tr-pergunta">
          {opcoes.map(op => <button key={op} lang="ru" disabled={!!resposta}
            className={resposta && op === q.certa ? 'tr-sim' : resposta === op ? 'tr-nao' : ''}
            onClick={() => { responder(op); requestAnimationFrame(() => nota.current?.focus()); }}>
            {resposta && op === q.certa ? '✓ ' : resposta === op ? '× ' : ''}{op}
          </button>)}
        </div>
        {resposta && <div ref={nota} tabIndex={-1} className="tr-nota">
          <b>{certo ? 'Você acertou' : 'Vamos retomar esta questão'} · <span lang="ru">{q.certa}</span></b>
          <p>{q.porque}</p>
          <button className="btn btn-primary" onClick={() => {
            if (!certo) girar(v => v + 1);
            gravar(avancarTrilha(j, certo));
          }}>{j.fila.length > 1 ? 'Continuar' : certo ? 'Praticar em voz alta' : 'Tentar novamente'}</button>
        </div>}
      </> : final ? <>
        <h3>{ultima ? 'Você concluiu as 12 etapas' : 'Etapa concluída'}</h3>
        <p>{total} desafios resolvidos. {j.rever.length ? 'Você retomou ' + j.rever.length + ' antes de concluir.' : 'Todos na primeira tentativa.'}</p>
        <p className="tr-conquista">✓ {conquistas[j.etapa]}</p>
        {j.rever.length > 0 && <details><summary>Relembrar o que corrigi</summary>
          {j.rever.map(i => <p key={i}><b>{p.desafios[i].pergunta}</b><br/>{p.desafios[i].porque}</p>)}
        </details>}
        {!ultima && <button className="btn btn-primary" onClick={() => ir(j.etapa + 1)}>Avançar · {trilhaRu[j.etapa + 1].titulo}</button>}
        {ultima && <p><a className="btn btn-primary" href="/russo-online#casos-russos">Misturar os seis casos</a></p>}
        <details><summary>Praticar novamente</summary>
          {trilhaRu.slice(0, j.completas).map((x, i) => <button className="tr-repetir" key={x.titulo} onClick={() => ir(i)}>{x.titulo}</button>)}
          {!pronto && j.etapa + 1 < j.completas && <button className="tr-repetir" onClick={() => ir(j.completas)}>Retomar a próxima etapa</button>}
        </details>
      </> : <>
        <h3>Agora, sem olhar o modelo</h3>
        <p>{p.falar}</p>
        {!modelo ? <button className="btn btn-primary" onClick={() => mostrar(true)}>Conferir o modelo</button> :
          <div aria-live="polite"><p className="tr-modelo" lang="ru">{p.modelo}</p>
            <p>Compare em voz alta. O treino de fala não recebe nota.</p>
            <button className="btn btn-primary" onClick={() => gravar(concluirEtapa(j), true)}>Concluir etapa</button>
            <button className="tr-repetir" onClick={() => mostrar(false)}>Esconder e tentar de memória</button>
          </div>}
      </>}
      <small className="tr-rodape">{local ? 'O progresso desta trilha fica neste navegador.' : 'Progresso temporário.'} As aulas do curso continuam disponíveis abaixo.</small>
    </div>
  </section>;
}

export default function TrilhaRusso() {
  const chave = chaveTrilha(useUsuarioOpcional()?.uid);
  return <Percurso key={chave} chave={chave}/>;
}
