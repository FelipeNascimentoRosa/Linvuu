import {FirstTurn,rememberDemo,useDemoLanguage} from '../components/FirstTurn';
import { SituacaoCurso } from '../components/SituacaoCurso';
import { perguntasDaHome } from '../lib/perguntasHome';
import { HomeCourseLink } from '../components/HomeCourseLink';
import { CursoCard } from '../components/CursoCard';
import { homeText as h } from '../i18n/home';
import { LOCALE } from '../i18n';
import { useState } from 'react';
import { OfertaAtual } from '../components/OfertaAtual';
import { vitrineDo } from '../config/oferta-publica';
import { Link } from 'react-router-dom';
import { AMOSTRA_BR, useAudioDemo } from '../lib/useAudioDemo';
import { usePageTitle } from '../lib/usePageTitle';
import { CURSOS_ATIVOS, cursoComExplicacaoNoSite, coberturaNoSite } from '../lib/content';

// Catálogo da home, na mesma ordem nos dois domínios: no .com o português (br) ocupa o lugar do inglês.
const CATALOGO = { 'pt-BR': ['en', 'es', 'de', 'fr', 'it', 'ru'], en: ['br', 'es', 'de', 'fr', 'ru'] } as const;
import './home-brasileiros.css';
import { Avaliacoes } from '../components/Avaliacoes';
import { HomeMetodo } from '../components/HomeMetodo';
import { ComparadorFraseViva } from '../components/ComparadorFraseViva';
import { DiagnosticoNivel } from '../components/DiagnosticoNivel';

type VariacaoHome = { frase: string; traducao: string; destaque?: string };
const TODOS: {
  id: string; nome: string; oi: string; frase: string; lang: string; troca: string; variacoes?: readonly VariacaoHome[];
}[] = [
  {
    id: 'en', nome: 'Inglês', oi: 'Hello', frase: 'Hello. A coffee, please.', lang: 'en',
    troca: 'Troque uma peça e ouça como a frase muda mantendo a estrutura.',
    variacoes: [
      { frase: 'Hello. A coffee, please.', traducao: 'Olá. Um café, por favor.' },
      { frase: 'Apple juice, please.', traducao: 'Suco de maçã, por favor.', destaque: 'Apple juice,' },
      { frase: 'Water, please.', traducao: 'Água, por favor.', destaque: 'Water,' },
    ],
  },
  {
    id: 'es', nome: 'Espanhol', oi: 'Hola', frase: 'Hola. Un café, por favor.', lang: 'es',
    troca: 'Troque a saudação e ouça a variação real.',
    variacoes: [
      { frase: 'Hola. Un café, por favor.', traducao: 'Olá. Um café, por favor.' },
      { frase: 'Buenos días. Un café, por favor.', traducao: 'Bom dia. Um café, por favor.', destaque: 'Buenos días.' },
    ],
  },
  { id: 'fr', nome: 'Francês', oi: 'Bonjour', frase: 'Bonjour. Un café, s’il vous plaît.', lang: 'fr', troca: 'Troque «café» por «thé» — a estrutura permanece.' },
  { id: 'it', nome: 'Italiano', oi: 'Ciao', frase: 'Buongiorno. Un caffè, per favore.', lang: 'it', troca: 'Troque «caffè» por «tè» — a estrutura permanece.' },
  { id: 'de', nome: 'Alemão', oi: 'Hallo', frase: 'Guten Tag. Einen Kaffee, bitte.', lang: 'de', troca: 'Troque «Kaffee» por «Tee» — a estrutura permanece.' },
  {
    id: 'br', nome: 'Português do Brasil', oi: 'Olá', frase: AMOSTRA_BR, lang: 'pt-BR',
    troca: 'Swap a greeting and hear real Brazilian Portuguese.',
    variacoes: [
      { frase: AMOSTRA_BR, traducao: 'Hi, good morning. A coffee, please.' },
      { frase: 'Bom dia!', traducao: 'Good morning!', destaque: 'Bom dia!' },
    ],
  },
  { id: 'ru', nome: 'Russo', oi: 'Привет', frase: 'Здравствуйте. Мне кофе, пожалуйста.', lang: 'ru', troca: 'Troque «кофе» por «чай» — a estrutura permanece.' },
];
// Cada público vê os cursos que não são a sua própria língua (em /en some o inglês; em / some o português para estrangeiros).
const idiomasDoSite = TODOS.filter((i) => i.id !== LOCALE.cursoOculto);

export default function HomeBrasileiros() {
  // As abas seguem a ordem do catálogo logo abaixo (antes seguiam a lista interna e, no .com, o português ficava em quarto lugar).
  const ordem: readonly string[] = CATALOGO[LOCALE.codigo];
  const idiomas = idiomasDoSite.filter((i) => cursoComExplicacaoNoSite(i.id)).sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));
  const ehCom = LOCALE.codigo !== 'pt-BR';
  const completo = (id: string) => { const c = coberturaNoSite(id); return c.total > 0 && c.traduzidas >= c.total; };
  const principais = ehCom ? idiomas.filter((i) => completo(i.id)) : idiomas;
  const catalogo = CATALOGO[LOCALE.codigo].map((id) => CURSOS_ATIVOS.find((c) => c.id === id)).filter((c): c is (typeof CURSOS_ATIVOS)[number] => !!c && cursoComExplicacaoNoSite(c.id));
  const V = vitrineDo(LOCALE.codigo);
  usePageTitle(V.tituloSeo, V.descricao, ['pt-BR', 'en'], false, true);
  // A segunda frase do título vai em dourado, como no desenho (o texto é o mesmo; só muda a cor).
  const [titulo1, titulo2] = (() => { const m = V.titulo.match(/^(.*?[.!?])\s+(.+)$/); return m ? [m[1], m[2]] : [V.titulo, '']; })();
  const [idioma, setIdioma] = useState(principais[0] ?? idiomas[0]);
  const [varIdx, setVarIdx] = useState(0);
  const { tocando, erro, tocar } = useAudioDemo(idioma.id, 'hero');
  const demo = ehCom && import.meta.env.VITE_ALVO !== "apk";
  const escolher = (id: string) => { const i = idiomas.find((x) => x.id === id); if (i) { if(demo)rememberDemo(id);setIdioma(i); setVarIdx(0); } };
  useDemoLanguage(demo,escolher);
  const teclaAba = (e: React.KeyboardEvent) => {
    const n = principais.findIndex((i) => i.id === idioma.id); let alvo = -1;
    if (e.key === 'ArrowRight') alvo = (n + 1) % principais.length; else if (e.key === 'ArrowLeft') alvo = (n - 1 + principais.length) % principais.length;
    else if (e.key === 'Home') alvo = 0; else if (e.key === 'End') alvo = principais.length - 1;
    if (alvo < 0 || principais.length === 0) return; e.preventDefault(); escolher(principais[alvo].id); document.getElementById(`br-aba-${principais[alvo].id}`)?.focus();
  };
  const nome = ehCom ? h(idioma.nome) : idioma.nome.toLowerCase();
  const aula = `/curso/${idioma.id}/dia/1`;
  const convite = ehCom ? `Try ${nome} free` : `Começar ${nome} grátis`;
  const variacao = idioma.variacoes?.[varIdx] ?? idioma.variacoes?.[0];
  const fraseAtual = variacao?.frase ?? idioma.frase;
  const traducaoAtual = variacao?.traducao ?? (idioma.id === 'br' ? 'Hi, good morning. A coffee, please.' : h('Olá. Um café, por favor.'));
  const ouvir = () => tocar(fraseAtual);
  return <div className="br-home br-home-leve">
    <div className="br-scroll-progresso" aria-hidden="true" />
    <section className={demo?"br-hero turn-hero":"br-hero"} aria-labelledby="br-h1">
      {demo?<div style={{maxWidth:1110,margin:'auto',padding:'clamp(14px,2.5vw,32px) clamp(12px,3vw,36px) 16px'}}>
        <div id="experimente" style={{textAlign:'center'}}>
          <h1 id="br-h1" style={{width:'fit-content',margin:'auto',fontSize:'clamp(30px,4.8vw,66px)'}}>What would <em style={{display:'inline'}}>you say?</em></h1>
          <p id="br-pick-title" style={{margin:'8px 0 12px',fontSize:'clamp(16px,1.55vw,20px)'}}>Pick a language. Try a reply.</p>
          <div className="br-abas" style={{justifyContent:'center',gap:6}} role="tablist" aria-labelledby="br-pick-title" onKeyDown={teclaAba}>
            {principais.map(i=>{
              const selected=idioma.id===i.id;
              return <button key={i.id} type="button" role="tab" data-cta="home_escolher_idioma" id={'br-aba-'+i.id}
                aria-selected={selected} aria-controls="br-frase" tabIndex={selected?0:-1} onClick={()=>escolher(i.id)}
                style={{paddingInline:'clamp(2px,1vw,16px)',fontSize:'clamp(14px,1.25vw,17px)',background:selected?'var(--piloto-menta)':'transparent',color:selected?'var(--piloto-verde)':'var(--papel-claro)',borderColor:'var(--linha-sobre-marca)'}}>{h(i.nome)}</button>
            })}
          </div>
        </div>
        <div className="br-palco" style={{marginTop:'clamp(12px,2vw,24px)',padding:0,overflow:'clip'}} id="br-frase" role="tabpanel" aria-labelledby={'br-aba-'+idioma.id}>
          <FirstTurn key={idioma.id} id={idioma.id} name={nome} lang={idioma.lang}/>
        </div>
        <p style={{textAlign:'center',margin:'20px auto 0',maxWidth:'58ch',fontSize:'1rem',lineHeight:1.45}}>Learn to build your own sentences with recorded conversations, grammar explained in English and guided review.</p>
        <div className="br-hero-acoes" style={{justifyContent:"center",marginTop:6}}>
          {import.meta.env.VITE_ALVO !== 'apk' && <a className="br-hero-link" href="#sua-vez">{ehCom?'More situations':'Testar uma situação real'}</a>}
          <a className="br-hero-link" href="#idiomas">{h("Ver todos os cursos")}</a>
          {import.meta.env.VITE_ALVO !== 'apk' && <a className="br-hero-link" href="#diagnostico">{ehCom ? 'Find my starting point' : 'Descobrir meu nível (90s)'}</a>}
        </div>
      </div>:
      <div className="br-hero-in">
        <div className="br-hero-topo br-hero-topo-simples">
          <h1 id="br-h1">{titulo1}{titulo2 && <> <em>{titulo2}</em></>}</h1>
          <p className="br-lead">{V.lead}</p>
        </div>
        <div className="br-palco" id="experimente">
          <p className="br-pick" id="br-pick-title">{ehCom ? "Choose a language" : "Escolha um idioma"}</p>
          <div className="br-abas" role="tablist" aria-labelledby="br-pick-title" onKeyDown={teclaAba}>
            {principais.map((i) => <button key={i.id} type="button" role="tab" data-cta="home_escolher_idioma" id={`br-aba-${i.id}`} aria-selected={i.id === idioma.id} aria-controls="br-frase" tabIndex={i.id === idioma.id ? 0 : -1} onClick={() => escolher(i.id)}>{h(i.nome)}</button>)}
          </div>
          <div className="br-frase-painel" id="br-frase" role="tabpanel" aria-labelledby={`br-aba-${idioma.id}`}>
            <p className="br-frase" lang={idioma.lang} key={`${idioma.id}-${varIdx}`}>
              {variacao?.destaque
                ? fraseAtual.split(variacao.destaque).map((parte, idx, arr) => idx < arr.length - 1 ? <span key={idx}>{parte}<mark className="br-frase-mark">{variacao.destaque}</mark></span> : <span key={idx}>{parte}</span>)
                : fraseAtual}
            </p>
            <p className="br-nota">{traducaoAtual}</p>
            {idioma.variacoes && idioma.variacoes.length > 1 && (
              <div className="br-var-pills" role="group" aria-label={ehCom ? 'Try changing a phrase' : 'Experimente mudar a frase'}>
                {idioma.variacoes.map((v, k) => (
                  <button key={v.frase} type="button" lang={idioma.lang} className={`br-var-pill ${k === varIdx ? 'on' : ''}`} aria-pressed={k === varIdx} onClick={() => setVarIdx(k)}>
                    {v.frase}
                  </button>
                ))}
              </div>
            )}
            {!ehCom && idioma.troca && <p className="br-troca-dica"><strong>Você sabe a frase. E quando muda uma palavra?</strong> {idioma.troca}</p>}
            <div className="br-som">
              <button className="br-ouvir" type="button" onClick={ouvir} disabled={tocando} aria-label={tocando ? undefined : `${h("Ouça aqui e repita em")} ${h(idioma.nome)}`}><span aria-hidden="true">▶</span> {tocando ? h("Ouvindo…") : h("Ouça aqui e repita")}</button>
              <HomeCourseLink to={`/curso/${idioma.id}`} className="br-text-link">{ehCom ? 'View course' : 'Ver o curso'}</HomeCourseLink>
            </div>
            <p role="status" className="br-error">{erro && h('Não foi possível tocar o áudio. Tente novamente.')}</p>
            <div className="br-palco-prox">
              <HomeCourseLink cta="home_comecar" to={aula} className="br-hero-cta">{convite} <span aria-hidden="true">→</span></HomeCourseLink>
              <p className="br-hero-fino">{ehCom ? 'First 2 lessons free. No credit card needed.' : '2 primeiras aulas grátis. Sem cartão.'}</p>
            </div>
          </div>
        </div>
        <div className="br-hero-acoes">
          {import.meta.env.VITE_ALVO !== 'apk' && <a className="br-hero-link" href="#sua-vez">{ehCom?'More situations':'Testar uma situação real'}</a>}
          <a className="br-hero-link" href="#idiomas">{h("Ver todos os cursos")}</a>
          {import.meta.env.VITE_ALVO !== 'apk' && <a className="br-hero-link" href="#diagnostico">{ehCom ? 'Find my starting point' : 'Descobrir meu nível (90s)'}</a>}
        </div>
      </div>}
    </section>

    {import.meta.env.VITE_ALVO !== 'apk' && <SituacaoCurso key={idioma.id} id={idioma.id} nome={nome} idiomas={principais.map(i=>({id:i.id,nome:h(i.nome)}))} escolher={escolher} />}
    <div className="br-band br-band-paper">
      <section className="br-section br-motion-item" id="idiomas" aria-labelledby="titulo-livros">
        <span id="cursos" />
        <div className="br-section-head">
          <div><h2 id="titulo-livros">{ehCom ? 'Explore the courses' : 'Conheça os cursos'}</h2></div>
        </div>
        <div className="site-publico site-catalogo">
          <div className="curso-grid">{catalogo.map((c) => <div className="catalogo-idioma" key={c.id}><CursoCard curso={c} nivel={3} foto />{c.id === 'ru' && <div className="catalogo-livro catalogo-livro-extra"><span>{ehCom ? 'Live classes' : 'Aulas ao vivo'}</span><Link to="/russo-online">{ehCom ? 'Live Russian lessons with a teacher' : 'Aulas de russo ao vivo, com professor'} <span aria-hidden="true">↗</span></Link></div>}</div>)}</div>
        </div>
      </section>
    </div>

    <HomeMetodo />

    <div className="br-band br-band-mist">
      <section className="br-section br-why br-motion-item" id="por-que-online" aria-labelledby="br-why-title">
        <div className="br-section-head">
          <div>
            <h2 id="br-why-title">{V.contrasteTitulo}</h2>
            <p className="br-why-lead">
              {ehCom
                ? 'Pick a language to hear a sentence and see the grammar behind it.'
                : 'Escolha um idioma para ouvir uma frase e descobrir a regra que explica como ela funciona.'}
            </p>
          </div>
        </div>
        <ComparadorFraseViva idioma={idioma.id} onEscolherIdioma={escolher} />
        <details className="br-comp-details">
          <summary className="br-comp-summary">{V.comparacaoTitulo}</summary>
          <div className="br-comp-wrap" role="region" tabIndex={0} aria-labelledby="br-comp-title">
            <span id="br-comp-title" className="sr-only">{V.comparacaoTitulo}</span>
            <table className="br-comp">
              <caption className="sr-only">{V.comparacaoTitulo}</caption>
              <thead><tr>{V.comparacaoColunas.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
              <tbody>{V.comparacaoLinhas.map((r) => <tr key={r.ponto}><th scope="row">{r.ponto}</th><td>{r.outros}</td><td className="br-comp-linvuu">{r.linvuu}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
        <div className="br-why-acao">
          <HomeCourseLink cta="home_comecar" to={`/curso/${idioma.id}/dia/1`} className="br-why-cta">{h("Fazer a primeira aula de")} {ehCom ? h(idioma.nome) : idioma.nome.toLowerCase()} <span aria-hidden="true">→</span></HomeCourseLink>
          {idioma.id === 'ru' && <Link className="br-text-link" to="/russo-online">{h("Ver aulas ao vivo")}</Link>}
        </div>
      </section>
    </div>

    <div className="br-band br-band-paper">
      <div className="br-section br-diagnostico-wrap" id="diagnostico">
        {import.meta.env.VITE_ALVO !== 'apk' && <DiagnosticoNivel idiomaInicial={idioma.id} />}
      </div>
    </div>

    <div className="br-band br-band-sand">
      <section className="br-book">
        <div>
          <h2>{ehCom ? 'Read in Brazilian Portuguese' : 'Prefere ler? Cada idioma tem um livro.'}</h2>
          <p>{ehCom ? 'Read the first two chapters of our Brazilian Portuguese book for free.' : 'Leia os 2 primeiros capítulos de graça e consulte quando precisar.'}</p>
        </div>
        <Link className="br-text-link" to="/livros">{ehCom ? 'Explore the book' : 'Ver os livros'} <span aria-hidden="true">→</span></Link>
      </section>
      <section className="br-section br-autoria br-motion-item" id="autoria" aria-labelledby="br-autoria-title">
        <div className="br-section-head"><div><h2 id="br-autoria-title">{V.autoriaTitulo}</h2><p>{V.autoriaLead}</p></div></div>
        <ul className="br-autoria-lista">{V.autoria.map((i) => <li key={i.t}><h3>{i.t}</h3><p>{i.d}</p></li>)}</ul>
        <Link className="br-text-link" to="/sobre">{V.autoriaLink} <span aria-hidden="true">→</span></Link>
      </section>
    </div>

    <OfertaAtual />

    <div className="br-band br-band-cedar">
      <div className="br-section br-avaliacoes br-motion-item"><Avaliacoes vitrine /></div>
    </div>

    <div className="br-band br-band-paper">
      <section className="br-section br-faq br-motion-item" id="faq">
        <div>
          <h2>{h("Uma dúvida")}<br />{h("antes do primeiro passo?")}</h2>
          <Link to="/contato" className="br-text-link">{h("Fale com a Linvuu")}</Link>
        </div>
        <div>{perguntasDaHome(LOCALE.codigo).map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}</div>
      </section>
    </div>

    <section className="br-final" aria-labelledby="br-final-t">
      <h2 id="br-final-t">{ehCom ? `Ready for your first ${nome} lesson?` : `Vamos à primeira aula de ${nome}?`}</h2>
      <p>{V.ctaFino}</p>
      <HomeCourseLink cta="home_comecar" to={aula} className="br-hero-cta">{V.cta} <span aria-hidden="true">→</span></HomeCourseLink>
    </section>
  </div>;
}
