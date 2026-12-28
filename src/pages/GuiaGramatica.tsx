import {BrazilJump,BrazilPractice} from '../components/BrazilPractice';
import { praticas } from '../lib/guiasPratica';
import PraticaGuia from '../components/PraticaGuia';
import { guiasRu } from '../lib/guiasRu';
import { LOCALE } from '../i18n';
import DesafioGuia from '../components/DesafioGuia';
import { CABECALHO_EM_BRANCO, nomeDaTabela, nomesUnicos } from '../lib/tabelaAcessivel';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import '../materiais.css';
import { usePageTitle } from '../lib/usePageTitle';
import { api } from '../lib/api';
import { caminhoGuia, inicialMaiuscula, sinal, TEXTOS_GUIA, tituloCurto, type Guia, type ItemIndiceGuia, type SecaoGuia, type TabelaGuia } from '../lib/gramaticaGuias';
import { caminhoFrases } from '../lib/gramaticaBaralho';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';
import { Chevron, IconeAlerta, IconeCadeado, IconeCamadas, IconeCena, IconeErro, IconeFrase, IconeLista, IconeRaio } from '../components/Icones';
import NaoEncontrada from './NaoEncontrada';

// Guia de gramática (/gramatica/<idioma>/<slug>): um capítulo do livro, em página aberta e sem cadastro: cena, regra, tabelas, frases de ouro
// e o erro típico. O treino, a chave e o glossário ficam no livro e no curso. O conteúdo chega do servidor (/api/gramatica/<idioma>/<slug>)
// e o servidor também entrega o mesmo texto no HTML inicial (src/lib/gramaticaGuiasServidor.ts) para quem não executa JavaScript.
// Português só no .com.br; o guia em inglês (curso `br`) só no .com — o servidor responde 404 no domínio errado.

interface Resposta { guia: Guia; anterior?: ItemIndiceGuia; proximo?: ItemIndiceGuia; outros: ItemIndiceGuia[] }
type Textos = (typeof TEXTOS_GUIA)[keyof typeof TEXTOS_GUIA];

function Tabela({ t, lang, titulo, nome }: { t: TabelaGuia; lang: string; titulo: string; nome: string }) {
  return (
    <div className="mat-tabela-caixa gg-tabela-caixa" role="region" aria-label={nome} tabIndex={0}>
      <table className="mat-tabela gg-tabela">
        <caption>{titulo?.trim() || 'Tabela'}</caption>
        <thead><tr>{t.cabecalho.map((c, i) => <th key={i} scope="col">{c || <span className="sr-only">{CABECALHO_EM_BRANCO}</span>}</th>)}</tr></thead>
        <tbody>{t.linhas.map((l, i) => <tr key={i}>{l.map((v, j) => <td key={j} lang={lang}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Secao({ s, lang, legenda, nomes }: { s: SecaoGuia; lang: string; legenda: string; nomes: Map<SecaoGuia, string[]> }) {
  return (
    <div className="gg-bloco">
      {s.titulo && <h3 className="gg-h3">{s.titulo}</h3>}
      {s.paragrafos.map((p, i) => <p key={i} className="gg-p">{p}</p>)}
      {(s.tabelas ?? []).map((t, i) => <Tabela key={i} t={t} lang={lang} titulo={s.titulo || s.legenda || legenda} nome={nomes.get(s)?.[i] ?? 'Tabela'} />)}
    </div>
  );
}

/** Título de seção com o ícone em quadrado verde, como no desenho dos livros. */
function Titulo({ id, icone, children }: { id: string; icone: ReactNode; children: ReactNode }) {
  return <h2 id={id} className="gg-h2"><span className="gg-icone" aria-hidden="true">{icone}</span>{children}</h2>;
}

/** «Em 30 segundos»: a primeira frase de cada item em destaque, o resto em seguida. */
function ItemEm30({ texto }: { texto: string }) {
  const limpo = sinal(texto).replace(/^\d+\.\s*/, '');
  const m = /^(.{3,140}?[.:])\s+(.+)$/s.exec(limpo);
  return m ? <><strong>{m[1]}</strong> {m[2]}</> : <>{limpo}</>;
}

/** Erro típico em cartões. Tabela Errado/Certo/Por quê vira um cartão por linha; no russo, a linha «Errado: … · Correto: …» também. */
function Erro({ g, T, lang }: { g: Guia; T: Textos; lang: string }) {
  const e = g.erro!;
  const t = e.tabela;
  const cols = (t?.cabecalho ?? []).map((c) => c.toLowerCase());
  const col = (re: RegExp, padrao: number) => { const i = cols.findIndex((c) => re.test(c)); return i >= 0 ? i : padrao; };
  const iE = col(/errad|wrong/, 0), iC = col(/cert|corret|right/, 1), iP = col(/qu[eê]|why/, 2);
  const cartao = (errado: string, certo: string, porque: string | undefined, k: number) => (
    <li key={k} className="gg-erro">
      <p className="gg-erro-errado"><span className="gg-rotulo">{T.errado}</span><span lang={lang}>{errado}</span></p>
      <p className="gg-erro-certo"><span className="gg-rotulo">{T.certo}</span><span lang={lang}>{certo}</span></p>
      {porque && <p className="gg-erro-porque"><span className="gg-rotulo">{T.porque}</span>{porque}</p>}
    </li>
  );
  const linhaRu = /^Errado:\s*(.+?)\s*·\s*Correto:\s*(.+)$/;
  // Tabela íntegra (cada linha com errado e certo em células próprias) vira cartões rotulados. Nas tabelas do pacote em que a
  // extração juntou a linha inteira numa célula, os rótulos mentiriam: cada linha aparece como um item, sem cabeçalho.
  const integra = !!t && t.linhas.length > 0 && t.linhas.every((l) => l.filter((c) => String(c).trim()).length >= 2);
  return (
    <>
      {e.paragrafos.map((p, i) => {
        const m = linhaRu.exec(p);
        return m ? <ul key={i} className="gg-erros">{cartao(m[1], m[2], undefined, i)}</ul> : <p key={i} className="gg-p">{p}</p>;
      })}
      {t && integra && <ul className="gg-erros">{t.linhas.map((l, i) => cartao(l[iE] ?? '', l[iC] ?? '', l[iP], i))}</ul>}
      {t && !integra && <ul className="gg-cartao gg-erros-lista">{t.linhas.map((l, i) => <li key={i}>{l.filter((c) => String(c).trim()).join(' ')}</li>)}</ul>}
    </>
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
  const treino = praticas[g.idioma+'/'+g.slug];
  const entrada = g.idioma === 'ru' && !g.emIngles && LOCALE.codigo === 'pt-BR' ? guiasRu.find(x=>x.slug===g.slug) : undefined;
  const nomesTabelas = (() => {
    const secoes: [SecaoGuia, string][] = [];
    if (g.secoes.armadilha) secoes.push([g.secoes.armadilha, T.armadilha]);
    if (g.secoes.descubra) secoes.push([g.secoes.descubra, T.descubra]);
    g.porDentro.forEach((s) => secoes.push([s, T.porDentro]));
    const lista = secoes.flatMap(([s, legenda]) => (s.tabelas ?? []).map((tb) => ({ s, nome: nomeDaTabela(s.titulo || s.legenda || legenda, tb.cabecalho, 'Tabela') })));
    const unicos = nomesUnicos(lista.map((x) => x.nome));
    const mapa = new Map<SecaoGuia, string[]>();
    lista.forEach((x, i) => { mapa.set(x.s, [...(mapa.get(x.s) ?? []), unicos[i]]); });
    return mapa;
  })();
  const nome = inicialMaiuscula(g.nomeIdioma);
  const outros = dados.outros.filter((o) => o.slug !== g.slug);
  return (
    <div className="pagina mat gg">
      <nav className="mat-trilha" aria-label={T.trilha}>
        <Link to="/gramatica">{T.gramatica}</Link><span aria-hidden="true"> › </span>
        <Link to={`/gramatica/${g.idioma}`}>{nome}</Link><span aria-hidden="true"> › </span>
        <span aria-current="page">{g.h1}</span>
      </nav>
      <article className="mat-aula gg-artigo">
        <header className="gg-topo">
          <p className="gg-sobre">{T.capitulo(g.num, g.nomeIdioma)}</p>
          <h1 className="pagina-h1">{g.h1}</h1>
          <p className="gg-meta"><span className="gg-nivel">{T.nivel} {g.nivel}</span><span>{T.autoria}</span></p>
          {treino && <p className="gg-p">{treino.resposta} <a href="#pratica-guia">{g.emIngles ? "Listen and practise" : "Ouvir e praticar"} →</a></p>}
          {entrada && <section className="ru-entrada" aria-labelledby="ru-pergunta">
            <h2 id="ru-pergunta">{entrada.titulo}</h2>
            <p className="gg-p">{entrada.intro}</p>
            <p className="gg-p">{entrada.contraste}</p>
            <p className="gg-p"><strong lang="ru">{entrada.pergunta.exemplo}</strong> · {entrada.pergunta.traducao}</p>
            <audio controls preload="none" src={entrada.pergunta.audio} aria-label="Ouvir o exemplo em russo" style={{maxWidth:'100%'}} />
            <DesafioGuia key={g.slug} idioma="ru" slug={g.slug} praticaRu={entrada} />
            <p><a href={'/gramatica/ru#duvida-ru-'+entrada.id}>Revisar com outra pergunta →</a></p>
          </section>}
          {g.idioma === 'ru' && /^(caso-|genitivo-|plural-possessivos-)/.test(g.slug) &&
            <p><a href="/russo-online#casos-russos">Praticar no simulador dos seis casos →</a></p>}
          {g.idioma === 'ru' && !g.emIngles && <p><a href="/curso/ru#trilha-russo">Praticar na trilha de russo →</a></p>}
          {g.idioma === 'ru' && !g.emIngles && <p><a href="/gramatica/ru#biblioteca-russo">Biblioteca gratuita de dúvidas de russo →</a></p>}
          {!entrada && <DesafioGuia key={g.slug} idioma={g.idioma} slug={g.slug} />}
          <p className="lead gg-lead">{g.meta || g.descricao}</p>
        {g.idioma==='br' && g.emIngles && <BrazilJump slug={g.slug}/> }
        </header>

        {g.cena && g.cena.falas.length > 0 && (
          <section aria-labelledby="guia-cena">
            <Titulo id="guia-cena" icone={<IconeCena />}>{T.cena}</Titulo>
            {g.cena.contexto && <p className="gg-p gg-suave">{g.cena.contexto}</p>}
            <div className="gg-cartao gg-cena">
              {g.cena.falas.map((f, i) => <p key={i} className="gg-fala"><span className="gg-quem">{f.quem}</span><span lang={lang}>{f.fala}</span></p>)}
              {g.cena.traducao && <details className="gg-traducao"><summary>{T.verTraducao}</summary><p className="gg-p">{g.cena.traducao}</p></details>}
            </div>
          </section>
        )}

        {g.secoes.armadilha && (
          <section aria-labelledby="guia-armadilha">
            <Titulo id="guia-armadilha" icone={<IconeAlerta />}>{T.armadilha}</Titulo>
            <div className="gg-caixa gg-ocre"><Secao s={g.secoes.armadilha} lang={lang} legenda={T.armadilha} nomes={nomesTabelas} /></div>
          </section>
        )}
        {g.secoes.descubra && (
          <section aria-labelledby="guia-descubra">
            <Titulo id="guia-descubra" icone={<IconeCamadas />}>{T.descubra}</Titulo>
            <Secao s={g.secoes.descubra} lang={lang} legenda={T.descubra} nomes={nomesTabelas} />
          </section>
        )}

        {g.em30.length > 0 && (
          <section aria-labelledby="guia-em30">
            <Titulo id="guia-em30" icone={<IconeRaio />}>{T.em30}</Titulo>
            <div className="gg-em30">
              <p className="gg-em30-sub">{T.em30Sub}</p>
              <ol>{g.em30.map((x, i) => <li key={i}><ItemEm30 texto={x} /></li>)}</ol>
            </div>
          </section>
        )}

        {g.porDentro.length > 0 && (
          <section aria-labelledby="guia-por-dentro">
            <Titulo id="guia-por-dentro" icone={<IconeCamadas />}>{T.porDentro}</Titulo>
            {g.porDentro.map((s, i) => <Secao key={i} s={s} lang={lang} legenda={T.porDentro} nomes={nomesTabelas} />)}
          </section>
        )}

        {g.frases.length > 0 && (
          <section aria-labelledby="guia-frases">
            <Titulo id="guia-frases" icone={<IconeFrase />}>{T.frases}</Titulo>
            <p className="gg-p gg-suave">{T.frasesSub}</p>
            <ul className="gg-cartao gg-frases">
              {g.frases.map((f, i) => <li key={i}><span className="gg-alvo" lang={lang}>{f.alvo.replace('I watched two years ago', 'I watched it two years ago')}</span><span className="gg-trad">{f.pt}</span></li>)}
            </ul>
            {!g.emIngles && (
              <p className="gg-p gg-treinar">
                <Link className="btn btn-primary" to={`${caminhoFrases(g.idioma)}?unidade=${g.slug}`} data-cta="guia_frases">{X.guiaTreinar}</Link>
                <small>{X.guiaTreinarAjuda(g.frases.length)} <Link to="/revisao">{X.comoFunciona}</Link></small>
              </p>
            )}
          </section>
        )}

        {g.erro && (
          <section aria-labelledby="guia-erro">
            <Titulo id="guia-erro" icone={<IconeErro />}>{T.erro}</Titulo>
            <Erro g={g} T={T} lang={lang} />
          </section>
        )}

        {g.resumo.length > 0 && (
          <section aria-labelledby="guia-resumo">
            <Titulo id="guia-resumo" icone={<IconeLista />}>{T.resumo}</Titulo>
            <ul className="gg-caixa gg-verde gg-resumo">{g.resumo.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </section>
        )}

        {g.idioma==='br' && g.emIngles && <BrazilPractice slug={g.slug}/> }
        {treino && <PraticaGuia key={g.slug} p={treino} idioma={g.idioma} />}
        <section aria-labelledby="guia-depois" className="gg-pratica">
          <h2 id="guia-depois" className="gg-h2 gg-h2-simples"><span className="gg-cadeado" aria-hidden="true"><IconeCadeado /></span>{T.praticaT}</h2>
          <p className="gg-p">{T.depoisTexto(g.nomeIdioma, g.treino.itens)}</p>
          <p className="mat-acoes">
            <Link className="btn btn-primary" to={`/curso/${g.idioma}/dia/1`}>{T.cursoGratis}</Link>
            <Link className="btn btn-ghost" to={`/livros/${g.idioma}`}>{T.livro(g.nomeIdioma)}</Link>
          </p>
        </section>

        <nav aria-labelledby="guia-outros" className="gg-navegacao">
          <h2 id="guia-outros" className="gg-h2 gg-h2-simples">{T.outros(g.nomeIdioma)}</h2>
          {(dados.anterior || dados.proximo) && (
            <div className="gg-vizinhos">
              {dados.anterior ? (
                <Link className="gg-vizinho" to={caminhoGuia(dados.anterior.idioma, dados.anterior.slug)} rel="prev">
                  <span className="gg-rotulo"><Chevron dir="left" /> {T.anterior}</span><span>{tituloCurto(dados.anterior.titulo)}</span>
                </Link>
              ) : <span />}
              {dados.proximo && (
                <Link className="gg-vizinho gg-vizinho-prox" to={caminhoGuia(dados.proximo.idioma, dados.proximo.slug)} rel="next">
                  <span className="gg-rotulo">{T.proximo} <Chevron dir="right" /></span><span>{tituloCurto(dados.proximo.titulo)}</span>
                </Link>
              )}
            </div>
          )}
          <ul className="gg-outros">{outros.map((o) => <li key={o.slug}><Link to={caminhoGuia(o.idioma, o.slug)}><span className="gg-num" aria-hidden="true">{o.num}</span>{tituloCurto(o.titulo)}</Link></li>)}</ul>
          <p className="gg-p"><Link to={`/gramatica/${g.idioma}`}>{T.hub(nome)}</Link></p>
        </nav>
      </article>
    </div>
  );
}
