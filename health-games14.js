/* CUSTIA Stage 14.15 — Doctor treatment minigames (first model).
   suture · tools (memory order) · surgery (trace) · ointment+bandage · bandage (splint) · medicine.
   Every mistake calls onMistake() (server adds +1% blood loss, health never below 1). */
(function () {
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TOOLS = [['scalpel', 'Scalpel', 'มีดผ่าตัด', 'M4 20 15 9l3 3L7 23zM15 9l5-5 3 3-5 5'], ['forceps', 'Forceps', 'คีมคีบ', 'M6 3l7 12M18 3l-7 12M11 15v6M13 15v6'], ['needle', 'Needle', 'เข็มเย็บ', 'M5 19C9 9 15 5 20 4c-1 5-5 11-15 15zM18 6l-2 2'], ['scissors', 'Scissors', 'กรรไกร', 'M6 6l12 12M18 6 6 18M6 6a2 2 0 1 0 .1 0M6 18a2 2 0 1 0 .1 0'], ['gauze', 'Gauze', 'ผ้าก๊อซ', 'M4 6h16v12H4zM4 10h16M4 14h16M9 6v12M15 6v12'], ['syringe', 'Syringe', 'เข็มฉีดยา', 'M4 20l3-3M7 17l9-9 3 3-9 9zM14 6l4 4M17 3l4 4'], ['clamp', 'Clamp', 'คีมหนีบ', 'M8 3v8l4 4 4-4V3M12 15v6M9 21h6'], ['tape', 'Tape', 'เทปแปะ', 'M12 4a8 8 0 1 0 .1 0M12 9a3 3 0 1 0 .1 0']];
  const MEDS = [['painkiller', 'Painkiller', 'ยาแก้ปวด'], ['antihistamine', 'Antihistamine', 'ยาแก้แพ้/แก้คัน'], ['burngel', 'Cooling burn gel', 'เจลเย็นทาแผลแสบ'], ['antibiotic', 'Antibiotic', 'ยาฆ่าเชื้อ'], ['sedative', 'Sedative', 'ยานอนหลับ'], ['vitamin', 'Vitamin C', 'วิตามินซี'], ['arnica', 'Bruise cream', 'ครีมทาฟกช้ำ']];
  const RIGHT = { pain: 'painkiller', fracture: 'painkiller', itch: 'antihistamine', burning: 'burngel', bleeding: 'antibiotic', bruise: 'arnica' };
  const ICON = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';

  // one treatment step for EVERY injured spot (no cap); a single medicine step at the end covers all symptoms
  function plan(call) {
    const c = call.conditions || {}, out = [];
    const add = (g, part, cond) => out.push({ g, part, cond });
    const entries = Object.entries(c).sort((a, b) => (b[1] === 'cardiac') - (a[1] === 'cardiac'));
    for (const [part, v] of entries) {
      if (v === 'bleeding' || v === 'stab') add(window.custiaWound14 ? 'wound' : 'suture', part, v);
      else if (v === 'gunshot') { if (window.custiaXray14) add('xray', part, v); add(window.custiaWound14 ? 'bullet' : 'surgery', part, v); }
      else if (v === 'fracture') { if (window.custiaXray14) add('xray', part, v); add('tools', part, v); add('bandage', part, v); }
      else if (v === 'burn') add(window.custiaCare14 ? 'burnwrap' : 'ointment', part, v);
      else if (v === 'cardiac') { if (window.custiaCare14) add('cpr', part, v); }
      else if (v === 'dislocation') { if (window.custiaXray14) add('xray', part, v); add('bandage', part, v); }
      else if (v === 'bruise' || v === 'burning') add('ointment', part, v);
    }
    add('medicine', null, null);
    return out;
  }

  function start(call, opts) {
    const L = Math.max(1, Math.min(5, call.pain_level || 1));
    const steps = plan(call), games = steps.map(x => x.g); let gi = 0, mistakes = 0, blood = call.blood_loss || 0;
    const d = el('dialog', 'hg-dlg'); d.setAttribute('data-no-translate', ''); d.setAttribute('aria-label', T('Treatment', 'การรักษา'));
    const head = el('div', 'hg-head'); const ttl = el('b', 'hg-ttl'); const step = el('span', 'hg-step'); const bl = el('span', 'hg-blood');
    const x = el('button', 'hg-x', '×'); x.type = 'button'; x.setAttribute('aria-label', T('Stop treatment', 'หยุดรักษา')); x.onclick = () => d.close();
    head.append(ttl, step, bl, x);
    const help = el('p', 'hg-help'); const stage = el('div', 'hg-stage'); const foot = el('p', 'hg-foot'); foot.setAttribute('role', 'status');
    d.append(head, help, stage, foot); document.body.append(d); d.addEventListener('close', () => { d.remove(); opts.onClose?.(); });
    const drawBlood = () => { bl.textContent = T('BLOOD LOSS ', 'เสียเลือด ') + blood + '% · ' + T('MISTAKES ', 'พลาด ') + mistakes; };
    const miss = (why) => { if (!['wound', 'medicine', 'xray', 'bullet', 'cpr', 'burnwrap'].includes(games[gi]) || !window.custiaMeds14) window.custiaWound14?.SND?.miss?.();
      mistakes++; blood = Math.min(99, blood + 1); drawBlood(); foot.textContent = '✚ ' + (why || T('Careful! −1% blood', 'ระวัง! เสียเลือด 1%'));
      d.classList.remove('is-hit'); void d.offsetWidth; d.classList.add('is-hit');
      Promise.resolve(opts.onMistake?.()).then(r => { if (r && r.blood_loss != null) { blood = r.blood_loss; drawBlood(); } }).catch(() => {});
    };
    const next = () => { gi++; if (gi < games.length) run(); else finish(); };
    const NAMES = { cpr: ['CPR · restart the heart', 'ปั๊มหัวใจ (CPR)'], burnwrap: ['Burn care', 'ทำแผลไฟไหม้'], xray: ['X-ray', 'เอกซเรย์'], bullet: ['Surgery · remove the bullet', 'ผ่าตัดเอากระสุนออก'], wound: ['Treat the open wound', 'ทำแผลเปิด / แผลเลือดออก'], suture: ['Stitch the wound', 'เย็บแผล'], tools: ['Hand the instruments in order', 'จำอุปกรณ์และเลือกตามลำดับ'], surgery: ['Surgery', 'ผ่าตัด'], ointment: ['Apply ointment & bandage', 'ทายาและพันแผล'], bandage: ['Splint & bandage', 'ดามและพันแผล'], medicine: ['Choose the right medicine', 'เลือกยาให้ถูก'] };
    function run() {
      const g = games[gi]; stage.replaceChildren(); foot.textContent = '';
      const sp = steps[gi], pn = sp.part && window.custiaHealth14?.partName ? ' · ' + window.custiaHealth14.partName(sp.part) : '';
      ttl.textContent = T(...NAMES[g]) + pn; step.textContent = (gi + 1) + ' / ' + games.length; drawBlood();
      ({ cpr, burnwrap, xray, bullet, wound, suture, tools, surgery, ointment, bandage: wraps, medicine })[g]();
    }
    function cpr() { help.textContent = ''; window.custiaCare14.cpr(stage, { painLevel: L, onMistake: why => miss(why), onDone: () => next() }); }
    function burnwrap() { help.textContent = ''; window.custiaCare14.burn(stage, { painLevel: L, onHelp: t => { help.textContent = t; }, onMistake: why => miss(why), onDone: () => next() }); }
    /* X-ray of the injured part */
    function xray() {
      const sp = steps[gi]; const e = sp.part ? [sp.part, sp.cond] : (Object.entries(call.conditions || {}).find(([, v]) => ['gunshot', 'fracture', 'dislocation'].includes(v)) || ['right_arm', 'fracture']);
      help.textContent = ''; window.custiaXray14.mount(stage, { part: e[0], kind: e[1], painLevel: L, onHelp: t => { help.textContent = t; }, onMistake: why => miss(why), onDone: () => next() });
    }
    function bullet() {
      help.textContent = ''; window.custiaWound14.mount(stage, { mode: 'bullet', painLevel: L, onHelp: t => { help.textContent = t; }, onMistake: why => miss(why), onDone: () => next() });
    }
    /* 0. open wound: swab → antiseptic → plaster (level 1) or suture (level 2–3), see wound14.js */
    function wound() {
      const W = window.custiaWound14; help.textContent = '';
      const stab = steps[gi].cond ? steps[gi].cond === 'stab' : (Object.values(call.conditions || {}).includes('stab') && !Object.values(call.conditions || {}).includes('bleeding'));
      W.mount(stage, { level: stab ? Math.max(2, W.levelFromPain(L)) : W.levelFromPain(L), painLevel: L, onHelp: t => { help.textContent = t; }, onMistake: why => miss(why), onDone: () => next() });
    }
    /* 1. suture: tap stitch points along the wound in order */
    function suture() {
      help.textContent = T('Tap each stitch point from left to right. Wrong point = mistake.', 'แตะจุดเย็บจากซ้ายไปขวาตามลำดับ แตะผิดจุด = พลาด');
      const n = 3 + L * 2, box = el('div', 'hg-skin'); stage.append(box);
      const wound = el('span', 'hg-wound'); box.append(wound);
      const pts = []; let at = 0;
      for (let i = 0; i < n; i++) {
        const b = el('button', 'hg-pt'); b.type = 'button'; b.setAttribute('aria-label', T('Stitch ', 'จุดเย็บ ') + (i + 1));
        const px = 8 + (84 * i) / (n - 1), py = 50 + (i % 2 ? 1 : -1) * (14 - L);
        b.style.left = px + '%'; b.style.top = py + '%'; b.style.setProperty('--s', (34 - L * 3) + 'px');
        b.onclick = () => { if (i !== at) return miss(T('Wrong stitch point', 'แตะผิดจุด')); b.classList.add('is-done'); b.disabled = true; at++; mark(); if (at === n) setTimeout(next, 450); };
        pts.push(b); box.append(b);
      }
      const mark = () => pts.forEach((p, i) => p.classList.toggle('is-next', i === at));
      box.addEventListener('pointerdown', e => { if (e.target === box || e.target === wound) miss(T('Missed the skin point', 'พลาดจุดเย็บ')); });
      mark();
    }
    /* 2. tools: memorise a sequence then pick in order */
    function tools() {
      const len = Math.min(7, 2 + L), seq = shuffle(TOOLS).slice(0, len), pool = shuffle(TOOLS);
      help.textContent = T('Memorise the order, then hand the instruments in the same order.', 'จำลำดับอุปกรณ์ แล้วเลือกให้ตรงตามลำดับ');
      const show = el('div', 'hg-seq'); seq.forEach((t, i) => { const c = el('span', 'hg-tool is-show'); c.innerHTML = ICON(t[3]); c.append(el('small', '', (i + 1) + '. ' + T(t[1], t[2]))); show.append(c); });
      const bar = el('div', 'hg-timer'); stage.append(show, bar);
      const ms = 1500 + len * 700; bar.style.animationDuration = ms + 'ms';
      setTimeout(() => {
        stage.replaceChildren(); let at = 0; const picked = el('div', 'hg-picked'); const grid = el('div', 'hg-tools');
        for (const t of pool) {
          const b = el('button', 'hg-tool'); b.type = 'button'; b.innerHTML = ICON(t[3]); b.append(el('small', '', T(t[1], t[2])));
          b.onclick = () => { if (t[0] !== seq[at][0]) return miss(T('Wrong instrument', 'ส่งอุปกรณ์ผิด')); b.disabled = true; b.classList.add('is-done'); picked.append(el('span', '', (at + 1) + '. ' + T(t[1], t[2]))); at++; if (at === seq.length) setTimeout(next, 450); };
          grid.append(b);
        }
        help.textContent = T('Now pick them in the same order.', 'เลือกตามลำดับที่จำไว้');
        stage.append(picked, grid);
      }, ms);
    }
    /* 3. surgery: keep the finger on the dashed line from start to end */
    function surgery() {
      help.textContent = T('Press the red dot and trace the dashed line to the end without leaving it.', 'กดจุดแดงค้างไว้ แล้วลากตามเส้นประจนสุดโดยไม่หลุดเส้น');
      const W = 320, Hh = 200, box = el('div', 'hg-op'); stage.append(box);
      const P = []; for (let i = 0; i <= 40; i++) { const t = i / 40; P.push([20 + t * (W - 40), Hh / 2 + Math.sin(t * Math.PI * (1 + L * 0.5)) * (40 + L * 6)]); }
      const svg = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" aria-hidden="true"><path class="hg-path" d="M' + P.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + '"/><path class="hg-cut" d=""/><circle class="hg-startp" cx="' + P[0][0] + '" cy="' + P[0][1] + '" r="10"/><circle class="hg-endp" cx="' + P[40][0] + '" cy="' + P[40][1] + '" r="8"/></svg>';
      box.innerHTML = svg; const s = box.querySelector('svg'), cut = box.querySelector('.hg-cut');
      const tol = 30 - L * 3; let on = false, idx = 0, last = 0, trail = [];
      const loc = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * Hh / r.height]; };
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      s.addEventListener('pointerdown', e => { const p = loc(e); if (dist(p, P[idx]) < tol + 8) { on = true; s.setPointerCapture(e.pointerId); } else miss(T('Start from the red dot', 'เริ่มที่จุดแดง')); });
      s.addEventListener('pointermove', e => {
        if (!on) return; const p = loc(e);
        let best = 1e9; for (let j = Math.max(0, idx - 2); j <= Math.min(40, idx + 4); j++) best = Math.min(best, dist(p, P[j]));
        if (best > tol) { if (Date.now() - last > 700) { last = Date.now(); miss(T('Off the incision line', 'หลุดเส้นผ่าตัด')); } return; }
        while (idx < 40 && dist(p, P[idx + 1]) < tol) { idx++; trail.push(P[idx]); }
        cut.setAttribute('d', 'M' + [P[0], ...trail].map(q => q.join(' ')).join(' L'));
        if (idx >= 40) { on = false; foot.textContent = T('Clean incision.', 'ผ่าเรียบร้อย'); setTimeout(next, 500); }
      });
      s.addEventListener('pointerup', () => { if (on && idx < 40) { on = false; foot.textContent = T('Keep going from where you stopped.', 'ลากต่อจากจุดที่หยุด'); } });
    }
    /* 4. ointment: rub to cover the wound, then wrap */
    function ointment() {
      help.textContent = T('Rub ointment over the whole red area.', 'ถูยาให้ทั่วบริเวณสีแดง');
      const cols = 6 + L, rows = 4 + Math.ceil(L / 2), box = el('div', 'hg-rub'); box.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
      const cells = []; for (let i = 0; i < cols * rows; i++) { const c = el('span'); cells.push(c); box.append(c); }
      const meter = el('div', 'hg-meter'); const fill = el('i'); meter.append(fill); stage.append(box, meter);
      let done = 0, rubbing = false, fin = false;
      const hit = e => { const t = document.elementFromPoint(e.clientX, e.clientY); if (t && t.parentElement === box && !t.classList.contains('on')) { t.classList.add('on'); done++; fill.style.width = Math.round(100 * done / cells.length) + '%'; if (!fin && done / cells.length >= 0.85) { fin = true; setTimeout(wraps, 400); } } };
      box.addEventListener('pointerdown', e => { rubbing = true; box.setPointerCapture(e.pointerId); hit(e); });
      box.addEventListener('pointermove', e => rubbing && hit(e));
      box.addEventListener('pointerup', () => rubbing = false);
    }
    /* 5. bandage: tap the wraps from top to bottom */
    function wraps() {
      stage.replaceChildren(); help.textContent = T('Wrap the bandage: tap each band from top to bottom.', 'พันผ้า: แตะแถบผ้าจากบนลงล่างตามลำดับ');
      const n = 3 + L, box = el('div', 'hg-limb'); let at = 0; const order = shuffle([...Array(n).keys()]);
      const bands = [];
      for (let i = 0; i < n; i++) { const b = el('button', 'hg-band'); b.type = 'button'; b.setAttribute('aria-label', T('Band ', 'แถบ ') + (i + 1)); b.style.order = order[i]; b.dataset.i = i; bands.push(b); box.append(b); }
      // visual order top→bottom uses CSS order; the correct sequence is by visual order
      const seq = bands.slice().sort((a, b) => a.style.order - b.style.order);
      seq.forEach(b => b.onclick = () => { if (b !== seq[at]) return miss(T('Wrong layer', 'พันผิดชั้น')); b.classList.add('is-done'); b.disabled = true; at++; if (at === n) setTimeout(next, 450); });
      stage.append(box);
    }
    /* 6. medicine: choose the right medicine for each complaint */
    function medicine() {
      if (window.custiaMeds14) { help.textContent = ''; window.custiaMeds14.mount(stage, { conditions: call.conditions || {}, painLevel: L, onHelp: t => { help.textContent = t; }, onMistake: why => miss(why), onDone: () => next() }); return; }
      const list = Object.entries(call.conditions || {}); if (!list.length) list.push(['', 'pain']);
      let k = 0;
      const ask = () => {
        stage.replaceChildren();
        const [part, cond] = list[k]; const right = RIGHT[cond] || 'painkiller';
        const api = window.custiaHealth14 || {};
        help.textContent = T('Pick the correct medicine for: ', 'เลือกยาที่ถูกสำหรับ: ') + (part ? (api.partName?.(part) || part) + ' · ' : '') + (api.condName?.(cond) || cond);
        const opts4 = shuffle([MEDS.find(m => m[0] === right), ...shuffle(MEDS.filter(m => m[0] !== right)).slice(0, Math.min(5, 2 + L))]);
        const grid = el('div', 'hg-meds');
        for (const m of opts4) { const b = el('button', 'hg-med', T(m[1], m[2])); b.type = 'button'; b.onclick = () => { if (m[0] !== right) { b.disabled = true; return miss(T('Wrong medicine', 'ให้ยาผิด')); } b.classList.add('is-done'); k++; setTimeout(() => k < list.length ? ask() : next(), 400); }; grid.append(b); }
        stage.append(grid);
      };
      ask();
    }
    function finish() {
      const sug = Math.max(1, Math.min(100, 100 - Math.round(blood / 2) - mistakes));
      ttl.textContent = T('Treatment complete', 'รักษาเสร็จแล้ว'); step.textContent = ''; help.textContent = '';
      stage.replaceChildren(el('p', 'hg-done', T('Mistakes: ', 'พลาด: ') + mistakes + ' · ' + T('Blood loss: ', 'เสียเลือด: ') + blood + '%'), el('p', 'hg-done2', T('Suggested health after treatment: ', 'สุขภาพที่แนะนำหลังรักษา: ') + sug + '%'));
      const ok = el('button', 'hg-ok', T('USE THIS RESULT', 'ใช้ผลนี้')); ok.type = 'button'; ok.onclick = () => { opts.onDone?.({ mistakes, blood, health: sug }); d.close(); };
      stage.append(ok);
    }
    d.showModal(); run();
  }
  window.custiaHealthGames = { start, plan };
})();
