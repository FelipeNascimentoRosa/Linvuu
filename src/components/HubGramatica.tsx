import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { getCurso } from '../lib/content';
import { caminhoGuia, tituloCurto, type ItemIndiceGuia } from '../lib/gramaticaGuias';
import { IconeCamadas, IconeCena, IconeFrase, IconeRaio, Chevron } from './Icones';

// Hub /gramatica no desenho do pacote de referência (referencia-nextjs/page.tsx, «Home»): abertura com os números
// tirados do índice publicado, cartões por idioma, os quatro passos de cada guia e um primeiro capítulo por idioma.
// Sem fotos no topo: a referência usa recortes das capas, que viram o maior elemento da primeira tela (LCP).

const TX = {
  'pt-BR': {
    olho: 'Os livros Linvuu, capítulo por capítulo',
    guias: 'guias de gramática', frases: 'frases de ouro com tradução', idiomas: 'idiomas',
    comecar: 'Começar pela gramática de inglês', comecarPara: '/gramatica/en', revisar: 'Revisar as frases de ouro', revisarPara: '/revisao',
    escolha: 'Escolha o idioma', card: (n: number, niv: string) => `${n} guias · ${niv}`, cardSem: 'Tópicos do curso, do A1 ao B1',
    comoT: 'Como cada guia funciona', comoLead: 'A ordem é a dos livros: primeiro o problema que o português cria, depois a regra que já resolve, e só então os detalhes.',
    passos: [
      ['A cena', 'Um diálogo do dia a dia em que o ponto do capítulo já aparece, antes de qualquer termo técnico.'],
      ['Em 30 segundos', 'A regra curta que já funciona na conversa. Com pouco tempo, leia só esta caixa.'],
      ['Por dentro da regra', 'A regra completa, com as tabelas e os casos em que a versão curta não basta.'],
      ['Frases de ouro', 'Frases prontas com tradução, e o erro típico de quem fala português corrigido.'],
    ],
    inicioT: 'Por onde começar', capitulo: (n: number) => `Capítulo ${n}`,
  },
  en: {
    olho: 'The Linvuu books, chapter by chapter',
    guias: 'grammar guides', frases: 'golden phrases with translation', idiomas: 'languages',
    comecar: 'Start with Portuguese grammar', comecarPara: '/gramatica/br', revisar: '', revisarPara: '',
    escolha: 'Choose a language', card: (n: number, niv: string) => `${n} guides · ${niv}`, cardSem: 'Course topics, A1 to B1',
    comoT: 'How each guide works', comoLead: 'The order follows the books: first the problem your own language creates, then the rule that already solves it, and only then the details.',
    passos: [
      ['The scene', 'An everyday dialogue where the chapter point already shows up, before any technical term.'],
      ['In 30 seconds', 'The short rule that already works in conversation. Short on time? Read just this box.'],
      ['Inside the rule', 'The full rule, with tables and the cases where the short version is not enough.'],
      ['Golden phrases', 'Ready-made phrases with a translation, and the typical mistake corrected.'],
    ],
    inicioT: 'Where to start', capitulo: (n: number) => `Chapter ${n}`,
  },
} as const;
const ICONES = [IconeCena, IconeRaio, IconeCamadas, IconeFrase];

export function HubGramatica({ codigo, idiomas, h1, lead }: { codigo: 'pt-BR' | 'en'; idiomas: string[]; h1: string; lead: string }) {
  const x = TX[codigo];
  const [guias, setGuias] = useState<ItemIndiceGuia[]>([]);
  useEffect(() => {
    let viva = true;
    fetch(api('/api/gramatica/guias'), { credentials: 'omit' })
      .then(async (r) => { const t = await r.text(); return r.ok ? JSON.parse(t) : []; })
      .then((j: ItemIndiceGuia[]) => { if (viva && Array.isArray(j)) setGuias(j); })
      .catch(() => { /* sem o índice: o hub segue com os cartões sem contagem */ });
    return () => { viva = false; };
  }, []);
  const doIdioma = (id: string) => guias.filter((g) => g.idioma === id);
  const frases = guias.reduce((n, g) => n + g.frases, 0);
  const comGuias = new Set(guias.map((g) => g.idioma)).size;
  const primeiros = idiomas.map((id) => doIdioma(id)[0]).filter((g): g is ItemIndiceGuia => !!g);
  const niveis = (l: ItemIndiceGuia[]) => [...new Set(l.map((g) => g.nivel))].join(' · ');

  return (
    <>
      <section className="hg-abertura" aria-labelledby="hg-h1">
        <p className="hg-olho">{x.olho}</p>
        <h1 id="hg-h1" className="pagina-h1">{h1}</h1>
        <p className="lead">{lead}</p>
        {guias.length > 0 && (
          <dl className="hg-numeros">
            <div><dt>{x.guias}</dt><dd>{guias.length}</dd></div>
            {frases > 0 && <div><dt>{x.frases}</dt><dd>{frases}</dd></div>}
            {comGuias > 1 && <div><dt>{x.idiomas}</dt><dd>{comGuias}</dd></div>}
          </dl>
        )}
        <p className="hg-acoes">
          <Link className="btn btn-primary" to={x.comecarPara} data-cta="hub_gramatica_comecar">{x.comecar}</Link>
          {x.revisar && <Link className="hg-link" to={x.revisarPara}>{x.revisar}</Link>}
        </p>
      </section>

      <section aria-labelledby="hg-idiomas">
        <h2 id="hg-idiomas" className="pagina-h2">{x.escolha}</h2>
        <ul className="hg-idiomas">
          {idiomas.map((id) => {
            const c = getCurso(id); if (!c) return null;
            const l = doIdioma(id);
            return (
              <li key={id}>
                <Link to={`/gramatica/${id}`}>
                  <span className="hg-faixa" aria-hidden="true">{id.toUpperCase()}</span>
                  <span className="hg-corpo">
                    <strong>{c.nome}</strong>
                    <span>{l.length ? x.card(l.length, niveis(l)) : x.cardSem}</span>
                  </span>
                  <Chevron />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="hg-como" aria-labelledby="hg-como">
        <h2 id="hg-como" className="pagina-h2">{x.comoT}</h2>
        <p>{x.comoLead}</p>
        <ol>
          {x.passos.map(([t, d], i) => { const I = ICONES[i]; return (
            <li key={t}><span className="hg-icone" aria-hidden="true"><I /></span><span><strong>{i + 1}. {t}</strong><span>{d}</span></span></li>
          ); })}
        </ol>
      </section>

      {primeiros.length > 0 && (
        <section aria-labelledby="hg-inicio">
          <h2 id="hg-inicio" className="pagina-h2">{x.inicioT}</h2>
          <ul className="hg-destaques">
            {primeiros.map((g) => (
              <li key={g.idioma}>
                <Link to={caminhoGuia(g.idioma, g.slug)}>
                  <span className="hg-meta"><span className="gg-nivel">{g.nivel}</span>{getCurso(g.idioma)?.nome} · {x.capitulo(g.num)}</span>
                  <strong>{tituloCurto(g.titulo)}</strong>
                  <span className="hg-desc">{g.descricao}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
