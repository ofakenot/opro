/* Rescate Paraguay — service worker.
   Documento y archivos salen de la misma caché: nunca se mezcla una página nueva con código viejo.
   Al publicar hay que subir VERSION; el teléfono baja todo junto y la página se recarga sola (index.html).
   El panel (admin.html) va siempre directo a la red.
   Fila de pedidos: IndexedDB "sospy" / "queue", vaciada por Background Sync. */
importScripts('config.js');
const VERSION='rescatepy-v52';
const SHELL=['./','index.html','pc.css','app.js','map.js','data.js','ficha.js','geo.js','config.js','manifest.json',
  'tabbar.js','api.js','i18n.js','arranque.js','icons/logo.png','icons/org/policia.png','icons/org/bomberos.png','icons/org/gobierno.png','icons/org/ande.png','icons/org/essap.png','icons/icon-192.png','icons/icon-512.png','img/colecta-2.jpg','guia-rescate-paraguay.pdf'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin) return;     // APIs, tiles y POST van directo a la red
  if(u.pathname.endsWith('/alerts.json')){            // avisos: siempre lo más nuevo, caché si no hay red
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{ const cp=res.clone(); caches.open(VERSION).then(c=>c.put('alerts.json',cp)); return res; })
      .catch(()=>caches.match('alerts.json')));
    return;
  }
  if(r.mode==='navigate'){
    if(!/\/(index\.html)?$/.test(u.pathname)) return;
    e.respondWith(caches.open(VERSION).then(c=>c.match('index.html')).then(hit=>hit||fetch(r)));
    return;
  }
  if(/\/admin\.html/.test(r.referrer)){ e.respondWith(fetch(r,{cache:'no-cache'})); return; }
  e.respondWith(caches.open(VERSION).then(c=>c.match(r,{ignoreSearch:true})).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok){ const cp=res.clone(); caches.open(VERSION).then(c=>c.put(r,cp)); } return res; })));
});

/* ---------- fila ---------- */
function db(){ return new Promise((res,rej)=>{ const r=indexedDB.open('sospy',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});
  r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
function all(d){ return new Promise((res,rej)=>{ const q=d.transaction('queue').objectStore('queue').getAll();
  q.onsuccess=()=>res(q.result||[]); q.onerror=()=>rej(q.error); }); }
function del(d,id){ return new Promise((res,rej)=>{ const t=d.transaction('queue','readwrite');
  t.objectStore('queue').delete(id); t.oncomplete=res; t.onerror=()=>rej(t.error); }); }
async function flush(){
  /* El envío necesita la sesión, que vive en la página (localStorage). Si hay una
     abierta, le pedimos que vacíe la fila; si no, se vacía sola al abrir la app. */
  const d=await db(), cs=await self.clients.matchAll({includeUncontrolled:true});
  if(!(await all(d)).length) return;
  if(!cs.length) throw new Error('sin cliente');          // reintenta el Background Sync
  cs.forEach(c=>c.postMessage({type:'flush'}));
}
self.addEventListener('sync',e=>{ if(e.tag==='sospy-sync') e.waitUntil(flush()); });

/* ---------- push ---------- */
self.addEventListener('push',e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(_){ d={body:e.data&&e.data.text()}; }
  if(Array.isArray(d.ids)) e.waitUntil(seenGet().then(s=>seenSet(s.concat(d.ids))));   // que la revisión propia no lo repita
  e.waitUntil(self.registration.showNotification(d.title||'Rescate Paraguay · Aviso',{
    body:d.body||'Hay un aviso nuevo en tu zona.', icon:'icons/icon-192.png', badge:'icons/icon-192.png', tag:d.tag||'sospy', renotify:!!d.tag,
    data:{url:/^#[a-z]+$/.test(d.url||'')?d.url:'#alertas'} }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const u='./'+((e.notification.data||{}).url||'#alertas');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const c=cs.find(x=>'focus' in x); if(c){ return c.focus().then(()=>c.navigate(u)).catch(()=>self.clients.openWindow(u)); }
    return self.clients.openWindow(u); }));
});

/* ---------- avisos de la DMH en segundo plano (Periodic Background Sync) ---------- */
const META='rescatepy-meta';
async function seenGet(){ const r=await (await caches.open(META)).match('seen'); return r?r.json():[]; }
async function seenSet(ids){ await (await caches.open(META)).put('seen',new Response(JSON.stringify(ids.slice(-300)))); }
async function zonaGet(){ const r=await (await caches.open(META)).match('zona'); return r?r.text():''; }   // departamento de este teléfono, si se sabe
async function checkAlerts(){
  const res=await self.DATOS('alerts.json'); if(!res.ok) return;
  const list=await res.json(); if(!Array.isArray(list)||!list.length) return;
  const seen=await seenGet(), zona=await zonaGet(), nuevas=list.filter(a=>a.id&&!seen.includes(a.id));
  if(!nuevas.length) return;
  await seenSet(seen.concat(nuevas.map(a=>a.id)));
  const fresh=zona?nuevas.filter(a=>a.region===zona):nuevas; if(!fresh.length) return;
  if(Notification.permission!=='granted') return;
  const regs=[...new Set(fresh.map(a=>a.region))], t={inundacion:'Inundación',lluvia:'Lluvia intensa',viento:'Viento fuerte',tormenta:'Tormenta'}[fresh[0].hazard]||'Aviso';
  await self.registration.showNotification(`${t} · ${regs.length>2?regs.length+' departamentos':regs.join(' y ')}`,
    {body:fresh[0].texto||'', tag:'dmh-'+(fresh[0].desde||''), icon:'icons/icon-192.png', badge:'icons/icon-192.png'});
}
self.addEventListener('periodicsync',e=>{ if(e.tag==='rescatepy-alerts') e.waitUntil(checkAlerts()); });
self.addEventListener('message',e=>{ if(e.data&&e.data.type==='seen') e.waitUntil(Promise.all([seenGet().then(s=>seenSet(s.concat(e.data.ids||[]))),
  'zona' in e.data?caches.open(META).then(c=>c.put('zona',new Response(String(e.data.zona||'')))):0])); });
