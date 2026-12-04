/* CUSTIA Stage 14.14 — Prisoner Health dashboard (health.html). */
(function () {
  const B = document.body; if (!B.classList.contains('h14-page')) return;
  const H = document.documentElement, api = window.custiaHealth14; if (!api) return;
  const { PARTS, partName, condName, LEVELS, silhouette, call } = api;
  const T = (en, th) => (H.lang === 'th' ? th : en);
  const role = () => H.dataset.personnel || '';
  const doctor = () => role() === 'doctor';
  const viewer = () => ['doctor', 'guard', 'teacher', 'clairvoyant'].includes(role());
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const S = { calls: [], ward: [], map: {}, sel: null, q: '', sug: {} };
  const want = new URLSearchParams(location.search).get('call');
  if (want) S.sel = { type: 'call', id: want };

  function texts() { document.querySelectorAll('[data-en]').forEach(n => { const t = H.lang === 'th' ? n.dataset.th : n.dataset.en; if (t && n.textContent !== t) n.textContent = t; }); }

  async function loadWard() {
    const db = await (async () => window.custia093db || (await import('./mail-notifications948.js?v=1415')).db)();
    const r = await db.from('custia_characters').select('id,alias,name,number,registry_type').not('registry_type', 'in', '(clairvoyant,judge)');
    S.ward = (r.data || []).filter(x => !['clairvoyant', 'judge'].includes(x.registry_type || 'prisoner'));
    try { S.map = (await call('custia_health14_list')) || {}; } catch { S.map = {}; }
  }
  async function loadCalls() { if (!doctor()) { S.calls = []; return; } try { S.calls = (await call('custia_health14_calls')) || []; } catch { S.calls = []; } }

  const hOf = id => (S.map[id] && S.map[id].health != null) ? S.map[id].health : 100;
  const nameOf = w => (w.alias || w.name || 'Unknown') + (w.number ? ' · #' + w.number : '');
  const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? T('NOW', 'ตอนนี้') : m < 60 ? m + T(' MIN AGO', ' นาทีที่แล้ว') : Math.round(m / 60) + T(' H AGO', ' ชม.ที่แล้ว'); };
  const ST = s => ({ open: T('WAITING', 'รอหมอ'), taken: T('IN TREATMENT', 'กำลังรักษา'), treated: T('TREATED', 'รักษาแล้ว'), cancelled: T('CANCELLED', 'ยกเลิก') }[s] || s);

  function drawCalls() {
    const box = $('hp-calls'); box.replaceChildren();
    if (!doctor()) { box.append(el('p', 'hp-empty', T('Calls are sent to a doctor only. Switch to a Doctor (310) account to answer them.', 'คำขอส่งถึงหมอเท่านั้น ใช้บัญชีหมอ (310) เพื่อรับเคส'))); return; }
    if (!S.calls.length) { box.append(el('p', 'hp-empty', T('No calls yet. Injured prisoners press "Call doctor" on any doctor file or on their own prisoner file — every doctor gets it.', 'ยังไม่มีคำขอ นักโทษที่บาดเจ็บกด "เรียกหมอ" ได้ที่แฟ้มหมอคนไหนก็ได้ หรือแฟ้มนักโทษของตัวเอง หมอทุกคนจะได้รับแจ้งเตือน'))); return; }
    for (const c of S.calls) {
      const b = el('button', 'hp-call' + (c.status === 'open' || c.status === 'taken' ? ' is-open' : '')); b.type = 'button';
      b.setAttribute('aria-pressed', String(S.sel?.type === 'call' && S.sel.id === c.id));
      const top = el('div', 'top'); top.append(el('span', '', '✚ ' + ST(c.status)), el('span', '', ago(c.created_at)));
      const bl = el('div', 'bl'); const i = el('i'); i.style.width = (c.blood_loss || 0) + '%'; bl.append(i);
      b.append(top, el('p', 'who', (c.prisoner_name || 'Unknown') + (c.prisoner_number ? ' · #' + c.prisoner_number : '')), el('p', 'parts', (c.parts || []).map(partName).join(' · ') || T('Description only', 'มีแต่คำอธิบาย')), bl);
      b.onclick = () => { S.sel = { type: 'call', id: c.id }; draw(); };
      box.append(b);
    }
  }
  function drawWard() {
    const box = $('hp-ward'); box.replaceChildren();
    const q = S.q.toLowerCase();
    const list = S.ward.filter(w => !q || nameOf(w).toLowerCase().includes(q)).sort((a, b) => hOf(a.id) - hOf(b.id) || nameOf(a).localeCompare(nameOf(b)));
    if (!list.length) { box.append(el('p', 'hp-empty', T('No prisoners found.', 'ไม่พบนักโทษ'))); return; }
    for (const w of list.slice(0, 200)) {
      const h = hOf(w.id), inj = !!S.map[w.id]?.injured;
      const b = el('button', 'hp-bed' + (inj ? ' is-injured' : '')); b.type = 'button';
      b.setAttribute('aria-pressed', String(S.sel?.type === 'bed' && S.sel.id === w.id));
      const t = el('span'); t.append(el('b', '', nameOf(w)), el('small', '', h + '% · ' + (inj ? T('injured', 'บาดเจ็บ') : h >= 100 ? T('healthy', 'แข็งแรง') : T('recovering', 'กำลังฟื้นตัว'))));
      b.append(silhouette(h), t);
      b.onclick = () => { S.sel = { type: 'bed', id: w.id }; draw(); };
      box.append(b);
    }
  }
  function drawPatient() {
    const box = $('hp-patient'); box.replaceChildren();
    let c = null, w = null;
    if (S.sel?.type === 'call') { c = S.calls.find(x => x.id === S.sel.id); if (c) w = S.ward.find(x => x.id === c.prisoner) || { id: c.prisoner, alias: c.prisoner_name, number: c.prisoner_number }; }
    else if (S.sel?.type === 'bed') w = S.ward.find(x => x.id === S.sel.id);
    if (!w) { box.append(el('p', 'hp-placeholder', T('Choose a call or a prisoner to see their chart.', 'เลือกคำขอหรือนักโทษเพื่อดูชาร์ต'))); return; }
    const h = c && c.health != null ? c.health : hOf(w.id);
    const fig = el('div', 'hp-fig'); fig.append(silhouette(h));
    for (const k of (c?.parts || [])) { const p = PARTS.find(x => x[0] === k); if (!p) continue; const m = el('span', 'mark'); m.style.left = p[3] + '%'; m.style.top = p[4] + '%'; m.title = partName(k); fig.append(m); }
    const info = el('div', 'hp-info');
    const pct = el('p', 'pct', String(h)); pct.append(el('small', '', '%'));
    info.append(el('p', 'k', T('PATIENT · ', 'ผู้ป่วย · ') + nameOf(w)), pct, el('p', 'sub', T('OVERALL HEALTH', 'สุขภาพโดยรวม') + (c ? ' · ' + ST(c.status) : '')));
    if (c) {
      const rows = el('div', 'hp-rows');
      for (const k of c.parts || []) { const p = el('p'); p.append(el('span', '', partName(k)), el('b', '', c.conditions?.[k] ? condName(c.conditions[k]) : T('injured', 'บาดเจ็บ'))); rows.append(p); }
      if (c.pain_level) { const p = el('p'); p.append(el('span', '', T('Pain level', 'ระดับความเจ็บ')), el('b', '', c.pain_level + ' · ' + T(LEVELS[c.pain_level - 1][0], LEVELS[c.pain_level - 1][1]))); rows.append(p); }
      if (c.mistakes) { const p = el('p'); p.append(el('span', '', T('Treatment mistakes', 'พลาดระหว่างรักษา')), el('b', '', String(c.mistakes))); rows.append(p); }
      const p = el('p'); p.append(el('span', '', T('Blood loss', 'เสียเลือด')), el('b', '', (c.blood_loss || 0) + '%')); rows.append(p);
      info.append(rows);
      if (c.pain) info.append(el('p', 'hp-pain', c.pain));
    }
    const msg = el('p', 'hp-msg'); msg.setAttribute('role', 'status');
    if (doctor()) {
      const set = el('div', 'hp-set'); const lab = el('label', '', T('SET HEALTH', 'ตั้งค่าสุขภาพ') + ' · ' + ((c && S.sug[c.id]) || h) + '%'); lab.htmlFor = 'hp-range';
      const rg = el('input'); rg.type = 'range'; rg.id = 'hp-range'; rg.min = 1; rg.max = 100; rg.value = (c && S.sug[c.id]) || h;
      rg.oninput = () => { lab.textContent = T('SET HEALTH', 'ตั้งค่าสุขภาพ') + ' · ' + rg.value + '%'; fig.querySelector('.h14-sil').style.setProperty('--h', rg.value + '%'); pct.firstChild.textContent = rg.value; };
      const restLab = el('label', '', ''); restLab.htmlFor = 'hp-rest';
      const rest = el('input'); rest.type = 'range'; rest.id = 'hp-rest'; rest.min = 1; rest.max = 30; rest.step = 1; rest.value = 10;
      const restTxt = () => { restLab.textContent = T('REST / RECOVERY · ', 'พักรักษา · ') + rest.value + T(' MIN', ' นาที'); }; restTxt(); rest.oninput = restTxt;
      const restNote = el('small', 'hp-restnote', T('The patient stays INJURED and cannot call a doctor again until the rest time ends (1–30 min).', 'ผู้ป่วยจะขึ้นสถานะบาดเจ็บ และเรียกหมอซ้ำไม่ได้จนกว่าจะพักครบเวลา (1–30 นาที)'));
      set.append(lab, rg, restLab, rest, restNote); info.append(set);
      const btns = el('div', 'hp-btns');
      const run = async (fn, okText) => { btns.querySelectorAll('button').forEach(x => x.disabled = true); msg.textContent = T('Saving…', 'กำลังบันทึก…'); try { const r = await fn(); msg.textContent = r === 'unavailable' ? T('Another doctor already took this case, or it is closed.', 'หมอคนอื่นรับเคสนี้ไปแล้ว หรือคำขอปิดแล้ว') : okText; await refresh(); } catch (e) { msg.textContent = e.message; btns.querySelectorAll('button').forEach(x => x.disabled = false); } };
      if (c && c.status === 'open') { const t = el('button', 'hp-btn', T('TAKE CASE', 'รับเคส')); t.type = 'button'; t.onclick = () => run(() => call('custia_health14_take', { p_call: c.id }), T('Case taken. The prisoner sees that you are on the way.', 'รับเคสแล้ว นักโทษจะเห็นว่าหมอกำลังมา')); btns.append(t); }
      if (c && (c.status === 'open' || c.status === 'taken') && window.custiaHealthGames) {
        const g = el('button', 'hp-btn go', S.sug[c.id] ? T('TREAT AGAIN ▶', 'รักษาอีกครั้ง ▶') : T('START TREATMENT ▶', 'เริ่มรักษา ▶')); g.type = 'button';
        g.onclick = async () => {
          try { const st = await call('custia_site14_settings'); if (st && st.game_treatment === false && !(await call('custia_is_admin14'))) { msg.textContent = T('Treatment minigames are closed for an update. Please try again later.', 'มินิเกมการรักษาปิดปรับปรุงชั่วคราว กรุณาลองใหม่ภายหลัง'); return; } } catch (e) { /* settings unavailable → allow */ }
          if (c.status === 'open') { try { const t = await call('custia_health14_take', { p_call: c.id }); if (t === 'unavailable') { msg.textContent = T('Another doctor already took this case.', 'หมอคนอื่นรับเคสนี้ไปแล้ว'); refresh(); return; } c.status = 'taken'; } catch (e) { msg.textContent = e.message; return; } }
          S.busy = true;
          window.custiaHealthGames.start(c, {
            onMistake: () => call('custia_health14_mistake', { p_call: c.id }),
            onDone: r => { S.sug[c.id] = r.health; c.blood_loss = r.blood; c.mistakes = (c.mistakes || 0) + r.mistakes; },
            onClose: () => { S.busy = false; refresh(); }
          });
        };
        btns.append(g);
      }
      if (c && (c.status === 'open' || c.status === 'taken')) { const t = el('button', 'hp-btn', T('MARK TREATED ✚', 'รักษาแล้ว ✚')); t.type = 'button'; t.onclick = () => run(() => call('custia_health14_treat', { p_call: c.id, p_health: +rg.value, p_rest: +rest.value }), T('Treated. Health saved.', 'รักษาแล้ว บันทึกสุขภาพเรียบร้อย')); btns.append(t); }
      else { const t = el('button', 'hp-btn', T('SAVE HEALTH', 'บันทึกสุขภาพ')); t.type = 'button'; t.onclick = () => run(() => call('custia_health14_set', { p_character: w.id, p_health: +rg.value }), T('Health saved.', 'บันทึกสุขภาพแล้ว')); btns.append(t); }
      const f = el('a', 'hp-btn alt', T('OPEN FILE', 'เปิดแฟ้ม')); f.href = 'database.html?character=' + encodeURIComponent(w.id); btns.append(f);
      info.append(btns);
    }
    info.append(msg);
    box.append(fig, info);
  }
  function stat() {
    const s = $('hp-stat'); const open = S.calls.filter(c => c.status === 'open').length;
    s.textContent = doctor() && open ? open + T(' CALLS WAITING', ' คำขอรออยู่') : '';
  }
  function locked() {
    const main = document.querySelector('.hp-main');
    if (viewer()) { main.querySelector('.hp-locked')?.remove(); main.querySelector('.hp-grid').hidden = false; return false; }
    main.querySelector('.hp-grid').hidden = true;
    if (!main.querySelector('.hp-locked')) { const d = el('div', 'hp-locked'); d.append(el('h2', '', T('Medical wing only', 'เฉพาะฝ่ายการแพทย์')), el('p', '', T('Prisoner Health is open to the Doctor, Guard, Teacher and Clairvoyant with personnel access switched on.', 'Prisoner Health เปิดให้หมอ ผู้คุม ครู และผู้หยั่งรู้ ที่เปิดสิทธิ์บุคลากรอยู่'))); main.append(d); }
    return true;
  }
  function draw() { texts(); if (locked()) return; drawCalls(); drawWard(); drawPatient(); stat(); }
  async function refresh() { if (S.busy) return; if (!viewer()) { draw(); return; } await Promise.all([loadWard(), loadCalls()]); if (!S.sel && S.calls[0]) S.sel = { type: 'call', id: S.calls[0].id }; draw(); }
  $('hp-q').addEventListener('input', e => { S.q = e.target.value.trim(); drawWard(); });
  window.addEventListener('custia-health14-calls', e => { const n = JSON.stringify((e.detail || []).map(c => c.id + c.status)); if (n !== S.sig && !S.busy) { S.sig = n; S.calls = e.detail || []; draw(); } });
  new MutationObserver(() => refresh()).observe(H, { attributes: true, attributeFilter: ['data-personnel', 'lang'] });
  draw(); setTimeout(refresh, 300); setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
