/* CUSTIA — Safe Zone map entry
   - Shows only for signed-in accounts that own at least one character.
   - Personnel (guard / teacher / doctor, alive) get "ENTER"; everyone else "VIEW ONLY".
   - Adds a portal button on the home page, a link in the main navigation,
     and falls back to a floating button on pages that have neither. */
(function () {
  var SUPA_URL = 'https://mtupbtlqbjtladkogjrq.supabase.co';
  var SUPA_KEY = 'sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu';
  var MAP_URL = 'map.html';
  var STAFF = ['guard', 'teacher', 'doctor'];
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 9l2 3-2 3-2-3z" fill="currentColor"/></svg>';

  function css() {
    if (document.getElementById('cmap-css')) return;
    var c = document.createElement('style');
    c.id = 'cmap-css';
    c.textContent =
      '@media(min-width:561px){.portals.cmap-six{grid-template-columns:repeat(6,minmax(0,1fr));max-width:1040px}}' +
      '.cmap-float{position:fixed;right:16px;bottom:16px;z-index:9990;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;' +
      'background:#111;color:#fff;border:2px solid #f0003c;border-radius:999px;font-weight:600;font-size:14px;line-height:1;font-family:inherit;letter-spacing:.04em;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.3)}' +
      '.cmap-float svg{width:18px;height:18px}.cmap-float small{color:#f0003c;font-size:11px}' +
      '.cmap-float:focus-visible{outline:3px solid #f0003c;outline-offset:3px}';
    document.head.appendChild(c);
  }

  function clear() {
    document.querySelectorAll('[data-cmap]').forEach(function (e) { e.remove(); });
    var p = document.querySelector('.portals.cmap-six');
    if (p) p.classList.remove('cmap-six');
  }

  function render(mode) {
    clear();
    if (!mode) return;
    css();
    var sub = mode === 'staff' ? 'ENTER' : 'VIEW ONLY';
    var tip = mode === 'staff' ? 'Safe Zone map · personnel can walk in' : 'Safe Zone map · view only';
    var placed = false;

    var portals = document.querySelector('.portals');
    if (portals) {
      var a = document.createElement('a');
      a.className = 'portalbutton';
      a.href = MAP_URL;
      a.title = tip;
      a.setAttribute('data-cmap', '');
      a.innerHTML = '<span>' + ICON + '</span>SAFE ZONE MAP<small>' + sub + '</small><b class="beta-nav-index" aria-hidden="true">/ 06</b>';
      portals.appendChild(a);
      portals.classList.add('cmap-six');
      placed = true;
    }

    var nav = document.getElementById('navigation');
    if (nav) {
      var l = document.createElement('a');
      l.href = MAP_URL;
      l.textContent = 'Safe Zone Map' + (mode === 'staff' ? '' : ' (view only)');
      l.setAttribute('data-cmap', '');
      var after = nav.querySelector('a[href="missions.html"]');
      if (after && after.nextSibling) nav.insertBefore(l, after.nextSibling); else nav.appendChild(l);
      placed = true;
    }

    if (!placed) {
      var f = document.createElement('a');
      f.className = 'cmap-float';
      f.href = MAP_URL;
      f.title = tip;
      f.setAttribute('data-cmap', '');
      f.innerHTML = ICON + '<span>SAFE ZONE MAP</span><small>' + sub + '</small>';
      document.body.appendChild(f);
    }
  }

  function check(db, session) {
    if (!session) { render(null); return; }
    db.from('custia_characters').select('registry_type,life_status').eq('owner', session.user.id).then(function (r) {
      var rows = (r && r.data) || [];
      if (!rows.length) { render(null); return; }
      var staff = rows.some(function (c) { return STAFF.indexOf(c.registry_type) >= 0 && c.life_status === 'alive'; });
      render(staff ? 'staff' : 'view');
    });
  }

  function start() {
    import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (m) {
      var db = window.__custiaMapClient || (window.__custiaMapClient = m.createClient(SUPA_URL, SUPA_KEY));
      db.auth.getSession().then(function (r) { check(db, r.data && r.data.session); });
      db.auth.onAuthStateChange(function (ev, session) {
        if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') check(db, session);
      });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
