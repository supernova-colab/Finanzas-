/* ===== Avisos · todo lo que falle llega aquí: campana, lista y notificación al celular ===== */
(function(){
const VAPID='BKehAhIMUI-WU5ubu-TkNoTEUSjC8ThbGG3dj_Xz-YCR6q4X17tHI5SWktSFoXBZm1ooX1F7_G2gvAJ52EprVDM';
const FN='https://npryoickunxvtdlkoswu.supabase.co/functions/v1/panel-avisos';
const esIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64=s=>{const p='='.repeat((4-s.length%4)%4);const r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cli=()=>typeof sb!=='undefined'?sb:null;
let AV=[], swReg=null;

if(pushOK()) navigator.serviceWorker.register('sw.js').then(r=>swReg=r).catch(()=>{});
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',m=>{ if(m.data?.go==='avisos'){ cargar().then(abrir) } });

const css=document.createElement('style'); css.textContent=`
#av-bell{position:relative;flex:none;background:none;border:0;color:#FFD2A1;font:700 15px system-ui;padding:4px 6px;cursor:pointer}
#av-bell b{position:absolute;top:-3px;right:-6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#F87171;color:#fff;font:800 10px/16px system-ui;box-shadow:0 0 10px #F87171;animation:avp 1.4s infinite}
@keyframes avp{50%{box-shadow:0 0 2px #F87171}}
#av{position:fixed;inset:0;z-index:90;background:rgba(4,2,5,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;align-items:flex-end;justify-content:center}
#av.on{display:flex}
#av .hj{width:100%;max-width:640px;max-height:86vh;overflow:auto;background:linear-gradient(160deg,#1a100b,#090606);border:1px solid rgba(255,138,42,.4);border-bottom:0;border-radius:22px 22px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom));color:#F2F0EA;font-family:Inter,system-ui}
@media(min-width:700px){#av{align-items:center}#av .hj{border-radius:12px;border-bottom:1px solid rgba(255,138,42,.4)}}
#av h3{margin:0 0 4px;font:800 22px Inter,system-ui;letter-spacing:-.02em}
#av .avsub{margin:0 0 16px;color:#9A958C;font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase}
.avi{display:flex;gap:12px;padding:14px;margin:0 0 10px;border-radius:6px;background:rgba(255,255,255,.03);border:1px solid #2b221c}
.avi.n{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.07)}
.avi.n.a{border-color:rgba(251,191,36,.5);background:rgba(251,191,36,.06)}
.avi .ic{font-size:18px;line-height:1.3}
.avi .tx{flex:1;min-width:0}
.avi .tx b{display:block;font:700 14.5px/1.35 Inter,system-ui}
.avi .tx p{margin:4px 0 0;color:#A6A39B;font-size:12.5px;line-height:1.4;word-break:break-word}
.avi .tx small{display:block;margin-top:6px;color:#8E897F;font:600 10.5px ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase}
.avb{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.avb button{flex:1;min-width:140px;border:0;border-radius:6px;padding:13px;font:700 14px Inter,system-ui;color:#fff;background:linear-gradient(120deg,#ff3d00,#ff8a00)}
.avb button.g{background:rgba(255,255,255,.06);border:1px solid #2b221c;color:#CFCCC4}
.avban{display:flex;align-items:center;gap:12px;margin:18px 0 0;padding:14px 16px;border-radius:6px;border:1px solid rgba(248,113,113,.55);background:linear-gradient(120deg,rgba(248,113,113,.16),rgba(9,6,6,.9));cursor:pointer}
.avban .ic{font-size:20px}
.avban div{flex:1;min-width:0}
.avban b{display:block;font:800 14px Inter,system-ui;color:#fff}
.avban span{display:block;margin-top:2px;color:#E6B4B4;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.avban i{font-style:normal;color:#FFD2A1;font:700 12px ui-monospace,Menlo,monospace}
.avvacio{padding:26px 10px;text-align:center;color:#9A958C}
`; document.head.appendChild(css);

const hace=t=>{const m=Math.round((Date.now()-new Date(t))/6e4); return m<1?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:new Date(t).toLocaleDateString('es-MX',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})};
const nuevos=()=>AV.filter(a=>!a.visto);

async function cargar(){
  const c=cli(); if(!c) return;
  try{ const {data,error}=await c.from('panel_avisos').select('*').gte('creado',new Date(Date.now()-14*864e5).toISOString()).order('creado',{ascending:false}).limit(60); if(!error) AV=data||[] }catch(_){}
  pintar();
}
function pintar(){
  const top=document.getElementById('hud-top');
  if(top && !document.getElementById('av-bell')){ const b=document.createElement('button'); b.id='av-bell'; b.setAttribute('aria-label','Avisos'); b.onclick=abrir; top.insertBefore(b, top.querySelector('.clk')); }
  const b=document.getElementById('av-bell'); if(b){ const n=nuevos().length; b.innerHTML='🔔'+(n?`<b>${n}</b>`:''); }
  const ban=document.getElementById('av-ban'); if(ban) ban.outerHTML=window.secAvisos();
}
window.secAvisos=function(){
  const n=nuevos(); if(!n.length) return '<div id="av-ban"></div>';
  const err=n.filter(a=>a.nivel==='error').length;
  return `<div id="av-ban" class="avban" onclick="window.abrirAvisos()"><span class="ic">${err?'🔴':'⚠️'}</span><div><b>${n.length} ${n.length>1?'avisos nuevos':'aviso nuevo'}${err?` · ${err} ${err>1?'errores':'error'}`:''}</b><span>${e(n[0].origen)}: ${e(n[0].titulo)}</span></div><i>VER ›</i></div>`;
};
window.rAvisos=function(){ const n=nuevos(); if(!n.length) return 'No hay errores nuevos.'; return `Tienes ${n.length} ${n.length>1?'avisos nuevos':'aviso nuevo'}. El más reciente: ${n[0].origen}, ${n[0].titulo}.` };
window.abrirAvisos=()=>abrir();
window.avisosCargar=()=>cargar();
window.AVn=()=>{ const n=nuevos(); return n.length?`Atención: ${n.length} ${n.length>1?'avisos nuevos':'aviso nuevo'}. ${n[0].origen}: ${n[0].titulo}.`:'' };

function abrir(){
  let d=document.getElementById('av'); if(!d){ d=document.createElement('div'); d.id='av'; d.onclick=ev=>{ if(ev.target===d) cerrar() }; document.body.appendChild(d); }
  const n=nuevos().length;
  d.innerHTML=`<div class="hj"><h3>🔔 Avisos</h3><p class="avsub">Todo lo que falle te llega aquí · últimos 14 días</p>
   <div id="av-push"></div>
   ${AV.length?AV.map(a=>`<div class="avi ${a.visto?'':'n'} ${a.nivel==='aviso'?'a':''}"><span class="ic">${a.nivel==='error'?'🔴':a.nivel==='aviso'?'⚠️':'✅'}</span><div class="tx"><b>${e(a.titulo)}</b>${a.detalle?`<p>${e(a.detalle)}</p>`:''}<small>${e(a.origen)} · ${hace(a.creado)}${a.visto?' · visto':''}</small></div></div>`).join(''):'<div class="avvacio">Sin avisos. Todo en orden. ✅</div>'}
   <div class="avb">${n?'<button id="av-ok">Ya los vi ✓</button>':''}<button class="g" id="av-x">Cerrar</button></div></div>`;
  d.classList.add('on');
  d.querySelector('#av-x').onclick=cerrar;
  const ok=d.querySelector('#av-ok'); if(ok) ok.onclick=async()=>{ ok.textContent='…'; const ids=nuevos().map(a=>a.id); try{ await cli().from('panel_avisos').update({visto:true}).in('id',ids) }catch(_){} AV.forEach(a=>{ if(ids.includes(a.id)) a.visto=true }); pintar(); abrir(); };
  cajaPush();
}
function cerrar(){ const d=document.getElementById('av'); if(d) d.classList.remove('on'); if(location.hash==='#avisos') history.replaceState(null,'',location.pathname+location.search) }

async function miSub(){ if(!pushOK()) return null; const r=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),4000))]); return r?r.pushManager.getSubscription():null }
async function cajaPush(){
  const box=document.getElementById('av-push'); if(!box) return;
  const sub=await miSub().catch(()=>null);
  if(sub && Notification.permission==='granted'){ box.innerHTML=''; return }
  if(esIOS && !instalada()){
    box.innerHTML=`<div class="avi a n"><span class="ic">📲</span><div class="tx"><b>Para que te lleguen como notificación</b><p>En iPhone y iPad solo funciona con el Panel en tu pantalla de inicio: ábrelo en Safari, toca Compartir ⬆️, elige “Agregar a inicio”, ábrelo desde el ícono y vuelve a tocar la 🔔.</p></div></div>`; return }
  if(!pushOK()){ box.innerHTML=''; return }
  box.innerHTML=`<div class="avi a n"><span class="ic">📲</span><div class="tx"><b>Recibe los avisos como notificación</b><p>Si algo falla, te llega al ${esIOS?'iPhone o iPad':'celular'} aunque no tengas el Panel abierto.</p><div class="avb"><button id="av-act">Activar notificaciones</button></div></div></div>`;
  box.querySelector('#av-act').onclick=activar;
}
async function activar(){
  const bt=document.getElementById('av-act'); if(bt) bt.textContent='Activando…';
  try{
    const p=await Notification.requestPermission(); if(p!=='granted'){ if(bt) bt.textContent='No diste permiso'; return }
    const r=await navigator.serviceWorker.ready; let sub=await r.pushManager.getSubscription();
    if(!sub) sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
    const j=sub.toJSON();
    const {error}=await cli().from('panel_push').upsert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,aparato:esIOS?(/ipad/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&!/iphone/i.test(navigator.userAgent)?'iPad':'iPhone'):'Otro'});
    if(error) throw error;
    await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion:'prueba',endpoint:j.endpoint})}).catch(()=>{});
    const box=document.getElementById('av-push'); if(box) box.innerHTML='<div class="avi"><span class="ic">✅</span><div class="tx"><b>Notificaciones activadas</b><p>Te mandé una de prueba.</p></div></div>';
  }catch(err){ if(bt) bt.textContent='No se pudo: '+(err.message||err); try{ window.reportar&&reportar('Avisos: '+(err.message||err),'push') }catch(_){} }
}

function iniciar(){
  const espera=setInterval(()=>{ if(cli() && document.getElementById('hud-top')){ clearInterval(espera); cargar().then(()=>{ if(location.hash==='#avisos') abrir() }); setInterval(cargar,60000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) cargar() }) } },500);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',iniciar); else iniciar();
})();
