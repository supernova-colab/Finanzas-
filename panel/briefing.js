/* ===== Briefing del día · la Colmena te recibe con clima, redes, agenda y pendientes ===== */
(function(){
const G=()=>(typeof S!=='undefined'?S:{});
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
const fmt=n=>n==null?'–':n>=1e4?Math.round(n/1e3)+' mil':n>=1e3?(n/1e3).toFixed(1)+' mil':String(n);
const num=n=>Number(n||0).toLocaleString('es-MX');
const TEOCELO={lat:19.3858,lon:-96.9733,ciudad:'Teocelo'};
const CLIMA={0:'despejado',1:'casi despejado',2:'medio nublado',3:'nublado',45:'con niebla',48:'con niebla',51:'con llovizna',53:'con llovizna',55:'con llovizna',61:'con lluvia ligera',63:'con lluvia',65:'con lluvia fuerte',66:'con lluvia helada',67:'con lluvia helada',71:'con nieve',73:'con nieve',75:'con nieve',80:'con chubascos',81:'con chubascos',82:'con chubascos fuertes',95:'con tormenta',96:'con tormenta',99:'con tormenta'};
const ICON=c=>c<=1?'☀️':c<=2?'⛅':c<=3?'☁️':c<50?'🌫️':c<70?'🌧️':c<80?'❄️':c<90?'🌦️':'⛈️';

function ubicacion(){
  return new Promise(res=>{
    let guard=null; try{ guard=JSON.parse(localStorage.getItem('colmenaUbic')||'null') }catch(_){}
    if(!navigator.geolocation){ res(guard||TEOCELO); return }
    let listo=false; const fin=v=>{ if(!listo){ listo=true; res(v) } };
    setTimeout(()=>fin(guard||TEOCELO),7000);
    navigator.geolocation.getCurrentPosition(async p=>{
      const u={lat:+p.coords.latitude.toFixed(4),lon:+p.coords.longitude.toFixed(4),ciudad:guard?.ciudad||''};
      try{ const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${u.lat}&longitude=${u.lon}&localityLanguage=es`); const d=await r.json(); u.ciudad=d.city||d.locality||d.principalSubdivision||u.ciudad }catch(_){}
      if(!u.ciudad) u.ciudad='donde estás';
      try{ localStorage.setItem('colmenaUbic',JSON.stringify(u)) }catch(_){}
      fin(u);
    },()=>fin(guard||TEOCELO),{enableHighAccuracy:false,timeout:6000,maximumAge:30*60*1000});
  });
}
async function clima(u){
  try{ const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${u.lat}&longitude=${u.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`);
    const d=await r.json(); return {t:Math.round(d.current.temperature_2m),code:d.current.weather_code,max:Math.round(d.daily.temperature_2m_max[0]),min:Math.round(d.daily.temperature_2m_min[0]),lluvia:d.daily.precipitation_probability_max[0]??0} }catch(_){ return null }
}

function datos(){
  const s=G(), hoy=iso(new Date()), ayer=iso(new Date(Date.now()-864e5));
  const R=s.redes||[]; const red=k=>({hoy:R.find(x=>x.red===k&&x.dia===hoy)?.vistas||0,ayer:R.find(x=>x.red===k&&x.dia===ayer)?.vistas||0});
  const ig=red('instagram'),tt=red('tiktok'),fb=red('facebook');
  const posts=s.posts||[]; const top=posts.slice().sort((a,b)=>(b.vistas||0)-(a.vistas||0))[0];
  const pend=s.pend||[]; const interesados=(s.pros||[]).filter(p=>p.estado==='interesado');
  return {ig,tt,fb,top,pend,interesados,ventas:(s.pros||[]).filter(p=>p.estado==='cerrado').length};
}

function guion(u,c){
  const s=G(), d=datos(), ahora=new Date(), h=ahora.getHours();
  const sal=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
  const fecha=ahora.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',timeZone:'America/Mexico_City'});
  const F=[]; const T=[];
  F.push(`${sal}, ${s.nombre||'Roberto'}. Hoy es ${fecha}.`); T.push(null);
  if(c){ F.push(`En ${u.ciudad} está ${CLIMA[c.code]||'templado'}, ${c.t} grados ahora y una máxima de ${c.max}. ${c.lluvia>=40?`Hay ${c.lluvia} por ciento de probabilidad de lluvia, llévate paraguas.`:'No hará falta paraguas.'}`); T.push('clima') }
  const v24=d.ig.hoy+d.tt.hoy+d.fb.hoy+d.ig.ayer+d.tt.ayer+d.fb.ayer;
  F.push(v24?`Entre ayer y hoy tus videos sumaron ${num(v24)} vistas: Instagram ${num(d.ig.hoy+d.ig.ayer)}, TikTok ${num(d.tt.hoy+d.tt.ayer)} y Facebook ${num(d.fb.hoy+d.fb.ayer)}.${d.top?` El que más jala sigue siendo "${d.top.titulo}", con ${num(d.top.vistas)}.`:''}`:'Todavía no tengo vistas nuevas de tus redes; en la siguiente hora se actualizan.'); T.push('redes');
  const n=Math.floor((new Date(iso(ahora))-new Date('2026-12-14'))/864e5)+1, k=Math.floor((new Date(iso(ahora))-new Date('2026-12-16'))/864e5)+1;
  F.push(h<11?`Hoy sale el día ${n} de tu serie uno por ciento mejor: a las 11 en Instagram y a la 1 en TikTok y Facebook.`:h<13?`El día ${n} de tu serie ya salió en Instagram; a la 1 sale en TikTok y Facebook.`:`El día ${n} de tu serie ya está publicado en Instagram, y el día ${k} en TikTok y Facebook.`); T.push('serie');
  const ag=(window.rAgenda&&rAgenda())||''; F.push(ag||'Tu agenda de hoy está libre.'); T.push('agenda');
  if(d.pend.length){ const hoyR=d.pend.filter(a=>a.recordar===iso(ahora)); F.push(`Tienes ${d.pend.length} ${d.pend.length>1?'apps pendientes':'app pendiente'}: ${d.pend.map(a=>a.nombre).join(', ').replace(/, ([^,]*)$/,' y $1')}.${hoyR.length?` Hoy toca dar seguimiento a ${hoyR.map(a=>a.nombre).join(' y ')}.`:''}${d.interesados.length?` En ventas hay ${d.interesados.length} interesados esperando.`:''}`); T.push('pend') }
  const av=(window.AVn&&AVn())||''; if(av){ F.push(av.replace('Atención: ','Ojo: ')); T.push('avisos') }
  F.push('Todo listo para empezar.'); T.push(null);
  return {F,T};
}

const css=document.createElement('style'); css.textContent=`
#brf{position:fixed;inset:0;z-index:130;background:radial-gradient(900px 600px at 50% 40%,rgba(255,106,26,.16),transparent 60%),#030103;color:#F2F0EA;font-family:Inter,system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;opacity:0;transition:opacity .6s}
#brf.on{opacity:1}
#brf .grid{position:absolute;inset:-60px;background-image:linear-gradient(rgba(255,138,42,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,138,42,.06) 1px,transparent 1px);background-size:60px 60px;mask-image:radial-gradient(ellipse at 50% 45%,#000 20%,transparent 70%);-webkit-mask-image:radial-gradient(ellipse at 50% 45%,#000 20%,transparent 70%);animation:brg 30s linear infinite}
@keyframes brg{to{transform:translate(60px,60px)}}
#brf .orb{position:relative;width:min(56vw,300px);aspect-ratio:1;flex:none}
#brf .orb i{position:absolute;border-radius:50%}
#brf .orb .a{inset:0;border:2px dashed rgba(255,179,107,.4);animation:brr 22s linear infinite}
#brf .orb .b{inset:9%;border:3px solid rgba(255,138,42,.55);border-left-color:transparent;border-right-color:transparent;animation:brr 6s linear infinite reverse}
#brf .orb .c{inset:20%;border:1px solid rgba(56,225,255,.35);animation:brr 12s linear infinite}
#brf .orb .d{inset:30%;background:radial-gradient(circle,#fff 0 8%,#ffd2a1 16%,#ff8a2a 34%,#ff5a00 52%,rgba(255,90,0,.2) 66%,transparent 72%);box-shadow:0 0 80px rgba(255,106,26,.7);animation:brp 2.4s ease-in-out infinite}
#brf.habla .orb .d{animation:brh .5s ease-in-out infinite alternate}
#brf .orb b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 clamp(13px,3.4vw,18px) ui-monospace,Menlo,monospace;letter-spacing:.32em;color:#fff;text-shadow:0 0 18px rgba(255,138,42,.9);padding-left:.32em}
@keyframes brr{to{transform:rotate(360deg)}}
@keyframes brp{50%{transform:scale(.94);opacity:.85}}
@keyframes brh{from{transform:scale(.9)}to{transform:scale(1.08)}}
#brf .tiles{position:absolute;inset:0;pointer-events:none}
#brf .tl{position:absolute;width:min(40vw,230px);padding:14px 16px;border:1px solid rgba(255,138,42,.35);background:rgba(14,8,6,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);opacity:0;transform:translateY(12px) scale(.97);transition:all .6s cubic-bezier(.2,.8,.2,1)}
#brf .tl.on{opacity:1;transform:none}
#brf .tl.act{border-color:#38E1FF;box-shadow:0 0 24px rgba(56,225,255,.25)}
#brf .tl small{display:block;font:700 10px ui-monospace,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#FFD2A1;margin-bottom:6px}
#brf .tl b{display:block;font:800 24px ui-monospace,Menlo,monospace;color:#fff;letter-spacing:-.02em}
#brf .tl p{margin:4px 0 0;color:#BDB9B0;font-size:12px;line-height:1.35}
#brf .t1{left:4%;top:9%}#brf .t2{right:4%;top:9%}#brf .t3{left:4%;bottom:24%}#brf .t4{right:4%;bottom:24%}#brf .t5{left:50%;top:9%;transform:translate(-50%,12px)}#brf .t5.on{transform:translate(-50%,0)}
@media(max-width:600px){#brf .t5{display:none}#brf .t1,#brf .t2{top:6%}#brf .t3,#brf .t4{bottom:22%}#brf .tl{width:43vw;padding:11px 12px}#brf .tl b{font-size:19px}}
#brf .brsub{position:absolute;left:6%;right:6%;bottom:7%;text-align:center;font:600 clamp(16px,4.2vw,22px)/1.4 Inter,system-ui;color:#fff;text-shadow:0 2px 18px #000;min-height:3em}
#brf .brsub span{background:linear-gradient(transparent 62%,rgba(255,106,26,.35) 62%)}
#brf .x{position:absolute;top:calc(14px + env(safe-area-inset-top));right:16px;z-index:2;background:rgba(255,255,255,.06);border:1px solid #2b221c;color:#CFCCC4;border-radius:999px;padding:8px 14px;font:600 13px Inter,system-ui}
`; document.head.appendChild(css);

window.colmenaBriefing=async function(){
  const w=document.createElement('div'); w.id='brf';
  w.innerHTML=`<div class="grid"></div><button class="x" id="brx">Saltar</button>
   <div class="orb"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><b>C·O·L·M·E·N·A</b></div>
   <div class="tiles"><div class="tl t1" data-k="clima"></div><div class="tl t2" data-k="redes"></div><div class="tl t5" data-k="serie"></div><div class="tl t3" data-k="agenda"></div><div class="tl t4" data-k="pend"></div></div>
   <div class="brsub" id="brs"><span>Conectando…</span></div>`;
  document.body.appendChild(w); requestAnimationFrame(()=>w.classList.add('on'));
  let cancel=false; const cerrar=()=>{ cancel=true; try{speechSynthesis.cancel()}catch(_){} try{const a=document.querySelector('audio');}catch(_){} w.classList.remove('on'); setTimeout(()=>w.remove(),600) };
  w.querySelector('#brx').onclick=()=>{ cerrar(); try{ window.colmenaPararAudio&&colmenaPararAudio() }catch(_){} };
  try{ window.agendaCargar&&await agendaCargar() }catch(_){}
  const u=await ubicacion(); const c=await clima(u); const d=datos();
  const tile=(k,html)=>{ const t=w.querySelector(`[data-k="${k}"]`); if(t) t.innerHTML=html };
  tile('clima',c?`<small>${e(u.ciudad)}</small><b>${ICON(c.code)} ${c.t}°</b><p>${CLIMA[c.code]||''} · máx ${c.max}° · mín ${c.min}°${c.lluvia>=40?` · 🌂 ${c.lluvia}%`:''}</p>`:`<small>${e(u.ciudad)}</small><b>—</b><p>Sin datos del clima</p>`);
  tile('redes',`<small>Redes · ayer y hoy</small><b>${fmt(d.ig.hoy+d.tt.hoy+d.fb.hoy+d.ig.ayer+d.tt.ayer+d.fb.ayer)}</b><p>IG ${fmt(d.ig.hoy+d.ig.ayer)} · TT ${fmt(d.tt.hoy+d.tt.ayer)} · FB ${fmt(d.fb.hoy+d.fb.ayer)}</p>`);
  const n=Math.floor((new Date(iso(new Date()))-new Date('2026-12-14'))/864e5)+1;
  tile('serie',`<small>Serie 1% mejor</small><b>Día ${n}</b><p>IG 11:00 · TikTok y FB 13:00</p>`);
  const agHoy=((window.rAgenda&&rAgenda())||'').replace(/^Hoy (no )?tienes[^:]*:?/,'').split(/\. Mañana/)[0];
  tile('agenda',`<small>Agenda de hoy</small><b>${/no tienes/.test((window.rAgenda&&rAgenda())||'no tienes')?'Libre':'📅'}</b><p>${e(agHoy.trim()||'Nada agendado')}</p>`);
  tile('pend',`<small>Pendientes</small><b>${d.pend.length} apps</b><p>${e(d.pend.map(a=>a.nombre).join(' · ')||'Ninguna')}${d.interesados.length?` · 🔥 ${d.interesados.length} interesados`:''}</p>`);
  const {F,T}=guion(u,c); const sub=w.querySelector('#brs'); const vistos=new Set();
  if(cancel) return;
  w.classList.add('habla');
  await colmenaHablarFrases(F,i=>{
    if(cancel) return;
    if(i<0){ w.classList.remove('habla'); return }
    sub.innerHTML='<span></span>'; const sp=sub.querySelector('span');
    w.querySelectorAll('.tl').forEach(t=>t.classList.remove('act'));
    const k=T[i]; if(k){ const t=w.querySelector(`[data-k="${k}"]`); if(t){ t.classList.add('on','act'); vistos.add(k) } }
    if(i===F.length-1) w.querySelectorAll('.tl').forEach(t=>t.classList.add('on'));
    return sp;
  });
  if(!cancel) setTimeout(cerrar,1800);
};
})();
