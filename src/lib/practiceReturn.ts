const key='linvuu:checkout-practice:v1';
export function practicePath(value:unknown){
 if(typeof value!=='string'||value.length>190)return;
 const m=/^\/(?:curso\/(br|de|es|fr|ru)(?:\/dia\/[1-9]\d{0,2})?|gramatica\/(br|de|es|fr|ru)(?:\/[a-z0-9-]+)?)$/.exec(value);
 if(m)return {path:value,id:m[1]||m[2]};
}
export function rememberPractice(value:unknown){
 try{
 const route=practicePath(value);
 if(route)sessionStorage.setItem(key,JSON.stringify({path:route.path,at:Date.now()}));
 else sessionStorage.removeItem(key);
 }catch{/* Navigation still works without storage. */}
}
export function recallPractice(){
 try{
 const item=JSON.parse(sessionStorage.getItem(key)||'null');
 if(item&&Number.isSafeInteger(item.at)&&item.at<=Date.now()&&Date.now()-item.at<2*3600000)return practicePath(item.path);
 }catch{/* Storage disabled or invalid. */}
}

export function referringPractice(referrer:string,origin:string){
 try{
 const from=new URL(referrer);
 if(from.origin===origin)return practicePath(from.pathname);
 }catch{/* Empty or withheld referrer. */}
}
