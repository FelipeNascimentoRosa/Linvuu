/** Glossário por idioma (rota /glossario). Tipos e textos compartilhados entre servidor e navegador; a leitura dos arquivos
 *  e a trava de publicação moram em glossarioServidor.ts. Conteúdo em content/glossario/<idioma>.json.
 *
 *  TRAVA G12 (prompt-mestre): um idioma só vai ao ar com revisão linguística humana registrada em
 *  content/glossario/revisoes.json (revisor, data e o hash do conteúdo revisado). Sem a revisão, ou com o conteúdo
 *  alterado depois dela, a página, a API e o sitemap tratam o idioma como inexistente. */
import { guiaNoIdioma } from './gramaticaGuias';

export type Palavra = [string, string];
export interface GrupoGlossario { cat: string; words: Palavra[] }
export interface Glossario {
  lang: string; name: string; meta: number; words: number; observacao?: string;
  title: string; desc: string; groups: GrupoGlossario[];
}
export interface RevisaoGlossario { revisor: string; data: string; hash: string }
export interface ItemIndiceGlossario { idioma: string; nome: string; palavras: number; grupos: number }

/** O texto que a voz lê para uma palavra do glossário: sem o que está entre parênteses e com « / » virando vírgula.
 *  scripts/gerar-audios-glossario.py usa a mesma regra para nomear o MP3 (hashTexto de src/lib/audio.ts). */
export const falaDaPalavra = (palavra: string) => palavra.replace(/\s*\([^)]*\)/g, '').replace(/\s*\/\s*/g, ', ').replace(/\s+/g, ' ').trim();

export const IDIOMAS_GLOSSARIO = ['en', 'es', 'fr', 'it', 'de', 'ru', 'br'] as const;
export const caminhoGlossario = (idioma?: string) => (idioma ? `/glossario/${idioma}` : '/glossario');
/** O glossário do curso `br` (português para quem fala inglês) vale no .com; os demais, em português, no .com.br. */
export const glossarioNoIdioma = (idioma: string, codigo: 'pt-BR' | 'en') => guiaNoIdioma(idioma === 'br', codigo);

export const TEXTOS_GLOSSARIO = {
  'pt-BR': {
    hub: 'Glossário', hubTitulo: 'Glossário de idiomas: palavras por assunto', hubDescricao: 'Vocabulário de inglês, espanhol, francês, italiano, alemão e russo agrupado por assunto, com a tradução em português ao lado de cada palavra.', hubH1: 'Vocabulário por idioma', hubLead: 'Palavras agrupadas por assunto, com a tradução ao lado. Escolha o idioma.',
    guias: (n: number) => `${n} palavras`, buscarRotulo: 'Buscar palavra', buscar: 'Buscar em palavra ou tradução…',
    resultado: (n: number, total: number) => (n === total ? `${total} palavras` : `${n} de ${total} palavras`), nenhuma: 'Nenhuma palavra encontrada.',
    categorias: 'Assuntos', palavra: 'Palavra', traducao: 'Tradução', voltar: 'Todos os glossários', carregando: 'Abrindo o glossário…',
    erro: 'Não foi possível abrir o glossário agora. Tente de novo em instantes.', tentar: 'Tentar de novo',
  },
  en: {
    hub: 'Glossary', hubTitulo: 'Portuguese glossary: words grouped by topic', hubDescricao: 'Brazilian Portuguese vocabulary grouped by topic, with the English translation next to each word. Free material from Linvuu for English speakers.', hubH1: 'Vocabulary by language', hubLead: 'Words grouped by topic, with the translation next to each one. Pick a language.',
    guias: (n: number) => `${n} words`, buscarRotulo: 'Search a word', buscar: 'Search a word or its translation…',
    resultado: (n: number, total: number) => (n === total ? `${total} words` : `${n} of ${total} words`), nenhuma: 'No words found.',
    categorias: 'Topics', palavra: 'Word', traducao: 'Translation', voltar: 'All glossaries', carregando: 'Opening the glossary…',
    erro: 'The glossary could not be opened right now. Please try again in a moment.', tentar: 'Try again',
  },
} as const;
