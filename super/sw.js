const C="super-v20";
const SHELL=["./","./index.html","./vendor/supabase.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png",
"./fonts/fredoka-latin-500-normal.woff2","./fonts/fredoka-latin-600-normal.woff2","./fonts/fredoka-latin-700-normal.woff2",
"./fonts/plus-jakarta-sans-latin-400-normal.woff2","./fonts/plus-jakarta-sans-latin-500-normal.woff2","./fonts/plus-jakarta-sans-latin-600-normal.woff2","./fonts/plus-jakarta-sans-latin-700-normal.woff2","./fonts/plus-jakarta-sans-latin-800-normal.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("super-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const conTiempo=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("lento")),ms))]);
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin!==self.location.origin||u.pathname.endsWith("version.txt"))return;
  if(r.mode==="navigate"){ // la página: internet primero (máx 3.5 s), si no, la guardada
    e.respondWith(conTiempo(fetch(r),3500).then(res=>{const c=res.clone();caches.open(C).then(x=>x.put("./index.html",c));return res})
      .catch(()=>caches.match("./index.html").then(m=>m||caches.match("./"))));return}
  // archivos: lo guardado al instante y se actualiza por detrás
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{const f=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res}).catch(()=>m);return m||f}));
});
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){d={title:"Súper",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"Súper",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"super",renotify:true,data:{go:d.go||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data&&e.notification.data.go)||"./";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.includes("/super/")&&"focus" in c){c.postMessage({go:"refresh"});return c.focus()}}return self.clients.openWindow(go)}))});
