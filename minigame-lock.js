/* Mini game on/off switch (Admin board → SITE SWITCHES). When a game is switched OFF, players see "updating"; admins still get in. */
(function () {
  var me = document.currentScript, KEY = me && me.dataset.game; if (!KEY) return;
  var URL = 'https://mtupbtlqbjtladkogjrq.supabase.co', APIKEY = 'sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu';
  var BACK = me.dataset.back || 'minigames.html';
  function tok() { try { var v = JSON.parse(localStorage.getItem('sb-mtupbtlqbjtladkogjrq-auth-token') || 'null'); return v && (v.access_token || (v.currentSession && v.currentSession.access_token)) || null; } catch (e) { return null; } }
  function rpc(n, t) { return fetch(URL + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: APIKEY, Authorization: 'Bearer ' + (t || APIKEY), 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.ok ? r.json() : null; }); }
  function lang() { var l = (document.documentElement.lang || '').slice(0, 2); try { l = localStorage.getItem('custia-lang') || l; } catch (e) {} return l === 'th' || l === 'ko' ? l : 'en'; }
  function show() {
    var L = lang(), t = { th: ['กำลังอัปเดต', 'เกมนี้ปิดปรับปรุงชั่วคราว กรุณากลับมาใหม่ภายหลัง', '← กลับไปที่มินิเกม'], ko: ['업데이트 중', '이 게임은 잠시 점검 중입니다. 나중에 다시 와 주세요.', '← 미니게임으로'], en: ['Updating', 'This game is closed for an update. Please come back later.', '← Back to Mini Games'] }[L];
    var d = document.createElement('div'); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0b0d0c;color:#e8ece8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:16px/1.5 system-ui,sans-serif';
    var ic = document.createElement('div'); ic.textContent = '⚙'; ic.style.cssText = 'font-size:56px;animation:mglspin 3s linear infinite';
    var h = document.createElement('h1'); h.textContent = t[0]; h.style.cssText = 'margin:0;font:800 clamp(26px,6vw,44px) system-ui,sans-serif;letter-spacing:.06em';
    var p = document.createElement('p'); p.textContent = t[1]; p.style.cssText = 'margin:0;max-width:420px;color:#a9b3ab';
    var a = document.createElement('a'); a.href = BACK; a.textContent = t[2]; a.style.cssText = 'margin-top:8px;color:#0b0d0c;background:#c9f27a;border-radius:999px;padding:12px 22px;text-decoration:none;font-weight:700;min-height:44px;box-sizing:border-box';
    var st = document.createElement('style'); st.textContent = '@keyframes mglspin{to{transform:rotate(360deg)}}';
    d.append(st, ic, h, p, a); (document.body || document.documentElement).append(d);
    try { document.querySelectorAll('audio,video').forEach(function (m) { m.pause(); }); } catch (e) {}
    window.CUSTIA_GAME_LOCKED = true;
  }
  rpc('custia_site14_settings').then(function (s) {
    if (!s || s[KEY] !== false) return;
    var t = tok(); if (!t) return show();
    rpc('custia_is_admin14', t).then(function (adm) { if (adm !== true) show(); }, show);
  }).catch(function () {});
})();
