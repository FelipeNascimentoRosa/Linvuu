import { audioVocabularioRusso } from './materiais';

export const temas = ['Sílaba forte', 'Vogais e consoantes', 'Fim da palavra', 'Conversa'];
function item(tema: number, texto: string, sentido: string, pergunta: string, opcoes: string, correta: number, pratica: string, arquivo?: string) {
  return { tema, texto, sentido, pergunta, opcoes: opcoes.split('|'), correta, pratica,
    audio: arquivo ? '/audio/v2/ru/' + arquivo + '.mp3' : audioVocabularioRusso(texto) };
}
export const treino = [
  item(0, 'молоко́', 'leite', 'Em qual sílaba a voz se apoia?', 'мо|ло|ко', 2, 'Deixe as duas primeiras vogais curtas e fracas. Guarde o O mais nítido para o final.'),
  item(0, 'ма́ма', 'mamãe', 'Qual das duas sílabas é a forte?', 'A primeira|A segunda', 0, 'Diga МА-ма. Solte a segunda sílaba com menos força.'),
  item(0, 'рабо́та', 'trabalho', 'Qual sílaba recebe o acento?', 'ра|бо|та', 1, 'Apoie a voz em бо. Repita as três sílabas sem separar a palavra.'),
  item(1, 'сы́н', 'filho', 'Qual vogal você ouve depois do С?', 'О|Ы|И', 1, 'Mantenha o С duro. Recue um pouco a língua para o Ы, sem arredondar os lábios.'),
  item(1, 'мя́со', 'carne', 'Como começa a palavra?', 'мя|ма|мо', 0, 'Eleve o meio da língua ao dizer o М suave. Passe direto para o A, sem uma sílaba extra.'),
  item(1, 'лю́ди', 'pessoas', 'Que sílaba abre a palavra?', 'ла|лу|лю', 2, 'Aproxime o meio da língua do céu da boca já no Л. Mantenha a primeira sílaba forte.'),
  item(2, 'хле́б', 'pão', 'Que som fecha a palavra isolada?', 'P|B|V', 0, 'A escrita termina em Б. Na fala isolada, feche os lábios para P e pare ali, sem acrescentar “i”.'),
  item(2, 'дру́г', 'amigo', 'Qual é o último som?', 'G de gato|T|K', 2, 'O Г escrito no fim soa como K nesta palavra. Compare a sua última consoante com a gravação.'),
  item(2, 'вы́ход', 'saída', 'Qual som você ouve no fim?', 'D|T|S', 1, 'O Д final soa como T na palavra isolada. Evite transformar esse T em “tchi”.'),
  item(3, 'Меня́ зову́т Ле́на.', 'Meu nome é Lena.', 'Quem está se apresentando?', 'Lena|Vera|Anton', 0, 'Repita a frase inteira. Depois diga Меня́ зову́т e complete com o seu próprio nome.', '752d3b5c'),
  item(3, 'Э́то шко́ла. Она́ там.', 'Isto é uma escola. Ela fica lá.', 'O que fica lá?', 'O cinema|A casa|A escola', 2, 'Repita com uma pausa entre as frases. Depois troque там (lá) por тут (aqui).', 'e03bacf1'),
  item(3, 'Как дела́?', 'Como vai?', 'Qual resposta combina com a pergunta?', 'До свида́ния!|Хорошо́, спаси́бо!|Меня́ зову́т Ле́на.', 1, 'Repita a pergunta. Agora responda Хорошо́, спаси́бо! (Bem, obrigado ou obrigada).', 'acd702b6'),
];

export type Escuta = 'ouvi' | 'rever' | 'texto';
