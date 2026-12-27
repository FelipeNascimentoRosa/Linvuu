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
].map(([slug,label,topic,intro,challenge,answer])=>({slug:String(slug),label:String(label),topic:String(topic),intro:String(intro),challenge:String(challenge),answer:Number(answer)}));
export const travelHome='/travel-phrasebook';
export const trips=travelLanguages.flatMap(language=>stops.map((stop,index)=>({
  language,stop,index,path:travelHome+'/'+language.slug+'/'+stop.slug,
  title:language.name+' '+stop.topic+' for travel',
  description:stop.intro+' Learn 8 '+language.name+' phrases with English and audio.',
})));
export const travelAt=(path:string)=>trips.find(t=>t.path===path);
export const travelTitle='Free travel phrasebooks in five languages';
export const travelDescription='Follow a trip from your flight to the city. Practise airport, hotel, pharmacy and transport phrases in five languages, with English translations.';


