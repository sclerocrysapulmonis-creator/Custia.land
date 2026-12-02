/* CUSTIA Stage 14.20 — Alive / Dead status on every character profile (display only).
   Value comes from custia_characters.life_status; only Judge / Manager / Clairvoyant can change it (server side). */
(function () {
  const H = document.documentElement, T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const cur = () => { try { return typeof current !== 'undefined' ? current : null; } catch { return null; } };
  function draw() {
    const host = document.getElementById('dossier13'); const r = cur(); if (!host || !r) return;
    const box = host.querySelector('.dz-idbox') || host.querySelector('.dz-sheethead'); if (!box) return;
    const st = (r.onlineRow && r.onlineRow.life_status) || 'alive';
    let s = host.querySelector('.st14');
    if (!s) { s = document.createElement('p'); s.className = 'st14'; s.setAttribute('data-no-translate', ''); box.append(s); }
    const t = st === 'dead' ? T('✝ DEAD', '✝ เสียชีวิต') : T('● ALIVE', '● มีชีวิต');
    if (s.textContent !== t) s.textContent = t;
    s.dataset.st = st; s.title = T('Character status', 'สถานะตัวละคร');
    host.classList.toggle('is-dead14', st === 'dead');
  }
  function cards() {
    const recs = window.custiaAllRecords || (typeof records !== 'undefined' ? records : []);
    document.querySelectorAll('#gallery .db13-card[data-uid]').forEach(c => {
      const r = recs.find(x => x.uid === c.dataset.uid); const dead = r && r.onlineRow && r.onlineRow.life_status === 'dead';
      c.classList.toggle('is-dead14', !!dead);
    });
  }
  setInterval(() => { draw(); cards(); }, 1200);
  document.addEventListener('DOMContentLoaded', () => { draw(); cards(); });
})();
