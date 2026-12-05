/* CUSTIA Stage 14.55 — Relationship boards for The Seven (one per seat).
   111 Sanguis = manager (space, in rel-roles14.js)
   222 Frolic = gallery wall · 333 Sitis = dining table · 444 Tabes = dark-room evidence wall
   555 Chen = under the sea · 666 Gaki = treasure chest · 777 Len = dream (sheep)
   Needs rel-roles14.js first. Same contract: build(theme, {owner, rels, sel, onSelect}). */
(function(){
'use strict';
const R14=window.custiaRel14;if(!R14||!R14.register||R14.themes.includes('tabes'))return;
const {esc,pic,empty,TH,blip,selectable}=R14.h;
const SEATS={'222':'frolic','333':'sitis','444':'tabes','555':'chen','666':'gaki','777':'len'};
const NAMES={frolic:'frolic',sitis:'sitis',tabes:'tabes',chen:'chen',gaki:'gaki',len:'len'};
function assets(){
  if(!document.querySelector('link[href^="seven-rel14.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='seven-rel14.css?v=2';document.head.append(l)}
  if(!document.querySelector('link[data-s7font]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.s7font='1';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Mali:wght@500;600&family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;1,500&display=swap';document.head.append(l)}
}
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const short=(s,n)=>{s=String(s||'').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
function relBtn(cls,i,sel,html){const b=mk('button','s7b '+cls+(sel?' is-sel':''),html);b.type='button';b.dataset.ri=i;return b}
function shell(name,o){const root=mk('div','r14r s7 s7-'+name);root.dataset.s7=name;return root}
function sizeWatch(root,fn){let w=0,h=0,t=0;const ro=new ResizeObserver(()=>{const W=root.clientWidth;if(Math.abs(W-w)<2)return;w=W;clearTimeout(t);t=setTimeout(()=>fn(W),60)});ro.observe(root);root._resize=()=>fn(root.clientWidth);return ro}
function loop(root,fn){let last=performance.now();const f=now=>{if(!root.isConnected&&root._started)return;if(root.isConnected)root._started=true;const dt=Math.min(64,now-last);last=now;fn(now,dt);requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ================= TABES · dark room evidence wall ================= */
function tabes(o){const rels=o.rels,root=shell('tabes',o);
  root.innerHTML=`<div class="tb-wall"></div><svg class="tb-str"></svg><div class="tb-items"></div><div class="tb-light"></div><div class="tb-head">CASE FILE · ${esc(o.owner.name).toUpperCase()}</div>`;
  const items=root.querySelector('.tb-items'),svg=root.querySelector('.tb-str');
  const me=mk('div','tb-me',`<div class="tb-folder"><span class="tb-clip"></span><div class="tb-pol tb-pol-me"><span class="tb-pin"></span><div class="tb-photo"><img src="${esc(pic(o.owner.portrait))}" alt=""></div><b>${esc(o.owner.name)}</b></div><p class="tb-scr">${TH()?'คนที่ฉันจับตาดู':'people I keep watching'}</p></div><span class="tb-seal"></span>`);
  items.append(me);
  const pols=rels.map((r,i)=>{const b=relBtn('tb-pol',i,o.sel===r.x,`<span class="tb-pin"></span><div class="tb-photo"><img src="${esc(pic(r.portrait))}" alt=""></div><b>${esc(r.name)}</b><i style="color:${esc(r.color)}">${esc(r.label)}</i>`);
    const note=mk('span','tb-note',esc(short(r.note||(TH()?'…ยังไม่รู้จะคิดยังไง':'…still deciding'),90)));note.style.setProperty('--nr',((rnd(i+9)-.5)*14).toFixed(1)+'deg');note.style.setProperty('--nc',['#f6e27a','#f4c6cf','#cfe8b8','#f3e9d6'][i%4]);b.append(note);
    b.style.setProperty('--r',((rnd(i)-.5)*12).toFixed(1)+'deg');items.append(b);return b});
  if(!rels.length)items.insertAdjacentHTML('beforeend',empty());
  let pins=[];
  function lay(W){const narrow=W<680,n=rels.length,pw=narrow?118:136,ph=pw*1.22;
    let mx,my,H,pos=[];
    if(narrow){const cols=W<420?2:3,cw=W/cols,rows=Math.ceil(n/cols);mx=W/2;my=40;H=Math.max(560,330+rows*(ph+120));
      for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);pos.push([cw*(c+.5)+(rnd(i+3)-.5)*cw*.18,330+r*(ph+120)+(rnd(i+5)-.5)*30])}}
    else{const x0=W*.36,x1=W-90,cols=Math.max(2,Math.min(5,Math.ceil(Math.sqrt(n*1.5)))),cw=(x1-x0)/cols,rows=Math.max(1,Math.ceil(n/cols));H=Math.max(620,80+rows*(ph+130));mx=W*.17;my=H/2-150;
      for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);pos.push([x0+cw*(c+.5)+(rnd(i+3)-.5)*cw*.3,70+r*(ph+130)+(rnd(i+5)-.5)*30])}}
    root.style.height=H+'px';me.style.left=mx+'px';me.style.top=my+'px';
    pols.forEach((b,i)=>{b.style.width=pw+'px';b.style.left=pos[i][0]+'px';b.style.top=pos[i][1]+'px'});
    pins=pos.map(p=>[p[0],p[1]+8]);const mp=[mx,my+(narrow?28:34)];
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    svg.innerHTML=pins.map((p,i)=>{const sx=(mp[0]+p[0])/2,sy=(mp[1]+p[1])/2+24;return`<path data-ri="${i}" class="${o.sel===rels[i].x?'is-sel':''}" d="M${mp[0]} ${mp[1]}Q${sx} ${sy} ${p[0]} ${p[1]}"/>`}).join('')+
      pins.slice(1).map((p,i)=>rels[i+1].label===rels[i].label?`<path class="tb-link" d="M${pins[i][0]} ${pins[i][1]}Q${(pins[i][0]+p[0])/2} ${(pins[i][1]+p[1])/2+18} ${p[0]} ${p[1]}"/>`:'').join('');
  }
  sizeWatch(root,lay);requestAnimationFrame(()=>lay(root.clientWidth||900));
  // flashlight
  let tx=.3,ty=.4,cx=.3,cy=.4,idle=0;
  root.addEventListener('pointermove',e=>{const r=root.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;idle=performance.now()});
  const L=root.querySelector('.tb-light');
  loop(root,now=>{if(now-idle>2500){tx=.5+Math.cos(now/3200)*.32;ty=.45+Math.sin(now/2300)*.25}cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;L.style.setProperty('--lx',(cx*100).toFixed(2)+'%');L.style.setProperty('--ly',(cy*100).toFixed(2)+'%')});
  root.addEventListener('click',e=>{if(e.target.closest('[data-ri]'))blip(180,120,'triangle',.05)});
  root._replay=()=>{pols.forEach((b,i)=>{b.classList.remove('in');setTimeout(()=>b.classList.add('in'),80+i*90)})};requestAnimationFrame(root._replay);
  selectable(root,'tabes',rels,o);return root}

/* ================= GAKI · treasure chest ================= */
const CROWN=`<svg class="gk-crown" viewBox="0 0 120 70" aria-hidden="true"><defs><linearGradient id="gkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#e3b43c"/><stop offset="1" stop-color="#8a5a12"/></linearGradient></defs><path d="M6 64L12 18L36 42L60 6L84 42L108 18L114 64Z" fill="url(#gkg)" stroke="#5a3a08" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="56" width="108" height="12" rx="3" fill="url(#gkg)" stroke="#5a3a08" stroke-width="2.5"/><circle cx="60" cy="6" r="6" fill="#ff2a4d" stroke="#5a3a08" stroke-width="2"/><circle cx="12" cy="18" r="5" fill="#4fd3ff" stroke="#5a3a08" stroke-width="2"/><circle cx="108" cy="18" r="5" fill="#4fd3ff" stroke="#5a3a08" stroke-width="2"/><circle cx="60" cy="62" r="4.5" fill="#7dff9a" stroke="#5a3a08" stroke-width="1.5"/><circle cx="36" cy="62" r="3.5" fill="#ff2a4d"/><circle cx="84" cy="62" r="3.5" fill="#ff2a4d"/></svg>`;
function gaki(o){const rels=o.rels,root=shell('gaki',o);
  root.innerHTML=`<div class="gk-dust"></div><div class="gk-glow"></div><div class="gk-chest"><div class="gk-lid"></div><div class="gk-inner"></div><div class="gk-body"><span class="gk-lock"></span></div></div><div class="gk-coins"></div><div class="gk-me">${CROWN}<div class="gk-face"><img src="${esc(pic(o.owner.portrait))}" alt=""></div><b>${esc(o.owner.name).toUpperCase()}</b><small>${TH()?'มงกุฎ':'THE CROWN'}</small></div><div class="gk-head">${TH()?'สมบัติของ':'THE HOARD OF'} ${esc(o.owner.name).toUpperCase()} · ${rels.length}</div>`;
  const coins=root.querySelector('.gk-coins');for(let i=0;i<26;i++){const c=mk('i');c.style.left=(4+rnd(i)*92)+'%';c.style.bottom=(rnd(i+40)*14)+'%';c.style.setProperty('--s',(10+rnd(i+80)*12).toFixed(0)+'px');c.style.animationDelay=(rnd(i+7)*3).toFixed(2)+'s';coins.append(c)}
  const cuts=['gk-c1','gk-c2','gk-c3','gk-c4'];
  const gems=rels.map((r,i)=>{const b=relBtn('gk-gem '+cuts[i%4],i,o.sel===r.x,`<span class="gk-stone" style="--c:${esc(r.color)}"><img src="${esc(pic(r.portrait))}" alt=""><em></em></span><b>${esc(r.name)}</b><i>${esc(r.label)}</i>`);b.style.animationDelay=(rnd(i)*2.5).toFixed(2)+'s';root.append(b);return b});
  if(!rels.length)root.insertAdjacentHTML('beforeend',empty());
  const me=root.querySelector('.gk-me'),chest=root.querySelector('.gk-chest');
  function lay(W){const narrow=W<640,n=rels.length,H=narrow?Math.max(620,520+Math.max(0,n-6)*60):Math.max(600,560+Math.max(0,n-12)*40);root.style.height=H+'px';
    const cx=W/2,chestTop=H-(narrow?190:210),crownY=chestTop-(narrow?110:120);
    me.style.left=cx+'px';me.style.top=crownY+'px';chest.style.left=cx+'px';chest.style.top=chestTop+'px';
    // gems: arcs around the crown, outer rings for more
    if(narrow){const cols=W<380?3:4,rows=Math.ceil(n/cols),H2=Math.max(640,460+rows*118);root.style.height=H2+'px';const ct=H2-190,cy2=ct-110;me.style.top=cy2+'px';chest.style.top=ct+'px';
      gems.forEach((g,k)=>{const r=Math.floor(k/cols),c=k%cols,inRow=Math.min(cols,n-r*cols),cw=W/cols;g.style.left=(W/2+(c-(inRow-1)/2)*cw)+'px';g.style.top=(cy2-165-(rows-1-r)*118)+'px'});return}
    const per=9;let i=0;
    for(let ring=0;i<n;ring++){const cnt=Math.min(per+ring*3,n-i),rx=(narrow?W*.36:Math.min(W*.36,380))+ring*(narrow?40:70),ry=(narrow?230:250)+ring*70;
      for(let k=0;k<cnt;k++,i++){const u=cnt===1?0:(k/(cnt-1))*2-1;const x=cx+u*rx,y=crownY+40-Math.sqrt(Math.max(0,1-u*u))*ry*.85;
        gems[i].style.left=Math.max(50,Math.min(W-50,x))+'px';gems[i].style.top=Math.max(60,y)+'px'}}
  }
  sizeWatch(root,lay);requestAnimationFrame(()=>lay(root.clientWidth||900));
  root.addEventListener('click',e=>{if(e.target.closest('[data-ri]')){blip(1320,1980,'sine',.035);setTimeout(()=>blip(1760,2640,'sine',.025),70)}});
  root._replay=()=>{gems.forEach((b,i)=>{b.classList.remove('in');setTimeout(()=>b.classList.add('in'),200+i*80)})};requestAnimationFrame(root._replay);
  selectable(root,'gaki',rels,o);return root}

/* ================= SITIS · dining table ================= */
const CUT=`<svg class="st-fork" viewBox="0 0 14 90" aria-hidden="true"><path d="M2 2v24q0 8 5 9v53h1V35q5-1 5-9V2h-1v22h-1V2H10v22H9V2H8v22H7V2H6v22H5V2H4v22H3V2z" fill="currentColor"/></svg><svg class="st-knife" viewBox="0 0 14 90" aria-hidden="true"><path d="M5 2q7 6 7 30v8H8v48H6V40Q3 38 3 30V8q0-6 2-6z" fill="currentColor"/></svg>`;
function sitis(o){const rels=o.rels,root=shell('sitis',o);
  root.innerHTML=`<div class="st-head">${TH()?'โต๊ะอาหารของ':'THE TABLE OF'} ${esc(o.owner.name).toUpperCase()} · ${TH()?'เมนูคืนนี้':"TONIGHT'S MENU"}</div><div class="st-room"><div class="st-table"><div class="st-host"><div class="st-chair"><span><img src="${esc(pic(o.owner.portrait))}" alt=""></span></div><b>${esc(o.owner.name)}</b><small>${TH()?'เจ้าของโต๊ะ':'HOST'}</small></div><div class="st-cloth"><div class="st-runner"><i class="st-candle"></i><i class="st-candle"></i><i class="st-candle"></i></div><div class="st-plates"></div></div></div></div>`;
  const box=root.querySelector('.st-plates');
  rels.forEach((r,i)=>{const b=relBtn('st-seat',i,o.sel===r.x,`<span class="st-plate"><span class="st-food"><img src="${esc(pic(r.portrait))}" alt=""></span><span class="st-cloche"></span><span class="st-steam"><i></i><i></i><i></i></span>${CUT}<span class="st-glass" style="--c:${esc(r.color)}"></span></span><span class="st-card"><b>${esc(r.name)}</b><i style="color:${esc(r.color)}">${esc(r.label)}</i></span>`);b.style.animationDelay=(.1+i*.07)+'s';box.append(b)});
  if(!rels.length)box.insertAdjacentHTML('beforeend',empty());
  function lay(W){root.classList.toggle('is-v',W<720)}
  sizeWatch(root,lay);lay(root.clientWidth||900);
  root.addEventListener('click',e=>{if(e.target.closest('[data-ri]')){blip(2200,2150,'sine',.04);setTimeout(()=>blip(1600,1580,'sine',.03),120)}});
  root._replay=()=>{box.querySelectorAll('.st-seat').forEach(b=>{b.style.animation='none';b.offsetWidth;b.style.animation=''})};
  selectable(root,'sitis',rels,o);return root}

/* ================= FROLIC · emerald gallery wall ================= */
const ORN=`<svg class="fr-orn" viewBox="0 0 120 40" aria-hidden="true"><path d="M60 4c6 8 14 10 20 6-2 8 6 16 18 12-6 10-24 12-32 4l-6 10-6-10c-8 8-26 6-32-4 12 4 20-4 18-12 6 4 14 2 20-6z" fill="url(#frg)" stroke="#5b4313" stroke-width="1.2"/><defs><linearGradient id="frg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b0"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#7d5c1c"/></linearGradient></defs></svg>`;
function frolic(o){const rels=o.rels,root=shell('frolic',o);
  root.innerHTML=`<div class="fr-head">${TH()?'แกลเลอรีส่วนตัวของ':'THE PRIVATE GALLERY OF'} ${esc(o.owner.name).toUpperCase()}</div><div class="fr-hang"></div><div class="fr-wain"></div>`;
  const hang=root.querySelector('.fr-hang'),shapes=['fr-rect','fr-oval','fr-arch','fr-sq','fr-tall'];
  const frame=(cls,img,name,sub,col,orn)=>`<span class="fr-frame ${cls}">${orn?ORN:''}<span class="fr-mat"><img src="${esc(img)}" alt=""></span></span><span class="fr-plq"><b>${esc(name)}</b>${sub?`<i style="--c:${esc(col||'#c9a24b')}">${esc(sub)}</i>`:''}</span>`;
  const btns=rels.map((r,i)=>{const b=relBtn('fr-piece',i,o.sel===r.x,frame(shapes[i%5],pic(r.portrait),r.name,r.label,r.color,i%3===1));b.style.setProperty('--dy',((rnd(i)-.5)*46).toFixed(0)+'px');b.style.animationDelay=(.15+i*.08)+'s';return b});
  const me=mk('div','fr-piece fr-me',`<span class="fr-lamp"></span>${frame('fr-oval fr-big',pic(o.owner.portrait),o.owner.name,'',null,true)}`);
  const L=mk('div','fr-side'),Rr=mk('div','fr-side');btns.forEach((b,i)=>(i%2?Rr:L).append(b));hang.append(L,me,Rr);
  if(!rels.length)hang.insertAdjacentHTML('beforeend',empty());
  root.addEventListener('click',e=>{if(e.target.closest('[data-ri]'))blip(784,1175,'triangle',.035)});
  root._replay=()=>{btns.forEach(b=>{b.style.animation='none';b.offsetWidth;b.style.animation=''})};
  selectable(root,'frolic',rels,o);return root}

/* ================= CHEN · under the sea ================= */
const FISH=new Path2D('M0 0C14-10 34-10 46 0C34 10 14 10 0 0ZM44 0L60-10L56 0L60 10Z');
const SHARK=new Path2D('M0 0C20-14 70-18 120-10L150-34L148-8C170-6 186-2 200 2L230-16L222 4L232 22L198 8C180 14 150 18 120 16L108 30L104 16C60 16 20 10 0 0Z');
function chen(o){const rels=o.rels,root=shell('chen',o);
  root.innerHTML=`<canvas></canvas><div class="ch-head">${TH()?'ใต้ทะเลของ':'BENEATH THE TIDE ·'} ${esc(o.owner.name).toUpperCase()}</div><div class="ch-me"><div class="ch-bub ch-bub-me"><img src="${esc(pic(o.owner.portrait))}" alt=""></div><b>${esc(o.owner.name).toUpperCase()}</b></div>`;
  const cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),me=root.querySelector('.ch-me');
  const bubs=rels.map((r,i)=>{const b=relBtn('ch-pl',i,o.sel===r.x,`<span class="ch-bub" style="--c:${esc(r.color)}"><img src="${esc(pic(r.portrait))}" alt=""></span><b>${esc(r.name)}</b><i style="color:${esc(r.color)}">${esc(r.label)}</i>`);root.append(b);return{b,r,i,ph:rnd(i)*6.28,sp:.4+rnd(i+2)*.5}});
  if(!rels.length)root.insertAdjacentHTML('beforeend',empty());
  let W=0,H=0,D=1,home=[];const bubbles=Array.from({length:45},(_,i)=>({x:rnd(i),y:rnd(i+50),r:1.5+rnd(i+90)*4,s:.02+rnd(i+130)*.05}));
  const fishes=Array.from({length:3},(_,i)=>({x:-.3-i*.5,y:.2+i*.22,s:.6+i*.25,v:.00004+i*.00001,dir:i%2?-1:1,n:5+i*2}));
  let shark={x:-.6,y:.35,v:.000045,dir:1,s:1};
  function lay(w){W=w;const narrow=W<640,n=rels.length;H=narrow?Math.max(640,420+n*44):Math.max(600,480+Math.max(0,n-10)*30);root.style.height=H+'px';D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;
    const cx=W/2,cy=H*.48;me.style.left=cx+'px';me.style.top=cy+'px';
    const rings=[narrow?8:10,narrow?10:14];home=[];let k=0;
    for(let ring=0;k<n;ring++){const cnt=Math.min(rings[ring]||16,n-k),rx=(narrow?W*.34:Math.min(W*.33,330))+ring*(narrow?30:90),ry=(narrow?H*.28:H*.3)+ring*60;
      for(let j=0;j<cnt;j++,k++){const a=-Math.PI/2+j/cnt*Math.PI*2+ring*.4;home.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}}}
  sizeWatch(root,lay);requestAnimationFrame(()=>lay(root.clientWidth||900));
  let pause=rels.find(r=>r.x===o.sel)||null;root.addEventListener('click',e=>{const b=e.target.closest('[data-ri]');if(b){pause=rels[+b.dataset.ri];blip(420,840,'sine',.04)}});
  loop(root,(now,dt)=>{if(!W)return;ctx.setTransform(D,0,0,D,0,0);
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1aa0c2');g.addColorStop(.35,'#0b5c86');g.addColorStop(1,'#020f1f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // light rays
    ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=W*(.1+i*.17)+Math.sin(now/4000+i)*40;const gr=ctx.createLinearGradient(0,0,0,H*.8);gr.addColorStop(0,'rgba(190,240,255,.16)');gr.addColorStop(1,'rgba(190,240,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x-20,0);ctx.lineTo(x+30,0);ctx.lineTo(x+140+i*10,H*.8);ctx.lineTo(x+40,H*.8);ctx.closePath();ctx.fill()}ctx.restore();
    // shadows: fish schools + shark
    ctx.fillStyle='rgba(2,14,30,.42)';
    for(const f of fishes){f.x+=f.v*dt*f.dir*(1/f.s);if(f.dir>0&&f.x>1.4)f.x=-.4;if(f.dir<0&&f.x<-.4)f.x=1.4;
      for(let j=0;j<f.n;j++){ctx.save();ctx.translate(f.x*W+(j%3)*26*f.dir+Math.sin(now/600+j)*4,f.y*H+Math.floor(j/3)*16+(j%2)*7);ctx.scale(-f.dir*.45*f.s,.45*f.s);ctx.fill(FISH);ctx.restore()}}
    shark.x+=shark.v*dt*shark.dir;if(shark.x>1.6||shark.x<-.8){shark.dir*=-1;shark.y=.18+Math.random()*.55;shark.s=.8+Math.random()*.7}
    ctx.save();ctx.fillStyle='rgba(1,8,20,.5)';ctx.filter='blur(2px)';ctx.translate(shark.x*W,shark.y*H+Math.sin(now/900)*8);ctx.scale(-shark.dir*shark.s*(W<640?.6:1),shark.s*(W<640?.6:1));ctx.translate(-115,0);ctx.fill(SHARK);ctx.restore();
    // seaweed + sand
    ctx.fillStyle='#0a1a1f';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=40)ctx.lineTo(x,H-18-Math.sin(x*.05)*6);ctx.lineTo(W,H);ctx.fill();
    ctx.strokeStyle='rgba(20,80,60,.75)';ctx.lineWidth=5;ctx.lineCap='round';for(let i=0;i<14;i++){const x=W*rnd(i+200),hh=60+rnd(i+220)*110;ctx.beginPath();ctx.moveTo(x,H-12);for(let s=1;s<=8;s++){ctx.lineTo(x+Math.sin(now/1100+s*.6+i)*s*2.2,H-12-hh*s/8)}ctx.stroke()}
    // bubbles
    ctx.strokeStyle='rgba(220,250,255,.55)';ctx.lineWidth=1;for(const b of bubbles){b.y-=b.s*dt/1000;if(b.y<-.05){b.y=1.05;b.x=Math.random()}ctx.beginPath();ctx.arc(b.x*W+Math.sin(now/700+b.r*9)*6,b.y*H,b.r,0,7);ctx.stroke()}
    // people bubbles drift
    const t=now/1000;for(const p of bubs){const h=home[p.i];if(!h)continue;if(pause!==p.r)p.ph+=dt/1000*p.sp;const x=h[0]+Math.sin(p.ph)*14,y=h[1]+Math.cos(p.ph*1.3)*12;p.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`}
    me.style.transform=`translate(-50%,-50%) translateY(${(Math.sin(t*.8)*6).toFixed(1)}px)`;
  });
  root._replay=()=>{};
  selectable(root,'chen',rels,o);return root}

/* ================= LEN · dream, sheep jump over Len ================= */
const SHEEP=`<svg class="ln-wool" viewBox="0 0 120 80" aria-hidden="true"><g fill="#fff" stroke="#d9d2ee" stroke-width="2"><circle cx="30" cy="40" r="18"/><circle cx="52" cy="28" r="20"/><circle cx="76" cy="30" r="19"/><circle cx="92" cy="44" r="16"/><circle cx="70" cy="52" r="18"/><circle cx="44" cy="54" r="18"/></g><g stroke="#3b3355" stroke-width="5" stroke-linecap="round"><path class="ln-leg1" d="M42 66v12M80 66v12"/><path class="ln-leg2" d="M54 68v11M90 62v12"/></g></svg>`;
function len(o){const rels=o.rels,root=shell('len',o);
  root.innerHTML=`<div class="ln-sky"></div><div class="ln-moon"></div><div class="ln-cloud c1"></div><div class="ln-cloud c2"></div><div class="ln-cloud c3"></div><div class="ln-head">${TH()?'ความฝันของ':'THE DREAM OF'} ${esc(o.owner.name).toUpperCase()}</div><div class="ln-count"></div><div class="ln-me"><span class="ln-z"><i>z</i><i>z</i><i>Z</i></span><div class="ln-face"><img src="${esc(pic(o.owner.portrait))}" alt=""></div><div class="ln-pillow"></div><b>${esc(o.owner.name)}</b></div><div class="ln-ground"></div><div class="ln-pen"></div>`;
  const pen=root.querySelector('.ln-pen'),me=root.querySelector('.ln-me'),cnt=root.querySelector('.ln-count');
  const sheep=rels.map((r,i)=>{const b=relBtn('ln-sheep',i,o.sel===r.x,`${SHEEP}<span class="ln-head2" style="--c:${esc(r.color)}"><img src="${esc(pic(r.portrait))}" alt=""></span><b>${esc(r.name)}</b>`);root.append(b);
    const c=relBtn('ln-chip',i,o.sel===r.x,`<img src="${esc(pic(r.portrait))}" alt=""><b>${esc(r.name)}</b><i style="color:${esc(r.color)}">${esc(r.label)}</i>`);pen.append(c);return{b,r,i}});
  if(!rels.length)root.insertAdjacentHTML('beforeend',empty());
  let W=0,H=0,cx=0,ground=0,top=0,jw=0,clock=0,hover=false,passed=0,lastIdx=-1;
  function lay(w){W=w;const narrow=W<640;H=narrow?620:600;root.style.height='auto';root.querySelector('.ln-sky').style.height=H+'px';root.style.setProperty('--sky',H+'px');
    cx=W/2;const pr=narrow?56:70;const cy=H*.5;me.style.left=cx+'px';me.style.top=cy+'px';ground=cy+pr+70;top=cy-pr-70;jw=narrow?pr+70:pr+150;root.querySelector('.ln-ground').style.top=ground+'px'}
  sizeWatch(root,lay);requestAnimationFrame(()=>lay(root.clientWidth||900));
  let pause=null;
  root.addEventListener('pointerover',e=>{hover=!!e.target.closest('.ln-sheep')});root.addEventListener('pointerleave',()=>{hover=false});
  root.addEventListener('click',e=>{const b=e.target.closest('[data-ri]');if(!b)return;const i=+b.dataset.ri;pause=rels[i];blip(600,900,'sine',.04);setTimeout(()=>blip(900,700,'sine',.03),110)});
  const T=7000;
  loop(root,(now,dt)=>{if(!W)return;const n=sheep.length;if(!n)return;if(!hover)clock+=dt;
    const gap=n>1?Math.max(1/n,.16):1,span=1+gap*(n-1);const sw=W<640?.8:1;
    sheep.forEach(s=>{let p=((clock/T)-s.i*gap)%span;if(p<0)p+=span;const vis=p<=1;s.b.style.opacity=vis?1:0;s.b.style.pointerEvents=vis?'':'none';if(!vis)return;
      const x=-90+p*(W+180),dx=(x-cx)/jw,arc=Math.max(0,1-dx*dx),y=ground-arc*(ground-top),hop=arc>0?0:Math.abs(Math.sin(p*40))*8,tilt=arc>0?-dx*22:0;
      s.b.style.transform=`translate(${x.toFixed(1)}px,${(y-hop).toFixed(1)}px) translate(-50%,-100%) rotate(${tilt.toFixed(1)}deg) scale(${sw})`;s.b.classList.toggle('air',arc>0);
      if(dx>0&&dx<.15&&lastIdx!==s.i){lastIdx=s.i;passed++;cnt.textContent=TH()?`แกะตัวที่ ${passed} · ${s.r.name}`:`SHEEP No. ${passed} · ${s.r.name}`}});
  });
  cnt.textContent=TH()?'นับแกะ…':'counting sheep…';
  root._replay=()=>{clock=0;passed=0;lastIdx=-1};
  selectable(root,'len',rels,o);return root}


/* ===== Stage 14.59 — theme-song players for The Seven (dossier page) ===== */
const PLAYER={
 frolic:(t,n)=>`<span class="s7p-dev fr"><i class="fr-handle"></i><span class="fr-body"><span class="fr-grille"><i class="fr-knob"></i></span><span class="fr-panel"><span class="fr-dial"><i class="fr-needle"></i></span><span class="fr-btns"><i></i><i></i><i></i></span></span></span><i class="fr-foot l"></i><i class="fr-foot r"></i></span>`,
 sitis:(t,n)=>`<span class="s7p-dev si"><i class="si-handle"></i><span class="si-body"><em class="si-logo">Radio</em><span class="si-heart"></span><span class="si-dial"><i class="si-needle"></i></span></span></span>`,
 gaki:(t,n)=>`<span class="s7p-dev gk"><span class="gk-lid"><em>${esc(n)}</em><i class="c1"></i><i class="c2"></i></span><span class="gk-deck"><span class="gk-rec"><span class="gk-disc"><i></i></span></span><i class="gk-arm"></i></span><span class="gk-box"><i class="gk-spk l"></i><i class="gk-latch"></i><i class="gk-spk r"></i><i class="c3"></i><i class="c4"></i></span></span>`,
 chen:(t,n)=>`<span class="s7p-dev ch"><i class="ch-glow"></i><span class="ch-lid"></span><span class="ch-deck"><span class="ch-water"><i class="ch-rec"></i></span><i class="ch-arm"></i></span><span class="ch-box"><i class="ch-knob"></i><span class="ch-lcd"><b class="s7p-time">00:00</b></span><i class="ch-knob"></i></span></span>`,
 len:(t,n,p)=>`<span class="s7p-dev ln"><span class="ln-blob"><span class="ln-top">${p?`<img src="${esc(p)}" alt="">`:'<i class="ln-art"></i>'}<span class="ln-meta"><b>${esc(t)}</b><small>${esc(n)}</small></span></span><span class="ln-bar"><b class="s7p-time">0:00</b><i><u></u></i><b class="s7p-left">-0:00</b></span><span class="ln-ctl"><i class="prev"></i><i class="play"></i><i class="next"></i></span></span><i class="ln-stem"></i><i class="ln-bud"></i></span>`,
 tabes:(t,n)=>`<span class="s7p-dev tb"><span class="tb-screen"><span class="tb-st">▶ ${TH()?'กำลังเล่น':'Now Playing'}</span><span class="tb-tt"><b>${esc(t)}</b></span><small>${esc(n)}</small><span class="tb-pr"><i></i></span><span class="tb-tm"><b class="s7p-time">0:00</b><b class="s7p-left">-0:00</b></span></span><span class="tb-wheel"><em>MENU</em><i class="prev"></i><i class="next"></i><i class="pp"></i><span class="tb-center"></span></span></span>`
};
R14.sevenPlayer=(name,title,owner,portrait)=>PLAYER[name]?PLAYER[name](title||'THEME',owner||'',portrait||'')+`<span class="s7p-cap"><b class="s7p-title">${esc(title||'THEME')}</b><span class="dz-tape-state"></span></span>`:null;

const BOARDS={tabes,gaki,sitis,frolic,chen,len};
for(const k in BOARDS)R14.register(k,o=>{assets();return BOARDS[k](o)});
// which board a Seven member uses: by seat number first, then by name
R14.sevenTheme=r=>{const no=String(r?.id??r?.onlineRow?.number??'').trim();if(SEATS[no])return SEATS[no];const n=String(r?.alias||r?.name||'').toLowerCase().trim();return NAMES[n]||null};
})();
