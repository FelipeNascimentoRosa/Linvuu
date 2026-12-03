import { Link } from 'react-router-dom';
import '../livros.css';
import { LOCALE } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { AULAS_RUSSO, whatsappAulasRusso } from '../config/aulas-russo';

/** Aulas ao vivo de russo (pt e en). */
export default function AulasRusso() {
  const cod = LOCALE.codigo === 'en' ? 'en' : 'pt-BR';
  const t = AULAS_RUSSO[cod];
  usePageTitle(t.titulo, t.descricao, ['pt-BR', 'en']);
  const wa = whatsappAulasRusso(cod);
  return (
    <div className="pagina lvr">
      <header className="lvr-topo">
        <h1 className="pagina-h1">{t.titulo}</h1>
        <p className="lead">{t.lead}</p>
        {wa && <p><a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">{t.ctaBotao}</a></p>}
      </header>
      <section className="lvr-artigo" aria-label={t.comoTitulo}>
        <h2 className="lvr-h2" style={{ marginTop: 0 }}>{t.paraQuemTitulo}</h2>
        <ul>{t.paraQuem.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul>
        {t.credenciais.length > 0 && <><h2 id="ar-quem" className="lvr-h2">{t.quemTitulo}</h2>
        <ul>{t.credenciais.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul></>}
        <h2 className="lvr-h2">{t.comoTitulo}</h2>
        <ul>{t.como.map((c) => <li key={c} className="lvr-p">{c}</li>)}</ul>
        {t.relatos && t.relatos.length > 0 && <><h2 className="lvr-h2">{t.relatosTitulo}</h2>
        {t.relatos.map((r) => <blockquote key={r.nome} className="lvr-p">“{r.texto}” <cite>— {r.nome}</cite></blockquote>)}
        <p className="lvr-p"><small>{t.relatosFonte}</small></p></>}
        <h2 className="lvr-h2">{t.faqTitulo}</h2>
        {t.faq.map((x) => <div key={x.p}><h3 className="lvr-h3">{x.p}</h3><p className="lvr-p">{x.r}</p></div>)}
        <h2 className="lvr-h2">{t.playlistTitulo}</h2>
        <p className="lvr-p">{t.playlist}</p>
        <p><a className="btn btn-primary" href={t.playlistUrl} target="_blank" rel="noopener noreferrer">{t.playlistBotao}</a></p>
        <h2 className="lvr-h2">{t.testeTitulo}</h2>
        <p className="lvr-p">{t.teste} <Link to="/curso/ru">{t.testeLink}</Link></p>
        <h2 className="lvr-h2">{t.ctaTitulo}</h2>
        <p className="lvr-p">{t.cta}</p>
        <p>{wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">{t.ctaBotao}</a>}</p>
        {cod === 'pt-BR' && <p className="lvr-p"><Link to="/contato">{t.ctaAlternativa}</Link></p>}
      </section>
    </div>
  );
}
