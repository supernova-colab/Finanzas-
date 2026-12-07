const C="mf-v1";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){d={title:"Mis finanzas",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"Mis finanzas",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"mf",data:{go:d.go||""}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data&&e.notification.data.go)||"";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus" in c){c.postMessage({go});return c.focus()}}return self.clients.openWindow("./"+(go?"#"+go:""))}))});
