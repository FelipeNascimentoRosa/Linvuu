// Página «Aulas de russo online com professores» (/russo-online): uma só fonte para a tela, o <head> e o HTML do servidor.
// Só entra aqui o que tem documento: diploma e certificados de russo da Universidade Estatal de São Petersburgo e o perfil
// público do LinkedIn (só o que diz respeito ao russo; nunca citar outra escola ou instituto). A oferta semanal vale somente no Brasil.
import { whatsappUrl } from './contato.ts';
import { SPOTIFY_PERFIL } from './social.ts';

export type TextoAulasRusso = {
  titulo: string;
  descricao: string;
  lead: string;
  oferta?: { preco: string; inclui: string; livro: string };
  /** Para quem as aulas servem: público real, sem promessa que a página não cumpre. */
  paraQuemTitulo: string;
  paraQuem: string[];
  /** Perguntas frequentes: cada resposta é um facto verificável do produto (curso, formato, agenda). */
  faqTitulo: string;
  faq: { p: string; r: string }[];
  quemTitulo: string;
  credenciais: string[];
  /** Relatos reais de alunos, textos exatamente como publicados na Udemy. Só em português (idioma original). */
  relatosTitulo?: string;
  relatosFonte?: string;
  relatos?: { nome: string; texto: string }[];
  playlistTitulo: string;
  playlist: string;
  playlistBotao: string;
  playlistUrl: string;
  comoTitulo: string;
  como: string[];
  testeTitulo: string;
  teste: string;
  testeLink: string;
  ctaTitulo: string;
  cta: string;
  ctaBotao: string;
  ctaMensagem: string;
  ctaAlternativa: string;
};

export const AULAS_RUSSO: Record<'pt-BR' | 'en', TextoAulasRusso> = {
  'pt-BR': {
    titulo: 'Aulas de russo online com Felipe Rosa',
    descricao: 'Aprenda russo em português com Felipe Nascimento Rosa. Uma aula ao vivo por semana por R$ 250 por mês, com livro completo da Linvuu e sem taxa de matrícula.',
    lead: 'Uma aula ao vivo por semana, por videochamada. Você pratica a conversa, recebe correções de pronúncia e aprende a montar suas próprias frases em russo.',
    oferta: {
      preco: 'R$ 250 por mês',
      inclui: 'Livro completo incluído · Sem taxa de matrícula',
      livro: 'Gramática russa A1–A2, de Felipe Nascimento Rosa e Luiza Nascimento Rosa',
    },
    paraQuemTitulo: 'Para quem são as aulas',
    paraQuem: [
      'Quem começa do zero: o alfabeto cirílico é a primeira coisa que o curso ensina, e a aula segue a mesma ordem: você não precisa chegar sabendo nada.',
      'Quem já lê russo e trava na hora de falar: a aula é o lugar da fala, com alguém corrigindo na hora.',
      'Quem se prepara para o TRKI, a prova de proficiência em russo, do B2 ao C2.',
      'Quem ouviu russo em casa a vida inteira e nunca estudou a gramática: os casos e os verbos de movimento, finalmente em ordem.',
    ],
    faqTitulo: 'Perguntas frequentes',
    faq: [
      { p: 'Preciso saber o alfabeto cirílico antes da primeira aula?', r: 'Não. O alfabeto é a primeira aula do curso de russo da Linvuu, com áudio em cada letra, e as aulas seguem a mesma sequência.' },
      { p: 'Como os horários são combinados?', r: 'Envie ao Felipe os dias e horários em que você pode estudar e seu fuso horário. Ele confirma a disponibilidade pelo WhatsApp.' },
      { p: 'O que eu estudo entre as aulas?', r: 'O curso de russo da Linvuu: 78 aulas e 312 sessões, gramática explicada passo a passo, áudio em cada frase e exercícios com correção. As duas primeiras aulas são grátis, sem cartão.' },
      { p: 'A aula é a mesma coisa que o curso?', r: 'Não. O curso é o que você estuda sozinho, com áudio e exercícios. A aula é ao vivo, por videochamada, e trabalha o que você estudou: pronúncia, conversa e as dúvidas que só um professor resolve.' },
      { p: 'Onde as aulas acontecem?', r: 'Online, por videochamada, de onde você estiver. Não há sala nem deslocamento: basta uma conexão e onde anotar.' },
    ],
    quemTitulo: 'Conheça Felipe Nascimento Rosa',
    credenciais: [
      'Vencedor (diploma de 1º grau) da III Olimpíada Internacional Online de Russo como Língua Estrangeira da Universidade Estatal de São Petersburgo (SPbGU), em 25/11/2022.',
      'Participou da série de master classes «Preparação para o TRKI, de B2 a C2» (24 horas) do Centro de Testes de Língua da SPbGU, em junho de 2021.',
      'Apresentou a palestra «Preparação para o TRKI (TORFL) usando plataforma EAD» no seminário on-line da SPbGU, em 26/06/2021.',
    ],
    relatosTitulo: 'O que alunos dizem sobre o curso de russo na Udemy',
    relatosFonte: 'Avaliações de 5 estrelas do curso «Russo para Brasileiros: do Zero ao A2» na Udemy (nota média 4,74, 72 avaliações, em 07/11/2026). Textos exatamente como publicados; nomes abreviados.',
    relatos: [
      { nome: 'Lucas L.', texto: 'Os professores são extremamente didáticos e os vídeos apresentam uma ótima qualidade de imagem e áudio' },
      { nome: 'Paulo Henrique S.', texto: 'O curso tem sido sensacional, eu estou gostando muito das explicações. Vocês estão de parabéns!' },
      { nome: 'Ana Maria L.', texto: 'O curso é bem completo, os professores são bem atenciosos e me enviaram o material das aulas por whatsapp.' },
      { nome: 'Naelson P.', texto: 'Bem completo e professores simpáticos!' },
      { nome: 'Herica M.', texto: 'Curso excelente e com valor acessível. Recomendo!' },
      { nome: 'Priscila Z.', texto: 'Melhores professores, didática e método que realmente funcionam! Indico demais.' },
      { nome: 'Paola Renata O.', texto: 'excelente material, com professores capacitados que realmente te ensinam russo. muito obrigada!' },
    ],
    playlistTitulo: 'Ouça russo enquanto estuda',
    playlist: 'A Linvuu tem 21 playlists públicas no Spotify: 7 idiomas, cada um em 3 níveis. As de russo vão do iniciante ao avançado, para você ouvir no ritmo em que está.',
    playlistBotao: 'Ver as playlists no Spotify',
    playlistUrl: SPOTIFY_PERFIL,
    comoTitulo: 'Como funcionam as aulas',
    como: [
      'Você conta o seu nível e o seu objetivo: uma viagem, o trabalho, uma prova, a família.',
      'Combinamos a agenda no seu fuso horário e nos encontramos por videochamada.',
      'Entre as aulas você continua no curso de russo da Linvuu, e a aula seguinte começa onde a anterior parou.',
    ],
    testeTitulo: 'Quer conhecer o curso antes de conversar?',
    teste: 'Faça as duas primeiras aulas do curso por conta própria, grátis e sem cartão. Essa opção é para estudo independente.',
    testeLink: 'Conhecer o curso de russo',
    ctaTitulo: 'Vamos combinar sua aula?',
    cta: 'Diga o que já consegue fazer em russo, o que gostaria de praticar e em quais dias e horários pode estudar. Inclua seu fuso horário.',
    ctaBotao: 'Ver horários no WhatsApp',
    ctaMensagem: 'Olá, Felipe! Tenho interesse na aula semanal de russo por R$ 250 por mês, com o livro incluído. Quais horários estão disponíveis?',
    ctaAlternativa: 'Prefere e-mail? Veja os canais de contato.',
  },
  en: {
    titulo: 'Online Russian lessons taught in Portuguese',
    descricao: 'Private Russian lessons by video call are taught in Portuguese. For explanations in English, explore the separate Linvuu self-study course with audio.',
    lead: 'Private lessons are taught in Portuguese. Practise speaking Russian by video call and get pronunciation feedback as you speak. Start with the Cyrillic alphabet or work towards a specific goal, from travel conversations to the TORFL exam.',
    paraQuemTitulo: 'Who the classes are for',
    paraQuem: [
      'Complete beginners: the Cyrillic alphabet is the first thing the course teaches, and the classes follow the same order, so nothing is expected of you on day one.',
      'Learners who can read Russian but freeze the moment they have to speak: the class is where the speaking happens, with someone correcting it on the spot.',
      'Anyone preparing for TORFL (TRKI), the Russian proficiency exam, at levels B2 to C2.',
      'Heritage speakers who heard Russian at home all their lives and never studied the grammar: the cases and the verbs of motion, finally in order.',
    ],
    faqTitulo: 'Common questions',
    faq: [
      { p: 'Do I need to know the Cyrillic alphabet before the first class?', r: 'No. The alphabet is the first lesson of the Linvuu Russian course, with audio for every letter, and the classes follow the same sequence.' },
      { p: 'How are class times arranged?', r: 'Directly with us: you tell us your time zone and the days that work, and we agree on a schedule. Times and prices are not fixed on this page because they depend on how often you want classes.' },
      { p: 'What do I study between classes?', r: 'The Linvuu Russian course: 78 lessons and 312 sessions, grammar explained step by step, audio in every phrase and exercises with correction. The first two lessons are free, and no card is needed to open them.' },
      { p: 'Is a class the same thing as the course?', r: 'No. The course is what you study on your own, with audio and exercises. The class is live, by video call, and works on what you studied: pronunciation, conversation and the questions only a teacher can answer.' },
      { p: 'Where do the classes happen?', r: 'Online, by video call, from wherever you are. No classroom, no travel: you need a connection and something to take notes on.' },
    ],
    quemTitulo: 'Meet Felipe Rosa',
    credenciais: [
      'Felipe Rosa: winner (1st-degree diploma) of the 3rd SPbU International Online Olympiad in Russian as a Foreign Language, St Petersburg State University, 25 November 2022.',
      'Felipe Rosa: took part in the SPbU workshop series «Preparing for TORFL, B2 to C2» (24 hours), St Petersburg University Language Testing Centre, June 2021.',
      'Felipe Rosa: gave the talk «Preparing for TORFL using a distance-learning platform» at the SPbU online seminar, 26 June 2021.',
    ],
    relatosTitulo: 'What students say about the Russian course on Udemy',
    relatosFonte: 'Five-star reviews of the Udemy course «Russo para Brasileiros: do Zero ao A2» (average 4.74 from 72 reviews, as of 7 November 2026), written in Portuguese and translated here; names shortened.',
    relatos: [
      { nome: 'Lucas L.', texto: 'The teachers explain things extremely clearly, and the videos have great image and sound quality.' },
      { nome: 'Paulo Henrique S.', texto: 'The course has been amazing, I am really enjoying the explanations. Well done!' },
      { nome: 'Ana Maria L.', texto: 'The course is very complete, the teachers are very attentive and sent me the class materials on WhatsApp.' },
      { nome: 'Naelson P.', texto: 'Very complete, and friendly teachers!' },
      { nome: 'Herica M.', texto: 'Excellent course at an affordable price. I recommend it!' },
      { nome: 'Priscila Z.', texto: 'The best teachers, teaching and a method that really work! I highly recommend it.' },
      { nome: 'Paola Renata O.', texto: 'Excellent material, with qualified teachers who really teach you Russian. Thank you so much!' },
    ],
    playlistTitulo: 'Listen to Russian while you study',
    playlist: 'Linvuu has 21 public playlists on Spotify: 7 languages, each in 3 levels. The Russian ones run from beginner to advanced, so you can listen at the level you are at.',
    playlistBotao: 'See the playlists on Spotify',
    playlistUrl: SPOTIFY_PERFIL,
    comoTitulo: 'How the classes work',
    como: [
      'You tell us your level and what you need Russian for: a trip, work, an exam, family.',
      'We agree on a schedule in your time zone and meet by video call.',
      'Between classes you keep going in the Linvuu Russian course, so the next class starts where the last one stopped.',
    ],
    testeTitulo: 'Want to try the self-paced course first?',
    teste: 'Try the first two lessons of the self-paced course for free, no card required. Contact the teacher to discuss times and prices for live classes.',
    testeLink: 'Explore the Russian course',
    ctaTitulo: 'When would you like to study?',
    cta: 'Tell us what you can already do in Russian, what you want to practise and when you’re available. Include your time zone.',
    ctaBotao: 'Ask about times and prices on WhatsApp',
    ctaMensagem: 'Hello! I’m interested in live Russian lessons with Linvuu. What times and prices are available for my level?',
    ctaAlternativa: 'Prefer email? See our contact options.',
  },
};

export const whatsappAulasRusso = (cod: 'pt-BR' | 'en') => whatsappUrl(AULAS_RUSSO[cod].ctaMensagem);
