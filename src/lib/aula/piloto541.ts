/** Dados da abertura interativa 5.4.1 (Aula 1, Sessão 1): situação real, escolha com distratores pedagógicos,
 *  som verificado (MP3 público conferido) e transferência para nova frase em todos os cursos. */
export interface PilotoAbertura {
  situacao: string;
  objetivo: string;
  frase: string;
  resposta: string;
  fraseCompleta: string;
  audioPrincipal: string;
  opcoes: readonly string[];
  erros: Record<string, string>;
  regra: string;
  varie: string;
  modelo: string;
  audioModelo?: string;
}

export const PILOTOS_541: Record<string, PilotoAbertura> = {
  'en:pt': {
    situacao: 'Você entrou numa cafeteria.',
    objetivo: 'Como pede um suco de maçã?',
    frase: '_ juice, please.',
    resposta: 'Apple',
    fraseCompleta: 'Apple juice, please.',
    audioPrincipal: 'Apple juice, please.',
    opcoes: ['Apple', 'Orange', 'Water'],
    erros: {
      Orange: 'Orange é laranja. Para suco de maçã, use Apple.',
      Water: 'Water é água (não leva juice). Para suco de maçã, use Apple.',
    },
    regra: 'Apple = maçã. Em inglês, o sabor vem antes de juice (suco).',
    varie: 'E se fosse água? Troque Apple juice por Water.',
    modelo: 'Water, please.',
    audioModelo: 'Water, please.',
  },
  'es:pt': {
    situacao: 'Você entrou num café de manhã.',
    objetivo: 'Como cumprimenta e pede um café?',
    frase: '_ días. Un café, por favor.',
    resposta: 'Buenos',
    fraseCompleta: 'Buenos días. Un café, por favor.',
    audioPrincipal: 'Buenos días. Un café, por favor.',
    opcoes: ['Buenos', 'Buenas', 'Gracias'],
    erros: {
      Buenas: 'Em espanhol, día é masculino (el día), então pede Buenos.',
      Gracias: 'Gracias significa obrigado(a), não bom dia.',
    },
    regra: 'Día é masculino em espanhol: por isso dizemos Buenos días.',
    varie: 'E se fosse à tarde? Troque por buenas tardes.',
    modelo: 'buenas tardes',
    audioModelo: 'buenas tardes',
  },
  'fr:pt': {
    situacao: 'Você encontrou um amigo de manhã.',
    objetivo: 'Como diz bom dia para o Lucas?',
    frase: '_, Lucas !',
    resposta: 'Bonjour',
    fraseCompleta: 'Bonjour, Lucas !',
    audioPrincipal: 'Bonjour, Lucas !',
    opcoes: ['Bonjour', 'Bonsoir', 'Merci'],
    erros: {
      Bonsoir: 'Bonsoir é boa noite (ao chegar). De manhã, use Bonjour.',
      Merci: 'Merci significa obrigado(a), não bom dia.',
    },
    regra: 'Bonjour vale para bom dia e boa tarde até o fim do dia.',
    varie: 'E se você chegasse à noite? Troque por bonsoir.',
    modelo: 'bonsoir',
    audioModelo: 'bonsoir',
  },
  'it:pt': {
    situacao: 'Você encontrou o Marco na rua.',
    objetivo: 'Como pergunta «Como você está?»?',
    frase: 'Ciao, Marco! _ stai?',
    resposta: 'Come',
    fraseCompleta: 'Ciao, Marco! Come stai?',
    audioPrincipal: 'Ciao, Marco! Come stai?',
    opcoes: ['Come', 'Bene', 'Grazie'],
    erros: {
      Bene: 'Bene significa bem (a resposta). Para perguntar «como», use Come.',
      Grazie: 'Grazie significa obrigado(a), não «como».',
    },
    regra: 'Come stai? = Como você está? (informal, com amigos).',
    varie: 'E para dizer «bom dia» de forma geral? Use buongiorno.',
    modelo: 'buongiorno',
    audioModelo: 'buongiorno',
  },
  'de:pt': {
    situacao: 'Você está lendo um cardápio em alemão.',
    objetivo: 'Qual palavra significa «chá»?',
    frase: 'Ich trinke _.',
    resposta: 'Tee',
    fraseCompleta: 'Tee',
    audioPrincipal: 'Tee',
    opcoes: ['Tee', 'Kino', 'Taxi'],
    erros: {
      Kino: 'Kino significa cinema. Para chá, use Tee.',
      Taxi: 'Taxi significa táxi. Para chá, use Tee.',
    },
    regra: 'Tee = chá. Em alemão, todo substantivo começa com letra maiúscula.',
    varie: 'E se você fosse ao cinema? Use Kino.',
    modelo: 'Kino',
    audioModelo: 'Kino',
  },
  'ru:pt': {
    situacao: 'Primeiras letras do alfabeto cirílico.',
    objetivo: 'Qual palavra russa significa «gato»?',
    frase: 'Это _.',
    resposta: 'кот',
    fraseCompleta: 'кот',
    audioPrincipal: 'кот',
    opcoes: ['кот', 'кто', 'как'],
    erros: {
      кто: 'кто (kto) significa «quem». «Gato» tem o о no meio: кот.',
      как: 'как (kak) significa «como». «Gato» termina em т: кот.',
    },
    regra: 'к + о + т = кот (kot). Quatro letras quase iguais ao português.',
    varie: 'E para perguntar «quem»? Troque a ordem: кто.',
    modelo: 'кто',
    audioModelo: 'кто',
  },
  'br:en': {
    situacao: 'You walk into a Brazilian café at 9 AM.',
    objetivo: 'How do you greet João?',
    frase: '_!',
    resposta: 'Bom dia',
    fraseCompleta: 'Bom dia!',
    audioPrincipal: 'Bom dia!',
    opcoes: ['Bom dia', 'Boa tarde', 'Boa noite'],
    erros: {
      'Boa tarde': 'Boa tarde is for the afternoon (after noon). At 9 AM, use Bom dia.',
      'Boa noite': 'Boa noite is for evening or night. In the morning, use Bom dia.',
    },
    regra: 'Bom dia literally wishes a good day — used all morning until noon.',
    varie: 'What if it’s 3 PM? Replace dia with tarde.',
    modelo: 'Boa tarde',
    audioModelo: 'boa tarde',
  },
  'es:en': {
    situacao: 'You walk into a café in the morning.',
    objetivo: 'How do you greet and order a coffee?',
    frase: '_ días. Un café, por favor.',
    resposta: 'Buenos',
    fraseCompleta: 'Buenos días. Un café, por favor.',
    audioPrincipal: 'Buenos días. Un café, por favor.',
    opcoes: ['Buenos', 'Buenas', 'Gracias'],
    erros: {
      Buenas: 'Día is masculine in Spanish (el día), so use Buenos.',
      Gracias: 'Gracias means thank you, not good morning.',
    },
    regra: 'Día is masculine in Spanish, so mornings start with Buenos días.',
    varie: 'What if it is afternoon? Switch to buenas tardes.',
    modelo: 'buenas tardes',
    audioModelo: 'buenas tardes',
  },
  'fr:en': {
    situacao: 'You meet a friend in the morning.',
    objetivo: 'How do you say good morning to Lucas?',
    frase: '_, Lucas !',
    resposta: 'Bonjour',
    fraseCompleta: 'Bonjour, Lucas !',
    audioPrincipal: 'Bonjour, Lucas !',
    opcoes: ['Bonjour', 'Bonsoir', 'Merci'],
    erros: {
      Bonsoir: 'Bonsoir is good evening (upon arrival). In the morning, use Bonjour.',
      Merci: 'Merci means thank you, not good morning.',
    },
    regra: 'Bonjour works for hello and good morning throughout the day.',
    varie: 'What if you arrive in the evening? Switch to bonsoir.',
    modelo: 'bonsoir',
    audioModelo: 'bonsoir',
  },
  'it:en': {
    situacao: 'You meet Marco on the street.',
    objetivo: 'How do you ask “How are you?”?',
    frase: 'Ciao, Marco! _ stai?',
    resposta: 'Come',
    fraseCompleta: 'Ciao, Marco! Come stai?',
    audioPrincipal: 'Ciao, Marco! Come stai?',
    opcoes: ['Come', 'Bene', 'Grazie'],
    erros: {
      Bene: 'Bene means well (the answer). To ask “how”, use Come.',
      Grazie: 'Grazie means thank you, not “how”.',
    },
    regra: 'Come stai? = How are you? (informal, with friends).',
    varie: 'How do you say “good morning” in general? Use buongiorno.',
    modelo: 'buongiorno',
    audioModelo: 'buongiorno',
  },
  'de:en': {
    situacao: 'You are reading a German menu.',
    objetivo: 'Which word means “tea”?',
    frase: 'Ich trinke _.',
    resposta: 'Tee',
    fraseCompleta: 'Tee',
    audioPrincipal: 'Tee',
    opcoes: ['Tee', 'Kino', 'Taxi'],
    erros: {
      Kino: 'Kino means cinema. For tea, use Tee.',
      Taxi: 'Taxi means taxi. For tea, use Tee.',
    },
    regra: 'Tee = tea. In German, every noun starts with a capital letter.',
    varie: 'What if you are going to the cinema? Use Kino.',
    modelo: 'Kino',
    audioModelo: 'Kino',
  },
  'ru:en': {
    situacao: 'First letters of the Cyrillic alphabet.',
    objetivo: 'Which Russian word means “cat”?',
    frase: 'Это _.',
    resposta: 'кот',
    fraseCompleta: 'кот',
    audioPrincipal: 'кот',
    opcoes: ['кот', 'кто', 'как'],
    erros: {
      кто: 'кто (kto) means “who”. “Cat” has о in the middle: кот.',
      как: 'как (kak) means “how”. “Cat” ends in т: кот.',
    },
    regra: 'к + о + т = кот (kot). Four letters almost identical to Latin.',
    varie: 'How do you ask “who”? Swap the letters to кто.',
    modelo: 'кто',
    audioModelo: 'кто',
  },
};

export function pilotoAbertura(idioma: string, dia: number | undefined, explicacao: string | undefined): PilotoAbertura | null {
  if (dia !== 1) return null;
  const exp = explicacao || (idioma === 'br' ? 'en' : 'pt');
  return PILOTOS_541[`${idioma}:${exp}`] ?? null;
}

/** Fase 2 — protótipo da aula depois da abertura, restrito aos dois pares piloto: /curso/en/dia/1 (pt) e /curso/br/dia/1 (en). */
export function pilotoFase2(idioma: string, dia: number | undefined, explicacao: string | undefined): boolean {
  if (dia !== 1) return false;
  const exp = explicacao || (idioma === 'br' ? 'en' : 'pt');
  return (idioma === 'en' && exp === 'pt') || (idioma === 'br' && exp === 'en');
}
