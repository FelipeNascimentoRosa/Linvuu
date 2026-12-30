// node --experimental-test-module-mocks --import tsx scripts/testar-compra-http.mjs
// Rotas reais e webhook assinado. Os adaptadores externos ficam em memória.
import { mock } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import express from 'express';
import Stripe from 'stripe';

const secret = 'segredo-local';
Object.assign(process.env, {
  NODE_ENV: 'production', FIREBASE_PROJECT_ID: 'demo-local', STRIPE_WEBHOOK_SECRET: secret,
  STRIPE_SECRET_KEY: 'local', STRIPE_PRICE_ID: 'price_BR', STRIPE_PRICE_ID_USD: 'price_US', STRIPE_PRICE_ID_PLUS: 'price_Plus',
});
const webhook = new Stripe('local').webhooks;
let bruto, chave, portal, consultasR2 = 0;
const pagamentos = new Map(), assinaturas = new Map(), registros = new Map();
const fake = {
  webhooks: webhook,
  customers: { search: async ({query}) => ({data:[{ id: 'cus_' + query.split("'")[3] }]}) },
  subscriptions: { list: async ({customer}) => ({data:assinaturas.get(customer) || []}) },
  checkout: { sessions: {
    list: ({customer,payment_intent}) => payment_intent
      ? {data:[...pagamentos.values()].flat().filter(s=>s.payment_intent?.id===payment_intent)}
      : {autoPagingToArray: async () => pagamentos.get(customer) || []},
    create: async (params, options) => {
      bruto = params; chave = options.idempotencyKey;
      return {id:'cs_local',url:'https://checkout.stripe.test/local'};
    },
  } },
  billingPortal: { sessions: {create: async params => { portal=params;return {url:'https://billing.stripe.test/local'}; }} },
};
mock.module('stripe',{defaultExport:class { constructor(){ return fake; } }});
mock.module('../server/webhook-recibos.ts', { namedExports: { recibosWebhook: {
  reservar: async id => ({ estado: 'processar', dono: id }), concluir: async () => {}, liberar: async () => {},
} } });
const substituir = (nome,namedExports) => mock.module(nome,{namedExports});
substituir('firebase-admin/auth',{getAuth:()=>({verifyIdToken:async uid=>({uid})})});
substituir('../server/firebase-admin.ts',{firebaseAdmin:()=>({}),projetoFirebase:'demo-local'});
substituir('../server/play.ts',{consultarPlay:async()=>null,playConfigurado:()=>false});
substituir('../server/acesso.ts',{
  lerRegistro:async uid=>registros.get(uid), gravarRegistro:async(uid,r)=>registros.set(uid,{...registros.get(uid),...r}),
  acessoDoRegistro:r=>r?.acesso?.ativa?r.acesso:null,reservarConversao:async()=>false,liberarConversao:async()=>{},
});
substituir('../server/funil.ts',{registrarFunil:async()=>{}});
substituir('../server/conversoes.ts',{validarMedicao:()=>({}),enviarCompra:async()=>0});
substituir('../server/audio-privado.ts',{arquivoDoAudioPrivado:()=>null,avisarSeSemAudioPrivado:()=>{},lerAudioDoBucketR2:async()=>null});
substituir('../server/audio-r2.ts',{r2Configurado:()=>true,urlDoAudioPrivadoR2:async()=>{consultasR2++;return 'https://r2.test/audio';}});
const {registrarCobranca,registrarNotificacoesCobranca,registrarLivroProtegido}=await import('../server/billing.ts');
const app=express();
registrarNotificacoesCobranca(app);
app.use(express.json());
registrarCobranca(app,req=>'https://'+req.hostname);
registrarLivroProtegido(app);
const server=app.listen(0,'127.0.0.1');
await once(server,'listening');
let seq=0;
try {
  for(const host of ['linvuu.com.br','linvuu.com']){
    const usd=host==='linvuu.com', idioma=usd?'br':'en';
    for(const plano of ['mensal','anual','anual-pix','plus']){
      const uid='aluno'+(++seq), customer='cus_'+uid;
      async function api(path,status,body,auth=true){
        const payload=JSON.stringify(body);
        const assinatura=path==='/api/stripe/webhook'?{'stripe-signature':webhook.generateTestHeaderString({payload,secret})}:{};
        const req=request({hostname:'127.0.0.1',port:server.address().port,path,method:body?'POST':'GET',
          headers:{host,'content-type':'application/json',...assinatura,...(auth?{authorization:'Bearer '+uid}:{})}});
        req.end(payload);
        const [res]=await once(req,'response');
        let data='';for await(const c of res)data+=c;
        assert.equal(res.statusCode,status,host+' '+plano+' '+path);
        if(status===200 && (path.startsWith('/api/aula/')||path.includes('livros/')))assert.match(res.headers['cache-control'],/no-store/);
        return res.headers['content-type']?.includes('json')?JSON.parse(data):null;
      }
      const pdf='/api/livros/'+(usd?'br':'en')+'/pdf';
      const checkout='/api/billing/checkout', status='/api/billing/status', aula='/api/aula/'+idioma+'/', audio='/api/audio/'+idioma+'/00000000.mp3', livro='/api/livros/gramatica-ru';
      if(usd && ['anual-pix','plus'].includes(plano)){await api(checkout,400,{plano});continue;}
      await api(checkout,401,{plano},false);
      await api(status,401,undefined,false);
      if((usd && plano==='mensal') || plano==='plus'){
        const nome=usd?'STRIPE_PRICE_ID_USD':'STRIPE_PRICE_ID_PLUS';
        const salvo=process.env[nome];delete process.env[nome];
        try { await api(checkout,503,{plano}); } finally { process.env[nome]=salvo; }
      }
      await api(aula+'8',200,undefined,false);
      await api(aula+'9',401,undefined,false);
      await api(aula+'9',403);
      const antes=consultasR2;
      await api(audio,403);assert.equal(consultasR2,antes);
      await api(livro,402);await api(pdf,401,undefined,false);await api(pdf,402);
      const base='https://'+host+'/assinatura';
      await api(checkout,200,{plano});
      const primeira=chave;
      assert.ok(primeira?.startsWith('checkout-'));
      await api(checkout,200,{plano});assert.equal(chave,primeira);
      assert.equal(bruto.customer,customer);
      assert.equal(bruto.client_reference_id,uid);
      assert.equal(bruto.metadata.plano,plano);
      assert.equal(bruto.locale,usd?'en':'pt-BR');
      assert.equal(bruto.success_url,base+'?ok=1&session_id={CHECKOUT_SESSION_ID}');
      assert.equal(bruto.cancel_url,usd ? base+'?cancelled=1&plano='+plano : base);
      if(usd){
        const contexto='#practice/ru/9/curso/ru/dia/8';
        await api(checkout,200,{plano,contexto});
        assert.equal(bruto.success_url,base+'?ok=1&session_id={CHECKOUT_SESSION_ID}'+contexto);
        assert.equal(bruto.cancel_url,base+'?cancelled=1&plano='+plano+contexto);
        assert.notEqual(chave,primeira);
        await api(checkout,200,{plano,contexto:'#practice/ru/9//outside.example'});
        assert.equal(chave,primeira);
      }
      assert.equal(bruto.allow_promotion_codes,host === 'linvuu.com.br' && plano === 'mensal',
        'FUNDADORES só deve aparecer no plano mensal brasileiro');
      const item=bruto.line_items[0], pacote=plano.startsWith('anual');
      assert.equal(bruto.mode,pacote?'payment':'subscription');
      if(pacote){
        assert.equal(item.price_data.currency,usd?'usd':'brl');
        assert.equal(item.price_data.unit_amount,usd?14900:plano==='anual'?59880:50000);
        if(!usd)assert.deepEqual(bruto.allowed_payment_method_types,plano==='anual'?['card','boleto']:['pix']);
      }else assert.equal(item.price,usd?'price_US':plano==='plus'?'price_Plus':'price_BR');
      const now=Math.floor(Date.now()/1000);
      const sessao={...bruto,id:'cs_'+uid,created:now, payment_status:'unpaid'};
      const evento=(type,id,object=sessao)=>api('/api/stripe/webhook',200,{id:'evt_'+uid+id,type,created:now,data:{object}},false);
      if(pacote)pagamentos.set(customer,[sessao]);
      await evento('checkout.session.completed',1);
      assert.equal((await api(status,200)).ativa,false);
      sessao.payment_status='paid';
      if(!pacote)assinaturas.set(customer,[{status:'active'}]);
      const tipo=pacote?'checkout.session.async_payment_succeeded':'customer.subscription.updated';
      await evento(tipo,2);await evento(tipo,2);
      assert.equal((await api(status,200)).ativa,true);
      await api(aula+'9',200);await api(audio,302);await api(livro,200);await api(pdf,503); // acesso ativo, sem binding local
      await api(checkout,409,{plano:'mensal'});
      if(!pacote){
        await api('/api/billing/portal',200,{});
        assert.equal(portal.return_url,base);assert.equal(portal.locale,bruto.locale);
        assinaturas.set(customer,[{status:'canceled'}]);
        await evento('customer.subscription.deleted',3,{customer,status:'canceled'});
      } else {
        const amount=item.price_data.unit_amount;
        const charge={customer,amount,amount_refunded:amount,refunded:true,payment_intent:'pi_'+uid};
        sessao.payment_intent={id:charge.payment_intent,latest_charge:charge};
        await evento('charge.refunded',3,charge);
      }
      await api(aula+'9',403);await api(audio,403);await api(livro,402);await api(pdf,402);
      console.log('OK',host,plano);
    }
  }
} finally {server.close();mock.restoreAll();}
