import {GlobalOffer,globalPlanTerms} from '../components/GlobalOffer';
import {gruposDoCurso} from '../lib/content';
import {StudentPanel} from '../components/StudentPanel';
import {offerFragment,practiceFragment,lessonDayFromPath,referringPractice, practicePath, recallPractice, rememberPractice} from '../lib/practiceReturn';
import Ritmo from '../components/Ritmo';
import { cursoDaAmostra } from '../components/ContinuidadeGratis';
import { destaqueConsentido } from '../lib/experimentoPlanos';
import { Fragment, useEffect, useRef, useState } from 'react';
import { perguntasDaAssinatura } from '../lib/perguntasAssinatura';
import { Autoria } from '../components/Autoria';
import { vitrineDo } from '../config/oferta-publica';
import { LIVROS_EM_PRODUCAO } from '../lib/livros';
import { homeText } from '../i18n/home';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { Plano } from '../lib/assinatura';
import { Navegacao } from '../components/Navegacao';
import { useAuth } from '../lib/AuthContext';
import { abrir, useAssinatura, confirmarRetorno } from '../lib/assinatura';
import { AULAS_GRATIS, precosDo, FUNDADORES } from '../config/planos';
import { emailOficial } from '../config/site';
import { usePageTitle } from '../lib/usePageTitle';
import { data, LOCALE, useT } from '../i18n';
import { analytics, EVENTO_CONSENTIMENTO } from '../lib/analytics';
import { Avaliacoes } from '../components/Avaliacoes';
import '../site-publico.css';

export default function Assinatura() {
  const {usuario}=useAuth();
  return <AccountPage key={usuario?.uid??null}/>;
}
function AccountPage() {
  const t = useT();
  const s = t.assinatura;
  const route=useLocation();
  const origem = cursoDaAmostra(route.state?.amostra);
  const direct=route.key==='default'&&typeof document!=='undefined' ? referringPractice(document.referrer,window.location.origin) : undefined;
  const fragment=offerFragment(route.hash);
  const selected=practicePath(route.state?.practice,route.state?.studyId,route.state?.lessonDay,route.state?.scene);
  const practice=LOCALE.codigo!=='en'?undefined:route.state?.practice?selected:
    origem?practicePath('/curso/'+origem.id):fragment??direct??recallPractice();
  const day=practice?.day??(practice?lessonDayFromPath(practice.path):undefined);
  const offerHash=practiceFragment(practice&&{...practice,day});
  const group=practice && day ? gruposDoCurso(practice.id).find(g=>day>=g.dias[0]&&day<=g.dias[1]) : undefined;
  const language=practice?.id??origem?.id;
  const resume=practice && group && day ? '/curso/'+practice.id+'/dia/'+day : practice?.path;
  const courseName=practice?(cursoDaAmostra(practice.id)?.nome??practice.id.toUpperCase()):undefined;
  // Only starting checkout persists the selection. Previewing a plan uses history state.
  const [destaque, alterarDestaque] = useState<ReturnType<typeof destaqueConsentido>>();
  useEffect(()=>{
    const aplicar = () => alterarDestaque(destaqueConsentido());
    aplicar();
    window.addEventListener(EVENTO_CONSENTIMENTO,aplicar);
    window.addEventListener('storage',aplicar);
    return ()=>{window.removeEventListener(EVENTO_CONSENTIMENTO,aplicar);window.removeEventListener('storage',aplicar);};
  },[]);
  const V = vitrineDo(LOCALE.codigo);
  const faq = perguntasDaAssinatura(LOCALE.codigo);
  const email = emailOficial();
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
  const [params] = useSearchParams();
  // Retorno do Stripe não é confirmação de pagamento (Pix e boleto são assíncronos).
  useEffect(() => { if (params.get('ok') === '1') void analytics.capture('checkout_returned', { page: 'plans',study_language:language }); }, [params,language]);

  const voltou = params.get('ok') === '1';
  const sessaoRetorno = params.get('session_id');
  const validSession = sessaoRetorno && /^cs_[a-zA-Z0-9_]{1,230}$/.test(sessaoRetorno) ? sessaoRetorno : null;
  const compraMedida = useRef<string | null>(null);
  useEffect(() => {
    if (!voltou || !sessaoRetorno || !usuario || !a.ativa || analytics.choice() !== 'yes' || compraMedida.current === sessaoRetorno) return;
    let vivo = true;
    void confirmarRetorno(sessaoRetorno).then(async r => {
      if (!vivo || !r.pago || !r.ativa || compraMedida.current === sessaoRetorno) return;
      compraMedida.current = sessaoRetorno;
      // Não enviar o identificador da sessão ou do usuário. Evento de diagnóstico
      // do retorno; receita e conversão única continuam sendo medidas no servidor.
      await analytics.capture('purchase_verified_client', { page: 'plans', billing_plan: r.plano, study_language:language,
        domain: LOCALE.codigo === 'pt-BR' ? 'linvuu.com.br' : 'linvuu.com', currency: r.moeda?.toUpperCase() });
    }).catch(() => {});
    return () => { vivo = false; };
  }, [voltou, sessaoRetorno, usuario, a.ativa]);
  const pendente = voltou && !!usuario && !a.ativa;
  const tentativas = useRef(0);
  useEffect(() => {
    if (!voltou || !usuario) { tentativas.current = 0; return; }
    if (a.ativa || a.carregando || tentativas.current >= 5) return;
    // A consulta de status renova o cache no servidor após 10 s. Nunca reabre o checkout.
    const timer = window.setTimeout(() => {
      tentativas.current++;
      a.recarregar();
    }, 12_000);
    return () => window.clearTimeout(timer);
  }, [voltou, usuario, a.ativa, a.carregando, a.recarregar]);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [meioAno, setMeioAno] = useState<'anual' | 'anual-pix'>('anual');
  const nav = useNavigate();
  const PLANOS: Plano[] = ['mensal', 'anual', 'anual-pix', 'plus'];
  const pt = LOCALE.codigo === 'pt-BR';
  const brl = P.moeda === 'BRL';
  const pedido = params.get('plano') as Plano | null;
  const cancelled = !pt && !voltou && params.get('cancelled')==='1';
  const auto = !voltou && !cancelled && params.get('auto') === '1';
  const autoDisparado = useRef(false);
  const escolhido0 = pedido && PLANOS.includes(pedido) && (brl || pedido === 'mensal' || pedido === 'anual') ? pedido : null; // no .com (dólares) só existem mensal e anual
  const escolhido = escolhido0;
  const pronto = !carregando && (!usuario || !a.carregando) && !a.ativa && !a.indisponivel && !voltou;
  const variante = pronto && !escolhido ? destaque : undefined;
  const visto = useRef(false);
  const planCards = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if(!pronto || visto.current || !analytics.configured()) return;
    if(pt){
      if(analytics.choice()!=='yes' || (!escolhido && !variante))return;
      visto.current=true;
      void analytics.capture('view_pricing',{page:'plans',study_language:language,plan_highlight:variante});
      return;
    }
    const cards = planCards.current;
    if (!cards) return;
    let visible = false;
    const register = () => {
      if (!visible || visto.current || analytics.choice()!=='yes') return;
      visto.current = true;
      void analytics.capture('view_pricing',{page:'plans',study_language:language,plan_highlight:variante});
    };
    const observer = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      register();
    });
    observer.observe(cards);
    window.addEventListener(EVENTO_CONSENTIMENTO,register);
    return () => { observer.disconnect(); window.removeEventListener(EVENTO_CONSENTIMENTO,register); };
  }, [pt,pronto,escolhido,language,variante]);
  useEffect(() => {
    if (escolhido === 'anual' || escolhido === 'anual-pix') setMeioAno(escolhido);
  }, [escolhido]);
  useEffect(() => {
    if (!usuario || carregando || a.carregando || a.ativa || a.indisponivel || !escolhido || !auto || autoDisparado.current) return;
    autoDisparado.current = true;
    const next = new URLSearchParams(params);
    next.delete('auto');
    nav({pathname:route.pathname,search:next.toString(),hash:offerHash},{replace:true,state:route.state});
    setOcupado(true);
    setErro('');
    void abrir('checkout', escolhido, practice&&{...practice,day}).catch((e) => {
      void analytics.capture('checkout_error', { page: 'plans',study_language:language, billing_plan: escolhido });
      setErro((e as Error).message);
      setOcupado(false);
    });
  }, [usuario, carregando, a.carregando, a.ativa, a.indisponivel, escolhido, auto, params, nav, route.pathname, offerHash]);
  const nomePlano: Record<Plano, string> = { mensal: s.mensal, anual: s.anoBtn, 'anual-pix': s.anoPixBtn, plus: s.plusBtn };
  const ir = async (t: 'checkout' | 'portal', plano?: Plano) => {
    if(t==='checkout'&&!pt&&usuario&&a.indisponivel)return;
    if(t==='checkout'&&!pt)rememberPractice(practice?.path,practice?.id,day,practice?.scene);
    if (t === 'checkout') void analytics.capture('select_plan', { page: 'plans', billing_plan: plano, study_language:language, plan_highlight:variante });
    // Visitante: vê os preços, mas o pagamento exige conta. O plano escolhido volta marcado com auto=1 para abrir o checkout logo após o login.
    if (!usuario) { nav(`/cadastro?proximo=${encodeURIComponent(`/assinatura?plano=${plano ?? 'mensal'}&auto=1${pt?'':offerHash}`)}`); return; }
    setOcupado(true); setErro('');
    try { await abrir(t, plano, practice&&{...practice,day}); } catch (e) {
      if (t === 'checkout' && plano) void analytics.capture('checkout_error', { page: 'plans',study_language:language, billing_plan: plano });
      setErro((e as Error).message); setOcupado(false);
    }
  };
  const signInReturn='/assinatura?ok=1'+(validSession?'&session_id='+encodeURIComponent(validSession):'')+offerHash;
  const planTerms=!pt&&(escolhido==='mensal'||escolhido==='anual') ? globalPlanTerms(escolhido) : null;
  return (
    <div className={pt ? 'pagina site-publico site-assinatura' : 'pagina'}>
      <Navegacao pai="/" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: s.titulo }]} />
      {/* h1 com a intenção de quem chega aqui: preço (auditoria seo-skills/marketingskills, 13/11/2026). */}
      <h1 className="pagina-h1">{pt ? 'Planos e preços da Linvuu' : usuario?'My account':'Linvuu pricing'}</h1>
      <div id="oferta-atual" />
      {!pt&&usuario&&import.meta.env.VITE_ALVO!=='apk'&&<StudentPanel unavailable={a.indisponivel} retry={a.recarregar}/>}
      {usuario && <Ritmo />}
      {!pt&&usuario&&<h2 className="pagina-h2" id="account-access" tabIndex={-1}>Plan and access</h2>}
      {carregando || (usuario && a.carregando) ? <p className="resultado" role="status">{t.geral.carregando}</p> : (
        <div className="texto-legal lv-assinatura">
          {practice&&<p className="nota" data-offer-context="">
            {group&&day&&<><strong>Lesson {group.aula}, session {day-group.dias[0]+1}</strong><br/></>}<Link data-practice-return="" state={practice.path==="/travel-phrasebook"?{language:practice.id,scene:practice.scene}:undefined} to={practice.path}>{a.ativa?'Return to previous practice':'Return to practice'} · {courseName}</Link></p>}
          {cancelled && !a.ativa && <p className="nota" role="status">You returned from checkout. Review your plans below before continuing.</p>}
          {pendente && (
            <section className="nota" role="status">
              <h2>{pt ? 'Aguardando confirmação do pagamento' : 'Waiting for payment confirmation'}</h2>
              <p>{pt ? 'Se você já pagou, não pague novamente. O acesso será liberado após a confirmação.' : 'If you already paid, please do not pay again. Access opens once payment is confirmed.'}</p>
              <p>{s.recebido} <button type="button" className="link-btn" onClick={a.recarregar}>{s.atualize}</button>.</p>
              <Link to="/contato">{pt ? 'Preciso de ajuda' : 'Contact support'}</Link>
            </section>
          )}
          {voltou && !usuario && <Link className="btn btn-primary" to={'/entrar?proximo='+encodeURIComponent(pt?'/assinatura?ok=1':signInReturn)}>{pt ? 'Entrar para consultar meu acesso' : 'Sign in to check my access'}</Link>}
          {usuario && a.indisponivel && <p className="erro" role="alert">{s.indisponivel}</p>}
          {usuario && !voltou && escolhido && !a.ativa && (
            <div className="nota lv-assinatura-escolhido" role="status">
              <span>{planTerms?<><strong>{planTerms.name} · {planTerms.amount}</strong><br/>{planTerms.terms}</>:s.escolhido(nomePlano[escolhido])}</span>
              <button type="button" className="btn btn-primary" onClick={() => ir('checkout', escolhido)} disabled={ocupado||a.indisponivel} data-cta="assinatura_continuar">{ocupado ? t.geral.abrindo : s.continuarPagamento}</button>
            </div>
          )}
          {usuario && a.ativa ? (
            <>
              {a.via === 'trimestral' ? (
                <p><strong>{pt ? 'Seu pacote de acesso está ativo' : 'Your pass is active'}</strong>{a.ate ? s.ate(data(a.ate)) : ''}. {s.semRenovacao}</p>
              ) : (
                <>
                  <p><strong>{s.ativa}</strong>{a.cancelaEm ? s.termina(data(a.cancelaEm)) : ''} {s.liberados}</p>
                  {a.via === 'play' ? (
                    <a href="https://play.google.com/store/account/subscriptions">{pt ? 'Gerenciar no Google Play' : 'Manage on Google Play'}</a>
                  ) : <button type="button" className="btn btn-primary" onClick={() => ir('portal')} disabled={ocupado} data-cta="assinatura_gerenciar">{s.gerenciar}</button>}
                </>
              )}
              {!pt&&resume&&<p><Link data-lesson-resume="" className="btn btn-primary" to={resume}>
                {group&&day ? 'Continue '+courseName+' · Lesson '+group.aula+', session '+(day-group.dias[0]+1) : 'Continue '+courseName} →
              </Link></p>}
              <p><Link className={resume&&!pt?"btn btn-ghost":"btn btn-primary"} to="/cursos">{pt ? 'Acessar meus cursos' : 'Go to my courses'}</Link></p>
              <p>{s.reembolso} <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a>.</p>
            </>
          ) : voltou ? null : (
            <>
              {pt && (origem ? <div className="nota">
                <strong>{origem.nome} · {pt?'Aula 3':'Lesson 3'} · {origem.titulo}</strong>
                <p>{pt?'Todos os planos liberam esta aula após a confirmação do pagamento. As duas primeiras continuam grátis.':'Every plan unlocks this lesson after payment is confirmed. The first two lessons stay free.'}</p>
                <a href="#opcoes-planos" data-cta="amostra_comparar">{pt?'Comparar preços':'Compare prices'}</a> · <Link data-cta="amostra_retomar" to={'/curso/'+origem.id}>{pt?'Voltar ao curso':'Back to course'}</Link>
              </div> : <p>{s.intro(AULAS_GRATIS)}</p>)}
              {pt && !origem && <p><Link className="btn btn-ghost" to="/cursos">{pt ? 'Testar 2 aulas grátis, sem cartão' : 'Try 2 free lessons, no card'}</Link></p>}
              {pt && !usuario && <p className="nota lv-assinatura-conta">{s.semConta} <Link to={'/entrar?proximo='+encodeURIComponent('/assinatura'+offerHash)}>{s.jaTemConta}</Link></p>}
              {pt?<><h2 className="pagina-h2">{V.planosTitulo}</h2><p>{V.planosLead}</p></>:<GlobalOffer firstLesson={practice?'/curso/'+practice.id+'/dia/1':'/cursos'}/>}
              {/* Três cartões no .com.br (Mensal, Anual, Linvuu Plus) e dois no .com (Monthly, Annual), todos com mesma altura. */}
              {!pt&&<p>Choose a plan, sign in, then pay through Stripe. <Link to={'/entrar?proximo='+encodeURIComponent('/assinatura'+offerHash)}>Already have an account?</Link></p>}
              <div ref={planCards} id="opcoes-planos" style={{scrollMarginTop:96}} className={`lv-planos lv-planos-${brl ? 3 : 2}`}>
                <div className={`lv-plano ${variante === 'mensal' ? 'lv-plano-dest' : ''} ${escolhido === 'mensal' ? 'lv-plano-escolhido' : ''}`}>
                  {variante==='mensal' && <span className="lv-plano-selo">{pt?'Mês a mês':'Month to month'}</span>}
                  <h3>{pt?s.mensal:'Monthly subscription'}</h3>
                  <p className="lv-plano-preco">{P.mensal}<span>{s.porMes}</span></p>
                  <p>{pt?s.mensalTxt:globalPlanTerms('mensal').terms}</p>
                  {brl && FUNDADORES && <p className="lv-fundadores-txt">Ex-aluno da Udemy? Use o código <strong>{FUNDADORES.codigo}</strong> no pagamento: {FUNDADORES.precoMes} por mês, para sempre. Válido até {FUNDADORES.validade}.</p>}
                  <button type="button" className="btn btn-primary" onClick={() => ir('checkout', 'mensal')} disabled={ocupado||(!pt&&!!usuario&&a.indisponivel)} aria-label={pt?undefined:"Choose monthly · "+P.mensal+" USD each month, renews automatically"} data-cta="assinatura_mensal">{ocupado ? t.geral.abrindo : pt?s.assinarBtn:'Choose monthly'}</button>
                  <p className="lv-garantia"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{s.garantiaMensal}</span></p>
                </div>
                <div className={`lv-plano ${variante === 'mensal' ? '' : 'lv-plano-dest'} ${escolhido === 'anual' || escolhido === 'anual-pix' ? 'lv-plano-escolhido' : ''}`}>
                  {variante!=='mensal' && <span className="lv-plano-selo">{s.menorPrecoMes}</span>}
                  <h3>{pt?s.dozeMeses:'12-month pass'}</h3>
                  {brl && (
                    <div className="lv-meio" role="radiogroup" aria-label="Forma de pagamento anual">
                      {(['anual', 'anual-pix'] as const).map((m) => (
                        <button key={m} type="button" role="radio" aria-checked={meioAno === m} className={meioAno === m ? 'on' : ''} onClick={() => setMeioAno(m)}>{m === 'anual' ? 'Cartão 12× / boleto' : 'Pix à vista'}</button>
                      ))}
                    </div>
                  )}
                  <p className="lv-plano-preco">{brl ? (meioAno === 'anual-pix' ? P.anualPix : `12× ${P.anualMes}`) : P.anual}<span>{brl ? (meioAno === 'anual-pix' ? s.noPix : `${P.anual}${s.cartaoBoleto}`) : ' total'}</span></p>
                  <p className="lv-plano-equiv">{brl ? (meioAno === 'anual-pix' ? s.equivMes(P.anualPixMes) : `Ou ${P.anualPix} à vista no Pix (${P.anualPixMes}/mês)`) : s.equivMes(P.anualMes)}</p>
                  <p>{brl && meioAno === 'anual-pix' ? s.anoPixTxt : pt?s.anoTxt:globalPlanTerms('anual').terms}</p>
                  <button type="button" className="btn btn-primary" onClick={() => ir('checkout', brl ? meioAno : 'anual')} disabled={ocupado||(!pt&&!!usuario&&a.indisponivel)} aria-label={pt?undefined:"Choose 12 months · "+P.anual+" USD total, no renewal"} data-cta={brl && meioAno === 'anual-pix' ? 'assinatura_anual_pix' : 'assinatura_anual'}>{ocupado ? t.geral.abrindo : (brl && meioAno === 'anual-pix' ? s.anoPixBtn : pt?s.anoBtn:'Choose 12 months')}</button>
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
              {pt && <><h2 className="pagina-h2">Como escolher um plano da Linvuu?</h2>
              <p>Você pode experimentar as duas primeiras aulas de cada curso gratuitamente antes de assinar. Os planos Mensal e Linvuu Plus renovam todo mês e podem ser cancelados em 2 cliques dentro da conta, enquanto o plano Anual é pagamento único (em até 12× no cartão ou à vista no Pix) — sem renovação surpresa.</p></>}
              <Autoria />
              {pt && <div className="tabela-rolagem" role="region" tabIndex={0} aria-label={pt ? 'Comparação dos planos' : 'Plan comparison'}><table className="tabela"><caption>{pt ? 'Comparação dos planos' : 'Plan comparison'}</caption><thead><tr><th scope="col">{pt ? 'Plano' : 'Plan'}</th><th scope="col">{pt ? 'Preço' : 'Price'}</th></tr></thead><tbody>
                <tr><th scope="row">{s.mensal}</th><td>{pt ? `${P.mensal}/mês` : `${P.mensal}/month`}</td></tr>
                <tr><th scope="row">{s.dozeMeses}</th><td>{brl ? `${P.anual} (até 12× de ${P.anualMes}) ou ${P.anualPix} no Pix` : P.anual}</td></tr>
                {brl && <tr><th scope="row">{s.plusTitulo}</th><td>{P.plus}/mês</td></tr>}
              </tbody></table></div>}
              <section className="lv-anti-armadilha" aria-labelledby="selo-anti-armadilha-t">
                <h3 id="selo-anti-armadilha-t">{pt ? 'Selo Zero Armadilha de Cancelamento' : 'Billing, cancellation and refunds'}</h3>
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
                      <li><strong>Monthly cancellation:</strong> manage your subscription in your account.</li>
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
          {!a.ativa && (
            <section aria-labelledby="faq-assinatura" className="lv-faq-assinatura">
              <h2 id="faq-assinatura" className="pagina-h2">{faq.titulo}</h2>
              {faq.itens.map(({ pergunta, resposta, comEmail }) => (
                <Fragment key={pergunta}>
                  <h3>{pergunta}</h3>
                  <p>{resposta}{comEmail && <> <a href={`mailto:${email}`}>{email}</a>.</>}</p>
                </Fragment>
              ))}
            </section>
          )}
          {erro && <p className="erro" role="alert">{erro} {!pt&&<Link to="/contato">Get payment help</Link>}</p>}
          <Avaliacoes />
          <p><Link to="/contato#equipes">{pt ? 'Consultar opções para equipes' : 'Ask about learning as a team'}</Link></p>
          <p><Link to="/termos">{s.termos}</Link></p>
        </div>
      )}
    </div>
  );
}
