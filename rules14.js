/* CUSTIA Stage 14.55 — Community Rules (TH original · EN translation; KO shows English) */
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
  window.custiaRules14 = function (th) {
    const k = th ? 0 : 1, f = document.createDocumentFragment();
    const wrap = document.createElement('div'); wrap.className = 'rules14'; wrap.setAttribute('data-no-translate', '');
    const intro = document.createElement('p'); intro.className = 'rules14-intro';
    intro.textContent = th ? 'กรุณาอ่านและปฏิบัติตามกฎของคอมมูนิตี้ทุกข้อ' : 'Please read and follow every community rule.';
    wrap.append(intro);
    for (const sec of R) {
      const s = document.createElement('section'); const h = document.createElement('h4'); h.textContent = th ? sec.th : sec.en; s.append(h);
      const ol = document.createElement('ol');
      for (const it of sec.items) {
        const li = document.createElement('li'); li.textContent = it[k];
        if (it[2]) { const ul = document.createElement('ul'); const sub = document.createElement('li'); sub.textContent = it[2][k]; ul.append(sub); li.append(ul); }
        ol.append(li);
      }
      s.append(ol); wrap.append(s);
    }
    f.append(wrap); return f;
  };
})();
