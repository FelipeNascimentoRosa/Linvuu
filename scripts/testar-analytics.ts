import assert from 'node:assert/strict';
import {criarAnalytics,ANALYTICS_ID,ANALYTICS_CHOICE,rotaAnalytics} from '../src/lib/analytics';
const data=new Map<string,string>(),store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);},removeItem:(k:string)=>{data.delete(k);}};
const calls:{url:string;init:RequestInit}[]=[];
const send=(async(url:unknown,init:RequestInit)=>{calls.push({url:String(url),init});return new Response('{}',{status:200});}) as typeof fetch;
const cfg={token:'phc_fixture_not_a_real_token',host:'https://us.i.posthog.com',platform:'web' as const,environment:'test' as const,locale:'pt-BR',version:'test'};
const a=criarAnalytics(cfg,store,send);
await a.capture('purchase_verified_client',{page:'plans',domain:'linvuu.com',currency:'USD'});assert.equal(calls.length,0);
await a.capture('page_viewed',{page:'home'});assert.equal(calls.length,0);assert.equal(data.has(ANALYTICS_ID),false);
// O consentimento antigo de medição não autoriza este fornecedor.
data.set('linvuu:medicao:v1','sim');await a.capture('page_viewed');assert.equal(calls.length,0);
a.choose('yes');await a.capture('page_viewed',{page:'home',email:'private@example.com',url:'https://linvuu.com.br/?token=secret',answer:'secret',uid:'secret'});
assert.equal(calls.length,1);const body=JSON.parse(String(calls[0].init.body));assert.equal(body.properties.environment,'test');assert.equal(body.properties.$process_person_profile,false);assert.equal(body.properties.$geoip_disable,true);assert.equal(calls[0].init.credentials,'omit');assert.equal(calls[0].init.referrerPolicy,'no-referrer');assert.doesNotMatch(String(calls[0].init.body),/private@example|secret|answer|email/);
assert.equal(calls[0].init.keepalive,true,'envio opt-in resiste à navegação entre páginas');
await a.capture('checkout_started',{page:'plans',billing_plan:'trimestral-pix',uid:'private',email:'hidden'});
const checkout=JSON.parse(String(calls[1].init.body));
assert.equal(checkout.event,'checkout_started');
assert.equal(checkout.properties.billing_plan,'trimestral-pix');
assert.doesNotMatch(String(calls[1].init.body),/private|hidden|email|uid/);
await a.capture('checkout_returned',{page:'plans',billing_plan:'desconto_inventado',token:'secret'});
const retorno=JSON.parse(String(calls[2].init.body));
assert.equal(retorno.event,'checkout_returned');
assert.equal(retorno.properties.billing_plan,undefined);
assert.doesNotMatch(JSON.stringify(retorno.properties),/secret|desconto_inventado|token/);
const first=data.get(ANALYTICS_ID);await a.capture('lesson_started',{study_language:'ru',lesson:3});assert.equal(JSON.parse(String(calls[3].init.body)).distinct_id,first);
a.choose('no');assert.equal(data.has(ANALYTICS_ID),false);await a.capture('page_viewed');assert.equal(calls.length,4);
a.choose('yes');await a.capture('lesson_started');assert.notEqual(data.get(ANALYTICS_ID),first);
const noStorage={getItem:()=>{throw Error('storage blocked');},setItem:()=>{throw Error('storage blocked');},removeItem:()=>{throw Error('storage blocked');}};
const b=criarAnalytics(cfg,noStorage,send);b.choose('yes');await b.capture('page_viewed');assert.equal(calls.length,5);
const invalid=criarAnalytics({...cfg,host:'https://attacker.invalid'},store,send);assert.equal(invalid.configured(),false);await invalid.capture('page_viewed');assert.equal(calls.length,5);
assert.deepEqual(rotaAnalytics('/curso/en/dia/3'),{page:'lesson',study_language:'en',lesson:3});assert.equal(rotaAnalytics('/entrar?token=secret'),null);assert.equal(rotaAnalytics('/user/private@example.com'),null);
const pending=criarAnalytics(cfg,store,((_u,init)=>new Promise((_resolve,reject)=>{init?.signal?.addEventListener('abort',()=>reject(Error('aborted')));})) as typeof fetch);
const request=pending.capture('page_viewed');pending.choose('no');assert.equal(await request,false);
assert.equal(data.get(ANALYTICS_CHOICE),'no');
{
  // Revisão espaçada: eventos novos só com a nota da lista fechada e a contagem de blocos; nada de bloco, questão ou resposta.
  const rev=criarAnalytics(cfg,store,send);rev.choose('yes');const antes=calls.length;
  await rev.capture('review_started',{study_language:'ru',blocks:4,answer:'secret',block:'ru_3_S1_B2'});
  await rev.capture('review_rated',{study_language:'ru',rating:'good',uid:'private'});
  await rev.capture('review_rated',{study_language:'ru',rating:'excelente'});
  await rev.capture('review_completed',{study_language:'ru',blocks:99999});
  const ev=calls.slice(antes).map(c=>JSON.parse(String(c.init.body)));
  assert.deepEqual(ev.map(e=>e.event),['review_started','review_rated','review_rated','review_completed']);
  assert.equal(ev[0].properties.blocks,4);assert.equal(ev[0].properties.study_language,'ru');
  assert.equal(ev[1].properties.rating,'good');assert.equal(ev[2].properties.rating,undefined,'nota fora da lista não passa');
  assert.equal(ev[3].properties.blocks,undefined,'contagem absurda não passa');
  assert.doesNotMatch(JSON.stringify(ev),/secret|private|ru_3_S1_B2|excelente/);
}
{
  // Novos eventos de funil e decisão: paywall_seen, lead_captured, audio_played, checkout_error.
  const fn=criarAnalytics(cfg,store,send);fn.choose('yes');const antes=calls.length;
  await fn.capture('paywall_seen',{page:'lesson',study_language:'en'});
  await fn.capture('lead_captured',{page:'lesson',origin:'fim-aula-1',email:'leak@example.com'});
  await fn.capture('lead_captured',{page:'lesson',origin:'texto livre invalido!'});
  await fn.capture('audio_played',{study_language:'ru'});
  await fn.capture('checkout_error',{page:'plans',billing_plan:'trimestral-pix',error:'raw stack'});
  await fn.capture('select_plan',{page:'plans',billing_plan:'anual-pix'});
  await fn.capture('select_plan',{page:'plans',billing_plan:'plus'});
  const ev=calls.slice(antes).map(c=>JSON.parse(String(c.init.body)));
  assert.deepEqual(ev.map(e=>e.event),['paywall_seen','lead_captured','lead_captured','audio_played','checkout_error','select_plan','select_plan']);
  assert.equal(ev[1].properties.origin,'fim-aula-1');
  assert.equal(ev[2].properties.origin,undefined);
  assert.equal(ev[3].properties.study_language,'ru');
  assert.equal(ev[4].properties.billing_plan,'trimestral-pix');
  assert.equal(ev[5].properties.billing_plan,'anual-pix');
  assert.equal(ev[6].properties.billing_plan,'plus');
  assert.doesNotMatch(JSON.stringify(ev),/leak@example|raw stack|texto livre/);
}
{
  const wv=criarAnalytics(cfg,store,send);wv.choose('yes');const antes=calls.length;
  await wv.capture('web_vital',{page:'home',metric:'CLS',value:0.042,cwv_rating:'good',email:'secret@example.com'});
  await wv.capture('web_vital',{page:'home',metric:'INVENTADO',value:-1,cwv_rating:'invalid'});
  const ev=calls.slice(antes).map(c=>JSON.parse(String(c.init.body)));
  assert.deepEqual(ev.map(e=>e.event),['web_vital','web_vital']);
  assert.equal(ev[0].properties.metric,'CLS');
  assert.equal(ev[0].properties.value,0.042);
  assert.equal(ev[0].properties.cwv_rating,'good');
  assert.equal(ev[1].properties.metric,undefined);
  assert.equal(ev[1].properties.value,undefined);
  assert.equal(ev[1].properties.cwv_rating,undefined);
  assert.doesNotMatch(JSON.stringify(ev),/secret@example/);
}
{
  // Depoimentos de alunos: nunca misturar com review_* do SRS nem aceitar texto livre.
  const dep=criarAnalytics(cfg,store,send);dep.choose('yes');const antes=calls.length;
  await dep.capture('testimonial_started',{page:'home',texto:'texto secreto livre'});
  await dep.capture('testimonial_rated',{page:'home',stars:5,rating:'good'});
  await dep.capture('testimonial_rated',{page:'plans',stars:9});
  await dep.capture('testimonial_completed',{page:'home',stars:5,email:'leak@example.com'});
  const ev=calls.slice(antes).map(c=>JSON.parse(String(c.init.body)));
  assert.deepEqual(ev.map(e=>e.event),['testimonial_started','testimonial_rated','testimonial_rated','testimonial_completed']);
  assert.equal(ev[0].properties.page,'home');
  assert.equal(ev[1].properties.stars,5);
  assert.equal(ev[1].properties.rating,'good'); // se props.rating vier por acidente continua validado estritamente, mas Avaliacoes nunca passa rating
  assert.equal(ev[2].properties.stars,undefined,'estrelas fora de 1..5 são descartadas');
  assert.equal(ev[3].properties.stars,5);
  assert.doesNotMatch(JSON.stringify(ev),/texto secreto livre|leak@example/);
}
console.log('ok: opt-in próprio, recusa/revogação, ID rotativo, payload mínimo, sem storage/rede bloqueiam sem quebrar o app');

assert.deepEqual(rotaAnalytics('/livros'), {page:'books'});
assert.deepEqual(rotaAnalytics('/materiais-gratuitos'), {page:'materials'});
for (const id of ['en','fr','it','de','ru','es','br']) {
  assert.deepEqual(rotaAnalytics('/livros/'+id), {page:'book',study_language:id});
  assert.deepEqual(rotaAnalytics('/livros/'+id+'/capitulo/1'), {page:'book_sample',study_language:id});
}
assert.equal(rotaAnalytics('/livros/ru?token=secret'), null);
assert.equal(rotaAnalytics('/livros/br/capitulo/3'), null);
{
  const retorno = criarAnalytics(cfg, store, send);
  retorno.choose('yes');
  await retorno.capture('purchase_verified_client', { page: 'plans', domain: 'linvuu.com', currency: 'USD', billing_plan: 'anual', session_id: 'cs_secreto', uid: 'privado', email: 'privado@example.com' });
  const evento = JSON.parse(String(calls.at(-1)!.init.body));
  assert.equal(evento.event, 'purchase_verified_client');
  assert.equal(evento.properties.domain, 'linvuu.com');
  assert.equal(evento.properties.currency, 'USD');
  assert.equal(evento.properties.billing_plan, 'anual');
  assert.doesNotMatch(JSON.stringify(evento), /cs_secreto|privado|session_id/);
  retorno.choose('no');
  const n = calls.length;
  await retorno.capture('purchase_verified_client', { domain: 'linvuu.com' });
  assert.equal(calls.length, n);
}
await import('./testar-global01.ts');
