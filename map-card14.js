/* map-card14.js — turns "📍 … อยู่ที่ … / เปิดแผนที่: …/map.html#…" mail messages into a map picture card.
   Needs custia-maps14.js loaded first. Works with old links (no coordinates → pin at the room). */
(function(){
'use strict';
const CM=window.CustiaMaps;if(!CM)return;
const RX=/^\s*📍\s*(.+?)\s+อยู่ที่\s+(.+?)(?:\s+\(([^()\n]+)\))?\s*\n[^\n]*?(https?:\/\/\S+?\/map\.html#\S+)\s*$/su;
const cache=new Map();
const PIN='#f0003c';

const css=document.createElement('style');
css.textContent=`
.cmap{display:block;width:min(320px,100%);margin:4px 0 2px;border-radius:14px;overflow:hidden;background:#fff;color:#111;text-decoration:none;border:1px solid #0002;box-shadow:0 2px 8px #0001;font-family:"Noto Sans Thai",system-ui,sans-serif}
.cmap img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:#dcdcd9}
.cmap .ci{display:flex;align-items:center;gap:10px;padding:9px 12px 10px}
.cmap .cp{width:30px;height:30px;border-radius:50%;background:${PIN};flex:none;display:grid;place-items:center}
.cmap .cp::after{content:"";width:10px;height:10px;border-radius:50%;background:#fff}
.cmap b{display:block;font-size:15px;line-height:1.25;font-weight:700;overflow-wrap:anywhere}
.cmap span{display:block;font-size:13px;line-height:1.3;opacity:.68}
.cmap:focus-visible{outline:3px solid #d9a441;outline-offset:2px}
`;
document.head.appendChild(css);

function pinPath(ctx,x,y,s){
  ctx.beginPath();ctx.moveTo(x,y);
  ctx.bezierCurveTo(x-s*.35,y-s*.55,x-s*.62,y-s*.82,x-s*.62,y-s*1.12);
  ctx.arc(x,y-s*1.12,s*.62,Math.PI,0);
  ctx.bezierCurveTo(x+s*.62,y-s*.82,x+s*.35,y-s*.55,x,y);ctx.closePath();
}
function render(zone,x,y,name){
  const key=[zone.id,Math.round(x),Math.round(y),name].join('|');
  if(cache.has(key))return cache.get(key);
  const w=640,h=400,zm=.62,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d'),k=zm*2;
  ctx.fillStyle='#e6e6e3';ctx.fillRect(0,0,w,h);
  // keep the pin a bit below centre, like a real map preview
  const cx=Math.max(w/2/k,Math.min(zone.W-w/2/k,x)),cy=Math.max(h/2/k,Math.min(zone.H-h/2/k,y-30/zm));
  ctx.setTransform(k,0,0,k,w/2-cx*k,h/2-cy*k);
  CM.drawBase(ctx,zone,{here:CM.where(zone,x,y),z:zm,labels:true});
  // pin
  const u=1/zm;ctx.save();ctx.translate(x,y);ctx.scale(u,u);
  ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,1,9,3.5,0,0,7);ctx.fill();ctx.globalAlpha=1;
  pinPath(ctx,0,0,26);ctx.fillStyle=PIN;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.beginPath();ctx.arc(0,-29,6.5,0,7);ctx.fillStyle='#fff';ctx.fill();
  if(name)CM.label(ctx,name.slice(0,40),0,-58,14,'#fff','#1b1c20',700);
  ctx.restore();
  const url=cv.toDataURL('image/png');cache.set(key,url);return url;
}
function build(p){
  const t=p.textContent||'';if(t.length>700)return;
  const m=t.match(RX);if(!m)return;
  let link;try{link=new URL(m[4])}catch(e){return}
  if(link.protocol!=='https:'&&link.protocol!=='http:')return;
  const name=m[1].trim(),room=m[2].trim(),h=CM.parseHash(link.hash);
  const zone=CM.zones[h.z]||(m[3]&&CM.zoneByTitle(m[3].trim()))||CM.zones.safezone;
  let x=h.x,y=h.y;
  if(x==null||x<0||y<0||x>zone.W||y>zone.H)[x,y]=CM.roomPoint(zone,room);
  const a=document.createElement('a');
  a.className='cmap';a.href=link.href;a.setAttribute('data-no-translate','');
  a.setAttribute('aria-label',`${name} อยู่ที่ ${room} · ${zone.title} · เปิดแผนที่`);
  const img=new Image();img.alt='';img.decoding='async';
  const ci=document.createElement('div');ci.className='ci';
  const dot=document.createElement('i');dot.className='cp';
  const tx=document.createElement('div');const b=document.createElement('b');b.textContent=name;
  const s1=document.createElement('span');s1.textContent=`${room} · ${zone.title}`;
  const s2=document.createElement('span');s2.textContent='แตะเพื่อเปิดแผนที่';
  tx.append(b,s1,s2);ci.append(dot,tx);a.append(img,ci);
  a.addEventListener('click',e=>e.stopPropagation());
  p.replaceWith(a);
  const draw=()=>{try{img.src=render(zone,x,y,name)}catch(e){}};
  if(document.fonts&&document.fonts.load)document.fonts.load('600 12px "Noto Sans Thai"').then(draw,draw);else draw();
}
function scan(root){
  const box=root||document.getElementById('messages');if(!box)return;
  box.querySelectorAll('.bubble:not(.deleted) > p').forEach(p=>{if(p.textContent.includes('map.html#'))build(p)});
}
function start(){
  const box=document.getElementById('messages');if(!box)return;
  scan(box);
  new MutationObserver(()=>scan(box)).observe(box,{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
