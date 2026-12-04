/* CUSTIA Stage 14.39 — Judge: pass sentence (death) on a prisoner file.
   - Judges see "⚖ PASS SENTENCE" on other players' prisoner files (alive only).
   - Sentence = the prisoner dies immediately + an Execution notice is published (signed Gel on the paper).
   - Dead prisoners show the verdict; admins (testing) can undo it with "REVIVE (TEST)". */
(function () {
  if (window.custiaJudge14) return;
  const H = document.documentElement, T = (en, th) => (H.lang === 'th' ? th : en);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; e.setAttribute('data-no-translate', ''); return e; };
  const cur = () => { try { return typeof current !== 'undefined' ? current : null; } catch { return null; } };
  async function getDb() {
    for (let i = 0; i < 40 && !window.custia093db; i++) { if (document.getElementById('gallery')) await new Promise(r => setTimeout(r, 150)); else break; }
    return window.custia093db || (await import('./mail-notifications948.js?v=1415')).db;
  }
  async function call(name, args) { const db = await getDb(); const r = await db.rpc(name, args || {}); if (r.error) throw r.error; return r.data; }
  const isJudge = () => H.dataset.personnel === 'judge';
  // admin check: the sign-in session may load after this script → re-check a few times and on sign-in changes
  let admin = null, checking = false;
  async function checkAdmin() { if (checking || admin) return; checking = true; try { admin = !!(await call('custia_is_admin14')); } catch { admin = false; } checking = false; }
  [0, 1500, 4000, 9000, 20000].forEach(t => setTimeout(checkAdmin, t));
  (async () => { try { const db = await getDb(); db.auth.onAuthStateChange(() => { admin = null; setTimeout(checkAdmin, 300); }); } catch {} })();
  const verdicts = {}; // uid -> verdict|null (cache)
  const nameOf = r => String(r.alias || r.name || 'Unknown') + (r.id ? ' · #' + r.id : '');
  const dead = r => (r.onlineRow && r.onlineRow.life_status) === 'dead';
  const prisoner = r => (r.registryType || 'prisoner') === 'prisoner';

  function draw() {
    const host = document.getElementById('dossier13'); const r = cur();
    const actions = host && host.querySelector('.dz-actions');
    let b = host && host.querySelector('.j14-btn'), rv = host && host.querySelector('.j14-revive'), vb = host && host.querySelector('.j14-verdict');
    if (!host || !r || !r.uid || !actions || !prisoner(r)) { b?.remove(); rv?.remove(); vb?.remove(); return; }
    // sentence button
    if (isJudge() && !r.onlineOwn && !dead(r)) {
      if (!b) { b = el('button', 'j14-btn'); b.type = 'button'; b.dataset.tab = 'dz'; b.onclick = () => openSentence(cur()); actions.prepend(b); }
      const t = T('⚖ PASS SENTENCE', '⚖ พิพากษา'); if (b.textContent !== t) b.textContent = t;
    } else b?.remove();
    // verdict box + admin revive on dead prisoners
    if (dead(r)) {
      if (!(r.uid in verdicts)) { verdicts[r.uid] = undefined; call('custia_judge14_verdict', { p_character: r.uid }).then(v => { verdicts[r.uid] = v || null; draw(); }).catch(() => { verdicts[r.uid] = null; }); }
      const v = verdicts[r.uid];
      if (v) {
        const box = host.querySelector('.dz-idbox') || host.querySelector('.dz-sheethead');
        if (box && (!vb || vb.dataset.id !== v.id)) { vb?.remove(); vb = el('div', 'j14-verdict'); vb.dataset.id = v.id;
          vb.append(el('b', '', T('⚖ SENTENCED TO DEATH', '⚖ ถูกพิพากษาประหารชีวิต')), el('span', '', T('Charge: ', 'ข้อหา: ') + v.charge),
            el('small', '', (v.judge_name ? T('Judge ', 'ผู้พิพากษา ') + v.judge_name + ' · ' : '') + new Date(v.created_at).toLocaleString(H.lang === 'th' ? 'th-TH' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })));
          box.append(vb); }
      } else vb?.remove();
      if (admin) {
        if (!rv) { rv = el('button', 'j14-revive'); rv.type = 'button'; rv.dataset.tab = 'dz'; rv.onclick = () => revive(cur()); actions.append(rv); }
        const t = T('↺ REVIVE (TEST · ADMIN)', '↺ ชุบชีวิต (ทดสอบ · แอดมิน)'); if (rv.textContent !== t) rv.textContent = t;
      } else rv?.remove();
    } else { rv?.remove(); vb?.remove(); }
  }

  function openSentence(r) {
    if (!r) return; document.querySelector('.j14-dlg')?.remove();
    const d = el('dialog', 'j14-dlg'); d.setAttribute('aria-label', T('Pass sentence', 'พิพากษา'));
    const f = el('form', 'j14-form'); f.method = 'dialog';
    const hd = el('div', 'j14-hd'); hd.append(el('small', '', T('COURT OF JUDGES · VERDICT', 'ศาลผู้พิพากษา · คำพิพากษา')), el('b', '', nameOf(r)));
    const x = el('button', 'j14-x', '×'); x.type = 'button'; x.setAttribute('aria-label', T('Close', 'ปิด')); x.onclick = () => d.close(); hd.append(x);
    const sc = el('div', 'j14-scale'); sc.innerHTML = '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M60 8v54M30 62h60M18 20h84" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M18 20l-12 24h24zM102 20l-12 24h24z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="60" cy="8" r="4" fill="currentColor"/></svg>';
    const vt = el('div', 'j14-vt'); vt.append(el('span', 'j14-k', T('SENTENCE', 'โทษ')), el('b', 'j14-death', T('DEATH · EXECUTION', 'ประหารชีวิต')));
    const lc = el('label', 'j14-lab', T('CHARGE *', 'ข้อหา *')); const charge = el('input', 'j14-in'); charge.maxLength = 300; charge.required = true; charge.placeholder = T('e.g. Murder of a doctor', 'เช่น ฆาตกรรมหมอ'); lc.append(charge);
    const ls = el('label', 'j14-lab', T('STATEMENT OF THE COURT', 'คำแถลงของศาล')); const st = el('textarea', 'j14-in'); st.rows = 4; st.maxLength = 2000; st.placeholder = T('Reasons for the verdict (shown on the execution notice)', 'เหตุผลของคำพิพากษา (แสดงในประกาศประหาร)'); ls.append(st);
    const key = String(r.id || r.alias || r.name || '').trim();
    const lk = el('label', 'j14-lab', T('TYPE ', 'พิมพ์ ') + '"' + key + '"' + T(' TO CONFIRM', ' เพื่อยืนยัน')); const conf = el('input', 'j14-in'); conf.autocomplete = 'off'; lk.append(conf);
    const warn = el('p', 'j14-warn', T('The prisoner dies immediately and an execution notice is published to everyone. This cannot be undone by the Judge.', 'นักโทษจะเสียชีวิตทันที และประกาศประหารจะขึ้นให้ทุกคนเห็น ผู้พิพากษายกเลิกเองไม่ได้'));
    const msg = el('p', 'j14-msg'); msg.setAttribute('role', 'status');
    const go = el('button', 'j14-go', T('⚖ PRONOUNCE SENTENCE', '⚖ ประกาศคำพิพากษา')); go.type = 'button'; go.disabled = true;
    const check = () => { go.disabled = !(charge.value.trim() && conf.value.trim().toLowerCase() === key.toLowerCase()); };
    charge.oninput = check; conf.oninput = check;
    go.onclick = async () => {
      go.disabled = true; msg.textContent = T('Pronouncing…', 'กำลังประกาศคำพิพากษา…');
      try {
        const res = await call('custia_judge14_sentence', { p_character: r.uid, p_charge: charge.value.trim(), p_statement: st.value.trim() });
        const M = { judge_only: T('Only a Judge can pass sentence.', 'เฉพาะผู้พิพากษาเท่านั้น'), prisoners_only: T('Only prisoners can be sentenced.', 'พิพากษาได้เฉพาะนักโทษ'), own_character: T('You cannot sentence your own character.', 'พิพากษาตัวละครของตัวเองไม่ได้'), already_dead: T('This prisoner is already dead.', 'นักโทษคนนี้เสียชีวิตแล้ว'), charge_required: T('Write the charge first.', 'กรอกข้อหาก่อน'), sign_in: T('Please sign in.', 'กรุณาเข้าสู่ระบบ') };
        if (res?.status === 'executed') {
          if (r.onlineRow) r.onlineRow.life_status = 'dead'; delete verdicts[r.uid];
          f.replaceChildren(el('div', 'j14-done'));
          f.firstChild.append(el('b', '', T('SENTENCE CARRIED OUT', 'ดำเนินการตามคำพิพากษาแล้ว')), el('p', '', nameOf(r) + T(' has been executed. The notice is on the announcement board.', ' ถูกประหารชีวิตแล้ว ประกาศขึ้นบนบอร์ดประกาศเรียบร้อย')));
          const ok = el('button', 'j14-go', T('CLOSE', 'ปิด')); ok.type = 'button'; ok.onclick = () => d.close(); f.firstChild.append(ok);
          toll(); draw();
        } else { msg.textContent = M[res?.status] || String(res?.status || 'error'); check(); }
      } catch (e) { msg.textContent = e.message; check(); }
    };
    f.append(hd, sc, vt, lc, ls, lk, warn, go, msg); d.append(f); document.body.append(d);
    d.addEventListener('close', () => d.remove()); d.showModal(); charge.focus();
  }

  async function revive(r) {
    if (!r || !confirmRevive(r)) return;
    try {
      const res = await call('custia_judge14_revive', { p_character: r.uid });
      if (res?.status === 'revived') { if (r.onlineRow) r.onlineRow.life_status = 'alive'; delete verdicts[r.uid]; draw(); toast(T('Revived (test). The execution notice was archived.', 'ชุบชีวิตแล้ว (ทดสอบ) ประกาศประหารถูกเก็บเข้าคลัง')); }
      else toast(res?.status === 'admin_only' ? T('Admins only.', 'เฉพาะแอดมิน') : String(res?.status));
    } catch (e) { toast(e.message); }
  }
  function confirmRevive(r) { return window.confirm(T('Revive ', 'ชุบชีวิต ') + nameOf(r) + T('? (testing — undoes the death sentence)', '? (สำหรับทดสอบ — ยกเลิกคำพิพากษาประหาร)')); }
  function toast(t) { const e = el('div', 'j14-toast', t); document.body.append(e); setTimeout(() => e.classList.add('on'), 10); setTimeout(() => { e.classList.remove('on'); setTimeout(() => e.remove(), 300); }, 2600); }
  function toll() { // low bell (WebAudio)
    try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, 1.4].forEach(t0 => { const o = A.createOscillator(), o2 = A.createOscillator(), g = A.createGain(); o.frequency.value = 110; o2.frequency.value = 277; o.connect(g); o2.connect(g); g.connect(A.destination);
      const t = A.currentTime + t0; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); o.start(t); o2.start(t); o.stop(t + 2.3); o2.stop(t + 2.3); }); } catch (e) {}
  }
  // entry to the Execution Day page for the Clairvoyant and Judges
  function link() {
    const on = ['judge', 'clairvoyant'].includes(H.dataset.personnel || '');
    let a = document.querySelector('.j14-execlink');
    if (on) { if (!a) { a = document.createElement('a'); a.className = 'j14-execlink'; a.href = 'execution.html'; a.setAttribute('data-no-translate', ''); document.body.append(a); }
      const t = T('⚖ EXECUTION DAY', '⚖ วันประหาร'); if (a.textContent !== t) a.textContent = t; } else a?.remove();
  }
  // admin board entry lives on the admin's own profile (portal.html), not floating over the site
  function adminLink() {
    document.querySelector('.j14-adminlink')?.remove();
    const host = document.getElementById('identity'); let a = document.querySelector('.j14-adminboard');
    if (admin && host && document.getElementById('logout')) {
      if (!a) { a = document.createElement('a'); a.className = 'j14-adminboard'; a.href = 'admin.html'; a.setAttribute('data-no-translate', ''); host.after(a); }
      const t = T('⚙ ADMIN BOARD', '⚙ กระดานแอดมิน'); if (a.textContent !== t) a.textContent = t;
    } else a?.remove();
  }
  setInterval(() => { draw(); link(); adminLink(); }, 1000);
  window.custiaJudge14 = { draw, openSentence };
})();
