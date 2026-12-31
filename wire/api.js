import { SUPABASE_URL, SUPABASE_KEY, MEDIA_WORKER } from './config.js';

const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };
const ok = r => { if (r.error) throw r.error; return r.data; };

// ย่อรูปก่อนส่ง: ด้านยาวไม่เกิน 1600px ประหยัดทั้งพื้นที่และเน็ตคนดู
export async function shrink(file) {
  if (!EXT[file.type]) throw Error('ใช้ได้เฉพาะรูป JPG, PNG, WebP หรือ GIF');
  if (file.type === 'image/gif') { if (file.size > 5242880) throw Error('GIF ต้องไม่เกิน 5 MB'); return file; }
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  const to = (t, q) => new Promise(r => c.toBlob(r, t, q));
  let out = await to('image/webp', 0.82);
  if (!out || out.type !== 'image/webp') out = await to('image/jpeg', 0.84);
  if (!out || out.size > 5242880) throw Error('รูปใหญ่เกินไป');
  return out;
}

export async function connect() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  const db = createClient(SUPABASE_URL, SUPABASE_KEY);
  const session = ok(await db.auth.getSession()).session;
  const uid = session && !session.user.is_anonymous ? session.user.id : null;
  if (uid) db.realtime.setAuth(session.access_token);
  const rpc = async (n, a) => ok(await db.rpc(n, a));
  const token = async () => ok(await db.auth.getSession()).session?.access_token;
  const worker = async (path, opt = {}) => {
    const r = await fetch(MEDIA_WORKER + path, { ...opt, headers: { ...opt.headers, authorization: 'Bearer ' + await token() } });
    if (!r.ok) throw Error('ที่เก็บรูปไม่ตอบสนอง');
    return r;
  };
  return {
    uid,
    signIn: async () => ok(await db.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: location.origin + location.pathname } })),
    signOut: () => db.auth.signOut({ scope: 'local' }),
    people: async () => ok(await db.from('wire_people').select('*').order('name').limit(1000)),
    follows: async () => ok(await db.from('wire_follows').select('character_id')).map(x => x.character_id),
    feed: o => rpc('wire_feed', { p_before: o.before ?? null, p_filter: o.filter ?? 'all', p_character: o.character ?? null, p_post: o.post ?? null }),
    addPost: async p => ok(await db.from('wire_posts').insert(p).select('id').single()).id,
    delPost: async p => { ok(await db.from('wire_posts').delete().eq('id', p.id)); },
    comment: async c => ok(await db.from('wire_comments').insert(c).select('id,character_id,action,speech,ooc,created_at').single()),
    delComment: async id => { ok(await db.from('wire_comments').delete().eq('id', id)); },
    flower: async (post_id, character_id, on) => { ok(on ? await db.from('wire_flowers').insert({ post_id, character_id }) : await db.from('wire_flowers').delete().match({ post_id, character_id })); },
    save: async (post_id, on) => { ok(on ? await db.from('wire_saves').insert({ post_id }) : await db.from('wire_saves').delete().eq('post_id', post_id)); },
    follow: async (character_id, on) => { ok(on ? await db.from('wire_follows').insert({ character_id }) : await db.from('wire_follows').delete().eq('character_id', character_id)); },
    setName: async (character_id, display_name) => { ok(await db.from('wire_names').upsert({ character_id, display_name })); },
    rooms: () => rpc('wire_rooms_mine'),
    messages: async (room, before) => {
      let q = db.from('wire_messages').select('id,room_id,character_id,action,speech,image,ooc,created_at,deleted_at').eq('room_id', room).order('id', { ascending: false }).limit(40);
      if (before) q = q.lt('id', before);
      return ok(await q).reverse();
    },
    send: async m => ok(await db.from('wire_messages').insert(m).select('id,room_id,character_id,action,speech,image,ooc,created_at,deleted_at').single()),
    unsend: id => rpc('wire_unsend', { p_message: id }),
    openDm: (me, other) => rpc('wire_open_dm', { p_me: me, p_other: other }),
    createGroup: (me, name, scene, people) => rpc('wire_create_group', { p_me: me, p_name: name, p_scene: scene, p_people: people }),
    roomAdd: (room, people) => rpc('wire_room_add', { p_room: room, p_people: people }),
    roomEdit: (room, name, scene) => rpc('wire_room_edit', { p_room: room, p_name: name, p_scene: scene }),
    roomLeave: (room, character) => rpc('wire_room_leave', { p_room: room, p_character: character }),
    markRead: (room, id) => rpc('wire_mark_read', { p_room: room, p_message: id }),
    block: (character, on) => rpc('wire_block', { p_character: character, p_on: on }),
    alerts: async () => ok(await db.from('wire_alerts').select('*').order('id', { ascending: false }).limit(60)),
    alertsRead: () => rpc('wire_alerts_read'),
    async upload(file, room) {
      const blob = await shrink(file);
      const ref = `${uid}/${room ? 'r/' + room : 'p'}/${crypto.randomUUID()}.${EXT[blob.type]}`;
      if (MEDIA_WORKER) { await worker('/' + ref, { method: 'PUT', body: blob, headers: { 'content-type': blob.type } }); return 'r2:' + ref; }
      ok(await db.storage.from('wire-media').upload(ref, blob, { contentType: blob.type, cacheControl: '31536000' }));
      return ref;
    },
    async removeMedia(refs) {
      const sb = refs.filter(r => !r.startsWith('r2:'));
      if (sb.length) await db.storage.from('wire-media').remove(sb);
      if (MEDIA_WORKER) for (const r of refs) if (r.startsWith('r2:')) await worker('/' + r.slice(3), { method: 'DELETE' });
    },
    // คืน { ref: url } ลิงก์มีอายุ 1 ชั่วโมง
    async urls(bucket, refs) {
      const out = {}, sb = refs.filter(r => !r.startsWith('r2:')), r2 = refs.filter(r => r.startsWith('r2:'));
      if (sb.length) for (const x of ok(await db.storage.from(bucket).createSignedUrls(sb, 3600)) || []) if (x.signedUrl) out[x.path] = x.signedUrl;
      if (r2.length && MEDIA_WORKER) Object.assign(out, await (await worker('/sign', { method: 'POST', body: JSON.stringify(r2) })).json());
      return out;
    },
    live(on) {
      db.channel('wire-' + uid)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'wire_messages' }, p => p.new?.id && on.message(p.new))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wire_alerts', filter: 'user_id=eq.' + uid }, p => on.alert(p.new))
        .subscribe();
      db.auth.onAuthStateChange((e, s) => { if (e === 'SIGNED_OUT') location.reload(); else if (s) db.realtime.setAuth(s.access_token); });
    }
  };
}
