const seat:Record<string,string>={br:'doze A',es:'doce A',fr:'douze A',de:'zwölf A',ru:'двенадцать А'};
export function speechText(id:string,text:string){
 return text.normalize('NFC').replace(/\u0301/g,'').replace(/\b12A\b/g,seat[id]??'12A')
 .replace(/\bSr\.(?=\s)/g,id==='es'?'señor':'senhor')
 .replace(/\bMme\.(?=\s)/g,'madame').replace(/\bDr\.(?=\s)/g,id==='de'?'Doktor':id==='fr'?'docteur':id==='br'?'doutor':'doctor').trim();
}
