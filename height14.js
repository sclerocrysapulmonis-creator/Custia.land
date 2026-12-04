/* CUSTIA Stage 14.41 — Height Comparison (rebuild)
   Every character that has a full-body image AND a height stands on one floor, scaled so the figure
   (transparent / plain-background margins trimmed automatically) is exactly as tall as its height in cm.
   Replaces the old ui0937 dialog: the #height0937 button now opens this one. */
(function () {
  if (window.custiaHeight14) return;
  const H = document.documentElement, T = (en, th, ko) => (H.lang === 'th' ? th : H.lang === 'ko' && ko ? ko : en);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const trims = new Map(); // key -> {t,b,l,r,w,h} in natural px
  let state = { filter: 'all', sort: 'height', zoom: 1, silhouettes: false };

  const recs = () => (window.custiaAllRecords || (typeof records !== 'undefined' ? records : []) || []);
  const cm = r => { const v = parseFloat(String(r.Height ?? r.onlineRow?.height ?? '').replace(',', '.')); return Number.isFinite(v) && v > 0 && v < 500 ? v : 0; };
  const kindOf = r => {
    const t = String(r.registryType || r.onlineRow?.registry_type || 'prisoner').toLowerCase();
    if (r.onlineRow?.the_seven) return 'seven';
    return t === 'prisoner' ? 'prisoner' : 'personnel';
  };
  const keyOf = r => r.onlineRow?.fullbody || r.uid || r.body;
  const label = r => (r.alias || r.name || 'Unknown');
  const dead = r => r.onlineRow?.life_status === 'dead';

  /* find the visible figure inside the image (alpha, else background colour sampled from the corners) */
  function trim(r) {
    const k = keyOf(r); if (trims.has(k)) return Promise.resolve(trims.get(k));
    return new Promise(res => {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
      im.onload = () => {
        const w = im.naturalWidth, h = im.naturalHeight; let box = { t: 0, b: h, l: 0, r: w, w, h };
        try {
          const s = Math.min(1, 1000 / h), cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(h * s));
          const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(im, 0, 0, cw, ch); const img = g.getImageData(0, 0, cw, ch), d = img.data;
          let alpha = false; for (let i = 3; i < d.length; i += 16) if (d[i] < 250) { alpha = true; break; }
          if (!alpha) {
            // plain background (e.g. white JPG): flood-fill from the edges and make it transparent
            const at = (x, y) => (y * cw + x) * 4;
            const cs = [at(0, 0), at(cw - 1, 0), at(0, ch - 1), at(cw - 1, ch - 1)];
            const bg = [0, 1, 2].map(k => cs.reduce((a, i) => a + d[i + k], 0) / 4);
            const near = i => Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) < 60;
            const seen = new Uint8Array(cw * ch), st = [];
            const push = (x, y) => { const q = y * cw + x; if (!seen[q] && near(q * 4)) { seen[q] = 1; st.push(q); } };
            for (let x = 0; x < cw; x++) { push(x, 0); push(x, ch - 1); } for (let y = 0; y < ch; y++) { push(0, y); push(cw - 1, y); }
            while (st.length) { const q = st.pop(), x = q % cw, y = (q / cw) | 0; d[q * 4 + 3] = 0; if (x > 0) push(x - 1, y); if (x < cw - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < ch - 1) push(x, y + 1); }
            g.putImageData(img, 0, 0); box.src = c.toDataURL('image/png');
          }
          let t = -1, b = -1, l = cw, rr = -1;
          for (let y = 0; y < ch; y++) { let any = false; for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 24) { any = true; if (x < l) l = x; if (x > rr) rr = x; } if (any) { if (t < 0) t = y; b = y; } }
          if (t >= 0 && b - t > ch * 0.2) box = { ...box, t: t / s, b: (b + 1) / s, l: l / s, r: (rr + 1) / s };
        } catch (e) { /* CORS-tainted: use the whole image */ }
        trims.set(k, box); res(box);
      };
      im.onerror = () => { trims.set(k, null); res(null); };
      im.src = r.body;
    });
  }

  function open() {
    document.querySelector('.h14x-dlg')?.remove();
    const d = el('dialog', 'h14x-dlg'); d.setAttribute('aria-label', T('Height comparison', 'เปรียบเทียบส่วนสูง', '키 비교'));
    const head = el('div', 'h14x-head');
    const ttl = el('div', 'h14x-ttl'); ttl.append(el('small', '', 'CUSTIA · RECORDS'), el('h2', '', T('HEIGHT COMPARISON', 'เปรียบเทียบส่วนสูง', '키 비교')));
    const x = el('button', 'h14x-x', '×'); x.type = 'button'; x.setAttribute('aria-label', T('Close', 'ปิด', '닫기')); x.onclick = () => d.close();
    head.append(ttl, x);
    const bar = el('div', 'h14x-bar');
    const chip = (grp, val, txt) => { const b = el('button', 'h14x-chip', txt); b.type = 'button'; b.setAttribute('aria-pressed', String(state[grp] === val)); b.onclick = () => { state[grp] = val; draw(); }; return b; };
    const zoom = el('input', 'h14x-zoom'); zoom.type = 'range'; zoom.min = '0.6'; zoom.max = '2.5'; zoom.step = '0.05'; zoom.value = String(state.zoom); zoom.setAttribute('aria-label', 'Zoom');
    zoom.oninput = () => { state.zoom = +zoom.value; layout(); };
    const sil = el('label', 'h14x-sil'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = state.silhouettes; cb.onchange = () => { state.silhouettes = cb.checked; draw(); }; sil.append(cb, el('span', '', T('Show characters without full-body', 'แสดงตัวละครที่ไม่มีภาพเต็มตัว', '전신 이미지 없는 캐릭터 표시')));
    const stage = el('div', 'h14x-stage'); const scroll = el('div', 'h14x-scroll'); const canvas = el('div', 'h14x-canvas'); const ruler = el('div', 'h14x-ruler'); const floor = el('div', 'h14x-floor'); const row = el('div', 'h14x-row');
    canvas.append(ruler, floor, row); scroll.append(canvas); stage.append(scroll);
    const info = el('p', 'h14x-info');
    d.append(head, bar, stage, info); document.body.append(d);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.showModal();

    let items = [], px = 1, maxCm = 200;
    function draw() {
      bar.replaceChildren(
        chip('filter', 'all', T('ALL', 'ทั้งหมด', '전체')), chip('filter', 'prisoner', T('PRISONERS', 'นักโทษ', '수감자')), chip('filter', 'personnel', T('PERSONNEL', 'บุคลากร', '직원')), chip('filter', 'seven', 'THE SEVEN'),
        el('span', 'h14x-sep'), chip('sort', 'height', T('BY HEIGHT', 'เรียงตามส่วนสูง', '키 순')), chip('sort', 'number', T('BY NUMBER', 'เรียงตามหมายเลข', '번호 순')),
        el('span', 'h14x-sep'), zoom, sil);
      let list = recs().filter(r => cm(r) && (r.body || state.silhouettes));
      if (state.filter !== 'all') list = list.filter(r => kindOf(r) === state.filter);
      list.sort(state.sort === 'height' ? (a, b) => cm(a) - cm(b) : (a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));
      maxCm = Math.max(200, ...list.map(r => Math.ceil((cm(r) + 10) / 20) * 20));
      row.replaceChildren(); items = [];
      for (const r of list) {
        const fig = el('button', 'h14x-fig' + (dead(r) ? ' is-dead' : '')); fig.type = 'button'; fig.dataset.kind = kindOf(r);
        const body = el('div', 'h14x-body'); const head = el('i', 'h14x-headline');
        const tag = el('div', 'h14x-tag'); tag.append(el('b', '', label(r)), el('small', '', (r.id ? '#' + r.id + ' · ' : '') + cm(r) + ' cm'));
        fig.append(head, body, tag);
        fig.onclick = () => { d.close(); try { current = r; renderRecord(); window.openCustiaProfile?.(); } catch (e) {} };
        const it = { r, fig, body, img: null, box: null }; items.push(it); row.append(fig);
        if (r.body) {
          const im = new Image(); im.alt = label(r); im.decoding = 'async'; im.draggable = false; im.className = 'h14x-img'; im.src = r.body; it.img = im; body.append(im);
          trim(r).then(box => { if (box === null) { im.remove(); it.img = null; body.append(silhouette()); } else { it.box = box; if (box.src) im.src = box.src; } place(it); });
        } else body.append(silhouette());
      }
      info.textContent = list.length ? T(list.length + ' characters · figures are scaled to their recorded height (empty image margins are trimmed).', 'ตัวละคร ' + list.length + ' ตัว · ภาพถูกปรับให้สูงตรงตามส่วนสูงที่บันทึกไว้ (ตัดขอบว่างของภาพอัตโนมัติ)', list.length + '명 · 기록된 키에 맞춰 이미지 크기를 조정합니다')
        : T('No characters with both a full-body image and a height yet.', 'ยังไม่มีตัวละครที่มีทั้งภาพเต็มตัวและส่วนสูง', '전신 이미지와 키가 모두 있는 캐릭터가 없습니다');
      layout();
    }
    function silhouette() { const s = el('div', 'h14x-ghost'); s.innerHTML = '<svg viewBox="0 0 140 350" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><use href="#person"/></svg>'; return s; }
    function place(it) {
      const hcm = cm(it.r), hp = hcm * px; it.fig.style.setProperty('--h', hp + 'px'); it.body.style.height = hp + 'px';
      if (it.img) {
        const b = it.box || { t: 0, b: it.img.naturalHeight || 1, l: 0, r: it.img.naturalWidth || 1, w: it.img.naturalWidth || 1, h: it.img.naturalHeight || 1 };
        const k = hp / (b.b - b.t); const iw = b.w * k, ih = b.h * k, fw = (b.r - b.l) * k;
        it.body.style.width = Math.max(36, fw) + 'px';
        Object.assign(it.img.style, { width: iw + 'px', height: ih + 'px', left: (-(b.l * k) + (Math.max(36, fw) - fw) / 2) + 'px', bottom: (-(b.h - b.b) * k) + 'px' });
      } else it.body.style.width = Math.max(30, hp * 0.4) + 'px';
    }
    function layout() {
      const avail = Math.max(260, stage.clientHeight - 70);
      px = (avail / maxCm) * state.zoom;
      ruler.replaceChildren(); row.style.height = (maxCm * px) + 'px';
      const H2 = maxCm * px + 64 + 36; canvas.style.height = Math.max(stage.clientHeight, H2) + 'px';
      requestAnimationFrame(() => { canvas.style.width = Math.max(scroll.clientWidth, row.scrollWidth) + 'px'; scroll.scrollTop = scroll.scrollHeight; });
      for (let c = 0; c <= maxCm; c += 10) {
        const ln = el('div', 'h14x-line' + (c % 50 === 0 ? ' is-major' : '')); ln.style.bottom = (64 + c * px) + 'px';
        if (c % 20 === 0 || state.zoom > 1.4) ln.append(el('span', '', c + ' cm'));
        ruler.append(ln);
      }
      items.forEach(place);
    }
    addEventListener('resize', layout, { passive: true });
    d.addEventListener('close', () => removeEventListener('resize', layout));
    draw();
  }

  // take over the existing button (capture phase so the old dialog never opens)
  const isHeightBtn = b => b && (b.matches('#height0937, .height14-open, [id^="height"]') || /height comparison|เปรียบเทียบส่วนสูง|키 비교/i.test(b.textContent || ''));
  const grab = e => {
    const b = e.target.closest && e.target.closest('button, a, [role=button]');
    if (!b || b.closest('.h14x-dlg') || !isHeightBtn(b)) return; e.preventDefault(); e.stopImmediatePropagation(); open();
  };
  window.addEventListener('click', grab, true);
  // safety net: if any old height dialog still opens, close it and show the new one
  const killOld = () => document.querySelectorAll('dialog.height0937[open], dialog[class*="height"]:not(.h14x-dlg)[open]').forEach(d => { try { d.close(); } catch (e) { d.removeAttribute('open'); } if (!document.querySelector('.h14x-dlg')) open(); });
  new MutationObserver(killOld).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'], childList: true });
  window.__custiaHeight14 = 'v2';
  window.custiaHeight14 = { open };
})();
