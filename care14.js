/* CUSTIA Stage 14.19 — CPR (cardiac arrest) + Burn care minigames.
   CPR: tap / press rapidly to push the ball up, let go and it falls — keep it inside the marked band until the heart restarts.
   Burn: cool the burn with water (drag), then wrap gauze over it (drag strokes) until it is fully covered. */
(function () {
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let ac = null; const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  const tone = (f, d, ty, v, at) => { const a = ctx(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
  const noise = (d, f1, f2, v, q) => { const a = ctx(); if (!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * d), bf = a.createBuffer(1, n, a.sampleRate), x = bf.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = bf; const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d); const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(a.destination); s.start(t); s.stop(t + d); };
  const SND = {
    press: () => { tone(70, .12, 'sine', .22); tone(140, .06, 'triangle', .05); },
    beep: () => tone(1046, .12, 'sine', .08),
    flat: () => tone(880, .5, 'sine', .04),
    beat: () => { tone(60, .14, 'sine', .25); tone(55, .16, 'sine', .2, .18); },
    water: () => noise(.22, 900, 1600, .06, .6),
    gauze: () => noise(.16, 2400, 1200, .05, 1.2),
    miss: () => { tone(140, .2, 'square', .08); tone(110, .25, 'square', .06, .08); },
    done: () => { tone(660, .12, 'sine', .12); tone(880, .14, 'sine', .12, .12); tone(1320, .22, 'sine', .1, .26); }
  };
  const HEART = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="c14h" cx=".4" cy=".35"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".6" stop-color="#B71C1C"/><stop offset="1" stop-color="#5a0610"/></radialGradient></defs><path d="M118 20c8-6 22-6 26 4l-8 16c10 2 20 8 24 18 14 4 22 18 20 34-4 40-46 72-80 92-30-22-66-52-70-92-2-26 16-44 38-46 6-12 18-18 30-16z" fill="url(#c14h)"/><path d="M84 40c-6-10-4-22 6-28l10 6c-6 6-6 14-2 22zM122 22l6-14 12 4-6 16zM146 40l14-10 8 10-14 10z" fill="#7a0d16"/><path d="M76 84c20 6 34 26 30 52M120 70c-4 26 6 48 26 60" fill="none" stroke="#5a0610" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M60 70q8-14 26-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/></svg>';

  /* ---------------- CPR (rhythm) ---------------- */
  function cpr(host, opts) {
    const L = Math.max(1, Math.min(5, opts.painLevel || 3));
    const miss = w => { SND.miss(); root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit'); opts.onMistake?.(w); };
    const root = el('div', 'c14'); root.setAttribute('data-no-translate', '');
    const help = el('p', 'c14-help', T('Press exactly when the ring reaches the heart — follow the heartbeat rhythm.', 'กดตอนที่วงแหวนหดมาถึงหัวใจพอดี กดตามจังหวะหัวใจเต้น'));
    const monitor = el('div', 'c14-mon'); const ecg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ecg.setAttribute('viewBox', '0 0 300 60'); ecg.setAttribute('class', 'c14-ecg'); ecg.innerHTML = '<path class="c14-line" d="M0 30H300"/>'; const bpm = el('b', 'c14-bpm', '0'); monitor.append(ecg, bpm, el('small', '', 'BPM'));
    const play = el('div', 'c14-play c14-rhythm');
    const stageH = el('div', 'c14-hstage'); const ring = el('span', 'c14-ring'); const heart = el('div', 'c14-heart'); heart.innerHTML = HEART; const fb = el('b', 'c14-fb'); const combo = el('span', 'c14-combo');
    stageH.append(ring, heart, fb, combo); play.append(stageH);
    const prog = el('div', 'c14-prog'); const pi = el('i'); prog.append(pi);
    const btn = el('button', 'c14-btn', T('PRESS ✚', 'กด ✚')); btn.type = 'button';
    root.append(help, monitor, play, prog, btn); host.replaceChildren(root);
    const tempo = 64 + L * 5, iv = 60000 / tempo, win = 190 - L * 18, need = 12 + L * 3;
    let t0 = 0, raf = 0, good = 0, streak = 0, bad = 0, done = false, lastBeat = -1, hitBeat = -1, started = false;
    const line = ecg.querySelector('.c14-line');
    const drawEcg = (beat, alive) => { let d = 'M0 30'; for (let x = 0; x < 300; x += 50) d += beat ? ` L${x + 18} 30 L${x + 22} 14 L${x + 26} 50 L${x + 30} 6 L${x + 34} 36 L${x + 38} 30 L${x + 50} 30` : ` L${x + 50} ${30 + (Math.random() * 4 - 2)}`; line.setAttribute('d', d); ecg.classList.toggle('is-alive', !!alive); };
    const flash = (txt, cls) => { fb.textContent = txt; fb.className = 'c14-fb ' + cls; void fb.offsetWidth; fb.classList.add('is-on'); };
    const badOne = why => { streak = 0; bad++; combo.textContent = ''; if (bad >= 3) { bad = 0; miss(why); } };
    const press = () => {
      ctx(); if (done) return; if (!started) { started = true; t0 = performance.now() + iv; help.textContent = T('Keep the rhythm…', 'รักษาจังหวะไว้…'); return; }
      SND.press(); heart.classList.remove('is-push'); void heart.offsetWidth; heart.classList.add('is-push');
      const t = performance.now() - t0, n = Math.round(t / iv), off = Math.abs(t - n * iv);
      if (n < 0 || n === hitBeat || off > win) { flash(t - n * iv < 0 ? T('EARLY', 'เร็วไป') : T('LATE', 'ช้าไป'), 'is-bad'); badOne(T('Off rhythm', 'กดไม่ตรงจังหวะ')); return; }
      hitBeat = n; good++; streak++; bad = Math.max(0, bad - 1);
      flash(off < win * 0.45 ? T('PERFECT', 'เป๊ะ!') : T('GOOD', 'ดี'), off < win * 0.45 ? 'is-perfect' : 'is-good');
      combo.textContent = streak > 2 ? '×' + streak : '';
      const f = Math.min(1, good / need); pi.style.width = f * 100 + '%'; bpm.textContent = String(Math.round(f * 72)); drawEcg(true, false); SND.beep();
      if (f >= 1) { done = true; heart.classList.add('is-alive'); ring.hidden = true; root.classList.add('is-done'); help.textContent = T('Pulse is back!', 'ชีพจรกลับมาแล้ว!'); btn.disabled = true; SND.beat(); setTimeout(SND.beat, 800); drawEcg(true, true); setTimeout(() => opts.onDone?.(), 1600); }
    };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    play.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    help.textContent = T('Press once to start, then press exactly when the ring reaches the heart.', 'กด 1 ครั้งเพื่อเริ่ม แล้วกดตอนที่วงแหวนหดมาถึงหัวใจพอดี');
    const loop = now => {
      if (!root.isConnected) return;
      if (started && !done) {
        const t = now - t0, n = Math.floor(t / iv), ph = t / iv - Math.floor(t / iv);
        ring.style.transform = `translate(-50%,-50%) scale(${1 + (1 - ph) * 1.25})`; ring.style.opacity = String(0.35 + ph * 0.65);
        // a beat passed without a press
        if (t > 0 && n - 1 > lastBeat) { const b = n - 1; if (b >= 0 && hitBeat !== b && t - b * iv > win) { flash(T('MISS', 'พลาดจังหวะ'), 'is-bad'); badOne(T('Missed a beat', 'พลาดจังหวะ')); } lastBeat = b; }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return { root, stop: () => cancelAnimationFrame(raf) };
  }

  /* ---------------- Burn ---------------- */
  function burn(host, opts) {
    const base = opts.assetBase || '', L = Math.max(1, Math.min(5, opts.painLevel || 2));
    const miss = w => { SND.miss(); root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit'); opts.onMistake?.(w); };
    const root = el('div', 'b14'); root.setAttribute('data-no-translate', '');
    const note = el('p', 'b14-note', T('✓ The burn has already been cooled in cold water.', '✓ แช่น้ำเย็นที่แผลเรียบร้อยแล้ว'));
    const help = el('p', 'b14-help'); help.setAttribute('role', 'status');
    const scene = el('div', 'b14-scene');
    const skin = el('img', 'b14-l'); skin.src = base + 'b14-burnfull.jpg'; skin.alt = ''; skin.draggable = false;
    const wet = el('div', 'b14-wet'); wet.style.opacity = '.55';
    const cv = el('canvas', 'b14-cv');
    const tool = el('div', 'b14-tool is-gauze'); tool.hidden = true;
    const prog = el('div', 'b14-prog'); const pi = el('i'); prog.append(pi);
    scene.append(skin, wet, cv, tool); root.append(note, help, scene, prog); host.replaceChildren(root);
    const say = t => { help.textContent = t; opts.onHelp?.(t); };
    const frac = e => { const r = scene.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    // the whole picture must be wrapped
    const G = 10 + L * 2, C = []; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) C.push([(i + 0.5) / G, (j + 0.5) / G]);
    const hit = new Set(); let fin = false, down = false, lastP = null, lastS = 0, flick = 0;
    const k = cv.getContext('2d'); const fit = () => { const r = scene.getBoundingClientRect(); cv.width = Math.max(1, r.width * devicePixelRatio); cv.height = Math.max(1, r.height * devicePixelRatio); }; fit();
    const brush = 0.17 - L * 0.01;
    const paint = (a, b) => { const W = cv.width, Hh = cv.height; k.lineCap = 'round'; k.strokeStyle = 'rgba(246,244,238,.97)'; k.lineWidth = brush * 2 * W; k.beginPath(); k.moveTo(a[0] * W, a[1] * Hh); k.lineTo(b[0] * W, b[1] * Hh); k.stroke(); k.strokeStyle = 'rgba(205,198,186,.55)'; k.lineWidth = 1.5 * devicePixelRatio; for (const o of [-0.6, 0, 0.6]) { k.beginPath(); k.moveTo(a[0] * W + o * brush * W, a[1] * Hh - o * brush * W); k.lineTo(b[0] * W + o * brush * W, b[1] * Hh - o * brush * W); k.stroke(); } };
    const stamp = p => { if (fin) return; for (let i = 0; i < C.length; i++) if (!hit.has(i) && Math.abs(C[i][0] - p[0]) < brush && Math.abs(C[i][1] - p[1]) < brush) hit.add(i); const f = hit.size / C.length; pi.style.width = f * 100 + '%'; if (f >= 0.97) { fin = true; off(); tool.hidden = true; k.fillStyle = 'rgba(246,244,238,.97)'; k.fillRect(0, 0, cv.width, cv.height); SND.done(); say(T('Burn fully wrapped.', 'พันแผลไฟไหม้มิดแล้ว')); root.classList.add('is-done'); setTimeout(() => opts.onDone?.(), 800); } };
    const move = p => { tool.style.left = p[0] * 100 + '%'; tool.style.top = p[1] * 100 + '%'; tool.hidden = false; };
    const pd = e => { ctx(); down = true; scene.setPointerCapture?.(e.pointerId); lastP = frac(e); move(lastP); stamp(lastP); flick = Date.now(); };
    const pm = e => { const p = frac(e); move(p); if (!down || fin) return; const d = Math.hypot(p[0] - lastP[0], p[1] - lastP[1]);
      // yanking the gauze too fast tears it: mistake
      if (d > 0.22 && Date.now() - flick > 600) { flick = Date.now(); miss(T('Too rough — the gauze tore', 'ดึงแรงเกินไป ผ้าก๊อซขาด')); lastP = p; return; }
      paint(lastP, p); const n = Math.ceil(d / 0.02) || 1; for (let s = 1; s <= n; s++) stamp([lastP[0] + (p[0] - lastP[0]) * s / n, lastP[1] + (p[1] - lastP[1]) * s / n]); lastP = p; if (Date.now() - lastS > 220) { lastS = Date.now(); SND.gauze(); } };
    const pu = () => { down = false; };
    const off = () => { scene.removeEventListener('pointerdown', pd); scene.removeEventListener('pointermove', pm); scene.removeEventListener('pointerup', pu); scene.removeEventListener('pointercancel', pu); };
    scene.addEventListener('pointerdown', pd); scene.addEventListener('pointermove', pm); scene.addEventListener('pointerup', pu); scene.addEventListener('pointercancel', pu);
    say(T('Wrap the gauze: drag back and forth until the whole picture is covered.', 'พันผ้าก๊อซ: ลากไปมาให้ปิดทั้งภาพจนมิด'));
    return { root };
  }
  window.custiaCare14 = { cpr, burn };
})();
