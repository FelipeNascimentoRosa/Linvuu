/**
 * Textos da vitrine pública (home e seção de planos) nos dois domínios. Fonte única: a home React, a seção de planos,
 * a /assinatura e o HTML pré-renderizado (src/lib/metaRota.ts) leem daqui, para o servidor e o navegador dizerem o mesmo.
 * Preços nunca entram aqui: vêm de src/config/planos.ts.
 */
export type Vitrine = {
  tituloSeo: string; titulo: string; descricao: string; lead: string;
  cta: string; ctaFino: string;
  contrasteTitulo: string; contraste: readonly { t: string; d: string }[];
  comparacaoTitulo: string;
  comparacaoColunas: readonly [string, string, string];
  comparacaoLinhas: readonly { ponto: string; outros: string; linvuu: string }[];
  autoriaTitulo: string; autoriaLead: string; autoria: readonly { t: string; d: string }[]; autoriaLink: string;
  planosTitulo: string; planosLead: string; planosNotas: readonly string[];
};

/** Home e planos do linvuu.com.br (português). `titulo` é o <h1>; `tituloSeo` e `descricao` vão para <title> e <meta>. */
export const HOME_BR: Vitrine = {
  tituloSeo: 'Linvuu — Idiomas explicados em português, com áudio',
  titulo: 'Entenda o idioma de verdade e pare de travar.',
  descricao: 'Cursos de 6 idiomas explicados em português, do zero ao A2, com gramática clara e áudio em cada frase. Faça 2 aulas grátis, sem cartão.',
  lead: 'Aprenda inglês, espanhol, alemão, francês, italiano ou russo para trabalhar, viajar e acessar conteúdo na fonte — com cada regra explicada em português, áudio em cada frase e revisão no ritmo da sua memória.',
  cta: 'Experimentar duas aulas grátis',
  ctaFino: 'Aulas 1 e 2 completas liberadas em todos os 6 idiomas e 2 capítulos grátis em cada livro. Sem pedir cartão.',
  contrasteTitulo: 'Por que quem trava em outros cursos destrava na Linvuu',
  contraste: [
    { t: 'Chega de decorar frase sem saber montar a sua', d: 'Você entende a lógica comparada direto com o português — onde o outro idioma funciona igual e onde a regra muda — para montar suas próprias frases no trabalho, em viagens e em conversas reais.' },
    { t: 'Ouvido treinado nos sons que o português não tem', d: 'Cada palavra, diálogo e exemplo traz áudio em ritmo claro. Você aprende a diferenciar sons como th, r e vogais curtas e longas antes de enfrentar fala rápida.' },
    { t: 'Sem recomeçar o básico todo ano', d: 'Sem vidas perdidas nem cobrança artificial de sequência. A revisão espaçada acompanha seus erros e devolve exatamente o que estava prestes a sumir da memória, em sessões de 30 minutos.' },
  ],
  comparacaoTitulo: 'O que explicamos e outros cursos costumam pular',
  comparacaoColunas: ['Na hora de estudar', 'Aplicativos de jogo', 'Curso Linvuu'],
  comparacaoLinhas: [
    { ponto: 'Regra e ordem das palavras', outros: 'Você tenta adivinhar o padrão por tentativa e erro.', linvuu: 'Explicamos o porquê comparando direto com o português.' },
    { ponto: 'Sons que não existem em português', outros: 'Frases soltas sem mostrar como pronunciar nem pares mínimos.', linvuu: 'Guia prático de pronúncia, comparações sonoras e áudio em cada frase.' },
    { ponto: 'Erros típicos de brasileiros', outros: 'Marca vermelho sem explicar qual hábito causou o erro.', linvuu: 'Bloco «Erros comuns» mostrando exatamente o tropeço e a forma certa.' },
    { ponto: 'Fixação no longo prazo', outros: 'Foco em pontos, vidas e notificação diária.', linvuu: 'Revisão espaçada (FSRS) calculada no ritmo real da sua memória.' },
  ],
  autoriaTitulo: 'Feito por professores, não por algoritmo de engajamento',
  autoriaLead: 'Todo o material da Linvuu é escrito e revisado por Felipe Nascimento Rosa e Luiza Nascimento Rosa, matemáticos de formação com prática direta em ensino de idiomas e linguística contrastiva.',
  autoria: [
    { t: 'Olimpíada de São Petersburgo', d: 'Diploma de 1º grau na III Olimpíada Internacional de Russo da Universidade Estatal de São Petersburgo (SPbGU, 2022) e palestra no seminário oficial de preparação para o exame TRKI/TORFL.' },
    { t: 'Tradução em cobertura real', d: 'Atuação como tradutor de russo na cobertura da TV Globo em 2022, além de ensino contínuo de russo para brasileiros desde 2018.' },
    { t: 'Avaliação pública de alunos', d: 'Nota média 4,7/5 em 72 avaliações públicas verificáveis de alunos na Udemy — com condição vitalícia dedicada para ex-alunos.' },
  ],
  autoriaLink: 'Conheça a história completa dos autores',
  planosTitulo: 'Um único acesso para todos os idiomas. Sem pegadinha.',
  planosLead: 'Faça as 2 primeiras aulas de qualquer curso e leia os 2 primeiros capítulos de cada livro antes de pagar. Se assinar e decidir sair, reembolso integral em até 7 dias.',
  planosNotas: [
    'O plano Anual (até 12× no cartão, boleto ou Pix) é pagamento único, sem renovação automática. Mensal e Linvuu Plus podem ser cancelados em 2 cliques dentro da conta.',
    'O áudio de cada frase usa síntese de voz neural, ajustada para clareza e ritmo didático constante em todo o catálogo.',
  ],
};

/** Home e planos do linvuu.com (inglês). Mesma estrutura do .com.br; só a língua e o catálogo mudam. */
export const HOME_EN: Vitrine = {
  tituloSeo: 'Linvuu — Language courses for English speakers',
  titulo: 'Stop memorizing phrases. Understand the language and speak.',
  descricao: 'Spanish, German, French, Russian and Brazilian Portuguese, fully explained in English, with audio on every sentence. Try 2 lessons free, no card.',
  lead: 'Structured courses in Spanish, German, French, Russian and Brazilian Portuguese for English speakers — built for real conversations, work, and travel, with every rule explained in clear English and sentence-level audio.',
  cta: 'Try 2 lessons free',
  ctaFino: 'First 2 full lessons unlocked in every course. No credit card required.',
  contrasteTitulo: 'Why learners who get stuck in apps break through on Linvuu',
  contraste: [
    { t: 'Build your own sentences instead of tapping scripts', d: 'You see how each language works side by side with English — where patterns match and where rules shift — so you can adapt phrases for work, travel, and real conversations.' },
    { t: 'Ear training for unfamiliar sounds from day one', d: 'Every word, dialogue, and example carries clear sentence-level audio and direct pronunciation cues, so unfamiliar sounds click before you meet fast speech.' },
    { t: 'Long-term retention without gamified pressure', d: 'No hearts, no streak anxiety. Our FSRS spaced-repetition engine tracks what is fading and surfaces the exact structure right before you forget it, in focused 30-minute sessions.' },
  ],
  comparacaoTitulo: 'What Linvuu explains that gamified apps leave out',
  comparacaoColunas: ['When you study', 'Gamified apps', 'Linvuu courses'],
  comparacaoLinhas: [
    { ponto: 'Grammar & word order', outros: 'You guess the rule through trial-and-error prompts.', linvuu: 'Clear explanations comparing each structure with English.' },
    { ponto: 'Sounds English does not have', outros: 'Isolated clips without guidance on tongue or stress.', linvuu: 'Direct pronunciation cues, sound contrasts, and sentence audio.' },
    { ponto: 'Predictable English-speaker traps', outros: 'Marks an answer red without saying why it went wrong.', linvuu: 'Dedicated «Common mistakes» block naming the habit and fix.' },
    { ponto: 'Memory retention', outros: 'Built around hearts, XP points, and daily streaks.', linvuu: 'Spaced repetition (FSRS) timed to actual recall.' },
  ],
  autoriaTitulo: 'Written by teachers, not engagement algorithms',
  autoriaLead: 'Every course on Linvuu is written and reviewed by Felipe Nascimento Rosa and Luiza Nascimento Rosa — mathematicians and language educators focused on structured, contrastive teaching.',
  autoria: [
    { t: 'St. Petersburg Russian Olympiad', d: 'First-degree diploma winner at the III International Russian Language Olympiad (St. Petersburg State University, SPbGU, 2022) and invited speaker at SPbGU’s TRKI/TORFL preparation seminar.' },
    { t: 'Live broadcast translation', d: 'Served as Russian-language translator for TV Globo’s 2022 news coverage, alongside teaching structured language courses since 2018.' },
    { t: 'Verified student record', d: '4.7/5 average across 72 public student reviews on Udemy before launching Linvuu as an independent platform.' },
  ],
  autoriaLink: 'Meet the authors',
  planosTitulo: 'One membership, every course. No surprises.',
  planosLead: 'Test the first 2 full lessons free before paying a cent. Every plan includes a full 7-day refund and straightforward cancellation.',
  planosNotas: [
    'Sentence audio uses neural speech synthesis tuned for clarity and steady didactic pacing across the catalog.',
  ],
};

export const vitrineDo = (codigo: string): Vitrine => (codigo === 'pt-BR' ? HOME_BR : HOME_EN);
