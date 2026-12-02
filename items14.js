/* CUSTIA Stage 14.8 — Items + Room tabs for the prisoner file (dossier13).
   Data: window.custiaExtras (custia_save_extras) → content.items[0..4] = {src, name}  (same slots as the old Item tab:
   0 Blanket · 1 Under bed · 2 Pillow · 3 Drawer · 4 Poster). Images live in storage bucket custia-extras.
   "Found" marks are per visitor, per tab session (sessionStorage) — nothing is written for other people's records.
   All user text is set with textContent. */
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const bt = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.dataset.tab = 'dz'; if (fn) b.onclick = fn; return b; };
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const LOGO = '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g>';
  const svg = (markup, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls); s.innerHTML = markup; return s; };

  const SPOTS = [
    { key: 'blanket', en: 'Under the blanket', th: 'ใต้ผ้าห่ม', where: ['Lower bunk', 'เตียงล่าง'], act: [['Lift the blanket', 'เปิดผ้าห่ม'], ['Lay it back', 'ปิดผ้าห่ม']], sound: 'cloth', fx: [9, 84],
      layers: ['it14-blanket-open.jpg', 'ITEM', 'it14-blanket-closed.jpg|l-cover'], item: [60, 60, 22] },
    { key: 'under', en: 'Under the bed', th: 'ใต้เตียง', where: ['Floor, under the bunk', 'พื้นใต้เตียง'], act: [['Shine the torch', 'ส่องไฟฉาย'], ['Torch off', 'ปิดไฟฉาย']], sound: 'click', fx: [86, 91],
      layers: ['it14-under-dark.jpg', 'ITEM', 'it14-under-frame.png', 'DARK', 'TORCH'], item: [52, 74, 18] },
    { key: 'pillow', en: 'Under the pillow', th: 'ใต้หมอน', where: ['Upper bunk', 'เตียงบน'], act: [['Lift the pillow', 'ยกหมอน'], ['Put it down', 'วางหมอนคืน']], sound: 'cloth', fx: [10, 24],
      layers: ['it14-sheet.jpg', 'ITEM', 'it14-pillow.png|l-pillow'], item: [39, 38, 22] },
    { key: 'drawer', en: 'Desk drawer', th: 'ลิ้นชักโต๊ะ', where: ['Desk', 'โต๊ะ'], act: [['Pull the drawer', 'ดึงลิ้นชัก'], ['Push it back', 'ปิดลิ้นชัก']], sound: 'drawer', fx: [41.5, 63],
      layers: ['DRAWER', 'it14-desk.png|l-desk'], item: [13, 54, 20] },
    { key: 'poster', en: 'Behind the poster', th: 'หลังโปสเตอร์', where: ['Wall above the desk', 'ผนังเหนือโต๊ะ'], act: [['Peel the poster', 'เปิดโปสเตอร์'], ['Stick it back', 'ปิดโปสเตอร์']], sound: 'paper', fx: [52, 38],
      layers: ['it14-poster-hole.png', 'ITEM', 'it14-poster-open.png|l-open', 'it14-poster-closed.png|l-closed'], item: [52, 55, 15] }
  ];
  const BACK = [
    { n: 'A', en: 'Mail slot', th: 'ช่องจดหมาย', d: ['Letters come in through the slot in the door.', 'จดหมายจะถูกสอดเข้ามาทางช่องที่ประตู'], link: ['Open mail', 'เปิดจดหมาย'], href: 'mail.html', x: 72, y: 58 },
    { n: 'B', en: 'Call button', th: 'ปุ่มเรียก', d: ['The red button by the toilet calls the guard on duty.', 'ปุ่มแดงข้างชักโครก ใช้เรียกผู้คุมเวร'], x: 25.5, y: 51, beep: true }
  ];
  const CLIPS = { cloth: [['it14-cloth.mp3', .72, 1.55], ['it14-cloth.mp3', .72, 1.55]], drawer: [['it14-drawer.mp3', .65, 2.05], ['it14-drawer.mp3', 3.3, 5.65]], paper: [['it14-paper.mp3', 0, .55], ['it14-paper.mp3', 2.8, 3.4]] };

  /* ---------- per-record state ---------- */
  const S = new Map();
  const stOf = uid => { if (!S.has(uid)) S.set(uid, { sel: 0, scene: -1, side: 'front', open: [0, 0, 0, 0, 0], loaded: false, busy: false }); return S.get(uid); };
  const foundKey = uid => 'custia-found14:' + uid;
  const found = uid => { try { return JSON.parse(sessionStorage.getItem(foundKey(uid)) || '[]'); } catch { return []; } };
  const markFound = (uid, i) => { const f = found(uid); if (!f.includes(i)) { f.push(i); try { sessionStorage.setItem(foundKey(uid), JSON.stringify(f)); } catch {} } };

  /* ---------- data ---------- */
  const items = (r, key = 'items') => { try { const v = window.custiaExtras?.read(r)?.[key]; return Array.isArray(v) ? v : []; } catch { return []; } };
  function ensure(r, api) {
    const s = stOf(r.uid);
    if (s.loaded || !window.custiaExtras) return;
    s.loaded = true;
    window.custiaExtras.load(r).then(() => api.rerender()).catch(() => {});
  }
  const urls = new Map();
  function setSrc(img, src) {
    if (!src) return;
    if (/^(data:|https?:|blob:)/.test(src)) { img.src = src; return; }
    if (urls.has(src)) { img.src = urls.get(src); return; }
    window.custia093db?.storage.from('custia-extras').createSignedUrl(src, 3600).then(q => { if (q.data) { urls.set(src, q.data.signedUrl); img.src = q.data.signedUrl; } }).catch(() => {});
  }

  /* ---------- sound ---------- */
  let audio = null, audioT = 0, ac = null;
  function stopSound() { clearTimeout(audioT); if (audio) { audio.pause(); audio = null; } }
  function play(kind, opening) {
    stopSound();
    if (kind === 'click') return beep(1800, .05, .15);
    const c = CLIPS[kind]; if (!c) return;
    const [file, a, b] = c[opening ? 0 : 1];
    const au = new Audio(file); audio = au; au.preload = 'auto';
    const go = () => { try { au.currentTime = a; } catch {} au.play().then(() => { if (audio === au) audioT = setTimeout(() => au.pause(), (b - a) * 1000 + 80); }).catch(() => {}); };
    au.readyState >= 1 ? go() : au.addEventListener('loadedmetadata', go, { once: true });
    au.addEventListener('timeupdate', () => { if (au.currentTime >= b) au.pause(); });
  }
  function beep(f, d, v) {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch {}
  }

  /* ---------- pieces ---------- */
  const code = (r, i) => String(r.id || '000').slice(0, 6) + '-0' + (i + 1);
  function thumb(r, i, it, visible, big) {
    const box = el('span', 'it14-thumb' + (big ? ' is-big' : ''));
    if (visible && it?.src) { const im = el('img'); im.alt = it.name || ''; im.loading = 'lazy'; im.draggable = false; setSrc(im, it.src); box.append(im); }
    else if (visible) box.append(el('span', 'it14-empty', T('EMPTY', 'ว่าง')));
    else { box.classList.add('is-sealed'); box.append(svg(LOGO, 'it14-seal'), el('span', 'it14-sealtxt', T('SEALED', 'ปิดผนึก'))); }
    return box;
  }
  function folderTab(text) { const t = el('div', 'dz-foldertab'); t.append(svg(LOGO + '<rect class="hole" x="52" y="52" width="16" height="16"/>', 'dz-logo'), document.createTextNode(text)); return t; }

  /* ---------- ITEMS view ---------- */
  function itemsView(r, api) {
    ensure(r, api);
    const s = stOf(r.uid), list = items(r), f = found(r.uid), own = api.own;
    const vis = i => own || f.includes(i);
    const left = el('div', 'dz-left it14-left');
    left.append(folderTab(T('EVIDENCE LOCKER', 'ตู้เก็บหลักฐาน')));
    const paper = el('div', 'it14-locker');
    const head = el('div', 'it14-head');
    const h = el('div'); h.append(el('p', 'it14-k', T('Hidden in the cell · No. ', 'ซ่อนอยู่ในห้อง · หมายเลข ') + (r.id || '—')), el('h3', 'it14-title', T('PERSONAL EFFECTS', 'ของส่วนตัว')));
    const count = list.slice(0, 5).filter(Boolean).length;
    const cn = el('span', 'it14-count', String(own ? count : f.length)); cn.append(el('small', '', own ? ' / 5' : T(' / 5 found', ' / 5 ที่เจอ')));
    head.append(h, cn); paper.append(head);
    const grid = el('div', 'it14-bags');
    SPOTS.forEach((sp, i) => {
      const it = list[i], b = bt('it14-bag' + (s.sel === i ? ' is-on' : ''), null, () => { s.sel = i; api.rerender(); });
      b.setAttribute('aria-pressed', String(s.sel === i));
      const strip = el('span', 'it14-strip'); strip.append(el('span', '', 'CUSTIA EVIDENCE'), el('span', '', code(r, i)));
      const name = el('span', 'it14-bagname'); name.append(el('b', '', vis(i) && it?.name ? it.name : T(sp.en, sp.th)), el('small', '', T(sp.where[0], sp.where[1])));
      b.append(strip, el('span', 'it14-zip'), thumb(r, i, it, vis(i)), name);
      grid.append(b);
    });
    paper.append(grid, el('p', 'it14-note', own ? T('Your items. Visitors only see them after searching your room.', 'ของของคุณ คนอื่นจะเห็นได้ก็ต่อเมื่อค้นห้องเจอ') : T('Sealed bags open after you search the room.', 'ถุงที่ปิดผนึกจะเปิดเมื่อค้นห้องเจอ')));
    left.append(paper);

    const sheet = el('div', 'dz-sheet it14-sheet');
    const i = s.sel, sp = SPOTS[i], it = list[i];
    const sh = el('div', 'dz-sheethead');
    const t1 = el('div'); t1.append(el('p', 'it14-k it14-red', T('Item ', 'ไอเทม ') + code(r, i)), el('h3', 'it14-sheetname', vis(i) ? (it?.name || (it?.src ? T('UNNAMED ITEM', 'ไอเทมไม่มีชื่อ') : T('NOTHING HERE', 'ไม่มีของ'))) : T('SEALED', 'ปิดผนึก')));
    sh.append(t1, el('span', 'it14-bignum', '0' + (i + 1)));
    sheet.append(sh, thumb(r, i, it, vis(i), true));
    const facts = el('div', 'it14-facts');
    for (const [k, v] of [[T('Found in', 'พบที่'), T(sp.en, sp.th)], [T('Spot', 'ตำแหน่ง'), T(sp.where[0], sp.where[1])], [T('Status', 'สถานะ'), !vis(i) ? T('Not searched', 'ยังไม่ได้ค้น') : it?.src ? T('Hidden', 'ซ่อนอยู่') : T('Empty', 'ว่าง')]]) { const p = el('p'); p.append(el('span', '', k + ':'), el('b', '', v)); facts.append(p); }
    sheet.append(facts);
    const acts = el('div', 'it14-acts');
    acts.append(bt('it14-btn is-red', T('Search in room', 'ไปค้นในห้อง'), () => { s.scene = i; s.side = 'front'; api.go('room'); }));
    if (own) {
      acts.append(bt('it14-btn', it?.src ? T('Change item', 'เปลี่ยนไอเทม') : T('Add item', 'เพิ่มไอเทม'), () => editItem(r, i, api)));
      if (it) acts.append(bt('it14-btn is-line', T('Remove', 'ลบ'), () => removeItem(r, i, api)));
    }
    sheet.append(acts);
    return [left, sheet];
  }

  async function saveItems(r, list, api, key = 'items') {
    const ex = window.custiaExtras; if (!ex) throw Error('Storage not ready');
    await ex.save(r, { ...ex.read(r), [key]: list });
    api.rerender();
  }
  function removeItem(r, i, api, key = 'items') {
    if (!confirm(T('Remove this item?', 'ลบไอเทมนี้?'))) return;
    const list = items(r, key).slice(); list[i] = null;
    saveItems(r, list, api, key).catch(e => alert(e.message));
  }
  function editItem(r, i, api, key = 'items', size = 5, title = null, cls = '') {
    const old = items(r, key)[i] || {};
    const d = el('dialog', 'it14-dialog' + (cls ? ' ' + cls : '')); d.setAttribute('data-no-translate', '');
    const name = el('input'); name.maxLength = 60; name.placeholder = T('Item name', 'ชื่อไอเทม'); name.value = old.name || '';
    const file = el('input'); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/webp';
    const msg = el('p', 'it14-msg');
    const save = bt('it14-btn is-red', T('Save', 'บันทึก'), async () => {
      try {
        save.disabled = true; msg.textContent = T('Saving…', 'กำลังบันทึก…');
        let src = old.src || null; const fl = file.files[0];
        if (fl) {
          if (fl.size > 3145728 || !['image/png', 'image/jpeg', 'image/webp'].includes(fl.type)) throw Error(T('PNG, JPG or WEBP up to 3 MB', 'รองรับ PNG, JPG, WEBP ไม่เกิน 3 MB'));
          if (r.onlineOwner) { const db = window.custia093db, p = r.onlineOwner + '/' + crypto.randomUUID(); const q = await db.storage.from('custia-extras').upload(p, fl, { contentType: fl.type }); if (q.error) throw q.error; src = p; }
          else src = await new Promise((ok, no) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = no; rd.readAsDataURL(fl); });
        }
        if (!src) throw Error(T('Choose an image', 'เลือกรูปภาพ'));
        const list = items(r, key).slice(); while (list.length < size) list.push(null); list[i] = { src, name: name.value.trim() };
        await saveItems(r, list, api, key); d.close();
      } catch (e) { msg.textContent = e.message; save.disabled = false; }
    });
    const lab = (t, inp) => { const l = el('label', '', t); l.append(inp); return l; };
    d.append(el('h3', '', title || (T('Item · ', 'ไอเทม · ') + T(SPOTS[i].en, SPOTS[i].th))), lab(T('Name', 'ชื่อ'), name), lab(T('Image', 'รูปภาพ'), file), msg);
    const row = el('div', 'it14-acts'); row.append(bt('it14-btn is-line', T('Cancel', 'ยกเลิก'), () => d.close()), save); d.append(row);
    document.body.append(d); d.onclose = () => d.remove(); d.showModal();
  }

  /* ---------- ROOM view ---------- */
  function sceneEl(r, i, s, api) {
    const sp = SPOTS[i], it = items(r)[i];
    const sc = el('button', 'it14-scene s-' + sp.key + (s.open[i] ? ' is-open' : '')); sc.type = 'button'; sc.dataset.tab = 'dz';
    sc.setAttribute('aria-label', T(sp.act[s.open[i] ? 1 : 0][0], sp.act[s.open[i] ? 1 : 0][1]));
    const itemEl = () => { const w = el('span', 'it14-sitem'); Object.assign(w.style, { left: sp.item[0] + '%', top: sp.item[1] + '%', width: sp.item[2] + '%' });
      if (it?.src) { const im = el('img'); im.alt = it.name || ''; im.draggable = false; if (s.open[i] || sp.key === 'under') setSrc(im, it.src); w.append(im); } else w.append(el('span', 'it14-tag', T('NOTHING', 'ไม่มีอะไร'))); return w; };
    for (const L of sp.layers) {
      if (L === 'ITEM') sc.append(itemEl());
      else if (L === 'DARK') sc.append(el('span', 'it14-l l-dark'));
      else if (L === 'TORCH') sc.append(el('span', 'it14-l l-torch'));
      else if (L === 'DRAWER') { const w = el('span', 'it14-l l-drawer'); const im = el('span', 'it14-l'); im.style.backgroundImage = 'url(it14-drawer.png)'; w.append(im, itemEl()); sc.append(w); }
      else { const [src, cls] = L.split('|'); const l = el('span', 'it14-l' + (cls ? ' ' + cls : '')); l.style.backgroundImage = 'url(' + src + ')'; sc.append(l); }
    }
    const hint = el('span', 'it14-hint', T(sp.act[s.open[i] ? 1 : 0][0], sp.act[s.open[i] ? 1 : 0][1]));
    sc.append(hint);
    sc.onclick = () => {
      s.open[i] = s.open[i] ? 0 : 1; if (s.open[i]) markFound(r.uid, i);
      play(sp.sound, !!s.open[i]);
      sc.classList.toggle('is-open', !!s.open[i]);
      if (s.open[i] && it?.src) { const im = sc.querySelector('.it14-sitem img'); if (im && !im.getAttribute('src')) setSrc(im, it.src); }
      hint.textContent = T(sp.act[s.open[i] ? 1 : 0][0], sp.act[s.open[i] ? 1 : 0][1]);
      clearTimeout(s.t); s.t = setTimeout(() => api.rerender({ keepScene: true }), 650);
    };
    return sc;
  }

  function roomView(r, api) {
    ensure(r, api);
    const s = stOf(r.uid), f = found(r.uid), list = items(r), inScene = s.scene >= 0;
    const left = el('div', 'dz-left it14-left');
    left.append(folderTab(T('CELL · CCTV', 'ห้องขัง · กล้องวงจรปิด')));
    const cam = el('div', 'it14-cam');
    const bar = el('div', 'it14-cambar');
    const lab = el('span', 'it14-camlab'); lab.append(el('i', 'it14-rec'), document.createTextNode(inScene ? T('Spot 0', 'จุดที่ ') + (s.scene + 1) + ' · ' + T(SPOTS[s.scene].en, SPOTS[s.scene].th) : s.side === 'front' ? T('Front · desk wall', 'ด้านหน้า · ฝั่งโต๊ะ') : T('Back · door wall', 'ด้านหลัง · ฝั่งประตู')));
    bar.append(lab);
    if (inScene) bar.append(bt('it14-cambtn', T('← Back to room', '← กลับไปที่ห้อง'), () => { stopSound(); s.scene = -1; api.rerender(); }));
    else { const g = el('span', 'it14-seg'); for (const [k, en, th] of [['front', 'Front', 'หน้า'], ['back', 'Back', 'หลัง']]) { const b = bt('it14-segbtn' + (s.side === k ? ' is-on' : ''), T(en, th), () => { s.side = k; api.rerender(); }); b.setAttribute('aria-pressed', String(s.side === k)); g.append(b); } bar.append(g); }
    cam.append(bar);
    if (inScene) cam.append(sceneEl(r, s.scene, s, api));
    else {
      const view = el('div', 'it14-view'); view.style.backgroundImage = 'url(it14-room-' + s.side + '.jpg)';
      view.append(el('span', 'it14-camtag', 'CAM 05 · ' + (s.side === 'front' ? 'FRONT' : 'BACK')));
      if (s.side === 'front') SPOTS.forEach((sp, i) => {
        const b = bt('it14-pin' + (f.includes(i) ? ' is-done' : ''), f.includes(i) ? '✓' : '?', () => { s.scene = i; s.sel = i; api.rerender(); });
        b.style.left = sp.fx[0] + '%'; b.style.top = sp.fx[1] + '%'; b.setAttribute('aria-label', T('Search: ', 'ค้น: ') + T(sp.en, sp.th)); view.append(b);
      });
      else BACK.forEach((p, i) => { const b = bt('it14-pin is-info' + (s.back === i ? ' is-done' : ''), p.n, () => { s.back = i; if (p.beep) { beep(880, .12, .2); setTimeout(() => beep(660, .16, .2), 160); } api.rerender(); }); b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.setAttribute('aria-label', T(p.en, p.th)); view.append(b); });
      cam.append(view);
      const rows = el('div', 'it14-spots');
      if (s.side === 'front') SPOTS.forEach((sp, i) => { const b = bt('it14-spot' + (f.includes(i) ? ' is-done' : ''), null, () => { s.scene = i; s.sel = i; api.rerender(); }); b.append(el('b', '', '0' + (i + 1)), el('span', '', T(sp.en, sp.th)), el('small', '', f.includes(i) ? T('Searched', 'ค้นแล้ว') : T('Not searched', 'ยังไม่ค้น'))); rows.append(b); });
      else BACK.forEach((p, i) => { const b = bt('it14-spot', null, () => { s.back = i; api.rerender(); }); b.append(el('b', '', p.n), el('span', '', T(p.en, p.th)), el('small', '', '')); rows.append(b); });
      cam.append(rows);
    }
    cam.append(el('p', 'it14-camfoot', inScene ? T('Tap the picture to open or close', 'แตะที่ภาพเพื่อเปิดหรือปิด') : s.side === 'front' ? T('Tap a ? to search. Nothing shows until you open it.', 'แตะ ? เพื่อค้น ของจะไม่โผล่จนกว่าจะเปิดดู') : T('Switch Front / Back to turn around', 'สลับ หน้า / หลัง เพื่อหันกลับ')));
    left.append(cam);

    const sheet = el('div', 'dz-sheet it14-sheet');
    const sh = el('div', 'dz-sheethead');
    const t1 = el('div'); t1.append(el('p', 'it14-k it14-red', T('Room record', 'บันทึกห้องพัก')), el('h3', 'it14-sheetname', T('ZONE ', 'โซน ') + (r.Zone || '?') + ' · ' + (r.id || '—')));
    const cnt = el('span', 'it14-bignum', String(f.length)); cnt.append(el('small', '', T(' / 5 found', ' / 5 ที่เจอ')));
    sh.append(t1, cnt); sheet.append(sh);
    const card = el('div', 'it14-card');
    if (inScene) {
      const i = s.scene, sp = SPOTS[i], it = list[i];
      if (s.open[i]) { card.append(el('p', 'it14-k it14-red', T('Found · item ', 'เจอแล้ว · ไอเทม ') + code(r, i)), el('b', 'it14-cardtitle', it?.src ? (it.name || T('Unnamed item', 'ไอเทมไม่มีชื่อ')) : T('Nothing here', 'ไม่มีอะไร')), el('span', '', T(sp.en, sp.th) + ' · ' + T(sp.where[0], sp.where[1])));
        card.append(bt('it14-link', T('Open in Items →', 'ดูในแท็บไอเทม →'), () => { s.sel = i; api.go('items'); })); }
      else card.append(el('p', 'it14-k it14-red', T('Spot 0', 'จุดที่ ') + (i + 1)), el('b', 'it14-cardtitle', T('Nothing seen yet', 'ยังไม่เห็นอะไร')), el('span', '', T('Tap the picture to search. The item only shows once you open the spot.', 'แตะที่ภาพเพื่อค้น ไอเทมจะโผล่ก็ต่อเมื่อเปิดจุดนั้น')));
    } else if (s.side === 'back' && s.back != null) {
      const p = BACK[s.back]; card.append(el('p', 'it14-k it14-red', T('Back wall · ', 'ผนังด้านหลัง · ') + p.n), el('b', 'it14-cardtitle', T(p.en, p.th)), el('span', '', T(p.d[0], p.d[1])));
      if (p.href) { const a = el('a', 'it14-link', T(p.link[0], p.link[1]) + ' →'); a.href = p.href; card.append(a); }
    } else card.append(el('p', 'it14-k it14-red', T('Search the cell', 'ค้นห้อง')), el('b', 'it14-cardtitle', T('Tap a ? marker', 'แตะหมุด ?')), el('span', '', T('Five places in this cell. What is hidden stays secret until you open it.', 'ในห้องนี้มี 5 จุด ของที่ซ่อนไว้จะเป็นความลับจนกว่าจะเปิดดู')));
    sheet.append(card);
    sheet.append(el('p', 'it14-k', T('Roommates', 'รูมเมท')));
    const mates = el('div', 'it14-mates');
    const me = el('div', 'it14-mate is-me'); const ph = el('span', 'it14-mateph'); if (api.photo) { const im = el('img'); im.alt = ''; im.src = api.photo; ph.append(im); } me.append(ph); const tx = el('span'); tx.append(el('b', '', (r.alias || r.name || '—')), el('small', '', 'No. ' + (r.id || '—'))); me.append(tx); mates.append(me);
    const ms = api.mates || [];
    for (let k = 0; k < 3; k++) {
      const m = ms[k], c = el(m ? 'button' : 'div', 'it14-mate' + (m ? '' : ' is-empty'));
      if (m) { c.type = 'button'; c.dataset.tab = 'dz'; c.onclick = () => api.openRecord(m); }
      const p2 = el('span', 'it14-mateph'); if (m?.photo) { const im = el('img'); im.alt = ''; im.src = m.photo; p2.append(im); } else if (!m) p2.textContent = '+';
      const t2 = el('span'); t2.append(el('b', '', m ? (m.alias || m.name || '—') : T('Bed ', 'เตียง ') + (k + 2)), el('small', '', m ? 'No. ' + (m.id || '—') : T('Empty bed', 'เตียงว่าง'))); c.append(p2, t2); mates.append(c);
    }
    sheet.append(mates);
    const acts = el('div', 'it14-acts');
    if (f.length) acts.append(bt('it14-btn is-line', T('Put everything back', 'เก็บทุกอย่างคืน'), () => { s.open = [0, 0, 0, 0, 0]; s.scene = -1; try { sessionStorage.removeItem(foundKey(r.uid)); } catch {} api.rerender(); }));
    if (api.own && api.editMates) acts.append(bt('it14-btn', T('Edit roommates', 'แก้ไขรูมเมท'), api.editMates));
    if (window.custiaUniformDraw) acts.append(bt('it14-btn', T('Uniform', 'ชุดนักโทษ'), uniform));
    if (acts.childElementCount) sheet.append(acts);
    return [left, sheet];
  }

  function uniform() {
    const d = el('dialog', 'it14-dialog it14-uniform'); d.setAttribute('data-no-translate', '');
    const box = el('div', 'it14-unibox');
    d.append(el('h3', '', T('Prison uniform', 'ชุดนักโทษ')), box);
    const row = el('div', 'it14-acts'); row.append(bt('it14-btn is-line', T('Close', 'ปิด'), () => d.close())); d.append(row);
    document.body.append(d); d.onclose = () => { window.custiaUniformStop?.(); stopSound(); d.remove(); }; d.showModal();
    try { window.custiaUniformDraw(box, () => play('cloth', true), stopSound); } catch {}
  }


  /* ---------- CLASSROOM (teacher) ---------- */
  const CAB = {
    L: { en: 'Cabinet · left', th: 'ตู้ · ช่องซ้าย', img: 'cr14-cab-l.jpg', base: 0, pin: [11.4, 64], slots: [[17, 14, 36, 30], [60, 13, 38, 31], [18, 59, 32, 29], [57, 58, 40, 32]] },
    M: { en: 'Cabinet · middle', th: 'ตู้ · ช่องกลาง', img: 'cr14-cab-m.jpg', base: 4, pin: [24, 63], slots: [[13, 14, 37, 31], [57, 13, 38, 32], [15, 59, 33, 30], [54, 57, 41, 34]] },
    R: { en: 'Cabinet · right', th: 'ตู้ · ช่องขวา', img: 'cr14-cab-r.jpg', base: 8, pin: [37, 64], slots: [[9, 58, 26, 30], [4, 14, 75, 29], [50, 58, 26, 29]] }
  };
  const CR_SIZE = 11, CR_KEY = 'classroom';
  const crOf = uid => { const s = stOf(uid); if (!s.cr) s.cr = { side: 'back', scene: '', lid: 0, sel: -1 }; return s.cr; };
  const crCount = (list, k) => CAB[k].slots.filter((_, j) => list[CAB[k].base + j]?.src).length;
  function crPin(cls, text, label, x, y, fn) { const b = bt('cr14-pin ' + cls, text, fn); b.style.left = x + '%'; b.style.top = y + '%'; b.setAttribute('aria-label', label); return b; }

  function crScene(r, api, c, list) {
    const k = c.scene, own = api.own;
    if (CAB[k]) {
      const cab = CAB[k], sc = el('div', 'cr14-scene cr14-cab'); sc.style.backgroundImage = 'url(' + cab.img + ')';
      cab.slots.forEach(([x, y, w, h], j) => {
        const idx = cab.base + j, it = list[idx];
        if (!it?.src && !own) return;
        const b = bt('cr14-slot' + (it?.src ? ' has-item' : ' is-empty') + (c.sel === idx ? ' is-on' : ''), null, () => { if (it?.src) { c.sel = idx; api.rerender(); } else editItem(r, idx, api, CR_KEY, CR_SIZE, T(cab.en, cab.th) + ' · ' + (j + 1), 'cr14-dialog'); });
        Object.assign(b.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
        if (it?.src) { const im = el('img'); im.alt = it.name || ''; im.draggable = false; setSrc(im, it.src); b.append(im); b.setAttribute('aria-label', it.name || T('Item', 'ไอเทม')); }
        else { b.append(el('span', '', '+')); b.setAttribute('aria-label', T('Add item here', 'วางของที่นี่')); }
        sc.append(b);
      });
      return sc;
    }
    if (k === 'sign') {
      const sc = el('div', 'cr14-scene cr14-sign' + (c.lid ? ' is-open' : ''));
      const inside = el('span', 'it14-l'); inside.style.backgroundImage = 'url(cr14-inside.png)';
      const lid = el('span', 'it14-l cr14-lid'); lid.style.backgroundImage = 'url(cr14-lid.png)'; lid.setAttribute('aria-hidden', 'true');
      const hint = bt('cr14-hint', c.lid ? T('Close the cover', 'ปิดฝา') : T('Drag the cover up ↑', 'ลากฝาขึ้น ↑'));
      const setOpen = v => { c.lid = v ? 1 : 0; play('paper', !!v); sc.classList.toggle('is-open', !!v); lid.style.transform = ''; hint.textContent = v ? T('Close the cover', 'ปิดฝา') : T('Drag the cover up ↑', 'ลากฝาขึ้น ↑'); clearTimeout(c.t); c.t = setTimeout(() => api.rerender(), 650); };
      hint.onclick = () => setOpen(c.lid ? 0 : 1);
      let y0 = null, dy = 0, moved = false;
      lid.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; moved = false; try { lid.setPointerCapture(e.pointerId); } catch {} lid.classList.add('is-drag'); });
      lid.addEventListener('pointermove', e => { if (y0 == null) return; dy = e.clientY - y0; if (Math.abs(dy) > 6) moved = true; if (!c.lid) lid.style.transform = 'translateY(' + Math.min(0, dy) + 'px)'; });
      const end = () => { if (y0 == null) return; y0 = null; lid.classList.remove('is-drag'); const h = sc.clientHeight;
        if (!moved) { setOpen(c.lid ? 0 : 1); return; }
        if (!c.lid && -dy > h * .2) setOpen(1); else if (c.lid && dy > h * .1) setOpen(0); else lid.style.transform = ''; };
      lid.addEventListener('pointerup', end); lid.addEventListener('pointercancel', end);
      sc.append(inside, lid, hint);
      return sc;
    }
    if (k === 'board') return boardScene(r, api, c);
    const sc = el('div', 'cr14-scene cr14-door'); sc.style.backgroundImage = 'url(cr14-back.jpg)';
    sc.append(el('span', 'cr14-hint', T('Someone is watching', 'มีคนกำลังมองอยู่')));
    return sc;
  }


  /* ---------- shared drawing board (custia_board14_strokes) ---------- */
  let boardStop = null;
  const BCOL = ['#f4f1ec', '#F10291', '#FFCAE4', '#ffd84d', '#7fe3ff'];
  function boardScene(r, api, c) {
    const db = window.custia093db;
    const wrap = el('div', 'cr14-boardwrap');
    const sc = el('div', 'cr14-scene cr14-board-scene');
    const cv = el('canvas', 'cr14-canvas'); cv.setAttribute('aria-label', T('Shared drawing board', 'กระดานวาดรูปส่วนรวม')); cv.setAttribute('role', 'img');
    sc.append(cv); wrap.append(sc);
    const tools = el('div', 'cr14-tools');
    const msg = el('p', 'cr14-boardmsg'); msg.setAttribute('role', 'status');
    if (!r.onlineRow || !db) { msg.textContent = T('The board works on online characters only.', 'กระดานใช้ได้เฉพาะตัวละครออนไลน์'); wrap.append(msg); return wrap; }
    const b = c.board || (c.board = { strokes: [], last: 0, color: BCOL[0], w: 6, erase: false, loaded: false });
    const pens = el('div', 'cr14-pens');
    BCOL.forEach(col => { const x = bt('cr14-pen' + (!b.erase && b.color === col ? ' is-on' : ''), null, () => { b.color = col; b.erase = false; paintTools(); }); x.style.setProperty('--pen', col); x.setAttribute('aria-label', T('Chalk ', 'ชอล์ก ') + col); pens.append(x); });
    const er = bt('cr14-tool' + (b.erase ? ' is-on' : ''), T('Eraser', 'ยางลบ'), () => { b.erase = true; paintTools(); });
    const sizes = el('div', 'cr14-sizes');
    [3, 6, 14].forEach(w => { const x = bt('cr14-size' + (b.w === w ? ' is-on' : ''), null, () => { b.w = w; paintTools(); }); const dot = el('i', 'cr14-dot'); dot.style.width = dot.style.height = Math.max(4, w) + 'px'; x.append(dot); x.setAttribute('aria-label', T('Size ', 'ขนาด ') + w); sizes.append(x); });
    const undo = bt('cr14-tool', T('Undo mine', 'ย้อนเส้นของฉัน'), async () => { try { await rpc('custia_board14_undo', { p_character: r.uid, p_board: 'classroom' }); await full(); } catch (e) { say(e); } });
    tools.append(pens, sizes, er, undo);
    if (api.own) tools.append(bt('cr14-tool is-danger', T('Clear board', 'ล้างกระดาน'), async () => { if (!confirm(T('Erase everything everyone drew?', 'ลบภาพที่ทุกคนวาดทั้งหมด?'))) return; try { await rpc('custia_board14_clear', { p_character: r.uid, p_board: 'classroom' }); await full(); } catch (e) { say(e); } }));
    wrap.append(tools, msg);
    function paintTools() {
      pens.querySelectorAll('.cr14-pen').forEach((x, i) => x.classList.toggle('is-on', !b.erase && BCOL[i] === b.color));
      sizes.querySelectorAll('.cr14-size').forEach((x, i) => x.classList.toggle('is-on', [3, 6, 14][i] === b.w));
      er.classList.toggle('is-on', b.erase);
    }
    const say = e => { msg.textContent = String(e?.message || e || ''); clearTimeout(say.t); say.t = setTimeout(() => { msg.textContent = ''; }, 4000); };
    async function rpc(name, args) { const q = await db.rpc(name, args); if (q.error) throw q.error; return q.data; }
    const ctx = cv.getContext('2d');
    let scale = 1;
    function size() { const w = sc.clientWidth, h = sc.clientHeight, d = window.devicePixelRatio || 1; if (!w) return; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); scale = w / 1000; redraw(); }
    function drawStroke(st) {
      const p = st.p; if (!p || p.length < 2) return;
      ctx.save(); ctx.globalCompositeOperation = st.c === 'erase' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = st.c === 'erase' ? '#000' : st.c; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = st.w * scale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const H = sc.clientHeight / 1000;
      if (p.length === 2) { ctx.beginPath(); ctx.arc(p[0] * scale, p[1] * H, st.w * scale / 2, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(p[0] * scale, p[1] * H); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * scale, p[i + 1] * H); ctx.stroke(); }
      ctx.restore();
    }
    function redraw() { ctx.clearRect(0, 0, cv.width, cv.height); for (const s2 of b.strokes) drawStroke(s2.stroke); if (cur) drawStroke(cur); }
    async function fetchFrom(after) {
      const q = await db.from('custia_board14_strokes').select('id,stroke').eq('character_id', r.uid).eq('board', 'classroom').gt('id', after).order('id', { ascending: true }).limit(1000);
      if (q.error) throw q.error; return q.data || [];
    }
    async function full() { let rows = [], after = 0; for (let k = 0; k < 4; k++) { const part = await fetchFrom(after); rows = rows.concat(part); if (part.length < 1000) break; after = part[part.length - 1].id; } b.strokes = rows; b.last = rows.length ? rows[rows.length - 1].id : 0; b.loaded = true; b.fullAt = Date.now(); redraw(); }
    async function poll() { try { if (!b.loaded || Date.now() - (b.fullAt || 0) > 30000) return await full(); const rows = await fetchFrom(b.last); if (rows.length) { b.strokes.push(...rows); b.last = rows[rows.length - 1].id; rows.forEach(x => drawStroke(x.stroke)); } } catch (e) { say(e); } }
    let cur = null, pid = null;
    const pt = e => { const R = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - R.left) / R.width * 1000))), Math.max(0, Math.min(1000, Math.round((e.clientY - R.top) / R.height * 1000)))]; };
    function send(st) {
      const tmp = { id: 0, stroke: st }; b.strokes.push(tmp);
      rpc('custia_board14_add', { p_character: r.uid, p_board: 'classroom', p_stroke: st }).then(id => { tmp.id = id; }).catch(e => { b.strokes.splice(b.strokes.indexOf(tmp), 1); redraw(); say(e); });
    }
    cv.addEventListener('pointerdown', e => { if (pid != null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} cur = { c: b.erase ? 'erase' : b.color, w: b.erase ? b.w * 3 : b.w, p: pt(e) }; drawStroke(cur); e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== pid || !cur) return; const [x, y] = pt(e), n = cur.p.length; if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) < 3) return; cur.p.push(x, y); redraw(); if (cur.p.length >= 1190) { const done = cur; cur = { c: done.c, w: done.w, p: [x, y] }; send(done); } });
    const up = e => { if (e.pointerId !== pid) return; pid = null; if (cur) { const done = cur; cur = null; send(done); redraw(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(size); ro.observe(sc);
    const iv = setInterval(() => { if (!sc.isConnected) { stop(); return; } if (!document.hidden && pid == null) poll(); }, 4000);
    function stop() { clearInterval(iv); ro.disconnect(); }
    boardStop = stop;
    requestAnimationFrame(() => { size(); if (!b.loaded) full().catch(say); });
    return wrap;
  }

  function classroomView(r, api) {
    if (boardStop) { boardStop(); boardStop = null; }
    ensure(r, api);
    const c = crOf(r.uid), list = items(r, CR_KEY), own = api.own, inScene = !!c.scene;
    const total = list.slice(0, CR_SIZE).filter(x => x?.src).length;
    const left = el('div', 'dz-left it14-left cr14-left');
    left.append(folderTab(T('CLASSROOM · A', 'ห้องเรียน · A')));
    const board = el('div', 'cr14-board');
    const bar = el('div', 'cr14-bar');
    const title = inScene ? (CAB[c.scene] ? T(CAB[c.scene].en, CAB[c.scene].th) : c.scene === 'sign' ? T('No-touch sign', 'ป้ายห้ามแตะ') : c.scene === 'board' ? T('Class board', 'กระดานห้องเรียน') : T('Classroom door', 'ประตูห้องเรียน')) : (c.side === 'front' ? T('Front · desks', 'ด้านหน้า · โต๊ะเรียน') : T('Back · cabinet & door', 'ด้านหลัง · ตู้และประตู'));
    bar.append(el('span', 'cr14-label', title));
    if (inScene) bar.append(bt('cr14-btn', T('← Back to class', '← กลับห้องเรียน'), () => { stopSound(); c.scene = ''; api.rerender(); }));
    else { const g = el('span', 'cr14-seg'); for (const [k2, en, th] of [['front', 'Front', 'หน้า'], ['back', 'Back', 'หลัง']]) { const b = bt('cr14-segbtn' + (c.side === k2 ? ' is-on' : ''), T(en, th), () => { c.side = k2; api.rerender(); }); b.setAttribute('aria-pressed', String(c.side === k2)); g.append(b); } bar.append(g); }
    board.append(bar);
    if (inScene) board.append(crScene(r, api, c, list));
    else {
      const view = el('div', 'cr14-view'); view.style.backgroundImage = 'url(cr14-' + c.side + '.jpg)';
      if (c.side === 'front') view.append(crPin('is-board', '✎', T('Class board', 'กระดานห้องเรียน'), 88, 39, () => { c.scene = 'board'; api.rerender(); }));
      if (c.side === 'back') {
        for (const k2 of ['L', 'M', 'R']) { const n = crCount(list, k2); const p = crPin('is-cab', String(n), T(CAB[k2].en, CAB[k2].th), CAB[k2].pin[0], CAB[k2].pin[1], () => { c.scene = k2; api.rerender(); }); if (!n) p.classList.add('is-zero'); view.append(p); }
        view.append(crPin('is-sign', '!', T('No-touch sign', 'ป้ายห้ามแตะ'), 49.5, 34, () => { c.scene = 'sign'; api.rerender(); }));
        view.append(crPin('is-door', '◉', T('Classroom door', 'ประตูห้องเรียน'), 64, 38, () => { c.scene = 'door'; api.rerender(); }));
      }
      board.append(view);
      if (c.side === 'back') {
        const rows = el('div', 'cr14-rows');
        for (const k2 of ['L', 'M', 'R']) { const b = bt('cr14-row', null, () => { c.scene = k2; api.rerender(); }); b.append(el('b', '', T(CAB[k2].en, CAB[k2].th)), el('small', '', crCount(list, k2) + ' / ' + CAB[k2].slots.length)); rows.append(b); }
        const sg = bt('cr14-row', null, () => { c.scene = 'sign'; api.rerender(); }); sg.append(el('b', '', T('No-touch sign', 'ป้ายห้ามแตะ')), el('small', '', '?')); rows.append(sg);
        board.append(rows);
      }
    }
    board.append(el('p', 'cr14-foot', inScene ? (CAB[c.scene] ? (own ? T('Tap a dashed box to put something on the shelf.', 'แตะกรอบเส้นประเพื่อวางของบนชั้น') : T('Tap an item to look closer.', 'แตะของเพื่อดูใกล้ๆ')) : c.scene === 'sign' ? T('Slide the cover up to see what is inside.', 'เลื่อนฝาขึ้นเพื่อดูข้างใน') : c.scene === 'board' ? T('Everyone can draw here. Drawings stay until the teacher clears the board.', 'ทุกคนวาดได้ ภาพจะอยู่จนกว่าครูจะล้างกระดาน') : T('A guard stands behind the window.', 'มีผู้คุมยืนอยู่หลังหน้าต่าง')) : c.side === 'front' ? T('Tap the board to draw. Turn around to find the cabinet.', 'แตะกระดานเพื่อวาดรูป หันไปด้านหลังเพื่อดูตู้') : T('Tap a marker: cabinet, sign or door.', 'แตะหมุด: ตู้ ป้าย หรือประตู')));
    left.append(board);

    const sheet = el('div', 'dz-sheet it14-sheet cr14-sheet');
    const sh = el('div', 'dz-sheethead');
    const t1 = el('div'); t1.append(el('p', 'cr14-k', T('Class record', 'บันทึกห้องเรียน')), el('h3', 'cr14-name', T('Class A', 'ห้อง A')));
    const cnt = el('span', 'cr14-count', String(total)); cnt.append(el('small', '', ' / ' + CR_SIZE));
    sh.append(t1, cnt); sheet.append(sh);
    const card = el('div', 'cr14-card');
    const it = c.sel >= 0 ? list[c.sel] : null;
    if (it?.src) {
      const where = Object.values(CAB).find(x => c.sel >= x.base && c.sel < x.base + x.slots.length);
      card.append(el('p', 'cr14-k', T(where.en, where.th) + ' · ' + (c.sel - where.base + 1)));
      const ph = el('span', 'cr14-photo'); const im = el('img'); im.alt = it.name || ''; setSrc(im, it.src); ph.append(im);
      card.append(ph, el('b', 'cr14-cardtitle', it.name || T('Unnamed item', 'ไอเทมไม่มีชื่อ')));
      if (own) { const a = el('div', 'it14-acts'); a.append(bt('cr14-btn is-pink', T('Change', 'เปลี่ยน'), () => editItem(r, c.sel, api, CR_KEY, CR_SIZE, T(where.en, where.th), 'cr14-dialog')), bt('cr14-btn', T('Remove', 'ลบ'), () => { removeItem(r, c.sel, api, CR_KEY); })); card.append(a); }
    } else card.append(el('p', 'cr14-k', T('Note', 'โน้ต')), el('b', 'cr14-cardtitle', T('Pick something from the shelves', 'เลือกของจากชั้นวาง')), el('span', '', T('The cabinet holds 11 things: 4 on the left, 4 in the middle, 3 on the right.', 'ตู้วางของได้ 11 ชิ้น ซ้าย 4 กลาง 4 ขวา 3')));
    sheet.append(card);
    sheet.append(el('p', 'cr14-k', T('Supply list', 'รายการของในตู้')));
    const grid = el('div', 'cr14-supplies');
    for (const k2 of ['L', 'M', 'R']) CAB[k2].slots.forEach((_, j) => {
      const idx = CAB[k2].base + j, x = list[idx];
      const b = bt('cr14-supply' + (x?.src ? '' : ' is-empty') + (c.sel === idx ? ' is-on' : ''), null, () => { c.side = 'back'; c.scene = k2; if (x?.src) c.sel = idx; api.rerender(); });
      if (x?.src) { const im = el('img'); im.alt = ''; im.loading = 'lazy'; setSrc(im, x.src); b.append(im); } else b.append(el('span', '', k2 + (j + 1)));
      b.setAttribute('aria-label', (x?.name || T('Empty', 'ว่าง')) + ' · ' + T(CAB[k2].en, CAB[k2].th));
      grid.append(b);
    });
    sheet.append(grid);
    return [left, sheet];
  }

  window.custiaItems14 = {
    classroom: classroomView,
    items: itemsView, room: roomView, stop: stopSound,
    reset(uid) { const s = S.get(uid); if (s) { s.scene = -1; } }
  };
})();
