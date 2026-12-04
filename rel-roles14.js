/* CUSTIA Stage 14.27 — Relationship boards by role (classic script).
   window.custiaRel14.build(theme, {owner, rels, sel, onSelect}) -> HTMLElement
   theme: guard (hologram sitemap) · teacher (yearbook) · doctor (cards ← doctor) · manager (space)
   owner: {name, sub, portrait}   rels: [{x, name, no, portrait, label, color, note}] */
(function(){
if(window.custiaRel14)return;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SIL='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 125'><rect width='100' height='125' fill='#8d8a86'/><ellipse cx='50' cy='52' rx='21' ry='25' fill='#c9c5bf'/><path d='M12 125Q14 90 50 88Q86 90 88 125Z' fill='#c9c5bf'/></svg>");
const pic=p=>p||SIL;
const TH=()=>document.documentElement.lang==='th';
let ac=null;
function blip(f1,f2,type,vol){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+.14);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.045,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.45)}catch(e){}}
const SND={judge:()=>{},guard:()=>blip(880,1320,'square',.03),teacher:()=>blip(520,660,'triangle'),doctor:()=>blip(660,990,'sine'),manager:()=>blip(330,495,'sine')};
const empty=()=>`<p class="r14r-empty">${TH()?'ยังไม่มีความสัมพันธ์':'NO LINKS ON FILE'}</p>`;
function selectable(root,theme,rels,o){const snd=SND[theme]||(()=>{});
  root.addEventListener('click',e=>{const b=e.target.closest('[data-ri]');if(!b||!root.contains(b))return;const r=rels[+b.dataset.ri];
    root.querySelectorAll('[data-ri].is-sel').forEach(n=>n.classList.remove('is-sel'));root.querySelectorAll(`[data-ri="${b.dataset.ri}"]`).forEach(n=>n.classList.add('is-sel'));
    snd();o.onSelect&&o.onSelect(r.x);if(theme==='manager')root._pause=r});
}
const selIdx=(rels,sel)=>rels.findIndex(r=>r.x===sel);

/* ---------- GUARD: hologram sitemap ---------- */
function guard(o){const rels=o.rels,root=document.createElement('div');root.className='r14r r14r-guard';
  root.innerHTML=`<div class="g-head"><span>CUSTIA SEC-NET // RELATION MAP</span><span>LIVE ●</span></div><div class="g-scroll"><div class="g-tree"><svg></svg></div></div>`;
  const sc=root.querySelector('.g-scroll'),T=root.querySelector('.g-tree'),S=T.querySelector('svg');
  function lay(anim){const W=Math.max(sc.clientWidth||700,rels.length*118,260);T.style.width=W+'px';T.querySelectorAll('.g-node').forEach(n=>n.remove());
    const groups={};rels.forEach((r,i)=>(groups[r.label]||=[]).push(i));const cats=Object.keys(groups),root0={x:W/2,y:90};
    const elbow=(a,b)=>{const my=(a.y+b.y)/2;return`M${a.x} ${a.y}V${my}H${b.x}V${b.y}`};
    const slot=W/Math.max(rels.length,1);let li=0;const paths=[],nodes=[];
    cats.forEach(c=>{const ids=groups[c],xs=ids.map(()=>slot*(li++ +.5)),cx=(xs[0]+xs[xs.length-1])/2,col=rels[ids[0]].color;
      paths.push([elbow({x:root0.x,y:root0.y+72},{x:cx,y:264}),1]);nodes.push({html:`<div class="g-cat" style="color:${col}">${esc(c).toUpperCase()}</div>`,x:cx,y:280,lv:1});
      ids.forEach((ri,k)=>{paths.push([elbow({x:cx,y:296},{x:xs[k],y:384}),2]);nodes.push({ri,x:xs[k],y:460,lv:2})})});
    S.innerHTML=paths.map(([d,l])=>`<path d="${d}" data-l="${l}"/>`).join('');
    const mk=(n,cls,html,attr='')=>{const d=document.createElement(n.ri!=null?'button':'div');if(n.ri!=null){d.type='button';d.dataset.ri=n.ri}d.className='g-node '+cls;d.style.left=n.x+'px';d.style.top=n.y+'px';d.innerHTML=html;T.append(d);return d};
    const rn=mk(root0,'g-root',`<div class="g-box g-flick"><img src="${esc(pic(o.owner.portrait))}" alt=""><b>${esc(o.owner.name).toUpperCase()}</b><span>${esc(o.owner.sub)}</span></div>`);
    const els=nodes.map(n=>{if(n.ri==null)return[mk(n,'',n.html),1];const r=rels[n.ri];const b=mk(n,o.sel===r.x?'is-sel':'',`<div class="g-box"><img src="${esc(pic(r.portrait))}" alt=""><b>${esc(r.name).toUpperCase()}</b><span>#${esc(r.no)}</span></div>`);return[b,2]});
    const on=(e,d)=>anim?setTimeout(()=>e.classList.add('on'),d):e.classList.add('on');
    on(rn,60);[1,2].forEach(l=>{S.querySelectorAll(`[data-l="${l}"]`).forEach(p=>on(p,150+l*450));els.filter(e=>e[1]===l).forEach((e,i)=>on(e[0],400+l*450+i*80))});
    requestAnimationFrame(()=>{sc.scrollLeft=(W-sc.clientWidth)/2})}
  root._lay=lay;
  if(!rels.length){T.insertAdjacentHTML('afterend',empty());}
  requestAnimationFrame(()=>{lay(true);blip(90,700,'sawtooth',.03)});
  root._replay=()=>lay(true);
  let rt;root._resize=()=>{clearTimeout(rt);rt=setTimeout(()=>lay(false),150)};
  selectable(root,'guard',rels,o);return root}

/* ---------- TEACHER: yearbook ---------- */
function teacher(o){const rels=o.rels,root=document.createElement('div');root.className='r14r r14r-teacher';
  const words=String(o.owner.name||'').split(/\s+/);const season=['Spring','Summer','Fall','Winter'];
  root.innerHTML=`<div class="t-page"><div class="t-head"><div class="t-photo t-me"><span class="t-l hand"><em>Homeroom</em><em>Custia</em></span><div class="t-frame" style="--r:-1deg"><img src="${esc(pic(o.owner.portrait))}" alt=""></div><span class="t-rgt hand"><em>${esc(o.owner.sub)}</em><em>${new Date().getFullYear()}</em></span></div>
   <h2>${words.map(esc).join('<br>')}<small>${TH()?'— และผู้คนที่อยู่ในปีนี้ของฉัน':'— and the people who shaped my year'}</small></h2></div>
   <div class="t-grid">${rels.map((r,i)=>`<button type="button" class="t-photo${o.sel===r.x?' is-sel':''}" data-ri="${i}" style="animation-delay:${.12+i*.07}s"><span class="t-l hand"><em>${esc(r.label)}</em><em>${esc(r.name)}</em></span><div class="t-frame" style="--r:${((i*37)%7-3)*.5}deg"><img src="${esc(pic(r.portrait))}" alt="${esc(r.name)}"></div><span class="t-rgt hand"><em>No. ${esc(r.no)}</em><em>${season[i%4]}</em></span></button>`).join('')}</div>
   ${rels.length?'':empty()}<div class="t-foot"><span>CUSTIA ACADEMY · YEARBOOK</span><span>p.${rels.length*3+1}</span></div></div>`;
  root._replay=()=>{root.querySelectorAll('.t-photo').forEach(n=>{n.style.animation='none';n.offsetWidth;n.style.animation=''})};
  selectable(root,'teacher',rels,o);return root}

/* ---------- DOCTOR: cards ← doctor ---------- */
function doctor(o){const rels=o.rels,root=document.createElement('div');root.className='r14r r14r-doctor';
  root.innerHTML=`<svg class="d2-svg"><defs><filter id="r14rough"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></defs><g filter="url(#r14rough)"></g></svg>
   <div class="d2-list">${rels.map((r,i)=>`<button type="button" class="d2-card${o.sel===r.x?' is-sel':''}" data-ri="${i}" style="--c:${r.color}"><img src="${esc(pic(r.portrait))}" alt=""><div><span class="k hand">${esc(r.label)}</span><b>${esc(r.name).toUpperCase()} · No. ${esc(r.no)}</b>${r.note?`<p>${esc(r.note).slice(0,140)}</p>`:''}</div></button>`).join('')||empty()}</div>
   <div class="d2-me"><img src="${esc(pic(o.owner.portrait))}" alt=""><span class="nm hand">${esc(o.owner.name)}</span><small>${esc(o.owner.sub)}</small></div>`;
  const G=root.querySelector('.d2-svg g');
  function draw(anim){if(!root.isConnected)return;const cards=[...root.querySelectorAll('.d2-card')];const wr=root.getBoundingClientRect(),m=root.querySelector('.d2-me img').getBoundingClientRect();
    const sx=m.left-wr.left-10,sy=m.top-wr.top+m.height/2;
    G.innerHTML=cards.map((c,i)=>{const r=c.getBoundingClientRect(),ex=r.right-wr.left+14,ey=r.top-wr.top+r.height/2,mx=(sx+ex)/2,cy=(sy+ey)/2+(i%2?-10:10);
      const a=Math.atan2(ey-cy,ex-mx),h=16;return`<path d="M${sx} ${sy}Q${mx} ${cy} ${ex} ${ey}" data-i="${i}"/><path class="hd" d="M${ex-Math.cos(a+.45)*h} ${ey-Math.sin(a+.45)*h}L${ex} ${ey}L${ex-Math.cos(a-.45)*h} ${ey-Math.sin(a-.45)*h}" data-i="${i}"/>`}).join('');
    if(anim&&G.animate)G.querySelectorAll('path').forEach(p=>{const L=p.getTotalLength(),i=+p.dataset.i,hd=p.classList.contains('hd');p.style.strokeDasharray=L;p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:hd?180:650,delay:250+i*200+(hd?650:0),fill:'backwards',easing:'ease-out'})})}
  root._replay=()=>{root.querySelectorAll('.d2-card').forEach((c,i)=>{c.classList.remove('on');setTimeout(()=>c.classList.add('on'),120+i*200)});requestAnimationFrame(()=>draw(true))};
  let rt;root._resize=()=>{clearTimeout(rt);rt=setTimeout(()=>draw(false),80)};
  root.querySelectorAll('img').forEach(im=>im.addEventListener('load',root._resize,{once:true}));
  requestAnimationFrame(root._replay);
  selectable(root,'doctor',rels,o);return root}

/* ---------- MANAGER: space ---------- */
function manager(o){const rels=o.rels,root=document.createElement('div');root.className='r14r r14r-manager';
  const kinds=[...new Set(rels.map(r=>r.label))];
  root.innerHTML=`<canvas></canvas><div class="m-legend">${kinds.map(k=>`<span style="--c:${rels.find(r=>r.label===k).color}">${esc(k).toUpperCase()}</span>`).join('')}</div><div class="m-sun"><img src="${esc(pic(o.owner.portrait))}" alt=""><b>${esc(o.owner.name).toUpperCase()}</b></div>${rels.length?'':empty()}`;
  const cv=root.querySelector('canvas'),ctx=cv.getContext('2d');
  const BASE={Lover:.38,Friend:.58,Enemy:.78};const orbOf=r=>BASE[r.label]||.97;
  const by={};rels.forEach((r,i)=>(by[orbOf(r)]||=[]).push(i));
  const pls=[];Object.entries(by).forEach(([orb,ids])=>ids.forEach((ri,k)=>{const r=rels[ri],b=document.createElement('button');b.type='button';b.dataset.ri=ri;b.className='m-pl'+(o.sel===r.x?' is-sel':'');b.style.setProperty('--c',r.color);b.style.setProperty('--s',(+orb<.5?56:+orb>.9?42:50)+'px');
    b.innerHTML=`<img src="${esc(pic(r.portrait))}" alt=""><b>${esc(r.name)}</b><i>${esc(r.label).toUpperCase()}</i>`;root.append(b);pls.push({r,b,orb:+orb,ang:k/ids.length*Math.PI*2+ +orb*3,spd:.00018/ +orb})}));
  root._pause=rels.find(r=>r.x===o.sel)||null;
  const stars=Array.from({length:200},()=>({x:Math.random(),y:Math.random(),z:Math.random()*1.4+.2,t:Math.random()*6}));
  let w=0,h=0,spin=0,drag=null,shoot=null,last=performance.now();
  function size(){const D=Math.min(2,devicePixelRatio||1);w=root.clientWidth;h=root.clientHeight;cv.width=w*D;cv.height=h*D;ctx.setTransform(D,0,0,D,0,0)}
  root._resize=size;
  root.addEventListener('pointerdown',e=>{if(e.target.closest('.m-pl'))return;drag={x:e.clientX,s:spin}});
  const mv=e=>{if(drag)spin=drag.s+(e.clientX-drag.x)*.006},up=()=>{drag=null};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
  function loop(now){if(!root.isConnected){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);return}
    requestAnimationFrame(loop);if(root.clientWidth!==w||root.clientHeight!==h)size();const dt=Math.min(64,now-last);last=now;
    ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2,tilt=h>w?.92:.42,R=Math.min(w*.47,h*.44/tilt);
    for(const s of stars){const a=.35+.65*Math.abs(Math.sin(now/900+s.t));ctx.fillStyle=`rgba(220,230,255,${a*s.z*.6})`;ctx.fillRect(s.x*w,s.y*h,s.z,s.z)}
    if(!shoot&&Math.random()<.004)shoot={x:Math.random()*w,y:Math.random()*h*.4,l:0};
    if(shoot){shoot.l+=dt*.6;const g=ctx.createLinearGradient(shoot.x,shoot.y,shoot.x-120,shoot.y-50);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=g;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(shoot.x+shoot.l,shoot.y+shoot.l*.42);ctx.lineTo(shoot.x+shoot.l-120,shoot.y+shoot.l*.42-50);ctx.stroke();if(shoot.l>500)shoot=null}
    [.38,.58,.78,.97].forEach((q,i)=>{ctx.strokeStyle=`rgba(140,160,255,${.22-i*.03})`;ctx.setLineDash(i%2?[2,6]:[]);ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,R*q,R*q*tilt,0,0,Math.PI*2);ctx.stroke()});ctx.setLineDash([]);
    for(const p of pls){if(root._pause!==p.r&&!drag)p.ang+=p.spd*dt;const a=p.ang+spin,x=cx+Math.cos(a)*R*p.orb,y=cy+Math.sin(a)*R*p.orb*tilt,front=Math.sin(a)>0,sc=.78+.32*(Math.sin(a)+1)/2;
      p.b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;p.b.style.zIndex=front?6:2;p.b.style.opacity=front?1:.72;
      if(root._pause===p.r){ctx.strokeStyle=p.r.color;ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=1}}}
  requestAnimationFrame(()=>{size();requestAnimationFrame(loop)});
  root._replay=()=>{};
  selectable(root,'manager',rels,o);return root}


/* ---------- JUDGE: witness stand ---------- */
function judge(o){const rels=o.rels,root=document.createElement('div');root.className='r14r r14r-judge';
  root.innerHTML=`<div class="j-bench"><img src="${esc(pic(o.owner.portrait))}" alt=""><div class="desk"><small>THE BENCH</small><b>${esc(o.owner.name)}</b><small>${TH()?'พยานที่ถูกเรียก':'WITNESSES CALLED'}: ${rels.length}</small></div></div>
   <div class="j-floor">${rels.map((r,i)=>`<button type="button" class="j-stand${o.sel===r.x?' is-sel':''}" data-ri="${i}" style="--c:${r.color}"><img class="bust" src="${esc(pic(r.portrait))}" alt=""><span class="box"><span class="plq">${esc(r.name)}</span><span class="no">No. ${esc(r.no)}</span><span class="rk">${esc(r.label).toUpperCase()}</span></span></button>`).join('')||empty()}</div>`;
  const fl=root.querySelector('.j-floor');
  root._replay=()=>{fl.querySelectorAll('.j-stand').forEach((x,i)=>{x.classList.remove('in');setTimeout(()=>x.classList.add('in'),120+i*110)})};
  requestAnimationFrame(root._replay);
  root.addEventListener('click',e=>{const b=e.target.closest('.j-stand');if(!b)return;fl.classList.add('focus');gavel()});
  selectable(root,'judge',rels,o);return root}
function gavel(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;const t=ac.currentTime;[0,.16].forEach(d=>{const n=ac.sampleRate*.12,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,6);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=.8;s.connect(f).connect(g).connect(ac.destination);s.start(t+d)})}catch(e){}}

const B={guard,teacher,doctor,manager,judge};
let current=null;
addEventListener('resize',()=>{if(current&&current.isConnected&&current._resize)current._resize()});
function build(theme,o){if(!B[theme])return null;if(!document.querySelector('link[href^="rel-roles14.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='rel-roles14.css?v=2';document.head.append(l)}
  const el=B[theme](o);current=el;return el}
const api={build,themes:Object.keys(B),replay(){if(current&&current.isConnected&&current._replay)current._replay()},
  // Stage 14.55: other files can add boards (seven-rel14.js)
  register(name,fn){B[name]=fn;if(!api.themes.includes(name))api.themes.push(name)},
  h:{esc,pic,empty,TH,blip,selectable,selIdx}};
window.custiaRel14=api;
})();
