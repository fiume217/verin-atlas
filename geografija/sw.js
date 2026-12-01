const C='verina-geografija-v57';
const ASSETS=["./", "index.html", "manifest.webmanifest", "fonts.css", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "fonts/baloo-2-latin-ext-600-normal.woff2", "fonts/baloo-2-latin-600-normal.woff2", "fonts/baloo-2-latin-ext-700-normal.woff2", "fonts/baloo-2-latin-700-normal.woff2", "fonts/baloo-2-latin-ext-800-normal.woff2", "fonts/baloo-2-latin-800-normal.woff2", "fonts/nunito-latin-ext-500-normal.woff2", "fonts/nunito-latin-500-normal.woff2", "fonts/nunito-latin-ext-700-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-ext-800-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/noto-sans-glagolitic-glagolitic-400-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('verina-geografija-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const html=r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
  if(html){e.respondWith(caches.open(C).then(c=>Promise.race([fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put('index.html',res.clone());return res}),new Promise(ok=>setTimeout(ok,4000))]).then(res=>res||c.match('index.html')).catch(()=>c.match('index.html'))));return}
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  })));
});
