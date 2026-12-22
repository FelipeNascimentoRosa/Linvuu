// Somente MP3 públicos do mesmo domínio. Não guardar páginas, sessões, APIs nem respostas parciais.
const CACHE='linvuu-public-mp3-v1';
const LIMITE=32;
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
async function tocar(req){
  const cache=await caches.open(CACHE).catch(()=>null);
  if(!cache)return fetch(req);
  const url=req.url;
  const saved=await cache.match(url);
  if(!saved){
    const res=await fetch(url,{credentials:'omit',redirect:'error'});
    if(res.status!==200||!res.headers.get('Content-Type')?.startsWith('audio/')||
       /private|no-store/i.test(res.headers.get('cache-control')||'')||res.headers.has('Content-Range'))return res;
    const len=Number(res.headers.get('content-length'));
    if(len>0&&len<=1500000){
      try{
        await cache.put(url,res.clone());
        const keys=await cache.keys();
        await Promise.all(keys.slice(0,Math.max(0,keys.length-LIMITE)).map(k=>cache.delete(k)));
      }catch{/* Falta de espaço não interrompe a reprodução. */}
    }
    return faixa(req,res);
  }
  return faixa(req,saved);
}
async function faixa(req,res){
  const range=req.headers.get('Range');
  if(!range)return res;
  const m=/^bytes=(\d+)-(\d*)$/.exec(range);
  if(!m)return res;
  const b=await res.arrayBuffer(), n=b.byteLength;
  const start=Number(m[1]),end=m[2]?Math.min(n-1,Number(m[2])):n-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type'),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Length':String(end-start+1)}});
}
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method==='GET'&&u.origin===location.origin&&!u.search&&!req.headers.has('Authorization')&&/^\/audio\/(?:(?:v2|materiais)\/)?(en|es|it|fr|ru|br|de)\/[a-f0-9]{8}\.mp3$/.test(u.pathname)){
    event.respondWith(tocar(req));
  }
});
