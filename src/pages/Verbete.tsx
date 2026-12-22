import {Link,useParams} from 'react-router-dom';
import {verbeteDaRota,verbetes,type Verbete} from '../lib/verbetes';
import {LOCALE} from '../i18n';
import {usePageTitle} from '../lib/usePageTitle';
import './verbete.css';

function Ficha({v}:{v:Verbete}){
  const {en,id,dia,palavra,tr}=v;
  usePageTitle(v.titulo,v.descricao,[LOCALE.codigo]);
  const lang=en?'pt-BR':id;
  return <article className="pagina verbete">
    <Link to={'/glossario/'+id}>← {en?'Brazilian Portuguese glossary':'Glossário'} · {v.grupo}</Link>
    <h1 className="pagina-h1">{v.titulo}</h1>
    <div className="verbete-som">
      <strong lang={lang}>{palavra}</strong>
      <span>{tr}</span>
      <audio controls preload="none" src={v.audio} aria-label={(en?'Listen to ':'Ouvir ')+palavra}/>
    </div>
    <h2>{en?'In context':'Na prática'}</h2>
    <p><strong lang={lang}>{v.f1}</strong><br/>{v.t1}</p>
    <p>{v.dica}</p>
    <h2>{en?'Your turn':'Sua vez'}</h2>
    <p>{en?'Say this aloud in Portuguese.':'Diga em voz alta no idioma que está estudando.'}</p>
    <p>{v.t2}</p>
    <details><summary>{en?'Check one possible answer':'Conferir uma resposta possível'}</summary><p lang={lang}>{v.f2}</p></details>
    <p><Link to={'/curso/'+id+'/dia/'+dia}>{en?'Find this word in lesson ':'Encontre a palavra na aula '}{Math.ceil(dia/4)} · {dia<=8?(en?'free':'grátis'):(en?'subscription':'assinatura')}</Link></p>
    <Link className="btn btn-primary" to={'/curso/'+id+'/dia/1'}>{en?'Start lesson 1 for free':'Começar a aula 1 grátis'}</Link>
    <p>{en?'Two free lessons, four sessions each. Listen, compare and practise.':'Duas aulas grátis, com quatro sessões cada. Ouça, compare e pratique.'}</p>
    <nav aria-label={en?'More words':'Mais palavras'}>{verbetes.filter(x=>x.id===id&&x!==v).map(x=><Link key={x.rota} to={x.rota} lang={lang}>{x.palavra}</Link>)}</nav>
  </article>;
}
export default function VerbetePagina(){
  const {idioma,termo}=useParams();
  const v=verbeteDaRota('/glossario/'+idioma+'/'+termo,LOCALE.codigo==='en');
  return v?<Ficha key={v.rota} v={v}/>:<p><Link to="/glossario">{LOCALE.codigo==='en'?'Back to glossary':'Voltar ao glossário'}</Link></p>;
}
