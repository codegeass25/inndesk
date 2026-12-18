const cache='inndesk-shell-v2',assets=['style.css','polish.css','assets/fonts/inter.woff2','assets/fonts/source-serif-4.woff2','shared.js','printer.js','main.js','app.js','manage.js','pos.js','offline.js','manifest.json'].map(x=>new URL(x,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets))))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&assets.includes(e.request.url))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))})
