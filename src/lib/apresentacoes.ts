/** Textos editoriais derivados dos cursos e dos capítulos gratuitos publicados. */
export const APRESENTACOES_CURSO: Record<string, { titulo: string; paragrafos: string[] }> = {
  de: {
    titulo: 'Por onde começar no alemão',
    paragrafos: [
      'Em português dizemos «a menina»; em alemão, «das Mädchen» é neutro. O curso trabalha gênero, casos e ordem das palavras, do início ao B1, e inclui quatro aulas adicionais de nível B2.',
      'As duas primeiras aulas são gratuitas. Para complementar o estudo, o livro de alemão abre com sons e letras e segue para pronomes e presente.',
    ],
  },
  ru: {
    titulo: 'Por onde começar no russo',
    paragrafos: [
      'Em russo, «у меня есть книга» diz que tenho um livro; em «у меня нет книги», a palavra muda para o genitivo. O curso apresenta o cirílico e os casos com exemplos, do A1 ao B1.',
      'As duas primeiras aulas são gratuitas. Você pode conhecer o material antes de escolher uma assinatura e voltar à trilha para continuar estudando.',
    ],
  },
  // en, es, fr, it: rascunho editorial a partir das 62 aulas publicadas de cada curso (títulos em content/indice.json); revisão humana antes do merge.
  en: {
    titulo: 'Por onde começar no inglês',
    paragrafos: [
      'O curso começa pelos sons e pelo verbo to be e segue em 62 aulas até o B1, com explicações em português. Os pontos que mais confundem brasileiros têm aulas próprias: o present perfect (for e since, already e yet, quando usar o passado simples), os phrasal verbs do dia a dia e, no B1, collocations e falsos amigos.',
      'Cada nível termina com revisão e simulado (A1, A2 e B1). As duas primeiras aulas são gratuitas, e o livro de inglês abre com dois capítulos para ler sem assinatura.',
    ],
  },
  es: {
    titulo: 'Por onde começar no espanhol',
    paragrafos: [
      'O espanhol parece fácil para quem fala português, e é aí que mora o «portunhol». O curso trata disso desde a primeira aula: ser e estar, falsos amigos, por × para, os dois passados e o subjuntivo, sempre a partir dos erros típicos de brasileiros, em 62 aulas do A1 ao B1.',
      'A trilha também cobre situações práticas, como viagem, trabalho, aluguel e a vida na Espanha ou na América Latina, e termina cada nível com revisão e simulado. As duas primeiras aulas são gratuitas.',
    ],
  },
  fr: {
    titulo: 'Por onde começar no francês',
    paragrafos: [
      'O primeiro passo é a pronúncia e a ortografia, que no francês não andam juntas. Depois vêm être e avoir, os partitivos, os verbos pronominais e, no A2 e no B1, o passado composto e o imperfeito, o plus-que-parfait e o discurso indireto, em 62 aulas com explicações em português.',
      'Há aulas sobre a vida prática (banco, correio, viagem, reuniões) e uma comparação de costumes entre o Brasil e a França. As duas primeiras aulas são gratuitas, e o livro de francês tem dois capítulos abertos.',
    ],
  },
  it: {
    titulo: 'Por onde começar no italiano',
    paragrafos: [
      'O italiano é próximo do português, mas tem armadilhas próprias: as preposições articuladas, o partitivo, os pronomes e a escolha entre passato prossimo e imperfetto. O curso trata cada uma em 62 aulas, do A1 ao B1, com explicações em português e exemplos de erros comuns.',
      'A trilha inclui situações do dia a dia (bar, viagem, trabalho, a burocracia de viver na Itália) e termina cada nível com revisão e simulado. As duas primeiras aulas são gratuitas.',
    ],
  },
};

export const APRESENTACOES_CURSO_EN: Record<string, { titulo: string; paragrafos: string[] }> = {
  ru: { titulo: 'Where to start with Russian', paragrafos: ['Russian changes the form of a noun where English often relies on word order or a preposition. Compare «у меня есть книга» (I have a book) with «у меня нет книги» (I do not have a book): the second form is genitive.'] },
  de: { titulo: 'Where to start with German', paragrafos: ['German word order can place the verb before the subject: «Heute lerne ich Deutsch» means “Today I am learning German”. The course also covers grammatical gender and cases through B1, with four additional B2-level lessons.'] },
  es: { titulo: 'Where to start with Spanish', paragrafos: ['English uses “to be” in both “I am a doctor” and “I am tired”. Spanish commonly uses «soy médica» for a profession and «estoy cansada» for a temporary state.'] },
  fr: { titulo: 'Where to start with French', paragrafos: ['French «tu» and «tout» have different vowels. The course introduces sounds and spelling before moving on to verbs, articles and sentence structure.'] },
  br: { titulo: 'Where to start with Brazilian Portuguese', paragrafos: ['English says “I am 30”; Portuguese uses «tenho 30 anos», literally “I have 30 years”. The course introduces expressions like this alongside pronunciation and basic grammar.'] },
};

export const APRESENTACOES_LIVRO: Record<string, { titulo: string; paragrafos: string[] }> = {
  en: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O capítulo 1 começa num check-in em um coworking em Toronto e ensina a se apresentar com o verbo to be e as contrações faladas (I’m, you’re). O capítulo 2 vai a um café em Nova York e treina pedidos educados com Can I get…?, I’ll have… e I’d like…, além de demonstrativos e plurais.',
      'Os dois capítulos seguem a mesma ordem: a armadilha do português, um treino em quatro degraus, o erro típico, um glossário e a chave comentada. Estão disponíveis para leitura gratuita, com recursos de áudio.',
    ],
  },
  fr: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O capítulo 1 trata de sons e ortografia a partir de uma cena na recepção de um albergue: ler em voz alta uma palavra francesa nova sem pronunciar as letras finais mudas e distinguir u de ou e as vogais nasais. O capítulo 2 aborda pronomes, être e avoir em um primeiro jantar, com a escolha entre tu e vous, entre c’est e il est e o uso de il y a.',
      'Cada capítulo traz a armadilha do português, um treino em quatro degraus, o erro típico, glossário e chave comentada. Os dois estão disponíveis para leitura gratuita, com recursos de áudio.',
    ],
  },
  it: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O capítulo 1 trata de sons e ortografia em uma cena em um albergue de Bolonha: ler em voz alta uma palavra italiana nova, acertar c, g, ch, gh, gn, gli e sc e fazer as consoantes dobradas soarem. O capítulo 2 aborda pronomes, essere e avere em um albergue de Roma, com a escolha entre tu e Lei conforme a situação.',
      'Cada capítulo traz a armadilha do português, um treino em quatro degraus, o erro típico, glossário e chave comentada. Os dois estão disponíveis para leitura gratuita, com recursos de áudio.',
    ],
  },
  ru: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O capítulo 1 apresenta o alfabeto russo em três grupos: as letras idênticas ao português, as «falsas amigas» e as letras novas, para que você leia placas e palavras sem decorar 33 símbolos de uma vez. O capítulo 2 explica o gênero dos substantivos: o russo não tem artigos, a terminação indica o gênero, e há um protocolo de três segundos para decidir, com a armadilha do sinal brando (ь).',
      'Os dois capítulos estão disponíveis para leitura gratuita, com recursos de áudio, e levam ao curso de russo para quem quiser continuar.',
    ],
  },
  de: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O primeiro capítulo apresenta sons e letras a partir de uma cena na recepção. O segundo aborda pronomes e presente, em uma cena na cozinha de um albergue.',
      'As explicações partem de dificuldades de quem fala português. Os dois capítulos estão disponíveis para leitura gratuita, com recursos de áudio.',
    ],
  },
  es: {
    titulo: 'O que você encontra nos primeiros capítulos',
    paragrafos: [
      'O primeiro capítulo apresenta sons e ortografia a partir de uma cena na recepção. O segundo aborda pronomes, ser e estar e artigos, em uma cena no primeiro dia de trabalho.',
      'As explicações partem de dificuldades de quem fala português. Os dois capítulos estão disponíveis para leitura gratuita, com recursos de áudio.',
    ],
  },
};
