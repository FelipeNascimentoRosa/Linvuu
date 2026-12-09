// Descrição de busca de cada curso, quando a descrição do curso — que também é o texto visível da página,
// o `<p className="lead">` — sai da faixa que o Google mostra, cerca de 155 caracteres.
// Só a `<meta name="description">` muda; o texto que a pessoa lê continua vindo de `curso.descricao`.
// Fica neste arquivo, e não em `src/lib/metaRota.ts`, porque o navegador também lê (`Curso.tsx`): o metaRota
// importa `node:fs` e não pode entrar no pacote do cliente. Servidor e cliente leem daqui para o `<head>`
// servido e o reidratado não divergirem (`scripts/testar-paridade-meta.mjs`).
// Medição de 10/11/2026 no HTML de linvuu.com.br: `/curso/ru` servia 223 caracteres — o Google cortava a
// descrição da página que precisa ganhar «curso de russo».
export const DESC_SEO_CURSO: Partial<Record<string, Partial<Record<'pt-BR' | 'en', string>>>> = {
  en: {
    'pt-BR': 'Curso de inglês online para brasileiros, do zero ao B1: pronúncia, ordem da frase, erros comuns, áudio em cada frase e 2 aulas grátis sem cartão.',
  },
  es: {
    'pt-BR': 'Curso de espanhol online do zero ao B1 para brasileiros: falsos amigos, ser/estar, erros típicos, áudio em cada frase e 2 aulas grátis, sem cartão.',
  },
  de: {
    'pt-BR': 'Curso de alemão para brasileiros: pratique gêneros e casos, do início ao B1, com quatro aulas adicionais de nível B2, diálogos e exercícios.',
    en: 'Learn German as an English speaker: practise grammatical gender, cases and word order through B1, plus four additional B2-level lessons.',
  },
  fr: {
    en: 'French course online from zero to B1, explained in English: pronunciation, grammar, common mistakes and audio for every sentence. 2 free lessons.',
  },
  it: {
    'pt-BR': 'Curso de italiano para brasileiros: estude preposições articuladas, pronomes e a diferença entre passato prossimo e imperfetto, do início ao B1.',
  },
  ru: {
    'pt-BR': 'Curso de russo online do zero ao B1 em português: alfabeto cirílico, os 6 casos com exemplos, áudio em cada frase e 2 aulas grátis, sem cartão.',
    en: 'Russian course online from zero to B1, explained in English: Cyrillic alphabet, all 6 cases, dialogues with audio and mock tests. 2 free lessons.',
  },
  br: {
    en: 'Brazilian Portuguese course online from zero to B1, explained in English: pronunciation, ser vs. estar, dialogues with audio and 2 free lessons.',
  },
};
