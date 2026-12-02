/* CUSTIA Stage 14.12 — Guard file: SHOOTING RANGE tab ("SHOTS").
   One room: a guard leans on the left wall (tap → he looks at you), jazz plays, the booth opens the shooting view.
   Shooting view: white range, a cut-out target (prisoners see a guard target, everyone else sees a Seven target),
   the gun follows the pointer/finger, tap to fire, unlimited reloads. Nothing is saved to the database. */
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const bt = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.dataset.tab = 'dz'; if (fn) b.onclick = fn; return b; };
  const T = (en, th) => (document.documentElement.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const LOGO = '<g fill="currentColor"><circle cx="60" cy="31" r="29"/><circle cx="31" cy="60" r="29"/><circle cx="89" cy="60" r="29"/><circle cx="60" cy="89" r="29"/></g><rect class="hole" x="52" y="52" width="16" height="16"/>';
  const MAG = 8, MAXHOLES = 60;
  const S = { scene: 'room', look: false, ammo: MAG, shots: 0, hits: 0, streak: 0, best: 0, holes: [], muted: false };
  try { S.best = +localStorage.getItem('custia.range14.best') || 0; S.muted = localStorage.getItem('custia.range14.mute') === '1'; } catch {}
  const isPrisonerViewer = () => !document.documentElement.dataset.personnel;

  /* ---------- audio (synthesised — no files needed) ---------- */
  let ac = null, master = null, jazzGain = null, jazzTimer = 0, nextBeat = 0, beat = 0;
  function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = S.muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function noise(d) { const C = ctx(), b = C.createBuffer(1, Math.max(1, C.sampleRate * d | 0), C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const s = C.createBufferSource(); s.buffer = b; return s; }
  function env(node, t, a, peak, dec) { const g = ctx().createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); node.connect(g); return g; }
  function shotSound() {
    const C = ctx(), t = C.currentTime;
    const n = noise(.5), f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(6000, t); f.frequency.exponentialRampToValueAtTime(400, t + .35); n.connect(f); env(f, t, .002, .9, .4).connect(master); n.start(t);
    const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .18); env(o, t, .002, .9, .22).connect(master); o.start(t); o.stop(t + .3);
    const e = noise(1.2), ef = C.createBiquadFilter(); ef.type = 'bandpass'; ef.frequency.value = 900; ef.Q.value = .6; e.connect(ef); env(ef, t + .03, .02, .12, 1.0).connect(master); e.start(t + .03);
  }
  function click(t, f, v) { const C = ctx(), n = noise(.05), bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 3; n.connect(bp); env(bp, t, .001, v, .05).connect(master); n.start(t); }
  function emptySound() { click(ctx().currentTime, 2400, .4); }
  function reloadSound() { const t = ctx().currentTime; click(t, 1400, .5); const n = noise(.18), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; n.connect(hp); env(hp, t + .18, .02, .18, .15).connect(master); n.start(t + .18); click(t + .45, 900, .7); click(t + .62, 1800, .5); }
  /* a small swing loop: walking bass, ride cymbal and soft chords — ii–V–I in B♭ */
  const BPM = 116, SPB = 60 / BPM;
  const CH = [[60, 63, 67, 70], [65, 69, 72, 75], [58, 62, 65, 69], [55, 58, 62, 65]];
  const BASS = [[48, 51, 55, 53], [41, 45, 48, 50], [46, 50, 53, 52], [43, 46, 50, 49]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function jazzNote(t, m, len, type, vol, cut) { const C = ac, o = C.createOscillator(), f = C.createBiquadFilter(); o.type = type; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); env(f, t, .01, vol, len).connect(jazzGain); o.start(t); o.stop(t + len + .05); }
  function ride(t, v) { const n = noise(.3), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; n.connect(f); env(f, t, .002, v, .25).connect(jazzGain); n.start(t); }
  function schedule() {
    while (nextBeat < ac.currentTime + .25) {
      const bar = Math.floor(beat / 4) % 4, b = beat % 4, t = nextBeat;
      jazzNote(t, BASS[bar][b], SPB * .9, 'triangle', .5, 600);
      ride(t, b % 2 ? .05 : .08); ride(t + SPB * .66, .04);
      if (b === 1 || b === 3) CH[bar].forEach(m => jazzNote(t + SPB * .66, m, SPB * .5, 'sine', .07, 1800));
      nextBeat += SPB; beat++;
    }
  }
  function jazzOn() { if (jazzTimer) return; ctx(); jazzGain = ac.createGain(); jazzGain.gain.value = .35; jazzGain.connect(master); nextBeat = ac.currentTime + .1; beat = 0; jazzTimer = setInterval(() => { if (!document.querySelector('#dossier13 .gr14-left')) return jazzOff(); schedule(); }, 80); }
  function jazzOff() { clearInterval(jazzTimer); jazzTimer = 0; if (jazzGain) { try { jazzGain.gain.setTargetAtTime(0, ac.currentTime, .1); const g = jazzGain; setTimeout(() => g.disconnect(), 600); } catch {} jazzGain = null; } }
  function setMute(v) { S.muted = v; try { localStorage.setItem('custia.range14.mute', v ? '1' : '0'); } catch {} if (master) master.gain.value = v ? 0 : 1; }

  /* ---------- hit test on the target cut-out (alpha) ---------- */
  const alphaCache = {};
  function alphaAt(src, fx, fy) {
    let a = alphaCache[src];
    if (!a) { a = alphaCache[src] = { ready: false }; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 * im.naturalHeight / im.naturalWidth); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); a.w = c.width; a.h = c.height; a.d = x.getImageData(0, 0, c.width, c.height).data; a.ready = true; }; im.src = src; }
    if (!a.ready) return fx > .2 && fx < .8 && fy > .05 && fy < .98;
    const x = Math.min(a.w - 1, Math.max(0, fx * a.w | 0)), y = Math.min(a.h - 1, Math.max(0, fy * a.h | 0));
    return a.d[(y * a.w + x) * 4 + 3] > 40;
  }

  /* ---------- views ---------- */
  let api0 = null;
  function folderTab(text) { const t = el('div', 'dz-foldertab'); const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('class', 'dz-logo'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = LOGO; t.append(s, document.createTextNode(text)); return t; }
  function roomScene() {
    const v = el('div', 'gr14-scene gr14-room');
    const guard = bt('gr14-guard' + (S.look ? ' is-look' : ''), null, () => { S.look = !S.look; guard.classList.toggle('is-look', S.look); guard.setAttribute('aria-pressed', String(S.look)); bubble.textContent = S.look ? T('“…Need something?”', '“…มีอะไร?”') : ''; });
    guard.setAttribute('aria-label', T('Guard on duty', 'ผู้คุมเวร')); guard.setAttribute('aria-pressed', String(S.look));
    guard.append(Object.assign(el('img', 'gr14-g-idle'), { src: 'gr14-guard-idle.png', alt: '', draggable: false }), Object.assign(el('img', 'gr14-g-look'), { src: 'gr14-guard-look.png', alt: '', draggable: false }));
    const bubble = el('span', 'gr14-bubble', S.look ? T('“…Need something?”', '“…มีอะไร?”') : '');
    const booth = bt('gr14-booth', null, () => { S.scene = 'shoot'; api0.rerender(); });
    booth.setAttribute('aria-label', T('Step up to the booth and shoot', 'เข้าไปที่บูธเพื่อยิงปืน'));
    booth.append(el('span', 'gr14-boothtag', T('ENTER · SHOTS', 'เข้า · SHOTS')));
    v.append(guard, bubble, booth);
    return v;
  }
  function shootScene() {
    const prisoner = isPrisonerViewer(), tsrc = prisoner ? 'gr14-target-prisoner.png' : 'gr14-target-staff.png';
    const sc = el('div', 'gr14-scene gr14-shoot'); sc.setAttribute('role', 'application'); sc.setAttribute('aria-label', T('Shooting range. Move to aim, tap to fire.', 'สนามยิงปืน ขยับเพื่อเล็ง แตะเพื่อยิง'));
    const target = el('img', 'gr14-target'); target.src = tsrc; target.alt = ''; target.draggable = false;
    const holes = el('div', 'gr14-holes');
    const table = el('span', 'gr14-table'), base = el('span', 'gr14-gunbase');
    const gun = el('span', 'gr14-gun'), barrel = el('span', 'gr14-barrel'), flash = el('span', 'gr14-flash'); barrel.append(flash); gun.append(barrel);
    const cross = el('span', 'gr14-cross');
    sc.append(target, holes, cross, table, base, gun);
    for (const h of S.holes) holes.append(holeEl(h));
    let aimX = .5, aimY = .4, raf = 0, curX = .5, curA = 0;
    function aim(e) { const R = sc.getBoundingClientRect(); aimX = Math.min(1, Math.max(0, (e.clientX - R.left) / R.width)); aimY = Math.min(1, Math.max(0, (e.clientY - R.top) / R.height)); cross.style.left = aimX * 100 + '%'; cross.style.top = aimY * 100 + '%'; cross.hidden = false; if (!raf) raf = requestAnimationFrame(step); }
    function step() {
      raf = 0; const tx = (aimX - .5) * .35; curX += (tx - curX) * .35;
      const dx = aimX - (.476 + curX), dy = aimY - .837, ang = Math.max(-38, Math.min(38, Math.atan2(dx * 1.2, -dy) * 180 / Math.PI)); curA += (ang - curA) * .35;
      gun.style.transform = 'translateX(' + (curX * 100) + '%)'; base.style.transform = 'translateX(' + (curX * 100 * .9) + '%)'; barrel.style.transform = 'rotate(' + curA + 'deg)';
      if (Math.abs(tx - curX) > .002 || Math.abs(ang - curA) > .2) raf = requestAnimationFrame(step);
    }
    function fire(e) {
      aim(e);
      if (S.ammo <= 0) { emptySound(); hud.classList.add('is-empty'); setTimeout(() => hud.classList.remove('is-empty'), 300); return; }
      S.ammo--; S.shots++; shotSound();
      flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
      sc.classList.remove('is-kick'); void sc.offsetWidth; sc.classList.add('is-kick');
      if (aimY < .83) {
        const TR = target.getBoundingClientRect(), R = sc.getBoundingClientRect();
        const px = R.left + aimX * R.width, py = R.top + aimY * R.height;
        const onT = px >= TR.left && px <= TR.right && py >= TR.top && py <= TR.bottom && alphaAt(tsrc, (px - TR.left) / TR.width, (py - TR.top) / TR.height);
        const h = { x: aimX, y: aimY, n: Math.random() * 9 | 0, r: Math.random() * 360 | 0, s: .8 + Math.random() * .4, hit: onT };
        S.holes.push(h); holes.append(holeEl(h)); while (S.holes.length > MAXHOLES) { S.holes.shift(); holes.firstChild?.remove(); }
        if (onT) { S.hits++; S.streak++; if (S.streak > S.best) { S.best = S.streak; try { localStorage.setItem('custia.range14.best', String(S.best)); } catch {} } target.classList.remove('is-hit'); void target.offsetWidth; target.classList.add('is-hit'); }
        else S.streak = 0;
      }
      paintHud(); paintLog();
    }
    sc.addEventListener('pointermove', aim);
    sc.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); fire(e); });
    sc.addEventListener('pointerleave', () => { cross.hidden = true; });
    sc.tabIndex = 0;
    sc.addEventListener('keydown', e => {
      const k = e.key; if (k === ' ' || k === 'Enter') { e.preventDefault(); const R = sc.getBoundingClientRect(); fire({ clientX: R.left + aimX * R.width, clientY: R.top + aimY * R.height }); }
      else if (k === 'r' || k === 'R') { e.preventDefault(); reload(); }
      else if (k.startsWith('Arrow')) { e.preventDefault(); const R = sc.getBoundingClientRect(); const d = .03; aimX = Math.min(1, Math.max(0, aimX + (k === 'ArrowRight' ? d : k === 'ArrowLeft' ? -d : 0))); aimY = Math.min(.8, Math.max(0, aimY + (k === 'ArrowDown' ? d : k === 'ArrowUp' ? -d : 0))); aim({ clientX: R.left + aimX * R.width, clientY: R.top + aimY * R.height }); }
    });
    const hud = el('div', 'gr14-hud');
    function paintHud() { hud.replaceChildren(); for (let i = 0; i < MAG; i++) hud.append(el('i', 'gr14-round' + (i < S.ammo ? '' : ' is-spent'))); hud.setAttribute('aria-label', S.ammo + ' / ' + MAG); }
    function reload() { if (S.ammo === MAG) return; reloadSound(); hud.classList.add('is-reload'); setTimeout(() => { S.ammo = MAG; hud.classList.remove('is-reload'); paintHud(); }, 650); }
    paintHud();
    const wrap = el('div', 'gr14-shootwrap');
    const bar = el('div', 'gr14-tools');
    bar.append(hud, bt('gr14-btn is-acc', T('Reload  [R]', 'รีโหลด  [R]'), reload), bt('gr14-btn', T('Clear holes', 'ลบรอยกระสุน'), () => { S.holes = []; holes.replaceChildren(); }));
    wrap.append(sc, bar);
    shootScene.reload = reload;
    return wrap;
  }
  function holeEl(h) { const i = el('i', 'gr14-hole'); i.style.left = h.x * 100 + '%'; i.style.top = h.y * 100 + '%'; i.style.backgroundImage = 'url(gr14-hole-' + h.n + '.png)'; i.style.transform = 'translate(-50%,-50%) rotate(' + h.r + 'deg) scale(' + h.s + ')'; return i; }

  let logEl = null;
  function paintLog() {
    if (!logEl || !logEl.isConnected) return;
    const acc = S.shots ? Math.round(S.hits / S.shots * 100) : 0;
    logEl.querySelector('[data-k=shots]').textContent = S.shots;
    logEl.querySelector('[data-k=hits]').textContent = S.hits;
    logEl.querySelector('[data-k=acc]').textContent = acc + '%';
    logEl.querySelector('[data-k=best]').textContent = S.best;
  }
  function rangeView(r, api) {
    api0 = api;
    const left = el('div', 'dz-left gr14-left');
    left.append(folderTab(T('SHOOTING RANGE · SHOTS', 'สนามยิงปืน · SHOTS')));
    const panel = el('div', 'gr14-panel');
    const top = el('div', 'gr14-bar');
    const lab = el('span', 'gr14-label'); lab.append(el('i', 'gr14-rec'), document.createTextNode(S.scene === 'room' ? T('RANGE // LOBBY', 'สนามยิง // ล็อบบี้') : T('RANGE // LANE 01', 'สนามยิง // ช่อง 01')));
    top.append(lab);
    const right = el('span', 'gr14-barr');
    const mute = bt('gr14-btn', S.muted ? T('♪ Music off', '♪ ปิดเพลง') : T('♪ Jazz on', '♪ เปิดเพลงแจ๊ส'), () => { setMute(!S.muted); mute.textContent = S.muted ? T('♪ Music off', '♪ ปิดเพลง') : T('♪ Jazz on', '♪ เปิดเพลงแจ๊ส'); mute.setAttribute('aria-pressed', String(!S.muted)); if (!S.muted) jazzOn(); });
    mute.setAttribute('aria-pressed', String(!S.muted));
    right.append(mute);
    if (S.scene === 'shoot') right.append(bt('gr14-btn', T('← Leave the booth', '← ออกจากบูธ'), () => { S.scene = 'room'; api.rerender(); }));
    top.append(right); panel.append(top);
    panel.append(S.scene === 'shoot' ? shootScene() : roomScene());
    panel.append(el('p', 'gr14-foot', S.scene === 'shoot' ? T('Move to aim · tap or click to fire · R to reload', 'ขยับเพื่อเล็ง · แตะหรือคลิกเพื่อยิง · กด R เพื่อรีโหลด') : T('Tap the guard, or step up to the booth.', 'แตะผู้คุม หรือเดินไปที่บูธ')));
    left.append(panel);

    const sheet = el('div', 'dz-sheet gr14-sheet');
    const sh = el('div', 'dz-sheethead');
    const t1 = el('div'); t1.append(el('p', 'gr14-k', T('Range log', 'บันทึกสนามยิง')), el('h3', 'gr14-name', 'SHOTS'));
    sh.append(t1, el('span', 'gr14-big', isPrisonerViewer() ? T('TARGET · GUARD', 'เป้า · ผู้คุม') : T('TARGET · THE SEVEN', 'เป้า · THE SEVEN')));
    sheet.append(sh);
    logEl = el('div', 'gr14-log');
    for (const [k, en, th] of [['shots', 'Shots fired', 'ยิงไปแล้ว'], ['hits', 'Hits', 'โดนเป้า'], ['acc', 'Accuracy', 'ความแม่น'], ['best', 'Best streak', 'ยิงติดกันสูงสุด']]) { const p = el('p'); p.append(el('span', '', T(en, th)), el('b', '', '0')); p.lastChild.dataset.k = k; logEl.append(p); }
    sheet.append(logEl);
    sheet.append(el('p', 'gr14-note', T('Range rules: one lane, unlimited reloads, holes are cleared when you leave the range. Nothing here is recorded in your file.', 'กฎสนาม: หนึ่งช่องยิง รีโหลดได้ไม่จำกัด รอยกระสุนจะหายเมื่อออกจากสนาม ไม่มีอะไรถูกบันทึกลงแฟ้ม')));
    setTimeout(paintLog);
    if (!S.muted) { try { jazzOn(); } catch {} }
    return [left, sheet];
  }

  function install() {
    const I = window.custiaItems14; if (!I) return setTimeout(install, 50);
    if (I.range) return;
    I.range = rangeView;
    const stop0 = I.stop;
    I.stop = (...a) => { jazzOff(); S.scene = 'room'; S.holes = []; return stop0?.(...a); };
  }
  install();
  document.addEventListener('keydown', e => { if ((e.key === 'r' || e.key === 'R') && S.scene === 'shoot' && document.querySelector('#dossier13 .gr14-shoot') && !e.target.closest('input,textarea,select,[contenteditable],.gr14-shoot')) shootScene.reload?.(); });
})();
