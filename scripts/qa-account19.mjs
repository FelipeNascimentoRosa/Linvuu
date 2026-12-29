import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
const vite=await createServer({server:{host:'127.0.0.1',port:5204,hmr:false}});
try{
 await vite.listen();
 const p=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(12000);
 let status=200,deletions=0;
 await p.routeWebSocket('**/*',()=>{});
 await p.route('**/*',async r=>{
 const u=new URL(r.request().url());
 if(u.hostname!=='linvuu.com')return r.abort();
 if(u.pathname==='/api/billing/status')return r.fulfill({status,json:{ativa:r.request().headers().authorization==='Bearer A',via:'assinatura'}});
 if(u.pathname==='/api/conta/excluir'){deletions++;return r.fulfill({status:401,json:{}})}
 if(u.pathname.startsWith('/api/')&&!u.pathname.startsWith('/api/aula/'))return r.fulfill({status:404,json:{}});
 const response=await r.fetch({url:new URL(u.pathname+u.search,vite.resolvedUrls.local[0]).href});
 if(u.pathname==='/src/lib/firebase.ts'){
 const body=(await response.text()).replace('export const authConfigurado =','export const authConfigurado = true ||').replace('export const googleAtivo =','export const googleAtivo = true ||').replace('export function carregarAuth()', 'function oldAuth()').replace('export function carregarDb()', 'function oldDb()');
 return r.fulfill({response,body:body+'\n'+`
 export const carregarDb=async()=>null;
 let on=()=>{};
 const auth={currentUser:null};
 const enter=window.enter=uid=>{auth.currentUser=uid?{uid,email:uid+'@example.org',displayName:uid,getIdToken:async()=>uid}:null;on(auth.currentUser);return {user:auth.currentUser}};
 const m={onAuthStateChanged:(a,fn)=>{on=fn;fn(null);return ()=>{}},signOut:async()=>enter(null),
 GoogleAuthProvider:class{},signInWithPopup:async()=>{throw {code:'auth/popup-closed-by-user'}},
 sendPasswordResetEmail:async(a,email,x)=>window.reset=x.url,
 signInWithEmailAndPassword:async()=>{if(window.failLogin)throw {code:'auth/network-request-failed'};enter('A')},
 createUserWithEmailAndPassword:async()=>enter('A'),updateProfile:async()=>{}};
 export const carregarAuth=async()=>({auth,m});`});
 }
 return r.fulfill({response});
 });
 await p.goto('http://linvuu.com/entrar?proximo=%2Fcurso%2Fde%2Fdia%2F1');
 await p.locator('.analytics-consent-recusar').first().click({timeout:1200}).catch(()=>{});
 const send=()=>p.locator('.conta form button[type=submit]').press('Enter');
 const email=p.locator('#c-email');
 await send();assert.ok(await email.evaluate(el=>el===document.activeElement));
 await email.fill('a@example.org');
 await p.locator('.conta-esqueci').click();
 await p.locator('.conta-ok').last().waitFor();
 assert.equal(await p.evaluate(()=>window.reset),'http://linvuu.com/entrar?proximo=%2Fcurso%2Fde%2Fdia%2F1');
 await p.locator('.btn-google').click();
 await p.getByText(/Google window was closed/).waitFor();
 await p.evaluate(()=>window.failLogin=true);
 await p.fill('#c-senha','example-only');await send();
 await p.getByText(/No connection/).waitFor();
 await p.waitForFunction(()=>document.activeElement.id==='account-error');
 await p.locator('.conta-troca a').click();
 await p.fill('#c-nome','Account A');await email.fill('a@example.org');await p.fill('#c-senha','example-only');await send();
 await p.waitForURL('**/curso/de/dia/1');
 await p.locator('#first-reply').waitFor();
 console.log('recovery, cancelled popup, network, signup and day 1 OK');
 await p.locator('.lv-burger').click();
 await p.locator('#menu-mobile').getByText('My account',{exact:true}).click();
 const panel=p.locator('[aria-labelledby="student-heading"]');
 await panel.getByText(/Reopen German/).waitFor();
 await p.locator('[data-cta="assinatura_gerenciar"]').waitFor();
 await p.evaluate(()=>window.enter('B'));
 await panel.getByText('Choose a course').waitFor();
 await p.locator('[data-cta="assinatura_mensal"]').waitFor();
 assert.equal(await p.locator('[data-cta="assinatura_gerenciar"]').count(),0);
 assert.ok(!(await panel.innerText()).includes('A@example.org'));
 status=401;await p.evaluate(()=>window.enter('A'));
 await panel.getByText('Sign out and sign in again').click();
 await p.waitForURL('**/entrar?*');
 status=200;await p.evaluate(()=>window.failLogin=false);
 await email.fill('a@example.org');await p.fill('#c-senha','example-only');await send();
 await panel.getByText(/Reopen German/).waitFor();
 await panel.locator('summary').click();
 await panel.getByText('Review account deletion').click();
 await p.locator('.exclusao-direta button').first().click();
 await p.getByRole('button',{name:'Cancel',exact:true}).click();
 assert.equal(deletions,0);
 await p.locator('.exclusao-direta button').first().click();
 await p.evaluate(()=>window.enter('B'));
 await p.waitForFunction(()=>document.querySelector('#exclusao-email')?.value==='B@example.org');
 assert.equal(await p.getByText('Yes, delete my account').count(),0);
 await p.goBack();
 await panel.getByText('Get help').click();await p.waitForURL('**/contato');
 assert.deepEqual(errors,[]);
 console.log('two accounts, expired session, reauth, cancel, support OK');
}finally{await browser.close();await vite.close()}
