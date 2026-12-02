import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Cta } from '../config/ctas';

/** Link interno da home, igual nos dois domínios (navegação sem recarregar a página).
 *  Antes o .com usava `<a href hrefLang="pt-BR">`: recarregava o site inteiro a cada clique e marcava páginas em inglês como português.
 *  `cta` marca o botão para a medição de clique (data-cta, lote 6) sem inventar atributo fora da lista fechada. */
export function HomeCourseLink({ to, className, children, onClick, cta }: { to: string; className?: string; children: ReactNode; onClick?: () => void; cta?: Cta }) {
  return <Link to={to} className={className} onClick={onClick} data-cta={cta}>{children}</Link>;
}
