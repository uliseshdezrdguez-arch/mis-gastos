const C="misgastos-v3",F=["./","index.html","manifest.json","icon-180.png","icon-512.png","supabase.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const clean=r=>r&&r.redirected?r.blob().then(b=>new Response(b,{status:200,headers:r.headers})):r;
self.addEventListener("fetch",e=>{
 const q=e.request;if(q.method!=="GET"||new URL(q.url).origin!==location.origin)return;
 const nav=q.mode==="navigate";
 e.respondWith(fetch(q).then(async r=>{r=await clean(r);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(nav?"index.html":q,cp))}return r})
  .catch(()=>caches.match(nav?"index.html":q,{ignoreSearch:true}).then(r=>clean(r||caches.match("index.html")))));
});
