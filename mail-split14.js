/* CUSTIA Stage 14.10 — Mail: separate "Owner · out of character" and "OC · in character" channels inside each chat.
   Works on top of mail0963.js without changing it: filters the bubbles it renders (class .ic = in character)
   and keeps the identity picker in step with the channel. No database change. */
(function () {
  const $ = id => document.getElementById(id);
  const th = () => document.documentElement.lang === 'th' || localStorage.getItem('custia.language') === 'th';
  const T = (en, t) => (th() ? t : (window.custiaKoT?window.custiaKoT(en):en));
  let ch = null, peer = '', bar = null;
  const seen = { owner: new Set(), oc: new Set() };

  function ensureBar() {
    const chat = $('chat'); if (!chat) return null;
    if (bar && bar.isConnected) return bar;
    bar = document.createElement('div'); bar.className = 'ms14-bar'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Chat channel'); bar.setAttribute('data-no-translate', '');
    for (const k of ['owner', 'oc']) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ms14-tab'; b.dataset.ch = k; b.setAttribute('role', 'tab');
      b.append(Object.assign(document.createElement('span'), { className: 'ms14-tl' }), Object.assign(document.createElement('i'), { className: 'ms14-badge' }));
      b.onclick = () => setCh(k, true); bar.append(b);
    }
    const hint = document.createElement('span'); hint.className = 'ms14-hint'; bar.append(hint);
    const head = chat.querySelector(':scope > header');
    head ? head.after(bar) : chat.prepend(bar);
    return bar;
  }
  const idSel = () => $('identity');
  const ocOptions = () => [...(idSel()?.options || [])].filter(o => o.value !== 'ooc');
  function syncIdentity() {
    const s = idSel(); if (!s) return;
    if (ch === 'owner') { if (s.value !== 'ooc' && [...s.options].some(o => o.value === 'ooc')) { s.dataset.lastOc = s.value; s.value = 'ooc'; } }
    else { if (s.value === 'ooc') { const o = ocOptions().find(x => x.value === s.dataset.lastOc) || ocOptions()[0]; if (o) s.value = o.value; } }
    for (const o of s.options) o.hidden = ch === 'owner' ? o.value !== 'ooc' : o.value === 'ooc';
    document.body.classList.toggle('ms14-owner', ch === 'owner');
    const body = $('body'); if (body) body.placeholder = ch === 'owner' ? T('Talk out of character…', 'คุยนอกโรล…') : T('Write in character…', 'เขียนในโรล…');
  }
  function label() {
    if (!bar) return;
    for (const b of bar.querySelectorAll('.ms14-tab')) {
      const k = b.dataset.ch, on = k === ch;
      b.querySelector('.ms14-tl').textContent = k === 'owner' ? T('Owner · out of character', 'Owner · นอกโรล') : T('OC · in character', 'OC · ในโรล');
      b.setAttribute('aria-selected', String(on)); b.classList.toggle('is-on', on);
      if (k === 'oc') b.disabled = !ocOptions().length && !document.querySelector('#messages .bubble.ic');
    }
    bar.querySelector('.ms14-hint').textContent = ch === 'owner' ? T('Player to player', 'ผู้เล่นคุยกับผู้เล่น') : T('Character to character', 'ตัวละครคุยกับตัวละคร');
  }
  function badges() {
    const box = $('messages'); if (!box || !bar) return;
    const all = [...box.querySelectorAll('.bubble')];
    const ids = { owner: all.filter(b => !b.classList.contains('ic')).map(b => b.id), oc: all.filter(b => b.classList.contains('ic')).map(b => b.id) };
    seen[ch] = new Set(ids[ch]);
    for (const k of ['owner', 'oc']) {
      const n = k === ch ? 0 : ids[k].filter(id => !seen[k].has(id)).length;
      const i = bar.querySelector(`.ms14-tab[data-ch=${k}] .ms14-badge`); i.textContent = n ? String(n > 99 ? '99+' : n) : ''; i.hidden = !n;
    }
    const vis = all.filter(b => (ch === 'oc') === b.classList.contains('ic'));
    const empty = vis.length ? '' : (ch === 'owner' ? T('No out-of-character messages yet.', 'ยังไม่มีข้อความนอกโรล') : T('No in-character messages yet.', 'ยังไม่มีข้อความในโรล'));
    if ((box.dataset.empty || '') !== empty) { if (empty) box.dataset.empty = empty; else delete box.dataset.empty; }
    // hide day separators that have no visible message after them
    let lastDay = null, has = false;
    for (const n of box.children) {
      if (n.classList.contains('day')) { if (lastDay) lastDay.hidden = !has; lastDay = n; has = false; }
      else if (n.classList.contains('bubble') && (ch === 'oc') === n.classList.contains('ic')) has = true;
    }
    if (lastDay) lastDay.hidden = !has;
  }
  function setCh(k, user) {
    if (k === ch && !user) return;
    ch = k; const box = $('messages'); if (box) box.dataset.ch = k;
    syncIdentity(); label(); badges();
    if (user && box) box.scrollTop = box.scrollHeight;
  }
  function pickDefault() {
    const last = [...document.querySelectorAll('#messages .bubble')].pop();
    if (last) return last.classList.contains('ic') ? 'oc' : 'owner';
    return ocOptions().length ? 'oc' : 'owner';
  }
  let t = 0;
  function tick() {
    const chat = $('chat'); if (!chat || chat.hidden) { document.body.classList.remove('ms14-owner'); return; }
    ensureBar();
    const p = $('peer')?.textContent || '';
    if (p !== peer) { peer = p; seen.owner.clear(); seen.oc.clear(); ch = null; }
    if (!ch) { setCh(pickDefault()); return; }
    if (ch) { syncIdentity(); label(); badges(); }
  }
  function start() {
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(tick, 60); });
    const watch = () => { const c = $('chat'), m = $('messages'), s = idSel(); if (c) mo.observe(c, { attributes: true, attributeFilter: ['hidden'] }); if (m) mo.observe(m, { childList: true }); if (s) mo.observe(s, { childList: true }); };
    watch(); tick();
    idSel()?.addEventListener('change', () => { const v = idSel().value; if (v === 'ooc' && ch !== 'owner') setCh('owner', true); else if (v !== 'ooc' && ch !== 'oc') setCh('oc', true); if (v !== 'ooc') idSel().dataset.lastOc = v; });
    new MutationObserver(() => { label(); syncIdentity(); badges(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
