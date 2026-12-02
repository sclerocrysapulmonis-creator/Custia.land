/* CUSTIA Stage 14.13 — on-screen popup for incoming message requests (any page with the MAIL button).
   Listens to 'custia-mail-request' from mail-notifications948.js. Accept / Decline right in the popup. */
import { rpc } from './mail-notifications948.js?v=1415';
const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const KEY = 'custia.reqpop14';
const seen = new Set((() => { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { return []; } })());
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...seen].slice(-100))); } catch {} };
let stack = null;
function host() {
  if (stack && stack.isConnected) return stack;
  stack = el('div', 'rq14-stack'); stack.setAttribute('aria-live', 'polite'); stack.setAttribute('data-no-translate', '');
  document.body.append(stack); return stack;
}
window.addEventListener('custia-mail-request', e => {
  const r = e.detail; if (!r?.id || seen.has(r.id) || location.pathname.endsWith('/mail.html') && document.getElementById('modal')?.open) return;
  seen.add(r.id); keep();
  const card = el('section', 'rq14'); card.setAttribute('role', 'alertdialog'); card.setAttribute('aria-label', T('New message request', 'คำขอส่งข้อความใหม่'));
  card.append(el('p', 'rq14-k', T('New message request', 'คำขอส่งข้อความใหม่')), el('b', 'rq14-name', r.player_name || T('A player', 'ผู้เล่น')));
  if (r.introduction) card.append(el('p', 'rq14-intro', r.introduction));
  const msg = el('p', 'rq14-msg');
  const row = el('div', 'rq14-row');
  const mk = (txt, cls, fn) => { const b = el('button', 'rq14-btn ' + cls, txt); b.type = 'button'; b.onclick = fn; return b; };
  const done = () => { card.classList.add('is-out'); setTimeout(() => card.remove(), 250); };
  const reply = async action => {
    row.querySelectorAll('button').forEach(b => b.disabled = true); msg.textContent = '…';
    try {
      const x = await rpc('request_reply', { p_request: r.id, p_action: action });
      if (action === 'accept' && !['expired', 'unavailable', 'invalid_action'].includes(x?.status)) {
        msg.textContent = T('Accepted. You can chat now.', 'ตอบรับแล้ว เริ่มคุยได้เลย');
        row.replaceChildren(); const a = el('a', 'rq14-btn is-main', T('Open chat →', 'เปิดแชท →')); a.href = 'mail.html' + (x?.conversation_id ? '?conversation=' + encodeURIComponent(x.conversation_id) + '&name=' + encodeURIComponent(r.player_name || '') : ''); row.append(a, mk(T('Close', 'ปิด'), '', done));
      } else if (action === 'decline') { msg.textContent = T('Declined.', 'ปฏิเสธแล้ว'); setTimeout(done, 1200); }
      else { msg.textContent = x?.status === 'expired' ? T('This request has expired.', 'คำขอนี้หมดอายุแล้ว') : T('This request is no longer available.', 'คำขอนี้ใช้ไม่ได้แล้ว'); setTimeout(done, 2000); }
      window.dispatchEvent(new Event('custia-mail-refresh'));
    } catch (err) { msg.textContent = err.message; row.querySelectorAll('button').forEach(b => b.disabled = false); }
  };
  row.append(mk(T('Accept', 'ตอบรับ'), 'is-main', () => reply('accept')), mk(T('Decline', 'ปฏิเสธ'), '', () => reply('decline')), mk(T('Later', 'ไว้ทีหลัง'), 'is-ghost', done));
  card.append(row, msg);
  host().prepend(card);
  while (stack.children.length > 3) stack.lastElementChild.remove();
});
const css = document.createElement('style');
css.textContent = `.rq14-stack{position:fixed;z-index:2147483000;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);width:min(420px,calc(100vw - 24px));display:flex;flex-direction:column;gap:10px;pointer-events:none}
.rq14{pointer-events:auto;background:#fff;color:#111;border:1.5px solid #111;box-shadow:8px 8px 0 #e4003b;padding:14px 16px;font:400 14px/1.5 'IBM Plex Sans Thai',system-ui,sans-serif;animation:rq14in .3s cubic-bezier(.2,.8,.2,1)}
.rq14.is-out{opacity:0;transform:translateY(-10px);transition:.25s}
@keyframes rq14in{from{opacity:0;transform:translateY(-16px)}}
.rq14-k{margin:0;font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#e4003b}
.rq14-name{display:block;margin:4px 0;font:400 24px/1.1 'Anton',Impact,sans-serif;text-transform:uppercase;overflow-wrap:anywhere}
.rq14-intro{margin:0 0 6px;padding:8px 10px;background:#f2f2f0;border-left:3px solid #e4003b;white-space:pre-line;max-height:7.5em;overflow:auto}
.rq14-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.rq14-btn{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;padding:0 14px;display:inline-grid;place-items:center;border:1.5px solid #111;font:500 12px 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#111;background:#fff}
.rq14-btn.is-main{background:#e4003b;border-color:#e4003b;color:#fff}.rq14-btn.is-ghost{border-color:transparent;color:#666}
.rq14-btn:disabled{opacity:.5}.rq14-btn:focus-visible{outline:3px solid #111;outline-offset:2px}
.rq14-msg{margin:6px 0 0;min-height:0;font-weight:500}.rq14-msg:empty{display:none}`;
document.head.append(css);
