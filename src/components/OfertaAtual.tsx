import { HomeCourseLink } from './HomeCourseLink';
import { homeText as h } from '../i18n/home';
import { precosDo, FUNDADORES } from '../config/planos';
import { LOCALE } from '../i18n';
import { vitrineDo } from '../config/oferta-publica';
import { LIVROS_EM_PRODUCAO } from '../lib/livros';
import { analytics } from '../lib/analytics';
import { useEffect, useRef } from 'react';

/** Oferta que pode ser contratada hoje. Os detalhes e a confirmação ficam na página de assinatura. */
export function OfertaAtual() {
  const secao = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = secao.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { void analytics.capture('view_pricing', { page: 'home' }); observer.disconnect(); }
    }, { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // Reais no .com.br (3 blocos: Mensal, Anual, Plus); dólares no .com (2 blocos: Monthly e Annual, só cartão). Mesma fonte da /assinatura.
  const V = vitrineDo(LOCALE.codigo);
  const P = precosDo(LOCALE.codigo);
  const emReais = P.moeda === 'BRL';
  type Plano = { nome: string; preco: string; detalhe: string; id: string; equivMes?: string; selo?: string; destaque?: boolean };
  const planos: Plano[] = [
    { nome: 'Mensal', preco: P.mensal, detalhe: emReais ? 'por mês · renovação automática · cancele em 2 cliques' : 'por mês · renovação automática', id: 'mensal' },
    emReais
      ? { nome: 'Anual', preco: `12× ${P.anualMes}`, detalhe: `${P.anual} no cartão ou boleto · pagamento único`, equivMes: `${P.anualPix} à vista no Pix (${P.anualPixMes}/mês)`, id: 'anual', selo: 'Mais escolhido · até 12×', destaque: true }
      : { nome: 'Anual', preco: P.anual, detalhe: '12 meses · pagamento único', id: 'anual', equivMes: `≈ ${P.anualMes} ${h('por mês')}`, selo: h('Menor preço por mês'), destaque: true },
    ...(emReais ? [{ nome: 'Linvuu Plus', preco: P.plus, detalhe: 'por mês · todos os 6 cursos + encontro mensal ao vivo em grupo', id: 'plus' }] : []),
  ];
  return <section ref={secao} className="br-plans-wrap br-live-plans br-motion-item" id="planos" aria-labelledby="oferta-titulo">
    <div className="br-section">
      <div className="br-section-head"><div><h2 id="oferta-titulo">{V.planosTitulo}</h2></div><p>{V.planosLead}</p></div>
      <div className={emReais ? 'br-plans' : 'br-plans br-plans-2'}>{planos.map(p => <article className={p.destaque ? 'br-plan br-plan-destaque' : 'br-plan'} key={p.id}>
        {p.selo && <span className="br-plan-selo">{p.selo}</span>}
        <span className="br-plan-name">{h(p.nome)}</span><h3>{p.preco}</h3><p>{emReais ? p.detalhe : h(p.detalhe)}</p>
        {p.equivMes && <p className="br-plan-equiv">{p.equivMes}</p>}
        <HomeCourseLink cta="home_plano" to={`/assinatura?plano=${p.id}#oferta-atual`} className="br-button" onClick={() => { void analytics.capture('select_plan', { page: 'home', billing_plan: p.id }); }}>{h('Ver condições do plano')} <span aria-hidden="true">↗</span></HomeCourseLink>
      </article>)}</div>
      {emReais && FUNDADORES && <p className="br-plan-note">Ex-aluno da Udemy? Use o código <strong>{FUNDADORES.codigo}</strong> no pagamento do mensal: {FUNDADORES.precoMes} por mês, para sempre. Válido até {FUNDADORES.validade}.</p>}
      <p className="br-selo-garantia">{emReais ? 'Selo Zero Armadilha: cancele Mensal ou Plus em 2 cliques na sua conta (sem call center), o Anual nunca renova sozinho e reembolso integral em até 7 dias.' : 'No cancellation traps: cancel monthly yourself in 2 clicks on your account page, annual passes never auto-renew, and every plan carries a 7-day full refund.'}</p>
      <ul className="br-plan-notas">{[...V.planosNotas, h(LIVROS_EM_PRODUCAO)].map((n) => <li key={n}>{n}</li>)}</ul>
      <div className="br-current"><HomeCourseLink to="/cursos">{h('Experimentar duas aulas grátis')}</HomeCourseLink><HomeCourseLink to="/assinatura">{h('Ver todos os detalhes da assinatura')}</HomeCourseLink></div>
    </div>
  </section>;
}
