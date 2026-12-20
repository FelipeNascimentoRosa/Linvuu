export const fases = [
  ['Primeiras palavras', 'А К М О Т', 'Comece pelas maiúsculas. Estas cinco têm formas e sons familiares em palavras simples. A marca sobre a vogal mostra a sílaba forte.'],
  ['Letras que enganam', 'В Е Н Р С У Х', 'O olho reconhece a forma. O ouvido precisa aprender outra leitura. Ouça quantas vezes quiser.'],
  ['Dez vogais em cinco pares', 'А–Я  О–Ё  У–Ю  Э–Е  Ы–И', 'Em português escrevemos cinco letras vocálicas básicas. Em russo são dez. A segunda de cada par costuma indicar que a consoante anterior é suave. Compare ма e мя.'],
  ['И, Ы e Й na prática', 'И Ы Й', 'И e Ы são vogais. Para Ы, recue a língua sem arredondar os lábios. Й é uma consoante e soa como o i breve de “pai”.'],
  ['Leia sem transliteração', 'Ь Ъ · Ж Ч Ш Щ', 'Os sinais Ь e Ъ não têm som próprio. Experimente também as letras novas em palavras do dia a dia.'],
  ['Na cidade', 'Москва́', 'Imagine que você chegou a Moscou. Use o que aprendeu para ler três placas sem pistas de pronúncia.'],
] as const;

export const contrastes: Record<number, string[][]> = {
  2: [['А','ма́ма'], ['Я','мя́со'], ['О','ко́т'], ['Ё','тёплый'], ['У','су́п'], ['Ю','лю́ди'], ['Э','э́то'], ['Е','не́т'], ['Ы','мы́'], ['И','и́мя']],
  3: [['И','и́мя'], ['Ы','сы́н'], ['Й','ча́й']],
};

export type Desafio = {
  fase: number; palavra: string; pergunta: string; escolhas: string[]; resposta: number;
  dica: string; escuta: boolean;
};
const d = (fase: number, palavra: string, pergunta: string, opcoes: string, resposta: number, dica: string, escuta = false): Desafio =>
  ({ fase, palavra, pergunta, escolhas: opcoes.split('|'), resposta, dica, escuta });

export const desafios = [
  d(0, 'ма́ма', 'Leia em voz alta. Que palavra você reconhece?', 'mapa|mamãe|mala', 1, 'Ма́ма significa mamãe. Você já leu duas sílabas com apenas duas letras diferentes.'),
  d(0, 'ко́т', 'Qual é a última letra que você ouve?', 'Т|М|К', 0, 'Кот é gato. Termine no T, sem acrescentar um “i”.'),
  d(0, 'та́м', 'Qual palavra você ouviu?', 'МАМА|МАТ|ТАМ', 2, 'Там significa lá. Primeiro o T, depois o A e por último o M.', true),
  d(1, 'но́с', 'Qual é a sequência de sons mais próxima?', 'H–O–K|N–O–S|N–O–Z', 1, 'Н soa como N e С como S em нос, nariz.'),
  d(1, 'вода́', 'Qual som inicia a palavra russa para água?', 'V de vida|B de bola|F de fita', 0, 'В tem forma de B latino. Em вода́, soa como V. O primeiro О é fraco e se aproxima de A.'),
  d(1, 'рука́', 'Que duas letras começam a palavra para mão ou braço?', 'ПУ|РА|РУ', 2, 'Р representa um R vibrante e У representa U. A sílaba forte é ка́.', true),
  d(1, 'хле́б', 'Qual letra inicia a palavra para pão?', 'Х|К|Ш', 0, 'Х é um som de ar com atrito, parecido com o R de “rua” em alguns sotaques brasileiros. O Б final soa como P.', true),
  d(2, 'мя́со', 'Em “carne”, qual letra faz par com А?', 'Ю|Я|Ё', 1, 'Compare ма e мя. Em мя́со o М é suave. Não acrescente uma sílaba entre М e Я.'),
  d(2, 'тёплый', 'Qual é o par de О em “quente” ou “morno”?', 'Ё|Е|Э', 0, 'Тёплый começa com Т suave e uma vogal de som O. Os dois pontos distinguem Ё de Е.'),
  d(2, 'лю́ди', 'Que letra vem depois do Л suave em “pessoas”?', 'У|Ы|Ю', 2, 'У e Ю formam um par. Em лю́ди, o Л é suave e a primeira vogal soa como U.', true),
  d(2, 'не́т', 'Qual letra faz par com Э em “não”?', 'Я|Е|И', 1, 'Е indica aqui Н suave. No início de uma palavra, Е costuma começar com o som breve de Й.'),
  d(2, 'мы́', 'Qual vogal completa М_ para dizer “nós”?', 'Ы|И|Й', 0, 'Ы faz par com И. Diga “i” e recue a língua sem arredondar os lábios. O М de мы é duro.', true),
  d(3, 'и́мя', 'Que vogal inicia a palavra para nome?', 'Й|Ы|И', 2, 'И́мя começa com a vogal И. Tem duas sílabas. A última letra, Я, também é uma vogal.', true),
  d(3, 'сы́н', 'Qual palavra significa filho?', 'СИН|СЫН|СОН', 1, 'Em сын, o С é duro e a vogal é Ы. Сон significa sono ou sonho.', true),
  d(3, 'ча́й', 'Quantas sílabas tem a palavra para chá?', 'Uma|Duas|Três', 0, 'Чай tem uma única vogal, А. O Й fecha a sílaba como o i em “pai”.'),
  d(3, 'жи́ть', 'Por que o И de “viver” soa parecido com Ы?', 'O Ь apaga o И|Ж é duro|И é uma consoante', 1, 'Na sequência ЖИ, escreve-se И, mas o Ж é duro. ШИ segue a mesma lógica.'),
  d(4, 'де́нь', 'Qual é a função de Ь no fim de “dia”?', 'Criar uma sílaba|Alongar a vogal|Suavizar o Н', 2, 'Em день, o sinal brando indica Н suave. Não se pronuncia uma vogal depois dele.'),
  d(4, 'семья́', 'Qual sinal aparece entre М e Я em “família”?', 'Ь|Ъ|Й', 0, 'Em семья́, Ь separa М de Я e ouvimos o som de Й antes do A. Em подъе́зд (entrada de prédio), o separador depois do prefixo é Ъ.'),
  d(4, 'ше́сть', 'Qual letra começa o número seis?', 'Щ|Ш|Ч', 1, 'Ш é duro em шесть. Щ costuma soar mais longo e suave. Ч soa como “tch” e aparece em чай.', true),
  d(5, 'метро́', 'Qual placa leva ao metrô?', 'МЕСТО|МЕТР|МЕТРО', 2, 'Метро́ é metrô. Метр é metro de comprimento e ме́сто é lugar.', true),
  d(5, 'магази́н', 'Você precisa comprar água. Qual placa indica uma loja?', 'МАГАЗИН|МУЗЕЙ|ТЕАТР', 0, 'Магази́н é loja. Музе́й é museu e теа́тр é teatro.', true),
  d(5, 'вы́ход', 'Você precisa sair da estação. Qual placa seguir?', 'ВХОД|ВЫХОД|КАССА', 1, 'Вы́ход é saída. Вход é entrada e ка́сса é bilheteria. O Д no fim de выход soa como T.', true),
];

export function rodada(rever: number[] = []) {
  return rever.length ? [...new Set(rever)] : desafios.map((_, i) => i);
}
