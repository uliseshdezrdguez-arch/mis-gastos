// v4: primero el teléfono (caché), luego la red en segundo plano
const C="misgastos-v10",F=["./","index.html","manifest.json","icon-180.png","icon-512.png","supabase.js","ocr/tesseract.min.js","ocr/worker.min.js","ocr/tesseract-core-simd-lstm.wasm.js","ocr/tesseract-core-lstm.wasm.js","ocr/spa.traineddata.gz"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,{cache:"reload"}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("misgastos")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const fix=async r=>r&&r.redirected?new Response(await r.blob(),{status:200,headers:r.headers}):r;
const refresh=(key,q)=>fetch(q,{cache:"no-cache"}).then(fix).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
self.addEventListener("fetch",e=>{
 const q=e.request;if(q.method!=="GET"||new URL(q.url).origin!==location.origin)return;
 const nav=q.mode==="navigate",key=nav?"index.html":q;
 e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true})).then(hit=>{
  const net=refresh(key,q);
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch(()=>caches.match("index.html")).then(r=>r||new Response("Sin conexión",{status:503}));
 }));
});
