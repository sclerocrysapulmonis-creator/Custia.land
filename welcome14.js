/* CUSTIA Stage 14.57 — first-visit notice (showcase / in development). Shown once per browser. */
(function () {
  const KEY = 'custia.welcome14.v1', FB = 'https://www.facebook.com/share/1CRYZ7quJp/';
  try { if (localStorage.getItem(KEY)) return; } catch { }
  const H = document.documentElement;
  const L = () => (H.lang === 'th' || (!H.lang && (localStorage.getItem('custia.language') || '') === 'th')) ? 0 : 1;
  const T = (th, en) => [th, en][L()];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; e.setAttribute('data-no-translate', ''); return e; };

  function open() {
    if (document.querySelector('.w14-dlg')) return;
    const d = el('dialog', 'w14-dlg'); d.setAttribute('aria-label', T('ประกาศสำคัญ', 'Important notice'));
    const box = el('div', 'w14-box');
    const top = el('div', 'w14-top'); top.append(el('small', '', 'CUSTIA · NOTICE'), el('h2', '', T('ยินดีต้อนรับสู่คัสเตีย', 'WELCOME TO CUSTIA')));
    const warn = el('p', 'w14-warn', T('เว็บไซต์ที่เห็นอยู่นี้ยังอยู่ในระหว่างการพัฒนา และเป็นเพียง Showcase เท่านั้น จึงไม่อนุญาตให้ล็อกอินในเว็บไซต์ หรือสร้างตัวละครใน Database ล่วงหน้า',
      'This website is still in development and is a showcase only. Please do not sign in or create characters in the Database in advance.'));
    const prog = el('div', 'w14-prog'); const bar = el('div', 'w14-bar'); const fill = el('i'); fill.style.width = '5%'; bar.append(fill);
    prog.append(el('span', '', T('เนื้อหาใน Doc ยังอยู่ระหว่างดำเนินการ', 'Doc content in progress')), el('b', '', '5%'), bar);
    const g = el('div', 'w14-guide'); g.append(el('h3', '', T('Guide เล็กน้อย', 'A small guide')),
      el('p', '', T('เว็บไซต์จะใช้งานได้หลังจากผ่านการวิ่งในวันจริง', 'The website can be used after the real run day.')),
      el('p', 'w14-sub', T('ระบบในเว็บไซต์', 'Website features')));
    const ul = el('ul', 'w14-list');
    [['✉', 'ส่งข้อความถึงผู้เล่นคนอื่น', 'Messages to other players'], ['📢', 'ประกาศ', 'Announcements'], ['🎯', 'ภารกิจ', 'Missions'], ['🗂', 'Database ฐานข้อมูล', 'Database'],
     ['🏆', 'Leaderboard กระดานจัดอันดับ', 'Leaderboard'], ['🔑', 'ล็อกอิน', 'Sign in'], ['🎮', 'เกม', 'Games']].forEach(([i, th, en]) => { const li = el('li'); li.append(el('span', 'w14-ic', i), el('span', '', T(th, en))); ul.append(li); });
    g.append(ul, el('p', 'w14-more', T('และอื่น ๆ ที่คุณสามารถสำรวจได้ · ในอนาคตจะมีเกมเพิ่มเข้ามาอีก 4 เกม', '…and more for you to explore · 4 more games are coming in the future.')));
    const qa = el('p', 'w14-qa', T('หากมีคำถาม กดที่ Q&A หรือ General Inquiries ทางเราจะส่งคำตอบไปที่อีเมลของท่าน หรือจะสอบถามในโพสต์ก็ได้เช่นกัน',
      'Questions? Press Q&A or General Inquiries — we will reply to your e-mail. You can also ask in the post.'));
    const reg = el('p', 'w14-reg', T('ช่วงนี้เปิดรับลงทะเบียน "ผู้เล่นเกม" ในหน้าเพจ เข้ามาอ่านรายละเอียดและลงทะเบียนได้เลย', 'Registration for “game players” is open now on our page — read the details and register there.'));
    const btns = el('div', 'w14-btns');
    const fb = el('a', 'w14-btn w14-ghost', T('ไปที่เพจ / ลงทะเบียน ↗', 'GO TO PAGE / REGISTER ↗')); fb.href = FB; fb.target = '_blank'; fb.rel = 'noopener';
    const ok = el('button', 'w14-btn', T('เข้าใจแล้ว', 'GOT IT')); ok.type = 'button'; ok.onclick = () => d.close();
    btns.append(fb, ok);
    box.append(top, warn, prog, g, qa, reg, btns); d.append(box); document.body.append(d);
    d.addEventListener('close', () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { } d.remove(); });
    d.addEventListener('cancel', () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { } });
    try { d.showModal(); } catch { d.setAttribute('open', ''); }
    ok.focus();
  }
  const go = () => setTimeout(open, 700);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  window.custiaWelcome14 = { open, reset: () => { try { localStorage.removeItem(KEY); } catch { } } };
})();
