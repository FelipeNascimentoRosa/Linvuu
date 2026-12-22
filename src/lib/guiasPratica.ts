export type Pratica = {
  aula: number;
  resposta: string;
  exemplos: [texto:string, traducao:string, audio:string][];
  quiz: [frase:string, correta:string, alternativa:string, explicacao:string][];
  faq: [string,string][];
};

export const praticas: Record<string, Pratica | undefined> = {
  'en/present-perfect-ever-never-already-yet': {
    aula: 30,
    resposta: "Para perguntar se algo já aconteceu na vida, use Have you ever…? Para dizer que nunca aconteceu, use I’ve never… Já numa afirmação costuma ser already. Em perguntas sobre algo esperado, use yet no fim. Se você disser quando aconteceu, como yesterday, passe para o passado simples.",
    exemplos: [
      ["How long have you had it?","Há quanto tempo você está com isso?","/audio/en/b061e761.mp3"],
      ["I've had this pain since Monday.","Estou com essa dor desde segunda.","/audio/en/c1ff3c0d.mp3"],
      ["since I was a child","desde criança","/audio/v2/en/a0064882.mp3"],
      ["What did you do at your last job?","O que você fazia no seu último emprego?","/audio/v2/en/375bd676.mp3"],
      ["yesterday","ontem","/audio/v2/en/63fe3327.mp3"],
      ["last night","ontem à noite","/audio/v2/en/25fb1e63.mp3"],
    ],
    quiz: [
      ["Have you ___ seen snow in your life?","ever","yet","Você pergunta sobre qualquer momento até hoje. Yet no sentido de “já” costuma vir no fim."],
      ["I haven’t finished ___.","yet","never","Ainda não terminei. Com never, a frase afirmativa seria I’ve never finished."],
      ["I ___ her yesterday.","met","have met","Yesterday encerra o período. Troque I’ve met her yesterday por I met her yesterday."],
    ],
    faq: [
      ["Posso dizer I have never been to London?","Sim. Never já traz a negação. Na fala, I’ve never been to London é uma forma natural."],
      ["Already pode entrar em perguntas?","Sim. Have you finished already? pode demonstrar surpresa com a rapidez."],
      ["Por que ouço did you eat yet?","É comum no inglês americano informal. Have you eaten yet? também funciona nas variedades britânica e americana."],
      ["Qual é a diferença entre since e for?","Since Monday marca o início. For three days mede a duração. Ouça a frase sobre a dor e troque o ponto de partida pela duração."],
    ],
  },
  'de/substantivos-genero-artigo-e-plural': {
    aula: 3,
    resposta: "Aprenda cada substantivo alemão com o artigo e o plural. No nominativo singular, der marca masculino, die feminino e das neutro. No plural definido, os três usam die. O gênero em português pode enganar. Compare a criança com das Kind e repita o conjunto em voz alta.",
    exemplos: [
      ["der Name","o nome","/audio/v2/de/a5e73b53.mp3"],
      ["die Frau","a mulher","/audio/v2/de/dd5fb535.mp3"],
      ["das Kind","a criança","/audio/v2/de/58debf9b.mp3"],
      ["der Einkaufswagen","o carrinho de compras","/audio/de/5c028902.mp3"],
      ["das Pfand","o depósito retornável","/audio/de/63683f04.mp3"],
      ["Das sind Bücher.","São livros.","/audio/v2/de/95ed0640.mp3"],
    ],
    quiz: [
      ["___ Kind spielt.","Das","Die","Em português dizemos a criança. Em alemão Kind é neutro, por isso das Kind."],
      ["___ Zeitung liegt hier.","Die","Der","Zeitung é feminino. A terminação do sufixo -ung ajuda a prever die."],
      ["___ Bücher sind hier.","Die","Das","Um livro é das Buch. No plural, mudam o artigo, a vogal e a terminação."],
    ],
    faq: [
      ["O artigo faz parte da palavra?","Na escrita ele fica separado. Ao estudar, memorize uma unidade como der Name, die Namen."],
      ["Toda palavra em -chen é neutra?","O diminutivo com o sufixo -chen é neutro, como das Mädchen. Letras finais parecidas nem sempre são um sufixo."],
      ["Por que leio den Mann?","Quando Mann é objeto direto no acusativo singular, der muda para den. O gênero continua masculino."],
      ["Por que Das sind Bücher começa com das?","Nesse exemplo das aponta para os objetos. Para dizer “os livros”, use die Bücher."],
    ],
  },
  'es/preterito-imperfecto-ou-indefinido': {
    aula: 22,
    resposta: "Use o imperfecto para mostrar a cena por dentro, com hábitos, estados ou ações em andamento. Use o indefinido para contar um acontecimento como um todo. A duração sozinha não decide. Vivía allí descreve a situação. Viví allí diez años delimita uma etapa inteira da vida.",
    exemplos: [
      ["El año pasado viajé a Valencia.","No ano passado viajei para Valência.","/audio/es/116fb738.mp3"],
      ["Ayer supe la noticia por una amiga.","Ontem soube da notícia por uma amiga.","/audio/es/c11e8ceb.mp3"],
      ["Mi abuelo era alto y siempre llevaba sombrero.","Meu avô era alto e sempre usava chapéu.","/audio/es/2c660a91.mp3"],
      ["Ya sabía la noticia, pero ayer supe los detalles.","Já sabia da notícia, mas ontem soube dos detalhes.","/audio/es/407b7978.mp3"],
      ["Había mucha gente y de repente hubo un accidente.","Havia muita gente e de repente houve um acidente.","/audio/es/d379130e.mp3"],
      ["Quería ir, pero no pude.","Queria ir, mas não pude.","/audio/es/1f9ea61b.mp3"],
    ],
    quiz: [
      ["De niña, cada domingo ___ al parque con mi padre. (hábito em andamento)","iba","fui","A narradora apresenta uma rotina de infância sem delimitar uma série de visitas."],
      ["Ayer, de repente, ___ la luz. (a luz se apagou)","se apagó","se apagaba","O apagão faz a narrativa avançar. Use se apagó para marcar esse instante."],
      ["Ya lo ___ cuando me llamaste. (eu já sabia)","sabía","supe","Sabía descreve o conhecimento anterior. Supe indica aqui o momento em que fiquei sabendo."],
    ],
    faq: [
      ["Imperfecto quer dizer que a ação ficou incompleta?","Não. Apenas deixa os limites fora de foco. Leía cuando llamaste não informa se terminei a leitura."],
      ["Ayer exige indefinido?","Não. Ayer hacía frío descreve o tempo. Ayer empezó a llover apresenta uma mudança."],
      ["Era e fue podem descrever a mesma festa?","Sim. La fiesta era tranquila situa a cena. La fiesta fue tranquila resume o evento depois de encerrado."],
      ["Como traduzir “tinha muita gente”?","Para descrever a cena, diga había mucha gente. Evite traduzir o tinha impessoal brasileiro por tenía."],
    ],
  },
  'fr/passe-compose': {
    aula: 15,
    resposta: "Para contar que algo aconteceu, conjugue avoir ou être no presente e acrescente o particípio passado. J’ai mangé significa “comi”. Com aller, use être e ajuste o particípio ao sujeito. Compare Paul est allé e Marie est allée. Na escuta, procure o auxiliar antes de tentar identificar o verbo.",
    exemplos: [
      ["Tu as déjà mangé ?","Você já comeu?","/audio/v2/fr/bb0ecdd9.mp3"],
      ["J'ai apporté mon sac.","Trouxe minha sacola.","/audio/fr/e386c861.mp3"],
      ["J'ai perdu mon passeport.","Perdi meu passaporte.","/audio/fr/b2d992b5.mp3"],
      ["Vous avez réservé ?","Você fez reserva?","/audio/fr/c0ffc75d.mp3"],
      ["Bonjour, vous avez choisi ?","Olá, já escolheu?","/audio/fr/5d577dc5.mp3"],
      ["Nous avons une réservation pour vingt heures.","Temos uma reserva para as oito da noite.","/audio/fr/4e6e3594.mp3"],
    ],
    quiz: [
      ["Hier, j’___ perdu mes clés. (passé composé)","ai","avais","Para contar a perda como evento principal, use j’ai perdu. J’avais perdu indicaria uma perda anterior a outro momento passado."],
      ["Léa est ___ à Lyon.","allée","allé","Com aller, o particípio concorda com Léa. O e final aparece na escrita."],
      ["Nous ___ réservé une table.","avons","sommes","Réserver usa avoir. Em vez de nous sommes réservé une table, diga nous avons réservé une table."],
    ],
    faq: [
      ["Como faço a negativa?","Coloque ne e pas ao redor do auxiliar. Je n’ai pas mangé significa “não comi”."],
      ["Todo verbo de movimento usa être?","Não. J’ai couru significa “corri”. Memorize o auxiliar com o verbo, como je suis parti e j’ai couru."],
      ["Como diferenciar temos de fizemos uma reserva?","Nous avons une réservation traz um substantivo. Em nous avons réservé, réservé é o particípio que expressa a ação."],
      ["Com avoir o particípio nunca varia?","Pode variar quando o objeto direto vem antes. Compare j’ai pris les clés e les clés que j’ai prises."],
    ],
  },
  'it/passato-prossimo': {
    aula: 17,
    resposta: "Para contar uma ação concluída em italiano, combine o presente de avere ou essere com o particípio. Ho perso il passaporto equivale a “perdi o passaporte”. Com uscire, use essere. A terminação de uscito mostra quem saiu, mesmo quando o pronome não aparece na frase.",
    exemplos: [
      ["Ho portato la mia borsa.","Trouxe minha bolsa.","/audio/it/8fc71302.mp3"],
      ["Ho perso la coincidenza.","Perdi a conexão.","/audio/it/e4c483bd.mp3"],
      ["Ho perso il passaporto.","Perdi o passaporte.","/audio/it/46ae5f9c.mp3"],
      ["Finita la lezione, siamo usciti","Quando a aula acabou, saímos.","/audio/it/dcd26e15.mp3"],
      ["Ha detto che sarebbe venuto","Disse que viria.","/audio/it/86cd35a9.mp3"],
      ["Buongiorno, ha trovato tutto?","Bom dia, encontrou tudo?","/audio/it/4a85c2d4.mp3"],
    ],
    quiz: [
      ["Ieri ___ perso il treno.","ho","sono","Perdere com objeto direto pede avere. Para “perdi o trem”, diga ho perso il treno."],
      ["Anna e Giulia sono ___ presto.","uscite","usciti","São duas mulheres. Com essere, o particípio acompanha o feminino plural."],
      ["Marco ___ preso un caffè.","ha","è","Prendere forma ha preso. Preso é irregular, por isso evite prenduto."],
    ],
    faq: [
      ["Como digo “eu fui”?","Para indicar deslocamento, diga sono andato ou sono andata. Para “fui professor”, use sono stato insegnante ou sono stata insegnante."],
      ["O que muda entre ho e ha?","Ho acompanha io. Ha acompanha lui, lei ou o tratamento formal Lei, como na pergunta da loja."],
      ["Todo deslocamento pede essere?","Não. Para “caminhei por uma hora”, diga ho camminato per un’ora."],
      ["Posso usar passato prossimo com ieri?","Sim. Ieri ho lavorato significa “ontem trabalhei”. A indicação de ontem combina com esse tempo italiano."],
    ],
  },
  'ru/alfabeto-russo': {
    aula: 1,
    resposta: "O alfabeto russo tem 33 letras. Comece pelas formas familiares А, К, М, О e Т. Depois treine as que enganam o leitor brasileiro, como Н, que representa um som de n, e С, que soa como s em нос. Só então combine letras novas em palavras curtas.",
    exemplos: [
      ["нос","nariz","/audio/v2/ru/79620e8a.mp3"],
      ["там","lá","/audio/v2/ru/cc6f16d6.mp3"],
      ["Э́то ма́ма.","Esta é a mamãe.","/audio/v2/ru/3ccafc45.mp3"],
      ["Э́то окно́.","Isto é uma janela.","/audio/v2/ru/1b54337e.mp3"],
      ["Э́то Москва́.","Esta é Moscou.","/audio/v2/ru/0fdf2d11.mp3"],
      ["день","dia","/audio/v2/ru/e289bda4.mp3"],
    ],
    quiz: [
      ["Em нос, qual é o som inicial?","n","r","Н lembra o H latino na forma, mas representa n. Ouça нос e isole o início."],
      ["Qual letra termina там?","М","Т","Leia da esquerda para a direita. Т inicia a palavra e М fecha a sílaba com os lábios juntos."],
      ["Em окно́, qual sílaba é tônica?","но́","ок","O acento de estudo cai no segundo о. Ouça como o primeiro о átono se aproxima de a."],
    ],
    faq: [
      ["Quais são os cinco pares de vogais?","А–Я, О–Ё, У–Ю, Э–Е e Ы–И. A segunda coluna costuma indicar suavização da consoante anterior. O comportamento depende da posição e da consoante."],
      ["И, Ы e Й são três tipos de i?","И e Ы são letras vocálicas distintas. Й é uma consoante que lembra o som final de “pai”."],
      ["Por que день termina em ь?","O sinal brando indica que o н anterior é suave. Evite acrescentar uma vogal depois dele."],
      ["Preciso escrever os acentos em russo?","Nos materiais de estudo eles indicam a sílaba forte. Na escrita cotidiana normalmente desaparecem. Os dois pontos de ё fazem parte da letra."],
    ],
  },
  'br/comparing-instructions-por-and-para': {
    aula: 31,
    resposta: "Use para to point to a goal, destination or intended recipient. Use por to explain a cause, route or agent. In English, “for” can express either idea. Compare fiz isso para você, meaning you were the intended recipient, with fiz isso por você, meaning I acted on your behalf.",
    exemplos: [
      ["Dom Casmurro foi escrito por Machado de Assis.","Machado de Assis wrote Dom Casmurro.","/audio/v2/br/3ecb021e.mp3"],
      ["Os ingressos são vendidos pela internet.","Tickets are sold online.","/audio/v2/br/8306a21b.mp3"],
      ["Alugam-se quartos para estudantes.","Rooms are available for students to rent.","/audio/v2/br/5287c4e6.mp3"],
      ["Pedi para eles esperarem na recepção.","I asked them to wait at reception.","/audio/v2/br/bc5d5767.mp3"],
      ["Para nós fazermos o jantar, precisamos de tempo.","We need time to make dinner.","/audio/v2/br/c7e30742.mp3"],
      ["Por termos chegado tarde, perdemos o início do filme.","We missed the start of the movie because we arrived late.","/audio/v2/br/d5a82d7b.mp3"],
    ],
    quiz: [
      ["Este presente é ___ você. (intended recipient)","para","por","The gift is meant to reach you. Use para to name its recipient."],
      ["O livro foi escrito ___ Machado de Assis.","por","para","Machado is the author. Para would make him the intended reader."],
      ["Estudo ___ entender as letras das músicas.","para","por","Understanding lyrics is the goal. Use para plus the infinitive to express purpose."],
    ],
    faq: [
      ["Does para always mean “for”?","No. Vou para casa means “I’m going home”. Here para points to a destination."],
      ["Where does pela come from?","Por combines with a to make pela. In pela internet, the internet is the channel used to sell tickets."],
      ["Can I say pra instead of para?","Pra is common in informal Brazilian speech. Use para when you want a more formal written style."],
      ["Why does the verb change in para nós fazermos?","The personal infinitive marks who will act. Compare para eu fazer with para nós fazermos."],
    ],
  },
  'it/pronomes-diretos-e-indiretos': {
    aula: 23,
    resposta: "Em italiano, descubra primeiro o que o verbo pede. Vedo Marta vira la vedo, porque vejo alguém. Scrivo a Marta vira le scrivo, porque escrevo a alguém. Para distinguir os dois usos de mi, troque a primeira pessoa por Marta e veja se aparece a preposição a.",
    exemplos: [
      ["Mi può portare a questo indirizzo?","Pode me levar a este endereço?","/audio/it/3dd271d5.mp3"],
      ["Le serve una busta?","Precisa de uma sacola?","/audio/it/c6d0663f.mp3"],
      ["Mi può aprire il bagagliaio?","Pode abrir o porta-malas para mim?","/audio/it/4b26ac44.mp3"],
      ["Mi può dire quando devo scendere?","Pode me dizer quando devo descer?","/audio/it/4c87639b.mp3"],
      ["Cosa mi consiglia?","O que me recomenda?","/audio/it/5929320f.mp3"],
      ["Mi porta un bicchiere d'acqua?","Pode me trazer um copo de água?","/audio/it/8193bb29.mp3"],
    ],
    quiz: [
      ["Vedo Giulia ogni giorno. → ___ vedo ogni giorno.","La","Le","Vedere pede objeto direto. Para “eu a vejo”, use la vedo."],
      ["Scrivo a Marco. → ___ scrivo.","Gli","Lo","Marco recebe a mensagem. A Marco vira gli, por isso diga gli scrivo."],
      ["Porto le chiavi a Sara. → ___ porto le chiavi.","Le","La","As chaves são o objeto direto. Sara recebe as chaves, então a Sara vira le."],
    ],
    faq: [
      ["Mi é direto ou indireto?","Depende do verbo. Em mi vede, a pessoa me vê. Em mi scrive, escreve para mim."],
      ["Le sempre significa “para ela”?","Também pode substituir um objeto direto feminino plural. Compro le mele vira le compro."],
      ["Por que Le serve una busta usa Le?","É tratamento formal. A sacola é o sujeito de serve. Le indica a pessoa que precisa dela."],
      ["Onde coloco o pronome com potere?","As duas posições são possíveis. Mi può aiutare? e Può aiutarmi? significam “Pode me ajudar?”."],
    ],
  },
};
