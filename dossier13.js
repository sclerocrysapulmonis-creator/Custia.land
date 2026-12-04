/* CUSTIA Stage 13.2 — Prisoner File (dossier) profile.
   Renders the new document-style profile for online records inside #records.
   Data: custia_characters (existing), custia_dossier13 (criminal records, 6 archive docs, theme mp3),
   custia_rel_list (relationships), localStorage custia.archives.v07 (roommates, device only).
   Never touches accounts or auth. All user text is set with textContent. */
(() => {
  const rec = document.getElementById('records');
  if (!rec || !document.body.classList.contains('db13')) return;
  const SB = 'https://mtupbtlqbjtladkogjrq.supabase.co/storage/v1/object/public/';
  const INK = 'ink-shape.png';
  const KIND = { Friend: '#4fb7e0', Lover: '#e0608a', Enemy: '#ff1446', Other: '#9a9a9a' };
  const kindOf = x => (KIND[x.kind] ? x.kind : 'Other');
  const colorOf = x => (kindOf(x) === 'Other' && x.color ? x.color : KIND[kindOf(x)]);
  const labelOf = x => (kindOf(x) === 'Other' ? (val(x.label) || 'Another') : kindOf(x));
  const DOCS = [
    { key: 'birth', sub: 'Origin · birth certificate & family', en: 'BIRTH RECORD', th: 'จุดแรกเริ่ม — ใบแจ้งเกิด', source: 'CIVIL REGISTRY', stamp: 'VERIFIED',
      f: [['dob', 'DATE OF BIRTH', 'วันเกิด'], ['place', 'PLACE OF BIRTH', 'สถานที่เกิด'], ['father', 'FATHER', 'บิดา'], ['mother', 'MOTHER', 'มารดา'], ['siblings', 'SIBLINGS', 'พี่น้อง'], ['family', 'FAMILY STATUS', 'สถานะครอบครัว']] },
    { key: 'education', sub: 'Schools & graduation', en: 'EDUCATION', th: 'สถานศึกษาและการจบการศึกษา', source: 'ACADEMIC DATABASE', stamp: 'ARCHIVED',
      f: [['school', 'SCHOOL', 'โรงเรียน'], ['university', 'UNIVERSITY', 'มหาวิทยาลัย'], ['major', 'MAJOR', 'สาขา'], ['graduated', 'GRADUATED', 'จบการศึกษา']] },
    { key: 'power', sub: 'Power before containment', en: 'ORIGINAL POWER', th: 'พลังดั้งเดิม', source: 'CUSTIA OBSERVATION FILE', stamp: 'SEALED',
      f: [['name', 'POWER NAME', 'ชื่อพลัง'], ['type', 'TYPE', 'ประเภท'], ['first', 'FIRST MANIFESTED', 'แสดงครั้งแรก'], ['threat', 'THREAT LEVEL', 'ระดับอันตราย']] },
    { key: 'ties', sub: 'Connections outside the walls', en: 'OUTSIDE TIES', th: 'ความสัมพันธ์นอกเรือนจำ', source: 'INTERCEPTED COMMUNICATIONS', stamp: 'INTERCEPTED',
      f: [['c1', 'CONTACT 01', 'บุคคลที่ 1'], ['c2', 'CONTACT 02', 'บุคคลที่ 2'], ['c3', 'CONTACT 03', 'บุคคลที่ 3'], ['last', 'LAST CONTACT', 'ติดต่อล่าสุด']] },
    { key: 'work', sub: 'Employment history', en: 'EMPLOYMENT', th: 'ประวัติการทำงาน', source: 'EMPLOYMENT RECORDS', stamp: 'ARCHIVED',
      f: [['company', 'EMPLOYER', 'ที่ทำงาน'], ['position', 'POSITION', 'ตำแหน่ง'], ['period', 'PERIOD', 'ช่วงเวลา'], ['reason', 'REASON LEFT', 'เหตุผลที่ออก']] },
    { key: 'arrest', sub: 'Cause of arrest · full report', en: 'ARREST REPORT', th: 'สาเหตุที่ถูกจับ (ฉบับละเอียด)', source: 'FIELD REPORT', stamp: 'CONVICTED',
      f: [['date', 'DATE OF ARREST', 'วันที่ถูกจับ'], ['location', 'LOCATION', 'สถานที่'], ['unit', 'ARRESTING UNIT', 'หน่วยจับกุม'], ['charges', 'CHARGES', 'ข้อหา'], ['evidence', 'EVIDENCE', 'หลักฐาน']] }
  ];
  const TAB_LEFT = ['8%', '46%', '22%', '62%', '4%', '38%'];

  const T = (en, th) => (document.documentElement.lang === 'th' ? th : en);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.dataset.tab = 'dz'; if (fn) b.onclick = fn; return b; }; // data-tab keeps legacy #records button-hiding rules off
  const svg = (markup, cls, vb) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); if (vb) s.setAttribute('viewBox', vb); s.innerHTML = markup; return s; };
  const val = v => String(v ?? '').trim();
  const db = () => window.custia093db || window.custiaRelationshipDB;
  // Stage 14.4: staff + The Seven files get their own look, for every viewer.
  const themeOf = r => { const role = String(r?.Role || r?.onlineRow?.character_class || ''); if (/^guard$/i.test(role)) return 'guard'; if (/^teacher$/i.test(role)) return 'teacher'; if (/^doctor$/i.test(role) || r?.onlineRow?.registry_type === 'doctor') return 'doctor'; if (/^judge$/i.test(role) || r?.onlineRow?.registry_type === 'judge') return 'judge'; if (r?.onlineRow?.the_seven) return 'manager'; return ''; };
  const seatOf = r => { const m = String(r?.id ?? '').match(/^([1-7])\1\1$/); return m ? ['I','II','III','IV','V','VI','VII'][+m[1] - 1] : ''; };
  const LOGO = '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect class="hole" x="52" y="52" width="16" height="16"/>';
  const BODY = '<circle cx="22" cy="11" r="10"/><path d="M8 26h28l6 30H32v40H25V62h-6v34h-7V56H2z"/>';

  /* ---------- state ---------- */
  const st = { uid: null, row: null, file: null, rels: [], real: null, view: 'file', sub: 'skills', doc: -1, user: null, seq: 0 };
  const audio = new Audio(); audio.preload = 'none'; audio.loop = true;
  let audioUrl = '';

  const host = el('section', 'dz-root'); host.id = 'dossier13';
  new MutationObserver(() => { if (st.uid) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const PA = document.querySelector('.profileactions080'), BANK = document.querySelector('.bankpanel');
  const grid = rec.querySelector('.recordgrid');
  (grid || rec.lastElementChild).before(host);

  function stopAudio() { audio.pause(); host.classList.remove('dz-playing'); syncCassette(); }
  new MutationObserver(() => { if (!document.body.classList.contains('profile-open')) stopAudio(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  audio.onended = audio.onpause = () => { host.classList.remove('dz-playing'); syncCassette(); };
  audio.onplay = () => { host.classList.add('dz-playing'); syncCassette(); };

  /* ---------- load ---------- */
  async function load(r) {
    const n = ++st.seq, d = db();
    st.uid = r.uid; st.row = r.onlineRow || {}; st.file = null; st.rels = []; st.real = null; st.view = 'file'; st.doc = -1;
    stopAudio(); audio.removeAttribute('src'); audioUrl = '';
    render();
    if (!d) return;
    try { st.user = (await d.auth.getSession()).data.session?.user || null; } catch { st.user = null; }
    const jobs = [
      d.from('custia_dossier13').select('*').eq('character_id', r.uid).maybeSingle(),
      d.rpc('custia_rel_list', { p_character: r.uid }),
      r.onlineOwn ? d.from('custia_character_private').select('real_name').eq('character_id', r.uid).maybeSingle() : Promise.resolve({ data: null })
    ];
    const [f, rl, pv] = await Promise.allSettled(jobs);
    if (n !== st.seq) return;
    st.file = f.status === 'fulfilled' && !f.value.error ? (f.value.data || {}) : { _error: f.status === 'fulfilled' ? f.value.error?.message : 'offline' };
    st.rels = rl.status === 'fulfilled' && Array.isArray(rl.value.data) ? rl.value.data : [];
    st.real = pv.status === 'fulfilled' ? pv.value.data?.real_name || null : null;
    if (st.file.theme_path) { audioUrl = SB + 'custia-themes/' + st.file.theme_path.split('/').map(encodeURIComponent).join('/'); audio.src = audioUrl; }
    render();
  }

  /* ---------- helpers ---------- */
  const r0 = () => current;
  const isOwn = () => !!r0()?.onlineOwn;
  const archive = () => (st.file && st.file.archive) || {};
  const criminal = () => (st.file && st.file.criminal) || {};
  const docFilled = (d) => { const a = archive()[d.key] || {}; return d.f.some(([k]) => val(a[k])) || val(a.notes); };
  const recordOf = (uid) => (window.custiaAllRecords || records || []).find(x => x.uid === uid);
  const skillParts = (v, i) => { const s = val(v); const at = s.indexOf('\n'); return at >= 0 ? [s.slice(0, at), s.slice(at + 1) || '—'] : ['Skill 0' + i, s || '—']; };

  /* ---------- render ---------- */
  function render() {
    const r = r0();
    host.replaceChildren();
    if (!r || !r.uid) return;
    const row = st.row || {};
    const theme = themeOf(r);
    if (theme) host.dataset.theme = theme; else delete host.dataset.theme;
    if (theme && st.view === 'crime') st.view = 'file';
    if ((theme || r.kind === 'personnel' || !window.custiaItems14) && (st.view === 'items' || st.view === 'room')) st.view = 'file';
    if (st.view === 'classroom' && (themeOf(r) !== 'teacher' || !window.custiaItems14)) st.view = 'file';
    if (st.view === 'range' && (themeOf(r) !== 'guard' || !window.custiaItems14?.range)) st.view = 'file';
    // top bar + tabs
    const top = el('div', 'dz-top'); top.setAttribute('data-no-translate', '');
    const nav = el('nav', 'dz-tabs'); nav.setAttribute('aria-label', 'File sections');
    const fileLabel = { doctor: T('MEDICAL CHART', 'ชาร์ตแพทย์'), guard: T('PERSONNEL FILE', 'แฟ้มผู้คุม'), teacher: T('TEACHER FILE', 'แฟ้มครู'), manager: T('MANAGER FILE', 'แฟ้มผู้จัดการ'), judge: T('CASE FILE', 'แฟ้มคดี') }[theme] || T('PRISONER FILE', 'แฟ้มนักโทษ');
    const I14 = window.custiaItems14 && !theme && r.kind !== 'personnel';
    const C14 = window.custiaItems14 && theme === 'teacher';
    const G14 = window.custiaItems14?.range && theme === 'guard';
    const tabs = [['file', fileLabel], ['crime', T('CRIMINAL RECORDS', 'ประวัติอาชญากรรม')], ['rel', T('RELATIONSHIPS', 'ความสัมพันธ์')], ...(I14 ? [['items', T('ITEMS', 'ไอเทม')], ['room', T('ROOM', 'ห้องพัก')]] : []), ...(C14 ? [['classroom', T('CLASSROOM', 'ห้องเรียน')]] : []), ...(G14 ? [['range', T('SHOOTING RANGE', 'สนามยิงปืน')]] : [])].filter(([k]) => !(theme && k === 'crime'));
    for (const [k, label] of tabs) {
      const b = btn('dz-tab', label, () => switchView(k)); b.setAttribute('aria-pressed', String(st.view === k)); nav.append(b);
    }
    top.append(nav);
    host.append(top);

    const folder = el('div', 'dz-folder'); folder.setAttribute('data-no-translate', '');
    host.append(folder);
    if (st.view === 'rel') folder.append(relBoard(r));
    else if (st.view === 'items' || st.view === 'room' || st.view === 'classroom' || st.view === 'range') { folder.classList.add('it14-folder'); folder.append(...window.custiaItems14[st.view](r, items14api(r))); }
    else folder.append(leftPage(r), sheet(r, row));

    const actions = el('div', 'dz-actions');
    if (PA) { actions.append(PA); PA.querySelectorAll('.dz-editfile').forEach(n => n.remove()); if (isOwn()) { const eb = btn('dz-editfile', T('✎ EDIT FILE', '✎ แก้ไขแฟ้มประวัติ'), openEditor); const ec = PA.querySelector('.online-edit'); if (ec) { ec.textContent = T('✎ EDIT CHARACTER', '✎ แก้ไขตัวละคร'); ec.after(eb); } else PA.prepend(eb); } const del = PA.querySelector('.online-delete'); if (del) del.textContent = T('DELETE CHARACTER', 'ลบตัวละคร'); const mc = PA.querySelector('.mail-contact948'); if (mc) { mc.removeAttribute('style'); mc.textContent = T('> CONTACT_OWNER', '> ติดต่อเจ้าของ'); PA.prepend(mc); } }
    if (BANK) actions.append(BANK);
    host.append(actions);
    { const th = themeOf(r); const SF = window.custiaStaff14; host.classList.remove('sf14-sealed'); host.append(SF && SF.themes.includes(th) ? SF.section(r, staffCtx(r), host) : archiveSection(r)); }
    if (st.file && st.file._error && isOwn()) host.append(el('p', 'dz-warn', T('Prisoner file storage not ready: ', 'ระบบแฟ้มประวัติยังไม่พร้อม: ') + st.file._error));
  }

  function items14api(r) {
    let list = [];
    try { list = (JSON.parse(localStorage.getItem(ROOM_KEY) || '{}')[r.uid]?.roommates) || []; } catch {}
    const mates = list.slice(0, 3).map(k => (window.custiaAllRecords || records || []).find(x => (x.uid || x.owner + '|' + x.id) === k)).filter(Boolean).map(m => ({ alias: m.alias, name: m.name, id: m.id, photo: m.portrait, rec: m }));
    return {
      own: isOwn(), photo: r.portrait || '', mates,
      rerender: () => render(), go: k => switchView(k),
      editMates: () => openRelEditor('room'),
      openRecord: m => { if (!m?.rec) return; current = m.rec; renderRecord(); window.openCustiaProfile?.(); }
    };
  }


  /* Stage 14.11 — cut away empty transparent space around a full-body picture so it fills the frame. */
  // wide poses (arm out…) used to shrink to the panel width → fill the panel height instead and crop the sides
  function fitBody(im) {
    const box = im.parentElement; if (!box || !im.naturalWidth) return;
    const r = im.naturalWidth / im.naturalHeight, br = box.clientWidth / Math.max(1, box.clientHeight - 30);
    if (im.dataset.headsrc !== im.currentSrc) { im.dataset.headsrc = im.currentSrc; // keep the head in view when the sides are cropped
      try { const w = 120, h = Math.max(1, Math.round(120 / r)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
        const d = g.getImageData(0, 0, w, Math.max(1, Math.round(h * 0.14))).data; let sx = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 12) { sx += (i / 4) % w; n++; }
        im.dataset.headx = n ? Math.round(sx / n / w * 100) : 50; } catch { im.dataset.headx = 50; } }
    if (r > br) { // fill the height, but never zoom in more than 1.7× the panel width (very wide poses)
      const bw = box.clientWidth, h = Math.min(box.clientHeight - 30, bw * 1.7 / r), iw = h * r, hp = +im.dataset.headx / 100 * iw;
      const pos = Math.max(0, Math.min(100, (hp - bw / 2) / Math.max(1, iw - bw) * 100));
      im.style.objectPosition = pos.toFixed(1) + '% bottom'; im.style.setProperty('height', h + 'px', 'important'); }
    else { im.style.objectPosition = ''; im.style.removeProperty('height'); }
    im.classList.toggle('dz-fill', r > br);
    if (!im._fitRO && window.ResizeObserver) { im._fitRO = new ResizeObserver(() => fitBody(im)); im._fitRO.observe(box); }
  }
  function trimBody(im) {
    try {
      if (im.dataset.trimmed) return; im.dataset.trimmed = '1';
      const W = im.naturalWidth, H = im.naturalHeight; if (!W || !H) return;
      const k = Math.min(1, 240 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 12) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return;
      const pad = 2, sx = Math.max(0, (x0 - pad) / k), sy = Math.max(0, (y0 - pad) / k), ex = Math.min(W, (x1 + 1 + pad) / k), ey = Math.min(H, (y1 + 1 + pad) / k);
      if ((ex - sx) * (ey - sy) > W * H * 0.9) return;
      const out = document.createElement('canvas'); out.width = Math.round(ex - sx); out.height = Math.round(ey - sy);
      out.getContext('2d').drawImage(im, sx, sy, ex - sx, ey - sy, 0, 0, out.width, out.height);
      out.toBlob(b => { if (b) im.src = URL.createObjectURL(b); }, 'image/png');
    } catch (e) { /* image not readable (no CORS) — keep it as it is */ }
  }

  function switchView(k) {
    window.custiaItems14?.stop();
    if (k === st.view) { if (k === 'rel') playRel(); return; }
    const board = host.querySelector('.dz-ink');
    if (st.view === 'rel' && board && board.animate) {
      board.querySelectorAll('[data-anim]').forEach(n => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' }));
      board.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 180, fill: 'forwards' });
      setTimeout(() => { st.view = k; render(); }, 680);
    } else { st.view = k; render(); if (k === 'rel') playRel(); }
  }

  function leftPage(r) {
    const page = el('div', 'dz-left');
    const tab = el('div', 'dz-foldertab'); tab.append(svg(LOGO, 'dz-logo', '0 0 120 120'), document.createTextNode('CUSTIA DOCUMENT')); page.append(tab);
    const paper = el('div', 'dz-body');
    if (r.body) { const im = new Image(); im.crossOrigin = 'anonymous'; im.addEventListener('load', () => trimBody(im), { once: true }); im.addEventListener('load', () => fitBody(im)); im.src = r.body; im.alt = 'Full body of ' + (r.alias || r.name || ''); im.onerror = () => { if (im.crossOrigin && !im.dataset.retry) { im.dataset.retry = '1'; im.dataset.trimmed = '1'; im.removeAttribute('crossorigin'); im.src = r.body; return; } im.replaceWith(el('span', 'dz-bodyph', 'FULL BODY')); }; paper.append(im); }
    else { paper.append(svg(BODY, 'dz-bodyicon', '0 0 44 96')); paper.setAttribute('data-empty', ''); }
    paper.append(el('span', 'dz-bodycap', 'FULL BODY · ' + (r.Height ? r.Height + 'CM' : '—')));
    page.append(paper, el('span', 'dz-clip'));
    const pol = el('figure', 'dz-polaroid'); pol.append(el('span', 'dz-tape'));
    const ph = el('div', 'dz-photo');
    if (r.portrait) { const im = new Image(); im.src = r.portrait; im.alt = 'Portrait of ' + (r.alias || r.name || ''); im.onerror = () => im.remove(); ph.append(im); }
    pol.append(ph, el('figcaption', '', themeOf(r) === 'doctor' ? 'DR. ' + (r.alias || r.name || '—').toUpperCase() + ' — PRISON DOCTOR' : themeOf(r) === 'judge' ? 'HON. ' + (r.alias || r.name || '—').toUpperCase() + ' — THE BENCH' : themeOf(r) === 'guard' ? 'PERSONNEL ' + (r.alias || r.name || '—').toUpperCase() + ' — GUARD' : 'SUBJECT ' + (r.alias || r.name || '—').toUpperCase() + ' — NO.' + (r.id || '—')));
    page.append(pol);
    if (audioUrl) page.append(cassette(r));
    else if (isOwn()) page.append(btn('dz-addtape', T('+ ADD THEME (MP3)', '+ เพิ่มเพลงประจำตัว (MP3)'), openEditor));
    return page;
  }

  const GRAMO = '<path class="g-horn" d="M14 18c10-14 40-18 58-6 10 7 14 18 12 30-2 10-10 17-20 18-14 1-30-4-40-12C12 40 8 28 14 18z"/><path class="g-line" d="M30 20c8-6 26-8 36 0M24 32c12-8 36-8 50 2M40 14l6 40M58 12l-4 44M22 26l30 22M76 26 54 50"/><path class="g-arm" d="M60 58c14 6 24 18 26 34v8"/><ellipse class="g-disc" cx="60" cy="108" rx="44" ry="9"/><path class="g-box" d="M18 108v42l10 10h64l10-10v-42"/><path class="g-line" d="M30 124h30v24H30z M40 112l22-8"/><circle class="g-dot" cx="62" cy="104" r="4"/><path class="g-crank" d="M102 128h10"/>';
  function cassette(r) {
    const b = btn('dz-tapebtn'); if (r && themeOf(r) === 'doctor') { b.classList.add('dz-gramophone'); b.append(svg(GRAMO, 'dz-gramo', '0 0 120 170')); } if (r && themeOf(r) === 'judge') { b.classList.add('dz-speaker'); const g = el('span', 'dz-grille'); g.append(el('span', 'dz-cone')); b.append(g); } b.onclick = () => { if (audio.paused) audio.play().catch(e => alert('Cannot play: ' + e.message)); else audio.pause(); };
    const shell = el('span', 'dz-tape-shell'), label = el('span', 'dz-tape-label');
    label.append(el('span', 'dz-tape-title', 'SIDE A · ' + (val(st.file?.theme_title) || 'THEME.MP3').toUpperCase()));
    const reels = el('span', 'dz-reels');
    const reel = '<circle cx="17" cy="17" r="15" fill="#f2f1ed"/><circle cx="17" cy="17" r="6" fill="#1c1c1c"/><path d="M17 2v8M17 24v8M2 17h8M24 17h8" stroke="#1c1c1c" stroke-width="3"/>';
    reels.append(svg(reel, 'dz-reel', '0 0 34 34'), svg(reel, 'dz-reel', '0 0 34 34'));
    label.append(reels, el('span', 'dz-tape-state'));
    shell.append(label); b.append(shell);
    queueMicrotask(syncCassette);
    return b;
  }
  function syncCassette() {
    const b = host.querySelector('.dz-tapebtn'); if (!b) return;
    const playing = !audio.paused;
    b.setAttribute('aria-label', playing ? 'Pause character theme' : 'Play character theme');
    const s = b.querySelector('.dz-tape-state'); if (s) s.textContent = playing ? T('❚❚ NOW PLAYING', '❚❚ กำลังเล่น') : T('▶ PRESS TO PLAY', '▶ กดเพื่อเล่น');
  }

  function sheet(r, row) {
    const a = el('article', 'dz-sheet');
    const head = el('div', 'dz-sheethead');
    const left = el('div'); const theme = themeOf(r);
    const subLabel = { doctor: T('STAFF CHART · PRISON DOCTOR', 'ชาร์ตบุคลากร · แพทย์เรือนจำ'), guard: T('FILE OF PERSONNEL', 'แฟ้มประวัติผู้คุม'), teacher: T('FILE OF FACULTY', 'แฟ้มประวัติครู'), manager: T('FILE OF MANAGER', 'แฟ้มประวัติผู้จัดการ'), judge: T('FILE OF THE BENCH', 'แฟ้มผู้พิพากษา') }[theme] || T('FILE OF PRISONER', 'แฟ้มประวัตินักโทษ');
    left.append(el('h1', 'dz-name', r.alias || r.name || 'UNKNOWN'), el('p', 'dz-sub', st.view === 'crime' ? T('CRIMINAL RECORD', 'ประวัติอาชญากรรม') : subLabel));
    const right = el('div', 'dz-idbox');
    const ids = el('p', 'dz-ids'); if (theme === 'doctor') ids.append(el('span', 'dz-zone', 'Z-' + (r.Zone || '?')), el('span', 'dz-no dz-role', '310'));
    else if (theme === 'judge') ids.append(el('span', 'dz-zone', 'Z-' + (r.Zone || '?')), el('span', 'dz-no dz-role', '172'));
    else if (theme === 'guard') ids.append(el('span', 'dz-zone', 'Z-' + (r.Zone || '?')), el('span', 'dz-no dz-role', 'GUARD'));
    else if (theme === 'manager') ids.append(el('span', 'dz-zone', seatOf(r) || 'A'), el('span', 'dz-no', '· ' + String(r.id || '—')));
    else ids.append(el('span', 'dz-zone', 'Z-' + (r.Zone || '?')), el('span', 'dz-no', String(r.id || '—')));
    right.append(ids, el('p', 'dz-class', theme === 'doctor' ? T('MEDICAL WING · NO CRIMINAL RECORD', 'ฝ่ายการแพทย์ · ไม่มีประวัติอาชญากรรม') : theme === 'manager' ? T('THE SEVEN · SEAT ', 'THE SEVEN · ที่นั่ง ') + (seatOf(r) || '—') : theme === 'judge' ? T('COURT OF JUDGES · BENCH 172', 'ศาลผู้พิพากษา · บัลลังก์ 172') : 'CUSTIA · CLASSIFIED'));
    head.append(left, right); a.append(head);

    if (st.view === 'crime') { crimeBody(a, r); }
    else {
      a.append(el('h2', 'dz-bar', T('INFORMATION', 'ข้อมูลทั่วไป')));
      const info = el('div', 'dz-info');
      const pairs = [[T('Age', 'อายุ'), r.Age], [T('Gender', 'เพศ'), r.Gender], [T('Height', 'ส่วนสูง'), r.Height ? r.Height + ' cm' : ''], [T('Weight', 'น้ำหนัก'), r.Weight ? r.Weight + ' kg' : ''], [T('Class', 'คลาส'), theme === 'manager' ? 'Manager · The Seven' : (r.Class || 'Prisoner')], [T('Status', 'สถานะ'), row.status_label || ''], [T('Zone', 'โซน'), r.Zone], [T('Owner', 'เจ้าของ'), r.Discord ? '@' + String(r.Discord).replace(/^@/, '') : '']];
      for (const [k, v] of pairs) { const p = el('p'); p.append(el('span', '', k + ':'), el('b', '', val(v) || '—')); info.append(p); }
      a.append(info);
      const sub = el('div', 'dz-subtabs');
      for (const [k, label] of [['skills', T('SKILLS', 'ทักษะ')], ['prefs', T('LIKES · DISLIKES', 'ชอบ · ไม่ชอบ')], ['rp', T('ROLEPLAY', 'โรลเพลย์')]]) { const b = btn('', label, () => { st.sub = k; render(); }); b.setAttribute('aria-pressed', String(st.sub === k)); sub.append(b); }
      a.append(sub);
      const list = el('div', 'dz-skills');
      if (st.sub === 'prefs') {
        const pf = archive().prefs || {};
        for (const [key, en, th, cls] of [['likes', 'LIKES', 'สิ่งที่ชอบ', 'is-like'], ['dislikes', 'DISLIKES', 'สิ่งที่ไม่ชอบ', 'is-dislike']]) {
          const c = el('div', 'dz-card dz-pref ' + cls); c.append(el('strong', '', T(en, th)));
          const items = (Array.isArray(pf[key]) ? pf[key] : []).filter(x => val(x));
          if (items.length) { const ul = el('ul', 'dz-chips'); for (const x of items) ul.append(el('li', '', x)); c.append(ul); }
          else c.append(el('p', '', isOwn() ? T('— add in EDIT FILE', '— เพิ่มได้ที่ แก้ไขแฟ้ม') : '—'));
          list.append(c);
        }
      } else if (st.sub === 'rp') {
        const tags = el('div', 'dz-card'); tags.append(el('strong', '', T('RP STYLE', 'แนวทางการเล่น')), el('p', '', (row.rp || []).join(' · ') || '—'));
        const desc = el('div', 'dz-card dz-wide'); desc.append(el('strong', '', T('DESCRIPTION', 'รายละเอียด')), el('p', '', val(row.rp_description) || '—'));
        list.append(tags, desc);
      } else {
        for (let i = 1; i <= 4; i++) { const [t, b] = skillParts(row['skill' + i], i); const c = el('div', 'dz-card'); c.append(el('strong', '', t), el('p', '', b)); list.append(c); }
      }
      a.append(list);
      a.append(el('h2', 'dz-bar', T('SIGNATURE', 'ลงนาม')));
      const sig = el('div', 'dz-sig'); sig.append(window.custiaStaff14 ? window.custiaStaff14.sig(r, staffCtx(r)) : el('span', 'dz-warden', theme === 'doctor' ? 'Chief Medical Officer' : 'Warden'), el('span', 'dz-stamp', theme === 'doctor' ? '✚ CLEARED' : 'CONFIDENTIAL'));
      a.append(sig);
    }
    return a;
  }

  function crimeBody(a, r) {
    const c = criminal(), cases = (c.cases || []).filter(x => val(x.charge) || val(x.date) || val(x.verdict));
    a.append(el('p', 'dz-note', T('Records before imprisonment · compiled by Custia investigators', 'ข้อมูลก่อนเข้าเรือนจำ · รวบรวมโดยหน่วยสืบสวน Custia')));
    if (!cases.length && !val(c.sentence)) { a.append(el('div', 'dz-empty', T('NO CRIMINAL RECORD FILED', 'ยังไม่มีประวัติอาชญากรรม'))); }
    else {
      const wrap = el('div', 'dz-tablewrap'), t = el('table', 'dz-table');
      const hr = el('tr'); for (const h of [T('CASE NO.', 'เลขคดี'), T('DATE', 'วันที่'), T('CHARGE', 'ข้อหา'), T('VERDICT', 'คำตัดสิน')]) hr.append(el('th', '', h));
      const th = el('thead'); th.append(hr); t.append(th);
      const tb = el('tbody');
      cases.forEach((x, i) => { const tr = el('tr'); tr.append(el('td', '', val(x.no) || ('C-' + (r.id || '000') + '-0' + (i + 1))), el('td', '', val(x.date) || '—'), el('td', '', val(x.charge) || '—'), el('td', /guilty|convict|ผิด/i.test(x.verdict || '') ? 'dz-red' : '', val(x.verdict) || '—')); tb.append(tr); });
      t.append(tb); wrap.append(t); a.append(wrap);
      a.append(el('h2', 'dz-bar', T('SENTENCE', 'บทลงโทษ')), el('p', 'dz-para', val(c.sentence) || '—'));
    }
    a.append(btn('dz-link', T('Read the full report → DOC 06', 'อ่านรายงานฉบับเต็ม → DOC 06'), () => openDoc(5)));
  }

  /* ---------- relationships ---------- */
  /* iPad/iPhone WebKit cannot draw an SVG mask whose shapes use a displacement filter + SMIL — ink stayed blank. Use a plain mask there. */
  const IOS14 = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
  function relBoard(r) {
    const wrap = el('div', 'dz-relwrap');
    const tab = el('div', 'dz-foldertab'); tab.append(svg(LOGO, 'dz-logo', '0 0 120 120'), document.createTextNode('RELATIONSHIPS · ' + (r.alias || r.name || '').toUpperCase())); wrap.append(tab);
    if (rankOf(r) === 'Clairvoyant') { const m = el('div', 'dz-relempty r14r-none'); m.textContent = T('THE CLAIRVOYANT IS BOUND TO NO ONE.', 'ผู้หยั่งรู้ไม่ผูกพันกับผู้ใด'); m.style.cssText = 'position:relative;padding:60px 20px;text-align:center;font:600 15px ui-monospace,Menlo,monospace;letter-spacing:.2em;opacity:.8'; wrap.append(m); return wrap; }
    const rtheme = themeOf(r);
    if (window.custiaRel14 && window.custiaRel14.themes.includes(rtheme)) {
      if (!st.relSel || !st.rels.includes(st.relSel)) st.relSel = st.rels[0] || null;
      const note = el('div', 'dz-relnote');
      const rels = st.rels.map(x => { const o = recordOf(x.target); return { x, name: o?.alias || 'Unknown', no: o?.id || '???', portrait: o?.portrait || '', label: labelOf(x), color: colorOf(x), note: val(x.note) }; });
      const sub = { guard: 'GUARD', teacher: 'TEACHER', doctor: 'PRISON DOCTOR', manager: 'MANAGER', judge: 'THE BENCH' }[rtheme];
      const board = window.custiaRel14.build(rtheme, { owner: { name: (rtheme === 'doctor' && !/^dr\.?\s/i.test(r.alias || '') ? 'Dr. ' : rtheme === 'judge' && !/^hon\.?\s/i.test(r.alias || '') ? 'Hon. ' : '') + (r.alias || r.name || ''), sub, portrait: r.portrait || '' }, rels, sel: st.relSel, onSelect: x => { st.relSel = x; drawNote(note, r); } });
      const shell = el('div', 'r14r-shell'); shell.setAttribute('data-theme', rtheme);
      drawNote(note, r);
      const lower = el('div', 'dz-lower'); lower.append(note, roommates(r));
      const ctr = el('div', 'dz-relbtns');
      if (isOwn()) ctr.append(btn('dz-redbtn', T('Add Relationship', 'เพิ่มความสัมพันธ์'), () => openRelEditor('add')), btn('dz-redbtn', T('Remove Relationship', 'ลบความสัมพันธ์'), removeRel), btn('dz-redbtn dz-redline', T('Roommates', 'รูมเมท'), () => openRelEditor('room')));
      else ctr.hidden = true;
      shell.append(board, ctr, lower); wrap.append(shell);
      return wrap;
    }
    const ink = el('div', 'dz-ink');
    const drops = [[140, 160, 190, 0, 1.6], [820, 140, 170, .3, 1.6], [560, 330, 200, .15, 1.8], [300, 300, 620, .4, 3.2], [720, 260, 580, .8, 3.2], [520, 560, 580, 1.1, 3.2], [120, 600, 360, 1.4, 2.6], [900, 600, 360, 1.6, 2.6]]
      .map(([x, y, rr, b, d]) => IOS14 ? `<circle cx="${x}" cy="${y}" r="${rr}"/>` : `<circle cx="${x}" cy="${y}" r="${rr}"><animate attributeName="r" values="0;${rr}" dur="${d}s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .25 1"/></circle>`).join('');
    const bg = svg(`<defs><filter id="dzbleed" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="85" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="dzwash"><feGaussianBlur stdDeviation="5"/></filter><mask id="dzdrop" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700"><g fill="#fff"${IOS14 ? '' : ' filter="url(#dzbleed)"'}>${drops}</g></mask></defs><g mask="url(#dzdrop)"><image href="${INK}" x="5" y="10" width="990" height="680" preserveAspectRatio="none" opacity=".4" filter="url(#dzwash)"/><image href="${INK}" x="20" y="22" width="960" height="656" preserveAspectRatio="none"/></g>`, 'dz-inkbg');
    bg.setAttribute('viewBox', '0 0 1000 700'); bg.setAttribute('preserveAspectRatio', 'none');
    ink.append(bg, btn('dz-replay', '↻ REPLAY', playRel));
    const content = el('div', 'dz-inkcontent');
    const cards = st.rels.map(x => ({ x, o: recordOf(x.target) }));
    if (!cards.length) content.append(el('p', 'dz-relempty', st.file ? T('NO LINKS ON FILE', 'ยังไม่มีความสัมพันธ์') : T('Loading…', 'กำลังโหลด…')));
    const half = cards.length <= 4 ? cards.length : Math.ceil(cards.length / 2);
    const rows = [cards.slice(0, half), cards.slice(half)].filter(x => x.length);
    if (!st.relSel || !st.rels.includes(st.relSel)) st.relSel = st.rels[0] || null;
    rows.forEach((list, ri) => {
      const line = el('div', 'dz-rope');
      const rope = svg(`<path d="${ri ? 'M0 4 Q480 40 1000 14' : 'M0 8 Q500 46 1000 4'}" fill="none" stroke="#a6948d" stroke-width="3"/>`, 'dz-ropeline');
      rope.setAttribute('viewBox', '0 0 1000 40'); rope.setAttribute('preserveAspectRatio', 'none'); rope.setAttribute('data-anim', 'rope');
      const strip = el('div', 'dz-strip');
      list.forEach(({ x, o }, i) => {
        const col = colorOf(x);
        const c = btn('dz-pcard'); c.setAttribute('data-anim', 'card'); c.style.setProperty('--glow', col); c.style.setProperty('--rot', ((i * 37 + ri * 11) % 9 - 4) + 'deg');
        if (x === st.relSel) c.classList.add('is-sel');
        c.setAttribute('aria-label', (o?.alias || 'Unknown') + ' ' + (o?.id || '') + ' ' + labelOf(x));
        c.append(el('span', 'dz-pin'));
        const ph = el('span', 'dz-pphoto'); if (o?.portrait) { const im = new Image(); im.src = o.portrait; im.alt = ''; im.onerror = () => im.remove(); ph.append(im); }
        c.append(ph, el('span', 'dz-pno', 'NO. ' + (o?.id || '???')));
        const k = el('span', 'dz-pkind', '→ ' + labelOf(x)); k.style.color = col; c.append(k);
        c.onclick = () => { st.relSel = x; host.querySelectorAll('.dz-pcard').forEach(n => n.classList.toggle('is-sel', n === c)); drawNote(note, r); };
        strip.append(c);
      });
      line.append(rope, strip); content.append(line);
    });
    const lower = el('div', 'dz-lower'); lower.setAttribute('data-anim', 'extra');
    const note = el('div', 'dz-relnote'); drawNote(note, r);
    lower.append(note, roommates(r));
    content.append(lower);
    const ctr = el('div', 'dz-relbtns'); ctr.setAttribute('data-anim', 'extra');
    if (isOwn()) ctr.append(btn('dz-redbtn', T('Add Relationship', 'เพิ่มความสัมพันธ์'), () => openRelEditor('add')), btn('dz-redbtn', T('Remove Relationship', 'ลบความสัมพันธ์'), removeRel), btn('dz-redbtn dz-redline', T('Roommates', 'รูมเมท'), () => openRelEditor('room')));
    else ctr.hidden = true;
    ink.append(content, ctr);
    wrap.append(ink);
    return wrap;
  }
  function drawNote(note, r) {
    note.replaceChildren();
    const x = st.relSel; if (!x) { note.hidden = true; return; } note.hidden = false;
    const o = recordOf(x.target);
    note.style.setProperty('--glow', colorOf(x));
    const link = el('div', 'dz-link2'); link.append(el('span', '', (r.alias || '').toUpperCase()), svg('<circle cx="6" cy="7" r="5"/><line x1="6" y1="7" x2="114" y2="7" stroke="currentColor" stroke-width="1.5"/><circle cx="114" cy="7" r="5"/>', 'dz-dots', '0 0 120 14'), el('span', '', (o?.alias || '?').toUpperCase()));
    const h = el('p', 'dz-notehead'); h.append(el('b', '', (o?.alias || 'Unknown') + ' / ' + (o?.id || '???')), el('span', '', labelOf(x)));
    note.append(link, h, el('p', 'dz-k', T('THOUGHTS', 'ความรู้สึก')), el('p', 'dz-para', val(x.note) || '—'));
    if (val(x.back_note)) note.append(el('p', 'dz-k', T('THEIR THOUGHTS', 'ความรู้สึกของอีกฝ่าย')), el('p', 'dz-para', val(x.back_note)));
    if (isOwn()) note.append(btn('dz-ghost dz-mt', T('✎ EDIT THOUGHTS', '✎ แก้ไขความรู้สึก'), () => openRelEditor('note')));
  }
  function roommates(r) {
    let list = [];
    try { list = (JSON.parse(localStorage.getItem('custia.archives.v07') || '{}')[r.uid]?.roommates) || []; } catch {}
    const box = el('div', 'dz-room');
    const mates = list.slice(0, 3).map(k => (window.custiaAllRecords || records || []).find(x => (x.uid || x.owner + '|' + x.id) === k)).filter(Boolean);
    box.append(el('p', 'dz-k', T('ROOMMATE', 'รูมเมท') + ` (${mates.length}/3)`));
    const row = el('div', 'dz-mates');
    for (const m of [r, ...mates]) {
      const s = el('span', 'dz-mate'); const ph = el('span', 'dz-mateph');
      if (m.portrait) { const im = new Image(); im.src = m.portrait; im.alt = m.alias || ''; ph.append(im); }
      s.append(ph, el('span', '', String(m.id || '—'))); row.append(s);
    }
    for (let i = mates.length; i < 3; i++) { const s = el('span', 'dz-mate is-empty'); s.append(el('span', 'dz-mateph'), el('span', '', '—')); row.append(s); }
    box.append(row, el('small', 'dz-k', T('Roommates are saved on this device.', 'ข้อมูลรูมเมทบันทึกไว้ในเครื่องนี้เท่านั้น')));
    return box;
  }
  const ROOM_KEY = 'custia.archives.v07';
  /* Stage 14.31: relationships can link to any rank except Clairvoyant and Judge */
  const NO_REL = /^(clairvoyant|judge)$/i;
  const rankOf = x => String(x.onlineRow?.character_class || x.Role || x.Class || 'Prisoner');
  const allRecords = () => (window.custiaAllRecords || records || []).filter(x => x.uid && (x.kind !== 'personnel' || !NO_REL.test(rankOf(x))) && !NO_REL.test(rankOf(x)));
  const relLabel = x => (x.id ? x.id + ' · ' : '') + (x.alias || x.name || '') + (x.kind === 'personnel' || rankOf(x) !== 'Prisoner' ? ' (' + rankOf(x) + ')' : '');
  const findRecord = (q) => { q = val(q).toLowerCase(); if (!q) return null; const list = allRecords(); return list.find(x => relLabel(x).toLowerCase() === q) || list.find(x => (x.id + ' · ' + x.alias).toLowerCase() === q) || list.find(x => String(x.id).toLowerCase() === q) || list.find(x => String(x.alias || '').toLowerCase() === q) || null; };
  async function relRpc(action, other, extra = {}) {
    const d = db(); if (!d) throw Error('Online connection not ready');
    const q = await d.rpc('custia_rel_change', { p_character: st.uid, p_other: other, p_action: action, p_kind: extra.kind || 'Friend', p_label: extra.label || '', p_color: extra.color || '#9a9a9a', p_note: extra.note || '', p_pos: null });
    if (q.error) throw q.error;
  }
  async function reloadRels() {
    const q = await db().rpc('custia_rel_list', { p_character: st.uid });
    if (!q.error && Array.isArray(q.data)) st.rels = q.data;
    render(); playRel();
  }
  async function removeRel() {
    const x = st.relSel; if (!x) { alert(T('Select a photo on the rope first.', 'เลือกรูปบนเชือกก่อน')); return; }
    const o = recordOf(x.target);
    if (!confirm('Remove relationship with ' + (o?.alias || 'this prisoner') + '?')) return;
    try { await relRpc('remove', x.target); st.relSel = null; await reloadRels(); } catch (e) { alert(T('Remove failed: ', 'ลบไม่สำเร็จ: ') + (e.message || e)); }
  }
  function openRelEditor(mode) {
    const r = r0(); if (!r || !isOwn()) return;
    dlg?.remove();
    dlg = el('dialog', 'dz-editor dz-releditor'); dlg.setAttribute('data-no-translate', '');
    const form = el('form'); form.method = 'dialog';
    const titles = { add: T('ADD RELATIONSHIP', 'เพิ่มความสัมพันธ์'), note: T('EDIT THOUGHTS', 'แก้ไขความรู้สึก'), room: T('ROOMMATES', 'รูมเมท') };
    const bar = el('div', 'dz-edbar'); bar.append(el('h2', '', titles[mode] + ' — ' + (r.alias || '')), btn('dz-ghost', '×', () => dlg.close()));
    form.append(bar);
    const box = el('fieldset', 'dz-edsec'); form.append(box);
    const status = el('p', 'dz-edstatus'); status.setAttribute('role', 'status');
    const list = el('datalist'); list.id = 'dz-prisoners';
    for (const x of allRecords()) if (x.uid !== r.uid && (mode !== 'room' || rankOf(x) === 'Prisoner')) { const o = el('option'); o.value = relLabel(x); list.append(o); }
    const field = (label, input) => { const l = el('label', 'dz-field'); l.append(el('span', '', label), input); box.append(l); return input; };
    const save = el('button', 'dz-solid', T('SAVE', 'บันทึก')); save.type = 'submit';
    if (mode === 'add') {
      const who = el('input'); who.setAttribute('list', 'dz-prisoners'); who.placeholder = T('Number or name (prisoner or staff)', 'หมายเลขหรือชื่อ (นักโทษหรือบุคลากร)'); field(T('CHARACTER', 'ตัวละคร'), who); box.append(list);
      const kinds = el('div', 'dz-kinds'); let kind = 'Friend';
      for (const k of ['Friend', 'Lover', 'Enemy', 'Other']) { const b = btn('dz-kind', ({ Friend: T('Friend', 'เพื่อน'), Lover: T('Lover', 'คนรัก'), Enemy: T('Enemy', 'ศัตรู'), Other: T('Another', 'อื่น ๆ') })[k], () => { kind = k; kinds.querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', String(n === b))); custom.parentElement.hidden = color.parentElement.hidden = k !== 'Other'; }); b.style.setProperty('--glow', KIND[k]); b.setAttribute('aria-pressed', String(k === kind)); kinds.append(b); }
      box.append(kinds);
      const custom = el('input'); custom.maxLength = 40; custom.placeholder = T('Name for relationship', 'ชื่อความสัมพันธ์'); field(T('LABEL', 'ชื่อเรียก'), custom).parentElement.hidden = true;
      const color = el('input'); color.type = 'color'; color.value = '#9a9a9a'; field(T('COLOR', 'สี'), color).parentElement.hidden = true;
      const note = el('textarea'); note.maxLength = 3000; note.placeholder = T('Write your thoughts…', 'เขียนความรู้สึก…'); field(T('THOUGHTS', 'ความรู้สึก'), note);
      form.onsubmit = async (e) => { e.preventDefault(); const o = findRecord(who.value); if (!o || o.uid === r.uid) { status.textContent = T('Select a prisoner from the list.', 'เลือกนักโทษจากรายการ'); return; }
        if (st.rels.some(x => x.target === o.uid)) { status.textContent = T('Already linked.', 'มีความสัมพันธ์นี้อยู่แล้ว'); return; }
        save.disabled = true; status.textContent = T('Saving…', 'กำลังบันทึก…');
        try { await relRpc('add', o.uid, { kind, label: kind === 'Other' ? val(custom.value) : kind, color: kind === 'Other' ? color.value : KIND[kind] }); if (val(note.value)) await relRpc('note', o.uid, { note: val(note.value) }); dlg.close(); await reloadRels(); }
        catch (err) { status.textContent = T('Save failed: ', 'บันทึกไม่สำเร็จ: ') + (err.message || err); } finally { save.disabled = false; } };
    } else if (mode === 'note') {
      const x = st.relSel; if (!x) return;
      box.append(el('p', 'dz-k', (recordOf(x.target)?.alias || '') + ' · ' + labelOf(x)));
      const note = el('textarea'); note.maxLength = 3000; note.value = x.note || ''; field(T('THOUGHTS', 'ความรู้สึก'), note);
      form.onsubmit = async (e) => { e.preventDefault(); save.disabled = true; status.textContent = T('Saving…', 'กำลังบันทึก…');
        try { await relRpc('note', x.target, { note: val(note.value) }); dlg.close(); await reloadRels(); } catch (err) { status.textContent = T('Save failed: ', 'บันทึกไม่สำเร็จ: ') + (err.message || err); } finally { save.disabled = false; } };
    } else {
      let all = {}; try { all = JSON.parse(localStorage.getItem(ROOM_KEY) || '{}'); } catch {}
      const entry = all[r.uid] || {}; const mates = (entry.roommates || []).slice(0, 3);
      const ul = el('div', 'dz-matelist');
      const draw = () => { ul.replaceChildren(); mates.forEach((k, i) => { const m = allRecords().find(x => x.uid === k); const row = el('div', 'dz-materow'); row.append(el('span', '', m ? m.id + ' · ' + m.alias : k), btn('dz-ghost', '×', () => { mates.splice(i, 1); draw(); })); ul.append(row); }); if (!mates.length) ul.append(el('p', 'dz-k', T('No roommates yet.', 'ยังไม่มีรูมเมท'))); };
      draw(); box.append(ul);
      const who = el('input'); who.setAttribute('list', 'dz-prisoners'); who.placeholder = T('Prisoner number or name', 'หมายเลขหรือชื่อนักโทษ'); field(T('ADD ROOMMATE (max 3)', 'เพิ่มรูมเมท (สูงสุด 3 คน)'), who); box.append(list);
      box.append(btn('dz-ghost', T('+ ADD', '+ เพิ่ม'), () => { const o = findRecord(who.value); if (!o || o.uid === r.uid || mates.includes(o.uid) || rankOf(o) !== 'Prisoner') { status.textContent = T('Select a new prisoner.', 'เลือกนักโทษคนใหม่'); return; } if (mates.length >= 3) { status.textContent = T('Max 3 roommates.', 'รูมเมทได้สูงสุด 3 คน'); return; } mates.push(o.uid); who.value = ''; status.textContent = ''; draw(); }));
      box.append(el('p', 'dz-k', T('Saved on this device only.', 'บันทึกไว้ในเครื่องนี้เท่านั้น')));
      form.onsubmit = (e) => { e.preventDefault(); try { all[r.uid] = { ...entry, roommates: mates }; localStorage.setItem(ROOM_KEY, JSON.stringify(all)); dlg.close(); render(); } catch { status.textContent = T('Browser storage unavailable.', 'ไม่สามารถบันทึกในเบราว์เซอร์ได้'); } };
    }
    const foot = el('div', 'dz-edfoot'); foot.append(status, save); form.append(foot);
    dlg.append(form); document.body.append(dlg); dlg.showModal();
  }
  function playRel() {
    requestAnimationFrame(() => {
      if (host.querySelector('.r14r')) { window.custiaRel14?.replay(); return; }
      const ink = host.querySelector('.dz-ink'); if (!ink) return;
      ink.querySelectorAll('animate').forEach(a => { try { a.beginElement(); } catch {} });
      if (!ink.animate) return;
      ink.getAnimations?.({ subtree: true }).forEach(a => a.cancel());
      const base = 2200;
      ink.querySelectorAll('[data-anim="rope"]').forEach((n, i) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: base + i * 250, easing: 'ease', fill: 'backwards' }));
      ink.querySelectorAll('[data-anim="card"]').forEach((n, i) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: base + 600 + i * 140, easing: 'ease', fill: 'backwards' }));
      ink.querySelectorAll('[data-anim="extra"]').forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: base + 2000, easing: 'ease', fill: 'backwards' }));
    });
  }

  /* ---------- personal archive ---------- */
  const MODE_KEY = 'custia-dz-open';
  const openMode = () => 'drag'; // documents are pulled up with a finger or the mouse
  /* Stage 14.28: staff history files + signatures (staff-files14.js) */
  function staffCtx(r) {
    return { theme: themeOf(r), own: isOwn(), archive: archive(), db: db(), rerender: () => render(),
      saveArchive: async patch => {
        const d = db(); if (!d) throw Error('Online connection not ready');
        const a = { ...archive(), ...patch }; for (const k of Object.keys(a)) if (a[k] == null) delete a[k];
        const q = await d.from('custia_dossier13').upsert({ character_id: r.uid, archive: a, updated_at: new Date().toISOString() }, { onConflict: 'character_id' }).select('character_id');
        if (q.error) throw q.error; if (!q.data?.length) throw Error('Not authorized to edit this file');
        st.file = { ...(st.file || {}), archive: a };
      } };
  }
  function archiveSection(r) {
    const sec = el('section', 'dz-archive'); sec.setAttribute('data-no-translate', '');
    const head = el('div', 'dz-archhead');
    const t = el('div'); t.append(el('p', 'dz-k', 'PERSONAL ARCHIVE · DEEP TRACE'), el('h2', 'dz-archtitle', T('PERSONAL FILE.', 'ประวัติส่วนตัว.')));
    head.append(t, el('p', 'dz-archlead', T('Every record was dug up by Custia investigators from databases around the world — from the birth certificate to the day of arrest. Nothing stays hidden from us.', 'ข้อมูลทั้งหมดถูกขุดค้นโดยหน่วยสืบสวน Custia จากฐานข้อมูลทั่วโลก ตั้งแต่ใบแจ้งเกิดจนถึงวันที่ถูกจับกุม ไม่มีสิ่งใดซ่อนจากเราได้')));
    sec.append(head);
    const mode = openMode();
    const cab = el('div', 'dz-cabinet' + (st.doc >= 0 ? ' is-open' : '') + ' mode-' + mode);
    if (st.doc >= 0) { const pulled = el('div', 'dz-pulled'); pulled.append(docView(r)); cab.append(pulled); }
    const box = el('div', 'dz-drawer3');
    box.append(el('span', 'dz-wall dz-wall-l'), el('span', 'dz-wall dz-wall-r'));
    const stack = el('div', 'dz-stack');
    DOCS.forEach((d, i) => {
      const filled = docFilled(d);
      const b = btn('dz-file' + (filled ? '' : ' is-empty') + (i === st.doc ? ' is-out' : ''));
      b.style.setProperty('--i', i);
      if (st.doc >= 0 && i > st.doc) b.classList.add('is-front');
      b.setAttribute('aria-expanded', String(i === st.doc));
      b.setAttribute('aria-label', 'DOC 0' + (i + 1) + ' ' + d.en + ' — ' + (filled ? T('recovered', 'พบข้อมูล') : T('not found', 'ไม่พบข้อมูล')));
      const tab = el('span', 'dz-filetab', '0' + (i + 1) + ' · ' + d.en); tab.style.left = TAB_LEFT[i];
      const face = el('span', 'dz-fileface'); face.append(el('span', 'dz-filelabel', T(d.sub, d.th)), el('span', 'dz-filestate', filled ? T('RECOVERED', 'พบข้อมูล') : T('NOT FOUND', 'ไม่พบข้อมูล')));
      b.append(tab, face);
      if (mode === 'drag') attachDrag(b, i); else b.onclick = () => openDoc(i);
      stack.append(b);
    });
    box.append(stack);
    const front = el('div', 'dz-front');
    const handle = el('span', 'dz-handle3'); handle.append(el('i'), el('i'), el('i'));
    const card = el('span', 'dz-cardslot'); card.append(el('b', '', 'CASE ' + (r.id || '—')), el('span', '', (r.alias || r.name || '').toUpperCase() + ' · 06 FILES'));
    front.append(card, handle, el('span', 'dz-hint', st.doc >= 0 ? T('Tap ✕ to put the document back', 'กด ✕ เพื่อเก็บเอกสารกลับ') : mode === 'drag' ? T('Drag a folder up to pull out the document', 'ลากแฟ้มขึ้นเพื่อหยิบเอกสาร') : T('Tap a folder to pull out the document', 'แตะแฟ้มเพื่อหยิบเอกสารขึ้นมาอ่าน')));
    box.append(front);
    cab.append(box);
    sec.append(cab);
    return sec;
  }
  /* open / close motion: paper only, no fading — it rises out of the drawer with a bounce and sinks back in */
  let docBusy = false;
  const RISE = [{ transform: 'translateY(var(--from,70%))' }, { transform: 'translateY(-7%)', offset: .55 }, { transform: 'translateY(2.5%)', offset: .75 }, { transform: 'translateY(-1%)', offset: .9 }, { transform: 'translateY(0)' }];
  const SINK = [{ transform: 'translateY(var(--from,0%))' }, { transform: 'translateY(-4%)', offset: .25 }, { transform: 'translateY(82%)' }];
  function motion(dir, from) {
    const p = host.querySelector('.dz-pulled'); if (!p || !p.animate) return Promise.resolve();
    p.style.setProperty('--from', from || (dir === 'up' ? '70%' : '0%'));
    const frames = (dir === 'up' ? RISE : SINK).map(f => ({ ...f, transform: f.transform.replace('var(--from,70%)', from || '70%').replace('var(--from,0%)', from || '0%') }));
    return p.animate(frames, { duration: dir === 'up' ? 950 : 620, easing: dir === 'up' ? 'cubic-bezier(.22,.9,.3,1)' : 'cubic-bezier(.55,0,.75,.35)', fill: 'forwards' }).finished.catch(() => {});
  }
  async function openDoc(i, from) {
    if (docBusy) return; docBusy = true;
    try {
      if (st.doc === i && from == null) { await motion('down'); st.doc = -1; render(); return; }
      if (st.doc >= 0 && st.doc !== i) { await motion('down'); }
      st.doc = i; render();
      const p = host.querySelector('.dz-pulled');
      if (from == null) p?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await motion('up', from);
    } finally { docBusy = false; }
  }
  async function closeDoc(from) {
    if (docBusy || st.doc < 0) return; docBusy = true;
    try { await motion('down', from); st.doc = -1; render(); } finally { docBusy = false; }
  }
  /* drag mode: pull a folder up with mouse or finger; release past 30% to open, otherwise it drops back */
  function attachDrag(b, i) {
    b.style.touchAction = 'none';
    b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDoc(i); } }; // keyboard access
    b.onpointerdown = (e) => {
      if (docBusy || e.button > 0) return;
      e.preventDefault();
      const y0 = e.clientY; let started = false, p = null, H = 0, frac = 0, lastDy = 0;
      b.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dy = y0 - ev.clientY; lastDy = dy;
        if (!started) {
          if (dy < 8) { b.style.transform = `translateY(${-Math.max(0, dy)}px)`; return; }
          started = true; b.style.transform = '';
          st.doc = i; render();
          p = host.querySelector('.dz-pulled'); if (!p) return;
          H = p.offsetHeight; p.style.transform = 'translateY(78%)';
          b.releasePointerCapture?.(ev.pointerId);
        }
        if (!p) return;
        frac = Math.max(0, Math.min(1, dy / (H * .78)));
        p.style.transform = `translateY(${78 * (1 - frac)}%)`;
      };
      const up = async () => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        b.style.transform = '';
        if (!started) { b.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); return; }
        if (!p) return;
        const at = (78 * (1 - frac)).toFixed(1) + '%';
        p.style.transform = '';
        if (frac > .18 || lastDy > 140) { docBusy = false; await openDoc(i, at); }
        else { docBusy = true; try { await motion('down', at); st.doc = -1; render(); } finally { docBusy = false; } }
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
  }
  function attachDragClose(handleEl) {
    handleEl.style.touchAction = 'none';
    handleEl.onpointerdown = (e) => {
      if (docBusy || e.button > 0 || e.target.closest('button')) return;
      const p = host.querySelector('.dz-pulled'); if (!p) return;
      const y0 = e.clientY, H = p.offsetHeight; let frac = 0;
      const move = (ev) => { frac = Math.max(0, Math.min(1, (ev.clientY - y0) / (H * .8))); p.style.transform = `translateY(${82 * frac}%)`; };
      const up = async () => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        const at = (82 * frac).toFixed(1) + '%'; p.style.transform = '';
        if (frac > .15) await closeDoc(at); else await motion('up', at);
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
  }
  function docView(r) {
    const d = DOCS[st.doc], a = archive()[d.key] || {}, filled = docFilled(d);
    const art = el('article', 'dz-doc');
    const bar = el('div', 'dz-docbar'); bar.append(el('span', '', 'DOC 0' + (st.doc + 1) + ' / 06'), el('span', 'dz-docbarmid', 'CUSTIA DEEP TRACE · LV.3'));
    const x = btn('dz-docx', '✕', () => closeDoc()); x.setAttribute('aria-label', T('Close document', 'ปิดเอกสาร')); bar.append(x);
    if (openMode() === 'drag') { bar.classList.add('is-grab'); attachDragClose(bar); }
    art.append(bar);
    const pad = el('div', 'dz-docpad');
    const titles = el('div', 'dz-doctitles'); titles.append(el('p', 'dz-docen', d.en), el('p', 'dz-docth', T(d.sub, d.th)));
    pad.append(titles, el('p', 'dz-source', T('SOURCE: ', 'แหล่งข้อมูล: ') + (val(a.source) || d.source)));
    if (filled || d.key === 'birth') {
      const g = el('div', 'dz-fields');
      const cell = (k, v, redact) => { const c = el('div'); c.append(el('p', 'dz-k', k)); const p = el('p', 'dz-v'); if (redact) p.append(el('span', 'dz-redact')); else p.textContent = v || '—'; c.append(p); g.append(c); };
      if (d.key === 'birth') { if (isOwn() && st.real) cell(T('FULL NAME', 'ชื่อ-นามสกุล'), st.real); else cell(T('FULL NAME', 'ชื่อ-นามสกุล'), '', true); }
      for (const [k, en, th] of d.f) cell(T(en, th), val(a[k]));
      pad.append(g);
      if (val(a.notes)) pad.append(el('p', 'dz-k dz-mt', T('INVESTIGATOR NOTES', 'บันทึกผู้สืบสวน')), el('p', 'dz-para', val(a.notes)));
      if (filled) pad.append(el('span', 'dz-docstamp', d.stamp));
    }
    if (!filled) { const e = el('div', 'dz-notfound'); e.append(el('strong', '', 'FILE NOT RECOVERED'), el('p', '', isOwn() ? T('No data yet — use EDIT FILE to add it.', 'ยังไม่มีข้อมูล — กด แก้ไขแฟ้มประวัติ เพื่อเพิ่ม') : T('No data found for this section.', 'ยังไม่พบข้อมูลในส่วนนี้'))); pad.append(e); }
    const nav = el('div', 'dz-docnav');
    nav.append(btn('dz-ghost', T('← PREV', '← ก่อนหน้า'), () => openDoc((st.doc + 5) % 6)), btn('dz-solid', T('NEXT →', 'ถัดไป →'), () => openDoc((st.doc + 1) % 6)));
    pad.append(nav); art.append(pad);
    return art;
  }

  /* ---------- owner editor ---------- */
  let dlg;
  function openEditor() {
    const r = r0(); if (!r || !isOwn()) return;
    dlg?.remove();
    dlg = el('dialog', 'dz-editor'); dlg.setAttribute('data-no-translate', '');
    const form = el('form'); form.method = 'dialog';
    const bar = el('div', 'dz-edbar'); bar.append(el('h2', '', T('EDIT PRISONER FILE', 'แก้ไขแฟ้มประวัติ') + ' · ' + (r.alias || '')), btn('dz-ghost', '×', () => dlg.close()));
    form.append(bar);
    const field = (parent, name, label, value, multi, max = 300) => { const l = el('label', 'dz-field'); l.append(el('span', '', label)); const i = el(multi ? 'textarea' : 'input'); i.name = name; i.maxLength = max; i.value = value || ''; l.append(i); parent.append(l); return i; };
    const sec = (title) => { const s = el('fieldset', 'dz-edsec'); s.append(el('legend', '', title)); form.append(s); return s; };
    // theme
    const ts = sec(T('THEME SONG · MP3 up to 10 MB · plays only on this file', 'เพลงประจำตัว · MP3 ไม่เกิน 10 MB · เล่นเฉพาะหน้าเอกสารนี้'));
    if (st.file?.theme_path) ts.append(el('p', 'dz-k', T('Current: ', 'เพลงปัจจุบัน: ') + (st.file.theme_title || st.file.theme_path.split('/').pop())));
    const fl = el('label', 'dz-field'); fl.append(el('span', '', T('Upload .mp3', 'อัปโหลด .mp3'))); const fi = el('input'); fi.type = 'file'; fi.accept = 'audio/mpeg,.mp3'; fi.name = 'theme'; fl.append(fi); ts.append(fl);
    field(ts, 'theme_title', T('Song title', 'ชื่อเพลง'), st.file?.theme_title, false, 80);
    const rmL = el('label', 'dz-check'); const rm = el('input'); rm.type = 'checkbox'; rm.name = 'theme_remove'; rmL.append(rm, document.createTextNode(T(' Remove current song', ' ลบเพลงปัจจุบัน'))); ts.append(rmL);
    // likes / dislikes
    const ps = sec(T('LIKES & DISLIKES · one per line, up to 12 each', 'สิ่งที่ชอบ & ไม่ชอบ · บรรทัดละหนึ่งอย่าง ไม่เกิน 12'));
    const pf = archive().prefs || {};
    const pg = el('div', 'dz-edgrid');
    field(pg, 'prefs.likes', T('Likes', 'สิ่งที่ชอบ'), (pf.likes || []).join('\n'), true, 1200);
    field(pg, 'prefs.dislikes', T('Dislikes', 'สิ่งที่ไม่ชอบ'), (pf.dislikes || []).join('\n'), true, 1200);
    ps.append(pg);
    // criminal
    const cs = sec(T('CRIMINAL RECORDS · before imprisonment', 'ประวัติอาชญากรรม · ก่อนเข้าเรือนจำ'));
    const cases = criminal().cases || [];
    for (let i = 0; i < 5; i++) {
      const g = el('div', 'dz-edrow'); const x = cases[i] || {};
      field(g, `case${i}_date`, T('Date', 'วันที่'), x.date, false, 60); field(g, `case${i}_charge`, T('Charge', 'ข้อหา'), x.charge, false, 200); field(g, `case${i}_verdict`, T('Verdict', 'คำตัดสิน'), x.verdict, false, 60);
      cs.append(g);
    }
    field(cs, 'sentence', T('Sentence', 'บทลงโทษ'), criminal().sentence, true, 1000);
    // docs
    DOCS.forEach((d, i) => {
      const s = sec('DOC 0' + (i + 1) + ' · ' + T(d.en, d.th));
      const a = archive()[d.key] || {};
      const g = el('div', 'dz-edgrid');
      for (const [k, en, th] of d.f) field(g, `${d.key}.${k}`, T(en, th), a[k], false, 300);
      field(g, `${d.key}.source`, T('Source (optional)', 'แหล่งข้อมูล (ไม่บังคับ)'), a.source, false, 120);
      s.append(g); field(s, `${d.key}.notes`, T('Notes', 'รายละเอียด'), a.notes, true, d.key === 'arrest' ? 6000 : 3000);
      if (d.key === 'birth') s.append(el('p', 'dz-k', T('Full name uses your private real name — only you can see it.', 'ชื่อ-นามสกุลใช้ชื่อจริงของคุณ ซึ่งเห็นได้เฉพาะคุณเท่านั้น')));
    });
    const status = el('p', 'dz-edstatus'); status.setAttribute('role', 'status');
    const save = el('button', 'dz-solid', T('SAVE FILE', 'บันทึกแฟ้ม')); save.type = 'submit';
    const foot = el('div', 'dz-edfoot'); foot.append(status, save); form.append(foot);
    form.onsubmit = async (e) => {
      e.preventDefault(); save.disabled = true; status.textContent = T('Saving…', 'กำลังบันทึก…');
      try { await saveEditor(new FormData(form), r); status.textContent = T('Saved.', 'บันทึกแล้ว'); dlg.close(); await load(r); }
      catch (err) { status.textContent = T('Save failed: ', 'บันทึกไม่สำเร็จ: ') + (err.message || err); }
      finally { save.disabled = false; }
    };
    dlg.append(form); document.body.append(dlg); dlg.showModal();
  }
  async function saveEditor(fd, r) {
    const d = db(); if (!d) throw Error('Online connection not ready');
    const user = (await d.auth.getSession()).data.session?.user; if (!user) throw Error('Sign in required');
    const archiveData = {};
    for (const doc of DOCS) {
      const o = {}; for (const [k] of doc.f) { const v = val(fd.get(`${doc.key}.${k}`)); if (v) o[k] = v; }
      for (const k of ['source', 'notes']) { const v = val(fd.get(`${doc.key}.${k}`)); if (v) o[k] = v; }
      if (Object.keys(o).length) archiveData[doc.key] = o;
    }
    const lines = k => String(fd.get(k) || '').split(/\r?\n/).map(x => x.trim().slice(0, 80)).filter(Boolean).slice(0, 12);
    const prefs = { likes: lines('prefs.likes'), dislikes: lines('prefs.dislikes') };
    if (prefs.likes.length || prefs.dislikes.length) archiveData.prefs = prefs;
    const cases = [];
    for (let i = 0; i < 5; i++) { const x = { date: val(fd.get(`case${i}_date`)), charge: val(fd.get(`case${i}_charge`)), verdict: val(fd.get(`case${i}_verdict`)) }; if (x.date || x.charge || x.verdict) cases.push(x); }
    { const keep = archive(); for (const k of ['staff', 'sig']) if (keep[k] != null) archiveData[k] = keep[k]; }
    const payload = { character_id: r.uid, archive: archiveData, criminal: { cases, sentence: val(fd.get('sentence')) }, theme_title: val(fd.get('theme_title')) || null, updated_at: new Date().toISOString() };
    const old = st.file?.theme_path || null; let path = old;
    const file = fd.get('theme');
    if (file && file.size) {
      if (file.size > 10 * 1024 * 1024) throw Error('MP3 must be 10 MB or smaller');
      if (!/audio\/mpeg|\.mp3$/i.test(file.type + ' ' + file.name)) throw Error('Only .mp3 files');
      path = `${user.id}/${r.uid}/${Date.now()}.mp3`;
      const up = await d.storage.from('custia-themes').upload(path, file, { contentType: 'audio/mpeg', upsert: false });
      if (up.error) throw up.error;
      if (!payload.theme_title) payload.theme_title = file.name.replace(/\.mp3$/i, '').slice(0, 80);
    } else if (fd.get('theme_remove')) { path = null; payload.theme_title = null; }
    payload.theme_path = path;
    const q = await d.from('custia_dossier13').upsert(payload, { onConflict: 'character_id' }).select('character_id');
    if (q.error) throw q.error;
    if (!q.data?.length) throw Error('Not authorized to edit this file');
    if (old && old !== path) await d.storage.from('custia-themes').remove([old]).catch(() => {});
  }

  /* ---------- character editor popup: language + concept ---------- */
  const ceDlg = document.getElementById('online-create-dialog'), ceForm = document.getElementById('directory-create-form');
  function relabelEditor() {
    if (!ceForm) return;
    ceForm.setAttribute('data-no-translate', '');
    ceForm.querySelectorAll('input,textarea').forEach(n => { if (n.dataset.dzPh) return; n.dataset.dzPh = '1'; Object.defineProperty(n, 'placeholder', { configurable: true, get() { return this.getAttribute('placeholder') || ''; }, set() {} }); }); // site translator must not override our bilingual placeholders
    const setPh = (n, v) => n && n.setAttribute('placeholder', v);
    ceDlg.classList.add('dz-intake');
    const setText = (node, text) => { if (!node) return; const t = [...node.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = text; else node.prepend(document.createTextNode(text)); };
    const labelOf = name => ceForm.elements[name]?.closest?.('label');
    const L = { registry_type: ['Registry', 'ทะเบียน'], illustration: ['Character illustration (5 MB)', 'ภาพประกอบตัวละคร (5 MB)'], rp_description: ['Roleplay description', 'รายละเอียดการโรลเพลย์'], real_name: ['Real name', 'ชื่อจริง'], alias: ['Alias', 'นามแฝง'], number: ['Prisoner number', 'หมายเลขนักโทษ'], age: ['Age', 'อายุ'], height: ['Height', 'ส่วนสูง'], weight: ['Weight', 'น้ำหนัก'], quote: ['Character quote', 'คำโปรย'], zone: ['Zone', 'โซน'], bio: ['Background', 'ภูมิหลัง'] };
    for (const [n, [en, th]] of Object.entries(L)) setText(labelOf(n), T(en, th));
    if (ceForm.elements.registry_type && ceForm.elements.registry_type.value !== 'prisoner') setText(labelOf('number'), T('Personnel number', 'หมายเลขบุคลากร'));
    for (let i = 1; i <= 4; i++) { setText(labelOf('skilltitle' + i), T('SKILL 0' + i, 'ทักษะ 0' + i)); const a = ceForm.elements['skilltitle' + i], b = ceForm.elements['skill' + i]; setPh(a, T('Skill name', 'ชื่อความสามารถ')); setPh(b, T('Skill details', 'รายละเอียดความสามารถ')); }
    setText(labelOf('remove_illustration'), T(' Remove illustration', ' ลบภาพประกอบ'));
    const ph = { real_name: ['Enter real name', 'กรอกชื่อจริง'], alias: ['Enter alias', 'กรอกนามแฝง'], age: ['years', 'ปี'], height: ['cm', 'ซม.'], weight: ['kg', 'กก.'], quote: ['Write something about your character…', 'เขียนคำโปรยของตัวละคร…'] };
    for (const [n, [en, th]] of Object.entries(ph)) setPh(ceForm.elements[n], T(en, th));
    const smalls = { '01': ['01 / PORTRAIT', '01 / รูปโปรไฟล์'], '02': ['02 / FULL BODY', '02 / รูปเต็มตัว'], 'CHARACTER PREVIEW': ['CHARACTER PREVIEW', 'ตัวอย่างตัวละคร'], '03': ['03 / PERSONAL INFORMATION', '03 / ข้อมูลส่วนตัว'], '04': ['04 / SKILLS', '04 / ทักษะ'], '05': ['05 / CONTACT (OOC)', '05 / ช่องทางติดต่อ (OOC)'], lock: ['🔒 Only the character owner can see this', '🔒 มองเห็นได้เฉพาะเจ้าของตัวละคร'], fixed: ['Cannot be changed after creation', 'ไม่สามารถเปลี่ยนได้หลังสร้างตัวละคร'], multi: ['You can pick more than one', 'เลือกได้หลายรายการ'] };
    ceForm.querySelectorAll('small').forEach(sm => {
      if (!sm.dataset.dzKey) { const t = sm.textContent; sm.dataset.dzKey = /^01/.test(t) ? '01' : /^02/.test(t) ? '02' : /^03/.test(t) ? '03' : /^04/.test(t) ? '04' : /^05/.test(t) ? '05' : /PREVIEW|ตัวอย่าง/.test(t) ? 'CHARACTER PREVIEW' : /🔒/.test(t) ? 'lock' : /เปลี่ยน|changed/.test(t) ? 'fixed' : /หลาย|more than/.test(t) ? 'multi' : ''; }
      const m = smalls[sm.dataset.dzKey]; if (m) sm.textContent = T(m[0], m[1]);
    });
    ceForm.querySelectorAll('.ce-upload').forEach((u, i) => setText(u, i === 0 ? T('↑ Upload portrait', '↑ อัปโหลดรูปโปรไฟล์') : T('↑ Upload full body', '↑ อัปโหลดรูปเต็มตัว')));
    setText(ceForm.querySelector('.ce-gender legend'), T('Gender', 'เพศ'));
    setText(ceForm.querySelector('.ce-rp legend'), T('Roleplay style', 'แนวทางการเล่น'));
    ceForm.querySelectorAll('.ce-gender label').forEach(l => { const v = l.querySelector('input')?.value; setText(l, ({ Male: T('Male', 'ชาย'), Female: T('Female', 'หญิง'), Unspecified: T('Unspecified', 'ไม่ระบุ') })[v] || ''); });
    const save = document.getElementById('directory-save'); if (save) save.textContent = T('SAVE CHARACTER', 'บันทึกตัวละคร');
    const title = document.getElementById('directory-editor-title');
    if (title) { const edit = /EDIT|แก้ไข/.test(title.textContent); title.textContent = edit ? T('EDIT CHARACTER.', 'แก้ไขตัวละคร.') : T('CREATE CHARACTER.', 'สร้างตัวละคร.'); }
    let stamp = ceForm.querySelector('.dz-intakestamp'); if (!stamp) { stamp = el('span', 'dz-intakestamp'); ceForm.querySelector('.ce-right')?.prepend(stamp); }
    stamp.textContent = T('CUSTIA · INTAKE FORM C-01', 'CUSTIA · แบบฟอร์มรับตัว C-01');
  }
  if (ceDlg) {
    relabelEditor();
    new MutationObserver(() => { if (ceDlg.open) { relabelEditor(); setTimeout(relabelEditor, 80); } }).observe(ceDlg, { attributes: true, attributeFilter: ['open'] });
    const title = document.getElementById('directory-editor-title');
    if (title) new MutationObserver(() => { const want = /EDIT|แก้ไข/.test(title.textContent) ? T('EDIT CHARACTER.', 'แก้ไขตัวละคร.') : T('CREATE CHARACTER.', 'สร้างตัวละคร.'); if (title.textContent !== want) title.textContent = want; }).observe(title, { childList: true, characterData: true, subtree: true });
    new MutationObserver(() => { relabelEditor(); setTimeout(relabelEditor, 80); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  /* ---------- hook into profile ---------- */
  const prev = renderRecord;
  renderRecord = function () {
    prev.apply(this, arguments);
    const r = current;
    const on = !!(r && r.uid && r.onlineRow);
    document.body.classList.toggle('dz-on', on);
    if (!on) { host.replaceChildren(); st.uid = null; stopAudio(); return; }
    if (r.uid !== st.uid) load(r); else render();
  };
})();
