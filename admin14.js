/* CUSTIA Stage 14.43 — Admin board (admins only: custia_private.admins)
   switches (character creation, minigames) · post announcement · delete characters · accounts (delete) */
import { db } from './mail-notifications948.js?v=1415';
const H = document.documentElement;
try { const l = localStorage.getItem('custia.language'); H.lang = l === 'th' ? 'th' : 'en'; } catch {}
const T = (e, t) => H.lang === 'th' ? t : e, $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
async function call(n, a) { const r = await db.rpc(n, a || {}); if (r.error) throw Error(r.error.message); return r.data; }
const fmt = t => t ? new Date(t).toLocaleString(H.lang === 'th' ? 'th-TH' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const toast = t => { const e = el('div', 'a14-toast', t); document.body.append(e); setTimeout(() => e.classList.add('on'), 10); setTimeout(() => { e.classList.remove('on'); setTimeout(() => e.remove(), 300); }, 2600); };
const ask = (msg, key) => { const v = prompt(msg + '\n\n' + T('Type to confirm: ', 'พิมพ์เพื่อยืนยัน: ') + key); return v != null && v.trim().toLowerCase() === String(key).trim().toLowerCase(); };

async function boot() {
  const main = $('#a14');
  const s = (await db.auth.getSession()).data.session;
  if (!s) { main.replaceChildren(el('p', 'a14-deny', T('Please sign in with an admin account.', 'กรุณาเข้าสู่ระบบด้วยบัญชีแอดมิน'))); return; }
  let ok = false; try { ok = !!(await call('custia_is_admin14')); } catch {}
  if (!ok) { main.replaceChildren(el('p', 'a14-deny', T('Admins only.', 'เฉพาะแอดมินเท่านั้น'))); return; }
  main.replaceChildren(); [switches(), poster(), tickets(), support(), chars(), users()].forEach(p => main.append(p));
}

function panel(title, sub) { const p = el('section', 'a14-panel'); const h = el('header'); h.append(el('h2', '', title)); if (sub) h.append(el('p', '', sub)); p.append(h); return p; }

/* 1. switches */
function switches() {
  const p = panel(T('SITE SWITCHES', 'สวิตช์ของเว็บ'), T('Admins are never blocked by these.', 'แอดมินไม่ถูกล็อกด้วยสวิตช์เหล่านี้'));
  const list = el('div', 'a14-sw'); p.append(list);
  const ROWS = [
    ['creation_open', T('Character creation', 'การสร้างตัวละคร'), T('OFF = players can sign in but cannot create new characters.', 'ปิด = ล็อกอินได้ แต่สร้างตัวละครใหม่ไม่ได้')],
    ['game_treatment', T('Minigame · Doctor treatment', 'มินิเกม · การรักษาของหมอ'), T('OFF = treatment games show "under maintenance".', 'ปิด = มินิเกมรักษาขึ้นว่ากำลังปรับปรุง')],
    ['game_execution', T('Minigame · Execution Day', 'มินิเกม · วันประหาร'), T('OFF = the Execution Day page is closed for updates.', 'ปิด = หน้าวันประหารปิดปรับปรุง')],
    ['mg_doc', T('Mini Games · Simulate as Prison Doctor', 'ช่องมินิเกม · SIMULATE AS PRISON DOCTOR'), T('OFF = the cabinet shows "Updating" and the game page is closed.', 'ปิด = ตู้เกมขึ้นว่ากำลังอัปเดต และเข้าหน้าเกมไม่ได้')],
    ['mg_cal', T('Mini Games · Calendar', 'ช่องมินิเกม · CALENDAR'), T('OFF = the cabinet shows "Updating" and the game page is closed.', 'ปิด = ตู้เกมขึ้นว่ากำลังอัปเดต และเข้าหน้าเกมไม่ได้')],
    ['mg_e3', T('Mini Games · Zone-E-3', 'ช่องมินิเกม · ZONE-E-3'), T('OFF = the cabinet shows "Updating" and the game page is closed.', 'ปิด = ตู้เกมขึ้นว่ากำลังอัปเดต และเข้าหน้าเกมไม่ได้')],
    ['mg_gh', T('Mini Games · Custia Greenhouse', 'ช่องมินิเกม · CUSTIA GREENHOUSE'), T('OFF = the cabinet shows "Updating" and the game page is closed.', 'ปิด = ตู้เกมขึ้นว่ากำลังอัปเดต และเข้าหน้าเกมไม่ได้')],
  ];
  (async () => {
    let st = {}; try { st = (await call('custia_site14_settings')) || {}; } catch (e) { list.append(el('p', 'a14-msg', e.message)); return; }
    for (const [k, name, help] of ROWS) {
      const row = el('label', 'a14-row'); const txt = el('div'); txt.append(el('b', '', name), el('small', '', help));
      const sw = el('input', 'a14-toggle'); sw.type = 'checkbox'; sw.role = 'switch'; sw.checked = st[k] !== false;
      const stt = el('span', 'a14-state', sw.checked ? T('ON', 'เปิด') : T('OFF', 'ปิด'));
      sw.onchange = async () => { sw.disabled = true; try { const r = await call('custia_admin14_set', { p_key: k, p_value: sw.checked }); if (r?.status !== 'ok') throw Error(r?.status); stt.textContent = sw.checked ? T('ON', 'เปิด') : T('OFF', 'ปิด'); toast(name + ' · ' + stt.textContent); } catch (e) { sw.checked = !sw.checked; toast(e.message); } sw.disabled = false; };
      row.append(txt, stt, sw); list.append(row);
    }
  })();
  return p;
}

/* 2. announcement */
function poster() {
  const p = panel(T('POST AN ANNOUNCEMENT', 'ลงประกาศ'), T('Published immediately for everyone (also pops up on open).', 'ประกาศทันทีให้ทุกคนเห็น และเด้งแจ้งเตือนตอนเปิดเว็บ'));
  const f = el('div', 'a14-form');
  const t = el('input', 'a14-in'); t.maxLength = 150; t.placeholder = T('Title', 'หัวข้อ');
  const d = el('textarea', 'a14-in'); d.rows = 6; d.placeholder = T('Details', 'รายละเอียด');
  const cat = el('select', 'a14-in'); ['Official', 'General', 'Event', 'Security', 'Training', 'Medical', 'System', 'Execution'].forEach(c => cat.append(new Option(c, c)));
  const role = el('select', 'a14-in'); [['Clairvoyant', 'Clairvoyant · gold'], ['Manager', 'Manager · archive'], ['Guard', 'Guard · hologram'], ['Teacher', 'Teacher · pink'], ['Doctor', 'Doctor · medical'], ['Judge', 'Judge · court']].forEach(([v, l]) => role.append(new Option(l, v)));
  const pin = el('label', 'a14-chk'); const pc = el('input'); pc.type = 'checkbox'; pin.append(pc, el('span', '', T('Pin to top', 'ปักหมุดไว้บนสุด')));
  const row = el('div', 'a14-grid2'); const l1 = el('label', 'a14-lab', T('CATEGORY', 'หมวด')); l1.append(cat); const l2 = el('label', 'a14-lab', T('PAPER STYLE (as)', 'รูปแบบกระดาษ (ในนามของ)')); l2.append(role); row.append(l1, l2);
  const msg = el('p', 'a14-msg'); const go = el('button', 'a14-btn', T('PUBLISH', 'ประกาศ')); go.type = 'button';
  go.onclick = async () => { go.disabled = true; msg.textContent = '…';
    try { const r = await call('custia_admin14_post', { p_title: t.value, p_details: d.value, p_category: cat.value, p_role: role.value, p_pinned: pc.checked });
      if (r?.status === 'posted') { msg.textContent = T('Published.', 'ประกาศแล้ว'); t.value = d.value = ''; toast(T('Announcement published', 'ลงประกาศแล้ว')); }
      else msg.textContent = ({ title: T('Write a title.', 'กรอกหัวข้อ'), details: T('Write the details.', 'กรอกรายละเอียด') })[r?.status] || r?.status;
    } catch (e) { msg.textContent = e.message; } go.disabled = false; };
  f.append(t, d, row, pin, go, msg); p.append(f); return p;
}

/* 3. characters */
function chars() {
  const p = panel(T('CHARACTERS', 'ตัวละคร'), T('Delete removes the character and everything attached (file, relationships, health…).', 'ลบแล้วข้อมูลที่ผูกกับตัวละครจะหายทั้งหมด (แฟ้ม ความสัมพันธ์ สุขภาพ ฯลฯ)'));
  const q = el('input', 'a14-in a14-search'); q.placeholder = T('Search name / number / owner…', 'ค้นหาชื่อ / หมายเลข / เจ้าของ…');
  const tb = el('div', 'a14-list'); p.append(q, tb); let all = [];
  const draw = () => { const k = q.value.trim().toLowerCase(); tb.replaceChildren();
    const rows = all.filter(c => !k || [c.name, c.number, c.owner_name, c.type].join(' ').toLowerCase().includes(k));
    if (!rows.length) tb.append(el('p', 'a14-empty', T('No characters.', 'ไม่มีตัวละคร')));
    for (const c of rows) {
      const r = el('div', 'a14-item'); const info = el('div');
      info.append(el('b', '', c.name + (c.number ? ' · #' + c.number : '')), el('small', '', [c.type.toUpperCase(), c.seven ? 'THE SEVEN' : '', c.npc ? 'NPC' : '', c.life === 'dead' ? '✝ DEAD' : '', T('owner: ', 'เจ้าของ: ') + (c.owner_name || '—')].filter(Boolean).join(' · ')));
      const del = el('button', 'a14-del', T('DELETE', 'ลบ')); del.type = 'button';
      del.onclick = async () => { if (!ask(T('Delete character ', 'ลบตัวละคร ') + c.name + '?', c.name)) return;
        try { const res = await call('custia_admin14_delete_char', { p_character: c.id }); if (res?.status === 'deleted') { all = all.filter(x => x.id !== c.id); draw(); toast(T('Deleted ', 'ลบแล้ว ') + c.name); } else toast(res?.message || res?.status); } catch (e) { toast(e.message); } };
      r.append(info, del); tb.append(r);
    } };
  q.oninput = draw;
  (async () => { try { all = (await call('custia_admin14_chars')) || []; draw(); } catch (e) { tb.append(el('p', 'a14-msg', e.message)); } })();
  return p;
}

/* 4. accounts */
function users() {
  const p = panel(T('ACCOUNTS', 'บัญชีผู้ใช้'), T('Usernames only (no e-mails). Deleting an account also deletes all of its characters. Admin accounts cannot be deleted here.', 'แสดงเฉพาะชื่อผู้ใช้ (ไม่แสดงอีเมล) ลบบัญชีแล้วตัวละครทั้งหมดของบัญชีนั้นจะถูกลบด้วย บัญชีแอดมินลบจากที่นี่ไม่ได้'));
  const q = el('input', 'a14-in a14-search'); q.placeholder = T('Search username…', 'ค้นหาชื่อผู้ใช้…');
  const sum = el('p', 'a14-sum'); const tb = el('div', 'a14-list'); p.append(q, sum, tb); let all = [];
  const name = u => u.username || u.nickname || ('(' + T('no username', 'ไม่มีชื่อผู้ใช้') + ') ' + u.id.slice(0, 8));
  const draw = () => { const k = q.value.trim().toLowerCase(); tb.replaceChildren();
    sum.textContent = T('Accounts: ', 'บัญชีทั้งหมด: ') + all.length + ' · ' + T('with characters: ', 'มีตัวละคร: ') + all.filter(u => u.chars > 0).length;
    for (const u of all.filter(u => !k || name(u).toLowerCase().includes(k) || String(u.nickname || '').toLowerCase().includes(k))) {
      const r = el('div', 'a14-item'); const info = el('div');
      const badges = [u.admin ? 'ADMIN' : '', u.staff ? u.staff.toUpperCase() : '', u.unlimited ? T('UNLIMITED', 'ไม่จำกัด') : ''].filter(Boolean);
      info.append(el('b', '', name(u) + (badges.length ? '  · ' + badges.join(' · ') : '')),
        el('small', '', T('characters ', 'ตัวละคร ') + u.chars + (u.unlimited ? ' / ∞' : ' / 2') + ' · ' + T('joined ', 'สมัคร ') + fmt(u.joined) + ' · ' + T('last sign-in ', 'เข้าล่าสุด ') + fmt(u.last_sign_in)));
      r.append(info);
      /* Stage 14.58: unlimited characters toggle (admins are always unlimited) */
      if (!u.admin) { const un = el('button', 'a14-btn a14-unl' + (u.unlimited ? ' on' : ''), u.unlimited ? T('∞ UNLIMITED · ON', '∞ ไม่จำกัด · เปิด') : T('∞ MAKE UNLIMITED', '∞ ให้สร้างไม่จำกัด')); un.type = 'button';
        un.setAttribute('aria-pressed', u.unlimited ? 'true' : 'false');
        un.title = T('Let this account create more than 2 characters', 'ให้บัญชีนี้สร้างตัวละครได้เกิน 2 ตัว');
        un.onclick = async () => { un.disabled = true;
          try { const res = await call('custia_admin14_unlimited', { p_user: u.id, p_on: !u.unlimited });
            if (res?.status === 'ok') { u.unlimited = !!res.unlimited; draw(); toast(u.unlimited ? T('Unlimited characters ON for ', 'เปิดสร้างไม่จำกัดให้ ') + name(u) : T('Back to 2 characters for ', 'กลับเป็นจำกัด 2 ตัวให้ ') + name(u)); }
            else toast(res?.status || 'error'); } catch (e) { toast(e.message); } finally { un.disabled = false; } };
        r.append(un); }
      if (!u.admin) { const del = el('button', 'a14-del', T('DELETE ACCOUNT', 'ลบบัญชี')); del.type = 'button';
        del.onclick = async () => { if (!ask(T('Delete account ', 'ลบบัญชี ') + name(u) + T(' and its ', ' และตัวละคร ') + u.chars + T(' character(s)? This cannot be undone.', ' ตัว? ย้อนกลับไม่ได้'), u.username || u.id.slice(0, 8))) return;
          try { const res = await call('custia_admin14_delete_user', { p_user: u.id }); if (res?.status === 'deleted') { all = all.filter(x => x.id !== u.id); draw(); toast(T('Account deleted', 'ลบบัญชีแล้ว')); }
            else toast(({ owns_sanguis: T('This account owns Sanguis — protected.', 'บัญชีนี้เป็นเจ้าของ Sanguis — ป้องกันไว้'), is_admin: T('Admins cannot be deleted.', 'ลบแอดมินไม่ได้'), self: T('You cannot delete yourself.', 'ลบบัญชีตัวเองไม่ได้') })[res?.status] || res?.status); } catch (e) { toast(e.message); } };
        r.append(del); }
      tb.append(r);
    } };
  q.oninput = draw;
  (async () => { try { all = (await call('custia_admin14_users')) || []; draw(); } catch (e) { tb.append(el('p', 'a14-msg', e.message)); } })();
  return p;
}


/* 5. reports & questions */
function tickets() {
  const p = panel(T('REPORTS & QUESTIONS', 'รายงานและคำถาม'), T('From "Report Admin" and "Q&A". Answers to reports show on the site; answers to questions are e-mailed by the Google Sheet script.', 'จากปุ่ม Report Admin และ Q&A · คำตอบรายงานจะแจ้งบนเว็บ · คำตอบคำถามจะส่งอีเมลผ่านสคริปต์ Google Sheet'));
  p.classList.add('a14-wide');
  const bar = el('div', 'a14-tabs'); const tb = el('div', 'a14-list'); p.append(bar, tb); let all = [], f = 'open';
  const tab = (k, txt) => { const b = el('button', 'a14-tab', txt); b.type = 'button'; b.onclick = () => { f = k; draw(); }; return b; };
  const draw = () => {
    bar.replaceChildren(...[['open', T('OPEN', 'รอตอบ')], ['report', T('REPORTS', 'รายงาน')], ['question', T('QUESTIONS', 'คำถาม')], ['all', T('ALL', 'ทั้งหมด')]].map(([k, t]) => { const b = tab(k, t + ' · ' + all.filter(x => k === 'all' || (k === 'open' ? x.status === 'open' : x.kind === k)).length); b.setAttribute('aria-pressed', String(f === k)); return b; }));
    tb.replaceChildren(); const rows = all.filter(x => f === 'all' || (f === 'open' ? x.status === 'open' : x.kind === f));
    if (!rows.length) tb.append(el('p', 'a14-empty', T('Nothing here.', 'ไม่มีรายการ')));
    for (const t of rows) {
      const r = el('div', 'a14-ticket is-' + t.status);
      const who = [t.kind === 'report' ? 'REPORT' : 'QUESTION', t.discord ? 'Discord: ' + t.discord : '', t.email || '', t.username ? T('account: ', 'บัญชี: ') + t.username : T('guest', 'ไม่ได้ล็อกอิน')].filter(Boolean).join(' · ');
      const head = el('div', 'a14-thead'); head.append(el('b', '', t.code + (t.topic && t.topic !== 'Q&A' ? ' · ' + t.topic : '')), el('span', 'a14-badge', t.status.toUpperCase()));
      r.append(head, el('small', '', who + ' · ' + fmt(t.created_at)), el('p', 'a14-body', t.body));
      const ans = el('textarea', 'a14-in'); ans.rows = 3; ans.value = t.answer || ''; ans.placeholder = T('Write the answer…', 'เขียนคำตอบ…');
      const row = el('div', 'a14-row2'); const save = el('button', 'a14-btn', T('SEND ANSWER', 'ส่งคำตอบ')); save.type = 'button'; const close = el('button', 'a14-del', T('CLOSE', 'ปิดเรื่อง')); close.type = 'button';
      const act = async c => { save.disabled = close.disabled = true; try { const res = await call('custia_admin14_answer', { p_id: t.id, p_answer: ans.value, p_close: c }); if (res?.status !== 'ok') throw Error(res?.status); t.answer = ans.value; t.status = c ? 'closed' : (ans.value.trim() ? 'answered' : t.status); toast(T('Saved', 'บันทึกแล้ว')); draw(); } catch (e) { toast(e.message); save.disabled = close.disabled = false; } };
      save.onclick = () => act(false); close.onclick = () => act(true);
      row.append(save, close); r.append(ans, row);
      if (t.kind === 'question') r.append(el('small', 'a14-mail', t.emailed_at ? T('E-mailed ', 'ส่งอีเมลแล้ว ') + fmt(t.emailed_at) : T('Not e-mailed yet (the Sheet script sends it on its next run).', 'ยังไม่ได้ส่งอีเมล (สคริปต์ Google Sheet จะส่งในรอบถัดไป)')));
      tb.append(r);
    }
  };
  (async () => { try { all = (await call('custia_admin14_tickets')) || []; draw(); } catch (e) { tb.append(el('p', 'a14-msg', e.message)); } })();
  return p;
}

/* 6. community support + google sheet key */
function support() {
  const p = panel(T('COMMUNITY SUPPORT · GOOGLE SHEET', 'สนับสนุนทีมงาน · GOOGLE SHEET'), T('What players see when they press "Community support", and the key for the Google Sheet script.', 'ข้อความที่ผู้เล่นเห็นเมื่อกด "Community support" และกุญแจสำหรับสคริปต์ Google Sheet'));
  const f = el('div', 'a14-form'); p.append(f);
  const txt = el('textarea', 'a14-in'); txt.rows = 4; txt.placeholder = T('e.g. Bank / PromptPay details, thank-you message…', 'เช่น เลขบัญชี / พร้อมเพย์ ข้อความขอบคุณ…');
  const url = el('input', 'a14-in'); url.type = 'url'; url.placeholder = 'https://ko-fi.com/…';
  const msg = el('p', 'a14-msg'); const save = el('button', 'a14-btn', T('SAVE SUPPORT INFO', 'บันทึกข้อมูลสนับสนุน')); save.type = 'button';
  save.onclick = async () => { save.disabled = true; try { const r = await call('custia_admin14_set', { p_key: 'donate', p_value: { text: txt.value.trim(), url: url.value.trim() } }); if (r?.status !== 'ok') throw Error(r?.status); toast(T('Saved', 'บันทึกแล้ว')); } catch (e) { msg.textContent = e.message; } save.disabled = false; };
  const keyBox = el('div', 'a14-key'); const show = el('button', 'a14-del', T('SHOW SHEET KEY', 'แสดงกุญแจ SHEET')); show.type = 'button';
  show.onclick = async () => { try { const k = await call('custia_admin14_sheet_token'); keyBox.replaceChildren(el('code', '', k || '—'), el('small', '', T('Paste into CUSTIA_TOKEN in the Apps Script. Keep it secret.', 'วางในช่อง CUSTIA_TOKEN ของ Apps Script ห้ามเผยแพร่'))); } catch (e) { toast(e.message); } };
  f.append(el('label', 'a14-lab', T('SUPPORT TEXT', 'ข้อความสนับสนุน')), txt, el('label', 'a14-lab', T('SUPPORT LINK (optional)', 'ลิงก์สนับสนุน (ไม่บังคับ)')), url, save, msg, show, keyBox);
  (async () => { try { const d = ((await call('custia_site14_settings')) || {}).donate || {}; txt.value = d.text || ''; url.value = d.url || ''; } catch {} })();
  return p;
}

document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { H.lang = b.dataset.lang; try { localStorage.setItem('custia.language', H.lang); } catch {} boot(); });
boot();
