/* CUSTIA Stage 14.28 — personnel history files by role + signatures (classic script).
   window.custiaStaff14.section(r, ctx) -> element   (replaces the prisoner "Personal archive" for staff)
   window.custiaStaff14.sig(r, ctx)     -> element   (signature block on every file)
   ctx: {theme, own, archive, db, saveArchive(patch)}
   Public data  : custia_dossier13.archive.staff / .sig
   Private data : custia_staff_private14 via custia_staff14_get / custia_staff14_set
                  (teacher secret pages · manager vault — only sent to people allowed to see them) */
(function(){
if(window.custiaStaff14)return;
const TH=()=>document.documentElement.lang==='th';
const T=(en,th)=>TH()?th:(window.custiaKoT?window.custiaKoT(en):en);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const val=v=>String(v??'').trim();
const para=v=>val(v)?esc(v).replace(/\n/g,'<br>'):`<span class="sf14-none">${T('— not filled in yet','— ยังไม่ได้กรอก')}</span>`;
const lines=v=>val(v).split(/\n/).map(x=>x.trim()).filter(Boolean);
const SIL='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 125'><rect width='100' height='125' fill='#8d8a86'/><ellipse cx='50' cy='52' rx='21' ry='25' fill='#c9c5bf'/><path d='M12 125Q14 90 50 88Q86 90 88 125Z' fill='#c9c5bf'/></svg>");
const LOGO=(hole='#fff')=>`<svg viewBox="0 0 120 120"><g fill="currentColor"><circle cx="60" cy="30" r="29"/><circle cx="30" cy="60" r="29"/><circle cx="90" cy="60" r="29"/><circle cx="60" cy="90" r="29"/></g><rect x="54" y="54" width="12" height="12" fill="${hole}"/></svg>`;
const shortNo=r=>val(r.id)||String(parseInt(String(r.uid||'0').replace(/[^0-9]/g,'').slice(0,3)||'0',10)).padStart(3,'0');
function css(){if(!document.getElementById('sf14-fonts')){const f=document.createElement('link');f.id='sf14-fonts';f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=IBM+Plex+Mono:wght@400;600&family=Caveat:wght@500&display=swap';document.head.append(f)}if(document.querySelector('link[href^="staff-files14.css"]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='staff-files14.css?v=2';document.head.append(l)}
function toast(t){let e=document.querySelector('.sf14-toast');if(!e){e=document.createElement('div');e.className='sf14-toast';document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
let ac;function A(){try{return ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
function tone(f1,f2,type,d=.3,v=.05){const a=A();if(!a||a.state!=='running')return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function paper(){const a=A();if(!a||a.state!=='running')return;const n=a.sampleRate*.3,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=1200;g.gain.value=.12;s.connect(f).connect(g).connect(a.destination);s.start()}
document.addEventListener('pointerdown',()=>{const a=A();a&&a.resume&&a.resume()},{once:true,passive:true});
const shake=n=>{n.classList.remove('sf14-shake');void n.offsetWidth;n.classList.add('sf14-shake')};
async function priv(ctx,uid){try{const q=await ctx.db.rpc('custia_staff14_get',{p_character:uid});if(q.error)throw q.error;return q.data||{can_see:false}}catch(e){console.warn('[staff14]',e);return{can_see:false,error:e.message}}}

/* ---------- field sets ---------- */
const PUBf=()=>{const PUB={
  doctor:[['background',T('Background','ประวัติความเป็นมา')],['education',T('Education','สถานศึกษา')],['ties',T('Outside ties','ความสัมพันธ์นอกคุก')],['work',T('Work history','ประวัติการทำงาน')],['reason',T('Reason for joining','สาเหตุที่เข้าทำงาน')]],
  teacher:[['birthday',T('Birthday','วันเกิด')],['school',T('Graduated from','สถานศึกษาที่จบ')],['reason',T('Why I teach','สาเหตุที่อยากเป็นครู')]]
};
PUB.guard=PUB.doctor;PUB.judge=PUB.doctor;return PUB};
const PRIVf=()=>({
  teacher:[['background',T('Background','ประวัติความเป็นมา')],['ties',T('Outside ties','ความสัมพันธ์นอกคุก')],['work',T('Work history','ประวัติการทำงาน')],['note',T('Private note','โน้ตส่วนตัว')]],
  manager:[['realname',T('Real name','ชื่อจริง')],['background',T('Background','ประวัติความเป็นมา')],['records',T('Criminal records (one per line: date | charge | verdict)','ประวัติอาชญากรรม (บรรทัดละคดี: วันที่ | ข้อหา | คำตัดสิน)')],['sentence',T('Sentence','บทลงโทษ')],['notes',T('Notes','บันทึกเพิ่มเติม')]]
});

/* ---------- editor ---------- */
function editor(ctx,r,title,fields,data,onSave,hint){
  css();const d=document.createElement('dialog');d.className='sf14-dlg';d.setAttribute('data-no-translate','');
  d.innerHTML=`<form method="dialog"><header><b>${esc(title)}</b><button type="button" class="sf14-x" aria-label="Close">✕</button></header>${hint?`<p class="sf14-hint">${esc(hint)}</p>`:''}
    ${fields.map(([k,l])=>`<label>${esc(l)}<textarea name="${k}" maxlength="3000" rows="${k==='birthday'||k==='realname'||k==='school'?1:4}">${esc((data||{})[k]||'')}</textarea></label>`).join('')}
    <p class="sf14-err" role="alert"></p><button type="submit" class="sf14-save">${T('Save file','บันทึกแฟ้ม')}</button></form>`;
  document.body.append(d);d.querySelector('.sf14-x').onclick=()=>{d.close();d.remove()};
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const out={};fields.forEach(([k])=>{const v=val(d.querySelector(`[name="${k}"]`).value);if(v)out[k]=v});
    const b=d.querySelector('.sf14-save');b.disabled=true;b.textContent='…';
    try{await onSave(out);d.close();d.remove();toast(T('Saved ✓','บันทึกแล้ว ✓'))}catch(err){d.querySelector('.sf14-err').textContent=err.message||String(err);b.disabled=false;b.textContent=T('Save file','บันทึกแฟ้ม')}};
  d.showModal();
}
const savePub=(ctx,theme)=>async out=>{await ctx.saveArchive({staff:out});ctx.rerender&&ctx.rerender()};
const savePriv=(ctx,r)=>async out=>{const q=await ctx.db.rpc('custia_staff14_set',{p_character:r.uid,p_data:out});if(q.error)throw q.error;ctx.rerender&&ctx.rerender()};
function editBtn(label,fn){const b=document.createElement('button');b.type='button';b.className='sf14-edit';b.dataset.tab='dz';b.textContent=label;b.onclick=fn;return b}
function shell(theme,title,sub){const s=document.createElement('section');s.className='sf14 sf14-'+theme;s.setAttribute('data-no-translate','');
  s.innerHTML=`<div class="sf14-head"><p class="sf14-k">${esc(sub)}</p><h2>${esc(title)}</h2></div>`;return s}

/* ================= DOCTOR ================= */
function doctor(r,ctx){
  const s=shell('doctor',T('EMPLOYEE FILE.','แฟ้มพนักงาน.'),'PERSONNEL ARCHIVE · INFIRMARY');const st=(ctx.archive.staff)||{};const F=PUBf().doctor;const small=innerWidth<700;
  const name=(/^dr\.?\s/i.test(r.alias||'')?'':'DR. ')+String(r.alias||r.name||'').toUpperCase();
  const wrap=document.createElement('div');wrap.className='dx';
  wrap.innerHTML=`<div class="df">${F.map(([k,l],i)=>`<div class="dsheet" style="z-index:${i+1};--b:${-(5-i)*(small?7:14)}px;transform:translateX(var(--b))"><div class="dtab" style="top:${8+i*15.5}%"><span>${esc(l).toUpperCase()}</span></div><div class="dbody"><button type="button" class="x" data-tab="dz" aria-label="Close">✕</button><h3>0${i+1} · ${esc(l).toUpperCase()}</h3><h4>${esc(l)}</h4><p>${para(st[k])}</p>${k==='education'&&val(st[k])?'<span class="dstamp">MEDICAL LICENSE VERIFIED</span>':''}</div></div>`).join('')}
    <div class="dcover"><h2>${esc(name)}</h2><div class="no"><i></i>NO. ${esc(shortNo(r))}</div><div class="ef">EMPLOYEE FILE</div>
      <div class="clip"><img src="${esc(r.portrait||SIL)}" alt=""></div>
      <div class="dseal"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="24" cy="24" r="21"/><path d="M20 12h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="currentColor" stroke="none"/></svg><div><b>PROTECTED PERSON</b><small>${T('Doctors treat prisoners and staff alike, free of charge. Harming or killing a doctor is the gravest crime in Custia.','แพทย์รักษาทั้งนักโทษและพนักงานโดยไม่คิดค่าใช้จ่าย · การทำร้ายหรือสังหารแพทย์ถือเป็นความผิดร้ายแรงที่สุดในคัสเตีย')}</small></div></div>
      <div class="dlogo">${LOGO('#fdfdfb')}custia</div></div></div>
    <p class="sf14-tip">${T('Drag a tab on the left out to the left (or tap it) to pull a page out of the file.','ลากแถบด้านซ้ายออกไปทางซ้าย (หรือแตะ) เพื่อดึงเอกสารออกจากแฟ้ม')}</p>`;
  s.append(wrap);
  const df=wrap.querySelector('.df'),cov=wrap.querySelector('.dcover');let open=null;
  const out=sh=>{if(open&&open!==sh)back(open);open=sh;sh.style.transition='transform .32s ease-in';sh.style.transform='translateX(-78%)';paper();setTimeout(()=>{sh.style.transition='';sh.style.transform='';sh.classList.add('out');cov.classList.add('dim')},320)};
  const back=sh=>{sh.classList.remove('out');sh.style.transform='translateX(var(--b))';if(open===sh)open=null;cov.classList.remove('dim');paper()};
  df.querySelectorAll('.dsheet').forEach(sh=>{const tab=sh.querySelector('.dtab');let sx=null,dx=0;
    tab.addEventListener('pointerdown',e=>{if(sh.classList.contains('out')){back(sh);return}sx=e.clientX;dx=0;tab.setPointerCapture(e.pointerId);sh.style.transition='none'});
    tab.addEventListener('pointermove',e=>{if(sx==null)return;dx=Math.min(0,e.clientX-sx);sh.style.transform=`translateX(calc(var(--b) + ${Math.max(dx,-df.clientWidth*.75)}px))`});
    const up=()=>{if(sx==null)return;sx=null;sh.style.transition='';if(dx<-50||Math.abs(dx)<6)out(sh);else sh.style.transform='translateX(var(--b))'};
    tab.addEventListener('pointerup',up);tab.addEventListener('pointercancel',up);sh.querySelector('.x').onclick=()=>back(sh)});
  if(ctx.own)s.append(editBtn(T('✎ Edit employee file','✎ แก้ไขแฟ้มพนักงาน'),()=>editor(ctx,r,T('Employee file','แฟ้มพนักงาน'),F,st,savePub(ctx),T('Everyone can read this file.','ทุกคนเปิดอ่านแฟ้มนี้ได้'))));
  return s}

/* ================= GUARD ================= */
function scramble(el,text,dur=900){const ch='█▓▒░#%&@$01ABCDEF';const t0=performance.now();(function f(now){const p=Math.min(1,(now-t0)/dur),n=Math.floor(text.length*p);el.textContent=text.slice(0,n)+text.slice(n).replace(/[^\s]/g,()=>ch[Math.floor(Math.random()*ch.length)]);if(p<1)requestAnimationFrame(f)})(t0)}
function guard(r,ctx){
  const s=shell('guard',T('PERSONNEL FILE.','แฟ้มบุคลากร.'),'CUSTIA SEC-NET · GUARD CORPS');const st=(ctx.archive.staff)||{};const F=PUBf().guard;
  const wrap=document.createElement('div');wrap.className='gx';
  wrap.innerHTML=`<div class="gbadge"><span class="gscanline"></span><img src="${esc(r.portrait||SIL)}" alt=""><div><small>CUSTIA GUARD CORPS</small><b>${esc(String(r.alias||r.name||'').toUpperCase())}</b><small>GUARD · ZONE ${esc(r.Zone||'—')}</small><div class="gclr">CLEARANCE<br><i></i><i></i><i></i><i class="off"></i><i class="off"></i></div></div></div>
    <div class="gpad" role="button" tabindex="0" aria-label="Hold to scan"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(205,170,255,.25)" stroke-width="4"/><circle class="gring" cx="60" cy="60" r="54" fill="none" stroke="#e4d2ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="339.3" stroke-dashoffset="339.3" transform="rotate(-90 60 60)"/></svg>
      <svg class="fp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M12 11c0 3-1 6-3 8M7.5 6.6A6 6 0 0 1 18 10.5c0 1.6-.2 3.2-.6 4.7M5.5 16a14 14 0 0 0 .5-5.5 6 6 0 0 1 .7-2.6M15 12.5c0 2.5-.6 5-1.8 7.2M9 12c0-1.7 1.3-3 3-3s3 1.3 3 3M3.5 10.5a8.5 8.5 0 0 1 15-5.4M20.5 12.5c0 1-.1 2-.3 3"/></svg></div><small class="gtxt">HOLD TO SCAN</small></div>
    <div class="gpanels"></div>`;
  s.append(wrap);
  const ring=wrap.querySelector('.gring'),pad=wrap.querySelector('.gpad'),txt=wrap.querySelector('.gtxt');let t0=null,raf=0,done=false;const L=339.3,HOLD=1200;
  function step(now){const p=Math.min(1,(now-t0)/HOLD);ring.style.strokeDashoffset=L*(1-p);if(p<1){raf=requestAnimationFrame(step);if(Math.random()<.2)tone(600+p*900,700+p*900,'square',.03,.015)}else grant()}
  pad.addEventListener('pointerdown',e=>{if(done)return;pad.setPointerCapture(e.pointerId);t0=performance.now();txt.textContent='SCANNING…';raf=requestAnimationFrame(step)});
  const stop=()=>{if(done||t0==null)return;cancelAnimationFrame(raf);t0=null;ring.style.strokeDashoffset=L;txt.textContent='SCAN INTERRUPTED';tone(300,180,'square',.2,.04)};
  pad.addEventListener('pointerup',stop);pad.addEventListener('pointercancel',stop);
  pad.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!done)grant()}});
  function grant(){done=true;txt.textContent='ACCESS GRANTED';tone(90,900,'sawtooth',.5,.04);wrap.querySelector('.gbadge').classList.add('scan');
    const ps=wrap.querySelector('.gpanels');ps.innerHTML=F.map(([k,l])=>{const v=val(st[k]);if(k==='work'&&v)return`<section class="gp"><h3>// ${esc(l).toUpperCase()}</h3><ul class="gtl">${lines(v).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`;return`<section class="gp"><h3>// ${esc(l).toUpperCase()}</h3><p data-t="${esc(v||T('— NO DATA ON FILE','— ไม่มีข้อมูลในแฟ้ม'))}"></p></section>`}).join('');
    ps.querySelectorAll('.gp').forEach((g,i)=>setTimeout(()=>{g.classList.add('on');const p=g.querySelector('p[data-t]');if(p)scramble(p,p.dataset.t);tone(880,1320,'square',.06,.02)},700+i*260))}
  if(ctx.own)s.append(editBtn(T('✎ Edit personnel file','✎ แก้ไขแฟ้มบุคลากร'),()=>editor(ctx,r,T('Personnel file','แฟ้มบุคลากร'),F,st,savePub(ctx),T('Everyone can read this file.','ทุกคนเปิดอ่านแฟ้มนี้ได้'))));
  return s}

/* ================= TEACHER ================= */
function calHTML(txt){const d=new Date(txt);if(isNaN(d))return'';const y=d.getFullYear(),m=d.getMonth(),day=d.getDate(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
  return`<div class="cal"><header>${d.toLocaleString('en',{month:'long'}).toUpperCase()}</header><div>${['M','T','W','T','F','S','S'].map(x=>`<b>${x}</b>`).join('')}${'<span></span>'.repeat(first)}${Array.from({length:n},(_,i)=>`<span class="${i+1===day?'bd':''}">${i+1}</span>`).join('')}</div></div>`}
function teacher(r,ctx){
  const s=shell('teacher',T('TEACHER’S DIARY.','ไดอารี่ของครู.'),'FACULTY FILE · CUSTIA ACADEMY');const st=(ctx.archive.staff)||{};
  const wrap=document.createElement('div');wrap.className='tx';const nm=String(r.alias||r.name||'');
  wrap.innerHTML=`<div class="diary" role="button" tabindex="0"><span class="stk" style="left:30px;top:26px">🌷</span><span class="stk" style="right:40px;bottom:34px">⭐</span><small>${esc(nm.toUpperCase())}</small><h2>My Diary</h2><small>${T('TAP TO OPEN','แตะเพื่อเปิด')}</small><div class="strap"><svg viewBox="0 0 24 24" fill="#ffd1e1"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg></div></div>
    <div class="book"><span class="ribbon"></span>
      <div class="pg"><h3>🎂 BIRTHDAY · วันเกิด</h3>${calHTML(st.birthday)||''}<p class="note">${para(st.birthday)}</p><span class="flower">🌸</span>
        <h3 style="margin-top:22px">🎓 GRADUATED FROM · สถานศึกษาที่จบ</h3><div class="diploma"><small>THIS CERTIFIES THAT</small><b>${esc(nm)}</b><small>${val(st.school)?esc(st.school):T('— not filled in yet','— ยังไม่ได้กรอก')}</small></div></div>
      <div class="pg"><h3>💌 WHY I TEACH · สาเหตุที่อยากเป็นครู</h3><div class="letter">Dear diary,\n\n${val(st.reason)?esc(st.reason):T('(nothing written yet)','(ยังไม่ได้เขียน)')}</div></div>
      <div class="secret"><div class="lockcover" role="button" tabindex="0"><div class="padlock"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff" stroke="none"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 14.5c-1.2-1.3-3 .2-1.6 1.6L12 17.6l1.6-1.5c1.4-1.4-.4-2.9-1.6-1.6z" fill="#e0457b" stroke="none"/></svg></div><b>SECRET PAGES · หน้าลับ</b><small class="lockmsg">${T('Checking access…','กำลังตรวจสิทธิ์…')}</small></div><div class="deep"></div></div>
    </div>`;
  s.append(wrap);
  const di=wrap.querySelector('.diary'),book=wrap.querySelector('.book');
  const openD=()=>{tone(660,990,'triangle',.25);paper();di.style.transition='transform .5s,opacity .4s';di.style.transformOrigin='left';di.style.transform='perspective(1200px) rotateY(-80deg)';di.style.opacity='0';setTimeout(()=>{di.style.display='none';book.classList.add('on')},450)};
  di.onclick=openD;di.onkeydown=e=>{if(e.key==='Enter')openD()};
  const sec=wrap.querySelector('.secret'),lc=wrap.querySelector('.lockcover'),msg=wrap.querySelector('.lockmsg');let P=null;
  priv(ctx,r.uid).then(p=>{P=p;msg.textContent=p.can_see?T('Tap the padlock to unlock','แตะที่แม่กุญแจเพื่อปลดล็อก'):T('Owner and staff only (teacher · doctor · guard · clairvoyant · judge)','เฉพาะเจ้าของและยศ ครู · หมอ · ผู้คุม · ผู้หยั่งรู้ · ผู้พิพากษา');
    if(p.can_see){const d=p.data||{};sec.querySelector('.deep').innerHTML=`<div class="pg"><h3>🕯 BACKGROUND · ประวัติความเป็นมา</h3><p class="note">${para(d.background)}</p><h3>🏡 OUTSIDE TIES · ความสัมพันธ์นอกคุก</h3><p class="note">${para(d.ties)}</p></div><div class="pg"><h3>📚 WORK HISTORY · ประวัติการทำงาน</h3><p class="note">${para(d.work)}</p><h3>🔒 PRIVATE NOTE</h3><p class="note">${para(d.note)}</p></div>`}});
  lc.onclick=()=>{if(!P||!P.can_see){shake(lc);tone(220,160,'square',.15,.04);toast(T('🔒 Secret pages — owner and staff only','🔒 หน้าลับ — เฉพาะเจ้าของและบุคลากร'));return}tone(880,1320,'triangle',.3);paper();sec.classList.add('open')};
  if(ctx.own){const row=document.createElement('div');row.className='sf14-edits';
    row.append(editBtn(T('✎ Edit diary (public)','✎ แก้ไขไดอารี่ (ทุกคนเห็น)'),()=>editor(ctx,r,T('Diary — public pages','ไดอารี่ — หน้าที่ทุกคนเห็น'),PUBf().teacher,st,savePub(ctx),T('Birthday tip: write it like 2000-04-14 to show the calendar.','วันเกิด: ถ้าเขียนแบบ 2000-04-14 จะขึ้นเป็นปฏิทิน'))),
      editBtn(T('🔒 Edit secret pages','🔒 แก้ไขหน้าลับ'),async()=>{const p=P||await priv(ctx,r.uid);editor(ctx,r,T('Diary — secret pages','ไดอารี่ — หน้าลับ'),PRIVf().teacher,p.data||{},savePriv(ctx,r),T('Only you and staff ranks can read these pages.','อ่านได้เฉพาะเจ้าของและยศ ครู หมอ ผู้คุม ผู้หยั่งรู้ ผู้พิพากษา'))}));s.append(row)}
  return s}

/* ================= MANAGER ================= */
function manager(r,ctx,host){
  const s=shell('manager',T('MANAGER FILE.','แฟ้มผู้จัดการ.'),'THE SEVEN · EYES ONLY');
  const wrap=document.createElement('div');wrap.className='mx';wrap.innerHTML=`<canvas></canvas><p class="sf14-tip" style="position:relative;z-index:2;color:#a8893a">${T('Checking clearance…','กำลังตรวจสิทธิ์…')}</p>`;s.append(wrap);
  const cv=wrap.querySelector('canvas'),ctx2=cv.getContext('2d'),stars=Array.from({length:140},()=>({x:Math.random(),y:Math.random(),z:Math.random()*1.4+.2,t:Math.random()*6}));
  (function loop(now){if(!cv.isConnected)return;requestAnimationFrame(loop);const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}ctx2.clearRect(0,0,w,h);for(const st of stars){ctx2.fillStyle=`rgba(230,220,190,${(.35+.65*Math.abs(Math.sin(now/900+st.t)))*st.z*.5})`;ctx2.fillRect(st.x*w,st.y*h,st.z,st.z)}})(0);
  priv(ctx,r.uid).then(p=>{
    const tip=wrap.querySelector('.sf14-tip');
    if(!p.can_see){if(host)host.classList.add('sf14-sealed');tip.textContent=T('Only managers, clairvoyants and judges can open this file.','เปิดได้เฉพาะผู้จัดการ ผู้หยั่งรู้ และผู้พิพากษา');
      const env=document.createElement('div');env.className='env';env.setAttribute('role','button');env.tabIndex=0;env.innerHTML=`<div class="wax">${LOGO('#a07a22')}</div><p>CLASSIFIED — MANAGERS ONLY</p>`;wrap.insertBefore(env,tip);
      env.onclick=()=>{shake(env);tone(200,140,'sawtooth',.25,.04);toast(T('■ ACCESS DENIED — managers only','■ ACCESS DENIED — เฉพาะผู้จัดการ'))};return}
    const d=p.data||{};tip.textContent=T('Turn the dial clockwise until all 3 lights are on.','หมุนแป้นรหัสตามเข็มนาฬิกาจนไฟครบ 3 ดวง');
    const safe=document.createElement('div');safe.className='safe';safe.innerHTML=`<span class="notch"></span><div class="dial"><div class="face"></div><span class="mark"></span><div class="knob"></div></div><div class="dots"><i></i><i></i><i></i></div>`;wrap.insertBefore(safe,tip);
    const recs=lines(d.records).map(x=>x.split('|').map(y=>y.trim()));
    const vault=document.createElement('div');vault.className='vault';
    vault.innerHTML=`<h2>${esc(String(r.alias||r.name||'').toUpperCase())}</h2><div class="sub">THE SEVEN · MANAGER FILE · EYES ONLY</div>
      <div class="vgrid"><img src="${esc(r.portrait||SIL)}" alt=""><dl><dt>REAL NAME</dt><dd>${esc(d.realname||'—')}</dd><dt>ALIAS</dt><dd>${esc(r.alias||'—')}</dd><dt>NUMBER</dt><dd>${esc(r.id||'—')}</dd><dt>AGE</dt><dd>${esc(r.Age||'—')}</dd><dt>HEIGHT</dt><dd>${r.Height?esc(r.Height)+' cm':'—'}</dd><dt>WEIGHT</dt><dd>${r.Weight?esc(r.Weight)+' kg':'—'}</dd><dt>GENDER</dt><dd>${esc(r.Gender||'—')}</dd></dl></div>
      <h3>BACKGROUND</h3><p>${para(d.background)}</p>
      <h3>CRIMINAL RECORDS</h3>${recs.length?`<table>${recs.map((x,i)=>`<tr><td>C-${esc(r.id||'M')}-0${i+1}</td><td>${esc(x[0]||'—')}</td><td>${esc(x[1]||'—')}</td><td class="${/guilty|convict|ผิด/i.test(x[2]||'')?'red':''}">${esc(x[2]||'—')}</td></tr>`).join('')}</table>`:`<p>${para('')}</p>`}
      <h3>SENTENCE</h3><p>${para(d.sentence)}</p>${val(d.notes)?`<h3>NOTES</h3><p>${para(d.notes)}</p>`:''}`;
    wrap.insertBefore(vault,tip);
    const dial=safe.querySelector('.dial');let last=null,acc=0,rot=0,lit=0,tick=0;
    const ang=e=>{const b=dial.getBoundingClientRect();return Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))*180/Math.PI};
    dial.addEventListener('pointerdown',e=>{dial.setPointerCapture(e.pointerId);last=ang(e)});
    dial.addEventListener('pointermove',e=>{if(last==null)return;let a=ang(e),dd=a-last;if(dd>180)dd-=360;if(dd<-180)dd+=360;last=a;rot+=dd;dial.style.transform=`rotate(${rot}deg)`;if(dd>0)acc+=dd;if(Math.floor(rot/12)!==tick){tick=Math.floor(rot/12);tone(2400,1800,'square',.04,.03)}
      const n=Math.min(3,Math.floor(acc/300));if(n>lit){lit=n;safe.querySelectorAll('.dots i')[n-1].classList.add('on');tone(880,1320,'sine',.25,.05);if(n===3)setTimeout(()=>{tone(120,60,'sawtooth',.8,.06);safe.classList.add('open');setTimeout(()=>{safe.style.display='none';vault.classList.add('on');tip.remove();paper()},850)},300)}});
    const up=()=>{last=null};dial.addEventListener('pointerup',up);dial.addEventListener('pointercancel',up);
    if(ctx.own)s.append(editBtn(T('🔒 Edit manager file','🔒 แก้ไขแฟ้มผู้จัดการ'),()=>editor(ctx,r,T('Manager file','แฟ้มผู้จัดการ'),PRIVf().manager,d,savePriv(ctx,r),T('Only managers, clairvoyants and judges can read this file.','อ่านได้เฉพาะผู้จัดการ ผู้หยั่งรู้ และผู้พิพากษา'))));
  });
  return s}

/* ================= SIGNATURE ================= */
function trim(c){const x=c.getContext('2d'),{width:w,height:h}=c,d=x.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++)if(d[(y*w+X)*4+3]>8){if(X<x0)x0=X;if(X>x1)x1=X;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const p=8;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(w-1,x1+p);y1=Math.min(h-1,y1+p);const cw=x1-x0+1,ch=y1-y0+1,s=Math.min(1,600/cw,220/ch),o=document.createElement('canvas');o.width=Math.round(cw*s);o.height=Math.round(ch*s);o.getContext('2d').drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);return o.toDataURL('image/png')}
function drawPad(onDone){css();const d=document.createElement('dialog');d.className='sf14-dlg sf14-pad';
  d.innerHTML=`<form method="dialog"><header><b>${T('✍ Write your signature','✍ เขียนลายเซ็น')}</b><button type="button" class="sf14-x">✕</button></header><p class="sf14-hint">${T('Use your finger or mouse on the dashed line.','ใช้นิ้วหรือเมาส์เขียนบนเส้นประ')}</p>
   <div class="cv"><canvas></canvas><span class="base"></span></div>
   <div class="inks">${['#1a1a1a','#1f3a8a','#B07C08','#b3002c'].map((c,i)=>`<button type="button" data-c="${c}" style="background:${c}" aria-pressed="${!i}"></button>`).join('')}<label>${T('Thickness','ความหนา')} <input type="range" min="1.5" max="6" step=".5" value="3"></label></div>
   <div class="row"><button type="button" class="sf14-ghost" data-a="undo">↶ ${T('Undo','ย้อน')}</button><button type="button" class="sf14-ghost" data-a="clear">${T('Clear','ล้าง')}</button><button type="submit" class="sf14-save">${T('Save signature','บันทึกลายเซ็น')}</button></div><p class="sf14-err"></p></form>`;
  document.body.append(d);d.showModal();const cv=d.querySelector('canvas'),cx=cv.getContext('2d');let strokes=[],cur=null,ink='#1a1a1a',DPR=1;
  const size=()=>{const r=cv.getBoundingClientRect();DPR=Math.max(1,Math.min(3,devicePixelRatio||1));cv.width=r.width*DPR;cv.height=r.height*DPR;redraw()};
  function stroke(ctx,s,k){const p=s.pts;ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineCap='round';ctx.lineJoin='round';if(p.length<3){ctx.beginPath();ctx.arc(p[0].x*k,p[0].y*k,p[0].w*k/2,0,7);ctx.fill();return}
    for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1];ctx.lineWidth=b.w*k;ctx.beginPath();ctx.moveTo((a.x+b.x)/2*k,(a.y+b.y)/2*k);ctx.quadraticCurveTo(b.x*k,b.y*k,(b.x+c.x)/2*k,(b.y+c.y)/2*k);ctx.stroke()}}
  const redraw=()=>{cx.clearRect(0,0,cv.width,cv.height);strokes.forEach(s=>stroke(cx,s,DPR));if(cur)stroke(cx,cur,DPR)};
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}};
  requestAnimationFrame(size);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);const p=pos(e),base=+d.querySelector('input[type=range]').value;p.w=base;cur={c:ink,base,pts:[p]};redraw()});
  cv.addEventListener('pointermove',e=>{if(!cur)return;const p=pos(e),l=cur.pts[cur.pts.length-1],dist=Math.hypot(p.x-l.x,p.y-l.y);if(dist<1.2)return;const v=dist/Math.max(1,p.t-l.t);const tg=cur.base*(e.pressure&&e.pointerType==='pen'?(.4+e.pressure*1.2):Math.max(.45,1.35-v*.55));p.w=l.w+(tg-l.w)*.35;cur.pts.push(p);redraw()});
  const end=()=>{if(cur){strokes.push(cur);cur=null;redraw()}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  d.querySelector('.inks').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;ink=b.dataset.c;d.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
  d.querySelector('[data-a=undo]').onclick=()=>{strokes.pop();redraw()};d.querySelector('[data-a=clear]').onclick=()=>{strokes=[];redraw()};
  d.querySelector('.sf14-x').onclick=()=>{d.close();d.remove()};
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(!strokes.length){d.querySelector('.sf14-err').textContent=T('Nothing written yet','ยังไม่ได้เขียนอะไรเลย');return}
    const o=document.createElement('canvas'),r=cv.getBoundingClientRect();o.width=r.width*2;o.height=r.height*2;const ox=o.getContext('2d');strokes.forEach(s=>stroke(ox,s,2));
    try{await onDone(trim(o));d.close();d.remove()}catch(err){d.querySelector('.sf14-err').textContent=err.message||String(err)}};
}
function uploadSig(onDone){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=()=>{const f=inp.files[0];if(!f)return;if(f.size>8e6){toast(T('Image too large (max 8 MB)','ไฟล์ใหญ่เกิน 8MB'));return}
  const rd=new FileReader();rd.onload=()=>{const i=new Image();i.onload=async()=>{const s=Math.min(1,1400/i.width),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);
    const im=x.getImageData(0,0,c.width,c.height),d=im.data;for(let p=0;p<d.length;p+=4){const mn=Math.min(d[p],d[p+1],d[p+2]);d[p+3]=Math.round(d[p+3]*Math.max(0,Math.min(1,(245-mn)/200)))}x.putImageData(im,0,0);
    try{await onDone(trim(c)||c.toDataURL('image/png'))}catch(err){toast(err.message||String(err))}};i.src=rd.result};rd.readAsDataURL(f)};inp.click()}
function sig(r,ctx){css();const box=document.createElement('div');box.className='sf14-sig';box.setAttribute('data-no-translate','');
  const mine=val((ctx.archive||{}).sig);
  box.innerHTML=`<div class="s"><small>${T('SIGNED BY','ผู้ลงนาม')}</small><div class="pad${mine?'':' empty'}">${mine?`<img class="w" src="${esc(mine)}" alt="signature">`:T('— not signed yet —','— ยังไม่ได้ลงนาม —')}</div><span class="nm">${esc(String(r.alias||r.name||'').toUpperCase())}</span><div class="acts"></div></div>
    <div class="s c"><small>${T('CONFIRMED BY','ผู้รับรอง')} <i>✓ VERIFIED</i></small><div class="pad"><img class="w" src="sig-gel.png" alt="Gel cy. Deer"></div><span class="nm">GEL CY. DEER <em>Clairvoyant · The Seven</em></span></div>`;
  if(ctx.own){const a=box.querySelector('.acts');const save=async url=>{if(!url)throw Error('Empty signature');if(url.length>200000)throw Error(T('Signature image too large','รูปลายเซ็นใหญ่เกินไป'));await ctx.saveArchive({sig:url});toast(T('Signature saved ✓','บันทึกลายเซ็นแล้ว ✓'));ctx.rerender&&ctx.rerender()};
    a.append(editBtn(mine?T('✍ Re-sign','✍ เขียนใหม่'):T('✍ Write signature','✍ เขียนลายเซ็น'),()=>drawPad(save)),editBtn(T('⬆ Upload','⬆ อัปโหลดรูป'),()=>uploadSig(save)));
    if(mine)a.append(editBtn(T('Remove','ลบ'),async()=>{if(!confirm(T('Remove your signature?','ลบลายเซ็น?')))return;await ctx.saveArchive({sig:null});ctx.rerender&&ctx.rerender()}))}
  return box}


/* ================= JUDGE: sealed case docket ================= */
function judge(r,ctx){
  const s=shell('judge',T('CASE DOCKET.','สำนวนคดี.'),'COURT OF JUDGES · PERSONNEL RECORD');const st=(ctx.archive.staff)||{};const F=PUBf().judge;
  const nm=String(r.alias||r.name||'');const cn='CASE No. 172-'+shortNo(r).padStart(4,'0');
  const wrap=document.createElement('div');wrap.className='jx';
  wrap.innerHTML=`<div class="jdock"><div class="jfold" role="button" tabindex="0"><span class="cn">${esc(cn)}</span><div class="lbl"><small>COURT OF JUDGES · PERSONNEL RECORD</small><b>${esc(nm)}, Hon.</b><small>${T('SEALED BY ORDER OF THE COURT','ปิดผนึกตามคำสั่งศาล')}</small></div>
      <div class="btns"><i></i><i></i><svg class="string" viewBox="0 0 120 120"><path d="M13 13 C60 30, 60 90, 13 107 C-20 120, -30 0, 13 13 M13 13 C80 0, 140 60, 60 70" stroke-dasharray="520" stroke-dashoffset="0"/></svg></div>
      <div class="jwax"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.3 2.3l8.4 8.4-2.1 2.1-1.4-1.4-2.8 2.8 1.4 1.4-2.1 2.1-8.4-8.4 2.1-2.1 1.4 1.4 2.8-2.8-1.4-1.4zM4 18l6-6 2 2-6 6H4z"/></svg></div><div class="tap">${T('TAP TO UNTIE THE STRING','แตะเพื่อแกะเชือก')}</div></div>
    <div class="jleaves">${F.map(([k,l],i)=>`<div class="jleaf" style="--r:${(i%2?1:-1)*(1+i*.6)}deg;z-index:${10-i}"><span class="corner">${esc(cn)} · p.${i+1}/${F.length}</span><h4>${esc(l).toUpperCase()}</h4><h5>${esc(l)}</h5><p>${para(st[k])}</p></div>`).join('')}
      <div class="jnav"><button type="button" class="sf14-edit" data-tab="dz" data-a="prev">← ${T('PREV','ก่อนหน้า')}</button><button type="button" class="sf14-edit" data-tab="dz" data-a="next">${T('NEXT PAGE','หน้าถัดไป')} →</button><button type="button" class="sf14-edit" data-tab="dz" data-a="seal">${T('RESEAL','ปิดแฟ้ม')}</button></div></div></div>
    <p class="sf14-tip">${T('Tap the folder to untie the red string, then turn the pages.','แตะแฟ้มเพื่อแกะเชือกแดง แล้วพลิกเอกสารทีละหน้า')}</p>`;
  s.append(wrap);
  const f=wrap.querySelector('.jfold'),L=wrap.querySelector('.jleaves'),str=wrap.querySelector('.string path'),leaves=[...L.querySelectorAll('.jleaf')];let idx=0;
  const show=()=>leaves.forEach((l,i)=>l.classList.toggle('gone',i<idx));
  const open=()=>{str.style.strokeDashoffset='520';tone(300,600,'triangle',.3);setTimeout(()=>{f.classList.add('open');paper();setTimeout(()=>L.classList.add('on'),450)},800)};
  f.onclick=open;f.onkeydown=e=>{if(e.key==='Enter')open()};
  L.querySelector('.jnav').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='next'&&idx<leaves.length-1){idx++;show();paper()}else if(a==='prev'&&idx>0){idx--;show();paper()}else if(a==='seal'){idx=0;show();L.classList.remove('on');f.classList.remove('open');setTimeout(()=>str.style.strokeDashoffset='0',400)}};
  if(ctx.own)s.append(editBtn(T('✎ Edit case docket','✎ แก้ไขสำนวนคดี'),()=>editor(ctx,r,T('Case docket','สำนวนคดี'),F,st,savePub(ctx),T('Everyone can read this file.','ทุกคนเปิดอ่านแฟ้มนี้ได้'))));
  return s}

const B={doctor,guard,teacher,manager,judge};
window.custiaStaff14={themes:Object.keys(B),section(r,ctx,host){css();return B[ctx.theme]?B[ctx.theme](r,ctx,host):null},sig};
})();
