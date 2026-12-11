const C="super-v10";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("super-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin)||e.request.url.includes("version.txt"))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){d={title:"Súper",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"Súper",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"super",renotify:true,data:{go:d.go||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data&&e.notification.data.go)||"./";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.includes("/super/")&&"focus" in c){c.postMessage({go:"refresh"});return c.focus()}}return self.clients.openWindow(go)}))});
