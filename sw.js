// v12: instala rápido (solo lo básico; el lector se baja después). Abre desde la red si responde rápido (siempre la versión nueva); si no, desde el teléfono
const C="misgastos-v13",F=["./","index.html","manifest.json","icon-180.png","icon-512.png","supabase.js"],OCR=["ocr/tesseract.min.js","ocr/worker.min.js","ocr/tesseract-core-simd-lstm.wasm.js","ocr/tesseract-core-lstm.wasm.js","ocr/spa.traineddata.gz"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,{cache:"reload"}).then(r=>r.ok&&!r.redirected&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
const lector=()=>caches.open(C).then(c=>Promise.all(OCR.map(u=>c.match(u).then(h=>h||caches.match(u).then(o=>o?c.put(u,o):fetch(u).then(r=>r.ok&&!r.redirected&&c.put(u,r)))).catch(()=>{}))));
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim().then(()=>lector()).then(()=>caches.keys()).then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("misgastos")).map(x=>caches.delete(x)))))});
const fix=async r=>r&&r.redirected?new Response(await r.blob(),{status:r.status,headers:r.headers}):r;
const refresh=(key,q)=>fetch(q,{cache:"no-cache"}).then(fix).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
const tarde=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("lento")),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
self.addEventListener("fetch",e=>{
 const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin)return;
 if(q.mode==="navigate"){
  // solo la página principal se guarda como index.html
  const raiz=u.pathname==="/"||u.pathname.endsWith("/index.html");
  if(!raiz)return;
  const net=refresh("index.html",new Request("index.html"));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(tarde(net,2500).then(r=>r.ok?r:Promise.reject()).catch(()=>caches.match("index.html").then(h=>h||net)).catch(()=>new Response("Sin conexión. Abre la app una vez con internet.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})));
  return;
 }
 e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(hit=>{
  const net=refresh(q,q);
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch(()=>new Response("",{status:503}));
 }));
});
