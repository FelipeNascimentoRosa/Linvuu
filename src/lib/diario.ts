export const sessaoValida = /^(en|de|ru|es|it|fr|br):([1-9]\d?):S[1-4]$/;
export const isoDia = (n:number) => new Date(n*86400000).toISOString().slice(0,10);
export function civil(fuso:string, agora=new Date()) {
  const partes=new Intl.DateTimeFormat('sv-SE',{timeZone:fuso,year:'numeric',month:'2-digit',day:'2-digit'}).format(agora);
  return Date.parse(partes+'T00:00:00Z')/86400000;
}
export type Diario = {diasPraticados:string[], melhorSequencia:number, marcosAlcancados:number[], posicoes:Record<string,number>, fuso:string};
export function fundirDiario(anterior:Partial<Diario>, dias:string[], posicoes:Record<string,number>, fuso:string, agora=new Date()):Diario {
  const hoje=civil(fuso,agora);
  const lista=[...new Set([...(anterior.diasPraticados??[]),...dias])].filter(d=>{
    const n=Date.parse(d)/86400000;
    return Number.isInteger(n)&&n>=hoje-399&&n<=hoje+1&&isoDia(n)===d;
  }).sort().slice(-400);
  let melhor=anterior.melhorSequencia??0, serie=0, ultimo=-1;
  for(const d of lista){
    const n=Date.parse(d)/86400000;
    serie=n===ultimo+1?serie+1:1;
    melhor=Math.max(melhor,serie);
    ultimo=n;
  }
  const mapa={...anterior.posicoes};
  for(const [k,v] of Object.entries(posicoes)){
    if(!sessaoValida.test(k.replace(/^bloco:/,""))||!Number.isInteger(v)||v<0||v>500)throw Error('posição');
    mapa[k]=Math.max(mapa[k]??0,v);
  }
  return {diasPraticados:lista,melhorSequencia:melhor,marcosAlcancados:[7,30,90].filter(m=>m<=melhor),posicoes:mapa,fuso};
}
