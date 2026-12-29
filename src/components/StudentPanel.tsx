import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {BotaoPreferencias} from './AnalyticsConsent';
import {useAuth} from '../lib/AuthContext';
import {lastLesson} from '../lib/studentSession';
import {useRetomadaGeral} from '../lib/retomar';
import {getCurso} from '../lib/content';

export function StudentPanel({unavailable,retry}:{unavailable:boolean;retry:()=>void}){
 const {usuario,sair}=useAuth();
 const next=useRetomadaGeral();
 const [busy,setBusy]=useState(false);
 const [failed,setFailed]=useState(false);
 const nav=useNavigate();
 if(!usuario)return null;
 const last=lastLesson(usuario.uid);
 const resume=last?.path??(next?'/curso/'+next.idioma+'/dia/'+next.dia:null);
 const title=last?getCurso(last.id)?.nome:next?.nome;
 async function signOut(){
   setBusy(true);setFailed(false);
   try{await sair();nav(unavailable?'/entrar?proximo=%2Fassinatura':'/',{replace:true})}
   catch{setFailed(true);setBusy(false)}
 }
 return <section className="nota" aria-labelledby="student-heading">
   <h2 id="student-heading">My study space</h2>
   <p className="ph-no-capture" data-clarity-mask="true" style={{overflowWrap:'anywhere'}}>Signed in as {usuario.email||usuario.nome}</p>
   {resume?<p><Link className="btn btn-primary" to={resume}>{last?'Reopen':'Continue'} {title} · Day {resume.split('/').pop()}</Link>
     {last&&<small style={{display:'block'}}>Last lesson opened with this account on this device.</small>}</p>:
     <p><Link className="btn btn-primary" to="/cursos">Choose a course</Link></p>}
   <nav aria-label="Study and support" style={{display:'flex',flexWrap:'wrap',gap:16}}>
     <Link to="/revisao">Review</Link><Link to="/livros">Books</Link><Link to="/contato">Get help</Link>
     <a href="#account-access">Plan and access</a>
   </nav>
   <details style={{marginBlock:16}}>
    <summary>Privacy and account settings</summary>
    <p><BotaoPreferencias/></p>
    <p><Link to="/privacidade">Privacy policy</Link> · <Link to="/termos">Terms</Link></p>
    <p>To stop monthly payments, manage your plan below. <Link to="/excluir-conta">Review account deletion</Link></p>
   </details>
   {unavailable&&<p>We couldn’t check your access. Check your connection or sign in again. <button className="btn" type="button" onClick={retry}>Retry access check</button></p>}
   <button type="button" className="btn" disabled={busy} onClick={signOut}>{unavailable?'Sign out and sign in again':'Sign out'}</button>
   {failed&&<p role="alert">Sign-out failed. Keep this window private and try again.</p>}
 </section>
}
