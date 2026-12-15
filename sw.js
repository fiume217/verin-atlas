const C='verine-ucilice-v12';
const ASSETS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','povijest/icon-512.png','geografija/icon-512.png','engleski/icon-512.png','hrvatski/icon-512.png','matematika/icon-512.png','povijest/fonts.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(a=>fetch(new Request(a,{cache:'reload'})).then(res=>res.ok&&c.put(a,res)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('verine-ucilice-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const p=u.pathname;if(p.includes('/povijest/')&&!p.endsWith('icon-512.png')&&!p.endsWith('fonts.css'))return;if(p.includes('/geografija/')&&!p.endsWith('icon-512.png'))return;if(p.includes('/engleski/')&&!p.endsWith('icon-512.png'))return;if(p.includes('/hrvatski/')&&!p.endsWith('icon-512.png'))return;if(p.includes('/matematika/')&&!p.endsWith('icon-512.png'))return;
  // stranica: prvo mreza, pa predmemorija (da se izmjene vide odmah)
  const nav=r.mode==='navigate'||p.endsWith('/')||p.endsWith('/index.html');
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const req=nav?new Request(r.url,{cache:'reload',credentials:'same-origin'}):r;  // zaobidi HTTP predmemoriju
    const net=fetch(req).then(res=>{if(res.ok)c.put(nav?new Request(new URL('./',location).href):r,res.clone());return res}).catch(()=>hit);
    return nav?net.then(res=>res||hit):(hit||net);
  })));
});
