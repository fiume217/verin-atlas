/* Proba: bez predmemorije. Ovaj service worker samo preuzima stranice u ovoj mapi,
   da ih ne hvata service worker početne stranice; sve se učitava ravno s mreže. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
