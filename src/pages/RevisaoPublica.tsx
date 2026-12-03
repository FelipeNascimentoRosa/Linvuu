import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import '../livros.css';
import { api } from '../lib/api';
import { usePageTitle } from '../lib/usePageTitle';
import { REVISAO_PUBLICA as R } from '../lib/revisaoPublica';
import { estadoVazio, previsoes } from '../lib/frases/baralhoModelo';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { intervaloFalado } from '../lib/revisaoWeb/textos';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';

interface Resumo { idioma: string; nome: string; cartoes: number; unidades: number }
const NOTAS = ['again', 'hard', 'good', 'easy'] as const;

/** /revisao: página de produto da revisão espaçada (o treino em si fica em /curso/<idioma>/frases). Só no .com.br. */
export default function RevisaoPublica() {
  usePageTitle(R.seoTitulo, R.descricao, ['pt-BR']);
  const [baralhos, setBaralhos] = useState<Resumo[] | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let viva = true;
    fetch(api('/api/gramatica/baralhos'), { credentials: 'omit' })
      .then(async (r) => { const t = await r.text().catch(() => ''); if (!viva) return; if (!r.ok) { setErro(true); return; } setBaralhos(JSON.parse(t) as Resumo[]); })
      .catch(() => { if (viva) setErro(true); });
    return () => { viva = false; };
  }, []);
  // Intervalos de uma frase nova, calculados agora pelo motor do baralho (os mesmos números que os botões mostram).
  const intervalos = useMemo(() => { const p = previsoes(estadoVazio(), 'exemplo', Date.now()); return NOTAS.map((n) => ({ nome: X.notas[n], quando: intervaloFalado(p[n].rotulo, 'pt-BR') })); }, []);
  const total = baralhos?.reduce((n, b) => n + b.cartoes, 0) ?? 0;

  return (
    <div className="pagina lvr">
      <header className="lvr-topo">
        <h1 className="pagina-h1">{R.titulo}</h1>
        <p className="lead">{R.lead}</p>
        {baralhos && baralhos.length > 0 && <p className="lvr-nota">{R.total(total, baralhos.length)}</p>}
      </header>

      <section className="lvr-artigo" aria-labelledby="rv-idiomas">
        <h2 id="rv-idiomas" className="lvr-h2">{R.idiomasTitulo}</h2>
        {!baralhos && <p className="lvr-p" role={erro ? 'alert' : 'status'}>{erro ? R.indisponivel : R.carregando}</p>}
        {baralhos && (
          <ul className="rv-baralhos">
            {baralhos.map((b) => (
              <li key={b.idioma} className="rv-baralho">
                <h3 className="rv-nome">{b.nome.charAt(0).toLocaleUpperCase('pt-BR') + b.nome.slice(1)}</h3>
                <p className="rv-conta">{R.idiomaLinha(b.cartoes, b.unidades)}</p>
                <p className="rv-acoes">
                  <Link className="btn btn-primary" to={caminhoFrases(b.idioma)} data-cta="revisao_publica">{R.treinar}<span className="sr-only"> {b.nome}</span></Link>
                  <Link to={`/gramatica/${b.idioma}`}>{R.guias}<span className="sr-only"> de {b.nome}</span></Link>
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="lvr-p">{R.semJs}</p>

        <h2 className="lvr-h2">Como funciona</h2>
        <ol className="lvr-lista">{R.passos.map((p) => <li key={p}>{p}</li>)}</ol>
        <p className="lvr-p">{R.cota(R.novasPorDia)}</p>

        <h2 className="lvr-h2">{R.intervalosTitulo}</h2>
        <ul className="lvr-lista">{intervalos.map((i) => <li key={i.nome}><strong>{i.nome}</strong>: volta em {i.quando}</li>)}</ul>
        <p className="lvr-nota">{R.intervalosNota}</p>

        <h2 className="lvr-h2">O método</h2>
        {R.metodo.map((p) => <p key={p} className="lvr-p">{p}</p>)}

        <h2 className="lvr-h2">Privacidade</h2>
        {R.privacidade.map((p) => <p key={p} className="lvr-p">{p}</p>)}
      </section>
    </div>
  );
}
