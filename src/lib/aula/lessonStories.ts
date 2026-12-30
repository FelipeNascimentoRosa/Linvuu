import type {Etapa} from './roteiro';
import type {ResultadosSessao} from './registroFinal';

type Frame = [art:string, beat:string, caption:string];
export const stories: Record<string,[Frame,Frame,Frame]>={
 br:[
  ['joao-counter','Offer','João has just poured a coffee. He waits for your answer.'],
  ['coffee-water','Switch','It’s hot outside. You’d rather have a glass of water.'],
  ['coffee-friends','Company','Your friend catches up with you. This time you order for both of you.']],
 es:[
  ['terrace','Order','The server offers something to eat. You only came in for a drink.'],
  ['terrace-pair','For two','A friend pulls up a chair. Make that order for two.'],
  ['bread-counter','Bakery','Across the square, the bakery is still open. Take the same words with you.']],
 fr:[
  ['riverside','Friend','On your morning walk, a friend calls out to you.'],
  ['es-studio','Client','At the studio, you meet a client for the first time. Notice the change in tone.'],
  ['dinner-friends','Dinner','Evening falls. Now you’re speaking to two people you know well.']],
 de:[
  ['hello','Friend','A friend greets you. Keep the conversation going.'],
  ['de-office','Manager','At your new job, your manager sets a more formal tone.'],
  ['video-call','Group','After work, two friends join your call. Address them together.']],
 ru:[
  ['photo-mother','Mother','Someone points to a face in your family album.'],
  ['ru-family','Sister','Another photo appears. This time, say how you’re related.'],
  ['camera-brother','Brother','You take the camera. Ask the question yourself before you introduce him.']]
};

const guides:Record<string,[string,string]>={
 br:['Lia','br-cafe'],es:['Leo','es-studio'],fr:['Inês','fr-bistro'],de:['Sami','hello'],ru:['Ana','ru']
};
export function storyBeat(e:Etapa):[string,string]{
 switch(e.tipo){
  case 'abertura':return ['Set the scene','Who might you say this to? Keep that person in mind.'];
  case 'escuta':return ['Catch the sound','Pick one word. Look away, repeat it and check what you heard.'];
  case 'passo':return ['Spot the pattern',e.contraste?'Compare the two forms. What changed in meaning?':'Find the smallest part you could change to make a new sentence.'];
  case 'apoio':return ['Keep one clue','Choose one example you could use in your own conversation.'];
  case 'bloco':return e.bloco.tipo==='dialogo'?['Take a role','Choose one speaker. Pause before their next line and try your own reply.']:
    e.bloco.tipo==='alfabeto'?['Read it back','Find a letter you recognise. Check whether it sounds the way you expected.']:
    ['Find a connection','Which detail here would help you understand someone speaking?'];
  case 'pratica':return ['Try it yourself','Before you check, say why your answer fits. What would change your choice?'];
  case 'respiro':return ['Take a breath','Recall one phrase from the last round without looking back.'];
  case 'fala':return ['Your voice','Give your own answer. Then change one detail and try it again.'];
  case 'fechamento':return ['Take it with you','Think of someone you know. What could you say to them now?'];
 }
}

export function progressFor(steps:Etapa[],results:ResultadosSessao){
 const exercises=new Set<number>(),words=new Set<number>();
 for(const e of steps){
  if(e.tipo==='pratica')for(const i of e.indices)exercises.add(i);
  if(e.tipo==='escuta')e.itens.forEach((_,i)=>words.add(e.primeiro+i));
 }
 function count(keys:Set<number>,values:Record<number,boolean>){
  const seen=Array.from(keys).map(k=>values[k]).filter(x=>typeof x==='boolean');
  return {seen:seen.length,total:keys.size,review:seen.filter(x=>!x).length};
 }
 return {ex:count(exercises,results.ex),voc:count(words,results.voc)};
}
export function guideFor(id:string){return guides[id]}
