/* CryptoTactic servis çalışanı. Sayfalar her zaman önce ağdan gelir (güncel sürüm); ağ yoksa son kopya açılır.
   Büyük görseller önbellekten gelir. API ve başka alan adlarına dokunmaz. */
const AD='ct-v1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==AD).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
  const agir=/\.(jpg|png|woff2?)$/.test(u.pathname);
  if(agir){e.respondWith(caches.open(AD).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}
  if(/\.mp4$/.test(u.pathname))return;
  e.respondWith(fetch(r).then(y=>{if(y.ok){const k=y.clone();caches.open(AD).then(c=>c.put(r,k))}return y}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('/index.html'))))});
