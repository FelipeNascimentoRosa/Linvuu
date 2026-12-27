type Turn = [string, string, string, string, string, number, string, string, string];
export const turns:Record<string,Turn[]>={
  br:[
    ['A quick break','I’m fine, thanks. Coffee?','Yes, please.','What does the second speaker do?','Accepts the offer|Asks for the bill',0,'Sim means yes. Por favor makes the reply polite.','Decline politely instead.','Não, obrigado. / Não, obrigada.'],
    ['A new face','Who is he?','He’s Rafael. He’s new here.','What do you learn about Rafael?','He works here.|He’s new here.',1,'Novo can mean young or new. Aqui tells you that Rafael is new to this place.','Introduce Ana as someone new here.','Ela é a Ana. Ela é nova aqui.'],
    ['Meeting friends','And are you friends?','Yes, we are!','How many people does a gente refer to here?','More than one|Just one',0,'The question addresses vocês. A gente answers for the group, even though é is singular.','Answer the same question using nós.','Nós somos, sim!'],
  ],
  es:[
    ['At the counter','And some ham?','No, thanks. Just a coffee.','What will the customer have?','Coffee and ham|Only coffee',1,'Solo narrows the order down to one thing. No, gracias declines the extra food.','Order just a tea.','Solo un té, por favor.'],
    ['Morning greetings','Good morning, Mr Ruiz. How are you?','Very well, thank you. And you?','Which word makes the exchange formal?','Usted|Gracias',0,'Usted is a formal way to address one person. Gracias works with anyone.','Ask a friend how they are.','¿Cómo estás?'],
    ['At a gathering','Nice to meet you, Marta. Who is he?','He’s Pablo. Pablo and Luis are friends.','Who is friends with Luis?','Marta|Pablo',1,'Listen for y between the two names. Son amigos tells you how they know each other.','Say that Ana and Marta are friends.','Ana y Marta son amigas.'],
  ],
  fr:[
    ['A familiar voice','Hi, Camille! How are you?','Fine, thanks. And you?','Which words turn the question back?','Et toi ?|Ça va bien.',0,'Et toi literally means “and you”. Listen for the change in pitch at the end.','Ask the same follow-up politely to a stranger.','Et vous ?'],
    ['At a café','Excuse me, sir. Is the coffee good?','Yes, ma’am, it’s very good!','What is the speaker commenting on?','The price|The taste',1,'Très strengthens bon. A price would normally include an amount or a word like cher.','Say the tea is very good.','Le thé est très bon.'],
    ['Where are you from?','Yes, I’m French. And you, are you French?','No, I’m Brazilian!','Which nationality does the second speaker give?','Brazilian|French',0,'Non rejects the suggestion. Listen for the final n sound in brésilienne.','Answer as a woman from France.','Oui, je suis française.'],
  ],
  de:[
    ['A friend calls','Hello, Anna! How are you?','Good, thanks! And you?','How does Anna answer?','She says she’s tired.|She says she’s well.',1,'Gut means well here. Und dir returns the question to one friend.','Return the question to someone you address formally.','Und Ihnen?'],
    ['First introductions','Where are you from, Paul?','I’m from Brazil. And you?','What is Paul being asked about?','Where he comes from|Where he’s going',0,'Woher asks about origin. Listen for aus just before the country name.','Say you’re from Germany.','Ich komme aus Deutschland.'],
    ['A morning appointment','Good morning! Are you Mr Silva?','Yes, I’m Paul Silva. I’m from Brazil.','Which greeting would fit this meeting?','Good evening|Good morning',1,'Morgen in Guten Morgen signals morning. Sind Sie is the formal way to ask “are you”.','Greet Ms Becker and confirm her name.','Guten Morgen! Sind Sie Frau Becker?'],
  ],
  ru:[
    ['At the bakery','Is that a layer cake?','No, it’s a small cake.','Does the second speaker agree?','No|Yes',0,'Нет corrects the guess. Торт usually suggests a decorated cake, while кекс can be a cupcake or a loaf cake.','Confirm that it is a layer cake.','Да, э́то торт.'],
    ['A family photo','Who is that?','That’s Mom.','Who is in the photo?','A sister|A mother',1,'Кто asks about a person. Russian needs no separate word for “is” in this answer.','Say that it’s your sister.','Э́то моя́ сестра́.'],
    ['Meeting for the first time','Hi! I’m Anton. And you?','Hi! My name is Lena.','Who introduces themselves second?','Lena|Anton',0,'Я Антон and Меня зовут Лена both introduce someone. The second pattern literally means “they call me”.','Introduce yourself using your own name.','Приве́т! Меня́ зову́т …'],
  ],
};
