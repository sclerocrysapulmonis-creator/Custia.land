/* CUSTIA Stage 14.13 — "Contact owner" opens the message-request dialog right on the character file
   (no page change). Flow: contact owner → send request (+ optional introduction) → the owner gets an
   on-screen request popup → accept → chat opens in Mail. Uses the existing custia_mail_* functions. */
import { rpc } from './mail-notifications948.js?v=1415';

const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const MSG = {
  open_chat: ['You can already chat with this player.', 'คุณคุยกับผู้เล่นคนนี้ได้อยู่แล้ว'],
  own_character: ['This is your own character.', 'นี่คือตัวละครของคุณเอง'],
  unavailable: ['This player cannot receive requests right now.', 'ผู้เล่นคนนี้รับคำขอไม่ได้ในตอนนี้'],
  request_sent: ['Request sent. They will see it on screen right away.', 'ส่งคำขอแล้ว อีกฝ่ายจะเห็นแจ้งเตือนบนหน้าจอทันที'],
  already_requested: ['You already sent a request. Waiting for them to accept.', 'คุณส่งคำขอไปแล้ว รออีกฝ่ายตอบรับ'],
  pending_outgoing: ['You already sent a request. Waiting for them to accept.', 'คุณส่งคำขอไปแล้ว รออีกฝ่ายตอบรับ'],
  pending_incoming: ['They already sent you a request — open Mail to accept it.', 'อีกฝ่ายส่งคำขอมาหาคุณแล้ว เปิด Mail เพื่อตอบรับ'],
  cooldown: ['Please wait a little before sending again.', 'รอสักครู่ก่อนส่งอีกครั้ง'],
  rate_limited: ['Too many requests. Try again later.', 'ส่งคำขอบ่อยเกินไป ลองใหม่ภายหลัง'],
  introduction_too_long: ['Introduction is too long (500 characters max).', 'ข้อความแนะนำยาวเกิน 500 ตัวอักษร'],
  blocked: ['This conversation is blocked.', 'บทสนทนานี้ถูกบล็อก'],
  pending_limit: ['You have too many requests waiting. Wait for replies first.', 'คุณมีคำขอที่รอตอบมากเกินไป รอให้มีคนตอบก่อน'],
  invalid_recipient: ['This player cannot be contacted.', 'ติดต่อผู้เล่นคนนี้ไม่ได้']
};
const say = st => { const m = MSG[st]; return m ? T(m[0], m[1]) : T('Status: ', 'สถานะ: ') + st; };

async function openContact(characterId, label) {
  const d = el('dialog', 'ct14'); d.setAttribute('data-no-translate', '');
  const head = el('div', 'ct14-head'); head.append(el('p', 'ct14-k', T('Message request', 'คำขอส่งข้อความ')), el('h3', '', T('Contact the owner', 'ติดต่อเจ้าของ') + (label ? ' · ' + label : '')));
  const body = el('div', 'ct14-body'), msg = el('p', 'ct14-msg'); msg.setAttribute('role', 'status');
  const foot = el('div', 'ct14-foot');
  const close = el('button', 'ct14-btn', T('Close', 'ปิด')); close.type = 'button'; close.onclick = () => d.close();
  foot.append(close);
  d.append(head, body, msg, foot);
  document.body.append(d); d.onclose = () => d.remove(); d.showModal();
  msg.textContent = T('Checking…', 'กำลังตรวจสอบ…');
  let r;
  try { r = await rpc('contact_owner', { p_character: characterId }); }
  catch (e) { msg.textContent = /sign in/i.test(e.message) ? T('Please sign in with Discord first.', 'กรุณาเข้าสู่ระบบด้วย Discord ก่อน') : e.message; return; }
  const who = r.player_name || '';
  if (r.status === 'open_chat') {
    msg.textContent = say('open_chat');
    const a = el('a', 'ct14-btn is-main', T('Open chat in Mail →', 'เปิดแชทใน Mail →')); a.href = 'mail.html?character=' + encodeURIComponent(characterId); foot.append(a); return;
  }
  if (r.status !== 'new_request') { msg.textContent = say(r.status); if (r.status === 'pending_incoming') { const a = el('a', 'ct14-btn is-main', T('Open Mail →', 'เปิด Mail →')); a.href = 'mail.html'; foot.append(a); } return; }
  msg.textContent = '';
  body.append(el('p', 'ct14-to', T('To: ', 'ถึง: ') + (who || T('character owner', 'เจ้าของตัวละคร'))));
  const lab = el('label', 'ct14-lab', T('Introduction (optional, shown with your request)', 'ข้อความแนะนำตัว (ไม่บังคับ แสดงพร้อมคำขอ)'));
  const ta = el('textarea'); ta.maxLength = 500; ta.rows = 4; ta.placeholder = T('Hi! I would like to roleplay with your character…', 'สวัสดี อยากโรลกับตัวละครของคุณ…');
  const cnt = el('span', 'ct14-cnt', '0 / 500'); ta.oninput = () => { cnt.textContent = ta.value.length + ' / 500'; };
  lab.append(ta, cnt); body.append(lab);
  const send = el('button', 'ct14-btn is-main', T('Send request', 'ส่งคำขอ')); send.type = 'button';
  send.onclick = async () => {
    send.disabled = true; msg.textContent = T('Sending…', 'กำลังส่ง…');
    try {
      const x = await rpc('request_send', { p_recipient: r.user_id, p_introduction: ta.value });
      if (x.status === 'open_chat') { msg.textContent = say('open_chat'); const a = el('a', 'ct14-btn is-main', T('Open chat in Mail →', 'เปิดแชทใน Mail →')); a.href = 'mail.html?character=' + encodeURIComponent(characterId); send.replaceWith(a); return; }
      msg.textContent = say(x.status === 'sent' || x.status === 'created' ? 'request_sent' : x.status);
      if (['sent', 'created', 'request_sent', 'already_requested', 'pending_outgoing'].includes(x.status)) { send.remove(); ta.disabled = true; } else send.disabled = false;
    } catch (e) { msg.textContent = e.message; send.disabled = false; }
  };
  foot.append(send); ta.focus();
}

document.addEventListener('click', e => {
  const a = e.target.closest?.('a.mail-contact948'); if (!a) return;
  const id = new URL(a.href, location.href).searchParams.get('character'); if (!id) return;
  e.preventDefault(); e.stopPropagation();
  const label = (typeof window.current !== 'undefined' && window.current?.alias) || document.querySelector('#dossier13 .dz-name')?.textContent || '';
  openContact(id, label);
}, true);

const css = document.createElement('style');
css.textContent = `.ct14{border:1.5px solid #111;border-radius:0;padding:0;width:min(460px,92vw);background:#f6f6f4;color:#111;box-shadow:10px 10px 0 #e4003b;font:400 15px/1.5 'IBM Plex Sans Thai',system-ui,sans-serif}
.ct14::backdrop{background:rgba(0,0,0,.55)}
.ct14-head{padding:18px 20px 12px;border-bottom:1.5px solid #111;background:#fff}
.ct14-k{margin:0;font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#e4003b}
.ct14 h3{margin:6px 0 0;font:400 28px/1.05 'Anton',Impact,sans-serif;text-transform:uppercase;overflow-wrap:anywhere}
.ct14-body{padding:14px 20px 0}.ct14-to{margin:0 0 10px;font-weight:600}
.ct14-lab{display:grid;gap:6px;font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#555}
.ct14 textarea{font:400 15px/1.5 'IBM Plex Sans Thai',system-ui,sans-serif;padding:10px 12px;border:1.5px solid #111;border-radius:0;background:#fff;color:#111;resize:vertical;text-transform:none;letter-spacing:0}
.ct14-cnt{justify-self:end;font-size:10px;color:#888}
.ct14-msg{margin:12px 20px 0;min-height:1.4em;font-weight:500}
.ct14-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding:14px 20px 18px}
.ct14-btn{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:0 18px;display:inline-grid;place-items:center;border:1.5px solid #111;font:500 12px 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#111;background:#fff}
.ct14-btn.is-main{background:#e4003b;border-color:#e4003b;color:#fff}
.ct14-btn:disabled{opacity:.5;cursor:wait}.ct14-btn:focus-visible{outline:3px solid #111;outline-offset:2px}`;
document.head.append(css);
