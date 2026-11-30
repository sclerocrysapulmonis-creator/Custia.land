/* CUSTIA Stage 14.8 — Items + Room tabs for the prisoner file (dossier13).
   Data: window.custiaExtras (custia_save_extras) → content.items[0..4] = {src, name}  (same slots as the old Item tab:
   0 Blanket · 1 Under bed · 2 Pillow · 3 Drawer · 4 Poster). Images live in storage bucket custia-extras.
   "Found" marks are per visitor, per tab session (sessionStorage) — nothing is written for other people's records.
   All user text is set with textContent. */
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const bt = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.dataset.tab = 'dz'; if (fn) b.onclick = fn; return b; };
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : en);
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
  const items = r => { try { return (window.custiaExtras?.read(r)?.items) || []; } catch { return []; } };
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

  async function saveItems(r, list, api) {
    const ex = window.custiaExtras; if (!ex) throw Error('Storage not ready');
    await ex.save(r, { ...ex.read(r), items: list });
    api.rerender();
  }
  function removeItem(r, i, api) {
    if (!confirm(T('Remove this item?', 'ลบไอเทมนี้?'))) return;
    const list = items(r).slice(); list[i] = null;
    saveItems(r, list, api).catch(e => alert(e.message));
  }
  function editItem(r, i, api) {
    const old = items(r)[i] || {};
    const d = el('dialog', 'it14-dialog'); d.setAttribute('data-no-translate', '');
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
        const list = items(r).slice(); while (list.length < 5) list.push(null); list[i] = { src, name: name.value.trim() };
        await saveItems(r, list, api); d.close();
      } catch (e) { msg.textContent = e.message; save.disabled = false; }
    });
    const lab = (t, inp) => { const l = el('label', '', t); l.append(inp); return l; };
    d.append(el('h3', '', T('Item · ', 'ไอเทม · ') + T(SPOTS[i].en, SPOTS[i].th)), lab(T('Name', 'ชื่อ'), name), lab(T('Image', 'รูปภาพ'), file), msg);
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

  window.custiaItems14 = {
    items: itemsView, room: roomView, stop: stopSound,
    reset(uid) { const s = S.get(uid); if (s) { s.scene = -1; } }
  };
})();
