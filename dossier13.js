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
  const KIND = { Friend: '#4fb7e0', Lover: '#e0608a', Enemy: '#ff1446', Another: '#9a9a9a' };
  const DOCS = [
    { key: 'birth', en: 'BIRTH RECORD', th: 'จุดแรกเริ่ม — ใบแจ้งเกิด', source: 'CIVIL REGISTRY', stamp: 'VERIFIED',
      f: [['dob', 'DATE OF BIRTH', 'วันเกิด'], ['place', 'PLACE OF BIRTH', 'สถานที่เกิด'], ['father', 'FATHER', 'บิดา'], ['mother', 'MOTHER', 'มารดา'], ['siblings', 'SIBLINGS', 'พี่น้อง'], ['family', 'FAMILY STATUS', 'สถานะครอบครัว']] },
    { key: 'education', en: 'EDUCATION', th: 'สถานศึกษา / การจบการศึกษา', source: 'ACADEMIC DATABASE', stamp: 'ARCHIVED',
      f: [['school', 'SCHOOL', 'โรงเรียน'], ['university', 'UNIVERSITY', 'มหาวิทยาลัย'], ['major', 'MAJOR', 'สาขา'], ['graduated', 'GRADUATED', 'จบการศึกษา']] },
    { key: 'power', en: 'ORIGINAL POWER', th: 'พลังดั้งเดิม', source: 'CUSTIA OBSERVATION FILE', stamp: 'SEALED',
      f: [['name', 'POWER NAME', 'ชื่อพลัง'], ['type', 'TYPE', 'ประเภท'], ['first', 'FIRST MANIFESTED', 'แสดงครั้งแรก'], ['threat', 'THREAT LEVEL', 'ระดับอันตราย']] },
    { key: 'ties', en: 'OUTSIDE TIES', th: 'ความสัมพันธ์นอกเรือนจำ', source: 'INTERCEPTED COMMUNICATIONS', stamp: 'INTERCEPTED',
      f: [['c1', 'CONTACT 01', 'บุคคลที่ 1'], ['c2', 'CONTACT 02', 'บุคคลที่ 2'], ['c3', 'CONTACT 03', 'บุคคลที่ 3'], ['last', 'LAST CONTACT', 'ติดต่อล่าสุด']] },
    { key: 'work', en: 'EMPLOYMENT', th: 'ประวัติการทำงาน', source: 'EMPLOYMENT RECORDS', stamp: 'ARCHIVED',
      f: [['company', 'EMPLOYER', 'ที่ทำงาน'], ['position', 'POSITION', 'ตำแหน่ง'], ['period', 'PERIOD', 'ช่วงเวลา'], ['reason', 'REASON LEFT', 'เหตุผลที่ออก']] },
    { key: 'arrest', en: 'ARREST REPORT', th: 'สาเหตุที่ถูกจับ (ฉบับละเอียด)', source: 'FIELD REPORT', stamp: 'CONVICTED',
      f: [['date', 'DATE OF ARREST', 'วันที่ถูกจับ'], ['location', 'LOCATION', 'สถานที่'], ['unit', 'ARRESTING UNIT', 'หน่วยจับกุม'], ['charges', 'CHARGES', 'ข้อหา'], ['evidence', 'EVIDENCE', 'หลักฐาน']] }
  ];
  const TAB_LEFT = ['8%', '46%', '22%', '62%', '4%', '38%'];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.dataset.tab = 'dz'; if (fn) b.onclick = fn; return b; }; // data-tab keeps legacy #records button-hiding rules off
  const svg = (markup, cls, vb) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); if (vb) s.setAttribute('viewBox', vb); s.innerHTML = markup; return s; };
  const val = v => String(v ?? '').trim();
  const db = () => window.custia093db || window.custiaRelationshipDB;
  const LOGO = '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect class="hole" x="52" y="52" width="16" height="16"/>';
  const BODY = '<circle cx="22" cy="11" r="10"/><path d="M8 26h28l6 30H32v40H25V62h-6v34h-7V56H2z"/>';

  /* ---------- state ---------- */
  const st = { uid: null, row: null, file: null, rels: [], real: null, view: 'file', sub: 'skills', doc: 0, user: null, seq: 0 };
  const audio = new Audio(); audio.preload = 'none'; audio.loop = true;
  let audioUrl = '';

  const host = el('section', 'dz-root'); host.id = 'dossier13';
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
    st.uid = r.uid; st.row = r.onlineRow || {}; st.file = null; st.rels = []; st.real = null; st.view = 'file'; st.doc = 0;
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
    // top bar + tabs
    const top = el('div', 'dz-top');
    const nav = el('nav', 'dz-tabs'); nav.setAttribute('aria-label', 'File sections');
    for (const [k, label] of [['file', 'PRISONER FILE'], ['crime', 'CRIMINAL RECORDS'], ['rel', 'RELATIONSHIPS']]) {
      const b = btn('dz-tab', label, () => switchView(k)); b.setAttribute('aria-pressed', String(st.view === k)); nav.append(b);
    }
    top.append(nav);
    if (isOwn()) top.append(btn('dz-edit', '✎ EDIT FILE', openEditor));
    host.append(top);

    const folder = el('div', 'dz-folder');
    host.append(folder);
    if (st.view === 'rel') folder.append(relBoard(r));
    else folder.append(leftPage(r), sheet(r, row));

    const actions = el('div', 'dz-actions');
    if (PA) actions.append(PA);
    if (BANK) actions.append(BANK);
    host.append(actions);
    host.append(archiveSection(r));
    if (st.file && st.file._error && isOwn()) host.append(el('p', 'dz-warn', 'Prisoner file storage not ready: ' + st.file._error));
  }

  function switchView(k) {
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
    if (r.body) { const im = new Image(); im.src = r.body; im.alt = 'Full body of ' + (r.alias || r.name || ''); im.onerror = () => im.replaceWith(el('span', 'dz-bodyph', 'FULL BODY')); paper.append(im); }
    else { paper.append(svg(BODY, 'dz-bodyicon', '0 0 44 96')); paper.setAttribute('data-empty', ''); }
    paper.append(el('span', 'dz-bodycap', 'FULL BODY · ' + (r.Height ? r.Height + 'CM' : '—')));
    page.append(paper, el('span', 'dz-clip'));
    const pol = el('figure', 'dz-polaroid'); pol.append(el('span', 'dz-tape'));
    const ph = el('div', 'dz-photo');
    if (r.portrait) { const im = new Image(); im.src = r.portrait; im.alt = 'Portrait of ' + (r.alias || r.name || ''); im.onerror = () => im.remove(); ph.append(im); }
    pol.append(ph, el('figcaption', '', 'SUBJECT ' + (r.alias || r.name || '—').toUpperCase() + ' — NO.' + (r.id || '—')));
    page.append(pol);
    if (audioUrl) page.append(cassette());
    else if (isOwn()) page.append(btn('dz-addtape', '+ ADD THEME (MP3)', openEditor));
    return page;
  }

  function cassette() {
    const b = btn('dz-tapebtn'); b.onclick = () => { if (audio.paused) audio.play().catch(e => alert('Cannot play: ' + e.message)); else audio.pause(); };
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
    const s = b.querySelector('.dz-tape-state'); if (s) s.textContent = playing ? '❚❚ NOW PLAYING' : '▶ PRESS TO PLAY';
  }

  function sheet(r, row) {
    const a = el('article', 'dz-sheet');
    const head = el('div', 'dz-sheethead');
    const left = el('div'); left.append(el('h1', 'dz-name', r.alias || r.name || 'UNKNOWN'), el('p', 'dz-sub', st.view === 'crime' ? 'CRIMINAL RECORD' : 'FILE OF PRISONER'));
    const right = el('div', 'dz-idbox');
    const ids = el('p', 'dz-ids'); ids.append(el('span', 'dz-zone', 'Z-' + (r.Zone || '?')), el('span', 'dz-no', String(r.id || '—')));
    right.append(ids, el('p', 'dz-class', 'CUSTIA · CLASSIFIED'));
    head.append(left, right); a.append(head);

    if (st.view === 'crime') { crimeBody(a, r); }
    else {
      a.append(el('h2', 'dz-bar', 'INFORMATION'));
      const info = el('div', 'dz-info');
      const pairs = [['Age', r.Age], ['Gender', r.Gender], ['Height', r.Height ? r.Height + ' cm' : ''], ['Weight', r.Weight ? r.Weight + ' kg' : ''], ['Class', r.Class || 'Prisoner'], ['Status', row.status_label || ''], ['Zone', r.Zone], ['Owner', r.Discord ? '@' + String(r.Discord).replace(/^@/, '') : '']];
      for (const [k, v] of pairs) { const p = el('p'); p.append(el('span', '', k + ':'), el('b', '', val(v) || '—')); info.append(p); }
      a.append(info);
      const sub = el('div', 'dz-subtabs');
      for (const [k, label] of [['skills', 'SKILLS'], ['rp', 'ROLEPLAY']]) { const b = btn('', label, () => { st.sub = k; render(); }); b.setAttribute('aria-pressed', String(st.sub === k)); sub.append(b); }
      a.append(sub);
      const list = el('div', 'dz-skills');
      if (st.sub === 'rp') {
        const tags = el('div', 'dz-card'); tags.append(el('strong', '', 'RP STYLE'), el('p', '', (row.rp || []).join(' · ') || '—'));
        const desc = el('div', 'dz-card dz-wide'); desc.append(el('strong', '', 'DESCRIPTION'), el('p', '', val(row.rp_description) || '—'));
        list.append(tags, desc);
      } else {
        for (let i = 1; i <= 4; i++) { const [t, b] = skillParts(row['skill' + i], i); const c = el('div', 'dz-card'); c.append(el('strong', '', t), el('p', '', b)); list.append(c); }
      }
      a.append(list);
      a.append(el('h2', 'dz-bar', 'SIGNATURE'));
      const sig = el('div', 'dz-sig'); sig.append(el('span', 'dz-warden', 'Warden'), el('span', 'dz-stamp', 'CONFIDENTIAL'));
      a.append(sig);
    }
    return a;
  }

  function crimeBody(a, r) {
    const c = criminal(), cases = (c.cases || []).filter(x => val(x.charge) || val(x.date) || val(x.verdict));
    a.append(el('p', 'dz-note', 'ข้อมูลก่อนเข้าเรือนจำ · รวบรวมโดยหน่วยสืบสวน Custia'));
    if (!cases.length && !val(c.sentence)) { a.append(el('div', 'dz-empty', 'NO CRIMINAL RECORD FILED — ยังไม่มีข้อมูล')); }
    else {
      const wrap = el('div', 'dz-tablewrap'), t = el('table', 'dz-table');
      const hr = el('tr'); for (const h of ['CASE NO.', 'DATE', 'CHARGE', 'VERDICT']) hr.append(el('th', '', h));
      const th = el('thead'); th.append(hr); t.append(th);
      const tb = el('tbody');
      cases.forEach((x, i) => { const tr = el('tr'); tr.append(el('td', '', val(x.no) || ('C-' + (r.id || '000') + '-0' + (i + 1))), el('td', '', val(x.date) || '—'), el('td', '', val(x.charge) || '—'), el('td', /guilty|convict|ผิด/i.test(x.verdict || '') ? 'dz-red' : '', val(x.verdict) || '—')); tb.append(tr); });
      t.append(tb); wrap.append(t); a.append(wrap);
      a.append(el('h2', 'dz-bar', 'SENTENCE'), el('p', 'dz-para', val(c.sentence) || '—'));
    }
    a.append(btn('dz-link', 'อ่านรายงานฉบับเต็ม → DOC 06', () => { st.doc = 5; render(); host.querySelector('.dz-doc')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  }

  /* ---------- relationships ---------- */
  function relBoard(r) {
    const wrap = el('div', 'dz-relwrap');
    const tab = el('div', 'dz-foldertab'); tab.append(svg(LOGO, 'dz-logo', '0 0 120 120'), document.createTextNode('RELATIONSHIPS · ' + (r.alias || r.name || '').toUpperCase())); wrap.append(tab);
    const ink = el('div', 'dz-ink');
    const drops = [[140, 160, 190, 0, 1.6], [820, 140, 170, .3, 1.6], [560, 330, 200, .15, 1.8], [300, 300, 620, .4, 3.2], [720, 260, 580, .8, 3.2], [520, 560, 580, 1.1, 3.2], [120, 600, 360, 1.4, 2.6], [900, 600, 360, 1.6, 2.6]]
      .map(([x, y, rr, b, d]) => `<circle cx="${x}" cy="${y}" r="${rr}"><animate attributeName="r" values="0;${rr}" dur="${d}s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .25 1"/></circle>`).join('');
    const bg = svg(`<defs><filter id="dzbleed" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="85" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="dzwash"><feGaussianBlur stdDeviation="5"/></filter><mask id="dzdrop" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="700"><g fill="#fff" filter="url(#dzbleed)">${drops}</g></mask></defs><g mask="url(#dzdrop)"><image href="${INK}" x="5" y="10" width="990" height="680" preserveAspectRatio="none" opacity=".4" filter="url(#dzwash)"/><image href="${INK}" x="20" y="22" width="960" height="656" preserveAspectRatio="none"/></g>`, 'dz-inkbg');
    bg.setAttribute('viewBox', '0 0 1000 700'); bg.setAttribute('preserveAspectRatio', 'none');
    ink.append(bg, btn('dz-replay', '↻ REPLAY', playRel));
    const content = el('div', 'dz-inkcontent');
    const cards = st.rels.map(x => ({ x, o: recordOf(x.target) }));
    if (!cards.length) content.append(el('p', 'dz-relempty', st.file ? 'ยังไม่มีความสัมพันธ์ — NO LINKS ON FILE' : 'Loading…'));
    const half = cards.length <= 4 ? cards.length : Math.ceil(cards.length / 2);
    const rows = [cards.slice(0, half), cards.slice(half)].filter(x => x.length);
    if (!st.relSel || !st.rels.includes(st.relSel)) st.relSel = st.rels[0] || null;
    rows.forEach((list, ri) => {
      const line = el('div', 'dz-rope');
      const rope = svg(`<path d="${ri ? 'M0 4 Q480 40 1000 14' : 'M0 8 Q500 46 1000 4'}" fill="none" stroke="#a6948d" stroke-width="3"/>`, 'dz-ropeline');
      rope.setAttribute('viewBox', '0 0 1000 40'); rope.setAttribute('preserveAspectRatio', 'none'); rope.setAttribute('data-anim', 'rope');
      const strip = el('div', 'dz-strip');
      list.forEach(({ x, o }, i) => {
        const kind = KIND[x.kind] ? x.kind : 'Another', col = x.color && x.kind === 'Another' ? x.color : KIND[kind];
        const c = btn('dz-pcard'); c.setAttribute('data-anim', 'card'); c.style.setProperty('--glow', col); c.style.setProperty('--rot', ((i * 37 + ri * 11) % 9 - 4) + 'deg');
        if (x === st.relSel) c.classList.add('is-sel');
        c.setAttribute('aria-label', (o?.alias || 'Unknown') + ' ' + (o?.id || '') + ' ' + (x.label || kind));
        c.append(el('span', 'dz-pin'));
        const ph = el('span', 'dz-pphoto'); if (o?.portrait) { const im = new Image(); im.src = o.portrait; im.alt = ''; im.onerror = () => im.remove(); ph.append(im); }
        c.append(ph, el('span', 'dz-pno', 'NO. ' + (o?.id || '???')));
        const k = el('span', 'dz-pkind', '→ ' + (x.label || kind)); k.style.color = col; c.append(k);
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
    const openBoard = () => document.querySelector('.archivebutton')?.click();
    if (isOwn()) ctr.append(btn('dz-redbtn', 'Add Relationship', openBoard), btn('dz-redbtn', 'Remove Relationship', openBoard));
    else ctr.append(btn('dz-redbtn', 'Open Memory Board', openBoard));
    ink.append(content, ctr);
    wrap.append(ink);
    return wrap;
  }
  function drawNote(note, r) {
    note.replaceChildren();
    const x = st.relSel; if (!x) { note.hidden = true; return; } note.hidden = false;
    const o = recordOf(x.target), kind = KIND[x.kind] ? x.kind : 'Another';
    note.style.setProperty('--glow', x.color && kind === 'Another' ? x.color : KIND[kind]);
    const link = el('div', 'dz-link2'); link.append(el('span', '', (r.alias || '').toUpperCase()), svg('<circle cx="6" cy="7" r="5"/><line x1="6" y1="7" x2="114" y2="7" stroke="currentColor" stroke-width="1.5"/><circle cx="114" cy="7" r="5"/>', 'dz-dots', '0 0 120 14'), el('span', '', (o?.alias || '?').toUpperCase()));
    const h = el('p', 'dz-notehead'); h.append(el('b', '', (o?.alias || 'Unknown') + ' / ' + (o?.id || '???')), el('span', '', x.label || kind));
    note.append(link, h, el('p', 'dz-k', 'THOUGHTS'), el('p', 'dz-para', val(x.note) || '—'));
    if (val(x.back_note)) note.append(el('p', 'dz-k', 'THEIR THOUGHTS'), el('p', 'dz-para', val(x.back_note)));
  }
  function roommates(r) {
    let list = [];
    try { list = (JSON.parse(localStorage.getItem('custia.archives.v07') || '{}')[r.uid]?.roommates) || []; } catch {}
    const box = el('div', 'dz-room');
    const mates = list.slice(0, 3).map(k => (window.custiaAllRecords || records || []).find(x => (x.uid || x.owner + '|' + x.id) === k)).filter(Boolean);
    box.append(el('p', 'dz-k', `ROOMMATE (${mates.length}/3)`));
    const row = el('div', 'dz-mates');
    for (const m of [r, ...mates]) {
      const s = el('span', 'dz-mate'); const ph = el('span', 'dz-mateph');
      if (m.portrait) { const im = new Image(); im.src = m.portrait; im.alt = m.alias || ''; ph.append(im); }
      s.append(ph, el('span', '', String(m.id || '—'))); row.append(s);
    }
    for (let i = mates.length; i < 3; i++) { const s = el('span', 'dz-mate is-empty'); s.append(el('span', 'dz-mateph'), el('span', '', '—')); row.append(s); }
    const mem = btn('dz-memlink', '▸ MEMORIES / ADDITIONAL HISTORY', () => document.querySelector('.archivebutton')?.click());
    box.append(row, mem, el('small', 'dz-k', 'Roommates are saved on this device.'));
    return box;
  }
  function playRel() {
    requestAnimationFrame(() => {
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
  function archiveSection(r) {
    const sec = el('section', 'dz-archive');
    const head = el('div', 'dz-archhead');
    const t = el('div'); t.append(el('p', 'dz-k', 'PERSONAL ARCHIVE · DEEP TRACE'), el('h2', 'dz-archtitle', 'ประวัติส่วนตัว.'));
    head.append(t, el('p', 'dz-archlead', 'ข้อมูลทั้งหมดถูกขุดค้นโดยหน่วยสืบสวน Custia จากฐานข้อมูลทั่วโลก ตั้งแต่ใบแจ้งเกิดจนถึงวันที่ถูกจับกุม ไม่มีสิ่งใดซ่อนจากเราได้'));
    sec.append(head);
    const body = el('div', 'dz-archbody');
    const drawer = el('div', 'dz-drawer');
    DOCS.forEach((d, i) => {
      const filled = docFilled(d);
      const b = btn('dz-folderrow' + (i === st.doc ? ' is-open' : '') + (filled ? '' : ' is-empty'));
      b.style.setProperty('--inset', (5 - i) * 6 + 'px');
      const tab = el('span', 'dz-ftab', 'DOC 0' + (i + 1)); tab.style.left = TAB_LEFT[i];
      const line = el('span', 'dz-frow'); line.append(el('span', '', d.en), el('span', 'dz-fstate', filled ? 'RECOVERED' : 'NOT FOUND'));
      b.append(tab, line);
      b.onclick = () => { st.doc = i; render(); host.querySelector('.dz-doc')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
      drawer.append(b);
    });
    const front = el('div', 'dz-drawerfront'); front.append(el('span', 'dz-handle'), el('span', 'dz-k', 'CASE ' + (r.id || '—') + ' · 06 FILES'));
    drawer.append(front);
    body.append(drawer, docView(r));
    sec.append(body);
    return sec;
  }
  function docView(r) {
    const d = DOCS[st.doc], a = archive()[d.key] || {}, filled = docFilled(d);
    const art = el('article', 'dz-doc');
    const bar = el('div', 'dz-docbar'); bar.append(el('span', '', 'DOC 0' + (st.doc + 1) + ' / 06'), el('span', '', 'CUSTIA DEEP TRACE · LV.3'));
    art.append(bar);
    const pad = el('div', 'dz-docpad');
    const titles = el('div', 'dz-doctitles'); titles.append(el('p', 'dz-docen', d.en), el('p', 'dz-docth', d.th));
    pad.append(titles, el('p', 'dz-source', 'SOURCE: ' + (val(a.source) || d.source)));
    if (filled || d.key === 'birth') {
      const g = el('div', 'dz-fields');
      const cell = (k, v, redact) => { const c = el('div'); c.append(el('p', 'dz-k', k)); const p = el('p', 'dz-v'); if (redact) p.append(el('span', 'dz-redact')); else p.textContent = v || '—'; c.append(p); g.append(c); };
      if (d.key === 'birth') { if (isOwn() && st.real) cell('FULL NAME', st.real); else cell('FULL NAME', '', true); }
      for (const [k, en] of d.f) cell(en, val(a[k]));
      pad.append(g);
      if (val(a.notes)) pad.append(el('p', 'dz-k dz-mt', 'INVESTIGATOR NOTES'), el('p', 'dz-para', val(a.notes)));
      if (filled) pad.append(el('span', 'dz-docstamp', d.stamp));
    }
    if (!filled) { const e = el('div', 'dz-notfound'); e.append(el('strong', '', 'FILE NOT RECOVERED'), el('p', '', isOwn() ? 'ยังไม่มีข้อมูล — กด EDIT FILE เพื่อเพิ่ม' : 'ยังไม่พบข้อมูลในส่วนนี้')); pad.append(e); }
    const nav = el('div', 'dz-docnav');
    nav.append(btn('dz-ghost', '← PREV', () => { st.doc = (st.doc + 5) % 6; render(); }), btn('dz-solid', 'NEXT →', () => { st.doc = (st.doc + 1) % 6; render(); }));
    pad.append(nav); art.append(pad);
    return art;
  }

  /* ---------- owner editor ---------- */
  let dlg;
  function openEditor() {
    const r = r0(); if (!r || !isOwn()) return;
    dlg?.remove();
    dlg = el('dialog', 'dz-editor');
    const form = el('form'); form.method = 'dialog';
    const bar = el('div', 'dz-edbar'); bar.append(el('h2', '', 'EDIT PRISONER FILE — ' + (r.alias || '')), btn('dz-ghost', '×', () => dlg.close()));
    form.append(bar);
    const field = (parent, name, label, value, multi, max = 300) => { const l = el('label', 'dz-field'); l.append(el('span', '', label)); const i = el(multi ? 'textarea' : 'input'); i.name = name; i.maxLength = max; i.value = value || ''; l.append(i); parent.append(l); return i; };
    const sec = (title) => { const s = el('fieldset', 'dz-edsec'); s.append(el('legend', '', title)); form.append(s); return s; };
    // theme
    const ts = sec('THEME SONG (MP3 · max 10 MB) — เล่นเฉพาะหน้าเอกสารนี้');
    if (st.file?.theme_path) ts.append(el('p', 'dz-k', 'Current: ' + (st.file.theme_title || st.file.theme_path.split('/').pop())));
    const fl = el('label', 'dz-field'); fl.append(el('span', '', 'Upload .mp3')); const fi = el('input'); fi.type = 'file'; fi.accept = 'audio/mpeg,.mp3'; fi.name = 'theme'; fl.append(fi); ts.append(fl);
    field(ts, 'theme_title', 'Song title', st.file?.theme_title, false, 80);
    const rmL = el('label', 'dz-check'); const rm = el('input'); rm.type = 'checkbox'; rm.name = 'theme_remove'; rmL.append(rm, document.createTextNode(' Remove current song')); ts.append(rmL);
    // criminal
    const cs = sec('CRIMINAL RECORDS — ประวัติก่อนเข้าคุก');
    const cases = criminal().cases || [];
    for (let i = 0; i < 5; i++) {
      const g = el('div', 'dz-edrow'); const x = cases[i] || {};
      field(g, `case${i}_date`, 'Date', x.date, false, 60); field(g, `case${i}_charge`, 'Charge / ข้อหา', x.charge, false, 200); field(g, `case${i}_verdict`, 'Verdict', x.verdict, false, 60);
      cs.append(g);
    }
    field(cs, 'sentence', 'Sentence / โทษที่ได้รับ', criminal().sentence, true, 1000);
    // docs
    DOCS.forEach((d, i) => {
      const s = sec('DOC 0' + (i + 1) + ' · ' + d.en + ' — ' + d.th);
      const a = archive()[d.key] || {};
      const g = el('div', 'dz-edgrid');
      for (const [k, en, th] of d.f) field(g, `${d.key}.${k}`, en + ' / ' + th, a[k], false, 300);
      field(g, `${d.key}.source`, 'SOURCE (optional)', a.source, false, 120);
      s.append(g); field(s, `${d.key}.notes`, 'Notes / รายละเอียด', a.notes, true, d.key === 'arrest' ? 6000 : 3000);
      if (d.key === 'birth') s.append(el('p', 'dz-k', 'FULL NAME uses your private real name — only you can see it.'));
    });
    const status = el('p', 'dz-edstatus'); status.setAttribute('role', 'status');
    const save = el('button', 'dz-solid', 'SAVE FILE'); save.type = 'submit';
    const foot = el('div', 'dz-edfoot'); foot.append(status, save); form.append(foot);
    form.onsubmit = async (e) => {
      e.preventDefault(); save.disabled = true; status.textContent = 'Saving…';
      try { await saveEditor(new FormData(form), r); status.textContent = 'Saved.'; dlg.close(); await load(r); }
      catch (err) { status.textContent = 'Save failed: ' + (err.message || err); }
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
    const cases = [];
    for (let i = 0; i < 5; i++) { const x = { date: val(fd.get(`case${i}_date`)), charge: val(fd.get(`case${i}_charge`)), verdict: val(fd.get(`case${i}_verdict`)) }; if (x.date || x.charge || x.verdict) cases.push(x); }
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
