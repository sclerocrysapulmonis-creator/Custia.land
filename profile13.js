/* CUSTIA Stage 14.2 — account page: USER // PROFILE layout + fingerprint scan for personnel codes.
   Visual only: online.js still loads and saves the profile, logs out and checks codes. No auth/email changes. */
(() => {
  const $ = id => document.getElementById(id);
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const LOGO = '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect x="52" y="52" width="16" height="16" rx="3" class="hole"/>';

  /* ---------- theme (shared key with the database page) ---------- */
  const THEME_KEY = 'custia-theme';
  const root = document.documentElement;
  const themeNow = () => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } } ;
  const applyTheme = t => { root.dataset.custiaTheme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); };
  applyTheme(themeNow());

  /* ---------- USER // PROFILE ---------- */
  const identity = $('identity'), form = $('profile');
  if (identity && form) {
    const section = identity.closest('section');
    section.classList.add('pf13');
    const top = el('div', 'pf13-top'); top.setAttribute('data-no-translate', '');
    const kicker = el('p', 'pf13-kicker');
    const theme = el('button', 'pf13-theme'); theme.type = 'button';
    theme.onclick = () => { const t = root.dataset.custiaTheme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(THEME_KEY, t); } catch {} applyTheme(t); paint(); };
    const avatarBtn = el('button', 'pf13-avatar'); avatarBtn.type = 'button';
    const ph = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ph.setAttribute('viewBox', '0 0 120 120'); ph.setAttribute('aria-hidden', 'true'); ph.classList.add('pf13-ph'); ph.innerHTML = LOGO;
    const img = $('account-avatar'); if (img) { img.removeAttribute('style'); avatarBtn.append(img); }
    avatarBtn.append(ph, el('span', 'pf13-edit'));
    const fileInput = form.elements.avatar;
    avatarBtn.onclick = () => fileInput?.click();
    fileInput?.addEventListener('change', () => { const f = fileInput.files[0]; if (f && img) { img.src = URL.createObjectURL(f); img.hidden = false; } });
    const name = el('div', 'pf13-name');
    name.append(identity); // online.js inserts the @username line right after #identity
    top.append(kicker, theme, avatarBtn, name);
    section.prepend(top);
    // links + heading
    const links = [...section.children].find(n => n.tagName === 'P' && n.querySelector('a[href="portal.html"]'));
    const h2 = [...section.children].find(n => n.tagName === 'H2');
    if (h2) h2.hidden = true;
    // description
    const ta = form.elements.about;
    if (ta && !ta.dataset.pf13) { ta.dataset.pf13 = '1'; Object.defineProperty(ta, 'placeholder', { configurable: true, get() { return this.getAttribute('placeholder') || ''; }, set() {} }); } // keep our bilingual placeholder
    const descLabel = ta?.closest('label');
    const head = el('div', 'pf13-deschead'); head.setAttribute('data-no-translate', '');
    const dl = el('span', 'pf13-desclabel'), count = el('span', 'pf13-count');
    head.append(dl, el('span', 'pf13-line'), count);
    if (descLabel) { descLabel.classList.add('pf13-desc'); descLabel.before(head); }
    const limit = () => (ta && ta.value.length > 280 ? 2000 : 280);
    const sync = () => { if (!ta) return; ta.maxLength = limit(); count.textContent = ta.value.length + '/' + limit(); };
    ta?.addEventListener('input', sync);
    new MutationObserver(sync).observe(form, { subtree: true, attributes: true, attributeFilter: ['value'] });
    setInterval(sync, 1500);
    fileInput?.closest('label')?.classList.add('pf13-hidefile');
    const logout = $('logout'); logout?.classList.add('pf13-logout'); if (logout) form.after(logout);
    if (links) { links.classList.add('pf13-links'); (logout || form).after(links); }
    function paint() {
      kicker.textContent = 'USER // PROFILE';
      theme.textContent = root.dataset.custiaTheme === 'dark' ? '◐' : '◑';
      theme.setAttribute('aria-label', T('Switch light / dark theme', 'สลับธีมสว่าง / มืด'));
      avatarBtn.setAttribute('aria-label', T('Change profile picture', 'เปลี่ยนรูปโปรไฟล์'));
      dl.textContent = T('DESCRIPTION', 'คำอธิบาย');
      if (ta) ta.setAttribute('placeholder', T('about you / your contact', 'เกี่ยวกับคุณ / ช่องทางติดต่อ'));
      if (logout) logout.textContent = T('LOG OUT', 'ออกจากระบบ');
      const save = form.querySelector('button'); if (save) save.textContent = T('SAVE PROFILE', 'บันทึกโปรไฟล์');
      sync();
    }
    paint();
    new MutationObserver(() => setTimeout(paint, 60)).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  /* ---------- fingerprint scan before a personnel code is sent ---------- */
  const staff = $('staff-form');
  if (!staff) return;
  let approved = false;
  const HOLD = 1800;
  const dlg = el('dialog', 'fp13'); dlg.setAttribute('data-no-translate', '');
  const card = el('div', 'fp13-card');
  const title = el('p', 'fp13-title'), sub = el('p', 'fp13-sub');
  const pad = el('button', 'fp13-pad'); pad.type = 'button';
  const grid = el('span', 'fp13-grid'), dim = el('span', 'fp13-print fp13-dim'), lit = el('span', 'fp13-print fp13-lit'), beam = el('span', 'fp13-beam');
  pad.append(grid, el('i', 'fp13-c tl'), el('i', 'fp13-c tr'), el('i', 'fp13-c bl'), el('i', 'fp13-c br'), dim, lit, beam);
  const meter = el('div', 'fp13-meter'); const bar = el('span'); meter.append(bar);
  const pct = el('p', 'fp13-pct', '0%');
  const cancel = el('button', 'fp13-cancel'); cancel.type = 'button';
  card.append(title, sub, pad, meter, pct, cancel); dlg.append(card); document.body.append(dlg);
  let raf = 0, t0 = 0, p = 0, done = false;
  const draw = () => {
    lit.style.clipPath = `inset(0 0 ${100 - p * 100}% 0)`;
    beam.style.top = (p * 100) + '%';
    bar.style.width = (p * 100) + '%';
    pct.textContent = Math.round(p * 100) + '%';
  };
  const words = () => {
    title.textContent = done ? T('IDENTITY CONFIRMED', 'ยืนยันตัวตนแล้ว') : T('BIOMETRIC CHECK', 'ตรวจสอบลายนิ้วมือ');
    sub.textContent = done ? T('Opening personnel access…', 'กำลังเข้าสู่ระบบบุคลากร…') : T('Press and hold to scan your fingerprint', 'กดค้างเพื่อสแกนลายนิ้วมือ');
    cancel.textContent = T('CANCEL', 'ยกเลิก');
    pad.setAttribute('aria-label', T('Hold to scan fingerprint', 'กดค้างเพื่อสแกนลายนิ้วมือ'));
  };
  const reset = () => { cancelAnimationFrame(raf); done = false; p = 0; dlg.classList.remove('is-scanning', 'is-done'); draw(); words(); };
  const tick = () => { p = Math.min(1, (performance.now() - t0) / HOLD); draw(); if (p >= 1) return finish(); raf = requestAnimationFrame(tick); };
  const start = (e) => { if (done) return; e?.preventDefault?.(); dlg.classList.add('is-scanning'); t0 = performance.now() - p * HOLD; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); navigator.vibrate?.(15); };
  const stop = () => {
    if (done) return; cancelAnimationFrame(raf); dlg.classList.remove('is-scanning');
    const from = p, s = performance.now();
    const back = () => { p = Math.max(0, from - (performance.now() - s) / 350 * from); draw(); if (p > 0 && !dlg.classList.contains('is-scanning')) raf = requestAnimationFrame(back); };
    raf = requestAnimationFrame(back);
  };
  function finish() {
    done = true; dlg.classList.remove('is-scanning'); dlg.classList.add('is-done'); words(); navigator.vibrate?.([30, 40, 30]);
    setTimeout(() => { dlg.close(); approved = true; staff.requestSubmit ? staff.requestSubmit() : staff.querySelector('button')?.click(); }, 750);
  }
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture?.(e.pointerId); start(e); });
  pad.addEventListener('pointerup', stop); pad.addEventListener('pointercancel', stop); pad.addEventListener('lostpointercapture', stop);
  pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
  pad.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  cancel.onclick = () => { dlg.close(); };
  dlg.addEventListener('close', () => { if (!approved) reset(); });
  // intercept the code submit before online.js sends it
  document.addEventListener('submit', (e) => {
    if (e.target !== staff) return;
    if (approved) { approved = false; return; } // let online.js send the code
    const code = staff.elements.code?.value.trim();
    if (!code) return;
    e.preventDefault(); e.stopImmediatePropagation();
    reset(); dlg.showModal(); pad.focus();
  }, true);
})();
