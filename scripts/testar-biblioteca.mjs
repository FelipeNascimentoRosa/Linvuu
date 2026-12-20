import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
const respostas={ru:['Стул','стул'],en:['For here','to go'],de:['der','das'],es:['veintiuno','veintiún'],fr:['vin','pain'],it:['stai','sta'],br:['e','de']};
const server = await createServer({server:{host:'127.0.0.1',port:5215,hmr:false,allowedHosts:['linvuu.com']}});
await server.listen();
const b = await chromium.launch({args:['--host-resolver-rules=MAP linvuu.com 127.0.0.1','--no-proxy-server']});
try {
  // Simula uma primeira resolução de conta lenta, sem login nem rede externa.
  {
    const page=await b.newPage();
    const base=server.resolvedUrls.local[0];
    const mp3=[];
    page.on('request',r=>{if(r.url().includes('.mp3'))mp3.push(r.url())});
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await page.route('**/src/components/EntradaLivro.tsx*',async r=>{
      const res=await r.fetch();
      const js=await res.text();
      const body=js.replace(/import\s*\{\s*useAuth\s*\}\s*from\s*["'][^"']+["'];?/,`function useAuth(){
        const [carregando, mudar]=useState(true);
        window.contaPronta=()=>mudar(false);
        return {carregando};
      }`);
      await r.fulfill({response:res,body});
    });
    await page.goto(base+'livros/ru',{waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:'Recusar',exact:true}).first().click();
    const ouvir=page.locator('.lvr-par button:last-child');
    await ouvir.first().click();
    await ouvir.last().click();
    assert.equal(mp3.length,0);
    await page.evaluate(()=>window.contaPronta());
    await page.getByText('Reproduzindo…').waitFor();
    assert.equal(mp3.length,1);
    assert.ok(mp3[0].endsWith('/6479142f.mp3'));
    await page.close();
    console.log('OK: primeiro toque aguardou a conta e prevaleceu o último pedido');
  }
  for(const en of [true,false]) for(const width of [390,1440,320]){
    const base=en?server.resolvedUrls.local[0].replace("127.0.0.1","linvuu.com"):server.resolvedUrls.local[0];
    const p=await b.newPage({viewport:{width,height:900}});
    const errors=[], songs=new Set(), totais=[];
    const consent=width===1440;
    p.on('request',r=>{if(r.url().endsWith('/api/cta'))totais.push(r.postDataJSON().cta)});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().endsWith('.mp3') && r.ok())songs.add(r.url())});
    p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(60000);
    await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await p.goto(base+'livros',{waitUntil:'domcontentloaded'});
    await p.locator('.lvr-grade').waitFor();
    const photo=async name=>{if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+'/'+(en?'global':'br')+width+name+'.png'})};
    await p.getByRole('button',{name:consent?(en?'Accept':'Aceitar'):(en?'Decline':'Recusar'),exact:true}).first().click(); await photo('livros');
    for(const [id,i] of Object.entries(en?{br:1}:{ru:1,en:0,de:0,it:1,fr:1,es:1})){
      await p.locator('.lvr-grade a[href="/livros/'+id+'"]').click();
      const box=p.locator('.lvr-treino');
      await box.waitFor();
      await p.waitForFunction(()=>window.scrollY < 3);
      if(en||id==='ru')await photo(en?'pt':'ru');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const choices=box.locator('.lvr-par button:first-child');
      for(const idx of [i,1-i]){
        const play=box.locator('.lvr-par button:last-child').nth(idx);
        await play.click();
        await box.getByText(en?'Playing…':'Reproduzindo…').waitFor();
        await choices.nth(1-idx).click();
        await box.getByText(en?'Try again.':'Tente de novo.').waitFor();
        await choices.nth(idx).click();
        await box.getByText(en?'Correct.':'Acertou.').waitFor();
        await box.locator('.btn').click();
      }
      assert.equal(await choices.count(),0);
      assert.equal(await box.locator('.lvr-modelo').count(),0);
      await box.locator('.btn').click();
      await box.locator('.lvr-modelo').waitFor();
      if(en||id==='ru') await photo('modelo');
      await box.locator('.lvr-retorno button').nth(width===390?1:0).click();
      assert.equal(await box.locator('a').getAttribute('href'),'/curso/'+id+'/dia/1');
      await box.locator('a').click();
      const ponte=p.locator('.ponte-livro');
      await ponte.waitFor();
      const apoio=width===390;
      assert.equal(await ponte.getAttribute('data-modo'),apoio?'apoio':'variar');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(id==='ru'||en)await photo('ponte');
      const opcao=ponte.locator('.ponte-opcoes button');
      if(width!==320){
        const certa=respostas[id][Number(apoio)];
        const errada=(await opcao.allTextContents()).findIndex(t=>t!==certa);
        assert.notEqual(errada,-1);
        await opcao.nth(errada).click();
        await ponte.getByText(en?'Try again.':'Tente de novo.').waitFor();
        await ponte.getByRole('button',{name:certa,exact:true}).click();
        await ponte.getByText(en?'That works.':'Acertou.').waitFor();
      }
      await ponte.locator('[data-seguir]').click();
      await p.locator('.dia-header h1').waitFor();
      assert.equal(await ponte.count(),0);
      if(consent)assert.equal(totais.filter(t=>t==='ponte_continuar').length,Object.keys(en?{br:1}:{ru:1,en:0,de:0,it:1,fr:1,es:1}).indexOf(id)+1);
      else assert.ok(!totais.some(t=>t.startsWith('ponte_')));
      await p.goBack({waitUntil:'commit'});
      await box.waitFor();
      if(await box.locator('a').count())await box.locator('button').click();
      assert.equal(await choices.count(),2);
      for(const tipo of ['inicio','exemplo'])assert.equal(totais.filter(t=>t==='livro_'+tipo+'_'+id).length,consent?1:0);
      await p.goBack({waitUntil:'commit'});
      await p.locator('.lvr-grade').waitFor();
    }
    await p.goto(base+'materiais-gratuitos',{waitUntil:'domcontentloaded'});
    await p.locator(en?'.mat-livros a[href="/livros/br"]':'.mat-livros a[href="/livros/ru"]').click();
    await p.locator('.lvr-treino').waitFor();
    assert.equal(songs.size,en?2:12);
    assert.deepEqual(errors,[]);
    console.log(width,'OK',songs.size);
    await p.close();
  }
} finally {await b.close();await server.close()}
