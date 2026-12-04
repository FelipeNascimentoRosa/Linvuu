import { useMemo, useState } from 'react';
import type { Baralho } from '../lib/gramaticaBaralho';
import type { EstadoFrases } from '../lib/frases/baralhoModelo';
import { FILTROS, linhasDoBaralho, painelDoBaralho, type Filtro, type Linha } from '../lib/frases/painelBaralho';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';

// Seção «Baralho» (desenho do pacote de revisão): todas as frases do idioma com o estado da memória de cada uma.
// Dados só deste aparelho; a busca ignora acento e maiúsculas e olha a frase, a tradução e o título do guia.

const LIMITE_LINHAS = 200;

const quando = (dias: number) => (dias < 0 ? X.vence.atrasada(-dias) : dias === 0 ? X.vence.hoje : dias === 1 ? X.vence.amanha : X.vence.em(dias));
export const fmtDias = (v: number) => (v >= 30 ? `${(v / 30.44).toFixed(1).replace('.', ',')} meses` : `${v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v)} dias`);

export function Numero({ rotulo, valor }: { rotulo: string; valor: string | number }) {
  return <div><dt>{rotulo}</dt><dd>{valor}</dd></div>;
}

export function BaralhoTabela({ b, estado, agora }: { b: Baralho; estado: EstadoFrases; agora: number }) {
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const p = useMemo(() => painelDoBaralho(b, estado, agora), [b, estado, agora]);
  const linhas = useMemo(() => linhasDoBaralho(b, estado, agora, busca, filtro), [b, estado, agora, busca, filtro]);
  const mostradas = linhas.slice(0, LIMITE_LINHAS);
  const linha = (l: Linha) => (
    <tr key={l.cartao.id}>
      <td><span className="pb-alvo" lang={b.lang}>{l.cartao.alvo}</span><span className="pb-pt">{l.cartao.pt}</span></td>
      <td className="pb-col-estado"><span className="pb-estado" data-estado={l.estado}>{X.estados[l.estado]}</span></td>
      <td className="pb-num">{l.estabilidade === null ? '—' : fmtDias(l.estabilidade)}</td>
      <td className="pb-num pb-col-dific">{l.dificuldade === null ? '—' : l.dificuldade.toFixed(1).replace('.', ',')}</td>
      <td className="pb-num">{l.dias === null ? '—' : quando(l.dias)}{l.lembranca !== null && <small>{` · ${Math.round(l.lembranca * 100)}%`}</small>}</td>
    </tr>
  );
  return (
    <section className="pb-secao" aria-label={X.baralhoRegiao}>
      <dl className="frases-numeros">
        <Numero rotulo={X.total} valor={p.total} />
        <Numero rotulo={X.statNuncaVistas} valor={p.novas} />
        <Numero rotulo={X.statVencidas} valor={p.vencidas} />
        <Numero rotulo={X.statAprendendo} valor={p.aprendendo} />
      </dl>
      <div className="pb-controles">
        <label className="pb-busca"><span className="sr-only">{X.buscarRotulo}</span>
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={X.buscar(b.nome)} autoComplete="off" />
        </label>
        <label className="pb-filtro"><span className="sr-only">{X.filtroRotulo}</span>
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)}>
            {FILTROS.map((f) => <option key={f} value={f}>{X.filtros[f]}</option>)}
          </select>
        </label>
      </div>
      <p className="resultado" aria-live="polite">{linhas.length === 0 ? X.nenhuma : `${linhas.length} de ${b.cartoes.length}`}</p>
      {mostradas.length > 0 && (
        <div className="pb-rolagem" tabIndex={0} role="region" aria-label={X.baralhoRegiao}>
          <table className="pb-tabela">
            <caption className="sr-only">{X.tabelaLegenda}</caption>
            <thead><tr>
              <th scope="col">{X.colFrase}</th><th scope="col" className="pb-col-estado">{X.colEstado}</th>
              <th scope="col" className="pb-num">{X.colEstab}</th><th scope="col" className="pb-num pb-col-dific">{X.colDific}</th><th scope="col" className="pb-num">{X.colProxima}</th>
            </tr></thead>
            <tbody>{mostradas.map(linha)}</tbody>
          </table>
        </div>
      )}
      {linhas.length > LIMITE_LINHAS && <p className="frases-dica">{X.limite(LIMITE_LINHAS, linhas.length)}</p>}
      <p className="frases-dica">{X.estabilidadeNota}</p>
    </section>
  );
}
