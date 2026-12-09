/** Guia de bolso (rota /guia-de-bolso): frases prontas por situação (aeroporto, farmácia, hotel…), em vários idiomas,
 *  explicadas em português. Material gratuito do .com.br. Tipos e textos compartilhados entre servidor e navegador; a
 *  leitura dos arquivos e a trava de publicação moram em guiaBolsoServidor.ts. Conteúdo em content/guia-bolso/<idioma>/<situacao>.json.
 *
 *  TRAVA G12 (a mesma do glossário): uma situação só vai ao ar com revisão linguística humana registrada em
 *  content/guia-bolso/revisoes.json (revisor, data e o hash do conteúdo revisado). Editar depois fecha a página de novo. */

/** Uma frase: [no idioma, em português]. */
export type FraseBolso = [string, string];
export interface BlocoBolso { titulo: string; frases: FraseBolso[] }
export interface FalaBolso { quem: string; alvo: string; pt: string }
export interface SituacaoBolso {
  idioma: string;
  slug: string;
  ordem: number;
  /** Nome curto da situação, para cartões e trilhas («Aeroporto»). */
  nome: string;
  /** <title> e h1 (35–60 caracteres no title). */
  titulo: string;
  h1: string;
  /** meta description (120–160 caracteres). */
  descricao: string;
  intro: string;
  blocos: BlocoBolso[];
  dialogo: FalaBolso[];
  /** Palavras-chave da situação: [no idioma, em português]. */
  palavras: FraseBolso[];
  /** A armadilha de quem fala português nesta situação. */
  armadilha: { titulo: string; texto: string };
}
export interface RevisaoBolso { revisor: string; data: string; hash: string }
export interface ItemIndiceBolso { idioma: string; slug: string; nome: string; titulo: string; descricao: string; frases: number; ordem: number }

/** Idiomas do guia: id do conteúdo → segmento da URL e nome. A URL usa o nome em português, como o brasileiro busca. */
export const IDIOMAS_BOLSO = {
  en: { url: 'ingles', nome: 'inglês', lang: 'en' },
  es: { url: 'espanhol', nome: 'espanhol', lang: 'es' },
  fr: { url: 'frances', nome: 'francês', lang: 'fr' },
  it: { url: 'italiano', nome: 'italiano', lang: 'it' },
  de: { url: 'alemao', nome: 'alemão', lang: 'de' },
  ru: { url: 'russo', nome: 'russo', lang: 'ru' },
} as const;
export type IdiomaBolso = keyof typeof IDIOMAS_BOLSO;
export const idiomaDaUrl = (seg: string): IdiomaBolso | undefined =>
  (Object.keys(IDIOMAS_BOLSO) as IdiomaBolso[]).find((k) => IDIOMAS_BOLSO[k].url === seg);

export const CAMINHO_BOLSO = '/guia-de-bolso';
export const caminhoBolso = (idioma?: string, slug?: string) => {
  if (!idioma) return CAMINHO_BOLSO;
  const seg = IDIOMAS_BOLSO[idioma as IdiomaBolso]?.url ?? idioma;
  return slug ? `${CAMINHO_BOLSO}/${seg}/${slug}` : `${CAMINHO_BOLSO}/${seg}`;
};
export const contarFrases = (s: Pick<SituacaoBolso, 'blocos'>) => s.blocos.reduce((n, b) => n + b.frases.length, 0);

export const TEXTOS_BOLSO = {
  hub: 'Guia de bolso',
  hubTitulo: 'Guia de bolso de idiomas: frases por situação',
  hubDescricao: 'Frases prontas em vários idiomas para o aeroporto, o hotel, a farmácia, o restaurante e outras situações, com tradução e áudio em cada frase. Grátis.',
  hubH1: 'Guia de bolso: frases prontas para cada situação',
  hubLead: 'Escolha onde você está e leve as frases certas: tradução em português, áudio em cada uma e um diálogo de exemplo. Grátis, sem cadastro.',
  idiomaTitulo: (nome: string) => `Guia de bolso de ${nome}: frases por situação`,
  idiomaDescricao: (nome: string, n: number) => `${n} situações do dia a dia e de viagem com frases prontas em ${nome}, tradução em português e áudio em cada frase. Material gratuito da Linvuu.`,
  idiomaH1: (nome: string) => `Guia de bolso de ${nome}`,
  frasesN: (n: number) => `${n} frases`,
  dialogo: 'Diálogo de exemplo',
  palavras: 'Palavras que você vai ouvir',
  armadilha: 'Cuidado: a armadilha de quem fala português',
  ouvir: 'Ouvir',
  outras: 'Outras situações',
  todas: 'Todas as situações',
  continuar: 'Quer ir além das frases prontas?',
  continuarTexto: 'O curso explica a gramática por trás de cada frase, em português, com áudio e exercícios. As 2 primeiras aulas são grátis.',
  continuarCta: (nome: string) => `Fazer as 2 aulas grátis de ${nome}`,
  carregando: 'Abrindo o guia…',
  erro: 'Não foi possível abrir o guia agora. Tente de novo em instantes.',
  tentar: 'Tentar de novo',
} as const;
