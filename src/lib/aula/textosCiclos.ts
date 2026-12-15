/** Textos do player em ciclos. Cada língua do site tem a sua redação (não é tradução uma da outra: «Lei do .com»). */
import { LOCALE } from '../../i18n';

type Chaves = {
  etapa: (n: number, total: number) => string;
  etapas: string;
  voltar: string; continuar: string; concluir: string; concluida: string;
  abertura: string; hoje: string; semObjetivo: (min: number) => string; aquecimento: string; aquecimentoSub: (n: number) => string; aquecimentoRev: string; comecar: string;
  escute: string; escuteSub: string; cartoes: (a: number, b: number, total: number) => string;
  revelar: string; esconder: string; lembrei: string; rever: string; comoFoi: string; cartaoNovo: string;
  passo: (n: number, de: number) => string; contraste: string; apoio: string;
  pratique: string; ciclo: (n: number, de: number) => string; serie: (n: number, de: number) => string; fala: string; falaSub: string; termine: string;
  respiro: string; respiroTexto: (n: number, de: number) => string; seguirSerie: string;
  suaVez: string;
  fecho: string; fechoSub: string; acertos: (a: number, t: number) => string; praticados: (n: number) => string; palavrasRegras: string;
  proxRev: string; revData: (d: string) => string; revPendente: (n: number, d: string) => string; revFalha: string; revSemArmazem: string; irRevisao: string;
  proxSessao: (n: number) => string; aula2: string; livro: (nome: string) => string; livroSub: string; tarefa: string; semConta: string;
  progressoLabel: string;
  ouvirPedido: string; pararAudio: string; acertou: string; tenteDeNovo: string;
  conferirNova: string; fraseConstruida: string; semSomDica: string;
  // Fase 2 — transição da abertura para a cena, escuta ativa, regra sob demanda e prática
  faseAbertura: string; faseCena: string; faseEscuta: string; faseRegra: string; fasePratica: string; faseFala: string; faseFecho: string;
  irParaCena: string; ponteParaCena: (frase: string) => string;
  falaDe: (n: number, total: number) => string;
  ouvirFala: string; ouvirDeNovo: string; ouvirCenaInteira: string; tocandoCena: (n: number, total: number) => string;
  verTraducao: string; esconderTraducao: string; falaAnterior: string; proximaFala: string;
  verDialogoInteiro: string; modoGuiado: string; fraseDaAbertura: string;
  treinarVozOpcional: string; dialogoSemAudioDica: string; irParaPalavras: string;
  palavraDe: (n: number, total: number) => string; palavraAnterior: string; proximaPalavra: string;
  ouvirPalavra: string; verTodasPalavras: (n: number) => string; voltarUmaPorVez: string;
  palavrasMarcadas: (n: number, total: number) => string;
  verExemplosRegra: string; consultarRegra: string; irPrimeiroExercicio: string; irParaPratica: string;
  audioIndisponivel: string; semAudioSeguir: string;
};

const PT: Chaves = {
  etapa: (n, t) => `Etapa ${n} de ${t}`, etapas: 'Etapas da sessão',
  voltar: 'Voltar', continuar: 'Continuar', concluir: 'Concluir sessão', concluida: 'Sessão concluída',
  abertura: 'O plano de hoje', hoje: 'Hoje', semObjetivo: (m) => `Uma sessão de ${m} minutos, em etapas curtas: escutar, entender o contraste com o português e praticar.`,
  aquecimento: 'Aquecimento', aquecimentoSub: (n) => `${n} ${n === 1 ? 'item' : 'itens'} de revisões que já venceram. Não altera a sua agenda.`, aquecimentoRev: 'Fazer a revisão completa', comecar: 'Começar a escuta',
  escute: 'Escute primeiro', escuteSub: 'Ouça, tente lembrar o significado e só então revele. Dizer em voz alta ajuda.', cartoes: (a, b, t) => `Palavras ${a} a ${b} de ${t}`,
  revelar: 'Mostrar o significado', esconder: 'Esconder o significado', lembrei: 'Lembrei', rever: 'Preciso rever', comoFoi: 'Como foi?', cartaoNovo: 'Palavra',
  passo: (n, d) => `Passo ${n} de ${d}`, contraste: 'Comparado ao português', apoio: 'Veja em frases',
  pratique: 'Pratique agora', ciclo: (n, d) => `Ciclo ${n} de ${d}`, serie: (n, d) => `Série ${n} de ${d}`, fala: 'Fale e confira', falaSub: 'Diga em voz alta, compare com a resposta-modelo e diga como foi.', termine: 'Termine estes exercícios para continuar.',
  respiro: 'Respire um instante', respiroTexto: (n, d) => `Série ${n} de ${d} concluída. Olhe para longe, beba água e volte quando quiser.`, seguirSerie: 'Começar a próxima série',
  suaVez: 'Sua vez',
  fecho: 'O que você já consegue dizer hoje', fechoSub: 'Palavras e regras desta sessão.', acertos: (a, t) => `${a} de ${t} exercícios certos`, praticados: (n) => `${n} itens praticados`, palavrasRegras: 'Palavras e regras desta sessão',
  proxRev: 'Próxima revisão', revData: (d) => `Volta em ${d}.`, revPendente: (n, d) => `${n} ${n === 1 ? 'item para rever' : 'itens para rever'} na Revisão, hoje. Depois de corrigir, a primeira volta é em ${d}.`, revFalha: 'Não foi possível agendar a revisão neste aparelho. A sessão está salva.', revSemArmazem: 'Faça login para sincronizar a revisão entre aparelhos.', irRevisao: 'Abrir a Revisão',
  proxSessao: (n) => `Ir para a sessão ${n}`, aula2: 'Ir para a Aula 2 (grátis)', livro: (nome) => `Ler os 2 capítulos grátis do livro de ${nome}`, livroSub: 'A mesma matéria, em livro, com áudio.', tarefa: 'Para fazer fora daqui', semConta: 'Seu progresso fica salvo neste aparelho.',
  progressoLabel: 'Progresso da sessão',
  ouvirPedido: 'Ouvir o pedido', pararAudio: 'Parar', acertou: 'Acertou!', tenteDeNovo: 'Quase lá.',
  conferirNova: 'Conferir a nova frase', fraseConstruida: 'Frase que você construiu', semSomDica: 'Em silêncio? Escolha direto abaixo.',
  faseAbertura: 'Abertura', faseCena: 'Cena real', faseEscuta: 'Escuta ativa', faseRegra: 'Como funciona', fasePratica: 'Prática', faseFala: 'Sua vez', faseFecho: 'Fechamento',
  irParaCena: 'Ouvir a cena no café', ponteParaCena: (f) => `Agora ouça «${f}» dentro da conversa real no café.`,
  falaDe: (n, t) => `Fala ${n} de ${t}`,
  ouvirFala: 'Ouvir esta fala', ouvirDeNovo: 'Ouvir de novo', ouvirCenaInteira: 'Ouvir a cena inteira', tocandoCena: (n, t) => `Ouvindo fala ${n} de ${t}`,
  verTraducao: 'Mostrar tradução', esconderTraducao: 'Esconder tradução', falaAnterior: 'Fala anterior', proximaFala: 'Próxima fala',
  verDialogoInteiro: 'Ver diálogo inteiro', modoGuiado: 'Uma fala por vez', fraseDaAbertura: 'Você acabou de montar esta frase na abertura.',
  treinarVozOpcional: 'Treinar em voz alta (opcional)', dialogoSemAudioDica: 'Sem fones? Leia a fala, tente entender e só depois abra a tradução.', irParaPalavras: 'Ir para as palavras-chave',
  palavraDe: (n, t) => `Palavra ${n} de ${t}`, palavraAnterior: 'Palavra anterior', proximaPalavra: 'Próxima palavra',
  ouvirPalavra: 'Ouvir palavra', verTodasPalavras: (n) => `Ver todas as ${n} palavras`, voltarUmaPorVez: 'Estudar uma por vez',
  palavrasMarcadas: (n, t) => `${n} de ${t} avaliadas`,
  verExemplosRegra: 'Ver exemplos reais desta regra', consultarRegra: 'Consultar a regra e exemplos', irPrimeiroExercicio: 'Ir para o 1º exercício', irParaPratica: 'Praticar agora',
  audioIndisponivel: 'Áudio indisponível — tente de novo ou siga em silêncio.', semAudioSeguir: 'Sem áudio? Leia a frase e tente responder mesmo assim.',
};

const EN: Chaves = {
  etapa: (n, t) => `Step ${n} of ${t}`, etapas: 'Session steps',
  voltar: 'Back', continuar: 'Continue', concluir: 'Finish session', concluida: 'Session finished',
  abertura: 'Today’s plan', hoje: 'Today', semObjetivo: (m) => `A ${m}-minute session in short steps: listen, see how it differs from English, then practise.`,
  aquecimento: 'Warm-up', aquecimentoSub: (n) => `${n} ${n === 1 ? 'item' : 'items'} from reviews that are due. It does not change your schedule.`, aquecimentoRev: 'Do the full review', comecar: 'Start listening',
  escute: 'Listen first', escuteSub: 'Listen, try to recall the meaning, then reveal it. Say it out loud.', cartoes: (a, b, t) => `Words ${a} to ${b} of ${t}`,
  revelar: 'Show the meaning', esconder: 'Hide the meaning', lembrei: 'I knew it', rever: 'I need to review', comoFoi: 'How did it go?', cartaoNovo: 'Word',
  passo: (n, d) => `Step ${n} of ${d}`, contraste: 'Compared with English', apoio: 'See it in sentences',
  pratique: 'Practise now', ciclo: (n, d) => `Round ${n} of ${d}`, serie: (n, d) => `Set ${n} of ${d}`, fala: 'Speak and check', falaSub: 'Say it out loud, compare it with the model answer and say how it went.', termine: 'Finish these exercises to continue.',
  respiro: 'Take a breath', respiroTexto: (n, d) => `Set ${n} of ${d} done. Look away from the screen, have some water, and come back when you are ready.`, seguirSerie: 'Start the next set',
  suaVez: 'Your turn',
  fecho: 'What you can already say today', fechoSub: 'Words and rules from this session.', acertos: (a, t) => `${a} of ${t} exercises right`, praticados: (n) => `${n} items practised`, palavrasRegras: 'Words and rules from this session',
  proxRev: 'Next review', revData: (d) => `Comes back on ${d}.`, revPendente: (n, d) => `${n} ${n === 1 ? 'item' : 'items'} to review in Review, today. Once corrected, the first return is on ${d}.`, revFalha: 'Could not schedule the review on this device. Your session is saved.', revSemArmazem: 'Sign in to sync your review across devices.', irRevisao: 'Open Review',
  proxSessao: (n) => `Go to session ${n}`, aula2: 'Go to Lesson 2 (free)', livro: (nome) => `Read the 2 free chapters of the ${nome} book`, livroSub: 'The same material, in book form, with audio.', tarefa: 'To do away from the screen', semConta: 'Your progress is saved on this device.',
  progressoLabel: 'Session progress',
  ouvirPedido: 'Listen to the phrase', pararAudio: 'Stop', acertou: 'You got it!', tenteDeNovo: 'Try again.',
  conferirNova: 'Check your new sentence', fraseConstruida: 'Sentence you built', semSomDica: 'Studying silently? Pick directly below.',
  faseAbertura: 'Opening', faseCena: 'Real scene', faseEscuta: 'Active listening', faseRegra: 'How it works', fasePratica: 'Practice', faseFala: 'Your turn', faseFecho: 'Wrap-up',
  irParaCena: 'Hear the café scene', ponteParaCena: (f) => `Now hear «${f}» inside a real Brazilian café conversation.`,
  falaDe: (n, t) => `Line ${n} of ${t}`,
  ouvirFala: 'Listen to this line', ouvirDeNovo: 'Listen again', ouvirCenaInteira: 'Play full scene', tocandoCena: (n, t) => `Playing line ${n} of ${t}`,
  verTraducao: 'Show translation', esconderTraducao: 'Hide translation', falaAnterior: 'Previous line', proximaFala: 'Next line',
  verDialogoInteiro: 'View full dialogue', modoGuiado: 'One line at a time', fraseDaAbertura: 'You just built this phrase in the opening.',
  treinarVozOpcional: 'Practise out loud (optional)', dialogoSemAudioDica: 'Studying silently? Read the line first, then check the translation.', irParaPalavras: 'Practise key words',
  palavraDe: (n, t) => `Word ${n} of ${t}`, palavraAnterior: 'Previous word', proximaPalavra: 'Next word',
  ouvirPalavra: 'Listen to word', verTodasPalavras: (n) => `View all ${n} words`, voltarUmaPorVez: 'One word at a time',
  palavrasMarcadas: (n, t) => `${n} of ${t} rated`,
  verExemplosRegra: 'See real examples of this rule', consultarRegra: 'Check rule & examples', irPrimeiroExercicio: 'Start first exercise', irParaPratica: 'Practise now',
  audioIndisponivel: 'Audio unavailable — try again or continue silently.', semAudioSeguir: 'Studying silently? Read the prompt and try answering anyway.',
};

export const textosCiclos = (): Chaves => (LOCALE.codigo === 'en' ? EN : PT);
export const localeData = (): string => (LOCALE.codigo === 'en' ? 'en-US' : 'pt-BR');
export const dataLonga = (iso: string): string => new Date(iso).toLocaleDateString(localeData(), { weekday: 'long', day: 'numeric', month: 'long' });
