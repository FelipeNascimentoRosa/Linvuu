import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../materiais.css';
import { usePageTitle } from '../lib/usePageTitle';
import { api } from '../lib/api';
import { caminhoGuia, inicialMaiuscula, sinal, TEXTOS_GUIA, type Guia, type ItemIndiceGuia, type SecaoGuia, type TabelaGuia } from '../lib/gramaticaGuias';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';
import NaoEncontrada from './NaoEncontrada';

// Guia de gramática (/gramatica/<idioma>/<slug>): um capítulo do livro, em página aberta e sem cadastro: cena, regra, tabelas, frases de ouro
// e o erro típico. O treino, a chave e o glossário ficam no livro e no curso. O conteúdo chega do servidor (/api/gramatica/<idioma>/<slug>)
// e o servidor também entrega o mesmo texto no HTML inicial (src/lib/gramaticaGuiasServidor.ts) para quem não executa JavaScript.
// Português só no .com.br; o guia em inglês (curso `br`) só no .com — o servidor responde 404 no domínio errado.

interface Resposta { guia: Guia; anterior?: ItemIndiceGuia; proximo?: ItemIndiceGuia; outros: ItemIndiceGuia[] }

function Tabela({ t, lang, titulo }: { t: TabelaGuia; lang: string; titulo: string }) {
  return (
    <div className="mat-tabela-caixa" role="region" aria-label={titulo} tabIndex={0}>
      <table className="mat-tabela">
        <caption>{titulo}</caption>
        <thead><tr>{t.cabecalho.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
        <tbody>{t.linhas.map((l, i) => <tr key={i}>{l.map((v, j) => <td key={j} lang={lang}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Secao({ s, lang, legenda }: { s: SecaoGuia; lang: string; legenda: string }) {
  return (
    <div>
      {s.titulo && <h3 className="mat-h3">{s.titulo}</h3>}
      {s.paragrafos.map((p, i) => <p key={i} className="mat-p">{p}</p>)}
      {(s.tabelas ?? []).map((t, i) => <Tabela key={i} t={t} lang={lang} titulo={s.titulo ?? s.legenda ?? legenda} />)}
    </div>
  );
}

export default function GuiaGramatica({ idioma, slug }: { idioma: string; slug: string }) {
  const [dados, setDados] = useState<Resposta | null>(null);
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'inexistente' | 'erro'>('carregando');
  useEffect(() => {
    let viva = true;
    setEstado('carregando'); setDados(null);
    fetch(api(`/api/gramatica/${idioma}/${slug}`), { credentials: 'omit' })
      .then(async (r) => {
        const texto = await r.text().catch(() => ''); // lê o corpo em qualquer resposta: pedido sem corpo lido nunca «termina» para o navegador
        if (!viva) return;
        if (r.status === 404) { setEstado('inexistente'); return; }
        if (!r.ok) { setEstado('erro'); return; }
        setDados(JSON.parse(texto) as Resposta); setEstado('ok');
      })
      .catch(() => { if (viva) setEstado('erro'); });
    return () => { viva = false; };
  }, [idioma, slug]);

  const g = dados?.guia;
  usePageTitle(g?.titulo, g?.descricao, [g?.emIngles ? 'en' : 'pt-BR'], estado !== 'ok');
  if (estado === 'inexistente') return <NaoEncontrada />;
  if (estado !== 'ok' || !g || !dados) {
    // O idioma da mensagem acompanha o domínio: o guia em inglês só existe no .com (curso `br`).
    const T = TEXTOS_GUIA[idioma === 'br' ? 'en' : 'pt-BR'];
    return <div className="pagina mat"><p className="mat-p" role={estado === 'erro' ? 'alert' : 'status'}>{estado === 'erro' ? T.indisponivel : T.carregando}</p></div>;
  }
  const T = TEXTOS_GUIA[g.emIngles ? 'en' : 'pt-BR'];
  const lang = g.lang;
  const nome = inicialMaiuscula(g.nomeIdioma);
  const outros = dados.outros.filter((o) => o.slug !== g.slug);
  return (
    <div className="pagina mat">
      <nav className="mat-trilha" aria-label={T.trilha}>
        <Link to="/gramatica">{T.gramatica}</Link><span aria-hidden="true"> › </span>
        <Link to={`/gramatica/${g.idioma}`}>{nome}</Link><span aria-hidden="true"> › </span>
        <span aria-current="page">{g.h1}</span>
      </nav>
      <article className="mat-aula">
        <header className="mat-topo">
          <h1 className="pagina-h1">{g.h1}</h1>
          <p className="lead">{g.meta || g.descricao}</p>
          <p className="mat-meta">{T.autoria} · {T.nivel} {g.nivel}</p>
        </header>

        {g.cena && g.cena.falas.length > 0 && (
          <section aria-labelledby="guia-cena">
            <h2 id="guia-cena" className="mat-h2">{T.cena}</h2>
            <p className="mat-p">{g.cena.contexto}</p>
            <ul className="mat-lista">
              {g.cena.falas.map((f, i) => <li key={i}><strong>{f.quem}:</strong> <span lang={lang}>{f.fala}</span></li>)}
            </ul>
            {g.cena.traducao && <details><summary>{T.verTraducao}</summary><p className="mat-p">{g.cena.traducao}</p></details>}
          </section>
        )}

        {g.secoes.armadilha && (
          <section aria-labelledby="guia-armadilha">
            <h2 id="guia-armadilha" className="mat-h2">{T.armadilha}</h2>
            <Secao s={g.secoes.armadilha} lang={lang} legenda={T.armadilha} />
          </section>
        )}
        {g.secoes.descubra && (
          <section aria-labelledby="guia-descubra">
            <h2 id="guia-descubra" className="mat-h2">{T.descubra}</h2>
            <Secao s={g.secoes.descubra} lang={lang} legenda={T.descubra} />
          </section>
        )}

        {g.em30.length > 0 && (
          <section aria-labelledby="guia-em30">
            <h2 id="guia-em30" className="mat-h2">{T.em30}</h2>
            <ol className="mat-lista">{g.em30.map((x, i) => <li key={i}>{sinal(x)}</li>)}</ol>
          </section>
        )}

        {g.porDentro.length > 0 && (
          <section aria-labelledby="guia-por-dentro">
            <h2 id="guia-por-dentro" className="mat-h2">{T.porDentro}</h2>
            {g.porDentro.map((s, i) => <Secao key={i} s={s} lang={lang} legenda={T.porDentro} />)}
          </section>
        )}

        {g.frases.length > 0 && (
          <section aria-labelledby="guia-frases">
            <h2 id="guia-frases" className="mat-h2">{T.frases}</h2>
            <ul className="mat-lista">{g.frases.map((f, i) => <li key={i}><strong lang={lang}>{f.alvo}</strong> — {f.pt}</li>)}</ul>
            {!g.emIngles && (
              <p className="mat-p">
                <Link className="btn btn-ghost" to={`${caminhoFrases(g.idioma)}?unidade=${g.slug}`} data-cta="guia_frases">{X.guiaTreinar}</Link>
                <br /><small>{X.guiaTreinarAjuda(g.frases.length)} <Link to="/revisao">{X.comoFunciona}</Link></small>
              </p>
            )}
          </section>
        )}

        {g.erro && (
          <section aria-labelledby="guia-erro">
            <h2 id="guia-erro" className="mat-h2">{T.erro}</h2>
            {g.erro.paragrafos.map((p, i) => <p key={i} className="mat-p">{p}</p>)}
            {g.erro.tabela && <Tabela t={g.erro.tabela} lang={lang} titulo={T.erro} />}
          </section>
        )}

        {g.resumo.length > 0 && (
          <section aria-labelledby="guia-resumo">
            <h2 id="guia-resumo" className="mat-h2">{T.resumo}</h2>
            <ul className="mat-lista">{g.resumo.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </section>
        )}

        <section aria-labelledby="guia-depois" className="mat-depois">
          <h2 id="guia-depois" className="mat-h2">{T.depois}</h2>
          <p className="mat-p">{T.depoisTexto(g.nomeIdioma, g.treino.itens)}</p>
          <p className="mat-acoes">
            <Link className="btn btn-ok" to={`/curso/${g.idioma}/dia/1`}>{T.cursoGratis}</Link>
            <Link className="btn btn-ghost" to={`/livros/${g.idioma}`}>{T.livro(g.nomeIdioma)}</Link>
            <Link className="btn btn-ghost" to={`/gramatica/${g.idioma}`}>{T.hub(nome)}</Link>
          </p>
        </section>

        <nav aria-labelledby="guia-outros" className="mat-depois">
          <h2 id="guia-outros" className="mat-h2">{T.outros(g.nomeIdioma)}</h2>
          {(dados.anterior || dados.proximo) && (
            <p className="mat-acoes">
              {dados.anterior && <Link className="btn btn-ghost" to={caminhoGuia(dados.anterior.idioma, dados.anterior.slug)} rel="prev">← {T.anterior}: {dados.anterior.titulo}</Link>}
              {dados.proximo && <Link className="btn btn-ghost" to={caminhoGuia(dados.proximo.idioma, dados.proximo.slug)} rel="next">{T.proximo}: {dados.proximo.titulo} →</Link>}
            </p>
          )}
          <ul className="mat-lista">{outros.map((o) => <li key={o.slug}><Link to={caminhoGuia(o.idioma, o.slug)}>{o.titulo}</Link></li>)}</ul>
        </nav>
      </article>
    </div>
  );
}
