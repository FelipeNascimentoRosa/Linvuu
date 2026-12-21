import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { variantePlano } from '../src/lib/experimentoPlanos.ts';
import { criarAnalytics } from '../src/lib/analytics.ts';
import { SESSOES_GRATIS } from '../src/config/planos.ts';

const cursos=JSON.parse(readFileSync('content/indice.json','utf8')).cursos;
const traducoes=JSON.parse(readFileSync('content/indice.en.json','utf8'));
for(const id of ['en','es','ru','de','fr','it','br']){
  const g=cursos[id].grupos;
  assert.equal(g[1].dias[1],SESSOES_GRATIS);
  assert.equal(g[2].dias[0],SESSOES_GRATIS+1);
  if(['es','ru','de','fr'].includes(id))assert.ok(traducoes[id].g['3']);
}
assert.equal(variantePlano(null),undefined);
assert.equal(variantePlano('invalido'),undefined);
for(let n=0;n<16;n++) assert.equal(variantePlano(n.toString(16)+'1111111-1111-4111-8111-111111111111'),n<8?'mensal':'anual');
const store=new Map<string,string>();
const enviados: Record<string,unknown>[]=[];
const a=criarAnalytics({token:'phc_000000000000',host:'https://us.i.posthog.com',platform:'web',environment:'test',locale:'pt-BR',version:'test'},
  {getItem:k=>store.get(k)??null,setItem:(k,v)=>{store.set(k,v);},removeItem:k=>{store.delete(k);}},
  async (_,init)=>{enviados.push(JSON.parse(String(init?.body)).properties);return new Response('{}');});
async function testar(){
  const props={page:'plans',study_language:'ru',plan_highlight:'mensal'};
  assert.equal(await a.capture('view_pricing',props),false);
  a.choose('yes');
  await a.capture('view_pricing',props);
  await a.capture('select_plan',{...props,plan_highlight:'anual',billing_plan:'anual-pix'});
  await a.capture('view_pricing',{...props,plan_highlight:'qualquer texto'});
  a.choose('no');
  assert.equal(await a.capture('select_plan',props),false);
  assert.deepEqual(enviados.map(x=>x.plan_highlight),['mensal','anual',undefined]);
  console.log('Amostra, continuidade, variantes, consentimento e revogação OK');
}
void testar();
