const V='le-v34',A=['./','index.html','style.css','extras.css','v34.css','app.js','views.js','projects.js','badge.js','fx.js','systems.js','media.js','v34.js','sp.js','badge-front.jpg','badge-back.jpg','logo-dark.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(A.map(a=>c.add(a).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// same-origin GET only. Pages: network first (4 s) then cache. Assets: cache first, refreshed in background. Supabase calls are never touched.
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
const net=()=>fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x});
if(r.mode==='navigate')e.respondWith(Promise.race([net(),new Promise((_,j)=>setTimeout(j,4000))]).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));
else e.respondWith(caches.match(r).then(x=>{const n=net().catch(()=>x);return x||n}))});
