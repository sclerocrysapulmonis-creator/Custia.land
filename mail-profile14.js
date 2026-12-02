/* CUSTIA Stage 14.22 — Mail: character profiles + character picker + clean light / dark chat.
   - Chat header shows the other player's characters (photo + name) — tap to open their database profile.
   - "Sending as" becomes avatar chips: players with two characters pick which one speaks (OC tab).
   - Clean plain chat background with a light / dark switch (remembered on this device). */
import { db, rpc } from './mail-notifications948.js?v=1415';
const $ = id => document.getElementById(id);
const H = document.documentElement;
const T = (en, th) => (H.lang === 'th' || localStorage.getItem('custia.language') === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; e.setAttribute('data-no-translate', ''); return e; };
const urls = new Map();
async function photo(path) {
  if (!path) return null; if (urls.has(path)) return urls.get(path);
  const p = db.storage.from('custia-portraits').createSignedUrl(path, 3600).then(r => r.data?.signedUrl || null).catch(() => null);
  urls.set(path, p); return p;
}
const nameOf = c => (c.alias && c.alias.trim()) || c.name || '—';
const numOf = c => c.registry_type === 'prisoner' ? (c.number ? '#' + c.number : '') : (c.character_class || c.registry_type || '');
function avatar(c, size) {
  const a = el('span', 'mp14-av'); a.style.setProperty('--s', (size || 40) + 'px');
  a.textContent = nameOf(c).slice(0, 1).toUpperCase();
  photo(c.portrait).then(u => { if (u) { a.textContent = ''; a.style.backgroundImage = `url("${u}")`; a.classList.add('has-img'); } });
  return a;
}
/* ---------- theme ---------- */
const KEY = 'custia.mailTheme';
const theme = () => { try { return localStorage.getItem(KEY) || 'light'; } catch { return 'light'; } };
function applyTheme(t) { document.body.classList.toggle('mp14-dark', t === 'dark'); document.body.classList.add('mp14'); const b = $('mp14-theme'); if (b) { b.textContent = t === 'dark' ? '☀' : '☾'; b.setAttribute('aria-label', t === 'dark' ? T('Light chat', 'ธีมสว่าง') : T('Dark chat', 'ธีมมืด')); b.setAttribute('aria-pressed', String(t === 'dark')); } }
function themeButton() {
  const head = document.querySelector('#chat > header'); if (!head || $('mp14-theme')) return;
  const b = el('button', 'mp14-theme'); b.id = 'mp14-theme'; b.type = 'button';
  b.onclick = () => { const t = theme() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch {} applyTheme(t); };
  head.insertBefore(b, $('block')); applyTheme(theme());
}
/* ---------- the other player's characters in the header ---------- */
let lastPeer = '', myChars = null;
async function peerProfile() {
  const peer = $('peer')?.textContent || ''; if (!peer || peer === lastPeer || $('chat').hidden) return; lastPeer = peer;
  let strip = $('mp14-peer'); if (!strip) { strip = el('div', 'mp14-peer'); strip.id = 'mp14-peer'; document.querySelector('#chat > header').after(strip); }
  strip.replaceChildren();
  try {
    const list = await rpc('conversation_list', { p_limit: 100, p_offset: 0 });
    const conv = list.find(c => c.player_name === peer); if (!conv?.other_user_id) { strip.hidden = true; return; }
    const r = await db.from('custia_characters').select('*').eq('owner', conv.other_user_id).order('created_at', { ascending: true });
    const chars = (r.data || []); if (!chars.length) { strip.hidden = true; return; }
    strip.hidden = false; strip.append(el('small', 'mp14-k', T('THEIR CHARACTERS', 'ตัวละครของอีกฝ่าย')));
    for (const c of chars) {
      const a = el('a', 'mp14-card'); a.href = 'database.html?character=' + encodeURIComponent(c.id); a.title = T('Open profile', 'เปิดโปรไฟล์');
      const t = el('span', 'mp14-t'); t.append(el('b', '', nameOf(c)), el('small', '', [numOf(c), c.zone ? 'Z-' + c.zone : '', c.life_status === 'dead' ? T('✝ dead', '✝ เสียชีวิต') : ''].filter(Boolean).join(' · ')));
      a.append(avatar(c, 40), t); if (c.life_status === 'dead') a.classList.add('is-dead');
      strip.append(a);
    }
  } catch { strip.hidden = true; }
}
/* ---------- my characters as "sending as" chips ---------- */
async function mine() {
  if (myChars) return myChars;
  const uid = (await db.auth.getSession()).data.session?.user?.id; if (!uid) return [];
  const r = await db.from('custia_characters').select('*').eq('owner', uid).order('created_at', { ascending: true });
  myChars = r.data || []; return myChars;
}
async function picker() {
  const sel = $('identity'); if (!sel || $('chat').hidden) return;
  let box = $('mp14-me'); if (!box) { box = el('div', 'mp14-me'); box.id = 'mp14-me'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', T('Sending as', 'ส่งในนาม')); sel.closest('label').after(box); }
  const opts = [...sel.options].filter(o => o.value !== 'ooc' && !o.hidden);
  const owner = document.body.classList.contains('ms14-owner');
  box.hidden = owner || !opts.length;
  if (box.hidden) return;
  const key = opts.map(o => o.value).join() + '|' + sel.value;
  if (box.dataset.key === key) return; box.dataset.key = key;
  const chars = await mine(); box.replaceChildren(el('small', 'mp14-k', T('SPEAKING AS', 'พูดในนาม')));
  for (const o of opts) {
    const c = chars.find(x => x.id === o.value) || { name: o.dataset.name || o.textContent };
    const b = el('button', 'mp14-pick'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(sel.value === o.value));
    const t = el('span', 'mp14-t'); t.append(el('b', '', nameOf(c)), el('small', '', numOf(c) || 'OC'));
    b.append(avatar(c, 34), t);
    b.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); box.dataset.key = ''; picker(); };
    box.append(b);
  }
}
let t = 0;
const tick = () => { clearTimeout(t); t = setTimeout(() => { themeButton(); peerProfile(); picker(); }, 120); };
new MutationObserver(tick).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
applyTheme(theme()); tick();
const grow = () => { const b = $('body'); if (!b) return; b.style.height = 'auto'; b.style.height = Math.min(160, b.scrollHeight + 2) + 'px'; };
document.addEventListener('input', e => { if (e.target && e.target.id === 'body') grow(); });
