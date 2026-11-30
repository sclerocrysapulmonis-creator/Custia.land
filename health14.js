/* CUSTIA Stage 14.14 — Prisoner Health (Prison Doctor · 310).
   - Database: health % on prisoner cards + profile for Guard / Teacher / Clairvoyant / Doctor.
   - Doctor profile: "✚ Call doctor" for players who own a prisoner (body picker, pain, blood loss).
   - Doctor: on-screen popup for new calls + HEALTH shortcut; health.html dashboard.
   Data lives in Supabase (custia_health14*). Nothing is shown to roles the server does not allow. */
(function () {
  if (window.__health14) return; window.__health14 = true;
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : en);
  const VIEW = ['doctor', 'guard', 'teacher', 'clairvoyant'];
  const role = () => H.dataset.personnel || '';
  const isViewer = () => VIEW.includes(role());
  const isDoctor = () => role() === 'doctor';
  const PARTS = [
    ['head', 'Head', 'ศีรษะ', 50, 7], ['chest', 'Chest', 'หน้าอก', 50, 22], ['abdomen', 'Abdomen', 'ท้อง', 50, 36],
    ['right_arm', 'Right arm', 'แขนขวา', 22, 30], ['left_arm', 'Left arm', 'แขนซ้าย', 78, 30],
    ['right_hand', 'Right hand', 'มือขวา', 9, 52], ['left_hand', 'Left hand', 'มือซ้าย', 91, 52],
    ['right_leg', 'Right leg', 'ขาขวา', 40, 68], ['left_leg', 'Left leg', 'ขาซ้าย', 60, 68],
    ['right_foot', 'Right foot', 'เท้าขวา', 40, 95], ['left_foot', 'Left foot', 'เท้าซ้าย', 60, 95]];
  const CONDS = [['bleeding', 'Bleeding', 'แผลเลือดออก'], ['stab', 'Stab wound', 'ถูกแทง'], ['gunshot', 'Gunshot', 'ถูกยิง'], ['fracture', 'Broken', 'หัก'], ['dislocation', 'Dislocated', 'ข้อเคลื่อน'], ['bruise', 'Bruise', 'ช้ำ'], ['pain', 'Pain', 'ปวด'], ['burning', 'Burning', 'แสบ'], ['itch', 'Itch', 'คัน'],
    ['fever', 'Fever', 'ไข้', 1], ['cough', 'Cough', 'ไอ', 1], ['phlegm', 'Phlegm', 'เสมหะ', 1], ['cold', 'Cold', 'หวัด', 1], ['allergy', 'Allergy', 'ภูมิแพ้', 1], ['stomach', 'Stomach ache', 'ปวดท้อง', 1], ['diarrhea', 'Diarrhea', 'ท้องเสีย', 1], ['constipation', 'Constipation', 'ท้องผูก', 1], ['nausea', 'Nausea', 'คลื่นไส้', 1], ['worms', 'Worms', 'พยาธิ', 1], ['muscle', 'Muscle pain', 'ปวดกล้ามเนื้อ', 1], ['joint', 'Joint pain', 'ปวดข้อ', 1], ['inflammation', 'Inflammation', 'อักเสบ', 1], ['cramps', 'Period cramps', 'ปวดประจำเดือน', 1], ['anemia', 'Anemia', 'โลหิตจาง', 1], ['weak', 'Weakness', 'อ่อนเพลีย', 1], ['anxiety', 'Anxiety', 'เครียด', 1], ['insomnia', 'Insomnia', 'นอนไม่หลับ', 1]];
  const condName = k => { const c = CONDS.find(x => x[0] === k); return c ? T(c[1], c[2]) : k; };
  const LEVELS = [['Mild', 'เล็กน้อย'], ['Moderate', 'ปานกลาง'], ['Serious', 'หนัก'], ['Severe', 'รุนแรง'], ['Critical', 'วิกฤต']];
  const partName = k => { const p = PARTS.find(x => x[0] === k); return p ? T(p[1], p[2]) : k; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; e.setAttribute('data-no-translate', ''); return e; };
  const CROSS = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M11 2h8v9h9v8h-9v9h-8v-9H2v-8h9z"/></svg>';
  let dbp = null;
  const getDb = () => dbp || (dbp = (async () => {
    for (let i = 0; i < 40 && !window.custia093db; i++) { if (document.getElementById('gallery')) await new Promise(r => setTimeout(r, 150)); else break; }
    if (window.custia093db) return window.custia093db;
    return (await import('./mail-notifications948.js?v=1415')).db;
  })());
  async function call(name, args) { const db = await getDb(); const r = await db.rpc(name, args || {}); if (r.error) throw r.error; return r.data; }
  const silhouette = (pct, cls) => { const s = el('span', 'h14-sil' + (cls ? ' ' + cls : '')); s.style.setProperty('--h', Math.max(0, Math.min(100, pct)) + '%'); s.setAttribute('aria-hidden', 'true'); return s; };
  window.custiaHealth14 = { PARTS, CONDS, LEVELS, partName, condName, silhouette, call, T };

  /* ---------------- health map (viewers) ---------------- */
  let map = {}, mapAt = 0;
  async function loadMap(force) {
    if (!isViewer()) { map = {}; return map; }
    if (!force && Date.now() - mapAt < 30000) return map;
    mapAt = Date.now();
    try { map = (await call('custia_health14_list')) || {}; } catch (e) { map = {}; }
    return map;
  }

  /* ---------------- database page ---------------- */
  const gallery = document.getElementById('gallery');
  const curRec = () => { try { return typeof current !== 'undefined' ? current : null; } catch { return null; } };
  const allRecs = () => window.custiaAllRecords || [];
  function badges() {
    if (!gallery) return;
    gallery.querySelectorAll('.db13-card[data-uid]').forEach(c => {
      const h = isViewer() ? map[c.dataset.uid] : null;
      let b = c.querySelector('.h14-badge');
      if (!h) { b?.remove(); return; }
      const txt = h.health + '%';
      if (!b) { b = el('span', 'h14-badge'); b.append(silhouette(h.health), el('b')); c.append(b); }
      b.querySelector('.h14-sil').style.setProperty('--h', h.health + '%');
      b.querySelector('b').textContent = txt; b.classList.toggle('is-injured', !!h.injured);
      b.title = T('Health ', 'สุขภาพ ') + txt;
    });
  }
  function dossierExtras() {
    const host = document.getElementById('dossier13'); if (!host) return;
    const r = curRec(); if (!r || !r.uid) return;
    // health chip on prisoner files
    const box = host.querySelector('.dz-idbox');
    const h = isViewer() && r.registryType === 'prisoner' ? map[r.uid] : null;
    let chip = host.querySelector('.h14-chip');
    if (box && h) {
      if (!chip || chip.dataset.uid !== r.uid) { chip?.remove(); chip = el('p', 'h14-chip'); chip.dataset.uid = r.uid; chip.append(silhouette(h.health), el('span')); box.append(chip); }
      chip.querySelector('.h14-sil').style.setProperty('--h', h.health + '%');
      const t = T('HEALTH ', 'สุขภาพ ') + h.health + '%' + (h.injured ? T(' · INJURED', ' · บาดเจ็บ') : '');
      const sp = chip.querySelector('span:last-child'); if (sp.textContent !== t) sp.textContent = t;
      chip.classList.toggle('is-injured', !!h.injured);
    } else chip?.remove();
    // call doctor on doctor profiles
    const isDocFile = host.dataset.theme === 'doctor' && !r.onlineOwn;
    const mine = allRecs().filter(x => x.onlineOwn && (x.registryType || 'prisoner') === 'prisoner');
    const actions = host.querySelector('.dz-actions');
    let b = host.querySelector('.h14-call');
    if (isDocFile && mine.length && actions) {
      if (!b) { b = el('button', 'h14-call'); b.type = 'button'; b.onclick = () => openCall(curRec()); actions.prepend(b); }
      const t = T('✚ CALL DOCTOR', '✚ เรียกหมอ'); if (b.textContent !== t) b.textContent = t;
    } else b?.remove();
    const bar = document.querySelector('#records > .windowbar');
    let nb = bar?.querySelector('.h14-navcall');
    if (bar && isDocFile && mine.length && document.body.classList.contains('profile-open')) {
      if (!nb) { nb = document.createElement('button'); nb.type = 'button'; nb.dataset.tab = 'nav'; nb.className = 'h14-navcall'; nb.setAttribute('aria-label', 'Call doctor'); nb.onclick = () => openCall(curRec()); bar.append(nb); }
      const t = T('✚ Call doctor', '✚ เรียกหมอ'); if (nb.textContent !== t) nb.textContent = t;
    } else nb?.remove();
  }

  /* ---------------- call doctor dialog ---------------- */
  function openCall(doc) {
    if (!doc) return;
    const mine = allRecs().filter(x => x.onlineOwn && (x.registryType || 'prisoner') === 'prisoner');
    document.querySelector('.h14-dlg')?.remove();
    const d = document.createElement('dialog'); d.className = 'h14-dlg'; d.setAttribute('data-no-translate', ''); d.setAttribute('aria-label', T('Call doctor', 'เรียกหมอ'));
    const picked = new Map(); let level = 2, active = null;
    const head = el('div', 'h14-dlg-head'); head.innerHTML = CROSS; head.append(el('span', '', T('CALL DOCTOR · IN-ROLE INJURY', 'เรียกหมอ · บาดเจ็บในโรล')), el('small', '', 'DR. ' + String(doc.alias || doc.name || '').toUpperCase()));
    const close = el('button', 'h14-x', '×'); close.type = 'button'; close.setAttribute('aria-label', T('Close', 'ปิด')); close.onclick = () => d.close(); head.append(close);
    const body = el('div', 'h14-dlg-body');
    const sel = el('select', 'h14-who'); sel.id = 'h14-who';
    for (const m of mine) sel.add(new Option((m.alias || m.name || 'Unknown') + (m.id ? ' · #' + m.id : ''), m.uid));
    const lWho = el('label', 'h14-lab', T('INJURED PRISONER', 'นักโทษที่บาดเจ็บ')); lWho.htmlFor = 'h14-who';
    const title = el('h2', 'h14-title', T('Where does it hurt?', 'เจ็บตรงไหน?'));
    const hint = el('p', 'h14-hint', T('Tap the body to mark each injured spot, or describe the pain. At least one is needed.', 'แตะจุดบนร่างกายที่บาดเจ็บ หรือเขียนอธิบายอาการปวด ต้องมีอย่างน้อยหนึ่งอย่าง'));
    const fig = el('div', 'h14-body'); fig.append(el('span', 'h14-bodyimg'));
    const chips = el('div', 'h14-chips');
    const conds = el('div', 'h14-conds'); conds.setAttribute('role', 'group');
    const drawConds = () => {
      conds.replaceChildren(); if (!active) { conds.hidden = true; return; } conds.hidden = false;
      conds.append(el('p', 'h14-condk', T('WHAT HAPPENED TO ', 'อาการที่ ') + partName(active).toUpperCase() + '?'));
      let sick = false;
      for (const [c, , , ill] of CONDS) { if (ill && !sick) { sick = true; conds.append(el('p', 'h14-condk', T('ILLNESS', 'อาการป่วย'))); } const b = el('button', 'h14-cond' + (ill ? ' is-ill' : ''), condName(c)); b.type = 'button'; b.dataset.c = c; b.setAttribute('aria-pressed', String(picked.get(active) === c)); b.onclick = () => { picked.set(active, c); drawConds(); drawChips(); }; conds.append(b); }
      const rm = el('button', 'h14-cond is-rm', T('Remove spot', 'เอาจุดนี้ออก')); rm.type = 'button'; rm.onclick = () => { picked.delete(active); fig.querySelector('[data-k="' + active + '"]')?.setAttribute('aria-pressed', 'false'); active = null; drawConds(); drawChips(); }; conds.append(rm);
    };
    const drawChips = () => { chips.replaceChildren(...(picked.size ? [...picked].map(([k, c]) => { const b = el('button', 'h14-chip2', partName(k) + ' · ' + condName(c)); b.type = 'button'; b.onclick = () => { active = k; drawConds(); }; return b; }) : [el('em', '', T('No spot marked yet', 'ยังไม่ได้เลือกจุด'))])); };
    for (const [k, en, th, x, y] of PARTS) {
      const b = el('button', 'h14-dot'); b.type = 'button'; b.style.left = x + '%'; b.style.top = y + '%';
      b.setAttribute('aria-label', T(en, th)); b.setAttribute('aria-pressed', 'false'); b.title = T(en, th);
      b.dataset.k = k; b.onclick = () => { if (!picked.has(k)) picked.set(k, 'pain'); active = k; b.setAttribute('aria-pressed', 'true'); drawConds(); drawChips(); };
      fig.append(b);
    }
    drawChips(); drawConds();
    const lPain = el('label', 'h14-lab', T('DESCRIBE THE PAIN', 'อธิบายอาการปวด')); lPain.htmlFor = 'h14-pain';
    const pain = el('textarea', 'h14-pain'); pain.id = 'h14-pain'; pain.rows = 3; pain.maxLength = 1000; pain.placeholder = T('e.g. deep cut on my left forearm', 'เช่น แผลลึกที่แขนซ้าย เลือดไม่หยุด');
    const lBlood = el('label', 'h14-lab', T('HOW BAD IS THE PAIN?', 'เจ็บแค่ไหน?')); lBlood.htmlFor = 'h14-level';
    const lvTxt = () => level + ' · ' + T(LEVELS[level - 1][0], LEVELS[level - 1][1]);
    const bv = el('b', 'h14-bv', lvTxt()); const brow = el('div', 'h14-brow'); brow.append(lBlood, bv);
    const range = el('input', 'h14-range'); range.type = 'range'; range.id = 'h14-level'; range.min = 1; range.max = 5; range.step = 1; range.value = level;
    range.oninput = () => { level = +range.value; bv.textContent = lvTxt(); };
    const note = el('p', 'h14-hint', T('Blood loss is worked out from your injuries — you cannot set it. Higher pain makes the doctor’s treatment harder.', 'ระบบคำนวณการเสียเลือดจากอาการเอง ตั้งเองไม่ได้ ยิ่งเจ็บมาก หมอยิ่งรักษายาก'));
    const msg = el('p', 'h14-msg'); msg.setAttribute('role', 'status');
    const send = el('button', 'h14-send', T('✚ CALL DOCTOR', '✚ เรียกหมอ')); send.type = 'button';
    const showStatus = async () => {
      msg.textContent = ''; send.disabled = false;
      try { const c = await call('custia_health14_my_call', { p_prisoner: sel.value }); if (c && c.status) { msg.textContent = c.status === 'taken' ? T('A doctor has taken your case and is on the way.', 'หมอรับเคสแล้ว กำลังมา') : T('Your call is waiting for the doctor.', 'คำขอของคุณกำลังรอหมอ'); send.disabled = true; } } catch {}
    };
    sel.onchange = showStatus;
    send.onclick = async () => {
      if (!picked.size && !pain.value.trim()) { msg.textContent = T('Mark a spot on the body or describe the pain.', 'เลือกจุดบนร่างกายหรือเขียนอาการก่อน'); return; }
      send.disabled = true; msg.textContent = T('Sending…', 'กำลังส่ง…');
      try {
        const r = await call('custia_health14_call2', { p_prisoner: sel.value, p_doctor: doc.uid, p_conditions: Object.fromEntries(picked), p_pain: pain.value.trim(), p_level: level });
        const M = { sent: T('Sent. The doctor will see it right away.', 'ส่งแล้ว หมอจะเห็นทันที') + (r?.blood_loss != null ? T(' Blood loss: ', ' เสียเลือด: ') + r.blood_loss + '%' : ''), already_open: T('This prisoner already has an open call.', 'นักโทษคนนี้มีคำขอที่ยังเปิดอยู่แล้ว'), rate_limited: T('Too many calls. Try again in a few minutes.', 'ส่งบ่อยเกินไป ลองใหม่อีกครั้งในไม่กี่นาที'), not_your_prisoner: T('You can only call for your own prisoner.', 'เรียกได้เฉพาะนักโทษของคุณเอง'), not_a_doctor: T('This character is not a doctor.', 'ตัวละครนี้ไม่ใช่หมอ'), own_doctor: T('You cannot call your own doctor character.', 'เรียกหมอที่เป็นตัวละครของตัวเองไม่ได้'), empty: T('Mark a spot or describe the pain.', 'เลือกจุดหรือเขียนอาการก่อน'), too_long: T('Description is too long.', 'คำอธิบายยาวเกินไป'), sign_in: T('Please sign in.', 'กรุณาเข้าสู่ระบบ') };
        msg.textContent = M[r?.status] || String(r?.status || 'error');
        if (r?.status === 'sent') { form.classList.add('is-sent'); mapAt = 0; }
        else send.disabled = r?.status === 'already_open';
      } catch (e) { msg.textContent = e.message; send.disabled = false; }
    };
    const form = el('div', 'h14-form');
    form.append(lWho, sel, title, hint, fig, conds, chips, lPain, pain, brow, range, note, send, msg);
    if (mine.length < 2) { lWho.hidden = true; sel.hidden = true; }
    body.append(form); d.append(head, body); document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.showModal(); showStatus();
  }
  window.custiaHealth14.openCall = openCall;

  /* ---------------- doctor: popup + shortcuts ---------------- */
  const SEEN = 'custia.h14seen';
  const seen = () => { try { return new Set(JSON.parse(sessionStorage.getItem(SEEN) || '[]')); } catch { return new Set(); } };
  const markSeen = id => { const s = seen(); s.add(id); try { sessionStorage.setItem(SEEN, JSON.stringify([...s].slice(-200))); } catch {} };
  let stack = null;
  function popup(c) {
    if (!stack) { stack = el('div', 'h14-pops'); stack.setAttribute('aria-live', 'assertive'); document.body.append(stack); }
    const card = el('section', 'h14-pop'); card.setAttribute('role', 'alert');
    const top = el('div', 'h14-pop-top'); top.append(el('span', '', T('✚ CALL DOCTOR', '✚ เรียกหมอ')), el('span', '', T('NOW', 'ตอนนี้')));
    const who = el('p', 'h14-pop-who', (c.prisoner_name || 'Unknown') + (c.prisoner_number ? ' · #' + c.prisoner_number : ''));
    const parts = el('p', 'h14-pop-parts', (c.parts || []).map(k => partName(k) + (c.conditions?.[k] ? ' (' + condName(c.conditions[k]) + ')' : '')).join(' · ') || T('See description', 'ดูคำอธิบาย'));
    const bl = el('p', 'h14-pop-blood', T('Blood loss ', 'เสียเลือด ') + (c.blood_loss || 0) + '%');
    const row = el('div', 'h14-pop-row');
    const go = el('a', 'h14-pop-go', T('OPEN PRISONER HEALTH', 'เปิด PRISONER HEALTH')); go.href = 'health.html?call=' + encodeURIComponent(c.id);
    const later = el('button', 'h14-pop-later', T('LATER', 'ไว้ทีหลัง')); later.type = 'button'; later.onclick = () => card.remove();
    row.append(go, later); card.append(top, who, parts, bl, row);
    if (c.pain) card.insertBefore(el('p', 'h14-pop-pain', '“' + c.pain.slice(0, 140) + (c.pain.length > 140 ? '…' : '') + '”'), row);
    stack.append(card); markSeen(c.id);
  }
  let pollT = 0, first = true;
  async function poll() {
    clearTimeout(pollT);
    if (isDoctor()) {
      try {
        const list = (await call('custia_health14_calls')) || [];
        window.dispatchEvent(new CustomEvent('custia-health14-calls', { detail: list }));
        const s = seen(); const fresh = list.filter(c => c.status === 'open' && !s.has(c.id));
        if (!document.body.classList.contains('h14-page')) fresh.slice(0, 3).forEach(popup);
        else fresh.forEach(c => markSeen(c.id));
        first = false;
      } catch (e) { /* not signed in or not active */ }
      shortcuts();
    } else shortcuts();
    pollT = setTimeout(poll, document.hidden ? 60000 : 20000);
  }
  function shortcuts() {
    const on = isDoctor();
    const nav = document.querySelector('#tab14 nav.t14-nav');
    let a = nav?.querySelector('.d14-health');
    if (nav && on && !a) { a = el('a', 'd14-health'); a.href = 'health.html'; a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h4l2-5 3 10 2-5h7"/></svg>'; a.append(el('span', '', T('HEALTH', 'สุขภาพ'))); nav.append(a); nav.classList.add('has-d14'); }
    else if (!on && a) { a.remove(); nav.classList.remove('has-d14'); }
    let f = document.querySelector('.d14-fab');
    const navShown = nav && nav.getBoundingClientRect().height > 0;
    if (on && !document.body.classList.contains('h14-page') && !navShown) { if (!f) { f = el('a', 'd14-fab'); f.href = 'health.html'; f.innerHTML = CROSS; f.append(el('span', '', 'HEALTH')); f.title = 'Prisoner Health'; document.body.append(f); } }
    else f?.remove();
  }

  /* ---------------- wiring ---------------- */
  let t;
  const refresh = async () => { await loadMap(); badges(); dossierExtras(); };
  const kick = () => { clearTimeout(t); t = setTimeout(refresh, 150); };
  let st; new MutationObserver(() => { clearTimeout(st); st = setTimeout(shortcuts, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  const start = () => {
    if (gallery) {
      new MutationObserver(kick).observe(gallery, { childList: true, subtree: false });
      const dz = () => { const host = document.getElementById('dossier13'); if (host && !host.dataset.h14) { host.dataset.h14 = '1'; new MutationObserver(kick).observe(host, { childList: true }); } };
      dz(); setInterval(() => { dz(); dossierExtras(); }, 1500);
      kick();
    }
    poll();
  };
  new MutationObserver(() => { mapAt = 0; kick(); shortcuts(); clearTimeout(pollT); pollT = setTimeout(poll, 400); }).observe(H, { attributes: true, attributeFilter: ['data-personnel', 'lang'] });
  window.addEventListener('custia-health14-changed', () => { mapAt = 0; kick(); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
