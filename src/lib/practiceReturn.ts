import {travelAt,travelHome,travelLanguages} from './travel';
type Practice={path:string,id:string,day?:number,scene?:number};
const key='linvuu:checkout-practice:v2';
export function practicePath(value:unknown,studyId?:unknown,day?:unknown,scene?:unknown):Practice|undefined{
 if(typeof value!=='string'||value.length>190)return;
 const m=/^\/(?:curso\/(br|de|es|fr|ru)(?:\/dia\/[1-9]\d{0,2})?|gramatica\/(br|de|es|fr|ru)(?:\/[a-z0-9-]+)?)$/.exec(value);
 const id=m?(m[1]||m[2]):value===travelHome?travelLanguages.find(l=>l.id===studyId)?.id:travelAt(value)?.language.id;
 if(!id||(studyId!=null&&studyId!==id))return;
 const base:Practice={id,path:value};
 if(value===travelHome&&typeof scene==='number'&&Number.isInteger(scene)&&scene>=0&&scene<15)base.scene=scene;
 return typeof day==='number'&&Number.isSafeInteger(day)&&day>0&&day<1000?{...base,day}:base;
}
export function rememberPractice(value:unknown,studyId?:unknown,day?:unknown,scene?:unknown){
 try{
 const route=practicePath(value,studyId,day,scene);
 if(route)sessionStorage.setItem(key,JSON.stringify({...route,at:Date.now()}));
 else sessionStorage.removeItem(key);
 }catch{/* Navigation still works without storage. */}
}
export function recallPractice(){
 try{
 const item=JSON.parse(sessionStorage.getItem(key)||'null');
 if(item&&Number.isSafeInteger(item.at)&&item.at<=Date.now()&&Date.now()-item.at<2*3600000)return practicePath(item.path,item.id,item.day,item.scene);
 }catch{/* Storage disabled or invalid. */}
}

export function referringPractice(referrer:string,origin:string){
 try{
 const from=new URL(referrer);
 if(from.origin===origin)return practicePath(from.pathname);
 }catch{/* Empty or withheld referrer. */}
}

export function offerFragment(hash:string){
 const match=/^#practice\/(br|es|de|fr|ru)\/([1-9]\d{0,2})(?:~(\d{1,2}))?(\/.*)$/.exec(hash);
 if(match)return practicePath(match[4],match[1],Number(match[2]),Number(match[3]));
}
