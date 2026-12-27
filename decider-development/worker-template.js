/* Versioned, static-only offline cache. Existing snapshots are retained for rollback. */
const BASE=new URL('./',self.location.href),PREFIX='decider:'+BASE.href+':',CACHE=PREFIX+'__VERSION__';
const FILES=__FILES__,LEGACY=__LEGACY_FILES__;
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
