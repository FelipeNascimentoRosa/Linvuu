import { perguntasHome as perguntas } from '../lib/perguntasHome';
import { HomeCourseLink } from '../components/HomeCourseLink';
import { CursoCard, LivroDoCurso } from '../components/CursoCard';
import { homeText as h } from '../i18n/home';
import { LOCALE } from '../i18n';
import { useState } from 'react';
import { OfertaAtual } from '../components/OfertaAtual';
import { vitrineDo } from '../config/oferta-publica';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';
import { CURSOS_ATIVOS, cursoComExplicacaoNoSite, coberturaNoSite } from '../lib/content';

// Catálogo da home, na mesma ordem nos dois domínios: no .com o português (br) ocupa o lugar do inglês.
const CATALOGO = { 'pt-BR': ['en', 'es', 'de', 'fr', 'it', 'ru'], en: ['br', 'es', 'de', 'fr', 'ru'] } as const;
import './home-brasileiros.css';
import { Avaliacoes } from '../components/Avaliacoes';
import { BrochuraHome } from '../components/BrochuraHome';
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
  const escolher = (id: string) => { const i = idiomas.find((x) => x.id === id); if (i) setIdioma(i); };
  const teclaAba = (e: React.KeyboardEvent) => {
    const n = principais.findIndex((i) => i.id === idioma.id); let alvo = -1;
    if (e.key === 'ArrowRight') alvo = (n + 1) % principais.length; else if (e.key === 'ArrowLeft') alvo = (n - 1 + principais.length) % principais.length;
    else if (e.key === 'Home') alvo = 0; else if (e.key === 'End') alvo = principais.length - 1;
    if (alvo < 0 || principais.length === 0) return; e.preventDefault(); escolher(principais[alvo].id); document.getElementById(`br-aba-${principais[alvo].id}`)?.focus();
  };
  return <div className="br-home br-home-leve">
    <div className="br-scroll-progresso" aria-hidden="true" />
    <div id="experimente">
      <BrochuraHome idioma={idioma.id} oi={idioma.oi} ehCom={ehCom} titulo={V.titulo} abas={
        <div className="br-abas" role="tablist" aria-label={h("Qual idioma você quer aprender?")} onKeyDown={teclaAba}>
          {principais.map((i) => <button key={i.id} type="button" role="tab" id={`br-aba-${i.id}`} aria-selected={i.id === idioma.id} tabIndex={i.id === idioma.id ? 0 : -1} onClick={() => escolher(i.id)}>{h(i.nome)}</button>)}
        </div>} />
    </div>

    <div className="br-band br-band-mist">
      <section className="br-section br-why br-motion-item" id="por-que-online" aria-labelledby="br-why-title">
        <div className="br-section-head"><div><h2 id="br-why-title">{V.contrasteTitulo}</h2></div></div>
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
          <Link className="br-text-link" to="/russo-online">{h("Ver aulas ao vivo")}</Link>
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
          <div className="curso-grid">{catalogo.map((c) => <div className="catalogo-idioma" key={c.id}><CursoCard curso={c} nivel={3} /><LivroDoCurso curso={c} /></div>)}</div>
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
        <div>{perguntas.map(([p,r]) => <details key={p}><summary>{h(p)}</summary><p>{h(r)}</p></details>)}</div>
      </section>
    </div>
  </div>;
}
