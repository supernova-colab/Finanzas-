/* ===== Agenda · lo que tienes que hacer y entregar, con aviso al celular ===== */
(function(){
const TIPOS=[['tarea','🗓️','Pendiente','#FF8A2A'],['entrega','📦','Entrega','#F87171'],['pago','💰','Pago','#4ADE80'],['junta','🤝','Junta','#38E1FF'],['publicacion','📲','Publicación','#FF5DA2'],['otro','✨','Otro','#B9A3FF']];
const T=k=>TIPOS.find(t=>t[0]===k)||TIPOS[0];
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
const hoy=()=>iso(new Date());
const cli=()=>typeof sb!=='undefined'?sb:null;
let AG=[], MES=null, SEL=null, listo=false;

const css=document.createElement('style'); css.textContent=`
.agw{display:grid;gap:12px}
@media(min-width:900px){.agw{grid-template-columns:1.05fr 1fr;gap:16px}}
.agc{padding:16px!important}
.agh{display:flex;align-items:center;gap:8px;margin-bottom:12px}
.agh b{flex:1;font:800 17px Inter,system-ui;text-align:center;white-space:nowrap}
.agh button{background:rgba(255,255,255,.05);border:1px solid #2b221c;color:#FFD2A1;border-radius:4px;width:36px;height:34px;font:700 16px system-ui}
.agh .agn{width:auto;padding:0 12px;background:linear-gradient(120deg,#ff3d00,#ff8a00);border:0;color:#fff;font:700 13px Inter,system-ui}
.agg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.agg .dw{text-align:center;font:700 10px ui-monospace,Menlo,monospace;color:#8E897F;letter-spacing:.06em;padding:4px 0}
.agg .d{position:relative;aspect-ratio:1/1;border-radius:4px;background:rgba(255,255,255,.025);border:1px solid transparent;color:#CFCCC4;font:600 13px ui-monospace,Menlo,monospace;display:flex;align-items:flex-start;justify-content:flex-start;padding:5px 6px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.agg .d.fu{opacity:.28}
.agg .d.hoy{border-color:rgba(56,225,255,.7);color:#fff;box-shadow:0 0 14px rgba(56,225,255,.25) inset}
.agg .d.sel{background:linear-gradient(140deg,rgba(255,106,26,.35),rgba(255,106,26,.08));border-color:#FF8A2A;color:#fff}
.agg .d .pt{position:absolute;left:5px;right:5px;bottom:5px;display:flex;gap:3px;flex-wrap:wrap}
.agg .d .pt i{width:6px;height:6px;border-radius:50%;box-shadow:0 0 6px currentColor}
.agl{display:flex;flex-direction:column;gap:8px}
.agl .dh{margin:6px 0 2px;font:700 11px ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#FFD2A1}
.agi{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:4px;background:rgba(255,255,255,.035);border:1px solid #2b221c;border-left:3px solid var(--tc);cursor:pointer}
.agi.ok{opacity:.45}.agi.ok b{text-decoration:line-through}
.agi .ic{font-size:19px;flex:none}
.agi div{flex:1;min-width:0}
.agi b{display:block;font:700 14.5px/1.3 Inter,system-ui;color:#fff}
.agi small{display:block;margin-top:3px;color:#A6A39B;font-size:12px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.agi .hr{flex:none;font:700 12px ui-monospace,Menlo,monospace;color:var(--tc)}
.agadd{margin-top:6px;border:1px dashed rgba(255,138,42,.55);background:rgba(255,106,26,.08);color:#FFD2A1;border-radius:4px;padding:13px;font:700 14px Inter,system-ui;-webkit-tap-highlight-color:transparent}
.agsub{display:flex;gap:14px;align-items:flex-start;margin-top:12px;padding:16px!important;border-color:rgba(56,225,255,.4)!important}.agsub .ic{font-size:24px}.agsub b{display:block;font:800 15px Inter,system-ui}.agsub small{display:block;margin-top:4px;color:#A6A39B;font-size:13px;line-height:1.45}.agsb{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.agsb button{border:0;border-radius:4px;padding:11px 14px;font:700 13.5px Inter,system-ui;color:#fff;background:linear-gradient(120deg,#ff3d00,#ff8a00)}.agsb button.g{background:rgba(255,255,255,.06);border:1px solid #2b221c;color:#CFCCC4}
.agics{display:block;width:100%;text-align:left;margin:0 0 12px;padding:12px 14px;border-radius:4px;border:1px solid rgba(56,225,255,.45);background:rgba(56,225,255,.07);color:#E6FAFF;font:700 14px Inter,system-ui}.agics small{display:block;margin-top:3px;color:#9FC9D4;font:500 12px Inter,system-ui}
.agv{padding:18px 6px;text-align:center;color:#8E897F;font-size:13.5px}
#ag{position:fixed;inset:0;z-index:92;background:rgba(4,2,5,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;align-items:flex-end;justify-content:center}
#ag.on{display:flex}
@media(min-width:700px){#ag{align-items:center}}
#ag .hj{width:100%;max-width:560px;max-height:90vh;overflow:auto;background:linear-gradient(160deg,#1a100b,#090606);border:1px solid rgba(255,138,42,.4);border-radius:18px 18px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom));color:#F2F0EA;font-family:Inter,system-ui}
@media(min-width:700px){#ag .hj{border-radius:10px}}
#ag h3{margin:0 0 16px;font:800 22px Inter,system-ui}
#ag label{display:block;margin:14px 0 6px;color:#9A958C;font:700 10.5px ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase}
#ag input,#ag textarea,#ag select{width:100%;box-sizing:border-box;background:#070304;border:1px solid #2b221c;color:#F2F0EA;border-radius:4px;padding:13px;font:500 16px Inter,system-ui}
#ag .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#ag .tps{display:flex;flex-wrap:wrap;gap:8px}
#ag .tps button{border:1px solid #2b221c;background:rgba(255,255,255,.04);color:#CFCCC4;border-radius:999px;padding:9px 13px;font:600 13.5px Inter,system-ui}
#ag .tps button.on{border-color:var(--tc);color:#fff;background:color-mix(in srgb,var(--tc) 22%,transparent);box-shadow:0 0 12px color-mix(in srgb,var(--tc) 40%,transparent)}
#ag .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}
#ag .bt button{flex:1;min-width:120px;border:0;border-radius:4px;padding:14px;font:700 15px Inter,system-ui;color:#fff;background:linear-gradient(120deg,#ff3d00,#ff8a00)}
#ag .bt button.g{background:rgba(255,255,255,.06);border:1px solid #2b221c;color:#CFCCC4}
#ag .bt button.r{background:rgba(248,113,113,.12);border:1px solid rgba(248,113,113,.5);color:#F8B4B4}
#ag .er{color:#F87171;min-height:18px;margin-top:8px;font-size:13px}
`; document.head.appendChild(css);

/* recordatorios de apps pendientes también salen en el calendario */
function items(){
  const extra=((typeof S!=='undefined'&&S.pend)||[]).filter(a=>a.recordar).map(a=>({id:'app:'+a.id,dia:a.recordar,hora:null,titulo:a.nombre+' (app pendiente)',tipo:'entrega',nota:a.nota,hecho:false,_app:a.id}));
  return [...AG,...extra].sort((a,b)=>(a.dia+(a.hora||'99')).localeCompare(b.dia+(b.hora||'99')));
}
const delDia=d=>items().filter(x=>x.dia===d);
const fh=h=>h?h.slice(0,5):'';
const fDia=d=>{const h=hoy(),m=iso(new Date(Date.now()+864e5));if(d===h)return 'Hoy';if(d===m)return 'Mañana';return new Date(d+'T12:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'short'})};

async function cargar(){
  const c=cli(); if(!c) return;
  try{ const {data,error}=await c.from('panel_agenda').select('*').gte('dia',iso(new Date(Date.now()-45*864e5))).lte('dia',iso(new Date(Date.now()+120*864e5))).order('dia').order('hora',{nullsFirst:true}); if(!error){AG=data||[];listo=true} }catch(_){}
  pintar();
}
function pintar(){ const b=document.getElementById('ag-box'); if(b) b.innerHTML=cuerpo() }

window.secAgenda=function(){ return `<div class="sec"><h2>Agenda</h2><span>lo que tienes que hacer y entregar</span></div><div id="ag-box">${cuerpo()}</div>` };
function cuerpo(){
  const h=hoy(); if(!MES) MES=h.slice(0,7); if(!SEL) SEL=h;
  const [y,m]=MES.split('-').map(Number); const ini=new Date(y,m-1,1); const lunes=(ini.getDay()+6)%7;
  const dias=new Date(y,m,0).getDate(); const celdas=[];
  for(let i=0;i<42;i++){ const d=new Date(y,m-1,1-lunes+i); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    if(i>=35 && d.getMonth()!==m-1) break; celdas.push([k,d.getDate(),d.getMonth()===m-1]); }
  const mn=ini.toLocaleDateString('es-MX',{month:'long'}); const titulo=mn[0].toUpperCase()+mn.slice(1)+' '+y;
  const grid=`<div class="agg">${['L','M','M','J','V','S','D'].map(x=>`<span class="dw">${x}</span>`).join('')}${celdas.map(([k,n,dm])=>{const its=delDia(k).filter(x=>!x.hecho);return `<div class="d ${dm?'':'fu'} ${k===h?'hoy':''} ${k===SEL?'sel':''}" data-agd="${k}">${n}<span class="pt">${its.slice(0,4).map(x=>`<i style="background:${T(x.tipo)[3]};color:${T(x.tipo)[3]}"></i>`).join('')}</span></div>`}).join('')}</div>`;
  const sel=delDia(SEL);
  const prox=items().filter(x=>!x.hecho&&x.dia>=h&&x.dia<=iso(new Date(Date.now()+7*864e5)));
  const li=x=>{const t=T(x.tipo);return `<div class="agi ${x.hecho?'ok':''}" style="--tc:${t[3]}" data-agi="${x.id}"><span class="ic">${t[1]}</span><div><b>${e(x.titulo)}</b><small>${e(x.nota||t[2])}</small></div><span class="hr">${x.hora?fh(x.hora):''}</span></div>`};
  const grupos={}; prox.forEach(x=>(grupos[x.dia]=grupos[x.dia]||[]).push(x));
  return `<div class="agw">
   <div class="card agc"><div class="agh"><button data-agm="-1" aria-label="Mes anterior">‹</button><b>${titulo}</b><button data-agm="1" aria-label="Mes siguiente">›</button></div>${grid}
    <div class="agl" style="margin-top:14px"><div class="dh">${fDia(SEL)}</div>${sel.length?sel.map(li).join(''):`<div class="agv">Nada este día.</div>`}<button class="agadd" data-agnew="${SEL}">＋ Agregar a ${fDia(SEL).toLowerCase()==='hoy'?'hoy':fDia(SEL)}</button></div></div>
   <div class="card agc"><div class="agh"><b style="text-align:left">Próximos 7 días</b></div><button class="agics" data-agics="1">📅 Ponerla en mi Calendario de Apple<small>Así te avisa aunque no tengas internet</small></button><div class="agl">${!listo&&!AG.length?'<div class="agv">Cargando…</div>':Object.keys(grupos).length?Object.entries(grupos).map(([d,l])=>`<div class="dh">${fDia(d)}</div>${l.map(li).join('')}`).join(''):'<div class="agv">Semana libre. Nada pendiente. ✅</div>'}</div></div>
  </div>${(()=>{try{return localStorage.getItem('calSub')}catch(_){return null}})()?'':`<div class="card agsub"><span class="ic">📲</span><div><b>Que te avise aunque no tengas internet</b><small>Pon esta agenda en el Calendario de tu iPhone/iPad: las alarmas suenan solas, con o sin internet.</small><div class="agsb"><button data-agsub>Agregar a mi Calendario</button><button class="g" data-agsubok>Ya la agregué</button></div></div></div>`}`;
}

document.addEventListener('click',async ev=>{
  if(ev.target.closest('[data-agsubok]')){ try{localStorage.setItem('calSub','1')}catch(_){} pintar(); return }
  const sb_=ev.target.closest('[data-agsub]'); if(sb_){ sb_.textContent='Abriendo…';
    const {data,error}=await cli().rpc('panel_cal_link'); if(error||!data){ sb_.textContent='No se pudo: '+(error?.message||'sin link'); return }
    location.href='webcal://npryoickunxvtdlkoswu.supabase.co/functions/v1/panel-calendario?t='+data; sb_.textContent='Agregar a mi Calendario'; return }
  const d=ev.target.closest('[data-agd]'); if(d){ SEL=d.dataset.agd; pintar(); return }
  const m=ev.target.closest('[data-agm]'); if(m){ const [y,mm]=MES.split('-').map(Number); const n=new Date(y,mm-1+Number(m.dataset.agm),1); MES=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0'); pintar(); return }
  const ic=ev.target.closest('[data-agics]'); if(ic){ suscribir(); return }
  const nw=ev.target.closest('[data-agnew]'); if(nw){ hoja(null,nw.dataset.agnew); return }
  const it=ev.target.closest('[data-agi]'); if(it){ const x=items().find(z=>String(z.id)===it.dataset.agi); if(!x) return; if(x._app){ const b=document.querySelector(`[data-pnota="${x._app}"]`); if(b) b.click(); return } hoja(x); return }
});

async function suscribir(){
  let d=document.getElementById('ag'); if(!d){ d=document.createElement('div'); d.id='ag'; d.onclick=ev=>{ if(ev.target===d) d.classList.remove('on') }; document.body.appendChild(d) }
  const {data:url,error}=await cli().rpc('panel_ics_url');
  if(error){ try{reportar('Calendario: '+error.message,'agenda')}catch(_){} alert('No pude sacar el link: '+error.message); return }
  d.innerHTML=`<div class="hj"><h3>📅 Tu agenda en el Calendario de Apple</h3>
   <p style="color:#CFCCC4;line-height:1.5;margin:0 0 12px">Las alarmas del Calendario suenan aunque no tengas internet. Todo lo que agregues aquí aparece solo ahí (se actualiza cada 15 min cuando hay señal).</p>
   <div style="color:#E9D3B8;line-height:1.7;font-size:14.5px">1. Toca <b>Suscribirme</b> y luego <b>Suscribirse</b>.<br>2. En la pantalla que sale, apaga <b>“Eliminar alertas”</b> para que sí te avise.<br>3. Toca <b>OK</b>. Listo: verás el calendario “Panel Supernova”.</div>
   <div class="bt"><button id="agsus">Suscribirme</button><button class="g" id="agcp">Copiar link</button><button class="g" id="agc">Cerrar</button></div><div class="er" id="age"></div></div>`;
  d.classList.add('on');
  d.querySelector('#agsus').onclick=()=>{ location.href=url };
  d.querySelector('#agcp').onclick=async()=>{ try{ await navigator.clipboard.writeText(url); d.querySelector('#age').style.color='#4ADE80'; d.querySelector('#age').textContent='Copiado. En Ajustes → Calendario → Cuentas → Agregar cuenta → Otra → Agregar calendario suscrito, pégalo.' }catch(_){ d.querySelector('#age').textContent=url } };
  d.querySelector('#agc').onclick=()=>d.classList.remove('on');
}
function hoja(x,dia){
  let d=document.getElementById('ag'); if(!d){ d=document.createElement('div'); d.id='ag'; d.onclick=ev=>{ if(ev.target===d) d.classList.remove('on') }; document.body.appendChild(d) }
  let tipo=x?.tipo||'tarea';
  d.innerHTML=`<div class="hj"><h3>${x?'Editar':'Agregar a tu agenda'}</h3>
   <label>Qué es</label><input id="agt" placeholder="Ej. Entregar la app de El Beneficio" value="${e(x?.titulo||'')}">
   <label>Tipo</label><div class="tps">${TIPOS.map(t=>`<button data-tp="${t[0]}" style="--tc:${t[3]}" class="${t[0]===tipo?'on':''}">${t[1]} ${t[2]}</button>`).join('')}</div>
   <div class="two"><div><label>Día</label><input type="date" id="agf" value="${x?.dia||dia||hoy()}"></div><div><label>Hora (opcional)</label><input type="time" id="agh" value="${fh(x?.hora)}"></div></div>
   <label>Avisarme</label><select id="aga">${[[15,'15 min antes'],[60,'1 hora antes'],[180,'3 horas antes'],[1440,'1 día antes']].map(([v,t])=>`<option value="${v}" ${(x?.avisar_min??180)==v?'selected':''}>${t}</option>`).join('')}</select>
   <label>Nota (opcional)</label><textarea id="agn" rows="3" placeholder="Detalles, a quién, qué llevar…">${e(x?.nota||'')}</textarea>
   <p style="margin:10px 0 0;color:#8E897F;font-size:12.5px">Sin hora: te aviso ese día a las 9 am. Con hora: te aviso antes y otra vez 30 min antes.</p>
   <div class="er" id="age"></div>
   <div class="bt"><button id="ags">${x?'Guardar':'Agregar'}</button>${x?'':'<button class="g" id="ag2">＋ Agregar y otra</button>'}${x?`<button class="g" id="agk">${x.hecho?'Marcar pendiente':'✓ Ya quedó'}</button><button class="r" id="agx">Borrar</button>`:''}<button class="g" id="agc">Cerrar</button></div></div>`;
  d.classList.add('on');
  d.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{ tipo=b.dataset.tp; d.querySelectorAll('[data-tp]').forEach(z=>z.classList.toggle('on',z===b)) });
  d.querySelector('#agc').onclick=()=>d.classList.remove('on');
  const err=t=>{ d.querySelector('#age').textContent=t };
  const guardar=async(otra)=>{
    const fila={titulo:d.querySelector('#agt').value.trim(),tipo,dia:d.querySelector('#agf').value,hora:d.querySelector('#agh').value||null,avisar_min:Number(d.querySelector('#aga').value),nota:d.querySelector('#agn').value.trim()||null,notificado:false,notificado2:false};
    if(!fila.titulo) return err('Escribe qué es.'); if(!fila.dia) return err('Elige el día.');
    const q=x?cli().from('panel_agenda').update(fila).eq('id',x.id):cli().from('panel_agenda').insert(fila);
    const {error}=await q; if(error){ err('No se pudo guardar: '+error.message); try{reportar('Agenda: '+error.message,'agenda')}catch(_){} return }
    SEL=fila.dia; MES=fila.dia.slice(0,7); await cargar();
    if(otra){ d.querySelector('#agt').value=''; d.querySelector('#agh').value=''; d.querySelector('#agn').value=''; err(''); const n=delDia(fila.dia).length; d.querySelector('h3').textContent=`Agregar a tu agenda · ${n} ese día`; d.querySelector('#agt').focus(); }
    else d.classList.remove('on');
  };
  d.querySelector('#ags').onclick=()=>guardar(false);
  if(d.querySelector('#ag2')) d.querySelector('#ag2').onclick=()=>guardar(true);
  if(x){
    d.querySelector('#agk').onclick=async()=>{ const {error}=await cli().from('panel_agenda').update({hecho:!x.hecho}).eq('id',x.id); if(error) return err(error.message); d.classList.remove('on'); await cargar() };
    d.querySelector('#agx').onclick=async()=>{ if(!confirm('¿Borrar "'+x.titulo+'"?')) return; const {error}=await cli().from('panel_agenda').delete().eq('id',x.id); if(error) return err(error.message); d.classList.remove('on'); await cargar() };
  }
  setTimeout(()=>{ if(!x) try{d.querySelector('#agt').focus()}catch(_){} },250);
}

window.rAgenda=function(){
  const h=hoy(), its=items().filter(x=>!x.hecho&&x.dia===h), man=items().filter(x=>!x.hecho&&x.dia===iso(new Date(Date.now()+864e5)));
  let t=its.length?`Hoy tienes ${its.length}: `+its.map(x=>x.titulo+(x.hora?` a las ${fh(x.hora)}`:'')).join('; ')+'.':'Hoy no tienes nada en tu agenda.';
  if(man.length) t+=` Mañana: `+man.map(x=>x.titulo).join('; ')+'.';
  return t;
};

window.agendaCargar=cargar;
window.agendaPrueba=l=>{AG=l;listo=true;pintar()};
function iniciar(){
  const espera=setInterval(()=>{ if(cli()){ clearInterval(espera); cargar(); setInterval(cargar,120000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) cargar() }) } },500);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',iniciar); else iniciar();
})();
