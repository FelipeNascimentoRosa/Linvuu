import { useMemo } from 'react';
import type { Baralho } from '../lib/gramaticaBaralho';
import { previsaoDosDias, type EstadoFrases } from '../lib/frases/baralhoModelo';
import { curvaDeEsquecimento, painelDoBaralho } from '../lib/frases/painelBaralho';
import { PARAMETROS } from '../lib/revisao/fsrsAdaptador';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';
import { fmtDias, Numero } from './BaralhoTabela';

// Seção «Previsão» (desenho do pacote de revisão): revisões que vencem nos próximos 14 dias e a curva de esquecimento de 30 dias.
// Gráficos em SVG puro com variáveis de token: sem biblioteca de gráficos e sem cor fixa no componente.

const DIAS_PREVISAO = 14;
const DIAS_CURVA = 30;
const MS_DIA = 86_400_000;
// Área do gráfico da curva (viewBox 640 × 230): margens para os eixos.
const L = 44, T = 10, W = 586, H = 170;
const x = (d: number) => L + (W * d) / DIAS_CURVA;
const y = (r: number) => T + H * (1 - r);

export function PrevisaoBaralho({ b, estado, agora }: { b: Baralho; estado: EstadoFrases; agora: number }) {
  const p = useMemo(() => painelDoBaralho(b, estado, agora), [b, estado, agora]);
  const chegando = useMemo(() => previsaoDosDias(b, estado, agora, DIAS_PREVISAO), [b, estado, agora]);
  const curva = useMemo(() => curvaDeEsquecimento(b, estado, agora, DIAS_CURVA), [b, estado, agora]);
  const max = Math.max(1, ...chegando);
  const rotulo = (i: number) => (i === 0 ? X.hojeCurto : i === 1 ? X.amanhaCurto : new Date(agora + i * MS_DIA).toLocaleDateString('pt-BR', { day: 'numeric', month: 'numeric' }));
  const meta = PARAMETROS.request_retention;
  const pct = (r: number) => Math.round(r * 100);
  const linha = curva?.map((r, d) => `${d === 0 ? 'M' : 'L'}${x(d).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
  return (
    <section className="pb-secao" aria-label={X.previsaoRegiao}>
      <dl className="frases-numeros">
        <Numero rotulo={X.statRecall} valor={p.recallMedio === null ? '—' : `${pct(p.recallMedio)}%`} />
        <Numero rotulo={X.statSemRevisar} valor={curva ? `${pct(curva[DIAS_CURVA])}%` : '—'} />
        <Numero rotulo={X.statEstab} valor={p.estabilidadeMedia === null ? '—' : fmtDias(p.estabilidadeMedia)} />
        <Numero rotulo={X.statFirmes} valor={`${p.firmes}/${p.total}`} />
      </dl>

      <section className="pb-cartao" aria-labelledby="pb-chegando-t">
        <h2 id="pb-chegando-t">{X.chegandoT}</h2>
        <p>{X.chegandoLead}</p>
        <p className="sr-only">{X.chegandoDescricao(chegando.map((n, i) => `${rotulo(i)} ${n}`).join(', '))}</p>
        <ol className="pb-barras" aria-hidden="true">
          {chegando.map((n, i) => (
            <li key={i}><span className="pb-barra" data-hoje={i === 0 ? '' : undefined} data-vazia={n === 0 ? '' : undefined} style={{ height: `${Math.max(4, Math.round((n / max) * 100))}%` }} /><b>{n}</b><i>{rotulo(i)}</i></li>
          ))}
        </ol>
      </section>

      <section className="pb-cartao" aria-labelledby="pb-curva-t">
        <h2 id="pb-curva-t">{X.curvaT}</h2>
        <p>{X.curvaLead}</p>
        {curva && linha ? (
          <>
            <svg className="pb-curva" viewBox="0 0 640 230" role="img" aria-label={X.curvaAria(pct(curva[0]), pct(curva[DIAS_CURVA]))}>
              {[0, 0.5, 1].map((r) => <g key={r}><line className="pb-grade" x1={L} x2={L + W} y1={y(r)} y2={y(r)} /><text className="pb-eixo" x={L - 6} y={y(r) + 4} textAnchor="end">{pct(r)}%</text></g>)}
              {[0, 10, 20, 30].map((d) => <text key={d} className="pb-eixo" x={x(d)} y={T + H + 18} textAnchor={d === 0 ? 'start' : d === DIAS_CURVA ? 'end' : 'middle'}>{d}</text>)}
              <text className="pb-eixo" x={L + W / 2} y={T + H + 36} textAnchor="middle">{X.curvaEixoDias}</text>
              <path className="pb-area" d={`${linha} L${x(DIAS_CURVA)},${y(0)} L${x(0)},${y(0)} Z`} />
              <line className="pb-meta" x1={L} x2={L + W} y1={y(meta)} y2={y(meta)} />
              <text className="pb-meta-t" x={L + W} y={y(meta) - 5} textAnchor="end">{X.curvaMeta(pct(meta))}</text>
              <path className="pb-linha" d={linha} />
            </svg>
            <p className="frases-dica">{X.curvaTexto(pct(curva[DIAS_CURVA]))}</p>
          </>
        ) : <p className="frases-dica">{X.curvaVazia}</p>}
      </section>
    </section>
  );
}
