export type Variante = [controle: string, frase: string, efeito: string, tarefa: string, resposta: string];
export interface Experimento {
  tipo: 'hora' | 'acento' | 'artigo' | 'pessoa';
  titulo: string;
  linhas: Variante[];
}

export function laboratorio(id: string, dia: number, en: boolean): Experimento | null {
  const t = (pt: string, ing: string) => en ? ing : pt;
  const hora = (linhas: Variante[]): Experimento => ({
    tipo: 'hora', titulo: t('Mude a cena. Como você cumprimenta?', 'Change the scene. What would you say?'), linhas,
  });
  if (dia === 1 || (id === 'de' && dia === 4)) {
    if (id === 'en') return hora([
      ['08:00', 'Good |morning|!', 'Você chega de manhã.', 'Você entra na padaria às oito da manhã.', 'Good morning!'],
      ['19:00', 'Good |evening|!', 'Você chega à noite. Ainda vai conversar.', 'Você chega a um jantar às oito da noite.', 'Good evening!'],
      ['23:00', 'Good |night|!', 'Você se despede para dormir.', 'Você vai dormir e se despede da família.', 'Good night!'],
    ]);
    if (id === 'br') return hora([
      ['08:00', 'Bom |dia|!', 'Greet someone in the morning.', 'You meet a colleague at breakfast.', 'Bom dia!'],
      ['15:00', 'Boa |tarde|!', 'Tarde is feminine, so bom becomes boa.', 'You walk into a shop at 3 pm.', 'Boa tarde!'],
      ['21:00', 'Boa |noite|!', 'Use this both on arrival and when saying good night.', 'You arrive at a restaurant at 9 pm.', 'Boa noite!'],
    ]);
    if (id === 'es') return hora([
      ['08:00', '¡Buen|os días|!', t('Día é masculino. A saudação vai ao plural.', 'Día is masculine. The greeting uses the plural.'), t('Você chega para o café da manhã.', 'You arrive for breakfast.'), '¡Buenos días!'],
      ['16:00', '¡Buen|as tardes|!', t('Tardes pede buenas, no feminino plural.', 'Tardes takes the feminine plural buenas.'), t('Você encontra uma colega às quatro da tarde.', 'You meet a colleague at 4 pm.'), '¡Buenas tardes!'],
      ['22:00', '¡Buen|as noches|!', t('Vale na chegada e na despedida à noite.', 'Use it both to greet and to say good night.'), t('Você se despede antes de dormir.', 'You say goodbye before bed.'), '¡Buenas noches!'],
    ]);
    if (id === 'fr') return hora([
      ['09:00', '|Bonjour|, madame !', t('De manhã, ao chegar.', 'On arrival in the morning.'), t('Cumprimente uma cliente de manhã.', 'Greet a customer in the morning.'), 'Bonjour !'],
      ['20:00', '|Bonsoir|, madame !', t('À noite, para iniciar a conversa.', 'Start a conversation in the evening.'), t('Cumprimente a vizinha ao chegar para jantar.', 'Greet a neighbour as you arrive for dinner this evening.'), 'Bonsoir !'],
      ['23:00', '|Bonne nuit| !', t('Deseje uma boa noite de sono.', 'Wish someone a good night’s sleep.'), t('Sua amiga está indo dormir.', 'Your friend is going to bed.'), 'Bonne nuit !'],
    ]);
    if (id === 'it') return hora([
      ['08:00', '|Buongiorno|!', t('Para cumprimentar de manhã.', 'A morning greeting.'), t('Você entra em uma loja às nove da manhã.', 'You enter a shop at 9 am.'), 'Buongiorno!'],
      ['20:00', '|Buonasera|!', t('Ao chegar à noite.', 'On arrival in the evening.'), t('Você chega a um jantar às oito da noite.', 'You arrive for dinner at 8 pm.'), 'Buonasera!'],
      ['23:00', '|Buonanotte|!', t('Ao se despedir para dormir.', 'As you say goodbye before bed.'), t('Deseje uma boa noite de sono.', 'Wish someone a good night’s sleep.'), 'Buonanotte!'],
    ]);
    if (id === 'de' && dia === 4) return hora([
      ['08:00','Guten |Morgen|!',t('De manhã.', 'In the morning.'),t('Você chega para o café da manhã.', 'You arrive for breakfast.'),'Guten Morgen!'],
      ['20:00','Guten |Abend|!',t('Você chega à noite.', 'You arrive in the evening.'),t('Você chega para o jantar às oito da noite.', 'You arrive for dinner at 8 pm.'),'Guten Abend!'],
      ['23:00','Gute |Nacht|!',t('Nacht é feminino. Na despedida, use gute.', 'Nacht is feminine. Say gute before bed.'),t('Você se despede para dormir.', 'You say good night before bed.'),'Gute Nacht!'],
    ]);
    if (id === 'de') return { tipo:'artigo', titulo:t('Troque o objeto. O artigo acompanha.', 'Change the object. Watch the article.'), linhas:[
      [t('Chá','Tea'),'|der| Tee',t('Tee é masculino.', 'Tee is masculine.'),t('Complete a palavra para chá.','Complete the word for tea.'),'der Tee'],
      [t('Lâmpada','Lamp'),'|die| Lampe',t('Lampe é feminino.', 'Lampe is feminine.'),t('Escolha a expressão para a lâmpada.', 'Choose the phrase for the lamp.'),'die Lampe'],
      [t('Cinema','Cinema'),'|das| Kino',t('Kino é neutro.', 'Kino is neuter.'),t('Como se diz o cinema?', 'How do you say the cinema?'),'das Kino'],
    ]};
    if (id === 'ru') return {tipo:'acento', titulo:t('Onde a voz ganha força?', 'Where does the stress fall?'), linhas:[
      ['мама','|ма́|ма',t('Mãe. A primeira sílaba é forte.', 'Mother. Stress the first syllable.'),t('Marque a sílaba forte de мама.', 'Find the stressed syllable in мама.'),'ма́ма'],
      ['она','о|на́|',t('Ela. A força vem no final.', 'She. Stress the last syllable.'),t('Marque a sílaba forte de она.', 'Find the stressed syllable in она.'),'она́'],
      ['это','|э́|то',t('Isto. O acento aqui é uma pista de leitura.', 'This. The accent here is a reading aid.'),t('Marque a sílaba forte de это.', 'Find the stressed syllable in это.'),'э́то'],
    ]};
  }
  return pessoas(id, dia, en);
}

function pessoas(id: string, dia: number, en: boolean): Experimento | null {
  if (dia !== (id === 'de' ? 6 : id === 'ru' ? 4 : 5)) return null;
  const titulo = en ? 'Change the subject. What moves?' : 'Troque o sujeito. O que muda?';
  if (id === 'ru') return { tipo:'pessoa', titulo, linhas:[
    ['Я','Я |дома|.',en?'I am home. No verb is needed here.':'Estou em casa. Aqui não se escreve o verbo estar.',en?'I am a student. Choose the subject.':'Eu sou estudante. Escolha o sujeito.','Я'],
    ['Она','Она |дома|.',en?'She is home. The present tense link stays implicit.':'Ela está em casa. A ligação fica implícita. ',en?'She is a student. Choose the subject.':'Ela é estudante. Escolha o sujeito.','Она'],
    ['Мы','Мы |дома|.',en?'We are home. Дома stays the same.':'Estamos em casa. Дома permanece igual.',en?'We are students. Choose the subject.':'Nós somos estudantes. Escolha o sujeito.','Мы'],
  ]};
  const pares: Record<string, [string[],string[],string,string]> = {
    en:[['I','She','We'],['am','is','are'],'here','at home'],
    br:[['Eu','Ela','Nós'],['sou','é','somos'],'do Brasil','de Lisboa'],
    es:[['Yo','Ella','Nosotros'],['soy','es','somos'],'de Madrid','de Lima'],
    fr:[['Je','Elle','Nous'],['suis','est','sommes'],'ici','à la maison'],
    it:[['Io','Lei','Noi'],['sono','è','siamo'],'qui','a casa'],
    de:[['Ich','Sie','Wir'],['bin','ist','sind'],'hier','zu Hause'],
  };
  if (!pares[id]) return null;
  const [sujeitos, verbos, local, novo] = pares[id];
  const origem = id === 'br' || id === 'es';
  const lugar = id === 'br' ? 'Brazil' : 'Madrid';
  const efeito = en ? ['I am','She is','We are'].map(s => s + (origem ? ' from ' + lugar : ' here') + '.') :
    (origem ? ['Eu sou de Madri.', 'Ela é de Madri.', 'Nós somos de Madri.'] : ['Eu estou aqui.', 'Ela está aqui.', 'Nós estamos aqui.']);
  return { tipo:'pessoa', titulo, linhas: sujeitos.map((s,i) =>
    [s, s+' |'+verbos[i]+'| '+local+'.', efeito[i], s+(id === 'de' && i === 1 ? (en ? ' (she)' : ' (ela)') : '')+' ___ '+novo+'.', verbos[i]]) };
}

export function respostas(lab: Experimento, indice: number) {
  if (lab.tipo === 'acento') return [['ма́ма','мама́'],['о́на','она́'],['э́то','это́']][indice];
  if (lab.tipo === 'artigo') return ['der','die','das'].map(a => a+' '+lab.linhas[indice][4].split(' ')[1]);
  return lab.linhas.map(l => l[4]);
}
