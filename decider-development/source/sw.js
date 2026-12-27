/* Versioned, static-only offline cache. Existing snapshots are retained for rollback. */
const BASE=new URL('./',self.location.href),PREFIX='decider:'+BASE.href+':',CACHE=PREFIX+'853b3f26b2f515d0';
const FILES=["catalog.js", "classic/app.c03e972ddbe4.js", "classic/dynamic-labels.bb97f5b0fe28.js", "classic/engine.aa50e5af8461.js", "classic/examples.c82ae16233e9.js", "classic/explanations.410db37443dd.js", "classic/icon-192.png", "classic/icon-512.png", "classic/icon-maskable.png", "classic/index.html", "classic/information.c65482b40aec.js", "classic/install.9c0275db6e06.js", "classic/manifest.webmanifest", "classic/opening-demo.ab6d2bb9cc12.js", "classic/precision.da96ebac7d60.js", "classic/services.f596c2a358c4.js", "classic/settings.26e750c8d54b.js", "classic/style.4ec06b51bac1.css", "classic/sw.js", "classic/threshold-chart.680702ffa774.js", "classic/welcome.05ec25a32143.css", "classic/welcome.7c9f38725fb8.js", "controls.8e4f01414e6e.js", "engine.aa50e5af8461.js", "extended.js", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "instrument.1e894254ce65.js", "instrument.b3a9bfd97637.css", "manifest.webmanifest", "mixed.js", "model.261431e4c3b6.js", "offline.401107209d79.js", "precision.da96ebac7d60.js", "style.4ec06b51bac1.css"],LEGACY=["app.c03e972ddbe4.js", "dynamic-labels.bb97f5b0fe28.js", "engine.aa50e5af8461.js", "examples.c82ae16233e9.js", "explanations.410db37443dd.js", "icon-192.png", "icon-512.png", "icon-maskable.png", "information.c65482b40aec.js", "install.9c0275db6e06.js", "manifest.webmanifest", "opening-demo.ab6d2bb9cc12.js", "precision.da96ebac7d60.js", "services.f596c2a358c4.js", "settings.26e750c8d54b.js", "style.4ec06b51bac1.css", "threshold-chart.680702ffa774.js", "welcome.05ec25a32143.css", "welcome.7c9f38725fb8.js"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,BASE),{cache:'reload'}))))));
// Replacements wait for deliberate restart or for every prior tab to close.
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 const relative=url.pathname.slice(BASE.pathname.length),file=relative===''||relative==='index.html'?'index.html':relative==='classic/'?'classic/index.html':relative;
 const asset=FILES.includes(file),old=LEGACY.includes(file);if(!asset&&!old)return;
 event.respondWith((async()=>{
  const key=new URL(file,BASE),cache=await caches.open(CACHE);let response=await cache.match(key);
  if(!response&&old)for(const name of (await caches.keys()).filter(n=>n.startsWith(PREFIX)&&n!==CACHE)){response=await (await caches.open(name)).match(key);if(response)break;}
  return response||fetch(event.request);
 })());
});
