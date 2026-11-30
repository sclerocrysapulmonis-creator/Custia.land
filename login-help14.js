/* CUSTIA Stage 14.10 — help under the "Continue with Discord" button for players who forgot their Discord password. */
(function () {
  const TXT = {
    en: { sum: 'Forgot your Discord password?', items: [
      ['Scan a QR code', 'On a computer, the Discord login page shows a QR code. Open the Discord app on a phone that is already logged in and scan it — no password needed.'],
      ['Use a passkey', 'If you saved a passkey for Discord before, choose “Sign in with passkey” on the Discord login page.'],
      ['Reset the password', 'Tap “Forgot your password?” on the Discord login page to get a reset email.']],
      note: 'All of these happen on Discord’s own page after you press the button above.' },
    th: { sum: 'ลืมรหัสผ่าน Discord?', items: [
      ['สแกน QR', 'บนคอมพิวเตอร์ หน้าล็อกอินของ Discord จะมี QR โค้ด เปิดแอป Discord บนมือถือที่ล็อกอินค้างไว้แล้วสแกน ไม่ต้องใช้รหัส'],
      ['ใช้ Passkey', 'ถ้าเคยตั้ง passkey ของ Discord ไว้ เลือก “ลงชื่อเข้าใช้ด้วย passkey” ในหน้าล็อกอินของ Discord'],
      ['รีเซ็ตรหัสผ่าน', 'กด “ลืมรหัสผ่าน?” ในหน้าล็อกอินของ Discord เพื่อรับอีเมลตั้งรหัสใหม่']],
      note: 'ทั้งหมดนี้ทำในหน้าของ Discord หลังกดปุ่มด้านบน' }
  };
  const CSS = '.lh14{margin:12px 0 0;max-width:460px;text-align:left;font:400 14px/1.55 "IBM Plex Sans Thai",system-ui,sans-serif;color:inherit}' +
    '.lh14 summary{cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:36px;font:500 12px/1.2 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.85}' +
    '.lh14 summary::-webkit-details-marker{display:none}.lh14 summary::before{content:"?";display:inline-grid;place-items:center;width:20px;height:20px;border:1.5px solid currentColor;border-radius:50%;font-size:11px}' +
    '.lh14 summary:hover,.lh14[open] summary{opacity:1;text-decoration:underline;text-underline-offset:3px}' +
    '.lh14 ol{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:8px;counter-reset:lh}' +
    '.lh14 li{counter-increment:lh;display:grid;grid-template-columns:26px 1fr;gap:2px 8px;padding:10px 12px;border:1.5px solid currentColor;border-radius:4px}' +
    '.lh14 li::before{content:counter(lh);grid-row:1/span 2;font:700 18px/1.1 "Anton",Impact,sans-serif;color:#e4003b}' +
    '.lh14 li b{font-weight:600}.lh14 li span{opacity:.8}.lh14 p{margin:8px 0 0;font-size:12px;opacity:.7}';
  function build(btn) {
    const lang = document.documentElement.lang === 'th' ? 'th' : 'en', t = TXT[lang];
    let d = btn.parentElement.querySelector(':scope > .lh14');
    if (d && d.dataset.lang === lang) return;
    const open = d?.open; d?.remove();
    d = document.createElement('details'); d.className = 'lh14'; d.dataset.lang = lang; d.setAttribute('data-no-translate', ''); if (open) d.open = true;
    const s = document.createElement('summary'); s.textContent = t.sum; d.append(s);
    const ol = document.createElement('ol');
    for (const [h, b] of t.items) { const li = document.createElement('li'); const x = document.createElement('b'); x.textContent = h; const y = document.createElement('span'); y.textContent = b; li.append(x, y); ol.append(li); }
    const p = document.createElement('p'); p.textContent = t.note;
    d.append(ol, p); btn.after(d);
  }
  function sync() {
    const btn = document.getElementById('login'); if (!btn) return;
    if (!document.getElementById('lh14-css')) { const st = document.createElement('style'); st.id = 'lh14-css'; st.textContent = CSS; document.head.append(st); }
    const d = btn.parentElement.querySelector(':scope > .lh14');
    const hidden = btn.hidden || getComputedStyle(btn).display === 'none';
    if (hidden) { if (d && !d.hidden) d.hidden = true; return; }
    build(btn); const d2 = btn.parentElement.querySelector(':scope > .lh14'); if (d2 && d2.hidden) d2.hidden = false;
  }
  const start = () => { sync(); new MutationObserver(() => { clearTimeout(start.t); start.t = setTimeout(sync, 100); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class', 'style'], childList: true }); new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
