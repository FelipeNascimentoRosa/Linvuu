import { listeningAt } from './listening.ts';
import { pocketAt } from './pockets.ts';
import { questionAt } from './englishQuestions.ts';
/** Conteúdo que ainda não existe para o público do domínio. Não transfere o visitante. */
export function indisponivelNoDominio(perfil: 'br' | 'global', caminho: string): boolean {
  const p = caminho.replace(/\/+$/, '') || '/';
  if (/\.[a-z0-9]{2,5}$/i.test(p)) return false;
  if (/^\/es(?:\/|$)/.test(p) || (perfil === 'br' && /^\/en(?:\/|$)/.test(p))) return true;
  if (p === '/travel-phrasebook' || p.startsWith('/travel-phrasebook/')) return perfil !== 'global';
  if (questionAt(p) || pocketAt(p) || listeningAt(p)) return perfil !== 'global';
  if (perfil === 'br') return /^\/(?:curso\/br|gramatica\/br|livros\/br|glossario\/br)(?:\/|$)/.test(p) || p === '/portugues' || p === '/brazilian-portuguese';
  return /^\/(?:livros\/(?!br(?:\/|$))[^/]+|materiais-gratuitos\/.+|gramatica\/(?!br\/)[a-z]{2}\/[a-z0-9-]+|glossario\/(?!br(?:\/|$))[a-z]{2}|guia-de-bolso|ex-alunos-udemy|revisao|livro\/gramatica-ru|(?:curso|gramatica)\/en)(?:\/|$)/.test(p);
}
