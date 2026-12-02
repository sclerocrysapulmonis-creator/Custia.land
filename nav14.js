/* CUSTIA Stage 14.13 — Character profile navigation (database page).
   - The red window bar stays pinned under the site header while a profile is open.
   - Clear "← Back" button (label + icon), character name in the bar, "✉ Contact owner" shortcut.
   - Phone / tablet back gesture and the Esc key return to the list instead of leaving the page. */
(function () {
  const B = document.body; if (!B || !document.getElementById('records')) return;
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const bar = () => document.querySelector('#records > .windowbar');
  const backBtn = () => bar()?.querySelector('button[data-close="records"]');
  let pushed = false, skipPop = false;

  function headerH() {
    const h = [...document.querySelectorAll('body > header, body > .topbar, .sitebar, #siteheader')].find(x => { const cs = getComputedStyle(x); return (cs.position === 'fixed' || cs.position === 'sticky') && x.offsetHeight; });
    document.documentElement.style.setProperty('--nav14-top', (h ? h.getBoundingClientRect().bottom : 0) + 'px');
  }
  function decorate() {
    const w = bar(); if (!w) return;
    const open = B.classList.contains('profile-open');
    w.classList.toggle('nav14-bar', open);
    const b = backBtn();
    if (b) {
      let lab = b.querySelector('.nav14-lab');
      if (open) { if (!lab) { lab = document.createElement('span'); lab.className = 'nav14-lab'; b.append(lab); } const t = T('Back', 'กลับ'); if (lab.textContent !== t) lab.textContent = t; b.setAttribute('aria-label', T('Back to database', 'กลับไปหน้าฐานข้อมูล')); }
      else if (lab) lab.remove();
    }
    const span = w.querySelector(':scope > span');
    if (span) {
      if (!span.dataset.nav14) span.dataset.nav14 = span.textContent;
      const name = document.querySelector('#dossier13 .dz-name')?.textContent?.trim();
      const want = open && name ? name : span.dataset.nav14;
      if (span.textContent !== want) span.textContent = want;
    }
    let c = w.querySelector('.nav14-contact');
    const link = document.querySelector('a.mail-contact948');
    if (open && link) {
      if (!c) { c = document.createElement('button'); c.type = 'button'; c.dataset.tab = 'nav'; c.className = 'nav14-contact'; c.onclick = () => document.querySelector('a.mail-contact948')?.click(); w.append(c); }
      const t = T('✉ Contact owner', '✉ ติดต่อเจ้าของ'); if (c.textContent !== t) c.textContent = t;
    } else if (c) c.remove();
  }
  function onState() {
    const open = B.classList.contains('profile-open');
    if (open && !pushed) { pushed = true; try { history.pushState({ cp14: 1 }, ''); } catch {} }
    if (!open && pushed) { pushed = false; if (history.state?.cp14) { skipPop = true; history.back(); } }
    headerH(); decorate();
  }
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop = false; return; }
    if (pushed && B.classList.contains('profile-open')) { pushed = false; backBtn()?.click(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !B.classList.contains('profile-open')) return;
    if (document.querySelector('dialog[open]:not(#records)')) return;
    backBtn()?.click();
  });
  let t = 0;
  const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(onState, 40); });
  mo.observe(B, { attributes: true, attributeFilter: ['class'] });
  const d = document.getElementById('dossier13'); if (d) new MutationObserver(() => { clearTimeout(t); t = setTimeout(decorate, 60); }).observe(d, { childList: true, subtree: true });
  new MutationObserver(decorate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.addEventListener('resize', headerH);
  setInterval(() => { if (B.classList.contains('profile-open') || bar()?.classList.contains('nav14-bar')) decorate(); }, 1000);
  const css = document.createElement('style');
  css.textContent = `body.profile-open #records>.windowbar.nav14-bar{position:sticky;top:var(--nav14-top,0px);z-index:40;min-height:56px;box-shadow:0 6px 14px rgba(0,0,0,.25)}
body.profile-open #records>.windowbar.nav14-bar>span{font:600 15px/1.2 'IBM Plex Sans Thai',system-ui,sans-serif;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.profile-open #records>.windowbar.nav14-bar>div{display:flex;align-items:center;gap:8px}
body.profile-open #records>.windowbar.nav14-bar{flex-direction:row;flex-wrap:nowrap;justify-content:flex-start;align-items:center;gap:12px}
body.profile-open #records>.windowbar.nav14-bar>div{order:-1;flex:none}
body.profile-open #records>.windowbar.nav14-bar>span{flex:1 1 auto;min-width:0;order:0}
html body.profile-open #records>.windowbar.nav14-bar>button.nav14-contact{order:2;flex:none;display:inline-flex!important;visibility:visible!important}
body.profile-open #records>.windowbar.nav14-bar>#editrecord{order:3}
body.profile-open #records>.windowbar button[data-close="records"]{display:inline-flex!important;align-items:center;gap:6px;min-height:44px!important;padding:0 14px 0 10px!important;border:1.5px solid currentColor!important;border-radius:999px!important;background:transparent!important;color:inherit!important;cursor:pointer;font:600 13px 'IBM Plex Sans Thai',system-ui,sans-serif!important;letter-spacing:.04em}
body.profile-open #records>.windowbar button[data-close="records"]:hover{background:rgba(255,255,255,.18)!important}
html body.profile-open #records>.windowbar>button.nav14-contact{box-sizing:border-box!important;cursor:pointer;min-height:44px!important;height:auto!important;width:auto!important;margin:0!important;padding:0 14px!important;border:0!important;border-radius:999px!important;background:#fff!important;color:#111!important;font:600 13px/1 'IBM Plex Sans Thai',system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;align-items:center;white-space:nowrap;box-shadow:none!important}
html body.profile-open #records>.windowbar>button.nav14-contact:hover{box-shadow:0 0 0 2px rgba(0,0,0,.25)!important}
.nav14-contact:focus-visible,body.profile-open #records>.windowbar button[data-close="records"]:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:520px){html body.profile-open #records>.windowbar>button.nav14-contact{padding:0 12px!important;font-size:12px!important}body.profile-open #records>.windowbar.nav14-bar>span{font-size:13px}}`;
  document.head.append(css);
  onState();
})();
