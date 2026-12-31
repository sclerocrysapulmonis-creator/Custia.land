import { SITE } from './config.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const DEMO = new URLSearchParams(location.search).get('demo') === '1' || !!globalThis.WIRE_DEMO;
let api, R = {}; // R = ตัวรับเหตุการณ์สดของหน้าที่เปิดอยู่
const S = { people: new Map(), mine: [], me: null, follows: new Set(), rooms: [], alerts: 0, filter: 'all', url: new Map() };

// ---------- ตัวช่วยสร้างหน้า: ข้อความทุกชิ้นใส่เป็นตัวหนังสือ ไม่ใช่ HTML
function h(tag, p = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false));
  return e;
}
const NS = 'http://www.w3.org/2000/svg', FL = 'M12 2a5 5 0 0 1 5 5 5 5 0 0 1 0 10 5 5 0 0 1-10 0 5 5 0 0 1 0-10 5 5 0 0 1 5-5z';
const I = { feed: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', chat: 'M3 5h18v12H11l-5 4v-4H3z', alerts: 'M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 22h4', me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 4-7 8-7s8 2 8 7', plus: 'M12 4v16M4 12h16', back: 'M15 4l-8 8 8 8', img: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5', search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21', x: 'M5 5l14 14M19 5L5 19', mail: 'M3 5h18v14H3zM3 6l9 7 9-7', db: 'M4 4h16v16H4zM4 9h16M9 9v11', mission: 'M6 3v18M6 4h12l-3 4 3 4H6', rank: 'M5 20v-8h4v8M10 20V5h4v15M15 20v-6h4v6', home: 'M4 11l8-7 8 7v9H4z', save: 'M6 3h12v18l-6-5-6 5z', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', send: 'M12 20V5M6 11l6-6 6 6', more: 'M5 12h.01M12 12h.01M19 12h.01' };
function svg(d, size = 22, fill = 'none', stroke = 'currentColor') {
  const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  for (const [k, v] of Object.entries({ width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true' })) s.setAttribute(k, v);
  for (const [k, v] of Object.entries({ d, fill, stroke, 'stroke-width': d === I.more ? 4 : 2, 'stroke-linecap': d === I.more ? 'round' : 'butt' })) p.setAttribute(k, v);
  s.append(p); return s;
}
const flower = (size, c = '#e60039') => svg(FL, size, c, 'none');
const ib = (icon, label, on, cls = '', size = 21) => h('button', { type: 'button', class: 'ib ' + cls, 'aria-label': label, title: label, onclick: on }, svg(I[icon], size));
const ia = (icon, label, href, cls = '', size = 21) => h('a', { class: 'ib ' + cls, 'aria-label': label, title: label, href }, svg(I[icon], size));

let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 4200); }
const TH = [[/too many/i, 'ส่งเร็วเกินไป รอสักครู่แล้วลองใหม่'], [/not available|can_send|wire_messages/i, 'ส่งข้อความถึงผู้เล่นคนนี้ไม่ได้'], [/has no zone/i, 'ตัวละครนี้ยังไม่มีโซน'], [/only the/i, 'เฉพาะเจ้าของฉากเท่านั้น'], [/up to 30/i, 'ฉากกลุ่มมีได้ไม่เกิน 30 ตัวละคร'], [/fetch|network|load failed/i, 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'], [/jwt|session/i, 'หมดเวลาเข้าสู่ระบบ เปิดหน้านี้ใหม่อีกครั้ง'], [/row-level|permission/i, 'ไม่มีสิทธิ์ทำรายการนี้']];
const oops = e => { console.error(e); const m = e?.message || String(e); toast(/[ก-๙]/.test(m) ? m : TH.find(([r]) => r.test(m))?.[1] || 'ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง'); };
const run = async (btn, f) => { if (btn) btn.disabled = true; try { return await f(); } catch (e) { oops(e); } finally { if (btn) btn.disabled = false; } };

const who = id => S.people.get(id) || { id, name: 'ตัวละครที่ถูกลบ', number: '', zone: '', type: '' };
const me = () => who(S.me);
const ROLE = { guard: 'ผู้คุม', doctor: 'แพทย์', teacher: 'ครู', judge: 'ผู้พิพากษา' };
const meta = p => [p.number && 'NO.' + p.number, p.zone && 'Zone ' + p.zone, ROLE[p.type]].filter(Boolean).join(' · ');
const file = id => SITE + 'database.html?character=' + encodeURIComponent(id);
function when(t) {
  const m = Math.floor((Date.now() - new Date(t)) / 6e4);
  if (m < 1) return 'เมื่อสักครู่'; if (m < 60) return m + ' นาที'; if (m < 1440) return Math.floor(m / 60) + ' ชั่วโมง';
  if (m < 10080) return Math.floor(m / 1440) + ' วัน';
  return new Date(t).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
}

// ---------- รูป: รวมขอลิงก์เป็นชุดเดียว แล้วจำไว้ 50 นาที
const waiting = new Map();
function picture(bucket, ref, p) {
  const im = h('img', { loading: 'lazy', decoding: 'async', alt: '', ...p }), key = bucket + '|' + ref, hit = S.url.get(key);
  if (hit && hit.t > Date.now()) im.src = hit.u;
  else { if (!waiting.size) setTimeout(fetchUrls, 20); (waiting.get(key) || waiting.set(key, []).get(key)).push(im); }
  return im;
}
async function fetchUrls() {
  const job = new Map(waiting); waiting.clear();
  const by = {}; for (const k of job.keys()) { const [b, ...r] = k.split('|'); (by[b] ||= []).push(r.join('|')); }
  for (const b in by) try {
    const got = await api.urls(b, by[b]);
    for (const r of by[b]) if (got[r]) { S.url.set(b + '|' + r, { u: got[r], t: Date.now() + 3e6 }); job.get(b + '|' + r).forEach(i => i.src = got[r]); }
  } catch (e) { console.error(e); }
}
function ava(id, link = true) {
  const p = who(id), im = p.portrait ? picture('custia-portraits', p.portrait, { class: 'ava' }) : h('img', { class: 'ava', src: 'icon.svg', alt: '' });
  return link ? h('a', { href: file(id), 'aria-label': 'เปิดแฟ้มของ ' + p.name + ' ใน Database', style: 'flex:none;border-radius:50%' }, im) : im;
}
function zoom(src) { const d = h('dialog', { class: 'view', onclick: () => d.close(), onclose: () => d.remove() }, h('img', { src, alt: 'รูปขนาดเต็ม' }), ib('x', 'ปิด', () => d.close(), 'd')); document.body.append(d); d.showModal(); }
const photo = (ref, cls) => { const i = picture('wire-media', ref, { alt: 'รูปในบท' }); return h('button', { type: 'button', class: cls, 'aria-label': 'ดูรูปขนาดเต็ม', onclick: () => i.src && zoom(i.src) }, i); };
// คำพูดในเครื่องหมาย “ ” เป็นตัวหนา
const prose = t => h('p', { class: 'words' }, t.split(/(“[^”]*”|"[^"\n]*")/).map((x, i) => i % 2 ? h('b', {}, x) : x));

function dialog(title, ...kids) {
  const d = h('dialog', { onclose: () => d.remove(), 'aria-label': title }, h('div', { class: 'stack' }, h('div', { class: 'row' }, h('h2', { class: 't grow' }, title), ib('x', 'ปิด', () => d.close(), '', 20)), ...kids));
  document.body.append(d); d.showModal(); return d;
}
const confirmBox = (title, text, yes, act) => { const b = h('button', { class: 'btn', onclick: () => run(b, async () => { await act(); d.close(); }) }, yes); const d = dialog(title, h('p', {}, text), h('div', { class: 'row' }, h('span', { class: 'grow' }), b)); };

// ---------- ช่องเขียนบท: คำพูด / บรรยาย / นอกบท
const MODES = ['คำพูด', 'บรรยาย', 'นอกบท'];
function sayBox({ hint, compact, room, onsend }) {
  let mode = 0, pic = null;
  const area = h('textarea', { rows: 1, 'aria-label': hint, placeholder: hint, maxLength: 2000 });
  const mb = h('button', { type: 'button', class: 'mode', 'aria-label': 'รูปแบบ: คำพูด กดเพื่อเปลี่ยน', onclick: () => { mode = (mode + 1) % 3; mb.textContent = MODES[mode]; mb.setAttribute('aria-label', 'รูปแบบ: ' + MODES[mode] + ' กดเพื่อเปลี่ยน'); area.focus(); } }, MODES[0]);
  const go = h('button', { type: 'submit', class: 'ib r', 'aria-label': 'ส่ง' }, svg(I.send, 20));
  const prev = h('div', { class: 'previews', hidden: true });
  const fi = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true, onchange: () => { pic = fi.files[0] || null; fi.value = ''; show(); } });
  const show = () => { prev.replaceChildren(); prev.hidden = !pic; if (pic) prev.append(h('div', {}, h('img', { src: URL.createObjectURL(pic), alt: 'รูปที่จะส่ง' }), ib('x', 'เอารูปออก', () => { pic = null; show(); }, '', 16))); };
  const fit = () => { area.style.height = '46px'; area.style.height = Math.min(area.scrollHeight, 150) + 'px'; };
  area.addEventListener('input', fit);
  area.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); form.requestSubmit(); } });
  const form = h('form', { class: 'say', onsubmit: e => { e.preventDefault(); const t = area.value.trim(); if (go.disabled || (!t && !pic)) return;
    run(go, async () => { await onsend({ action: mode === 1 ? t : '', speech: mode === 1 ? '' : t, ooc: mode === 2 }, pic); area.value = ''; pic = null; show(); fit(); area.focus(); }); } },
    mb, room && ib('img', 'แนบรูป', () => fi.click(), '', 20), area, go, fi);
  return h('div', { style: 'display:grid;gap:8px' }, prev, form);
}
const line = m => [m.action && h('em', {}, m.action), m.action && m.speech && h('br'), m.speech && (m.ooc ? '(( ' + m.speech + ' ))' : '“' + m.speech + '”')];
function bubble(m, names, del) {
  const mine = S.mine.includes(m.character_id), p = who(m.character_id);
  return h('div', { class: 'm' + (mine ? ' me' : ''), 'data-id': m.id }, ava(m.character_id),
    h('div', { class: 'bub' + (m.ooc && !mine ? ' o' : '') }, m.image && photo(m.image, 'pic'), h('div', { class: 'in' }, names && !mine && h('div', { class: 'who' }, p.name), m.deleted_at ? h('em', {}, 'ลบข้อความแล้ว') : line(m), h('time', { datetime: m.created_at }, when(m.created_at)))),
    mine && !m.deleted_at && del && h('button', { class: 'x', 'aria-label': 'ลบข้อความนี้', title: 'ลบ', onclick: () => confirmBox('ลบข้อความ', 'ทุกคนในบทจะไม่เห็นข้อความนี้อีก', 'ลบ', () => del(m)) }, svg(I.trash, 17)));
}

// ---------- โพสต์
function byline(p) {
  const c = who(p.character_id);
  return h('div', { class: 'by' }, ava(c.id), h('div', { class: 'grow' }, h('a', { class: 't', href: file(c.id) }, c.name), h('div', { class: 'dim' }, [meta(c), p.place, when(p.created_at)].filter(Boolean).join(' · '))),
    h('span', { class: 'tag' + (p.ooc ? ' o' : '') }, p.ooc ? 'นอกบท' : p.audience === 'zone' ? 'โซน ' + p.zone : 'ในบท'));
}
const reply = (p, l) => api.comment({ post_id: p.id, character_id: S.me, ...l });
function card(p, side) {
  let given = p.given.includes(S.me), n = p.flowers, saved = p.saved, count = p.replies;
  const fn = h('span'), cn = h('span', {}, count);
  const fb = h('button', { class: 'act f', 'aria-label': 'ให้ดอกไม้', onclick: () => run(fb, async () => { await api.flower(p.id, S.me, !given); given = !given; n += given ? 1 : -1; paint(); }) });
  const sb = h('button', { class: 'act', 'aria-label': 'บันทึกโพสต์', onclick: () => run(sb, async () => { await api.save(p.id, !saved); saved = !saved; paint(); }) });
  const paint = () => { fn.textContent = n; fb.replaceChildren(svg(FL, 22, given ? '#e60039' : 'none', '#e60039'), fn); fb.setAttribute('aria-pressed', given); sb.replaceChildren(svg(I.save, 22, saved ? '#e60039' : 'none', '#e60039')); sb.setAttribute('aria-pressed', saved); };
  paint();
  const el = h('article', { class: 'card' }, h('div', { class: 'body' }, byline(p),
    p.images.length > 0 && h('div', { class: 'pics' + (p.images.length > 1 ? ' m' : '') }, p.images.map(r => photo(r))), p.body && prose(p.body),
    h('div', { class: 'acts' }, fb, h('a', { class: 'act', href: '#post-' + p.id, 'aria-label': 'อ่านบทตอบ' }, svg(I.chat, 22), cn), h('span', { class: 'grow' }), sb,
      p.mine && h('button', { class: 'act', 'aria-label': 'ลบโพสต์', onclick: () => confirmBox('ลบโพสต์', 'โพสต์และบทตอบทั้งหมดจะหายไป กู้คืนไม่ได้', 'ลบโพสต์', async () => { await api.delPost(p); if (p.images.length) api.removeMedia(p.images).catch(console.error); el.remove(); if (location.hash.startsWith('#post-')) location.hash = '#feed'; }) }, svg(I.trash, 20)))));
  if (side) {
    const add = c => box.append(h('div', { class: 'c' }, ava(c.character_id), h('div', {}, h('strong', {}, who(c.character_id).name), ' ', line(c))));
    const box = h('div', { class: 'cs scroll' });
    if (p.replies > p.comments.length) box.append(h('a', { class: 'dim', href: '#post-' + p.id }, `ดูบทตอบทั้งหมด ${p.replies}`));
    p.comments.forEach(add);
    if (!p.comments.length) box.append(h('p', { class: 'dim' }, 'ยังไม่มีใครต่อบท'));
    el.append(h('div', { class: 'side' }, box, sayBox({ hint: 'ต่อบท', onsend: async l => { const c = await reply(p, l); if (!count) box.replaceChildren(); add(c); cn.textContent = ++count; box.scrollTop = 1e6; } })));
  }
  return el;
}

function composer() {
  const st = { ooc: false, audience: 'all', pics: [] };
  const area = h('textarea', { class: 'inp', rows: 5, maxLength: 4000, 'aria-label': 'เนื้อหาบท', placeholder: 'บรรยายฉาก ใส่คำพูดไว้ใน “ ”' }), place = h('input', { class: 'inp', maxLength: 80, placeholder: 'เช่น เรือนกระจก รอบดึก' });
  const prev = h('div', { class: 'previews' }), fi = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', multiple: true, hidden: true, onchange: () => { st.pics.push(...fi.files); if (st.pics.length > 4) toast('ใส่ได้ 4 รูปต่อโพสต์'); st.pics.length = Math.min(st.pics.length, 4); fi.value = ''; show(); } });
  const show = () => prev.replaceChildren(...st.pics.map((f, i) => h('div', {}, h('img', { src: URL.createObjectURL(f), alt: 'รูปที่ ' + (i + 1) }), ib('x', 'เอารูปออก', () => { st.pics.splice(i, 1); show(); }, '', 16))));
  const seg = (label, key, opts) => { const g = h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(st[key] === v), onclick: e => { st[key] = v; [...g.children].forEach(b => b.setAttribute('aria-pressed', b === e.target)); } }, t))); return h('div', { style: 'display:grid;gap:6px' }, h('strong', {}, label), g); };
  const go = h('button', { class: 'btn' }, 'โพสต์');
  const f = h('form', { onsubmit: e => { e.preventDefault(); const body = area.value.trim(); if (!body && !st.pics.length) return toast('เขียนบทหรือใส่รูปก่อน');
    run(go, async () => { const images = []; for (const x of st.pics) images.push(await api.upload(x)); await api.addPost({ character_id: S.me, body, place: place.value.trim(), images, audience: st.audience, ooc: st.ooc }); d.close(); S.filter = 'all'; location.hash === '#feed' ? route() : location.hash = '#feed'; }); } },
    h('div', { class: 'row' }, ava(S.me, false), h('div', { class: 'grow' }, h('strong', {}, me().name), h('div', { class: 'dim' }, meta(me())))),
    area, prev, h('label', { class: 'f' }, 'สถานที่', place), seg('พูดในฐานะ', 'ooc', [[false, 'ตัวละคร'], [true, 'ผู้เล่น (นอกบท)']]),
    me().zone && seg('ใครเห็นโพสต์นี้', 'audience', [['all', 'ทุกคน'], ['zone', 'โซน ' + me().zone]]),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn p', onclick: () => fi.click() }, svg(I.img, 20), 'เพิ่มรูป'), h('span', { class: 'grow' }), go), fi);
  const d = dialog('เปิดฉากใหม่', f); area.focus();
}

// ---------- รายชื่อตัวละคร
const others = () => [...S.people.values()].filter(p => !p.mine);
const person = (p, on, pressed) => h('button', { type: 'button', class: 'person', 'aria-pressed': pressed, onclick: on }, ava(p.id, false), h('span', { class: 'grow' }, h('strong', {}, p.name), h('span', { class: 'dim' }, meta(p))));
const match = (p, q) => (p.name + ' ' + p.file_name + ' ' + p.number).toLowerCase().includes(q.trim().toLowerCase());
function profile(p) {
  let fol = S.follows.has(p.id);
  const fb = h('button', { class: 'btn p', onclick: () => run(fb, async () => { await api.follow(p.id, !fol); fol = !fol; fol ? S.follows.add(p.id) : S.follows.delete(p.id); fb.textContent = fol ? 'เลิกติดตาม' : 'ติดตาม'; }) }, fol ? 'เลิกติดตาม' : 'ติดตาม');
  const cb = h('button', { class: 'btn', onclick: () => run(cb, async () => { await startDm(p.id); d.close(); }) }, 'เริ่มฉากส่วนตัว');
  const d = dialog(p.name, h('div', { class: 'row' }, ava(p.id), h('div', {}, h('div', {}, meta(p)), p.name !== p.file_name && h('div', { class: 'dim' }, 'ชื่อในแฟ้ม: ' + p.file_name))), h('div', { class: 'row', style: 'flex-wrap:wrap' }, !p.mine && cb, !p.mine && fb, h('a', { class: 'btn p', href: file(p.id) }, 'แฟ้มใน Database ↗')));
}
async function startDm(id) { const r = await api.openDm(S.me, id); await loadRooms(); location.hash = '#chat-' + r; }
function picker(exclude, multi, onchange) {
  const chosen = new Set(), box = h('div', { class: 'pick scroll' }), q = h('input', { class: 'inp', placeholder: 'ค้นหาชื่อหรือหมายเลข', 'aria-label': 'ค้นหาตัวละคร', oninput: () => draw() });
  const draw = () => { const l = others().filter(p => !exclude.includes(p.id) && match(p, q.value)).slice(0, 60); box.replaceChildren(...l.map(p => person(p, () => { if (!multi) return onchange(p.id); chosen.has(p.id) ? chosen.delete(p.id) : chosen.add(p.id); draw(); onchange([...chosen]); }, multi ? String(chosen.has(p.id)) : null))); if (!l.length) box.append(h('p', { class: 'dim', style: 'padding:12px' }, 'ไม่พบตัวละคร')); };
  draw(); return h('div', { style: 'display:grid;gap:8px' }, q, box);
}

// ---------- หน้าต่างๆ
function needChar() { return h('div', { class: 'empty' }, flower(64), h('h2', { class: 't', style: 'font-size:28px' }, 'ยังไม่มีตัวละคร'), h('p', {}, 'สร้างตัวละครใน Database ก่อน แล้วกลับมาเปิดฉากได้เลย'), h('a', { class: 'btn', href: SITE + 'database.html' }, 'ไปที่ Database')); }
async function feedPage(main) {
  const list = h('div', { class: 'list scroll' }), F = [['all', 'ทั้งหมด'], ['follow', 'ติดตาม'], ['zone', 'โซนของฉัน'], ['saved', 'บันทึกไว้'], ['ooc', 'นอกบท']];
  let before = null, busy = false, token = 0;
  const load = async first => {
    if (busy && !first) return; busy = true; const t = ++token; if (first) { before = null; list.replaceChildren(h('p', { class: 'dim' }, 'กำลังโหลด…')); }
    try { const L = await api.feed({ before, filter: S.filter }); if (t !== token) return; if (first) list.replaceChildren(); list.querySelector('.more')?.remove(); L.forEach(p => list.append(card(p, true))); before = L.at(-1)?.id;
      if (L.length === 15) { const b = h('button', { class: 'btn p more', onclick: () => load() }, 'ดูโพสต์ก่อนหน้า'); list.append(b); }
      if (first && !L.length) list.append(h('div', { class: 'empty' }, flower(52), h('p', {}, S.filter === 'all' ? 'ยังไม่มีใครเปิดฉาก เริ่มเป็นคนแรกได้เลย' : 'ยังไม่มีโพสต์ในหมวดนี้')));
    } catch (e) { if (t === token) { oops(e); list.replaceChildren(h('button', { class: 'btn p more', onclick: () => load(true) }, 'โหลดไม่สำเร็จ ลองอีกครั้ง')); } } finally { if (t === token) busy = false; }
  };
  const found = h('div', { class: 'found scroll', hidden: true });
  const q = h('input', { placeholder: 'ค้นหาตัวละคร', 'aria-label': 'ค้นหาตัวละคร', oninput: () => { found.hidden = !q.value.trim(); const l = [...S.people.values()].filter(p => match(p, q.value)).slice(0, 20); found.replaceChildren(...(l.length ? l.map(p => person(p, () => { q.value = ''; found.hidden = true; profile(p); })) : [h('p', { class: 'dim', style: 'padding:12px' }, 'ไม่พบตัวละคร')])); } });
  const pills = h('div', { class: 'pills', role: 'group', 'aria-label': 'กรองฟีด' }, F.map(([k, t]) => h('button', { class: 'pill', 'aria-pressed': String(S.filter === k), onclick: e => { S.filter = k; [...pills.children].forEach(b => b.setAttribute('aria-pressed', b === e.target)); load(true); } }, t)));
  main.append(h('div', { class: 'col' }, h('div', { class: 'top' }, h('label', { class: 'search' }, svg(I.search, 20), q), pills, found), list,
    h('div', { class: 'bar hidep' }, ava(S.me), h('button', { class: 'open', onclick: composer }, 'เริ่มฉากใหม่ในบท ' + me().name), h('button', { class: 'btn', onclick: composer }, 'โพสต์'))),
    h('aside', { class: 'aside scroll' }, h('h2', {}, 'ตัวละคร'), others().map(p => person(p, () => profile(p)))));
  await load(true);
}
async function postPage(main, id) {
  const p = (await api.feed({ post: +id || 0 }))[0];
  if (!p) return main.append(h('div', { class: 'empty' }, h('p', {}, 'โพสต์นี้ถูกลบแล้วหรือคุณไม่มีสิทธิ์เห็น'), h('a', { class: 'btn', href: '#feed' }, 'กลับไปฟีด')));
  const th = h('div', { class: 'thread scroll' }), del = async c => { await api.delComment(c.id); th.querySelector(`[data-id="${c.id}"]`)?.remove(); };
  const none = h('p', { class: 'empty' }, 'ยังไม่มีใครต่อบท'); if (!p.comments.length) th.append(none);
  p.comments.forEach(c => th.append(bubble(c, true, del)));
  main.classList.add('postwrap');
  main.append(h('div', { class: 'col postcol scroll' }, card(p)), h('section', { class: 'dark', style: 'flex:1' }, h('div', { class: 'dhead' }, ia('back', 'กลับไปฟีด', '#feed', 'd', 20), h('h1', { class: 't', style: 'font-size:22px' }, 'บทตอบ')), th,
    h('div', { class: 'foot' }, sayBox({ hint: 'เขียนบทของ ' + me().name, onsend: async l => { const c = await reply(p, l); none.remove(); th.append(bubble(c, true, del)); th.scrollTop = 1e6; } }))));
  th.scrollTop = 1e6;
}
const partner = r => r.members.find(m => !m.mine) || r.members[0];
const roomName = r => r.kind === 'group' ? r.name : partner(r) ? who(partner(r).id).name : 'ฉากส่วนตัว';
const roomFace = r => { if (r.kind === 'dm') return ava(partner(r)?.id); const o = r.members.filter(m => !m.mine).concat(r.members).slice(0, 2); return h('span', { class: 'pair' }, o.map(m => ava(m.id, false))); };
async function loadRooms() { S.rooms = await api.rooms(); badges(); R.rooms?.(); }
const preview = m => !m ? 'ยังไม่มีบท' : m.deleted ? 'ลบข้อความแล้ว' : m.speech || m.action || 'ส่งรูป';
function newScene() {
  const pick = picker([], false, id => run(null, async () => { await startDm(id); d.close(); }));
  const d = dialog('เปิดฉากในแชท', h('button', { class: 'btn', onclick: () => { d.close(); newGroup(); } }, 'สร้างฉากกลุ่ม'), h('strong', {}, 'หรือเลือกคนเดียวเพื่อเปิดฉากส่วนตัว'), pick);
}
function newGroup() {
  let ids = []; const name = h('input', { class: 'inp', maxLength: 60, required: true }), scene = h('input', { class: 'inp', maxLength: 80, placeholder: 'เช่น โรงอาหาร มื้อเย็น' }), go = h('button', { class: 'btn' }, 'สร้างฉากกลุ่ม');
  const d = dialog('ฉากกลุ่ม', h('form', { onsubmit: e => { e.preventDefault(); if (!ids.length) return toast('เลือกตัวละครอย่างน้อยหนึ่งคน'); run(go, async () => { const r = await api.createGroup(S.me, name.value, scene.value, ids); await loadRooms(); d.close(); location.hash = '#chat-' + r; }); } }, h('label', { class: 'f' }, 'ชื่อกลุ่ม', name), h('label', { class: 'f' }, 'สถานที่หรือฉาก', scene), picker([], true, l => { ids = l; go.textContent = `สร้างฉากกลุ่ม (${l.length + 1})`; }), go));
}
function roomMenu(r) {
  const mine = r.members.filter(m => m.mine), host = mine.some(m => m.host), group = r.kind === 'group';
  const name = h('input', { class: 'inp', maxLength: 60, value: r.name }), scene = h('input', { class: 'inp', maxLength: 80, value: r.scene, placeholder: 'เช่น เรือนกระจก รอบดึก' }), go = h('button', { class: 'btn' }, 'บันทึก');
  let ids = []; const ab = h('button', { class: 'btn p', type: 'button', onclick: () => run(ab, async () => { if (!ids.length) return toast('เลือกตัวละครก่อน'); await api.roomAdd(r.id, ids); await done(); }) }, 'เพิ่มเข้ากลุ่ม');
  const done = async () => { await loadRooms(); d.close(); route(); };
  const d = dialog(group ? 'จัดการฉากกลุ่ม' : 'จัดการฉาก',
    host && h('form', { onsubmit: e => { e.preventDefault(); run(go, async () => { await api.roomEdit(r.id, name.value, scene.value); await done(); }); } }, group && h('label', { class: 'f' }, 'ชื่อกลุ่ม', name), h('label', { class: 'f' }, 'สถานที่หรือฉาก', scene), go),
    group && h('div', {}, h('strong', {}, `ตัวละครในฉาก (${r.members.length})`), r.members.map(m => h('div', { class: 'row', style: 'min-height:56px' }, ava(m.id), h('span', { class: 'grow' }, who(m.id).name, m.host && h('span', { class: 'dim' }, ' · เจ้าของฉาก')), host && !m.mine && h('button', { class: 'btn p s', onclick: e => run(e.target, async () => { await api.roomLeave(r.id, m.id); await done(); }) }, 'นำออก')))),
    group && host && [h('strong', {}, 'เพิ่มตัวละคร'), picker(r.members.map(m => m.id), true, l => ids = l), ab],
    group && mine.map(m => h('button', { class: 'btn p', onclick: () => { d.close(); confirmBox('ออกจากกลุ่ม', who(m.id).name + ' จะไม่เห็นบทในกลุ่มนี้อีก', 'ออกจากกลุ่ม', async () => { await api.roomLeave(r.id, m.id); await loadRooms(); location.hash = '#chat'; }); } }, 'ให้ ' + who(m.id).name + ' ออกจากกลุ่ม')),
    !group && h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('button', { class: 'btn p', onclick: () => { d.close(); confirmBox('บล็อกผู้เล่น', 'ผู้เล่นนี้จะส่งข้อความหาคุณไม่ได้ ทั้งที่นี่และใน Custia Mail', 'บล็อก', async () => { await api.block(partner(r).id, true); toast('บล็อกแล้ว'); }); } }, 'บล็อกผู้เล่นนี้'), h('button', { class: 'btn p', onclick: e => run(e.target, async () => { await api.block(partner(r).id, false); toast('เลิกบล็อกแล้ว'); }) }, 'เลิกบล็อก')));
}
async function chatPage(main, id) {
  const list = h('div', { class: 'list scroll' });
  let kind = 'all';
  R.rooms = () => { const l = S.rooms.filter(r => kind === 'all' || r.kind === kind); list.replaceChildren(...(l.length ? l.map(r => h('div', { class: 'conv', 'aria-current': r.id === id ? 'true' : null }, roomFace(r), h('a', { class: 'grow', href: '#chat-' + r.id }, h('span', { class: 'l' }, h('strong', {}, roomName(r)), h('span', { class: 'dim' }, r.scene)), h('div', { class: 'dim' }, preview(r.last))), h('span', { class: 'n' }, r.unread && r.id !== id ? (r.unread > 99 ? '99+' : r.unread) : ''))) : [h('div', { class: 'empty' }, flower(52), h('p', {}, 'ยังไม่มีฉาก เลือกตัวละครแล้วเริ่มเล่นได้เลย'))])); };
  const pills = h('div', { class: 'pills', role: 'group', 'aria-label': 'กรองแชท' }, [['all', 'ทั้งหมด'], ['dm', 'ส่วนตัว'], ['group', 'กลุ่ม']].map(([k, t]) => h('button', { class: 'pill', 'aria-pressed': String(k === 'all'), onclick: e => { kind = k; [...pills.children].forEach(b => b.setAttribute('aria-pressed', b === e.target)); R.rooms(); } }, t)));
  main.append(h('div', { class: 'chats' + (id ? ' hidep' : '') }, h('h1', { class: 't hidep' }, 'CHAT.'), pills, list, h('button', { class: 'btn p', style: 'margin-bottom:12px', onclick: newScene }, 'เปิดฉากใหม่')));
  R.rooms(); await loadRooms();
  if (!id) return main.append(h('section', { class: 'dark hidep', style: 'flex:1' }, h('div', { class: 'empty' }, flower(64), h('p', {}, 'เลือกฉากทางซ้าย หรือเปิดฉากใหม่'))));
  const r = S.rooms.find(x => x.id === id);
  if (!r) return main.append(h('div', { class: 'empty' }, h('p', {}, 'ไม่พบฉากนี้'), h('a', { class: 'btn', href: '#chat' }, 'กลับไปแชท')));
  const speaker = r.members.find(m => m.id === S.me)?.id || r.members.find(m => m.mine)?.id, group = r.kind === 'group';
  const th = h('div', { class: 'thread scroll', 'aria-live': 'polite' }), del = async m => { await api.unsend(m.id); if (m.image) api.removeMedia([m.image]).catch(console.error); };
  const delm = async m => { await del(m); put({ ...m, deleted_at: new Date().toISOString(), action: '', speech: '', image: null }); };
  const top = () => th.scrollHeight - th.scrollTop - th.clientHeight;
  let newest = 0, oldest = null;
  const put = m => { const old = th.querySelector(`[data-id="${m.id}"]`), b = bubble(m, group, delm); if (old) return old.replaceWith(b); const near = top() < 160; th.append(b); newest = Math.max(newest, m.id); if (near || S.mine.includes(m.character_id)) th.scrollTop = 1e7; };
  const read = () => { if (newest && !document.hidden) { r.unread = 0; const x = S.rooms.find(y => y.id === id); if (x) x.unread = 0; badges(); api.markRead(id, newest).catch(console.error); } };
  const page = async () => { const L = await api.messages(id, oldest); const hgt = th.scrollHeight; th.querySelector('.more')?.remove(); th.prepend(...(L.length === 40 ? [h('button', { class: 'btn p s more', onclick: e => run(e.target, page) }, 'ดูบทก่อนหน้า')] : []), ...L.map(m => bubble(m, group, delm))); if (L.length) { if (!oldest) newest = L.at(-1).id; oldest = L[0].id; } th.scrollTop = th.scrollHeight - hgt; };
  R.message = m => { if (m.room_id !== id) return; put(m); read(); };
  R.wake = async () => { for (const m of await api.messages(id)) if (m.id > newest) put(m); read(); };
  main.append(h('section', { class: 'dark', style: 'flex:1' }, h('div', { class: 'dhead' }, h('a', { class: 'ib d onlyp', href: '#chat', 'aria-label': 'กลับไปรายการแชท' }, svg(I.back, 20)), roomFace(r), h('div', { class: 'grow' }, h('h2', { class: 't' }, roomName(r)), h('small', {}, [r.scene && 'ฉาก: ' + r.scene, group && r.members.length + ' ตัวละคร'].filter(Boolean).join(' · ') || meta(who(partner(r)?.id)))),
    !group && ia('db', 'แฟ้มใน Database', file(partner(r)?.id), 'r', 20), ib('more', 'จัดการฉาก', () => roomMenu(S.rooms.find(x => x.id === id) || r), 'd')), th,
    h('div', { class: 'foot' }, sayBox({ hint: 'เขียนบทของ ' + who(speaker).name, room: id, onsend: async (l, pic) => { const image = pic ? await api.upload(pic, id) : null; put(await api.send({ room_id: id, character_id: speaker, ...l, image })); } }))));
  await page(); th.scrollTop = 1e7; read(); R.rooms();
}
async function alertsPage(main) {
  const L = await api.alerts(), T = { comment: 'ต่อบทในโพสต์ของคุณ', flower: 'ให้ดอกไม้โพสต์ของคุณ', invite: 'ชวนคุณเข้าฉากกลุ่ม' };
  main.append(h('div', { class: 'col narrow' }, h('h1', { class: 't hidep' }, 'ALERTS.'), h('div', { class: 'list scroll', style: 'gap:10px' }, L.length ? L.map(a => h('div', { class: 'alert' + (a.read_at ? '' : ' u') }, ava(a.actor), h('a', { class: 'grow', href: a.kind === 'invite' ? '#chat-' + a.room_id : '#post-' + a.post_id }, h('strong', {}, who(a.actor).name), ' ', T[a.kind], h('div', { class: 'dim' }, when(a.created_at))))) : h('div', { class: 'empty' }, flower(52), h('p', {}, 'ยังไม่มีแจ้งเตือน')))));
  if (S.alerts) { await api.alertsRead(); S.alerts = 0; badges(); }
}
function switcher() {
  const d = dialog('สลับตัวละคร', S.mine.map(id => person(who(id), () => { S.me = id; try { localStorage.setItem('wire-me', id); } catch { } d.close(); frame(); route(); }, String(id === S.me))), h('a', { class: 'btn p', href: SITE + 'database.html?mine=1' }, 'จัดการตัวละครใน Database ↗'));
}
function mePage(main) {
  const p = me(), big = h('h1', { class: 't' }, p.name), go = h('button', { class: 'btn' }, 'บันทึกชื่อ'), inp = h('input', { class: 'inp grow', id: 'nick', maxLength: 40, value: p.name, style: 'flex-basis:180px', oninput: () => big.textContent = inp.value.trim() || p.file_name });
  main.append(h('div', { class: 'col narrow' }, h('div', { class: 'list scroll' },
    h('section', { class: 'hero' }, h('div', { class: 'grow' }, big, h('div', {}, meta(p)), h('a', { class: 'btn w', style: 'margin-top:16px;padding:0 18px;white-space:nowrap', href: file(p.id) }, 'แฟ้มใน Database ↗')), p.portrait && picture('custia-portraits', p.portrait, { alt: p.name })),
    h('section', { class: 'box' }, h('label', { for: 'nick', style: 'font-weight:700;font-size:17px' }, 'ชื่อที่แสดงในโรลเพลย์'),
      h('form', { class: 'row', style: 'flex-wrap:wrap', onsubmit: e => { e.preventDefault(); const v = inp.value.trim() || p.file_name; run(go, async () => { await api.setName(p.id, v); p.name = v; inp.value = v; frame(); route(); toast('บันทึกชื่อแล้ว'); }); } }, inp, go),
      h('p', { class: 'dim' }, 'เปลี่ยนเฉพาะที่นี่ ชื่อในแฟ้ม Database ยังเป็น ' + p.file_name),
      h('div', { class: 'row line' }, h('div', { class: 'grow' }, h('div', { class: 'dim' }, 'รูปโปรไฟล์'), h('strong', {}, 'ใช้รูปจาก Database')), ava(p.id)),
      h('div', { class: 'row line' }, h('div', { class: 'grow' }, h('div', { class: 'dim' }, 'ตัวละครที่ใช้อยู่'), h('strong', {}, p.name)), h('button', { class: 'btn p s', onclick: switcher }, 'สลับตัวละคร')),
      h('div', { class: 'row line' }, h('div', { class: 'grow' }, h('div', { class: 'dim' }, 'บัญชี'), h('strong', {}, 'เข้าสู่ระบบด้วย Discord')), h('button', { class: 'btn p s', onclick: () => confirmBox('ออกจากระบบ', 'จะออกจากเว็บ Custia ในเครื่องนี้ด้วย', 'ออกจากระบบ', () => api.signOut()) }, 'ออกจากระบบ'))))));
}

// ---------- โครงหน้า
const TABS = [['feed', 'ฟีด', 'WIRE.'], ['chat', 'แชท', 'CHAT.'], ['alerts', 'แจ้งเตือน', 'ALERTS.'], ['me', 'ตัวละคร', 'PROFILE.']];
function badges() {
  const n = S.rooms.reduce((a, r) => a + r.unread, 0), f = x => x > 99 ? '99+' : x || '';
  document.querySelectorAll('[data-n=chat]').forEach(e => e.textContent = f(n)); document.querySelectorAll('[data-n=alerts]').forEach(e => e.textContent = f(S.alerts));
  document.title = (n + S.alerts ? `(${n + S.alerts}) ` : '') + 'WIRE · Custia';
}
function frame() {
  const nav = ([k, t]) => [svg(I[k], 23), t, h('span', { class: 'n', 'data-n': k })];
  app.replaceChildren(h('div', { class: 'shell' },
    h('nav', { class: 'slim', 'aria-label': 'เว็บ Custia' }, [['home', 'พอร์ทัล Custia', 'index.html'], ['mail', 'Mail', 'mail.html'], ['db', 'Database', 'database.html'], ['mission', 'Missions', 'missions.html'], ['rank', 'Leaderboard', 'leaderboard.html']].map(([i, t, u]) => ia(i, t, SITE + u))),
    h('nav', { class: 'rail', 'aria-label': 'เมนูหลัก' }, h('a', { class: 'brand t', href: '#feed', 'aria-label': 'WIRE' }, flower(38, '#fff'), h('span', {}, 'WIRE.')), TABS.map(t => h('a', { class: 'tab', href: '#' + t[0], 'data-tab': t[0] }, nav(t))),
      S.me && h('button', { class: 'mechip', 'aria-label': 'สลับตัวละคร', onclick: switcher }, ava(S.me, false), h('span', { class: 'grow' }, h('strong', {}, me().name), h('span', { style: 'font-size:14px' }, 'สลับตัวละคร')))),
    h('header', { class: 'ptop' }, flower(34), h('h1', { class: 't', id: 'ptitle' }), ia('home', 'กลับพอร์ทัล Custia', SITE + 'index.html', 'w')),
    h('main', { class: 'main' }),
    h('nav', { class: 'pnav', 'aria-label': 'เมนูหลัก' }, [TABS[0], TABS[1], null, TABS[2], TABS[3]].map(t => t ? h('a', { href: '#' + t[0], 'data-tab': t[0] }, nav(t)) : h('button', { class: 'plus', 'aria-label': 'เปิดฉากใหม่', onclick: () => S.me && composer() }, svg(I.plus, 26))))));
  if (DEMO) app.prepend(h('div', { class: 'demo' }, 'โหมดทดลอง ข้อมูลสมมติ'));
  badges();
}
let turn = 0;
async function route() {
  const [, tab, id] = /^#(\w+)-?(.*)$/.exec(location.hash) || [0, 'feed', ''], t = ++turn, on = tab === 'post' ? 'feed' : tab; R = {};
  document.querySelectorAll('[data-tab]').forEach(e => e.dataset.tab === on ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current'));
  $('#ptitle').textContent = TABS.find(x => x[0] === on)?.[2] || 'WIRE.';
  $('.shell').classList.toggle('full', tab === 'post' || (tab === 'chat' && !!id));
  const main = h('main', { class: 'main' }); $('main').replaceWith(main);
  if (!S.me) return main.append(needChar());
  try { await ({ feed: feedPage, post: postPage, chat: chatPage, alerts: alertsPage, me: mePage }[tab] || feedPage)(main, id); }
  catch (e) { if (t === turn) { oops(e); main.replaceChildren(h('div', { class: 'empty' }, h('p', {}, 'เปิดหน้านี้ไม่สำเร็จ'), h('button', { class: 'btn', onclick: route }, 'ลองอีกครั้ง'))); } }
}
function login() {
  const b = h('button', { class: 'btn w', onclick: () => run(b, () => api.signIn()) }, 'เข้าสู่ระบบด้วย Discord');
  app.replaceChildren(h('div', { class: 'login' }, h('div', {}, flower(56, '#fff'), h('h1', { class: 't' }, 'WIRE.'), h('p', {}, 'พื้นที่โรลเพลย์ของชุมชน Prisoners of Custia ใช้บัญชีและตัวละครเดียวกับเว็บหลัก'), b, h('a', { href: SITE + 'index.html', style: 'text-decoration:underline;min-height:44px' }, 'กลับพอร์ทัล Custia'))));
}
async function start() {
  try {
    api = await (await import(DEMO ? './demo.js' : './api.js')).connect();
    if (!api.uid) return login();
    const [people, follows, rooms, alerts] = await Promise.all([api.people(), api.follows(), api.rooms(), api.alerts()]);
    S.people = new Map(people.map(p => [p.id, p])); S.mine = people.filter(p => p.mine).map(p => p.id); S.follows = new Set(follows); S.rooms = rooms; S.alerts = alerts.filter(a => !a.read_at).length;
    let last; try { last = localStorage.getItem('wire-me'); } catch { }
    S.me = S.mine.includes(last) ? last : S.mine[0] || null;
    frame(); addEventListener('hashchange', route); await route();
    let t; const soon = () => { clearTimeout(t); t = setTimeout(() => loadRooms().catch(console.error), 500); };
    api.live({ message: m => { R.message?.(m); soon(); }, alert: () => { S.alerts++; badges(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { soon(); R.wake?.().catch(console.error); } });
  } catch (e) { oops(e); app.replaceChildren(h('div', { class: 'boot' }, h('p', {}, 'เชื่อมต่อ WIRE ไม่สำเร็จ'), h('button', { class: 'btn', onclick: () => location.reload() }, 'ลองอีกครั้ง'))); }
}
start();
