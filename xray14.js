/* CUSTIA Stage 14.18 — X-ray minigame.
   Move the scanner over the film (the bones only light up inside the scanner), find every abnormal spot and MARK it.
   Higher pain level = smaller / more spots. Wrong mark = mistake. kinds: fracture (crack), gunshot (bullet), dislocation. */
(function () {
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const NS = 'http://www.w3.org/2000/svg';
  let ac = null; const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  const tone = (f, d, ty, v, at) => { const a = ctx(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
  const SND = { hum: () => { tone(110, .6, 'sawtooth', .025); tone(220, .6, 'sine', .02); }, shot: () => { tone(1800, .05, 'square', .05); tone(900, .25, 'sine', .06, .05); }, mark: () => { tone(1200, .06, 'triangle', .1); tone(1600, .08, 'triangle', .08, .06); }, miss: () => { tone(140, .2, 'square', .08); tone(110, .25, 'square', .06, .08); }, done: () => { tone(660, .12, 'sine', .12); tone(880, .14, 'sine', .12, .12); tone(1320, .22, 'sine', .1, .26); } };
  /* bones per region in a 300×400 film. Each: svg markup + anchor points (on the bones) where problems can appear */
  const B = {
    arm: { name: ['Arm', 'แขน'], svg: '<path d="M138 18q12-10 24 0l-2 16q-2 70 0 140l4 14q-14 10-30 0l4-14q2-70 0-140z"/><circle cx="150" cy="196" r="15"/><path d="M128 206q4 80 2 160l6 14 12-2-4-16q2-80-4-156zM166 206q-4 80 0 162l-4 14 12 2 6-16q-4-80 2-160z"/>', a: [[150, 70], [150, 120], [150, 160], [150, 196], [134, 260], [134, 320], [166, 270], [166, 330]], joint: [[150, 196], [150, 24]] },
    leg: { name: ['Leg', 'ขา'], svg: '<path d="M132 10q18-12 38 0l-4 20q-4 70 0 140l8 14q-24 14-48 0l8-14q4-70 0-140z"/><ellipse cx="152" cy="196" rx="18" ry="14"/><path d="M134 214q6 80 2 160l4 14h22l2-14q-6-80 0-160zM178 216q-4 76 0 156l-4 12h10l4-12q-2-80 2-156z"/>', a: [[150, 60], [150, 110], [150, 160], [152, 196], [148, 260], [148, 320], [180, 270], [180, 330]], joint: [[152, 196], [150, 14]] },
    hand: { name: ['Hand', 'มือ'], svg: '<path d="M110 330q40-30 80 0l-6 40h-68z"/><path d="M112 320l-6-110 12-2 8 110zM134 316l-2-140 12 0 4 140zM156 316l4-150h12l-6 150zM176 320l12-130h12l-14 132zM106 336l-46-80 10-8 48 74z"/><circle cx="112" cy="206" r="6"/><circle cx="138" cy="170" r="6"/><circle cx="166" cy="160" r="6"/><circle cx="194" cy="186" r="6"/><path d="M106 202l-4-60 10-1 6 60zM132 166l0-70h12l0 70zM160 156l4-80h12l-6 80zM190 182l8-56 11 2-9 56zM60 246l-26-36 9-6 27 34z"/>', a: [[110, 270], [140, 250], [164, 240], [188, 255], [84, 290], [108, 170], [138, 130], [168, 120], [198, 152]], joint: [[138, 170], [166, 160], [112, 206]] },
    foot: { name: ['Foot', 'เท้า'], svg: '<path d="M120 40q30-14 60 0l4 70q-34 14-68 0z"/><path d="M118 120q32 12 64 0l6 110q-38 14-76 0z"/><path d="M114 240l-6 100 12 2 10-100zM138 244l-2 110h12l2-110zM160 244l2 106h12l-2-106zM182 240l8 96 12-2-8-96z"/><circle cx="114" cy="350" r="7"/><circle cx="142" cy="362" r="7"/><circle cx="168" cy="358" r="7"/><circle cx="196" cy="344" r="7"/>', a: [[150, 70], [150, 170], [118, 290], [142, 300], [166, 296], [190, 288]], joint: [[150, 115], [142, 362]] },
    chest: { name: ['Chest', 'หน้าอก'], svg: '<path d="M144 20h12v360h-12z"/><path d="M144 40q-60-10-110 20M156 40q60-10 110 20"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const y = 80 + i * 36; return `<path d="M146 ${y}q-80-8-104 ${30 + i * 4}q4 8 10 4q20-22 94-20zM154 ${y}q80-8 104 ${30 + i * 4}q-4 8-10 4q-20-22-94-20z"/>`; }).join(''), a: [[70, 112], [230, 112], [62, 150], [236, 150], [58, 188], [242, 188], [60, 226], [240, 226], [70, 262], [230, 262], [150, 200]], joint: [[150, 40], [60, 52], [240, 52]], stroke: true },
    head: { name: ['Head', 'ศีรษะ'], svg: '<path d="M150 30c-70 0-104 50-100 120 2 40 20 66 38 80l4 40h116l4-40c18-14 36-40 38-80 4-70-30-120-100-120z"/><ellipse cx="116" cy="170" rx="22" ry="18" fill="#04121c"/><ellipse cx="184" cy="170" rx="22" ry="18" fill="#04121c"/><path d="M140 200l10 24 10-24z" fill="#04121c"/><path d="M96 280q54 70 108 0l-8 60q-46 30-92 0z"/>', a: [[150, 70], [100, 100], [200, 100], [80, 150], [220, 150], [150, 300], [120, 320], [180, 320]], joint: [[100, 290], [200, 290]] },
    abdomen: { name: ['Abdomen', 'ท้อง'], svg: [0, 1, 2, 3, 4].map(i => `<rect x="132" y="${20 + i * 44}" width="36" height="34" rx="8"/>`).join('') + '<path d="M60 250q90-30 180 0l-20 70q-30 40-70 40t-70-40z"/><path d="M110 300q40-24 80 0q-10 34-40 40q-30-6-40-40z" fill="#04121c"/>', a: [[150, 37], [150, 81], [150, 125], [150, 169], [150, 213], [90, 280], [210, 280], [150, 340]], joint: [[150, 237], [100, 270], [200, 270]] }
  };
  const REGION = { head: 'head', chest: 'chest', abdomen: 'abdomen', right_arm: 'arm', left_arm: 'arm', right_hand: 'hand', left_hand: 'hand', right_leg: 'leg', left_leg: 'leg', right_foot: 'foot', left_foot: 'foot' };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function mount(host, opts) {
    const L = Math.max(1, Math.min(5, opts.painLevel || 1)), kind = opts.kind || 'fracture';
    const reg = B[REGION[opts.part] || opts.part] || B.arm;
    const say = t => { help.textContent = t; opts.onHelp?.(t); };
    const root = el('div', 'x14'); root.setAttribute('data-no-translate', '');
    const help = el('p', 'x14-help'); help.setAttribute('role', 'status');
    const top = el('div', 'x14-top'); const tag = el('span', 'x14-tag', 'X-RAY · ' + T(...reg.name).toUpperCase()); const cnt = el('span', 'x14-cnt'); top.append(tag, cnt);
    const film = el('div', 'x14-film');
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 300 400'); svg.setAttribute('class', 'x14-svg'); svg.setAttribute('aria-hidden', 'true');
    const uid = 'x' + Math.random().toString(36).slice(2, 7);
    const lensR = 58 - L * 4;
    svg.innerHTML = `<defs><clipPath id="${uid}c"><circle class="x14-lc" cx="150" cy="200" r="${lensR}"/></clipPath><radialGradient id="${uid}g"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#e9f7ff"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient><filter id="${uid}b"><feGaussianBlur stdDeviation="1.2"/></filter></defs>
      <rect width="300" height="400" fill="#04121c"/>
      <g class="x14-dim ${reg.stroke ? 'is-stroke' : ''}">${reg.svg}</g>
      <g clip-path="url(#${uid}c)"><rect width="300" height="400" fill="#0b2a3c"/><g class="x14-bright ${reg.stroke ? 'is-stroke' : ''}" filter="url(#${uid}b)">${reg.svg}</g><g class="x14-ab"></g></g>
      <g class="x14-found"></g>
      <circle class="x14-ring" cx="150" cy="200" r="${lensR}"/><path class="x14-cross" d="M150 190v20M140 200h20"/>
      <rect class="x14-scan" x="0" y="0" width="300" height="6"/>`;
    film.append(svg);
    const lc = svg.querySelector('.x14-lc'), ring = svg.querySelector('.x14-ring'), cross = svg.querySelector('.x14-cross'), ab = svg.querySelector('.x14-ab'), found = svg.querySelector('.x14-found');
    /* problems */
    const n = Math.min(reg.a.length, kind === 'gunshot' ? 1 + (L >= 4 ? 2 : L >= 3 ? 1 : 0) : 1 + Math.floor(L / 2));
    const pool = kind === 'dislocation' ? shuffle(reg.joint).concat(shuffle(reg.a)) : shuffle(reg.a);
    const spots = pool.slice(0, n).map((p, i) => ({ x: p[0], y: p[1], k: kind === 'gunshot' ? (i === 0 ? 'bullet' : 'frag') : kind === 'dislocation' && i === 0 ? 'joint' : 'crack', done: false }));
    const sz = 1.25 - L * 0.12;
    for (const s of spots) {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${sz}) rotate(${Math.random() * 60 - 30})`);
      if (s.k === 'crack') g.innerHTML = '<path d="M-14 -4l6 3-4 3 7 2-3 4 8 1" fill="none" stroke="#04121c" stroke-width="3.2" stroke-linejoin="bevel"/><path d="M-12 -6l10 4" stroke="#04121c" stroke-width="1.5"/>';
      else if (s.k === 'bullet') g.innerHTML = `<ellipse rx="11" ry="6" fill="url(#${uid}g)"/><ellipse rx="7" ry="3.6" fill="#fff"/>`;
      else if (s.k === 'frag') g.innerHTML = '<circle r="2.6" fill="#fff"/><circle cx="6" cy="3" r="1.8" fill="#fff"/><circle cx="-5" cy="4" r="1.5" fill="#fff"/>';
      else g.innerHTML = '<circle r="13" fill="none" stroke="#04121c" stroke-width="4" stroke-dasharray="6 5"/><path d="M4 -10q14 4 10 18" fill="none" stroke="#e9f7ff" stroke-width="5"/>';
      ab.append(g);
    }
    const ctl = el('div', 'x14-ctl');
    const markB = el('button', 'x14-mark', T('MARK ✚', 'มาร์คจุด ✚')); markB.type = 'button';
    ctl.append(markB);
    root.append(help, top, film, ctl); host.replaceChildren(root);
    const left = () => spots.filter(s => !s.done).length;
    const drawCnt = () => cnt.textContent = T('FOUND ', 'เจอแล้ว ') + (spots.length - left()) + ' / ' + spots.length;
    drawCnt();
    say(T('Move the scanner over the film. The bones light up inside it. Mark every abnormal spot.', 'เลื่อนตัวสแกนไปบนฟิล์ม กระดูกจะสว่างในวงสแกน หาแล้วมาร์คจุดที่ผิดปกติให้ครบ'));
    let lx = 150, ly = 200, down = false, moved = 0, touch = false;
    const setLens = (x, y) => { lx = Math.max(0, Math.min(300, x)); ly = Math.max(0, Math.min(400, y)); for (const e of [lc, ring]) { e.setAttribute('cx', lx); e.setAttribute('cy', ly); } cross.setAttribute('d', `M${lx} ${ly - 10}v20M${lx - 10} ${ly}h20`); };
    const loc = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 400 / r.height]; };
    const mark = (x, y) => {
      ctx(); const tol = 24 - L * 2.4; let hit = null;
      for (const s of spots) if (!s.done && Math.hypot(s.x - x, s.y - y) < tol) { hit = s; break; }
      if (!hit) { SND.miss(); root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit'); opts.onMistake?.(T('Nothing wrong there', 'จุดนี้ปกติ')); return; }
      hit.done = true; SND.mark(); const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', hit.x); c.setAttribute('cy', hit.y); c.setAttribute('r', 15); c.setAttribute('class', 'x14-ok'); found.append(c); drawCnt();
      if (!left()) { SND.done(); markB.disabled = true; say(T('All findings marked.', 'มาร์คครบทุกจุดแล้ว')); root.classList.add('is-done'); setTimeout(() => opts.onDone?.({ findings: spots.map(s => s.k) }), 900); }
    };
    svg.addEventListener('pointerdown', e => { ctx(); down = true; moved = 0; touch = e.pointerType !== 'mouse'; svg.setPointerCapture?.(e.pointerId); const [x, y] = loc(e); setLens(x, touch ? y - 70 : y); if (Math.random() < .5) SND.hum(); });
    svg.addEventListener('pointermove', e => { const [x, y] = loc(e); if (!down && e.pointerType !== 'mouse') return; if (down) moved += 1; setLens(x, (down && touch) ? y - 70 : y); });
    svg.addEventListener('pointerup', e => { if (down && !touch && moved < 4) { const [x, y] = loc(e); mark(x, y); } down = false; });
    markB.onclick = () => mark(lx, ly);
    setTimeout(SND.shot, 150);
    return { root };
  }
  window.custiaXray14 = { mount, REGION, BONES: B };
})();
