// Executado em CI contra servidor local, sem credenciais, cadastro ou pagamento.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
import http from 'node:http';
const semSugestaoIdioma=async(b,o)=>{const c=await b.newContext(o);await c.addInitScript(()=>{try{localStorage.setItem('linvuu:sugestao-idioma-dispensada','1');}catch{}});return c;}; // a faixa de sugestão de idioma tem teste próprio
const base = 'http://127.0.0.1:4328';
const server = spawn(process.execPath, ['--import','tsx','server.ts'], {env:{...process.env,NODE_ENV:'production',PORT:'4328'},stdio:'inherit'});
let browser;
try {
  let ready = false;
  for (let i=0;i<60;i++) {try {if ((await fetch(base+'/healthz')).ok) {ready=true;break;}} catch {} await new Promise(r=>setTimeout(r,500));}
  assert.ok(ready,'servidor local iniciou');
  await fs.mkdir('revisao-publica',{recursive:true});
  browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE_PATH});
  for (const [nome,viewport] of [['desktop',{width:1440,height:1000}],['celular',{width:390,height:844}],['estreito',{width:320,height:740}]]) {
    const context=await semSugestaoIdioma(browser,{viewport,reducedMotion:'reduce'});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const rotas = [['/','home'],['/cursos','cursos'],...['en','es','fr','it','de','ru'].map(id=>[`/curso/${id}`,`curso-${id}`]),['/curso/en/dia/1','sessao-en'],['/curso/fr/dia/1','sessao-fr'],['/curso/ru/dia/1','sessao-ru'],['/curso/es/dia/1','sessao-es'],['/curso/it/dia/1','sessao-it'],['/curso/de/dia/1','sessao-de'],['/gramatica/en','gramatica'],['/livros','livros'],['/livros/en','livro-en'],['/livros/en/capitulo/1','capitulo'],['/sobre','sobre'],['/contato','contato'],['/por-que-linvuu','metodo'],['/privacidade','privacidade'],['/termos','termos'],['/entrar','entrar'],['/cadastro','cadastro'],['/assinatura','assinatura']];
    for (const [rota,arquivo] of rotas) {
      await page.goto(base+rota);
      await page.getByRole('heading',{level:1}).waitFor();
      // A jornada é testada com análise e publicidade recusadas quando o aviso aparece.
      for (const tipo of ['analytics','ads']) {
        const recusar=page.locator(`.analytics-consent-${tipo}[open] .analytics-actions button`).last();
        if (await recusar.isVisible()) await recusar.click();
      }
      if (arquivo === 'home') {
        assert.equal(await page.locator('.br-resume').count(),0,'a abertura começa abaixo do cabeçalho, sem faixa de retomada');
        assert.equal(await page.locator('.br-hero .br-cta-linha, .br-hero .br-fine, .br-wave, .br-rabisco-aprender').count(),0,'home brasileira não repete ofertas nem exibe enfeites no áudio');
        // O HTML pré-renderizado aparece antes da hidratação do React: repete a tecla até o manipulador existir.
        for (let t=0; t<20 && await page.getByRole('tab', {name:'Espanhol', exact:true}).getAttribute('aria-selected') !== 'true'; t++) {
          await page.getByRole('tab', {name:'Inglês', exact:true}).focus();
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(250);
        }
        assert.equal(await page.getByRole('tab', {name:'Espanhol', exact:true}).getAttribute('aria-selected'),'true');
        assert.match(await page.getByRole('tabpanel').innerText(),/Un café, por favor/);
        assert.equal(await page.getByRole('button', {name:'Ouça aqui e repita em Espanhol'}).count(),1);
        assert.equal(await page.locator('.catalogo-idioma').filter({has: page.getByRole('heading', {name: 'Espanhol', exact: true})}).locator('a[href="/curso/es"]').count(), 1);
        assert.equal(await page.locator('.catalogo-idioma').filter({has: page.getByRole('heading', {name: 'Espanhol', exact: true})}).locator('a[href="/livros/es"]').count(), 1);
        for (const seletor of ['.br-hero .br-hero-cta', '.br-final .br-hero-cta']) {
          assert.equal(await page.locator(seletor).getAttribute('href'), '/curso/es/dia/1');
        }
        assert.match(await page.locator('.br-hero .br-hero-cta').innerText(), /espanhol/i);
        await page.keyboard.press('Home');
      }
      if (arquivo === 'gramatica') {
        await page.waitForFunction(() => !document.querySelector('[data-prerender]') && document.querySelectorAll('.topico').length > 0, null, { timeout: 15000 });
        assert.ok(await page.locator('.topico').count() > 0, 'amostras de gramática carregam para visitante');
      }
      await page.evaluate(()=>document.fonts.ready);
      // Uma screenshot é salva mesmo quando há falha de largura.
      await page.screenshot({path:`revisao-publica/${nome}-${arquivo}.png`,fullPage:true});
      // Captura compacta nos logs: alternativa de leitura quando a cota de artifacts estiver cheia.
      const shot=await page.screenshot({type:'jpeg',quality:55,fullPage:false});
      if (['curso-en','cursos','sessao-en','gramatica','livro-en','entrar'].includes(arquivo)) console.log(`LINVUU_SCREEN ${nome}-${arquivo} ${shot.toString('base64')}`);
      console.log(`ROTA_VALIDADA ${nome} ${rota}`);
      if (arquivo === 'sessao-en') {
        if (nome!=='desktop') await page.getByRole('button',{name:'Mostrar trilha',exact:true}).click();
        const bar=page.getByRole('progressbar').first();
        assert.equal(await bar.getAttribute('aria-valuenow'),'0','progresso inicial real é zero');
        assert.equal(await bar.locator('path.traco-linha').count(),0,'zero não desenha progresso');
        if (nome!=='desktop') await page.getByRole('button',{name:'Recolher trilha',exact:true}).click();
        const guia=page.locator('details.guia-sessao');
        assert.equal(await guia.getAttribute('open'),null,'guia começa recolhido no website');
        await guia.locator('summary').click();
        assert.equal(await guia.locator('ol').isVisible(),true,'instruções continuam acessíveis');
        await guia.locator('summary').click();
        if (nome==='desktop') {
          await page.getByRole('button',{name:'Escuro',exact:true}).click();
          assert.equal(await page.locator('html').getAttribute('data-tema-aluno'),'escuro');
          // Com movimento reduzido a troca de cor continua (só o deslocamento sai): espera a transição de cor terminar.
          await page.waitForFunction(()=>getComputedStyle(document.querySelector('button.voltar')).color==='rgb(251, 248, 242)',null,{timeout:3000}).catch(()=>{});
          const colors=await page.locator('button.voltar').evaluate(el=>({fg:getComputedStyle(el).color,expected:getComputedStyle(el.closest('.area-aluno')).getPropertyValue('--sem-texto').trim()}));
          assert.equal(colors.fg,'rgb(251, 248, 242)','Voltar usa texto claro no tema escuro (#FBF8F2 Salt & Cedar)');
          const dark=await page.screenshot({type:'jpeg',quality:65,fullPage:false});
          console.log(`LINVUU_SCREEN desktop-sessao-escuro ${dark.toString('base64')}`);
          await page.getByRole('button',{name:'Claro',exact:true}).click();
          assert.equal(await page.locator('html').getAttribute('data-tema-aluno'),'claro');
        }
      }
      const sizes=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
      if (sizes.document>sizes.viewport+1) console.log('ELEMENTOS_FORA',JSON.stringify(await page.locator('body *').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(-15).map(el=>({tag:el.tagName,classe:el.className,right:el.getBoundingClientRect().right})))));
      assert.ok(sizes.document<=sizes.viewport+1,`${nome} ${rota}: sem rolagem horizontal (${JSON.stringify(sizes)})`);
      assert.equal(await page.getByRole('heading',{level:1}).count(),1,`${rota}: um título principal`);
    }
    // Jornada de visitante: aula, posição de leitura, progresso, retorno após login e reporte.
    await page.goto(base+'/curso/en/dia/1');
    await page.locator('.sessao').waitFor();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();
    await page.locator('.bloco h2, #etapa-titulo').filter({hasText:'Diálogo'}).waitFor();
    await page.reload();
    await page.locator('.bloco h2, #etapa-titulo').filter({hasText:'Diálogo'}).waitFor();
    await page.getByRole('button',{name:'Marcar como concluída',exact:true}).click();
    await page.getByRole('button',{name:'✓ Concluída',exact:true}).waitFor();
    await page.reload();
    await page.getByRole('button',{name:'✓ Concluída',exact:true}).waitFor();
    await page.getByRole('button',{name:'Reportar um problema',exact:true}).click();
    await page.getByLabel('O que aconteceu?',{exact:true}).fill('Teste de contexto da sessão, sem envio.');
    const relato = await page.getByRole('link',{name:'Abrir e-mail para enviar relato',exact:true}).getAttribute('href');
    assert.ok(relato.startsWith('mailto:contato@linvuu.com.br?'));
    assert.ok(decodeURIComponent(relato).includes('/curso/en/dia/1'));
    assert.ok(decodeURIComponent(relato).includes('Teste de contexto da sessão, sem envio.'));
    await page.screenshot({path:`revisao-publica/${nome}-reportar.png`,fullPage:false});
    assert.ok(await page.getByRole('link',{name:'Entrar e continuar nesta sessão',exact:true}).getAttribute('href').then(h=>h.includes('proximo=%2Fcurso%2Fen%2Fdia%2F1')));
    const proximo = '?proximo=%2Fcurso%2Fen%2Fdia%2F1';
    assert.equal(await page.locator('.lv-entrar').getAttribute('href'),'/entrar'+proximo);
    if (nome==='desktop') await page.locator('.lv-entrar').click();
    else {
      await page.getByRole('button',{name:'Menu',exact:true}).click();
      await page.locator('.menu-mobile-conta').getByRole('link',{name:'Entrar',exact:true}).click();
    }
    await page.getByRole('heading',{name:'Entre na sua conta',exact:true}).waitFor();
    assert.ok(page.url().endsWith('/entrar'+proximo));
    assert.equal(await page.getByRole('link',{name:'Cadastre-se grátis',exact:true}).getAttribute('href'),'/cadastro'+proximo);
    await page.getByRole('link',{name:'Cadastre-se grátis',exact:true}).click();
    await page.getByRole('heading',{name:'Crie sua conta grátis',exact:true}).waitFor();
    assert.equal(await page.locator('.conta-troca').getByRole('link',{name:'Entrar',exact:true}).getAttribute('href'),'/entrar'+proximo);
    await page.goto(base+'/curso/en');
    await page.getByRole('link',{name:/Continuar na sessão 2:/}).waitFor();
    // A sessão paga exige conta; não iniciar checkout nem criar usuário real no CI.
    await page.goto(base+'/curso/en/dia/9');
    await page.locator('.bloqueio-aula').waitFor();
    assert.equal(await page.locator('.sessao').count(),0,'aula paga não é montada para visitante');
    assert.equal(await page.getByRole('link',{name:'Já tenho conta',exact:true}).getAttribute('href'),'/entrar?proximo=%2Fcurso%2Fen%2Fdia%2F9');
    console.log(`JORNADA_VALIDADA ${nome}: posição, conclusão, retomada, reporte, login/cadastro com retorno e acesso pago fechado`);
    await page.goto(base+'/');
    await page.getByRole('heading',{level:1}).waitFor();
    for (const plano of ['mensal','anual','plus']) {
      await page.goto(base+'/');
      await page.locator(`#planos a[href*="plano=${plano}"]`).click();
      assert.equal(new URL(page.url()).searchParams.get('plano'),plano,'a oferta selecionada chega à assinatura');
      await page.locator('.lv-plano-escolhido').waitFor();
      assert.equal(await page.locator('.lv-plano-escolhido').count(),1,'o plano selecionado é destacado');
    }
    await page.goto(base+'/assinatura#oferta-atual');
    await page.getByRole('heading',{name:'Um único acesso para todos os idiomas.',exact:true}).waitFor();
    await page.waitForFunction(()=>document.getElementById('oferta-atual')?.getBoundingClientRect().top < 300);
    assert.equal(errors.length,0,`${nome}: erros JS: ${errors.join('; ')}`);
    await context.close();
  }
  // UX-10: verificação dedicada de overflow zero e ausência de erros JS no breakpoint mobile de 360px.
  {
    const mobile360 = await semSugestaoIdioma(browser, { viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' });
    const page360 = await mobile360.newPage();
    const errs360 = [];
    page360.on('pageerror', (e) => errs360.push(e.message));
    for (const rota of ['/', '/cursos', '/curso/en', '/livros', '/assinatura']) {
      await page360.goto(base + rota);
      await page360.getByRole('heading', { level: 1 }).waitFor();
      for (const tipo of ['analytics', 'ads']) {
        const recusar = page360.locator(`.analytics-consent-${tipo}[open] .analytics-actions button`).last();
        if (await recusar.isVisible()) await recusar.click();
      }
      await page360.evaluate(() => document.fonts.ready);
      const sizes = await page360.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
      assert.ok(sizes.document <= sizes.viewport + 1, `360px ${rota}: sem rolagem horizontal (${JSON.stringify(sizes)})`);
    }
    assert.equal(errs360.length, 0, `360px: erros JS: ${errs360.join('; ')}`);
    await mobile360.close();
  }
  const global = await semSugestaoIdioma(browser,{viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await global.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'linvuu.com' || route.request().method() !== 'GET') return route.abort();
    const {status,headers,body} = await new Promise((resolve,reject) => {
      const req = http.get(url.pathname ? base + url.pathname + url.search : base, {headers:{host:url.hostname,'x-forwarded-proto':'https'}}, res => {
        const parts=[]; res.on('data', part => parts.push(part));
        res.on('end', () => resolve({status:res.statusCode,headers:Object.fromEntries(Object.entries(res.headers).filter(([name]) => !['content-length','transfer-encoding','connection','content-encoding'].includes(name))),body:Buffer.concat(parts)}));
      });
      req.on('error', reject);
    });
    await route.fulfill({status,headers,body});
  });
  const english = await global.newPage();
  await english.goto('https://linvuu.com/');
  await english.getByRole('button',{name:/^Listen and repeat in /}).waitFor();
  assert.equal(await english.locator('html').getAttribute('lang'),'en');
  assert.equal(await english.locator('.br-resume, .br-hero .br-cta-linha, #br-aba-en').count(),0);
  assert.equal(await english.locator('.lv-nav').getByRole('link',{name:'Grammar',exact:true}).count(),0);
  // O contato fica no rodapé (o menu do topo traz só navegação e oferta, desde o unslop de 10/12/2026).
  assert.equal(await english.getByRole('contentinfo').getByRole('link',{name:'Contact',exact:true}).first().getAttribute('href'),'/contato');
  assert.equal(await english.locator('.lv-nav').getByRole('link',{name:'Contact us',exact:true}).count(),0);
  await english.locator('#avaliacoes').waitFor();
  assert.equal(await english.locator('#avaliacoes .av-fonte').count(), 0, 'sem relatos importados da Udemy na vitrine do .com');
  assert.equal(await english.locator('#avaliacoes a[data-cta="avaliacao_entrar"]').count(), 1, 'CTA próprio para avaliar no .com');
  await english.screenshot({path:'revisao-publica/desktop-global-home.png',fullPage:true});
  await english.getByRole('tab', {name:'French', exact:true}).click();
  await english.locator('#br-aba-fr[aria-selected="true"]').waitFor();
  for (const seletor of ['.br-hero .br-hero-cta', '.br-final .br-hero-cta']) {
    assert.equal(await english.locator(seletor).getAttribute('href'), '/curso/fr/dia/1');
  }
  assert.match(await english.locator('.br-hero .br-hero-cta').innerText(), /French/);
  await english.goto('https://linvuu.com/cursos');
  await english.getByRole('heading',{name:'Language courses',exact:true}).waitFor();
  assert.ok(await english.locator('.site-catalogo .catalogo-rabisco-fr').count());
  assert.equal(await english.locator('.site-catalogo a[href="/curso/en"]').count(),0);
  await english.screenshot({path:'revisao-publica/desktop-global-cursos.png',fullPage:true});
  const sugestao = await global.newPage();
  await sugestao.addInitScript(() => { localStorage.removeItem('linvuu:sugestao-idioma-dispensada'); Object.defineProperty(navigator, 'languages', {get: () => ['pt-BR', 'pt']}); });
  await sugestao.goto('https://linvuu.com/');
  // Na primeira visita o aviso de cookies tem a vez: a sugestão só aparece depois da escolha (faixa fixa na base, fora do fluxo).
  const barraCookies = sugestao.locator('.analytics-consent-bar .analytics-consent-recusar');
  // O React monta depois do registro do LCP (até 250 ms, main.tsx): espera o aviso aparecer antes de decidir se há o que recusar.
  await barraCookies.waitFor({ timeout: 5000 }).catch(() => {});
  if (await barraCookies.count()) await barraCookies.click();
  await sugestao.locator('.sugestao-idioma').waitFor();
  const posicoes = await sugestao.evaluate(() => ({ sugestaoTopo: document.querySelector('.sugestao-idioma').getBoundingClientRect().top, cabecalhoFundo: document.querySelector('.lv-head').getBoundingClientRect().bottom, posicao: getComputedStyle(document.querySelector('.sugestao-idioma')).position }));
  assert.ok(posicoes.sugestaoTopo >= posicoes.cabecalhoFundo, 'a sugestão de idioma não encobre o cabeçalho');
  assert.equal(posicoes.posicao, 'fixed', 'a sugestão de idioma não entra no fluxo (sem deslocamento de layout)');
  await sugestao.close();
  await global.close();
  console.log('Revisão pública: desktop, 390px, 320px e paridade do .com passaram.');
} finally {await browser?.close();server.kill();}
