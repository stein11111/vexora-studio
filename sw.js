/* App-Dateien: erst Netz, sonst Speicher. Große Stimm-Dateien: einmal laden, dann vom Gerät. */
const APP='vexora-app-1',GROSS='vexora-stimmen-1';
const KERN=['./','index.html','host.js','manifest.webmanifest','fonts/outfit.woff2','fonts/inter.woff2','lib/three.js','lib/welt.js','lib/ton.js','lib/film.js','lib/voice-worker.js','lib/mb.js','lib/aac.js','lib/ort.js','lib/ortw.js','lib/phon.js','lib/hero.jpg','storys/index.json','icons/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(KERN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==APP&&x!==GROSS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\.(bin|wasm)$/.test(u.pathname)){e.respondWith(caches.open(GROSS).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return r}));return}
  e.respondWith(caches.open(APP).then(async c=>{try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return r}catch{return(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?c.match('index.html'):Response.error())}}))});
