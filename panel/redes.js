/* ===== Redes · vistas en vivo de Instagram, TikTok y Facebook (se actualizan 10 am y 8 pm) ===== */
(function(){
const RED={instagram:['Instagram','#FF5DA2','IG'],tiktok:['TikTok','#38E1FF','TT'],facebook:['Facebook','#5B8CFF','FB']};
const fmt=n=>n==null?'–':n>=1e6?(n/1e6).toFixed(1)+' M':n>=1e4?Math.round(n/1e3)+' mil':n>=1e3?(n/1e3).toFixed(1)+' mil':String(n);
const iso=d=>d.toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hace=t=>{ if(!t) return ''; const m=Math.round((Date.now()-new Date(t))/6e4); return m<2?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} d` };
function datos(){
  const R=(typeof S!=='undefined'&&S.redes)||[], P=(typeof S!=='undefined'&&S.posts)||[]; const hoy=new Date(); const out={};
  for(const k of Object.keys(RED)){
    const filas=R.filter(x=>x.red===k); const por={}; filas.forEach(x=>por[x.dia]=x);
    const dias=[...Array(14)].map((_,i)=>iso(new Date(hoy-(13-i)*864e5)));
    const serie=dias.map(d=>por[d]?.vistas??null);
    const sum=a=>a.reduce((s,v)=>s+(v||0),0);
    const posts=P.filter(p=>p.red===k);
    const total=posts.reduce((s,p)=>s+(p.vistas||0),0);
    const act=posts.reduce((m,p)=>p.actualizado>m?p.actualizado:m,'');
    const seg=[...filas].reverse().find(x=>x.seguidores)?.seguidores??null;
    const lim=iso(new Date(hoy-7*864e5)), conS=filas.filter(x=>x.seguidores), ant=([...conS].reverse().find(x=>x.dia<=lim)||conS[0])?.seguidores; const sube=seg!=null&&ant!=null?seg-ant:0;
    out[k]={serie,u7:sum(serie.slice(7)),p7:sum(serie.slice(0,7)),seg,sube,posts,total,act,top:posts[0]||null,nuevo:posts.slice().sort((a,b)=>(b.publicado||'').localeCompare(a.publicado||''))[0]||null,
      hoy:por[iso(hoy)]?.vistas??null,ayer:por[iso(new Date(hoy-864e5))]?.vistas??null};
  }
  return out;
}
function spark(serie,color){
  const v=serie.map(x=>x||0), max=Math.max(1,...v), W=220, H=46;
  const pts=v.map((y,i)=>[i*(W/(v.length-1)), H-4-(y/max)*(H-10)]);
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const id='g'+color.slice(1);
  return `<svg class="rs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="3.5" fill="${color}"/></svg>`;
}
window.secRedesCuerpo=function(){
  const D=datos(); const tot=Object.values(D).reduce((s,x)=>s+x.total,0), hoyT=Object.values(D).reduce((s,x)=>s+(x.hoy||0),0);
  const act=Object.values(D).map(x=>x.act).sort().pop();
  return `<div class="redes">
   <div class="kpi rtot"><small class="lb">Vistas de todos tus videos</small><b>${fmt(tot)}</b><small class="g">▲ ${fmt(hoyT)} hoy</small><div class="rp" style="margin-top:10px">● ${act?'actualizado '+hace(act):'esperando la primera lectura'}</div></div>
   ${Object.entries(RED).map(([k,[n,c,ab]])=>{const x=D[k];return `<div class="kpi rd" style="--rc:${c}">
     <div class="rh"><span class="rb">${ab}</span><span class="rn">${n}</span><span class="rf">${x.seg!=null?fmt(x.seg)+' seguidores'+(x.sube>0?` <span class="g">▲ ${x.sube} en 7 días</span>`:''):''}</span></div>
     <b>${fmt(x.total)}</b><small class="lb">vistas · ${x.posts.length} videos</small><small class="g">▲ ${fmt(x.hoy||0)} hoy${x.ayer!=null?` · ayer ${fmt(x.ayer)}`:''}</small>
     ${spark(x.serie,c)}
     ${x.top?`<a class="rtop" href="${e(x.top.url||'#')}" target="_blank" rel="noopener">🏆 ${e(x.top.titulo||'Tu mejor video')}<span>${fmt(x.top.vistas)}</span></a>`:''}
     ${x.nuevo&&x.nuevo!==x.top?`<a class="rtop" href="${e(x.nuevo.url||'#')}" target="_blank" rel="noopener">🆕 ${e(x.nuevo.titulo||'Lo más nuevo')}<span>${fmt(x.nuevo.vistas)}</span></a>`:''}
     <div class="rp">${x.act?'Actualizado '+hace(x.act):'Sin lectura todavía'}</div>
   </div>`}).join('')}
  </div>`;
};
window.secRedes=function(){ return `<div class="sec"><h2>Tus redes</h2><span>se actualiza 10 am y 8 pm</span></div><div id="redes-box">${secRedesCuerpo()}</div>` };
window.rRedes=function(){
  const D=datos(); const p=[];
  for(const [k,[n]] of Object.entries(RED)){ const x=D[k];
    let t=`${n}: ${x.total} vistas en ${x.posts.length} videos, ${x.hoy||0} hoy`; if(x.seg!=null) t+=`, ${x.seg} seguidores${x.sube>0?` (${x.sube} más en 7 días)`:''}`; if(x.top) t+=`; el que más jala es "${x.top.titulo}" con ${x.top.vistas}`;
    p.push(t) }
  return p.join('. ')+'.';
};
})();
