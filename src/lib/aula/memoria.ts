export type Tipo = 'abertura' | 'escuta' | 'dialogo' | 'lab';
export type Ponto = {dia:number; etapa:number};
export type Sinal = Ponto & { tipo:Tipo; item:number; confundiu:number };
export type Marca = Sinal & {
  falhas:number; nivel:number; versao:number; prazo:number; ultima:number; adiada:boolean;
};
export const diaMs = 86400000;
export const intervalos = [1,3,7,21];
export const chaveMemoria = (uid:string|null, curso:string, exp:string) =>
  'linvuu:memoria:v1:' + JSON.stringify([uid,curso,exp]);
export const idMarca = (m:Sinal) => [m.tipo,m.dia,m.etapa,m.item].join(':');

function valida(m:Marca, agora:number) {
  const inteiro = (x:number,max:number) => Number.isSafeInteger(x) && x>=0 && x<=max;
  return m && typeof m.tipo==='string' && ['lab','abertura','escuta','dialogo'].includes(m.tipo) &&
    inteiro(m.dia,6) && m.dia>0 && inteiro(m.etapa,100) && inteiro(m.item,100) &&
    inteiro(m.confundiu,100) && inteiro(m.falhas,99) && inteiro(m.nivel,4) &&
    inteiro(m.versao,Number.MAX_SAFE_INTEGER) && typeof m.adiada==='boolean' &&
    inteiro(m.ultima,agora+diaMs) && inteiro(m.prazo,m.ultima+22*diaMs) && m.prazo>=m.ultima &&
    agora-m.ultima < 120*diaMs;
}
export function lerFila(json:string|null, agora:number):Marca[] {
  try {
    if (!json || json.length>50000) return [];
    const dados=JSON.parse(json);
    if (!Array.isArray(dados)) return [];
    return [...new Map(dados.filter(m=>valida(m,agora)).map(m=>[idMarca(m),m])).values()].slice(0,64);
  } catch { return []; }
}

export function observar(fila:Marca[], s:Sinal, agora:number) {
  const anterior=fila.find(m=>idMarca(m)===idMarca(s));
  if (anterior && agora-anterior.ultima<30000 && anterior.nivel===0 && !anterior.adiada) return fila;
  const nova:Marca={...s, falhas:Math.min(99,(anterior?.falhas??0)+1), nivel:0,
    ultima:agora, prazo:agora+180000, versao:(anterior?.versao??0)+1, adiada:false};
  return [nova,...fila.filter(m=>m!==anterior)].slice(0,64);
}

export function selecionar(fila:Marca[], p:Ponto, agora:number) {
  const peso=(m:Marca)=>Math.min(12,(agora-m.prazo)/diaMs)+Math.min(4,m.falhas)*0.75-m.nivel*0.3;
  const candidatas=fila.filter(m=>m.prazo<=agora ||
    (!m.adiada && !m.nivel && (m.dia!==p.dia || p.etapa>=m.etapa+2)))
    .sort((a,b)=>peso(b)-peso(a)||a.ultima-b.ultima);
  const tipos=new Set<Tipo>();
  const primeiras=candidatas.filter(m=>{
    if(tipos.has(m.tipo))return false;
    tipos.add(m.tipo);return true;
  });
  return [...primeiras,...candidatas.filter(m=>!primeiras.includes(m))].slice(0,3);
}

export type Resultado = 'acerto'|'erro'|'depois';
export function responder(fila:Marca[], alvo:Marca, resultado:Resultado, agora:number):Marca[] {
  const atual=fila.find(m=>idMarca(m)===idMarca(alvo));
  if(!atual || atual.versao!==alvo.versao || atual.ultima!==alvo.ultima) return fila;
  const resto=fila.filter(m=>m!==atual);
  if(resultado==='acerto' && atual.nivel===intervalos.length) return resto;
  const atraso=resultado==='depois'?1800000:resultado==='erro'?600000:intervalos[atual.nivel]*diaMs;
  return [{...atual,ultima:agora,prazo:agora+atraso,adiada:resultado!=='acerto',
    nivel:resultado==='acerto'?atual.nivel+1:resultado==='erro'?0:atual.nivel,
    falhas:Math.min(99,atual.falhas+Number(resultado==='erro')),versao:atual.versao+1},...resto];
}
