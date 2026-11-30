import { perguntasHome as perguntas } from '../lib/perguntasHome';
import { HomeCourseLink } from '../components/HomeCourseLink';
import { CursoCard, LivroDoCurso } from '../components/CursoCard';
import { homeText as h } from '../i18n/home';
import { LOCALE } from '../i18n';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { OfertaAtual } from '../components/OfertaAtual';
import { vitrineDo } from '../config/oferta-publica';
import { Link } from 'react-router-dom';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';
import { usePageTitle } from '../lib/usePageTitle';
import { CURSOS_ATIVOS, cursoComExplicacaoNoSite, coberturaNoSite } from '../lib/content';

// Catálogo da home, na mesma ordem nos dois domínios: no .com o português (br) ocupa o lugar do inglês.
const CATALOGO = { 'pt-BR': ['en', 'es', 'de', 'fr', 'it', 'ru'], en: ['br', 'es', 'de', 'fr', 'ru'] } as const;
import './home-brasileiros.css';
import { Avaliacoes } from '../components/Avaliacoes';
import { ComparadorFraseViva } from '../components/ComparadorFraseViva';

const TODOS = [
  { id: 'en', nome: 'Inglês', oi: 'Hello', frase: 'Hello. A coffee, please.', lang: 'en' },
  { id: 'es', nome: 'Espanhol', oi: 'Hola', frase: 'Hola. Un café, por favor.', lang: 'es' },
  { id: 'fr', nome: 'Francês', oi: 'Bonjour', frase: 'Bonjour. Un café, s’il vous plaît.', lang: 'fr' },
  { id: 'it', nome: 'Italiano', oi: 'Ciao', frase: 'Buongiorno. Un caffè, per favore.', lang: 'it' },
  { id: 'de', nome: 'Alemão', oi: 'Hallo', frase: 'Guten Tag. Einen Kaffee, bitte.', lang: 'de' },
  { id: 'br', nome: 'Português do Brasil', oi: 'Olá', frase: 'Oi, bom dia. Um café, por favor.', lang: 'pt-BR' },
  { id: 'ru', nome: 'Russo', oi: 'Привет', frase: 'Здравствуйте. Мне кофе, пожалуйста.', lang: 'ru' },
];
// Cada público vê os cursos que não são a sua própria língua (em /en some o inglês; em / some o português para estrangeiros).
const idiomasDoSite = TODOS.filter((i) => i.id !== LOCALE.cursoOculto);

type DesafioMini = { pergunta: string; opcoes: readonly [string, string]; correta: 0 | 1; explicacao: string };
const DESAFIOS: Record<string, { 'pt-BR'?: DesafioMini; en?: DesafioMini }> = {
  en: {
    'pt-BR': {
      pergunta: 'Por que «please» termina em «e», mas o som para no «s»?',
      opcoes: ['O «e» final em inglês costuma ser mudo na fala', 'O «e» final sempre soa como «i» curto'],
      correta: 0,
      explicacao: 'Esse «e» final não soa: ele só avisa que o som anterior fica longo («pliiz»).',
    },
  },
  es: {
    'pt-BR': {
      pergunta: 'Por que «Hola» começa direto na vogal, sem som de «r»?',
      opcoes: ['Em espanhol, só o «j» é mudo', 'A letra «h» em espanhol nunca tem som'],
      correta: 1,
      explicacao: 'Em espanhol, o «h» é sempre mudo («ôla»); o som áspero de garganta fica com o «j» (jamón).',
    },
    en: {
      pergunta: 'In “Hola”, how is the opening letter “h” pronounced?',
      opcoes: ['Like a soft English “h”', 'It is completely silent (“OH-lah”)'],
      correta: 1,
      explicacao: 'Spanish “h” is always silent; the rough throat sound belongs to “j” (as in “jamón”), never “h”.',
    },
  },
  fr: {
    'pt-BR': {
      pergunta: 'Em «s’il vous plaît», por que o «s» e o «t» finais não aparecem no áudio?',
      opcoes: ['Consoantes finais como s e t quase sempre são mudas', 'Elas só somem antes de café'],
      correta: 0,
      explicacao: 'No francês, letras finais como s, t, d e x costumam ficar mudas — você diz «vu plé».',
    },
    en: {
      pergunta: 'In “s’il vous plaît”, why are the final “s” and “t” unheard?',
      opcoes: ['Final consonants like s and t are usually silent', 'Only polite phrases drop their endings'],
      correta: 0,
      explicacao: 'French usually keeps final s, t, d and x silent (“voo pleh”), unless linked to a following vowel.',
    },
  },
  it: {
    'pt-BR': {
      pergunta: 'Em «Buongiorno», por que o «gi» soa como «dj» («buondjôrno»)?',
      opcoes: ['«c/g + e, i» têm som suave («tch/dj»); com «h» ficam duros', 'Em italiano o «g» antes de «i» nunca soa'],
      correta: 0,
      explicacao: 'No italiano, «gi/ge» soam «dj»; para manter o som duro como em «spaghetti», entra um «h» («gh»).',
    },
    en: {
      pergunta: 'Why does “gi” in “Buongiorno” sound like an English “j”?',
      opcoes: ['“c/g” soften before e/i; inserting “h” keeps them hard', 'Italian “g” always sounds like “j”'],
      correta: 0,
      explicacao: 'Italian turns “c/g” soft before e or i (“ch/j”); whenever a hard sound is needed, it adds “h” (as in “spaghetti”).',
    },
  },
  de: {
    'pt-BR': {
      pergunta: 'Por que «Tag» e «Kaffee» têm inicial maiúscula no meio da frase?',
      opcoes: ['É apenas ênfase para cumprimentos formais', 'Em alemão, todo substantivo começa com maiúscula'],
      correta: 1,
      explicacao: 'Todo substantivo alemão leva maiúscula — isso ajuda você a bater o olho e achar os nomes na frase.',
    },
    en: {
      pergunta: 'Why are “Tag” and “Kaffee” capitalized mid-sentence?',
      opcoes: ['Only greetings get capital letters', 'Every noun in German starts with a capital letter'],
      correta: 1,
      explicacao: 'German capitalizes every noun (common or proper), making it easy to spot key words at a glance.',
    },
  },
  ru: {
    'pt-BR': {
      pergunta: 'Em «Мне кофе», onde ficou o verbo «quero / dê»?',
      opcoes: ['Falta um artigo antes de «кофе»', 'A expressão dispensa verbo extra — forma e contexto já resolvem'],
      correta: 1,
      explicacao: 'Em russo, o pronome na forma certa («мне», a mim) + entonação educada já fecham o pedido.',
    },
    en: {
      pergunta: 'Why does Cyrillic «р» in «Здравствуйте» not sound like an English “p”?',
      opcoes: ['Cyrillic «р» is rolled “r”, not “p”', 'Cyrillic «р» is silent in greetings'],
      correta: 0,
      explicacao: 'Several Cyrillic letters share shapes with Latin ones but change sounds: «р» is “r”, «в» is “v”, «н» is “n”.',
    },
  },
  br: {
    en: {
      pergunta: 'Why does “bom dia” sound like “bohn DJEE-ah” across most of Brazil?',
      opcoes: ['“d” before “i” softens to “dj”, and final “-m” nasalizes the vowel', 'Brazilians drop the “d” in greetings'],
      correta: 0,
      explicacao: 'In most of Brazil, “d” before “i” glides to “j/dj” and final “-m” nasalizes the preceding vowel cleanly.',
    },
  },
};

export default function HomeBrasileiros() {
  // No .com só entram os cursos com aulas explicadas em inglês; a cobertura vem do índice carregado antes de abrir o site.
  const idiomas = idiomasDoSite.filter((i) => cursoComExplicacaoNoSite(i.id));
  // .com: herói e grade só com os cursos explicados em inglês do começo ao fim; os parciais vão para a faixa
  // «In translation» com a contagem real (lote I1 — o herói não oferece o que a nota de baixo cancela).
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const completo = (id: string) => { const c = coberturaNoSite(id); return c.total > 0 && c.traduzidas >= c.total; };
  const principais = ehCom ? idiomas.filter((i) => completo(i.id)) : idiomas;
  const catalogo = CATALOGO[LOCALE.codigo].map((id) => CURSOS_ATIVOS.find((c) => c.id === id)).filter((c): c is (typeof CURSOS_ATIVOS)[number] => !!c && cursoComExplicacaoNoSite(c.id));
  const V = vitrineDo(LOCALE.codigo); // copy da vitrine: src/config/oferta-publica.ts (a mesma que o HTML pré-renderizado usa)
  usePageTitle(V.tituloSeo, V.descricao, ['pt-BR', 'en'], false, true); // título já traz a marca: sem « · Linvuu» repetido
  const [idioma, setIdioma] = useState(principais[0] ?? idiomas[0]);
  const [tocando, setTocando] = useState(false);
  const [erro, setErro] = useState('');
  const [resposta, setResposta] = useState<number | null>(null);
  const escolher = (id: string) => { const i = idiomas.find((x) => x.id === id); if (i && !tocando) { setIdioma(i); setErro(''); setResposta(null); } };
  // Abas (padrão WAI-ARIA): setas esquerda/direita, Home e End trocam o idioma e levam o foco junto.
  const teclaAba = (e: React.KeyboardEvent) => {
    const n = principais.findIndex((i) => i.id === idioma.id); let alvo = -1;
    if (e.key === 'ArrowRight') alvo = (n + 1) % principais.length; else if (e.key === 'ArrowLeft') alvo = (n - 1 + principais.length) % principais.length;
    else if (e.key === 'Home') alvo = 0; else if (e.key === 'End') alvo = principais.length - 1;
    if (alvo < 0 || tocando || principais.length === 0) return; e.preventDefault(); escolher(principais[alvo].id); document.getElementById(`br-aba-${principais[alvo].id}`)?.focus();
  };
  const ouvir = async () => {
    setErro(''); setTocando(true);
    try {
      await falar(idioma.frase, idioma.lang);
      void analytics.capture('audio_played', { page: 'home', study_language: idioma.id });
    }
    catch { setErro(h('Não foi possível tocar o áudio. Tente novamente.')); }
    finally { setTocando(false); }
  };
  const raizRef = useRef<HTMLDivElement>(null);
  // Revelação editorial no scroll (sem opacity:0 para nunca derrubar contraste no axe nem esconder conteúdo sem JS).
  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const itens = Array.from(raiz.querySelectorAll<HTMLElement>('.br-motion-item'));
    const corte = window.innerHeight * 0.92;
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.motion = 'visivel';
          obs.unobserve(e.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' },
    );
    for (const el of itens) {
      if (el.getBoundingClientRect().top > corte) {
        el.dataset.motion = 'pendente';
        obs.observe(el);
      } else {
        el.dataset.motion = 'visivel';
      }
    }
    return () => obs.disconnect();
  }, []);
  const desafio = DESAFIOS[idioma.id]?.[ehCom ? 'en' : 'pt-BR'];
  // Mesmo esqueleto e desenho nos dois domínios (Felipe, 19/11/2026: o .com espelha o .com.br); muda só a língua.
  return <div ref={raizRef} className="br-home br-home-leve">
    <section className="br-hero" aria-labelledby="br-h1">
      <div className="br-hero-in">
        <div className="br-hero-topo br-hero-topo-simples">
          <h1 id="br-h1">{V.titulo}</h1>
          <p className="br-hero-sub">{V.lead}</p>
          <div className="br-hero-acoes">
            <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}`} className="br-hero-cta">{V.cta} <span aria-hidden="true">→</span></HomeCourseLink>
            <a className="br-hero-link" href="#idiomas">{h("Ver todos os cursos")}</a>
          </div>
          <p className="br-hero-fino">{V.ctaFino}</p>
        </div>
        <div className="br-palco" id="experimente">
          <p className="br-pick" id="br-pick-title">{h("Qual idioma você quer aprender?")}</p>
          <div className="br-abas" role="tablist" aria-labelledby="br-pick-title" onKeyDown={teclaAba}>
            {principais.map((i) => <button key={i.id} type="button" role="tab" id={`br-aba-${i.id}`} aria-selected={i.id === idioma.id} aria-controls="br-frase" tabIndex={i.id === idioma.id ? 0 : -1} onClick={() => escolher(i.id)}>{h(i.nome)}</button>)}
          </div>
          <div className="br-frase-painel" id="br-frase" role="tabpanel" aria-labelledby={`br-aba-${idioma.id}`}>
            <p className="br-frase" lang={idioma.lang} key={idioma.id}>
              {idioma.frase.split(' ').map((palavra, n) => (
                <span key={`${idioma.id}-${n}`} style={{ '--n': n } as CSSProperties}>
                  {n > 0 ? '\u00A0' : ''}{palavra}
                </span>
              ))}
            </p>
            <p className="br-nota">{h("Olá. Um café, por favor.")}</p>
            <div className="br-som">
              <button className="br-ouvir" type="button" onClick={ouvir} disabled={tocando} aria-label={tocando ? undefined : `${h("Ouça aqui e repita em")} ${h(idioma.nome)}`}>
                <span aria-hidden="true">{tocando ? '❚❚' : '▶'}</span>
                <span>{tocando ? h("Ouvindo…") : h("Ouça aqui e repita")}</span>
                <span className={`br-wave-mini${tocando ? ' playing' : ''}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
              </button>
            </div>
            <p role="status" className="br-error">{erro}</p>
            {desafio && (
              <div className="br-desafio">
                <p className="br-desafio-q" id="br-desafio-q">{desafio.pergunta}</p>
                <div className="br-desafio-opcoes" role="group" aria-labelledby="br-desafio-q">
                  {desafio.opcoes.map((opc, idx) => (
                    <button
                      key={opc}
                      type="button"
                      className="br-desafio-btn"
                      aria-pressed={resposta === idx}
                      data-estado={resposta === null ? undefined : idx === desafio.correta ? 'ok' : resposta === idx ? 'err' : undefined}
                      onClick={() => setResposta(idx)}
                    >
                      {opc}
                    </button>
                  ))}
                </div>
                {resposta !== null && (
                  <div className="br-desafio-resp" role="status" aria-live="polite">
                    <p>
                      <strong>{ehCom ? (resposta === desafio.correta ? 'Spot on. ' : 'Not quite — ') : (resposta === desafio.correta ? 'Acertou. ' : 'Quase — ')}</strong>
                      {desafio.explicacao}
                    </p>
                    <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}/dia/1`} className="br-text-link">
                      {ehCom ? 'Continue to Lesson 1 free' : 'Continuar na Aula 1 grátis'} <span aria-hidden="true">→</span>
                    </HomeCourseLink>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
    <section className="br-section br-why br-motion-item" id="por-que-online" aria-labelledby="br-why-title">
      <div className="br-section-head"><div><h2 id="br-why-title">{V.contrasteTitulo}</h2></div></div>
      <div className="br-why-grid">
        {V.contraste.map((c, i) => <article key={c.t} data-tom={['vermelho', 'ocre', 'verde'][i]}><h3>{c.t}</h3><p>{c.d}</p></article>)}
      </div>
      <ComparadorFraseViva idioma={idioma.id} />
      <div className="br-comp-wrap" role="region" tabIndex={0} aria-labelledby="br-comp-title">
        <h3 id="br-comp-title" className="br-comp-title">{V.comparacaoTitulo}</h3>
        <table className="br-comp">
          <caption className="sr-only">{V.comparacaoTitulo}</caption>
          <thead><tr>{V.comparacaoColunas.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
          <tbody>{V.comparacaoLinhas.map((r) => <tr key={r.ponto}><th scope="row">{r.ponto}</th><td>{r.outros}</td><td className="br-comp-linvuu">{r.linvuu}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="br-why-acao">
        <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}`} className="br-why-cta">{h("Fazer a primeira aula de")} {ehCom ? h(idioma.nome) : idioma.nome.toLowerCase()} <span aria-hidden="true">→</span></HomeCourseLink>
        <span>{h("Grátis, sem cartão, no seu ritmo.")}</span>
        <Link className="br-text-link" to="/russo-online">{h("Ver aulas ao vivo")}</Link>
      </div>
    </section>
    <section className="br-section br-motion-item" id="idiomas" aria-labelledby="titulo-livros"><span id="cursos" /><div className="br-section-head"><div><h2 id="titulo-livros">{ehCom ? 'Choose your language.' : 'Escolha seu idioma.'}</h2></div><p>{ehCom ? 'Courses include audio and exercises. The first 2 lessons are free.' : 'Os cursos incluem áudio e exercícios. As 2 primeiras aulas são grátis.'}</p></div><div className="site-publico site-catalogo"><div className="curso-grid">{catalogo.map((c) => <div className="catalogo-idioma" key={c.id}><CursoCard curso={c} nivel={3} catalogoRascunho /><LivroDoCurso curso={c} /></div>)}</div></div></section>
    <section className="br-book"><div><h2>{ehCom ? 'Prefer reading? There is a book.' : 'Prefere ler? Cada idioma tem um livro.'}</h2><p>{ehCom ? 'Read Linvuu’s Brazilian Portuguese grammar calmly and come back to the topics whenever you need it.' : 'Explore os livros da Linvuu e volte à gramática quando precisar.'}</p></div><Link className="br-text-link" to="/livros">{ehCom ? 'See the book' : 'Ver os livros'} <span aria-hidden="true">→</span></Link></section>
    <section className="br-section br-autoria br-motion-item" id="autoria" aria-labelledby="br-autoria-title">
      <div className="br-section-head"><div><h2 id="br-autoria-title">{V.autoriaTitulo}</h2></div><p>{V.autoriaLead}</p></div>
      <ul className="br-autoria-lista">{V.autoria.map((i) => <li key={i.t}><h3>{i.t}</h3><p>{i.d}</p></li>)}</ul>
      <Link className="br-text-link" to="/sobre">{V.autoriaLink} <span aria-hidden="true">→</span></Link>
    </section>
    <OfertaAtual />
    <div className="br-section br-avaliacoes br-motion-item"><Avaliacoes vitrine /></div>
    <section className="br-section br-faq br-motion-item" id="faq"><div><h2>{h("Uma dúvida")}<br />{h("antes do primeiro passo?")}</h2><Link to="/contato" className="br-text-link">{h("Fale com a Linvuu")}</Link></div><div>{perguntas.map(([p,r]) => <details key={p}><summary>{h(p)}</summary><p>{h(r)}</p></details>)}</div></section>
  </div>;
}
