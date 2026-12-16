/* 6/7 razlomci: stranica i pisma rade i bez interneta; listići (PDF) se spremaju kad se prvi put otvore. */
const C='verina-matematika-v2';
const ASSETS=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png","fonts/shantell-sans-latin-full-normal.woff2","fonts/shantell-sans-latin-ext-full-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('verina-matematika-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const p=new URL(r.url).pathname,pdf=/\.pdf$/.test(p);
  const html=!pdf&&(r.mode==='navigate'||/\/(index\.html)?$/.test(p));
  /* stranica: prvo mreža (najviše 4 s), inače spremljena inačica */
  if(html){e.respondWith(caches.open(C).then(c=>Promise.race([fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put('index.html',res.clone());return res}),new Promise(ok=>setTimeout(ok,4000))]).then(res=>res||c.match('index.html')).catch(()=>c.match('index.html'))));return}
  /* listići: prvo mreža (da ispravak odmah stigne), bez mreže spremljena inačica */
  if(pdf){e.respondWith(caches.open(C).then(c=>fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>c.match(r,{ignoreSearch:true}))));return}
  /* pisma i ikone: spremljeno odmah, mreža u pozadini */
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  })));
});
