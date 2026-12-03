import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import s from './AcaoDaPagina.module.css';

/** A ação principal das páginas de leitura: levar à escolha do idioma e à Aula 1 grátis.
 *  Fica no topo, logo abaixo do título, para a primeira tela nunca ficar só com texto. */
export function AcaoDaPagina() {
  const en = LOCALE.codigo !== 'pt-BR';
  return (
    <p className={s.acao}>
      <Link to="/cursos" className="btn btn-primary" data-cta="pagina_comecar">{en ? 'Choose my language and start free' : 'Escolher meu idioma e começar grátis'} <span aria-hidden="true">→</span></Link>
      <span className={s.nota}>{en ? '2 full lessons free in every language.' : 'As 2 primeiras aulas são grátis em qualquer idioma.'}</span>
    </p>
  );
}
