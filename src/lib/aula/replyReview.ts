export const day=86400000;
export type Rating='help'|'solo';
export type Note={scene:number;at:number;rating:Rating};
export function noteKey(id:string,uid:string|null){return 'linvuu:reply-review:1:'+JSON.stringify([id,uid])}
export function readNote(key:string):Note|null{
 try{
 const n=JSON.parse(localStorage.getItem(key)||'null');
 return n&&Number.isInteger(n.scene)&&n.scene>=0&&n.scene<5&&Number.isSafeInteger(n.at)&&n.at>0&&['solo','help'].includes(n.rating)?n:null;
 }catch{return null}
}
export function due(n:Note,now=Date.now()){
 return Math.max(0,n.at+(n.rating==='solo'?3:1)*day-now)
}
export const practice:Record<string,[string,string,string,string,string,string]>={
 br:['Order drinks','Ask for one coffee and two waters.','Um café e duas águas, por favor.','Ask for two teas and a water.','Dois chás e uma água, por favor.','Count each drink separately. Café and chá take um or dois. Água takes uma or duas.'],
 es:['Order at a café','Ask for two teas and a roll.','Dos tés y un panecillo, por favor.','Ask for one tea and two coffees.','Un té y dos cafés, por favor.','Dos needs a plural noun. Keep the accent in tés and cafés. Names for bread rolls vary by region.'],
 fr:['Ask how someone is','Greet your teacher in the morning and ask how they are.','Bonjour, comment allez-vous ?','Greet a close friend in the evening and ask how they are.','Bonsoir, comment vas-tu ?','Use vous for a formal greeting and tu for a close friend. Ça va ? also works informally.'],
 de:['Ask how someone is','Say good morning to your neighbours and ask how they are. You use informal first names with both.','Guten Morgen! Wie geht es euch?','Say good evening to a new client and ask how they are formally.','Guten Abend! Wie geht es Ihnen?','After Wie geht es, use euch for several familiar people and Ihnen for a formal greeting.'],
 ru:['Introduce your family','Introduce your dad in a photo. Use “my”.','Э́то мой па́па.','Introduce your grandmother in a photo. Use “my”.','Э́то моя́ ба́бушка.','Па́па refers to Dad and takes мой despite the final а. Ба́бушка takes моя́.']
};
