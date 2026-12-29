// One destination per question. These are teaching prompts, not search volume estimates.
export const routes:Record<string,readonly [string,string,string,string,string,string,string,string,string,string,string]>={
 br:['a-gente-vs-nos','How do I say “we” in conversation?','A gente vai.','We’re going. A gente takes a singular verb.','What does você mean?','Você vem?','Are you coming? Você addresses one person.','Sim, por favor.','Catch the nasal ending of sim as the speaker accepts coffee.','Perdi o trem.','Quando sai o próximo trem?'],
 es:['gustar-me-gusta-vs-me-gustan','Why does gusta become gustan?','Me gustan los libros.','I like books. The books control the verb.','Can la mean “her”?','La veo.','I see her. Before a noun, la can mean “the”.','No, gracias. Solo un café.','Listen for solo to work out what the customer orders.','Perdí el tren.','¿Cuándo sale el próximo tren?'],
 fr:['du-cafe-vs-un-cafe','How do I order one coffee?','Un café, s’il vous plaît.','One coffee, please. Un counts a serving.','Does pas always mean “not”?','Un pas.','One step. In Je ne sais pas it marks a negative.','Ça va bien, merci. Et toi ?','Catch the two words that turn the question back.','J’ai raté le train.','À quelle heure part le prochain train ?'],
 de:['gestern-perfekt-word-order','Where does the verb go after yesterday?','Gestern bin ich angekommen.','I arrived yesterday. Bin takes the second slot.','When does die mean “the”?','Die Züge fahren.','The trains are running. Die can mark a plural.','Gut, danke! Und dir?','Listen for the reply that asks how the other person is.','Ich habe den Zug verpasst.','Wann fährt der nächste Zug ab?'],
 ru:['v-shkolu-vs-v-shkole','Why does the ending change with direction?','Я иду́ в шко́лу.','I’m going to school. Compare в шко́ле for a location.','What does что mean in a question?','Что э́то?','What is this? Что can also introduce a statement meaning “that”.','Нет, это кекс.','Listen for нет before the speaker corrects a guess.','Я опозда́л на по́езд.','Когда́ отправля́ется сле́дующий по́езд?']
};
export const topics:Record<string,string>={
 'a-gente-vs-nos':'gente we informal plural',
 'tem-vs-ha-there-is':'there are exists existence',
 'saber-vs-conhecer':'know person know facts',
 'estar-gerund-vs-a-infinitive':'doing right now continuous',
 'lo-la-se-lo-se-la':'give it to her direct indirect object',
 'preterite-vs-imperfect':'past tense interrupted story',
 'saber-vs-conocer':'know person know facts',
 'ser-vs-estar-meaning':'to be temporary permanent',
 'gustar-me-gusta-vs-me-gustan':'like likes singular plural',
 'por-vs-para-in-spanish':'purpose reason for',
 'du-cafe-vs-un-cafe':'coffee count partitive',
 'pas-de-vs-pas-du':'negative negation refuse',
 'depuis-vs-pendant':'since duration how long ago',
 'cest-vs-il-est':'introduce job profession',
 'avoir-vs-etre-passe-compose':'past tense auxiliary verbs',
 'y-vs-en-pronouns':'replace place quantity',
 'zum-bahnhof-vs-am-bahnhof':'station dative destination',
 'gestern-perfekt-word-order':'past tense yesterday verb position late separable',
 'accusative-vs-dative-in':'two way prepositions movement',
 'nicht-vs-kein':'negative negation no not',
 'du-ihr-vs-sie':'formal informal polite you',
 'weil-vs-denn-word-order':'because reason verb last',
 'cyrillic-letters-that-look-english':'alphabet cyrillic read letters',
 'russian-accusative-animate-inanimate':'case endings animate object',
 'v-shkolu-vs-v-shkole':'school location direction where prepositional',
 'u-menya-yest-vs-net':'possession have genitive absence',
 'idti-vs-khodit-russian-motion':'movement walk verbs motion habit',
 'ty-vs-vy-and-menya-zovut':'introduce myself name formal informal polite you'
};

