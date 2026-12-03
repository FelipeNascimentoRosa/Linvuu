// Página pública da revisão espaçada (/revisao, só no .com.br): o que é, como funciona, o método e a privacidade.
// Os números não são escritos aqui: frases e unidades vêm de /api/gramatica/baralhos (dos próprios baralhos), a cota de
// novas vem de NOVAS_POR_DIA e os intervalos são calculados pelo motor no momento em que a página abre.
import { NOVAS_POR_DIA } from './frases/baralhoModelo.ts';

export const REVISAO_PUBLICA = {
  caminho: '/revisao',
  titulo: 'Revisão espaçada das frases de ouro',
  // 03/12/2026: «repetição espaçada» é o termo que se busca; o h1 e a página seguem com «revisão» (o botão e o e2e).
  seoTitulo: 'Repetição espaçada com FSRS: frases dos livros',
  descricao: `Repetição espaçada das frases de ouro dos livros Linvuu: o FSRS marca o dia certo de cada revisão, ${NOVAS_POR_DIA} frases novas por dia, com áudio e sem cadastro.`,
  lead: 'As frases prontas dos livros Linvuu voltam para você no dia em que a chance prevista de lembrar cai para 90%. No seu ritmo, sem cadastro.',
  passos: [
    'Você vê a frase no idioma que está estudando e tenta lembrar o que ela quer dizer.',
    '«Mostrar tradução» revela a frase em português e toca o áudio. «Ver a regra» abre o resumo da regra e leva ao guia de gramática do capítulo.',
    'Você diz como foi: De novo, Difícil, Bom ou Fácil. Cada botão mostra quando a frase volta.',
    '«De novo» devolve a frase ao fim da sessão de hoje, para mais uma tentativa.',
  ],
  novasPorDia: NOVAS_POR_DIA,
  cota: (n: number) => `Até ${n} frases novas por dia, intercaladas com as revisões: uma nova a cada três frases revistas. Recarregar a página não abre mais novas no mesmo dia.`,
  metodo: [
    'O agendamento usa o FSRS (Free Spaced Repetition Scheduler), um algoritmo aberto de repetição espaçada, pela biblioteca ts-fsrs (licença MIT).',
    'A meta é lembrar 90% das frases no dia da revisão. Quem acerta vê a frase cada vez mais espaçada; quem erra volta a vê-la logo. O intervalo máximo é de um ano.',
    'Os intervalos variam alguns dias de propósito, para que as frases estudadas juntas não vençam todas no mesmo dia. O número que aparece no botão é exatamente o dia em que a frase volta.',
  ],
  intervalosTitulo: 'Se você estudasse uma frase nova agora',
  intervalosNota: 'Calculado agora pelo mesmo motor do baralho. Depois de cada acerto, o intervalo cresce.',
  privacidade: [
    'O seu progresso fica só neste navegador (armazenamento local). Não enviamos as frases nem as suas respostas para servidor nenhum, e nada sincroniza entre aparelhos.',
    'Se você entrar na sua conta neste aparelho, o progresso de visitante passa para a sua conta, ainda neste aparelho.',
    'Se você aceitar os cookies de medição, contamos eventos de uso (sessão começada, nota dada), sem o texto das frases.',
  ],
  semJs: 'O treino roda no navegador e precisa de JavaScript ligado. Sem ele, os guias de gramática mostram as mesmas frases para ler.',
  idiomasTitulo: 'Escolha o baralho',
  idiomaLinha: (cartoes: number, unidades: number) => `${cartoes} frases de ${unidades} capítulos`,
  total: (cartoes: number, idiomas: number) => `${cartoes} frases em ${idiomas} idiomas, tiradas dos guias de gramática.`,
  treinar: 'Treinar',
  guias: 'Ver os guias',
  carregando: 'Carregando os baralhos…',
  indisponivel: 'Não foi possível carregar os baralhos agora. Tente de novo em instantes.',
} as const;
