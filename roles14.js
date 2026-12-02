/* CUSTIA Stage 14.4 — role themes for Guard, Teacher and Manager.
   Active only while html[data-personnel] is guard | teacher | manager (set by personnel-theme.js). */
(function(){
  const H=document.documentElement, ROLES=['guard','teacher','manager','doctor','judge'];
  const FONTS={
    guard:'https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Chakra+Petch:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap',
    teacher:'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=Silkscreen&family=Caveat:wght@600&family=Kanit:wght@300;400;600&display=swap',
    doctor:'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800;900&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Thai:wght@400;600&display=swap',
    judge:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Thai:wght@400;600&display=swap',
    manager:'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Anton&display=swap'};
  const role=()=>ROLES.includes(H.dataset.personnel)?H.dataset.personnel:'';
  const th=()=>H.lang==='th';
  const T=(en,tx)=>th()?tx:(window.custiaKoT?window.custiaKoT(en):en);
  const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;e.setAttribute('data-r14','');e.setAttribute('data-no-translate','');return e};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const page=()=>{const b=document.body;
    if(b.classList.contains('beta-home'))return 'home';
    if(b.classList.contains('beta-rank09'))return 'rank';
    if(b.classList.contains('c12-mission'))return 'mission';
    if(b.classList.contains('ann-page'))return 'ann';
    if(document.getElementById('mail'))return 'mail';
    return 'other'};

  function fonts(r){let l=document.getElementById('r14-fonts');if(!l){l=document.createElement('link');l.rel='stylesheet';l.id='r14-fonts';document.head.append(l)}if(l.getAttribute('href')!==FONTS[r])l.href=FONTS[r]}

  const COPY={
    judge:{
      mission:['CUSTIA · SUMMONS OF THE COURT','Summons <em>of the Court.</em>','Every mission is a summons. Answer it, and the record remembers.','r14-j-marble.jpg'],
      ann:['ANNOUNCEMENT BOARD · COURT ORDERS','Orders <em>of the Court.</em>','Decrees for every zone, sealed in green wax.','r14-j-bench.jpg'],
      mail:['CORRESPONDENCE · UNDER SEAL','Mail.','Letters between the bench and the island.','r14-j-marble2.jpg'],
      rank:['LEADERBOARD · THE DOCKET','The <em>Docket.</em>','Ranked by Custia held. The scale never lies.','r14-j-bench.jpg']},
    doctor:{
      mission:['( WARD ORDERS )','Missions','Every order is a round. Take one and sign the chart.','r14-d-paint.jpg'],
      ann:['( BULLETIN · MEDICAL WING )','Notices','Notices for every zone, pinned under the red seal.','r14-d-cross.jpg'],
      mail:['( CONFIDENTIAL CORRESPONDENCE )','Mail','Messages between you and your patients. Keep them sealed.','r14-d-rings.jpg'],
      rank:['( VITAL RANKING )','Leaderboard','Who holds the most Custia on the island right now.','r14-d-paint.jpg']},
    guard:{
      mission:['// PATROL ORDERS','Missions','Each order is a patrol. Accept it and your name goes on the log.','r14-g-corridor.jpg'],
      ann:['// FACILITY BROADCAST · CH 01–24','Broadcast','Notices for every zone, sent over the facility channel.','r14-g-halftone.jpg'],
      mail:['// ENCRYPTED CHANNEL','Comms','Messages between you and the facility. Keep it short.','r14-g-pillars.jpg'],
      rank:['// CUSTIA HOLDINGS · LIVE RANKING','Leaderboard','Who holds the most Custia on the island right now.','r14-g-grate.jpg']},
    teacher:{
      mission:['MISSIONS · THIS WEEK','Homework','Take an assignment, finish it, collect your Custia.','r14-t-ceiling.jpg'],
      ann:['ANNOUNCEMENTS','Notice board','Pinned notes for every class and every zone.','r14-t-arches.jpg'],
      mail:['MAIL','Pass notes','Notes between you and your students. Be kind.','r14-t-corridor.jpg'],
      rank:['LEADERBOARD · CUSTIA HELD','Honor roll','The top three get their names on the lockers.','r14-t-arches.jpg']},
    manager:{
      mission:['[ Missions ]','What the Seven <em>order</em>','Missions issued by the Seven. Accept one and the ledger remembers.','r14-m-corridor.jpg'],
      ann:['[ Notice ]','Notice <em>board</em>','Decrees, events and orders, written once and read by all.','r14-m-monolith.jpg'],
      mail:['[ Letters under seal ]','Mail <em>ledger</em>','Sealed letters between the Seven and the island.','r14-m-dither.png'],
      rank:['[ Ranking ]','Custia speaks <em>louder</em>','Ranked by Custia held. Updated with every trade and sentence.','r14-m-dither2.png']}};
  const COPY_TH={
    judge:{mission:['คัสเตีย · หมายเรียกของศาล','หมายเรียก<em>ของศาล</em>','ทุกภารกิจคือหมายเรียก ตอบรับแล้วบันทึกจะจดจำ'],ann:['กระดานประกาศ · คำสั่งศาล','คำสั่ง<em>ของศาล</em>','คำสั่งสำหรับทุกโซน ปิดผนึกด้วยครั่งสีเขียว'],mail:['จดหมาย · ปิดผนึก','จดหมาย','จดหมายระหว่างบัลลังก์กับเกาะ'],rank:['อันดับ · สารบบคดี','สารบบ<em>คดี</em>','เรียงตามคัสเตียที่ถือ ตาชั่งไม่เคยโกหก']},
    doctor:{mission:['( คำสั่งประจำวอร์ด )','ภารกิจ','ทุกคำสั่งคือการตรวจรอบ รับแล้วลงชื่อในชาร์ต'],ann:['( บอร์ดประกาศ · ฝ่ายการแพทย์ )','ประกาศ','ประกาศสำหรับทุกโซน ปิดผนึกด้วยตราแดง'],mail:['( จดหมายลับ )','จดหมาย','ข้อความระหว่างคุณกับผู้ป่วย เก็บเป็นความลับ'],rank:['( อันดับชีพจร )','อันดับ','ใครถือคัสเตียมากที่สุดบนเกาะตอนนี้']},
    guard:{mission:['// คำสั่งลาดตระเวน','ภารกิจ','ทุกคำสั่งคือการลาดตระเวน รับแล้วชื่อของคุณจะถูกบันทึก'],ann:['// ช่องประกาศทัณฑสถาน','ประกาศ','ประกาศสำหรับทุกโซน ส่งผ่านช่องสื่อสารของทัณฑสถาน'],mail:['// ช่องสื่อสารเข้ารหัส','จดหมาย','ข้อความระหว่างคุณกับทัณฑสถาน'],rank:['// อันดับคัสเตียสด','อันดับ','ใครถือคัสเตียมากที่สุดบนเกาะตอนนี้']},
    teacher:{mission:['ภารกิจ · สัปดาห์นี้','การบ้าน','รับงาน ทำให้เสร็จ แล้วรับคัสเตียไป'],ann:['ประกาศ','บอร์ดประกาศ','โน้ตปักหมุดสำหรับทุกห้องเรียนและทุกโซน'],mail:['จดหมาย','ส่งโน้ต','โน้ตระหว่างคุณกับนักเรียน'],rank:['อันดับ · คัสเตียที่ถือ','ทำเนียบเกียรติยศ','สามอันดับแรกได้ติดชื่อบนตู้ล็อกเกอร์']},
    manager:{mission:['[ ภารกิจ ]','คำสั่งของ <em>The Seven</em>','ภารกิจจาก The Seven รับแล้วบัญชีจะจดจำ'],ann:['[ ประกาศ ]','บอร์ด<em>ประกาศ</em>','คำสั่ง กิจกรรม และประกาศ เขียนครั้งเดียว ทุกคนอ่าน'],mail:['[ จดหมายปิดผนึก ]','บัญชี<em>จดหมาย</em>','จดหมายปิดผนึกระหว่าง The Seven กับเกาะ'],rank:['[ อันดับ ]','คัสเตีย<em>พูดแทน</em>','เรียงตามคัสเตียที่ถือ อัปเดตทุกครั้งที่มีการแลกเปลี่ยน']}};

  const JSCALE='<svg class="r14-jscale" viewBox="0 0 400 360" aria-hidden="true"><defs><linearGradient id="r14vg" x1="0" x2="1"><stop offset="0" stop-color="#3d5a4b"/><stop offset=".5" stop-color="#9fbfad"/><stop offset="1" stop-color="#3d5a4b"/></linearGradient></defs><rect x="192" y="110" width="16" height="200" fill="url(#r14vg)"/><path d="M130 330h140l-20-22h-100z" fill="url(#r14vg)"/><rect x="110" y="330" width="180" height="12" fill="#3d5a4b"/><circle cx="200" cy="96" r="14" fill="#A89060"/><g class="b"><rect x="60" y="114" width="280" height="10" rx="5" fill="url(#r14vg)"/><circle cx="200" cy="120" r="9" fill="#cdb27a"/><g class="l"><path d="M70 120L38 210M70 120l32 90" stroke="#A89060" stroke-width="2" fill="none"/><path d="M28 210h84q-6 26-42 26t-42-26z" fill="url(#r14vg)"/></g><g class="r"><path d="M330 120l-32 90M330 120l32 90" stroke="#A89060" stroke-width="2" fill="none"/><path d="M288 210h84q-6 26-42 26t-42-26z" fill="url(#r14vg)"/></g></g></svg>';
  function band(r,kind){
    const en=COPY[r][kind],tx=th()?COPY_TH[r][kind]:null,c=tx||en;
    const b=mk('section','r14-band');
    b.innerHTML=`<div><p class="k">${esc(c[0])}</p><h1>${c[1]}</h1><p class="s">${esc(c[2])}</p></div><figure><img src="${en[3]}" alt=""></figure>`;
    return b}

  function home(r){
    const hero=document.querySelector('#home>.hero');
    if(hero&&!hero.querySelector('.r14-hero')){
      const f=mk('div','r14-hero');
      if(r==='guard'){f.innerHTML='<img src="r14-g-corridor.jpg" alt=""><div class="r14-hud"><span><b>● REC</b>  CAM-07</span><span class="r14-clock">--:--:--</span></div><span class="r14-reticle"></span>'}
      else if(r==='teacher'){f.innerHTML='<div class="r14-locker"><i></i><i></i><i></i><b></b><img src="r14-t-arches.jpg" alt=""><small>04</small></div><div class="r14-locker"><i></i><i></i><i></i><b></b><span class="r14-sticker">CLASS<br><span style="color:#F10291">4-B</span></span><small>05</small></div><div class="r14-locker"><i></i><i></i><i></i><b></b><svg viewBox="0 0 24 24" style="position:absolute;left:18%;top:32%;width:60%" aria-hidden="true"><path d="M12 1L15 8.5L23 9.2L17 14.5L18.8 22.5L12 18.3L5.2 22.5L7 14.5L1 9.2L9 8.5Z" fill="#FFCAE4" stroke="#250209" stroke-width=".8"/></svg><small>06</small></div>'}
      else if(r==='judge'){f.innerHTML='<img src="r14-j-marble.jpg" alt="">'+JSCALE}
      else if(r==='doctor'){f.innerHTML='<img src="r14-d-rings.jpg" alt=""><span class="r14-dcross" aria-hidden="true"><svg viewBox="0 0 30 30"><path d="M11 2h8v9h9v8h-9v9h-8v-9H2v-8h9z"/></svg></span><span class="r14-dvitals">PULSE 072 · BP 118/76</span>'}
      else {f.innerHTML='<img src="r14-m-monolith.jpg" alt="">'}
      hero.append(f);
      if(r==='guard'&&!window.__r14clock){window.__r14clock=setInterval(()=>{const c=document.querySelector('.r14-clock');if(c)c.textContent=new Date().toTimeString().slice(0,8)},1000)}
    }
    if(r==='teacher'){
      const t=document.querySelector('#home .beta-hero-title');
      if(t&&!document.querySelector('.r14-ransom')){
        const parts=[...t.querySelectorAll('span')].map(x=>x.textContent.trim()).filter(Boolean);const txt=(parts.length?parts.join(' '):(t.textContent||'PRISONERS OF CUSTIA')).replace(/\.$/,'').replace(/\s+/g,' ').trim();
        const st=[['#F10291','#FFF3F2',-3,''],['#FFCAE4','#250209',2,'Georgia,serif'],['#250209','#FFCAE4',-1,''],['#FFFFFF','#250209',3,'Silkscreen,monospace'],['#89235B','#FFF3F2',-2,''],['#FFCAE4','#250209',1,'']];
        let i=0;const html=txt.split(' ').map(w=>'<span class="w">'+(w.toUpperCase()==='OF'?'<span style="background:transparent;font:600 .55em Caveat,cursive;color:#89235B">of</span>':[...w].map(ch=>{const s=st[i++%st.length];return `<span style="background:${s[0]};color:${s[1]};transform:rotate(${s[2]}deg);${s[3]?'font-family:'+s[3]+';font-size:.82em;':''}${s[0]==='#FFFFFF'?'border:2px solid #250209;':''}">${esc(ch)}</span>`}).join(''))+'</span>').join(' ');
        const h=mk('p','r14-ransom r14-cut',html);h.setAttribute('aria-hidden','true');t.after(h)}
    }
    const imgs={guard:['r14-g-pillars.jpg','r14-g-grate.jpg','r14-g-halftone.jpg'],teacher:['r14-t-ceiling.jpg','r14-t-corridor.jpg','r14-t-arches.jpg'],manager:['r14-m-corridor.jpg','r14-m-dither.png','r14-m-monolith.jpg'],doctor:['r14-d-cross.jpg','r14-d-paint.jpg','r14-d-rings.jpg'],judge:['r14-j-marble.jpg','r14-j-bench.jpg','r14-j-marble2.jpg']}[r];
    document.querySelectorAll('#home>.intro .number img').forEach((n,i)=>{if(!imgs[i])return;if(!n.dataset.r14orig)n.dataset.r14orig=n.getAttribute('src');n.src=imgs[i]});
  }

  function rank(r){
    const rp=document.querySelector('.routepage');if(!rp)return;
    if(!rp.querySelector(':scope>.r14-band'))rp.prepend(band(r,'rank'));
    const rows=[...rp.querySelectorAll('tbody tr')].slice(0,3);
    let p=rp.querySelector('.r14-podium');const sig=rows.map(t=>t.textContent).join('|');
    if(rows.length&&(!p||p.dataset.sig!==sig)){
      if(!p){p=mk('div','r14-podium');const tbl=rp.querySelector('table');(tbl?tbl.parentNode:rp).insertBefore(p,tbl)}
      p.dataset.sig=sig;
      const cell=t=>{const c=t.children;return{n:(c[1]||c[0]).textContent.trim(),m:(c[c.length-1]||{}).textContent.trim()}};
      const H=['clamp(170px,24vw,300px)','clamp(130px,18vw,230px)','clamp(110px,15vw,190px)'],L=r==='manager'?['01','02','03']:r==='judge'?['I','II','III']:['1','2','3'];
      p.innerHTML=[1,0,2].filter(i=>rows[i]).map(i=>{const d=cell(rows[i]);return `<article class="p${i+1}"><div class="box" style="height:${H[i]}"><span>${L[i]}</span></div><b>${esc(d.n)}</b><span class="m">${esc(d.m)} CUSTIA</span></article>`}).join('');
    }
  }

  function shell(r,kind){
    const main=document.querySelector('.ann-main,.routepage,#mail')||document.querySelector('main');
    if(!main||main.querySelector(':scope>.r14-band'))return;
    main.prepend(band(r,kind));
  }

  function apply(r){
    const b=document.body;if(!b)return;
    if(b.dataset.r14!==r){remove();b.dataset.r14=r}
    b.classList.add('r14');fonts(r);
    const k=page();
    if(k==='home')home(r);else if(k==='rank')rank(r);else if(k==='mission'||k==='ann'||k==='mail')shell(r,k);
  }
  function remove(){
    const b=document.body;if(!b)return;
    b.classList.remove('r14');delete b.dataset.r14;
    document.querySelectorAll('[data-r14]').forEach(n=>n.remove());
    document.querySelectorAll('img[data-r14orig]').forEach(n=>{n.src=n.dataset.r14orig;delete n.dataset.r14orig});
  }
  let busy=false;
  function sync(){if(busy)return;busy=true;try{const r=role();r?apply(r):(document.body&&document.body.classList.contains('r14')&&remove())}finally{busy=false}}
  let lang=H.lang;
  new MutationObserver(()=>{if(H.lang!==lang){lang=H.lang;if(role())remove()}sync()}).observe(H,{attributes:true,attributeFilter:['data-personnel','lang']});
  let t;const mo=new MutationObserver(()=>{if(!role())return;clearTimeout(t);t=setTimeout(sync,120)});
  const start=()=>{sync();mo.observe(document.body,{childList:true,subtree:true})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
