import { createElement, lazy, useState, type ComponentProps, type ComponentType } from 'react';

/** React.lazy que pode ser pré-carregado (04/12/2026, LCP). Se o módulo já estiver em memória quando o componente monta,
 *  ele é desenhado direto, sem passar pelo Suspense: a página pré-renderizada não vira esqueleto de carregamento por um
 *  instante antes de voltar. A escolha (direto ou preguiçoso) é feita uma vez por montagem, para nunca trocar o tipo do
 *  elemento de uma instância já montada (isso a remontaria e perderia o estado). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- mesma assinatura do React.lazy
export function lazyPre<T extends ComponentType<any>>(carregar: () => Promise<{ default: T }>) {
  let pronto: T | null = null;
  let pedido: Promise<{ default: T }> | null = null;
  const precarregar = () => (pedido ??= carregar().then((m) => { pronto = m.default ?? null; return m; }, (e) => { pedido = null; throw e; }));
  const Preguicoso = lazy(precarregar);
  function Componente(props: ComponentProps<T>) {
    const [direto] = useState(() => pronto);
    return direto ? createElement(direto, props) : createElement(Preguicoso, props);
  }
  Componente.precarregar = precarregar;
  return Componente;
}
