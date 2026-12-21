import { guiasRu } from '../lib/guiasRu';
import { useEffect, useRef, useState } from 'react';
import { bibliotecaRu, buscarRu, capitulosRu, destinosRu, temasRu } from '../lib/bibliotecaRu';
import './BibliotecaRu.css';

export function BibliotecaRu() {
  const [busca, filtrar] = useState('');
  const [tocando, marcar] = useState('');
  const [erro, falhou] = useState('');
  const player = useRef<HTMLAudioElement | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const resultados = buscarRu(busca);
  const ativa = !!busca.trim();

  useEffect(() => {
    let frame = 0;
    function abrir() {
      const id = location.hash.slice(1);
      if (!id.startsWith('duvida-ru-')) return;
      filtrar('');
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const item = document.getElementById(id);
        if (!(item instanceof HTMLDetailsElement)) return;
        const grupo = item.parentElement?.closest('details');
        if (grupo) grupo.open = true;
        item.open = true;
        item.scrollIntoView();
      });
    }
    abrir();
    window.addEventListener('hashchange', abrir);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', abrir);
      player.current?.pause();
      player.current = null;
    };
  }, []);

  function parar() {
    player.current?.pause();
    player.current = null;
    marcar('');
    falhou('');
  }
  function ouvir(id:string, url:string) {
    parar();
    if (id === tocando) return;
    const som = new Audio(url);
    player.current = som;
    marcar(id);
    som.onended = () => { if (player.current === som) parar(); };
    som.play().catch(() => {
      if (player.current === som) { parar(); falhou(id); }
    });
  }
  function mudar(valor:string) {
    parar();
    filtrar(valor);
    campo.current?.focus();
  }

  return <section id="biblioteca-russo" className="bibru" aria-labelledby="bibru-titulo">
    <header>
      <small>Biblioteca gratuita · {bibliotecaRu.length} perguntas</small>
      <h2 id="bibru-titulo">Onde você travou no russo?</h2>
      <label htmlFor="bibru-busca">Busque em português ou em russo. Ouça o exemplo e tente responder.</label>
      <div><input id="bibru-busca" ref={campo} type="search" value={busca} placeholder="Ex. dativo, conjugação, идти" onChange={e=>mudar(e.target.value)}/>
      {busca && <button type="button" onClick={()=>mudar('')}>Limpar</button>}</div>
      {['Depois do alfabeto','Ы','Verbo ser','Casos','Movimento'].map(t=><button type="button" key={t} onClick={()=>mudar(t)}>{t}</button>)}
    </header>
    {!ativa && <details className="bibru-grupo" id="guias-russo" open>
      <summary>Guias com exercícios <span>{guiasRu.length}</span></summary>
      <ul>{guiasRu.map(g=><li key={g.slug}><a href={'/gramatica/ru/'+g.slug}>{g.titulo}</a></li>)}</ul>
    </details>}
    <div role="status">{ativa && (resultados.length ? resultados.length === 1 ? '1 pergunta encontrada' : resultados.length + ' perguntas encontradas' : 'Nenhum resultado. Tente uma palavra, como “alfabeto” ou “idade”.')}</div>
    {temasRu.map((tema,i)=>{
      const itens = resultados.filter(q=>q.tema===i);
      return itens.length ? <details key={i+'-'+busca} open={ativa} className="bibru-grupo">
        <summary>{tema} <span>{itens.length}</span></summary>
        {itens.map(q=>{
          const cap = capitulosRu[q.cap-1];
          const [url,acao] = destinosRu[q.destino];
          return <details className="bibru-item" key={q.id} id={'duvida-ru-'+q.id}>
            <summary>{q.titulo}</summary>
            <p>{q.resposta}</p>
            <div className="bibru-som">
              <b lang="ru">{q.exemplo}</b>
              <div>{q.traducao}</div>
              <button type="button" onClick={()=>ouvir(q.id,q.audio)}>{tocando===q.id?'■ Parar':'▶ Ouvir exemplo'}</button>
              {erro===q.id && <span role="alert">Não foi possível tocar. Tente de novo ou pratique pela leitura.</span>}
            </div>
            <p><strong>Sua vez. </strong>{q.tarefa}</p>
            <details><summary>Conferir resposta</summary><p>{q.solucao}</p></details>
            <p>Livro Linvuu · cap. {q.cap}, a partir da p. {cap.pagina}<br/>
              <a href={'/gramatica/ru/'+cap.slug}>{cap.titulo}</a></p>
            <footer><a href={url}>{acao} →</a><a href={'#duvida-ru-'+q.id}>Link desta pergunta</a></footer>
          </details>;
        })}
      </details> : null;
    })}
  </section>;
}
