type Texto = { label:string; scene:string; feedback:string; next:string };
type Cena = {lesson:number; yes:string; no:string; model:string; local:Texto; english?:Texto};
export const situacoes: Record<string,Cena[]> = {
  en: [
    {"lesson":57,"yes":"I work in sales.","no":"I work on Mondays.","model":"I work in tech.","local":{"label":"Trabalho","scene":"A entrevista começou. Como você conta o que faz?","feedback":"In sales indica a área de atuação. On Mondays diz quando você trabalha.","next":"Troque vendas por tecnologia."}},
    {"lesson":36,"yes":"I have a reservation.","no":"I'd like to make a reservation.","model":"I have a reservation under Silva.","local":{"label":"Viagem","scene":"Você chega ao hotel. Como diz que já tem reserva?","feedback":"I have confirma o que já existe. I’d like to make pede uma nova reserva.","next":"Acrescente o nome Silva à reserva."}},
  ],
  es: [
    {"lesson":34,"yes":"¿A qué hora sale el próximo tren?","no":"¿De dónde sale el próximo tren?","model":"¿A qué hora sale el próximo autobús?","local":{"label":"Viagem","scene":"Você perdeu o trem. Como pergunta a hora do próximo?","feedback":"A qué hora pergunta o horário. De dónde pergunta o lugar de partida.","next":"Pergunte pelo próximo ônibus."},"english":{"label":"Travel","scene":"You missed your train. How do you ask when the next one leaves?","feedback":"A qué hora asks about time. De dónde asks about the departure point.","next":"Ask about the next bus."}},
    {"lesson":35,"yes":"Trabajo en ventas.","no":"Trabajo por la tarde.","model":"Trabajo en marketing.","local":{"label":"Trabalho","scene":"Seu colega pergunta em que área você trabalha. O que responde?","feedback":"En ventas indica a área. Por la tarde indica o período do dia.","next":"Diga que trabalha em marketing."},"english":{"label":"Work","scene":"A colleague asks what field you work in. How do you answer?","feedback":"En ventas names your field. Por la tarde says when you work.","next":"Say you work in marketing."}},
  ],
  de: [
    {"lesson":45,"yes":"Wie hoch ist die Miete?","no":"Wie groß ist die Wohnung?","model":"Wie viel kostet die Wohnung im Monat?","local":{"label":"Vida na Alemanha","scene":"Você gostou do apartamento. Como pergunta o valor do aluguel?","feedback":"Miete é o aluguel. A pergunta com groß trata do tamanho do imóvel.","next":"Pergunte quanto custa o apartamento por mês."},"english":{"label":"Moving abroad","scene":"You like the apartment. How do you ask about the rent?","feedback":"Miete means rent. The question with groß asks about the size of the apartment.","next":"Ask how much the apartment costs per month."}},
    {"lesson":16,"yes":"Ich arbeite in der IT.","no":"Ich arbeite in Berlin.","model":"Ich arbeite im Vertrieb.","local":{"label":"Carreira","scene":"No primeiro dia, como você conta que trabalha na área de TI?","feedback":"In der IT nomeia uma área. In Berlin indica uma cidade.","next":"Diga que trabalha em vendas."},"english":{"label":"Career","scene":"It’s your first day. How do you tell a colleague you work in IT?","feedback":"In der IT names your field. In Berlin names a city.","next":"Say you work in sales."}},
  ],
  fr: [
    {"lesson":30,"yes":"Je cherche une chambre.","no":"Je cherche une école.","model":"Je cherche un appartement. Vous pouvez m’aider ?","local":{"label":"Intercâmbio","scene":"Você vai estudar em Lyon e precisa de um quarto. O que diz?","feedback":"Chambre é o quarto. École é a escola. Je cherche serve para as duas buscas.","next":"Peça ajuda para encontrar um apartamento."},"english":{"label":"Study abroad","scene":"You’re moving to Lyon to study. How do you say you need a room?","feedback":"Chambre means room. École means school. Je cherche means you’re looking for something.","next":"Ask for help finding an apartment."}},
    {"lesson":9,"yes":"L’addition, s’il vous plaît.","no":"La carte, s’il vous plaît.","model":"De l’eau, s’il vous plaît.","local":{"label":"Viagem","scene":"No restaurante, como pedir a conta?","feedback":"L’addition é a conta. La carte é o cardápio.","next":"Agora peça água com a mesma fórmula."},"english":{"label":"Travel","scene":"You’ve finished dinner. How do you ask for the bill?","feedback":"L’addition is the bill. La carte is the menu.","next":"Use the same polite ending to ask for water."}},
  ],
  it: [
    {"lesson":7,"yes":"Questa è mia nonna.","no":"Questa è mia zia.","model":"Questo è mio nonno.","local":{"label":"Família","scene":"Você abriu o álbum de família. Como apresenta sua avó?","feedback":"Nonna é avó. Zia é tia. Com esses nomes de parentes no singular, use mia sem artigo.","next":"Apresente seu avô."}},
    {"lesson":34,"yes":"Andata e ritorno, per favore.","no":"Solo andata, per favore.","model":"Un biglietto di andata e ritorno per Roma, per favore.","local":{"label":"Viagem","scene":"Na estação, como você pede uma passagem de ida e volta?","feedback":"Ritorno inclui a volta. Solo andata cobre apenas a ida.","next":"Inclua Roma como destino."}},
  ],
  ru: [
    {"lesson":1,"yes":"МЕТРО","no":"ТЕАТР","model":"Рестора́н","local":{"label":"Ler o cirílico","scene":"Você procura o metrô em Moscou. Qual placa seguir?","feedback":"Em МЕТРО, Р tem som de R. ТЕАТР é teatro. Leia em voz alta com a força no final de метро́.","next":"Leia a placa de restaurante. РЕСТОРАН"},"english":{"label":"Read Cyrillic","scene":"You’re looking for the subway in Moscow. Which sign do you follow?","feedback":"Р sounds like R in МЕТРО. ТЕАТР means theater. Stress the last syllable in метро́.","next":"Read this restaurant sign aloud. РЕСТОРАН"}},
    {"lesson":6,"yes":"Э́то моя́ сестра́.","no":"Э́то моя́ ма́ма.","model":"Э́то мой брат.","local":{"label":"Conversar","scene":"Você mostra uma foto. Como diz “esta é minha irmã”?","feedback":"Сестра́ é irmã. Ма́ма é mãe. Моя́ acompanha os dois substantivos femininos.","next":"Apresente seu irmão. A palavra é брат."},"english":{"label":"Conversation","scene":"You’re sharing a photo. How do you say “this is my sister”?","feedback":"Сестра́ means sister. Ма́ма means mother. Both words take моя́.","next":"Introduce your brother. The word is брат."}},
  ],
  br: [
    {"lesson":7,"yes":"Essa é minha irmã.","no":"Essa é minha mãe.","model":"Esse é meu irmão.","local":{"label":"Family","scene":"You’re showing a photo to your partner’s parents. How do you introduce your sister?","feedback":"Irmã means sister. Mãe means mother. Minha works with both words.","next":"Introduce your brother instead."}},
    {"lesson":8,"yes":"Quanto custa?","no":"Onde fica?","model":"Quanto custa o café?","local":{"label":"Everyday life","scene":"You’re at a café in Brazil. How do you ask for the price?","feedback":"Quanto asks about an amount. Onde asks about a place.","next":"Ask how much the coffee costs."}},
  ],
};

const chamadas: Record<string,string> = {
  en: 'Na entrevista, você entende a pergunta. E na hora de falar de você? Comece se apresentando e avance até falar da sua carreira.',
  es: 'Do portunhol à primeira viagem. Aprenda a pedir informações, entender a resposta e se apresentar no trabalho.',
  de: 'Do primeiro “Guten Tag” à procura de apartamento. Pratique como se apresentar, falar do trabalho e perguntar pelo aluguel.',
  fr: 'Entenda o francês que você ouve no café e na rua. Pratique pedidos, apresentações e a busca por moradia para o intercâmbio.',
  it: 'Apresente sua família em italiano, conte de onde veio e resolva a próxima viagem de trem.',
  ru: 'Leia uma placa em cirílico, reconheça os sons e comece a falar das pessoas que fazem parte da sua vida.',
};
const english: Record<string,string> = {
  br: 'Join the conversation at the family table. Start with greetings, introduce the people you love and learn how to order at a café in Brazil.',
  es: 'Go beyond ordering coffee. Ask when the train leaves, introduce yourself to a colleague and practise what to say next.',
  de: 'Get ready for daily life in Germany. Introduce yourself at work, find your way around town and ask about rent.',
  fr: 'Connect the French you read with what you hear. Practise ordering dinner, asking for directions and finding a room.',
  ru: 'Turn Cyrillic letters into words you recognize on the street. Then use your first sentences to talk about family and everyday life.',
};
export const chamadaCurso = (id:string, en:boolean) => (en ? english : chamadas)[id];

export const primeiroPasso:Record<string,string> = {
  en: 'Diga quem você é e de onde vem em inglês.',
  es: 'Apresente-se em espanhol e escolha o adjetivo que combina com você.',
  de: 'Pergunte o nome de alguém e diga de onde você vem.',
  fr: 'Diga quem você é e quando usar tu ou vous.',
  it: 'Apresente-se e descreva uma pessoa em italiano.',
  ru: 'Leia as primeiras letras em cirílico e cumprimente alguém.',
};
export const firstStep:Record<string,string> = {
  br: 'Greet someone and introduce yourself in Brazilian Portuguese.',
  es: 'Introduce yourself and choose an adjective to describe yourself.',
  de: 'Ask someone’s name and say where you’re from.',
  fr: 'Introduce yourself and choose between tu and vous.',
  ru: 'Read your first Cyrillic letters and greet someone.',
};
