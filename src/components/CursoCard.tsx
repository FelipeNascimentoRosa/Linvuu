import { chamadaCurso } from '../lib/situacoes';
import { fotoWebp } from '../lib/fotoWebp';
import { Link } from 'react-router-dom';
import { altDaFoto } from "../lib/fotosIdiomas";
import { Curso, coberturaNoSite, statusDoCurso } from '../lib/content';
import { livroDoSite } from '../lib/livros';
import { LOCALE, useT } from '../i18n';
import { Capacitor } from '@capacitor/core';

type CopyCard = { descricao: string; meta: string; cta: string };

const CARDS_BR: Record<string, CopyCard> = {
  en: {
    descricao: 'Curso de inglês online para quem entende lendo, mas trava na hora de falar. Corrigimos a pronúncia que confunde brasileiros, a ordem das perguntas e o medo do áudio rápido.',
    meta: '62 aulas do zero ao B1 · Áudio em cada frase',
    cta: 'Fazer Aula 1 de Inglês',
  },
  es: {
    descricao: 'Curso de espanhol online para sair do portunhol de vez. Falsos cognatos, ritmo natural e estruturas que enganam quem fala português, explicados desde a primeira aula.',
    meta: '62 aulas do zero ao B1 · Áudio em cada frase',
    cta: 'Fazer Aula 1 de Espanhol',
  },
  de: {
    descricao: 'Curso de alemão online sem o trauma dos casos e gêneros. Entenda der, die, das e a ordem dos verbos com lógica clara em português, a partir de frases do dia a dia.',
    meta: '72 aulas (A1 ao B1 + introdução B2) · Simulados inclusos',
    cta: 'Fazer Aula 1 de Alemão',
  },
  fr: {
    descricao: 'Curso de francês online para destravar a pronúncia sem adivinhar. Vogais nasais, ligações (liaison) e por que metade das letras não se pronuncia — tudo com áudio lento e natural.',
    meta: '62 aulas do zero ao B1 · Áudio em cada frase',
    cta: 'Fazer Aula 1 de Francês',
  },
  it: {
    descricao: 'Curso de italiano online além das palavras parecidas. Domine preposições articuladas, consoantes duplas e tempos verbais que fazem brasileiros errar sem perceber.',
    meta: '62 aulas do zero ao B1 · Áudio em cada frase',
    cta: 'Fazer Aula 1 de Italiano',
  },
  ru: {
    descricao: 'Aprenda russo online do zero sem travar no alfabeto cirílico. Leitura guiada passo a passo, casos gramaticais explicados com exemplos reais em português e 78 aulas com simulados.',
    meta: '78 aulas do zero ao B1 · Guia do alfabeto + simulados',
    cta: 'Fazer Aula 1 de Russo',
  },
};

export function CursoCard({ curso, nivel = 3, catalogoRascunho = false, foto = false }: { curso: Curso; nivel?: 2 | 3; catalogoRascunho?: boolean; foto?: boolean }) {
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const t = useT();
  const ehBr = LOCALE.codigo === 'pt-BR';
  const cardBr = ehBr ? CARDS_BR[curso.id] : undefined;
  const aulas = Math.floor((statusDoCurso(curso.id)?.publicadas ?? 0) / 4);
  const cob = coberturaNoSite(curso.id);
  const cobertura = t.card.cobertura(cob.traduzidas, cob.total);
  const metaPadrao = (
    <>
      {aulas > 0 ? t.card.noAr(aulas) : t.card.preparo}
      {!catalogoRascunho && <> · {t.card.ate}</>}
      {cobertura && <><br />{cobertura}</>}
    </>
  );

  const apk = import.meta.env.VITE_ALVO === 'apk' || Capacitor.isNativePlatform();
  const mostrarCapa = !catalogoRascunho && !apk && ehBr && !foto;
  const livro = !apk ? livroDoSite(curso.id, LOCALE.codigo) : undefined;

  return (
    <article className={foto ? 'lv-card lv-card-foto' : 'lv-card'}>
      {/* Foto de referência do idioma (a mesma do hub de gramática), 640×400, com a faixa do nível, como no desenho da home de 04/12/2026. */}
      {foto && !catalogoRascunho && (
        <div className="curso-card-foto">
          <picture style={{display:"contents"}}><source type="image/webp" srcSet={fotoWebp(curso.id)} /><img src={`/idiomas/${curso.id}.jpg`} alt={altDaFoto(curso.id, !ehBr)} width={640} height={400} loading="lazy" decoding="async" /></picture>
          <span className="curso-card-nivel">{!ehBr && curso.id==='de'?'Beginner → B2':!ehBr && curso.id==='ru'?'Beginner → B1':'A1 → B1'}</span>
        </div>
      )}
      <div className="curso-card-topo">
        {catalogoRascunho
          ? <span className={`catalogo-rabisco catalogo-rabisco-${curso.id}`} aria-hidden="true" />
          : mostrarCapa && (
            <img
              className="curso-card-capa"
              src={`/livros/${curso.id}-a1-a2-v1-600.webp`}
              srcSet={`/livros/${curso.id}-a1-a2-v1-300.webp 300w, /livros/${curso.id}-a1-a2-v1-600.webp 600w`}
              sizes="84px"
              alt={`Capa do livro de ${curso.nome.toLowerCase()} A1–A2, Coleção Linvuu`}
              width="600"
              height="800"
              loading="lazy"
              decoding="async"
            />
          )}
        <div className="curso-card-head">
          <Titulo className="lv-card-t">
            <Link to={`/curso/${curso.id}`} className="curso-card-titulo-link">{curso.nome}</Link>
          </Titulo>
          <span className="lv-nativo" lang={curso.id === 'br' ? 'pt-BR' : curso.id}>
            {curso.nomeNativo !== curso.nome || curso.id !== 'br' ? curso.nomeNativo : '\u00A0'}
          </span>
        </div>
      </div>

      <p className="curso-card-desc">{(!apk && chamadaCurso(curso.id,!ehBr)) || cardBr?.descricao || curso.descricao}</p>

      <span className="lv-card-meta">{cardBr?.meta ?? metaPadrao}</span>

      <div className="curso-card-acoes">
        <Link to={`/curso/${curso.id}/dia/1`} className="curso-card-cta" data-cta="home_curso">
          {cardBr?.cta ?? `Start Lesson 1 (${curso.nome})`} <span aria-hidden="true">→</span>
        </Link>
        {livro && (
          <Link to={`/livros/${curso.id}`} className="curso-card-livro">
            {ehBr ? 'Ler 2 capítulos do livro' : `Read 2 chapters (${livro.nome})`} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </article>
  );
}

/** Linha do livro sob o cartão do catálogo: só quando o domínio tem o livro do curso (.com.br: os livros em português;
 * .com: só o de português para quem fala inglês). Nunca no APK. */
export function LivroDoCurso({ curso }: { curso: Curso }) {
  if (import.meta.env.VITE_ALVO === 'apk' || Capacitor.isNativePlatform()) return null;
  const l = livroDoSite(curso.id, LOCALE.codigo);
  if (!l) return null;
  const en = LOCALE.codigo === 'en';
  return <div className="catalogo-livro"><span>{en ? 'Book · 2 free chapters' : 'Livro · 2 capítulos grátis'}</span><Link to={`/livros/${curso.id}`}>{en ? `Open the ${l.nome} book` : `Abrir livro de ${curso.nome}`} <span aria-hidden="true">↗</span></Link></div>;
}
