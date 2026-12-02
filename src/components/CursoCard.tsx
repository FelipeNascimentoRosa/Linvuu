import { Link } from 'react-router-dom';
import { Curso, coberturaNoSite, statusDoCurso } from '../lib/content';
import { livroDoSite } from '../lib/livros';
import { LOCALE, useT } from '../i18n';
import { Capacitor } from '@capacitor/core';

const SAUDACAO: Record<string, string> = { en: 'Hello', es: 'Hola', ru: 'Привет', de: 'Hallo', fr: 'Bonjour', it: 'Ciao', br: 'Olá' };

/** `nivel`: nível do título do cartão (3 dentro de uma seção com h2; 2 numa página em que o h1 é o título). */
const DESCRICOES_CATALOGO: Record<string, string> = {
  en: 'Vogais curtas e longas, a ordem da frase com Do/Does e os erros típicos de brasileiros: inglês para quem fala português, com áudio em cada frase. Do A1 ao B1.',
  es: 'Falsos amigos e «portunhol» desde a primeira aula: espanhol para quem fala português, com os erros típicos de brasileiros e áudio em cada frase. Do A1 ao B1.',
  fr: 'O som vem antes da escrita: nasais, o «u» e a liaison. Francês para quem fala português, com os erros de brasileiros e áudio em cada frase. Do A1 ao B1.',
  it: 'Som e escrita juntos desde a primeira aula: italiano para quem fala português, com os erros típicos de brasileiros e áudio em cada frase. Do A1 ao B1.',
  de: 'Gêneros (der, die, das), 72 aulas e simulados em A1, A2 e B1, mais quatro aulas de B2: curso de alemão online para quem fala português.',
  ru: 'Aprenda russo online do zero ao B1, com explicação em português: cirílico em passos pequenos, casos com exemplos, 78 aulas e simulados por nível.',
};

export function CursoCard({ curso, nivel = 3, catalogoRascunho = false }: { curso: Curso; nivel?: 2 | 3; catalogoRascunho?: boolean }) {
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const t = useT();
  const aulas = Math.floor((statusDoCurso(curso.id)?.publicadas ?? 0) / 4);
  const cob = coberturaNoSite(curso.id);
  const cobertura = t.card.cobertura(cob.traduzidas, cob.total);
  return (
    <Link to={`/curso/${curso.id}`} className="lv-card">
      {catalogoRascunho ? <span className={`catalogo-rabisco catalogo-rabisco-${curso.id}`} aria-hidden="true" /> : import.meta.env.VITE_ALVO !== 'apk' && !Capacitor.isNativePlatform() && LOCALE.codigo === 'pt-BR' && <img className="curso-card-capa" src={`/livros/${curso.id}-a1-a2-v1-600.webp`} srcSet={`/livros/${curso.id}-a1-a2-v1-300.webp 300w, /livros/${curso.id}-a1-a2-v1-600.webp 600w`} sizes="84px" alt={`Capa do livro de ${curso.nome.toLowerCase()} A1–A2, Coleção Linvuu`} width="600" height="800" loading="lazy" decoding="async" />}
      {SAUDACAO[curso.id] && <span className="lv-saud" lang={curso.id === 'br' ? 'pt-BR' : curso.id} aria-hidden="true">{SAUDACAO[curso.id]}</span>}
      <Titulo className="lv-card-t">{curso.nome}</Titulo>
      <span className="lv-nativo" lang={curso.id === 'br' ? 'pt-BR' : curso.id}>{curso.nomeNativo !== curso.nome || curso.id !== 'br' ? curso.nomeNativo : ' '}</span>
      <p>{catalogoRascunho && LOCALE.codigo === 'pt-BR' ? DESCRICOES_CATALOGO[curso.id] ?? curso.descricao : curso.descricao}</p>
      <span className="lv-card-meta">{aulas > 0 ? t.card.noAr(aulas) : t.card.preparo}{!catalogoRascunho && <> · {t.card.ate}</>}{cobertura && <><br />{cobertura}</>}</span>
    </Link>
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
