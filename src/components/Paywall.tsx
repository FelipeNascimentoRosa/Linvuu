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

export function Paywall({ curso, indisponivel, idioma }: { curso: string; indisponivel?: boolean; idioma?: string }) {
  const T = textos(idioma);
  const P = precosDo(LOCALE.codigo); // reais no .com.br, dólares no .com (só mensal e anual, cartão)
  const brl = P.moeda === 'BRL';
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
    try { await abrir('checkout', plano); } catch (e) {
      void analytics.capture('checkout_error', { page: idCurso ? 'lesson' : 'grammar', billing_plan: plano });
      setErro((e as Error).message); setOcupado(false);
    }
  };
  return (
    <section className="bloqueio-aula" aria-labelledby="pw-t">
      <h2 id="pw-t">{T.paywallT(AULAS_GRATIS, curso)}</h2>
      <p>{T.paywallP(P.mensal)}</p>
      {indisponivel && <p className="erro" role="alert">{T.paywallErro}</p>}
      {usuario ? (
        <>
          <div className="lv-hero-botoes">
            <Botao variante="primary" onClick={() => assinar('mensal')} disabled={ocupado} data-cta="paywall_mensal">{ocupado ? T.abrindo : T.assinar(P.mensal)}</Botao>
            {brl && <Botao variante="primary" onClick={() => assinar('trimestral-pix')} disabled={ocupado} data-cta="paywall_trimestral_pix">{T.trimPix(P.trimestralPix)}</Botao>}
          </div>
          <div className="lv-hero-botoes">
            {brl && <Botao variante="ghost" onClick={() => assinar('trimestral')} disabled={ocupado} data-cta="paywall_trimestral">{T.tres(P.trimestral)}</Botao>}
            <Botao variante="ghost" onClick={() => assinar('anual')} disabled={ocupado} data-cta="paywall_anual">{T.anual(P.anual)}</Botao>
          </div>
        </>
      ) : (
        <>
          <ul className="pw-planos" aria-label={brl ? 'Planos disponíveis' : 'Available plans'}>
            {brl ? (
              <>
                <li><span><strong>Mensal</strong> · {P.mensal}/mês (cancele quando quiser)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=mensal&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'mensal' })}>Escolher →</Link></li>
                <li><span><strong>3 meses no Pix</strong> · {P.trimestralPix} (30% OFF · ≈ {P.trimestralPixMes}/mês)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=trimestral-pix&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'trimestral-pix' })}>Escolher →</Link></li>
                <li><span><strong>Anual</strong> · {P.anual} (≈ {P.anualMes}/mês · pagamento único)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=anual&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'anual' })}>Escolher →</Link></li>
              </>
            ) : (
              <>
                <li><span><strong>Monthly</strong> · {P.mensal}/month (cancel any time)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=mensal&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'mensal' })}>Choose →</Link></li>
                <li><span><strong>Annual</strong> · {P.anual}/year (≈ {P.anualMes}/month · one-time payment)</span><Link className="pw-plano-link" to={`/cadastro?proximo=${encodeURIComponent('/assinatura?plano=anual&auto=1')}`} onClick={() => void analytics.capture('select_plan', { page: idCurso ? 'lesson' : 'grammar', billing_plan: 'anual' })}>Choose →</Link></li>
              </>
            )}
          </ul>
          <div className="lv-hero-botoes">
            <BotaoLink to={`/cadastro?proximo=${encodeURIComponent(pathname)}`} variante="primary" data-cta="paywall_criar">{T.criar}</BotaoLink>
            <BotaoLink to={`/entrar?proximo=${encodeURIComponent(pathname)}`} variante="ghost" data-cta="paywall_entrar">{T.jaTenho}</BotaoLink>
          </div>
        </>
      )}
      {erro && <p className="erro" role="alert">{erro}</p>}
      {/* Saídas que não são «pagar agora»: comparar os planos ou voltar às aulas grátis do mesmo curso. */}
      <p className="nota"><Link to="/assinatura">{LOCALE.codigo === 'pt-BR' ? 'Comparar os planos' : 'Compare the plans'}</Link>{idCurso && <> · <Link to={`/curso/${idCurso}`}>{LOCALE.codigo === 'pt-BR' ? 'Rever as aulas grátis' : 'Go back to the free lessons'}</Link></>} · <Link to="/termos">{T.termos}</Link></p>
    </section>
  );
}
