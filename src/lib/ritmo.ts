import {usuarioDoProgresso} from './usuarioProgresso';
export const EVENTO_RITMO='linvuu:ritmo';
export const marcos=[7,30,90];
const chave=()=> 'linvuu:ritmo:v1:'+ (usuarioDoProgresso()?'uid:'+usuarioDoProgresso():'visitante');
// Converte a data civil local em número de dia. Meia-noite e horário de verão não alteram o intervalo.
export const diaCivil=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
function historico():number[]{
  try{
    const dias:unknown=JSON.parse(localStorage.getItem(chave())||'[]');
    return Array.isArray(dias)?dias.filter(Number.isSafeInteger):[];
  }catch{return []}
}
export function registrarPratica(){
  const dias=historico(),hoje=diaCivil();
  if(dias.includes(hoje))return;
  try{
    localStorage.setItem(chave(),JSON.stringify([...dias.filter(d=>d<hoje&&d>=hoje-399),hoje]));
    window.dispatchEvent(new Event(EVENTO_RITMO));
    window.dispatchEvent(new Event('linvuu:pratica-local'));
  }catch{/* A aula continua sem armazenamento. */}
}
export function ritmo(dias=historico(),hoje=diaCivil()){
  const lista=[...new Set(dias.filter(d=>Number.isSafeInteger(d)&&d<=hoje))].sort((a,b)=>a-b);
  let atual=0,melhor=0;
  lista.forEach((d,i)=>{atual=i>0&&lista[i-1]===d-1?atual+1:1;melhor=Math.max(melhor,atual)});
  const pausa=lista.length?hoje-lista[lista.length-1]:null;
  if(arguments.length===0)try{melhor=Math.max(melhor,Number(localStorage.getItem(chave()+':melhor'))||0)}catch{}
  return {atual:pausa!==null&&pausa<=1?atual:0,melhor,pausa};
}
