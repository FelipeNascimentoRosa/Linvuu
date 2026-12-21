import CasosRusso from './CasosRusso';
import EscutaRusso from './EscutaRusso';
import DiagnosticoRusso from './DiagnosticoRusso';
import { Link } from 'react-router-dom';
import '../livros.css';
import { LOCALE } from '../i18n';
import { AUTORES } from '../lib/livros';
import { usePageTitle } from '../lib/usePageTitle';
import { AULAS_RUSSO, whatsappAulasRusso } from '../config/aulas-russo';

/** Aulas ao vivo de russo (pt e en). */
export default function AulasRusso() {
  const cod = LOCALE.codigo === 'en' ? 'en' : 'pt-BR';
  const t = AULAS_RUSSO[cod];
  usePageTitle(t.titulo, t.descricao, ['pt-BR', 'en']);
  const perfil = AUTORES.find((autor) => autor.id === 'felipe')?.links[0];
  const wa = whatsappAulasRusso(cod);
  return (
    <div className="pagina lvr">
      <div className={t.oferta ? 'ru-aula' : undefined}>
      <header className="lvr-topo">
        <h1 className="pagina-h1">{t.titulo}</h1>
        <p className="lead">{t.lead}</p>
        {t.oferta && <p className="ru-preco"><strong>{t.oferta.preco}</strong>{t.oferta.inclui}</p>}
        {wa && <p><a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">{t.ctaBotao}</a></p>}
        {t.oferta && <a href="#diagnostico-russo">Fazer o diagnóstico gratuito de russo</a>}
      </header>
      {t.oferta && <section className="ru-placa" aria-labelledby="ru-ler">
        <small>Do livro da Linvuu · Capítulo 1</small>
        <h2 id="ru-ler">Você saiu do metrô. O que diz a placa?</h2>
        <strong lang="ru">РЕСТОРАН</strong>
        <details>
          <summary>Descobrir como se lê</summary>
          <p>O <b lang="ru">Р</b> tem som de R, o <b lang="ru">С</b> soa como o S de “sapo” e o <b lang="ru">Н</b> tem som de N. Leia de novo, com a força na última sílaba. <b lang="ru">Рестора́н</b> significa “restaurante”.</p>
        </details>
        <a href="/livros/ru/capitulo/1">Ler o primeiro capítulo grátis →</a>
        <a href="/materiais-gratuitos/alfabeto-russo#ler-cirilico">Jogar com o alfabeto russo →</a>
        <a href="/curso/ru#trilha-russo">Estudar na trilha de 12 etapas →</a>
        <a href="/gramatica/ru#biblioteca-russo">Biblioteca gratuita de dúvidas de russo →</a>
        <a href="#escuta-russo">Treinar a escuta e a pronúncia →</a>
        <a href="#casos-russos">Praticar os seis casos russos →</a>
        <small>{t.oferta.livro}</small>
      </section>}
      </div>
      {t.oferta && <><DiagnosticoRusso /><EscutaRusso /><CasosRusso /></>}
      <section className="lvr-artigo" aria-label={t.comoTitulo}>
        <h2 className="lvr-h2" style={{ marginTop: 0 }}>{t.paraQuemTitulo}</h2>
        <ul>{t.paraQuem.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul>
        {t.credenciais.length > 0 && <><h2 id="ar-quem" className="lvr-h2">{t.quemTitulo}</h2>
        {t.oferta && <p className="lvr-p">Felipe é fundador da Linvuu e coautor do livro que acompanha as aulas. {perfil && <a href={perfil} target="_blank" rel="noopener noreferrer">Perfil de Felipe no LinkedIn</a>}</p>}
        <ul>{t.credenciais.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul></>}
        <h2 className="lvr-h2">{t.comoTitulo}</h2>
        <ul>{t.como.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul>
        {t.relatos && t.relatos.length > 0 && <><h2 className="lvr-h2">{t.relatosTitulo}</h2>
        {t.relatos.slice(0, 3).map((r) => <blockquote key={r.nome} className="lvr-p">“{r.texto}” <cite>— {r.nome}</cite></blockquote>)}
        {t.relatos.length > 3 && <details className="ru-mais"><summary>Ver mais avaliações da Udemy</summary>
        {t.relatos.slice(3).map((r) => <blockquote key={r.nome} className="lvr-p">“{r.texto}” <cite>— {r.nome}</cite></blockquote>)}</details>}
        <p className="lvr-p"><small>{t.relatosFonte}</small></p></>}
        <h2 className="lvr-h2">{t.faqTitulo}</h2>
        {t.faq.map((x) => <div key={x.p}><h3 className="lvr-h3">{x.p}</h3><p className="lvr-p">{x.r}</p></div>)}
        <h2 className="lvr-h2">{t.playlistTitulo}</h2>
        <p className="lvr-p">{t.playlist}</p>
        <p className="lvr-p"><a href={t.playlistUrl} target="_blank" rel="noopener noreferrer">{t.playlistBotao}</a></p>
        <h2 className="lvr-h2">{t.testeTitulo}</h2>
        <p className="lvr-p">{t.teste} <Link to="/curso/ru">{t.testeLink}</Link></p>
        <h2 className="lvr-h2">{t.ctaTitulo}</h2>
        <p className="lvr-p">{t.cta}</p>
        <p>{wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">{t.ctaBotao}</a>}</p>
        <p className="lvr-p"><Link to="/contato">{t.ctaAlternativa}</Link></p>
      </section>
    </div>
  );
}
