/* CUSTIA Stage 14.55–14.56 — Community Rules + Character Rules (TH original · EN translation; KO shows English) */
(function () {
  const R = [
    { th: '1.1 กฎทั่วไป', en: '1.1 General rules', items: [
      ['ขอความกรุณาเคารพซึ่งกันและกัน ให้เกียรติสมาชิกทุกคนในคอมมูนิตี้ทุกคนรวมถึงสต๊าฟ ทั้งในฐานะตัวละครและผู้ปกครอง', 'Please respect one another and treat every member of the community, staff included, with courtesy — both as characters and as players.'],
      ['ขอให้อยู่ร่วมกันด้วยความสุภาพและเป็นมิตร หากมีข้อสงสัยให้สอบถามกันด้วยดี, หากมีข้อพิพาทให้พูดคุยหาทางแก้ไขกันส่วนตัวอย่างมีเหตุผล', 'Be polite and friendly. If you have a question, ask kindly; if a dispute comes up, talk it through privately and reasonably.'],
      ['หลีกเลี่ยงการใช้คำหยาบคายระหว่างผู้ปกครอง หากเป็นตามคาร์แรคเตอร์จะอนุโลมให้ใช้ได้ตามความเหมาะสม แต่ไม่ควรใช้ในการคุกคาม การสร้างความไม่สบายใจ และการโจมตีกล่าวหาโดยตรง', 'Avoid rude language between players. In character it is allowed when appropriate, but never to harass, make others uncomfortable, or attack or accuse someone directly.'],
      ['โปรดให้ความร่วมมือในการสร้างบรรยากาศตามเซตติ้งที่คอมมูนิตี้วางไว้ ไม่ทำลายหรือพยายามเปลี่ยนเซตติ้งที่คอมมูนิตี้กำหนดเอาไว้', 'Help keep the atmosphere of the community’s setting. Do not break or try to change the setting the community has established.'],
      ['ห้ามผู้ปกครองก่อความวุ่นวาย ดราม่า หรือยุยงให้เกิดการแตกแยกหรือปัญหา ภายในคอมมูนิตี้', 'Players must not cause disorder or drama, or stir up division or trouble within the community.'],
      ['แยกผู้เล่นออกจากตัวละคร: ความขัดแย้งของตัวละคร ไม่ใช่ความขัดแย้งของผู้เล่น', 'Keep players and characters separate: a conflict between characters is not a conflict between players.'],
      ['ไม่ใช้ความเป็นผู้ปกครองโน้มน้าวให้ผู้เล่นท่านอื่นทำตามที่ตนต้องการ หรือทำให้รู้สึกผิด หากตัวละครต้องการสิ่งใดหรืออยากดำเนินสตอรีทางไหน ให้พูดคุยกันด้วยตัวละคร ตามเหตุและผลภายในสตอรี', 'Do not use your position as a player to pressure others into doing what you want, or to make them feel guilty. If your character wants something or wants the story to go a certain way, work it out in character, with in-story reasons.'],
      ['โปรดหลีกเลี่ยงการพาดพิงถึงประเด็นการเมือง สถาบันกษัตริย์ และศาสนา รวมถึงประเด็นอ่อนไหวในคอมมูนิตี้ไม่ว่าจะตัวละคร หรือ ผู้ปกครอง', 'Please avoid references to politics, the monarchy and religion, and other sensitive topics in the community — whether as a character or as a player.'],
      ['หากมีการทะเลาะกันระหว่างผู้ปกครองด้วยกันเอง แล้วไม่สามารถพูดคุยตกลงระหว่างกันได้ หรือ มีการทะเลาะกันจนสร้างความเดือดร้อนภายในคอมมูนิตี้ ทางทีมงานจะขอเชิญออกทั้งสองฝ่าย', 'If players quarrel and cannot reach an agreement, or the quarrel causes trouble for the community, the team will ask both sides to leave.'],
      ['หากทางสต๊าฟทักแจ้งตักเตือนให้แก้ไขข้อมูลหรือการกระทำบางอย่างที่ไม่เหมาะสม โปรดตอบรับและกรุณาปฏิบัติตาม หากเงียบหายไม่ตอบ จะถือว่าไม่เคารพกฎที่ตั้งขึ้นและเชิญออกทันทีหลังจากทักไป 3 วัน', 'If staff contact you to correct information or an inappropriate action, please reply and follow it. No reply is treated as not respecting the rules, and you will be asked to leave 3 days after the message.'],
    ] },
    { th: '1.2 กฎการเล่น', en: '1.2 Play rules', items: [
      ['สื่อสารกันผ่านตัวละครเท่านั้นเมื่อเข้าสตอรี่', 'Once in a story, communicate only through your characters.'],
      ['รักษาบรรยากาศในการเล่นให้เป็นพื้นที่ของตัวละคร', 'Keep the play space a space for the characters.'],
      ['หากต้องการตัดสินผลลัพธ์ทางสตอรีใด ๆ ระหว่างผู้เล่น/NPC ทำได้ผ่านระบบ', 'Any story outcome between players / NPCs that needs deciding is decided through the system.'],
      ['โรลเพลย์กล่าวถึงตัวละครอื่น/NPC ได้ไม่จำกัดรูปแบบ เช่น ชมเชย ใส่ร้าย จะเมนชั่นถึงหรือไม่ก็ได้ หรือตามความเหมาะสม', 'Your roleplay may mention other characters / NPCs in any way — praise, slander, with or without a mention — as appropriate.'],
      ['เปิดสตอรี่กับผู้เล่นอื่น/NPC หรือเข้าไปมีส่วนร่วมได้ (หากเป็นสตอรี่ส่วนตัว โปรดสอบถามและขออนุญาตก่อน) หากผู้ถูกเข้าหาไม่สะดวก สามารถใช้การโรลเพลย์ตอบปฏิเสธ', 'You may open a story with other players / NPCs or join one (for a private story, ask permission first). If the person approached is not available, they may decline in roleplay.'],
      ['แม้ผู้เล่น มีอิสระในการเลือกดำเนินสตอรี่ ทว่าทุกการโรลเพลย์ย่อมมีผลตามมา ขอให้พิจารณารอบด้านก่อนการโรลเพลย์', 'Players are free to choose how their story goes, but every roleplay has consequences. Think it through before you play.'],
      ['ห้ามผู้เล่นรู้ ตัวละครรู้ สังเกตข้อมูลที่ได้รับว่าตัวละครของท่านทราบเรื่องนี้หรือไม่ อย่างไร', 'No metagaming: what the player knows is not what the character knows. Check whether — and how — your character could actually know the information.'],
      ['ไม่โรลเพลย์ควบคุมความคิดหรือการกระทำของตัวละครอื่น/NPC, ไม่โรลเพลย์การกระทำที่ปิดโอกาสในการตอบโต้ของผู้เล่นอื่น/NPC', 'Do not roleplay the thoughts or actions of other characters / NPCs, and do not roleplay actions that leave other players / NPCs no chance to respond.'],
    ] },
    { th: '1.3 กฎในการลงรูปในคอมมู', en: '1.3 Posting images', items: [
      ['ไม่อนุญาตให้มีการลงเนื้อหาที่ไม่มีส่วนเกี่ยวข้องกับคอมมู', 'Content unrelated to the community is not allowed.'],
      ['ไม่อนุญาต และไม่สนับสนุนให้ใช้ภาพ AI เป็นอันขาด', 'AI-generated images are strictly not allowed and not supported.'],
      ['วิดีโอ หรือ Gif ที่มีแสงสด และแสงกระพริบถี่ตัดสลับกันไปมา (Flash light) กรุณาติดคำเตือน รวมไปถึงการขึ้นเตือนอีกครั้งภายในคลิปวิดีโอ', 'Videos or GIFs with bright or rapidly flashing light must carry a warning — and a warning again inside the video.'],
      ['ไม่อนุญาตให้ใช้ภาพผู้อื่น ลอกเลียนแบบ เทรซผลงานผู้อื่น เป็นอันขาด', 'Using other people’s images, copying, or tracing other people’s work is strictly not allowed.', ['อนุโลมให้เทรซจาก Meme และ ภาพเบส (รบกวนแนบเครดิตให้เรียบร้อย)', 'Tracing memes and bases is allowed (please credit properly).']],
      ['การลงภาพ NSFW สามารถทำได้ในกรณีที่เป็นภาพแนว Body horror / Gore (กรุณาติด Trigger warning) ไม่อนุญาตให้ลงรูปโป๊เปลือย', 'NSFW images are allowed only for body horror / gore (with a trigger warning). Nudity is not allowed.'],
    ] },
    { th: '1.4 กฎการใช้ผลงานและกฎนอกเหนือคอมมู', en: '1.4 Use of works & outside the community', items: [
      ['สามารถสร้างสรรค์ผลงานที่เกี่ยวข้องกับคอมมูนี้ได้ เช่น แฟนฟิคชัน, โปสการ์ด, สแตนดี้ ฯลฯ — รบกวนไม่ติดแท็กของคอมมู', 'You may create works related to this community, such as fan fiction, postcards, standees, etc. — please do not use the community’s tag.'],
      ['ไม่อนุญาตให้นำภาพ สถานที่ ชุดเครื่องแบบ จากทางคอมมูนิตี้ ไปประกอบผลงานเชิงพาณิชย์ หรือแสวงหารายได้ทุกกรณี', 'Images, locations and uniforms from the community may not be used in commercial work or to earn money in any case.'],
    ] },
  ];
  const C = [
    { th: '2.1 กฎการสร้างตัวละคร', en: '2.1 Character creation', items: [
      ['สามารถลงตัวละครได้เพียง 1 ตัวเท่านั้น (แฝดนับเป็น 2 ตัวละคร)', 'You may register only 1 character (twins count as 2 characters).'],
      ['ตัวละครต้องมีอายุ 18 ปีขึ้นไป', 'Characters must be 18 or older.'],
      ['ไม่จำกัดสัญชาติ เชื้อชาติ หรือศาสนา', 'Any nationality, ethnicity or religion is allowed.'],
      ['ตัวละครต้องเป็นตัวละครที่สร้างสรรค์ขึ้นเอง ห้ามเทรซ ใช้อิมเมจ รวมถึงการใช้รูป AI หากเป็นภาพคอมมิชชั่น (รบกวนลงเครดิตให้ชัดเจน) / อดอปที่มีสิทธิ์เป็นเจ้าของ สามารถนำมาลงสมัครตัวละครได้', 'Characters must be your own original creation — no tracing, no image claims (face claims) and no AI images. Commissioned art (please credit clearly) and adopts you own the rights to may be used to apply.'],
      ['รูปลักษณ์จะออกแบบมาอย่างไรก็ได้ ไม่จำเป็นต้องมีรูปลักษณ์เหมือนมนุษย์ (สามารถทำให้สอดคล้องกับพลังที่มีได้)', 'The appearance can be designed any way you like and does not have to look human (it may match the character’s power).'],
      ['สีผมและสีตาไม่จำเป็นต้องอิงตามหลักความจริง', 'Hair and eye colours do not have to be realistic.'],
      ['ตัวละครสามารถพิการหรือมีโรคได้ (อยู่ระหว่างการพิจารณาของสต๊าฟว่าควรมีไหม)', 'Characters may have a disability or an illness (still under staff consideration).'],
      ['ไม่สร้างตัวละครหรือโรลเพลย์เนื้อหาที่ขัดต่อเซตติ้งของคอมมูนิตี้', 'Do not create characters or roleplay content that goes against the community’s setting.'],
      ['ไม่อนุญาตให้ตัวละครมีความสัมพันธ์ หรือเกี่ยวข้องกับบุคคลที่มีอยู่จริง รวมไปถึงบุคคลทางประวัติศาสตร์ทุกกรณี', 'Characters may not have relationships with, or be connected to, real people — including historical figures — in any case.'],
    ] },
    { th: '2.2 กฎการสร้างพลัง', en: '2.2 Power creation', items: [
      ['ในการสร้างตัวละครควรมีจุดอ่อนและจุดแข็งให้สอดคล้องกับพลังที่ต้องการสร้าง', 'When creating a character, give it strengths and weaknesses that fit the power you want.'],
      ['ค่าพลังกับความคล่องแคล่วในการใช้พลังไม่จำเป็นต้องสัมพันธ์กันเสมอไป เช่น ใครที่มีพลังสูงไม่ได้หมายความว่าใช้พลังได้คล่องแคล่วหรือเก่งกาจกว่าคนอื่น', 'Power level and skill in using the power are not always linked — a character with a high power level is not necessarily more fluent or capable with it than others.'],
      ['สำคัญ: พลังที่ตัวละครได้รับมีโอกาสไม่ใช่พลังที่ตัวละครออกแบบไว้เอง เนื่องจากจำเป็นต้องสุ่มพลัง', 'Important: the power a character receives may not be the one you designed, because powers are randomized.', null, true],
    ] },
  ];
  function render(data, th, intro, note) {
    const k = th ? 0 : 1, f = document.createDocumentFragment();
    const wrap = document.createElement('div'); wrap.className = 'rules14'; wrap.setAttribute('data-no-translate', '');
    const p = document.createElement('p'); p.className = 'rules14-intro'; p.textContent = intro[k]; wrap.append(p);
    for (const sec of data) {
      const s = document.createElement('section'); const h = document.createElement('h4'); h.textContent = th ? sec.th : sec.en; s.append(h);
      const ol = document.createElement('ol');
      for (const it of sec.items) {
        const li = document.createElement('li'); li.textContent = it[k]; if (it[3]) li.className = 'rules14-key';
        if (it[2]) { const ul = document.createElement('ul'); const sub = document.createElement('li'); sub.textContent = it[2][k]; ul.append(sub); li.append(ul); }
        ol.append(li);
      }
      s.append(ol); wrap.append(s);
    }
    if (note) { const n = document.createElement('p'); n.className = 'rules14-note'; n.textContent = note[k]; wrap.append(n); }
    f.append(wrap); return f;
  }
  window.custiaRules14 = th => render(R, th, ['กรุณาอ่านและปฏิบัติตามกฎของคอมมูนิตี้ทุกข้อ', 'Please read and follow every community rule.']);
  window.custiaCharRules14 = th => render(C, th, ['กฎสำหรับการสร้างตัวละครและพลัง', 'Rules for creating your character and power.'], ['อัปเดตอื่น ๆ ในอนาคต', 'More updates will come in the future.']);

  // Report (character registration form) — prisoners only
  const FORM = 'https://docs.google.com/document/d/16Eawi7Epnf_6YuiNhfer6QBLF1XhaSLWqrfMnmrrL4k/edit?usp=drivesdk';
  window.custiaReport14 = th => {
    const k = th ? 0 : 1, T = (a, b) => [a, b][k], f = document.createDocumentFragment();
    const w = document.createElement('div'); w.className = 'rules14 report14'; w.setAttribute('data-no-translate', '');
    const tag = document.createElement('span'); tag.className = 'report14-tag'; tag.textContent = T('สำหรับนักโทษเท่านั้น · PRISONER ONLY', 'PRISONER ONLY');
    const h = document.createElement('h4'); h.textContent = T('ฟอร์มรายงานนักโทษ (Prisoner Document)', 'Prisoner report form (Prisoner Document)');
    const p = document.createElement('p'); p.className = 'rules14-intro';
    p.textContent = T('ข้อมูลที่ต้องเตรียมสำหรับฟอร์มสมัครตัวละครนักโทษ', 'What to prepare for the prisoner character application form.');
    const warn = document.createElement('p'); warn.className = 'report14-warn';
    warn.textContent = T('! รบกวนยังไม่เริ่มทำฟอร์มหรือทำสำเนา เนื่องจากฟอร์มยังไม่สมบูรณ์ทั้งหมดและอาจมีการแก้ไขในอนาคต จึงจะให้ดูเพียงข้อมูลที่ต้องเตรียมก่อน !',
                         '! Please do not start filling in or copying the form yet. It is not complete and may change in the future — for now, only look at what you need to prepare !');
    const ol = document.createElement('ol');
    [['ข้อมูลส่วนตัว: ชื่อจริง ชื่อเล่น สัญชาติ เชื้อชาติ วันเกิด อายุ ส่วนสูง น้ำหนัก เพศ กรุ๊ปเลือด', 'Identity: real name, alias, nationality, ethnicity, birth, age, height, weight, gender, blood type'],
     ['คำให้การก่อนถูกจับ (Pre-Arrest Statements) และเครดิตรูป', 'Pre-arrest statements and art credit'],
     ['ข้อมูลพลัง: พลัง จุดแข็ง จุดอ่อน ข้อจำกัด', 'Ability information: ability, strength, weakness, limitation'],
     ['ประวัติอาชญากรรม: ข้อหา', 'Criminal record: charges'],
     ['ข้อมูลส่วนตัวเพิ่มเติม: ภูมิหลัง รูปลักษณ์ สิ่งที่ชอบ / ไม่ชอบ และโน้ตอื่น ๆ', 'Personal information: background, appearance, likes / dislikes, notes'],
     ['ลงชื่อผู้รายงาน (Owner contract) และวันที่', 'Reported by (owner contract) and date']].forEach(x => { const li = document.createElement('li'); li.textContent = x[k]; ol.append(li); });
    const a = document.createElement('a'); a.className = 'report14-btn'; a.href = FORM; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = T('ดูฟอร์ม (Google Docs) ↗', 'VIEW FORM (Google Docs) ↗');
    const ex = document.createElement('div'); ex.className = 'report14-ex';
    [['ตัวอย่างฟอร์ม 1 (นักโทษ · Gravelle) ↗', 'Example form 1 (prisoner · Gravelle) ↗', 'https://docs.google.com/document/d/16hDV6S1K2oUIPwFR7_rBjQfjHnGwpUN4MaY_xLkYJrE/edit?usp=drivesdk'],
     ['ตัวอย่างฟอร์ม 2 (นักโทษ · Haldor) ↗', 'Example form 2 (prisoner · Haldor) ↗', 'https://docs.google.com/document/d/1cAKLlq89H_MVr9m5SAyI29c-PgcUj2PqwVmXmsgx2II/edit?usp=drivesdk']].forEach(x => {
      const e = document.createElement('a'); e.className = 'report14-exbtn'; e.href = x[2]; e.target = '_blank'; e.rel = 'noopener'; e.textContent = x[k]; ex.append(e); });
    const read = document.createElement('p'); read.className = 'report14-read';
    read.textContent = T('โปรดอ่าน: ในอนาคต ฟอร์มของแต่ละบทบาทจะมีรูปแบบต่างกัน โปรดตรวจสอบให้ชัดเจนก่อนกรอก', 'Please read: in the future each role will have its own form layout — check carefully before you fill one in.');
    const n = document.createElement('p'); n.className = 'rules14-note';
    n.textContent = T('ฟอร์มสำหรับบุคลากร (ผู้คุม ครู หมอ ฯลฯ) จะแจ้งภายหลัง', 'Forms for personnel (guards, teachers, doctors…) will be announced later.');
    w.append(tag, h, warn, p, ol, a, ex, read, n); f.append(w); return f;
  };

  // Uniform & Role
  window.custiaUniform14 = th => {
    const k = th ? 0 : 1, T = (a, b) => [a, b][k], f = document.createDocumentFragment();
    const w = document.createElement('div'); w.className = 'rules14 uniform14'; w.setAttribute('data-no-translate', '');
    const intro = document.createElement('p'); intro.className = 'rules14-intro';
    intro.textContent = T('เครื่องแบบนักโทษและเครื่องแบบผู้คุม — เครื่องแบบอื่น ๆ จะมาในภายหลัง', 'Prisoner and guard uniforms — other uniforms will come later.');
    w.append(intro);
    const block = (title, img, alt, items, badge) => {
      const s = document.createElement('section'); const h = document.createElement('h4'); h.textContent = title; s.append(h);
      if (badge) { const b = document.createElement('span'); b.className = 'uniform14-badge'; b.textContent = badge; s.append(b); }
      const fig = document.createElement('figure'); fig.className = 'uniform14-fig'; const im = document.createElement('img'); im.src = img; im.alt = alt; im.loading = 'lazy'; im.decoding = 'async'; fig.append(im); s.append(fig);
      if (items.length) { const ul = document.createElement('ul'); ul.className = 'uniform14-list'; items.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); }); s.append(ul); }
      return s;
    };
    w.append(block(T('เครื่องแบบนักโทษ', 'Prisoner uniform'), 'uniform14-prisoner.webp?v=1', T('ตัวอย่างเครื่องแบบนักโทษ', 'Prisoner uniform examples'),
      [T('ยังไม่ต้องใส่หมายเลขจนกว่าจะผ่านการวิ่งจริง', 'Do not add your number yet — only after the real run.'),
       T('สามารถดัดแปลงขนาดของชุดนักโทษได้ เช่น แขนสั้น ขาสั้น หรือแขนยาวกว่าเดิม กางเกงปรับความยาวได้', 'You may adjust the fit of the prisoner uniform — short sleeves, shorts or longer sleeves; trouser length can be changed.')]));
    w.append(block(T('เครื่องแบบผู้คุม', 'Guard uniform'), 'uniform14-guard.webp?v=1', T('ตัวอย่างเครื่องแบบผู้คุม', 'Guard uniform examples'), [],
      T('อยู่ในระหว่างการพัฒนา', 'IN DEVELOPMENT')));
    f.append(w); return f;
  };
})();
