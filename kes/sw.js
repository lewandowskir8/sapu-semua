// Only cache this game. Prefer fresh responses, use saved files if offline.
const cacheId="lepak-kes-001-v4"
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheId).then(cache=>cache.addAll([
  './','index.html','style.css','oswald.woff','caveat.woff',
  ...['board','case','dialogue','engine','game','save','ui','validator'].map(n=>n+'.mjs'),
  ...['apit','lina','ravi','cover','meja','jag','tag','rasa','tuang','kedai'].map(n=>'art/'+n+'.webp')
]))))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
  e.respondWith(fetch(e.request).catch(async()=>{
    const cache=await caches.open(cacheId)
    return await cache.match(e.request,{ignoreSearch:true})||Response.error()
  }))
})
