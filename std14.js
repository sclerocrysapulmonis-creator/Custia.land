/* CUSTIA Stage 14.8 — standard (prisoner) theme for Mission, Board, Mail and Leaderboard.
   Active only while html has no data-personnel (role themes and Clairvoyant keep their own look). */
(function(){
  const H=document.documentElement;
  const FONT='https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap';
  const on=()=>!H.dataset.personnel;
  const th=()=>H.lang==='th';
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const mk=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;e.setAttribute('data-s14','');e.setAttribute('data-no-translate','');return e};
  const page=()=>{const b=document.body;
    if(b.classList.contains('beta-rank09'))return 'rank';
    if(b.classList.contains('c12-mission'))return 'mission';
    if(b.classList.contains('ann-page'))return 'ann';
    if(document.getElementById('mail'))return 'mail';
    return ''};
  const COPY={
    mission:{k:['Custia / Assignments','คัสเตีย / ภารกิจ'],t:'MISSION',s:['Accept a mission, finish it with your group and collect your Custia. Missions close when every slot is full.','รับภารกิจ ทำให้สำเร็จกับกลุ่ม แล้วรับคัสเตียไป ภารกิจจะปิดเมื่อคนครบทุกที่']},
    ann:{k:['Custia / Official notices','คัสเตีย / ประกาศทางการ'],t:'BOARD',s:['Notices, events and decrees for every zone. Pinned notices stay on top.','ประกาศ กิจกรรม และคำสั่งสำหรับทุกโซน ประกาศที่ปักหมุดจะอยู่ด้านบนเสมอ']},
    mail:{k:['Custia / Internal mail','คัสเตีย / จดหมายภายใน'],t:'MAIL',s:['Private messages between prisoners and staff. Be careful what you write.','ข้อความส่วนตัวระหว่างนักโทษและเจ้าหน้าที่ ระวังสิ่งที่คุณเขียน']}};
  function fonts(){if(document.getElementById('s14-fonts'))return;const l=document.createElement('link');l.rel='stylesheet';l.id='s14-fonts';l.href=FONT;document.head.append(l)}
  function band(kind){
    const main=document.querySelector('.ann-main,.routepage,#mail');if(!main)return;
    const c=COPY[kind],i=th()?1:0;let b=main.querySelector(':scope>.s14-band');
    if(b&&b.dataset.lang===H.lang)return;if(b)b.remove();
    b=mk('section','s14-band');b.dataset.lang=H.lang;
    b.innerHTML=`<div><p class="k">${esc(c.k[i])}</p><h1>${c.t}<span>.</span></h1></div><p class="s">${esc(c.s[i])}</p>`;
    const nav=main.querySelector(':scope>.navicon');nav?nav.after(b):main.prepend(b);
  }
  function rank(){
    const rp=document.querySelector('.routepage');if(!rp)return;
    const h=rp.querySelector(':scope>h1');
    if(h&&!h.querySelector('.s14-dot')){const t=h.textContent.trim().replace(/\.$/,'');h.innerHTML=esc(t)+'<span class="s14-dot">.</span>';h.setAttribute('data-s14h','')}
    const rows=[...rp.querySelectorAll('#ranking tr')];if(!rows.length)return;
    const max=Math.max(1,...rows.map(r=>+(r.dataset.balance||r.lastElementChild?.textContent||0)));
    rows.forEach((r,i)=>{const c=r.children;if(!c.length)return;
      if(c[0]&&c[0].dataset.s14r==null){c[0].dataset.s14r=c[0].textContent;c[0].textContent=String(i+1).padStart(2,'0')}
      const last=c[c.length-1];
      if(last&&!last.querySelector('.s14-cell')){const n=last.textContent.trim(),v=+(r.dataset.balance||n||0);const w=mk('span','s14-cell');const bar=mk('i','s14-bar');bar.style.setProperty('--w',Math.round(v/max*100)+'%');const b=mk('b','s14-num');b.textContent=n;w.append(bar,b);last.dataset.s14v=n;last.textContent='';last.append(w)}});
    const top=rows.slice(0,3),sig=top.map(r=>r.dataset.alias+r.dataset.balance).join('|');
    let p=rp.querySelector('.s14-podium');if(p&&p.dataset.sig===sig)return;
    if(!p){p=mk('section','s14-podium');const tbl=rp.querySelector('table');rp.insertBefore(p,tbl)}
    p.dataset.sig=sig;
    const IMG=['r14-g-grate.jpg','r14-g-corridor.jpg','r14-g-pillars.jpg'];
    p.innerHTML=[1,0,2].filter(i=>top[i]).map(i=>{const r=top[i],d=r.dataset,alias=d.alias||r.children[1]?.textContent.split(' / ')[0]||'',num=d.number||'',bal=d.balance||r.lastElementChild?.dataset.s14v||'',href=r.querySelector('a')?.getAttribute('href')||'#';
      return `<a class="cap p${i+1}" href="${esc(href)}"><span class="no">0${i+1}</span><span class="pill"><img src="${esc(d.img||IMG[i])}" alt="" loading="lazy"><strong>${esc(alias)}</strong><b>${esc(bal)}</b><span class="m">No. ${esc(num)}</span></span></a>`}).join('');
  }
  function apply(){
    const b=document.body;if(!b)return;b.classList.add('s14');fonts();
    const k=page();if(k==='rank')rank();else if(k)band(k);
  }
  function remove(){
    const b=document.body;if(!b)return;b.classList.remove('s14');
    document.querySelectorAll('td[data-s14r]').forEach(td=>{td.textContent=td.dataset.s14r;delete td.dataset.s14r});document.querySelectorAll('td[data-s14v]').forEach(td=>{td.textContent=td.dataset.s14v;delete td.dataset.s14v});document.querySelectorAll('[data-s14]').forEach(n=>n.remove());
    document.querySelectorAll('[data-s14h]').forEach(h=>{h.textContent=h.textContent;h.removeAttribute('data-s14h')});
  }
  let busy=false;
  function sync(){if(busy)return;busy=true;try{on()?apply():(document.body&&document.body.classList.contains('s14')&&remove())}finally{busy=false}}
  new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['data-personnel','lang']});
  let t;const mo=new MutationObserver(()=>{if(!on())return;clearTimeout(t);t=setTimeout(sync,120)});
  const start=()=>{sync();mo.observe(document.body,{childList:true,subtree:true})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
