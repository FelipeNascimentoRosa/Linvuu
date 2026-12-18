import { laboratorio, respostas } from './laboratorio';
import { pilotoAbertura } from './piloto541';
import { montarRoteiro } from './roteiro';
import type { Marca } from './memoria';
import type { SessaoAula } from '../aulas';

type Pergunta = { lacuna?:string; erros?:Record<string,string>; pedido:string; correta:string; opcoes:string[]; detalhe:string; inversa?:boolean };
const horarios = {
  pt: ['São 8h. Você cumprimenta a recepcionista do hotel.', 'São 20h. Você chega à festa e cumprimenta o anfitrião.', 'Você apaga a luz e se despede até amanhã.'],
  en: ['It is 8 am. Greet the hotel receptionist.', 'It is 8 pm. You arrive at a party. Greet the host.', 'You switch off the light and say good night.'],
};
const novos:Record<string,string>={en:'ready',de:'bereit',br:'de Recife',es:'de Quito',it:'a Roma',fr:'à Paris'};

export function pergunta(m:Marca, idioma:string, en:boolean, sessao?:SessaoAula):Pergunta|null {
  const t=(pt:string,ing:string)=>en?ing:pt;
  if(m.tipo==='abertura'){
    const p=pilotoAbertura(idioma,m.dia,en?'en':'pt');
    if(!p) return null;
    if(m.nivel%2) return {
      pedido:t('Antes, você usou “','Previously you used “')+p.fraseCompleta+'”. '+p.varie, correta:p.modelo, opcoes:[p.fraseCompleta,p.modelo],
      detalhe:p.fraseCompleta+' → '+p.modelo,
    };
    return {pedido:p.situacao+' '+p.objetivo, lacuna:p.frase.replace('_','___'),
      correta:p.resposta, opcoes:[...p.opcoes], erros:p.erros, detalhe:p.regra};
  }
  if(m.tipo==='lab'){
    const lab=laboratorio(idioma,m.dia,en);
    const v=lab?.linhas[m.item];
    if(!lab||!v) return null;
    let pedido=v[3];
    if(m.nivel%2===0){
      if(lab.tipo==='hora'){
        pedido=horarios[en?'en':'pt'][m.item];
        if(m.item===1 && (idioma==='br'||idioma==='es')) pedido=t('São 15h. Cumprimente a turma.','It is 3 pm. Greet the class.');
      }else if(lab.tipo==='pessoa'&&idioma!=='ru'){
        pedido=v[0]+(idioma==='de'&&m.item===1?t(' (ela)',' (she)'):'')+' ___ '+novos[idioma]+'.';
      }else if(lab.tipo==='pessoa'){
        pedido=t('Quem está em casa? ','Who is at home? ')+(en?['I am.','She is.','We are.']:['Eu.','Ela.','Nós.'])[m.item]+' ___ дома.';
      }else if(lab.tipo==='artigo'){
        pedido=t('Qual artigo acompanha ','Which article goes with ')+v[4].split(' ')[1]+'?';
      }else{
        pedido=t('Diga em russo e escolha a sílaba forte. ','Say it in Russian and choose the stress. ')+(en?['Mother','She','This']:['Mãe','Ela','Isto'])[m.item];
      }
    }
    return {pedido, correta:v[4], opcoes:respostas(lab,m.item), detalhe:v[1].replaceAll('|','')+' · '+v[2]};
  }
  if(!sessao) return null;
  const etapa=montarRoteiro(sessao)[m.etapa];
  if(m.tipo==='escuta'&&etapa?.tipo==='escuta'){
    const a=etapa.itens[m.item], b=etapa.itens[m.confundiu];
    if(!a||!b||!a.pt||!b.pt||a.ru===b.ru||a.pt===b.pt) return null;
    if(m.nivel%2) return {pedido:a.ru, correta:a.pt, opcoes:[a.pt,b.pt],inversa:true,detalhe:b.ru+' — '+b.pt};
    return {pedido:a.pt, correta:a.ru,opcoes:[a.ru,b.ru],detalhe:b.ru+' — '+b.pt};
  }
  if(m.tipo==='dialogo'&&etapa?.tipo==='bloco'&&etapa.bloco.tipo==='dialogo'){
    const a=etapa.bloco.linhas[m.item],b=etapa.bloco.linhas[m.confundiu];
    const sentido=(l:typeof a & {en?:string})=>l.en||l.pt;
    if(!a||!b||!sentido(a)||!sentido(b)||a.ru===b.ru||sentido(a)===sentido(b)) return null;
    if(m.nivel%2) return {pedido:sentido(a), correta:a.ru,opcoes:[a.ru,b.ru],detalhe:b.ru+' — '+sentido(b)};
    return {pedido:a.ru,correta:sentido(a),opcoes:[sentido(a),sentido(b)],inversa:true,detalhe:b.ru+' — '+sentido(b)};
  }
  return null;
}
