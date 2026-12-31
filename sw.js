/* الصفحة دايماً من النت الأول، ولو النت بطيء أو مقطوع بتفتح من النسخة المحفوظة */
const C='hayati-2',FILES=['./','manifest.webmanifest','clock-192.png','clock-512.png','clock-mask.png'],ROOT=new URL('./',location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw new Error(f);await c.put(f,r)}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hayati-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function page(e){
 const c=await caches.open(C),old=await c.match('./'),net=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});
 e.waitUntil(net.catch(()=>{}));if(!old)return net;
 return Promise.race([net.then(r=>r.ok?r:old.clone(),()=>old.clone()),new Promise(s=>setTimeout(()=>s(old.clone()),3000))])}
async function asset(e){
 const c=await caches.open(C),hit=await c.match(e.request),net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request,r.clone()));return r});
 if(!hit)return net;e.waitUntil(net.catch(()=>{}));return hit}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;const u=new URL(e.request.url);
 if(u.origin===location.origin)e.respondWith(u.pathname===ROOT||u.pathname===ROOT+'index.html'?page(e):asset(e));
 else if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')e.respondWith(asset(e))});
