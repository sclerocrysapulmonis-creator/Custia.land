/* CUSTIA Stage 14 — tablet-only home screen (iPad / Android tablets).
   Shown only when tablet14.css's media query matches (touch screens 700–1400 px wide).
   Phones and desktops keep the current home page. */
(() => {
  if (!document.body.classList.contains('beta-home')) return;
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const TEX_KEY = 'custia-tab14-texture';
  const PAGES = [
    { main: 'tab14-arches.jpg', side: 'tab14-beams.jpg', small: 'tab14-corridor.jpg', mainTag: 'RRC125', sideTag: 'ARCHIVE / A-317', smallTag: 'IMG_003', foot: 'FACILITY / CORRIDOR C' },
    { main: 'tab14-pillars.jpg', side: 'tab14-monolith.jpg', small: 'tab14-lightbox.jpg', mainTag: 'RRC126', sideTag: 'ARCHIVE / M-001', smallTag: 'IMG_014', foot: 'FACILITY / HALL B' },
    { main: 'tab14-ceiling.jpg', side: 'tab14-grate.jpg', small: 'tab14-corridor.jpg', mainTag: 'RRC127', sideTag: 'ARCHIVE / G-090', smallTag: 'IMG_027', foot: 'FACILITY / GRATE D' }
  ];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const ICON = {
    mail: '<path d="M3 5h18v14H3z M3 6l9 7 9-7"/>',
    trophy: '<path d="M7 3h10v5a5 5 0 0 1-10 0z M12 13v4 M8 21h8 M7 5H3v2a4 4 0 0 0 4 4 M17 5h4v2a4 4 0 0 1-4 4"/>',
    doc: '<path d="M5 2h10l4 4v16H5z M15 2v4h4 M8 11h8 M8 15h8"/>',
    clip: '<path d="M6 4h12v18H6z M9 2h6v4H9z M9 11h6 M9 15h6"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z M10 21h4"/>'
  };
  const icon = (k) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[k]; return s; };
  const logo = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<g fill="#e4003b"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect x="52" y="52" width="16" height="16" fill="#e9e8e6"/>'; return s; };

  const root = el('div', 'tab14'); root.id = 'tab14'; root.setAttribute('data-no-translate', '');
  let page = 0, timer = null;

  function build() {
    root.replaceChildren();
    const online = (document.querySelector('.beta-online')?.textContent || '').trim();
    // header
    const head = el('div', 't14-head'); head.setAttribute('role', 'banner');
    const brand = el('a', 't14-brand'); brand.href = 'index.html'; brand.setAttribute('aria-label', 'Custia home'); brand.append(logo(), el('span', '', 'CUSTIA'));
    const sys = el('p', 't14-sys'); sys.append(el('span', '', T('INSTITUTIONAL', 'ระบบข้อมูล')), el('span', '', T('INFORMATION SYSTEM', 'ของสถาบัน')));
    const meta = el('div', 't14-meta');
    const portal = el('a', '', T('PORTAL', 'พอร์ทัล')); portal.href = 'portal.html';
    const on = el('span', 't14-online', /offline/i.test(online) ? 'OFFLINE' : 'ONLINE');
    meta.append(el('span', '', 'FACILITY / 001'), portal, el('span', '', 'v14.0'), on);
    const acct = el('div', 't14-acct');
    const tex = el('button', 't14-tex'); tex.type = 'button'; tex.textContent = T('TEXTURE', 'เท็กซ์เจอร์'); tex.setAttribute('aria-pressed', String(document.body.classList.contains('t14-texture')));
    tex.onclick = () => { const v = !document.body.classList.contains('t14-texture'); document.body.classList.toggle('t14-texture', v); tex.setAttribute('aria-pressed', String(v)); try { localStorage.setItem(TEX_KEY, v ? '1' : '0'); } catch {} };
    const a = el('a', 't14-account', T('ACCOUNT', 'บัญชี')); a.href = 'portal.html';
    const menu = el('button', 't14-menu'); menu.type = 'button'; menu.setAttribute('aria-label', T('Open navigation', 'เปิดเมนู')); menu.innerHTML = '<span></span><span></span><span></span>';
    menu.onclick = () => document.getElementById('menutoggle')?.click();
    acct.append(tex, a, menu);
    head.append(brand, sys, meta, acct);
    // red nav
    const nav = el('nav', 't14-nav'); nav.setAttribute('aria-label', 'Main');
    for (const [k, en, th, href] of [['mail', 'MAIL', 'จดหมาย', 'mail.html'], ['trophy', 'LEADERBOARD', 'อันดับ', 'leaderboard.html'], ['doc', 'DATABASE', 'ฐานข้อมูล', 'database.html'], ['clip', 'MISSION', 'ภารกิจ', 'missions.html'], ['bell', 'ANNOUNCEMENTS', 'ประกาศ', 'announcement.html']]) {
      const l = el('a'); l.href = href; l.append(icon(k), el('span', '', T(en, th))); nav.append(l);
    }
    // side index
    const side = el('nav', 't14-side'); side.setAttribute('aria-label', T('Sections', 'หัวข้อ'));
    const sections = [['01', 'HOME', 'หน้าแรก', '#tab14'], ['02', 'INFORMATION', 'ข้อมูล', '#home .intro'], ['03', 'REGULATIONS', 'ระเบียบ', '#information'], ['04', 'FACILITY', 'สถานที่', '#hierarchy'], ['05', 'ARCHIVE', 'คลังข้อมูล', 'database.html']];
    sections.forEach(([n, en, th, target], i) => {
      const l = el('a'); l.href = target.startsWith('#') && !target.includes(' ') ? target : target.endsWith('.html') ? target : '#';
      if (i === 0) l.setAttribute('aria-current', 'page');
      l.append(el('small', '', n), el('b', '', T(en, th)));
      if (target.includes(' ')) l.onclick = (e) => { e.preventDefault(); document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' }); };
      side.append(l);
    });
    // title block
    const title = el('div', 't14-title');
    const h = el('h1', ''); h.append(el('span', '', 'PRISONERS'), el('span', '', 'OF'), el('span', '', 'CUSTIA.'));
    const motto = el('p', 't14-motto'); motto.append(el('span', '', T('ORDER /', 'ระเบียบ /')), el('span', '', T('DISCIPLINE /', 'วินัย /')), el('span', '', T('PURPOSE', 'เป้าหมาย')));
    title.append(h, motto, el('span', 't14-rule'), el('p', 't14-coord', '34.7209° N\n135.4928° E'));
    // collage
    const col = el('div', 't14-collage');
    const p = PAGES[page];
    const frame = (cls, src, tag, alt) => { const f = el('figure', 't14-photo ' + cls); const im = new Image(); im.src = src; im.alt = alt; im.decoding = 'async'; f.append(im, el('figcaption', '', tag)); return f; };
    col.append(el('span', 't14-block t14-block-a'), frame('t14-main', p.main, p.mainTag, T('Concrete hall of the facility', 'ห้องโถงคอนกรีตของสถานที่')), frame('t14-sidep', p.side, p.sideTag, T('Facility structure', 'โครงสร้างของสถานที่')), el('span', 't14-redblock'), frame('t14-small', p.small, p.smallTag, T('Facility corridor', 'ทางเดินในสถานที่')), el('span', 't14-cross'));
    // pager
    const pager = el('div', 't14-pager');
    const num = el('p', 't14-pg'); num.append(el('small', '', 'PG.'), el('b', '', String(page + 1).padStart(2, '0')), el('span', '', '/ ' + String(PAGES.length).padStart(2, '0')));
    const arrows = el('div', 't14-arrows');
    const prev = el('button', '', '←'), next = el('button', '', '→'); prev.type = next.type = 'button';
    prev.setAttribute('aria-label', T('Previous page', 'หน้าก่อนหน้า')); next.setAttribute('aria-label', T('Next page', 'หน้าถัดไป'));
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    arrows.append(prev, next); pager.append(num, arrows, el('p', 't14-foot', p.foot));
    // bottom row
    const notice = el('a', 't14-notice'); notice.href = 'announcement.html';
    const nt = el('div', 't14-noticehead'); nt.append(el('span', '', T('INSTITUTIONAL NOTICE', 'ประกาศจากสถาบัน')), el('span', '', new Date().toISOString().slice(0, 10).replace(/-/g, '.')));
    notice.append(nt, el('p', '', T('READ THE LATEST ANNOUNCEMENTS', 'อ่านประกาศล่าสุด')), el('span', 't14-arrow', '↗'));
    const feet = el('figure', 't14-feet'); const fi = new Image(); fi.src = 'tab14-feet.jpg'; fi.alt = ''; feet.append(fi);
    const sig = el('p', 't14-sig'); sig.append(el('span', '', 'CUSTIA'), el('span', '', 'INFORMATION'), el('span', '', 'SYSTEM'), el('small', '', T('// AUTHORIZED ACCESS ONLY', '// เฉพาะผู้ได้รับอนุญาต')));
    const corner = el('span', 't14-corner');
    root.append(head, nav, side, title, col, pager, corner, notice, feet, sig, el('span', 't14-tex1'), el('span', 't14-tex2'));
  }
  function go(d) {
    page = (page + d + PAGES.length) % PAGES.length;
    const col = root.querySelector('.t14-collage');
    if (col?.animate) col.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${d * -24}px)` }], { duration: 220, easing: 'ease-in' }).finished.then(() => { build(); root.querySelector('.t14-collage')?.animate([{ opacity: 0, transform: `translateX(${d * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }).catch(build);
    else build();
    restart();
  }
  function restart() { clearInterval(timer); timer = setInterval(() => { if (!document.hidden && isTablet.matches) go(1); }, 8000); }

  const isTablet = matchMedia('(min-width: 700px) and (max-width: 1400px) and (hover: none) and (pointer: coarse)');
  try { if (localStorage.getItem(TEX_KEY) === '1') document.body.classList.add('t14-texture'); } catch {}
  const loading = document.getElementById('loading');
  (loading || document.body.firstChild) ? (loading ? loading.after(root) : document.body.prepend(root)) : document.body.append(root);
  build(); restart();
  const sync = () => document.body.classList.toggle('t14-on', isTablet.matches);
  sync(); isTablet.addEventListener?.('change', sync);
  new MutationObserver(build).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
