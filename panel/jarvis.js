/* ===== C·O·L·M·E·N·A · asistente de voz del Panel Supernova ===== */
(function(){
const VOZ = 'jarvis/';            // saludos con voz real (ElevenLabs · Antonio López)
const hoyKey = () => new Date().toLocaleDateString('es-MX');
const $j = s => document.querySelector(s);
const G = () => (typeof S!=='undefined'? S : {});
let rec = null, hablando = false, vozTTS = null;
const CONFV=()=>{ try{ return Object.assign({rate:.9,pitch:1,grabada:false,ia:true,vozIA:'Charon'},JSON.parse(localStorage.getItem('colmenaVoz')||'{}')) }catch(e){ return {rate:.9,pitch:1,grabada:false,ia:true,vozIA:'Charon'} } };
const guardarV=c=>{ try{ localStorage.setItem('colmenaVoz',JSON.stringify(c)) }catch(e){} };

const css = `
#jv-orb{position:fixed;right:18px;bottom:calc(104px + env(safe-area-inset-bottom));z-index:60;width:64px;height:64px;border-radius:50%;border:0;padding:0;cursor:pointer;background:radial-gradient(circle,#fff 0 9%,#ffd2a1 14%,#ff8a2a 30%,#ff5a00 46%,rgba(255,90,0,.15) 62%,transparent 70%);box-shadow:0 0 0 2px rgba(255,179,107,.55),0 0 30px rgba(255,106,26,.75),inset 0 0 18px rgba(255,255,255,.4);animation:jvp 2.6s ease-in-out infinite}
#jv-orb:after{content:"";position:absolute;inset:7px;border-radius:50%;border:2px dashed rgba(255,230,200,.55);animation:jvr 9s linear infinite}
@keyframes jvp{50%{box-shadow:0 0 0 2px rgba(255,179,107,.7),0 0 46px rgba(255,106,26,.95),inset 0 0 18px rgba(255,255,255,.5)}}
@keyframes jvr{to{transform:rotate(360deg)}}
#jv{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;background:radial-gradient(700px 600px at 50% 18%,rgba(255,106,26,.20),transparent 65%),rgba(7,3,4,.97);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);padding:calc(env(safe-area-inset-top) + 18px) 20px calc(env(safe-area-inset-bottom) + 18px)}
#jv.on{display:flex;animation:jvin .35s ease both}@keyframes jvin{from{opacity:0;transform:scale(1.03)}}
#jv .top{display:flex;align-items:center;justify-content:space-between;max-width:760px;width:100%;margin:0 auto}
#jv .tt{font:800 15px/1 Inter,system-ui;letter-spacing:.34em;color:#FFB36B}
#jv .x{background:rgba(255,255,255,.06);border:1px solid #2b221c;color:#CFCCC4;border-radius:14px;padding:10px 14px;font:600 14px system-ui}
#jv .core{position:relative;width:210px;height:210px;margin:26px auto 10px;flex:none}
#jv .core i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,179,107,.35)}
#jv .core i:nth-child(1){inset:0;border-style:dashed;animation:jvr 14s linear infinite}
#jv .core i:nth-child(2){inset:22px;border-color:rgba(255,138,42,.55);border-width:3px;border-left-color:transparent;border-right-color:transparent;animation:jvr 5s linear infinite reverse}
#jv .core i:nth-child(3){inset:48px;border:0;background:radial-gradient(circle,#fff 0 12%,#ffd2a1 20%,#ff8a2a 40%,#ff5a00 58%,transparent 72%);box-shadow:0 0 60px rgba(255,106,26,.8);transition:transform .12s}
#jv.habla .core i:nth-child(3){animation:jvh .5s ease-in-out infinite alternate}
#jv.oye .core i:nth-child(2){border-color:#4ADE80;border-left-color:transparent;border-right-color:transparent}
@keyframes jvh{from{transform:scale(.92)}to{transform:scale(1.08)}}
#jv .est{text-align:center;color:#A6A39B;font:600 14px system-ui;letter-spacing:.04em;min-height:20px}
#jv .log{flex:1;overflow:auto;max-width:760px;width:100%;margin:16px auto 14px;display:flex;flex-direction:column;gap:12px;padding:4px 2px}
#jv .b{max-width:86%;padding:14px 18px;border-radius:22px;font:500 16px/1.45 Inter,system-ui;white-space:pre-line}
#jv .b.j{align-self:flex-start;background:#17100c;border:1px solid #2b221c;color:#F2F0EA;border-top-left-radius:8px}
#jv .b.y{align-self:flex-end;background:linear-gradient(120deg,#ff3d00,#ff8a00);color:#fff;border-top-right-radius:8px}
#jv .bar{display:flex;gap:10px;max-width:760px;width:100%;margin:0 auto;align-items:center}
#jv .bar input{flex:1;min-width:0;background:#0e0a08;border:1px solid #2b221c;color:#F2F0EA;border-radius:18px;padding:16px 18px;font:500 16px system-ui}
#jv .mic{flex:none;width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(120deg,#ff3d00,#ff8a00);color:#fff;font-size:24px;box-shadow:0 8px 26px rgba(255,106,26,.45)}
#jv.oye .mic{background:#4ADE80;animation:jvp 1s infinite}
#jvv{position:fixed;inset:0;z-index:120;background:rgba(4,2,5,.75);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;align-items:flex-end;justify-content:center}#jvv.on{display:flex}@media(min-width:700px){#jvv{align-items:center}}
#jvv .hj{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:linear-gradient(160deg,#1a100b,#090606);border:1px solid rgba(255,138,42,.4);border-radius:18px 18px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom));color:#F2F0EA;font-family:Inter,system-ui}@media(min-width:700px){#jvv .hj{border-radius:10px}}
#jvv h3{margin:0 0 4px;font:800 22px Inter,system-ui}#jvv p{color:#A6A39B;font-size:13.5px;line-height:1.45;margin:0 0 12px}
#jvv .vl{display:grid;gap:8px;margin-bottom:16px}#jvv .vg2{grid-template-columns:1fr 1fr}#jvv .vg2 .vv{padding:10px 12px}#jvv .vv{text-align:left;padding:12px 14px;border-radius:6px;border:1px solid #2b221c;background:rgba(255,255,255,.04);color:#F2F0EA}#jvv .vv.on{border-color:#FF8A2A;background:rgba(255,106,26,.14);box-shadow:0 0 14px rgba(255,106,26,.25)}#jvv .vv b{display:block;font:700 15px Inter,system-ui}#jvv .vv small{color:#9A958C;font-size:12px}
#jvv label{display:flex;justify-content:space-between;margin:12px 0 6px;color:#CFCCC4;font:600 13px Inter,system-ui}#jvv label span{color:#FFD2A1}#jvv input[type=range]{width:100%;accent-color:#FF8A2A}
#jvv .sw{justify-content:flex-start;gap:10px;align-items:center;margin-top:16px}#jvv .tip{margin-top:14px;padding:12px;border-radius:6px;border:1px dashed rgba(56,225,255,.4);color:#BFE4EC}
#jvv .bt button{width:100%;margin-top:14px;border:0;border-radius:6px;padding:14px;font:700 15px Inter,system-ui;color:#fff;background:linear-gradient(120deg,#ff3d00,#ff8a00)}
#jv .b.vz:empty:before{content:'…';opacity:.5}#jv .b.vz:after{content:'▍';margin-left:2px;color:#FF8A2A;animation:jvcur .8s steps(1) infinite}@keyframes jvcur{50%{opacity:0}}
#jv .jvdots{display:inline-flex;gap:5px;padding:4px 2px}#jv .jvdots i{width:7px;height:7px;border-radius:50%;background:#FF8A2A;animation:jvd 1s infinite}#jv .jvdots i:nth-child(2){animation-delay:.15s}#jv .jvdots i:nth-child(3){animation-delay:.3s}@keyframes jvd{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
#jv .chips{display:flex;gap:8px;flex-wrap:wrap;max-width:760px;width:100%;margin:0 auto 12px}
#jv .chips button{background:rgba(255,255,255,.05);border:1px solid #2b221c;color:#CFCCC4;border-radius:999px;padding:9px 14px;font:600 13px system-ui}
#jv-wake{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;background:radial-gradient(600px 500px at 50% 45%,rgba(255,106,26,.25),transparent 65%),#070304;animation:jvin .5s ease both}
#jv-wake .core{position:relative;width:200px;height:200px}
#jv-wake p{margin:0;color:#CFCCC4;font:600 16px system-ui;letter-spacing:.06em}
#jv-wake b{font:800 30px/1 Inter,system-ui;letter-spacing:.3em;color:#FFB36B}
`;

function montar(){
  if ($j('#jv-orb')) return;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  const orb=document.createElement('button'); orb.id='jv-orb'; orb.setAttribute('aria-label','Hablar con la Colmena'); orb.onclick=()=>abrir(); document.body.appendChild(orb);
  const d=document.createElement('div'); d.id='jv';
  d.innerHTML=`<div class="top"><span class="tt">C·O·L·M·E·N·A</span><button class="x" id="jvvoz" style="margin-right:8px">🔊 Voz</button><button class="x" id="jvx">Cerrar</button></div>
  <div class="core"><i></i><i></i><i></i></div><div class="est" id="jvst">Toca el micrófono y háblame</div>
  <div class="log" id="jvlog"></div>
  <div class="chips"><button id="jvbrf" style="border-color:#FF8A2A;color:#FFD2A1">✨ Mi resumen del día</button>${['¿Cómo van mis apps?','¿Cómo van mis redes?','¿Qué tengo hoy?','¿Qué se sube hoy?','¿Qué hago hoy?','¿Cómo va la Academia?'].map(t=>`<button>${t}</button>`).join('')}</div>
  <div class="bar"><input id="jvin" placeholder="Escríbele o dicta a la Colmena…" enterkeyhint="send"><button class="mic" id="jvmic" aria-label="Hablar">🎙️</button></div>`;
  document.body.appendChild(d);
  $j('#jvx').onclick=cerrar; $j('#jvvoz').onclick=()=>{desbloquear();hojaVoz()};
  $j('#jvmic').onclick=escuchar;
  $j('#jvin').onkeydown=e=>{if(e.key==='Enter'){const t=e.target.value.trim();e.target.value='';if(t)preguntar(t)}};
  d.querySelectorAll('.chips button:not(#jvbrf)').forEach(b=>b.onclick=()=>preguntar(b.textContent));
  d.querySelector('#jvbrf').onclick=()=>{ desbloquear(); d.classList.remove('on'); window.colmenaBriefing&&colmenaBriefing() };
  revisarCerebro();
  if (speechSynthesis) { const pick=()=>{const v=speechSynthesis.getVoices();const c=CONFV();vozTTS=(c.name&&v.find(x=>x.name===c.name))||v.find(x=>/es[-_]MX/i.test(x.lang)&&/paulina|mónica|monica|juan/i.test(x.name))||v.find(x=>/es[-_]MX/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null}; pick(); speechSynthesis.onvoiceschanged=pick; window.colmenaPickVoz=pick; }
}

let cerebro=false, HIST=[];
async function revisarCerebro(){
  try{ const {data}=await sb.functions.invoke('colmena-chat',{body:{accion:'estado'}}); cerebro=!!data?.gemini }catch(e){ cerebro=false }
  const L=$j('#jvlog'); const old=$j('#jvkey'); if(old) old.remove();
  if(!cerebro && L){ const d=document.createElement('div'); d.id='jvkey'; d.className='b j';
    d.innerHTML='🧠 Para que la Colmena platique de lo que sea, conecta su cerebro (Gemini). Saca tu llave gratis en <b>aistudio.google.com</b> → “Get API key”, cópiala y pégala aquí (se guarda en tu caja fuerte, nadie la ve):<div style="display:flex;gap:8px;margin-top:10px"><input id="jvk" placeholder="Pega aquí tu llave" style="flex:1;min-width:0;background:#070304;border:1px solid #2b221c;color:#F2F0EA;border-radius:12px;padding:12px;font:500 14px system-ui"><button id="jvkb" style="background:linear-gradient(120deg,#ff3d00,#ff8a00);color:#fff;border:0;border-radius:12px;padding:0 14px;font:700 14px system-ui">Conectar</button></div>';
    L.prepend(d);
    $j('#jvkb').onclick=async()=>{ const v=$j('#jvk').value.trim(); if(!v) return; $j('#jvkb').textContent='…';
      const {error}=await sb.rpc('colmena_guardar_gemini',{p_llave:v});
      if(error){ $j('#jvkb').textContent='Conectar'; burbuja('j','No pude guardarla: '+error.message); return }
      await revisarCerebro(); const t=cerebro?'Listo. Cerebro conectado. Ahora pregúntame lo que quieras.':'La guardé, pero Gemini no respondió. Revisa que la llave esté completa.'; burbuja('j',t); decir(t) } }
}
function rPend(){ const P=G().pend||[]; if(!P.length) return 'No tienes apps pendientes.'; return `Tienes ${P.length} apps pendientes: `+P.map(a=>a.nombre+(a.nota?` (${a.nota})`:'')).join('; ')+'.' }
function contexto(){ return [(window.rAgenda?'Agenda: '+rAgenda():''), rPend(), (window.rAvisos?'Avisos: '+rAvisos():''), rApps(), (window.rRedes?'Redes: '+rRedes():''), rHoy(), rTareas(), rAcademia(), rPedidos(), rVentas()].join('\n') }
function abrir(){
 $j('#jv').classList.add('on'); desbloquear(); if(!$j('#jvlog').children.length) burbuja('j',`A sus órdenes, ${G().nombre||'Roberto'}. Pregúntame cómo van tus apps, qué se sube hoy, o pídeme algo y se lo paso al equipo.`) }
function cerrar(){ $j('#jv').classList.remove('on','oye','habla'); try{rec&&rec.stop()}catch(e){} try{speechSynthesis.cancel()}catch(e){} }
function burbuja(q,t){ const b=document.createElement('div'); b.className='b '+q; b.textContent=t; const L=$j('#jvlog'); L.appendChild(b); L.scrollTop=L.scrollHeight; return b }
// Escribe la respuesta AL MISMO TIEMPO que la dice
async function hablar(t){ const b=burbuja('j',''); b.classList.add('vz'); b.dataset.full=t; await decir(t,b); b.textContent=t; b.classList.remove('vz') }
function revelar(el,base,texto,frac){ if(!el) return; const n=Math.max(0,Math.min(texto.length,Math.round(texto.length*frac))); el.textContent=base+texto.slice(0,n); const L=$j('#jvlog'); if(L) L.scrollTop=L.scrollHeight }
function estado(t){ $j('#jvst').textContent=t }
const AUD=new Audio(); AUD.playsInline=true; AUD.setAttribute('playsinline','');
const SILENCIO='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function desbloquear(){ try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u);}catch(e){} try{ if(!AUD.dataset.ok){ AUD.src=SILENCIO; AUD.play().then(()=>{AUD.dataset.ok=1}).catch(()=>{}) } }catch(e){} }
const VOCES_IA=[['Charon','Hombre · grave y tranquilo'],['Algieba','Hombre · suave'],['Iapetus','Hombre · claro'],['Umbriel','Hombre · relajado'],['Orus','Hombre · firme'],['Sulafat','Mujer · cálida'],['Achernar','Mujer · suave'],['Kore','Mujer · firme'],['Aoede','Mujer · ligera']];
async function audioIA(texto,voz){
  const {data:{session}}=await sb.auth.getSession(); if(!session) throw new Error('sin sesión');
  const r=await fetch('https://npryoickunxvtdlkoswu.supabase.co/functions/v1/colmena-voz',{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable__DeaYDXCkodjQ7T-vLQf6Q_mgVk_8TV',Authorization:'Bearer '+session.access_token},body:JSON.stringify({texto,voz})});
  if(!r.ok) throw new Error('voz '+r.status); return URL.createObjectURL(await r.blob());
}
function trozos(t){ const p=t.replace(/\s+/g,' ').match(/[^.!?\n]+[.!?]*/g)||[t]; const out=[]; let a=''; for(const s of p){ if((a+s).length>380&&a){ out.push(a.trim()); a=s } else a+=s } if(a.trim()) out.push(a.trim()); return out }
function soltarMic(){ try{ if(MIC){ MIC.getTracks().forEach(t=>t.stop()); MIC=null } }catch(_){} try{ if(rec&&$j('#jv')&&$j('#jv').classList.contains('oye')) rec.abort() }catch(_){} }
function tocar(url,el,base,texto){ soltarMic(); return new Promise(res=>{ let raf=0; const paso=()=>{ if(AUD.duration&&isFinite(AUD.duration)) revelar(el,base||'',texto||'',AUD.currentTime/AUD.duration); raf=requestAnimationFrame(paso) }; const J=$j('#jv'); AUD.onplay=()=>{J&&J.classList.add('habla');estado('La Colmena está hablando…')}; AUD.onplaying=()=>{ cancelAnimationFrame(raf); paso() }; AUD.onended=AUD.onerror=()=>{ cancelAnimationFrame(raf); revelar(el,base||'',texto||'',1); J&&J.classList.remove('habla');estado('Toca el micrófono y háblame');URL.revokeObjectURL(url);res()}; AUD.volume=1; AUD.src=url; AUD.play().catch(()=>{ revelar(el,base||'',texto||'',1); res() }) }) }

function hojaVoz(re){
  if(!re&&!(speechSynthesis.getVoices()||[]).length){ setTimeout(()=>hojaVoz(1),600) }
  const vs=(speechSynthesis.getVoices()||[]).filter(v=>/^es/i.test(v.lang)).sort((a,b)=>(/MX/i.test(b.lang)-/MX/i.test(a.lang))||a.name.localeCompare(b.name));
  const c=CONFV(); let d=document.getElementById('jvv'); if(!d){ d=document.createElement('div'); d.id='jvv'; document.body.appendChild(d) }
  const muestra='Hola Roberto. Soy la Colmena. Así te voy a hablar de ahora en adelante.';
  d.innerHTML=`<div class="hj"><h3>🔊 Voz de la Colmena</h3><p>Tócala para escucharla. La que toques se queda.</p>
   <label class="sw"><input type="checkbox" id="via" ${c.ia?'checked':''}> Voz natural con IA (recomendada)</label>
   <div class="vl vg2" id="vlia" style="${c.ia?'':'display:none'}">${VOCES_IA.map(([n,dsc])=>`<button class="vv ${c.vozIA===n?'on':''}" data-ia="${n}"><b>${n}</b><small>${dsc}</small></button>`).join('')}</div>
   <p id="vdev" style="${c.ia?'margin-top:4px':''}">${c.ia?'Si no hay internet, usa la voz de tu aparato:':'Voces de tu aparato (funcionan sin internet):'}</p>
   <div class="vl">${vs.length?vs.map(v=>`<button class="vv ${vozTTS&&v.name===vozTTS.name?'on':''}" data-v="${v.name.replace(/"/g,'&quot;')}"><b>${v.name}</b><small>${v.lang.replace('_','-')}${/enhanced|premium|mejorad/i.test(v.name+v.voiceURI)?' · mejorada':''}</small></button>`).join(''):'<p>Tu aparato no tiene voces en español.</p>'}</div>
   <label>Velocidad (voz del aparato) <span id="vrv">${c.rate<.86?'muy calmada':c.rate<.96?'calmada':c.rate<1.06?'normal':'rápida'}</span></label><input type="range" id="vr" min=".75" max="1.15" step=".05" value="${c.rate}">
   <label>Tono <span id="vpv">${c.pitch<.95?'grave':c.pitch<1.05?'natural':'agudo'}</span></label><input type="range" id="vp" min=".8" max="1.2" step=".05" value="${c.pitch}">
   <label class="sw"><input type="checkbox" id="vg" ${c.grabada?'checked':''}> Usar la voz grabada de antes en el saludo</label>
   <p class="tip">¿Quieres voces más naturales? En tu iPhone/iPad: Ajustes → Accesibilidad → Contenido leído → Voces → Español (México) y descarga una “Mejorada” o “Premium”. Luego vuelve aquí y elígela.</p>
   <div class="bt"><button id="vok">Listo</button></div></div>`;
  d.classList.add('on');
  const prueba=()=>decir(muestra);
  d.querySelectorAll('[data-ia]').forEach(b=>b.onclick=()=>{ const c2=CONFV(); c2.vozIA=b.dataset.ia; c2.ia=true; guardarV(c2); d.querySelectorAll('[data-ia]').forEach(x=>x.classList.toggle('on',x===b)); estado('Cargando voz…'); prueba() });
  d.querySelector('#via').onchange=e=>{ const c2=CONFV(); c2.ia=e.target.checked; guardarV(c2); d.querySelector('#vlia').style.display=c2.ia?'':'none' };
  d.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ const c2=CONFV(); c2.name=b.dataset.v; guardarV(c2); window.colmenaPickVoz&&colmenaPickVoz(); d.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('on',x===b)); decirAparato(muestra) });
  const r=d.querySelector('#vr'), p=d.querySelector('#vp');
  r.onchange=()=>{ const c2=CONFV(); c2.rate=+r.value; guardarV(c2); d.querySelector('#vrv').textContent=c2.rate<.86?'muy calmada':c2.rate<.96?'calmada':c2.rate<1.06?'normal':'rápida'; prueba() };
  p.onchange=()=>{ const c2=CONFV(); c2.pitch=+p.value; guardarV(c2); d.querySelector('#vpv').textContent=c2.pitch<.95?'grave':c2.pitch<1.05?'natural':'agudo'; prueba() };
  d.querySelector('#vg').onchange=e=>{ const c2=CONFV(); c2.grabada=e.target.checked; guardarV(c2) };
  d.querySelector('#vok').onclick=()=>{ speechSynthesis.cancel(); d.classList.remove('on') };
  d.onclick=e=>{ if(e.target===d){ speechSynthesis.cancel(); d.classList.remove('on') } };
}
async function decir(t,el){
  const c=CONFV(); const limpio=t.replace(/[•✅⚠️🔴🟡📸🎵🔔📝⏰]/g,'').trim(); if(!limpio){ if(el) el.textContent=t; return }
  if(c.ia && typeof sb!=='undefined'){
    try{ const tr=trozos(limpio); const ps=tr.map(x=>audioIA(x,c.vozIA)); ps.forEach(p=>p.catch(()=>{})); let base='';
      for(let i=0;i<tr.length;i++){ const u=await ps[i]; await tocar(u,el,base,tr[i]); base+=(base?' ':'')+tr[i] } return }catch(e){ try{reportar('Voz IA: '+e.message,'voz')}catch(_){} }
  }
  return decirAparato(limpio,el);
}
function decirAparato(t,el){ soltarMic(); return new Promise(res=>{ let tm=0;
  if(!window.speechSynthesis){res();return}
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t.replace(/[•✅⚠️🔴🟡📸🎵]/g,'')); u.lang=vozTTS?.lang||'es-MX'; if(vozTTS) u.voice=vozTTS; u.rate=CONFV().rate; u.pitch=CONFV().pitch;
  const J=$j('#jv'); u.onstart=()=>{J&&J.classList.add('habla');estado('La Colmena está hablando…'); if(el){ const dur=Math.max(1.5,t.length/(14*(u.rate||1))), t0=performance.now(); const p=()=>{ revelar(el,'',t,(performance.now()-t0)/1000/dur); if((performance.now()-t0)/1000<dur) tm=requestAnimationFrame(p) }; p() } }; u.onboundary=ev=>{ if(el&&ev.charIndex) revelar(el,'',t,(ev.charIndex+(ev.charLength||0))/t.length) }; u.onend=u.onerror=()=>{ cancelAnimationFrame(tm); if(el) el.textContent=t; J&&J.classList.remove('habla');estado('Toca el micrófono y háblame');res()};
  speechSynthesis.speak(u);
})}
function audio(nombre){ return new Promise(res=>{ const a=new Audio(VOZ+nombre+'.mp3'); const J=$j('#jv'); a.onplay=()=>J&&J.classList.add('habla'); a.onended=a.onerror=()=>{J&&J.classList.remove('habla');res()}; a.play().catch(()=>res()); })}

let MIC=null;
async function micListo(){ // pide el micrófono una sola vez y lo deja abierto mientras el panel esté abierto
  if(MIC&&MIC.active) return true;
  try{ MIC=await navigator.mediaDevices.getUserMedia({audio:true}); MIC.getTracks().forEach(t=>t.enabled=false); try{localStorage.setItem('micOK','1')}catch(e){} return true }catch(e){ return false }
}
function escuchar(){
  desbloquear();
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ $j('#jvin').focus(); estado('Usa el micrófono del teclado para dictar'); return }
  if($j('#jv').classList.contains('oye')){ try{rec.stop()}catch(e){} return }
  try{speechSynthesis.cancel()}catch(e){}
  rec=new SR(); rec.lang='es-MX'; rec.interimResults=true; rec.maxAlternatives=1; let final='';
  rec.onstart=()=>{$j('#jv').classList.add('oye');estado('Te escucho…')};
  rec.onresult=e=>{let t='';for(const r of e.results){t+=r[0].transcript; if(r.isFinal) final=t} $j('#jvin').value=t};
  rec.onerror=e=>{estado(e.error==='not-allowed'?'Permite el micrófono para hablar con la Colmena':'No te escuché bien, otra vez')};
  rec.onend=()=>{$j('#jv').classList.remove('oye'); const t=(final||$j('#jvin').value).trim(); $j('#jvin').value=''; if(t) preguntar(t); else estado('Toca el micrófono y háblame')};
  rec.start();
}

/* ---------- lo que Jarvis sabe ---------- */
const N = (a)=>a.length;
function diaSerie(base){ return Math.floor((new Date(new Date().toDateString()) - new Date(base+'T00:00:00'))/864e5)+1 }
const COLA = {'2026-12-16':['','5 señales de que pierdes clientes (6 pm)'],'2026-12-17':['Tu cliente decide en 3 segundos','Academia: te enseñaron a trabajar'],'2026-12-18':['¿En qué nivel está tu negocio?','Tu negocio en una app'],'2026-12-19':['Las 4 fugas','Supernova Academia'],'2026-12-20':['Mismo negocio, otro nivel','Lección 1 de Finanzas'],'2026-12-21':['3 errores al contestar WhatsApp','Lección 1 de Redes'],'2026-12-22':['Tip de tu bio','Lección 1 de IA'],'2026-12-23':['Carrusel de la Academia','La app de la Academia por dentro'],'2026-12-24':['5 cosas que la IA hace por tu negocio','No es que ganes poco']};
function hoyISO(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') }

function rApps(){ const S=G(); const A=S.apps||[]; if(!A.length) return 'Todavía estoy cargando tus apps.';
  const caidas=A.filter(a=>S.live[a.id]&&!S.live[a.id].online), lentas=A.filter(a=>S.live[a.id]&&S.live[a.id].online&&S.live[a.id].ms>2500);
  const conErr=A.filter(a=>typeof erroresDe==='function'&&erroresDe(a).length);
  if(caidas.length) return `Atención: ${caidas.map(a=>a.nombre).join(', ')} no ${caidas.length>1?'abren':'abre'}. Las otras ${N(A)-N(caidas)} están en línea. Dime "arréglalas" y se lo paso al equipo.`;
  let t=`Tus ${N(A)} apps están en línea.`; if(lentas.length) t+=` ${lentas.map(a=>a.nombre).join(', ')} ${lentas.length>1?'cargan':'carga'} lento.`;
  if(conErr.length) t+=` ${conErr.length} ${conErr.length>1?'tienen':'tiene'} detalles por mejorar; la que más urge es ${conErr.sort((a,b)=>erroresDe(b).length-erroresDe(a).length)[0].nombre}.`; else t+=' Sin pendientes.';
  return t }
function rHoy(){ const n=diaSerie('2026-12-14'), k=diaSerie('2026-12-16'), c=COLA[hoyISO()]||[];
  let t=`Hoy se publica solo:\n• 11 de la mañana en Instagram: 1% mejor, día ${n}.\n• 1 de la tarde en TikTok y Facebook: 1% mejor, día ${k}.`;
  if(c[0]) t+=`\n• 4 de la tarde en TikTok y Facebook: ${c[0]}.`; if(c[1]) t+=`\n• 8 de la noche en TikTok y Facebook: ${c[1]}.`;
  return t }
function rTareas(){ const R=G().rep?.datos||{}; const T=R.tareas||[]; return T.length?`Para hoy te propongo:\n${T.map((x,i)=>`${i+1}. ${x}`).join('\n')}`:'Hoy no tengo tareas del reporte de la mañana. Pídeme lo que necesites.' }
function rAcademia(){ const a=G().aca||{}; return `En la Academia tienes ${a.alumnos||0} alumnos activos y ${a.pend||0} solicitudes por atender.` }
function rPedidos(){ const P=(G().ped||[]).filter(p=>p.estado!=='hecho'); return P.length?`Tienes ${P.length} pedidos sin terminar. El más reciente: ${P[0].titulo}.`:'No hay pedidos pendientes. Todo al día.' }
function rVentas(){ const P=G().pros||[]; if(!P.length) return 'Todavía no hay prospectos en tu tablero de ventas. Dime "búscame clientes" y el equipo los busca.'; const g={}; P.forEach(p=>g[p.estado||'nuevo']=(g[p.estado||'nuevo']||0)+1); return `Tienes ${P.length} prospectos: ${Object.entries(g).map(([k,v])=>v+' '+k).join(', ')}.` }

function responder(q){ const s=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/^(hola|buen[oa]s|que onda|colmena\??)$/.test(s.trim())) return [`A sus órdenes, ${G().nombre||'Roberto'}.`];
  if(/gracias/.test(s)) return ['Para eso estoy.'];
  if(/hora|fecha|que dia/.test(s)) return [`Son las ${new Date().toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'})} del ${new Date().toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}.`];
  if(/^(arreglal|arregla|corrige)/.test(s)) return null;
  if(/(como van|como estan|estado|caid|en linea|funcionan|revisa).*(app|pagina)|^(mis )?apps\??$/.test(s)) return [rApps()];
  if(/aviso|error|falla|fallo|algo mal|notificacion/.test(s)) return [window.rAvisos?rAvisos():'No tengo avisos cargados.'];
  if(/recuerdame|agendame|agendalo|apuntame|anotame|a las \d|tengo (una )?(junta|cita|entrega|pago|reunion)|(lunes|martes|miercoles|jueves|viernes|sabado|domingo|manana|pasado).*(junta|cita|entrega|pago|reunion)/.test(s)) return null; // agendar: lo hace la IA
  if(/mi agenda|que tengo (hoy|manana)|calendario|que me toca|pendientes de hoy/.test(s)) return [window.rAgenda?rAgenda():'Todavía no cargo tu agenda.'];
  if(/pendiente|por terminar|nota/.test(s) && !/pedido/.test(s)) return [rPend()];
  if(/vista|como van? (mis )?redes|seguidor|alcance|views/.test(s)) return [window.rRedes?rRedes():'Todavía no tengo los números de tus redes.'];
  if(/(hoy|manana).*(sube|publica|post|reel|redes|tiktok|insta|face)|agenda|que se sube|programad/.test(s)) return [rHoy()];
  if(/que hago|tareas|pendientes del dia|plan de hoy/.test(s)) return [rTareas()];
  if(/academia|alumn|solicitud|curso/.test(s)) return [rAcademia()];
  if(/pedido/.test(s)) return [rPedidos()];
  if(/venta|prospect|client/.test(s) && !/busca|consigue|encuentra/.test(s)) return [rVentas()];
  if(/resumen|como va todo|reporte|briefing/.test(s)) return [(window.rAvisos?rAvisos():''), rApps(), (window.rRedes?rRedes():''), rHoy(), rAcademia()].filter(Boolean);
  return null; // no es pregunta: es un encargo
}

async function preguntar(q){
  burbuja('y',q); estado('Pensando…');
  // 1) Lo que la Colmena ya sabe se contesta al instante, sin esperar a la IA
  const rapido=responder(q);
  if(rapido){ const t=rapido.join('\n\n'); HIST.push({de:'yo',t:q},{de:'colmena',t}); HIST=HIST.slice(-10); await hablar(t); return }
  // 2) Lo demás va a Gemini, con indicador de que está pensando
  const L=$j('#jvlog'); const pz=document.createElement('div'); pz.className='b j'; pz.innerHTML='<span class="jvdots"><i></i><i></i><i></i></span>';
  if(cerebro&&L){ L.appendChild(pz); L.scrollTop=L.scrollHeight }
  if(cerebro){ try{
      const {data,error}=await sb.functions.invoke('colmena-chat',{body:{mensaje:q,contexto:contexto(),historial:HIST}});
      pz.remove();
      if(!error && data?.respuesta){ HIST.push({de:'yo',t:q},{de:'colmena',t:data.respuesta}); HIST=HIST.slice(-10);
        if(data.agenda){ const ag=data.agenda; const {error:ea}=await sb.from('panel_agenda').insert({dia:ag.dia,hora:ag.hora,titulo:ag.titulo,tipo:ag.tipo,avisar_min:180,creado_por:'colmena'});
          if(ea){ burbuja('j','Ojo: no pude guardarlo en tu agenda ('+ea.message+').'); try{reportar('Colmena agenda: '+ea.message,'agenda')}catch(_){} } else { try{window.agendaCargar&&agendaCargar()}catch(_){} } }
        if(data.encargo){ const titulo=data.encargo.length>60?data.encargo.slice(0,57)+'…':data.encargo;
          await sb.from('panel_pedidos').insert({titulo,texto:'Colmena (dictado por Roberto): '+q+'\nEncargo: '+data.encargo,app_id:null});
          try{ const {data:pd}=await sb.from('panel_pedidos').select('*').order('creado',{ascending:false}).limit(20); G().ped=pd||[] }catch(e){} }
        await hablar(data.respuesta); return }
    }catch(e){ pz.remove() } }
  const r=null;
  if(r){ const t=r.join('\n\n'); await hablar(t); return }
  // encargo → se lo pasa al equipo (tabla panel_pedidos)
  const titulo=q.length>60?q.slice(0,57)+'…':q;
  const {error}=await sb.from('panel_pedidos').insert({titulo,texto:'Colmena (dictado por Roberto): '+q,app_id:null});
  if(error){ const t='No pude guardar el encargo: '+error.message+'. Revisa tu internet e inténtalo otra vez.'; await hablar(t); return }
  if(CONFV().grabada){ burbuja('j','Entendido. Ya se lo pasé al equipo.'); await audio('entendido') } else await hablar('Entendido. Ya se lo pasé al equipo.');
  try{ const {data}=await sb.from('panel_pedidos').select('*').order('creado',{ascending:false}).limit(20); G().ped=data||[] }catch(e){}
}

/* ---------- saludo: solo la primera vez del día ---------- */
function saludo(){
  if(localStorage.getItem('jarvisDia')===hoyKey()) return;
  const h=new Date().getHours(), cual=h<12?'buenos-dias':h<19?'buenas-tardes':'buenas-noches', txt=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
  const w=document.createElement('div'); w.id='jv-wake';
  w.innerHTML=`<div class="core" style="position:relative;width:200px;height:200px"><i style="position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(255,179,107,.45);animation:jvr 14s linear infinite"></i><i style="position:absolute;inset:22px;border-radius:50%;border:3px solid rgba(255,138,42,.6);border-left-color:transparent;border-right-color:transparent;animation:jvr 5s linear infinite reverse"></i><i style="position:absolute;inset:48px;border-radius:50%;background:radial-gradient(circle,#fff 0 12%,#ffd2a1 20%,#ff8a2a 40%,#ff5a00 58%,transparent 72%);box-shadow:0 0 60px rgba(255,106,26,.8);animation:jvp 2s infinite"></i></div><b>C·O·L·M·E·N·A</b><p>Toca para despertar a la Colmena</p>`;
  document.body.appendChild(w);
  w.onclick=async()=>{ localStorage.setItem('jarvisDia',hoyKey()); desbloquear(); w.remove();
    if(window.colmenaBriefing){ try{ await colmenaBriefing(); return }catch(e){ try{reportar('Briefing: '+e.message,'briefing')}catch(_){} } }
    $j('#jv').classList.add('on');
    burbuja('j',`${txt}, ${G().nombre||'Roberto'}. La Colmena está en línea.`);
    if(CONFV().grabada) await audio(cual); else await decir(`${txt}, ${G().nombre||'Roberto'}. La Colmena está en línea.`);
    const av=(window.AVn&&AVn())||''; const ag=(window.rAgenda&&rAgenda())||''; const t=(av?av+'\n\n':'')+(ag?ag+'\n\n':'')+rApps()+'\n\n'+rHoy(); await hablar(t);
  };
}

let PARAR=false;
window.colmenaPararAudio=()=>{ PARAR=true; try{AUD.pause()}catch(_){} try{speechSynthesis.cancel()}catch(_){} };
window.colmenaHablarFrases=async function(frases,cb){
  PARAR=false; const c=CONFV();
  if(c.ia && typeof sb!=='undefined'){
    try{ const ps=frases.map(f=>audioIA(f,c.vozIA)); ps.forEach(p=>p.catch(()=>{}));
      for(let i=0;i<frases.length;i++){ if(PARAR) break; let u=null; try{ u=await ps[i] }catch(e){} const el=cb&&cb(i); if(u) await tocar(u,el||null,'',frases[i]); else await decirAparato(frases[i],el||null) } cb&&cb(-1); return }catch(e){ try{reportar('Briefing voz: '+e.message,'voz')}catch(_){} }
  }
  for(let i=0;i<frases.length;i++){ if(PARAR) break; const el=cb&&cb(i); await decirAparato(frases[i],el||null) } cb&&cb(-1);
};
window.colmenaDesbloquear=()=>desbloquear();
window.colmenaRApps=()=>rApps(); window.colmenaRHoy=()=>rHoy();
window.jarvisInit=function(){ montar(); saludo(); };
})();
