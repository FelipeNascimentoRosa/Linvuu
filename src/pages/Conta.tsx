import {globalPlanTerms} from '../components/GlobalOffer';
import {offerFragment} from '../lib/practiceReturn';
import {getCurso} from '../lib/content';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { googleAtivo, mensagemDeErro } from '../lib/firebase';
import { emailOficial } from '../config/site';
import { usePageTitle } from '../lib/usePageTitle';
import { LOCALE, useT } from '../i18n';

const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.5 5.8c4.4-4.1 7-10.1 7-17.5z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

export default function Conta({ modo }: { modo: 'entrar' | 'cadastro' }) {
  const cadastro = modo === 'cadastro';
  const t = useT();
  const c = t.conta;
  usePageTitle(cadastro ? c.cadastroT : c.entrarT, undefined, [], true);
  const { usuario, configurado, entrarComGoogle, entrarComEmail, criarConta, recuperarSenha } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  // Só caminhos internos (evita redirecionar para outro site com ?proximo=//site-falso.com).
  const pedido = params.get('proximo') ?? '';
  const destino = /^\/(?![\/\\])/.test(pedido) ? pedido : '/';
  const indoCheckout = /^\/assinatura\?.*plano=/.test(destino);
  const emailInput = useRef<HTMLInputElement>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const en=LOCALE.codigo==='en';
  const checkout=indoCheckout&&en ? new URL(destino,'https://linvuu.com') : null;
  const plan=checkout?.searchParams.get('plano');
  const terms=plan==='mensal'||plan==='anual'?globalPlanTerms(plan):null;
  const practice=checkout&&offerFragment(checkout.hash);
  const course=practice&&getCurso(practice.id);
  const [field,invalid]=useState('');
  const alert=useRef<HTMLParagraphElement>(null);
  function reject(id:string,message:string){
    invalid(id);setAviso('');setErro(message);
    requestAnimationFrame(()=>document.getElementById(id)?.focus());
  }
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(()=>{setSenha('');setErro('');setAviso('');invalid('')},[modo]);
  useEffect(() => { if (usuario) nav(destino, { replace: true }); }, [usuario, destino, nav]);

  const executar = async (fn: () => Promise<void>) => {
    invalid('');setErro(''); setAviso(''); setOcupado(true);
    try { await fn(); } catch (e) { setErro(mensagemDeErro(e));requestAnimationFrame(()=>alert.current?.focus()); } finally { setOcupado(false); }
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if(en){
      if(cadastro&&!nome.trim())return reject('c-nome','Enter your name.');
      if(!email.trim()||!emailInput.current?.validity.valid)return reject('c-email','Enter a valid email address.');
      if(senha.length<6)return reject('c-senha','Enter your password (at least 6 characters).');
    }
    executar(() => (cadastro ? criarConta(nome, email, senha) : entrarComEmail(email, senha)));
  };
  const esqueci = () => {
    setAviso('');
    if(en&&(!email.trim()||!emailInput.current?.validity.valid))return reject('c-email','Enter your account email above to request a reset link.');
    if (!email.trim()) { setErro(c.digiteEmail); emailInput.current?.focus(); return; }
    if (!emailInput.current?.reportValidity()) return;
    executar(async () => { await recuperarSenha(email,destino); setAviso(c.linkEnviado); });
  };
  const outra = cadastro ? '/entrar' : '/cadastro';

  return (
    <div className="conta">
      <div className="conta-card">
        <h1>{cadastro ? c.criarH : c.entrarH}</h1>
        <p className="conta-sub">{cadastro ? c.criarSub : c.entrarSub}</p>

        {indoCheckout && (
          <div className="conta-ok" role="status">
            {terms&&<p><strong>{terms.name} · {terms.amount}</strong><br/>{terms.terms}{course&&<><br/>{course.nome}</>}</p>}
            <p>{c.checkoutSub}</p>
          </div>
        )}

        {!configurado && (
          <p className="conta-aviso" role="status">{c.semLogin}</p>
        )}

        {googleAtivo && (
          <>
            <button type="button" className="btn btn-google" disabled={!configurado || ocupado} onClick={() => executar(entrarComGoogle)}>
              <GoogleG /> {c.google}
            </button>
            <div className="conta-ou"><span>{c.ou}</span></div>
          </>
        )}

        <form key={modo} noValidate={en} onSubmit={enviar} aria-busy={ocupado} aria-label={cadastro ? c.criarH : c.entrarH}>
          {cadastro && (
            <div className="search-field">
              <label htmlFor="c-nome">{c.nome}</label>
              <input id="c-nome" aria-invalid={field==="c-nome"||undefined} aria-describedby={field==="c-nome"? "account-error":undefined} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={100} disabled={!configurado || ocupado} />
            </div>
          )}
          <div className="search-field">
            <label htmlFor="c-email">{c.email}</label>
            <input id="c-email" aria-invalid={field==="c-email"||undefined} aria-describedby={field==="c-email"? "account-error":undefined} ref={emailInput} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={!configurado || ocupado} />
          </div>
          <div className="search-field">
            <label htmlFor="c-senha">{c.senha}</label>
            <input id="c-senha" aria-invalid={field==="c-senha"||undefined} aria-describedby={field==="c-senha"? "account-error":undefined} type="password" autoComplete={cadastro ? 'new-password' : 'current-password'} minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} required disabled={!configurado || ocupado} />
            {cadastro && <small>{c.minimo}</small>}
          </div>
          {erro && <p id="account-error" ref={alert} tabIndex={-1} className="conta-erro" role="alert">{erro}</p>}
          {aviso && <p className="conta-ok" role="status">{aviso}</p>}
          <button type="submit" className="btn btn-primary btn-cheio" disabled={!configurado || ocupado}>{ocupado ? t.geral.aguarde : cadastro ? c.criarBtn : c.entrarBtn}</button>
          {!cadastro && <button type="button" className="link conta-esqueci" onClick={esqueci} disabled={!configurado || ocupado}>{c.esqueci}</button>}
        </form>

        {cadastro && <p className="conta-aceite">{c.aceite[0]} <Link to="/termos">{c.aceite[1]}</Link> {c.aceite[2]} <Link to="/privacidade">{c.aceite[3]}</Link>.</p>}
        <p className="conta-troca">{cadastro ? c.jaTem : c.naoTem} <Link to={`${outra}${destino !== '/' ? `?proximo=${encodeURIComponent(destino)}` : ''}`}>{cadastro ? c.entrarBtn : c.cadastreGratis}</Link></p>
        {en&&<p className="conta-ajuda"><Link to="/contato">Get help signing in</Link> · <Link to="/privacidade">Privacy</Link></p>}
        <p className="conta-ajuda">{c.ajuda} <a href={`mailto:${emailOficial()}`}>{emailOficial()}</a></p>
      </div>
    </div>
  );
}
