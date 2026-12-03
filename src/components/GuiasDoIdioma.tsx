import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { caminhoGuia, TEXTOS_GUIA, tituloCurto, type ItemIndiceGuia } from '../lib/gramaticaGuias';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';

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
  if (!lista.length) return null;
  const T = TEXTOS_GUIA[idioma === 'br' ? 'en' : 'pt-BR'];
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
      {[...new Set(lista.map((x) => x.nivel))].map((nivel) => {
        const doNivel = lista.filter((x) => x.nivel === nivel);
        return (
          <section key={nivel} className="gh-nivel" aria-labelledby={`gh-${nivel}`}>
            <h3 id={`gh-${nivel}`} className="gh-nivel-t">{T.nivel} {nivel}<span>{doNivel.length}</span></h3>
            <ul className="gh-lista">
              {doNivel.map((x) => (
                <li key={x.slug}>
                  <Link to={caminhoGuia(x.idioma, x.slug)}>
                    <span className="gg-num" aria-hidden="true">{x.num}</span>
                    <span className="gh-texto"><span className="gh-titulo">{tituloCurto(x.titulo)}</span><span className="gh-desc">{x.descricao}</span></span>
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
