import {practicePath} from './practiceReturn';
const key=(uid:string)=>'linvuu:last-opened:1:'+uid;
export function rememberLesson(uid:string,path:string){
 if(!uid||!practicePath(path)||!path.includes('/dia/'))return;
 try{localStorage.setItem(key(uid),path)}catch{/* Optional device bookmark. */}
}
export function lastLesson(uid:string){
 try{
 const lesson=practicePath(localStorage.getItem(key(uid)));
 if(lesson?.path.includes('/dia/'))return lesson;
 }catch{/* Storage unavailable. */}
}
export function recoverySuffix(destination:string){
 const path=practicePath(destination.split(/[?#]/)[0])?.path;
 const next=path??(['/assinatura','/excluir-conta','/livros','/revisao'].includes(destination)?destination:'');
 return next?'?proximo='+encodeURIComponent(next):'';
}
