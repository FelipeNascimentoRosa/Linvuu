type Scene = { art:string; alt:string; hint:string; reply:string; meaning:string };
export const sceneCast:Record<string,[Scene,Scene]>={
 br:[
  {art:'br',alt:'Ana holds up an old family photo.',hint:'Look for the family word ending in ã.',reply:'Como ela se chama?',meaning:'What’s her name?'},
  {art:'br-cafe',alt:'Lia sets out coffee and pão de queijo at the counter.',hint:'You need an amount, not directions.',reply:'O café custa cinco reais.',meaning:'The coffee costs five reais.'}],
 es:[
  {art:'es',alt:'Sami waits by the station clock with a suitcase.',hint:'Look for the word that means hour.',reply:'A las cuatro y media.',meaning:'At half past four.'},
  {art:'es-studio',alt:'Leo turns from his laptop in a bright design studio.',hint:'Name a department. The time of day can wait.',reply:'¿Y qué vendes?',meaning:'And what do you sell?'}],
 fr:[
  {art:'fr',alt:'Inês welcomes a new arrival in Lyon.',hint:'Think of a place to sleep.',reply:'Pour combien de nuits ?',meaning:'For how many nights?'},
  {art:'fr-bistro',alt:'Inês stops by your table after dinner.',hint:'You’ve already ordered. Now you need the total.',reply:'Vous payez par carte ?',meaning:'Are you paying by card?'}],
 de:[
  {art:'de',alt:'Sami offers a key beside the apartment window.',hint:'Think about the monthly payment.',reply:'Achthundert Euro im Monat.',meaning:'Eight hundred euros a month.'},
  {art:'de-office',alt:'Lia looks up from her monitor to greet a new colleague.',hint:'A city tells you where. You need a department.',reply:'Willkommen im Team!',meaning:'Welcome to the team!'}],
 ru:[
  {art:'ru',alt:'Ana is outside a station on a snowy evening.',hint:'Look for a word that starts with the sound m.',reply:'Вход спра́ва.',meaning:'The entrance is on the right.'},
  {art:'ru-family',alt:'Leo shows a family picture on his phone.',hint:'The word you need begins with the sound s.',reply:'Как её зову́т?',meaning:'What’s her name?'}]
};
