/* custia-maps14.js — shared map data + static renderer for every Custia safe zone.
   Used by map.html (live map) and map-card14.js (location picture in mail).
   To add a zone: add one entry to ZONES below with the same shape as 'safezone'. */
(function(){
'use strict';
const D=Math.PI/180;
// ---------- shape helpers ----------
const R=(x,y,w,h,c=0)=>c?[[x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]]:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const O=(cx,cy,r)=>R(cx-r,cy-r,2*r,2*r,r*.5858);
const C=(cx,cy,r)=>Array.from({length:32},(_,i)=>[cx+r*Math.cos(i*Math.PI/16),cy+r*Math.sin(i*Math.PI/16)]);
const L=(x1,y1,x2,y2,w)=>{const d=Math.hypot(x2-x1,y2-y1),px=-(y2-y1)/d*w/2,py=(x2-x1)/d*w/2;return[[x1+px,y1+py],[x2+px,y2+py],[x2-px,y2-py],[x1-px,y1-py]]};
const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};

function zoneBase(id,title,W,H){
  const z={id,title,W,H,M:[],OBS:[],P:[],STAIRS:[],LIFTS:[],WARPS:[],ARCH:[],HUB:null,HR:0};
  z.add=(k,n,p,lp)=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);z.M.push({k,n,p,lp,b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})};
  z.pr=(x,y,w,h)=>z.P.push({r:[x,y,w,h]});
  z.pc=(x,y,r)=>z.P.push({c:[x,y,r]});
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  z.BLD=Array.from({length:420},()=>{const w=30+rnd()*120,h=30+rnd()*110;return[rnd()*(W-w),rnd()*(H-h),w,h,['#d3d3d0','#cbcbc8','#c5c5c2','#dadad7'][Math.floor(rnd()*4)]]});
  return z;
}

const ZONES={};

// ===== 1. เซฟโซนบุคลากร (safezone) =====
ZONES.safezone=(()=>{
  const z=zoneBase('safezone','เซฟโซนบุคลากร',1800,1400);
  const HUB=z.HUB=[900,700],HR=z.HR=200,{add,pr,pc}=z;
  const fromHall=(a,x2,y2)=>L(HUB[0]+Math.cos(a)*(HR-12),HUB[1]+Math.sin(a)*(HR-12),x2,y2,44);
  add('r','The main hall',C(HUB[0],HUB[1],HR),[HUB[0],HUB[1]+150]);
  add('c','ทางเดินเหนือ',R(880,370,40,150));
  add('r','ออฟฟิศ',R(720,195,360,180,28));
  add('c','ทางเดินเหนือ',R(885,180,30,22));
  add('r','ห้องประชุม',O(900,125,60));
  add('c','ทางเดินเหนือ',R(655,245,70,30));
  add('r','ห้องวงจรปิด',R(470,200,190,120,16));
  add('c','ทางเดินลิฟท์',fromHall(-45*D,1200,400));
  add('r','โถงลิฟท์',R(1160,300,260,120,20));
  add('r','ลิฟท์ 1',R(1200,215,70,90,6));
  add('r','ลิฟท์ 2',R(1290,215,70,90,6));
  add('r','บันได A',R(1410,320,95,85));
  add('c','ทางเดินตะวันออก',R(1080,680,145,40));
  add('r','โรงอาหารพนักงาน',R(1220,520,440,360,50));
  add('c','ทางเดินห้องพยาบาล',fromHall(45*D,1200,1000));
  add('r','ห้องพยาบาล',R(1170,960,240,150,24));
  add('c','ทางเดินใต้',R(880,880,40,145));
  add('r','โซนเอกสาร',R(730,1020,340,190,28));
  add('r','บันได B',R(860,1200,80,95));
  add('c','ทางเดินคลัง',fromHall(135*D,600,1000));
  add('r','ห้องเก็บของ',R(470,940,160,120,16));
  add('c','ทางเดินคลัง',R(425,980,50,40));
  add('r','ห้องเก็บทรัพยากร',R(230,930,200,160,20));
  add('c','ทางเดินตะวันตก',R(575,680,145,40));
  add('r','ห้องเก็บอาวุธ',R(300,560,280,280,36));
  add('c','ทางเดินห้องพักครู',fromHall(-135*D,600,400));
  add('r','ห้องพักครู',R(430,360,200,130,24));
  z.ARCH=[0,45,90,135,180,-135,-90,-45].map(a=>a*D);
  // tree in the hall (cannot walk through)
  z.OBS.push(C(HUB[0],HUB[1],34));
  for(const d of [-100,-35,20,80,145,200]){
    const a=d*D,ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca,r0=26,r1=108;
    z.OBS.push([[HUB[0]+ca*r0+px*11,HUB[1]+sa*r0+py*11],[HUB[0]+ca*r1+px*3,HUB[1]+sa*r1+py*3],[HUB[0]+ca*(r1+8),HUB[1]+sa*(r1+8)],[HUB[0]+ca*r1-px*3,HUB[1]+sa*r1-py*3],[HUB[0]+ca*r0-px*11,HUB[1]+sa*r0-py*11]]);
  }
  // furniture shadows
  pr(1260,545,360,24);
  for(let r=0;r<4;r++)for(let c=0;c<3;c++){pr(1262+c*130,612+r*64,104,24);pr(1266+c*130,604+r*64,96,5);pr(1266+c*130,639+r*64,96,5)}
  pr(325,600,18,200);pr(352,584,190,16);pr(352,806,190,16);pr(400,665,110,70);pr(530,615,28,28);pr(530,650,28,28);pr(530,760,28,28);
  for(let r=0;r<2;r++)for(let c=0;c<4;c++){pr(755+c*80,232+r*72,56,28);pc(783+c*80,272+r*72,7)}
  pr(490,212,150,14);pr(505,248,120,22);pc(530,290,8);pc(565,290,8);pc(600,290,8);
  pr(475,400,110,50);pr(446,376,14,92);for(const[x,y]of[[490,388],[530,388],[570,388],[490,462],[530,462],[570,462]])pc(x,y,7);
  for(const x of[762,802,842,948,988,1028])pr(x,1052,18,126);pr(870,1150,60,30);
  for(const[x,y,s]of[[488,958,30],[522,958,30],[488,992,30],[590,960,24],[590,1020,24],[560,1030,20]])pr(x,y,s,s);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)pc(262+i*34,962+j*34,12);for(const[x,y]of[[360,950],[360,1000],[395,1000],[360,1050]])pr(x,y,30,30);
  for(let i=0;i<4;i++)pr(1198+i*55,990,36,70);pr(1200,1078,160,14);
  pc(900,125,28);
  z.STAIRS=[[1410,320,95,85],[860,1200,80,95]];
  z.LIFTS=[[1200,215,70,90],[1290,215,70,90]];
  z.WARPS=[[840,600],[1440,560],[1290,360]];
  return z;
})();

// ===== 2–8: add the other safe zones here =====
// ZONES.zone2=(()=>{const z=zoneBase('zone2','ชื่อโซน',W,H); ...; return z})();

// ---------- lookups ----------
function where(z,x,y){let c=null;for(const s of z.M){if(x<s.b[0]||x>s.b[2]||y<s.b[1]||y>s.b[3]||!inPoly(x,y,s.p))continue;if(s.k==='r')return s;c=c||s}return c}
function roomName(z,x,y){const s=where(z,x,y);return s?s.n:'นอกพื้นที่'}
function roomPoint(z,name){
  const s=z.M.find(m=>m.k==='r'&&m.n===name)||z.M.find(m=>m.n===name);
  if(!s)return z.HUB?[z.HUB[0],z.HUB[1]]:[z.W/2,z.H/2];
  if(s===z.M[0]&&z.HUB)return[z.HUB[0],z.HUB[1]+90];
  return[(s.b[0]+s.b[2])/2,(s.b[1]+s.b[3])/2];
}
function zoneByTitle(t){return Object.values(ZONES).find(z=>z.title===t)||null}

// ---------- drawing ----------
const path=(ctx,p)=>{ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath()};
function label(ctx,t,x,y,size,fill,stroke,weight=600){
  ctx.font=`${weight} ${size}px "Noto Sans Thai",system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  if(stroke){ctx.lineWidth=size/3;ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.strokeText(t,x,y)}
  ctx.fillStyle=fill;ctx.fillText(t,x,y);
}
// Draws the zone in world coordinates (caller sets the transform). o.here = highlighted room, o.z = zoom (for label sizes)
function drawBase(ctx,z,o={}){
  const here=o.here||null,zm=o.z||1,{W,H,M,P,OBS,STAIRS,LIFTS,WARPS,ARCH,HUB,HR}=z;
  path(ctx,R(15,15,W-30,H-30,60));ctx.fillStyle='#dcdcd9';ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle='#bcbcb8';
  for(const b of z.BLD){ctx.fillStyle=b[4];ctx.fillRect(b[0],b[1],b[2],b[3]);ctx.strokeRect(b[0],b[1],b[2],b[3])}
  ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle='#a4a4a0';
  for(const s of M){path(ctx,s.p);ctx.stroke()}
  for(const s of M){path(ctx,s.p);ctx.fillStyle=s===here?'#45474f':s.k==='r'?'#33343a':'#2a2b30';ctx.fill();if(s.k==='r'){ctx.lineWidth=1.5;ctx.strokeStyle='#ffffff14';ctx.stroke()}}
  ctx.fillStyle='#4a4c54';ctx.strokeStyle='#5c5e66';ctx.lineWidth=1.5;
  for(const q of P){if(q.r){ctx.fillRect(...q.r);ctx.strokeRect(...q.r)}else{ctx.beginPath();ctx.arc(q.c[0],q.c[1],q.c[2],0,7);ctx.fill();ctx.stroke()}}
  ctx.strokeStyle='#62646c';ctx.lineWidth=3;
  for(const[x,y,w,h]of STAIRS){for(let i=y+10;i<y+h-4;i+=11){ctx.beginPath();ctx.moveTo(x+10,i);ctx.lineTo(x+w-10,i);ctx.stroke()}}
  ctx.lineWidth=2;for(const[x,y,w,h]of LIFTS){ctx.strokeRect(x+10,y+10,w-20,h-28);ctx.beginPath();ctx.moveTo(x+w/2,y+10);ctx.lineTo(x+w/2,y+h-18);ctx.stroke()}
  if(HUB){
    ctx.lineWidth=1.5;ctx.strokeStyle='#ffffff1c';for(const r of [60,150,HR-14]){ctx.beginPath();ctx.arc(HUB[0],HUB[1],r,0,7);ctx.stroke()}
    ctx.lineWidth=10;ctx.strokeStyle='#5d6063';ctx.beginPath();ctx.arc(HUB[0],HUB[1],HR+2,0,7);ctx.stroke();
    for(const a of ARCH){
      ctx.lineWidth=12;ctx.strokeStyle=here===M[0]?'#45474f':'#33343a';ctx.beginPath();ctx.arc(HUB[0],HUB[1],HR+2,a-.1,a+.1);ctx.stroke();
      ctx.lineWidth=3;ctx.strokeStyle='#c9cbcf';ctx.beginPath();ctx.arc(HUB[0]+Math.cos(a)*(HR+2),HUB[1]+Math.sin(a)*(HR+2),20,a+Math.PI/2,a+Math.PI*1.5);ctx.stroke();
    }
    ctx.fillStyle='#dfe1e4';ctx.globalAlpha=.16;ctx.beginPath();ctx.arc(HUB[0],HUB[1],130,0,7);ctx.fill();ctx.globalAlpha=1;
  }
  for(const p of OBS){path(ctx,p);ctx.fillStyle='#8a8a8a';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#1e1e20';ctx.stroke()}
  if(HUB){ctx.beginPath();ctx.arc(HUB[0],HUB[1],18,0,7);ctx.fillStyle='#9c9c9c';ctx.fill()}
  for(const[x,y]of WARPS){const r=9/Math.max(zm,.6);ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.75,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.75,y);ctx.closePath();ctx.fillStyle='#62c6ff';ctx.fill();ctx.lineWidth=2/zm;ctx.strokeStyle='#ffffffcc';ctx.stroke()}
  label(ctx,z.title,W/2,40,15/zm,'#77776f','#e6e6e3',700);
  if(zm>.6||o.labels)for(const s of M){if(s.k!=='r')continue;label(ctx,s.n,s.lp?s.lp[0]:(s.b[0]+s.b[2])/2,s.lp?s.lp[1]:(s.b[1]+s.b[3])/2,11/zm,'#ffffffd0','#25262bcc',600)}
}

// ---------- share links ----------
// new: map.html#c=<character>&z=<zone>&x=<x>&y=<y>   old: map.html#<character>
function parseHash(h){
  h=String(h||'').replace(/^#/,'');
  const out={c:null,z:null,x:null,y:null};
  if(/^[0-9a-f-]{36}$/i.test(h)){out.c=h.toLowerCase();return out}
  const q=new URLSearchParams(h);
  const c=q.get('c');if(c&&/^[0-9a-f-]{36}$/i.test(c))out.c=c.toLowerCase();
  const z=q.get('z');if(z&&ZONES[z])out.z=z;
  const x=+q.get('x'),y=+q.get('y');if(q.has('x')&&q.has('y')&&Number.isFinite(x)&&Number.isFinite(y)){out.x=x;out.y=y}
  return out;
}
function makeHash(c,z,x,y){return `#c=${encodeURIComponent(c)}&z=${encodeURIComponent(z)}&x=${Math.round(x)}&y=${Math.round(y)}`}

window.CustiaMaps={zones:ZONES,R,O,C,L,inPoly,where,roomName,roomPoint,zoneByTitle,path,label,drawBase,parseHash,makeHash};
})();
