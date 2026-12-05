import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { caminhoGuia, TEXTOS_GUIA, tituloCurto, type ItemIndiceGuia } from '../lib/gramaticaGuias';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';

/** Termos da busca (já sem acento e em minúsculas) que os livros escrevem de outro jeito: [o que a pessoa digita, como o livro diz]. */
const SINONIMOS: [string, string][] = [
  ['falsos cognatos', 'falsos amigos'], ['falso cognato', 'falsos amigos'], ['cognatos', 'falsos amigos'], ['false friends', 'falsos amigos'],
];

/** Lista os guias de gramática (um por capítulo dos livros) de um idioma. Português no .com.br, inglês (curso `br`) no .com; onde não há, não mostra nada. */
export function GuiasDoIdioma({ idioma, nome }: { idioma: string; nome: string }) {
  const [lista, setLista] = useState<ItemIndiceGuia[]>([]);
  useEffect(() => {
    let viva = true;
    setLista([]);
    fetch(api(`/api/gramatica/${idioma}/indice`), { credentials: 'omit' })
      // Sempre lê o corpo (inclusive no 404): sem isso o navegador considera o pedido em andamento e a página nunca fica «idle» (o prerender estoura o tempo).
      .then(async (r) => { const texto = await r.text(); return r.ok ? JSON.parse(texto) : []; })
      .then((j: ItemIndiceGuia[]) => { if (viva && Array.isArray(j)) setLista(j); })
      .catch(() => { /* sem guias neste domínio: a página segue sem a lista */ });
    return () => { viva = false; };
  }, [idioma]);
  const [q, setQ] = useState('');
  if (!lista.length) return null;
  const T = TEXTOS_GUIA[idioma === 'br' ? 'en' : 'pt-BR'];
  const en = idioma === 'br';
  // Busca sem acento nem caixa, no título e na descrição (referencia-nextjs/hub-client.tsx).
  const sem = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const termo = sem(q.trim());
  // Sinônimos (04/12/2026): quem busca «falsos cognatos» procura o guia que os livros chamam de «falsos amigos».
  const termos = [termo, ...SINONIMOS.filter(([de]) => termo.includes(de)).map(([de, para]) => termo.replace(de, para))];
  const filtrada = termo ? lista.filter((x) => { const alvo = sem(`${x.titulo} ${x.descricao}`); return termos.some((t) => alvo.includes(t)); }) : lista;
  return (
    <nav className="gram-duvidas" aria-labelledby="gram-guias-t">
      <h2 id="gram-guias-t" className="pagina-h2">{T.guiasT}</h2>
      <p>{T.guiasTxt(lista.length, nome)}</p>
      {idioma !== 'br' && lista.some((x) => x.frases > 0) && (
        <p>
          <Link className="btn btn-primary" to={caminhoFrases(idioma)} data-cta="hub_frases">{X.hubTreinar(lista.reduce((n, x) => n + x.frases, 0))}</Link>
          <br /><small>{X.hubTreinarAjuda}</small>
        </p>
      )}
      <label className="gh-busca">
        <span className="sr-only">{en ? 'Search the guides' : 'Buscar nos guias'}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={en ? 'Search a topic' : 'Buscar um tópico (ex.: passado, artigos, casos)'} />
      </label>
      <p className="resultado" aria-live="polite">{termo ? (en ? `${filtrada.length} of ${lista.length} guides` : `${filtrada.length} de ${lista.length} guias`) : ''}</p>
      {[...new Set(filtrada.map((x) => x.nivel))].map((nivel) => {
        const doNivel = filtrada.filter((x) => x.nivel === nivel);
        return (
          <section key={nivel} className="gh-nivel" aria-labelledby={`gh-${nivel}`}>
            <h3 id={`gh-${nivel}`} className="gh-nivel-t">{T.nivel} {nivel}<span>{doNivel.length}</span></h3>
            <ul className="gh-lista">
              {doNivel.map((x) => (
                <li key={x.slug}>
                  <Link to={caminhoGuia(x.idioma, x.slug)}>
                    <span className="gg-num" aria-hidden="true">{x.num}</span>
                    <span className="gh-texto"><span className="gh-titulo">{tituloCurto(x.titulo)}</span><span className="gh-desc">{x.descricao}</span>{x.frases > 0 && <span className="gh-meta">{en ? `${x.frases} golden phrases` : `${x.frases} frases de ouro`}</span>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}
