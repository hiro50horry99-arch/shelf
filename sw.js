const C='shelf-v3';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('shelf-v')&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method==='POST'&&u.pathname.endsWith('/share')){
    e.respondWith((async()=>{
      let n=0;
      try{
        const fd=await r.formData(),c=await caches.open('shelf-share');
        for(const f of fd.getAll('media')){
          if(!(f instanceof File)||!f.size)continue;
          await c.put(new Request('./_share/'+Date.now()+'_'+(n++)),new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||''),'x-time':String(f.lastModified||Date.now())}}));
        }
      }catch(err){}
      return Response.redirect('./?shared='+(n?1:0),303);
    })());
    return;
  }
  if(r.method!=='GET')return;
  if(u.origin===location.origin&&u.pathname.startsWith(new URL(self.registration.scope).pathname)){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  }
});
