// Texto da página «Quem escreve a Linvuu», nas duas línguas do site.
// Fica aqui — e não dentro da página — para o React (Sobre.tsx) e o HTML entregue ao Google
// (metaRota.ts) dizerem exatamente o mesmo, como em src/lib/institucional.ts.
// Regra do projeto (docs/MARKETING.md): só fato verificável, sem número de vaidade, sem promessa de fluência.
// O inglês foi escrito para quem lê o site em inglês (público do linvuu.com), não traduzido palavra por palavra:
// o exemplo do hábito é o erro que um falante de inglês comete em português («eu sou trinta anos»), não o inverso.

export type TextoSobre = {
  titulo: string;
  descricao: string;
  /** Título e descrição só do <title> e da <meta name="description">.
   *  O h1 e o lead da página continuam em `titulo` e `descricao`: o Google mostra de 30 a 60 caracteres
   *  no título e até 160 na descrição, e o texto visível não precisa caber nisso. */
  seoTitulo?: string;
  seoDescricao?: string;
  kicker: string;
  h1: string;
  lead: string;
  autoresTitulo: string;
  autorPapel: string;
  bio: string;
  origemTitulo: string;
  origem: string;
  metodoTitulo: string;
  metodo: { titulo: string; texto: string }[];
  audioTitulo: string;
  audio: string;
  ctaTitulo: string;
  ctaLivros: string;
  ctaCursos: string;
  ctaOu: string;
};

export const SOBRE: Record<'pt-BR' | 'en', TextoSobre> = {
  'pt-BR': {
    titulo: 'Quem escreve a Linvuu',
    seoTitulo: 'Quem escreve a Linvuu: autores e método',
    seoDescricao: 'Conheça Felipe e Luiza Nascimento Rosa, criadores da Linvuu: matemáticos e professores que ensinam 6 idiomas do zero ao B1 com áudio em cada frase.',
    descricao: 'A Linvuu é feita por Felipe Nascimento Rosa e Luiza Nascimento Rosa, matemáticos com experiência em linguística e ensino de idiomas. Autoria, origem e método.',
    kicker: 'Sobre a Linvuu',
    h1: 'Quem escreve a Linvuu',
    lead: 'A Linvuu é feita por Felipe Nascimento Rosa e Luiza Nascimento Rosa. Os textos, a revisão e a adaptação de todos os livros e aulas são de autoria deles, escritos a partir de pesquisa bibliográfica, e não copiados de nenhum método existente.',
    autoresTitulo: 'Os autores',
    autorPapel: 'Autoria, revisão e adaptação dos livros e das aulas.',
    bio: 'Os dois são matemáticos de formação, com experiência em linguística, ensino de idiomas, inteligência artificial, teoria dos números e álgebra linear. Essa formação aparece no jeito de ensinar: regras explicadas com precisão, exemplos que testam a regra e atenção ao erro que cada estudante realmente comete.',
    origemTitulo: 'De onde vem a Linvuu',
    origem: 'A Linvuu nasceu da experiência de sala de aula dos autores, com alunos reais e os erros que se repetem de turma em turma. Essa experiência é a base dos livros e das aulas.',
    metodoTitulo: 'O método',
    metodo: [
      { titulo: 'Parte do português.', texto: 'Cada capítulo começa por um hábito seu que o outro idioma não aceita, como dizer “tenho 30 anos” em inglês ou ler uma palavra francesa letra por letra. Identificar o hábito ajuda a perceber e praticar a diferença.' },
      { titulo: 'Explica na sua língua.', texto: 'A explicação é em português, com a regra completa, as exceções e o erro típico. O idioma estudado aparece em frases curtas, diálogos e tabelas.' },
      { titulo: 'Tem som em cada frase.', texto: 'Os diálogos, as frases prontas e o vocabulário têm áudio, para treinar a pronúncia desde o primeiro dia.' },
      { titulo: 'Revisto por quem fala o idioma.', texto: 'Os livros contaram com a colaboração de professores e falantes nativos dos idiomas ensinados.' },
    ],
    audioTitulo: 'Transparência sobre o áudio',
    audio: 'As vozes do site são geradas por síntese de voz. Estamos migrando para vozes neurais de maior qualidade. Quando houver gravações de falantes nativos, o site avisará.',
    ctaTitulo: 'Leia e fale com a gente',
    ctaLivros: 'Leia os dois primeiros capítulos de cada livro',
    ctaCursos: 'veja os cursos',
    ctaOu: 'ou escreva para',
  },
  en: {
    titulo: "Meet the authors of Linvuu",
    seoTitulo: "Meet the teachers behind Linvuu",
    seoDescricao: "Meet Felipe Nascimento Rosa and Luiza Nascimento Rosa. See how their books, English explanations and listening practice fit together in five language courses.",
    descricao: "Felipe Nascimento Rosa teaches Russian. Luiza Nascimento Rosa teaches English. Together they write and revise the Linvuu books and lessons.",
    kicker: 'About Linvuu',
    h1: "Meet the teachers behind Linvuu",
    lead: "Felipe Nascimento Rosa and Luiza Nascimento Rosa write the books and lessons you study here. On this site, you learn Brazilian Portuguese, Spanish, French, German or Russian with explanations in English.",
    autoresTitulo: "Who writes the lessons?",
    autorPapel: "Co-writes and revises the books and lessons.",
    bio: "These are self-study courses. You can pause a dialogue, check a rule and try again at your own pace. Private Russian lessons with Felipe are a separate service taught in Portuguese.",
    origemTitulo: "A question from the classroom",
    origem: "Felipe draws on eight years of private Russian teaching. One question shapes the lessons here. If you can introduce your brother, what changes when you introduce your sister?",
    metodoTitulo: "Two words for “my”",
    metodo: [
      {"titulo":"Start with someone you know.","texto":"Э́то мой брат means “This is my brother.” In English, “my” stays the same whoever you introduce."},
      {"titulo":"Change the person.","texto":"Э́то моя́ сестра́ means “This is my sister.” Russian uses моя́ here because сестра́ is feminine. The speaker’s gender makes no difference."},
      {"titulo":"Check the rule in the book.","texto":"Look up possessives and noun gender. Then close the book and introduce your dad. Па́па ends in а but is masculine, so you need мой."},
    ],
    audioTitulo: "Whose voice will I hear?",
    audio: "The practice audio uses synthetic voices. Listen to a line, pause and answer before you read the model. Some exercises are text only. The first lesson lets you practise without a microphone.",
    ctaTitulo: "Explore the material",
    ctaLivros: "Browse the books",
    ctaCursos: "choose a course",
    ctaOu: 'or write to',
  },
};

export function papelDocente(id: string, codigo:'pt-BR'|'en'){
  if (id==='luiza') return codigo==='en' ? 'English teacher and co-author' : 'Professora de inglês e coautora';
  return codigo==='en' ? 'Russian teacher and co-author' : 'Professor de russo e coautor';
}
