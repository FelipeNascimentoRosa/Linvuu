import {LessonLink} from '../components/LessonLink';
import {ReplyReview} from '../components/aula/ReplyReview';
import {BrazilIndex} from '../components/BrazilPractice';
import { LanguageGuides } from '../components/LanguageGuides';
import { SituacaoCurso } from '../components/SituacaoCurso';
import { chamadaCurso } from '../lib/situacoes';
import { useDestinoSessao } from '../lib/useDestinoSessao';
import { Link } from 'react-router-dom';
import { gruposDoCurso, statusDoCurso, coberturaDoCurso } from '../lib/content';
import { Navegacao } from '../components/Navegacao';
import { usePageTitle } from '../lib/usePageTitle';
import { SESSOES_GRATIS } from '../config/planos';
import { LOCALE, useT } from '../i18n';
import { PerguntasCurso } from '../components/PerguntasCurso';
import { DiagnosticoNivel } from '../components/DiagnosticoNivel';
import { CertificadoNivel } from '../components/CertificadoNivel';
import { pontoDeRetomada, useDiasFeitos } from '../lib/retomar';
import { CursoRetomar } from '../components/CursoRetomar';
import { emailOficial } from '../config/site';
import { APRESENTACOES_CURSO_EN } from '../lib/apresentacoes';
import '../site-publico.css';

/** Página do curso de português do Brasil para estrangeiros (explicado em inglês). */
export default function CursoBr() {
  const destino = useDestinoSessao();
  const t = useT();
  const c = t.cursoBr;
  const p = t.portugues;
  usePageTitle(c.tituloSeo, c.descSeo, ['en']);
  const grupos = gruposDoCurso('br');
  const feitos = useDiasFeitos('br');
  const stats = statusDoCurso('br');
  const cob = coberturaDoCurso('br');
  const ret = grupos.length ? pontoDeRetomada('br') : undefined;
  const cobertura = t.cursoPagina.cobertura(cob.traduzidas, cob.total, t.linguas[cob.reserva]);
  const demonstrar = import.meta.env.VITE_ALVO !== 'apk' && LOCALE.codigo === 'en' && !feitos.size;
  const tituloCurso = <h1 className="pagina-h1">Brazilian Portuguese course for English speakers</h1>;
  return (
    <div className={import.meta.env.VITE_ALVO !== 'apk' ? 'pagina site-publico site-curso' : 'pagina'}>
      <Navegacao idioma="br" pai="/cursos" trilha={[{ rotulo: t.geral.inicio, para: '/' }, { rotulo: t.geral.cursos, para: '/cursos' }, { rotulo: c.h1 }]} />
      {demonstrar && <>
        {tituloCurso}
        <SituacaoCurso id="br" nome="Brazilian Portuguese" destaque />
      </>}
      <header className="curso-topo">
        <div>
          {!demonstrar && tituloCurso}
          <p className="curso-nativo" lang="pt-BR">{c.h1b}</p>
          <p className="lead">{import.meta.env.VITE_ALVO !== 'apk' ? `Learn Brazilian Portuguese online from zero to B1 in 62 lessons. Each lesson has four sessions, so the first two lessons give you eight free sessions. ${chamadaCurso('br',true)}` : c.lead(grupos.length || 62)}</p>
          <div className="curso-fatos">
            {LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && <a href="#starting-lesson">Help me choose a lesson ↓</a>}
            <span>{c.sessoes(stats?.total ?? 248)}</span><span>{c.doZero}</span><span>{c.gratis(SESSOES_GRATIS)}</span>
            <Link to="/gramatica/br" className="link-gramatica">{t.cursoPagina.gramatica(c.h1)}</Link>
          </div>
          {LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && <ReplyReview id={'br'}/>}
          {ret && <CursoRetomar ret={ret} feitos={feitos} />}
        </div>
      </header>
      {import.meta.env.VITE_ALVO !== 'apk' && <BrazilIndex/>}

      {import.meta.env.VITE_ALVO !== 'apk' && <DiagnosticoNivel idiomaInicial="br" />}
      {import.meta.env.VITE_ALVO !== 'apk' && <LanguageGuides id={'br'} />}
      {import.meta.env.VITE_ALVO !== 'apk' && <section aria-labelledby="br-shortcuts" className="curso-materiais">
        <h2 id="br-shortcuts" className="pagina-h2">Which part of Brazilian Portuguese trips you up?</h2>
        <ul className="curso-materiais-lista">
          <li><Link to="/gramatica/br/sounds-and-spelling">How do you pronounce pão?</Link><span>Compare <i lang="pt-BR">pão</i> (bread) with <i lang="pt-BR">pau</i> (stick). In the first word, air also flows through your nose.</span></li>
          <li><Link to="/gramatica/br/ser-or-estar-and-there-is">Ser vs estar</Link><span><i lang="pt-BR">Ela é quieta</i> describes her personality. <i lang="pt-BR">Ela está quieta</i> tells you how she is acting right now.</span></li>
          <li><Link to="/gramatica/br/comparing-instructions-por-and-para">Por vs para</Link><span><i lang="pt-BR">Comprei flores para Ana</i> tells you who gets the flowers. <i lang="pt-BR">Paguei pelas flores</i> tells you what I paid for. Here, <i lang="pt-BR">por + as</i> becomes <i lang="pt-BR">pelas</i>.</span></li>
          <li><Link to="/gramatica/br/imperfect-or-simple-past">When do you use the imperfect?</Link><span><i lang="pt-BR">Eu estudava quando ela chegou.</i> I was studying when she arrived. The ongoing action sets the scene for the arrival.</span></li>
        </ul>
      </section>}
      <section aria-labelledby="course-introduction"><h2 id="course-introduction">{APRESENTACOES_CURSO_EN.br.titulo}</h2>{APRESENTACOES_CURSO_EN.br.paragrafos.map((p) => <p key={p}>{p}</p>)}</section>
      {import.meta.env.VITE_ALVO !== 'apk' && <section aria-labelledby="br-livro" className="curso-materiais">
        <h2 id="br-livro" className="pagina-h2">Read the Brazilian Portuguese book free</h2>
        <p>The Brazilian Portuguese book has two chapters open to read, with no sign-up.</p>
        <ul className="curso-materiais-lista">
          <li><Link to="/livros/br">Brazilian Portuguese: the book</Link><span>Full table of contents and the two open chapters.</span></li>
          <li><Link to="/livros/br/capitulo/1">Chapter 1: Sounds and spelling</Link><span>How to read Portuguese out loud, spell your name and use common polite phrases.</span></li>
          <li><Link to="/livros/br/capitulo/2">Chapter 2: Ser, pronouns and adjectives</Link><span>Say who you are, where you are from, what you do and how old you are.</span></li>
        </ul>
      </section>}
      {cobertura && <p className="nota">{cobertura}</p>}
      {/* Desde 13/11/2026 /portugues redireciona para cá (as duas disputavam a mesma busca): os níveis e as respostas diretas vieram junto. */}
      <section aria-labelledby="br-niveis">
        <h2 id="br-niveis" className="pagina-h2">{p.niveisT}</h2>
        <div className="lv-niveis">
          {p.niveis.map((n) => (
            <article key={n.cod}>
              <div className="lv-nivel-cod"><span className="lv-cod">{n.cod}</span><span>{p.aulas(n.aulas)}</span></div>
              <p>{n.d}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="br-honesto">
        <h2 id="br-honesto" className="pagina-h2">{p.honestoT}</h2>
        <ul className="pt-pontos">
          {p.pontos.map((x) => <li key={x}><span>{x}</span></li>)}
          <li><span>{p.honesto[0]}</span></li>
          <li><span>{p.honesto[1]} <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a>.</span></li>
          <li><span>{p.honesto[2]}</span></li>
        </ul>
      </section>
      {import.meta.env.VITE_ALVO !== 'apk' && LOCALE.codigo !== 'pt-BR' && cob.total > 0 && cob.traduzidas >= cob.total && <PerguntasCurso id="br" nome={c.h1} grupos={grupos} />}
      {c.niveis.map((n) => {
        const lista = grupos.filter((g) => (g.nivel ?? 'a1') === n.k);
        if (!lista.length) return null;
        return (
          <section key={n.k}>
            <h2 className="pagina-h2">{n.titulo}</h2>
            {n.resumo && <p className="nota">{n.resumo}</p>}
            {lista.map((g, i) => (
              <details key={g.aula} className="fase-bloco" open={n.k === 'a1' && i === 0}>
                <summary>
                  <span className="fase-num">{t.cursoPagina.aula(g.aula)}</span>
                  <strong>{g.titulo}</strong>
                  <span className="fase-dias">{t.cursoPagina.sessoes(g.dias[0], g.dias[1])}</span>
                </summary>
                <ol className="dias" start={g.dias[0]}>
                  {Array.from({ length: g.dias[1] - g.dias[0] + 1 }, (_, k) => g.dias[0] + k).map((d, k) => (
                    <li key={d}>
                      <LessonLink courseId={'br'} day={d} to={destino('br', d)}>
                        <span className="dia-n">{d}</span>
                        <span className="dia-t">{g.titulo}<small>{t.cursoPagina.sessaoDe(k + 1)} · {d > SESSOES_GRATIS ? t.cursoPagina.assinantes : t.cursoPagina.gratis}</small></span>
                      </LessonLink>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </section>
        );
      })}
      <CertificadoNivel
        cursoId="br"
        idiomaNome={LOCALE.codigo === 'pt-BR' ? 'Português do Brasil' : 'Brazilian Portuguese'}
        grupos={grupos}
        feitos={feitos}
      />
    </div>
  );
}
