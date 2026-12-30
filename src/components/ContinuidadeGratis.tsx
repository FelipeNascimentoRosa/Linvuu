import {freeLessonOffer} from '../lib/practiceReturn';
import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import { AULAS_GRATIS, SESSOES_GRATIS, precosDo } from '../config/planos';
import { CURSOS_ATIVOS, gruposDoCurso, cursoComExplicacaoNoSite } from '../lib/content';
import { useDiasFeitos } from '../lib/retomar';
import { Newsletter } from './Newsletter';
import './continuidade-gratis.css';

export function cursoDaAmostra(id: unknown) {
  const curso = CURSOS_ATIVOS.find(c=>c.id===id && c.status!=='em-breve' && cursoComExplicacaoNoSite(c.id));
  if (!curso || (LOCALE.codigo==='en' && id==='it')) return;
  const aula=gruposDoCurso(curso.id).find(g=>g.aula===AULAS_GRATIS+1);
  if (aula) return {nome:curso.nome,id:curso.id,titulo:aula.titulo};
}

export function ContinuidadeGratis({idioma}:{idioma:string}) {
  const en=LOCALE.codigo==='en';
  const feitos=useDiasFeitos(idioma);
  const livres=Array.from({length:SESSOES_GRATIS},(_,i)=>i+1);
  const faltam=livres.filter(d=>!feitos.has(d));
  const qtd=livres.length-faltam.length;
  const curso=cursoDaAmostra(idioma);
  if(!curso) return null;
  const p=precosDo(LOCALE.codigo);
  return <aside className="lv-continua" aria-labelledby="fim-gratis">
    <strong>{curso.nome} · {en?'Free lessons':'Aulas grátis'}</strong>
    <p role="status">{qtd} {en?'of':'de'} {livres.length} {en?'sessions marked complete':'sessões marcadas como concluídas'}</p>
    <progress aria-label={en?'Free sessions completed':'Sessões gratuitas concluídas'} max={livres.length} value={qtd}/>
    <h3 id="fim-gratis">{en?'Lesson 3':'Aula 3'} · {curso.titulo}</h3>
    <p>{en?'Your subscription unlocks this lesson and all five courses.':'A assinatura libera esta aula e os seis cursos.'}</p>
    <p>{en ? p.mensal+' monthly, or '+p.anual+' once for 12 months.' : p.mensal+' por mês ou '+p.anualPix+' no Pix por um ano.'}</p>
    <Link to={en?freeLessonOffer(idioma,SESSOES_GRATIS):"/assinatura"} state={en?undefined:{amostra:idioma,practice:typeof window==='undefined'?undefined:window.location.pathname}} className="btn btn-primary" data-cta="sessao_ver_planos">{en?'Compare plans for lesson 3':'Ver planos para a aula 3'} →</Link>
    <Link className="lv-continua-link" data-cta="amostra_retomar" to={faltam.length?'/curso/'+idioma+'/dia/'+faltam[0]:'/revisao'}>
      {faltam.length?(en?'Continue with free session ':'Retomar a sessão grátis ')+faltam[0]:(en?'Review what I practised':'Revisar o que pratiquei')}
    </Link>
    <details><summary>{en?'Get study tips by email':'Receber dicas de estudo por e-mail'}</summary><Newsletter origem="fim-aula-2" /></details>
  </aside>;
}
