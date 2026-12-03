import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { caminhoGuia, TEXTOS_GUIA, type ItemIndiceGuia } from '../lib/gramaticaGuias';

/** Lista os guias de gramática (um por capítulo dos livros) de um idioma. Português no .com.br, inglês (curso `br`) no .com; onde não há, não mostra nada. */
export function GuiasDoIdioma({ idioma, nome }: { idioma: string; nome: string }) {
  const [lista, setLista] = useState<ItemIndiceGuia[]>([]);
  useEffect(() => {
    let viva = true;
    setLista([]);
    fetch(api(`/api/gramatica/${idioma}/indice`), { credentials: 'omit' })
      .then((r) => (r.ok ? r.json() : []))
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
      <ul>{lista.map((x) => <li key={x.slug}><Link to={caminhoGuia(x.idioma, x.slug)}>{x.titulo}</Link></li>)}</ul>
    </nav>
  );
}
