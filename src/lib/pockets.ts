export const pockets = [
  ['br','Brazilian Portuguese','pt-BR','Você tem tempo?','Do you have time?','tempo → dinheiro','Você tem dinheiro?','Do you have money?','tem can mean “has” or “have”. With você, use tem, just as you would with ele.'],
  ['es','Spanish','es','¿Dónde está mi casa?','Where is my house?','casa → amigo','¿Dónde está mi amigo?','Where is my friend?','Use está for location. The accent distinguishes it from esta, meaning “this”.'],
  ['fr','French','fr','Tu veux du temps ?','Do you want some time?','du temps → de l’argent','Tu veux de l’argent ?','Do you want some money?','Before a vowel sound, du changes to de l’ here. The question keeps the same word order.'],
  ['de','German','de','Ich habe keine Zeit.','I have no time.','Zeit → Geld','Ich habe kein Geld.','I have no money.','Zeit is feminine and Geld is neuter. In this sentence you need keine with Zeit and kein with Geld.'],
  ['ru','Russian','ru','У меня́ нет вре́мени.','I have no time.','вре́мени → де́нег','У меня́ нет де́нег.','I have no money.','After нет, use the genitive. That is why the dictionary forms время and деньги change here.'],
].map(([id,name,lang,phrase,meaning,swap,model,translation,tip])=>({
  id,name,lang,phrase,meaning,swap,model,translation,tip,
  path:'/gramatica/'+id+'/200-most-common-words',
  title:'200 common '+name+' words in English',
  description:'Learn 200 common '+name+' words from film and TV subtitles. Search English meanings, test yourself in sets of ten and practise a sentence.',
}));
export type Pocket = typeof pockets[number];
export const pocketAt = (path:string) => pockets.find(g=>g.path===path);

