/* ===== Redes · vistas de Instagram, TikTok y Facebook (datos de Metricool, se actualizan solos cada mañana) ===== */
(function(){
const RED={instagram:['Instagram','#FF5DA2','IG'],tiktok:['TikTok','#38E1FF','TT'],facebook:['Facebook','#5B8CFF','FB']};
const fmt=n=>n==null?'–':n>=1e6?(n/1e6).toFixed(1)+' M':n>=1e4?Math.round(n/1e3)+' mil':n>=1e3?(n/1e3).toFixed(1)+' mil':String(n);
const iso=d=>d.toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
function datos(){
  const R=(typeof S!=='undefined'&&S.redes)||[]; const hoy=new Date(); const out={};
  for(const k of Object.keys(RED)){
    const filas=R.filter(x=>x.red===k); const por={}; filas.forEach(x=>por[x.dia]=x);
    const dias=[...Array(14)].map((_,i)=>iso(new Date(hoy-(13-i)*864e5)));
    const serie=dias.map(d=>por[d]?.vistas??null);
    const sum=a=>a.reduce((s,v)=>s+(v||0),0);
    const u7=sum(serie.slice(7)), p7=sum(serie.slice(0,7));
    const seg=[...filas].reverse().find(x=>x.seguidores!=null)?.seguidores??null;
    const ultimo=filas.filter(x=>x.vistas!=null).map(x=>x.dia).sort().pop()||null;
    const atraso=ultimo?Math.round((new Date(iso(hoy))-new Date(ultimo))/864e5):99;
    const ref=((typeof S!=='undefined'&&S.redesRef)||[]).find(x=>x.red===k)||null;
    out[k]={serie,u7,p7,seg:seg??ref?.seguidores??null,ultimo,atraso,ref,hoy:por[iso(hoy)]?.vistas??null,ayer:por[iso(new Date(hoy-864e5))]?.vistas??null};
  }
  return out;
}
function spark(serie,color){
  const v=serie.map(x=>x||0), max=Math.max(1,...v), W=220, H=54;
  const pts=v.map((y,i)=>[i*(W/(v.length-1)), H-4-(y/max)*(H-10)]);
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const id='g'+color.slice(1);
  return `<svg class="rs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="3.5" fill="${color}"/></svg>`;
}
window.secRedes=function(){
  const D=datos(); const tot=Object.values(D).reduce((s,x)=>s+x.u7,0), totp=Object.values(D).reduce((s,x)=>s+x.p7,0);
  const cambio=(a,b)=>!b?(a?'<small class="g">● nuevo</small>':'<small>● sin vistas aún</small>'):`<small class="${a>=b?'g':'w'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a-b)/b*100))}% vs semana pasada</small>`;
  return `<div class="sec"><h2>Tus redes · vistas</h2><span>últimos 7 días</span></div>
  <div class="redes">
   <div class="kpi rtot"><small class="lb">Vistas en total · 7 días</small><b>${tot}</b>${cambio(tot,totp)}</div>
   ${Object.entries(RED).map(([k,[n,c,ab]])=>{const x=D[k];return `<div class="kpi rd" style="--rc:${c}">
     <div class="rh"><span class="rb">${ab}</span><span class="rn">${n}</span><span class="rf">${x.seg!=null?fmt(x.seg)+' seguidores':''}</span></div>
     ${x.ref&&!x.u7?`<b>${fmt(x.ref.vistas_30d)}</b><small class="lb">vistas · 30 días</small><small class="g">● dato de tu perfil · ${x.ref.publicaciones} publicaciones</small>
     <div class="rbase">📈 Desde mañana cuenta día por día aquí.</div>`:`<b>${x.u7}</b><small class="lb">vistas · 7 días</small>${cambio(x.u7,x.p7)}
     ${spark(x.serie,c)}
     <div class="rp">${x.atraso>3?`⚠️ Sin datos nuevos desde ${x.ultimo?new Date(x.ultimo+'T12:00').toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'el inicio'}`:`Ayer ${fmt(x.ayer)} · hoy ${fmt(x.hoy)}`}</div>`}
   </div>`}).join('')}
  </div>`;
};
window.rRedes=function(){
  const D=datos(); const p=[];
  for(const [k,[n]] of Object.entries(RED)){ const x=D[k];
    let t=x.ref&&!x.u7?`${n}: ${fmt(x.ref.vistas_30d)} vistas en 30 días según tu perfil`:`${n}: ${x.u7} vistas en 7 días`; if(x.p7) t+=` (${x.u7>=x.p7?'subió':'bajó'} ${Math.abs(Math.round((x.u7-x.p7)/x.p7*100))}%)`; if(x.seg!=null) t+=`, ${x.seg} seguidores`; if(x.atraso>3&&!(x.ref&&!x.u7)) t+=', sin datos nuevos de Metricool en varios días';
    p.push(t) }
  return p.join('. ')+'.';
};
})();
