// โหมดทดลอง (?demo=1): ข้อมูลสมมติในหน่วยความจำ ไม่แตะฐานข้อมูลจริง
export async function connect() {
  const P = (id, name, number, zone, type, mine) => ({ id, name, file_name: name, number, zone, type, class: '', portrait: id, life_status: 'alive', mine: !!mine });
  const people = [P('vesper', 'Vesper', '118', 'G', 'prisoner', 1), P('ilya', 'Ilya', '533', 'D', 'prisoner'), P('morwen', 'Morwen', '207', 'G', 'prisoner'), P('hale', 'Hale', '', 'G', 'guard'), P('linden', 'Dr. Linden', '', 'A', 'doctor')];
  let n = 100; const id = () => ++n, ago = m => new Date(Date.now() - m * 6e4).toISOString(), wait = v => new Promise(r => setTimeout(() => r(structuredClone(v)), 60));
  const L = (character_id, action, speech, m, x) => ({ id: id(), character_id, action, speech, ooc: false, created_at: ago(m), mine: character_id === 'vesper', ...x });
  const local = {}, follows = new Set(['ilya']);
  const posts = [
    { id: 3, character_id: 'ilya', place: 'ลานฝั่งตะวันออก', body: 'Ilya ยืนชิดรั้วลานฝั่งตะวันออก หิมะหยุดตกเป็นครั้งแรกในรอบเก้าวัน เขานับหน้าต่างทีละบาน ไฟดวงเดียวที่ยังเปิดอยู่เป็นห้องที่ไม่มีใครพัก', images: ['island'], audience: 'all', zone: 'D', ooc: false, created_at: ago(12), mine: false, flowers: 24, given: ['vesper'], saved: false,
      comments: [L('morwen', 'เดินมาหยุดข้างกัน', 'ชั้นสาม ห้องริมสุด ฉันนับแล้ว', 11), L('hale', 'เคาะกระบองกับรั้ว', 'กลับเข้าห้องได้แล้วทั้งคู่', 9), L('vesper', 'ไม่หันไปมอง', 'ห้องนั้นไม่มีชื่อติดหน้าประตูด้วยซ้ำ', 7), L('ilya', '', 'งั้นคืนนี้ต้องมีคนไปดู', 5)] },
    { id: 2, character_id: 'morwen', place: 'โรงอาหาร', body: 'วางถาดลงแล้วมองไปทีละโต๊ะ “ใครหยิบช้อนของฉันไป คืนก่อนมื้อเย็น”', images: [], audience: 'zone', zone: 'G', ooc: false, created_at: ago(38), mine: false, flowers: 31, given: [], saved: true, comments: [L('hale', 'ก้มมองใต้โต๊ะ', 'ช้อนหลวงทั้งนั้น', 30)] },
    { id: 1, character_id: 'vesper', place: 'ห้องขัง', body: 'Vesper แตะขอบกระถาง ดินยังชื้น ทั้งที่ห้องนี้ล็อกจากข้างนอก “มีคนรดน้ำมันทุกคืน”', images: ['cell'], audience: 'all', zone: 'G', ooc: false, created_at: ago(300), mine: true, flowers: 9, given: [], saved: false, comments: [] }];
  const M = (id, host) => ({ id, host: !!host, mine: id === 'vesper' });
  const msgs = {
    a: [L('ilya', 'ดันประตูเรือนกระจกเปิดแค่พอให้ตัวลอดผ่าน', '', 20), L('ilya', '', 'ปิดประตูด้วย ลมเข้า', 19), L('vesper', 'ปัดหิมะออกจากแขนเสื้อ', '', 17), L('vesper', '', 'คืนนี้ Hale เดินตรวจนานกว่าทุกที', 16), L('ilya', '', 'ต้นนี้มาจากหน้าต่างห้องนั้น ดินยังเปียกอยู่', 14, { image: 'cell' })],
    b: [L('morwen', 'ลากเก้าอี้มานั่งหัวโต๊ะ', '', 40), L('morwen', '', 'ช้อนฉันอยู่ไหน', 39), L('hale', '', 'อย่าเพิ่งมีเรื่องก่อนนับยอด', 35)]
  };
  const rooms = [{ id: 'a', kind: 'dm', name: '', scene: 'เรือนกระจก รอบดึก', members: [M('ilya', 1), M('vesper', 1)], unread: 1 }, { id: 'b', kind: 'group', name: 'โต๊ะริมหน้าต่าง', scene: 'โรงอาหาร มื้อเย็น', members: [M('vesper', 1), M('morwen'), M('hale'), M('linden')], unread: 2 }];
  const last = r => { const m = msgs[r.id].at(-1); return m ? { ...m, image: !!m.image, deleted: !!m.deleted_at } : null; };
  const alerts = [{ id: 1, actor: 'ilya', kind: 'comment', post_id: 1, created_at: ago(2), read_at: null }, { id: 2, actor: 'morwen', kind: 'flower', post_id: 1, created_at: ago(14), read_at: null }, { id: 3, actor: 'hale', kind: 'invite', room_id: 'b', created_at: ago(90), read_at: ago(80) }];
  const find = i => posts.find(p => p.id === i); let on;
  const say = (room, who, speech) => setTimeout(() => { const m = { ...L(who, '', speech, 0), room_id: room }; msgs[room].push(m); on?.message(m); }, 1400);
  return {
    demo: true, uid: 'demo', signIn() { }, signOut() { location.reload(); },
    people: () => wait(people), follows: () => wait([...follows]),
    feed: o => wait(posts.filter(p => o.post ? p.id === +o.post : (!o.before || p.id < o.before) && (!o.character || p.character_id === o.character) && ({ follow: follows.has(p.character_id), zone: p.zone === 'G', saved: p.saved, ooc: p.ooc }[o.filter] ?? true)).sort((a, b) => b.id - a.id).map(p => ({ ...p, replies: p.comments.length, comments: o.post ? p.comments : p.comments.slice(-4) }))),
    addPost: async p => { const x = { place: '', images: [], ...p, id: id(), zone: 'G', created_at: ago(0), mine: true, flowers: 0, given: [], saved: false, comments: [] }; posts.push(x); return x.id; },
    delPost: async p => { posts.splice(posts.findIndex(x => x.id === p.id), 1); },
    comment: async c => { const x = { action: '', speech: '', ooc: false, ...c, id: id(), created_at: ago(0), mine: true }; find(c.post_id).comments.push(x); return x; },
    delComment: async i => { for (const p of posts) p.comments = p.comments.filter(c => c.id !== i); },
    flower: async (i, c, v) => { const p = find(i); p.given = v ? [...p.given, c] : p.given.filter(x => x !== c); p.flowers += v ? 1 : -1; },
    save: async (i, v) => { find(i).saved = v; }, follow: async (c, v) => { v ? follows.add(c) : follows.delete(c); },
    setName: async (c, v) => { people.find(p => p.id === c).name = v; },
    rooms: () => wait(rooms.map(r => ({ ...r, last: last(r) }))),
    messages: (r, before) => wait(before ? [] : msgs[r]),
    send: async m => { const x = { action: '', speech: '', image: null, ooc: false, ...m, id: id(), created_at: ago(0) }; msgs[m.room_id].push(x); const r = rooms.find(r => r.id === m.room_id), o = r.members.find(k => !k.mine); if (o) say(r.id, o.id, 'ได้ยินแล้ว'); return x; },
    unsend: async i => { for (const k in msgs) for (const m of msgs[k]) if (m.id === i) Object.assign(m, { deleted_at: ago(0), action: '', speech: '', image: null }); },
    openDm: async (me, o) => { let r = rooms.find(r => r.kind === 'dm' && r.members.some(m => m.id === o)); if (!r) { r = { id: 'r' + id(), kind: 'dm', name: '', scene: '', members: [M(o, 1), M(me, 1)], unread: 0 }; rooms.unshift(r); msgs[r.id] = []; } return r.id; },
    createGroup: async (me, name, scene, p) => { const r = { id: 'r' + id(), kind: 'group', name, scene, members: [M(me, 1), ...p.map(x => M(x))], unread: 0 }; rooms.unshift(r); msgs[r.id] = []; return r.id; },
    roomAdd: async (i, p) => { rooms.find(r => r.id === i).members.push(...p.map(x => M(x))); },
    roomEdit: async (i, name, scene) => { const r = rooms.find(r => r.id === i); r.scene = scene; if (r.kind === 'group' && name) r.name = name; },
    roomLeave: async (i, c) => { const r = rooms.find(r => r.id === i); r.members = r.members.filter(m => m.id !== c); if (c === 'vesper') rooms.splice(rooms.indexOf(r), 1); },
    markRead: async i => { rooms.find(r => r.id === i).unread = 0; }, block: async () => { },
    alerts: () => wait(alerts), alertsRead: async () => { alerts.forEach(a => a.read_at ||= ago(0)); },
    upload: async f => { const k = 'up' + id(); local[k] = URL.createObjectURL(f); return k; }, removeMedia: async () => { },
    urls: async (b, refs) => Object.fromEntries(refs.map(r => [r, local[r] || `demo/${r}.svg`])),
    live(x) { on = x; }
  };
}
