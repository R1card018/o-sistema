const C='sistema-v18';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const same=new URL(e.request.url).origin===location.origin;
  e.respondWith(fetch(e.request,same?{cache:'no-cache'}:{}).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});

/* ---------- notificações ---------- */
function status(){return new Promise(res=>{try{const r=indexedDB.open('sistema');
  r.onsuccess=()=>{const d=r.result;if(!d.objectStoreNames.contains('meta')){res(null);return}
    const q=d.transaction('meta').objectStore('meta').get('status');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)};
  r.onerror=()=>res(null)}catch(e){res(null)}})}
function today(){const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Recife'}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
self.addEventListener('push',e=>{
  let slot='teste';try{slot=e.data.json().slot||slot}catch(x){}
  e.waitUntil(status().then(s=>{
    const done=s&&s.day===today()&&s.claimed, nome=s&&s.name?s.name:'Jogador';
    const fis=s&&(!s.lastFis||Date.now()-s.lastFis>=7*864e5);
    let t='[ SISTEMA ]',b;
    if(slot==='manha')b=done?`Missão diária já concluída. Bom trabalho, ${nome}.`:`A missão diária foi liberada, ${nome}. Prepare-se para se tornar forte.`;
    else if(slot==='tarde')b=done?'Missão de hoje concluída. Cuide das suas outras missões.':'A missão diária ainda não foi concluída. Faltam 6 horas.';
    else if(slot==='noite'){if(done)b='Dia concluído. Descanse, Jogador.';else{t='[ ALERTA ]';b='Faltam 3 horas para a penalidade. Complete a missão diária.'}}
    else b='Notificações funcionando. O Sistema vai te lembrar das missões.';
    if(fis&&slot!=='teste')b+='\nAtualização de físico pendente.';
    return self.registration.showNotification(t,{body:b,icon:'icon-192.png',badge:'icon-192.png',tag:'sistema-'+slot,data:{url:'./'}});
  }));
});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
