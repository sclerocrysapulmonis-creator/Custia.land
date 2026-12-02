/* CUSTIA Stage 14.3 — Clairvoyant "White Gold" theme decorations.
   Runs only while html[data-personnel="clairvoyant"] (set by personnel-theme.js). */
(function(){
  const H=document.documentElement;
  const th=()=>H.lang==='th';
  const T=(en,tx)=>th()?tx:(window.custiaKoT?window.custiaKoT(en):en);
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;e.setAttribute('data-cv14','');e.setAttribute('data-no-translate','');return e};
  const img=(src,cls,alt='')=>{const i=el('img',cls);i.src=src;i.alt=alt;i.decoding='async';i.loading='lazy';return i};
  const page=()=>{const b=document.body;
    if(b.classList.contains('beta-home'))return 'home';
    if(b.classList.contains('beta-rank09'))return 'rank';
    if(b.classList.contains('c12-mission'))return 'mission';
    if(b.classList.contains('ann-page'))return 'ann';
    if(document.getElementById('mail'))return 'mail';
    return 'other'};

  function band(k,title,sub,photo){
    const b=el('section','cv14-band');
    b.innerHTML=`<div><p class="k">${k}</p><h1>${title}</h1><p class="s">${sub}</p></div><figure><img src="${photo}" alt=""></figure>`;
    b.append(img('cv14-ornament.png','cv14-orn'));b.lastChild.style.cssText='left:8px;top:8px';
    b.append(img('cv14-stars.png','cv14-stars'));b.lastChild.style.cssText='right:30%;top:40px';
    return b}

  function home(){
    const hero=document.querySelector('#home>.hero');
    if(hero&&!hero.querySelector('.cv14-arch')){
      const a=el('div','cv14-arch');a.append(img('cv14-balcony.jpg','', 'Seer’s balcony'));
      hero.append(el('div','cv14-archline'),a,img('cv14-drape.png','cv14-drape l'),img('cv14-drape.png','cv14-drape r'));
      const s=img('cv14-stars.png','cv14-stars');s.style.cssText='right:calc(min(36vw,420px) + 9vw);top:18%';hero.append(s);
    }
    const nums=document.querySelectorAll('#home>.intro .number img');
    ['cv14-tree.jpg','cv14-curve.jpg','cv14-arch.jpg'].forEach((src,i)=>{const n=nums[i];if(n&&!n.dataset.cv14orig){n.dataset.cv14orig=n.getAttribute('src');n.src=src}});
    const info=document.getElementById('information');
    if(info&&!info.querySelector('.cv14-orn')){const o=img('cv14-ornament.png','cv14-orn');o.style.cssText='left:14px;top:14px';const o2=img('cv14-ornament.png','cv14-orn r');o2.style.cssText='right:14px;top:14px';info.append(o,o2)}
    const hi=document.getElementById('hierarchy'),svg=hi&&hi.querySelector('svg');
    if(svg&&!svg.querySelector('#cv14gold')){
      let d=svg.querySelector('defs');if(!d){d=document.createElementNS('http://www.w3.org/2000/svg','defs');svg.prepend(d)}
      d.insertAdjacentHTML('beforeend','<linearGradient id="cv14gold" x1="0" y1="0" x2="0" y2="1" data-cv14=""><stop offset="0" stop-color="#fbf5e8"/><stop offset="1" stop-color="#ead9b6"/></linearGradient><linearGradient id="cv14goldTop" x1="0" y1="0" x2="1" y2="1" data-cv14=""><stop offset="0" stop-color="#f3dfae"/><stop offset=".5" stop-color="#c9a96a"/><stop offset="1" stop-color="#9a7535"/></linearGradient>');
    }
    if(hi&&!hi.querySelector('.cv14-quote')){
      hi.append(el('p','cv14-quote',T('“At the summit there is no light to look up to — only the light that looks down.”','“บนยอดสุดไม่มีแสงให้แหงนมอง — มีเพียงแสงที่มองลงมา”')));
      const s=img('cv14-stars.png','cv14-stars');s.style.cssText='left:16%;top:60px';hi.append(s);
    }
  }

  function rank(){
    const r=document.querySelector('.routepage');if(!r)return;
    if(!r.querySelector('.cv14-band')){
      r.prepend(band('✦ CLAIRVOYANT · '+T('HALL OF STANDING','หอแห่งอันดับ'),T('The Leaderboard','ทำเนียบอันดับ'),T('Every name below is seen. The three closest to the light are written in gold.','ทุกชื่อด้านล่างถูกมองเห็น สามชื่อที่ใกล้แสงที่สุดถูกจารึกด้วยทองคำ'),'cv14-prism.jpg'));
    }
    const rows=[...r.querySelectorAll('tbody tr')].slice(0,3);
    let p=r.querySelector('.cv14-podium');
    const sig=rows.map(t=>t.textContent).join('|');
    if(rows.length&&(!p||p.dataset.sig!==sig)){
      if(!p){p=el('div','cv14-podium');const tbl=r.querySelector('table');(tbl?tbl.parentNode:r).insertBefore(p,tbl)}
      p.dataset.sig=sig;
      const cell=(t,i)=>{const c=t.children;return{n:(c[1]||c[0]).textContent.trim(),m:(c[c.length-1]||{}).textContent.trim()}};
      const ord=[1,0,2],R=['I','II','III'],hgt=['clamp(200px,26vw,320px)','clamp(150px,19vw,230px)','clamp(120px,15vw,190px)'];
      p.innerHTML=ord.filter(i=>rows[i]).map(i=>{const d=cell(rows[i]);return`<article class="p${i+1}"><div class="arch" style="height:${hgt[i]}">${R[i]}</div><b>${d.n}</b><span class="m">${d.m} custia</span></article>`}).join('');
    }
  }

  function shell(kind){
    const main=document.querySelector('.ann-main,.routepage,#mail')||document.querySelector('main');
    if(!main||main.querySelector(':scope>.cv14-band'))return;
    const cfg={
      mission:['✦ CLAIRVOYANT · '+T('INVITATIONS','บัตรเชิญ'),T('Missions','ภารกิจ'),T('Each task is sent as a sealed invitation. Accept, and your name joins the record.','ทุกภารกิจถูกส่งมาในรูปบัตรเชิญปิดผนึก เมื่อรับแล้ว ชื่อของคุณจะถูกบันทึกไว้'),'cv14-arch.jpg'],
      ann:['THE CUSTIA GAZETTE',T('Decrees of the Seer','ประกาศจากผู้หยั่งรู้'),T('Proclamations, notices and news of the facility — set in ink, signed in gold.','ประกาศ คำแจ้ง และข่าวสารของทัณฑสถาน — พิมพ์ด้วยหมึก ลงนามด้วยทอง'),'cv14-curve.jpg'],
      mail:['✦ CLAIRVOYANT · '+T('CORRESPONDENCE','จดหมาย'),T('Seer’s Notes','บันทึกของผู้หยั่งรู้'),T('Welcome back, Clairvoyant. Your letters wait beneath the seal.','ยินดีต้อนรับกลับ Clairvoyant จดหมายของคุณรออยู่ใต้ตราผนึก'),'cv14-tree.jpg']
    }[kind];
    if(cfg)main.prepend(band(...cfg));
  }

  function apply(){
    const b=document.body;if(!b)return;
    b.classList.add('cv14');
    const k=page();
    if(k==='home')home();else if(k==='rank')rank();else if(k==='mission'||k==='ann'||k==='mail')shell(k);
  }
  function remove(){
    document.body&&document.body.classList.remove('cv14');
    document.querySelectorAll('[data-cv14]').forEach(n=>n.remove());
    document.querySelectorAll('img[data-cv14orig]').forEach(n=>{n.src=n.dataset.cv14orig;delete n.dataset.cv14orig});
  }
  let busy=false;
  function sync(){if(busy)return;busy=true;try{H.dataset.personnel==='clairvoyant'?apply():(document.body&&document.body.classList.contains('cv14')&&remove())}finally{busy=false}}
  let langLast=H.lang;
  new MutationObserver(()=>{if(H.lang!==langLast){langLast=H.lang;if(H.dataset.personnel==='clairvoyant'){remove();}}sync()}).observe(H,{attributes:true,attributeFilter:['data-personnel','lang']});
  // re-run when page scripts render late content (leaderboard rows, cards)
  let t;const mo=new MutationObserver(()=>{if(H.dataset.personnel!=='clairvoyant')return;clearTimeout(t);t=setTimeout(sync,120)});
  const start=()=>{sync();mo.observe(document.body,{childList:true,subtree:true})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
