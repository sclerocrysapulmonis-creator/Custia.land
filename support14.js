/* CUSTIA Stage 14.45 (support14) — Report Admin · Q&A · Community support · Facebook
   Wires the index "Report Admin" / "Q&A" dock buttons and the CONTACT cards.
   Tickets are stored in Supabase (custia_tickets14) and mirrored to Google Sheets by an Apps Script.
   Signed-in players get an on-site notice when an admin answers. */
import { db } from './mail-notifications948.js?v=1415';
// Separate admin site: put its address here once it is deployed (e.g. 'https://custia-admin.vercel.app/')
const ADMIN_URL = 'https://admincustia-1db5.vercel.app/';
const H = document.documentElement, FB = 'https://www.facebook.com/share/1CRYZ7quJp/';
const T = (en, th, ko) => (H.lang === 'th' ? th : H.lang === 'ko' && ko ? ko : en);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; e.setAttribute('data-no-translate', ''); return e; };
// Direct REST calls: supabase-js getSession() can hang on some tablets when several tabs of the site
// are open (auth lock). Read the saved session ourselves and call PostgREST with fetch + timeouts.
const SB_URL = 'https://mtupbtlqbjtladkogjrq.supabase.co', SB_KEY = 'sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu', SB_STORE = 'sb-mtupbtlqbjtladkogjrq-auth-token';
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rj) => setTimeout(() => rj(Error('timeout')), ms))]);
function savedSession() { try { const v = JSON.parse(localStorage.getItem(SB_STORE) || 'null'); return v && (v.access_token ? v : v.currentSession) || null; } catch { return null; } }
async function token() {
  let s = savedSession(); if (!s) return null;
  if (s.expires_at && s.expires_at * 1000 < Date.now() + 30000) { try { await withTimeout(db.auth.refreshSession(), 5000); } catch {} s = savedSession(); }
  return s && s.access_token || null;
}
async function call(n, a) {
  const t = await token();
  const r = await withTimeout(fetch(SB_URL + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + (t || SB_KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) }), 12000);
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch { j = txt; }
  if (!r.ok) throw Error((j && (j.message || j.hint)) || ('HTTP ' + r.status)); return j;
}

const fmt = t => t ? new Date(t).toLocaleString(H.lang === 'th' ? 'th-TH' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
let session = savedSession(); if (session) { checkAnswers(); adminEntry(); }
db.auth.onAuthStateChange((_e, s) => { const had = !!session; session = s || savedSession(); if (s && !had) { adminEntry(); } if (s) setTimeout(bridgeToAdmin, 200); });

/* Sign-in bridge for the separate admin site: it sends admins to portal.html?to=admin; once signed in here
   (and confirmed admin) we hand the session back to ADMIN_URL in the URL fragment (never sent to a server). */
try { if (/[?&]to=admin\b/.test(location.search)) localStorage.setItem('custia.toAdmin', String(Date.now())); } catch {}
async function bridgeToAdmin() {
  let t = 0; try { t = +localStorage.getItem('custia.toAdmin') || 0; } catch {}
  if (!t || Date.now() - t > 10 * 60e3 || !/^https:/.test(ADMIN_URL)) return;
  const s = savedSession(); if (!s || !s.access_token) return;
  let ok = false; try { ok = (await call('custia_is_admin14')) === true; } catch {}
  try { localStorage.removeItem('custia.toAdmin'); } catch {}
  if (!ok) { alert(T('This account is not an admin.', 'บัญชีนี้ไม่ใช่แอดมิน')); return; }
  location.replace(ADMIN_URL + '#sb=' + encodeURIComponent(btoa(JSON.stringify({ a: s.access_token }))));
}
setTimeout(bridgeToAdmin, 300); [1500, 4000].forEach(ms => setTimeout(bridgeToAdmin, ms));

/* "⚙ ADMIN BOARD" on the admin's own profile (portal.html) — runs after the session is ready */
let isAdmin = false;
async function adminEntry() {
  try { isAdmin = (await call('custia_is_admin14')) === true; } catch { isAdmin = false; }
  const put = () => {
    const host = document.getElementById('identity'); if (!host || !document.getElementById('logout')) return;
    let a = document.querySelector('.j14-adminboard');
    if (isAdmin) { if (!a) { a = document.createElement('a'); a.className = 'j14-adminboard'; a.setAttribute('data-no-translate', ''); host.after(a); } a.href = ADMIN_URL; if (/^https?:/.test(ADMIN_URL)) { a.target = '_blank'; a.rel = 'noopener';
      // hand the current sign-in to the admin site directly (no second Discord login needed)
      a.onclick = e => { if (!savedSession()) return; e.preventDefault();
        const w = window.open('about:blank', '_blank');            // open now (popup rules), fill after a fresh token
        token().then(t => { const url = t ? ADMIN_URL + '#sb=' + encodeURIComponent(btoa(JSON.stringify({ a: t }))) : ADMIN_URL; if (w) w.location.href = url; else location.href = url; }); }; } a.textContent = T('⚙ ADMIN BOARD', '⚙ กระดานแอดมิน', '⚙ 관리자 보드'); }
    else a?.remove();
  };
  put(); [500, 1500, 4000].forEach(t => setTimeout(put, t));
  new MutationObserver(() => { if (isAdmin && !document.querySelector('.j14-adminboard')) put(); }).observe(document.body, { childList: true, subtree: true });
}
window.__custiaAdminCheck = async () => ({ signedIn: !!session, admin: !!(await call('custia_is_admin14').catch(() => false)) });

function shell(kind, title, sub) {
  document.querySelector('.s14-dlg')?.remove();
  const d = el('dialog', 's14-dlg s14-' + kind); const box = el('div', 's14-box');
  const hd = el('div', 's14-hd'); const tt = el('div'); tt.append(el('small', '', 'CUSTIA · ' + T('INFORMATION TERMINAL', 'ศูนย์ข้อมูล', '정보 터미널')), el('h2', '', title)); if (sub) tt.append(el('p', '', sub));
  const x = el('button', 's14-x', '×'); x.type = 'button'; x.setAttribute('aria-label', T('Close', 'ปิด', '닫기')); x.onclick = () => d.close();
  hd.append(tt, x); box.append(hd); d.append(box); document.body.append(d);
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.showModal(); return box;
}
const field = (label, input) => { const l = el('label', 's14-lab', label); l.append(input); return l; };
const inp = (ph, max, type) => { const i = el(type === 'area' ? 'textarea' : 'input', 's14-in'); if (type && type !== 'area') i.type = type; if (type === 'area') i.rows = 6; i.placeholder = ph || ''; if (max) i.maxLength = max; return i; };
const ERR = () => ({ body: T('Please write at least a few words.', 'กรุณาเขียนรายละเอียดอย่างน้อยสักหน่อย'), discord: T('Please enter your Discord username.', 'กรุณากรอกชื่อผู้ใช้ Discord'), email: T('Please enter a valid e-mail address.', 'กรุณากรอกอีเมลให้ถูกต้อง'), rate_limited: T('Too many messages — please wait a little.', 'ส่งบ่อยเกินไป กรุณารอสักครู่') });

function done(box, code, kind) {
  box.querySelectorAll('.s14-form').forEach(n => n.remove());
  const ok = el('div', 's14-done'); ok.append(el('b', '', T('SENT', 'ส่งแล้ว', '전송됨')), el('span', 's14-code', code),
    el('p', '', kind === 'report'
      ? (session ? T('The admins will review it. You will get a notice on this site when they answer.', 'แอดมินจะตรวจสอบ เมื่อตอบแล้วจะมีแจ้งเตือนบนเว็บนี้') : T('Keep this code — open Report Admin → "Check a ticket" to see the answer.', 'เก็บรหัสนี้ไว้ แล้วกด Report Admin → "ตรวจสอบรหัส" เพื่อดูคำตอบ'))
      : T('The answer will be sent to your e-mail. Keep the code for reference.', 'คำตอบจะถูกส่งไปที่อีเมลของคุณ เก็บรหัสนี้ไว้อ้างอิง')));
  const c = el('button', 's14-btn', T('CLOSE', 'ปิด', '닫기')); c.type = 'button'; c.onclick = () => box.closest('dialog').close(); ok.append(c); box.append(ok);
}

function openReport() {
  const box = shell('report', T('REPORT ADMIN', 'รายงานแอดมิน', '관리자 신고'), T('Report a problem, a bug, or something that is wrong. Only admins can read it.', 'แจ้งปัญหา บั๊ก หรือสิ่งที่ผิดปกติ เฉพาะแอดมินที่อ่านได้', '문제나 버그를 신고하세요. 관리자만 볼 수 있습니다.'));
  const tabs = el('div', 's14-tabs'); const f = el('div', 's14-form');
  const tab = (txt, fn, on) => { const b = el('button', 's14-tab', txt); b.type = 'button'; b.setAttribute('aria-pressed', String(!!on)); b.onclick = () => { tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(); }; return b; };
  const write = () => {
    f.replaceChildren();
    const dc = inp(T('e.g. custia_player', 'เช่น custia_player'), 64); const topic = el('select', 's14-in');
    [['Bug', T('Bug / website error', 'บั๊ก / เว็บผิดพลาด')], ['Player', T('Player behaviour', 'พฤติกรรมผู้เล่น')], ['Character', T('Character / data is wrong', 'ข้อมูลตัวละครผิด')], ['Other', T('Other', 'อื่นๆ')]].forEach(([v, l]) => topic.append(new Option(l, v)));
    const body = inp(T('What happened? Where? When?', 'เกิดอะไรขึ้น? ที่ไหน? เมื่อไหร่?'), 4000, 'area');
    const msg = el('p', 's14-msg'); const go = el('button', 's14-btn', T('SEND REPORT', 'ส่งรายงาน', '신고 보내기')); go.type = 'button';
    go.onclick = async () => { go.disabled = true; msg.textContent = '…';
      try { const r = await call('custia_ticket14_submit', { p_kind: 'report', p_discord: dc.value, p_email: '', p_topic: topic.value, p_body: body.value });
        if (r?.status === 'sent') { done(box, r.code, 'report'); tabs.remove(); } else msg.textContent = ERR()[r?.status] || r?.status; } catch (e) { msg.textContent = e.message; } go.disabled = false; };
    f.append(field(T('DISCORD USERNAME *', 'ชื่อผู้ใช้ DISCORD *', '디스코드 사용자명 *'), dc), field(T('TOPIC', 'หัวข้อ', '주제'), topic), field(T('REPORT *', 'รายละเอียดรายงาน *', '신고 내용 *'), body), go, msg);
  };
  const mine = async () => {
    f.replaceChildren(el('p', 's14-hint', '…'));
    if (session) { let list = []; try { list = (await call('custia_ticket14_mine')) || []; } catch (e) { f.replaceChildren(el('p', 's14-msg', e.message)); return; }
      f.replaceChildren(); if (!list.length) f.append(el('p', 's14-hint', T('You have not sent anything yet.', 'คุณยังไม่ได้ส่งอะไรเลย')));
      list.forEach(t => f.append(ticket(t))); try { await call('custia_ticket14_seen'); } catch {} return; }
    f.replaceChildren(); const code = inp('R-XXXXXX', 12); const msg = el('div'); const go = el('button', 's14-btn', T('CHECK', 'ตรวจสอบ', '확인')); go.type = 'button';
    go.onclick = async () => { msg.replaceChildren(); try { const t = await call('custia_ticket14_lookup', { p_code: code.value }); msg.append(t ? ticket(t) : el('p', 's14-msg', T('No ticket with this code.', 'ไม่พบรหัสนี้'))); } catch (e) { msg.append(el('p', 's14-msg', e.message)); } };
    f.append(field(T('TICKET CODE', 'รหัสรายงาน / คำถาม', '티켓 코드'), code), go, msg);
  };
  tabs.append(tab(T('NEW REPORT', 'เขียนรายงาน', '새 신고'), write, true), tab(session ? T('MY REPORTS & ANSWERS', 'รายงานของฉัน / คำตอบ', '내 신고') : T('CHECK A TICKET', 'ตรวจสอบรหัส', '티켓 확인'), mine));
  box.append(tabs, f); write();
}
function ticket(t) {
  const c = el('div', 's14-ticket is-' + t.status);
  const top = el('div', 's14-ttop'); top.append(el('b', '', t.code), el('span', 's14-badge', ({ open: T('WAITING', 'รอคำตอบ'), answered: T('ANSWERED', 'ตอบแล้ว'), closed: T('CLOSED', 'ปิดแล้ว') })[t.status] || t.status));
  c.append(top, el('small', '', fmt(t.created_at) + (t.topic ? ' · ' + t.topic : '')));
  if (t.body) c.append(el('p', 's14-q', t.body));
  if (t.answer) { const a = el('div', 's14-a'); a.append(el('small', '', T('ADMIN ANSWER', 'คำตอบจากแอดมิน') + (t.answered_at ? ' · ' + fmt(t.answered_at) : '')), el('p', '', t.answer)); c.append(a); }
  return c;
}

function openQA() {
  const box = shell('qa', T('Q&A', 'ถาม-ตอบ', '질문과 답변'), T('Ask the team anything about Custia. The answer is sent to your e-mail.', 'ถามทีมงานได้ทุกเรื่องเกี่ยวกับคัสเตีย คำตอบจะส่งไปที่อีเมลของคุณ', '커스티아에 대해 무엇이든 물어보세요. 답변은 이메일로 보내드립니다.'));
  const f = el('div', 's14-form');
  const em = inp('name@example.com', 200, 'email'); em.autocomplete = 'email'; const dc = inp(T('optional', 'ไม่บังคับ'), 64);
  const body = inp(T('Your question…', 'คำถามของคุณ…', '질문…'), 4000, 'area');
  const msg = el('p', 's14-msg'); const go = el('button', 's14-btn', T('SEND QUESTION', 'ส่งคำถาม', '질문 보내기')); go.type = 'button';
  go.onclick = async () => { go.disabled = true; msg.textContent = '…';
    try { const r = await call('custia_ticket14_submit', { p_kind: 'question', p_discord: dc.value, p_email: em.value, p_topic: 'Q&A', p_body: body.value });
      if (r?.status === 'sent') done(box, r.code, 'question'); else msg.textContent = ERR()[r?.status] || r?.status; } catch (e) { msg.textContent = e.message; } go.disabled = false; };
  f.append(field(T('E-MAIL FOR THE ANSWER *', 'อีเมลสำหรับรับคำตอบ *', '답변 받을 이메일 *'), em), field(T('DISCORD (optional)', 'DISCORD (ไม่บังคับ)', '디스코드 (선택)'), dc), field(T('QUESTION *', 'คำถาม *', '질문 *'), body),
    el('p', 's14-hint', T('Your e-mail is only used to reply to this question.', 'อีเมลใช้สำหรับตอบคำถามนี้เท่านั้น', '이메일은 답변에만 사용됩니다.')), go, msg);
  box.append(f);
}

async function openDonate() {
  const box = shell('donate', T('COMMUNITY SUPPORT', 'สนับสนุนทีมงาน', '팀 후원'), T('Thank you for helping the Custia team keep the community running.', 'ขอบคุณที่ช่วยสนับสนุนทีมงานคัสเตียให้ดูแลคอมมูนิตี้ต่อไป', '커스티아 팀을 응원해 주셔서 감사합니다.'));
  const f = el('div', 's14-form'); box.append(f);
  let d = {}; try { d = ((await call('custia_site14_settings')) || {}).donate || {}; } catch {}
  if (d.text) d.text.split('\n').forEach(line => f.append(el('p', 's14-dtext', line)));
  if (d.url) { const a = el('a', 's14-btn s14-link', T('OPEN SUPPORT PAGE ↗', 'เปิดหน้าสนับสนุน ↗', '후원 페이지 열기 ↗')); a.href = d.url; a.target = '_blank'; a.rel = 'noopener'; f.append(a); }
  if (!d.text && !d.url) f.append(el('p', 's14-hint', T('Support details will be announced soon.', 'รายละเอียดการสนับสนุนจะแจ้งเร็วๆ นี้', '후원 안내는 곧 공지됩니다.')));
}

/* on-site notice when an admin answered */
async function checkAnswers() {
  let list = []; try { list = (await call('custia_ticket14_mine')) || []; } catch { return; }
  const n = list.filter(t => t.status !== 'open' && t.answer && !t.seen).length; if (!n) return;
  const c = el('div', 's14-notice'); c.append(el('b', '', T('ADMIN REPLIED', 'แอดมินตอบแล้ว', '관리자 답변')), el('span', '', T(n + ' new answer(s) to your report / question.', 'มีคำตอบใหม่ ' + n + ' รายการ', '새 답변 ' + n + '개')));
  const v = el('button', 's14-btn', T('VIEW', 'ดูคำตอบ', '보기')); v.type = 'button'; v.onclick = () => { c.remove(); openReport(); setTimeout(() => document.querySelectorAll('.s14-tab')[1]?.click(), 30); };
  const x = el('button', 's14-x', '×'); x.type = 'button'; x.onclick = () => c.remove(); c.append(v, x); document.body.append(c);
}

/* wiring */
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#terminal-report, #terminal-qa, [data-contact]'); if (!b) return;
  const k = b.id === 'terminal-report' ? 'report' : b.id === 'terminal-qa' ? 'qa' : b.dataset.contact;
  const map = { report: openReport, qa: openQA, 'General inquiries': openQA, 'Community support': openDonate, 'Discord community': () => window.open(FB, '_blank', 'noopener'), 'Facebook page': () => window.open(FB, '_blank', 'noopener') };
  if (!map[k]) return; e.preventDefault(); e.stopImmediatePropagation(); map[k]();
}, true);
function relabel() {
  const fb = document.querySelector('[data-contact="Discord community"], [data-contact="Facebook page"]');
  if (fb) { fb.dataset.contact = 'Facebook page'; const t = T('03 / COMMUNITY FACEBOOK PAGE ', '03 / เพจเฟซบุ๊กคอมมูนิตี้ ', '03 / 커뮤니티 페이스북 '); if (!fb.firstChild || fb.firstChild.textContent !== t) { fb.setAttribute('data-no-translate', ''); fb.replaceChildren(document.createTextNode(t), Object.assign(document.createElement('span'), { textContent: '↗' })); } }
  const st = document.getElementById('contactstatus'); const s = T('REPORTS & QUESTIONS GO STRAIGHT TO THE ADMINS', 'รายงานและคำถามส่งถึงแอดมินโดยตรง', '신고와 질문은 관리자에게 바로 전달됩니다');
  if (st && st.textContent !== s) { st.setAttribute('data-no-translate', ''); st.textContent = s; }
}
relabel(); new MutationObserver(relabel).observe(H, { attributes: true, attributeFilter: ['lang'] });
window.custiaSupport14 = { openReport, openQA, openDonate };
