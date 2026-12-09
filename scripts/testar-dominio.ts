import assert from 'node:assert/strict';
import express from 'express';
import { redirecionamentoDeDominio, registrarDominio } from '../server/dominio.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';

const casos: [string, string, string, string | null][] = [
 ['www.linvuu.com','/cursos','x=1','https://linvuu.com/cursos?x=1'],
 ['www.linvuu.com.br','/cursos','','https://linvuu.com.br/cursos'],
 ['www.linvuu.com.br','/curso/ru/','','https://linvuu.com.br/curso/ru'],
 ['www.linvuu.com','/cursos//','a=1','https://linvuu.com/cursos?a=1'],
 ['www.linvuu.com','/','','https://linvuu.com/'],
 ['linvuu.com.br','/en/cursos','','https://linvuu.com/cursos'],
 ['linvuu.com.br','/es/assinatura','','https://linvuu.com.br/assinatura'],
 // As 12 URLs do relatório "Página com redirecionamento" do Search Console (29/11/2026) e as regras dos dois domínios.
 ['linvuu.com.br','/es','','https://linvuu.com.br/'],
 ['linvuu.com.br','/es/curso/ru','','https://linvuu.com.br/curso/ru'],
 ['linvuu.com.br','/es/termos','','https://linvuu.com.br/termos'],
 ['linvuu.com.br','/en/termos','','https://linvuu.com/termos'],
 ['linvuu.com.br','/en/curso/de','','https://linvuu.com/curso/de'],
 ['linvuu.com.br','/es/curso/br','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/es/portugues','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/en/assinatura','plano=anual','https://linvuu.com/assinatura?plano=anual'],
 ['linvuu.com.br','/es/privacidade','','https://linvuu.com.br/privacidade'],
 ['linvuu.com.br','/es/curso/de','','https://linvuu.com.br/curso/de'],
 ['linvuu.com.br','/curso/br','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/curso/br/dia/1','','https://linvuu.com/curso/br/dia/1'],
 ['linvuu.com.br','/portugues','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/brazilian-portuguese','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/en/brazilian-portuguese','','https://linvuu.com/curso/br'],
 ['linvuu.com.br','/en/livros/ru','','https://linvuu.com.br/livros/ru'],
 ['linvuu.com.br','/es/inexistente-em-nenhum','','https://linvuu.com.br/inexistente-em-nenhum'],
 ['www.linvuu.com.br','/es/curso/br','x=1','https://linvuu.com/curso/br?x=1'],
 ['linvuu.com','/es/assinatura','','https://linvuu.com/assinatura'],
 ['linvuu.com','/es/livros/ru','','https://linvuu.com.br/livros/ru'],
 ['linvuu.com','/curso/en','','https://linvuu.com.br/curso/en'],
 ['linvuu.com','/en/portugues','','https://linvuu.com/curso/br'],
 ['linvuu.com','/brazilian-portuguese','','https://linvuu.com/curso/br'],
 ['linvuu.com','/materiais-gratuitos/alfabeto-russo','','https://linvuu.com.br/materiais-gratuitos/alfabeto-russo'],
 ['preview-abc.vercel.app','/es/curso/ru','',null],
 ['linvuu.vercel.app','/','','https://linvuu.com.br/'],
 ['linvuu.vercel.app','/cursos','x=1','https://linvuu.com.br/cursos?x=1'],
 ['linvuu.vercel.app','/en/cursos','','https://linvuu.com/cursos'],
 ['localhost','/en/cursos','',null],
 ['linvuu.com','/en/cursos','','https://linvuu.com/cursos'],
 ['linvuu.com','/portugues','','https://linvuu.com/curso/br'],
 ['linvuu.com','/livros/ru','x=1','https://linvuu.com.br/livros/ru?x=1'], ['linvuu.com','/curso/en/dia/1','','https://linvuu.com.br/curso/en/dia/1'],
 ['linvuu.com.br','/gramatica/br','','https://linvuu.com/gramatica/br'],
 ['linvuu.com','/curso/it','',null], ['linvuu.com.br','/curso/en','',null], ['linvuu.com.br','/livros/ru','',null], ['linvuu.com','/livros/br','',null], ['linvuu.com','/','',null], ['linvuu.com.br','/','',null],
];
for (const [host,p,q,esperado] of casos) assert.equal(redirecionamentoDeDominio(host,p,q),esperado,`${host}${p}`);
for (const [perfil,p] of [['global','/livros/ru'],['global','/gramatica/es/falsos-amigos'],['br','/curso/br/dia/1']] as const) assert.ok(indisponivelNoDominio(perfil,p),p);
for (const [perfil,p] of [['global','/livros/br'],['global','/curso/it'],['br','/curso/en'],['br','/livros/ru']] as const) assert.ok(!indisponivelNoDominio(perfil,p),p);
const app=express();
app.use((req,_res,next)=>{req.headers.host=req.get('x-host-teste') || '';next()});
registrarDominio(app);
app.all('/{*resto}',(_req,res)=>{res.send('ok')});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address(); assert(address && typeof address !== 'string');
try {
 for(const [host,p,status,alvo] of [['www.linvuu.com','/cursos?x=1',301,'https://linvuu.com/cursos?x=1'],['linvuu.vercel.app','/cursos?x=1',301,'https://linvuu.com.br/cursos?x=1'],['linvuu.com','/livros/ru',301,'https://linvuu.com.br/livros/ru'],['linvuu.com.br','/curso/br',301,'https://linvuu.com/curso/br'],['linvuu.com.br','/es/curso/ru',301,'https://linvuu.com.br/curso/ru'],['linvuu.com.br','/en/curso/de',301,'https://linvuu.com/curso/de'],['linvuu.com.br','/curso/en',200,'']] as const){
  const r=await fetch(`http://127.0.0.1:${address.port}${p}`,{headers:{'x-host-teste':host},redirect:'manual'});
  assert.equal(r.status,status); if(alvo) assert.equal(r.headers.get('location'),alvo); await r.arrayBuffer();
 }
 const prev = await fetch(`http://127.0.0.1:${address.port}/`, { headers: { 'x-host-teste': 'preview-abc.vercel.app' }, redirect: 'manual' });
 assert.equal(prev.status, 200);
 assert.equal(prev.headers.get('x-robots-tag'), 'noindex, nofollow');
 await prev.arrayBuffer();
} finally {await new Promise<void>((r,reject)=>server.close(e=>e?reject(e):r()));}
console.log(`Domínios: ${casos.length} regras e middleware HTTP conformes; disponibilidade testada separadamente.`);
