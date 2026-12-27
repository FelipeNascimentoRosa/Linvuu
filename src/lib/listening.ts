import {pockets} from './pockets.ts';

export const listening = pockets.map(({id,lang,name}) => ({
  id,lang,name,path:'/gramatica/'+id+'/beginner-listening-practice',
  title:'Beginner '+name+' listening practice',
  description:'Hear three short '+name+' conversations at normal or slow speed. Check what you understood with English notes, transcripts and a speaking task.',
}));
export const listeningAt=(path:string)=>listening.find(item=>item.path===path);

