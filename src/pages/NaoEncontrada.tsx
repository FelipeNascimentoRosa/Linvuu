import {Finder} from '../components/Finder';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';
import { CURSOS_ATIVOS, cursoComExplicacaoNoSite } from '../lib/content';
import { LOCALE, useT } from '../i18n';

export default function NaoEncontrada() {
  const t = useT();
  usePageTitle(t.naoEncontrada.titulo, undefined, [], true);
  return (
    <div className="pagina">
      <h1 className="pagina-h1">{t.naoEncontrada.titulo}</h1>
      {LOCALE.codigo==="en" && import.meta.env.VITE_ALVO!=="apk" && <Finder mobile/>}
      <p className="lead">{t.naoEncontrada.texto}</p>
      {LOCALE.codigo==='en'&&import.meta.env.VITE_ALVO!=='apk'&&<p><Link to="/assinatura">Account and access</Link> · <Link to="/contato">Report a broken link</Link></p>}
      <p><Link to="/" className="btn btn-primary">{t.naoEncontrada.inicio}</Link> <Link to="/cursos" className="btn btn-ghost">{t.naoEncontrada.cursos}</Link></p>
      <nav aria-label={t.naoEncontrada.cursos}>
        <ul>{CURSOS_ATIVOS.filter(c=>c.status !== 'em-breve' && !(LOCALE.codigo === 'en' && c.id === 'it') && cursoComExplicacaoNoSite(c.id)).map(c=>
          <li key={c.id}><Link to={'/curso/'+c.id}>{c.nome}</Link></li>)}</ul>
        <Link to="/gramatica">{t.nav.gramatica} →</Link>
      </nav>
    </div>
  );
}
