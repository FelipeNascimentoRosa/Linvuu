// Com o servidor de desenvolvimento na porta 5179 e __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=test.linvuu.com.
// LIVE=1 testa os domínios publicados. Não usa conta, microfone ou áudio privado.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', args: ['--host-resolver-rules=MAP test.linvuu.com 127.0.0.1'] });
 try {
 for (const [slug, answers,width] of [
 ['en/verbo-to-be-apresentacoes',['am','is','are'],1280],
 ['en/in-on-at-horas-dias-e-datas',['at','on','in'],390],
 ['br/possessives-demonstratives-and-gostar',['de','minha','meu'],320]]) {
 const en = slug.startsWith('br/');
 const p = await browser.newPage({ viewport: {width,height:844}, reducedMotion: en?'reduce':'no-preference' });
 p.setDefaultTimeout(6000);
 if (en && process.env.LIVE !== '1') await p.route('**/api/gramatica/br/*',r=>r.continue({url:r.request().url()+'?l=en'}));
 const origin=process.env.LIVE === '1' ? 'https://linvuu.'+(en?'com':'com.br') : 'http://'+(en?'test.linvuu.com':'localhost')+':5179';
 const mp3=[];
 p.on('response',r=>{ if(r.url().includes('.mp3'))mp3.push([r.status(),new URL(r.url()).pathname]) });
 await p.addInitScript(()=>{ window.ouvidos=0;const orig=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('playing',()=>window.ouvidos++,{once:true});return orig.call(this)} });
 await p.goto(origin+'/gramatica/'+slug,{waitUntil:'domcontentloaded'});
 const dg=p.locator('.dg');
 await dg.waitFor();
 const recusar=p.getByRole('button',{name:en?'Reject':'Recusar',exact:true});
 if(await recusar.isVisible())await recusar.click();
 for(const [i,a] of answers.entries()){
 const btn=dg.locator('.dg-opcoes button');
 await btn.filter({hasNotText:new RegExp('^'+a+'$')}).first().click();
 assert.equal(await dg.locator('.dg-retorno').count(),1);
 await btn.filter({hasText:new RegExp('^'+a+'$')}).click();
 await dg.locator('.dg-acoes button').first().click();
 await p.waitForFunction(i=>window.ouvidos>i,i);
 await dg.locator('summary').click();
 assert(await dg.locator('details strong').isVisible());
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(i===2)assert.equal(await dg.locator('a').getAttribute('href'),'/curso/'+slug.split('/')[0]+'/dia/1');
 assert.equal(await dg.locator('.dg-feita').count(),i+1);
 await dg.locator('.dg-acoes button').last().click();
 }
 assert.equal(await dg.locator('.dg-feita').count(),0);
 console.log(slug, mp3.length, 'áudios');
 assert(mp3.length>=3 && mp3.every(([s,u])=>[200,206].includes(s)&&u.startsWith('/audio/')));
 await p.close();
 }
 } finally {await browser.close()}
})()
