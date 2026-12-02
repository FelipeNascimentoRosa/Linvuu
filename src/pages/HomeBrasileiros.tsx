import { perguntasDaHome } from '../lib/perguntasHome';
import { HomeCourseLink } from '../components/HomeCourseLink';
import { CursoCard } from '../components/CursoCard';
import { homeText as h } from '../i18n/home';
import { LOCALE } from '../i18n';
import { useState } from 'react';
import { OfertaAtual } from '../components/OfertaAtual';
import { FUNDADORES, precosDo } from '../config/planos';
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
import { DiagnosticoNivel } from '../components/DiagnosticoNivel';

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

export default function HomeBrasileiros() {
  const idiomas = idiomasDoSite.filter((i) => cursoComExplicacaoNoSite(i.id));
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const completo = (id: string) => { const c = coberturaNoSite(id); return c.total > 0 && c.traduzidas >= c.total; };
  const principais = ehCom ? idiomas.filter((i) => completo(i.id)) : idiomas;
  const catalogo = CATALOGO[LOCALE.codigo].map((id) => CURSOS_ATIVOS.find((c) => c.id === id)).filter((c): c is (typeof CURSOS_ATIVOS)[number] => !!c && cursoComExplicacaoNoSite(c.id));
  const V = vitrineDo(LOCALE.codigo);
  usePageTitle(V.tituloSeo, V.descricao, ['pt-BR', 'en'], false, true);
  const [idioma, setIdioma] = useState(principais[0] ?? idiomas[0]);
  const [tocando, setTocando] = useState(false);
  const [erro, setErro] = useState('');
  const escolher = (id: string) => { const i = idiomas.find((x) => x.id === id); if (i && !tocando) { setIdioma(i); setErro(''); } };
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

  const pilaresHero = ehCom
    ? ['Real sentences with audio', 'Review before you forget', 'Grammar explained from English']
    : ['Frases reais com áudio', 'Revisão antes de esquecer', 'Gramática a partir do português'];

  return <div className="br-home br-home-leve">
    <div className="br-scroll-progresso" aria-hidden="true" />
    <section className="br-hero" aria-labelledby="br-h1">
      <div className="br-hero-in">
        <div className="br-hero-topo br-hero-topo-simples">
          <h1 id="br-h1">{V.titulo}</h1>
          <ul className="br-manifesto" aria-label={ehCom ? 'Linvuu pillars' : 'Pilares Linvuu'}>
            {pilaresHero.map((item) => <li key={item}>{item}</li>)}
          </ul>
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
            <p className="br-frase" lang={idioma.lang} key={idioma.id}>{idioma.frase}</p>
            <p className="br-nota">{h("Olá. Um café, por favor.")}</p>
            <div className="br-som">
              <button className="br-ouvir" type="button" onClick={ouvir} disabled={tocando} aria-label={tocando ? undefined : `${h("Ouça aqui e repita em")} ${h(idioma.nome)}`}><span aria-hidden="true">▶</span> {tocando ? h("Ouvindo…") : h("Ouça aqui e repita")}</button>
            </div>
            <p role="status" className="br-error">{erro}</p>
            <p className="br-palco-prox">
              <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}/dia/1`} className="br-text-link">
                {ehCom ? 'Start Lesson 1 free' : 'Ir direto para a Aula 1 grátis'} <span aria-hidden="true">→</span>
              </HomeCourseLink>
            </p>
          </div>
        </div>
      </div>
    </section>

    <div className="br-band br-band-mist">
      <section className="br-section br-why br-motion-item" id="por-que-online" aria-labelledby="br-why-title">
        <div className="br-section-head">
          <div>
            <h2 id="br-why-title">{V.contrasteTitulo}</h2>
            <p className="br-why-lead">
              {ehCom
                ? 'Online courses in Brazilian Portuguese, Spanish, German, French and Russian built for English speakers. No guessing games: you hear real sentences, understand the rule, and review before you forget.'
                : 'Cursos online de inglês, espanhol, alemão, francês, italiano e russo pensados para falantes de português. Sem joguinhos de adivinhação: você ouve frases reais, entende a lógica da regra e revisa antes de esquecer.'}
            </p>
          </div>
        </div>
        <ComparadorFraseViva idioma={idioma.id} onEscolherIdioma={escolher} />
        <details className="br-comp-details">
          <summary className="br-comp-summary">{V.comparacaoTitulo}</summary>
          <div className="br-comp-wrap" role="region" tabIndex={0} aria-labelledby="br-comp-title">
            <span id="br-comp-title" className="sr-only">{V.comparacaoTitulo}</span>
            <table className="br-comp">
              <caption className="sr-only">{V.comparacaoTitulo}</caption>
              <thead><tr>{V.comparacaoColunas.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
              <tbody>{V.comparacaoLinhas.map((r) => <tr key={r.ponto}><th scope="row">{r.ponto}</th><td>{r.outros}</td><td className="br-comp-linvuu">{r.linvuu}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
        <div className="br-why-acao">
          <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}`} className="br-why-cta">{h("Fazer a primeira aula de")} {ehCom ? h(idioma.nome) : idioma.nome.toLowerCase()} <span aria-hidden="true">→</span></HomeCourseLink>
          <span>{h("Grátis, sem cartão, no seu ritmo.")}</span>
          {idioma.id === 'ru' && <Link className="br-text-link" to="/russo-online">{h("Ver aulas ao vivo")}</Link>}
        </div>
      </section>
    </div>

    <div className="br-band br-band-paper">
      <div className="br-section br-diagnostico-wrap" id="diagnostico">
        {import.meta.env.VITE_ALVO !== 'apk' && <DiagnosticoNivel idiomaInicial={idioma.id} />}
      </div>
      <section className="br-section br-motion-item" id="idiomas" aria-labelledby="titulo-livros">
        <span id="cursos" />
        <div className="br-section-head">
          <div><h2 id="titulo-livros">{ehCom ? 'Choose your language.' : 'Escolha seu idioma.'}</h2></div>
          <p>{ehCom ? '2 full lessons free in every language.' : 'As 2 primeiras aulas são grátis em qualquer idioma.'}</p>
        </div>
        <div className="site-publico site-catalogo">
          <div className="curso-grid">{catalogo.map((c) => <div className="catalogo-idioma" key={c.id}><CursoCard curso={c} nivel={3} />{c.id === 'ru' && <div className="catalogo-livro catalogo-livro-extra"><span>{ehCom ? 'Live classes' : 'Aulas ao vivo'}</span><Link to="/russo-online">{ehCom ? 'Live Russian lessons with a teacher' : 'Aulas de russo ao vivo, com professor'} <span aria-hidden="true">↗</span></Link></div>}</div>)}</div>
        </div>
      </section>
    </div>

    <div className="br-band br-band-sand">
      <section className="br-book">
        <div>
          <h2>{ehCom ? 'Prefer reading? There is a book.' : 'Prefere ler? Cada idioma tem um livro.'}</h2>
          <p>{ehCom ? '2 free chapters in every Brazilian Portuguese & language guide.' : 'Leia os 2 primeiros capítulos de graça e consulte quando precisar.'}</p>
        </div>
        <Link className="br-text-link" to="/livros">{ehCom ? 'See the book' : 'Ver os livros'} <span aria-hidden="true">→</span></Link>
      </section>
      <section className="br-section br-autoria br-motion-item" id="autoria" aria-labelledby="br-autoria-title">
        <div className="br-section-head"><div><h2 id="br-autoria-title">{V.autoriaTitulo}</h2></div><p>{V.autoriaLead}</p></div>
        <ul className="br-autoria-lista">{V.autoria.map((i) => <li key={i.t}><h3>{i.t}</h3><p>{i.d}</p></li>)}</ul>
        <Link className="br-text-link" to="/sobre">{V.autoriaLink} <span aria-hidden="true">→</span></Link>
      </section>
      <section className="br-section br-geo-resumo br-motion-item" id="resumo-linvuu" aria-labelledby="br-resumo-title">
        <h2 id="br-resumo-title">{ehCom ? 'Linvuu at a glance' : 'Resumo sobre a Linvuu'}</h2>
        <p>
          {ehCom
            ? `Linvuu is an online language school by Felipe Nascimento Rosa and Luiza Nascimento Rosa for English speakers, with zero-to-B1 courses and the Brazilian Portuguese grammar book Olá Portuguese. The first 2 lessons and 2 chapters are free without a card; USD card plans cost ${precosDo('en').mensal}/month or ${precosDo('en').anual}/year.`
            : `A Linvuu é uma escola online de idiomas criada por Felipe Nascimento Rosa e Luiza Nascimento Rosa para quem fala português. Reúne 6 cursos do zero ao B1 (inglês, espanhol, alemão, francês, italiano e russo) e 6 livros próprios, com 2 aulas e 2 capítulos gratuitos. Os planos em reais custam ${precosDo('pt-BR').mensal}/mês (Mensal), ${precosDo('pt-BR').anual} no Anual (${precosDo('pt-BR').anualPix} no Pix) e ${precosDo('pt-BR').plus}/mês no Plus${FUNDADORES ? `, com código ${FUNDADORES.codigo} (${FUNDADORES.precoMes}/mês)` : ''}.`}
        </p>
      </section>
    </div>

    <OfertaAtual />

    <div className="br-band br-band-cedar">
      <div className="br-section br-avaliacoes br-motion-item"><Avaliacoes vitrine /></div>
    </div>

    <div className="br-band br-band-paper">
      <section className="br-section br-faq br-motion-item" id="faq">
        <div>
          <h2>{h("Uma dúvida")}<br />{h("antes do primeiro passo?")}</h2>
          <Link to="/contato" className="br-text-link">{h("Fale com a Linvuu")}</Link>
        </div>
        <div>{perguntasDaHome(LOCALE.codigo).map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}</div>
      </section>
    </div>
  </div>;
}
