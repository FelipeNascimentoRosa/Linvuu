import {LessonLink} from '../components/LessonLink';
import {ReplyReview} from '../components/aula/ReplyReview';
import {RussianIndex} from '../components/RussianPractice';
import {GermanIndex} from '../components/GermanPractice';
import {FrenchIndex} from '../components/FrenchPractice';
import { LanguageGuides } from '../components/LanguageGuides';
import {SpanishIndex} from '../components/SpanishPractice';
import { SituacaoCurso } from '../components/SituacaoCurso';
import { chamadaCurso } from '../lib/situacoes';
import TrilhaRusso from './TrilhaRusso';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DIAS, FASES, coberturaNoSite, fonteDoCurso, diaDoCurso, gruposDoCurso, inicioDoNivel, NIVEL_CURTO, NIVEL_LABEL, STATUS_AULA, getCurso, statusDoCurso } from '../lib/content';
import { Navegacao } from '../components/Navegacao';
import { usePageTitle } from '../lib/usePageTitle';
import { SITE_URL } from '../config/site';
import { LOCALE, LOCALES, useT } from '../i18n';
import { gratis } from '../config/planos';
import { PerguntasCurso } from '../components/PerguntasCurso';
import { CartaoRevisaoSite } from '../components/CartaoRevisaoSite';
import { CursoRetomar } from '../components/CursoRetomar';
import { CertificadoNivel } from '../components/CertificadoNivel';
import { DiagnosticoNivel } from '../components/DiagnosticoNivel';
import { pontoDeRetomada, useDiasFeitos } from '../lib/retomar';
import NaoEncontrada from './NaoEncontrada';
import CursoBr from './CursoBr';
import '../site-publico.css';
import { LIVROS } from '../config/livros';
import { Capacitor } from '@capacitor/core';
import { APRESENTACOES_CURSO, APRESENTACOES_CURSO_EN } from '../lib/apresentacoes';
import { DESC_SEO_CURSO } from '../config/seoCurso';
import { materiaisDoCurso } from '../lib/materiaisRelacionados';
import { livroMeta } from '../lib/livros';

export default function Curso() {
  const destino = useDestinoSessao();
  const { id } = useParams();
  const [params] = useSearchParams();
  const t = useT();
  const curso = getCurso(id);
  const feitos = useDiasFeitos(curso?.id);
  usePageTitle(curso && curso.id !== 'br' ? t.cursoPagina.tituloSeo(curso.nome) : undefined, curso ? DESC_SEO_CURSO[curso.id]?.[LOCALE.codigo] ?? curso.descricao : undefined, LOCALES.filter((l) => l.cursoOculto !== curso?.id).map((l) => l.codigo), !curso || curso.status === 'em-breve' || curso.id === LOCALE.cursoOculto);
  if (!curso) return <NaoEncontrada />;
  if (curso.id === 'br') return <CursoBr />;

  const stats = statusDoCurso(curso.id);
  const nivel = params.get('nivel');
  const inicio = nivel ? inicioDoNivel(curso.id, nivel) : undefined;
  const faseInicio = inicio ? (DIAS[inicio.dia - 1]?.fase ?? 1) : 1;
  const grupos = gruposDoCurso(curso.id);
  const grupoInicio = inicio ? grupos.find((x) => inicio.dia >= x.dias[0] && inicio.dia <= x.dias[1]) : undefined;
  const tituloInicio = grupoInicio ? t.cursoPagina.aulaTitulo(grupoInicio.aula, grupoInicio.titulo) : (inicio && DIAS[inicio.dia - 1] ? diaDoCurso(curso.id, DIAS[inicio.dia - 1]).titulo : '');
  const ultimo = grupos.length ? grupos[grupos.length - 1].dias[1] : 0;
  const fasesRestantes = FASES.filter((f) => f.dias[1] > ultimo);
  // Site: a nota mede a cobertura na língua da interface (sem tradução, o .com dizia "every lesson explained in English" sobre aulas em português — D1). O APK mede pela escolha do aluno (coberturaDoCurso).
  const cob = { ...coberturaNoSite(curso.id), reserva: fonteDoCurso(curso.id) };
  const cobertura = t.cursoPagina.cobertura(cob.traduzidas, cob.total, t.linguas[cob.reserva]);
  const ret = grupos.length ? pontoDeRetomada(curso.id) : undefined;
  const grupoRet = ret && feitos.size ? grupos.find((x) => ret.dia >= x.dias[0] && ret.dia <= x.dias[1]) : undefined;
  const aberto = grupoInicio?.aula ?? grupoRet?.aula ?? grupos[0]?.aula;
  const aulasPorNivel = grupos.reduce<Record<string, number>>((acc, g) => { const k = g.nivel ?? ''; acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
  const livro = LIVROS.find((l) => l.capa === `/livros/${curso.id}-a1-a2-v1-600.webp`);
  const website = import.meta.env.VITE_ALVO !== 'apk' && !Capacitor.isNativePlatform();
  const materiais = website && LOCALE.codigo === 'pt-BR' ? materiaisDoCurso(curso.id, curso.nome, !!livroMeta(curso.id)) : [];
  const retomar = ret && !inicio && <CursoRetomar ret={ret} feitos={feitos} />;

  const demonstrar = website && LOCALE.codigo === 'en' && !feitos.size && !inicio && ['es', 'fr', 'de', 'ru'].includes(curso.id);
  const tituloCurso = <h1 className="pagina-h1">{LOCALE.codigo === 'pt-BR' ? `Curso de ${curso.nome.toLowerCase()} para quem fala português` : `${curso.nome} course for English speakers`}</h1>;
  return (
    <div className={website ? 'pagina site-publico site-curso' : 'pagina'}>
      <Navegacao pai="/cursos" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: t.geral.cursos, para: '/cursos' }, { rotulo: curso.nome }]} />

      {demonstrar && <>
        {tituloCurso}
        <SituacaoCurso key={curso.id} id={curso.id} nome={curso.nome} destaque />
      </>}
      <header className="curso-topo">
        <div>
          
          {/* h1 com a busca (curso de X para quem fala a língua do site); o nome nativo fica como linha de apoio (13/11/2026). */}
          {!demonstrar && tituloCurso}
          {curso.nomeNativo !== curso.nome && <p className="curso-nativo" lang={curso.id === 'br' ? 'pt-BR' : curso.id}>{curso.nomeNativo}</p>}
          <p className="lead">{(website && chamadaCurso(curso.id, LOCALE.codigo === 'en')) || curso.descricao}</p>
          <div className="curso-fatos">
            {LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && <a href="#starting-lesson">Help me choose a lesson ↓</a>}
            {t.cursoPagina.fatos.map((f) => <span key={f}>{f}</span>)}
            {stats && <span>{t.cursoPagina.noAr(stats.publicadas, stats.total)}</span>}
          </div>
          {LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && <ReplyReview id={curso.id}/>}
          {website && retomar}
          {website && curso.id === 'ru' && LOCALE.codigo === 'pt-BR' && <p><a href="#trilha-russo" className="link-gramatica">Trilha gratuita · do alfabeto ao genitivo</a></p>}
          {website && curso.id === 'ru' && LOCALE.codigo === 'pt-BR' && <p><a href="/gramatica/ru#biblioteca-russo" className="link-gramatica">Biblioteca gratuita de dúvidas de russo →</a></p>}
          {/* Link secundário depois do botão principal: o primeiro passo (começar a aula grátis) sobe na dobra do celular. */}
          {curso.id === 'ru' && <p className="curso-aovivo"><Link to="/russo-online" className="link-gramatica">{LOCALE.codigo === 'pt-BR' ? 'Prefere aulas de russo ao vivo, com professor?' : 'Private Russian lessons taught in Portuguese'}</Link></p>}
          {website && <CartaoRevisaoSite idioma={curso.id} />}

        </div>
        {website && LOCALE.codigo === 'pt-BR' && livro?.capa && <figure className="curso-livro">
          <img src={livro.capa} alt={`Capa do livro de ${curso.nome}, Coleção Linvuu`} width="600" height="800" decoding="async" />
          <figcaption><span>Coleção Linvuu · A1–A2</span><strong>Seu livro para ler, ouvir e voltar quando precisar.</strong><Link to={livro.link?.startsWith('/livros/') ? livro.link : '/livros'}>Ler 2 capítulos grátis</Link></figcaption>
        </figure>}
      </header>
      {website && LOCALE.codigo === 'en' && curso.id === 'fr' && !feitos.size && !inicio && <section aria-labelledby="fr-intermediate">
        <h2 className="pagina-h2" id="fr-intermediate">Ready for intermediate French?</h2>
        <p lang="fr">Quand je suis arrivé, le train était déjà parti.</p>
        <p>When I arrived, the train had already left. Which happened first? The train left. French marks that earlier event with <i lang="fr">était parti</i>, the plus-que-parfait.</p>
        <p><a href="#nivel-b1">Explore the 24 B1 lessons starting at lesson 39</a> (subscription required). Still working on the past tense? <a href="#nivel-a2">Review the A2 syllabus</a>.</p>
      </section>}
      {website && LOCALE.codigo==='en' && curso.id==='fr' && <FrenchIndex/>}
      {website && LOCALE.codigo==='en' && curso.id==='de' && <GermanIndex/>}
      {website && LOCALE.codigo==='en' && curso.id==='ru' && <RussianIndex/>}
      {website && LOCALE.codigo==='en' && curso.id==='es' && <SpanishIndex/>}
      {website && LOCALE.codigo === 'en' && <LanguageGuides id={curso.id} />}
      {website && LOCALE.codigo !== 'en' && !feitos.size && !inicio && <SituacaoCurso key={curso.id} id={curso.id} nome={curso.nome} />}

      {website && curso.id === 'ru' && LOCALE.codigo === 'pt-BR' && <TrilhaRusso />}
      {website && <DiagnosticoNivel idiomaInicial={curso.id} />}
      {website && (
        <section className="curso-diferencial" aria-labelledby="curso-dif-title">
          <h2 id="curso-dif-title">{LOCALE.codigo === 'pt-BR' ? 'O que explicamos e outros cursos costumam pular' : 'What this course explains that apps skip'}</h2>
          <div className="curso-dif-grid">
            <div>
              <h3>{LOCALE.codigo === 'pt-BR' ? 'Explicação a partir da sua língua' : 'Contrastive rules in plain English'}</h3>
              <p>{LOCALE.codigo === 'pt-BR' ? `Em vez de decorar frases soltas, você entende por que ${curso.nome.toLowerCase()} muda de ordem ou som perto do português e vê os erros comuns antes de repeti-los.` : `Every grammar block compares ${curso.nome} directly with English habits and highlights common traps clearly.`}</p>
            </div>
            <div>
              <h3>{LOCALE.codigo === 'pt-BR' ? 'Uso real no trabalho e em viagens' : 'Real-world reading, work, and travel'}</h3>
              <p>{LOCALE.codigo === 'pt-BR' ? 'Diálogos práticos, áudio claro em cada frase e revisão espaçada para você responder com segurança em reuniões, viagens e estudos sem depender de tradutor.' : 'Practical dialogues, sentence-level audio, and FSRS spaced review to help you communicate and read independently.'}</p>
            </div>
            <div>
              <h3>{LOCALE.codigo === 'pt-BR' ? '2 aulas completas grátis' : '2 full free lessons'}</h3>
              <p>{LOCALE.codigo === 'pt-BR' ? 'Teste as 8 primeiras sessões (Aulas 1 e 2) com áudio e exercícios corrigidos na hora, sem cartão de crédito.' : 'Try the first 8 sessions (Lessons 1 and 2) with full audio and instant exercises before subscribing.'}</p>
            </div>
          </div>
        </section>
      )}

      {(website || LOCALE.codigo === 'pt-BR') && <nav className="site-course-nav" aria-label={LOCALE.codigo === 'pt-BR' ? 'Níveis e opções do curso' : 'Course levels and options'}>{Object.keys(aulasPorNivel).filter(Boolean).map(n => <a key={n} href={`#nivel-${n}`}>{NIVEL_LABEL[n] ?? n}</a>)}{website && LOCALE.codigo === 'pt-BR' && livro?.link?.startsWith('/livros/') && <Link to={livro.link}>Livro de {curso.nome}</Link>}<Link to="/#planos">{LOCALE.codigo === 'pt-BR' ? 'Comparar planos' : 'Compare plans'}</Link></nav>}
      {website && LOCALE.codigo === 'pt-BR' && APRESENTACOES_CURSO[curso.id] && <section aria-labelledby="curso-apresentacao" className="texto-legal">
        <h2 id="curso-apresentacao" className="pagina-h2">{APRESENTACOES_CURSO[curso.id].titulo}</h2>
        {APRESENTACOES_CURSO[curso.id].paragrafos.map((p) => <p key={p}>{p}</p>)}
      </section>}
      {materiais.length > 1 && <section aria-labelledby="curso-materiais" className="texto-legal curso-materiais">
        <h2 id="curso-materiais" className="pagina-h2">{`Materiais grátis de ${curso.nome.toLowerCase()}`}</h2>
        <p>Conheça o método antes de assinar. Tudo abaixo abre sem cadastro.</p>
        <ul className="curso-materiais-lista">{materiais.map((m) => <li key={m.para}><Link to={m.para}>{m.rotulo}</Link><span>{m.nota}</span></li>)}</ul>
      </section>}
      {website && LOCALE.codigo === 'en' && APRESENTACOES_CURSO_EN[curso.id] && <section aria-labelledby="course-introduction" className="texto-legal">
        <h2 id="course-introduction" className="pagina-h2">{APRESENTACOES_CURSO_EN[curso.id].titulo}</h2>
        {APRESENTACOES_CURSO_EN[curso.id].paragrafos.map((p) => <p key={p}>{p}</p>)}
      </section>}
      {/* .com (lote I3): perguntas de quem compara cursos, só nos cursos explicados em inglês do começo ao fim. */}
      {website && cob.total > 0 && cob.traduzidas >= cob.total && <PerguntasCurso id={curso.id} nome={curso.nome} grupos={grupos} />}
      {!website && retomar}

      {cobertura && <p className="nota">{cobertura}</p>}

      {inicio && (
        <section className="aviso aviso-inicio">
          <h2>{t.cursoPagina.partida(inicio.dia)}</h2>
          <p>{t.cursoPagina.sugerimos(NIVEL_LABEL[nivel!] ?? nivel!, inicio.dia, tituloInicio)}</p>
          {inicio.aviso && <p>{inicio.aviso}</p>}
          <LessonLink courseId={curso.id} day={inicio.dia} to={destino(curso.id, inicio.dia)} className="btn btn-primary">{t.cursoPagina.irPara(inicio.dia)}</LessonLink>
        </section>
      )}
      {stats && stats.publicadas < stats.total && <p className="nota">{t.cursoPagina.producao}</p>}
      {grupos.map((g, gi) => {
        const nDias = g.dias[1] - g.dias[0] + 1;
        const feitasAula = Array.from({ length: nDias }, (_, k) => g.dias[0] + k).filter((n) => feitos.has(n)).length;
        const novoNivel = g.nivel && g.nivel !== grupos[gi - 1]?.nivel;
        return (
        <div key={g.aula}>
        {novoNivel && (
          <h2 className="curso-nivel" id={`nivel-${g.nivel}`}>
            {NIVEL_LABEL[g.nivel!] ?? g.nivel} <small>{t.cursoPagina.aulasNivel(aulasPorNivel[g.nivel!] ?? 0)}</small>
          </h2>
        )}
        <details className="fase-bloco" open={g.aula === aberto}>
          <summary>
            <span className="fase-num">{t.cursoPagina.aula(g.aula)}</span>
            <strong>{g.titulo}</strong>
            {g.objetivo && <span className="fase-objetivo">{g.objetivo}</span>}
            <span className={`fase-dias ${feitasAula === nDias ? 'fase-feita' : ''}`}>{feitasAula > 0 ? `${feitasAula === nDias ? '✓ ' : ''}${feitasAula}/${nDias} · ` : ''}{t.cursoPagina.sessoes(g.dias[0], g.dias[1])}</span>
          </summary>
          <ol className="dias" start={g.dias[0]}>
            {Array.from({ length: g.dias[1] - g.dias[0] + 1 }, (_, k) => g.dias[0] + k).map((n) => {
              const m = DIAS[n - 1] ?? { dia: n, fase: Math.ceil(n / 10), nivel: 'a2' as const, titulo: '', objetivo: '' };
              const d = diaDoCurso(curso.id, m);
              const st = stats?.status[d.dia - 1] ?? 'planejada';
              return (
                <li key={d.dia} className={feitos.has(d.dia) ? 'dia-feito' : undefined}>
                  <LessonLink courseId={curso.id} day={d.dia} to={destino(curso.id, d.dia)}>
                    <span className="dia-n">{feitos.has(d.dia) ? <span aria-label={t.cursoPagina.concluida}>✓</span> : d.dia}</span>
                    <span className="dia-t">{d.titulo}<small>{d.objetivo} · {gratis(d.dia) ? t.cursoPagina.gratis : t.cursoPagina.assinantes}</small></span>
                    {st !== 'publicada' && <span className={`pill pill-aula-${st}`}>{STATUS_AULA[st]}</span>}
                  </LessonLink>
                </li>
              );
            })}
          </ol>
        </details>
        </div>
        );
      })}
      {fasesRestantes.length > 0 && <h2 className="pagina-h2">{grupos.length ? t.cursoPagina.depois : t.cursoPagina.trilha}</h2>}
      {fasesRestantes.map((f) => (
        <details key={f.id} className="fase-bloco" open={!grupos.length && f.id === faseInicio}>
          <summary>
            <span className="fase-num">{t.cursoPagina.fase(f.id)}</span>
            <strong>{f.titulo}</strong>
            <span className="fase-nivel">{NIVEL_CURTO[f.nivel]}</span>
            <span className="fase-dias">{t.cursoPagina.sessoes(f.dias[0], f.dias[1])}</span>
          </summary>
          <ol className="dias" start={Math.max(f.dias[0], ultimo + 1)}>
            {DIAS.filter((d) => d.fase === f.id && d.dia > ultimo).map((m) => {
              const d = diaDoCurso(curso.id, m);
              const st = stats?.status[d.dia - 1] ?? 'planejada';
              return (
                <li key={d.dia}>
                  <LessonLink courseId={curso.id} day={d.dia} to={destino(curso.id, d.dia)}>
                    <span className="dia-n">{d.dia}</span>
                    <span className="dia-t">{d.titulo}<small>{d.objetivo}</small></span>
                    {st !== 'publicada' && <span className={`pill pill-aula-${st}`}>{STATUS_AULA[st]}</span>}
                  </LessonLink>
                </li>
              );
            })}
          </ol>
        </details>
      ))}
      <CertificadoNivel cursoId={curso.id} idiomaNome={curso.nome} grupos={grupos} feitos={feitos} />
    </div>
  );
}
