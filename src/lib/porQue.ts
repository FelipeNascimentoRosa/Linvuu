// Texto da página «Por que estudar com a Linvuu?», nas duas línguas do site.
// Fica aqui — e não dentro da página — para o React (PorQue.tsx) e o HTML entregue ao Google
// (metaRota.ts) dizerem exatamente o mesmo, como em src/lib/sobre.ts e src/lib/institucional.ts.
// Regra do projeto (docs/MARKETING.md): só fato verificável, sem número de vaidade, sem promessa de fluência.
// O inglês foi escrito para quem lê o site em inglês (público do linvuu.com), não traduzido palavra por palavra:
// os erros citados são os de um falante de inglês a aprender português («eu sou trinta anos», «atualmente» lido
// como «actually»), não os de um brasileiro a aprender inglês.

/** Um trecho do parágrafo final: texto simples ou ligação interna do site. */
export type SegmentoPorQue = { texto: string; link?: '/cursos' | '/livros' | '/sobre' | '/contato' };
type Item = { id: string; titulo: string; texto: string };

export type TextoPorQue = {
  titulo: string;
  descricao: string;
  /** Descrição só da <meta name="description"> (até 160 caracteres). */
  seoDescricao?: string;
  seoTitulo?: string;
  /** Frase de abertura, a primeira coisa que a pessoa lê (gancho). */
  gancho: string;
  lead: string;
  /** Quadrados coloridos: o que a pessoa estuda quando é necessário. */
  necessarioTitulo: string;
  necessario: Item[];
  motivosRotulo: string;
  motivos: Item[];
  ctaTitulo: string;
  ctaBotao: { texto: string; link: '/cursos' };
  ctaSegmentos: SegmentoPorQue[];
};

export const POR_QUE: Record<'pt-BR' | 'en', TextoPorQue> = {
  'pt-BR': {
    titulo: 'Por que estudar idiomas na Linvuu?',
    seoTitulo: 'Por que estudar idiomas online · 2 aulas grátis',
    seoDescricao: 'Curso de idiomas online sem firula: imersão, gramática explicada em português, áudio em cada frase, sessões de 30 minutos e as 2 primeiras aulas grátis.',
    descricao: 'Curso de idiomas online sem firula: você estuda o necessário, com áudio em cada frase, exercícios corrigidos na hora, sessões de 30 minutos e as 2 primeiras aulas grátis.',
    gancho: 'Promessa de marketing não ensina idioma. Estudar o que você precisa, na hora em que precisa, ensina.',
    lead: 'Diferentemente de outros aplicativos e de sites que vendem só marketing, a Linvuu não tem firula: é o que você precisa para construir uma base sólida e avançar com segurança no idioma.',
    necessarioTitulo: 'Curso de idiomas online: cada coisa na hora certa',
    necessario: [
      { id: 'imersao', titulo: 'Imersão', texto: 'Textos e diálogos curtos com áudio em cada frase e tradução só quando você pedir.' },
      { id: 'gramatica', titulo: 'Gramática', texto: 'A regra explicada em português, com tabelas, exemplos e os erros comuns de quem fala português.' },
      { id: 'exercicios', titulo: 'Exercícios', texto: 'Prática com correção na hora e revisão espaçada para fixar o que você já viu.' },
      { id: 'conversa', titulo: 'Conversa', texto: 'Aula ao vivo e conversa em um grupo descontraído, se você quiser.' },
    ],
    motivosRotulo: 'Motivos para estudar na Linvuu',
    motivos: [
      { id: 'estrutura', titulo: 'Regra clara no lugar de repetição cega', texto: 'Em vez de decorar blocos isolados em um jogo, você entende a engrenagem da frase a partir do português para falar com autonomia.' },
      { id: 'trilha', titulo: 'Progressão que IA solta não entrega', texto: 'Conversar sem roteiro exige que você já saiba o que perguntar. Aqui a ordem do A0 ao A2 e a revisão FSRS garantem que nada fique solto.' },
      { id: 'audio', titulo: 'Áudio em cada frase', texto: 'Ouça e compare sua voz desde o primeiro dia (voz de síntese neural em velocidade didática).' },
      { id: 'sessoes', titulo: 'Sessões de 30 minutos', texto: 'Passos pequenos que cabem na rotina sem vidas perdidas nem cobrança artificial.' },
      { id: 'correcao', titulo: 'Exercícios corrigidos na hora', texto: 'Você vê o erro, entende o porquê da armadilha do português e pratica logo depois.' },
      { id: 'livro-e-curso', titulo: 'O livro e o curso se completam', texto: 'O livro para ler, o curso para praticar.' },
      { id: 'autoria', titulo: 'Autoria com nome e sobrenome', texto: 'Felipe e Luiza Nascimento Rosa, matemáticos com experiência em linguística e ensino de idiomas.' },
      { id: 'gratis', titulo: 'Dá para começar sem pagar', texto: 'As 2 primeiras aulas e os 2 primeiros capítulos de cada livro são grátis.' },
    ],
    ctaTitulo: 'Comece agora, sem pagar nada',
    ctaBotao: { texto: 'Escolher meu idioma e começar grátis', link: '/cursos' },
    ctaSegmentos: [
      { link: '/livros', texto: 'Ler um capítulo' },
      { texto: ' · ' },
      { link: '/sobre', texto: 'Conhecer os autores' },
      { texto: ' · ' },
      { link: '/contato', texto: 'Falar com a gente' },
    ],
  },
  en: {
    titulo: "How Linvuu lessons work",
    seoTitulo: "How Linvuu works · Try a language lesson",
    seoDescricao: "Try a short exchange in one of five languages. Listen, change a detail and build your own reply with grammar explained in English. Two lessons free per course.",
    descricao: "Learn to change a sentence when the situation changes. Try the first two lessons of each course free.",
    gancho: "You can order a coffee. What if a friend joins you?",
    lead: "In Brazilian Portuguese, um café becomes dois cafés. Now add a bottle of water. Would you say um or uma before garrafa? Try the sentence aloud before you check.",
    necessarioTitulo: "At the café",
    necessario: [
      {"id":"imersao","titulo":"Start with the order","texto":"Um café, por favor. Listen for the stress on the last syllable of café."},
      {"id":"gramatica","titulo":"Make it two","texto":"Dois cafés, por favor. The number changes and café takes a plural s."},
      {"id":"exercicios","titulo":"Add the water","texto":"Dois cafés e uma garrafa de água, por favor. Garrafa is feminine, so it takes uma."},
      {"id":"conversa","titulo":"Switch the quantities","texto":"Order one coffee and two bottles of water from memory. Then check the example below."},
    ],
    motivosRotulo: "Inside a self-study lesson",
    motivos: [
      {"id":"structure","titulo":"The book explains the pattern","texto":"Read the rule and compare examples side by side. Return to the lesson and change one detail without looking back."},
      {"id":"curriculum","titulo":"English gives you a starting point","texto":"In English you say “two” for both items. In Portuguese, compare dois cafés with duas garrafas."},
      {"id":"audio","titulo":"Listen for one detail","texto":"Play a synthetic voice clip again and listen for the word that changed. Some tasks use text alone."},
      {"id":"sessoes","titulo":"Answer in your own way","texto":"In lesson one, type a reply, say it or sign it. Speaking and signing are self-assessed. No recording is required."},
      {"id":"correcao","titulo":"See what the feedback covers","texto":"The first exercise compares your wording with selected examples. Other answers may work. Compare the meaning before you rewrite yours."},
      {"id":"livro-e-curso","titulo":"Come back to a fresh sentence","texto":"Save a self-check in this browser. Your course page will offer another situation to try later."},
      {"id":"autoria","titulo":"Meet the authors","texto":"Felipe Nascimento Rosa and Luiza Nascimento Rosa write and revise the books and lessons."},
      {"id":"gratis","titulo":"Try two lessons per course","texto":"Start without a card. The subscription is for self-study. Private tutoring is separate."},
    ],
    ctaTitulo: 'Start now, without paying',
    ctaBotao: { texto: 'Pick my language and start free', link: '/cursos' },
    ctaSegmentos: [
      { link: '/livros', texto: 'Read a free chapter' },
      { texto: ' · ' },
      { link: '/sobre', texto: 'Meet the authors' },
      { texto: ' · ' },
      { link: '/contato', texto: 'Write to us' },
    ],
  },
};
