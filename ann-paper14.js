/* CUSTIA Stage 14.24 — announcement papers by author role.
   window.custiaPaper14.open(row, {imgUrl, canDelete, onDelete})  row = custia_announcement_get() result */
(function(){
if(window.custiaPaper14)return;
let ac=null;
function toast(t){let e=document.querySelector('.ap14-toast');if(!e){e=document.createElement('div');e.className='ap14-toast';document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1900)}
const TH=()=>document.documentElement.lang==='th';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=s=>esc(s).replace(/\[\[(.+?)\]\]/g,(m,t)=>`<i class="rd" style="width:${Math.max(1.2,t.length*.6).toFixed(1)}em" title="REDACTED"></i>`);
const paras=s=>String(s||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
const P=(s,num)=>paras(s).map((p,i)=>`<p>${num?`${num}.${i+1} `:''}${fmt(p).replace(/\n/g,'<br>')}</p>`).join('');
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
const LOGO=(hole='#eceef0')=>`<svg viewBox="0 0 120 120"><g fill="currentColor"><circle cx="60" cy="30" r="29"/><circle cx="30" cy="60" r="29"/><circle cx="90" cy="60" r="29"/><circle cx="60" cy="90" r="29"/></g><rect x="54" y="54" width="12" height="12" fill="${hole}"/></svg>`;
function qr(seed){let h=String(seed).split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7),r='';const R=()=>(h=h*1103515245+12345|0,(h>>>16)&1);
  const fin=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="currentColor"/><rect x="${x+2}" y="${y+2}" width="3" height="3"/>`;
  for(let y=0;y<21;y++)for(let x=0;x<21;x++){if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue;if(R())r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
  return `<svg viewBox="-.5 -.5 22 22" fill="currentColor">${fin(0,0)}${fin(14,0)}${fin(0,14)}${r}</svg>`}


const ROLES={court:{label:'THE COURT'},seven:{label:'THE SEVEN'},exec:{label:'EXECUTION',sig:'gel'},guard:{label:'GUARD'},teacher:{label:'TEACHER'},manager:{label:'MANAGER'},doctor:{label:'DOCTOR'}};
const SIGS={zellin:['sig-zellin.png','Zellin cy. Zebra','The Seven · Office of Decrees'],gel:['sig-gel.png','Gel cy. Deer','Clairvoyant · The Seven']};
function sig(d){
  if(d.sigKey){const g=SIGS[d.sigKey];return{img:`<img class="sigimg write" src="${g[0]}" alt="${g[1]}">`,name:g[1],title:g[2]}}
  return{img:`<span class="hand signame">${esc(d.author)}</span>`,name:d.author,title:ROLES[d.role].label}}
function roleOf(row){const r=String(row.author_role||'').toLowerCase();
  if(row.category==='Execution')return'exec';
  return {manager:'manager',guard:'guard',teacher:'teacher',doctor:'doctor',judge:'court'}[r]||'seven'}
const PRE={court:'ORD',exec:'EXE',seven:'ANN',guard:'SEC',teacher:'EDU',manager:'INV',doctor:'INF'};
const NAMES={Clairvoyant:'Zellin cy. Zebra',Judge:'The Court of Judges',Manager:'Office of the Manager',Guard:'Custia Guard Corps',Teacher:'Custia Faculty',Doctor:'Custia Infirmary'};
function toDoc(row,imgUrl){const role=roleOf(row);
  const dt=row.publish_at?new Date(row.publish_at):new Date();
  const date=dt.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Bangkok'}).toUpperCase();
  return{role,no:PRE[role]+'-'+String(row.id||'0000').replace(/-/g,'').slice(0,4).toUpperCase(),kind:row.category||'Notice',title:row.title||'',body:row.details||'',
    author:NAMES[row.author_role]||row.author_role||'Custia',date,img:imgUrl||'',to:'All zones',eff:date,cls:row.category==='Official'?'Official record':'Internal',
    sigKey:role==='exec'?'gel':(role==='seven'&&row.author_role==='Clairvoyant'?'zellin':null)}}
/* ---------- paper renderers ---------- */
const R={
court(d){const g=sig(d);const ps=paras(d.body);return`<div class="o-hd"><span>CUSTIA · COURT OF JUDGES<br>FACILITY 001</span><svg class="o-crest" viewBox="0 0 400 360"><rect x="192" y="110" width="16" height="200" fill="#3d5a4b"/><path d="M130 330h140l-20-22h-100z" fill="#3d5a4b"/><circle cx="200" cy="96" r="14" fill="#A89060"/><rect x="60" y="114" width="280" height="10" rx="5" fill="#3d5a4b"/><path d="M70 120L38 210M70 120l32 90M330 120l-32 90M330 120l32 90" stroke="#A89060" stroke-width="3" fill="none"/><path d="M28 210h84q-6 26-42 26t-42-26zM288 210h84q-6 26-42 26t-42-26z" fill="#3d5a4b"/></svg><span>ORDER No. ${esc(d.no)}<br>${esc(d.date)}</span></div>
 <h1 class="o-title">COURT ORDER</h1><p class="o-sub">${fmt(d.title)}</p>
 ${d.img?`<figure class="o-fig"><img src="${d.img}" alt=""></figure>`:''}
 <div class="o-body">${ps.map((p,i)=>`<p>${i===0?'<span class="o-w">Whereas</span> ':i===ps.length-1&&ps.length>1?'<span class="o-w">It is hereby ordered</span> that ':''}${fmt(p).replace(/\n/g,'<br>')}</p>`).join('')}</div>
 <div class="o-foot"><div class="o-wax"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.3 2.3l8.4 8.4-2.1 2.1-1.4-1.4-2.8 2.8 1.4 1.4-2.1 2.1-8.4-8.4 2.1-2.1 1.4 1.4 2.8-2.8-1.4-1.4zM4 18l6-6 2 2-6 6H4z"/></svg></div><span class="o-stamp">BY ORDER OF THE COURT</span><div class="o-sg"><div>${g.img}</div><small>HON. JUDGE · BENCH 172</small></div></div>`},
seven(d){const g=sig(d);return`<div class="p-top">${LOGO()}<div>Custia Correctional Facility<br>Facility / 001</div><div>Office of the Seven<br>${esc(d.kind)}</div><div>Doc no.<br>${esc(d.no)}</div></div>
 <h1 class="p-title">${esc(d.title).replace(/\s+/,'<br>')}<em>.</em></h1>
 <div class="p-grid"><aside class="p-meta"><div><b>Issued to</b>${esc(d.to||'All zones')}</div><div><b>Date of issue</b>${esc(d.date)}</div><div><b>Effective</b>${esc(d.eff||d.date)}</div><div><b>Classification</b>${esc(d.cls||'Internal')}</div></aside>
 <div class="p-body">${d.img?`<figure class="p-fig"><img src="${d.img}" alt=""><figcaption>Fig. 01 — ${esc(d.no)}</figcaption></figure>`:''}
 ${d.tbl?`<table class="p-tbl">${d.tbl.map(r=>`<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td></tr>`).join('')}</table>`:''}
 <section><h5>1. ${esc(d.kind)}</h5>${P(d.body,1)}</section>
 <div class="p-sign"><div class="s"><b>Issued by</b><div>${g.img}</div><span>${esc(g.name)} — ${esc(g.title)}</span></div></div></div></div>
 <div class="p-foot">${qr(d.no)}<span>${esc(d.no)} · Do not remove from facility</span></div>`},
exec(d){const g=sig(d);return`<div class="x-head"><div class="x-cl">CLASSIFIED.<small>LEVEL Ω · SEVEN ONLY</small></div><div class="x-logo">${LOGO('#f7f8f9')}<b>CUSTIA</b></div><div class="x-id">DocID: ${esc(d.no)}-XA<br>${esc(d.date)}<br>Facility 001</div></div>
 <p class="x-org">Office of the Seven<small>Execution Division · Court of Judges</small></p>
 <p class="x-sub">SUBJECT: ${fmt(d.title)}</p>
 ${d.img?`<div class="x-fig"><img src="${d.img}" alt=""></div>`:''}
 <div class="x-body">${P(d.body)}</div>
 <p style="margin:22px 0 0;font-size:12px">Names of selected subjects delivered to:</p><div class="x-box"></div>
 <div class="x-sig"><div class="s"><div>${g.img}</div><span>Proclaimed by ${esc(g.name)} — ${esc(g.title)}</span></div></div>
 <span class="x-stamp">EXECUTION ORDER</span>
 <div class="x-foot"><span>DO NOT CIRCULATE.</span><span>STORAGE · ${esc(d.no)}</span></div>`},
guard(d){const g=sig(d);return`<span class="hc a"></span><span class="hc b"></span><span class="hc c"></span><span class="hc d"></span><span class="h-side">CUSTIA SEC-NET // LIVE</span>
 <div class="h-top"><span>${esc(d.no)} // 0001-0010-MMXXVI</span><span>CUSTIA // GUARD BROADCAST</span><svg class="tri" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 4 37 35H3Z"/><path d="M20 15v10M20 29v2"/></svg></div>
 <span class="h-kind">⚠ ${esc(d.kind)}</span>
 <h1 class="h-title">${esc(d.title)}</h1>
 <div class="h-grid"><div class="h-body">${P(d.body)}</div>${d.img?`<figure class="h-fig"><img src="${d.img}" alt=""><figcaption>CAM FEED // ${esc(d.no)}</figcaption></figure>`:''}</div>
 <div class="h-foot"><div><span class="dots">●●●○○</span><br>TRANSMITTED ${esc(d.date)}</div><div class="h-sig">${g.img}<span>${esc(g.name)} // ${esc(g.title)}</span></div></div>`},
teacher(d){const g=sig(d);return`<div class="g-mast"><small>Largest daily circulation in the classroom<br>Facility 001</small><h1>The Custia Chalkboard!</h1><small>this week's lesson<br>Page 3 · Only here</small></div>
 <div class="g-date"><span>Vol.12 — No.${esc(d.no.replace(/\D/g,'').slice(-2)||'01')}</span><span>Custia, ${esc(d.date)}</span><span>Classroom edition</span></div>
 ${d.note?`<div class="g-note hand">${esc(d.note)}</div>`:''}
 <h2 class="g-head">${esc(d.title)}</h2><div class="g-sub">From the desk of ${esc(d.author)}</div>
 <div class="g-grid"><div><div class="g-imp">Important<br>Information!</div><div class="g-cols">${P(d.body)}</div>
 <div class="g-sign"><span style="font-size:12px">— with love,</span>${g.img}</div></div>
 ${d.img?`<div class="g-pic"><span class="sp" style="left:10px;top:-14px">✦</span><span class="sp" style="right:14px;top:-10px">✦</span><span class="sp" style="right:-8px;bottom:30px">✧</span><img src="${d.img}" alt=""></div>`:''}</div>`},
manager(d){const g=sig(d);return`<div class="arc-board"><span class="bclip"></span><div class="arc-sheet">
 <div class="a-hd"><h1>archive</h1><span>Inventory<br>Office of the Seven</span></div>
 <div class="a-form"><div class="s6">Title: <em>${esc(d.title)}</em></div><div class="s6">Subject: <em>${esc(d.kind)}</em></div>
 <div class="s4">From/To: <em>${esc(d.author)} → All staff</em></div><div class="s2 end">Date: <em>${esc(d.date)}</em></div>
 <div class="s2 bot">Place: <em>${esc(d.place||'—')}</em></div><div class="s2 bot">Note: <em>${esc(d.note||'—')}</em></div><div class="s2 bot end">No: <em>${esc(d.no)}</em></div></div>
 <div class="a-ref"${d.img?'':' style="min-height:96px"'}>${d.img?`<figure class="polar"><span class="tape"></span><img src="${d.img}" alt=""><figcaption class="hand">${esc(d.no)}</figcaption></figure>`:'<span style="color:#aaa">— no image attached —</span>'}<small>REFERENCE IMAGE</small></div>
 <div class="a-rem"><b>Remarks</b>${P(d.body)}</div>
 <div class="a-sign"><small>CUSTIA · ARCHIVE ${esc(d.no)}</small><div class="s"><div>${g.img}</div><span>${esc(g.name)} · Manager</span></div></div>
 </div></div>`},
doctor(d){const g=sig(d);return`<div class="clin-board"><span class="bclip"></span>
 <div class="vellum"><div class="meta">REFERENCE: ${esc(d.no)}<br>CONTENT: ${esc(d.kind)}<br>CLASSIFICATION: Infirmary</div><p>Every wound begins<br>with listening.</p></div>
 <div class="sticky hand"><svg class="pclip" viewBox="0 0 22 66" fill="none" stroke="#9aa0a5" stroke-width="2.2" stroke-linecap="round"><path d="M7 20V8a4 4 0 0 1 8 0v44a7 7 0 0 1-14 0V14"/></svg>${esc(d.title)}</div>
 <div class="clin-sheet"><span class="fl"></span><div class="ref">Ref: ${esc(d.no)} · ${esc(d.date)}<br>From: ${esc(d.author)} · Infirmary</div>
 <h2>${esc(d.note||'A note from the infirmary.')}</h2>${P(d.body)}
 <div class="clin-sign"><div class="s"><div>${g.img}</div><span>${esc(g.name)} · Prison Doctor</span></div></div>
 <span class="pg">s1.${esc(d.no.replace(/\D/g,'').slice(-2)||'01')}</span></div>
 ${d.img?`<div class="clin-polar"><figure class="polar"><img src="${d.img}" alt=""><figcaption class="hand">Fig. 01</figcaption></figure></div>`:''}
 </div>`}
};
const PAPER={court:'court',seven:'seven',exec:'exec',guard:'holo',teacher:'gaz',manager:'arc',doctor:'clin'};

/* ---------- sounds ---------- */
function A(){try{return ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
function rustle(){const a=A();if(!a)return;const n=a.sampleRate*.35,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2)*(.5+.5*Math.sin(i/900));
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=900;g.gain.value=.12;s.connect(f).connect(g).connect(a.destination);s.start()}
function holo(){const a=A();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(880,t+.35);f.type='lowpass';f.frequency.value=1800;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(f).connect(g).connect(a.destination);o.start(t);o.stop(t+.65)}
function clip(){const a=A();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=1900;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.07);setTimeout(rustle,80)}


function A(){try{return ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
function rustle(){const a=A();if(!a)return;const n=a.sampleRate*.35,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2)*(.5+.5*Math.sin(i/900));
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=900;g.gain.value=.12;s.connect(f).connect(g).connect(a.destination);s.start()}
function holo(){const a=A();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(880,t+.35);f.type='lowpass';f.frequency.value=1800;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(f).connect(g).connect(a.destination);o.start(t);o.stop(t+.65)}
function clip(){const a=A();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=1900;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.07);setTimeout(rustle,80)}

let ov,paper,delB,cur=null;
function build(){if(ov)return;
  if(!document.querySelector('link[href^="ann-paper14.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='ann-paper14.css?v=2';document.head.append(l)}
  ov=document.createElement('div');ov.id='ap14';ov.hidden=true;ov.setAttribute('data-no-translate','');ov.setAttribute('translate','no');
  ov.innerHTML='<div class="ov-bar"><button type="button" class="ap14-del"></button><button type="button" class="ap14-x" aria-label="Close">✕</button></div><div class="ov-scroll"><article class="paper"></article></div>';
  document.body.append(ov);paper=ov.querySelector('.paper');delB=ov.querySelector('.ap14-del');
  ov.querySelector('.ap14-x').onclick=close;
  ov.querySelector('.ov-scroll').addEventListener('click',e=>{if(e.target.classList.contains('ov-scroll'))close();if(e.target.classList.contains('rd'))toast(TH()?'█ ACCESS DENIED — ระดับสิทธิ์ไม่พอ':'█ ACCESS DENIED')});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&ov&&!ov.hidden)close()});
  delB.onclick=()=>{if(!cur||!cur.onDelete)return;
    if(!delB.classList.contains('arm')){delB.classList.add('arm');delB.textContent=TH()?'ยืนยันลบ?':'Confirm delete?';clearTimeout(delB._t);delB._t=setTimeout(idle,3000);return}
    idle();const fn=cur.onDelete;Promise.resolve(fn()).then(()=>{close();toast(TH()?'ลบประกาศแล้ว':'Announcement deleted')}).catch(e=>toast(e.message||String(e)))};
}
function idle(){if(!delB)return;delB.classList.remove('arm');delB.textContent='🗑 '+(TH()?'ลบประกาศ':'Delete');clearTimeout(delB._t)}
function close(){if(!ov)return;ov.hidden=true;document.documentElement.style.overflow='';cur=null;window.dispatchEvent(new Event('custia-paper-close'))}
function open(row,opt={}){build();const d=toDoc(row,opt.imgUrl);cur=opt;
  ov.className='ov v-'+d.role;paper.className='paper '+PAPER[d.role];paper.innerHTML=R[d.role](d);
  delB.hidden=!(opt.canDelete&&opt.onDelete);idle();
  ov.hidden=false;ov.querySelector('.ov-scroll').scrollTop=0;document.documentElement.style.overflow='hidden';
  d.role==='guard'?holo():(d.role==='manager'||d.role==='doctor')?clip():rustle()}
window.custiaPaper14={open,close,roleOf,toDoc};
})();
