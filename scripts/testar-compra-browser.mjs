// Valida a interface web em dois hosts virtuais, sem credenciais ou tráfego externo.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || undefined});
const vite = await createServer({server:{host:'127.0.0.1',port:5203,hmr:false}});
try {
  await vite.listen();
  const base=vite.resolvedUrls.local[0];
  await Promise.all(['linvuu.com.br','linvuu.com'].map(async host=>{
    const br=host.endsWith('.br'), raiz='http://'+host;
    const p=await browser.newPage({viewport:{width:390,height:844}});
    p.setDefaultTimeout(18000);
    const pedidos=[], erros=[];
    let ativa=false, via='assinatura', logado=false, consultas=0;
    p.on('pageerror',e=>{erros.push(e.message);console.error(e.message);});
    await p.routeWebSocket('**/*', () => {});
    await p.route('**/*',async r=>{
      const u=new URL(r.request().url()), path=u.pathname;
      if(u.hostname!==host)return r.abort();
      const js=body=>r.fulfill({contentType:'application/javascript',body});
      if(path==='/src/lib/AuthContext.tsx')return js(`
        const usuario=${logado?"{uid:'teste',nome:'Teste',email:'teste@example.org'}":"null"};
        export const useAuth=()=>({usuario,carregando:false,configurado:true});
        export const useUsuarioOpcional=()=>usuario;
        export const AuthProvider=({children})=>children;`);
      if(path==='/src/lib/firebase.ts')return js(`
        export const authConfigurado=true, googleAtivo=true, mensagemDeErro=()=>'',carregarDb=async()=>null;
        export const carregarAuth=async()=>({auth:{currentUser:{getIdToken:async()=>'teste'}}});`);
      if(path==='/api/billing/status'){
        consultas++;
        return r.fulfill({json:{ativa,via:ativa?via:null}});
      }
      if(path==='/api/billing/checkout'){
        pedidos.push(r.request().postDataJSON().plano);
        return r.fulfill({json:{url:raiz+'/pagamento-local'}});
      }
      if(path==='/pagamento-local')return r.fulfill({contentType:'text/html',body:'OK'});
      if(path.startsWith('/api/'))return r.fulfill({status:404,json:{}});
      // Preserva o host virtual no navegador também no Chromium do CI.
      const local = new URL(base);
      local.pathname = path;
      local.search = u.search;
      const response = await p.request.get(local.href, { maxRedirects: 0 });
      await r.fulfill({ response });
    });
    const planos=br?['mensal','anual','anual-pix','plus']:['mensal','anual'];
    for(const plano of planos){
      logado=false;
      if(!br){
        await p.goto(raiz+'/curso/de');
        await p.locator('[data-cta="cena_planos"]').first().press('Enter');
        await p.waitForURL('**/assinatura');
        assert.equal(await p.locator('[data-practice-return]').getAttribute('href'),'/curso/de');
      }else await p.goto(raiz+'/assinatura');
      if(plano==='anual-pix')await p.getByText('Pix à vista',{exact:true}).first().click();
      await p.locator('[data-cta="assinatura_'+plano.replace('-','_')+'"]').press('Enter');
      await p.waitForURL('**/cadastro?*');
      const proximo=new URL(p.url()).searchParams.get('proximo');
      assert.equal(proximo,'/assinatura?plano='+plano+'&auto=1');
      logado=true;
      await p.goto(raiz+proximo);
      await p.waitForURL('**/pagamento-local');
      assert.equal(pedidos.at(-1),plano);
    }
    assert.deepEqual(pedidos,planos);
    if(!br){
      await p.goto(raiz+'/assinatura');
      assert.equal(await p.locator('[data-practice-return]').getAttribute('href'),'/curso/de');
      assert.deepEqual(pedidos,planos);
    }
    const retorno=raiz+'/assinatura?ok=1&auto=1&plano=mensal';
    await p.goto(retorno);
    await p.getByText(br?'Aguardando confirmação do pagamento':'Waiting for payment confirmation').waitFor();
    assert.equal(await p.locator('[data-cta="assinatura_mensal"]').count(),0);
    const n=consultas;
    ativa=true;
    await p.getByText(br?'Acessar meus cursos':'Go to my courses').waitFor();
    assert.ok(consultas>n);
    if(!br)assert.equal(await p.locator('[data-practice-return]').getAttribute('href'),'/curso/de');
    assert.equal(await p.locator('[data-cta="assinatura_gerenciar"]').count(),1);
    via='trimestral';
    await p.reload();
    await p.getByText(br?'Acessar meus cursos':'Go to my courses').waitFor();
    assert.equal(await p.locator('[data-cta="assinatura_gerenciar"]').count(),0);
    via='play';
    await p.reload();
    await p.locator('a[href*="play.google.com/store/account/subscriptions"]').waitFor();
    assert.equal(await p.locator('[data-cta="assinatura_gerenciar"]').count(),0);
    logado=false;
    await p.reload();
    await p.getByText(br?'Entrar para consultar meu acesso':'Sign in to check my access').waitFor();
    assert.deepEqual(pedidos,planos);
    assert.deepEqual(erros,[]);
    console.log(host,'OK: cadastro, retomada, pagamento pendente, ativação, pacote e sessão encerrada');
  }));
} finally {await browser.close();await vite.close();}
