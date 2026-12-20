// O percurso do professor é independente da numeração editorial e dos dias pagos.
function q(pergunta: string, certa: string, outra: string, terceira: string, porque: string) {
  return { pergunta, certa, alternativas: [certa, outra, terceira], porque };
}
function passo(titulo: string, cap: number, pagina: number, guia: string, som: string, sentido: string,
  regra: string, desafios: ReturnType<typeof q>[], falar: string, modelo: string) {
  return { titulo, cap, pagina, guia, som, sentido, regra, desafios, falar, modelo };
}
const inst = 'caso-instrumental';
const prep = 'caso-prepositivo';
const dat = 'caso-dativo';
export const trilhaRu = [
  passo('Alfabeto', 1, 2, 'alfabeto-russo', 'но́с', 'nariz',
    'Leia Н como N e С como o S de sapo. Em НОС, as três letras formam uma sílaba.',
    [
      q('Que letra representa N em НОС?', 'Н', 'И', 'С', 'Н lembra o H latino, mas aqui representa N.'),
      q('Qual palavra começa com S e termina com N?', 'СОН', 'НОС', 'ТОН', 'СОН significa sono ou sonho. A ordem das letras muda o sentido.'),
      q('Qual letra fecha a palavra чай sem criar outra sílaba?', 'Й', 'И', 'Ы', 'Й é consoante. Чай, chá, tem uma sílaba.'),
    ], 'Leia СОН e depois inverta a ordem das letras. Que palavra surgiu?', 'НОС · nariz'),
  passo('Substantivo no singular', 2, 23, 'genero-dos-substantivos', 'кни́га', 'livro',
    'Comece por uma coisa só. Observe a última letra. Кни́га é feminina, стол é masculino e окно́ é neutro. Há exceções.',
    [
      q('Qual destas palavras é feminina em russo?', 'кни́га', 'стол', 'окно́', 'Mesmo que “livro” seja masculino em português, кни́га é feminina.'),
      q('Qual substantivo é neutro?', 'окно́', 'шко́ла', 'дом', 'Окно́ significa janela. A terminação -о é uma pista de gênero neutro.'),
      q('Qual palavra nomeia uma só pessoa e é masculina?', 'бра́т', 'сестра́', 'ма́ма', 'Брат significa irmão. A consoante final é uma pista frequente do masculino.'),
    ], 'Diga “escola” e identifique o gênero em russo.', 'Шко́ла · feminino'),
  passo('Adjetivo no singular', 3, 46, 'genero-dos-adjetivos', 'но́вая кни́га', 'livro novo',
    'O adjetivo acompanha o substantivo em russo. Compare но́вый дом, но́вая кни́га e но́вое окно́.',
    [
      q('Complete “uma escola nova” · ___ шко́ла', 'но́вая', 'но́вый', 'но́вое', 'Шко́ла é feminina. O adjetivo acompanha com -ая.'),
      q('Como se diz “uma janela nova”?', 'но́вое окно́', 'но́вая окно́', 'но́вый окно́', 'Окно́ é neutro. Aqui o adjetivo termina em -ое.'),
      q('Agora escolha “uma casa nova”.', 'но́вый дом', 'но́вая дом', 'но́вое дом', 'Дом é masculino. A palavra “casa” em português não determina a concordância.'),
    ], 'Troque “livro” por “mesa” (стол). Mantenha a ideia de novo.', 'Но́вый стол.'),
  passo('Conjugação no presente', 4, 64, 'verbos-no-presente', 'чита́ть', 'ler',
    'Quem realiza a ação? Чита́ть dá я чита́ю, ты чита́ешь, он чита́ет, мы чита́ем, вы чита́ете, они́ чита́ют. Compare я говорю́ e ты говори́шь.',
    [
      q('Eu leio. Я ___.', 'чита́ю', 'чита́ешь', 'чита́ет', 'A pessoa é я. O verbo чита́ть fica чита́ю.'),
      q('Troque eu por nós. Мы ___.', 'чита́ем', 'чита́ете', 'чита́ют', 'Мы pede a forma da primeira pessoa do plural.'),
      q('Agora use говори́ть. Ты ___ по-ру́сски?', 'говори́шь', 'говорю́', 'говоря́т', 'Na segunda conjugação, a forma de ты termina em -ишь.'),
    ], 'Diga “eles leem” e depois “elas falam”.', 'Они́ чита́ют. Они́ говоря́т.'),
  passo('Instrumental no singular', 9, 168, inst, 'Я рабо́таю с бра́том.', 'Trabalho com o meu irmão.',
    'Com quem? С кем? Para companhia, use с e instrumental. Para o instrumento usado na ação, o instrumental pode aparecer sozinho.',
    [
      q('Com quem trabalho? Я рабо́таю с ___.', 'бра́том', 'брат', 'бра́та', 'Брат recebe -ом. С бра́том expressa companhia.'),
      q('Com a minha mãe. Я иду́ с ___.', 'ма́мой', 'ма́ма', 'ма́му', 'Ма́ма passa a ма́мой depois de с neste sentido.'),
      q('Escrevo usando uma caneta. Я пишу́ ___.', 'ру́чкой', 'с ру́чкой', 'ру́чка', 'A caneta é o instrumento da escrita. Para indicar o meio, basta ру́чкой.'),
    ], 'Diga “eu trabalho com a minha irmã”. Use сестра́.', 'Я рабо́таю с сестро́й.'),
  passo('Prepositivo no singular', 7, 124, prep, 'Я живу́ в Москве́.', 'Moro em Moscou.',
    'Где? indica localização. О чём? indica assunto. O prepositivo vem acompanhado de preposição. Observe в Москве́, на рабо́те e о кни́ге.',
    [
      q('Onde trabalho? Я рабо́таю в ___.', 'шко́ле', 'шко́ла', 'шко́лой', 'В шко́ле indica o local da atividade.'),
      q('Estou no trabalho. Я ___ рабо́те.', 'на', 'о', 'из', 'Para dizer “no trabalho”, aprenda a combinação на рабо́те.'),
      q('Estamos falando sobre um livro. Мы говори́м о ___.', 'кни́ге', 'кни́га', 'кни́гой', 'О indica o assunto. Кни́га passa a кни́ге.'),
    ], 'Diga “eu trabalho em uma escola nova”.', 'Я рабо́таю в но́вой шко́ле.'),
  passo('Nominativo no singular e no plural', 12, 227, 'plural-possessivos-e-adjetivos-nos-6-casos', 'Э́то окно́.', 'Isto é uma janela.',
    'Nomeie uma coisa e depois várias. O sujeito costuma ficar no nominativo. Compare окно́ e о́кна. O acento também pode mudar.',
    [
      q('Uma escola, várias escolas. Шко́ла →', 'шко́лы', 'шко́ле', 'шко́лой', 'O plural de шко́ла no nominativo termina em -ы.'),
      q('Uma janela, várias janelas. Окно́ →', 'о́кна', 'окну́', 'окно́м', 'O acento recua. Compare окно́ e о́кна.'),
      q('Os novos estudantes leem. ___ чита́ют.', 'Но́вые студе́нты', 'Но́вый студе́нт', 'Но́вые студе́нт', 'O sujeito e o verbo estão no plural. O adjetivo também acompanha.'),
    ], 'Passe “livro novo” para o plural.', 'Но́вые кни́ги.'),
  passo('Instrumental no plural', 9, 168, inst, 'мои́ друзья́', 'meus amigos',
    'Ouça a forma de partida e transforme “meus amigos” em “com meus amigos”. No instrumental plural, procure -ами ou -ями e a concordância do grupo.',
    [
      q('Trabalho com estudantes. Я рабо́таю со ___.', 'студе́нтами', 'студе́нты', 'студе́нтам', 'Со é uma variante de с. Студе́нтами indica companhia.'),
      q('Conversamos com meus amigos. Мы говори́м с ___.', 'мои́ми друзья́ми', 'мои́ друзья́', 'мои́х друзе́й', 'O possessivo e o substantivo mudam juntos.'),
      q('Usamos canetas para escrever. Мы пи́шем ___.', 'ру́чками', 'с ру́чками', 'ру́чки', 'O instrumento vem sem с. Ру́чкой no singular passa a ру́чками.'),
    ], 'Troque “com um estudante novo” por “com estudantes novos”.', 'С но́выми студе́нтами.'),
  passo('Prepositivo no plural', 7, 124, prep, 'Я живу́ в большо́м го́роде.', 'Moro em uma cidade grande.',
    'Parta da frase ouvida e passe ao plural. As terminações típicas são -ах e -ях. Pratique в/во, на, о/об/обо e при. No fim, veja o uso especial de по.',
    [
      q('Moramos em cidades grandes. Мы живём в ___.', 'больши́х города́х', 'больши́е города́', 'больши́ми города́ми', 'В indica localização. O adjetivo recebe -их e o substantivo, -ах.'),
      q('Em todas as escolas. ___ всех шко́лах.', 'Во', 'Обо', 'Из', 'Во é uma variante de в. Memorize во всех шко́лах.'),
      q('Estamos nas aulas. Мы на ___.', 'уро́ках', 'уро́ками', 'уро́ки', 'На уро́ках indica onde estamos.'),
      q('Falamos sobre amigos. Мы говори́м о ___.', 'друзья́х', 'друзья́ми', 'друзья́', 'О marca o tema. Друзья́ passa a друзья́х.'),
      q('Sobre os exames. Мы говори́м ___ экза́менах.', 'об', 'во', 'при', 'Antes do som vocálico inicial de экза́менах, use об.'),
      q('Sobre todos os alunos. Мы говори́м ___ всех ученика́х.', 'обо', 'во', 'на', 'Обо é outra variante de о. Aprenda a sequência обо всех.'),
      q('Na presença das crianças. Не говори́ так при ___.', 'де́тях', 'де́ти', 'детьми́', 'При де́тях significa na presença das crianças.'),
      q('Uso especial no singular. Como dizer “após a chegada”?', 'по прие́зде', 'по прие́зду', 'по прие́здом', 'По com sentido de “após” pede prepositivo nesta expressão formal. Não generalize para todo uso de по.'),
    ], 'Diga “nós trabalhamos em escolas novas”.', 'Мы рабо́таем в но́вых шко́лах.'),
  passo('Acusativo no singular', 6, 108, 'caso-acusativo', 'Я чита́ю но́вую кни́гу.', 'Leio um livro novo.',
    'O que leio? Quem vejo? O acusativo marca o objeto direto nestes exemplos. Com в, também pode indicar o destino.',
    [
      q('Leio um livro. Я чита́ю ___.', 'кни́гу', 'кни́ге', 'кни́гой', 'Кни́га é o objeto da leitura. A terminação muda de -а para -у.'),
      q('Vejo um estudante novo. Я ви́жу ___.', 'но́вого студе́нта', 'но́вый студе́нт', 'но́вому студе́нту', 'O objeto é uma pessoa. Neste masculino animado, a forma coincide com o genitivo.'),
      q('Vou para a escola. Я иду́ в ___.', 'шко́лу', 'шко́ле', 'шко́лой', 'Куда́? indica destino. Compare в шко́лу com в шко́ле, localização.'),
    ], 'Diga “eu compro um livro novo”.', 'Я покупа́ю но́вую кни́гу.'),
  passo('Dativo no singular e no plural', 8, 145, dat, 'Я даю́ кни́гу бра́ту.', 'Dou um livro ao meu irmão.',
    'Separe o que é entregue de quem recebe. Кни́гу é o objeto. Бра́ту é o destinatário. Para o plural, observe -ам e -ям.',
    [
      q('A quem telefono? Я звоню́ ___.', 'ма́ме', 'ма́му', 'ма́мой', 'Звони́ть pede dativo para a pessoa que recebe a ligação.'),
      q('Dou os livros aos estudantes. Я даю́ кни́ги ___.', 'студе́нтам', 'студе́нтами', 'студе́нты', 'Os estudantes recebem os livros. Use -ам.'),
      q('Escrevo aos amigos. Я пишу́ ___.', 'друзья́м', 'друзья́ми', 'друзья́х', 'Друзья́м indica a quem se escreve. Não confunda com с друзья́ми, com amigos.'),
    ], 'Diga “eu telefono aos meus amigos”.', 'Я звоню́ мои́м друзья́м.'),
  passo('Ideias do genitivo', 10, 186, 'genitivo-o-de-e-a-negacao', 'У меня́ нет сестры́.', 'Não tenho irmã.',
    'Comece pelas ideias de ausência, posse e origem. A pergunta e a construção ajudam a reconhecer a função antes de decorar terminações.',
    [
      q('Ausência. У меня́ нет ___.', 'кни́ги', 'кни́гу', 'кни́гой', 'Нет pede genitivo. Aqui кни́ги representa um livro ausente.'),
      q('Posse. Este é o livro do meu irmão. Э́то кни́га ___.', 'бра́та', 'бра́ту', 'бра́том', 'Бра́та indica o dono, sem precisar traduzir “de” por uma preposição.'),
      q('Origem. Volto da escola. Я возвраща́юсь из ___.', 'шко́лы', 'шко́ле', 'шко́лу', 'Из marca a origem e pede genitivo. Compare в шко́лу, в шко́ле e из шко́лы.'),
    ], 'Diga “não tenho um livro novo”.', 'У меня́ нет но́вой кни́ги.'),
];
