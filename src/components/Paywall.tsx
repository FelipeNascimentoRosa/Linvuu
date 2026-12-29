import {rememberPractice} from '../lib/practiceReturn';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Botao, BotaoLink } from './Button';
import { useAuth } from '../lib/AuthContext';
import { abrir } from '../lib/assinatura';
import { analytics } from '../lib/analytics';
import { textos } from '../lib/textos';
import { AULAS_GRATIS, precosDo } from '../config/planos';
import { LOCALE } from '../i18n';
import type { Plano } from '../lib/assinatura';
import styles from './Paywall.module.css';

export function Paywall({ curso, indisponivel, idioma }: { curso: string; indisponivel?: boolean; idioma?: string }) {
  const T = textos(idioma);
  const P = precosDo(LOCALE.codigo); // reais no .com.br, dólares no .com (só mensal e anual, cartão)
  const brl = P.moeda === 'BRL';
  const pt = LOCALE.codigo === 'pt-BR';
  const { usuario } = useAuth();
  const { pathname } = useLocation(); // caminho sem o prefixo de idioma (/en)
  const idCurso = pathname.match(/^\/curso\/([a-z]{2})\//)?.[1];
  const langEstudo = idCurso ?? idioma;
  useEffect(() => {
    void analytics.capture('paywall_seen', { page: idCurso ? 'lesson' : 'grammar', ...(langEstudo ? { study_language: langEstudo } : {}) });
  }, [idCurso, langEstudo]);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const assinar = async (plano: Plano) => {
    setOcupado(true); setErro('');
    if(!pt){
      rememberPractice(pathname);
      void analytics.capture('select_plan',{page:idCurso?'lesson':'grammar',study_language:langEstudo,billing_plan:plano});
    }
    try { await abrir('checkout', plano); } catch (e) {
      void analytics.capture('checkout_error', { page: idCurso ? 'lesson' : 'grammar', billing_plan: plano });
      setErro((e as Error).message); setOcupado(false);
    }
  };
  return (
    <section className="bloqueio-aula" aria-labelledby="pw-t">
      <h2 id="pw-t">{T.paywallT(AULAS_GRATIS, curso)}</h2>
      <p>{T.paywallP(P.mensal)}</p>
      {!pt&&<p>All five self-study courses and books are included. Pay {P.mensal} USD monthly until you cancel, or {P.anual} USD once for 12 months. Private lessons are separate. <Link to="/contato">Contact support</Link></p>}
      {indisponivel && <p className="erro" role="alert">{T.paywallErro}</p>}
      {usuario ? (
        <>
          <div className="lv-hero-botoes">
            <Botao variante="primary" onClick={() => assinar('mensal')} disabled={ocupado||(!pt&&!!indisponivel)} data-cta="paywall_mensal">{ocupado ? T.abrindo : T.assinar(P.mensal)}</Botao>
            {brl && <Botao variante="primary" onClick={() => assinar('anual-pix')} disabled={ocupado||(!pt&&!!indisponivel)} data-cta="paywall_anual_pix">{T.anualPix(P.anualPix)}</Botao>}
          </div>
          <div className="lv-hero-botoes">
            <Botao variante="ghost" onClick={() => assinar('anual')} disabled={ocupado||(!pt&&!!indisponivel)} data-cta="paywall_anual">{T.anual(P.anual)}</Botao>
            {brl && <Botao variante="ghost" onClick={() => assinar('plus')} disabled={ocupado||(!pt&&!!indisponivel)} data-cta="paywall_plus">{T.plus(P.plus)}</Botao>}
          </div>
        </>
      ) : (
        <>
          {/* A ação principal vem antes da lista de planos: na primeira tela do celular o botão aparece sem rolar, e quem já tem conta entra por aqui. */}
          <div className="lv-hero-botoes">
            <BotaoLink to={`/cadastro?proximo=${encodeURIComponent(pathname)}`} variante="primary" data-cta="paywall_criar">{T.criar}</BotaoLink>
            <BotaoLink to={`/entrar?proximo=${encodeURIComponent(pathname)}`} variante="ghost" data-cta="paywall_entrar">{T.jaTenho}</BotaoLink>
          </div>
          <ul className="pw-planos" aria-label={brl ? 'Planos disponíveis' : 'Available plans'}>
            {brl ? (
              <>
                <li><span><strong>Mensal</strong> · {P.mensal}/mês (cancele em 2 cliques)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=mensal&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'mensal' })}>Escolher →</Link></li>
                <li><span><strong>Anual</strong> · 12× de {P.anualMes} ({P.anual}) ou <strong>{P.anualPix} no Pix</strong></span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=anual&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'anual' })}>Escolher →</Link></li>
                <li><span><strong>Linvuu Plus</strong> · {P.plus}/mês (todos os cursos + encontro mensal ao vivo)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=plus&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'plus' })}>Escolher →</Link></li>
              </>
            ) : (
              <>
                <li><span><strong>Monthly</strong> · {P.mensal}/month (renews monthly)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=mensal&auto=1')}`} onClick={() => {rememberPractice(pathname);void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', study_language:langEstudo,billing_plan: 'mensal' })}}>Choose monthly →</Link></li>
                <li><span><strong>Annual</strong> · {P.anual}/year (≈ {P.anualMes}/month · one-time payment)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=anual&auto=1')}`} onClick={() => {rememberPractice(pathname);void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', study_language:langEstudo,billing_plan: 'anual' })}}>Choose annual →</Link></li>
              </>
            )}
          </ul>
        </>
      )}
      <ul className={styles.garantias} aria-label={pt ? 'Garantias sem armadilha' : 'Payment terms'}>
        {pt ? (
          <>
            <li><strong>Zero burocracia:</strong> Mensal ou Plus canceláveis em 2 cliques na sua conta.</li>
            <li><strong>Anual não renova sozinho:</strong> pagamento único (12× no cartão ou à vista no Pix), sem cobrança surpresa.</li>
            <li><strong>7 dias de reembolso:</strong> pediu dentro de 7 dias, devolvemos 100%.</li>
          </>
        ) : (
          <>
            <li><strong>Monthly renewal:</strong> cancel Monthly directly on your account page.</li>
            <li><strong>Annual never auto-renews:</strong> one-time payment, no surprise renewal.</li>
            <li><strong>7-day refund:</strong> full refund within 7 days, no questions asked.</li>
          </>
        )}
      </ul>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {/* Saídas que não são «pagar agora»: comparar os planos ou voltar às aulas grátis do mesmo curso. */}
      <p className="nota"><Link to="/assinatura" state={pt?undefined:{practice:pathname}}>{pt ? 'Comparar os planos' : 'Compare the plans'}</Link>{idCurso && <> · <Link to={`/curso/${idCurso}`}>{pt ? 'Rever as aulas grátis' : 'Go back to the free lessons'}</Link></>} · <Link to="/termos">{T.termos}</Link></p>
    </section>
  );
}
