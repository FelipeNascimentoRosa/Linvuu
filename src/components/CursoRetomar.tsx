import { Link } from 'react-router-dom';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { useT } from '../i18n';
import type { Retomada } from '../lib/retomar';

/** Ação principal da página do curso: começar a Aula 1 grátis ou continuar de onde a pessoa parou.
 *  Um só componente para todos os cursos, para a página de qualquer idioma ter o mesmo botão no mesmo lugar. */
export function CursoRetomar({ ret, feitos }: { ret: Retomada; feitos: Set<number> }) {
  const destino = useDestinoSessao();
  const t = useT();
  const comecou = feitos.size > 0;
  return (
    <section className="curso-retomar" aria-label={comecou ? t.cursoPagina.feitas(feitos.size, ret.total) : t.cursoPagina.comecar}>
      <Link to={destino(ret.idioma, comecou ? ret.dia : 1)} className="btn btn-primary" data-cta={comecou ? 'curso_continuar' : 'curso_comecar'}>
        {comecou ? t.cursoPagina.continuar(ret.dia, ret.titulo) : t.cursoPagina.comecar}
      </Link>
      {comecou && (
        <span className="curso-retomar-prog">
          <span className="curso-retomar-barra" aria-hidden="true"><span style={{ width: `${Math.round((100 * feitos.size) / ret.total)}%` }} /></span>
          {t.cursoPagina.feitas(feitos.size, ret.total)}
        </span>
      )}
    </section>
  );
}
