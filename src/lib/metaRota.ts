import {travelAt,travelHome,travelTitle,travelDescription,trips} from './travel.ts';
import { listening, listeningAt } from './listening.ts';
import { pockets, pocketAt } from './pockets.ts';
import {verbeteDaRota,verbetes} from './verbetes.ts';
import { praticas } from './guiasPratica.ts';
import { papelDocente } from './sobre.ts';
import { snippetsBusca } from '../config/snippetsBusca.ts';
import { perguntasDaHome } from './perguntasHome.ts';
import { perguntasDaAssinatura } from './perguntasAssinatura.ts';
import { gerarPerguntasCurso } from './perguntasCurso.ts';
import type { Article, FAQPage, Graph, ItemList, Offer, Product, PropertyValue, Thing, WithContext, MerchantReturnPolicy } from 'schema-dts';
import { AUTHOR_ID, COAUTHOR_ID, ORGANIZATION_ID, grafoInstitucional } from './seo/schema-graph.ts';
// Título, descrição e endereço de cada rota, para o servidor entregar o HTML já com as metatags certas
// (o WhatsApp, o Facebook e outros robôs não executam JavaScript; sem isto, todo link mostraria o texto da página inicial).
// Vale para os dois idiomas do site: português (.com.br) e inglês (.com).
import { REDES } from '../config/social.ts';
import { COMECAR } from './comecar.ts';
import { HOME_BR, HOME_EN, vitrineDo, type Vitrine } from '../config/oferta-publica.ts';
import fs from 'node:fs';
import path from 'node:path';
import { cfMemExists, cfMemGet, cfMemReaddir, ehCloudflareWorker } from '../../server/cf-fs.ts';
import { SESSOES_GRATIS, PRECO_MENSAL, PRECO_ANUAL, PRECO_ANUAL_MES, PRECO_ANUAL_PIX, PRECO_ANUAL_PIX_MES, PRECO_PLUS, CENTAVOS, CENTAVOS_USD, PRECOS, precoSchema } from '../config/planos.ts';
import { LOCALES, Locale, caminhoEm, localeDoCaminho, localePadrao, semPrefixo, siteDoIdioma, urlAbsolutaEm } from '../i18n/locales.ts';
import { emailOficial } from '../config/site.ts';
import { CONTATO, EX_ALUNOS } from './institucional.ts';
import { SOBRE } from './sobre.ts';
import { POR_QUE } from './porQue.ts';
import { EXCLUSAO } from './exclusaoConta.ts';
import { contatos } from '../config/contato.ts';
import { AUTORES, CAPITULOS_GRATIS, LIVROS_DESCRICAO, LIVROS_EM_PRODUCAO, LIVROS_META, LIVROS_META_EN, capituloParaHtml, livroDoSite, livrosDoSite, minutosDeLeitura, tituloLivro, type CapituloLivro, type ItemSumario, type MetaLivro } from './livros.ts';
import { APRESENTACOES_CURSO, APRESENTACOES_CURSO_EN, APRESENTACOES_LIVRO } from './apresentacoes.ts';
import { AULAS_RUSSO } from '../config/aulas-russo';
import { DESC_SEO_CURSO } from '../config/seoCurso.ts';
import { questionAt, questions } from './englishQuestions.ts';
import { OPEN_LANGUAGE_REPOS } from './openLanguageRepos.ts';
import { duvidaPor, duvidaParaHtml, duvidasDoIdioma, caminhoDuvida } from './duvidas.ts';
import { guiaPor, guiaParaHtml, guiasDoIdioma, resumoDosBaralhos, vizinhosDoGuia } from './gramaticaGuiasServidor.ts';
import { caminhoGlossario, glossarioNoIdioma, TEXTOS_GLOSSARIO } from './glossario.ts';
import { glossarioParaHtml, glossarioPublico, indiceDosGlossarios } from './glossarioServidor.ts';
import { indiceDoGuia, situacaoParaHtml, situacaoPublica, situacoesPublicas } from './guiaBolsoServidor.ts';
import { caminhoBolso, IDIOMAS_BOLSO, idiomaDaUrl, TEXTOS_BOLSO } from './guiaBolso.ts';
import { REVISAO_PUBLICA } from './revisaoPublica.ts';
import { caminhoGuia, guiaNoIdioma, inicialMaiuscula, TEXTOS_GUIA } from './gramaticaGuias.ts';
import { ALFABETOS, MATERIAIS_EN, CAMINHO_HUB as CAMINHO_MATERIAIS, DESCRICAO_HUB as DESCRICAO_MATERIAIS, TITULO_HUB as TITULO_MATERIAIS, alfabetoPorSlug, alfabetoParaHtml, caminhoAlfabeto, caminhoAulaGratis, HUB_EN } from './materiais.ts';
// Data da última mudança do conteúdo (a mesma do <lastmod> do sitemap, gerada por scripts/gerar-lastmod.mjs).
// Vai como dateModified nos capítulos e gramáticas: os auditores claude-seo/GEO pediram data de atualização (13/11/2026).
let LASTMOD: Record<string, string> | null = null;
const dataDe = (chave: string): string | undefined => {
  if (!LASTMOD) { try { const raw = ehCloudflareWorker() ? cfMemGet('content/lastmod.json') : fs.readFileSync(path.join(process.cwd(), 'content', 'lastmod.json'), 'utf8'); LASTMOD = raw ? JSON.parse(raw) : {}; } catch { LASTMOD = {}; } }
  return LASTMOD?.[chave];
};

type CursoMeta = { id: string; nome: string; descricao: string; status?: string; i18n?: Record<string, { nome: string; descricao: string }> };
export type DadosMeta = {
  raiz?: string;
  livros: Record<string, { sumario: ItemSumario[]; caps: Record<number, CapituloLivro> }>;
  cursos: CursoMeta[];
  indice: Record<string, { total: number; grupos?: { aula: number; titulo: string; nivel?: string; dias: [number, number] }[]; fonte?: string; tr?: Record<string, { g: Record<string, string>; aulas?: number[] }> }>;
};
export type MetaRota = { textoOriginal?: Pick<MetaRota, 'titulo' | 'descricao'>; status: number; titulo?: string; /** título visível (h1) quando for diferente do título de busca — ver `fixas` */ h1?: string; descricao?: string; caminho: string; semIndice?: boolean; semSeguimento?: boolean; /** página-folha (aula/capítulo): o título não leva o sufixo « · Linvuu» */ semMarca?: boolean; jsonld?: (WithContext<Thing> | Graph)[]; locale?: Locale; /** idiomas em que a página existe (hreflang); padrão: todos os LOCALES */ em?: Locale['codigo'][] };

/**
 * Regra única de indexação de cursos (usada pelo servidor, por scripts/seo.mjs e pelos testes):
 * um curso só é página própria num idioma quando TODAS as aulas estão explicadas nesse idioma.
 * Curso parcialmente traduzido continua acessível, com aviso, mas sem entrar na busca nem no hreflang.
 */
export function explicacaoCompleta(d: DadosMeta, id: string, explicacao: string): boolean {
  const ind = d.indice[id];
  if (!ind) return false;
  if ((ind.fonte ?? 'pt') === explicacao) return true;
  const feitas = new Set(ind.tr?.[explicacao]?.aulas ?? []);
  const grupos = ind.grupos ?? [];
  return grupos.length > 0 && grupos.every((g) => feitas.has(g.aula));
}
/** A gramática existe num idioma quando é o idioma-fonte do curso ou quando há o arquivo traduzido. */
export function gramaticaExisteEm(d: DadosMeta, id: string, explicacao: string): boolean {
  if ((d.indice[id]?.fonte ?? 'pt') === explicacao) return true;
  if (!d.raiz || !/^[a-z]{2}$/.test(id)) return false;
  const gramRel = `content/gramatica/${id}.${explicacao}.json`;
  if (!(ehCloudflareWorker() ? cfMemExists(gramRel) : fs.existsSync(path.join(d.raiz, gramRel)))) return false;
  // Gramática traduzida só vai ao Google com pelo menos METADE das aulas explicadas no idioma (ordem do Felipe,
  // 12/11/2026): abaixo disso a página é majoritariamente em outra língua — fica noindex e fora do sitemap.
  const ind = d.indice[id];
  const grupos = ind?.grupos ?? [];
  return grupos.length > 0 && (ind?.tr?.[explicacao]?.aulas ?? []).length * 2 >= grupos.length;
}

export function carregarDadosMeta(raiz: string): DadosMeta | null {
  try {
    const cf = ehCloudflareWorker();
    const ler = (rel: string) => cf ? cfMemGet(rel) : (fs.existsSync(path.join(raiz, rel)) ? fs.readFileSync(path.join(raiz, rel), 'utf8') : null);
    const cursos = JSON.parse(ler('content/cursos.json')!).cursos;
    const indice = JSON.parse(ler('content/indice.json')!).cursos;
    for (const l of ['en']) {
      const raw = ler(`content/indice.${l}.json`);
      if (!raw) continue;
      for (const [id, t] of Object.entries(JSON.parse(raw) as Record<string, { g: Record<string, string>; aulas?: number[] }>)) if (indice[id]) (indice[id].tr ??= {})[l] = t;
    }
    return { raiz, cursos, indice, livros: carregarLivros(raiz) };
  } catch {
    return null;
  }
}

/** Sumário e capítulos de amostra de cada livro (content/livros/<idioma>/). */
function carregarLivros(raiz: string): DadosMeta['livros'] {
  const out: DadosMeta['livros'] = {};
  const cf = ehCloudflareWorker();
  for (const m of [...LIVROS_META, ...LIVROS_META_EN]) {
    const relDir = `content/livros/${m.id}`;
    const lista = cf ? cfMemReaddir(relDir) : (fs.existsSync(path.join(raiz, relDir)) ? fs.readdirSync(path.join(raiz, relDir)) : null);
    if (!lista || !lista.length) continue;
    const caps: Record<number, CapituloLivro> = {};
    for (const f of lista) {
      const n = f.match(/^cap-(\d+)\.json$/)?.[1];
      if (n && CAPITULOS_GRATIS.some((c) => c === Number(n))) {
        const raw = cf ? cfMemGet(`${relDir}/${f}`) : fs.readFileSync(path.join(raiz, relDir, f), 'utf8');
        if (raw) caps[Number(n)] = JSON.parse(raw);
      }
    }
    const rawSum = cf ? cfMemGet(`${relDir}/sumario.json`) : (fs.existsSync(path.join(raiz, relDir, 'sumario.json')) ? fs.readFileSync(path.join(raiz, relDir, 'sumario.json'), 'utf8') : null);
    out[m.id] = { sumario: rawSum ? JSON.parse(rawSum) : [], caps };
  }
  return out;
}

const TX = {
  'pt-BR': {
    cursos: 'Cursos', sobre: 'Quem somos', porQue: 'Por que a Linvuu?', entrar: 'Entrar', cadastro: 'Cadastre-se', assinatura: 'Assinatura', priv: 'Política de privacidade', privD: 'Quais dados a Linvuu coleta, para quê e quais são os seus direitos pela LGPD.', termos: 'Termos de uso', termosD: 'Regras de uso do site e dos cursos da Linvuu.',
    pt: 'Português para estrangeiros · Brazilian Portuguese', ptNav: 'Português para estrangeiros', ptD: 'Curso de português do Brasil para estrangeiros, do A1 ao B1, com aulas explicadas em inglês. 62 aulas.',
    ementa: (n: number) => `As ${n} aulas do curso`, ant: (n: number) => `← Sessão ${n}`, seg: (n: number) => `Sessão ${n} →`,
    curso: (n: string) => `Curso de ${n.toLowerCase()} online, explicado em português`, cursoPrep: (n: string) => `${n}: curso para quem fala português`, cursoJ: (n: string) => `${n} para quem fala português`, inicio: 'Início',
    aula: (a: number, t: string, n: string) => `Aula ${a}: ${t} · ${n}`, aulaD: (n: string, a: number, t: string, s: number, tot: number, lingua: string) => `${n}, aula ${a} (${t}), sessão ${s} de ${tot}: explicação em ${lingua}, áudio em cada frase e exercícios com correção grátis.`,
    sessao: (s: number, n: string) => `Sessão ${s} · ${n}`, dia: (n: number) => `Dia ${n}`, gram: 'Gramática', gramC: (n: string) => `Gramática: ${n.toLowerCase()}`, gramD: (n: string, lingua: string) => `Gramática de ${n.toLowerCase()} explicada em ${lingua}, tópico por tópico, com tabelas, exemplos e erros comuns.`, nao: 'Página não encontrada',
  },
  en: {
    cursos: 'Courses', sobre: 'About Linvuu', porQue: 'Why Linvuu', entrar: 'Sign in', cadastro: 'Sign up', assinatura: 'Subscription', priv: 'Privacy policy', privD: 'What data Linvuu collects, why, and what your rights are.', termos: 'Terms of use', termosD: 'Rules for using the Linvuu site and courses.',
    pt: 'Brazilian Portuguese for English speakers, A1 to B1', ptNav: 'Brazilian Portuguese', ptD: 'Learn Brazilian Portuguese from zero to B1 in 62 lessons explained in English, with audio, dialogues, grammar and exercises.',
    ementa: (n: number) => `All ${n} lessons in the course`, ant: (n: number) => `← Session ${n}`, seg: (n: number) => `Session ${n} →`,
    curso: (n: string) => `Learn ${n} online, explained in English`, cursoPrep: (n: string) => `${n} course: English edition in preparation`, cursoJ: (n: string) => `${n} for English speakers`, inicio: 'Home',
    aula: (a: number, t: string, n: string) => `Lesson ${a}: ${t} · ${n}`, aulaD: (n: string, a: number, t: string, s: number, tot: number, lingua: string) => `${n}, lesson ${a} (${t}), session ${s} of ${tot}: explained in ${lingua}, with audio for every sentence and free practice.`,
    sessao: (s: number, n: string) => `Session ${s} · ${n}`, dia: (n: number) => `Day ${n}`, gram: 'Grammar', gramC: (n: string) => `${n} grammar for English speakers`, gramD: (n: string, lingua: string) => `${n} grammar explained in ${lingua}, topic by topic: tables, examples, common mistakes and a link to the lesson where you practise it.`, nao: 'Page not found',
  },
} as const;
/**
 * Títulos e descrições de SEO das páginas fixas do site em inglês (.com).
 * O rótulo de menu («Courses», «Subscription») serve à navegação; o <title> precisa de 30 a 60 caracteres
 * (com « · Linvuu») e a <meta name="description"> de 120 a 160, com a palavra-chave.
 * Medição de 09/11/2026 no .com (EN_AUDIT.md §F3 e §F4): oito títulos abaixo de 30 caracteres e onze
 * descrições abaixo de 120. O português tem o bloco `SEO_BR` abaixo, com a mesma regra aplicada.
 */
const SEO_EN = {
  cursosT: 'Online language courses explained in English',
  cursosD: 'Language courses for English speakers: Spanish, German, French, Russian and Brazilian Portuguese, fully explained in English. Two free lessons.',
  assinaturaT: `Pricing: ${PRECOS.en.mensal} a month or ${PRECOS.en.anual} a year`,
  assinaturaD: 'Learn languages with Linvuu: a monthly or 12-month plan, priced in US dollars, and the first two lessons of every course free. No card needed to start.',
  privT: 'Privacy policy: what data Linvuu collects',
  privD: "What data Linvuu collects, why we collect it, how long it stays and what your rights are under Brazil's LGPD data protection law, in plain English.",
  termosT: 'Terms of use for the Linvuu site and courses',
  termosD: 'Rules for using the Linvuu site and courses: payment, cancellation, the 7-day refund and what we expect from each other. Brazilian law applies.',
  /**
   * Hub `/gramatica`. Até 11/11/2026 o título era só «Grammar · Linvuu» (16 caracteres, nenhum termo de busca)
   * (auditoria de 11/11/2026 §4). O hub continua **fora do sitemap**: no React `/gramatica` é um alias que
   * redireciona para `/gramatica/<primeiro idioma>` (`src/pages/Gramatica.tsx`), e o check `paridade-head` do CI
   * reprova a divergência entre este `<head>` e o DOM. O texto abaixo fica pronto para quando houver página de hub
   * (ver docs/linvuu-10-de-10/06-operacao-pendencias.md). A descrição nomeia as gramáticas que existem de fato em inglês: hoje espanhol, russo,
   * francês e português do Brasil (content/gramatica/<id>.en.json). Ao traduzir outra, atualize a frase aqui.
   */
  gramaticaT: 'Grammar guides explained in English',
  gramaticaD: 'Grammar for Spanish, German, Russian, French and Brazilian Portuguese: explanations in English, examples and common mistakes English speakers make.',
  entrarT: 'Sign in to your Linvuu account',
  entrarD: 'Sign in to your Linvuu account with e-mail or Google to pick up the course where you stopped, review your answers and keep your progress saved.',
  cadastroT: 'Create your Linvuu account',
  cadastroD: 'Create a free Linvuu account with e-mail or Google, start the first two lessons of any course for free and keep your progress saved.',
  naoD: 'The page you asked for does not exist or has moved. Go back to the Linvuu home page, or see the courses and the free grammar topics.',
  descPadrao: 'Linvuu: language courses for English speakers, with the first two lessons of every course free and no card required to start.',
} as const;
/**
 * Títulos e descrições de SEO das páginas fixas do site em português (.com.br).
 * Mesma regra do `SEO_EN`: rótulo de menu serve à navegação, `<title>` de 30 a 60 caracteres com
 * « · Linvuu» e `<meta name="description">` de 120 a 160, com a palavra que a pessoa digita.
 *
 * Medição de 10/11/2026 no HTML servido de linvuu.com.br: home com 164 caracteres de descrição,
 * `/cursos` com título de 15 («Cursos», só a marca), `/termos` 22/45, `/privacidade` 32/77,
 * `/gramatica/<idioma>` 25–26 e 99–102. No Search Console do mesmo dia (13/10 a 09/11) essas
 * páginas somavam 9 cliques em 28 dias, e `/assinatura` aparecia em posição 2,9 com 33 impressões
 * e nenhum clique — o defeito de metadado mais caro do domínio, porque é a página de preços.
 */
const SEO_BR = {
  cursosT: 'Cursos de idiomas online explicados em português',
  cursosD: 'Cursos de inglês, espanhol, francês, italiano, alemão e russo explicados em português, em sessões de 30 minutos. Duas aulas grátis, sem cartão.',
  assinaturaT: 'Planos Linvuu: 6 idiomas + livros, 2 aulas grátis',
  assinaturaD: `Assine a Linvuu e estude 6 idiomas: mensal ${PRECO_MENSAL}, anual em até 12× de ${PRECO_ANUAL_MES} ou ${PRECO_ANUAL_PIX} no Pix, e Linvuu Plus. 2 aulas grátis, sem cartão.`,
  privT: 'Política de privacidade: dados, cookies e LGPD',
  privD: 'Quais dados a Linvuu coleta, para quê, por quanto tempo ficam guardados e como exercer os seus direitos de titular pela LGPD. Sem juridiquês.',
  termosT: 'Termos de uso do site e dos cursos',
  termosD: 'Regras de uso do site e dos cursos da Linvuu: planos e pagamento, cancelamento, reembolso em até 7 dias, conteúdo de terceiros e a lei brasileira aplicada.',
  /**
   * Hub `/gramatica`, a página de entrada da busca por gramática. Até 11/11/2026 servia «Gramática · Linvuu»
   * (18 caracteres, sem termo de busca) (auditoria de 11/11/2026 §4). O hub continua **fora do sitemap**:
   * no React `/gramatica` é um alias que redireciona para `/gramatica/<primeiro idioma>` (`src/pages/Gramatica.tsx`)
   * e o check `paridade-head` do CI reprova a divergência entre este `<head>` e o DOM — o texto abaixo fica pronto
   * para quando houver página de hub (ver docs/linvuu-10-de-10/06-operacao-pendencias.md). A descrição nomeia as seis gramáticas que existem em
   * português (content/gramatica/<id>.json); ao publicar outra, atualize a frase aqui.
   */
  // 03/12/2026: o hub passa a nomear o tripé do método (pedido do Felipe): imersão (a cena), gramática e repetição (o baralho).
  gramaticaT: 'Imersão, gramática e repetição em 6 idiomas',
  gramaticaD: 'Gramática de inglês, espanhol, francês, italiano, alemão e russo explicada em português: cena para imersão, regra a partir do erro e revisão espaçada.',
  /** Nome de cada língua no feminino/masculino certo: «Gramática do russo», «do alemão», «do inglês». */
  gramT: (n: string) => `Gramática do ${n.toLowerCase()} explicada em português`,
  gramD: (n: string, lingua: string) => `Gramática de ${n.toLowerCase()} explicada em ${lingua}, tópico por tópico: tabelas, exemplos, erros comuns de brasileiros e a aula onde cada tema se pratica.`,
} as const;
/**
 * Descrição usada quando a rota não define uma (404 e páginas sem descrição própria): a do idioma da página.
 * Antes, essas rotas herdavam a descrição do modelo, que é em português — por isso /entrar, /cadastro e a 404
 * serviam texto em português no linvuu.com (EN_AUDIT.md §F2).
 */
const DESC_PADRAO: Record<'pt-BR' | 'en', string> = {
  // A do modelo (index.html) é esta: mantê-la deixa a 404 em português exatamente como estava.
  'pt-BR': 'Cursos de inglês, espanhol, francês, italiano, alemão e russo feitos para brasileiros. Explicações em português, áudio e exercícios. Experimente 2 aulas grátis.',
  en: SEO_EN.descPadrao,
};

/** Nome de cada língua de explicação, escrito na língua da página (para as descrições dizerem a língua real de cada aula/gramática). */
const LINGUAS: Record<string, Record<string, string>> = {
  'pt-BR': { pt: 'português', en: 'inglês' },
  en: { pt: 'Portuguese', en: 'English' },
};
const HOME = {
  'pt-BR': { titulo: HOME_BR.tituloSeo, descricao: HOME_BR.descricao },
  en: { titulo: HOME_EN.tituloSeo, descricao: HOME_EN.descricao },
};

/** Blocos da vitrine no HTML pré-renderizado (o texto que o Google lê antes do JavaScript): mesma fonte da home React. */
const contrasteHtml = (V: Vitrine) => `<p>${esc(V.lead)}</p><p>${esc(V.ctaFino)}</p><h2>${esc(V.contrasteTitulo)}</h2><ul>${V.contraste.map((c) => `<li><strong>${esc(c.t)}.</strong> ${esc(c.d)}</li>`).join('')}</ul><h3>${esc(V.comparacaoTitulo)}</h3><ul>${V.comparacaoLinhas.map((r) => `<li><strong>${esc(r.ponto)}:</strong> ${esc(r.linvuu)} (${esc(V.comparacaoColunas[1])}: ${esc(r.outros)})</li>`).join('')}</ul>`;
const autoriaHtml = (V: Vitrine) => `<h2>${esc(V.autoriaTitulo)}</h2><p>${esc(V.autoriaLead)}</p><ul>${V.autoria.map((i) => `<li><strong>${esc(i.t)}.</strong> ${esc(i.d)}</li>`).join('')}</ul><p><a href="/sobre">${esc(V.autoriaLink)}</a></p>`;
const planosNotasHtml = (V: Vitrine) => `<ul>${V.planosNotas.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;

/**
 * Descrição de capítulo de livro na faixa de 120–160 caracteres que o Google exibe. O título do capítulo entra
 * na frase e varia de 13 a 36 caracteres, então o fecho cresce quando ele é curto: com o fecho único antigo,
 * sete das doze descrições saíam entre 109 e 119 (auditoria de 11/11/2026 §5). Se um capítulo futuro tiver
 * título mais curto que os de hoje, `scripts/testar-titulos.ts` acusa em vez de o defeito passar calado.
 */
const FECHOS_CAPITULO = [
  '. Leitura grátis, com áudio.',
  '. Leitura grátis, com áudio e tabelas.',
  '. Leitura grátis, com áudio, tabelas e exemplos.',
  '. Leitura grátis online, com áudio, tabelas e exemplos práticos.',
];
const FECHOS_CAPITULO_EN = ['. Free to read, with audio.', '. Free to read, with audio and tables.', '. Free to read, with audio, tables and examples.', '. Free to read online, with audio, tables and examples.'];
function descricaoCapitulo(l: MetaLivro, c: CapituloLivro, en = false): string {
  const abre = en ? `${l.nome}, chapter ${c.n} of the Linvuu practical grammar: ${c.titulo}` : `${l.nome}, capítulo ${c.n} do livro de gramática prática da Coleção Linvuu: ${c.titulo}`;
  const fechos = en ? FECHOS_CAPITULO_EN : FECHOS_CAPITULO;
  const d = abre + (fechos.find((f) => abre.length + f.length >= 132 && abre.length + f.length <= 155) ?? fechos.find((f) => abre.length + f.length >= 132) ?? fechos[fechos.length - 1]);
  return d.length > 155 ? `${abre.slice(0, 155 - fechos[0].length).replace(/[\s,:;]+\S*$/, '')}${fechos[0]}` : d;
}
/** Textos de SEO dos livros por domínio: .com.br em português (coleção inteira), .com em inglês (só o livro de português). */
const LIVROS_SEO = {
  'pt-BR': { indiceT: 'Coleção Linvuu: livros de gramática', indiceD: LIVROS_DESCRICAO, colecao: 'Coleção Linvuu', livros: 'Livros', cap: 'Capítulo', capAbrev: 'cap.', por: 'Por', e: ' e ', sumario: 'Sumário', voltar: 'Voltar ao livro' },
  en: { indiceT: 'Linvuu Collection: practical grammar books', indiceD: 'Practical Brazilian Portuguese grammar book for English speakers, from zero to A2. Read the first two chapters free online, with audio in every sentence.', colecao: 'Linvuu Collection', livros: 'Books', cap: 'Chapter', capAbrev: 'ch.', por: 'By', e: ' and ', sumario: 'Contents', voltar: 'Back to the book' },
} as const;

export function metaDaRota(pathname: string, d: DadosMeta | null): MetaRota {
  const loc = localeDoCaminho(pathname);
  const r = metaSemLocale(semPrefixo(pathname.replace(/\/+$/, '') || '/'), d, loc);
  const rota = { ...r, caminho: caminhoEm(loc.codigo, r.caminho), locale: loc };
  const texto = snippetsBusca[loc.codigo + r.caminho];
  if (!texto || r.status !== 200 || r.semIndice) return rota;
  // Algumas rotas reutilizam os metadados no corpo do HTML inicial.
  const textoOriginal = { titulo: r.titulo, descricao: r.descricao };
  return { ...rota, ...texto, textoOriginal, semMarca: texto.titulo.includes('Linvuu') || texto.titulo.length + ' · Linvuu'.length > 60 };
}

function metaSemLocale(p: string, d: DadosMeta | null, loc: Locale): MetaRota {
  // Cada idioma mora num domínio (PT no .com.br; EN no .com): a identidade e as URLs absolutas seguem o domínio do idioma da página.
  const SITE = siteDoIdioma(loc.codigo);
  if (p===travelHome || p.startsWith(travelHome+'/')) {
    const trip=travelAt(p);
    if(loc.codigo!=='en'||(!trip&&p!==travelHome))return naoEncontrada(p,loc);
    const titulo=trip?.title??travelTitle,descricao=trip?.description??travelDescription;
    return {status:200,caminho:p,titulo,h1:trip?trip.language.name+' · '+trip.stop.label:'Free travel phrasebooks',descricao,em:['en'],
      jsonld:[{'@context':'https://schema.org','@type':trip?'LearningResource':'CollectionPage',url:SITE+p,name:titulo,description:descricao,inLanguage:'en',isAccessibleForFree:true},
      {'@context':'https://schema.org','@type':'ItemList',itemListOrder:'https://schema.org/ItemListOrderAscending',itemListElement:trips.filter(t=>!trip||t.language.id===trip.language.id).map((t,i)=>({'@type':'ListItem',position:i+1,name:t.language.name+' · '+t.stop.label,url:SITE+t.path}))}]};
  }
  const ORG_ID = orgId(SITE);
  const tx = TX[loc.codigo];
  const ex = loc.explicacao;
  if (p === '/') return { status: 200, caminho: '/', semMarca: true, ...HOME[loc.codigo], jsonld: [organizacao(SITE, loc.codigo), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE+'/#website', publisher: { '@id': ORG_ID }, name: 'Linvuu', url: SITE, inLanguage: loc.codigo }, faqSchema(perguntasDaHome(loc.codigo))] };
  // Livros: só em português (nos outros idiomas a página existe, mas não entra na busca).
  // /sobre existe nos dois idiomas desde 09/11/2026 — texto em src/lib/sobre.ts, indexável em pt-BR e em inglês.
  const livroBase = { em: ['pt-BR'] as Locale['codigo'][], semIndice: loc.codigo !== 'pt-BR' ? true : undefined };
  if (p === '/sobre') { const s = SOBRE[loc.codigo]; return { status: 200, caminho: p, titulo: s.seoTitulo ?? s.titulo, descricao: s.seoDescricao ?? s.descricao, em: ['pt-BR', 'en'], jsonld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: s.titulo, url: `${SITE}/sobre`, inLanguage: loc.codigo, mainEntity: { '@id': ORG_ID }, ...(loc.codigo==='en'?{author:autoresSchema}:{}) }, organizacao(SITE, loc.codigo)] }; }
  // /por-que-linvuu existe nos dois idiomas desde 09/11/2026, como o /sobre — texto em src/lib/porQue.ts.
  if (p === '/por-que-linvuu') { const x = POR_QUE[loc.codigo]; return { status: 200, caminho: p, titulo: x.seoTitulo ?? x.titulo, descricao: x.seoDescricao ?? x.descricao, em: ['pt-BR', 'en'], jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: x.titulo, url: `${SITE}/por-que-linvuu`, inLanguage: loc.codigo, about: { '@id': ORG_ID } }, artigo({ url: `${SITE}/por-que-linvuu`, titulo: x.titulo, descricao: x.seoDescricao ?? x.descricao, codigo: loc.codigo, modificado: dataPagina(loc, p) }), organizacao(SITE, loc.codigo)] }; }
  // /contato existe nos dois idiomas desde 09/11/2026: texto em src/lib/institucional.ts (CONTATO).
  // Era a última página de confiança em português no domínio inglês (F1 do EN_AUDIT.md).
  if (p === '/contato') { const c = CONTATO[loc.codigo]; return { status: 200, caminho: p, titulo: c.seoTitulo, descricao: c.seoDescricao, em: ['pt-BR', 'en'], jsonld: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: c.titulo, url: `${SITE}/contato`, inLanguage: loc.codigo, about: { '@id': ORG_ID } }, organizacao(SITE, loc.codigo)] }; }
  // Revisão espaçada (página de produto): só em português, como o baralho. Texto em src/lib/revisaoPublica.ts.
  if (p === REVISAO_PUBLICA.caminho) return { status: 200, caminho: p, titulo: REVISAO_PUBLICA.seoTitulo, descricao: REVISAO_PUBLICA.descricao, ...livroBase, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: REVISAO_PUBLICA.titulo, url: `${SITE}${REVISAO_PUBLICA.caminho}`, inLanguage: 'pt-BR', description: REVISAO_PUBLICA.descricao, about: { '@id': ORG_ID } }, organizacao(SITE, loc.codigo)] };
  if (p === '/ex-alunos-udemy') return { status: 200, caminho: p, titulo: EX_ALUNOS.titulo, descricao: EX_ALUNOS.descricao, ...livroBase, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: EX_ALUNOS.titulo, url: `${SITE}/ex-alunos-udemy`, inLanguage: 'pt-BR', about: { '@id': ORG_ID } }, organizacao(SITE, loc.codigo)] };
  // Livros: cada domínio tem a sua coleção (.com.br em português; .com em inglês, hoje só o livro de português).
  const ls = LIVROS_SEO[loc.codigo];
  const livroDominio = { em: [loc.codigo] as Locale['codigo'][] };
  if (p === '/livros') return { status: 200, caminho: p, titulo: ls.indiceT, descricao: ls.indiceD, em: ['pt-BR', 'en'], jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: ls.colecao, itemListElement: livrosDoSite(loc.codigo).map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/livros/${l.id}`, name: tituloLivro(l) })) }] };
  // Materiais gratuitos: guias de alfabeto e pronúncia (russo, alemão, francês, italiano, espanhol), em português. Só no .com.br, como os livros.
  // .com (desde 19/11/2026): o hub existe em inglês, com os cartões levando à primeira aula grátis de cada curso.
  if (p === CAMINHO_MATERIAIS && loc.codigo === 'en') return { status: 200, caminho: p, titulo: HUB_EN.titulo, descricao: HUB_EN.descricao, em: ['pt-BR', 'en'], jsonld: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: HUB_EN.titulo, url: `${SITE}${p}`, inLanguage: 'en', isPartOf: { '@id': ORG_ID }, mainEntity: { '@type': 'ItemList', itemListElement: MATERIAIS_EN.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${caminhoAulaGratis(id)}`, name: `${HUB_EN.idioma[id]} first session` })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: loc.codigo === 'en' ? 'Home' : 'Início', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: HUB_EN.titulo, item: `${SITE}${p}` }] },
  ] };
  if (p === CAMINHO_MATERIAIS) return { status: 200, caminho: p, titulo: TITULO_MATERIAIS, descricao: DESCRICAO_MATERIAIS, em: ['pt-BR', 'en'], jsonld: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: TITULO_MATERIAIS, url: `${SITE}${p}`, inLanguage: 'pt-BR', isPartOf: { '@id': ORG_ID }, mainEntity: { '@type': 'ItemList', itemListElement: ALFABETOS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${caminhoAlfabeto(a.slug)}`, name: a.titulo })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: loc.codigo === 'en' ? 'Home' : 'Início', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: 'Materiais gratuitos', item: `${SITE}${p}` }] },
  ] };
  const am = p.match(/^\/materiais-gratuitos\/([a-z-]+)$/);
  if (am) {
    const a = alfabetoPorSlug(am[1]);
    if (!a) return naoEncontrada(p, loc);
    const url = `${SITE}${p}`;
    return { status: 200, caminho: p, titulo: a.titulo, descricao: a.descricao, ...livroBase, jsonld: [
      { '@context': 'https://schema.org', '@type': 'LearningResource', '@id': `${url}#guia`, author: { '@id': AUTHOR_ID }, name: a.h1, description: a.descricao, url, inLanguage: 'pt-BR', isAccessibleForFree: true, learningResourceType: 'Guia de estudo', educationalLevel: 'Iniciante', teaches: a.ensina, timeRequired: `PT${a.minutos}M`, dateModified: dataDe(p), isPartOf: { '@type': 'CollectionPage', name: TITULO_MATERIAIS, url: `${SITE}${CAMINHO_MATERIAIS}` }, provider: { '@id': ORG_ID } },
      artigo({ url, titulo: a.h1, descricao: a.descricao, codigo: 'pt-BR', modificado: dataPagina(loc, p) }),
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Materiais gratuitos', item: `${SITE}${CAMINHO_MATERIAIS}` }, { '@type': 'ListItem', position: 2, name: `Alfabeto ${a.idioma}`, item: url }] },
    ] };
  }
  // Páginas de dúvida (src/lib/duvidas.ts, 23/11/2026): em português, só no .com.br (no .com há 301 em server/dominio.ts),
  // sem hreflang. Dados estruturados: Article e trilha, sem FAQPage (estratégia §5.7: o valor está no texto, não no rich result).
  const dm = p.match(/^\/gramatica\/([a-z]{2})\/([a-z0-9-]+)$/);
  if (dm) {
    const pocket = pocketAt(p) ?? listeningAt(p);
    if (pocket) {
      if (loc.codigo !== 'en') return naoEncontrada(p, loc);
      return {status:200, caminho:p, titulo:pocket.title, h1:pocket.title, descricao:pocket.description, em:['en'],
        jsonld:[{'@context':'https://schema.org','@type':'LearningResource',name:pocket.title,description:pocket.description,url:SITE+p,inLanguage:'en',isAccessibleForFree:true}]};
    }
    const question = questionAt(p);
    if (question) {
      if (loc.codigo !== 'en') return naoEncontrada(p, loc);
      const url = SITE + p;
      return {
        status: 200, caminho: p, titulo: question.title, h1: question.heading, descricao: question.description, em: ['en'],
        jsonld: [
          { '@context': 'https://schema.org', '@type': 'LearningResource', '@id': url + '#resource', author: { '@id': AUTHOR_ID }, provider: { '@id': ORG_ID }, name: question.heading, description: question.description, url, inLanguage: 'en', educationalLevel: question.cefr + ' (CEFR)', teaches: question.language + ' grammar', isAccessibleForFree: true },
          artigo({ url, titulo: question.heading, descricao: question.description, codigo: 'en', modificado: dataPagina(loc, p) }),
          { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: question.language + ' grammar', item: SITE + '/gramatica/' + dm[1] }, { '@type': 'ListItem', position: 3, name: question.heading, item: url }] },
        ],
      };
    }
    const x = duvidaPor(dm[1], dm[2]);
    if (!x) {
      // Guias de gramática (um por capítulo dos livros, src/lib/gramaticaGuias.ts): português no .com.br, inglês (curso `br`) no .com.
      const g = guiaPor(d?.raiz, dm[1], dm[2]);
      if (!g || !guiaNoIdioma(g.emIngles, loc.codigo)) return naoEncontrada(p, loc);
      const T = TEXTOS_GUIA[g.emIngles ? 'en' : 'pt-BR'];
      const url = `${SITE}${p}`;
      const treino = praticas[g.idioma+'/'+g.slug];
      const codigo = g.emIngles ? 'en' : 'pt-BR';
      return { status: 200, caminho: p, titulo: g.titulo, h1: g.h1, descricao: g.descricao, em: [codigo], jsonld: [
        ...(treino ? [faqSchema(treino.faq)] : []),
        { ...artigo({ url, titulo: g.h1, descricao: g.descricao, codigo, modificado: dataPagina(loc, p) }), about: { '@type': 'Thing', name: T.hub(inicialMaiuscula(g.nomeIdioma)) }, isAccessibleForFree: true, educationalLevel: g.nivel, isPartOf: { '@type': 'Book', '@id': SITE+'/livros/'+g.idioma+'#livro', name: T.livro(g.nomeIdioma), url: `${SITE}/livros/${g.idioma}` } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: T.hub(inicialMaiuscula(g.nomeIdioma)), item: `${SITE}/gramatica/${g.idioma}` }, { '@type': 'ListItem', position: 3, name: g.h1, item: url }] },
      ] };
    }
    const url = `${SITE}${p}`;
    return { status: 200, caminho: p, titulo: x.titulo, h1: x.h1, descricao: x.descricao, ...livroBase, jsonld: [
      { ...artigo({ url, titulo: x.h1, descricao: x.descricao, codigo: 'pt-BR', modificado: dataDe(p) }), about: { '@type': 'Thing', name: `Gramática do ${x.nomeIdioma}` }, isAccessibleForFree: true },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: SEO_BR.gramT(x.nomeIdioma), item: `${SITE}/gramatica/${x.idioma}` }, { '@type': 'ListItem', position: 3, name: x.h1, item: url }] },
    ] };
  }
  let lm = p.match(/^\/livros\/([^/]+)$/);
  if (lm) {
    const l = livroDoSite(lm[1], loc.codigo);
    if (!l) return naoEncontrada(p, loc);
    const url = `${SITE}/livros/${l.id}`;
    const caps = Object.values(d?.livros[l.id]?.caps ?? {}).sort((a, b) => a.n - b.n);
    return { status: 200, caminho: p, titulo: tituloLivro(l), descricao: l.descricao, ...livroDominio, jsonld: [
      { '@context': 'https://schema.org', '@type': 'Book', '@id': `${url}#livro`, name: tituloLivro(l), url, inLanguage: loc.codigo, isAccessibleForFree: false, bookFormat: 'https://schema.org/EBook', about: l.nome, image: `${SITE}/livros/${l.id}-a1-a2-v1-900.webp`, educationalLevel: 'A1–A2 (CEFR)', author: AUTORES.map((a) => ({ '@type': 'Person', '@id': a.id === 'felipe' ? AUTHOR_ID : COAUTHOR_ID, name: a.nome, url: `${SITE}/sobre#${a.id}` })), publisher: { '@id': ORG_ID }, description: l.descricao, hasPart: caps.map((c) => ({ '@type': 'Chapter', name: `${ls.cap} ${c.n}: ${c.titulo}`, position: c.n, url: `${url}/capitulo/${c.n}`, isAccessibleForFree: true })) },
      // Product: o livro completo vem com o plano pago (os capítulos 1 e 2 são grátis, já no Book/Chapter). Ofertas = as do plano, na moeda do domínio.
      { '@context': 'https://schema.org', '@type': 'Product', '@id': `${url}#produto`, name: (loc.codigo === 'en' ? 'Linvuu subscription with ' : 'Assinatura Linvuu com ') + tituloLivro(l), description: l.descricao, url, image: `${SITE}/livros/${l.id}-a1-a2-v1-900.webp`, brand: { '@type': 'Brand', name: 'Linvuu' }, category: loc.codigo === 'en' ? 'Language learning book' : 'Livro de idiomas', additionalProperty: acessoDigital(loc.codigo === 'en'), offers: ofertasAssinatura(loc.codigo === 'en', SITE) } satisfies WithContext<Product>,
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ls.livros, item: `${SITE}/livros` }, { '@type': 'ListItem', position: 2, name: l.nome, item: url }] },
    ] };
  }
  lm = p.match(/^\/livros\/([^/]+)\/capitulo\/(\d+)$/);
  if (lm) {
    const l = livroDoSite(lm[1], loc.codigo); const c = d?.livros[lm[1]]?.caps[Number(lm[2])];
    if (!l || !c) return naoEncontrada(p, loc);
    const url = `${SITE}/livros/${l.id}/capitulo/${c.n}`;
    // Título e descrição nas faixas que o Google exibe (30–60 e 120–160). Medição de 11/11/2026:
    // `/livros/de/capitulo/1` saía com 29 caracteres e sete das doze descrições com 109 a 119
    // (auditoria de 11/11/2026 §5). O nível CEFR do capítulo entra no título: é o que a pessoa procura.
    const tituloCapitulo = `${l.curto ?? l.nome}, ${ls.capAbrev} ${c.n}: ${c.titulo.split(':')[0]}${c.nivel ? ` (${c.nivel.toUpperCase()})` : ''}`;
    return { status: 200, caminho: p, titulo: tituloCapitulo.length < 35 ? `${tituloCapitulo} · Linvuu` : tituloCapitulo, semMarca: true, descricao: descricaoCapitulo(l, c, loc.codigo === 'en'), ...livroDominio, jsonld: [
      { '@context': 'https://schema.org', '@type': 'Chapter', name: `${ls.cap} ${c.n}: ${c.titulo}`, position: c.n, url, inLanguage: loc.codigo, isAccessibleForFree: true, educationalLevel: c.nivel || undefined, timeRequired: `PT${minutosDeLeitura(c)}M`, dateModified: dataDe(`/livros/${l.id}/capitulo/${c.n}`), isPartOf: { '@type': 'Book', '@id': SITE+'/livros/'+l.id+'#livro', name: tituloLivro(l), url: `${SITE}/livros/${l.id}` }, author: AUTORES.map((a) => ({ '@type': 'Person', '@id': a.id === 'felipe' ? AUTHOR_ID : COAUTHOR_ID, name: a.nome, url: `${SITE}/sobre#${a.id}` })), publisher: { '@id': ORG_ID } },
      artigo({ url, titulo: `${ls.cap} ${c.n}: ${c.titulo}`, descricao: descricaoCapitulo(l, c, loc.codigo === 'en'), codigo: loc.codigo, modificado: dataPagina(loc, p) }),
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: ls.livros, item: `${SITE}/livros` }, { '@type': 'ListItem', position: 2, name: l.nome, item: `${SITE}/livros/${l.id}` }, { '@type': 'ListItem', position: 3, name: `${ls.cap} ${c.n}`, item: url }] },
    ] };
  }
  const fixas: Record<string, { titulo: string; h1?: string; descricao?: string; semIndice?: boolean; semSeguimento?: boolean; em?: Locale['codigo'][] }> = {
    '/cursos': loc.codigo === 'en'
      ? { titulo: SEO_EN.cursosT, descricao: SEO_EN.cursosD }
      : { titulo: SEO_BR.cursosT, descricao: SEO_BR.cursosD },
    // Curso de português para estrangeiros: explicado em inglês, existe só no .com (no .com.br, 301 para cá).
    // Aulas ao vivo de russo: existe em português e em inglês.
    '/russo-online': { titulo: AULAS_RUSSO[loc.codigo === 'en' ? 'en' : 'pt-BR'].titulo, descricao: AULAS_RUSSO[loc.codigo === 'en' ? 'en' : 'pt-BR'].descricao, em: ['pt-BR', 'en'] },
    '/entrar': loc.codigo === 'en' ? { titulo: SEO_EN.entrarT, descricao: SEO_EN.entrarD, semIndice: true } : { titulo: tx.entrar, semIndice: true },
    '/cadastro': loc.codigo === 'en' ? { titulo: SEO_EN.cadastroT, descricao: SEO_EN.cadastroD, semIndice: true } : { titulo: tx.cadastro, semIndice: true },
    '/livro/gramatica-ru': { titulo: 'Gramática russa A1–A2', semIndice: true },
    // A página de preços existe de verdade nos dois idiomas (um por domínio): indexável nos dois,
    // para os alternates hreflang de uma versão não apontarem para a outra como noindex.
    '/assinatura': loc.codigo === 'pt-BR' ? { titulo: SEO_BR.assinaturaT, h1: 'Planos e preços da Linvuu', descricao: SEO_BR.assinaturaD } : { titulo: SEO_EN.assinaturaT, h1: 'Linvuu pricing', descricao: SEO_EN.assinaturaD },
    '/privacidade': loc.codigo === 'en' ? { titulo: SEO_EN.privT, descricao: SEO_EN.privD } : { titulo: SEO_BR.privT, h1: tx.priv, descricao: SEO_BR.privD },
    '/termos': loc.codigo === 'en' ? { titulo: SEO_EN.termosT, descricao: SEO_EN.termosD } : { titulo: SEO_BR.termosT, h1: tx.termos, descricao: SEO_BR.termosD },
    '/excluir-conta': { titulo: EXCLUSAO[loc.codigo].titulo, descricao: EXCLUSAO[loc.codigo].descricao, semIndice: true, semSeguimento: true },
  };
  if (fixas[p]) {
    const jsonld: (WithContext<Thing> | Graph)[] = [];
    if (p === '/cursos') jsonld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: loc.codigo === 'en' ? 'Home' : 'Início', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: loc.codigo === 'en' ? 'Courses' : 'Cursos', item: `${SITE}/cursos` }] });
    if (p === '/cursos' && d) {
      const lista = d.cursos.filter(c => c.status !== 'em-breve' && c.id !== loc.cursoOculto && explicacaoCompleta(d, c.id, loc.explicacao))
        .sort((a,b)=>loc.ordem.indexOf(a.id)-loc.ordem.indexOf(b.id));
      jsonld.push({
        '@context':'https://schema.org', '@type':'ItemList', '@id':SITE+'/cursos#catalogo',
        name:tx.cursos, numberOfItems:lista.length,
        itemListElement:lista.map((curso,i)=>{
          const c = {...curso,...curso.i18n?.[loc.codigo]};
          const url = urlAbsolutaEm(loc.codigo, '/curso/'+c.id);
          return { '@type':'ListItem' as const, position:i+1, url, item:{
            '@type':'Course' as const, '@id':url+'#curso', name:tx.cursoJ(c.nome), description:c.descricao,
            url, inLanguage:loc.codigo, author:autoresSchema,
            provider:{'@id':ORG_ID,'@type':'EducationalOrganization' as const,name:'Linvuu'}
          }};
        })
      });
    }
    if (p === '/assinatura') {
      const en = loc.codigo === 'en';
      jsonld.push(
        { '@context': 'https://schema.org', '@type': 'Product', '@id': `${SITE}/assinatura#produto`, name: en ? 'Linvuu Subscription' : 'Assinatura Linvuu', description: fixas[p].descricao, url: `${SITE}/assinatura`, image: `${SITE}/brand/linvuu-logo.png`, brand: { '@type': 'Brand', name: 'Linvuu' }, additionalProperty: acessoDigital(en), offers: ofertasAssinatura(en, SITE) } satisfies WithContext<Product>,
        faqSchema(perguntasDaAssinatura(loc.codigo).itens.map(({ pergunta, resposta, comEmail }) => [pergunta, comEmail ? `${resposta} ${emailOficial()}.` : resposta])),
      );
    }
    if (p === '/russo-online') {
      const x = AULAS_RUSSO[loc.codigo === 'en' ? 'en' : 'pt-BR'];
      jsonld.push(
        { '@context': 'https://schema.org', '@type': 'Service', name: fixas[p].titulo, description: fixas[p].descricao, serviceType: loc.codigo === 'en' ? 'Online Russian language classes' : 'Aulas de russo online', provider: { '@id': ORG_ID }, areaServed: 'Worldwide', url: `${urlAbsolutaEm(loc.codigo, '/russo-online')}` },
        // FAQPage só vale com as perguntas visíveis na página — e elas estão (src/pages/AulasRusso.tsx e o HTML acima).
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: x.faq.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) },
      );
    }
    return { status: 200, caminho: p, ...fixas[p], jsonld };
  }
  if (!d) return { status: 503, caminho: p, semIndice: true }; // falha de conteúdo não vira página genérica indexável
  const curso = (id: string) => { const c = d.cursos.find((x) => x.id === id); return c ? { ...c, ...(c.i18n?.[loc.codigo] ?? {}) } : undefined; };
  const tituloAula = (id: string, aula: number, original: string) => ((d.indice[id]?.fonte ?? 'pt') === ex ? original : d.indice[id]?.tr?.[ex]?.g[aula] ?? original);
  let m = p.match(/^\/curso\/([^/]+)$/);
  if (m) {
    const c = curso(m[1]);
    if (!c) return naoEncontrada(p, loc);
    const url = `${urlAbsolutaEm(loc.codigo, p)}`;
    const aulas = d.indice[c.id]?.grupos?.length ?? 0;
    // Indexável só onde o curso existe de verdade: oferecido a esse público e com todas as aulas explicadas na língua dele.
    const oferecidoEm = (l: Locale) => c.status !== 'em-breve' && l.cursoOculto !== c.id && explicacaoCompleta(d, c.id, l.explicacao);
    const tituloCurso = oferecidoEm(loc) || c.id === loc.cursoOculto
      ? (c.id === 'br'
        ? (loc.codigo === 'en' ? 'Brazilian Portuguese course online, zero to B1' : 'Português para estrangeiros: curso online (A1–B1)')
        : (c.id === 'ru' && loc.codigo === 'pt-BR' ? 'Curso de russo online, zero ao B1: 2 aulas grátis' : tx.curso(c.nome)))
      : tx.cursoPrep(c.nome);
    return {
      status: 200, caminho: p, titulo: tituloCurso, descricao: DESC_SEO_CURSO[c.id]?.[loc.codigo] ?? c.descricao,
      // o curso escrito para o próprio público deste idioma (ex.: inglês no site em inglês) não entra na busca;
      // nem o curso cuja edição neste idioma ainda está incompleta (prometeria explicações que não existem).
      semIndice: !oferecidoEm(loc) || undefined,
      em: LOCALES.filter(oferecidoEm).map((l) => l.codigo),
      jsonld: [
        // O curso integra a assinatura mensal do catálogo. A primeira sessão é uma amostra gratuita.
        {
          '@context': 'https://schema.org', '@type': 'Course', '@id': url+'#curso', hasPart: { '@id': url+'/dia/1#sessao' }, author: autoresSchema, name: tx.cursoJ(c.nome), description: c.descricao, inLanguage: loc.codigo, url,
          teaches: c.id === 'br' ? 'Brazilian Portuguese' : c.nome, educationalLevel: 'A1–B1 (CEFR)', isAccessibleForFree: false,
          ...(aulas ? { coursePrerequisites: loc.codigo === 'en' ? 'None' : 'Nenhum', timeRequired: `PT${aulas * 2}H` } : {}),
          provider: { '@type': 'EducationalOrganization', '@id': ORG_ID, name: 'Linvuu', url: SITE, logo: `${SITE}/brand/linvuu-logo.png` },
          offers: [ofertaMensal(loc.codigo === 'en', SITE)],
          hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT30M', courseSchedule: { '@type': 'Schedule', repeatFrequency: 'P1D', repeatCount: aulas * 4 } }],
        },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${urlAbsolutaEm(loc.codigo, '/')}` }, { '@type': 'ListItem', position: 2, name: tx.cursos, item: `${urlAbsolutaEm(loc.codigo, '/cursos')}` }, { '@type': 'ListItem', position: 3, name: c.nome, item: url }] },
        ...(oferecidoEm(loc) && aulas ? [{ '@context': 'https://schema.org' as const, '@type': 'FAQPage' as const, mainEntity: gerarPerguntasCurso(c.id, loc.codigo, (d.indice[c.id]?.grupos ?? []).map((g) => ({ ...g, titulo: tituloAula(c.id, g.aula, g.titulo) }))).map((q) => ({ '@type': 'Question' as const, name: q.pergunta, acceptedAnswer: { '@type': 'Answer' as const, text: q.resposta + (q.link ? ` ${q.link}` : '') } })) }] : []),
      ],
    };
  }
  // Revisão espaçada do aluno (dados pessoais): `noindex, nofollow`, sem hreflang e fora dos sitemaps. Sem `Disallow` no robots.txt, para o Google poder ler a marca.
  m = p.match(/^\/curso\/([^/]+)\/revisao$/);
  if (m) {
    const c = curso(m[1]);
    if (!c || !d.indice[c.id]?.total) return naoEncontrada(p, loc);
    return { status: 200, caminho: p, titulo: `${loc.codigo === 'en' ? 'Spaced review' : 'Revisão espaçada'} · ${c.nome}`, semIndice: true, semSeguimento: true, semMarca: true };
  }
  // Baralho de frases de ouro (progresso pessoal): mesma regra da revisão. Só existe onde há guias de gramática no idioma do site.
  m = p.match(/^\/curso\/([^/]+)\/frases$/);
  if (m) {
    const c = curso(m[1]);
    if (!c || loc.codigo !== 'pt-BR' || !guiasDoIdioma(d.raiz, c.id).some((x) => x.frases > 0)) return naoEncontrada(p, loc);
    return { status: 200, caminho: p, titulo: `Frases de ouro · ${c.nome}`, semIndice: true, semSeguimento: true, semMarca: true };
  }
  m = p.match(/^\/curso\/([^/]+)\/dia\/(\d+)$/);
  if (m) {
    const c = curso(m[1]);
    const n = Number(m[2]);
    const total = d.indice[m[1]]?.total ?? 0;
    if (!c || n < 1 || n > total) return naoEncontrada(p, loc);
    const g = d.indice[m[1]].grupos?.find((x) => n >= x.dias[0] && n <= x.dias[1]);
    if (!g) return { status: 503, caminho: p, semIndice: true };
    const t = tituloAula(m[1], g.aula, g.titulo);
    // A sessão só existe de verdade num idioma quando a explicação está nele: o original ou a tradução daquela aula.
    // Nos outros, a página mostra o texto original com um aviso e não entra na busca (seria conteúdo duplicado).
    const temNo = (l: Locale) => l.cursoOculto !== c.id && ((d.indice[c.id]?.fonte ?? 'pt') === l.explicacao || !!d.indice[c.id]?.tr?.[l.explicacao]?.aulas?.includes(g.aula));
    // A descrição nomeia a língua em que a explicação desta sessão está de fato: a língua da página, quando a aula está traduzida nela; senão, a língua em que o curso foi escrito.
    const descAula = tx.aulaD(c.nome, g.aula, t, n, total, LINGUAS[loc.codigo][temNo(loc) ? loc.explicacao : (d.indice[c.id]?.fonte ?? 'pt')] ?? '');
    // A apresentacao publica do curso continua indexavel. Sessoes sem amostra publica nao entram no indice.
    // Curso BR (português para estrangeiros): forma curta no título («Portuguese» / «Português»); com o nome completo os dias 1–4
    // passavam de 60 caracteres (decisão do Felipe, 2026-11-04: sem excepções ao limite). H1, descrições e JSON-LD mantêm o nome completo.
    const nomeTitulo = c.id === 'br' ? (loc.codigo === 'en' ? 'Portuguese' : 'Português') : c.nome;
    // Decisão de 11/11/2026 (Felipe): sessão de aula não é página de busca. Medido no Search Console entre 13/10 e
    // 08/11: as 3.680 sessões dos dois domínios somaram ~25 impressões em 27 dias e nenhuma foi indexada; as amostras
    // grátis repetiam o hub (mesmo cabeçalho, mesma navegação, ~400 palavras). A sessão continua acessível e é o teste
    // grátis que o hub anuncia, mas sai do índice e do sitemap: a página de busca do curso é o hub (`/curso/<id>`).
    // `noindex` sem `Disallow` no robots.txt, para o Google poder ler a marca e retirar a URL do índice.
    // Exceção de 13/11/2026 (Felipe, depois da auditoria externa): a SESSÃO 1 de cada curso volta a ser indexável no idioma
    // em que a explicação dela existe — é a porta de entrada grátis e o Search Console já mostrava demanda nas sessões.
    // As sessões 2 em diante continuam noindex e fora do sitemap.
    // 18/11/2026: só curso COMPLETO no idioma (mesma regra do hub e do sitemap — scripts/seo.mjs). Com a tradução parcial do
    // italiano (aulas 1–2 em inglês) a regra antiga, por aula, deixava /curso/it/dia/1 indexável fora do sitemap e sob um hub noindex.
    const primeira = n === 1 && temNo(loc) && explicacaoCompleta(d, c.id, loc.explicacao);
    const emPrimeira = (l: Locale) => temNo(l) && explicacaoCompleta(d, c.id, l.explicacao);
    const titPrimeira = loc.codigo === 'en' ? `${t}: free ${nomeTitulo} lesson` : `${t}: aula grátis de ${nomeTitulo.toLowerCase()}`;
    return { status: 200, caminho: p, titulo: primeira && titPrimeira.length <= 60 ? titPrimeira : `${t} · ${nomeTitulo} · ${tx.dia(n)}`, semMarca: true, descricao: descAula, semIndice: primeira ? undefined : true,
      em: primeira ? LOCALES.filter(emPrimeira).map((l) => l.codigo) : undefined,
      // Sessão grátis: dados de recurso educacional, sempre gratuito (as demais são por assinatura e não ganham marcação de gratuidade)
      jsonld: n <= SESSOES_GRATIS ? [{
        '@context': 'https://schema.org', '@type': 'LearningResource', '@id': SITE+p+'#sessao', author: autoresSchema, name: tx.aula(g.aula, t, c.nome), description: descAula, url: `${urlAbsolutaEm(loc.codigo, p)}`,
        inLanguage: loc.codigo, learningResourceType: 'Lesson', educationalLevel: 'A1 (CEFR)', teaches: c.nome, timeRequired: 'PT30M', isAccessibleForFree: true,
        isPartOf: { '@type': 'Course', '@id': SITE+'/curso/'+c.id+'#curso', name: tx.cursoJ(c.nome), url: `${urlAbsolutaEm(loc.codigo, `/curso/${c.id}`)}` }, provider: { '@id': ORG_ID },
      }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: tx.inicio, item: `${urlAbsolutaEm(loc.codigo, '/')}` }, { '@type': 'ListItem', position: 2, name: c.nome, item: `${urlAbsolutaEm(loc.codigo, `/curso/${c.id}`)}` }, { '@type': 'ListItem', position: 3, name: tx.sessao(n, c.nome), item: `${urlAbsolutaEm(loc.codigo, p)}` }] }] : undefined };
  }
  // Glossário (src/lib/glossario.ts). TRAVA G12: só existe o idioma com revisão humana registrada; sem ela a rota é 404 e fora do sitemap.
  const termo = verbeteDaRota(p,loc.codigo==='en');
  if(termo){
    if(!glossarioPublico(d?.raiz,termo.id)) return naoEncontrada(p,loc);
    return {status:200,caminho:p,titulo:termo.titulo,h1:termo.titulo,descricao:termo.descricao,em:[loc.codigo],jsonld:[
      {'@context':'https://schema.org','@type':'DefinedTerm',name:termo.palavra,description:termo.tr,url:SITE+p,inDefinedTermSet:SITE+'/glossario/'+termo.id}
    ]};
  }
  const gl = p.match(/^\/glossario(?:\/([a-z]{2}))?$/);
  if (gl) {
    const TG = TEXTOS_GLOSSARIO[loc.codigo === 'en' ? 'en' : 'pt-BR'];
    const publicados = indiceDosGlossarios(d?.raiz).filter((x) => glossarioNoIdioma(x.idioma, loc.codigo));
    if (!gl[1]) {
      if (!publicados.length) return naoEncontrada(p, loc);
      return { status: 200, caminho: p, titulo: TG.hubTitulo, h1: TG.hubH1, descricao: TG.hubDescricao, em: [loc.codigo], jsonld: [
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: TG.hubTitulo, url: `${SITE}${p}`, inLanguage: loc.codigo, isPartOf: { '@id': ORG_ID } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: TG.hub, item: `${SITE}${p}` }] },
      ] };
    }
    const g = glossarioPublico(d?.raiz, gl[1]);
    if (!g || !glossarioNoIdioma(gl[1], loc.codigo)) return naoEncontrada(p, loc);
    const url = `${SITE}${p}`;
    return { status: 200, caminho: p, titulo: g.title, h1: g.title, descricao: g.desc, em: [loc.codigo], jsonld: [
      { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: g.title, description: g.desc, url, inLanguage: loc.codigo, isAccessibleForFree: true, isPartOf: { '@id': ORG_ID } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: TG.hub, item: `${SITE}/glossario` }, { '@type': 'ListItem', position: 3, name: g.title, item: url }] },
    ] };
  }
  // Guia de bolso (src/lib/guiaBolso.ts): só no .com.br. TRAVA G12: só existe a situação revisada; sem nenhuma, o hub é 404.
  const gb = p.match(/^\/guia-de-bolso(?:\/([a-z-]+)(?:\/([a-z0-9-]+))?)?$/);
  if (gb) {
    if (loc.codigo !== 'pt-BR') return naoEncontrada(p, loc);
    const idBolso = gb[1] ? idiomaDaUrl(gb[1]) : undefined;
    if (gb[1] && !idBolso) return naoEncontrada(p, loc);
    const indice = indiceDoGuia(d?.raiz).filter((x) => !idBolso || x.idioma === idBolso);
    if (!indice.length) return naoEncontrada(p, loc);
    const url = `${SITE}${p}`;
    const migalha = (itens: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[tx.inicio, `${SITE}/`], ...itens].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }) as WithContext<Thing>;
    if (!gb[2]) {
      const nome = idBolso ? IDIOMAS_BOLSO[idBolso].nome : '';
      const titulo = idBolso ? TEXTOS_BOLSO.idiomaTitulo(nome) : TEXTOS_BOLSO.hubTitulo;
      const descricao = idBolso ? TEXTOS_BOLSO.idiomaDescricao(nome, indice.length) : TEXTOS_BOLSO.hubDescricao;
      return { status: 200, caminho: p, titulo, h1: idBolso ? TEXTOS_BOLSO.idiomaH1(nome) : TEXTOS_BOLSO.hubH1, descricao, em: ['pt-BR'], jsonld: [
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: titulo, description: descricao, url, inLanguage: 'pt-BR', isAccessibleForFree: true, isPartOf: { '@id': ORG_ID },
          mainEntity: { '@type': 'ItemList', itemListElement: indice.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${caminhoBolso(x.idioma, x.slug)}`, name: x.titulo })) } },
        migalha(idBolso ? [[TEXTOS_BOLSO.hub, `${SITE}${caminhoBolso()}`], [TEXTOS_BOLSO.idiomaH1(nome), url]] : [[TEXTOS_BOLSO.hub, url]]),
      ] };
    }
    const s = idBolso ? situacaoPublica(d?.raiz, idBolso, gb[2]) : null;
    if (!s || !idBolso) return naoEncontrada(p, loc);
    return { status: 200, caminho: p, titulo: s.titulo, h1: s.h1, descricao: s.descricao, em: ['pt-BR'], jsonld: [
      { '@context': 'https://schema.org', '@type': 'LearningResource', '@id': `${url}#guia`, name: s.h1, description: s.descricao, url, inLanguage: 'pt-BR', isAccessibleForFree: true,
        learningResourceType: 'Guia de frases', educationalLevel: 'Iniciante', teaches: `Frases em ${IDIOMAS_BOLSO[idBolso].nome} para a situação: ${s.nome}`, author: { '@id': AUTHOR_ID }, provider: { '@id': ORG_ID }, dateModified: dataDe(p) },
      migalha([[TEXTOS_BOLSO.hub, `${SITE}${caminhoBolso()}`], [TEXTOS_BOLSO.idiomaH1(IDIOMAS_BOLSO[idBolso].nome), `${SITE}${caminhoBolso(idBolso)}`], [s.nome, url]]),
    ] };
  }
  m = p.match(/^\/gramatica(?:\/([^/]+))?$/);
  if (m) {
    // Hub de gramática: título com o termo que a pessoa digita e descrição própria nos dois idiomas.
    // Até 11/11/2026 devolvia só `tx.gram` («Gramática»/«Grammar»), sem descrição — leia-se SEO_BR.gramaticaT.
    if (!m[1]) {
      const tit = loc.codigo === 'en' ? SEO_EN.gramaticaT : SEO_BR.gramaticaT;
      const hubJson: (WithContext<Thing> | Graph)[] = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: tit, url: urlAbsolutaEm(loc.codigo, p), inLanguage: loc.codigo, isPartOf: { '@id': ORG_ID } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: urlAbsolutaEm(loc.codigo, '/') }, { '@type': 'ListItem', position: 2, name: tx.gram, item: urlAbsolutaEm(loc.codigo, p) }] }];
      if (d) {
        const gramaticas = d.cursos.filter((c) => c.id !== loc.cursoOculto && c.status !== 'em-breve' && gramaticaExisteEm(d, c.id, loc.explicacao));
        if (gramaticas.length) hubJson.push(listaDeItens(`${urlAbsolutaEm(loc.codigo, p)}#lista`, tit, gramaticas.map((c) => ({ nome: TX[loc.codigo].gramC(c.nome), url: urlAbsolutaEm(loc.codigo, `/gramatica/${c.id}`) }))));
      }
      return { status: 200, caminho: p, titulo: tit, descricao: loc.codigo === 'en' ? SEO_EN.gramaticaD : SEO_BR.gramaticaD, jsonld: hubJson };
    }
    const c = curso(m[1]);
    if (!c) return naoEncontrada(p, loc);
    const url = `${urlAbsolutaEm(loc.codigo, p)}`;
    const cursoUrl = `${urlAbsolutaEm(loc.codigo, `/curso/${c.id}`)}`;
    // A descrição nomeia a língua em que a gramática está de fato: a língua da página, quando existe o arquivo de gramática nela; senão, a língua em que o curso foi escrito.
    const fonteGram = d.indice[c.id]?.fonte ?? 'pt';
    const temGram = gramaticaExisteEm(d, c.id, loc.explicacao);
    const gramEm = (l: Locale) => l.cursoOculto !== c.id && c.status !== 'em-breve' && gramaticaExisteEm(d, c.id, l.explicacao);
    const linguaGram = LINGUAS[loc.codigo][temGram ? loc.explicacao : fonteGram] ?? '';
    // No pt-BR o título de busca é próprio (`SEO_BR.gramT`): `tx.gramC` («Gramática: russo») continua
    // servindo de rótulo de link no corpo pré-renderizado, onde a frase inteira ficaria pesada.
    const titGram = loc.codigo === 'pt-BR' ? SEO_BR.gramT(c.nome) : tx.gramC(c.nome);
    const descGram = loc.codigo === 'pt-BR' ? SEO_BR.gramD(c.nome, linguaGram) : tx.gramD(c.nome, linguaGram);
    // Alternates só para os públicos a quem o curso é oferecido (mesma regra da página do curso):
    // a gramática de uma língua explicada ao próprio público dela não é uma versão de idioma —
    // declarar esse alternate apontava para a página gémea marcada noindex.
    return {
      // Gramática que ainda não existe neste idioma não é página própria (o conteúdo seria o original, em outra língua).
      status: 200, caminho: p, titulo: titGram, h1: tx.gramC(c.nome), descricao: descGram, semIndice: !gramEm(loc) || undefined, em: LOCALES.filter(gramEm).map((l) => l.codigo),
      jsonld: [
        // A página de gramática é o recurso de referência do curso: tópicos e tabelas cuja descrição nomeia a língua real das explicações.
        { '@context': 'https://schema.org', '@type': 'LearningResource', author: autoresSchema, name: titGram, description: descGram, url, inLanguage: loc.codigo, learningResourceType: 'Grammar reference', teaches: c.nome, dateModified: dataDe(loc.codigo === 'en' ? `/en${p}` : p), isPartOf: { '@type': 'Course', '@id': cursoUrl+'#curso', name: tx.cursoJ(c.nome), url: cursoUrl }, provider: { '@id': ORG_ID } },
        artigo({ url, titulo: titGram, descricao: descGram, codigo: loc.codigo, modificado: dataPagina(loc, p) }),
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tx.inicio, item: `${urlAbsolutaEm(loc.codigo, '/')}` }, { '@type': 'ListItem', position: 2, name: c.nome, item: cursoUrl }, { '@type': 'ListItem', position: 3, name: titGram, item: url }] },
      ],
    };
  }
  return naoEncontrada(p, loc);
}


/**
 * Navegação global do HTML pré-renderizado, na língua da página.
 * Até 2026-11-04 só o português a tinha: sem menu, as aulas e gramáticas em inglês ficavam com
 * 1 único link interno (o de regresso ao curso), contra 7 nas aulas em português (auditoria SEO).
 * Nos outros idiomas os destinos são os que existem e são indexáveis nessa língua: Livros e
 * Ex-alunos da Udemy só existem em português, por isso não entram. Contato entrou no `.com` em 09/11/2026,
 * quando passou a existir em inglês; Sobre, Por-que-Linvuu e Contato existem nas duas línguas.
 */
function menuPreRender(loc: Locale): string {
  if (loc.codigo === 'pt-BR') return '<nav aria-label="Principal"><a href="/livros">Livros</a> · <a href="/materiais-gratuitos">Materiais gratuitos</a> · <a href="/sobre">Quem somos</a> · <a href="/por-que-linvuu">Por que estudar com a Linvuu?</a> · <a href="/contato">Contato</a> · <a href="/privacidade">Privacidade</a></nav>';
  const tx = TX[loc.codigo];
  const a = (href: string, texto: string) => `<a href="${esc(caminhoEm(loc.codigo, href))}">${esc(texto)}</a>`;
  const itens = [a('/', tx.inicio), a('/cursos', tx.cursos), a(travelHome,'Free phrasebook'), a('/sobre', tx.sobre), a('/por-que-linvuu', tx.porQue), a('/gramatica', tx.gram), ...(loc.codigo === 'en' ? [a('/curso/br', tx.ptNav)] : []), a('/contato', loc.codigo === 'en' ? 'Contact' : 'Contato'), a('/termos', tx.termos), a('/privacidade', tx.priv)];
  return `<nav aria-label="${loc.codigo === 'en' ? 'Main' : 'Principal'}">${itens.join(' · ')}</nav>`;
}

/**
 * Conteúdo mínimo dentro de <div id="root"> para quem não executa JavaScript (ou ainda não renderizou):
 * título, descrição e links reais. O React substitui tudo isto ao carregar, então o visitante não vê diferença.
 */
export function conteudoRota(m: MetaRota, d: DadosMeta | null, loc: Locale): string {
  if (m.textoOriginal) m = { ...m, ...m.textoOriginal };
  const tx = TX[loc.codigo];
  const nome = (c: CursoMeta) => ({ ...c, ...(c.i18n?.[loc.codigo] ?? {}) });
  const visiveis = (d?.cursos ?? []).filter((c) => c.status !== 'em-breve' && c.id !== loc.cursoOculto).map(nome);
  // Vitrine do domínio: no .com só entram cursos com aulas explicadas em inglês (mesma regra do site em React: cursoComExplicacaoNoSite).
  const vitrine = loc.codigo === 'pt-BR' ? visiveis : visiveis.filter((c) => c.id !== 'it' && ((d?.indice[c.id]?.fonte ?? 'pt') === loc.explicacao || (d?.indice[c.id]?.tr?.[loc.explicacao]?.aulas?.length ?? 0) > 0));
  if (m.status === 404) {
    const msg = loc.codigo === 'en' ? 'This page does not exist.' : 'Esta página não existe.';
    return `<main data-prerender><h1>${esc(tx.nao)}</h1><p>${msg}</p><p><a href="/">${esc(tx.inicio)}</a> · <a href="/cursos">${esc(tx.cursos)}</a></p><nav><ul>${vitrine.map(c=>`<li><a href="/curso/${esc(c.id)}">${esc(c.nome)}</a></li>`).join('')}</ul><a href="/gramatica">${loc.codigo === 'en' ? 'Grammar' : 'Gramática'}</a></nav></main>`;
  }
  if (m.status !== 200 || m.semIndice) return '';
  // /livros só existe no .com.br: no .com o link vai direto para lá (sem o 301 entre domínios).
  const a = (href: string, texto: string) => `<a href="${esc(href === '/livros' && loc.codigo === 'en' ? `${SITE_BR}/livros` : caminhoEm(loc.codigo, href))}">${esc(texto)}</a>`;
  const li = (itens: string[]) => (itens.length ? `<ul>${itens.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
  const cabeca = (t: string, desc?: string) => `<h1>${esc(t)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}`;
  const base = semPrefixo(m.caminho);
  let corpo = '';
  if (base === '/' || base === '/cursos') {
    const home = HOME[loc.codigo];
    corpo = cabeca(base === '/' ? vitrineDo(loc.codigo).titulo : (base === '/cursos' ? tx.cursos : home.titulo) ?? 'Linvuu · Idiomas para quem fala português', m.descricao ?? home.descricao ?? 'Cursos de inglês, espanhol, alemão, francês, italiano e russo para quem fala português.') + `<h2>${esc(tx.cursos)}</h2>` + li(vitrine.map((c) => `${a(`/curso/${c.id}`, c.nome)}: ${esc(c.descricao)} · ${a(`/gramatica/${c.id}`, tx.gramC(c.nome))}`))
    if (base === '/' && loc.codigo === 'pt-BR') { corpo += `<p>${a('/curso/de', 'Conhecer o curso de alemão')} · ${a('/curso/ru', 'Conhecer o curso de russo')} · ${a('/livros/de', 'Livro de alemão')} · ${a('/livros/es', 'Livro de espanhol')}</p><p>${esc(LIVROS_EM_PRODUCAO)}</p>${contrasteHtml(HOME_BR)}${autoriaHtml(HOME_BR)}<h2 id="planos">${esc(HOME_BR.planosTitulo)}</h2><p>${esc(HOME_BR.planosLead)}</p><ul><li>Mensal: ${esc(PRECO_MENSAL)}, com renovação automática.</li><li>Anual: ${esc(PRECO_ANUAL)} (em até 12× de ${esc(PRECO_ANUAL_MES)} no cartão) ou ${esc(PRECO_ANUAL_PIX)} no Pix, pagamento único.</li><li>Linvuu Plus: ${esc(PRECO_PLUS)} por mês.</li></ul>${planosNotasHtml(HOME_BR)}<p>${a('/assinatura', 'Ver todos os detalhes da assinatura')} · ${a('/cursos', HOME_BR.cta)}</p>`; }
    if (base === '/' && loc.codigo !== 'pt-BR') { const g = COMECAR[loc.codigo] ?? COMECAR['pt-BR']; corpo += `${contrasteHtml(HOME_EN)}${autoriaHtml(HOME_EN)}<h2 id="planos">${esc(HOME_EN.planosTitulo)}</h2><p>${esc(HOME_EN.planosLead)}</p><ul><li>Monthly: ${esc(PRECOS.en.mensal)}, automatic renewal.</li><li>Annual: ${esc(PRECOS.en.anual)}, one-time payment.</li></ul>${planosNotasHtml(HOME_EN)}<p>${a('/cursos', HOME_EN.cta)} · ${a('/assinatura', 'See subscription details')} · ${a('/russo-online', 'Live Russian classes with a teacher')}</p><h2>${esc(g.titulo)}</h2><p>${esc(g.lead)}</p><ol>${g.passos.map((x) => `<li><strong>${esc(x.t)}.</strong> ${esc(x.d)}</li>`).join('')}</ol><p>${esc(g.dica)}</p>`; corpo += `<h2>Prefer reading? There is a book.</h2><p>Read Linvuu’s Brazilian Portuguese grammar calmly and come back to the topics whenever you need it. ${a('/livros/br', 'See the book')}</p><p>${a('/materiais-gratuitos', 'Free materials: alphabet and pronunciation')}</p>`; }
  } else {
    const ml = base.match(/^\/livros\/([^/]+)$/), mcl = base.match(/^\/livros\/([^/]+)\/capitulo\/(\d+)$/);
    const lx = LIVROS_SEO[loc.codigo];
    if (base === '/livros') corpo = cabeca(m.titulo ?? '', m.descricao) + (loc.codigo === 'pt-BR' ? `<p>${esc(LIVROS_EM_PRODUCAO)}</p>` : '') + li(livrosDoSite(loc.codigo).map((l) => `<a href="/livros/${l.id}">${esc(tituloLivro(l))}</a>`));
    else if (ml && livroDoSite(ml[1], loc.codigo)) {
      const l = livroDoSite(ml[1], loc.codigo)!; const lv = d?.livros[l.id];
      const apresentacao = loc.codigo === 'pt-BR' ? APRESENTACOES_LIVRO[l.id] : undefined;
      corpo = cabeca(tituloLivro(l), l.descricao) + `<p>${lx.por} ${AUTORES.map((a) => esc(a.nome)).join(lx.e)}.</p>` + (apresentacao ? `<h2>${esc(apresentacao.titulo)}</h2>${apresentacao.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}` : '') + `<h2>${lx.sumario}</h2><ol>${(lv?.sumario ?? []).map((x) => `<li>${lv?.caps[x.n] ? `<a href="/livros/${l.id}/capitulo/${x.n}">${esc(x.titulo)}</a>` : esc(x.titulo)}</li>`).join('')}</ol>`;
    } else if (mcl && livroDoSite(mcl[1], loc.codigo) && d?.livros[mcl[1]]?.caps[Number(mcl[2])]) {
      const c = d.livros[mcl[1]].caps[Number(mcl[2])];
      corpo = cabeca(`${lx.cap} ${c.n}: ${c.titulo}`, undefined) + `<p>${AUTORES.map((a) => esc(a.nome)).join(lx.e)}</p>` + capituloParaHtml(c, livroDoSite(mcl[1], loc.codigo)?.lang ?? mcl[1]) + `<p><a href="/livros/${mcl[1]}">${lx.voltar}</a></p>`;
    }
    // Materiais gratuitos: o texto inteiro do guia vai no HTML, para o Google e para quem não executa JavaScript.
    const ma = base.match(/^\/materiais-gratuitos\/([a-z-]+)$/);
    if (base === CAMINHO_MATERIAIS && loc.codigo === 'en') corpo = cabeca(HUB_EN.h1, HUB_EN.lead) + li(MATERIAIS_EN.map((id) => `<a href="${caminhoAulaGratis(id)}">${esc(`${HUB_EN.idioma[id]} first session`)}</a>: ${esc(HUB_EN.sub)}`)) + '<h2>' + questions.length + ' grammar contrasts answered in English</h2>' + li(questions.map((q) => `<a href="${q.path}">${esc(q.heading)}</a> (${esc(q.language)} · ${esc(q.cefr)}): ${esc(q.description)}`)) + '<h2>Open-licensed language repositories &amp; public-domain collections</h2>' + li(OPEN_LANGUAGE_REPOS.map((r) => `<strong><a href="${esc(r.sourceUrl)}" rel="noreferrer">${esc(r.title)}</a></strong> (${esc(r.languageLabel)} · ${esc(r.cefr)} · ${esc(r.license)}): ${esc(r.note)} <a href="${r.linvuuPath}">${esc(r.linvuuLabel)}</a>`)) + `<h2>${esc(HUB_EN.conviteT)}</h2><p>${esc(HUB_EN.convite)}</p><p><a href="/cursos">${esc(HUB_EN.conviteCta)}</a></p>`;
    else if (base === CAMINHO_MATERIAIS) corpo = cabeca(m.titulo ?? '', m.descricao) + li([...ALFABETOS.map((a) => `<a href="${caminhoAlfabeto(a.slug)}">${esc(a.titulo)}</a>`), ...(indiceDosGlossarios(d?.raiz).some((x) => glossarioNoIdioma(x.idioma, loc.codigo)) ? ['<a href="/glossario">Glossário por idioma: vocabulário por assunto, com tradução</a>'] : []), ...(loc.codigo === 'pt-BR' && indiceDoGuia(d?.raiz).length ? [`<a href="${caminhoBolso()}">Guia de bolso: frases prontas por situação, com tradução e áudio</a>`] : [])]);
    else if (ma && alfabetoPorSlug(ma[1])) {
      const a = alfabetoPorSlug(ma[1])!;
      corpo = cabeca(a.h1, a.lead) + alfabetoParaHtml(a) + `<p><a href="/curso/${a.id}">Conhecer o curso de ${esc(a.idioma)}</a> · <a href="/livros/${a.id}/capitulo/1">Ler o capítulo 1 do livro</a> · <a href="/curso/${a.id}/dia/1">Fazer a Aula 1 grátis</a> · <a href="${CAMINHO_MATERIAIS}">Todos os materiais gratuitos</a></p>`;
    }
    // Guia de bolso: a situação inteira no HTML (o que o Google e as IAs leem sem JavaScript); hubs com a lista de situações.
    const mgb = base.match(/^\/guia-de-bolso(?:\/([a-z-]+)(?:\/([a-z0-9-]+))?)?$/);
    if (mgb && m.status === 200 && !corpo && loc.codigo === 'pt-BR') {
      const idB = mgb[1] ? idiomaDaUrl(mgb[1]) : undefined;
      const s = idB && mgb[2] ? situacaoPublica(d?.raiz, idB, mgb[2]) : null;
      if (s && idB) corpo = cabeca(s.h1) + situacaoParaHtml(s, situacoesPublicas(d?.raiz, idB).filter((o) => o.slug !== s.slug));
      else {
        const itens = indiceDoGuia(d?.raiz).filter((x) => !idB || x.idioma === idB);
        corpo = cabeca(m.h1 ?? TEXTOS_BOLSO.hubH1, TEXTOS_BOLSO.hubLead) + li(itens.map((x) => `<a href="${caminhoBolso(x.idioma, x.slug)}">${esc(x.titulo)}</a>: ${esc(x.descricao)}`));
      }
    }
    const v=verbeteDaRota(base,loc.codigo==='en');
    if(v&&m.status===200&&!corpo)corpo=cabeca(v.titulo,v.tr)+'<audio controls preload="none" src="'+v.audio+'"></audio>'+li([v.f1,v.t1,v.dica,v.f2,v.t2].map(esc))+'<a href="/curso/'+v.id+'/dia/'+v.dia+'">'+(v.en?'Lesson ':'Aula ')+Math.ceil(v.dia/4)+'</a><a href="/glossario/'+v.id+'">'+esc(v.grupo)+'</a>';
    const mgl = base.match(/^\/glossario(?:\/([a-z]{2}))?$/);
    if (mgl && m.status === 200 && !corpo) {
      const TG = TEXTOS_GLOSSARIO[loc.codigo === 'en' ? 'en' : 'pt-BR'];
      const g = mgl[1] ? glossarioPublico(d?.raiz, mgl[1]) : null;
      if (g) corpo = cabeca(g.title, undefined) + glossarioParaHtml(g, TG)+li(verbetes.filter(x=>x.id===mgl[1]).map(x=>'<a href="'+x.rota+'">'+esc(x.palavra)+'</a>'));
      else if (!mgl[1]) { const pub = indiceDosGlossarios(d?.raiz).filter((x) => glossarioNoIdioma(x.idioma, loc.codigo)); corpo = cabeca(TG.hubH1, TG.hubLead) + `<p>${esc(TG.resumo(pub.reduce((n, x) => n + x.palavras, 0), pub.reduce((n, x) => n + x.grupos, 0), pub.length))}</p>` + li(indiceDosGlossarios(d?.raiz).filter((x) => glossarioNoIdioma(x.idioma, loc.codigo)).map((x) => `<a href="${caminhoGlossario(x.idioma)}">${esc(x.nome)}</a>: ${esc(TG.guias(x.palavras))} · ${esc(TG.assuntosDe(x.grupos))}`)) + (pub[0]?.assuntos?.length ? `<p>${esc(TG.assuntos)}: ${esc(pub[0].assuntos.join(' · '))}</p>` : '') + `<h2>${esc(TG.comoTitulo)}</h2><ol>${TG.como.map((c) => `<li>${esc(c)}</li>`).join('')}</ol><p><a href="/gramatica">${esc(TG.gramatica)}</a> · <a href="/cursos">${esc(TG.aulas)}</a></p>`; }
    }
    const md = base.match(/^\/gramatica\/([a-z]{2})\/([a-z0-9-]+)$/);
    const audioGuide = md && loc.codigo === 'en' && listeningAt(base);
    if(audioGuide) corpo = cabeca(audioGuide.title,audioGuide.description)+a('/curso/'+audioGuide.id+'/dia/1','Start lesson 1');
    const pocket = md && loc.codigo === 'en' && pocketAt(base);
    if(pocket) corpo = cabeca(pocket.title,pocket.description)+'<p>'+esc(pocket.phrase)+' · '+esc(pocket.meaning)+'</p>'+a('/curso/'+pocket.id+'/dia/1','Start lesson 1');
    const question = md && loc.codigo === 'en' && questionAt(base);
    if (question) { const qId = question.path.split('/')[2]; const qSibs = questions.filter((o) => o.path.split('/')[2] === qId && o.path !== question.path); corpo = cabeca(question.heading, question.summary) + question.pairs.map(([sentence,translation,reason]) => '<h2>'+esc(sentence)+'</h2><p>'+esc(translation)+' '+esc(reason)+'</p>').join('') + '<h2>'+esc(question.table.caption)+'</h2>' + li(question.table.rows.map((r) => r.map(esc).join(' — '))) + '<h2>'+esc(question.tip)+'</h2><p>'+esc(question.note)+'</p><p><strong>'+esc(question.corpus[0])+':</strong> '+esc(question.corpus[1])+'</p>' + (qSibs.length ? li(qSibs.map((o) => a(o.path, o.heading))) : '') + '<p>' + a('/gramatica/'+qId, question.language) + ' · ' + a('/curso/'+qId+'/dia/1', 'Start '+question.language+' lesson 1 free') + ' · ' + a('/materiais-gratuitos', 'Free materials and open language repositories') + '</p>'; }
    else if (md && duvidaPor(md[1], md[2])) corpo = cabeca(m.h1 ?? m.titulo ?? '', undefined) + duvidaParaHtml(duvidaPor(md[1], md[2])!);
    else if (md) {
      const g = guiaPor(d?.raiz, md[1], md[2]);
      if (g && guiaNoIdioma(g.emIngles, loc.codigo)) corpo = cabeca(g.h1, undefined) + guiaParaHtml(g, vizinhosDoGuia(d?.raiz, g.idioma, g.slug), guiasDoIdioma(d?.raiz, g.idioma).filter((x) => x.slug !== g.slug));
    }
    const mc = base.match(/^\/curso\/([^/]+)$/);
    const mg = base.match(/^\/gramatica\/([a-z]{2})$/);
    if (corpo) { /* livros */ } else if (mc) {
      const c = visiveis.find((x) => x.id === mc[1]);
      const grupos = d?.indice[mc[1]]?.grupos ?? [];
      const tr = d?.indice[mc[1]]?.tr?.[loc.explicacao]?.g;
      const mesmo = (d?.indice[mc[1]]?.fonte ?? 'pt') === loc.explicacao;
      // Links estaticos para amostras publicas reais. O Google tambem pode descobrir URLs pelo JavaScript.
      const indexavel = (g: { aula: number; dias: [number, number] }) => g.dias[0] <= SESSOES_GRATIS && (mesmo || !!d?.indice[mc[1]]?.tr?.[loc.explicacao]?.aulas?.includes(g.aula));
      const apresentacao = loc.codigo === 'pt-BR' ? APRESENTACOES_CURSO[mc[1]] : APRESENTACOES_CURSO_EN[mc[1]];
      corpo = cabeca(m.titulo ?? '', c?.descricao) + (apresentacao ? `<h2>${esc(apresentacao.titulo)}</h2>${apresentacao.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}` : '') + li(grupos.filter(indexavel).flatMap((g) => {
        const rot = tx.aula(g.aula, mesmo ? g.titulo : tr?.[g.aula] ?? g.titulo, c?.nome ?? '').split(' · ')[0];
        return Array.from({ length: g.dias[1] - g.dias[0] + 1 }, (_, k) => g.dias[0] + k)
          .filter((n) => n <= SESSOES_GRATIS).map((n) => a(`/curso/${mc[1]}/dia/${n}`, `${rot} · ${tx.sessao(n, c?.nome ?? '').split(' · ')[0]}`));
      }));
      // Ementa completa como texto: o que o curso ensina de verdade, aula por aula (só as amostras grátis viram link).
      if (grupos.length) corpo += `<h2>${esc(tx.ementa(grupos.length))}</h2><ol>${grupos.map((g) => `<li>${esc(mesmo ? g.titulo : tr?.[g.aula] ?? g.titulo)}</li>`).join('')}</ol>`;
      if (c && d && gramaticaExisteEm(d, mc[1], loc.explicacao)) corpo += `<p>${a(`/gramatica/${mc[1]}`, tx.gramC(c.nome))}</p>`;
    } else if (mg && d) {
      // Só chega aqui o que é indexável (o topo da função devolve '' para noindex): a gramática existe na língua da página.
      const suf = (d.indice[mg[1]]?.fonte ?? 'pt') === loc.explicacao ? '' : loc.explicacao;
      const duvidas = loc.codigo === 'pt-BR' ? duvidasDoIdioma(mg[1]) : [];
      const guias = guiaNoIdioma(mg[1] === 'br', loc.codigo) ? guiasDoIdioma(d.raiz, mg[1]) : [];
      const TG = TEXTOS_GUIA[loc.codigo === 'en' ? 'en' : 'pt-BR'];
      corpo = cabeca(m.h1 ?? m.titulo ?? '', m.descricao) + (duvidas.length ? `<h2>Dúvidas frequentes</h2>${li(duvidas.map((x) => a(caminhoDuvida(x), x.h1)))}` : '') + (guias.length ? `<h2>${esc(TG.guiasT)}</h2><p>${esc(TG.guiasTxt(guias.length, visiveis.find((x) => x.id === mg[1])?.nome ?? mg[1]))}</p>${li(guias.map((x) => a(caminhoGuia(x.idioma, x.slug), x.titulo)))}` : '') + gramaticaGratisParaHtml(d, mg[1], suf) + `<p>${a(`/curso/${mg[1]}`, visiveis.find((x) => x.id === mg[1])?.nome ?? mg[1])}</p>`;
    } else if (m.titulo) {
      corpo = cabeca(m.h1 ?? m.titulo, m.descricao);
    }
  }
  if (base === '/assinatura' && loc.codigo === 'pt-BR') corpo = cabeca(m.h1 ?? m.titulo ?? '', m.descricao) + `<h2 id="oferta-atual">Assinatura Linvuu</h2><p>Acesso a todos os cursos de idiomas.</p><ul><li>Mensal: ${esc(PRECO_MENSAL)}, com renovação automática.</li><li>12 meses: ${esc(PRECO_ANUAL)} (até 12× de ${esc(PRECO_ANUAL_MES)} no cartão) ou ${esc(PRECO_ANUAL_PIX)} no Pix, pagamento único.</li><li>Linvuu Plus: ${esc(PRECO_PLUS)} por mês.</li></ul><h2>${esc(HOME_BR.planosTitulo)}</h2><p>${esc(HOME_BR.planosLead)}</p>${planosNotasHtml(HOME_BR)}${faqAssinaturaHtml(loc.codigo)}<p>${a('/cursos', 'Testar 2 aulas grátis, sem cartão')} · ${a('/cadastro', 'Criar conta')} · ${a('/termos', 'Consultar termos e condições')}</p>`;
  if (base === '/assinatura' && loc.codigo === 'en') corpo = cabeca(m.h1 ?? m.titulo ?? '', m.descricao) + `<h2 id="oferta-atual">Linvuu Subscription</h2><p>Access to every Linvuu course, with explanations in English.</p><ul><li>Monthly: ${esc(PRECOS.en.mensal)}, with automatic renewal.</li><li>12 months: ${esc(PRECOS.en.anual)}, one-time payment by card.</li></ul>${faqAssinaturaHtml(loc.codigo)}<p>${a('/cursos', 'Try 2 free lessons, no card')} · ${a('/cadastro', 'Create account')} · ${a('/termos', 'Read the terms')}</p>`;
  if (base === '/excluir-conta') {
    // Sem JavaScript a página continua útil: texto completo e o endereço para o pedido.
    const x = EXCLUSAO[loc.codigo];
    corpo = cabeca(x.titulo, x.lead) + x.secoes.map((s, i) => `<h2>${esc(s.titulo)}</h2>${s.passos ? `<ol>${s.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}${s.itens ? li(s.itens.map(esc)) : ''}${(s.paragrafos ?? []).map((p) => `<p>${esc(p)}</p>`).join('')}${i === 0 ? `<p>${esc(x.formulario.alternativa)} <a href="mailto:${emailOficial()}">${emailOficial()}</a>.</p>` : ''}`).join('');
  }
  if (base === '/russo-online') {
    // O texto inteiro vai no HTML do servidor: é o que o Google lê sem executar JavaScript, e é a única página que
    // responde à consulta medida em inglês («russian classes near me», 120 impressões e 0 cliques em 10/11/2026).
    const x = AULAS_RUSSO[loc.codigo === 'en' ? 'en' : 'pt-BR'];
    corpo = cabeca(x.titulo, x.lead)
      + (x.oferta ? `<p>${esc(x.oferta.preco)} · ${esc(x.oferta.inclui)}</p><p>${esc(x.oferta.livro)} · ${a('/livros/ru/capitulo/1', 'Ler o primeiro capítulo grátis')}</p>` : '')
      + `<h2>${esc(x.paraQuemTitulo)}</h2>` + li(x.paraQuem.map((s) => esc(s)))
      + (x.credenciais.length ? `<h2>${esc(x.quemTitulo)}</h2>` + li(x.credenciais.map((s) => esc(s))) : '')
      + `<h2>${esc(x.comoTitulo)}</h2>` + li(x.como.map((s) => esc(s)))
      + (x.relatos && x.relatos.length ? `<h2>${esc(x.relatosTitulo || '')}</h2>` + li(x.relatos.map((r) => esc(`“${r.texto}” — ${r.nome}`))) + `<p>${esc(x.relatosFonte || '')}</p>` : '')
      + `<h2>${esc(x.faqTitulo)}</h2>` + x.faq.map((q) => `<h3>${esc(q.p)}</h3><p>${esc(q.r)}</p>`).join('')
      + `<h2>${esc(x.playlistTitulo)}</h2><p>${esc(x.playlist)} <a href="${esc(x.playlistUrl)}">${esc(x.playlistBotao)}</a></p>`
      + `<h2>${esc(x.testeTitulo)}</h2><p>${esc(x.teste)} ${a('/curso/ru', x.testeLink)}</p><h2>${esc(x.ctaTitulo)}</h2><p>${esc(x.cta)} ${a('/contato', x.ctaAlternativa)}</p>`;
  }
  if (base === '/sobre') {
    // Texto inteiro na língua da página: é o que o Google lê sem executar JavaScript.
    const s = SOBRE[loc.codigo];
    corpo = cabeca(s.titulo, s.descricao) + `<p>${esc(s.lead)}</p><h2 id="sobre-autores">${esc(s.autoresTitulo)}</h2>`
      + AUTORES.map((x) => `<h3 id="${x.id}">${esc(x.nome)}</h3><p>${esc(papelDocente(x.id, loc.codigo))}. ${esc(s.autorPapel)} ${x.links.map((u) => `<a href="${esc(u)}" rel="me">${/linkedin/.test(u) ? 'LinkedIn' : 'Facebook'}</a>`).join(' · ')}</p>`).join('')
      + `<p>${esc(s.bio)}</p><h2>${esc(s.origemTitulo)}</h2><p>${esc(s.origem)}</p><h2>${esc(s.metodoTitulo)}</h2>`
      + s.metodo.map((x) => `<p><strong>${esc(x.titulo)}</strong> ${esc(x.texto)}</p>`).join('')
      + `<h2>${esc(s.audioTitulo)}</h2><p>${esc(s.audio)}</p><h2>${esc(s.ctaTitulo)}</h2><p>${a('/livros', s.ctaLivros)}, ${a('/cursos', s.ctaCursos)} ${esc(s.ctaOu)} <a href="mailto:${emailOficial()}">${emailOficial()}</a>.</p>`;
  }
  if (base === '/por-que-linvuu') {
    // Texto inteiro na língua da página: é o que o Google lê sem executar JavaScript.
    const x = POR_QUE[loc.codigo];
    corpo = cabeca(x.titulo, x.descricao) + `<p>${esc(x.gancho)}</p><p>${esc(x.lead)}</p><h2>${esc(x.necessarioTitulo)}</h2>` + x.necessario.map((m) => `<h3 id="${m.id}">${esc(m.titulo)}</h3><p>${esc(m.texto)}</p>`).join('') + x.motivos.map((m) => `<h2 id="${m.id}">${esc(m.titulo)}</h2><p>${esc(m.texto)}</p>`).join('')
      + `<h2>${esc(x.ctaTitulo)}</h2><p>${a(x.ctaBotao.link, x.ctaBotao.texto)}</p><p>`
      + x.ctaSegmentos.map((s) => (s.link ? a(s.link, s.texto) : esc(s.texto))).join('') + '</p>';
  }
  if (base === '/contato') { const c = CONTATO[loc.codigo]; corpo = cabeca(c.titulo, c.descricao) + `<p>${esc(c.lead)}</p>` + li(contatos(loc.codigo).filter((x) => x.id !== 'linkedin').map((x) => `<a href="${esc(x.href)}">${esc(x.nome)}: ${esc(x.rotulo)}</a>`)) + `<h2 id="linkedin">LinkedIn</h2><p>${esc(c.autoresNota)}</p>` + li(AUTORES.map((x) => `<a href="${esc(x.links[0])}" rel="me">${esc(x.nome)}</a>`)); }
  if (base === REVISAO_PUBLICA.caminho) {
    const R = REVISAO_PUBLICA; const bs = resumoDosBaralhos(d?.raiz);
    corpo = cabeca(R.titulo, R.descricao) + `<p>${esc(R.lead)}</p><h2>${esc(R.idiomasTitulo)}</h2>` + li(bs.map((b) => `<a href="/curso/${b.idioma}/frases">${esc(b.nome.charAt(0).toLocaleUpperCase('pt-BR') + b.nome.slice(1))}</a>: ${esc(R.idiomaLinha(b.cartoes, b.unidades))} · <a href="/gramatica/${b.idioma}">${esc(R.guias)}</a>`))
      + `<p>${esc(R.semJs)}</p><h2>Como funciona</h2><ol>${R.passos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(R.cota(R.novasPorDia))}</p><h2>O método</h2>${R.metodo.map((x) => `<p>${esc(x)}</p>`).join('')}<h2>Privacidade</h2>${R.privacidade.map((x) => `<p>${esc(x)}</p>`).join('')}`;
  }
  if (base === '/ex-alunos-udemy') corpo = cabeca(EX_ALUNOS.titulo, EX_ALUNOS.descricao) + `<p>${esc(EX_ALUNOS.lead)}</p><h2>O que você encontra na Linvuu</h2>` + li(EX_ALUNOS.beneficios.map((x) => esc(x))) + `<h2>Como pedir sua condição especial</h2><ol>${EX_ALUNOS.passos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(EX_ALUNOS.aviso)}</p>` + `<h2>Perguntas frequentes</h2>` + EX_ALUNOS.perguntas.map((q) => `<h3>${esc(q.p)}</h3><p>${esc(q.r)}</p>`).join('');
  if(loc.codigo==='en' && (base===travelHome||travelAt(base))){
    const t=travelAt(base);
    corpo=cabeca(m.h1??travelTitle,m.descricao)+li(trips.filter(x=>!t||x.language.id===t.language.id).map(x=>a(x.path,x.language.name+' · '+x.stop.label)));
  }
  const menu = menuPreRender(loc);
  if (base === '/') {
    corpo += `<section id="faq"><h2>${loc.codigo === 'en' ? 'Frequently asked questions' : 'Perguntas frequentes'}</h2>${perguntasDaHome(loc.codigo).map(([p, r]) => `<details><summary>${esc(p)}</summary><p>${esc(r)}</p></details>`).join('')}</section>`;
  }
  if (loc.codigo === 'en') {
    for (const q of [...pockets,...listening]) { if (base === CAMINHO_MATERIAIS || base === "/curso/"+q.id || base === "/gramatica/"+q.id) corpo += "<p>"+a(q.path,q.title)+"</p>"; }
    for (const q of questions) {
      const id = q.path.split('/')[2];
      if (base === '/curso/'+id || base === '/gramatica/'+id) corpo += '<p>'+a(q.path, q.heading)+'</p>';
    }
  }
  return corpo ? `<main data-prerender>${menu}${corpo}</main>` : '';
}

/** Bloco de conteúdo de um arquivo de gramática (JSON), renderizado em HTML simples para quem não executa JavaScript. */
type Bloco = Record<string, any>;
const cacheGramatica = new Map<string, string>();
/** Apenas tópicos públicos que a página também mostra a visitantes após carregar a API. */
function gramaticaGratisParaHtml(d: DadosMeta | null, idioma: string, sufixo: string = ''): string {
  if (!d?.raiz || !/^[a-z]{2}$/.test(idioma) || !/^(|en|es)$/.test(sufixo)) return '';
  const arquivo = path.join(d.raiz, 'content', 'gramatica', sufixo ? `${idioma}.${sufixo}.json` : `${idioma}.json`);
  if (cacheGramatica.has(arquivo)) return cacheGramatica.get(arquivo)!;
  try {
    const pacote = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    const topicos = (pacote.topicos as Bloco[]).filter((t) => typeof t.dia === 'number' && t.dia <= SESSOES_GRATIS);
    // WCAG 3.1.2: todo trecho no idioma estudado leva lang, para o leitor de tela e o Google lerem com a voz certa.
    const lang = idioma === 'br' ? 'pt-BR' : idioma;
    const marcar = (s: string) => esc(s).replace(/«([^»]+)»/g, `«<span lang="${lang}">$1</span>»`);
    const exemplos = (t: Bloco) => Array.isArray(t.exemplos) && t.exemplos.length ? `<ul>${(t.exemplos as Bloco[]).map((e) => `<li><span lang="${lang}">${esc(String(e.ru ?? ''))}</span>${e.pt ? ` — ${esc(String(e.pt))}` : ''}</li>`).join('')}</ul>` : '';
    const erros = (t: Bloco) => Array.isArray(t.erros) && t.erros.length ? `<ul>${(t.erros as Bloco[]).map((e) => `<li>✗ <span lang="${lang}">${esc(String(e.errado ?? ''))}</span> → ✓ <span lang="${lang}">${esc(String(e.certo ?? ''))}</span></li>`).join('')}</ul>` : '';
    const corpo = topicos.map((t) => `<section><h2>${esc(String(t.titulo ?? ''))}</h2>${String(t.explicacao ?? '').split(/\s*(?:PASSO|STEP) \d+:\s*/).filter(Boolean).map((p) => `<p>${marcar(p)}</p>`).join('')}${exemplos(t)}${erros(t)}</section>`).join('');
    cacheGramatica.set(arquivo, corpo);
    return corpo;
  } catch { return ''; }
}

const SITE_BR = 'https://linvuu.com.br';
function faqSchema(perguntas: readonly (readonly [string, string])[]): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: perguntas.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
  };
}

function faqAssinaturaHtml(codigo: Locale['codigo']): string {
  const { titulo, itens } = perguntasDaAssinatura(codigo);
  const email = esc(emailOficial());
  return `<section aria-labelledby="faq-assinatura"><h2 id="faq-assinatura">${esc(titulo)}</h2>${itens.map(({ pergunta, resposta, comEmail }) => `<h3>${esc(pergunta)}</h3><p>${esc(resposta)}${comEmail ? ` <a href="mailto:${email}">${email}</a>.` : ''}</p>`).join('')}</section>`;
}

function acessoDigital(en: boolean): PropertyValue {
  return {
    '@type': 'PropertyValue',
    name: en ? 'Delivery' : 'Entrega',
    value: en ? 'Online access through your Linvuu account after payment confirmation.' : 'Acesso online pela conta Linvuu após a confirmação do pagamento.',
  };
}

// Reembolso digital: por e-mail, sem envio ou devolução física. O reembolso integral revoga o acesso.
const PAISES_GLOBAL = ['US', 'GB', 'CA', 'AU', 'IE', 'NZ'];
const politicaReembolso = (en: boolean, site: string): MerchantReturnPolicy => ({
  '@type': 'MerchantReturnPolicy',
  applicableCountry: en ? PAISES_GLOBAL : 'BR',
  returnPolicyCountry: en ? PAISES_GLOBAL : 'BR',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  refundType: 'https://schema.org/FullRefund',
  returnFees: 'https://schema.org/FreeReturn',
  merchantReturnLink: `${site}/termos`,
});

/** Ofertas do plano pago no domínio da página: moeda e preços do próprio domínio (BRL no .com.br, USD no .com), lidos de planos.ts.
 *  A mesma lista serve ao Product de /assinatura e ao Product de cada livro (o livro inteiro vem com o plano). */
function ofertaMensal(en:boolean, site:string):Offer {
  const price = precoSchema(en ? CENTAVOS_USD.mensal : CENTAVOS.mensal);
  const priceCurrency = PRECOS[en ? 'en' : 'pt-BR'].moeda;
  return {
    '@type':'Offer', '@id':site+'/assinatura#mensal', category:'Subscription',
    name:en ? 'Monthly' : 'Mensal', price, priceCurrency, url:site+'/assinatura',
    description:en ? 'Monthly access to all five courses.' : 'Acesso mensal aos seis cursos.',
    availability:'https://schema.org/InStock', seller:{'@id':ORGANIZATION_ID},
    priceSpecification:{'@type':'UnitPriceSpecification', price, priceCurrency, billingDuration:'P1M', unitCode:'MON'},
  };
}
const ofertasAssinatura = (en: boolean, site: string): Offer[] => (en
  ? [['Monthly', precoSchema(CENTAVOS_USD.mensal)], ['Annual', precoSchema(CENTAVOS_USD.anual)]]
  : [
      ['Mensal', precoSchema(CENTAVOS.mensal)],
      ['Anual cartão ou boleto', precoSchema(CENTAVOS.anual)],
      ['Anual Pix', precoSchema(CENTAVOS['anual-pix'])],
      ['Linvuu Plus', precoSchema(CENTAVOS.plus)],
    ]
).map(([name, price], i) => ({ ...(i===0 ? ofertaMensal(en,site) : {}), '@type': 'Offer' as const, name, price, priceCurrency: PRECOS[en ? 'en' : 'pt-BR'].moeda, availability: 'https://schema.org/InStock', url: `${site}/assinatura`, hasMerchantReturnPolicy: politicaReembolso(en, site) }));
/** Article das páginas editoriais (gramática, capítulo de livro, guia de alfabeto, "por que estudar"). `dateModified` só com data
 *  verificável (content/lastmod.json, gerado do git): sem data no manifesto, o campo some, nunca é inventado. */
const artigo = (o: { url: string; titulo: string; descricao: string; codigo: string; modificado?: string }): WithContext<Article> => ({
  '@context': 'https://schema.org', '@type': 'Article', '@id': `${o.url}#artigo`,
  headline: o.titulo.length > 110 ? `${o.titulo.slice(0, 109)}…` : o.titulo, description: o.descricao,
  author: [...autoresSchema], publisher: { '@id': ORGANIZATION_ID }, ...(o.modificado ? { dateModified: o.modificado } : {}),
  mainEntityOfPage: { '@type': 'WebPage', '@id': o.url }, inLanguage: o.codigo,
});
/** ItemList com posição, nome e URL absoluta (do domínio da página) de cada item exibido, na ordem da tela. */
const listaDeItens = (id: string, nome: string, itens: readonly { nome: string; url: string }[]): WithContext<ItemList> => ({
  '@context': 'https://schema.org', '@type': 'ItemList', '@id': id, name: nome, numberOfItems: itens.length,
  itemListElement: itens.map((i, k) => ({ '@type': 'ListItem' as const, position: k + 1, name: i.nome, url: i.url })),
});
/** Data da última mudança da página no domínio dela (o manifesto guarda o .com com o prefixo /en do esquema antigo). */
const dataPagina = (loc: Locale, p: string) => dataDe(loc.codigo === 'en' ? `/en${p}` : p);
const orgId = (_site: string) => ORGANIZATION_ID;
const autoresSchema = [{ '@id': AUTHOR_ID }, { '@id': COAUTHOR_ID }] as const;
const organizacao = (_site: string, codigo: Locale['codigo'] = 'pt-BR') => grafoInstitucional(codigo);
const naoEncontrada = (p: string, loc: Locale): MetaRota => ({ status: 404, caminho: p, titulo: TX[loc.codigo].nao, descricao: loc.codigo === 'en' ? SEO_EN.naoD : undefined, semIndice: true });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Versões por idioma + x-default exatamente como o HTML do servidor as publica (fonte única também para o navegador). */
export function alternativosDe(m: MetaRota, _site: string, d: DadosMeta | null = null): { hreflang: string; href: string }[] {
  // uma versão por idioma + x-default: a versão em português quando faz parte do cluster;
  // sem ela (o curso de português para estrangeiros não existe em PT), a versão no idioma-fonte do conteúdo.
  const em = m.semIndice ? [] : LOCALES.filter((l) => !m.em || m.em.includes(l.codigo));
  if (em.length < 2) return [];
  const idCurso = semPrefixo(m.caminho).match(/^\/(?:curso|gramatica)\/([a-z]{2})/)?.[1];
  const fonte = idCurso ? d?.indice?.[idCurso]?.fonte : undefined;
  const codigoFonte = fonte === 'pt' ? 'pt-BR' : fonte;
  // x-default = a versão para quem não tem versão no seu idioma: inglês (o .com, internacional) quando existe; senão português; senão o idioma-fonte.
  const padrao = em.find((l) => l.codigo === 'en') ?? em.find((l) => l.codigo === 'pt-BR') ?? em.find((l) => l.codigo === codigoFonte) ?? em[0];
  // Cada versão vive no domínio do seu idioma (PT: .com.br; EN: .com), então o cluster hreflang cruza domínios.
  return [...em.map((l) => ({ hreflang: l.codigo, href: urlAbsolutaEm(l.codigo, m.caminho) })), { hreflang: 'x-default', href: urlAbsolutaEm(padrao.codigo, m.caminho) }];
}

/** O que o navegador aplica ao navegar dentro do site: os mesmos valores que o servidor colocaria no HTML desta rota. */
export function metaParaNavegador(m: MetaRota, _site: string, d: DadosMeta | null = null) {
  return { status: m.status, caminho: m.caminho, titulo: m.titulo ? (m.semMarca ? m.titulo : `${m.titulo} · Linvuu`) : null, descricao: m.descricao ?? null, canonical: urlAbsolutaEm((m.locale ?? localePadrao()).codigo, m.caminho), noindex: !!m.semIndice, nofollow: !!m.semSeguimento, alternativos: alternativosDe(m, _site, d), lang: (m.locale ?? localePadrao()).codigo };
}

/**
 * A Cloudflare (Scrape Shield › ofuscação de endereço de e-mail) reescreve todo `mailto:` de uma resposta HTML
 * que passa pela borda para `/cdn-cgi/l/email-protection#hash`. No domínio `.com` essa troca deixou o e-mail de
 * `/sobre` e `/contato` como link morto: em 09/11/2026 o próprio `/cdn-cgi/l/email-protection#hash` respondia 404
 * (o `.com.br` não tem a ofuscação ligada e o `mailto:` funcionava). Os comentários `email_off` são a saída
 * documentada pela Cloudflare para servir o endereço intacto; o React substitui o bloco assim que carrega.
 */
const semOfuscacaoDeEmail = (html: string) => html.replace(/<a href="mailto:[^"]*"[\s\S]*?<\/a>/g, (a) => `<!--email_off-->${a}<!--/email_off-->`);

export function aplicarMeta(html: string, m: MetaRota, _site: string, d: DadosMeta | null = null): string {
  let out = html;
  const loc = m.locale ?? localePadrao();
  const site = siteDoIdioma(loc.codigo);
  const troca = (re: RegExp, valor: string) => { out = out.replace(re, (_t, a: string, b: string) => a + valor + b); };
  if (m.titulo) {
    const tit = esc(m.semMarca ? m.titulo : `${m.titulo} · Linvuu`);
    out = out.replace(/<title>[^<]*<\/title>/, () => `<title>${tit}</title>`);
    troca(/(<meta property="og:title" content=")[^"]*(")/, tit);
  }
  // Descrição: a da rota ou, quando ela não define uma, a do idioma da página — nunca a do outro idioma.
  {
    const desc = esc(m.descricao ?? DESC_PADRAO[loc.codigo]);
    troca(/(<meta name="description" content=")[^"]*(")/, desc);
    troca(/(<meta property="og:description" content=")[^"]*(")/, desc);
  }
  const url = esc(urlAbsolutaEm(loc.codigo, m.caminho));
  troca(/(<html lang=")[^"]*(")/, loc.codigo);
  troca(/(<meta property="og:locale" content=")[^"]*(")/, loc.og);
  troca(/(<meta property="og:url" content=")[^"]*(")/, url);
  // Imagem de compartilhamento 1200×630 no idioma da página (até 13/11/2026 era o avatar quadrado de 1080, recortado nas prévias).
  const ogImg = `${site}/brand/${loc.codigo === 'en' ? 'og-en' : 'og-pt'}.png`;
  troca(/(<meta property="og:image" content=")[^"]*(")/, esc(ogImg));
  troca(/(<meta property="og:image:width" content=")[^"]*(")/, '1200');
  troca(/(<meta property="og:image:height" content=")[^"]*(")/, '630');
  troca(/(<meta property="og:image:alt" content=")[^"]*(")/, loc.codigo === 'en' ? 'Linvuu: languages explained in English, with audio for every sentence' : 'Linvuu: idiomas explicados em português, com áudio em cada frase');
  troca(/(<link rel="canonical" href=")[^"]*(")/, url);
  const alternativos = alternativosDe(m, _site, d).map((x) => `<link rel="alternate" hreflang="${x.hreflang}" href="${esc(x.href)}" />`).join('\n    ');
  out = out.replace(/<link rel="alternate" hreflang="pt-BR" href="[^"]*" \/>/, () => alternativos);
  // og:locale:alternate: a mesma página existe no outro domínio, no outro idioma.
  const outrosOg = alternativosDe(m, _site, d).map((x) => LOCALES.find((l) => l.codigo === x.hreflang)?.og).filter((o): o is string => !!o && o !== loc.og);
  if (outrosOg.length) out = out.replace('</head>', () => [...new Set(outrosOg)].map((o) => `<meta property="og:locale:alternate" content="${o}" />`).join('') + '\n</head>');
  troca(/(<meta name="twitter:card" content=")[^"]*(")/, 'summary_large_image');
  const twitterTitle = esc(m.semMarca && m.titulo ? m.titulo : `${m.titulo ?? 'Linvuu'} · Linvuu`);
  const twitterDescription = esc(m.descricao ?? DESC_PADRAO[loc.codigo]);
  out = out.replace('</head>', () => `<meta name="twitter:title" content="${twitterTitle}" /><meta name="twitter:description" content="${twitterDescription}" /><meta name="twitter:image" content="${esc(ogImg)}" />\n</head>`);
  const structured = [...(m.jsonld ?? [])];
  if (!structured.some((j) => '@graph' in j)) structured.push(grafoInstitucional(loc.codigo));
  if (structured.length) out = out.replace('</head>', () => structured.map((j) => `    <script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>\n`).join('') + '  </head>');
  const conteudo = conteudoRota(m, d, loc);
  if (conteudo) out = out.replace('<div id="root"></div>', () => `<div id="root">${semOfuscacaoDeEmail(conteudo)}</div>`);
  if (m.semIndice) out = out.replace('</head>', () => `    <meta name="robots" content="${m.semSeguimento ? 'noindex, nofollow' : 'noindex'}" />\n  </head>`);
  // Marca a rota cujo <head> veio pronto do servidor: o navegador não reescreve título, robots, canonical nem hreflang dela.
  out = out.replace('</head>', () => `    <meta name="linvuu-rota" content="${esc(m.caminho)}" />\n  </head>`);
  return out;
}

