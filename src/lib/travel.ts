export const travelLanguages = [
  ['brazilian-portuguese','br','Brazilian Portuguese','pt-BR'],
  ['spanish','es','Spanish','es-ES'],
  ['french','fr','French','fr-FR'],
  ['german','de','German','de-DE'],
  ['russian','ru','Russian','ru-RU'],
].map(([slug,id,name,lang])=>({slug,id,name,lang}));
export const stops = [
  ['airport','Flight and airport','airport phrases','Find your seat, ask for water, find the terminal exit and make a connection.','You’re changing planes. Ask which gate you need.',5],
  ['passport-control','Passports and baggage','passport control','Explain why you’re visiting, answer questions about your stay and report a missing bag.','You’ve landed but your suitcase hasn’t. Report it.',7],
  ['hotel','Hotel or hostel','hotel phrases','Ask for a room or a bed, check the nightly rate and sort out change at reception.','You need two separate rooms, not two beds. Ask for them.',2],
  ['pharmacy','At the pharmacy','pharmacy phrases','Describe what you need, mention an allergy and ask a pharmacist to write instructions down.','Ask the pharmacist for written instructions.',5],
  ['public-transport','Bus and metro','bus and metro','Buy a ticket, find the right platform and ask a passenger to point out your stop.','You’re on the right bus. Ask where to get off.',6],
  ['restaurant','At a restaurant','restaurant phrases','Order a meal, ask what’s in a dish and split the bill with a friend.','Order soup politely.',1],
  ['directions','Asking for directions','directions','Ask how to reach the station and follow directions past a landmark.','Ask how to get to the station.',1],
  ['shopping','Shopping for clothes','shopping phrases','Describe what you want, try it on and ask for another size or price.','Ask for a blue shirt.',1],
  ['returns','Exchanges and refunds','refunds and returns','Explain why a jacket doesn’t fit and ask for an exchange or a refund.','Ask to return a jacket.',1],
  ['lost-property','Lost and found','lost property','Report a missing wallet, describe it and explain where you last saw it.','Tell the clerk your wallet is missing.',1],
].map(([slug,label,topic,intro,challenge,answer])=>({slug:String(slug),label:String(label),topic:String(topic),intro:String(intro),challenge:String(challenge),answer:Number(answer)}));
export const travelHome='/travel-phrasebook';
export const trips=travelLanguages.flatMap(language=>stops.map((stop,index)=>({
  language,stop,index,path:travelHome+'/'+language.slug+'/'+stop.slug,
  title:language.name+' '+stop.topic+' for travel',
  description:stop.intro+' Learn 8 '+language.name+(index>=5?' phrases with English grammar notes and practice.':' phrases with English and audio.'),
})));
export const travelAt=(path:string)=>trips.find(t=>t.path===path);
export const travelTitle='Free travel phrasebooks in five languages';
export const travelDescription='Follow a trip from your flight to the city. Order food, ask for directions and handle a return in five languages, with grammar explained in English.';


