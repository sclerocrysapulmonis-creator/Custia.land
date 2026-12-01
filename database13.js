/* CUSTIA — Database Stage 13
   Light / dark records directory + The Seven red chamber.
   Replaces beta-directory09.js on database.html. Uses the existing globals
   from script.js / directory.js: records, current, renderRecord,
   refreshGallery, zone (#zonefilter), directoryKind. No database changes:
   optional columns sin / status_label are read when present. */
(() => {
  const body = document.body;
  if (!body.classList.contains('db13')) return;
  const host = document.getElementById('gallery');
  const directory = document.querySelector('.routepage .directory');
  if (!host || !directory || typeof refreshGallery !== 'function') return;

  /* ---------- theme ---------- */
  const THEME_KEY = 'custia-theme';
  const root = document.documentElement;
  const sys = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  const saved = () => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } };
  const themeNow = () => saved() || (sys.matches ? 'dark' : 'light');
  let themeBtn;
  function applyTheme(t) {
    root.dataset.custiaTheme = t;
    if (themeBtn) {
      themeBtn.textContent = t === 'dark' ? '◐ DARK' : '◑ LIGHT';
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }
  sys.addEventListener?.('change', () => { if (!saved()) applyTheme(themeNow()); });

  /* ---------- helpers ---------- */
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const btn = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
  const ZONES = ['O', 'G', 'D', 'B', 'A', 'S', 'E'];
  const row = r => r.onlineRow || {};
  const isStaff = r => r.kind === 'personnel';
  const isSeven = r => !!(row(r).the_seven || r.theSeven);
  const isNpc = r => !!(row(r).npc || r.npc);
  const numOf = r => { const n = parseInt(String(r.id ?? '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : Infinity; };
  const byNumber = (a, b) => numOf(a) - numOf(b) || String(a.alias || a.name).localeCompare(String(b.alias || b.name));
  const nameOf = r => String(r.alias || r.name || 'UNKNOWN');
  const handleOf = r => String(r.Discord || row(r).discord || '').trim();
  const sinOf = r => String(row(r).sin || row(r).sin_tag || row(r).seven_sin || '').trim();
  const statusOf = r => String(row(r).status_label || row(r).watch_status || row(r).custody_status || (isStaff(r) ? (r.Role || '') : '')).trim();
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const isSanguis = r => /sanguis/i.test(nameOf(r) + ' ' + (r.name || '')) || String(r.id) === '111';

  function logo(solid) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 120 120');
    s.setAttribute('aria-hidden', 'true');
    s.classList.add(solid ? 'db13-logo-solid' : 'db13-logo');
    s.innerHTML = solid
      ? '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect class="hole" x="52" y="52" width="16" height="16" rx="3"/>'
      : '<g fill="currentColor" fill-opacity=".62"><circle cx="60" cy="33" r="27"/><circle cx="33" cy="60" r="27"/><circle cx="87" cy="60" r="27"/><circle cx="60" cy="87" r="27"/></g><rect class="hole" x="53" y="53" width="14" height="14"/>';
    return s;
  }
  function barcode(seed) {
    const digits = String(seed || '0').replace(/\D/g, '') || '0';
    const stops = []; let x = 0;
    for (let i = 0; i < 12; i++) {
      const d = +digits[i % digits.length] + i;
      const w = 1 + (d % 3), gap = 2 + ((d * 7) % 3);
      stops.push(`currentColor ${x}px ${x + w}px`, `transparent ${x + w}px ${x + w + gap}px`);
      x += w + gap;
    }
    const b = el('span', 'db13-bars');
    b.style.width = x + 'px';
    b.style.backgroundImage = `linear-gradient(90deg,${stops.join(',')})`;
    return b;
  }
  function art(r, solid) {
    const a = el('span', 'db13-art');
    a.append(logo(solid));
    if (r && r.portrait) {
      const im = new Image();
      im.src = r.portrait; im.alt = ''; im.loading = 'lazy';
      im.onerror = () => im.remove();
      a.append(im);
    }
    return a;
  }
  function open(r) {
    current = r;
    renderRecord();
    window.openCustiaProfile?.();
  }

  /* ---------- state ---------- */
  const state = { side: 'prisoner', view: 'all', zone: '', q: '', rank: '' };
  try { Object.assign(state, JSON.parse(sessionStorage.getItem('custia-db13') || '{}')); } catch {}
  const remember = () => { try { sessionStorage.setItem('custia-db13', JSON.stringify(state)); } catch {} };

  /* ---------- header + filters ---------- */
  const head = el('section', 'db13-head');
  const crumbRow = el('div', 'db13-crumbrow');
  const crumb = el('p', 'db13-crumb');
  themeBtn = btn('db13-theme');
  themeBtn.onclick = () => {
    const t = root.dataset.custiaTheme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, t); } catch {}
    applyTheme(t);
  };
  crumbRow.append(crumb, themeBtn);
  const title = el('h1', 'db13-title');
  title.innerHTML = '<span class="db13-t-dark">SCAN<i>_</i>FILE</span><span class="db13-t-light">DATA<br>BASE.</span>';
  const bar = el('span', 'db13-bar');
  const side = el('div', 'db13-side');
  side.setAttribute('role', 'group');
  side.setAttribute('aria-label', 'Registry zone');
  const sideBtns = {
    prisoner: btn('', 'PRISONER ZONE'),
    personnel: btn('', 'PERSONNEL ZONE')
  };
  for (const [k, b] of Object.entries(sideBtns)) {
    b.onclick = () => { state.side = k; state.view = 'all'; state.zone = ''; draw(); };
    side.append(b);
  }
  head.append(crumbRow, title, bar, side);

  const filters = el('section', 'db13-filters');
  const fLabel = el('p', 'db13-label', 'FILTER / ZONE');
  const zoneRow = el('div', 'db13-zones');
  const zoneBtns = {};
  for (const z of ['', ...ZONES]) {
    const b = btn('', z || 'ALL');
    b.onclick = () => { state.zone = z; if (state.view === 'seven') state.view = 'all'; draw(); };
    zoneBtns[z] = b; zoneRow.append(b);
  }
  const catRow = el('div', 'db13-cats');
  const npcBtn = btn('', 'NPC');
  const sevenBtn = btn('', 'THE SEVEN');
  npcBtn.onclick = () => { state.view = state.view === 'npc' ? 'all' : 'npc'; draw(); };
  sevenBtn.onclick = () => { state.view = state.view === 'seven' ? 'all' : 'seven'; draw(); };
  catRow.append(npcBtn, sevenBtn);
  const searchWrap = el('label', 'db13-search');
  const search = el('input');
  search.type = 'search';
  search.placeholder = 'SEARCH NAME OR NUMBER…';
  search.setAttribute('aria-label', 'Search records');
  search.value = state.q || '';
  search.oninput = () => { state.q = search.value.trim().toLowerCase(); draw(); };
  const count = el('span', 'db13-count');
  searchWrap.append(search, count);
  /* Stage 14.32: personnel rank filter — ALL / JUDGE / TEACHER / DOCTOR / GUARD */
  const rankRow = el('div', 'db13-cats db13-ranks'); const rankBtns = {};
  for (const [k, lab, c] of [['', 'ALL', '#A89060'], ['judge', 'JUDGE', '#7FA08E'], ['teacher', 'TEACHER', '#f0558c'], ['doctor', 'DOCTOR', '#d24a4a'], ['guard', 'GUARD', '#b07cff']]) { const b = btn('db13-rank', lab); b.style.setProperty('--rc', c); b.onclick = () => { state.rank = k; draw(); }; rankBtns[k] = b; rankRow.append(b); }
  filters.append(fLabel, zoneRow, catRow, rankRow, searchWrap);

  directory.before(head, filters);
  applyTheme(themeNow());

  /* legacy search toolbar (refinement.js) -> moved into the filter block, restyled */
  const toolbar = document.querySelector('.routepage .dbtoolbar');
  const legacySearch = document.getElementById('search');
  if (toolbar && legacySearch) {
    toolbar.classList.add('db13-toolbar');
    filters.insertBefore(toolbar, searchWrap);
    searchWrap.classList.add('db13-search--merged');
    searchWrap.replaceChildren(count);
    legacySearch.placeholder = 'NAME / PRISONER NO.';
    legacySearch.setAttribute('autocomplete', 'off');
    if (state.q && !legacySearch.value) legacySearch.value = state.q;
    legacySearch.addEventListener('input', () => { state.q = legacySearch.value.trim().toLowerCase(); draw(); });
    const go = toolbar.querySelector('#searchform button');
    if (go) go.textContent = 'SCAN';
  }

  /* ---------- cards ---------- */
  function card(r, i, code) {
    const b = btn('db13-card');
    if (isNpc(r)) b.classList.add('is-npc');
    if (isStaff(r)) { b.classList.add('is-staff'); b.dataset.role = String(r.Role || '').toLowerCase(); }
    if (r.uid) b.dataset.uid = r.uid;
    b.setAttribute('aria-label', `${nameOf(r)} ${r.id || ''}`);
    b.append(el('span', 'db13-no', pad(i + 1)));
    const cap = el('span', 'db13-cap');
    const win = el('span', 'db13-win');
    const sin = sinOf(r);
    if (sin) win.append(el('span', 'db13-sin', sin.toUpperCase()));
    if (isNpc(r)) win.append(el('span', 'db13-npc', 'NPC'));
    win.append(el('span', 'db13-glow'), art(r, false));
    const meta = el('span', 'db13-meta');
    const zoneTag = el('span', 'db13-zone');
    if (r.Zone) { zoneTag.append(el('em', '', 'ZONE '), document.createTextNode(r.Zone)); }
    else zoneTag.textContent = '—';
    meta.append(el('span', '', 'C-' + pad(code)), zoneTag);
    win.append(meta);
    const plate = el('span', 'db13-plate');
    plate.append(barcode(r.id), el('strong', 'db13-name', nameOf(r)), el('b', 'db13-num', isStaff(r) && /^(guard|doctor|judge)$/i.test(r.Role || '') ? String(r.Role).toUpperCase() : String(r.id ?? '—')));
    const h = handleOf(r);
    plate.append(el('small', 'db13-handle', h || ' '));
    cap.append(win, plate);
    b.append(cap, el('span', 'db13-status', statusOf(r) || ' '));
    b.onclick = () => open(r);
    return b;
  }

  function sevenCard(r, code, leader) {
    const b = btn('db13-scard' + (leader ? ' is-leader' : '') + (r ? '' : ' is-vacant'));
    const win = el('span', 'db13-swin');
    win.append(art(r, true));
    const meta = el('span', 'db13-meta');
    meta.append(el('span', '', 'C-' + pad(code)), el('span', '', (r && r.Zone) || '—'));
    win.append(meta);
    const plate = el('span', 'db13-splate');
    plate.append(
      el('strong', 'db13-sname', r ? nameOf(r) : 'NAME'),
      el('b', 'db13-snum', r ? String(r.id ?? '000') : '000'),
      el('small', 'db13-handle', r ? (handleOf(r) || ' ') : 'Discord Username')
    );
    b.append(win, plate);
    if (r) { b.setAttribute('aria-label', `${nameOf(r)} ${r.id || ''}`); b.onclick = () => open(r); }
    else { b.disabled = true; b.setAttribute('aria-label', 'Vacant seat'); }
    return b;
  }

  function drawSeven(list) {
    const seven = [...list].sort(byNumber);
    const li = seven.findIndex(isSanguis);
    const leader = li >= 0 ? seven.splice(li, 1)[0] : seven.shift();
    // Seat by repeated-digit number: 222 → seat 2 … 777 → seat 7 (111 is the leader). Others fill empty seats in number order.
    const council = [null, null, null, null, null, null];
    const rest = [];
    seven.forEach(r => {
      const m = String(r.id ?? '').match(/^([2-7])\1\1$/);
      const i = m ? +m[1] - 2 : -1;
      if (i >= 0 && !council[i]) council[i] = r; else rest.push(r);
    });
    rest.forEach(r => { const i = council.indexOf(null); if (i >= 0) council[i] = r; else council.push(r); });
    const sec = el('section', 'db13-seven');
    const top = el('div', 'db13-seven-head');
    const h = el('h2', '');
    h.append(el('span', 'db13-the', 'The'), el('span', 'db13-sev', 'Seven.'));
    const info = el('p', 'db13-seven-info');
    info.append(el('span', '', 'ฐานข้อมูล'), el('span', '', pad(1 + council.filter(Boolean).length) + ' PROFILES'));
    top.append(h, info);
    const stage = el('div', 'db13-leader');
    stage.append(el('span', 'db13-ghost', leader ? nameOf(leader).toUpperCase() : 'SANGUIS'));
    stage.append(sevenCard(leader || null, 1, true));
    const grid = el('div', 'db13-council');
    council.forEach((r, i) => grid.append(sevenCard(r, i + 2, false)));
    sec.append(top, stage, grid);
    host.append(sec);
  }

  /* ---------- render ---------- */
  const legacy = refreshGallery;
  function draw() {
    try { legacy(); } catch (e) { console.warn('[db13] legacy gallery', e); }
    remember();
    directoryKind = state.side === 'personnel' ? 'personnel' : 'prisoner';
    if (zone && [...zone.options].some(o => o.value === state.zone)) zone.value = state.zone;

    const sideList = (records || []).filter(r => (state.side === 'personnel') === isStaff(r)).sort(byNumber);
    const codes = new Map(sideList.map((r, i) => [r, i + 1]));
    const q = state.q;
    const match = r => !q || [r.alias, r.name, r.id, handleOf(r)].some(v => String(v ?? '').toLowerCase().includes(q));
    const seventh = state.side === 'prisoner' && state.view === 'seven';

    crumb.textContent = `CUSTIA / RECORDS / ${state.side === 'personnel' ? 'PERSONNEL ZONE' : 'PRISONER ZONE'}`;
    for (const [k, b] of Object.entries(sideBtns)) b.setAttribute('aria-pressed', String(k === state.side));
    for (const [z, b] of Object.entries(zoneBtns)) b.setAttribute('aria-pressed', String(!seventh && state.view !== 'seven' && z === state.zone));
    npcBtn.setAttribute('aria-pressed', String(state.view === 'npc'));
    sevenBtn.setAttribute('aria-pressed', String(seventh));
    catRow.hidden = state.side === 'personnel'; rankRow.hidden = state.side !== 'personnel';
    for (const [k, b] of Object.entries(rankBtns)) b.setAttribute('aria-pressed', String(k === state.rank));
    body.classList.toggle('db13-in-seven', seventh);
    body.classList.toggle('db13-personnel', state.side === 'personnel');

    host.replaceChildren();
    host.dataset.view = seventh ? 'seven' : 'grid';

    if (seventh) {
      const list = sideList.filter(isSeven);
      count.textContent = pad(list.length) + ' / 07';
      drawSeven(list);
      return;
    }
    const list = sideList.filter(r =>
      (state.side === 'personnel' || !isSeven(r)) &&
      (state.view !== 'npc' || isNpc(r)) &&
      (!state.zone || r.Zone === state.zone) &&
      (state.side !== 'personnel' || !state.rank || String(r.Role || r.onlineRow?.character_class || '').toLowerCase() === state.rank) &&
      match(r));
    count.textContent = pad(list.length) + ' RECORDS';
    list.forEach((r, i) => host.append(card(r, i, codes.get(r))));
    if (!list.length) host.append(el('p', 'db13-empty', 'NO RECORDS // ไม่พบข้อมูล'));
  }

  refreshGallery = draw;
  if (zone) zone.onchange = () => { state.zone = zone.value; draw(); };
  draw();
})();
