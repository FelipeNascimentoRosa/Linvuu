import fs from 'node:fs';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const paths = root => fs.readdirSync(root,{recursive:true,withFileTypes:true})
 .filter(e=>e.isFile()).map(e=>(e.parentPath+'/'+e.name).replaceAll('\\','/'));
const pago = p => /(?:^|\/)(?:dia-0*(?:9|[1-9]\d+)|cap-0*(?:[3-9]|[1-9]\d+)|aula-0*(?:[3-9]|[1-9]\d+))\.json$/i.test(p);
const fontes = paths('content').filter(pago);
if(!fontes.length) throw Error('Catálogo ausente');
const digest = b=>createHash('sha256').update(b).digest('hex');
const corpos=new Map();
for(const p of fontes){
 const texto=JSON.stringify(JSON.parse(fs.readFileSync(p,'utf8')));
 corpos.set(digest(texto),p);
}
const hot=JSON.parse(fs.readFileSync('server/cf-hot-content.json','utf8'));
for(const [p,body] of Object.entries(hot.files)){
 if(pago(p))throw Error(p);
 if(body.startsWith('{')||body.trimStart().startsWith('[')){
  const fonte=corpos.get(digest(JSON.stringify(JSON.parse(body))));
  if(fonte)throw Error(fonte);
 }
}
const audios=new Set(paths('public/audio').filter(p=>p.endsWith('.mp3')).map(p=>digest(fs.readFileSync(p))));
let n=0;
for(const p of paths('dist')){
 const nome=p.replace(/\.(br|gz)$/,'');
 if(pago(nome)||/\.pdf$|audio-privado|cf-hot-content|\.map$/i.test(nome))throw Error(p);
 let b=fs.readFileSync(p);
 if(p.endsWith('.br')) b=brotliDecompressSync(b);
 if(p.endsWith('.gz')) b=gunzipSync(b);
 if(nome.endsWith('.mp3')||b.subarray(0,3).toString()==='ID3'){
  if(!audios.has(digest(b)))throw Error(p);
  n++;
  continue;
 }
 if(b.subarray(0,5).toString()==='%PDF-')throw Error(p);
 if(!/\.(html|js|json|txt|mjs)$/.test(nome))continue;
 const s=b.toString().replaceAll('\\"','"');
 if(/"dia"\s*:\s*(?:9|[1-9]\d+)\s*,\s*"fase"\s*:/.test(s))throw Error(p);
 if(nome.endsWith('.json') && corpos.has(digest(JSON.stringify(JSON.parse(s===b.toString()?s:b.toString())))))throw Error(p);
}
console.log({fontes:fontes.length,audios:n,resultado:'OK'});
