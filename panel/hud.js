/* ===== HUD · capas animadas, reloj, ticker y números que cuentan ===== */
(function(){
const G=()=>(typeof S!=='undefined'?S:{});
const ring=(cls)=>`<svg viewBox="0 0 200 200" class="${cls||''}"><g fill="none" stroke="#FF8A2A">
<circle class="r1" cx="100" cy="100" r="92" stroke-opacity=".35" stroke-dasharray="2 6"/>
<g class="r2"><circle cx="100" cy="100" r="74" stroke-opacity=".5" stroke-width="2" stroke-dasharray="120 40 30 40"/></g>
<g class="r3"><circle cx="100" cy="100" r="56" stroke-opacity=".3" stroke-dasharray="1 3"/><path d="M100 30v10M100 160v10M30 100h10M160 100h10" stroke-opacity=".6"/></g>
<circle cx="100" cy="100" r="38" stroke-opacity=".18"/></g></svg>`;

function montar(){
  if(document.getElementById('hud-bg')) return;
  const bg=document.createElement('div'); bg.id='hud-bg'; bg.innerHTML=`<div class="grid"></div><div class="dust"></div><div class="scan"></div>${ring()}${ring('b')}`; document.body.prepend(bg);
  const top=document.createElement('div'); top.id='hud-top'; top.className='hide';
  top.innerHTML=`<span class="st" id="hud-st"><i></i><b>SISTEMA EN LÍNEA</b></span><span class="tk"><span id="hud-tk">Iniciando Colmena…</span></span><span class="clk" id="hud-clk"></span>`;
  document.body.prepend(top);
  setInterval(reloj,1000); reloj();
}
function reloj(){ const c=document.getElementById('hud-clk'); if(c) c.textContent=new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}) }

function ticker(){
  const s=G(), A=s.apps||[], L=s.live||{}, v=A.filter(a=>L[a.id]); const on=v.filter(a=>L[a.id].online).length;
  const st=document.getElementById('hud-st'); if(!st) return;
  const caidas=v.length-on;
  st.className='st'+(caidas?' b':(v.some(a=>L[a.id].ms>2500)?' w':''));
  st.querySelector('b').textContent=caidas?`${caidas} APP${caidas>1?'S':''} CAÍDA${caidas>1?'S':''}`:'SISTEMA EN LÍNEA';
  const d=new Date(), n=Math.floor((new Date(d.toDateString())-new Date('2026-12-14T00:00:00'))/864e5)+1;
  const ped=(s.ped||[]).filter(p=>p.estado!=='hecho').length;
  const parts=[`APPS ${v.length?on+'/'+A.length:'…'} EN LÍNEA`,`1% MEJOR · DÍA ${n}/365`,`INSTAGRAM 11:00`,`TIKTOK + FACEBOOK 13:00`,`ACADEMIA · ${s.aca?.alumnos??'–'} ALUMNOS · ${s.aca?.pend??0} SOLICITUDES`,`PEDIDOS PENDIENTES · ${ped}`,`PROSPECTOS · ${(s.pros||[]).length}`,...(window.rRedes?[rRedes().replace(/\.$/,'').toUpperCase()]:[]),`TAKE THE GREATEST RISK YOU CAN`];
  const t=document.getElementById('hud-tk'); const txt=parts.join('   ◆   ');
  if(t.textContent!==txt){ t.textContent=txt }
}

function contar(el){
  const raw=el.textContent.trim(); const m=raw.match(/^(\d+)(\/(\d+))?$/); if(!m||el.dataset.hc===raw||el.dataset.cnt) return; el.dataset.cnt=1;
  el.dataset.hc=raw; const fin=+m[1], tot=m[3]; const t0=performance.now(), dur=900;
  const paso=t=>{ const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3); el.textContent=Math.round(fin*e)+(tot?'/'+tot:''); if(k<1) requestAnimationFrame(paso); else { el.textContent=raw; delete el.dataset.cnt } };
  requestAnimationFrame(paso);
}

function animar(root){
  const els=root.querySelectorAll('.card,.kpi,.app,.ped,.lk,.tl,.sec,.idea,.kcol');
  els.forEach((e,i)=>{ if(e.dataset.hin) return; e.dataset.hin=1; e.classList.add('hud-in'); e.style.animationDelay=Math.min(i*45,700)+'ms' });
  root.querySelectorAll('.kpi b').forEach(contar);
  root.querySelectorAll('.kpi').forEach(k=>{ if(!k.querySelector('.hudscan')){ const x=document.createElement('i'); x.className='hudscan'; x.style.animationDelay=(Math.random()*4).toFixed(2)+'s'; k.appendChild(x) } });
}

/* bloques que se abren y cierran: menos amontonado */
const BLQ=(()=>{try{return JSON.parse(localStorage.getItem('bloques')||'{}')}catch(e){return {}}})();
function bloques(root){
  const secs=[...root.querySelectorAll('.sec')].filter(x=>!x.dataset.blq && !x.closest('.kcol') && !x.closest('#av'));
  if(!secs.length) return;
  let i=root.querySelectorAll('.sec[data-blq]').length;
  for(const sec of secs){
    sec.dataset.blq=1; const h=sec.querySelector('h2'); if(!h) continue;
    const key=h.textContent.trim().replace(/\s+/g,' ').replace(/[^\p{L}\p{N} ·]/gu,'').trim();
    const cont=[]; let n=sec.nextElementSibling;
    while(n && !n.classList.contains('sec') && !n.querySelector('.sec')){ cont.push(n); n=n.nextElementSibling }
    if(!cont.length) continue;
    const blk=document.createElement('div'); blk.className='blk'; sec.after(blk); cont.forEach(c=>blk.appendChild(c));
    const abierto = key in BLQ ? BLQ[key] : i<4;
    i++;
    if(!abierto){ sec.classList.add('cerr'); blk.classList.add('cerr') }
    const ch=document.createElement('i'); ch.className='blq-ch'; ch.textContent='⌄'; sec.appendChild(ch);
    sec.classList.add('blq'); sec.onclick=ev=>{ if(ev.target.closest('a,button,input')) return;
      const c=!sec.classList.contains('cerr'); sec.classList.toggle('cerr',c); blk.classList.toggle('cerr',c);
      BLQ[key]=!c; try{localStorage.setItem('bloques',JSON.stringify(BLQ))}catch(e){} };
  }
}
function iniciar(){
  montar();
  const app=document.getElementById('app'), nav=document.getElementById('nav'), top=document.getElementById('hud-top');
  const sync=()=>{ if(nav&&top) top.classList.toggle('hide',nav.classList.contains('hide')); };
  new MutationObserver(()=>{ if(typeof S==='undefined'||S.view!=='app') bloques(app); animar(app); ticker(); sync(); }).observe(app,{childList:true,subtree:true});
  if(nav) new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});
  setInterval(ticker,5000); sync();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',iniciar); else iniciar();
})();
