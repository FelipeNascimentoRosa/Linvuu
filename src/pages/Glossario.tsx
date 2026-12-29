import {IntentLibrary} from '../components/IntentLibrary';
import {verbetes} from '../lib/verbetes';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Navegacao } from '../components/Navegacao';
import Carregando from '../components/Carregando';
import NaoEncontrada from './NaoEncontrada';
import { api } from '../lib/api';
import { LOCALE, useT } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { caminhoGlossario, falaDaPalavra, TEXTOS_GLOSSARIO, type Glossario as TGlossario, type ItemIndiceGlossario } from '../lib/glossario';
import { falar, hashTexto } from '../lib/audio';

function OuvirPalavra({ texto, idioma, rotulo }: { texto: string; idioma: string; rotulo: string }) {
  const [tocando, setTocando] = useState(false);
  const en = LOCALE.codigo === 'en';
  return (
    <button type="button" className="gl-ouvir" data-tocando={tocando || undefined} aria-label={`${en ? 'Listen' : 'Ouvir'}: ${rotulo}`}
      onClick={async () => { if (tocando) return; setTocando(true); try { await falar(texto, idioma); } finally { setTocando(false); } }}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5z" fill="currentColor" /><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
    </button>
  );
}

// /glossario (hub) e /glossario/<idioma>. TRAVA G12: a API só devolve o idioma com revisão humana registrada
// (content/glossario/revisoes.json); sem ela a resposta é 404 e esta página mostra «não encontrada», como o servidor.
// Conteúdo e HTML sem JavaScript: src/lib/glossarioServidor.ts (glossarioParaHtml).

const TX = () => TEXTOS_GLOSSARIO[LOCALE.codigo === 'en' ? 'en' : 'pt-BR'];
const sem = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const langDe = (idioma: string) => (idioma === 'br' ? 'pt-BR' : idioma);

type Carga<T> = { e: 'carregando' } | { e: 'erro' } | { e: 'nao' } | { e: 'ok'; d: T };

function useApi<T>(caminho: string): [Carga<T>, () => void] {
  const [carga, setCarga] = useState<Carga<T>>({ e: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    let vivo = true;
    setCarga({ e: 'carregando' });
    fetch(api(caminho), { credentials: 'omit' })
      .then(async (r) => {
        const texto = await r.text().catch(() => ''); // lê o corpo em qualquer resposta (ver GuiasDoIdioma)
        if (!vivo) return;
        if (r.status === 404) { setCarga({ e: 'nao' }); return; }
        if (!r.ok) throw new Error(String(r.status));
        setCarga({ e: 'ok', d: JSON.parse(texto) as T });
      })
      .catch(() => vivo && setCarga({ e: 'erro' }));
    return () => { vivo = false; };
  }, [caminho, tentativa]);
  return [carga, () => setTentativa((n) => n + 1)];
}

function Erro({ tentar }: { tentar: () => void }) {
  const x = TX();
  return <><p role="alert">{x.erro}</p><p><button type="button" className="btn btn-primary" onClick={tentar}>{x.tentar}</button></p></>;
}

function Hub() {
  const x = TX();
  const t = useT();
  const [carga, tentar] = useApi<ItemIndiceGlossario[]>('/api/glossario');
  const vazio = carga.e === 'ok' && carga.d.length === 0;
  usePageTitle(x.hubTitulo, x.hubDescricao, [LOCALE.codigo], carga.e !== 'ok' || vazio);
  if (carga.e === 'nao' || vazio) return <NaoEncontrada />;
  return (
    <div className="pagina">
      <Navegacao pai="/" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: x.hub }]} />
      <h1 className="pagina-h1">{x.hubH1}</h1>
      <p className="lead">{x.hubLead}</p>
      {LOCALE.codigo==='en' && <IntentLibrary start={1}/>}
      {carga.e === 'carregando' && <Carregando />}
      {carga.e === 'erro' && <Erro tentar={tentar} />}
      {carga.e === 'ok' && <p>{x.resumo(carga.d.reduce((n, i) => n + i.palavras, 0), carga.d.reduce((n, i) => n + i.grupos, 0), carga.d.length)}</p>}
      {carga.e === 'ok' && (
        <ul className="gl-idiomas">
          {carga.d.map((i) => (
            <li key={i.idioma}><Link to={caminhoGlossario(i.idioma)}><strong>{i.nome}</strong><span>{x.guias(i.palavras)} · {x.assuntosDe(i.grupos)}</span></Link></li>
          ))}
        </ul>
      )}
      {carga.e === 'ok' && carga.d[0]?.assuntos?.length ? <p className="gl-assuntos"><strong>{x.assuntos}:</strong> {carga.d[0].assuntos.join(" · ")}</p> : null}
      <section aria-labelledby="gl-como" className="gl-como">
        <h2 id="gl-como" className="pagina-h2">{x.comoTitulo}</h2>
        <ol>{x.como.map((c) => <li key={c}>{c}</li>)}</ol>
        <p><Link to="/gramatica">{x.gramatica}</Link> · <Link to="/cursos" data-cta="glossario_hub_aulas">{x.aulas}</Link></p>
      </section>
    </div>
  );
}

function Idioma({ idioma }: { idioma: string }) {
  const x = TX();
  const t = useT();
  const [carga, tentar] = useApi<TGlossario>(`/api/glossario/${idioma}`);
  const g = carga.e === 'ok' ? carga.d : null;
  const [q, setQ] = useState('');
  usePageTitle(g?.title, g?.desc, [LOCALE.codigo], carga.e !== 'ok');
  const total = useMemo(() => g?.groups.reduce((n, s) => n + s.words.length, 0) ?? 0, [g]);
  const grupos = useMemo(() => {
    if (!g) return [];
    const k = sem(q.trim());
    return g.groups.map((s, i) => ({ i, cat: s.cat, words: k ? s.words.filter(([a, b]) => sem(a).includes(k) || sem(b).includes(k)) : s.words })).filter((s) => s.words.length > 0);
  }, [g, q]);
  const achadas = grupos.reduce((n, s) => n + s.words.length, 0);
  // Áudio por palavra (04/12/2026): o botão só aparece quando há MP3 publicado para ela (index.json do idioma).
  const [comAudio, setComAudio] = useState<Set<string>>(new Set());
  useEffect(() => {
    let vivo = true;
    fetch(`/audio/${idioma}/index.json`).then((r) => (r.ok ? r.json() : [])).then((l: string[]) => { if (vivo && Array.isArray(l)) setComAudio(new Set(l)); }).catch(() => { /* sem índice: sem botões */ });
    return () => { vivo = false; };
  }, [idioma]);
  if (carga.e === 'nao') return <NaoEncontrada />;
  if (carga.e === 'carregando') return <div className="pagina"><Carregando /></div>;
  if (carga.e === 'erro' || !g) return <div className="pagina"><Erro tentar={tentar} /></div>;
  return (
    <div className="pagina">
      <Navegacao pai="/glossario" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: x.hub, para: caminhoGlossario() }, { rotulo: g.name }]} />
      <h1 className="pagina-h1">{g.title}</h1>
      <p className="lead">{g.desc}</p>
      {LOCALE.codigo==='en' && <IntentLibrary language={idioma} start={1}/>}
      <label className="gh-busca"><span className="sr-only">{x.buscarRotulo}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={x.buscar} autoComplete="off" />
      </label>
      <p className="resultado" aria-live="polite">{achadas === 0 ? x.nenhuma : x.resultado(achadas, total)}</p>
      <nav className="gl-assuntos" aria-label={x.categorias}>
        <ul>{g.groups.map((s, i) => <li key={s.cat}><a href={`#assunto-${i + 1}`}>{s.cat}</a></li>)}</ul>
      </nav>
      <section className="gl-grupo">
        <h2 className="pagina-h2">{LOCALE.codigo==='en'?'Listen and practise':'Ouça e pratique'}</h2>
        <ul>{verbetes.filter(v=>v.id===idioma).map(v=><li key={v.rota}><Link to={v.rota}>{v.palavra} · {v.tr}</Link></li>)}</ul>
      </section>
      {grupos.map((s) => (
        <section key={s.i} aria-labelledby={`assunto-${s.i + 1}`} className="gl-grupo">
          <h2 id={`assunto-${s.i + 1}`} className="pagina-h2">{s.cat}</h2>
          <table className="gl-tabela">
            <thead><tr><th scope="col">{x.palavra}</th><th scope="col">{x.traducao}</th></tr></thead>
            <tbody>{s.words.map(([a, b]) => <tr key={`${a}|${b}`}><td lang={langDe(idioma)}><span className="gl-palavra">{comAudio.has(hashTexto(falaDaPalavra(a))) && <OuvirPalavra texto={falaDaPalavra(a)} idioma={idioma} rotulo={a} />}{a}</span></td><td>{b}</td></tr>)}</tbody>
          </table>
        </section>
      ))}
      <p><Link className="btn btn-ghost" to={caminhoGlossario()}>{x.voltar}</Link></p>
    </div>
  );
}

export default function GlossarioPagina() {
  const { idioma } = useParams();
  return idioma ? <Idioma idioma={idioma} /> : <Hub />;
}
