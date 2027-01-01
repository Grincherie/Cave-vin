const C="cave-v2",F=["./","index.html","app.js","manifest.json","icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("cave-")&&n!==C).map(n=>caches.delete(n))))));
// réseau d'abord, cache si hors connexion
self.addEventListener("fetch",e=>e.respondWith(fetch(e.request,{cache:"no-cache"}).catch(()=>caches.match(e.request))));
