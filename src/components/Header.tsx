import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { LOCALE, useT } from '../i18n';
import { homeText } from '../i18n/home';
import '../site-publico.css';

import {Finder,SearchPanel} from './Finder';
export function Header() {
  const t = useT();
  const brasileiro = LOCALE.codigo === 'pt-BR';
  // Mesmo menu nos dois domínios (o .com espelha o .com.br desde 19/11/2026); no APK não há livros.
  const apk = import.meta.env.VITE_ALVO === 'apk';
  // «Cursos» abre o menu nos dois domínios: o curso é o produto e antes só dava para chegar nele pela home (o menu começava em «Livros»).
  // «Avaliações», «Dúvidas» e «Fale conosco» ficam no rodapé; o topo mantém apenas os links principais de navegação e oferta.
  const itens = [
    ['/cursos', t.nav.cursos],
    ...(apk ? [] : [['/livros', brasileiro ? 'Livros' : 'Books']]),
    ['/materiais-gratuitos', brasileiro ? 'Materiais gratuitos' : 'Free materials'],
    // Guia de bolso (05/12/2026, pedido do Felipe): frases prontas por situação, roteiros próprios por domínio.
    ...(apk ? [] : [brasileiro ? ['/guia-de-bolso', 'Guia de bolso'] : ['/travel-phrasebook','Free phrasebook']]),
    // O Glossário saiu do menu em 04/12/2026: agora é um cartão de Materiais gratuitos (e segue no rodapé).
    ['/por-que-linvuu', t.nav.metodo], ['/#planos', homeText('Planos')],
  ];
  const [menu, setMenu] = useState(false);
  const [conta, setConta] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const { usuario, carregando, sair } = useAuth();
  const refConta = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenu(false); setConta(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const fora = (e: MouseEvent) => {
      if (refConta.current && !refConta.current.contains(e.target as Node)) setConta(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { if(!brasileiro && document.activeElement?.closest('#menu-mobile')) document.querySelector<HTMLButtonElement>('.lv-burger')?.focus(); setMenu(false); setConta(false); } };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc); };
  }, []);

  const proximo = /^\/(?:curso|gramatica|livros)(?:\/|$)/.test(loc.pathname) ? `?proximo=${encodeURIComponent(loc.pathname + loc.search + loc.hash)}` : '';
  const [signOutError,setSignOutError]=useState(false);
  const deslogar = async () => { setSignOutError(false);try{await sair()}catch{setSignOutError(true);return} setConta(false); setMenu(false); nav('/'); };

  return (
    <header className="lv-head">
      {signOutError&&usuario&&<p role="alert">{brasileiro?'Não foi possível sair. Tente novamente.':'Could not sign out. Please try again.'}</p>}
      <div className="lv-head-in">
        <Link to="/" className="lv-logo" aria-label={t.geral.paginaInicial}>
          <img src="/brand/linvuu-wordmark-verde.svg" alt="Linvuu" width="104" height="33" />
        </Link>

        <nav className="lv-nav" aria-label={t.geral.principal}>
          {itens.map(([to, texto]) => <Link key={to} to={to} aria-current={to === loc.pathname ? "page" : undefined}>{texto}</Link>)}
        </nav>

        {!brasileiro && !apk && <><Finder/><SearchPanel/></>}
        <div className="lv-conta" ref={refConta}>
          {carregando ? null : usuario ? (
            <>
              <button type="button" className="avatar-btn" aria-expanded={conta} aria-controls="menu-conta" aria-label={t.nav.contaDe(usuario.nome)} onClick={() => setConta((v) => !v)}>
                {usuario.foto ? <img src={usuario.foto} alt="" referrerPolicy="no-referrer" /> : usuario.nome.slice(0, 1).toUpperCase()}
              </button>
              {conta && (
                <div className="menu-conta" id="menu-conta">
                  <strong>{usuario.nome}</strong>
                  <span>{usuario.email}</span>
                  <Link to="/assinatura" onClick={() => setConta(false)}>{brasileiro?t.nav.assinatura:'My account'}</Link>
                  <button type="button" onClick={deslogar}>{t.nav.sair}</button>
                </div>
              )}
            </>
          ) : (
            <>
              <Link to={`/entrar${proximo}`} className="lv-entrar">{t.nav.entrar}</Link>
              {/* Botão fixo para quem ainda não entrou (04/12/2026, do cabeçalho do pacote «home impecável»): antes só havia CTA dentro da aula. Leva ao catálogo, onde cada curso abre a aula 1 grátis. */}
              {!/^\/curso\/[a-z]{2}\/dia\//.test(loc.pathname) && <Link to="/cursos" className="btn btn-primary lv-head-cta" data-cta="header_comecar">{LOCALE.codigo === 'pt-BR' ? '2 aulas grátis' : '2 lessons free'}</Link>}
              {/* Dentro da aula a pessoa já começou: o botão do topo oferece o que a conta dá, salvar o progresso (13/11/2026). */}
              {/^\/curso\/[a-z]{2}\/dia\//.test(loc.pathname) && <Link to={`/cadastro${proximo}`} className="btn btn-primary lv-head-cta">{/^\/curso\/[a-z]{2}\/dia\//.test(loc.pathname) ? (LOCALE.codigo === 'pt-BR' ? 'Salvar meu progresso' : 'Save my progress') : t.nav.comecar}</Link>}
            </>
          )}
        </div>

        <button type="button" className="lv-burger" aria-label={t.geral.menu} aria-expanded={menu} aria-controls={menu ? 'menu-mobile' : undefined} onClick={() => setMenu((v) => !v)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {menu && (
        <nav className="lv-mobile" onBlur={e=>{if(!brasileiro && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && !(e.relatedTarget as HTMLElement).closest?.(".lv-burger"))setMenu(false)}} id="menu-mobile" aria-label={t.geral.principal}>
          {itens.map(([to, texto]) => <Link key={to} to={to} aria-current={to === loc.pathname ? "page" : undefined} onClick={() => setMenu(false)}>{texto}</Link>)}
          {usuario&&!brasileiro&&!apk&&<Link to="/assinatura" onClick={()=>setMenu(false)}>My account</Link>}
          {usuario ? <button type="button" className="menu-mobile-sair" onClick={deslogar}>{t.nav.sair} ({usuario.nome})</button> : (
            <div className="menu-mobile-conta">
              <Link to={`/entrar${proximo}`} className="btn btn-ghost">{t.nav.entrar}</Link>
              {!/^\/curso\/[a-z]{2}\/dia\//.test(loc.pathname) && <Link to="/cursos" className="btn btn-primary" data-cta="header_comecar" onClick={() => setMenu(false)}>{LOCALE.codigo === 'pt-BR' ? '2 aulas grátis' : '2 lessons free'}</Link>}
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
