import {IntentLibrary} from '../components/IntentLibrary';
import { fotoWebp } from '../lib/fotoWebp';
import { useEffect, useState } from 'react';
import { altDaFoto } from "../lib/fotosIdiomas";
import { LOCALE } from "../i18n";
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { getCurso } from '../lib/content';
import { caminhoGuia, tituloCurto, type ItemIndiceGuia } from '../lib/gramaticaGuias';
import { vitrineDo } from '../config/oferta-publica';
import { caminhoGlossario, TEXTOS_GLOSSARIO, type ItemIndiceGlossario } from '../lib/glossario';
import { IconeCamadas, IconeCena, IconeFrase, IconeRaio, Chevron } from './Icones';

// Hub /gramatica no desenho do pacote de referência (referencia-nextjs/page.tsx, «Home»): abertura com foto e os números
// tirados do índice publicado, cartões por idioma com foto e saudação, o tripé imersão · gramática · repetição, os quatro
// passos de cada guia, um primeiro capítulo por idioma e a lista completa dos guias (links rastreáveis no HTML do prerender).
// Fotos e saudações vêm do pacote (public/idiomas, gramatica.ts → LANGS). A foto do topo tem alt descritivo (src/lib/fotosIdiomas.ts) e tem
// largura e altura declaradas; as dos cartões carregam com loading="lazy" (ficam abaixo da primeira tela no celular).

/** Saudação de cada idioma, copiada de referencia-nextjs/gramatica.ts (LANGS). */
const SAUDACAO: Record<string, string> = { en: 'Hello', es: 'Hola', fr: 'Bonjour', it: 'Ciao', de: 'Hallo', ru: 'Привет', br: 'Olá' };
const LANG_SAUDACAO: Record<string, string> = { br: 'pt-BR' };

const TX = {
  'pt-BR': {
    olho: 'Os livros Linvuu, capítulo por capítulo',
    guias: 'guias de gramática', frases: 'frases de ouro com tradução', idiomas: 'idiomas',
    comecar: 'Começar pela gramática de inglês', comecarPara: '/gramatica/en', revisar: 'Revisar as frases de ouro', revisarPara: '/revisao',
    gratisPara: '/curso/en/dia/1',
    escolha: 'Escolha o idioma', card: (n: number, niv: string) => `${n} guias · ${niv}`, cardSem: 'Tópicos do curso, do A1 ao B1',
    cardRodape: 'Gramática explicada em português',
    pilaresT: 'Imersão, gramática e repetição',
    pilaresLead: 'Cada guia junta as três coisas que fazem uma regra virar fala: ver a língua em uso, entender a regra a partir do português e rever as frases até elas voltarem sozinhas.',
    pilares: [
      ['Imersão', 'Cada guia abre com uma cena do dia a dia na língua que você estuda, com a tradução ao lado. Você vê a regra funcionando antes de ler qualquer termo técnico.', '', ''],
      ['Gramática', 'A regra em 30 segundos e depois por dentro, explicada em português e a partir do erro que o português provoca, com tabelas e o erro típico corrigido.', '', ''],
      ['Repetição', 'As frases de ouro de cada guia viram cartões de revisão espaçada (FSRS) que voltam no dia certo. O progresso fica só no seu aparelho.', '/revisao', 'Abrir a revisão'],
    ],
    comoT: 'Como cada guia funciona', comoLead: 'A ordem é a dos livros: primeiro o problema que o português cria, depois a regra que já resolve, e só então os detalhes.',
    passos: [
      ['A cena', 'Um diálogo do dia a dia em que o ponto do capítulo já aparece, antes de qualquer termo técnico.'],
      ['Em 30 segundos', 'A regra curta que já funciona na conversa. Com pouco tempo, leia só esta caixa.'],
      ['Por dentro da regra', 'A regra completa, com as tabelas e os casos em que a versão curta não basta.'],
      ['Frases de ouro', 'Frases prontas com tradução, e o erro típico de quem fala português corrigido.'],
    ],
    inicioT: 'Por onde começar', capitulo: (n: number) => `Capítulo ${n}`,
    todosT: 'Todos os guias', todosLead: 'A lista completa, na ordem dos livros. Abra um idioma para ver os capítulos.',
    todosIdioma: (nome: string, n: number) => `${nome}: ${n} guias`, nivel: (n: string) => `Nível ${n}`,
  },
  en: {
    olho: 'The Linvuu books, chapter by chapter',
    guias: 'grammar guides', frases: 'golden phrases with translation', idiomas: 'languages',
    comecar: 'Start with Portuguese grammar', comecarPara: '/gramatica/br', revisar: '', revisarPara: '',
    gratisPara: '/curso/br/dia/1',
    escolha: 'Choose a language', card: (n: number, niv: string) => `${n} guides · ${niv}`, cardSem: 'Course topics, A1 to B1',
    cardRodape: 'Grammar explained in English',
    pilaresT: '', pilaresLead: '', pilares: [] as unknown as readonly (readonly [string, string, string, string])[],
    comoT: 'How each guide works', comoLead: 'The order follows the books: first the problem your own language creates, then the rule that already solves it, and only then the details.',
    passos: [
      ['The scene', 'An everyday dialogue where the chapter point already shows up, before any technical term.'],
      ['In 30 seconds', 'The short rule that already works in conversation. Short on time? Read just this box.'],
      ['Inside the rule', 'The full rule, with tables and the cases where the short version is not enough.'],
      ['Golden phrases', 'Ready-made phrases with a translation, and the typical mistake corrected.'],
    ],
    inicioT: 'Where to start', capitulo: (n: number) => `Chapter ${n}`,
    todosT: 'All guides', todosLead: 'The full list, in the order of the books.',
    todosIdioma: (nome: string, n: number) => `${nome}: ${n} guides`, nivel: (n: string) => `Level ${n}`,
  },
} as const;
const ICONES = [IconeCena, IconeRaio, IconeCamadas, IconeFrase];
const ICONES_PILAR = [IconeCena, IconeCamadas, IconeFrase];

// Cache dos índices (04/12/2026): main.tsx chama precarregarDadosHub() antes de montar o React em /gramatica, e o hub desenha
// os números e as listas de primeira, iguais ao HTML pré-renderizado (antes o bloco sumia por um instante: CLS).
const cacheHub: { guias?: ItemIndiceGuia[]; glossarios?: ItemIndiceGlossario[] } = {};
const buscarLista = <T,>(caminho: string): Promise<T[]> => fetch(api(caminho), { credentials: 'omit' }).then(async (r) => { const t = await r.text(); const j = r.ok ? JSON.parse(t) : []; return Array.isArray(j) ? j : []; });
export const precarregarDadosHub = () => Promise.all([
  buscarLista<ItemIndiceGuia>('/api/gramatica/guias').then((j) => { cacheHub.guias = j; }),
  buscarLista<ItemIndiceGlossario>('/api/glossario').then((j) => { cacheHub.glossarios = j; }),
]).catch(() => undefined);

export function HubGramatica({ codigo, idiomas, h1, lead }: { codigo: 'pt-BR' | 'en'; idiomas: string[]; h1: string; lead: string }) {
  const x = TX[codigo];
  const v = vitrineDo(codigo);
  const [guias, setGuias] = useState<ItemIndiceGuia[]>(() => cacheHub.guias ?? []);
  useEffect(() => {
    let viva = true;
    if (cacheHub.guias) return;
    fetch(api('/api/gramatica/guias'), { credentials: 'omit' })
      .then(async (r) => { const t = await r.text(); return r.ok ? JSON.parse(t) : []; })
      .then((j: ItemIndiceGuia[]) => { if (viva && Array.isArray(j)) setGuias(j); })
      .catch(() => { /* sem o índice: o hub segue com os cartões sem contagem */ });
    return () => { viva = false; };
  }, []);
  // Glossários já revisados (trava G12): a lista vem vazia enquanto nenhum idioma tiver revisão, e então não aparece link nenhum.
  const [glossarios, setGlossarios] = useState<ItemIndiceGlossario[]>(() => cacheHub.glossarios ?? []);
  useEffect(() => {
    let viva = true;
    if (cacheHub.glossarios) return;
    fetch(api('/api/glossario'), { credentials: 'omit' })
      .then(async (r) => { const t = await r.text(); return r.ok ? JSON.parse(t) : []; })
      .then((j: ItemIndiceGlossario[]) => { if (viva && Array.isArray(j)) setGlossarios(j); })
      .catch(() => { /* sem glossário publicado: a seção não aparece */ });
    return () => { viva = false; };
  }, []);
  const G = TEXTOS_GLOSSARIO[codigo];
  const doIdioma = (id: string) => guias.filter((g) => g.idioma === id);
  const frases = guias.reduce((n, g) => n + g.frases, 0);
  const comGuias = new Set(guias.map((g) => g.idioma)).size;
  const primeiros = idiomas.map((id) => doIdioma(id)[0]).filter((g): g is ItemIndiceGuia => !!g);
  const niveis = (l: ItemIndiceGuia[]) => [...new Set(l.map((g) => g.nivel))];

  return (
    <>
      <section className="hg-abertura hg-com-foto" aria-labelledby="hg-h1">
        <picture style={{display:"contents"}}><source type="image/webp" srcSet={fotoWebp("uk-towerbridge")} /><img className="hg-foto" src="/idiomas/uk-towerbridge.jpg" alt={altDaFoto("uk-towerbridge", LOCALE.codigo === "en")} width={1200} height={520} fetchPriority="high" decoding="async" /></picture>
        <div className="hg-abertura-texto">
          <h1 id="hg-h1" className="pagina-h1">{h1}</h1>
          <p className="lead">{lead}</p>
          {guias.length > 0 && (
            <dl className="hg-numeros">
              <div><dt>{x.guias}</dt><dd>{guias.length}</dd></div>
              {frases > 0 && <div><dt>{x.frases}</dt><dd>{frases}</dd></div>}
              {comGuias > 1 && <div><dt>{x.idiomas}</dt><dd>{comGuias}</dd></div>}
            </dl>
          )}
          <p className="hg-acoes">{codigo==='en' && <a className="hg-link" href="#intent-library">Find a rule by question ↓</a>}
            <Link className="btn btn-primary" to={x.comecarPara} data-cta="hub_gramatica_comecar">{x.comecar}</Link>
            <Link className="hg-link" to={x.gratisPara} data-cta="hub_gramatica_gratis">{v.cta}</Link>
          </p>
        </div>
      </section>

      {codigo==='en' && <IntentLibrary/>}
      <section aria-labelledby="hg-idiomas">
        <h2 id="hg-idiomas" className="pagina-h2">{x.escolha}</h2>
        <ul className="hg-idiomas">
          {idiomas.map((id) => {
            const c = getCurso(id); if (!c) return null;
            const l = doIdioma(id);
            return (
              <li key={id}>
                <Link to={`/gramatica/${id}`}>
                  <span className="hg-capa">
                    <picture style={{display:"contents"}}><source type="image/webp" srcSet={fotoWebp(id)} /><img src={`/idiomas/${id}.jpg`} alt={altDaFoto(id, LOCALE.codigo === "en")} width={640} height={400} loading="lazy" decoding="async" /></picture>
                    <span className="hg-capa-texto">
                      <strong>{c.nome}</strong>
                      <span>{l.length ? x.card(l.length, niveis(l).join(' · ')) : x.cardSem}</span>
                    </span>
                    {SAUDACAO[id] && <span className="hg-saudacao" lang={LANG_SAUDACAO[id] ?? id}>{SAUDACAO[id]}</span>}
                  </span>
                  <span className="hg-capa-rodape"><span>{x.cardRodape}</span><Chevron /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {x.pilares.length > 0 && (
        <section className="hg-pilares" aria-labelledby="hg-pilares">
          <h2 id="hg-pilares" className="pagina-h2">{x.pilaresT}</h2>
          <p className="hg-pilares-lead">{x.pilaresLead}</p>
          <ol>
            {x.pilares.map(([t, d, para, rotulo], i) => { const I = ICONES_PILAR[i]; return (
              <li key={t}>
                <span className="hg-icone" aria-hidden="true"><I /></span>
                <h3>{t}</h3>
                <p>{d}</p>
                {para && <Link className="hg-link" to={para}>{rotulo}</Link>}
              </li>
            ); })}
          </ol>
        </section>
      )}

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

      {guias.length > 0 && (
        <section className="hg-todos" aria-labelledby="hg-todos">
          <h2 id="hg-todos" className="pagina-h2">{x.todosT}</h2>
          <p className="hg-pilares-lead">{x.todosLead}</p>
          {idiomas.map((id) => {
            const l = doIdioma(id); const c = getCurso(id);
            if (!l.length || !c) return null;
            return (
              <details key={id}>
                <summary>{x.todosIdioma(c.nome, l.length)}</summary>
                {niveis(l).map((n) => (
                  <div key={n}>
                    <h3>{x.nivel(n)}</h3>
                    <ul>
                      {l.filter((g) => g.nivel === n).map((g) => (
                        <li key={g.slug}><Link to={caminhoGuia(g.idioma, g.slug)}><span className="hg-num">{g.num}</span>{tituloCurto(g.titulo)}</Link></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
            );
          })}
        </section>
      )}

      {glossarios.length > 0 && (
        <section aria-labelledby="hg-glossario">
          <h2 id="hg-glossario" className="pagina-h2">{G.hub}</h2>
          <p className="hg-pilares-lead">{G.hubLead}</p>
          <ul className="gl-idiomas">
            {glossarios.map((i) => <li key={i.idioma}><Link to={caminhoGlossario(i.idioma)}><strong>{i.nome}</strong><span>{G.guias(i.palavras)}</span></Link></li>)}
          </ul>
          <p><Link className="hg-link" to={caminhoGlossario()}>{G.hubH1}</Link></p>
        </section>
      )}
    </>
  );
}

