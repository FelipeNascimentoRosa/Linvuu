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
    titulo: 'Why study languages at Linvuu?',
    seoTitulo: 'Why study languages online · 2 free lessons',
    seoDescricao: 'Online language courses without the fluff: immersion, grammar, exercises and conversation when needed. Audio in every sentence and 2 free lessons.',
    descricao: 'Online language courses without the fluff: you study what you need, with audio in every sentence, exercises corrected on the spot, 30-minute sessions and the first 2 lessons free.',
    gancho: 'Marketing promises do not teach a language. Studying what you need, when you need it, does.',
    lead: 'Other apps sell you streaks and confetti. Linvuu gives you the rule, the reason behind it and the sentence out loud, so the base you build holds.',
    necessarioTitulo: 'Here you study what you need',
    necessario: [
      { id: 'imersao', titulo: 'Immersion', texto: 'Full-speed listening, once you have the words to follow it.' },
      { id: 'gramatica', titulo: 'Grammar', texto: 'The rule, the exception and the mistake you are about to make.' },
      { id: 'exercicios', titulo: 'Exercises', texto: 'Short drills that make the rule stick, corrected as you go.' },
      { id: 'conversa', titulo: 'Conversation', texto: 'Relaxed group practice, for when you want to talk.' },
    ],
    motivosRotulo: 'Reasons to study at Linvuu',
    motivos: [
      { id: 'structure', titulo: 'Clear rules over blind repetition', texto: 'Instead of matching random tiles on a screen, you see how sentences fit together beside English so you can build new ones out loud.' },
      { id: 'curriculum', titulo: 'Structured steps open-ended AI lacks', texto: 'Free-form chatbots expect beginners to act as their own teacher. Linvuu calibrates vocabulary, grammar, and FSRS review from day one.' },
      { id: 'audio', titulo: 'Audio in every sentence', texto: 'Listen and practise from day one (neural speech synthesis).' },
      { id: 'sessoes', titulo: 'Thirty-minute sessions', texto: 'Small steps that fit your routine without streak pressure or hearts.' },
      { id: 'correcao', titulo: 'Exercises corrected on the spot', texto: 'You see the mistake and the English-interference reason right after.' },
      { id: 'livro-e-curso', titulo: 'The book and the course complete each other', texto: 'The book to read calmly, the course to practise aloud.' },
      { id: 'autoria', titulo: 'Authorship with first and last names', texto: 'Felipe and Luiza Nascimento Rosa, mathematicians with experience in linguistics and language teaching.' },
      { id: 'gratis', titulo: 'You can start without paying', texto: 'The first 2 lessons and the first 2 chapters of every book are free.' },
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
