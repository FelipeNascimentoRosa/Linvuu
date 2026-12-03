import { Link } from 'react-router-dom';
import { useRevisaoWeb } from '../lib/revisaoWeb/useRevisaoWeb';
import { quandoRevisao, textosRevisao } from '../lib/revisaoWeb/textos';
import { useFrasesVencidas } from '../lib/frases/useFrasesVencidas';
import { TEXTOS_FRASES } from '../lib/frases/textosFrases';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { LOCALE } from '../i18n';

/** Entrada da revisão espaçada na página do curso e na área do aluno. Só aparece quando há algo real a mostrar:
 *  blocos para rever agora, uma próxima revisão agendada ou frases de ouro vencidas (sem registro nenhum, não renderiza). */
export function CartaoRevisao({ idioma }: { idioma: string }) {
  const R = textosRevisao();
  const { itens, proxima } = useRevisaoWeb(idioma);
  const frases = useFrasesVencidas(LOCALE.codigo === 'pt-BR' ? idioma : undefined);
  if (!itens.length && !proxima && !frases) return null;
  const hoje = itens.length;
  return (
    <section className="cartao-revisao" aria-label={R.cartaoRegiao}>
      {(hoje > 0 || !!proxima) && <>
        <h2 className="cartao-revisao-titulo">{hoje ? R.cartaoHoje(hoje) : R.nada}</h2>
        <p>{hoje ? R.cartaoTexto : proxima ? R.cartaoProxima(quandoRevisao(proxima)) : ''}</p>
        {hoje > 0 && <Link className="btn btn-primary" to={`/curso/${idioma}/revisao`} data-cta="revisao_web">{R.cartaoAcao}</Link>}
        {hoje > 0 && proxima && <small>{R.cartaoProxima(quandoRevisao(proxima))}</small>}
      </>}
      {frases > 0 && <>
        <h2 className="cartao-revisao-titulo">{TEXTOS_FRASES.cartaoHoje(frases)}</h2>
        <Link className="btn btn-primary" to={caminhoFrases(idioma)} data-cta="frases_web">{TEXTOS_FRASES.cartaoAcao}</Link>
      </>}
    </section>
  );
}
