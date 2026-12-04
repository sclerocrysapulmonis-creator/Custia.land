/* CUSTIA Stage 14.40 — Execution Day (LIVE).
   Clairvoyant / Judge: schedule an execution day (publishes a notice), run it: weighted draw of real living
   prisoners → Trial by Combat (d20) → the host decides SENTENCED (dead, real) / SPARED → results notice.
   Everyone signed in sees the schedule and past results. Admins can revive from the prisoner file (judge14.js). */
import { db } from './mail-notifications948.js?v=1415';
const H = document.documentElement;
try { H.lang = localStorage.getItem('custia.language') === 'th' ? 'th' : (localStorage.getItem('custia.language') || 'en'); } catch {}
const T = (e, t) => H.lang === 'th' ? t : e, $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
async function call(n, a) { const r = await db.rpc(n, a || {}); if (r.error) throw Error(r.error.message); return r.data; }
let ac = null; const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
const tone = (f, d, ty, v, at) => { const a = ctx(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
const S = { tick: () => tone(1400, .03, 'square', .03), pick: () => { tone(220, .3, 'sawtooth', .06); tone(110, .5, 'sine', .1, .05); }, gavel: () => { tone(90, .18, 'square', .18); tone(60, .3, 'sine', .2, .02); }, bell: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .5, 'sine', .08, i * .12)); }, dead: () => { tone(98, .9, 'sawtooth', .06); tone(73, 1.1, 'sine', .1, .1); } };
const fmt = t => new Date(t).toLocaleString(H.lang === 'th' ? 'th-TH' : 'en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

let host = null, signedIn = false, EV = null, POOL = [], W = {}, N = 4, picked = [], log = [], out = new Set();

function texts() {
  $('sub').textContent = T('EXECUTION DAY · LIVE', 'วันประหาร · ของจริง');
  $('warn').textContent = T('LIVE: a SENTENCED verdict really kills the character (status Dead). Admins can revive for testing from the prisoner file.', 'ของจริง: คำตัดสิน SENTENCED ทำให้ตัวละครเสียชีวิตจริง (สถานะ Dead) แอดมินชุบชีวิตเพื่อทดสอบได้ที่แฟ้มนักโทษ');
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === H.lang)));
}

async function boot() {
  texts();
  const s = (await db.auth.getSession()).data.session; signedIn = !!s;
  if (signedIn) { try { host = await call('custia_exec14_host'); } catch { host = null; } }
  try { const st = await call('custia_site14_settings'); let adm = false; if (signedIn) { try { adm = !!(await call('custia_is_admin14')); } catch {} }
    if (st && st.game_execution === false && !adm) { $('setup').replaceChildren(el('p', 'j-k', T('CLOSED FOR AN UPDATE', 'ปิดปรับปรุงชั่วคราว')), el('p', 'j-small', T('The Execution Day minigame is being updated by the admins. Please come back later.', 'มินิเกมวันประหารกำลังถูกอัปเดตโดยแอดมิน กรุณากลับมาใหม่ภายหลัง'))); return; }
    if (st && st.game_execution === false && adm) $('warn').textContent += T('  · ADMIN: this minigame is switched OFF for players.', '  · แอดมิน: มินิเกมนี้ปิดสำหรับผู้เล่นอยู่');
  } catch (e) {}
  home();
}

/* ---------- home: schedule + events ---------- */
async function home() {
  $('arena').hidden = true; $('board').hidden = true; const s = $('setup'); s.hidden = false; s.replaceChildren();
  if (!signedIn) { s.append(el('p', 'j-small', T('Please sign in to see the Execution Day schedule.', 'กรุณาเข้าสู่ระบบเพื่อดูตารางวันประหาร'))); return; }
  if (host) {
    s.append(el('p', 'j-k', T('SCHEDULE AN EXECUTION DAY · ', 'ลงวันประหาร · ') + host.toUpperCase()));
    const l1 = el('label', 'j-lab', T('DATE & TIME (your device time)', 'วันและเวลา (ตามเวลาเครื่อง)')); const at = el('input', 'j-in'); at.type = 'datetime-local';
    const d0 = new Date(Date.now() + 3600e3); d0.setMinutes(0, 0, 0); at.value = new Date(d0 - d0.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); l1.append(at);
    const l2 = el('label', 'j-lab', T('NOTE ON THE NOTICE', 'ข้อความในประกาศ')); const note = el('textarea', 'j-in'); note.rows = 3; note.maxLength = 1000; note.placeholder = T('e.g. All zones attend. Zone E is exempt.', 'เช่น ทุกโซนต้องเข้าร่วม'); l2.append(note);
    const msg = el('p', 'j-msg'); const go = el('button', 'j-b is-main', T('PUBLISH EXECUTION DAY ⚖', 'ประกาศวันประหาร ⚖')); go.type = 'button';
    go.onclick = async () => { if (!at.value) return; go.disabled = true; msg.textContent = '…';
      try { const r = await call('custia_exec14_schedule', { p_at: new Date(at.value).toISOString(), p_note: note.value.trim() });
        if (r?.status === 'scheduled') { S.bell(); msg.textContent = T('Published. The notice is on the announcement board.', 'ประกาศแล้ว ขึ้นบนบอร์ดประกาศเรียบร้อย'); setTimeout(home, 900); }
        else msg.textContent = ({ host_only: T('Only the Clairvoyant or a Judge.', 'เฉพาะผู้หยั่งรู้หรือผู้พิพากษา'), bad_time: T('Pick a time in the future.', 'เลือกเวลาในอนาคต') })[r?.status] || r?.status;
      } catch (e) { msg.textContent = e.message; } go.disabled = false; };
    s.append(l1, l2, go, msg);
  } else s.append(el('p', 'j-small', T('Only the Clairvoyant and Judges can schedule or run an Execution Day.', 'เฉพาะผู้หยั่งรู้และผู้พิพากษาที่ลงวันประหารและดำเนินอีเวนต์ได้')));
  s.append(el('p', 'j-k', T('EXECUTION DAYS', 'ตารางวันประหาร')));
  const box = el('div', 'j-row'); box.style.flexDirection = 'column'; box.style.alignItems = 'stretch'; s.append(box);
  let list = []; try { list = (await call('custia_exec14_list')) || []; } catch (e) { box.append(el('p', 'j-msg', e.message)); return; }
  if (!list.length) box.append(el('p', 'j-small', T('No execution day scheduled.', 'ยังไม่มีวันประหาร')));
  for (const ev of list) {
    const c = el('div', 'j-ev'); const st = el('span', 'st ' + ev.status, ({ scheduled: T('SCHEDULED', 'กำหนดไว้'), running: T('IN PROGRESS', 'กำลังดำเนินการ'), done: T('ENDED', 'จบแล้ว') })[ev.status] || ev.status);
    c.append(st, el('b', '', fmt(ev.scheduled_at)));
    if (ev.note) c.append(el('p', '', ev.note));
    if ((ev.results || []).length) { const ul = el('ul', 'j-res'); ev.results.forEach(x => ul.append(el('li', x.verdict === 'dead' ? 'dead' : '', (x.name || '?') + (x.number ? ' #' + x.number : '') + ' — ' + (x.verdict === 'dead' ? 'SENTENCED · ' + T('executed', 'ถูกประหาร') : 'SPARED · ' + T('alive', 'ไว้ชีวิต'))))); c.append(ul); }
    if (host && (ev.status === 'scheduled' || ev.status === 'running')) {
      const row = el('div', 'j-row'); const run = el('button', 'j-b is-main', ev.status === 'running' ? T('CONTINUE EVENT →', 'ดำเนินอีเวนต์ต่อ →') : T('START EVENT →', 'เริ่มอีเวนต์ →')); run.type = 'button'; run.style.flex = '1';
      run.onclick = async () => { try { const r = await call('custia_exec14_start', { p_event: ev.id }); if (r !== 'running') return alert(r); EV = ev; setup(); } catch (e) { alert(e.message); } };
      row.append(run);
      if (ev.status === 'scheduled') { const cx = el('button', 'j-b is-red', T('CANCEL', 'ยกเลิก')); cx.type = 'button'; cx.onclick = async () => { if (!confirm(T('Cancel this execution day? The notice will be archived.', 'ยกเลิกวันประหารนี้? ประกาศจะถูกเก็บเข้าคลัง'))) return; await call('custia_exec14_cancel', { p_event: ev.id }); home(); }; row.append(cx); }
      c.append(row);
    }
    box.append(c);
  }
}

/* ---------- 1. setup + weighted draw (real living prisoners) ---------- */
async function setup() {
  const s = $('setup'); s.hidden = false; $('arena').hidden = true; $('board').hidden = true; s.replaceChildren();
  s.append(el('p', 'j-k', T('EVENT · ', 'อีเวนต์ · ') + fmt(EV.scheduled_at)));
  try { POOL = ((await call('custia_exec14_pool')) || []).map(p => ({ ...p, h: hash(p.id) })); } catch (e) { s.append(el('p', 'j-msg', e.message)); return; }
  const done = new Set((EV.results || []).map(x => x.character)); POOL = POOL.filter(p => !done.has(p.id));
  const ZS = [...new Set(POOL.map(p => p.zone))].sort(); ZS.forEach((z, i) => { if (W[z] == null) W[z] = Math.min(10, 1 + i); });
  s.append(el('p', 'j-k', T('1 · DRAW · danger weight per zone', '1 · จับฉลาก · น้ำหนักความอันตรายของแต่ละโซน')));
  const z = el('div', 'j-zones'); for (const k of ZS) { const l = el('label'); const r = el('input'); r.type = 'range'; r.min = 0; r.max = 10; r.value = W[k]; r.setAttribute('aria-label', 'Zone ' + k); const v = el('small', '', String(W[k])); r.oninput = () => { W[k] = +r.value; v.textContent = r.value; }; l.append(el('b', '', k), r, v); z.append(l); }
  s.append(z, el('p', 'j-small', T('Higher number = more likely to be drawn. Tap a prisoner to exclude / include.', 'ตัวเลขยิ่งสูงยิ่งมีโอกาสถูกจับ · แตะการ์ดนักโทษเพื่อตัดออก/ใส่กลับ')));
  s.append(el('p', 'j-k', T('NUMBER OF PRISONERS', 'จำนวนนักโทษ'))); const nr = el('div', 'j-row');
  for (const n of [2, 3, 4, 6, 8]) { const b = el('button', 'j-b', String(n)); b.type = 'button'; b.setAttribute('aria-pressed', String(n === N)); b.onclick = () => { N = n; setup(); }; nr.append(b); } s.append(nr);
  const pool = el('div', 'j-pool');
  const cards = POOL.map(p => { const c = el('button', 'j-p' + (out.has(p.id) ? ' is-out' : '')); c.type = 'button'; c.append(el('span', 'z', p.zone)); if (p.seven) c.append(el('span', 's7', 'SEVEN')); c.append(el('b', '', p.name), el('small', '', p.number ? '#' + p.number : '—'));
    c.onclick = () => { if (go.disabled) return; out.has(p.id) ? out.delete(p.id) : out.add(p.id); c.classList.toggle('is-out', out.has(p.id)); }; pool.append(c); return c; });
  const back = el('button', 'j-b', T('← BACK', '← กลับ')); back.type = 'button'; back.onclick = home;
  const go = el('button', 'j-b is-main', T('DRAW ⚖', 'จับฉลาก ⚖')); go.type = 'button'; s.append(go, pool, back);
  go.onclick = async () => {
    ctx(); const left = POOL.map((p, i) => i).filter(i => !out.has(POOL[i].id));
    if (left.length < 2) return alert(T('Need at least 2 prisoners.', 'ต้องมีนักโทษอย่างน้อย 2 คน'));
    go.disabled = true; picked = []; log = []; cards.forEach(c => c.classList.remove('is-pick'));
    for (let k = 0; k < Math.min(N, left.length + k); k++) {
      if (!left.length) break; const tot = left.reduce((a, i) => a + (W[POOL[i].zone] || 0), 0);
      let pi = left[Math.floor(Math.random() * left.length)];
      if (tot) { let r = Math.random() * tot; for (const i of left) { r -= W[POOL[i].zone] || 0; if (r <= 0) { pi = i; break; } } }
      for (let f = 0; f < 14; f++) { const i = left[Math.floor(Math.random() * left.length)]; cards.forEach(c => c.classList.remove('is-spin')); cards[i].classList.add('is-spin'); S.tick(); await new Promise(r => setTimeout(r, 60 + f * 12)); }
      cards.forEach(c => c.classList.remove('is-spin')); cards[pi].classList.add('is-pick'); S.pick(); picked.push({ ...POOL[pi] }); left.splice(left.indexOf(pi), 1); await new Promise(r => setTimeout(r, 500));
    }
    const st = el('button', 'j-b is-main', T('BEGIN THE TRIAL →', 'เริ่มการประลอง →')); st.type = 'button'; st.onclick = () => arena(); s.insertBefore(st, pool);
    const re = el('button', 'j-b', T('REDRAW', 'จับใหม่')); re.type = 'button'; re.onclick = () => setup(); s.insertBefore(re, pool);
  };
}

/* ---------- 2. Trial by Combat (d20) ---------- */
let alive = [], round = 1;
function arena() { alive = picked.map(p => p); round = 1; $('setup').hidden = true; nextDuel(); }
function nextDuel() {
  const a = $('arena'); a.hidden = false; a.replaceChildren();
  if (alive.length === 1) return finish(alive[0]);
  const F = [alive[0], alive[1]].map(p => fighter(p));
  a.append(el('p', 'j-k', T('2 · TRIAL BY COMBAT (d20) · round ', '2 · ประลองด้วยลูกเต๋า (d20) · รอบ ') + round + ' · ' + T('remaining ', 'เหลือ ') + alive.length));
  const duel = el('div', 'j-duel'); const views = F.map(f => { const s = el('div', 'j-side j-fig'); const card = el('div', 'j-p'); card.append(el('span', 'z', f.p.zone), el('b', '', f.p.name), el('small', '', f.p.number ? '#' + f.p.number : '—'));
    const hp = el('div', 'j-hp'); const hi = el('i'); hp.append(hi); const hpt = el('small', 'j-hpt'); const st = el('p', 'j-stats', ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'].map(k => k + ' ' + f.s[k]).join(' · ')); const acx = el('p', 'j-stats'); const fx = el('p', 'j-fx');
    s.append(card, hp, hpt, acx, st, fx); return { f, s, card, hi, hpt, acx, fx }; });
  duel.append(views[0].s, el('span', 'j-vs', 'VS'), views[1].s);
  const die = el('div', 'j-die', '20'); const turn = el('p', 'j-turn'); const skills = el('div', 'j-skills'); const lg = el('ul', 'j-log');
  a.append(duel, die, turn, skills, lg);
  const say = t => lg.prepend(el('li', '', t));
  let cur = Math.random() < .5 ? 0 : 1, busy = false;
  const draw = () => views.forEach((v, i) => { const f = v.f; v.hi.style.width = Math.max(0, f.hp / f.max * 100) + '%'; v.hpt.textContent = 'HP ' + Math.max(0, f.hp) + ' / ' + f.max; v.acx.textContent = 'AC ' + (f.ac + (f.guard ? 3 : 0)) + (f.guard ? ' (+3 ' + T('guard', 'ตั้งรับ') + ')' : ''); v.fx.textContent = [f.stun ? T('stunned', 'ถูกข่ม') : '', f.adv ? T('advantage', 'ได้เปรียบ') : '', f.dis ? T('disadvantage', 'เสียเปรียบ') : ''].filter(Boolean).join(' · '); v.s.classList.toggle('is-turn', i === cur); });
  const roll = async n => { die.classList.remove('is-roll'); void die.offsetWidth; die.classList.add('is-roll'); for (let i = 0; i < 10; i++) { die.textContent = String(1 + Math.floor(Math.random() * n)); S.tick(); await new Promise(r => setTimeout(r, 45)); } const v = 1 + Math.floor(Math.random() * n); die.textContent = String(v); return v; };
  const d20 = async f => { let r = await roll(20); if (f.adv || f.dis) { const r2 = 1 + Math.floor(Math.random() * 20); r = f.adv && !f.dis ? Math.max(r, r2) : f.dis && !f.adv ? Math.min(r, r2) : r; f.adv = f.dis = false; } return r; };
  const dmg = async (n, cnt) => { let t = 0; for (let i = 0; i < (cnt || 1); i++) t += await roll(n); return t; };
  const mod = v => Math.floor((v - 10) / 2), sg = v => (v >= 0 ? '+' : '') + v;
  const SK = {
    strike: { n: ['Strike', 'โจมตี'], d: ['STR attack · 1d8', 'โจมตีด้วย STR · 1d8'], go: (me, op) => attack(me, op, 'STR', 8) },
    feint: { n: ['Feint', 'หลอกล่อ'], d: ['DEX attack · 1d6 · next roll advantage', 'โจมตีด้วย DEX · 1d6 · ครั้งหน้าได้เปรียบ'], go: async (me, op) => { await attack(me, op, 'DEX', 6); me.adv = true; } },
    guard: { n: ['Guard', 'ตั้งรับ'], d: ['+3 AC until your next turn', 'AC +3 จนถึงตาถัดไป'], go: async me => { me.guard = true; say(me.p.name + T(' raises a guard.', ' ตั้งท่ารับ')); } },
    intimidate: { n: ['Intimidate', 'ข่มขู่'], d: ['CHA vs WIS save · target skips a turn', 'CHA ปะทะ WIS · อีกฝ่ายเสียตา'], go: (me, op) => save(me, op, 'CHA', 'WIS', async () => { op.stun = true; say(op.p.name + T(' is shaken and loses a turn.', ' หวาดกลัว เสียตาถัดไป')); }) },
    trick: { n: ['Dirty trick', 'ลูกเล่นสกปรก'], d: ['INT vs DEX save · 1d4 + disadvantage', 'INT ปะทะ DEX · 1d4 + เสียเปรียบ'], go: (me, op) => save(me, op, 'INT', 'DEX', async () => { const x = await dmg(4); op.hp -= x; op.dis = true; say(op.p.name + T(' takes ', ' โดน ') + x + T(' and is off balance.', ' และเสียหลัก')); }) },
    patch: { n: ['Patch up', 'ปฐมพยาบาล'], d: ['Heal 1d6 + CON (once)', 'ฟื้น HP 1d6 + CON (ครั้งเดียว)'], once: true, go: async me => { const x = await dmg(6) + Math.max(0, mod(me.s.CON)); me.hp = Math.min(me.max, me.hp + x); say(me.p.name + T(' heals ', ' ฟื้น ') + x + ' HP'); } },
    shiv: { n: ['Hidden shiv', 'มีดซ่อน'], d: ['DEX attack · 2d4 (once)', 'โจมตีด้วย DEX · 2d4 (ครั้งเดียว)'], once: true, go: (me, op) => attack(me, op, 'DEX', 4, 2) }
  };
  async function attack(me, op, st, dd, cnt) { const r = await d20(me), m = mod(me.s[st]), tot = r + m, acv = op.ac + (op.guard ? 3 : 0);
    if (r === 1) { say(me.p.name + ' 🎲1 — ' + T('fumble!', 'พลาดอย่างแรง!')); return; }
    if (r === 20 || tot >= acv) { const x = await dmg(dd, (cnt || 1) * (r === 20 ? 2 : 1)) + Math.max(0, m); op.hp -= x; S.gavel(); say(me.p.name + ' 🎲' + r + sg(m) + '=' + tot + ' vs AC ' + acv + (r === 20 ? T(' CRITICAL! ', ' คริติคอล! ') : ' — ') + x + T(' damage', ' ดาเมจ')); }
    else say(me.p.name + ' 🎲' + r + sg(m) + '=' + tot + ' vs AC ' + acv + T(' — miss', ' — พลาด')); }
  async function save(me, op, st, sv, ok) { const dc = 10 + mod(me.s[st]); const r = await d20(op), t = r + mod(op.s[sv]); say(op.p.name + ' ' + sv + T(' save ', ' เซฟ ') + '🎲' + r + sg(mod(op.s[sv])) + '=' + t + ' vs DC ' + dc); if (t < dc) await ok(); else say(T('…resisted.', '…ต้านไว้ได้')); }
  function fighter(p) { const zi = ['O', 'G', 'D', 'B', 'A', 'S', 'E'].indexOf(p.zone); const r = k => 8 + ((p.h + k * 13 + round) % 9) + (zi > 4 ? 1 : 0); const s = { STR: r(1), DEX: r(2), CON: r(3), INT: r(4), WIS: r(5), CHA: r(6) };
    const max = 14 + Math.floor((s.CON - 10) / 2) * 2 + Math.max(0, zi); const pool = ['feint', 'guard', 'intimidate', 'trick', 'patch', 'shiv']; const pick = pool.filter((_, i) => ((p.h + i * 5) % 3) !== 0).slice(0, 3);
    return { p, s, hp: max, max, ac: 10 + Math.floor((s.DEX - 10) / 2) + 1, skills: ['strike', ...pick], used: {} }; }
  const menu = () => { const me = F[cur], op = F[1 - cur]; me.guard = false; draw(); skills.replaceChildren();
    if (me.stun) { me.stun = false; turn.textContent = me.p.name + T(' is shaken and loses this turn.', ' หวาดกลัว เสียตานี้'); setTimeout(end, 1100); return; }
    turn.textContent = T('Turn: ', 'ตาของ: ') + me.p.name + T(' — choose a skill', ' — เลือกสกิล');
    for (const k of me.skills) { const sk = SK[k]; const b = el('button', 'j-b j-sk'); b.type = 'button'; b.append(el('b', '', T(...sk.n)), el('small', '', T(...sk.d))); b.disabled = !!(sk.once && me.used[k]);
      b.onclick = async () => { if (busy) return; ctx(); busy = true; skills.querySelectorAll('button').forEach(x => x.disabled = true); if (sk.once) me.used[k] = 1; await sk.go(me, op); busy = false; draw(); end(); }; skills.append(b); } };
  const end = () => { const dead = F.find(f => f.hp <= 0); if (dead) { const w = F.find(f => f !== dead); skills.replaceChildren(); turn.textContent = dead.p.name + T(' falls. ', ' ล้มลง ') + w.p.name + T(' wins the trial.', ' ชนะการประลอง'); S.pick(); setTimeout(() => verdict(dead.p, w.p), 1300); return; } cur = 1 - cur; setTimeout(menu, 500); };
  menu();
}

/* ---------- 3. verdict (REAL) ---------- */
function verdict(loser, winner) {
  const a = $('arena'); a.replaceChildren(); a.append(el('p', 'j-k', T('3 · VERDICT', '3 · คำตัดสิน')));
  const g = el('div', 'j-gavel', '⚖'); const card = el('div', 'j-p'); card.append(el('span', 'z', loser.zone), el('b', '', loser.name), el('small', '', (loser.number ? '#' + loser.number + ' · ' : '') + T('lost to ', 'แพ้ให้ ') + winner.name));
  a.append(g, card, el('p', 'j-turn', T('SENTENCED = the character really dies · SPARED = stays alive', 'SENTENCED = ตัวละครเสียชีวิตจริง · SPARED = ไว้ชีวิต')));
  const row = el('div', 'j-verdict'); const al = el('button', 'j-b j-alive', 'SPARED · ' + T('alive', 'ไว้ชีวิต')); const de = el('button', 'j-b j-dead', 'SENTENCED · ' + T('dead', 'ประหาร')); al.type = de.type = 'button'; row.append(al, de); a.append(row);
  const conf = el('button', 'j-b is-main', T('STRIKE THE GAVEL', 'เคาะค้อนตัดสิน')); conf.type = 'button'; conf.disabled = true; const msg = el('p', 'j-msg'); a.append(conf, msg);
  let choice = null; for (const [b, v] of [[al, 'alive'], [de, 'dead']]) b.onclick = () => { choice = v; al.setAttribute('aria-pressed', String(v === 'alive')); de.setAttribute('aria-pressed', String(v === 'dead')); conf.disabled = false; };
  conf.onclick = async () => {
    if (choice === 'dead' && !confirm(T('Execute ', 'ประหาร ') + loser.name + T('? The character will really die.', '? ตัวละครจะเสียชีวิตจริง'))) return;
    ctx(); conf.disabled = true; al.disabled = de.disabled = true; msg.textContent = '…';
    try { const r = await call('custia_exec14_verdict', { p_event: EV.id, p_character: loser.id, p_verdict: choice, p_round: round, p_winner: winner.id });
      if (r?.status !== 'ok') { msg.textContent = r?.status || 'error'; conf.disabled = false; al.disabled = de.disabled = false; return; }
    } catch (e) { msg.textContent = e.message; conf.disabled = false; al.disabled = de.disabled = false; return; }
    msg.textContent = ''; g.classList.remove('is-hit'); void g.offsetWidth; g.classList.add('is-hit'); S.gavel(); loser.status = choice;
    if (choice === 'dead') { card.classList.add('is-dead'); setTimeout(S.dead, 250); } else card.classList.add('is-alive2');
    log.push({ id: loser.id, t: T('Round ', 'รอบ ') + round + ': ' + loser.name + ' — ' + (choice === 'dead' ? 'SENTENCED · ' + T('dead', 'ประหาร') : 'SPARED · ' + T('alive, out of the event', 'ไว้ชีวิต ตกรอบ')), dead: choice === 'dead' });
    alive = alive.filter(p => p.id !== loser.id); alive.push(alive.shift()); round++; setTimeout(nextDuel, 1300);
  };
}

/* ---------- 4. last one standing + results notice ---------- */
async function finish(w) {
  $('arena').hidden = true; const b = $('board'); b.hidden = false; b.replaceChildren(); S.bell();
  b.append(el('p', 'j-k', T('4 · LAST ONE STANDING', '4 · ผู้รอดคนสุดท้าย')));
  const grid = el('div', 'j-pool'); for (const p of picked) { const L = log.find(x => x.id === p.id); const s = p.id === w.id ? 'win' : (L && L.dead ? 'dead' : 'alive');
    const c = el('div', 'j-p' + (s === 'win' ? ' is-win' : s === 'dead' ? ' is-dead' : ' is-alive2')); c.append(el('span', 'z', p.zone), el('b', '', p.name), el('small', '', s === 'win' ? T('SURVIVOR', 'ผู้รอดชีวิต') : s === 'dead' ? 'SENTENCED · DEAD' : 'SPARED · ALIVE')); grid.append(c); }
  b.append(grid); const ul = el('ul', 'j-log'); log.forEach(x => ul.append(el('li', '', x.t))); b.append(ul);
  const msg = el('p', 'j-msg'); const fin = el('button', 'j-b is-main', T('END EVENT & PUBLISH RESULTS', 'จบอีเวนต์และประกาศผล')); fin.type = 'button';
  const more = el('button', 'j-b', T('ANOTHER DRAW (same event)', 'จับฉลากรอบใหม่ (อีเวนต์เดิม)')); more.type = 'button';
  more.onclick = async () => { try { const l = (await call('custia_exec14_list')) || []; EV = l.find(x => x.id === EV.id) || EV; } catch {} setup(); };
  fin.onclick = async () => { fin.disabled = true; msg.textContent = '…';
    try { const r = await call('custia_exec14_finish', { p_event: EV.id, p_survivor: w.id }); if (r?.status === 'done') { msg.textContent = T('Results published on the announcement board.', 'ประกาศผลบนบอร์ดประกาศแล้ว'); S.bell(); setTimeout(home, 1500); } else { msg.textContent = r?.status; fin.disabled = false; } }
    catch (e) { msg.textContent = e.message; fin.disabled = false; } };
  b.append(fin, more, msg);
}

document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { H.lang = b.dataset.lang; try { localStorage.setItem('custia.language', H.lang); } catch {} texts(); if (!$('setup').hidden && !EV) home(); });
boot();
