// A ordem acompanha o caderno da Linvuu. | separa a terminação e _ marca o grupo na frase.
export const casos = ['Nominativo', 'Acusativo', 'Prepositivo', 'Dativo', 'Instrumental', 'Genitivo'];
export const guias = ['plural-possessivos-e-adjetivos-nos-6-casos', 'caso-acusativo', 'caso-prepositivo', 'caso-dativo', 'caso-instrumental', 'genitivo-o-de-e-a-negacao'];

type Cena = {
  pt: string; papel: string; outras: string[]; regra: string;
  frases: [string, string]; formas: [string, string];
};
function cena(pt: string, papel: string, a: string, b: string, regra: string,
  sg: string, pl: string, um: string, muitos: string): Cena {
  return { pt, papel, outras: [a, b], regra, frases: [sg, pl], formas: [um, muitos] };
}

export const trilhas = [
  { nome: 'Escola', tipo: 'Feminino · lugar', cenas: [
    cena('_A escola nova_ fica aqui.', 'É o sujeito da frase', 'É o destino', 'É onde alguém estuda',
      'O que fica aqui? A escola é o sujeito. No plural, o verbo também muda.', '_ нахо́дится здесь.', '_ нахо́дятся здесь.', 'но́в|ая шко́л|а', 'но́в|ые шко́л|ы'),
    cena('Nós vamos para _a escola nova_.', 'Indica para onde vamos', 'Indica onde já estamos', 'Indica de onde saímos',
      'Куда́? Com в indicando destino, use o acusativo. Compare com a localização em в шко́ле.', 'Мы идём в _.', 'Мы идём в _.', 'но́в|ую шко́л|у', 'но́в|ые шко́л|ы'),
    cena('Nós trabalhamos em _uma escola nova_.', 'É o local do trabalho', 'É o destino de uma viagem', 'É quem trabalha',
      'Где? В marca o lugar em que a atividade acontece. Compare com в шко́лу, para a escola.', 'Мы рабо́таем в _.', 'Мы рабо́таем в _.', 'но́в|ой шко́л|е', 'но́в|ых шко́л|ах'),
    cena('A cidade ajuda _a escola nova_.', 'Recebe a ajuda', 'Oferece a ajuda', 'É o lugar da ação',
      'Em português, “ajudar” pode sugerir objeto direto. Em russo, помога́ть pede dativo para quem recebe ajuda.', 'Го́род помога́ет _.', 'Го́род помога́ет _.', 'но́в|ой шко́л|е', 'но́в|ым шко́л|ам'),
    cena('Há um parque diante de _uma escola nova_.', 'É a referência para localizar o parque', 'É o destino', 'É a origem do caminho',
      'Пе́ред indica aqui a posição do parque em relação à escola e pede instrumental.', 'Пе́ред _ есть парк.', 'Пе́ред _ есть парк.', 'но́в|ой шко́л|ой', 'но́в|ыми шко́л|ами'),
    cena('Voltamos de _uma escola nova_.', 'É o lugar de onde voltamos', 'É para onde vamos', 'É quem volta',
      'Отку́да? Из indica origem e pede genitivo. No plural, школ tem terminação zero.', 'Мы возвраща́емся из _.', 'Мы возвраща́емся из _.', 'но́в|ой шко́л|ы', 'но́в|ых школ|'),
  ] },
  { nome: 'Estudante', tipo: 'Masculino · pessoa', cenas: [
    cena('_O novo estudante_ chegou.', 'É quem chegou', 'É quem recebe algo', 'É com quem alguém chegou',
      'Кто? O estudante é o sujeito. No passado, пришёл passa a пришли́ com sujeito plural.', '_ пришёл.', '_ пришли́.', 'но́в|ый студе́нт|', 'но́в|ые студе́нт|ы'),
    cena('Eu vejo _o novo estudante_.', 'É a pessoa que vejo', 'É quem vê', 'É com quem converso',
      'Ви́деть pede acusativo. Para este substantivo masculino animado, as formas coincidem com o genitivo nos dois números.', 'Я ви́жу _.', 'Я ви́жу _.', 'но́в|ого студе́нт|а', 'но́в|ых студе́нт|ов'),
    cena('Falamos sobre _o novo estudante_.', 'É o assunto da conversa', 'É com quem falamos', 'É quem fala',
      'О ком? Говори́ть о introduz o assunto no prepositivo. Para falar com alguém, use с e o instrumental.', 'Мы говори́м о _.', 'Мы говори́м о _.', 'но́в|ом студе́нт|е', 'но́в|ых студе́нт|ах'),
    cena('Dou um mapa a _um novo estudante_.', 'Recebe o mapa', 'Entrega o mapa', 'É o que foi entregue',
      'Кому́? O mapa é o objeto entregue. O estudante é o destinatário e fica no dativo.', 'Я даю́ ка́рту _.', 'Я даю́ ка́рту _.', 'но́в|ому студе́нт|у', 'но́в|ым студе́нт|ам'),
    cena('Eu converso com _o novo estudante_.', 'Participa da conversa comigo', 'É apenas o assunto', 'Recebe um presente',
      'С кем? A pessoa com quem se conversa vem depois de с no instrumental.', 'Я разгова́риваю с _.', 'Я разгова́риваю с _.', 'но́в|ым студе́нт|ом', 'но́в|ыми студе́нт|ами'),
    cena('Este é o livro de _um novo estudante_.', 'Indica o dono do livro', 'Recebe o livro', 'É o assunto do livro',
      'Чья кни́га? O dono aparece no genitivo, sem preposição entre o livro e o estudante.', 'Э́то кни́га _.', 'Э́то кни́га _.', 'но́в|ого студе́нт|а', 'но́в|ых студе́нт|ов'),
  ] },
  { nome: 'Janela', tipo: 'Neutro · objeto', cenas: [
    cena('_A janela grande_ está aberta.', 'É o sujeito', 'É o local onde estou', 'É o que alguém abriu na frase',
      'A frase descreve o estado da janela. Окно́ é neutro. No plural, o acento muda para о́кна.', '_ откры́то.', '_ откры́ты.', 'больш|о́е окн|о́', 'больш|и́е о́кн|а'),
    cena('Eu abro _a janela grande_.', 'É o objeto que abro', 'É quem abre', 'É a origem do movimento',
      'Открыва́ть pede objeto no acusativo. Neste neutro inanimado, a forma coincide com o nominativo.', 'Я открыва́ю _.', 'Я открыва́ю _.', 'больш|о́е окн|о́', 'больш|и́е о́кн|а'),
    cena('Falamos sobre _a janela grande_.', 'É o tema da conversa', 'É quem conversa', 'É onde conversamos',
      'О чём? О indica o tema. Na forma singular окне́, a sílaba forte continua no final.', 'Мы говори́м о _.', 'Мы говори́м о _.', 'больш|о́м окн|е́', 'больш|и́х о́кн|ах'),
    cena('Eu me aproximo de _uma janela grande_.', 'É o ponto de aproximação', 'É o ponto de partida', 'É quem se aproxima',
      'К pede dativo. Compare aproximar-se da janela com afastar-se dela, от окна́.', 'Я подхожу́ к _.', 'Я подхожу́ к _.', 'больш|о́му окн|у́', 'больш|и́м о́кн|ам'),
    cena('Há uma mesa sob _a janela grande_.', 'É a referência acima da mesa', 'É quem se move', 'É o objeto que movemos',
      'Под indica aqui uma posição fixa. A referência fica no instrumental.', 'Под _ стои́т стол.', 'Под _ стои́т стол.', 'больш|и́м окн|о́м', 'больш|и́ми о́кн|ами'),
    cena('Não há _uma janela grande_ aqui.', 'É aquilo que falta', 'É o destino', 'É o lugar da ação',
      'Нет exige genitivo. No plural, о́кон tem terminação zero e surge um о entre к e н.', 'Здесь нет _.', 'Здесь нет _.', 'больш|о́го окн|а́', 'больш|и́х о́кон|'),
  ] },
  { nome: 'Caderno', tipo: 'Feminino em ь', cenas: [
    cena('_O caderno azul_ está na mesa.', 'É o sujeito', 'É quem recebe algo', 'É a superfície de apoio',
      'Тетра́дь é feminina em russo. No singular, o sinal brando faz parte da forma escrita e a terminação é zero.', '_ лежи́т на столе́.', '_ лежа́т на столе́.', 'си́н|яя тетра́дь|', 'си́н|ие тетра́д|и'),
    cena('Eu compro _o caderno azul_.', 'É o objeto comprado', 'É quem compra', 'É para quem compro',
      'O substantivo тетра́дь não muda no acusativo singular. A mudança aparece no adjetivo, си́нюю.', 'Я покупа́ю _.', 'Я покупа́ю _.', 'си́н|юю тетра́дь|', 'си́н|ие тетра́д|и'),
    cena('Escrevo em _um caderno azul_.', 'É onde escrevo', 'É o instrumento com que escrevo', 'É quem escreve',
      'Где? В indica o lugar da escrita. O instrumento, por exemplo ру́чкой (com caneta), iria no instrumental.', 'Я пишу́ в _.', 'Я пишу́ в _.', 'си́н|ей тетра́д|и', 'си́н|их тетра́д|ях'),
    cena('Acrescento uma caneta a _um caderno azul_.', 'É aquilo a que junto a caneta', 'É o que estou acrescentando', 'É de onde tiro a caneta',
      'Добавля́ть что к чему́? A caneta é o objeto acrescentado. К marca aquilo a que se acrescenta algo e pede dativo.', 'Я добавля́ю ру́чку к _.', 'Я добавля́ю ру́чку к _.', 'си́н|ей тетра́д|и', 'си́н|им тетра́д|ям'),
    cena('O lápis está sob _o caderno azul_.', 'É a referência acima do lápis', 'É o ponto de partida', 'É quem usa o lápis',
      'Под com posição fixa pede instrumental. Compare a forma singular тетра́дью com o plural тетра́дями.', 'Под _ лежи́т каранда́ш.', 'Под _ лежи́т каранда́ш.', 'си́н|ей тетра́д|ью', 'си́н|ими тетра́д|ями'),
    cena('Não tenho _um caderno azul_.', 'É o que me falta', 'É quem possui', 'É o instrumento da ação',
      'Depois de нет, use genitivo. Neste singular, тетра́ди coincide com o dativo e o prepositivo. O contexto decide.', 'У меня́ нет _.', 'У меня́ нет _.', 'си́н|ей тетра́д|и', 'си́н|их тетра́д|ей'),
  ] },
];

export const plurais = [
  ['_As escolas novas_ ficam aqui.', 'Nós vamos para _as escolas novas_.', 'Nós trabalhamos em _escolas novas_.', 'A cidade ajuda _as escolas novas_.', 'Há um parque diante de _escolas novas_.', 'Voltamos de _escolas novas_.'],
  ['_Os novos estudantes_ chegaram.', 'Eu vejo _os novos estudantes_.', 'Falamos sobre _os novos estudantes_.', 'Dou um mapa a _novos estudantes_.', 'Eu converso com _os novos estudantes_.', 'Este é o livro de _novos estudantes_.'],
  ['_As janelas grandes_ estão abertas.', 'Eu abro _as janelas grandes_.', 'Falamos sobre _as janelas grandes_.', 'Eu me aproximo de _janelas grandes_.', 'Há uma mesa sob _as janelas grandes_.', 'Não há _janelas grandes_ aqui.'],
  ['_Os cadernos azuis_ estão na mesa.', 'Eu compro _os cadernos azuis_.', 'Escrevo em _cadernos azuis_.', 'Acrescento uma caneta a _cadernos azuis_.', 'O lápis está sob _os cadernos azuis_.', 'Não tenho _cadernos azuis_.'],
];

export const chaves = [
  ['O que fica aqui?', 'Para onde vamos?', 'Onde trabalhamos?', 'A quem a cidade ajuda?', 'Diante de quê?', 'De onde voltamos?'],
  ['Quem chegou?', 'Quem eu vejo?', 'Sobre quem falamos?', 'A quem dou o mapa?', 'Com quem converso?', 'De quem é o livro?'],
  ['O que está aberto?', 'O que abro?', 'Sobre o que falamos?', 'De que me aproximo?', 'Sob o quê?', 'O que falta aqui?'],
  ['O que está na mesa?', 'O que compro?', 'Onde escrevo?', 'A que acrescento a caneta?', 'Sob o quê?', 'O que não tenho?'],
];

export const palavra = (s: string) => s.replaceAll('|', '');
export function formas(trilha: number, caso: number, num: number) {
  const cenas = trilhas[trilha].cenas;
  const lista = [caso, (caso + 1) % 6, (caso + 5) % 6, 0, 1, 2, 3, 4, 5].map(i => palavra(cenas[i].formas[num]));
  return [...new Set(lista)].slice(0, 3);
}
