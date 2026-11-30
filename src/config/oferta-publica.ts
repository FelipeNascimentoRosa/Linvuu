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
  titulo: 'Chega de colecionar apps. Comece a aprender de verdade.',
  descricao: 'Cursos de 6 idiomas explicados em português, do zero ao B1, com gramática clara e áudio em cada frase. Faça 2 aulas grátis, sem cartão.',
  lead: 'Imersão na medida certa, repetição no tempo da memória e gramática quando faz diferença.',
  cta: 'Experimentar duas aulas grátis',
  ctaFino: '2 aulas completas grátis em cada idioma e 2 capítulos por livro. Sem cartão.',
  contrasteTitulo: 'Menos decoreba. Mais clareza.',
  contraste: [
    { t: 'Imersão na medida certa', d: 'Áudio claro em cada palavra e frase para o ouvido reconhecer sons reais.' },
    { t: 'Repetição no tempo da memória', d: 'Revisão espaçada (FSRS) só no que está quase sumindo, sem vidas nem cobranças.' },
    { t: 'Gramática quando faz diferença', d: 'Regras explicadas em português para você montar suas próprias frases.' },
  ],
  comparacaoTitulo: 'Comparativo: Apps de jogo vs. Linvuu',
  comparacaoColunas: ['Na prática', 'Apps de jogo', 'Linvuu'],
  comparacaoLinhas: [
    { ponto: 'Lógica da frase', outros: 'Tentativa e erro em frases soltas.', linvuu: 'Explicação direta comparada ao português.' },
    { ponto: 'Pronúncia', outros: 'Clipes soltos sem mostrar como falar.', linvuu: 'Guia sonoro e áudio em cada frase.' },
    { ponto: 'Erros típicos', outros: 'Marca vermelho sem dizer o motivo.', linvuu: 'Mostra o hábito que causou o erro e a correção.' },
    { ponto: 'Memória', outros: 'Pontos, vidas e pressão diária.', linvuu: 'Revisão FSRS calculada no ritmo real.' },
  ],
  autoriaTitulo: 'Feito por professores, não por algoritmo.',
  autoriaLead: 'Material escrito e revisado por Felipe e Luiza Nascimento Rosa, matemáticos e professores de idiomas.',
  autoria: [
    { t: 'Olimpíada de São Petersburgo', d: 'Diploma de 1º grau na III Olimpíada Internacional da SPbGU (2022) e palestra oficial de preparo TRKI/TORFL.' },
    { t: 'Tradução em transmissão', d: 'Atuação como tradutor de russo na cobertura da TV Globo em 2022 e ensino contínuo desde 2018.' },
    { t: 'Avaliação pública', d: 'Média 4,7/5 em 72 avaliações verificáveis de alunos na Udemy, com condição dedicada para ex-alunos.' },
  ],
  autoriaLink: 'História dos autores',
  planosTitulo: 'Um único acesso para todos os idiomas.',
  planosLead: 'Teste 2 aulas de cada idioma e 2 capítulos de cada livro grátis. Reembolso integral em 7 dias.',
  planosNotas: [
    'Anual (até 12× ou Pix) é pagamento único, sem renovação automática. Mensal e Plus cancelam em 2 cliques.',
    'Áudio neural em todas as frases para leitura constante e pronúncia nítida.',
  ],
};

/** Home e planos do linvuu.com (inglês). Mesma estrutura do .com.br; só a língua e o catálogo mudam. */
export const HOME_EN: Vitrine = {
  tituloSeo: 'Linvuu — Language courses for English speakers',
  titulo: 'Stop collecting apps. Start learning for real.',
  descricao: 'Spanish, German, French, Russian and Brazilian Portuguese, fully explained in English, with audio on every sentence. Try 2 lessons free, no card.',
  lead: 'Immersion where it counts, repetition timed to memory, and grammar as you need it.',
  cta: 'Try 2 lessons free',
  ctaFino: 'First 2 full lessons free in every language. No credit card required.',
  contrasteTitulo: 'Less guesswork. Clear structure.',
  contraste: [
    { t: 'Immersion where it counts', d: 'Sentence-level audio and sound cues so unfamiliar rhythms click from day one.' },
    { t: 'Repetition timed to memory', d: 'FSRS spaced repetition reviews only what is fading — zero hearts or streaks.' },
    { t: 'Grammar as you need it', d: 'Concise comparisons with English so you build real sentences on the spot.' },
  ],
  comparacaoTitulo: 'Side-by-side: Game apps vs. Linvuu',
  comparacaoColunas: ['In practice', 'Game apps', 'Linvuu'],
  comparacaoLinhas: [
    { ponto: 'Sentence logic', outros: 'Guessing patterns on loose tiles.', linvuu: 'Direct structural comparison with English.' },
    { ponto: 'Pronunciation', outros: 'Isolated clips without guidance.', linvuu: 'Sound cues and audio on every sentence.' },
    { ponto: 'Common traps', outros: 'Red error sound without saying why.', linvuu: 'Shows the native habit and the fix.' },
    { ponto: 'Retention', outros: 'Hearts, XP points, daily streaks.', linvuu: 'FSRS spaced repetition paced to recall.' },
  ],
  autoriaTitulo: 'Written by teachers, not engagement feeds.',
  autoriaLead: 'Courses authored by Felipe and Luiza Nascimento Rosa — mathematicians and language educators.',
  autoria: [
    { t: 'St. Petersburg Olympiad', d: 'First-degree diploma at SPbGU’s III International Olympiad (2022) and invited speaker at TRKI/TORFL prep.' },
    { t: 'Broadcast translation', d: 'Russian translator for TV Globo’s 2022 coverage and active language teaching since 2018.' },
    { t: 'Public student record', d: '4.7/5 average across 72 public Udemy reviews before launching Linvuu independently.' },
  ],
  autoriaLink: 'Meet the authors',
  planosTitulo: 'One membership, every language.',
  planosLead: 'Try the first 2 lessons of any course free. Every plan includes a 7-day full refund.',
  planosNotas: [
    'Sentence audio uses neural synthesis tuned for clarity and steady pacing across the catalog.',
  ],
};

export const vitrineDo = (codigo: string): Vitrine => (codigo === 'pt-BR' ? HOME_BR : HOME_EN);
