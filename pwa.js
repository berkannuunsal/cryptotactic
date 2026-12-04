/* Uygulama olarak yükleme: servis çalışanını kaydeder, yükleme önerisini gösterir. */
(function(){
  // Mağaza uygulamasının kendi alt menüsü var; sitenin alt menüsünü orada gizle, fiyat şeridini en alta indir.
  if(/CryptoTacticApp/.test(navigator.userAgent)){const s=document.createElement('style');s.textContent='nav.tabs{display:none!important}:root{--tabs:0px!important}';document.head.appendChild(s);
    // Uygulamada iki parmakla ve kutuya dokununca yakınlaşma sayfayı taşırıyordu; yakınlaşmayı kapat.
    // Uygulama açık olduğu sürece zaman damgası bırakır; giriş videosu buna bakarak yeni açılışı ayırt eder.
    const vur=()=>{try{localStorage.setItem('ct_canli',String(Date.now()))}catch(e){}};vur();setInterval(vur,20000);
    const v=document.querySelector('meta[name=viewport]');if(v)v.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover')}
  if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})});
  const tr=s=>{try{return typeof T==='function'?T(s):s}catch(e){return s}};
  const tek=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  let kapali=false;try{kapali=!!localStorage.getItem('ct_pwa_kapat')}catch(e){}
  if(tek||kapali||/CryptoTacticApp/.test(navigator.userAgent))return; // mağaza uygulamasının içinde yükleme önerisi gösterme
  function kutu(metin,dugme,is){
    const k=document.createElement('div');k.id='ctpwa';
    k.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:2147482000;max-width:420px;margin:0 auto;display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:#1f1810;border:1px solid #3d2f1d;box-shadow:0 20px 50px -18px #000;color:#f4ead7;font:400 14px/1.4 "IBM Plex Sans",system-ui,sans-serif';
    const m=document.createElement('span');m.style.flex='1';m.textContent=tr(metin);k.appendChild(m);
    if(dugme){const b=document.createElement('button');b.type='button';b.textContent=tr(dugme);b.style.cssText='flex:none;padding:8px 14px;border-radius:999px;border:0;background:#e6bc68;color:#15100b;font:600 13px/1 "IBM Plex Sans",system-ui,sans-serif;cursor:pointer';b.onclick=is;k.appendChild(b)}
    const x=document.createElement('button');x.type='button';x.setAttribute('aria-label',tr('Kapat'));x.textContent='×';x.style.cssText='flex:none;width:30px;height:30px;border-radius:50%;border:1px solid #3d2f1d;background:none;color:#b7a585;font-size:18px;line-height:1;cursor:pointer';
    x.onclick=()=>{k.remove();try{localStorage.setItem('ct_pwa_kapat','1')}catch(e){}};k.appendChild(x);document.body.appendChild(k);return k}
  let olay=null,k=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();olay=e;if(k)return;
    setTimeout(()=>{if(document.documentElement.classList.contains('gate-on'))return;k=kutu('CryptoTactic\'i uygulama olarak yükleyebilirsin.','Uygulamayı yükle',async()=>{k.remove();try{olay.prompt();await olay.userChoice}catch(x){}olay=null})},6000)});
  addEventListener('appinstalled',()=>{if(k)k.remove()});
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios|edgios/i.test(navigator.userAgent);
  if(ios)setTimeout(()=>{if(!document.documentElement.classList.contains('gate-on'))kutu('Ana ekrana eklemek için Paylaş düğmesine, sonra "Ana Ekrana Ekle"ye dokun.',null,null)},8000);
})();
