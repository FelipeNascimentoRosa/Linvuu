export interface EnglishQuestionItem {
  readonly path: string;
  readonly language: string;
  readonly lang: string;
  readonly cefr: 'A1' | 'A2' | 'B1';
  readonly lesson: number;
  readonly session: number;
  readonly title: string;
  readonly heading: string;
  readonly description: string;
  readonly summary: string;
  readonly scene: string;
  readonly pairs: readonly (readonly [string, string, string])[];
  readonly table: {
    readonly caption: string;
    readonly columns: readonly [string, string, string];
    readonly rows: readonly (readonly [string, string, string])[];
  };
  readonly tip: string;
  readonly note: string;
  readonly corpus: readonly [string, string];
  readonly tasks: readonly (readonly [string, readonly [string, string], number, string])[];
  readonly transfer: string;
  readonly model: string;
}

export const questions: readonly EnglishQuestionItem[] = [
  {
    path:'/gramatica/ru/cyrillic-letters-that-look-english',language:'Russian',lang:'ru',cefr:'A1',lesson:4,session:2,
    title:'Russian letters that look like English letters',
    heading:'Why does РОТ sound like “rot” instead of “pot”?',
    description:'Read your first Russian signs with Cyrillic Р, Н, В, С, У and Х. Find the stressed vowel, keep ё in view and decode a new word without a chart.',
    summary:'Your eyes know the shape of Р. Your mouth wants to say English P. Try a quick tap or trill of the tongue instead. Рот means mouth. The English spelling “rot” is only a rough cue for the consonants.',
    scene:'You see РЕСТОРАН on a sign. Cover the ending. The first three letters give you r, a vowel and s. Now uncover the ending and look at the last letter. Н is n.',
    pairs:[
      ['рот','mouth','Р is r. The single vowel carries the stress.'],
      ['нос','nose','Н is n and С is s. Neither letter works like its English lookalike here.'],
      ['во́т он!','There he is!','В gives v. Read the first word as one beat.'],
      ['у́хо','ear','У sounds roughly like oo in food. Х is the friction sound in Scottish loch.']
    ],
    table:{caption:'Three passes through a sign',columns:['Sign','Reading copy','What to notice'],rows:[
      ['БАНК','банк','Б is b. Н is n. This is a bank.'],
      ['РЕСТОРАН','рестора́н','Stress the last vowel. This is a restaurant.'],
      ['ВЫХОД','вы́ход','В is v and Х is the sound in loch. Final д sounds like т here. This is the exit.']
    ]},
    tip:'Try your first pair without transliteration. Все means everyone. Всё means everything in the contrast Все здесь (everyone is here) and Всё здесь (everything is here). Keep both dots when you write ё.',
    note:'The acute accent in рестора́н is a reading aid. Ordinary signs omit it. In у́хо, the final unstressed о is reduced. Reading every о as a full stressed vowel makes the word harder to recognise by ear.',
    corpus:['Does В always sound like v?','Compare вот with вход (entrance). Before the voiceless х, в sounds like f. Learn the basic sound first, then listen for its neighbours.'],
    tasks:[
      ['Which word starts with an n sound?',['нос','рот'],0,'Н starts нос. Р starts рот with an r sound.'],
      ['Which sign marks the exit?',['ВХОД','ВЫХОД'],1,'Notice the extra Ы after В in ВЫХОД. ВХОД is the entrance.']
    ],
    transfer:'Read СОН before checking the answer. Which consonant comes last?',
    model:'Сон means sleep or a dream. С is s, О is stressed and Н is n.'
  },
  {
    path:'/gramatica/ru/russian-accusative-animate-inanimate',language:'Russian',lang:'ru',cefr:'A1',lesson:14,session:1,
    title:'Russian accusative for people and things',
    heading:'Why do I see бра́та but still see стол?',
    description:'Find the object before changing Russian endings. Compare брат, стол and книга, then practise asking for a new book and spotting people in a crowd.',
    summary:'English changes “he” to “him” in “I see him”. Russian can also change a noun. Start with the person doing the seeing. Then find who or what comes into view. That object takes the accusative with ви́деть.',
    scene:'Your brother is standing beside a table with a book on it. Keep “I see” fixed. Each time you point, choose the noun again.',
    pairs:[
      ['Брат ви́дит стол.','My brother sees a table.','Брат does the seeing. Стол is the object even though its form looks unchanged.'],
      ['Я ви́жу бра́та.','I see my brother.','Брат is now the object. This animate masculine singular noun takes the genitive form in the accusative.'],
      ['Я ви́жу кни́гу.','I see a book.','Кни́га ends in -а. Replace it with -у.'],
      ['Я ви́жу ма́му.','I see my mother.','The stress stays on the first syllable in ма́ма and ма́му. The ending changes just as in кни́гу, even though the person is animate.']
    ],
    table:{caption:'Read across from the subject form to the object',columns:['Subject form','I see one','I see more than one'],rows:[
      ['но́вый стол','но́вый стол','но́вые столы́'],
      ['но́вый студе́нт','но́вого студе́нта','но́вых студе́нтов'],
      ['но́вая кни́га','но́вую кни́гу','но́вые кни́ги'],
      ['но́вая студе́нтка','но́вую студе́нтку','но́вых студе́нток']
    ]},
    tip:'For the regular masculine consonant pattern, compare стол and брат. In the plural, check animacy across genders. Animate objects take genitive plural forms. Inanimate objects take nominative plural forms.',
    note:'Two nouns ending in ь can behave differently. Я ви́жу коня́ (I see a horse) starts from masculine конь. Я ви́жу дверь (I see a door) starts from feminine дверь. Learn gender with the noun.',
    corpus:['Does the adjective change too?','Compare Вот но́вая кни́га with Да́йте, пожа́луйста, но́вую кни́гу. Both words in the request show the role of the object.'],
    tasks:[
      ['You see one male student.',['Я ви́жу студе́нт.','Я ви́жу студе́нта.'],1,'Студе́нт is animate and follows the masculine consonant pattern.'],
      ['You see several books.',['Я ви́жу кни́ги.','Я ви́жу книг.'],0,'These inanimate plural objects have the same form as the nominative plural.']
    ],
    transfer:'Ask for a blue pen instead of a new book. Start from си́няя ру́чка.',
    model:'Да́йте, пожа́луйста, си́нюю ру́чку.'
  },
  {
    path:'/gramatica/de/zum-bahnhof-vs-am-bahnhof',language:'German',lang:'de',cefr:'A2',lesson:28,session:2,
    title:'Zum Bahnhof or am Bahnhof? Directions in German',
    heading:'If I’m walking to the station, why is Bahnhof in the dative?',
    description:'Compare zum Bahnhof, am Bahnhof, in den Park and im Park. Give directions in German and decide when moving changes the case and when it doesn’t.',
    summary:'Start with the preposition. Zu takes the dative even when you are heading somewhere. With a two-way preposition like in, ask whether you enter a space or do something inside it.',
    scene:'A friend is waiting by the station. You text twice, first on the way and then when you get there. Later you both go for a run.',
    pairs:[
      ['Ich gehe zum Bahnhof.','I’m walking to the station.','Zum is zu dem. You name a destination without saying whether you go inside.'],
      ['Ich warte am Bahnhof.','I’m waiting at the station.','Am is an dem. Agree on a more precise meeting point if the station is busy.'],
      ['Wir laufen in den Park.','We run into the park.','In plus accusative gives the destination. Picture crossing the park gate.'],
      ['Wir laufen im Park.','We run in the park.','Im is in dem. Your feet still move. The park is where the run takes place.']
    ],
    table:{caption:'Keep the article attached to the place',columns:['One place','More than one','Heading there'],rows:[
      ['der Bahnhof','die Bahnhöfe','zum Bahnhof'],
      ['die Haltestelle','die Haltestellen','zur Haltestelle'],
      ['das Hotel','die Hotels','zum Hotel']
    ]},
    tip:'English “at” is a starting point, not a translation rule. Am Bahnhof places you at the station. Im Bahnhof puts you inside the building. In den Bahnhof makes the interior your destination.',
    note:'The nine two-way prepositions are an, auf, hinter, in, neben, über, unter, vor and zwischen. Use the location versus destination question for spatial uses. Zu is outside this group.',
    corpus:['What if I walk all the way through the park?','Ich gehe durch den Park describes the route. Durch takes the accusative. You can add a destination separately in Ich gehe durch den Park zum Bahnhof.'],
    tasks:[
      ['You are already inside the park and jogging laps.',['Ich jogge im Park.','Ich jogge in den Park.'],0,'The park contains the whole activity. Im marks the setting.'],
      ['Head to the bus stop. The noun is die Haltestelle.',['Ich gehe zu die Haltestelle.','Ich gehe zur Haltestelle.'],1,'Zu requires dative. Die becomes der here, and zu der contracts to zur.']
    ],
    transfer:'Text a friend that you are going to the hotel. Then say you are waiting inside it.',
    model:'Ich gehe zum Hotel. Jetzt warte ich im Hotel.'
  },
  {
    path:'/gramatica/de/gestern-perfekt-word-order',language:'German',lang:'de',cefr:'A2',lesson:23,session:1,
    title:'Gestern bin ich or ich bin? German word order',
    heading:'Why does “yesterday I arrived” become “gestern bin ich angekommen”?',
    description:'Retell a train journey in German. Put gestern first, choose haben or sein and see where a separable prefix goes in the present and the Perfekt.',
    summary:'In an ordinary German main statement the finite verb takes the second slot. If gestern takes the first, bin comes next and ich follows. The participle angekommen closes this short sentence.',
    scene:'Your host asks why you missed dinner. Start with the train time, then tell the story from your point of view.',
    pairs:[
      ['Der Zug fährt um acht ab.','The train leaves at eight.','Abfahren splits. Fährt carries the tense and ab waits at the end.'],
      ['Gestern ist der Zug um acht abgefahren.','Yesterday the train left at eight.','Ist now carries the tense. Ab and gefahren form one written word.'],
      ['Ich bin spät angekommen.','I arrived late.','With ich first, bin follows it. Ankommen takes sein in the Perfekt.'],
      ['Gestern Abend bin ich spät angekommen.','Yesterday evening I arrived late.','Gestern Abend is one time phrase. Second slot does not mean second word.']
    ],
    table:{caption:'Keep each verb with its past form',columns:['Infinitive','Present','Perfekt'],rows:[
      ['abfahren','Der Zug fährt ab.','Der Zug ist abgefahren.'],
      ['ankommen','Ich komme an.','Ich bin angekommen.'],
      ['anrufen','Ich rufe dich an.','Ich habe dich angerufen.']
    ]},
    tip:'English “Yesterday I called you” leaves the subject before the verb. German uses Gestern habe ich dich angerufen. For a yes-or-no question, move the auxiliary first instead. Hast du mich angerufen?',
    note:'A separable prefix does not choose the auxiliary. Both ankommen and anrufen start with an. Learn ist angekommen and hat angerufen as pairs. Lesson 21, session 3 covers separable participles.',
    corpus:['What happens after weil?','In standard written German the finite verb goes to the end of the weil clause. Ich habe dich angerufen, weil ich spät angekommen bin. Compare the independent statement Ich bin spät angekommen.'],
    tasks:[
      ['Begin with the entire time phrase gestern Morgen.',['Gestern Morgen ich bin angekommen.','Gestern Morgen bin ich angekommen.'],1,'Morgen belongs with gestern. Bin follows that whole phrase.'],
      ['Say you called your host yesterday.',['Gestern habe ich meinen Gastgeber angerufen.','Gestern bin ich meinen Gastgeber angerufen.'],0,'Use haben with anrufen. Keep angerufen together.']
    ],
    transfer:'Start with yesterday evening. Say you arrived at nine and then called your sister.',
    model:'Gestern Abend bin ich um neun angekommen. Dann habe ich meine Schwester angerufen.'
  },
  {
    path:'/gramatica/fr/du-cafe-vs-un-cafe',language:'French',lang:'fr',cefr:'A1',lesson:9,session:1,
    title:'Du café or un café? Ordering coffee in French',
    heading:'Why does the waiter say “un café” when I learned “du café”?',
    description:'Order coffee in French, ask for milk and change one cup to two. Hear a café offer and practise choosing du, un or le as the meaning changes.',
    summary:'Du café tells us what you drink. Un café counts one serving. English makes exactly this switch in “I drink coffee” and “Two coffees, please.”',
    scene:'At breakfast your host has a pot on the table. Later you and a friend order at a counter. The coffee is the same. What do you need the other person to know?',
    pairs:[
      ['Tu veux du café ?','Want some coffee?','A pour from the pot. No serving size is specified.'],
      ['Un café, s’il vous plaît.','A coffee, please.','One order. Specify the size or style if it matters.'],
      ['Deux cafés, dont un décaféiné.','Two coffees, one of them decaf.','Count the drinks. The plural s is silent.'],
      ['J’aime le café.','I like coffee.','For a general preference French uses the definite article where English often has none.']
    ],
    table:{caption:'What goes in the cup?',columns:['Some','A measure','At the counter'],rows:[
      ['du café','une tasse de café','Un café, merci.'],
      ['du lait','un peu de lait','Avec du lait, s’il vous plaît.'],
      ['de l’eau','un verre d’eau','Deux verres d’eau, merci.']
    ]},
    tip:'After a measure, use de or d’ directly before the substance. Une tasse de café tells you what fills the cup. Une tasse du café que tu as préparé picks out a particular batch.',
    note:'In le prix du café (the price of coffee), du combines de and le. Try replacing café with eau. Le prix de l’eau still means the price of something. The sentence is about a price, not a portion.',
    corpus:['Does un café always mean a drink?','Look at the verb. On commande un café orders a drink. On entre dans un café means we walk into a café.'],
    tasks:[
      ['You are describing what you drink every morning, with no count.',['Je bois du café.','Je bois un café.'],0,'Un café adds a count of one. Du leaves the amount open.'],
      ['Your friend wants one too. Ask for two servings.',['Du café pour deux.','Deux cafés, s’il vous plaît.'],1,'Pour deux says who will share it. Deux cafés explicitly orders two drinks.']
    ],
    transfer:'Ask for one coffee and a little milk on the side.',
    model:'Un café avec un peu de lait à côté, s’il vous plaît.'
  },
  {
    path:'/gramatica/fr/pas-de-vs-pas-du',language:'French',lang:'fr',cefr:'A1',lesson:4,session:2,
    title:'Pas de or pas du? French negation with food',
    heading:'Why does “du café” become “pas de café” but “le café” stays?',
    description:'Decline coffee, correct a mix-up and order tea. Learn when French negatives take de or d’, when le stays and why être changes the answer.',
    summary:'When a negative rules out any amount, du, de la, de l’, un, une and des normally give way to de or d’. A definite article like le stays. With être, keep the article when identifying something.',
    scene:'You turn down a refill. The waiter thinks you dislike coffee. You like it fine. You just don’t want any tonight.',
    pairs:[
      ['Je ne veux pas de café.','I don’t want any coffee.','Je veux du café becomes a refusal.'],
      ['Je n’ai pas de tasse.','I don’t have a cup.','Even une changes when the count drops to zero.'],
      ['Je n’aime pas le café.','I don’t like coffee.','Le names the whole category. That is a much stronger message here.'],
      ['Ce n’est pas du café.','That isn’t coffee.','You are identifying the liquid with être. You might be holding tea.']
    ],
    table:{caption:'Change the message, then check the article',columns:['Starting point','Negative','Why'],rows:[
      ['Il reste de l’eau.','Il ne reste pas d’eau.','None left. De shortens before a vowel.'],
      ['J’ai des invités.','Je n’ai pas d’invités.','Zero guests. The noun stays plural.'],
      ['C’est une tisane.','Ce n’est pas une tisane.','Identity with être. Keep une.']
    ]},
    tip:'You can hear Je veux pas de café with friends. The missing ne changes the register. The de still matters. For careful writing, put ne before veux.',
    note:'A direct correction can preserve the article. Je ne veux pas du sucre, mais du miel contrasts sugar with honey. For a simple “no sugar”, use Pas de sucre, merci.',
    corpus:['What if I want only tea?','Je ne bois que du thé means “I only drink tea.” Ne… que restricts the choice. It doesn’t deny that you drink tea.'],
    tasks:[
      ['Say there is no milk left.',['Il ne reste pas du lait.','Il ne reste pas de lait.'],1,'No amount remains. Use de after pas.'],
      ['Someone mistakes your drink for milk. Correct the identity.',['Ce n’est pas du lait.','Ce n’est pas de lait.'],0,'With être, keep the same article as in C’est du lait.']
    ],
    transfer:'Turn down water and ask for an orange juice instead.',
    model:'Non merci, je ne veux pas d’eau. Je voudrais un jus d’orange, s’il vous plaît.'
  },
  {
    path:'/gramatica/es/lo-la-se-lo-se-la', language:'Spanish',lang:'es',cefr:'A2',lesson:25,session:2,
    title:'Lo, la, se lo or se la? Spanish object pronouns',
    heading:'How do I say “I gave it to her” in Spanish?',
    description:'Choose lo or la for “it” and see why le becomes se before a second pronoun. Practise giving a receipt or a bag to someone in Spanish.',
    summary:'Name the item first. A receipt (el recibo) gives you lo. A bag (la bolsa) gives you la. When le or les would come directly before lo, la, los or las, use se instead.',
    scene:'You bought a present for Paula. Your friend asks about the receipt, then about the bag. Paula stays the same. Only the item changes.',
    pairs:[
      ['Le di el recibo a Paula.','I gave Paula the receipt.','Le points to the recipient. The thing you gave is still named.'],
      ['Se lo di a Paula.','I gave it to Paula.','Lo replaces el recibo. The combination le lo becomes se lo.'],
      ['Se la di a Paula.','I gave it to Paula.','La replaces la bolsa. It tells you nothing about the gender of the person receiving it.'],
      ['Se las di a Pablo.','I gave them to Pablo.','Las can replace las entradas, the tickets. Se still marks the recipient.']
    ],
    table:{caption:'Keep the recipient and change what moves',columns:['Item','Just the item','To Paula'],rows:[
      ['el recibo','Lo guardé.','Se lo di.'],['la bolsa','La guardé.','Se la di.'],['los libros','Los guardé.','Se los di.'],['las llaves','Las guardé.','Se las di.']
    ]},
    tip:'How can I tell whether se means “to her” or “to them”?',
    note:'You often need context. Se lo di a ella and Se lo di a ellos both use se lo for a single masculine item. Add the recipient when it matters. In No lo sé, lo can stand for a whole idea. There is no missing masculine object to find.',
    corpus:['Try the same message with an infinitive','Compare Se la voy a dar and Voy a dársela. The two pronouns move together. In dársela, the written accent keeps the stress on dar.'],
    tasks:[
      ['You gave Ana la llave. Which pronoun pair refers to the key and its recipient?',['Se lo di.','Se la di.'],1,'The key is la llave. Ana is the recipient in either version.'],
      ['You gave two books to one person. Which sentence fits?',['Se los di.','Se lo di.'],0,'Los tracks the two books. The number of recipients does not determine the object pronoun.']
    ],
    transfer:'Give the tickets (las entradas) to your brother. Tell a friend you already gave them to him without repeating entradas.',
    model:'Ya se las di a mi hermano.'
  },
  {
    path:'/gramatica/es/preterite-vs-imperfect',language:'Spanish',lang:'es',cefr:'A2',lesson:22,session:1,
    title:'Spanish preterite vs imperfect in a travel story',
    heading:'Should I say esperaba or esperé for “I waited”?',
    description:'Tell a story in Spanish with esperaba, esperé and llegó. Compare a scene in progress with a completed wait, then retell it from another viewpoint.',
    summary:'Esperaba puts the listener inside the wait. Esperé presents the wait as a whole. English “I waited” can describe either a repeated habit or one finished wait, so decide what your listener needs to picture.',
    scene:'A friend thinks you missed the train. Explain what you were doing when it arrived, then say how long you waited.',
    pairs:[
      ['Esperaba el tren cuando me llamaste.','I was waiting for the train when you called.','The call happened inside the wait. Esperaba leaves its endpoint open.'],
      ['Esperé veinte minutos y me fui.','I waited twenty minutes and left.','You report two completed steps in sequence.'],
      ['De niño esperaba aquí todos los viernes.','As a boy I used to wait here every Friday.','The point is a past routine. A female speaker could say de niña.'],
      ['Durante un mes esperé aquí todos los viernes.','For a month I waited here every Friday.','Even repeated actions can be viewed as one bounded series.']
    ],
    table:{caption:'Two views of the same trip',columns:['Meaning','Inside the scene','Whole event'],rows:[
      ['wait','esperaba','esperé'],['travel','viajaba','viajé'],['leave','salía','salí'],['be at the station','estaba en la estación','estuve en la estación']
    ]},
    tip:'Does hoy always require he perdido?',
    note:'No. For a train missed earlier today, you may hear Hoy he perdido el tren in Madrid and Hoy perdí el tren in Buenos Aires. These are tendencies, not borders. The choice also depends on the speaker and how the event connects to the present. Neither form is the imperfect.',
    corpus:['A second way to set the scene','Estaba esperando el tren makes the ongoing activity explicit. Esperaba el tren works too. Neither tells you whether the train eventually came.'],
    tasks:[
      ['Set the scene behind a phone call. Which form puts us inside the wait?',['Esperaba el autobús.','Esperé el autobús y me fui.'],0,'The first leaves the wait in progress. The second reports a completed sequence.'],
      ['Report two completed steps. Which version does that?',['Compraba el billete cuando…','Compré el billete y subí al tren.'],1,'Compré and subí move the story forward. Compraba sets up an event during the purchase.']
    ],
    transfer:'A friend called while you were looking for your passport. Tell the story, then add that you found it.',
    model:'Buscaba mi pasaporte cuando me llamaste. Al final lo encontré.'
  },

  {
    path: '/gramatica/br/a-gente-vs-nos', language: 'Brazilian Portuguese', lang: 'pt-BR', cefr: 'A1', lesson: 2, session: 1,
    title: 'A gente vs nós: how to say “we” in Brazil',
    heading: 'Why do Brazilians say a gente vai instead of a gente vamos?',
    description: 'Learn the difference between a gente and nós in Brazilian Portuguese: verb endings, everyday vs formal register and quick interactive practice.',
    summary: 'Both a gente and nós can mean “we”. In everyday Brazilian Portuguese, a gente takes the same verb form as ela. With nós, use the first-person plural.',
    scene: 'Two friends are leaving a café. One asks how they will get home. Listen for the subject in these replies.',
    pairs: [
      ['A gente é de São Paulo.', 'We’re from São Paulo.', 'É is singular in form, even though two or more people are speaking.'],
      ['Nós somos amigos', 'We are friends.', 'Somos already signals “we”, so Brazilians can also drop nós in writing.'],
      ['A gente foi a pé ontem.', 'We walked yesterday.', 'The same pattern works in the past. With nós, foi becomes fomos.'],
    ],
    table: {
      caption: 'Comparing a gente and nós across tenses',
      columns: ['Portuguese form', 'Verb ending used', 'Typical register'],
      rows: [
        ['a gente vai / trabalha / foi', '3rd-person singular (like ela)', 'Everyday speech and messages'],
        ['nós vamos / trabalhamos / fomos', '1st-person plural (-mos)', 'Formal writing, speeches and careful speech'],
        ['depois da gente / conosco', 'Preposition + a gente vs conosco', 'Spoken Brazilian vs formal prose'],
      ],
    },
    tip: 'Is gente always “we”?',
    note: 'No. Without the article a, gente means “people”, as in Tem muita gente aqui (“There are lots of people here”). In Gente, vamos?, the speaker is addressing the group: “Everyone, shall we go?” In a formal report, nós is usually the safer choice.',
    corpus: [
      'FSI Brazilian Portuguese · Public Domain (17 U.S.C. § 105)',
      'Mid-twentieth-century FSI drills still teach nós first, whereas modern open dialogue corpora (Tatoeba CC BY 2.0 FR / CC0) show a gente dominating informal Brazilian speech. Knowing both lets you read formal prose and sound natural in conversation.',
    ],
    tasks: [
      ['A gente ___ perto daqui. (We live nearby.)', ['moramos', 'mora'], 1, 'A gente takes mora, just like ela. Nós moramos is the other way to say it.'],
      ['Rewrite A gente foi cedo with nós.', ['Nós fomos cedo.', 'Nós foi cedo.'], 0, 'The people and the time stay the same. Only the subject and the verb form change.'],
    ],
    transfer: 'Tell a friend “We work here” in two ways.', model: 'A gente trabalha aqui. / Nós trabalhamos aqui.',
  },
  {
    path: '/gramatica/br/tem-vs-ha-there-is', language: 'Brazilian Portuguese', lang: 'pt-BR', cefr: 'A1', lesson: 5, session: 3,
    title: 'Tem vs há: saying “there is” in Portuguese',
    heading: 'How do Brazilians say “there is” and “there are”?',
    description: 'How to say “there is” and “there are” in Brazilian Portuguese: invariable tem in speech, formal há and existe/existem, with examples and tasks.',
    summary: 'In spoken Brazilian Portuguese, invariable tem covers both “there is” and “there are”. Formal writing uses há (invariable) or existe / existem (which agree).',
    scene: 'You walk into a bakery in Rio and then ask for a bank down the street. Notice that tem stays singular even with plural nouns.',
    pairs: [
      ['Tem pão fresco?', 'Is there fresh bread?', 'No subject comes before tem. In speech, tem introduces what exists or is available.'],
      ['Tem um banco aqui?', 'Is there a bank near here?', 'The same verb asks whether a place exists in the neighbourhood.'],
      ['Há duas vagas disponíveis.', 'There are two openings available.', 'Job notices and news articles prefer há, which also stays singular before plural nouns.'],
    ],
    table: {
      caption: 'Three ways to express existence in Brazilian Portuguese',
      columns: ['Example', 'Plural rule', 'When Brazilians use it'],
      rows: [
        ['Tem café. / Tem duas mesas.', 'Stays singular (tem)', 'Everyday conversation, shops and messages'],
        ['Há um problema. / Há dois problemas.', 'Stays singular (há)', 'News, signs, academic and formal writing'],
        ['Existe saída. / Existem saídas.', 'Agrees (existe / existem)', 'Neutral speech and writing when stressing existence'],
      ],
    },
    tip: 'Does tem also mean “have”?',
    note: 'Yes. Ela tem três filhos means “She has three children.” Context and the presence of a person as subject tell you whether tem means “has” or “there is / there are”. In the past, spoken Brazilian Portuguese uses tinha (“there was / there were”).',
    corpus: [
      'Tatoeba Corpus (CC BY 2.0 FR / CC0) & FSI Portuguese (Public Domain)',
      'In written public-domain prose from Project Gutenberg, há outnumbers impersonal tem, whereas contemporary Brazilian dialogue pairs in Tatoeba overwhelmingly use tem and não tem for everyday availability.',
    ],
    tasks: [
      ['Everyday speech: “There are three chairs here.” ___ três cadeiras aqui.', ['Têm', 'Tem'], 1, 'Impersonal tem (“there is / there are”) stays singular without a circumflex, even before plural nouns.'],
      ['Formal job notice: “There are new rules.” ___ novas regras.', ['Há', 'Hão'], 0, 'Impersonal haver for existence is invariable: há works for both singular and plural.'],
    ],
    transfer: 'Ask at a café “Is there coffee?” in everyday Brazilian Portuguese, then write the formal version.', model: 'Tem café? / Há café?',
  },
  {
    path: '/gramatica/br/saber-vs-conhecer', language: 'Brazilian Portuguese', lang: 'pt-BR', cefr: 'A1', lesson: 12, session: 3,
    title: 'Saber vs conhecer in Brazilian Portuguese',
    heading: 'When do I use saber vs conhecer in Brazilian Portuguese?',
    description: 'Saber vs conhecer in Brazilian Portuguese explained in English: facts and skills vs familiarity with people and places, with audio and practice.',
    summary: 'Use saber for facts, information and learned skills (saber + infinitive). Use conhecer for people, places and works you have met, visited or experienced.',
    scene: 'Someone asks about Camila and where she lives. Watch how knowing a fact separates from knowing a person.',
    pairs: [
      ['Eu sei o endereço.', 'I know the address.', 'An address is a piece of information, so Portuguese uses saber (eu sei).'],
      ['Você conhece a Camila? — Conheço. Eu a vejo todo dia.', 'Do you know Camila? — I do. I see her every day.', 'Use conhecer for people you have met. Notice there is no preposition “a” before a person, only the optional article a.'],
      ['Não sei por que ele saiu.', 'I don’t know why he left.', 'Clauses starting with onde, quando, como, por que or se take saber, not conhecer.'],
    ],
    table: {
      caption: 'Choosing between saber and conhecer',
      columns: ['Example', 'What you know', 'Verb and irregular eu form'],
      rows: [
        ['Eu sei nadar. / Sei onde fica.', 'A skill or a piece of information', 'saber → eu sei'],
        ['Conheço São Paulo.', 'A city or place you have visited', 'conhecer → eu conheço'],
        ['Eu não os conheço.', 'Acquaintance with people', 'conhecer + direct object (no personal a)'],
      ],
    },
    tip: 'If you know Spanish, watch out for the personal “a”',
    note: 'Spanish requires conocer a María, with the preposition a. Brazilian Portuguese does not use a personal preposition before direct objects: say Conheço Maria or Conheço a Maria (where a is simply the definite article “the”, matching o Pedro).',
    corpus: [
      'Open English WordNet (CC BY 4.0) & Tatoeba Corpus (CC BY 2.0 FR)',
      'WordNet splits English “know” into cognitive fact/skill senses and familiarity/acquaintance senses—the exact boundary between saber and conhecer across Lusophone and Romance corpora.',
    ],
    tasks: [
      ['“I know how to drive.” Eu ___ dirigir.', ['conheço', 'sei'], 1, 'Skills take saber followed directly by the infinitive—no como needed unless you mean the manner.'],
      ['“Have you ever been to Bahia?” Você ___ a Bahia?', ['sabe', 'conhece'], 1, 'Familiarity with a place you visit takes conhecer.'],
    ],
    transfer: 'Say “I know the city, but I don’t know the address.”', model: 'Eu conheço a cidade, mas não sei o endereço.',
  },
  {
    path: '/gramatica/br/estar-gerund-vs-a-infinitive', language: 'Brazilian Portuguese', lang: 'pt-BR', cefr: 'A1', lesson: 17, session: 2,
    title: 'Estou falando vs a falar: Brazilian gerund',
    heading: 'How do you form “-ing” verbs in Brazilian Portuguese?',
    description: 'How to form “-ing” verbs in Brazilian Portuguese (estar + -ndo) compared with European Portuguese (estar a + infinitive), with clear examples.',
    summary: 'To describe an action happening right now in Brazil, pair estar with the gerund ending in -ndo (falando, comendo, abrindo). Use the simple present for habits.',
    scene: 'A colleague calls while you are in the middle of work. Compare what is happening this second with your usual routine.',
    pairs: [
      ['Estou trabalhando agora.', 'I’m working right now.', 'Drop the final -r of trabalhar and add -ndo: trabalhando.'],
      ['Trabalho de segunda a sexta.', 'I work Monday to Friday.', 'Habits and schedules use the simple present, not estar + -ndo.'],
      ['Estamos comendo pão de queijo.', 'We’re eating cheese bread.', 'Regular -er verbs end in -endo, and -ir verbs end in -indo (abrindo).'],
    ],
    table: {
      caption: 'Forming the Brazilian gerund vs European Portuguese',
      columns: ['Infinitive', 'Brazil (estar + -ndo)', 'Portugal (estar a + infinitive)'],
      rows: [
        ['falar (to speak)', 'estou falando', 'estou a falar'],
        ['comer (to eat)', 'está comendo', 'está a comer'],
        ['abrir (to open)', 'estamos abrindo', 'estamos a abrir'],
      ],
    },
    tip: 'Can I use the gerund for future plans like English “I’m flying tomorrow”?',
    note: 'Avoid it. English uses “I’m leaving tomorrow” for scheduled plans, whereas Brazilian Portuguese prefers Vou sair amanhã (ir + infinitive) or simply Saio amanhã. Reserve estar + -ndo for actions actually unfolding around the moment you speak.',
    corpus: [
      'FSI Brazilian Portuguese (Public Domain) & Project Gutenberg Shelf 46',
      'Nineteenth-century Portuguese readers on Project Gutenberg show both forms, while FSI Brazilian dialogues and modern Brazilian corpora consistently use estar + -ndo for ongoing actions.',
    ],
    tasks: [
      ['Right now: “She is studying Portuguese.” Ela ___ português agora.', ['está estudando', 'estuda'], 0, 'Agora signals an action in progress right now, so Brazil uses está estudando.'],
      ['Tomorrow’s plan: “We are travelling tomorrow.” Amanhã nós ___ viajar.', ['estamos viajando', 'vamos'], 1, 'For a planned future action, Brazilian Portuguese uses ir + infinitive (vamos viajar), not the gerund.'],
    ],
    transfer: 'Say “I am reading now” in Brazilian Portuguese.', model: 'Estou lendo agora.',
  },
  {
    path: '/gramatica/es/saber-vs-conocer', language: 'Spanish', lang: 'es', cefr: 'A1', lesson: 12, session: 3,
    title: 'Saber vs conocer: two ways to say “know”',
    heading: 'Do I use saber or conocer in Spanish?',
    description: 'Do you use saber or conocer in Spanish? Compare facts and skills against familiarity with people and places, including the personal a, with tasks.',
    summary: 'Use saber for information or knowing how to do something. Use conocer for familiarity with a person, place or thing. You can know where a place is without ever going there.',
    scene: 'A friend asks about a restaurant. You have its address but have never been inside. What can you honestly say?',
    pairs: [
      ['Sé dónde está el restaurante.', 'I know where the restaurant is.', 'The information you know is the location. Notice the accent on sé.'],
      ['No conozco el restaurante.', 'I’m not familiar with the restaurant.', 'Conozco points to familiarity with the place itself.'],
      ['Conozco a la chef, pero no sé cocinar.', 'I know the chef, but I can’t cook.', 'Use the personal a with a specific person. A skill takes saber plus an infinitive.'],
    ],
    table: {
      caption: 'Saber vs conocer at a glance',
      columns: ['Spanish pattern', 'Meaning in English', 'Key grammar signal'],
      rows: [
        ['sé / sabes + fact or question word', 'know a fact, answer or address', 'Irregular yo form: sé (with accent)'],
        ['saber + infinitive (sé nadar)', 'know how to do a skill', 'Infinitive follows directly (no cómo)'],
        ['conozco a + person / conozco + place', 'be acquainted or familiar with', 'Irregular yo: conozco; personal a for people'],
      ],
    },
    tip: 'Can I use both verbs with the same person?',
    note: 'Compare Conozco a Marta with Sé quién es Marta. You might know who a famous singer is without knowing her personally. The person has not changed. What you claim to know has.',
    corpus: [
      'FSI Spanish Basic Course (Public Domain) & Open English WordNet (CC BY 4.0)',
      'FSI Spanish drills pair conocer + a + person against saber + dónde / qué / infinitive so English speakers stop omitting the personal a before people.',
    ],
    tasks: [
      ['You can swim. Yo ___ nadar.', ['sé', 'conozco'], 0, 'Nadar is a skill. There is no need to add cómo before the infinitive here.'],
      ['You have met my brother. ¿___ a mi hermano?', ['Sabes', 'Conoces'], 1, 'The personal a introduces the person you are acquainted with.'],
    ],
    transfer: 'Say “I know Madrid, but I don’t know where the museum is.”', model: 'Conozco Madrid, pero no sé dónde está el museo.',
  },
  {
    path: '/gramatica/es/ser-vs-estar-meaning', language: 'Spanish', lang: 'es', cefr: 'A1', lesson: 10, session: 3,
    title: 'Ser vs estar: when meaning changes in Spanish',
    heading: 'Why does ser vs estar change what an adjective means?',
    description: 'Ser vs estar in Spanish when adjectives change meaning (listo, aburrido, rico) and how Spanish locates events vs objects, with quick practice.',
    summary: 'Ser classifies who or what someone is; estar reports a current state or location. With adjectives like listo or aburrido, switching the verb changes the meaning.',
    scene: 'At a morning meeting, compare describing a colleague’s character with asking how they feel today.',
    pairs: [
      ['Ella es muy inteligente.', 'She is very intelligent.', 'Ser presents intelligence as a defining quality of who she is.'],
      ['¿Cómo estás?', 'How are you doing?', 'Estar asks about someone’s current state or mood right now.'],
      ['Marta es lista, pero aún no está lista.', 'Marta is clever, but she isn’t ready yet.', 'Es lista classifies her mind; está lista reports readiness for the next step.'],
    ],
    table: {
      caption: 'Adjectives and locations that shift between ser and estar',
      columns: ['With ser (defining trait / event)', 'With estar (state / object location)', 'What changes'],
      rows: [
        ['es aburrido (it is boring)', 'está aburrido (he is bored)', 'Quality of a thing vs someone’s current mood'],
        ['es rico (he is rich / food is tasty)', 'está rico (this dish tastes great)', 'General class vs how this serving tastes'],
        ['La reunión es aquí. (takes place here)', 'Las llaves están aquí. (are sitting here)', 'Events take ser; people and objects take estar'],
      ],
    },
    tip: 'Why is “temporary vs permanent” a dangerous shortcut?',
    note: 'In Spanish, Estás muy joven (“You look really young!”) uses estar for a subjective impression, and Está muerto (“He is dead”) uses estar for a permanent result-state. Meanwhile, La fiesta es en mi casa uses ser for a two-hour party because events “take place” with ser.',
    corpus: [
      'FSI Spanish Basic Course · Public Domain (17 U.S.C. § 105)',
      'FSI Units 3–8 contrast event locations (¿Dónde es la clase?) with physical object locations (¿Dónde está el libro?), one of the highest-error pairs for English speakers.',
    ],
    tasks: [
      ['“The film is boring.” La película ___ aburrida.', ['está', 'es'], 1, 'You are describing what kind of film it is, not how it feels.'],
      ['“Where is the concert taking place?” ¿Dónde ___ el concierto?', ['es', 'está'], 0, 'Concerts, classes and weddings are events, so Spanish locates where they take place with ser.'],
    ],
    transfer: 'Say “He is clever, and he is ready.” in Spanish.', model: 'Él es listo y está listo.',
  },
  {
    path: '/gramatica/es/gustar-me-gusta-vs-me-gustan', language: 'Spanish', lang: 'es', cefr: 'A1', lesson: 16, session: 1,
    title: 'Me gusta vs me gustan: Spanish gustar guide',
    heading: 'When do I say me gusta vs me gustan in Spanish?',
    description: 'Understand Spanish gustar in English: when to use me gusta vs me gustan, indirect pronouns (me, te, le, nos) and why yo me gusta is an error.',
    summary: 'In Spanish, gustar means “to be pleasing to”. Use gusta with one thing or any infinitive verb, and gustan when the thing you like is plural.',
    scene: 'Two friends are comparing morning habits: one likes coffee and reading, the other likes long weekend books.',
    pairs: [
      ['Me gusta el café.', 'I like coffee.', 'El café is singular and acts as the grammatical subject of gusta.'],
      ['Me gustan los libros cortos.', 'I like short books.', 'Los libros cortos is plural, so gusta changes to gustan—even though “I” has not changed.'],
      ['A Marta le gusta bailar y viajar.', 'Marta likes dancing and travelling.', 'Infinitives take singular gusta, even when you list two verbs. Use a Marta, never Marta alone.'],
    ],
    table: {
      caption: 'Matching the person (pronoun) and the thing liked (verb)',
      columns: ['Who likes it', 'Singular noun or verb(s)', 'Plural noun'],
      rows: [
        ['(A mí) me', 'gusta el té / gusta leer', 'gustan las canciones'],
        ['(A ti) te', 'gusta la idea', 'gustan los idiomas'],
        ['(A él / ella / Marta) le · (A nosotros) nos', 'gusta viajar', 'gustan las películas'],
      ],
    },
    tip: 'Why is “Yo me gusta” wrong?',
    note: 'Because yo means “I” as a subject, while the subject of gustar is already the thing liked (el café). If you want emphasis or contrast—“I like tea, whereas he doesn’t”—say A mí me gusta el té, never Yo me gusta.',
    corpus: [
      'Tatoeba Corpus (CC BY 2.0 FR / CC0) & FSI Spanish (Public Domain)',
      'Across Tatoeba Spanish-English pairs, encantar (“love”), faltar (“lack / need”) and importar (“matter”) follow the exact same indirect-object structure as gustar.',
    ],
    tasks: [
      ['“I like these songs.” Me ___ estas canciones.', ['gusta', 'gustan'], 1, 'Estas canciones is plural, so the verb agrees with it: gustan.'],
      ['“We like cooking and swimming.” Nos ___ cocinar y nadar.', ['gusta', 'gustan'], 0, 'Actions expressed as infinitives take singular gusta, even when joined by y.'],
    ],
    transfer: 'Say “I like Spanish, and I like languages.” (Remember articles after gustar.)', model: 'Me gusta el español y me gustan los idiomas.',
  },
  {
    path: '/gramatica/es/por-vs-para-in-spanish', language: 'Spanish', lang: 'es', cefr: 'A2', lesson: 31, session: 2,
    title: 'Por vs para in Spanish: cause vs destination',
    heading: 'How do I choose between por and para in Spanish?',
    description: 'Por vs para in Spanish explained for English speakers: cause, exchange, route and duration vs recipient, destination, goal and deadline.',
    summary: 'Think of por as looking back at the cause, exchange, route or duration, and para as pointing forward to the recipient, destination, goal or deadline.',
    scene: 'You buy a train ticket through Madrid to deliver a gift to Ana by Friday. Every preposition in that story does a different job.',
    pairs: [
      ['Este regalo es para Ana, para el viernes.', 'This gift is for Ana, for Friday.', 'Ana is the recipient and Friday is the deadline—both point forward to an endpoint, so both take para.'],
      ['Pagué veinte euros por el boleto.', 'I paid twenty euros for the ticket.', 'Money swapped for an item is an exchange, which always takes por.'],
      ['Pasamos por el parque por la mañana.', 'We walked through the park in the morning.', 'Routes (“through / along”) and parts of the day (“in the morning”) use por.'],
    ],
    table: {
      caption: 'Core contrasts between por and para',
      columns: ['Meaning', 'Use por (cause, route, swap)', 'Use para (target, goal, deadline)'],
      rows: [
        ['People', 'Lo hice por ti. (because of / on behalf of you)', 'Es para ti. (you receive it)'],
        ['Places', 'Camino por la calle. (along / through)', 'Salgo para Lima. (headed toward)'],
        ['Time & action', 'Estudié por dos horas. (duration) · Gracias por venir.', 'Es para mañana. (deadline) · Estudio para hablar.'],
      ],
    },
    tip: 'Why is it “Gracias por…” and never “Gracias para…”?',
    note: 'When you thank someone, their action is the reason or cause of your gratitude. Causes and motives always take por: Gracias por tu ayuda (“Thanks for your help”) and Gracias por esperar (“Thanks for waiting”).',
    corpus: [
      'FSI Spanish Basic Course (Public Domain) & Project Gutenberg Shelf 46',
      'FSI drills contrast trabajar por alguien (filling in on someone’s behalf) with trabajar para alguien (working for an employer)—a clean minimal pair that anchors the whole rule.',
    ],
    tasks: [
      ['You thank a friend: “Thanks for the coffee.” Gracias ___ el café.', ['para', 'por'], 1, 'The coffee is the cause of your thanks, so Spanish uses por.'],
      ['Deadline: “The report is due Monday.” El informe es ___ el lunes.', ['para', 'por'], 0, 'Deadlines mark a forward target in time, which takes para.'],
    ],
    transfer: 'Say “This book is for you. I paid ten dollars for it.” in Spanish (use dólares).', model: 'Este libro es para ti. Pagué diez dólares por él.',
  },
  {
    path: '/gramatica/fr/depuis-vs-pendant', language: 'French', lang: 'fr', cefr: 'A2', lesson: 23, session: 1,
    title: 'Depuis vs pendant vs il y a in French',
    heading: 'How do I say “for two years” in French?',
    description: 'How to translate “for” into French: compare depuis (still continuing), pendant (completed or bounded span) and il y a (ago) with clear examples.',
    summary: 'Use depuis for a situation continuing up to your reference point, pendant for a span of time, and il y a for how long ago something happened. English “for” alone cannot decide.',
    scene: 'Imagine three neighbours talking about living in Lyon. One still lives there, one moved away and one remembers the day of the move.',
    pairs: [
      ['J’habite à Lyon depuis deux ans.', 'I’ve lived in Lyon for two years.', 'I still live there. French uses the present here, even though English uses the present perfect.'],
      ['J’ai habité à Lyon pendant deux ans.', 'I lived in Lyon for two years.', 'The two years are presented as a completed stretch of time.'],
      ['J’ai déménagé à Lyon il y a deux ans.', 'I moved to Lyon two years ago.', 'This dates the move. It says nothing about how long I stayed.'],
    ],
    table: {
      caption: 'Choosing depuis, pendant or il y a',
      columns: ['French word', 'Typical verb tense', 'Question it answers'],
      rows: [
        ['depuis + duration or start', 'Present (still true now)', 'Since when / how long so far?'],
        ['pendant + duration', 'Passé composé or future', 'For what bounded stretch of time?'],
        ['il y a + time span', 'Passé composé', 'How long ago did it happen?'],
      ],
    },
    tip: 'Does pendant always mean the action is over?',
    note: 'No. Je resterai à Lyon pendant deux semaines means “I’ll stay in Lyon for two weeks.” The stay is in the future. What matters is its duration. Depuis can also introduce a starting point, as in depuis lundi, “since Monday”.',
    corpus: [
      'FSI French Basic Course (Public Domain) & Tatoeba Corpus (CC BY 2.0 FR)',
      'In FSI French time-expression drills, learners practise switching English “I have been waiting for ten minutes” directly into French present + depuis (J’attends depuis dix minutes).',
    ],
    tasks: [
      ['You are still waiting. J’attends ___ dix minutes.', ['pendant', 'depuis'], 1, 'The wait began ten minutes ago and continues now. Keep attends in the present.'],
      ['The train left ten minutes ago. Le train est parti ___ dix minutes.', ['il y a', 'depuis'], 0, 'You are locating a single departure in the past, not measuring a journey.'],
    ],
    transfer: 'Say “I worked here for a year” about a job you left.', model: 'J’ai travaillé ici pendant un an.',
  },
  {
    path: '/gramatica/fr/cest-vs-il-est', language: 'French', lang: 'fr', cefr: 'A1', lesson: 5, session: 3,
    title: 'C’est vs il est in French: nouns and jobs',
    heading: 'When do I use c’est vs il est or elle est in French?',
    description: 'When to use c’est vs il est or elle est in French: professions without an article, noun phrases with un/le/mon and general reactions, with tasks.',
    summary: 'Use il est or elle est before an adjective or an unmodified profession (no article). Switch to c’est before a determiner + noun (un, le, mon) or general comments.',
    scene: 'You are introducing a French neighbour and commenting on the coffee on the table. Watch whether an article appears after the verb.',
    pairs: [
      ['Il est français.', 'He is French.', 'Nationalities and bare professions act like adjectives after il est / elle est—no un needed.'],
      ['C’est un bon médecin.', 'He’s a good doctor.', 'As soon as un, une, le or mon introduces a noun phrase, French switches to c’est (or ce sont in formal plural).'],
      ['C\'est bon !', 'That’s good! / Tastes good!', 'General reactions to a situation, idea or taste use invariable c’est + masculine adjective.'],
    ],
    table: {
      caption: 'Decision rule for c’est vs il est / elle est',
      columns: ['What comes next', 'Correct French form', 'Example'],
      rows: [
        ['Adjective for a specific person/thing', 'il est / elle est', 'Elle est contente. · Il est fatigué.'],
        ['Bare profession or nationality (no article)', 'il est / elle est', 'Elle est professeure. · Il est français.'],
        ['Article / possessive + noun, or general idea', 'c’est (plural: ce sont)', 'C’est mon frère. · C’est une bonne idée.'],
      ],
    },
    tip: 'Why is “Il est un médecin” a classic English-speaker giveaway?',
    note: 'English requires “a” before professions (“He is a doctor”). In French, keep the article out after il est (Il est médecin), OR switch the subject to c’est if you keep the article (C’est un médecin). Mixing the two (*Il est un médecin*) sounds unnatural.',
    corpus: [
      'FSI French Basic Course · Public Domain (17 U.S.C. § 105)',
      'FSI Unit 2 drills identification sentences in pairs—Il est avocat → C’est un avocat français—so the presence of un automatically triggers c’est.',
    ],
    tasks: [
      ['“She is a journalist.” (No adjective added.) Elle est ___.', ['une journaliste', 'journaliste'], 1, 'After elle est, unmodified professions take no article.'],
      ['There is an article: “___ mon ami Paul.” (“He’s my friend Paul.”)', ['Il est', 'C’est'], 1, 'Because mon ami starts with a possessive determiner + noun, use C’est.'],
    ],
    transfer: 'Introduce a woman in two ways: “She is a doctor” (with elle est) and “She is an excellent doctor” (with c’est).', model: 'Elle est médecin. / C’est une excellente médecin.',
  },
  {
    path: '/gramatica/fr/avoir-vs-etre-passe-compose', language: 'French', lang: 'fr', cefr: 'A1', lesson: 16, session: 3,
    title: 'Avoir or être in the French passé composé?',
    heading: 'How do I know whether to use avoir or être in the passé composé?',
    description: 'Avoir or être in the French passé composé? Master reflexive verbs, motion verbs, participle agreement and verbs like sortir that take both.',
    summary: 'Most French verbs form the passé composé with avoir. Use être with all reflexive verbs (se lever) and the core intransitive verbs of coming, going and state change.',
    scene: 'Emma gets up early, goes out to the station and takes her suitcase out of the car. Notice what happens when sortir gets a direct object.',
    pairs: [
      ['Elle s’est levée tôt et elle est allée à la gare.', 'She got up early and went to the station.', 'Reflexive verbs (se lever) and core motion verbs (aller, venir, partir, arriver) take être, and the participle agrees with elle (-e).'],
      ['Nous avons mangé au café.', 'We ate at the café.', 'Everyday transitive and activity verbs (manger, travailler, dormir, courir) take avoir.'],
      ['Elle est sortie, puis elle a sorti sa valise.', 'She went out, then she took out her suitcase.', 'Without an object, sortir means “go out” (être). With a direct object (sa valise), it means “take out” and switches to avoir!'],
    ],
    table: {
      caption: 'Avoir vs être in the passé composé',
      columns: ['Verb group', 'Auxiliary', 'Participle agreement rule'],
      rows: [
        ['Most verbs (manger, finir, voir, courir)', 'avoir (j’ai, tu as…)', 'No agreement with the subject'],
        ['All reflexive verbs (se lever, s’habiller)', 'être (je me suis…)', 'Usually agrees with the reflexive subject'],
        ['Core motion/change verbs without direct object', 'être (je suis allé(e))', 'Agrees in gender and number with subject (-e, -s)'],
      ],
    },
    tip: 'What if monter, descendre, sortir or passer has a direct object?',
    note: 'Check whether something follows the verb directly without a preposition. Je suis monté (“I went upstairs”) has no direct object, so it takes être. J’ai monté l’escalier / les sacs (“I climbed the stairs / carried the bags up”) has a direct object, so it switches to avoir.',
    corpus: [
      'Project Gutenberg French Readers (Public Domain) & Tatoeba (CC BY 2.0 FR)',
      'In public-domain French narratives, verbs like marcher (“walk”) and courir (“run”) frequently trip learners up: because they describe manner of movement rather than direction/endpoint, they take avoir (J’ai couru).',
    ],
    tasks: [
      ['Speaking as a woman: “I arrived this morning.” Je ___ ce matin.', ['ai arrivé', 'suis arrivée'], 1, 'Arriver takes être, and a female speaker adds -e to arrivée.'],
      ['Direct object present: “I took the rubbish out.” J’___ la poubelle.', ['ai sorti', 'suis sorti'], 0, 'With a direct object (la poubelle), sortir means “take out” and uses avoir.'],
    ],
    transfer: 'Say “We left early, and we ate on the train.” (Assume a mixed group.)', model: 'Nous sommes partis tôt et nous avons mangé dans le train.',
  },
  {
    path: '/gramatica/fr/y-vs-en-pronouns', language: 'French', lang: 'fr', cefr: 'A1', lesson: 14, session: 2,
    title: 'French pronouns y vs en: places and quantities',
    heading: 'When do I use y vs en in French?',
    description: 'French pronouns y and en explained in English: replacing places, à-phrases, partitive du/de la/des and standalone numbers, with quick practice.',
    summary: 'Use y to replace a place (à Lyon, chez moi) or an à + thing phrase. Use en to replace partitives (du pain), numbers/quantities (trois) or a de + thing phrase.',
    scene: 'One friend asks if you are going to the bakery and buying bread. In French you cannot leave “going” or “want two” dangling without y or en.',
    pairs: [
      ['Tu vas à la boulangerie ? — Oui, j’y vais.', 'Are you going to the bakery? — Yes, I’m going (there).', 'French aller needs a destination. Y stands in for à la boulangerie and sits right before the conjugated verb.'],
      ['Tu veux du café ? — Oui, j’en veux bien.', 'Do you want some coffee? — Yes, I’d like some.', 'En replaces du café (“some of it”).'],
      ['Combien de frères as-tu ? — J’en ai deux.', 'How many brothers do you have? — I have two (of them).', 'When a number or quantity word (deux, beaucoup) stands without its noun, keep en before the verb.'],
    ],
    table: {
      caption: 'What y and en replace in French',
      columns: ['Pronoun', 'Replaces', 'Example reply'],
      rows: [
        ['y', 'Place (à Paris, dans la rue, chez Luc)', 'J’y habite. / On y va.'],
        ['y', 'Verb + à + non-person (penser à ce projet)', 'J’y pense.'],
        ['en', 'du / de la / des, quantity + noun, or verb + de + thing', 'J’en prends trois. / J’en parle.'],
      ],
    },
    tip: 'What about people after à or de?',
    note: 'For people after penser à or parler de, French normally uses a stressed pronoun rather than y or en: Je pense à elle (“I’m thinking of her”) and Je parle de lui (“I’m talking about him”). Reserve y and en mainly for places, things and counted quantities.',
    corpus: [
      'FSI French Basic Course · Public Domain (17 U.S.C. § 105)',
      'FSI question-and-answer drills train J’en ai un / Je n’en ai pas because English drops “of them” (“I have two”), whereas omitting en in *J’ai deux* is incomplete in French.',
    ],
    tasks: [
      ['“Are you going to Paris?” — “Yes, I’m going there tomorrow.” Oui, j’___ vais demain.', ['en', 'y'], 1, 'À Paris is a destination/place, so y replaces it before vais.'],
      ['“How many cars do you have?” — “I have two.” J’___ ai deux.', ['en', 'y'], 0, 'With a number standing alone for a counted noun, French requires en.'],
    ],
    transfer: 'Answer “Tu bois du thé ?” with “Yes, I drink some every morning.”', model: 'Oui, j’en bois tous les matins.',
  },
  {
    path: '/gramatica/de/accusative-vs-dative-in', language: 'German', lang: 'de', cefr: 'A2', lesson: 29, session: 2,
    title: 'In die or in der? German accusative vs dative',
    heading: 'Why is it in die Küche but in der Küche?',
    description: 'Why is it in die Küche vs in der Küche in German? Master two-way prepositions by contrasting destination (Wohin? accusative) and location (Wo?).',
    summary: 'With the German two-way preposition in, use the accusative for a destination and the dative for a location. Movement alone is a bad test. You can move around inside a room without entering it.',
    scene: 'Picture a kitchen doorway. In the first sentence you cross the threshold. In the second you are already inside.',
    pairs: [
      ['Ich laufe in die Küche.', 'I run into the kitchen.', 'Wohin? The kitchen is the destination. Feminine die Küche stays die in the accusative.'],
      ['Ich laufe in der Küche hin und her.', 'I pace back and forth in the kitchen.', 'Wo? The whole activity happens there. Feminine die becomes der in the dative.'],
      ['Ich stelle die Tasse auf den Tisch.', 'I put the cup on the table.', 'The table is the target. Once the cup is there, say Die Tasse steht auf dem Tisch.'],
    ],
    table: {
      caption: 'Articles after two-way prepositions (in, an, auf, vor, neben, über, unter, hinter, zwischen)',
      columns: ['Noun gender', 'Wohin? Destination (Accusative)', 'Wo? Location (Dative)'],
      rows: [
        ['Masculine (der Park)', 'in den Park', 'im (in dem) Park'],
        ['Feminine (die Küche)', 'in die Küche', 'in der Küche'],
        ['Neuter (das Kino) · Plural (die Berge)', 'ins (in das) Kino · in die Berge', 'im (in dem) Kino · in den Bergen'],
      ],
    },
    tip: 'Does every destination take the accusative?',
    note: 'No. This choice applies to an, auf, hinter, in, neben, über, unter, vor and zwischen in spatial uses. Zu always takes the dative, even in Ich gehe zur Schule. Zur is short for zu der.',
    corpus: [
      'FSI German Basic Course · Public Domain (17 U.S.C. § 105)',
      'FSI German pairs action/placement verbs (stellen, legen, setzen + accusative) with position verbs (stehen, liegen, sitzen + dative) to make Wohin vs Wo automatic.',
    ],
    tasks: [
      ['You are already inside. Ich tanze ___ Küche.', ['in der', 'in die'], 0, 'Dancing involves movement, but the kitchen is where it happens.'],
      ['The ball rolls into the garden. Der Ball rollt ___ Garten.', ['im', 'in den'], 1, 'The garden is the destination. Masculine der Garten becomes den Garten. Im Garten would mean inside the garden.'],
    ],
    transfer: 'Say “I go into the room. Now I am in the room.” Use das Zimmer.', model: 'Ich gehe ins Zimmer. Jetzt bin ich im Zimmer. (ins = in das, im = in dem)',
  },
  {
    path: '/gramatica/de/nicht-vs-kein', language: 'German', lang: 'de', cefr: 'A1', lesson: 14, session: 2,
    title: 'Nicht vs kein in German: clear negation rules',
    heading: 'When do I use nicht vs kein in German?',
    description: 'Nicht vs kein in German explained clearly: when to negate nouns with kein/keine/keinen, when to use nicht and how to answer negative questions.',
    summary: 'Use kein (keine, keinen…) to negate a noun that would have ein or no article in the affirmative. Use nicht to negate verbs, adjectives, adverbs, names or die/mein nouns.',
    scene: 'Someone invites you out late. You have no time, but you are not tired. Notice why “time” takes keine while “tired” takes nicht.',
    pairs: [
      ['Ich habe keine Zeit.', 'I have no time / I don’t have time.', 'Zeit is an uncountable feminine noun with no article in Ich habe Zeit, so negate it with keine.'],
      ['Ich bin nicht müde.', 'I am not tired.', 'Müde is an adjective, never a noun, so negate it with nicht right before the adjective.'],
      ['Ich kaufe keinen Kaffee, sondern das Brot.', 'I’m not buying coffee; I’m buying the bread.', 'Masculine direct object Kaffee takes accusative keinen (matching einen). Specific definite nouns (das Brot) would take nicht.'],
    ],
    table: {
      caption: 'Affirmative phrase → German negation with kein or nicht',
      columns: ['Affirmative pattern', 'Negate with', 'Negative example'],
      rows: [
        ['ein / eine + noun, or bare noun', 'kein / keine / keinen…', 'ein Auto → kein Auto · Hunger → keinen Hunger'],
        ['Adjective or adverb', 'nicht (before it)', 'schnell → nicht schnell · heute → nicht heute'],
        ['Verb alone or definite/possessive noun', 'nicht', 'Ich arbeite nicht. · Das ist nicht mein Buch.'],
      ],
    },
    tip: 'How do you answer a negative German question like “Hast du keine Zeit?”',
    note: 'If you do have time, do not say ja—use doch! In German, doch contradicts a negative question or statement (“Hast du keine Zeit?” — “Doch, ich habe Zeit!” = “Actually, yes, I do!”). Nein confirms the negative (“No, I don’t”).',
    corpus: [
      'FSI German Basic Course (Public Domain) & Tatoeba Corpus (CC BY 2.0 FR)',
      'FSI Unit 3 drills ein → kein across nominative and accusative so English speakers stop translating “don’t have a…” literally as *habe nicht ein*.',
    ],
    tasks: [
      ['Negate an indefinite noun: “I don’t have a car.” Ich habe ___ Auto.', ['nicht ein', 'kein'], 1, 'Das Auto would take ein Auto in the affirmative, so German negates it with kein Auto.'],
      ['Negate an adjective: “The hotel is not expensive.” Das Hotel ist ___ teuer.', ['kein', 'nicht'], 1, 'Teuer is an adjective, so place nicht directly before it.'],
    ],
    transfer: 'Say “I have no brother, and I don’t live in Berlin.” (der Bruder → accusative keinen Bruder).', model: 'Ich habe keinen Bruder und ich wohne nicht in Berlin.',
  },
  {
    path: '/gramatica/de/du-ihr-vs-sie', language: 'German', lang: 'de', cefr: 'A1', lesson: 2, session: 2,
    title: 'Du, ihr or Sie? Saying “you” in German',
    heading: 'When do I use du, ihr or Sie in German?',
    description: 'Du, ihr or Sie? Learn the three ways to say “you” in German, match each pronoun to its verb ending and tell sie (“she/they”) apart from Sie.',
    summary: 'German distinguishes familiarity and number: use du for one friend or child, ihr for two or more people you call du, and capitalized Sie for formal singular or plural.',
    scene: 'At a conference morning desk you greet Mr Silva formally, then spot your friend Lea and later address both friends together.',
    pairs: [
      ['Guten Morgen! Sind Sie Herr Silva?', 'Good morning! Are you Mr Silva?', 'Capitalized Sie takes the -en / sind verb form and works for one stranger, client or official—or several.'],
      ['Hallo! Ich bin Lea. Bist du auch hier?', 'Hi! I’m Lea. Are you here too?', 'Du addresses one friend, family member, classmate or peer and takes -st / bist.'],
      ['Seid ihr bereit? Kommt ihr mit?', 'Are you (all) ready? Are you guys coming along?', 'When talking to two or more people you address individually as du, switch to ihr + -t (seid, kommt).'],
    ],
    table: {
      caption: 'The three German “you” pronouns and their verb forms',
      columns: ['Pronoun', 'Who you are addressing', 'sein / kommen / heißen'],
      rows: [
        ['du (informal singular)', '1 friend, relative, child or peer', 'du bist · du kommst · du heißt'],
        ['ihr (informal plural)', '2+ friends, relatives or peers (“you guys”)', 'ihr seid · ihr kommt · ihr heißt'],
        ['Sie (formal singular & plural)', '1 or more strangers, clients, officials', 'Sie sind · Sie kommen · Sie heißen'],
      ],
    },
    tip: 'How do I tell “she”, “they” and formal “you” apart when all three look like sie / Sie?',
    note: 'Check the verb ending and capitalization! Lowercase sie + -t means “she” (sie kommt = she comes). Lowercase sie + -en means “they” (sie kommen = they come). Capitalized Sie (anywhere in the sentence, not just at the start) + -en means formal “you” (Kommen Sie? = Are you coming?).',
    corpus: [
      'FSI German Basic Course · Public Domain (17 U.S.C. § 105)',
      'Diplomatic FSI dialogues model formal Sie first in service encounters, while modern open corpora (Tatoeba CC BY 2.0 FR) show ihr constantly where English speakers accidentally over-use Sie with groups of friends.',
    ],
    tasks: [
      ['Talking to two close friends: “Where are you two from?” Woher ___ ihr?', ['kommen', 'kommt'], 1, 'Ihr is the plural of du and takes the -t ending: ihr kommt.'],
      ['Checking into a hotel (speaking to the receptionist): “Do you have a room?” ___ Sie ein Zimmer?', ['Hast', 'Haben'], 1, 'Formal Sie always takes the -en verb form: Haben Sie…?'],
    ],
    transfer: 'Ask one friend “Do you speak German?” and then ask a stranger the same question formally (sprechen: du sprichst / Sie sprechen).', model: 'Sprichst du Deutsch? / Sprechen Sie Deutsch?',
  },
  {
    path: '/gramatica/de/weil-vs-denn-word-order', language: 'German', lang: 'de', cefr: 'A2', lesson: 36, session: 1,
    title: 'Weil vs denn: German “because” and word order',
    heading: 'Why does the verb move to the end after weil but not after denn?',
    description: 'Weil vs denn in German: both mean “because”, so learn why weil sends the conjugated verb to the end of the clause while denn keeps normal order.',
    summary: 'Both weil and denn mean “because”. Weil is a subordinating conjunction that sends the conjugated verb to the end of its clause; denn keeps normal verb-second word order.',
    scene: 'Someone asks why you are staying home tonight. Compare the word order when you explain the reason with weil versus denn.',
    pairs: [
      ['Ich bleibe zu Hause, weil ich müde bin.', 'I’m staying home because I’m tired.', 'After weil, the conjugated verb bin jumps to the very end of the clause, after müde.'],
      ['Ich bleibe zu Hause, denn ich bin müde.', 'I’m staying home, for / because I’m tired.', 'Denn is a coordinating conjunction (position 0): subject ich + verb bin stay in normal statement order.'],
      ['Weil es heute regnet, nehme ich den Bus.', 'Because it’s raining today, I’m taking the bus.', 'A weil-clause can start the sentence! When it does, it counts as position 1, so nehme comes immediately after the comma.'],
    ],
    table: {
      caption: 'Comparing weil and denn in German',
      columns: ['Feature', 'weil (“because”)', 'denn (“because / for”)'],
      rows: [
        ['Verb position in its clause', 'Conjugated verb goes to the very end', 'Normal verb-second order (subject + verb)'],
        ['Can start the whole sentence?', 'Yes (Weil ich Zeit habe, komme ich.)', 'No—denn only connects after a main clause'],
        ['Can answer “Warum?” alone?', 'Yes (Warum? — Weil ich arbeite.)', 'No—never used as a standalone fragment'],
      ],
    },
    tip: 'What happens to a modal or separable verb after weil?',
    note: 'With two verbs, the conjugated modal goes to the very end after the infinitive: …, weil ich morgen früh arbeiten muss. With a separable verb (aufstehen → ich stehe auf), the prefix and verb reunite at the end: …, weil ich früh aufstehe.',
    corpus: [
      'Project Gutenberg German Shelf (Public Domain) & Tatoeba (CC BY 2.0 FR)',
      'Denn is frequent in written German prose to give an explanatory aside without nesting another verb-final clause, whereas spoken German prefers weil—especially in direct answers to Warum?.',
    ],
    tasks: [
      ['With weil: “I’m learning German because I work in Munich.” …, weil ich in München ___.', ['arbeite', 'ich arbeite'], 0, 'Ich is already there, and weil sends the conjugated verb arbeite to the end.'],
      ['You want to start the sentence with “Because…”: “___ es spät ist, gehe ich nach Hause.”', ['Denn', 'Weil'], 1, 'Only weil (or da) can open the sentence before the main clause; denn cannot come first.'],
    ],
    transfer: 'Say “I’m not coming because I have no time” using weil (Ich komme nicht, weil…).', model: 'Ich komme nicht, weil ich keine Zeit habe.',
  },
  {
    path: '/gramatica/ru/v-shkolu-vs-v-shkole', language: 'Russian', lang: 'ru', cefr: 'A1', lesson: 16, session: 3,
    title: 'В школу or в школе? Russian place vs direction',
    heading: 'Why does школа become школу or школе after в?',
    description: 'В школу or в школе? Learn how Russian uses в and на with the accusative for destination (куда?) and the prepositional for location (где?).',
    summary: 'Ask куда́ (where to?) for a destination and use в with the accusative. Ask где (where?) for a location and use в with the prepositional. The preposition stays the same.',
    scene: 'Follow one student from the street into school. Watch the last vowel of шко́ла as the destination becomes the setting.',
    pairs: [
      ['Я иду́ в шко́лу.', 'I’m going to school.', 'Куда́? School is the destination. Replace the final а with у.'],
      ['Я уже́ в шко́ле.', 'I’m already at school.', 'Где? School is now the location. Replace the final а with е.'],
      ['Я бе́гаю в шко́ле.', 'I run around at school.', 'Running is movement, but it happens inside the school. The location still takes the prepositional.'],
    ],
    table: {
      caption: 'Russian destination (куда́?) vs location (где?) after в and на',
      columns: ['Dictionary noun', 'Куда́? Where to? (Accusative)', 'Где? Where? (Prepositional)'],
      rows: [
        ['шко́ла (school) · рабо́та (work)', 'в шко́лу · на рабо́ту', 'в шко́ле · на рабо́те'],
        ['магази́н (shop) · парк (park)', 'в магази́н · в парк', 'в магази́не · в па́рке'],
        ['Росси́я (Russia) · ста́нция (station)', 'в Росси́ю · на ста́нцию', 'в Росси́и · на ста́нции'],
      ],
    },
    tip: 'What if the noun does not end in а?',
    note: 'Try магази́н or парк. Я иду́ в магази́н means “I’m going to the shop.” Я в магази́не means “I’m at the shop.” The accusative of an inanimate masculine noun looks identical to its dictionary form, while its prepositional adds -е.',
    corpus: [
      'FSI Russian FAST Course · Public Domain (17 U.S.C. § 105)',
      'FSI Russian drills куда́ → где → отку́да in three-part chains (в шко́лу → в шко́ле → из шко́лы) so you learn destination, location and origin together.',
    ],
    tasks: [
      ['You are on your way. Я иду́ ___.', ['в шко́ле', 'в шко́лу'], 1, 'Ask куда́. You are naming the destination, so use the accusative.'],
      ['You are studying inside. Я учу́сь ___.', ['в шко́ле', 'в шко́лу'], 0, 'Ask где. The school is where the studying happens.'],
    ],
    transfer: 'Use библиоте́ка to say “I’m going to the library. I’m already in the library.”', model: 'Я иду́ в библиоте́ку. Я уже́ в библиоте́ке.',
  },
  {
    path: '/gramatica/ru/u-menya-yest-vs-net', language: 'Russian', lang: 'ru', cefr: 'A1', lesson: 7, session: 3,
    title: 'У меня есть vs у меня нет: “have” in Russian',
    heading: 'Why does noun case change from у меня́ есть to у меня́ нет?',
    description: 'How to say “I have” and “I don’t have” in Russian: compare у меня есть (+ nominative) with у меня нет (+ genitive) and learn when есть drops.',
    summary: 'Russian expresses “I have” as “by me there is” (у меня́ есть + nominative). In the negative, есть becomes нет and the missing thing switches to the genitive case.',
    scene: 'Two neighbours compare family and transport. Watch the ending of сестра́ and маши́на change as soon as нет appears.',
    pairs: [
      ['У меня́ есть сестра́ и брат.', 'I have a sister and a brother.', 'In affirmative possession, сестра́ and брат are the grammatical subjects, so they stay in the nominative dictionary form.'],
      ['У меня́ нет сестры́.', 'I don’t have a sister.', 'After нет (“there is no”), feminine -а switches to genitive -ы (or -и after к, г, х, ж, ш, щ, ч: нет кни́ги).'],
      ['У него́ нет маши́ны.', 'He doesn’t have a car.', 'Change the owner after у in the genitive too: у меня́ (I), у тебя́ (you), у него́ (he), у неё (she), у нас (we).'],
    ],
    table: {
      caption: 'Affirmative есть (Nominative) vs Negative нет (Genitive)',
      columns: ['Word', 'Affirmative: У меня́ есть…', 'Negative: У меня́ нет…'],
      rows: [
        ['брат (brother) · дом (house)', 'У меня́ есть брат / дом.', 'У меня́ нет бра́та / до́ма. (masc. -а)'],
        ['сестра́ (sister) · маши́на (car)', 'У меня́ есть сестра́ / маши́на.', 'У меня́ нет сестры́ / маши́ны. (fem. -ы)'],
        ['кни́га (book) · вре́мя (time)', 'У меня́ есть кни́га / вре́мя.', 'У меня́ нет кни́ги / вре́мени.'],
      ],
    },
    tip: 'When do Russians drop есть in “У меня́…”?',
    note: 'Include есть when establishing whether something exists or is owned (У меня́ есть вопро́с = “I have a question”). Drop есть when describing a feature of something the listener already expects you to have, such as body parts or states: У меня́ ка́рие глаза́ (“I have brown eyes”) or У меня́ грипп (“I have the flu”).',
    corpus: [
      'FSI Russian FAST Course (Public Domain) & Tatoeba Corpus (CC BY 2.0 FR)',
      'FSI possession drills contrast У вас есть биле́т? — Нет, у меня́ нет биле́та so the shift from nominative to genitive after нет becomes automatic.',
    ],
    tasks: [
      ['Negative possession with брат: “I don’t have a brother.” У меня́ нет ___.', ['брат', 'бра́та'], 1, 'After нет, masculine брат takes the genitive singular ending -а: бра́та.'],
      ['Affirmative possession with кни́га: “She has a book.” У неё есть ___.', ['кни́га', 'кни́ги'], 0, 'With есть, the thing owned is the grammatical subject in the nominative: кни́га.'],
    ],
    transfer: 'Say “We have a house” and “We don’t have a house” using у нас and дом.', model: 'У нас есть дом. / У нас нет до́ма.',
  },
  {
    path: '/gramatica/ru/idti-vs-khodit-russian-motion', language: 'Russian', lang: 'ru', cefr: 'A2', lesson: 24, session: 2,
    title: 'Идти vs ходить: Russian verbs of motion guide',
    heading: 'How do I choose between идти́, ходи́ть, е́хать and е́здить?',
    description: 'Russian verbs of motion explained in English: choose between идти, ходить, ехать and ездить by separating foot vs vehicle and one trip vs habit.',
    summary: 'Ask two questions in Russian: are you on foot (идти́ / ходи́ть) or by vehicle (е́хать / е́здить), and is it one trip in one direction now or a habit / round trip?',
    scene: 'Compare walking to the shop right this minute with doing it every morning—and then switching to the bus.',
    pairs: [
      ['Я иду́ в магази́н.', 'I’m walking / on my way to the shop (right now).', 'One trip in one direction on foot uses unidirectional идти́ (я иду́, ты идёшь).'],
      ['Я хожу́ в магази́н ка́ждый день.', 'I go (walk) to the shop every day.', 'Repeated habits and round trips on foot use multidirectional ходи́ть (я хожу́, ты хо́дишь).'],
      ['Он е́дет на рабо́ту.', 'He is commuting / riding to work (right now).', 'For vehicles, switch from идти́ to е́хать for one trip now, and е́здить (Он е́здит на рабо́ту на авто́бусе) for routine commutes.'],
    ],
    table: {
      caption: 'The four core Russian verbs of motion',
      columns: ['Mode of travel', 'One way, in progress (Unidirectional)', 'Habit, round trip, general ability (Multidirectional)'],
      rows: [
        ['On foot', 'идти́ (я иду́, ты идёшь, они́ иду́т)', 'ходи́ть (я хожу́, ты хо́дишь, они́ хо́дят)'],
        ['By vehicle / transport', 'е́хать (я е́ду, ты е́дешь, они́ е́дут)', 'е́здить (я е́зжу, ты е́здишь, они́ е́здят)'],
        ['Typical time clues', 'сейча́с (right now), сего́дня ве́чером', 'ка́ждый день (every day), ча́сто (often), вчера́ (round trip)'],
      ],
    },
    tip: 'Why is “Yesterday I went to the cinema” Вчера́ я ходи́л в кино́?',
    note: 'If you went to the cinema yesterday and you are back home telling the story, you made a round trip (there and back)! Russian uses the past of multidirectional ходи́ть (ходи́л / ходи́ла) or е́здить (е́здил / е́здила) for a single completed visit there and back.',
    corpus: [
      'FSI Russian Active Introduction · Public Domain (17 U.S.C. § 105)',
      'English uses “go” for walking, driving and flying alike; FSI motion drills force you to pick foot vs vehicle first so you never say *Я иду́ в Москву́* when taking a train across the country.',
    ],
    tasks: [
      ['Right now, on foot: “Where are you walking to?” Куда́ ты сейча́с ___?', ['хо́дишь', 'идёшь'], 1, 'Сейча́с points to a single trip in progress right now on foot: идёшь.'],
      ['Daily commute by bus: “I ride to work every day.” Я ка́ждый день ___ на рабо́ту на авто́бусе.', ['е́ду', 'е́зжу'], 1, 'Ка́ждый день (habit) + на авто́бусе (vehicle) calls for multidirectional е́здить → я е́зжу.'],
    ],
    transfer: 'Say “Right now he is commuting to work” (by vehicle) and “Every day he walks to the park.”', model: 'Сейча́с он е́дет на рабо́ту. Ка́ждый день он хо́дит в парк.',
  },
  {
    path: '/gramatica/ru/ty-vs-vy-and-menya-zovut', language: 'Russian', lang: 'ru', cefr: 'A1', lesson: 2, session: 2,
    title: 'Ты vs вы and меня зовут: Russian introductions',
    heading: 'How do ты vs вы work with меня́ зову́т in Russian?',
    description: 'Informal ты vs polite/plural вы in Russian and how introductions work with меня, тебя and вас зовут (“they call me/you”), with audio and tasks.',
    summary: 'Use ты with one friend or child and вы for polite singular or any group. To give or ask names, Russian says “they call me / you”: меня́, тебя́ or вас зову́т.',
    scene: 'Compare greeting someone you have just met formally at an office with greeting a classmate at a café.',
    pairs: [
      ['Здра́вствуйте! Как вас зову́т?', 'Hello! What is your name? (formal or plural)', 'Здра́вствуйте pairs with formal/plural вы, whose accusative object form before зову́т is вас.'],
      ['Приве́т! Как тебя́ зову́т?', 'Hi! What’s your name? (informal singular)', 'Приве́т pairs with informal ты, which becomes тебя́ before зову́т (“how do they call you?”).'],
      ['Меня́ зову́т Ле́на.', 'My name is Lena.', 'Зову́т stays third-person plural (“they call”) regardless of whether the name belongs to me, you or her.'],
    ],
    table: {
      caption: 'Subject pronouns vs forms used with зову́т (“they call…”)',
      columns: ['Person', 'Subject (who acts)', 'With зову́т (whom they call)'],
      rows: [
        ['I', 'я', 'Меня́ зову́т… (My name is…)'],
        ['You (1 friend)', 'ты (Приве́т!)', 'Как тебя́ зову́т?'],
        ['You (polite or 2+ people)', 'вы (Здра́вствуйте!)', 'Как вас зову́т?'],
      ],
    },
    tip: 'Why is “Моё и́мя…” rare in everyday introductions?',
    note: 'While Моё и́мя — А́нна is grammatically possible, everyday Russian overwhelmingly introduces people with Меня́ зову́т… (“They call me…”). Notice also that зову́т stays third-person plural—only swap меня́, тебя́, вас, его́ (“his name is”) or её (“her name is”).',
    corpus: [
      'FSI Russian FAST Course (Public Domain) & Tatoeba Corpus (CC BY 2.0 FR)',
      'In FSI Unit 1 greetings, learners practise matching the greeting register to the pronoun automatically: Здра́вствуйте ↔ вы / вас vs Приве́т ↔ ты / тебя́.',
    ],
    tasks: [
      ['Greeting a professor or client: “Hello! What is your name?” Здра́вствуйте! Как ___ зову́т?', ['тебя́', 'вас'], 1, 'Здра́вствуйте is formal (or plural), so pair it with вас.'],
      ['Introducing yourself: “My name is Anton.” ___ зову́т Анто́н.', ['Я', 'Меня́'], 1, 'Russian says “They call me Anton”, using accusative Меня́ rather than nominative Я.'],
    ],
    transfer: 'Greet a friend informally and ask their name, then answer “My name is Mark.”', model: 'Приве́т! Как тебя́ зову́т? — Меня́ зову́т Марк.',
  },
] as const;

export const questionAt = (path: string) => questions.find(q => q.path === path);
