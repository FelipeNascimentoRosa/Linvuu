import {freeLessonOffer} from '../lib/practiceReturn';
import {useAuth} from '../lib/AuthContext';
import {rememberLesson} from '../lib/studentSession';
import {useReadyLesson} from '../lib/globalJourney';
import { SESSOES_GRATIS } from '../config/planos';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation, useNavigationType, useParams } from 'react-router-dom';
import { Aula, FASES, NIVEL_LABEL, STATUS_AULA, carregarAula, getCurso, statusDoCurso, aulaTraduzida, fonteDoCurso, explicacaoDoCurso } from '../lib/content';
import { Navegacao } from '../components/Navegacao';
import Carregando from '../components/Carregando';
import { Sessao } from '../components/aula/SessaoDaAula';
import { AreaAluno, MarcarDia } from '../components/AreaAluno';
import { usePageTitle } from '../lib/usePageTitle';
import { Paywall } from '@plataforma/Bloqueio';
import { useAssinatura } from '../lib/acesso';
import { textos } from '../lib/textos';
import { gratis, SESSOES_POR_AULA } from '../config/planos';
import NaoEncontrada from './NaoEncontrada';
import { IdiomaExplicacao } from '../components/IdiomaExplicacao';
import { lembrarExplicacao } from '../i18n/ensino';
import type { Explicacao } from '../i18n/locales';
import { LOCALE, useT } from '../i18n';
import { Capacitor } from '@capacitor/core';
import { ReportarProblema } from '../components/ReportarProblema';
import { GUIA_SESSAO } from '../lib/comecar';

const CAMADAS = ['comeceAqui', 'imersao', 'pratica'] as const;
/** Rótulo curto do dia no título da página — mesmo formato do título servido por metaRota.ts («tema · curso · Dia N», sem sufixo de marca). */
const DIA_ROTULO: Record<string, string> = { 'pt-BR': 'Dia', en: 'Day', es: 'Día' };
/** Nome do curso dentro do título da aula — mesmo critério de metaRota.ts: o curso BR usa a forma curta («Portuguese» em EN, «Português» em PT) para o título caber em 60 caracteres; o nome completo fica no H1, no hub e no JSON-LD. */
const nomeNoTitulo = (id: string, nome: string) => (id === 'br' ? (LOCALE.codigo === 'en' ? 'Portuguese' : 'Português') : nome);
/** No celular, o objetivo e o guia ficam recolhidos para a aula começar logo na primeira tela. */
const telaLarga = () => typeof window === 'undefined' || window.matchMedia('(min-width: 901px)').matches;

const PonteLivro = lazy(() => import('../components/PonteLivro'));

export default function Dia() {
  const {usuario}=useAuth();
  return <LessonForStudent key={usuario?.uid??null} uid={usuario?.uid}/>;
}
function LessonForStudent({uid}:{uid?:string}) {
  const destino = useDestinoSessao();
  const { id, n } = useParams();
  const { key, state } = useLocation();
  const navegacao = useNavigationType();
  const [encerrada, encerrar] = useState<string | null>(null);
  const modo = navegacao === 'PUSH' && key !== encerrada && n === '1' && state?.livro === id
    && (state?.modo === 'apoio' || state?.modo === 'variar')
    && (LOCALE.codigo === 'en' ? id === 'br' : ['en','es','de','fr','it','ru'].includes(id ?? ''))
    ? state.modo : null;
  const curso = getCurso(id);
  const T = textos(curso?.id);
  const t = useT();
  const dia = Number(n);
  const total = statusDoCurso(curso?.id ?? '')?.total ?? 120;
  const valido = !!curso && curso.area === 'idiomas' && Number.isInteger(dia) && dia >= 1 && dia <= total;
  const [aula, setAula] = useState<Awaited<ReturnType<typeof carregarAula>> | null>(null);
  const [explicacao, setExplicacao] = useState<Explicacao>(() => explicacaoDoCurso(id ?? ''));
  useEffect(() => setExplicacao(explicacaoDoCurso(id ?? '')), [id]);
  const [erro, setErro] = useState(false);
  const [indisponivelIdioma, setIndisponivelIdioma] = useState(false);
  const ass = useAssinatura();
  const fimGratis = import.meta.env.VITE_ALVO !== 'apk' && dia === SESSOES_GRATIS && !ass.carregando && !ass.ativa && !ass.indisponivel;
  const semEdicao = valido && import.meta.env.VITE_ALVO !== 'apk' && !aulaTraduzida(curso!.id, Math.ceil(dia / SESSOES_POR_AULA), LOCALE.explicacao);
  const bloqueado = !semEdicao && !gratis(dia) && !ass.ativa && !import.meta.env.DEV;
  const decidindo = !semEdicao && !gratis(dia) && ass.carregando && !import.meta.env.DEV;

  useEffect(() => {
    if (!valido || semEdicao || bloqueado || decidindo) { setAula(null); return; }
    let cancelado = false;
    setAula(null); setErro(false); setIndisponivelIdioma(false);
    carregarAula(curso!.id, dia, explicacao).then((a) => { if (cancelado) return; try { sessionStorage.removeItem('linvuu:recarregou-aula'); } catch { /* ok */ } if(a&&uid&&LOCALE.codigo==='en'&&import.meta.env.VITE_ALVO!=='apk')rememberLesson(uid,'/curso/'+curso!.id+'/dia/'+dia);
    setAula(a); }).catch((e: unknown) => {
      if (cancelado) return;

      if ((e as Error)?.message === 'EXPLICACAO_INDISPONIVEL') { setIndisponivelIdioma(true); return; }
      console.error('Falha ao carregar a aula', curso!.id, dia, e);
      // Arquivo de aula que não existe mais depois de uma publicação nova: uma recarga resolve. Só uma vez, para não entrar em laço.
      const msg = String((e as Error)?.message ?? e);
      const recarregou = (() => { try { return sessionStorage.getItem('linvuu:recarregou-aula'); } catch { return '1'; } })();
      if (/Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i.test(msg) && !recarregou) {
        try { sessionStorage.setItem('linvuu:recarregou-aula', '1'); } catch { /* sem armazenamento: recarrega mesmo assim */ }
        window.location.reload();
        return;
      }
      setErro(true);
    });
    return () => { cancelado = true; };
  }, [valido, curso, dia, semEdicao, bloqueado, decidindo, explicacao]);

  usePageTitle(aula ? `${aula.titulo} · ${nomeNoTitulo(curso!.id, curso!.nome)} · ${DIA_ROTULO[LOCALE.codigo] ?? 'Dia'} ${dia}` : undefined, undefined, [], !valido || !gratis(dia) || curso?.id === LOCALE.cursoOculto || !aulaTraduzida(curso?.id ?? '', Math.ceil(dia / SESSOES_POR_AULA)), true);
  useReadyLesson(curso?.id,dia,!!aula?.sessao && aula.dia===dia && aula.idioma===curso?.id && aula.status==='publicada' && !bloqueado && !decidindo && !semEdicao && !(modo && dia===1));
  if (!valido) return <NaoEncontrada />;


  const fase = aula && FASES.find((f) => f.id === aula.fase);

  const primeira = dia === 1 && !!aula?.sessao;
  const dadosAula = aula && (
    <p className="dia-meta">
      {aula.aula ? T.kickerAula(aula.aula.numero, aula.sessao?.sessao.replace('S', '') ?? '', aula.aula.sessoes, aula.sessao?.duracaoMin ?? 30) : T.kickerDia(dia, total, fase?.titulo ?? '', NIVEL_LABEL[aula.nivel])}
      {aula.aula && <> · {aula.aula.titulo}</>}
    </p>
  );

  return (
    <div className="pagina pagina-aluno">
    <AreaAluno idioma={curso!.id} nome={curso!.nome} dia={dia}>
    <div className="aa-leitura">
      {LOCALE.codigo==='en' && id==='br' && ((dia===2 && state?.sampleChapter===1)||(dia===5 && state?.sampleChapter===2)) &&
        <Link className="btn btn-ghost" to={'/livros/br/capitulo/'+(dia===2?1:2)+'#chapter-practice'}>Back to chapter {dia===2?1:2} practice</Link>}
      <Navegacao pai={`/curso/${curso!.id}`} idioma={curso!.id} trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: t.geral.cursos, para: '/cursos' }, { rotulo: curso!.nome, para: `/curso/${curso!.id}` }, { rotulo: T.rotuloDia(dia) }]} />

      {/* Espera da decisão de acesso: mesmo componente dos fallbacks globais
          (esqueleto de carregamento), nunca o texto solto. */}
      {decidindo && <Carregando />}
      {bloqueado && !decidindo && <Paywall idioma={curso!.id} curso={curso!.nome} indisponivel={ass.indisponivel} />}
      {(semEdicao || indisponivelIdioma) && <p className="nota" role="status">{LOCALE.codigo === 'en' ? 'This lesson is not yet available for English speakers.' : 'Esta aula ainda não está disponível para falantes de português.'}</p>}
      {erro && (
        <div className="vazio">
          <p>{T.semAula}</p>
          <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>{T.tentarDeNovo}</button>
        </div>
      )}
      {/* Espera do fetch dos dados da aula (carregarAula): era este <p> solto —
          e o gémeo `decidindo` acima — que mostravam «Carregando...» sem
          esqueleto na navegação interna curso → dia, porque a
          página já montou e este estado é local, fora do Suspense de App.tsx. */}
      {!aula && !erro && !semEdicao && !indisponivelIdioma && !bloqueado && <Carregando />}

      {aula && modo && primeira && <Suspense fallback={<Carregando />}>
        <PonteLivro key={key} id={curso!.id} modo={modo} seguir={() => {
          encerrar(key);
          requestAnimationFrame(() => {
            const h = document.querySelector<HTMLElement>('.dia-header h1');
            if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({block:'center'}); }
          });
        }} />
      </Suspense>}
      {aula && !(modo && primeira) && (
        <>
          <header className="dia-header">
            {/* O título vem primeiro; a posição na trilha vira uma linha abaixo dele (antes eram dois rótulos empilhados
                acima do h1 — proibição «kicker-above-heading» do Impeccable, auditoria de 13/11/2026). */}
            <h1 className="pagina-h1">{aula.aula && aula.titulo.startsWith(`${aula.aula.titulo}: `) ? aula.titulo.slice(aula.aula.titulo.length + 2) : aula.titulo}{curso && <span className="dia-titulo-idioma">{` · ${curso.nome}`}</span>}</h1>
            {!primeira && dadosAula}
            {!primeira && telaLarga()
              ? <p className="lead">{aula.aula ? T.objetivoAula(aula.aula.objetivo) : T.objetivoDia(aula.objetivo)}</p>
              : <details className="aa-objetivo"><summary>{T.objetivoRotulo}</summary>{primeira && dadosAula}<p>{aula.aula ? aula.aula.objetivo : T.objetivoDia(aula.objetivo)}</p></details>}
            {aula.status !== 'publicada' && <span className={`pill pill-aula-${aula.status}`}>{STATUS_AULA[aula.status]}</span>}
          </header>

          {import.meta.env.VITE_ALVO === 'apk' && <IdiomaExplicacao valor={explicacao} disponiveis={(['pt', 'en'] as const).filter((l) => fonteDoCurso(curso!.id) === l || (!!aula.aula && aulaTraduzida(curso!.id, aula.aula.numero, l)))} mudar={(l) => { lembrarExplicacao(curso!.id, l); setExplicacao(l); }} />}
          {aula.semTraducao && <p className="nota nota-traducao" role="note">{LOCALE.codigo === 'en' ? 'Available explanations:' : 'Explicações disponíveis:'} {t.linguas[aula.semTraducao]}</p>}
          {aula.status !== 'publicada' && (
            <p className="nota">{aula.sessao ? T.emRevisao : T.naoPublicada(curso!.nome)}</p>
          )}

          {aula.sessao ? (
            <>
              <Sessao mostrarOferta={fimGratis} key={`${curso!.id}:${dia}`} nomeIdioma={LOCALE.codigo === 'en' ? curso!.nome : curso!.nome.toLowerCase()} explicacao={aula.idiomas.explicacaoEfetiva} sessao={aula.sessao} idioma={curso!.id} aula={aula.aula?.numero ?? dia} sessoesDaAula={aula.aula?.sessoes} dia={dia} proximo={dia < total ? destino(curso!.id, dia + 1) : undefined} />
          {dia === 1 && (() => { const g = GUIA_SESSAO[LOCALE.codigo] ?? GUIA_SESSAO['pt-BR']; return (
              <details className="guia-sessao" open={(import.meta.env.VITE_ALVO === 'apk' || Capacitor.isNativePlatform()) && telaLarga()}><summary>{g.titulo}</summary><ol>{g.passos.map((x) => <li key={x}>{x}</li>)}</ol></details>
            ); })()}
            </>
          ) : (
            <div className="camadas">
              {CAMADAS.map((k, i) => (
                <section key={k} className="camada">
                  <span className="method-num">0{i + 1}</span>
                  <h2>{T.camadas[i].t}</h2>
                  <p>{T.camadas[i].d}</p>
                  <span className="camada-status">{aula[k]?.status === 'legado' ? T.emMigracao : T.emBreve}</span>
                </section>
              ))}
            </div>
          )}

          <nav className="dia-nav aa-nav" aria-label={T.navDias}>
            {dia > 1 ? <Link to={destino(curso!.id, dia - 1)}>{T.anterior(dia - 1)}</Link> : <span />}
            <MarcarDia idioma={curso!.id} dia={dia} />
            {fimGratis ? <Link to={LOCALE.codigo==='en'?freeLessonOffer(curso!.id,dia):"/assinatura"} state={LOCALE.codigo==='en'?undefined:{amostra:curso!.id,practice:destino(curso!.id,dia)}} data-cta="sessao_ver_planos">{LOCALE.codigo==='en'?'See plans':'Ver planos'}</Link> : dia < total ? <Link to={destino(curso!.id, dia + 1)}>{T.seguinte(dia + 1)}</Link> : <span />}
          </nav>
        </>
      )}
      {/* O aviso de problema fica depois da aula: no celular ele empurrava o primeiro passo para baixo da dobra. */}
      <ReportarProblema key={`${curso!.id}:${dia}`} idioma={curso!.id} dia={dia} />
    </div>
    </AreaAluno>
    </div>
  );
}

