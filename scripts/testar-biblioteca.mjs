import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
const server = await createServer({server:{host:'127.0.0.1',port:5215,hmr:false}});
await server.listen();
const b = await chromium.launch();
try {
  for(const width of [390,1440,320]){
    const p=await b.newPage({viewport:{width,height:900}});
    const errors=[], songs=new Set();
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().endsWith('.mp3') && r.ok())songs.add(r.url())});
    p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(60000);
    await p.route('**/*',r=>r.request().url().startsWith(server.resolvedUrls.local[0])?r.continue():r.abort());
    await p.goto(server.resolvedUrls.local[0]+'livros',{waitUntil:'domcontentloaded'});
    await p.locator('.lvr-escolha').waitFor();
    const photo=async name=>{if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+'/'+width+name+'.png'})};
    await p.getByRole('button',{name:'Recusar',exact:true}).first().click(); await photo('livros');
    for(const [id,i] of Object.entries({ru:1,en:0,de:0,it:1,fr:1,es:1})){
      await p.locator('.lvr-escolha a[href="/livros/'+id+'"]').click();
      const box=p.locator('.lvr-treino');
      await box.waitFor();
      await p.waitForFunction(()=>window.scrollY < 3);
      if(id==='ru')await photo('ru');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const choices=box.locator('.lvr-par button:first-child');
      for(const idx of [i,1-i]){
        const play=box.locator('.lvr-par button:last-child').nth(idx);
        await play.click();
        await box.getByText('Reproduzindo…').waitFor();
        await choices.nth(1-idx).click();
        await box.getByText('Tente de novo.').waitFor();
        await choices.nth(idx).click();
        await box.getByText('Acertou.').waitFor();
        await box.locator('.btn').click();
      }
      await p.goBack({waitUntil:'commit'});
      await p.locator('.lvr-escolha').waitFor();
    }
    await p.goto(server.resolvedUrls.local[0]+'materiais-gratuitos',{waitUntil:'domcontentloaded'});
    await p.locator('.mat-livros a[href="/livros/ru"]').click();
    await p.locator('.lvr-treino').waitFor();
    assert.equal(songs.size,12);
    assert.deepEqual(errors,[]);
    console.log(width,'OK',songs.size);
    await p.close();
  }
} finally {await b.close();await server.close()}
