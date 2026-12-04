import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Navegacao } from '../components/Navegacao';
import Carregando from '../components/Carregando';
import NaoEncontrada from './NaoEncontrada';
import { api } from '../lib/api';
import { analytics } from '../lib/analytics';
import { falar, parar } from '../lib/audio';
import { getCurso } from '../lib/content';
import { LOCALE, useT } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { useAuth } from '../lib/AuthContext';
import { caminhoGuia } from '../lib/gramaticaGuias';
import type { Baralho, CartaoFrase, UnidadeBaralho } from '../lib/gramaticaBaralho';
import { NOTAS, type Nota } from '../lib/revisao/fsrsAdaptador';
import { avaliarCartao, contagens, estadoVazio, estreiasHoje, montarFila, previsaoDosDias, previsoes, type EstadoFrases, type ItemFila } from '../lib/frases/baralhoModelo';
import { armazemFrases } from '../lib/frases/armazemFrases';
import { TEXTOS_FRASES as X } from '../lib/frases/textosFrases';
import { acaoDaTecla } from '../lib/revisaoWeb/atalhos';
import { intervaloFalado, intervaloVisivel } from '../lib/revisaoWeb/textos';
import { proporcaoAcerto } from '../lib/revisaoWeb/resumo';
import { BaralhoTabela } from '../components/BaralhoTabela';
import { PrevisaoBaralho } from '../components/PrevisaoBaralho';

type Aba = 'treinar' | 'baralho' | 'previsao';

type Carga = { e: 'carregando' } | { e: 'erro' } | { e: 'nao' } | { e: 'ok'; b: Baralho };
type Notas = Record<Nota, number>;
const ZERO: Notas = { again: 0, hard: 0, good: 0, easy: 0 };
const DIA = 86_400_000;
/** O título do guia termina com o nome do idioma (« — inglês»); no seletor de um curso só, isso repete. */
const semNome = (t: string) => t.replace(/ — [^—]{2,20}$/u, '');

/** Baralho de frases de ouro de um curso (rota privada: `noindex`, fora dos sitemaps). As frases são as dos guias de gramática. */
export default function Frases() {
  const { id } = useParams();
  const [busca] = useSearchParams();
  const curso = getCurso(id);
  const t = useT();
  const { usuario } = useAuth();
  const valido = !!curso && curso.area === 'idiomas' && LOCALE.codigo === 'pt-BR';
  usePageTitle(valido ? `${X.titulo} · ${curso!.nome}` : undefined, X.descricao, [], true);
  const cursoId = curso?.id ?? '';

  const [carga, setCarga] = useState<Carga>({ e: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [estado, setEstado] = useState<EstadoFrases>(estadoVazio);
  const [unidade, setUnidade] = useState<string>(busca.get('unidade') ?? '');
  const [aba, setAba] = useState<Aba>('treinar');
  const [fila, setFila] = useState<ItemFila[] | null>(null);
  const [total, setTotal] = useState(0);
  const [feitas, setFeitas] = useState(0);
  const [novasVistas, setNovasVistas] = useState(0);
  const [stats, setStats] = useState<Notas>(ZERO);
  const [revelado, setRevelado] = useState(false);
  const [quando, setQuando] = useState(() => Date.now());
  const [falhaSalvar, setFalhaSalvar] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());
  const revelarBtn = useRef<HTMLButtonElement>(null);
  const traducaoRef = useRef<HTMLDivElement>(null);
  const resumoRef = useRef<HTMLHeadingElement>(null);

  // Baralho do servidor (as frases que os guias já publicam).
  useEffect(() => {
    if (!valido) return;
    let vivo = true;
    setCarga({ e: 'carregando' });
    fetch(api(`/api/gramatica/${cursoId}/baralho`), { credentials: 'omit' })
      .then(async (r) => {
        const texto = await r.text().catch(() => ''); // lê o corpo em qualquer resposta (ver GuiasDoIdioma)
        if (!vivo) return;
        if (r.status === 404) { setCarga({ e: 'nao' }); return; }
        if (!r.ok) throw new Error(String(r.status));
        setCarga({ e: 'ok', b: JSON.parse(texto) as Baralho });
      })
      .catch(() => vivo && setCarga({ e: 'erro' }));
    return () => { vivo = false; };
  }, [valido, cursoId, tentativa]);

  // Progresso deste aparelho; ao entrar na conta, soma o que o visitante já tinha feito.
  useEffect(() => {
    if (!valido) return;
    armazemFrases.adotarVisitante(cursoId);
    setEstado(armazemFrases.ler(cursoId));
    setAgora(Date.now());
  }, [valido, cursoId, usuario?.uid]);

  const b = carga.e === 'ok' ? carga.b : null;
  const cartoes = useMemo(() => new Map<string, CartaoFrase>((b?.cartoes ?? []).map((c) => [c.id, c])), [b]);
  const unidades = useMemo(() => new Map<string, UnidadeBaralho>((b?.unidades ?? []).map((u) => [u.slug, u])), [b]);
  const unidadeAtiva = unidade && unidades.has(unidade) ? unidade : '';

  const atual = fila?.[0];
  const cartao = atual ? cartoes.get(atual.id) : undefined;
  const sessao = !!fila && !!atual && !!cartao;
  const terminou = !!fila && fila.length === 0;

  const ouvir = useCallback(() => { if (cartao && curso) void falar(cartao.alvo, curso.id); }, [cartao, curso]);
  const virar = useCallback(() => {
    if (!cartao) return;
    setQuando(Date.now()); setRevelado(true);
    ouvir(); // o toque em «Mostrar tradução» é o gesto explícito: nada toca sozinho antes dele
  }, [cartao, ouvir]);

  // Foco: cartão novo → botão de virar; cartão virado → região da tradução (leitor de tela lê a resposta e as notas).
  useEffect(() => { if (sessao && !revelado) revelarBtn.current?.focus({ preventScroll: true }); }, [sessao, revelado, atual?.id, atual?.reforco]);
  useEffect(() => { if (revelado) traducaoRef.current?.focus(); }, [revelado]);
  useEffect(() => { if (terminou) { window.scrollTo({ top: 0 }); resumoRef.current?.focus({ preventScroll: true }); } }, [terminou]);
  useEffect(() => () => parar(), []);

  const previsao = useMemo(() => (atual && !atual.reforco && revelado ? previsoes(estado, atual.id, quando) : null), [atual, revelado, estado, quando]);

  const comecar = (lista: ItemFila[]) => {
    if (!lista.length || !b) return;
    window.scrollTo({ top: 0 }); setFila(lista); setTotal(lista.length); setFeitas(0); setNovasVistas(0); setStats(ZERO); setRevelado(false); setFalhaSalvar(false);
    void analytics.capture('review_started', { study_language: cursoId, blocks: lista.length });
  };
  const avaliar = (nota: Nota) => {
    if (!fila || !atual) return;
    // O mesmo instante da previsão mostrada nos botões: com o fuzz do FSRS (semeado pelo instante), o rótulo é o vencimento gravado.
    const t0 = revelado ? quando : Date.now();
    if (!atual.reforco) {
      const novo = avaliarCartao(estado, atual.id, nota, t0);
      setEstado(novo);
      if (!armazemFrases.gravar(cursoId, novo)) setFalhaSalvar(true);
      setStats((s) => ({ ...s, [nota]: s[nota] + 1 }));
      setFeitas((n) => n + 1);
      if (atual.nova) setNovasVistas((n) => n + 1);
      void analytics.capture('review_rated', { study_language: cursoId, rating: nota });
    }
    const resto = fila.slice(1);
    // «De novo» (ou «Ainda não» no reforço) volta para o fim desta sessão; só a primeira avaliação mexe no agendamento.
    setFila(nota === 'again' ? [...resto, { id: atual.id, nova: false, reforco: true }] : resto);
    setRevelado(false); setAgora(t0);
    if (!resto.length && nota !== 'again') void analytics.capture('review_completed', { study_language: cursoId, blocks: total });
  };

  const aoTecla = (ev: KeyboardEvent<HTMLElement>) => {
    if (!atual) return;
    const alvo = ev.target as HTMLElement;
    const a = acaoDaTecla(
      { key: ev.key, ctrlKey: ev.ctrlKey, altKey: ev.altKey, metaKey: ev.metaKey, shiftKey: ev.shiftKey, repeat: ev.repeat, isComposing: ev.nativeEvent.isComposing },
      { dentro: true, tag: alvo.tagName, editavel: alvo.isContentEditable, podeAvancar: !revelado, notasAbertas: revelado, notasLiberadas: atual.reforco ? ['again', 'good'] : NOTAS, temAudio: !revelado },
    );
    if (!a) return;
    ev.preventDefault();
    if (a.tipo === 'avancar') virar(); else if (a.tipo === 'repetir-audio') ouvir(); else avaliar(a.nota);
  };

  if (!valido) return <NaoEncontrada />;
  if (carga.e === 'nao') return <NaoEncontrada />;
  const trilha = [{ rotulo: t.geral.inicio, para: '/' }, { rotulo: t.geral.cursos, para: '/cursos' }, { rotulo: curso!.nome, para: `/curso/${curso!.id}` }, { rotulo: X.titulo }];
  const cabeca = <Navegacao pai={`/curso/${curso!.id}`} idioma={curso!.id} trilha={trilha} />;

  if (carga.e === 'carregando') return <div className="pagina pagina-revisao">{cabeca}<div className="revisao-pagina"><Carregando /></div></div>;
  if (carga.e === 'erro' || !b) {
    return (
      <div className="pagina pagina-revisao">{cabeca}
        <div className="revisao-pagina"><p role="alert">{X.erro}</p><p><button type="button" className="btn btn-primary" onClick={() => setTentativa((n) => n + 1)}>{X.tentar}</button></p></div>
      </div>
    );
  }

  // ----- Sessão -----
  if (sessao && cartao) {
    const un = unidades.get(cartao.slug);
    const reforcos = fila!.filter((f) => f.reforco).length;
    const pct = total ? Math.min(100, Math.round((feitas / total) * 100)) : 0;
    return (
      <div className="pagina pagina-revisao">{cabeca}
        <div className="revisao-pagina frases-sessao" role="region" aria-label={X.regiao} onKeyDown={aoTecla}>
          <div className="frases-topo">
            <div className="frases-progresso" role="progressbar" aria-label={X.progresso(feitas, total)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={feitas}><span style={{ width: `${pct}%` }} /></div>
            <p className="ex-n" role="status">{X.progresso(Math.min(feitas + 1, total), total)}{reforcos > 0 ? ` · ${X.reforcoFaltam(reforcos)}` : ''}</p>
          </div>
          <article className="frases-cartao" aria-live="polite">
            <p className="frases-etiquetas">
              {atual!.reforco ? <span className="frases-etiqueta frases-etiqueta-reforco">{X.reforco}</span> : atual!.nova ? <span className="frases-etiqueta">{X.nova}</span> : null}
              {un && <span className="frases-etiqueta frases-etiqueta-leve">{X.nivel(un.nivel)}</span>}
            </p>
            <p className="frases-alvo" lang={b.lang}>{cartao.alvo}</p>
            {!revelado && (
              <p className="frases-acoes">
                <button type="button" ref={revelarBtn} className="btn btn-primary frases-grande" onClick={virar}>{X.mostrar}</button>
                <button type="button" className="btn btn-ghost" onClick={ouvir} aria-label={`${X.ouvir}: ${cartao.alvo}`}>{X.ouvir}</button>
              </p>
            )}
            {revelado && (
              <div className="frases-verso" ref={traducaoRef} tabIndex={-1} aria-label={`${X.traducao}: ${cartao.pt}`}>
                <p className="frases-traducao"><span className="sr-only">{X.traducao}: </span>{cartao.pt}</p>
                <p className="frases-acoes"><button type="button" className="btn btn-ghost" onClick={ouvir}>{X.ouvirReplay}</button></p>
                {un && (
                  <details className="frases-regra">
                    <summary>{X.verRegra}</summary>
                    <h2 className="frases-regra-t">{X.regraTitulo}</h2>
                    {un.em30.length > 0 && <ol>{un.em30.map((r) => <li key={r}>{r}</li>)}</ol>}
                    <p><Link to={caminhoGuia(b.idioma, un.slug)}>{X.regraDoGuia}: {un.titulo}</Link></p>
                  </details>
                )}
              </div>
            )}
          </article>
          {revelado && !atual!.reforco && previsao && (
            <div className="revisao-notas" role="group" aria-label={X.comoFoi}>
              <h2>{X.comoFoi}</h2>
              <div className="frases-notas">
                {NOTAS.map((n, i) => (
                  <button key={n} type="button" className={`btn ${n === 'again' ? 'btn-ghost' : 'btn-primary'}`} onClick={() => avaliar(n)}
                    aria-label={X.notaAria(X.notas[n], intervaloFalado(previsao[n].rotulo, 'pt-BR'), i + 1)}>
                    <span>{X.notas[n]}</span><small aria-hidden="true">{intervaloVisivel(previsao[n].rotulo, 'pt-BR')}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
          {revelado && atual!.reforco && (
            <div className="revisao-notas" role="group" aria-label={X.reforcoPergunta}>
              <h2>{X.reforcoPergunta}</h2>
              <p>{X.reforcoAjuda}</p>
              <div className="frases-notas frases-notas-2">
                <button type="button" className="btn btn-ghost" onClick={() => avaliar('again')} aria-label={`${X.reforcoNao}. Tecla 1`}>{X.reforcoNao}</button>
                <button type="button" className="btn btn-primary" onClick={() => avaliar('good')} aria-label={`${X.reforcoOk}. Tecla 3`}>{X.reforcoOk}</button>
              </div>
            </div>
          )}
          {falhaSalvar && <p role="alert">{X.falhaSalvar}</p>}
          <p className="frases-dica">{X.atalhos}</p>
        </div>
      </div>
    );
  }

  // ----- Resumo -----
  if (terminou) {
    const acerto = proporcaoAcerto(stats);
    const dias = previsaoDosDias(b, estado, agora, 3);
    const futuros = Object.values(estado.cartoes).map((f) => Date.parse(f.due)).filter((d) => d > agora).sort((p, q) => p - q);
    return (
      <div className="pagina pagina-revisao">{cabeca}
        <section className="revisao-pagina revisao-resumo" aria-labelledby="frases-resumo-t">
          <h1 id="frases-resumo-t" ref={resumoRef} tabIndex={-1} className="pagina-h1">{X.resumoTitulo}</h1>
          <p><strong>{X.resumoFrases(feitas)}</strong>{novasVistas > 0 ? ` · ${X.resumoNovas(novasVistas)}` : ''}</p>
          <h2>{X.desempenho}</h2>
          <dl className="revisao-desempenho">
            {NOTAS.filter((n) => stats[n] > 0).map((n) => <div key={n}><dt>{X.notas[n]}</dt><dd>{stats[n]}</dd></div>)}
          </dl>
          <ul className="revisao-numeros">
            {acerto && <li>{X.resumoAcerto(acerto.bons, acerto.total, acerto.porcento)}</li>}
            <li>{X.resumoAmanha(dias[1] ?? 0)}</li>
            {futuros.length > 0 && <li>{X.resumoProxima(X.dia(new Date(futuros[0])))}</li>}
          </ul>
          {falhaSalvar && <p role="alert">{X.falhaSalvar}</p>}
          <p className="frases-acoes">
            {b.cartoes.some((c) => !estado.cartoes[c.id]) && <button type="button" className="btn btn-primary" onClick={() => { setFila(null); comecar(montarFila(b, estado, Date.now(), { porDia: estreiasHoje(estado, Date.now()) + 3 })); }}>{X.maisNovas}</button>}
            <button type="button" className="btn btn-ghost" onClick={() => { setFila(null); setAgora(Date.now()); }}>{X.voltarBaralho}</button>
            <Link className="btn btn-ghost" to={`/curso/${curso!.id}`}>{X.voltar}</Link>
          </p>
          <p className="frases-dica">{X.maisNovasAjuda}</p>
        </section>
      </div>
    );
  }

  // ----- Tela inicial -----
  const c = contagens(b, estado, agora);
  const fil = montarFila(b, estado, agora, { unidade: unidadeAtiva || undefined });
  const semana = previsaoDosDias(b, estado, agora, 7);
  const max = Math.max(1, ...semana);
  const futuros = Object.values(estado.cartoes).map((f) => Date.parse(f.due)).filter((d) => d > agora).sort((p, q) => p - q);
  const rotulosSemana = semana.map((_, i) => (i === 0 ? X.hojeCurto : i === 1 ? X.amanhaCurto : X.diaCurto(new Date(agora + i * DIA))));
  const textoUnidade = unidadeAtiva ? X.doGuia(semNome(unidades.get(unidadeAtiva)!.titulo)) : '';
  return (
    <div className="pagina pagina-revisao">{cabeca}
      <div className="revisao-pagina">
        <h1 className="pagina-h1">{X.tituloCurso(curso!.nome)}</h1>
        <p className="lead">{X.lead(c.total, curso!.nome)}</p>
        <dl className="frases-numeros">
          <div><dt>{X.hoje}</dt><dd>{c.vencidas}</dd></div>
          <div><dt>{X.novasHoje}</dt><dd>{Math.min(c.cota, c.novos)}</dd></div>
          <div><dt>{X.emEstudo}</dt><dd>{c.emEstudo}</dd></div>
          <div><dt>{X.dominadas}</dt><dd>{c.maduras}</dd></div>
        </dl>
        <div className="pb-abas" role="group" aria-label={X.secoes}>
          {([['treinar', X.abaTreinar], ['baralho', X.abaBaralho], ['previsao', X.abaPrevisao]] as const).map(([k, rotulo]) => (
            <button key={k} type="button" aria-pressed={aba === k} onClick={() => setAba(k)}>{rotulo}</button>
          ))}
        </div>
        {aba === 'baralho' && <BaralhoTabela b={b} estado={estado} agora={agora} />}
        {aba === 'previsao' && <PrevisaoBaralho b={b} estado={estado} agora={agora} />}
        {aba === 'treinar' && <>
        {b.unidades.length > 1 && (
          <p className="frases-filtro">
            <label htmlFor="frases-unidade">{X.unidade}</label>
            <select id="frases-unidade" value={unidadeAtiva} onChange={(e) => setUnidade(e.target.value)}>
              <option value="">{X.todasUnidades}</option>
              {b.unidades.map((u) => <option key={u.slug} value={u.slug}>{`${String(u.num).padStart(2, '0')} · ${semNome(u.titulo)}`}</option>)}
            </select>
          </p>
        )}
        {fil.length > 0
          ? <p className="frases-acoes"><button type="button" className="btn btn-primary frases-grande" onClick={() => comecar(fil)}>{X.comecar(fil.length)}</button></p>
          : <p>{c.novos === 0 && c.vencidas === 0 ? X.vazioSem : c.cota === 0 && c.novos > 0 ? X.cotaEsgotada : X.vazioHoje}{futuros.length > 0 ? ` ${X.vazioProxima(X.dia(new Date(futuros[0])))}` : ''}</p>}
        {textoUnidade && <p className="frases-dica">{textoUnidade}</p>}
        {c.cota === 0 && c.novos > 0 && fil.length === 0 && <p className="frases-acoes"><button type="button" className="btn btn-ghost" onClick={() => comecar(montarFila(b, estado, agora, { porDia: estreiasHoje(estado, agora) + 3 }))}>{X.maisNovas}</button></p>}
        <section aria-labelledby="frases-semana-t" className="frases-semana">
          <h2 id="frases-semana-t">{X.semana}</h2>
          <p className="sr-only">{X.semanaDescricao(semana.map((n, i) => `${rotulosSemana[i]} ${n}`).join(', '))}</p>
          <ol className="frases-barras" aria-hidden="true">
            {semana.map((n, i) => <li key={i}><span className="frases-barra" style={{ height: `${Math.max(4, Math.round((n / max) * 100))}%` }} data-vazia={n === 0 ? '' : undefined} /><b>{n}</b><i>{rotulosSemana[i]}</i></li>)}
          </ol>
        </section>
        </>}
        <p className="frases-dica">{X.privacidade}</p>
        <p className="frases-acoes">
          <Link className="btn btn-ghost" to={`/gramatica/${curso!.id}`}>{X.verGuias}</Link>
          <Link className="btn btn-ghost" to={`/curso/${curso!.id}`}>{X.voltar}</Link>
        </p>
      </div>
    </div>
  );
}
