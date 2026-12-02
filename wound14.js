/* CUSTIA Stage 14.16 — Open wound / bleeding treatment minigame.
   Level 1: swab blood (cotton, drag up & down) → antiseptic → plaster.
   Level 2–3: swab blood → antiseptic → suture (drag the thread from point to point; wound closes as you stitch).
   Mistakes (wrong point, thread dropped, plaster off the wound) call onMistake(). Sounds are made with WebAudio. */
(function () {
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  /* ---------- sound ---------- */
  let ac = null;
  const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  function noise(dur, f1, f2, vol, q) {
    const a = ctx(); if (!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * dur);
    const b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.2;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur + 0.02);
  }
  function tone(freq, dur, type, vol, at) {
    const a = ctx(); if (!a) return; const t = a.currentTime + (at || 0);
    const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const SND = {
    swab: () => noise(0.16, 900, 500, 0.12, 0.7),
    dab: () => noise(0.12, 1400, 700, 0.08, 0.9),
    thread: () => noise(0.22, 2600, 5200, 0.05, 3),
    stitch: () => { tone(520, 0.06, 'triangle', 0.12); noise(0.08, 3000, 1500, 0.06, 2); },
    pull: () => noise(0.25, 700, 2400, 0.07, 4),
    plaster: () => { noise(0.25, 3000, 900, 0.09, 0.8); tone(300, 0.08, 'sine', 0.08, 0.22); },
    miss: () => { tone(140, 0.2, 'square', 0.08); tone(110, 0.25, 'square', 0.06, 0.08); },
    done: () => { tone(660, 0.12, 'sine', 0.12); tone(880, 0.14, 'sine', 0.12, 0.12); tone(1320, 0.22, 'sine', 0.1, 0.26); }
  };

  /* wound slit runs top-left → bottom-right in the artwork (fractions of the image) */
  const A = [0.13, 0.11], B = [0.84, 0.87];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  function mount(host, opts) {
    const base = opts.assetBase || '';
    const level = opts.mode === 'bullet' ? 3 : Math.max(1, Math.min(3, opts.level || 1)), pain = Math.max(1, Math.min(5, opts.painLevel || level + 1));
    const miss = why => { SND.miss(); root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit'); opts.onMistake?.(why); };
    const say = t => opts.onHelp?.(t);
    const root = el('div', 'w14'); root.setAttribute('data-no-translate', '');
    const scene = el('div', 'w14-scene');
    const img = (src, cls) => { const i = el('img', cls); i.src = base + src; i.alt = ''; i.draggable = false; return i; };
    const flesh = img('w14-flesh.jpg', 'w14-l');
    const skin = (level === 1 || opts.mode === 'bullet') ? img('w14-wound1.jpg', 'w14-l') : img(level === 3 ? 'w14-wound3.png' : 'w14-wound2.png', 'w14-l w14-skin');
    const opened = opts.mode === 'bullet' ? img('w14-wound3.png', 'w14-l w14-fade w14-skin') : null;
    const hole = opts.mode === 'bullet' ? el('div', 'w14-hole') : null;
    const close1 = (level === 3 || opts.mode === 'bullet') ? img('w14-wound2.png', 'w14-l w14-fade') : null;   // half closed
    const close2 = (level > 1 || opts.mode === 'bullet') ? img('w14-wound1.jpg', 'w14-l w14-fade') : null;      // closed slit
    const med = img(level === 1 ? 'w14-wound1-med.jpg' : 'w14-wound1-med.jpg', 'w14-l w14-fade');
    const stitched = (level > 1 || opts.mode === 'bullet') ? img('w14-wound3-stitched.jpg', 'w14-l w14-fade') : null;
    const blood = el('div', 'w14-blood');
    const tint = el('div', 'w14-tint');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 1000 962'); svg.setAttribute('class', 'w14-svg'); svg.setAttribute('aria-hidden', 'true');
    const tool = el('div', 'w14-tool');
    const prog = el('div', 'w14-prog'); const progI = el('i'); prog.append(progI);
    scene.append(flesh, skin); if (opened) scene.append(opened); if (hole) scene.append(hole); if (close1) scene.append(close1); if (close2) scene.append(close2); scene.append(med); if (stitched) scene.append(stitched);
    scene.append(tint, blood, svg, tool);
    root.append(scene, prog); host.replaceChildren(root);
    const box = () => scene.getBoundingClientRect();
    const toFrac = e => { const r = box(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const nearWound = p => { // distance from point to slit segment (fractions)
      const ax = B[0] - A[0], ay = B[1] - A[1], t = Math.max(0, Math.min(1, ((p[0] - A[0]) * ax + (p[1] - A[1]) * ay) / (ax * ax + ay * ay)));
      const q = lerp(A, B, t); return Math.hypot(p[0] - q[0], p[1] - q[1]);
    };
    const setTool = (src, show) => { tool.innerHTML = ''; if (src) tool.append(img(src, '')); tool.hidden = !show; };
    const moveTool = p => { tool.style.left = (p[0] * 100) + '%'; tool.style.top = (p[1] * 100) + '%'; };
    const bulletMode = opts.mode === 'bullet';
    let steps = bulletMode ? ['swab', 'incision', 'extract', 'medicine', 'suture'] : level === 1 ? ['swab', 'medicine', 'plaster'] : ['swab', 'medicine', 'suture'];
    let si = -1; const total = steps.length;
    const setProg = (f) => { progI.style.width = Math.round(((si + Math.min(1, f)) / total) * 100) + '%'; };
    const next = () => { si++; setProg(0); if (si >= steps.length) { SND.done(); if (!tool.classList.contains('is-stuck')) setTool(null, false); say(T('Wound treated.', 'ทำแผลเสร็จแล้ว')); setTimeout(() => opts.onDone?.(), 600); return; } ({ swab, medicine, plaster, suture, incision, extract })[steps[si]](); };

    /* ---- drag up & down with cotton ---- */
    function rubStep(cleanSrc, dirtySrc, need, onStroke, help) {
      say(help); setTool(cleanSrc, true); moveTool([0.78, 0.25]);
      let down = false, lastY = null, dir = 0, travel = 0, strokes = 0, done = false;
      const pd = e => { down = true; scene.setPointerCapture?.(e.pointerId); const p = toFrac(e); moveTool(p); lastY = p[1]; ctx(); };
      const pm = e => {
        const p = toFrac(e); moveTool(p); if (!down || done) return;
        const dy = p[1] - lastY; lastY = p[1]; if (nearWound(p) > 0.16) return;
        const d = Math.sign(dy); if (!d) return;
        if (d !== dir) { if (travel > 0.06) { strokes++; (onStroke(strokes / need), strokes === 1 && dirtySrc && setTool(dirtySrc, true)); setProg(strokes / need); if (strokes >= need) { done = true; off(); setTimeout(next, 350); } } dir = d; travel = 0; }
        travel += Math.abs(dy);
      };
      const pu = () => { down = false; };
      const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); scene.removeEventListener('pointercancel', pu); };
      scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu); scene.addEventListener('pointercancel', pu);
    }
    function swab() {
      const need = 3 + level * 2 + Math.floor(pain / 2);
      blood.style.opacity = '0.9';
      rubStep('w14-cotton.png', 'w14-cotton-blood.png', need, f => { SND.swab(); blood.style.opacity = String(0.9 * (1 - f)); },
        T('Clean the blood: drag the cotton up and down over the wound.', 'ซับเลือด: ลากสำลีขึ้นลงบนแผล'));
    }
    function medicine() {
      const need = 2 + level + Math.floor(pain / 2);
      rubStep('w14-cotton-med.png', null, need, f => { SND.dab(); if (level === 1) med.style.opacity = String(f); else tint.style.opacity = String(0.55 * f); },
        T('Apply antiseptic: drag the medicine cotton up and down over the wound.', 'ทายา: ลากสำลีชุบยาขึ้นลงบนแผล'));
    }
    /* ---- plaster: drag onto the wound ---- */
    function plaster() {
      say(T('Drag the plaster onto the wound and let go.', 'ลากพลาสเตอร์ไปแปะบนแผลแล้วปล่อย'));
      setTool('w14-plaster.png', true); tool.classList.add('is-plaster'); moveTool([0.8, 0.82]);
      let down = false;
      const pd = e => { down = true; scene.setPointerCapture?.(e.pointerId); moveTool(toFrac(e)); ctx(); };
      const pm = e => { if (down) moveTool(toFrac(e)); };
      const pu = e => {
        if (!down) return; down = false; const p = toFrac(e);
        const mid = lerp(A, B, 0.5), d = Math.hypot(p[0] - mid[0], p[1] - mid[1]);
        if (d < 0.16 - pain * 0.012) { SND.plaster(); moveTool([0.49, 0.5]); tool.classList.add('is-stuck'); off(); setProg(1); setTimeout(next, 500); }
        else { miss(T('The plaster missed the wound', 'แปะพลาสเตอร์ไม่ตรงแผล')); moveTool([0.8, 0.82]); }
      };
      const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); };
      scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu);
    }
    /* ---- suture: drag the thread through each point ---- */
    function suture() {
      setTool(null, false); tint.style.opacity = '0.25';
      const n = level === 3 ? 7 + Math.floor(pain / 2) : 4 + Math.floor(pain / 2);
      const off0 = level === 3 ? 0.075 : 0.055;
      const ux = B[0] - A[0], uy = B[1] - A[1], L = Math.hypot(ux, uy), px = -uy / L, py = ux / L;
      const targets = [];
      for (let i = 0; i < n; i++) { const c = lerp(A, B, 0.1 + 0.8 * (i / (n - 1))); targets.push([c[0] + px * off0, c[1] + py * off0], [c[0] - px * off0, c[1] - py * off0]); }
      const S = (x, y) => [x * 1000, y * 962];
      const mk = (tag, attrs) => { const e = document.createElementNS(svgNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
      const dots = targets.map((t, i) => { const [x, y] = S(...t); const c = mk('circle', { cx: x, cy: y, r: 15, class: 'w14-dot' }); svg.append(c); return c; });
      const done = mk('g', { class: 'w14-done' }); svg.insertBefore(done, svg.firstChild);
      const live = mk('line', { class: 'w14-live' }); svg.append(live);
      const needle = mk('circle', { r: 9, class: 'w14-needle' }); svg.append(needle); needle.style.display = 'none';
      const tol = 0.05 - pain * 0.004;
      let at = 0, dragging = false, from = null, lastThread = 0;
      const mark = () => dots.forEach((d, i) => { d.classList.toggle('is-next', i === at); d.classList.toggle('is-done', i < at); });
      say(T('Stitch: press the glowing point and drag the thread to the next point. Keep your finger down.', 'เย็บแผล: กดจุดที่กระพริบแล้วลากด้ายไปจุดถัดไป ห้ามปล่อยนิ้วระหว่างลาก'));
      mark();
      const anchor = i => {
        const [x, y] = S(...targets[i]);
        if (from) {
          const isStitch = i % 2 === 1; // P -> Q crosses the wound
          done.append(mk('line', { x1: from[0], y1: from[1], x2: x, y2: y, class: isStitch ? 'w14-st' : 'w14-under' }));
          if (isStitch) {
            SND.stitch(); const f = ((i + 1) / 2) / n; setProg(f);
            // the wound pulls closed as stitches go in
            if (close1) close1.style.opacity = String(Math.min(1, f * 2));
            if (close2) close2.style.opacity = String(Math.max(0, (f - (close1 ? 0.5 : 0)) * (close1 ? 2 : 1)));
            scene.classList.remove('is-pull'); void scene.offsetWidth; scene.classList.add('is-pull'); SND.pull();
          } else SND.thread();
        }
        from = [x, y]; at = i + 1; mark();
        if (at >= targets.length) { dragging = false; live.setAttribute('x1', 0); live.setAttribute('x2', 0); needle.style.display = 'none'; finish(); }
      };
      const finish = () => { off(); if (stitched) { stitched.style.opacity = '1'; svg.classList.add('is-hide'); } setTimeout(next, 900); };
      const pd = e => {
        ctx(); const p = toFrac(e); const t = targets[at];
        if (Math.hypot(p[0] - t[0], p[1] - t[1]) < tol + 0.03) { dragging = true; scene.setPointerCapture?.(e.pointerId); if (!from) anchor(at); }
        else if (from && Math.hypot(p[0] * 1000 - from[0], p[1] * 962 - from[1]) < 60) { dragging = true; scene.setPointerCapture?.(e.pointerId); }
        else miss(T('Start from the glowing point', 'เริ่มจากจุดที่กระพริบ'));
      };
      const pm = e => {
        if (!dragging || at >= targets.length) return; const p = toFrac(e), [x, y] = S(...p);
        live.setAttribute('x1', from[0]); live.setAttribute('y1', from[1]); live.setAttribute('x2', x); live.setAttribute('y2', y);
        needle.setAttribute('cx', x); needle.setAttribute('cy', y); needle.style.display = '';
        if (Date.now() - lastThread > 260) { lastThread = Date.now(); SND.thread(); }
        const t = targets[at]; if (Math.hypot(p[0] - t[0], p[1] - t[1]) < tol) { anchor(at); return; }
        for (let j = at + 1; j < targets.length; j++) { const q = targets[j]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < tol * 0.8) { dragging = false; resetLive(); miss(T('Wrong stitch point', 'เย็บผิดจุด')); return; } }
      };
      const resetLive = () => { live.setAttribute('x2', live.getAttribute('x1') || 0); live.setAttribute('y2', live.getAttribute('y1') || 0); needle.style.display = 'none'; };
      const pu = e => { if (dragging && at < targets.length && from) { const p = toFrac(e); if (Math.hypot(p[0] * 1000 - from[0], p[1] * 962 - from[1]) > 70) miss(T('You let go of the thread', 'ปล่อยด้ายกลางทาง')); resetLive(); } dragging = false; };
      const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); scene.removeEventListener('pointercancel', pu); };
      scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu); scene.addEventListener('pointercancel', pu);
    }
    /* ---- incision: drag the scalpel along the dashed line ---- */
    function incision() {
      setTool(null, false); blood.style.opacity = '0';
      say(T('Incision: press the red dot and drag the scalpel along the dashed line.', 'ลงมีด: กดจุดแดงแล้วลากมีดตามเส้นประ'));
      const P = []; for (let i = 0; i <= 30; i++) P.push(lerp(A, B, 0.22 + 0.56 * i / 30));
      const S = q => [q[0] * 1000, q[1] * 962], mk = (tag, at) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      const g = mk('g', {}); svg.append(g);
      g.append(mk('path', { d: 'M' + P.map(q => S(q).join(' ')).join(' L'), class: 'w14-dash' }));
      const cut = mk('path', { d: '', class: 'w14-cut' }); g.append(cut);
      const st = S(P[0]); g.append(mk('circle', { cx: st[0], cy: st[1], r: 16, class: 'w14-dot is-next' }));
      const blade = el('div', 'w14-scalpel'); blade.innerHTML = '<svg viewBox="0 0 60 120" aria-hidden="true"><path d="M30 4c10 18 12 40 6 60H24C18 44 20 22 30 4z" fill="#e9edf0" stroke="#1A1A1A" stroke-width="3"/><rect x="22" y="62" width="16" height="54" rx="5" fill="#1A1A1A"/></svg>'; scene.append(blade); blade.hidden = true;
      const tol = 0.045 - pain * 0.004; let on = false, idx = 0, last = 0;
      const pd = e => { ctx(); const p = toFrac(e); if (Math.hypot(p[0] - P[idx][0], p[1] - P[idx][1]) < tol + 0.03) { on = true; scene.setPointerCapture?.(e.pointerId); blade.hidden = false; } else miss(T('Start from the red dot', 'เริ่มที่จุดแดง')); };
      const pm = e => {
        const p = toFrac(e); blade.style.left = p[0] * 100 + '%'; blade.style.top = p[1] * 100 + '%'; if (!on) return;
        let best = 9; for (let j = Math.max(0, idx - 2); j <= Math.min(30, idx + 4); j++) best = Math.min(best, Math.hypot(p[0] - P[j][0], p[1] - P[j][1]));
        if (best > tol) { if (Date.now() - last > 700) { last = Date.now(); miss(T('Off the incision line', 'หลุดเส้นผ่า')); } return; }
        while (idx < 30 && Math.hypot(p[0] - P[idx + 1][0], p[1] - P[idx + 1][1]) < tol) idx++;
        if (Math.random() < .3) SND.dab();
        cut.setAttribute('d', 'M' + P.slice(0, idx + 1).map(q => S(q).join(' ')).join(' L')); setProg(idx / 30);
        if (idx >= 30) { on = false; off(); blade.remove(); g.remove(); SND.pull(); if (hole) hole.remove(); opened.style.opacity = '1'; skin.style.transition = 'opacity .45s'; skin.style.opacity = '0'; blood.style.opacity = '.45'; setTimeout(next, 600); }
      };
      const pu = () => { on = false; };
      const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); };
      scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu);
    }
    /* ---- extract the bullet with forceps without touching the vessels ---- */
    function extract() {
      say(T('Press on the bullet, keep holding and drag it to the dish (top right). Do not touch the red vessels.', 'กดค้างที่กระสุน แล้วลากไปวางในถาดมุมขวาบน ห้ามโดนเส้นเลือดสีแดง'));
      const mk = (tag, at) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      const g = mk('g', {}); svg.append(g);
      const nV = 2 + Math.floor(pain / 2), V = [];
      for (let k = 0; k < nV; k++) {
        const t = 0.3 + 0.4 * (k + 0.5) / nV, c = lerp(A, B, t), ux = -(B[1] - A[1]), uy = B[0] - A[0], n = Math.hypot(ux, uy);
        const pts = []; for (let i = 0; i <= 16; i++) { const s = (i / 16 - 0.5) * 0.3; const w = Math.sin(i / 16 * Math.PI * 2 + k) * 0.012; pts.push([c[0] + ux / n * s + w, c[1] + uy / n * s - w]); }
        V.push(pts); g.append(mk('path', { d: 'M' + pts.map(q => (q[0] * 1000) + ' ' + (q[1] * 962)).join(' L'), class: 'w14-vessel' }));
      }
      const bp = lerp(A, B, 0.5 + (Math.random() - 0.5) * 0.12);
      const bullet = mk('g', { class: 'w14-bullet' }); bullet.innerHTML = '<ellipse cx="0" cy="0" rx="26" ry="14" fill="#8a7a52"/><path d="M-6-14h14a16 14 0 0 1 0 28H-6z" fill="#b89a55"/><ellipse cx="4" cy="-5" rx="12" ry="3" fill="#fff" opacity=".45"/>';
      const place = q => bullet.setAttribute('transform', `translate(${q[0] * 1000} ${q[1] * 962}) rotate(-45) scale(1.8)`); place(bp); g.append(bullet);
      const dish = el('div', 'w14-dish'); scene.append(dish);
      const forceps = el('div', 'w14-forceps'); forceps.innerHTML = '<svg viewBox="0 0 80 140" aria-hidden="true"><path d="M36 2 10 136M44 2l26 134" stroke="#1A1A1A" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M36 2h8" stroke="#1A1A1A" stroke-width="9" stroke-linecap="round"/></svg>'; scene.append(forceps); forceps.hidden = true;
      const tol = 0.022 + 0.006 * (5 - pain); let held = false, cur = bp, last = 0;
      const nearV = p => { let m = 9; for (const pts of V) for (const q of pts) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); return m; };
      const pd = e => { ctx(); const p = toFrac(e); forceps.hidden = false; if (Math.hypot(p[0] - cur[0], p[1] - cur[1]) < 0.1) { held = true; scene.setPointerCapture?.(e.pointerId); SND.stitch(); } };
      const pm = e => {
        const p = toFrac(e); forceps.style.left = p[0] * 100 + '%'; forceps.style.top = p[1] * 100 + '%'; forceps.hidden = false; if (!held) return;
        cur = p; place(p);
        if (nearV(p) < tol && nearWound(p) < 0.2 && Date.now() - last > 700) { last = Date.now(); miss(T('You nicked a blood vessel', 'โดนเส้นเลือด')); blood.style.opacity = '.75'; setTimeout(() => blood.style.opacity = '.45', 500); }
        setProg(Math.min(1, nearWound(p) / 0.25)); dish.classList.toggle('is-hot', nearWound(p) > 0.2);
      };
      const pu = () => {
        if (!held) return; held = false;
        const dr = dish.getBoundingClientRect(), sr = box(), inDish = cur[0] > (dr.left - sr.left) / sr.width - 0.06 && cur[0] < (dr.right - sr.left) / sr.width + 0.06 && cur[1] > (dr.top - sr.top) / sr.height - 0.06 && cur[1] < (dr.bottom - sr.top) / sr.height + 0.06;
        if (inDish || nearWound(cur) > 0.24) { off(); g.remove(); forceps.remove(); dish.classList.add('has-bullet'); SND.plaster(); tone(1600, 0.08, 'triangle', 0.1); tone(2100, 0.1, 'triangle', 0.08, 0.06); blood.style.opacity = '.25'; setTimeout(next, 700); }
        else { cur = bp; place(bp); say(T('Keep holding until the bullet is over the dish (top right).', 'กดค้างไว้จนกระสุนอยู่บนถาดมุมขวาบนแล้วค่อยปล่อย')); }
      };
      const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); scene.removeEventListener('pointercancel', pu); };
      scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu); scene.addEventListener('pointercancel', pu);
    }
    next();
    return { root };
  }
  const levelFromPain = p => (p <= 2 ? 1 : p === 3 ? 2 : 3);
  window.custiaWound14 = { mount, levelFromPain, SND };
})();
