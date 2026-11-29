import { Autoria } from '../components/Autoria';
import { vitrineDo } from '../config/oferta-publica';
import { LIVROS_EM_PRODUCAO } from '../lib/livros';
import { homeText } from '../i18n/home';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { Plano } from '../lib/assinatura';
import { Navegacao } from '../components/Navegacao';
import { useAuth } from '../lib/AuthContext';
import { abrir, useAssinatura } from '../lib/assinatura';
import { AULAS_GRATIS, precosDo, FUNDADORES } from '../config/planos';
import { emailOficial } from '../config/site';
import { usePageTitle } from '../lib/usePageTitle';
import { data, LOCALE, useT } from '../i18n';
import { analytics } from '../lib/analytics';
import { Avaliacoes } from '../components/Avaliacoes';
import '../site-publico.css';

export default function Assinatura() {
  const t = useT();
  const s = t.assinatura;
  const V = vitrineDo(LOCALE.codigo);
  const P = precosDo(LOCALE.codigo); // reais no .com.br (3 blocos); dólares no .com (2 blocos)
  usePageTitle(
    LOCALE.codigo === 'pt-BR' ? 'Planos e preços' : 'Linvuu pricing',
    LOCALE.codigo === 'pt-BR'
      ? `Aprenda idiomas com a Linvuu: mensal ${P.mensal}, anual em até 12× de ${P.anualMes} ou ${P.anualPix} no Pix, e Linvuu Plus. 2 aulas grátis.`
      : undefined,
    ['pt-BR'],
    LOCALE.codigo !== 'pt-BR',
  );
  const { usuario, carregando } = useAuth();
  const a = useAssinatura();
  const [params, setParams] = useSearchParams();
  // Retorno do Stripe não é confirmação de pagamento (Pix e boleto são assíncronos).
  useEffect(() => { if (params.get('ok') === '1') void analytics.capture('checkout_returned', { page: 'plans' }); }, [params]);
  useEffect(() => { void analytics.capture('view_pricing', { page: 'plans' }); }, []);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [meioAno, setMeioAno] = useState<'anual' | 'anual-pix'>('anual');
  const nav = useNavigate();
  const PLANOS: Plano[] = ['mensal', 'anual', 'anual-pix', 'plus'];
  const pt = LOCALE.codigo === 'pt-BR';
  const brl = P.moeda === 'BRL';
  const pedido = params.get('plano') as Plano | null;
  const auto = params.get('auto') === '1';
  const autoDisparado = useRef(false);
  const escolhido0 = pedido && PLANOS.includes(pedido) && (brl || pedido === 'mensal' || pedido === 'anual') ? pedido : null; // no .com (dólares) só existem mensal e anual
  const escolhido = escolhido0;
  useEffect(() => {
    if (escolhido === 'anual' || escolhido === 'anual-pix') setMeioAno(escolhido);
  }, [escolhido]);
  useEffect(() => {
    if (!usuario || carregando || a.carregando || a.ativa || a.indisponivel || !escolhido || !auto || autoDisparado.current) return;
    autoDisparado.current = true;
    const next = new URLSearchParams(params);
    next.delete('auto');
    setParams(next, { replace: true });
    setOcupado(true);
    setErro('');
    void abrir('checkout', escolhido).catch((e) => {
      void analytics.capture('checkout_error', { page: 'plans', billing_plan: escolhido });
      setErro((e as Error).message);
      setOcupado(false);
    });
  }, [usuario, carregando, a.carregando, a.ativa, a.indisponivel, escolhido, auto, params, setParams]);
  const nomePlano: Record<Plano, string> = { mensal: s.mensal, anual: s.anoBtn, 'anual-pix': s.anoPixBtn, plus: s.plusBtn };
  const ir = async (t: 'checkout' | 'portal', plano?: Plano) => {
    if (t === 'checkout') void analytics.capture('select_plan', { page: 'plans', billing_plan: plano });
    // Visitante: vê os preços, mas o pagamento exige conta. O plano escolhido volta marcado com auto=1 para abrir o checkout logo após o login.
    if (!usuario) { nav(`/cadastro?proximo=${encodeURIComponent(`/assinatura?plano=${plano ?? 'mensal'}&auto=1`)}`); return; }
    setOcupado(true); setErro('');
    try { await abrir(t, plano); } catch (e) {
      if (t === 'checkout' && plano) void analytics.capture('checkout_error', { page: 'plans', billing_plan: plano });
      setErro((e as Error).message); setOcupado(false);
    }
  };
  return (
    <div className={pt ? 'pagina site-publico site-assinatura' : 'pagina'}>
      <Navegacao pai="/" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: s.titulo }]} />
      {/* h1 com a intenção de quem chega aqui: preço (auditoria seo-skills/marketingskills, 13/11/2026). */}
      <h1 className="pagina-h1">{pt ? 'Planos e preços da Linvuu' : 'Linvuu pricing'}</h1>
      <div id="oferta-atual" />
      {carregando || (usuario && a.carregando) ? <p className="resultado" role="status">{t.geral.carregando}</p> : (
        <div className="texto-legal lv-assinatura">
          {params.get('ok') && !a.ativa && <p className="nota">{s.recebido} <button type="button" className="link-btn" onClick={a.recarregar}>{s.atualize}</button>.</p>}
          {usuario && a.indisponivel && <p className="erro" role="alert">{s.indisponivel}</p>}
          {usuario && escolhido && !a.ativa && (
            <div className="nota lv-assinatura-escolhido" role="status">
              <span>{s.escolhido(nomePlano[escolhido])}</span>
              <button type="button" className="btn btn-primary" onClick={() => ir('checkout', escolhido)} disabled={ocupado} data-cta="assinatura_continuar">{ocupado ? t.geral.abrindo : s.continuarPagamento}</button>
            </div>
          )}
          {usuario && a.ativa ? (
            <>
              {a.via === 'trimestral' ? (
                <p><strong>{pt ? 'Seu pacote de acesso está ativo' : 'Your pass is active'}</strong>{a.ate ? s.ate(data(a.ate)) : ''}. {s.semRenovacao}</p>
              ) : (
                <>
                  <p><strong>{s.ativa}</strong>{a.cancelaEm ? s.termina(data(a.cancelaEm)) : ''} {s.liberados}</p>
                  <button type="button" className="btn btn-primary" onClick={() => ir('portal')} disabled={ocupado} data-cta="assinatura_gerenciar">{s.gerenciar}</button>
                </>
              )}
              <p>{s.reembolso} <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a>.</p>
            </>
          ) : (
            <>
              <p>{s.intro(AULAS_GRATIS)}</p>
              <p><Link className="btn btn-ghost" to="/cursos">{pt ? 'Testar 2 aulas grátis, sem cartão' : 'Try 2 free lessons, no card'}</Link></p>
              {!usuario && <p className="nota lv-assinatura-conta">{s.semConta} <Link to="/entrar?proximo=/assinatura">{s.jaTemConta}</Link></p>}
              <h2 className="pagina-h2">{pt ? 'Como escolher um plano da Linvuu?' : 'How can I choose a Linvuu plan?'}</h2>
              <p>{pt ? 'Você pode experimentar as duas primeiras aulas de cada curso gratuitamente antes de assinar. Os planos Mensal e Linvuu Plus renovam todo mês e podem ser cancelados em 2 cliques dentro da conta, enquanto o plano Anual é pagamento único (em até 12× no cartão ou à vista no Pix) — sem renovação surpresa.' : 'You can try the first two lessons of each course for free before subscribing. Plans give you access to the platform content, and you can compare the available prices below. The monthly plan renews automatically; the annual plan is a one-time payment for twelve months.'}</p>
              <Autoria />
              <div className="tabela-rolagem" role="region" tabIndex={0} aria-label={pt ? 'Comparação dos planos' : 'Plan comparison'}><table className="tabela"><caption>{pt ? 'Comparação dos planos' : 'Plan comparison'}</caption><thead><tr><th scope="col">{pt ? 'Plano' : 'Plan'}</th><th scope="col">{pt ? 'Preço' : 'Price'}</th></tr></thead><tbody>
                <tr><th scope="row">{s.mensal}</th><td>{pt ? `${P.mensal}/mês` : `${P.mensal}/month`}</td></tr>
                <tr><th scope="row">{s.dozeMeses}</th><td>{brl ? `${P.anual} (até 12× de ${P.anualMes}) ou ${P.anualPix} no Pix` : P.anual}</td></tr>
                {brl && <tr><th scope="row">{s.plusTitulo}</th><td>{P.plus}/mês</td></tr>}
              </tbody></table></div>
              <h2 className="pagina-h2">{V.planosTitulo}</h2>
              <p>{V.planosLead}</p>
              {/* Três cartões no .com.br (Mensal, Anual, Linvuu Plus) e dois no .com (Monthly, Annual), todos com mesma altura. */}
              <div className={`lv-planos lv-planos-${brl ? 3 : 2}`}>
                <div className={`lv-plano ${escolhido === 'mensal' ? 'lv-plano-escolhido' : ''}`}>
                  <h3>{s.mensal}</h3>
                  <p className="lv-plano-preco">{P.mensal}<span>{s.porMes}</span></p>
                  <p>{s.mensalTxt}</p>
                  {brl && FUNDADORES && <p className="lv-fundadores-txt">Ex-aluno da Udemy? Use o código <strong>{FUNDADORES.codigo}</strong> no pagamento: {FUNDADORES.precoMes} por mês, para sempre. Válido até {FUNDADORES.validade}.</p>}
                  <button type="button" className="btn btn-primary" onClick={() => ir('checkout', 'mensal')} disabled={ocupado} data-cta="assinatura_mensal">{ocupado ? t.geral.abrindo : s.assinarBtn}</button>
                  <p className="lv-garantia"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{s.garantiaMensal}</span></p>
                </div>
                <div className={`lv-plano lv-plano-dest ${escolhido === 'anual' || escolhido === 'anual-pix' ? 'lv-plano-escolhido' : ''}`}>
                  <span className="lv-plano-selo">{s.menorPrecoMes}</span>
                  <h3>{s.dozeMeses}</h3>
                  {brl && (
                    <div className="lv-meio" role="radiogroup" aria-label="Forma de pagamento anual">
                      {(['anual', 'anual-pix'] as const).map((m) => (
                        <button key={m} type="button" role="radio" aria-checked={meioAno === m} className={meioAno === m ? 'on' : ''} onClick={() => setMeioAno(m)}>{m === 'anual' ? 'Cartão 12× / boleto' : 'Pix à vista'}</button>
                      ))}
                    </div>
                  )}
                  <p className="lv-plano-preco">{brl ? (meioAno === 'anual-pix' ? P.anualPix : `12× ${P.anualMes}`) : P.anual}<span>{brl ? (meioAno === 'anual-pix' ? s.noPix : `${P.anual}${s.cartaoBoleto}`) : s.cartaoBoleto}</span></p>
                  <p className="lv-plano-equiv">{brl ? (meioAno === 'anual-pix' ? s.equivMes(P.anualPixMes) : `Ou ${P.anualPix} à vista no Pix (${P.anualPixMes}/mês)`) : s.equivMes(P.anualMes)}</p>
                  <p>{brl && meioAno === 'anual-pix' ? s.anoPixTxt : s.anoTxt}</p>
                  <button type="button" className="btn btn-primary" onClick={() => ir('checkout', brl ? meioAno : 'anual')} disabled={ocupado} data-cta={brl && meioAno === 'anual-pix' ? 'assinatura_anual_pix' : 'assinatura_anual'}>{ocupado ? t.geral.abrindo : (brl && meioAno === 'anual-pix' ? s.anoPixBtn : s.anoBtn)}</button>
                  <p className="lv-garantia"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{s.garantiaUnico}</span></p>
                </div>
                {brl && (
                  <div className={`lv-plano ${escolhido === 'plus' ? 'lv-plano-escolhido' : ''}`}>
                    <h3>{s.plusTitulo}</h3>
                    <p className="lv-plano-preco">{P.plus}<span>{s.porMes}</span></p>
                    <p>{s.plusTxt}</p>
                    <button type="button" className="btn btn-primary" onClick={() => ir('checkout', 'plus')} disabled={ocupado} data-cta="assinatura_plus">{ocupado ? t.geral.abrindo : s.plusBtn}</button>
                    <p className="lv-garantia"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{s.garantiaMensal}</span></p>
                  </div>
                )}
              </div>
              <section className="lv-anti-armadilha" aria-labelledby="selo-anti-armadilha-t">
                <h3 id="selo-anti-armadilha-t">{pt ? 'Selo Zero Armadilha de Cancelamento' : 'No-Trap Cancellation Guarantee'}</h3>
                <ul>
                  {pt ? (
                    <>
                      <li><strong>Sem call center nem WhatsApp para sair:</strong> no Mensal ou Plus, você cancela sozinho em 2 cliques dentro da sua conta.</li>
                      <li><strong>Anual sem cobrança surpresa:</strong> pagamento único (12× no cartão, boleto ou Pix à vista) — nunca renova sozinho.</li>
                      <li><strong>Reembolso simples em até 7 dias:</strong> pediu dentro de 7 dias, devolvemos 100% sem interrogatório.</li>
                      <li><strong>Um único acesso:</strong> todos os cursos publicados no site incluídos na mesma conta, sem cobrar por idioma extra.</li>
                    </>
                  ) : (
                    <>
                      <li><strong>2-click self-serve cancel:</strong> cancel Monthly directly from your account page — no calls or forms.</li>
                      <li><strong>No surprise auto-renewal on annual:</strong> the 12-month pass is a one-time payment that ends cleanly.</li>
                      <li><strong>7-day full refund:</strong> ask within 7 days and get a full refund without hoops.</li>
                      <li><strong>One membership, all published courses:</strong> no per-language add-on fees.</li>
                    </>
                  )}
                </ul>
              </section>
              <ul className="lv-notas-planos">{[...V.planosNotas, ...(pt ? [homeText(LIVROS_EM_PRODUCAO)] : [])].map((n) => <li key={n}>{n}</li>)}</ul>
            </>
          )}
          {!a.ativa && (pt
            ? <section aria-labelledby="faq-assinatura" className="lv-faq-assinatura"><h2 id="faq-assinatura" className="pagina-h2">Dúvidas sobre a assinatura</h2>
                <h3>É seguro pagar?</h3><p>O pagamento é processado pela Stripe, que também cuida do cartão. A Linvuu não vê nem guarda o número do seu cartão.</p>
                <h3>E se eu não gostar?</h3><p>Você tem reembolso integral em até 7 dias. É só escrever para <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a>.</p>
                <h3>Como cancelo?</h3><p>Nos planos Mensal e Plus, pelo botão de gerenciar nesta página ou em /conta, quando quiser. O plano Anual de 12 meses é pagamento único: não renova sozinho.</p>
                <h3>Posso experimentar sem cartão?</h3><p>As {AULAS_GRATIS} primeiras aulas de cada curso são gratuitas, sem cartão.</p>
                <h3>Como funcionam o Pix e o parcelamento?</h3><p>Você pode parcelar o plano anual em até 12× de {P.anualMes} ({P.anual}) no cartão ou pagar à vista no Pix por {P.anualPix}.</p></section>
            : <section aria-labelledby="faq-assinatura" className="lv-faq-assinatura"><h2 id="faq-assinatura" className="pagina-h2">Questions about the subscription</h2>
                <h3>Can I try it without a card?</h3><p>The first {AULAS_GRATIS} lessons of every course are free, with no card required.</p>
                <h3>What currency are the prices in?</h3><p>US dollars: {P.mensal} a month or {P.anual} for 12 months, paid by card.</p>
                <h3>Is paying safe?</h3><p>Payment is processed by Stripe. Linvuu never sees or stores your card number.</p>
                <h3>What if I do not like it?</h3><p>You get a full refund within 7 days. Write to <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a>.</p>
                <h3>How do I cancel?</h3><p>The monthly plan can be cancelled any time with the manage button on this page. The 12-month plan is a one-time payment and does not renew.</p></section>)}
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Avaliacoes />
          <p><Link to="/termos">{s.termos}</Link></p>
        </div>
      )}
    </div>
  );
}
