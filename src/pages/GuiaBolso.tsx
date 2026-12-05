import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Navegacao } from '../components/Navegacao';
import Carregando from '../components/Carregando';
import NaoEncontrada from './NaoEncontrada';
import { api } from '../lib/api';
import { useT } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { falaDaPalavra } from '../lib/glossario';
import { caminhoBolso, contarFrases, idiomaDaUrl, IDIOMAS_BOLSO, TEXTOS_BOLSO as T, type FraseBolso, type ItemIndiceBolso, type SituacaoBolso } from '../lib/guiaBolso';
import { falar, hashTexto } from '../lib/audio';

// /guia-de-bolso, /guia-de-bolso/<idioma> e /guia-de-bolso/<idioma>/<situacao>. Só no .com.br (em português).
// TRAVA G12: a API só devolve a situação com revisão humana registrada (content/guia-bolso/revisoes.json); sem ela a
// resposta é 404 e esta página mostra «não encontrada», como o servidor. HTML sem JavaScript: src/lib/guiaBolsoServidor.ts.

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Carga<T> = { e: 'carregando' } | { e: 'erro' } | { e: 'nao' } | { e: 'ok'; d: T };

function useApi<D>(caminho: string): [Carga<D>, () => void] {
  const [carga, setCarga] = useState<Carga<D>>({ e: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    let vivo = true;
    setCarga({ e: 'carregando' });
    fetch(api(caminho), { credentials: 'omit' })
      .then(async (r) => {
        const texto = await r.text().catch(() => '');
        if (!vivo) return;
        if (r.status === 404) { setCarga({ e: 'nao' }); return; }
        if (!r.ok) throw new Error(String(r.status));
        setCarga({ e: 'ok', d: JSON.parse(texto) as D });
      })
      .catch(() => vivo && setCarga({ e: 'erro' }));
    return () => { vivo = false; };
  }, [caminho, tentativa]);
  return [carga, () => setTentativa((n) => n + 1)];
}

/** Hashes dos MP3 publicados do idioma (public/audio/<idioma>/index.json): o botão só aparece quando há gravação. */
function useAudios(idioma: string): Set<string> {
  const [hashes, setHashes] = useState<Set<string>>(new Set());
  useEffect(() => {
    let vivo = true;
    fetch(`/audio/${idioma}/index.json`).then((r) => (r.ok ? r.json() : [])).then((l: string[]) => { if (vivo && Array.isArray(l)) setHashes(new Set(l)); }).catch(() => { /* sem índice: sem botões */ });
    return () => { vivo = false; };
  }, [idioma]);
  return hashes;
}

function Ouvir({ texto, idioma }: { texto: string; idioma: string }) {
  const [tocando, setTocando] = useState(false);
  return (
    <button type="button" className="gl-ouvir" data-tocando={tocando || undefined} aria-label={`${T.ouvir}: ${texto}`}
      onClick={async () => { if (tocando) return; setTocando(true); try { await falar(falaDaPalavra(texto), idioma); } finally { setTocando(false); } }}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5z" fill="currentColor" /><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
    </button>
  );
}

function Erro({ tentar }: { tentar: () => void }) {
  return <><p role="alert">{T.erro}</p><p><button type="button" className="btn btn-primary" onClick={tentar}>{T.tentar}</button></p></>;
}

function Cartoes({ itens }: { itens: ItemIndiceBolso[] }) {
  return (
    <ul className="gb-cartoes">
      {itens.map((i) => (
        <li key={`${i.idioma}/${i.slug}`}>
          <Link to={caminhoBolso(i.idioma, i.slug)}><strong>{i.nome}</strong><span>{T.frasesN(i.frases)}</span></Link>
        </li>
      ))}
    </ul>
  );
}

/** /guia-de-bolso (todos os idiomas) e /guia-de-bolso/<idioma>. */
function Indice({ idioma }: { idioma?: string }) {
  const t = useT();
  const [carga, tentar] = useApi<ItemIndiceBolso[]>('/api/guia-de-bolso');
  const info = idioma ? IDIOMAS_BOLSO[idioma as keyof typeof IDIOMAS_BOLSO] : undefined;
  const itens = carga.e === 'ok' ? carga.d.filter((i) => !idioma || i.idioma === idioma) : [];
  const vazio = carga.e === 'ok' && itens.length === 0;
  usePageTitle(info ? T.idiomaTitulo(info.nome) : T.hubTitulo, info ? T.idiomaDescricao(info.nome, itens.length) : T.hubDescricao, ['pt-BR'], carga.e !== 'ok' || vazio);
  if (carga.e === 'nao' || vazio) return <NaoEncontrada />;
  const porIdioma = (Object.keys(IDIOMAS_BOLSO) as (keyof typeof IDIOMAS_BOLSO)[]).map((id) => ({ id, itens: itens.filter((i) => i.idioma === id) })).filter((g) => g.itens.length);
  return (
    <div className="pagina">
      <Navegacao pai={info ? caminhoBolso() : '/'} trilha={[{ rotulo: t.geral.inicio, para: '/' }, ...(info ? [{ rotulo: T.hub, para: caminhoBolso() }, { rotulo: maiuscula(info.nome) }] : [{ rotulo: T.hub }])]} />
      <h1 className="pagina-h1">{info ? T.idiomaH1(info.nome) : T.hubH1}</h1>
      <p className="lead">{T.hubLead}</p>
      {carga.e === 'carregando' && <Carregando />}
      {carga.e === 'erro' && <Erro tentar={tentar} />}
      {porIdioma.map((g) => (
        <section key={g.id} aria-labelledby={`gb-${g.id}`}>
          <h2 id={`gb-${g.id}`} className="pagina-h2">{info ? T.todas : <Link to={caminhoBolso(g.id)}>{T.idiomaH1(IDIOMAS_BOLSO[g.id].nome)}</Link>}</h2>
          <Cartoes itens={g.itens} />
        </section>
      ))}
    </div>
  );
}

function ListaFrases({ frases, lang, audios, idioma }: { frases: FraseBolso[]; lang: string; audios: Set<string>; idioma: string }) {
  return (
    <ul className="gb-frases">
      {frases.map(([a, b]) => (
        <li key={a}>
          <span className="gb-alvo" lang={lang}>{audios.has(hashTexto(falaDaPalavra(a))) && <Ouvir texto={a} idioma={idioma} />}{a}</span>
          <span className="gb-pt">{b}</span>
        </li>
      ))}
    </ul>
  );
}

/** /guia-de-bolso/<idioma>/<situacao>. */
function Situacao({ idioma, slug }: { idioma: string; slug: string }) {
  const t = useT();
  const [carga, tentar] = useApi<SituacaoBolso>(`/api/guia-de-bolso/${idioma}/${slug}`);
  const [indice] = useApi<ItemIndiceBolso[]>('/api/guia-de-bolso');
  const audios = useAudios(idioma);
  const s = carga.e === 'ok' ? carga.d : null;
  usePageTitle(s?.titulo, s?.descricao, ['pt-BR'], carga.e !== 'ok');
  if (carga.e === 'nao') return <NaoEncontrada />;
  if (carga.e === 'carregando') return <div className="pagina"><Carregando /></div>;
  if (carga.e === 'erro' || !s) return <div className="pagina"><Erro tentar={tentar} /></div>;
  const info = IDIOMAS_BOLSO[idioma as keyof typeof IDIOMAS_BOLSO];
  const lang = info?.lang ?? idioma;
  const outras = indice.e === 'ok' ? indice.d.filter((i) => i.idioma === idioma && i.slug !== slug) : [];
  return (
    <div className="pagina gb">
      <Navegacao pai={caminhoBolso(idioma)} trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: T.hub, para: caminhoBolso() }, { rotulo: maiuscula(info?.nome ?? idioma), para: caminhoBolso(idioma) }, { rotulo: s.nome }]} />
      <h1 className="pagina-h1">{s.h1}</h1>
      <p className="lead">{s.intro}</p>
      <p className="gb-resumo">{T.frasesN(contarFrases(s))} · {s.blocos.map((b) => b.titulo).join(' · ')}</p>
      {s.blocos.map((b, i) => (
        <section key={b.titulo} aria-labelledby={`gb-bloco-${i + 1}`}>
          <h2 id={`gb-bloco-${i + 1}`} className="pagina-h2">{b.titulo}</h2>
          <ListaFrases frases={b.frases} lang={lang} audios={audios} idioma={idioma} />
        </section>
      ))}
      <section aria-labelledby="gb-dialogo">
        <h2 id="gb-dialogo" className="pagina-h2">{T.dialogo}</h2>
        <ol className="gb-dialogo">
          {s.dialogo.map((f, i) => (
            <li key={i}>
              <strong>{f.quem}</strong>
              <span className="gb-alvo" lang={lang}>{audios.has(hashTexto(falaDaPalavra(f.alvo))) && <Ouvir texto={f.alvo} idioma={idioma} />}{f.alvo}</span>
              <span className="gb-pt">{f.pt}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="gb-palavras">
        <h2 id="gb-palavras" className="pagina-h2">{T.palavras}</h2>
        <ListaFrases frases={s.palavras} lang={lang} audios={audios} idioma={idioma} />
      </section>
      <aside className="gb-armadilha" aria-labelledby="gb-armadilha">
        <h2 id="gb-armadilha" className="pagina-h2">{s.armadilha.titulo}</h2>
        <p>{s.armadilha.texto}</p>
      </aside>
      <section className="gb-continuar" aria-labelledby="gb-continuar">
        <h2 id="gb-continuar" className="pagina-h2">{T.continuar}</h2>
        <p>{T.continuarTexto}</p>
        <p><Link className="btn btn-primary" to={`/curso/${idioma}/dia/1`} data-cta="guia_bolso_aula">{T.continuarCta(info?.nome ?? idioma)}</Link></p>
      </section>
      {outras.length > 0 && (
        <section aria-labelledby="gb-outras">
          <h2 id="gb-outras" className="pagina-h2">{T.outras}</h2>
          <Cartoes itens={outras} />
        </section>
      )}
    </div>
  );
}

export default function GuiaBolsoPagina() {
  const { idioma: seg, slug } = useParams();
  const idioma = seg ? idiomaDaUrl(seg) : undefined;
  if (seg && !idioma) return <NaoEncontrada />;
  return idioma && slug ? <Situacao idioma={idioma} slug={slug} /> : <Indice idioma={idioma} />;
}
