import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { chaveMemoria, intervalos, lerFila, observar, responder, selecionar, type Marca, type Resultado, type Tipo } from '../../lib/aula/memoria';
import { pergunta } from '../../lib/aula/desafiosMemoria';
import css from './Memoria.module.css';

type Origem={ idioma:string; dia?:number; etapa:number; explicacao?:string };
type Contexto=Origem & { chave:string; en:boolean };
const Context = createContext<Contexto|null>(null);
export function Memoria({children,...o}:Origem & {children:ReactNode}) {
  const {usuario,carregando}=useAuth();
  const exp=o.explicacao || (o.idioma==='br'?'en':'pt');
  const valor=!carregando && o.dia && (exp==='pt'||exp==='en') ?
    {...o,chave:chaveMemoria(usuario?.uid??null,o.idioma,exp),en:exp==='en'} : null;
  return <Context.Provider value={valor}>{children}</Context.Provider>;
}

function ler(chave:string) {
  try { return lerFila(localStorage.getItem(chave),Date.now()); } catch { return []; }
}
function gravar(chave:string, alterar:(fila:Marca[])=>Marca[]){
  try {
    const fila=lerFila(localStorage.getItem(chave),Date.now());
    const nova=alterar(fila);
    if(nova===fila) return false;
    localStorage.setItem(chave,JSON.stringify(nova));
    return true;
  } catch { return false; }
}
export function useDificuldade(tipo:Tipo) {
  const origem=useContext(Context);
  return (item:number,confundiu:number)=>{
    if(!origem?.dia || origem.dia>6 || confundiu<0) return;
    const {chave,dia,etapa}=origem;
    gravar(chave,fila=>observar(fila,{dia,etapa,tipo,item,confundiu},Date.now()));
  };
}
export function Retomada(){
  const c=useContext(Context);
  return c?.dia ? <Rodada key={JSON.stringify([c.chave,c.dia,c.etapa])} {...c} dia={c.dia}/> : null;
}

function Rodada({chave,dia,etapa,idioma,en}:Contexto & {dia:number}){
  const [fila]=useState(()=>selecionar(ler(chave),{dia,etapa},Date.now()));
  const [indice,passar]=useState(0);
  const [aberta,abrir]=useState(false);
  const [resposta,marcar]=useState('');
  const [salva,salvar]=useState(false);
  const [questao,definir]=useState<ReturnType<typeof pergunta>>(null);
  const [semente]=useState(()=>Math.floor(Math.random()*6));
  const m=fila[indice];
  const t=(pt:string,ing:string)=>en?ing:pt;
  const lang=idioma==='br'?'pt-BR':idioma;
  useEffect(()=>{
    if(!m) return;
    let ativo=true;
    async function preparar(){
      try {
        const sessao=m.tipo==='escuta'||m.tipo==='dialogo' ?
          (await (await import('../../lib/content')).carregarAula(idioma,m.dia,en?'en':'pt')).sessao : undefined;
        const q=pergunta(m,idioma,en,sessao);
        if(ativo){
          if(q) definir(q);
          else passar(indice+1);
        }
      } catch { if(ativo) passar(indice+1); }
    }
    void preparar();
    return ()=>{ativo=false;};
  },[m,indice,idioma,en]);
  const opcoes=useMemo(()=>{
    if(!questao)return [];
    const ops=questao.opcoes;
    const rot=(semente+indice+m.versao)%ops.length;
    return [...ops.slice(rot),...ops.slice(0,rot)];
  },[questao,m,semente,indice]);
  if(!m||!questao)return null;
  const correta=resposta===questao.correta;
  function aplicar(r:Resultado){
    salvar(gravar(chave,lista=>responder(lista,m,r,Date.now())));
  }
  function proxima(){
    definir(null);marcar('');passar(indice+1);
  }
  const motivo=m.nivel>0?t('Hora de testar de novo','Time to check again'):t('Você teve dificuldade aqui','This was tricky last time');
  const dias=intervalos[m.nivel];
  const origem={abertura:t('Abertura','Opening'),escuta:t('Escuta','Listening'),dialogo:t('Diálogo','Dialogue'),lab:t('Laboratório','Lab')}[m.tipo];
  return <aside className={css.painel} data-retomada={m.tipo} aria-label={t('Revisão pessoal','Personal review')}>
    <button className={css.abrir} type="button" aria-expanded={aberta} onClick={()=>abrir(!aberta)}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7M12 7v6l4 2"/></svg>
      <span>{t('Sua revisão','Your review')} · {indice+1}/{fila.length}</span>
      <b>{aberta?t('Recolher','Hide'):t('Praticar','Practise')}</b>
    </button>
    {aberta&&<div className={css.corpo}>
      <small>{origem} · {t('Dia','Day')} {m.dia} · {motivo}</small>
      <p>{questao.inversa?t('O que significa?','What does this mean?'):t('Tente dizer antes de escolher.','Say it before choosing.')}</p>
      <strong lang={questao.inversa?lang:undefined}>{questao.pedido}</strong>
      {questao.lacuna && <strong lang={lang}>{questao.lacuna}</strong>}
      <div className={css.opcoes}>
        {opcoes.map(op=><button type="button" key={op} lang={questao.inversa?undefined:lang} disabled={!!resposta}
          aria-pressed={op===resposta} data-certa={!!resposta && op===questao.correta}
          onClick={()=>{if(!resposta){marcar(op);aplicar(op===questao.correta?'acerto':'erro');}}}>{op}</button>)}
      </div>
      {resposta?<div role="status">
        <b>{correta?t('Acertou!','Correct!'):t('Resposta correta','Correct answer')+' · '+questao.correta}</b>
        {!correta && questao.erros?.[resposta] && <p>{questao.erros[resposta]}</p>}
        <p>{(m.tipo==='dialogo'||m.tipo==='escuta') && t('Compare com ','Compare with ')}{questao.detalhe}</p>
        {salva && correta && <div className={css.trilha} aria-label={t('Etapas concluídas: ','Completed stages: ')+(m.nivel+1)+'/5'} role="img">{[0,...intervalos].map((n,i)=><span key={n} data-feita={i<=m.nivel}>{i<=m.nivel?'✓':i+1}</span>)}</div>}
        <small>{!salva?t('A agenda não foi atualizada.','Schedule unchanged.'):!correta?t('Volta em 10 minutos.','Back in 10 minutes.'):!dias?t('Ciclo de revisão concluído.','Review cycle complete.'):dias===1?t('Volta em 24 horas.','Back in 24 hours.'):t('Volta em '+dias+' dias.','Back in '+dias+' days.')}</small>
        <button type="button" onClick={proxima}>{indice+1<fila.length?t('Próxima revisão','Next review'):t('Voltar à aula','Back to lesson')}</button>
      </div>:<button type="button" className={css.adiar} onClick={()=>{aplicar('depois');proxima();}}>{t('Adiar 30 minutos','Snooze for 30 minutes')}</button>}
    </div>}
  </aside>;
}
