// Guias de gramática (um por capítulo dos livros). 110 páginas: 96 em português no .com.br e 14 em inglês (curso `br`) no .com.
// Conteúdo em content/gramatica-paginas/<idioma>/<slug>.json (scripts/gramatica-paginas-importar.mjs), lido só pelo servidor
// (src/lib/gramaticaGuiasServidor.ts) e entregue ao navegador por /api/gramatica/<idioma>/<slug>: nada disto entra no bundle.
// Este módulo é puro (sem fs, sem DOM): tipos, textos e caminhos usados nos dois lados.

/** Título sem o sufixo de SEO («: gramática do espanhol», «— alemão», «— Portuguese»): dentro do hub do idioma ele só repete o nome. */
export const tituloCurto = (t: string) => t.replace(/(?::\s+gramática d[oa]\s+\p{L}+|\s+—\s+\p{L}+)$/u, '');
export interface TabelaGuia { cabecalho: string[]; linhas: string[][] }
export interface SecaoGuia { titulo?: string; paragrafos: string[]; tabelas?: TabelaGuia[]; /** Continuação de uma seção (sem título próprio): nome da seção, só para a legenda das tabelas. */ legenda?: string }
export interface Guia {
  idioma: string; slug: string; num: number; nivel: string;
  /** <title> sem « · Linvuu». */
  titulo: string;
  h1: string; descricao: string; nomeIdioma: string;
  /** BCP 47 do idioma estudado (para `lang` nos trechos em língua estrangeira). */
  lang: string;
  /** true = o guia é escrito em inglês (curso `br`, só no .com). */
  emIngles: boolean;
  meta: string;
  cena: { titulo: string; contexto: string; falas: { quem: string; fala: string }[]; traducao: string } | null;
  secoes: { armadilha?: SecaoGuia; descubra?: SecaoGuia };
  em30: string[]; porDentro: SecaoGuia[]; frases: { alvo: string; pt: string }[];
  erro: { paragrafos: string[]; tabela?: TabelaGuia } | null;
  resumo: string[];
  /** O treino, a chave e o glossário NÃO são publicados: só a contagem, para convidar ao livro e ao curso. */
  treino: { itens: number; glossario: number };
  palavras: number;
}
export interface ItemIndiceGuia { idioma: string; slug: string; num: number; titulo: string; nivel: string; descricao: string; palavras: number; frases: number }

export const caminhoGuia = (idioma: string, slug: string) => `/gramatica/${idioma}/${slug}`;
/** Guias em português só existem no .com.br; os de inglês (curso `br`) só no .com. */
export const guiaNoIdioma = (emIngles: boolean, codigoDoSite: string) => (emIngles ? codigoDoSite === 'en' : codigoDoSite === 'pt-BR');
export const sinal = (s: string) => s.replace(/^\d+\.\s+/, '');
export const inicialMaiuscula = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

export const TEXTOS_GUIA = {
  'pt-BR': {
    trilha: 'Você está em', gramatica: 'Gramática', autoria: 'Por Felipe Nascimento Rosa e Luiza Nascimento Rosa · Leitura grátis, sem cadastro',
    nivel: 'Nível', cena: 'A cena', verTraducao: 'Ver a tradução da cena', armadilha: 'A armadilha do português', descubra: 'Descubra a regra',
    em30: 'Em 30 segundos', porDentro: 'Por dentro da regra', frases: 'Frases de ouro', colFrase: 'Frase', colPt: 'Em português',
    erro: 'O erro típico de quem fala português', resumo: 'Resumo', depois: 'Para praticar',
    capitulo: (n: number, nome: string) => `Capítulo ${n} · ${nome.toLowerCase()} explicado em português`, em30Sub: 'A regra que já funciona na conversa',
    frasesSub: 'Frases prontas para usar e adaptar: a gramática do capítulo já está dentro delas.', errado: 'Errado', certo: 'Correto', porque: 'Por quê',
    praticaT: 'A parte que fixa: o treino guiado',
    depoisTexto: (nome: string, itens: number) => `O capítulo de ${nome} no livro ainda traz um treino em quatro degraus${itens ? ` (${itens} itens)` : ''}, a chave comentada, o glossário e o retorno espaçado. A prática e a correção ficam no livro e no curso, com áudio em cada frase. As 2 primeiras aulas do curso são grátis, sem cartão.`,
    cursoGratis: 'Começar pelas 2 aulas grátis', livro: (nome: string) => `Livro de ${nome}`, hub: (nome: string) => `Gramática do ${nome}`,
    outros: (nome: string) => `Outros guias de gramática do ${nome}`, anterior: 'Anterior', proximo: 'Próximo', carregando: 'Carregando o guia…', indisponivel: 'Não foi possível abrir este guia agora. Tente de novo em instantes.',
    guiasT: 'Guias completos, um por capítulo do livro', guiasTxt: (n: number, nome: string) => `${n} guias de ${nome}, cada um com cena, regra, tabelas, frases de ouro e o erro típico de quem fala português.`,
  },
  en: {
    trilha: 'You are here', gramatica: 'Grammar', autoria: 'By Felipe Nascimento Rosa and Luiza Nascimento Rosa · Free to read, no sign-up',
    nivel: 'Level', cena: 'The scene', verTraducao: 'Show the translation of the scene', armadilha: 'The trap', descubra: 'Discover the rule',
    em30: 'In 30 seconds', porDentro: 'Inside the rule', frases: 'Golden phrases', colFrase: 'Phrase', colPt: 'In English',
    erro: 'The typical mistake', resumo: 'Summary', depois: 'Keep practising',
    capitulo: (n: number) => `Chapter ${n} · Portuguese explained in English`, em30Sub: 'The rule that already works in conversation',
    frasesSub: 'Ready-made phrases to use and adapt: the chapter grammar is already built in.', errado: 'Wrong', certo: 'Right', porque: 'Why',
    praticaT: 'The part that makes it stick: guided practice',
    depoisTexto: (nome: string, itens: number) => `The ${nome} book chapter also has a four-step drill${itens ? ` (${itens} items)` : ''}, an answer key with comments, a glossary and spaced review. Practice and correction live in the book and the course, with audio for every phrase. The first 2 lessons of the course are free, no card needed.`,
    cursoGratis: 'Start with the 2 free lessons', livro: (nome: string) => `${nome} book`, hub: (nome: string) => `${nome} grammar`,
    outros: (nome: string) => `More ${nome} grammar guides`, anterior: 'Previous', proximo: 'Next', carregando: 'Loading the guide…', indisponivel: 'We could not open this guide right now. Please try again in a moment.',
    guiasT: 'Full guides, one for each book chapter', guiasTxt: (n: number, nome: string) => `${n} guides to ${nome}, each with a scene, the rule, golden phrases and the mistakes English speakers make.`,
  },
} as const;
