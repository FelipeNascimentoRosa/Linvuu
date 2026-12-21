import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aplicarMeta, carregarDadosMeta, metaDaRota} from '../src/lib/metaRota.ts';
import {comPerfil, LOCALES_POR_PERFIL} from '../src/i18n/locales.ts';
import {CENTAVOS,CENTAVOS_USD} from '../src/config/planos.ts';
import {AUTHOR_ID,COAUTHOR_ID,ORGANIZATION_ID} from '../src/lib/seo/schema-graph.ts';

const live = process.argv.includes('--live');
const dados = carregarDadosMeta(process.cwd());
for (const [perfil,loc] of LOCALES_POR_PERFIL) {
  const en = perfil==='global';
  const site = en?'https://linvuu.com':'https://linvuu.com.br';
  const xml=readFileSync('content/sitemaps/'+(en?'com':'br')+'.xml','utf8');
  const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  const docs = new Map<string, ReturnType<typeof parse>>();
  function parse(html:string) {
    return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{
      const obj=JSON.parse(m[1]);
      return obj['@graph']??[obj];
    });
  }
  let cursor=0;
  await Promise.all(Array.from({length:4},async()=>{
    while(cursor<urls.length){
      const url=urls[cursor++];
      const p=new URL(url).pathname;
      let html:string;
      if(live){
        const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(18000)});
        assert.equal(res.status,200,url);
        html=await res.text();
      }else html=comPerfil(perfil,()=>aplicarMeta('<html><head></head><body><div id="root"></div></body></html>',metaDaRota(p,dados),site,dados));
      const nodes=parse(html);
      const ids=nodes.map(n=>n['@id']).filter(Boolean);
      assert.equal(new Set(ids).size,ids.length,url);
      assert.equal(nodes.filter(n=>n['@id']===ORGANIZATION_ID).length,1,url);
      assert.deepEqual(nodes.filter(n=>n['@type']==='Person').map(n=>n['@id']).sort(),[AUTHOR_ID,COAUTHOR_ID].sort(),url);
      assert.equal(nodes.find(n=>n['@id']===COAUTHOR_ID).jobTitle,en?'English teacher and co-author':'Professora de inglês e coautora');
      docs.set(url,nodes);
    }
  }));
  const node=(url:string,type:string)=>docs.get(url)?.find(n=>n['@type']===type);
  const catalog=node(site+'/cursos','ItemList');
  const product=node(site+'/assinatura','Product');
  assert.equal(catalog.numberOfItems,en?5:6);
  assert.deepEqual(catalog.itemListElement.map((item:{url:string})=>item.url),loc.ordem.filter(id=>id!=='it'||!en).map(id=>site+'/curso/'+id));
  for(const [i,entry] of catalog.itemListElement.entries()){
    const c=node(entry.url,'Course');
    assert.equal(entry.position,i+1);
    assert.equal(c.url,entry.url);
    assert.equal(c.inLanguage,loc.codigo);
    for(const key of ['@id','name','description','inLanguage','url'])assert.equal(entry.item[key],c[key],entry.url);
    assert.equal(c.provider['@id'],ORGANIZATION_ID);
    const o=c.offers[0];
    assert.equal(o['@id'],product.offers[0]['@id']);
    assert.equal(o.priceCurrency,en?'USD':'BRL');
    assert.equal(Number(o.price),(en?CENTAVOS_USD:CENTAVOS).mensal/100);
    assert.equal(o.priceSpecification.billingDuration,'P1M');
    const lesson=node(entry.url+'/dia/1','LearningResource');
    assert.equal(c.hasPart['@id'],lesson['@id']);
    assert.equal(lesson.isPartOf['@id'],c['@id']);
    assert.equal(lesson.isAccessibleForFree,true);
    assert.equal(c.isAccessibleForFree,false);
  }
  for(const [url,nodes] of docs){
    const chapter=nodes.find(n=>n['@type']==='Chapter');
    if(chapter){
      assert.equal(chapter.isPartOf['@id'],node(chapter.isPartOf.url,'Book')['@id'],url);
      assert.equal(chapter.isAccessibleForFree,true);
    }
  }
  console.log(site,docs.size,'páginas',catalog.numberOfItems,'cursos OK');
}
