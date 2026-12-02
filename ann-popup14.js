/* CUSTIA Stage 14.24 — on-screen announcement cards.
   Shows unread announcements as a stacked pile when the site opens (all announcements).
   "Read now" opens the full paper (ann-paper14.js) and marks it read; "Later" hides it until the next visit. */
import {db} from './mail-notifications948.js?v=1415';

const TH=()=>document.documentElement.lang==='th';
const T=(en,th)=>TH()?th:(window.custiaKoT?window.custiaKoT(en):en);
const LATER='custia.annLater14';
const later=new Set((()=>{try{return JSON.parse(sessionStorage.getItem(LATER)||'[]')}catch(e){return[]}})());
const saveLater=()=>{try{sessionStorage.setItem(LATER,JSON.stringify([...later]))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let queue=[],root=null,busy=false,uid=null;

function ensurePaper(){
  if(window.custiaPaper14)return Promise.resolve();
  return new Promise(res=>{const s=document.createElement('script');s.src='ann-paper14.js?v=2';s.onload=res;s.onerror=res;document.head.append(s)});
}
function css(){if(document.querySelector('link[href^="ann-popup14.css"]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='ann-popup14.css?v=2';document.head.append(l)}

function roleOf(r){if(r.category==='Execution')return'exec';return{manager:'manager',guard:'guard',teacher:'teacher',doctor:'doctor',judge:'court'}[String(r.author_role||'').toLowerCase()]||'seven'}
const KIND={court:['COURT ORDER','คำสั่งศาล'],exec:['EXECUTION NOTICE','ประกาศวันประหาร'],seven:['OFFICIAL NOTICE','ประกาศทางการ'],guard:['GUARD BROADCAST','ประกาศจากผู้คุม'],teacher:['CLASSROOM NEWS','ข่าวจากครู'],manager:['MANAGER ARCHIVE','ประกาศจากผู้จัดการ'],doctor:['INFIRMARY NOTICE','ประกาศจากห้องพยาบาล']};

function render(){
  if(!queue.length){if(root){root.classList.add('out');const r=root;setTimeout(()=>r.remove(),300);root=null}return}
  css();
  if(!root){root=document.createElement('aside');root.className='ap14p';root.setAttribute('data-no-translate','');root.setAttribute('translate','no');root.setAttribute('aria-live','polite');document.body.append(root)}
  const a=queue[0],k=roleOf(a),n=queue.length;
  const date=a.publish_at?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(a.publish_at)):'';
  const ghosts=queue.slice(1,3).map((g,i)=>`<div class="ap14p-ghost k-${roleOf(g)}" style="--i:${i+1}"></div>`).join('');
  root.innerHTML=`${ghosts}<article class="ap14p-card k-${k}">
    <button class="ap14p-x" type="button" aria-label="${T('Close all','ปิดทั้งหมด')}">✕</button>
    <div class="ap14p-top"><span class="ap14p-kind">${k==='guard'?'⚠ ':k==='exec'?'■ ':k==='teacher'?'♡ ':''}${T(...KIND[k])}</span><span class="ap14p-n">${n>1?T(`1 of ${n}`,`1 / ${n} ฉบับ`):T('NEW','ใหม่')}</span></div>
    <h3>${esc(a.title)}</h3>
    <p class="ap14p-meta">${esc(a.author_role)} · ${esc(a.category||'')} · ${esc(date)}</p>
    <div class="ap14p-act"><button type="button" class="ap14p-read">${T('Read now','อ่านเลย')}</button><button type="button" class="ap14p-later">${T('Later','ไว้ทีหลัง')}</button></div>
  </article>`;
  root.querySelector('.ap14p-read').onclick=()=>readNow(a);
  root.querySelector('.ap14p-later').onclick=()=>{later.add(a.id);saveLater();next()};
  root.querySelector('.ap14p-x').onclick=()=>{queue.forEach(x=>later.add(x.id));saveLater();queue=[];render()};
  chime(k);
}
function next(){const c=root&&root.querySelector('.ap14p-card');queue.shift();if(c){c.classList.add('gone');setTimeout(render,260)}else render()}

async function readNow(a){
  const b=root.querySelector('.ap14p-read');b.disabled=true;b.textContent='…';
  try{
    await ensurePaper();
    const g=await db.rpc('custia_announcement_get',{p_id:a.id});if(g.error)throw g.error;
    const row=g.data;if(!row){next();return}
    let imgUrl='';if(row.attachment_path){const r=await db.storage.from('custia-announcements').createSignedUrl(row.attachment_path,600);if(r.data)imgUrl=r.data.signedUrl}
    window.custiaPaper14.open(row,{imgUrl,canDelete:!!row.can_delete,onDelete:async()=>{const r=await db.rpc('custia_announcement_delete',{p_id:row.id});if(r.error)throw Error(r.error.message);window.dispatchEvent(new Event('custia-ann-read'))}});
    await db.rpc('custia_announcement_read',{p_id:a.id});window.dispatchEvent(new Event('custia-ann-read'));
    next();
  }catch(e){b.disabled=false;b.textContent=T('Read now','อ่านเลย');console.warn('[ann-popup14]',e)}
}

let ac=null,lastChime='';
function chime(k){const a=queue[0];if(!a||lastChime===a.id)return;lastChime=a.id;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;const t=ac.currentTime;
    const notes=k==='exec'?[220,165]:[740,988];notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=k==='exec'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.14);g.gain.exponentialRampToValueAtTime(.08,t+i*.14+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.14+.4);o.connect(g).connect(ac.destination);o.start(t+i*.14);o.stop(t+i*.14+.42)})}catch(e){}}
document.addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){}},{once:true,passive:true});

async function refresh(){
  if(busy)return;busy=true;
  try{
    const s=(await db.auth.getSession()).data.session;const id=s?.user?.id||null;
    if(id!==uid){uid=id;queue=[];render()}
    if(!uid)return;
    const r=await db.rpc('custia_announcement_notifications',{p_limit:30,p_offset:0});if(r.error)throw r.error;
    const have=new Set(queue.map(x=>x.id));
    const fresh=(r.data||[]).filter(x=>!x.is_read&&!later.has(x.id)&&!have.has(x.id));
    // execution notices first, then newest
    fresh.sort((a,b)=>(roleOf(b)==='exec')-(roleOf(a)==='exec')||Date.parse(b.publish_at)-Date.parse(a.publish_at));
    const changed=fresh.length>0;
    queue=queue.filter(x=>(r.data||[]).some(y=>y.id===x.id&&!y.is_read)).concat(fresh);
    if(changed||!queue.length)render();
  }catch(e){console.warn('[ann-popup14]',e)}finally{busy=false}
}
window.addEventListener('custia-ann-read',()=>setTimeout(refresh,400));
db.auth.onAuthStateChange(()=>setTimeout(refresh,0));
setTimeout(refresh,900);setInterval(refresh,45000);
