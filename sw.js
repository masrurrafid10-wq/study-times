const CACHE='study-buddy-v73';
const CORE=['./','index.html','luxe.css','profile-sheet.js','time-input.js','account.js','menu.js','chat.js','settings-nav.js','friends-nav.js','subjects-panel.js','turbo.css','backnav.js','homebar.js','msgnav.js','lang.js','premium.css','premium.js','report.css','report.js','upgrade.css','upgrade.js','routine-files.js','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='rem').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const keep=res=>{if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res};
  if(u.origin===location.origin){
    if(u.pathname.startsWith('/__/'))return;
    /* instant: answer from the cache, refresh it in the background */
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{
      const net=fetch(r).then(keep).catch(()=>null);
      if(m){e.waitUntil(net);return m}
      return net.then(x=>x||(r.mode==='navigate'?caches.match('index.html'):Response.error()));
    }));
  }else if((u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(keep)));
  }
});
/* daily reminder */
const day=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const putCfg=async cfg=>{const c=await caches.open('rem');await c.put('cfg',new Response(JSON.stringify(cfg),{headers:{'content-type':'application/json'}}))};
self.addEventListener('message',e=>{if(e.data&&e.data.type==='rem')e.waitUntil(putCfg(e.data.cfg))});
self.addEventListener('periodicsync',e=>{
  if(e.tag!=='study-reminder')return;
  e.waitUntil((async()=>{
    const c=await caches.open('rem'),r=await c.match('cfg');if(!r)return;
    const cfg=await r.json(),n=new Date(),now=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
    if(!cfg.on||cfg.last===day(n)||now<cfg.time)return;
    cfg.last=day(n);await putCfg(cfg);
    await self.registration.showNotification('Time to study',{body:'Open your desk and start a small step now.',icon:'icon-192.png',badge:'icon-192.png',tag:'daily'});
  })());
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
