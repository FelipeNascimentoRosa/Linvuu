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
  tituloSeo: 'Linvuu: cursos de idiomas online explicados em português',
  titulo: 'Chega de colecionar apps. Comece a aprender de verdade.',
  descricao: 'Cursos de 6 idiomas do zero ao B1 explicados em português: inglês, espanhol, francês, italiano, alemão e russo com áudio. 2 aulas grátis, sem cartão.',
  lead: 'Você ouve frases reais, entende a lógica da regra em português e revisa antes de esquecer.',
  cta: 'Experimentar duas aulas grátis',
  ctaFino: '2 aulas completas grátis em cada idioma e 2 capítulos por livro. Sem cartão.',
  contrasteTitulo: 'Por que você trava em apps comuns — e como a Linvuu resolve',
  contraste: [
    { t: 'Você ouve e entende a frase inteira', d: 'Em vez de traduzir palavras soltas, cada aula traz áudio nítido em todas as frases para treinar o ouvido desde o dia 1.' },
    { t: 'Você não esquece o que estudou ontem', d: 'O sistema identifica onde você errou e traz a revisão de volta pouco antes de a memória falhar — sem vidas perdidas nem joguinhos.' },
    { t: 'Gramática explicada a partir do português', d: 'Explicamos por que o idioma funciona diferente do português, cortando os erros mais comuns de brasileiros em sessões de 30 minutos.' },
  ],
  comparacaoTitulo: 'Comparativo: Apps de jogo vs. Linvuu',
  comparacaoColunas: ['Na prática', 'Apps de jogo', 'Linvuu'],
  comparacaoLinhas: [
    { ponto: 'Lógica da frase', outros: 'Tentativa e erro em frases soltas.', linvuu: 'Explicação direta comparada ao português.' },
    { ponto: 'Pronúncia', outros: 'Clipes soltos sem mostrar como falar.', linvuu: 'Guia sonoro e áudio em cada frase.' },
    { ponto: 'Erros típicos', outros: 'Marca vermelho sem dizer o motivo.', linvuu: 'Mostra o hábito que causou o erro e a correção.' },
    { ponto: 'Memória', outros: 'Pontos, vidas e pressão diária.', linvuu: 'Revisão espaçada inteligente antes de você esquecer.' },
  ],
  autoriaTitulo: 'Feito por professores, não por algoritmo.',
  autoriaLead: 'Material escrito e revisado por Felipe e Luiza Nascimento Rosa, matemáticos e professores de idiomas.',
  autoria: [
    { t: 'Olimpíada de São Petersburgo', d: 'Diploma de 1º grau na III Olimpíada Internacional da SPbGU (2022) e palestra oficial de preparo TRKI/TORFL.' },
    { t: 'Tradução em transmissão', d: 'Atuação como tradutor de russo na cobertura da TV Globo em 2022 e ensino contínuo desde 2018.' },
    { t: 'Avaliações na plataforma', d: 'Só alunos que concluem as aulas gratuitas avaliam a Linvuu — notas e relatos próprios, sem terceiros.' },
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
  tituloSeo: 'Linvuu: online language courses explained in English',
  titulo: 'Stop collecting apps. Start learning for real.',
  descricao: 'Online courses in Spanish, German, French, Russian and Brazilian Portuguese, zero to B1 in English with audio in every sentence. 2 free lessons, no card.',
  lead: 'Hear real sentences, understand the rule from English, and review right before you forget.',
  cta: 'Try 2 lessons free',
  ctaFino: 'First 2 full lessons free in every language. No credit card required.',
  contrasteTitulo: 'Why common language apps stall — and how Linvuu fixes it',
  contraste: [
    { t: 'You hear and understand the whole sentence', d: 'Instead of translating isolated words, every lesson includes clear audio on every sentence from day 1.' },
    { t: 'You keep what you studied yesterday', d: 'The system pinpoints where you stumbled and brings the review back right before recall fades — zero lives or games.' },
    { t: 'Grammar explained from English', d: 'We show why the language works differently from English, cutting common mistakes in focused 30-minute sessions.' },
  ],
  comparacaoTitulo: 'Side-by-side: Game apps vs. Linvuu',
  comparacaoColunas: ['In practice', 'Game apps', 'Linvuu'],
  comparacaoLinhas: [
    { ponto: 'Sentence logic', outros: 'Guessing patterns on loose tiles.', linvuu: 'Direct structural comparison with English.' },
    { ponto: 'Pronunciation', outros: 'Isolated clips without guidance.', linvuu: 'Sound cues and audio on every sentence.' },
    { ponto: 'Common traps', outros: 'Red error sound without saying why.', linvuu: 'Shows the native habit and the fix.' },
    { ponto: 'Retention', outros: 'Hearts, XP points, daily discipline scores.', linvuu: 'Smart spaced repetition right before recall fades.' },
  ],
  autoriaTitulo: 'Written by teachers, not engagement feeds.',
  autoriaLead: 'Courses authored by Felipe and Luiza Nascimento Rosa — mathematicians and language educators.',
  autoria: [
    { t: 'St. Petersburg Olympiad', d: 'First-degree diploma at SPbGU’s III International Olympiad (2022) and invited speaker at TRKI/TORFL prep.' },
    { t: 'Broadcast translation', d: 'Russian translator for TV Globo’s 2022 coverage and active language teaching since 2018.' },
    { t: 'Verified platform reviews', d: 'Only learners who complete the free lessons can review Linvuu — first-party ratings, no borrowed scores.' },
  ],
  autoriaLink: 'Meet the authors',
  planosTitulo: 'One membership, every language.',
  planosLead: 'Try the first 2 lessons of any course free. Every plan includes a 7-day full refund.',
  planosNotas: [
    'Sentence audio uses neural synthesis tuned for clarity and steady pacing across the catalog.',
  ],
};

export const vitrineDo = (codigo: string): Vitrine => (codigo === 'pt-BR' ? HOME_BR : HOME_EN);
