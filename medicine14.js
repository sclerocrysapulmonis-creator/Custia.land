/* CUSTIA Stage 14.17 — Medicine sorting minigame (for every condition).
   Read the prescription → open one bottle at a time (tap the cap) → drag pills onto the tray (max 3 of the same kind)
   → prepare a glass of water (warm or cold, fill to the marked band) → GIVE MEDICINE.
   Wrong / missing pills or a bad water level on submit = mistakes (onMistake). */
(function () {
  const H = document.documentElement;
  const T = (en, th) => (H.lang === 'th' ? th : (window.custiaKoT?window.custiaKoT(en):en));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* id, EN name, TH use, shape, colour A, colour B, label colour */
  const MEDS = [
    ['paracetamol', 'Paracetamol', 'แก้ปวด / ลดไข้', 'capsule', '#E7B416', '#F4F1EA', '#B58A00'],
    ['ibuprofen', 'Ibuprofen', 'แก้ปวด / แก้อักเสบ', 'capsule', '#C8102E', '#F4F1EA', '#9E0B22'],
    ['diclofenac', 'Diclofenac', 'ปวดข้อ / อักเสบ', 'capsule', '#E06A1B', '#F4F1EA', '#B54F0C'],
    ['naproxen', 'Naproxen', 'ปวดหลัง / ปวดกล้ามเนื้อ', 'capsule', '#1F5FBF', '#F4F1EA', '#164A96'],
    ['codeine', 'Codeine', 'ปวดมาก / แก้ไอ', 'capsule', '#6B2FA3', '#F4F1EA', '#52227F'],
    ['tramadol', 'Tramadol', 'ปวดรุนแรง / ปวดเส้นประสาท', 'capsule', '#1E8E4E', '#F4F1EA', '#156B3A'],
    ['amoxicillin', 'Amoxicillin', 'ยาฆ่าเชื้อ', 'capsule', '#7A0D0D', '#1A1A1A', '#7A0D0D'],
    ['prednisolone', 'Prednisolone', 'ยาแก้อักเสบ', 'round', '#F6F3EE', '#E8E2D8', '#6A6A6A'],
    ['cetirizine', 'Cetirizine', 'แก้แพ้ / แก้คัน', 'oval', '#B9A7E6', '#9C86D6', '#6B55B0'],
    ['dextro', 'Cough tablets', 'ยาแก้ไอ', 'lozenge', '#2BB3A8', '#1E8E86', '#167A73'],
    ['albendazole', 'Albendazole', 'ยาถ่ายพยาธิ', 'round', '#F29BB0', '#E07894', '#B84F6C'],
    ['senna', 'Senna', 'ยาระบาย / ยาถ่าย', 'round', '#7A5230', '#5E3E22', '#5E3E22'],
    ['melatonin', 'Sleeping pills', 'ยานอนหลับ', 'round', '#26336B', '#1A2550', '#26336B'],
    ['vitc', 'Vitamin C', 'วิตามินซี', 'oval', '#F2A51A', '#E3C21E', '#C77A00'],
    ['aspirin', 'Aspirin', 'แก้ปวด / ลดไข้', 'round', '#FFFFFF', '#E6E6E6', '#2E7D32'],
    ['celecoxib', 'Celecoxib', 'ปวดข้อ / อักเสบเฉียบพลัน', 'capsule', '#4B2A84', '#F4F1EA', '#3A2068'],
    ['mefenamic', 'Mefenamic acid', 'ปวดประจำเดือน / ปวดฟัน', 'capsule', '#2C5DA8', '#F2D23C', '#24508F'],
    ['orphenadrine', 'Muscle relaxant', 'คลายกล้ามเนื้อ', 'oval', '#E8A3C7', '#D682AE', '#B05C8A'],
    ['diazepam', 'Diazepam', 'คลายเครียด / คลายกล้ามเนื้อ', 'round', '#F7E37A', '#E9CF4A', '#9C8A12'],
    ['loratadine', 'Loratadine', 'แก้แพ้ ไม่ง่วง', 'round', '#EDEDED', '#D5D5D5', '#5A7CA6'],
    ['cpm', 'Chlorpheniramine', 'แก้แพ้ / น้ำมูก (ง่วง)', 'round', '#F5D21E', '#E0BC00', '#A88C00'],
    ['bromhexine', 'Bromhexine', 'ละลายเสมหะ', 'oval', '#BFE3F2', '#93CDE6', '#3C8DB3'],
    ['omeprazole', 'Omeprazole', 'ลดกรด / ปวดท้อง', 'capsule', '#B33A6B', '#E9A3C0', '#8E2A54'],
    ['antacid', 'Antacid', 'ยาลดกรด / ท้องอืด', 'round', '#BFE8C8', '#9CD9AB', '#3D9A57'],
    ['loperamide', 'Loperamide', 'แก้ท้องเสีย', 'capsule', '#3A3A3A', '#7A7A7A', '#2E2E2E'],
    ['ors', 'ORS salts', 'เกลือแร่ / ท้องเสีย', 'lozenge', '#FF9E3D', '#F07A12', '#D96400'],
    ['domperidone', 'Domperidone', 'แก้คลื่นไส้ / อาเจียน', 'round', '#FFFFFF', '#E4E4E4', '#6D4C9C'],
    ['metronidazole', 'Metronidazole', 'ยาฆ่าเชื้อ (ลำไส้)', 'oval', '#F3F0E6', '#DCD6C6', '#7A6A3A'],
    ['iron', 'Iron (Ferrous)', 'บำรุงเลือด', 'round', '#8B1E2D', '#6A1220', '#6A1220'],
    ['vitb', 'Vitamin B complex', 'วิตามินบีรวม', 'round', '#B5342B', '#8F2219', '#8F2219'],
    ['calcium', 'Calcium + D', 'บำรุงกระดูก', 'oval', '#F7F5EF', '#E3DFD3', '#4C8FBF'],
    ['zinc', 'Zinc', 'ซิงค์ / ภูมิคุ้มกัน', 'round', '#9BA3AD', '#7D8690', '#596270']
  ];
  const M = id => MEDS.find(m => m[0] === id);
  /* prescription from conditions + pain level */
  function prescribe(conds, L) {
    const rx = {}; const add = (id, n) => { rx[id] = Math.min(3, (rx[id] || 0) + n); };
    const vals = Object.values(conds || {}); if (!vals.length) vals.push('pain');
    for (const v of vals) {
      if (v === 'pain') L <= 2 ? add('paracetamol', L) : L === 3 ? add('naproxen', 1) : add('tramadol', 1);
      else if (v === 'fracture') { L >= 4 ? add('tramadol', 2) : add('codeine', 1); add('calcium', 1); }
      else if (v === 'bruise') add('ibuprofen', L >= 3 ? 2 : 1);
      else if (v === 'bleeding') { add('amoxicillin', L >= 4 ? 3 : L >= 2 ? 2 : 1); add('paracetamol', 1); if (L >= 4) add('iron', 1); }
      else if (v === 'burning') { add('paracetamol', 1); add('amoxicillin', 1); }
      else if (v === 'itch') add('cetirizine', L >= 3 ? 2 : 1);
      else if (v === 'cough') add('dextro', L >= 3 ? 2 : 1);
      else if (v === 'worms') add('albendazole', 1);
      else if (v === 'constipation') add('senna', L >= 3 ? 2 : 1);
      else if (v === 'insomnia') add('melatonin', 1);
      else if (v === 'inflammation') add('prednisolone', L >= 3 ? 2 : 1);
      else if (v === 'cold') { add('vitc', 2); add('paracetamol', 1); }
      else if (v === 'burn') { add('paracetamol', L >= 3 ? 2 : 1); add('amoxicillin', 1); }
      else if (v === 'cardiac') add('aspirin', 1);
      else if (v === 'gunshot') { add('amoxicillin', 2); add(L >= 3 ? 'tramadol' : 'codeine', 1); if (L >= 4) add('iron', 1); }
      else if (v === 'stab') { add('amoxicillin', 2); add('paracetamol', 1); }
      else if (v === 'dislocation') add(L >= 3 ? 'diclofenac' : 'ibuprofen', 1);
      else if (v === 'fever') add(L >= 3 ? 'aspirin' : 'paracetamol', L >= 4 ? 2 : 1);
      else if (v === 'muscle') { add('orphenadrine', 1); add(L >= 3 ? 'ibuprofen' : 'paracetamol', 1); }
      else if (v === 'joint') add(L >= 4 ? 'celecoxib' : 'diclofenac', 1);
      else if (v === 'cramps') add('mefenamic', L >= 3 ? 2 : 1);
      else if (v === 'anxiety') add('diazepam', 1);
      else if (v === 'allergy') add(L >= 3 ? 'cpm' : 'loratadine', 1);
      else if (v === 'phlegm') { add('bromhexine', L >= 3 ? 2 : 1); add('dextro', 1); }
      else if (v === 'stomach') { add('omeprazole', 1); add('antacid', L >= 3 ? 2 : 1); }
      else if (v === 'diarrhea') { add('ors', 2); add('loperamide', L >= 3 ? 2 : 1); if (L >= 4) add('metronidazole', 1); }
      else if (v === 'nausea') add('domperidone', L >= 3 ? 2 : 1);
      else if (v === 'anemia') { add('iron', 1); add('vitb', 1); }
      else if (v === 'weak') { add('vitb', 1); add('zinc', 1); add('vitc', 1); }
    }
    return rx;
  }
  /* pill art */
  function pillSVG(m, cls) {
    const [, , , shape, a, b] = m; const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 60 30'); s.setAttribute('class', cls || 'm14-pill'); s.setAttribute('aria-hidden', 'true');
    let h = '';
    if (shape === 'capsule') h = `<rect x="2" y="4" width="56" height="22" rx="11" fill="${b}"/><path d="M13 4h17v22H13A11 11 0 0 1 13 4z" fill="${a}"/><rect x="6" y="8" width="44" height="4" rx="2" fill="#fff" opacity=".45"/>`;
    else if (shape === 'oval') h = `<ellipse cx="30" cy="15" rx="26" ry="11" fill="${a}"/><ellipse cx="30" cy="15" rx="26" ry="11" fill="${b}" opacity=".35" transform="translate(0 2)"/><path d="M12 12q18-7 36 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>`;
    else if (shape === 'lozenge') h = `<rect x="8" y="3" width="44" height="24" rx="8" fill="${a}"/><rect x="8" y="15" width="44" height="12" rx="6" fill="${b}" opacity=".5"/><path d="M15 8h30" stroke="#fff" stroke-width="2.5" opacity=".5"/>`;
    else h = `<circle cx="30" cy="15" r="13" fill="${a}"/><path d="M17 15h26" stroke="${b}" stroke-width="2"/><path d="M22 7q8-4 16 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>`;
    s.innerHTML = h; return s;
  }
  /* sound */
  let ac = null; const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  function tone(f, d, type, v, at, f2) { const a = ctx(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
  function noise(d, f1, f2, v, q, at) { const a = ctx(); if (!a) return null; const t = a.currentTime + (at || 0), n = Math.floor(a.sampleRate * d), bf = a.createBuffer(1, n, a.sampleRate), x = bf.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = bf; const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d); const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(a.destination); s.start(t); s.stop(t + d); return s; }
  const SND = {
    open: () => { noise(.09, 2500, 1200, .1, 1.5); tone(900, .05, 'triangle', .1, .06); tone(1400, .06, 'triangle', .08, .1); },
    close: () => { tone(700, .05, 'triangle', .1); noise(.06, 1800, 900, .06, 2, .02); },
    rattle: () => { for (let i = 0; i < 4; i++) tone(2400 + Math.random() * 1200, .03, 'square', .03, i * .04); },
    drop: () => { tone(1800, .04, 'triangle', .08); tone(1200, .05, 'triangle', .06, .05); },
    back: () => tone(600, .06, 'sine', .07),
    pour: () => noise(.5, 600, 900, .07, .8),
    miss: () => { tone(140, .2, 'square', .08); tone(110, .25, 'square', .06, .08); },
    done: () => { tone(660, .12, 'sine', .12); tone(880, .14, 'sine', .12, .12); tone(1320, .22, 'sine', .1, .26); }
  };

  function mount(host, opts) {
    const base = opts.assetBase || '', L = Math.max(1, Math.min(5, opts.painLevel || 1));
    const rx = opts.prescription || prescribe(opts.conditions, L);
    const miss = why => { SND.miss(); root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit'); opts.onMistake?.(why); };
    const say = t => { helpEl.textContent = t; opts.onHelp?.(t); };
    const root = el('div', 'm14'); root.setAttribute('data-no-translate', ''); root.style.setProperty('--m14-bg', `url("${base}m14-bg.jpg")`);
    const helpEl = el('p', 'm14-help'); helpEl.setAttribute('role', 'status');
    /* prescription card */
    const card = el('div', 'm14-rx'); const rxh = el('p', 'm14-rxh'); rxh.append(el('b', '', '℞ ' + T('PRESCRIPTION', 'ใบสั่งยา')), el('small', '', T('Give exactly this', 'จัดให้ครบและตรงตามนี้')));
    const rxl = el('ul', 'm14-rxl');
    for (const [id, n] of Object.entries(rx)) { const m = M(id); const li = el('li'); li.append(pillSVG(m, 'm14-rxpill'), el('span', '', m[1]), el('b', '', '× ' + n)); rxl.append(li); }
    card.append(rxh, rxl);
    /* shelf: needed meds + decoys, no more than ~9 bottles */
    const need = Object.keys(rx), PK = ['paracetamol', 'ibuprofen', 'diclofenac', 'naproxen', 'codeine', 'tramadol', 'aspirin', 'celecoxib', 'mefenamic'];
    const look = shuffle(PK.filter(id => !need.includes(id))).slice(0, 2 + (L >= 4 ? 1 : 0));
    const decoys = [...look, ...shuffle(MEDS.map(m => m[0]).filter(id => !need.includes(id) && !look.includes(id)))].slice(0, Math.max(5, Math.min(12 - need.length, 5 + L)));
    // painkiller look-alikes are always tempting decoys
    const ids = shuffle([...need, ...decoys]);
    const shelf = el('div', 'm14-shelf');
    let openB = null;
    const bottles = ids.map(id => {
      const m = M(id); const b = el('div', 'm14-bottle'); b.dataset.id = id; b.style.setProperty('--lab', m[6]);
      const cap = el('button', 'm14-cap'); cap.type = 'button'; cap.setAttribute('aria-label', T('Open ', 'เปิดฝา ') + m[1]);
      const body = el('div', 'm14-body'); const lab = el('div', 'm14-label'); lab.append(el('b', '', m[1]), el('small', '', T(m[2], m[2])));
      const mouth = el('div', 'm14-mouth'); for (let i = 0; i < 5; i++) { const p = pillSVG(m, 'm14-pill'); p.dataset.id = id; p.style.setProperty('--r', (Math.random() * 60 - 30) + 'deg'); p.style.setProperty('--x', (i * 18 - 36) + '%'); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', T('Pill: ', 'เม็ดยา: ') + m[1]); mouth.append(p); }
      body.append(mouth, lab); b.append(cap, body);
      cap.onclick = () => { ctx(); if (openB === b) { b.classList.remove('is-open'); openB = null; SND.close(); cap.setAttribute('aria-label', T('Open ', 'เปิดฝา ') + m[1]); return; } if (openB) { openB.classList.remove('is-open'); SND.close(); } b.classList.add('is-open'); openB = b; SND.open(); setTimeout(SND.rattle, 120); cap.setAttribute('aria-label', T('Close ', 'ปิดฝา ') + m[1]); say(T('Drag a pill onto the tray (or click a pill).', 'ลากเม็ดยาไปวางบนถาด (หรือคลิกที่เม็ดยา)')); };
      shelf.append(b); return b;
    });
    /* tray */
    const trayWrap = el('div', 'm14-traywrap'); const trayK = el('p', 'm14-trayk', T('drag medicine here', 'ลากยามาวางที่นี่')); const tray = el('div', 'm14-tray'); tray.style.backgroundImage = `url("${base}m14-tray.jpg")`;
    trayWrap.append(trayK, tray);
    const inTray = {};
    const countIn = id => inTray[id] || 0;
    const putPill = (id, x, y) => {
      if (countIn(id) >= 3) { say(T('Max 3 pills of the same medicine.', 'หยิบยาชนิดเดียวกันได้สูงสุด 3 เม็ด')); SND.back(); return false; }
      inTray[id] = countIn(id) + 1; const r = tray.getBoundingClientRect();
      const p = pillSVG(M(id), 'm14-tpill'); p.dataset.id = id;
      const px = Math.max(8, Math.min(92, ((x - r.left) / r.width) * 100)), py = Math.max(12, Math.min(88, ((y - r.top) / r.height) * 100));
      p.style.left = px + '%'; p.style.top = py + '%'; p.style.setProperty('--r', (Math.random() * 80 - 40) + 'deg');
      p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('aria-label', T('Remove ', 'เอาออก ') + M(id)[1]);
      const rm = () => { p.remove(); inTray[id]--; SND.back(); }; p.addEventListener('click', rm); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') rm(); });
      tray.append(p); SND.drop(); return true;
    };
    /* drag pills — the ghost lives inside the modal <dialog> (top layer), otherwise it is hidden behind it on desktop */
    let ghost = null, gid = null, sx = 0, sy = 0, dragged = false, scrollRaf = 0, lastY = 0;
    const layer = () => root.closest('dialog') || document.body;
    const scroller = () => { let n = root; while (n && n !== document.body) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n; n = n.parentElement; } return document.scrollingElement; };
    const place = (x, y) => { if (!ghost) return; const L = layer(); let ox = 0, oy = 0; if (L !== document.body && getComputedStyle(L).transform !== 'none') { const r = L.getBoundingClientRect(); ox = r.left; oy = r.top; } ghost.style.left = (x - ox) + 'px'; ghost.style.top = (y - oy) + 'px'; };
    const autoScroll = () => { if (!ghost) return; const sc = scroller(); const top = sc === document.scrollingElement ? 0 : sc.getBoundingClientRect().top, bot = sc === document.scrollingElement ? innerHeight : sc.getBoundingClientRect().bottom; const edge = 70; let v = 0; if (lastY > bot - edge) v = Math.min(18, (lastY - (bot - edge)) / 3); else if (lastY < top + edge) v = -Math.min(18, ((top + edge) - lastY) / 3); if (v) sc.scrollTop += v; scrollRaf = requestAnimationFrame(autoScroll); };
    const addRandom = id => { const r = tray.getBoundingClientRect(); return putPill(id, r.left + r.width * (0.2 + Math.random() * 0.6), r.top + r.height * (0.3 + Math.random() * 0.4)); };
    shelf.addEventListener('dragstart', e => e.preventDefault());
    shelf.addEventListener('pointerdown', e => {
      const p = e.target.closest('.m14-pill'); if (!p) return; const b = p.closest('.m14-bottle'); if (!b.classList.contains('is-open')) return;
      e.preventDefault(); ctx(); gid = p.dataset.id; sx = e.clientX; sy = e.clientY; lastY = e.clientY; dragged = false;
      ghost = pillSVG(M(gid), 'm14-ghost'); layer().append(ghost); place(e.clientX, e.clientY);
      try { root.setPointerCapture(e.pointerId); } catch (_) {}
      cancelAnimationFrame(scrollRaf); scrollRaf = requestAnimationFrame(autoScroll);
    });
    const move = e => { if (!ghost) return; if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) dragged = true; lastY = e.clientY; place(e.clientX, e.clientY); };
    root.addEventListener('pointermove', move);
    const end = e => {
      if (!ghost) return; ghost.remove(); ghost = null; cancelAnimationFrame(scrollRaf); const r = tray.getBoundingClientRect();
      if (e.type !== 'pointercancel') {
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) putPill(gid, e.clientX, e.clientY);
        else if (!dragged) addRandom(gid); // a simple click/tap on a pill also puts it on the tray
      }
      gid = null;
    };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    // keyboard fallback
    shelf.addEventListener('keydown', e => { const p = e.target.closest?.('.m14-pill'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); addRandom(p.dataset.id); } });
    /* water */
    const water = el('div', 'm14-water');
    const temps = el('div', 'm14-temps'); let temp = null;
    const mkT = (k, en, th) => { const b = el('button', 'm14-temp', T(en, th)); b.type = 'button'; b.dataset.t = k; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { temp = k; temps.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); glass.dataset.t = k; }; return b; };
    temps.append(mkT('warm', 'Warm water', 'น้ำอุ่น'), mkT('cold', 'Cold water', 'น้ำเย็น'));
    const glass = el('div', 'm14-glass'); const liquid = el('i', 'm14-liquid'); const band = el('span', 'm14-band'); const ice = el('span', 'm14-ice'); const steam = el('span', 'm14-steam');
    glass.append(band, liquid, ice, steam);
    const pour = el('button', 'm14-pour', T('HOLD TO POUR', 'กดค้างเพื่อเทน้ำ')); pour.type = 'button';
    const empty = el('button', 'm14-empty', T('Empty', 'เทออก')); empty.type = 'button';
    let level = 0, pouring = 0, pourSnd = 0; const LO = 55, HI = 80;
    const drawW = () => { liquid.style.height = level + '%'; glass.classList.toggle('is-ok', level >= LO && level <= HI); };
    const stop = () => { cancelAnimationFrame(pouring); pouring = 0; pour.classList.remove('is-on'); };
    const tick = () => { level = Math.min(100, level + 0.55 + L * 0.08); if (Date.now() - pourSnd > 450) { pourSnd = Date.now(); SND.pour(); } drawW(); if (level >= 100) { stop(); miss(T('The glass overflowed', 'น้ำล้นแก้ว')); level = 70; drawW(); return; } pouring = requestAnimationFrame(tick); };
    pour.addEventListener('pointerdown', e => { e.preventDefault(); ctx(); if (!temp) { say(T('Choose warm or cold water first.', 'เลือกน้ำอุ่นหรือน้ำเย็นก่อน')); return; } pour.classList.add('is-on'); pour.setPointerCapture?.(e.pointerId); pouring = requestAnimationFrame(tick); });
    pour.addEventListener('pointerup', stop); pour.addEventListener('pointercancel', stop); pour.addEventListener('pointerleave', stop);
    pour.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && temp) { level = Math.min(100, level + 6); SND.pour(); drawW(); } });
    empty.onclick = () => { level = 0; drawW(); };
    const wctl = el('div', 'm14-wctl'); wctl.append(temps, pour, empty);
    water.append(el('p', 'm14-k', T('WATER · fill between the lines', 'น้ำ · เทให้อยู่ระหว่างเส้น')), glass, wctl);
    /* submit */
    const give = el('button', 'm14-give', T('GIVE MEDICINE ✚', 'ให้ยา ✚')); give.type = 'button';
    const res = el('p', 'm14-res'); res.setAttribute('role', 'status');
    give.onclick = () => {
      ctx(); const errs = [];
      for (const [id, n] of Object.entries(rx)) { const c = countIn(id); if (c !== n) errs.push(M(id)[1] + ' ' + c + '/' + n); }
      for (const id of Object.keys(inTray)) if (!rx[id] && inTray[id] > 0) errs.push(T('Not prescribed: ', 'ไม่ได้สั่ง: ') + M(id)[1]);
      if (!temp || level < LO || level > HI) errs.push(T('Water not ready', 'น้ำยังไม่พร้อม'));
      if (errs.length) { errs.forEach(x => miss(x)); res.textContent = '✚ ' + errs.join(' · '); return; }
      SND.done(); res.textContent = T('Correct! Medicine given.', 'ถูกต้อง! ให้ยาเรียบร้อย'); root.classList.add('is-done'); give.disabled = true;
      setTimeout(() => opts.onDone?.(), 900);
    };
    const top = el('div', 'm14-top'); top.append(card, water);
    root.append(helpEl, top, shelf, trayWrap, give, res);
    host.replaceChildren(root); drawW();
    say(T('Read the prescription. Tap a cap to open a bottle (one at a time).', 'อ่านใบสั่งยา แล้วแตะฝาเพื่อเปิดกระปุก (เปิดได้ทีละกระปุก)'));
    return { root };
  }
  window.custiaMeds14 = { mount, prescribe, MEDS, SND };
})();
