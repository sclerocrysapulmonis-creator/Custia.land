/* CUSTIA Stage 14.30 — test profiles ("play as") for the two test accounts only (saynis.ai, pulnis_8).
   Pick which character / rank you are acting as; the account's rank switches to match, so a prisoner
   profile can call a doctor, a doctor profile sees Prisoner Health, etc. Everyone else never sees this. */
import {db} from './mail-notifications948.js?v=1415';
const TH=()=>document.documentElement.lang==='th';
const T=(en,th)=>TH()?th:(window.custiaKoT?window.custiaKoT(en):en);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL={Prisoner:'#d0d0d0',Guard:'#b07cff',Teacher:'#f0558c',Doctor:'#2fb08f',Manager:'#e3c26a',Judge:'#7FA08E',Clairvoyant:'#8ab4ff'};
const TH_ROLE={Prisoner:'นักโทษ',Guard:'ผู้คุม',Teacher:'ครู',Doctor:'หมอ',Manager:'ผู้จัดการ',Judge:'ผู้พิพากษา',Clairvoyant:'ผู้หยั่งรู้'};
const roleName=r=>TH()?TH_ROLE[r]||r:String(r).toUpperCase();
let S=null,uid=null;

const css=`.pf14-chip{position:fixed;left:12px;bottom:118px;z-index:9990;display:flex;align-items:center;gap:8px;max-width:min(260px,70vw);padding:6px 12px 6px 6px;border-radius:999px;background:rgba(14,14,16,.88);color:#fff;border:1px solid rgba(255,255,255,.25);font:600 12px system-ui;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.35)}
.pf14-chip img,.pf14-chip i{width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid var(--c);flex:none;background:#333}
.pf14-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf14-chip small{display:block;font:700 9.5px ui-monospace,Menlo,monospace;letter-spacing:.14em;color:var(--c)}
dialog.pf14{border:0;padding:0;background:transparent;width:min(560px,94vw);color:#111}
dialog.pf14::backdrop{background:rgba(6,6,8,.75);backdrop-filter:blur(4px)}
.pf14 form{background:#f5f4f0;border-radius:18px;padding:18px;display:grid;gap:12px;font:15px/1.45 system-ui;max-height:90vh;overflow:auto;text-align:left}
.pf14 .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.pf14 .hd small{display:block;font:700 10px ui-monospace,Menlo,monospace;letter-spacing:.22em;color:#888}
.pf14 .hd b{font:800 22px system-ui}
.pf14 .x{width:36px;height:36px;border-radius:50%;border:0;background:#e3e1da;cursor:pointer;color:#111}
.pf14 p{margin:0;color:#666;font-size:13px}
.pf14 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.pf14 .opt{display:grid;justify-items:center;gap:6px;padding:14px 10px;border-radius:14px;border:2px solid #ddd;background:#fff;cursor:pointer;text-align:center;font:inherit;color:#111;position:relative}
.pf14 .opt img,.pf14 .opt i{width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid var(--c);background:#e8e6e0;display:grid;place-items:center;font-style:normal;font-size:24px}
.pf14 .opt b{font:700 14px system-ui}.pf14 .opt small{font:700 10px ui-monospace,Menlo,monospace;letter-spacing:.16em;color:#555;background:color-mix(in srgb,var(--c) 30%,#fff);padding:2px 8px;border-radius:999px}
.pf14 .opt[aria-pressed=true]{border-color:#111;box-shadow:0 0 0 3px var(--c)}
.pf14 .opt[aria-pressed=true]::after{content:'✓';position:absolute;right:10px;top:8px;font-weight:800}
.pf14 h4{margin:4px 0 0;font:700 11px ui-monospace,Menlo,monospace;letter-spacing:.2em;color:#888}
.pf14 .err{color:#b3002c;font-size:13px}`;
function style(){if(document.getElementById('pf14css'))return;const s=document.createElement('style');s.id='pf14css';s.textContent=css;document.head.append(s)}

const current=()=>{const c=(S.characters||[]).find(x=>x.id===S.acting_character);return c?{name:c.name,role:c.role,portrait:c.portrait}:{name:S.acting_role?(TH()?'ไม่มีตัวละคร':'No character'):'—',role:S.acting_role||S.role||'Prisoner',portrait:''}};
function chip(){let c=document.querySelector('.pf14-chip');if(!c){c=document.createElement('button');c.type='button';c.className='pf14-chip';c.setAttribute('translate','no');c.onclick=pick;document.body.append(c)}
  const cur=current();c.style.setProperty('--c',COL[cur.role]||'#999');
  c.innerHTML=`${cur.portrait?`<img src="${esc(cur.portrait)}" alt="">`:'<i></i>'}<span><small>${T('PLAYING AS','เล่นในนาม')} · ${esc(roleName(cur.role))}</small>${esc(cur.name)}</span>`}

async function act(role,character){const r=await db.rpc('custia_tester14_act',{p_role:role,p_character:character||null});if(r.error)throw r.error;
  try{for(const k of Object.keys(sessionStorage))if(k.startsWith('custia-staff-')||k==='custia-theme14')sessionStorage.removeItem(k);
    if(role!=='Prisoner')sessionStorage.setItem('custia-staff-'+uid,'on');sessionStorage.setItem('custia.profile14.picked','1')}catch(e){}
  location.reload()}

function pick(){style();const d=document.createElement('dialog');d.className='pf14';d.setAttribute('translate','no');
  const chars=S.characters||[];const ranks=['Judge','Clairvoyant','Manager','Doctor','Guard','Teacher','Prisoner'];
  const opt=(id,name,role,portrait,on)=>`<button type="button" class="opt" data-id="${id||''}" data-role="${role}" style="--c:${COL[role]||'#999'}" aria-pressed="${on}">${portrait?`<img src="${esc(portrait)}" alt="">`:`<i>${role==='Prisoner'?'⛓':'★'}</i>`}<b>${esc(name)}</b><small>${esc(roleName(role))}</small></button>`;
  d.innerHTML=`<form method="dialog"><div class="hd"><div><small>TEST PROFILE · โปรไฟล์ทดสอบ</small><b>${T('Who are you playing as?','จะเล่นในนามใคร?')}</b></div><button type="button" class="x" aria-label="Close">✕</button></div>
   <p>${T('Your rank on the site switches to match the profile (only for test accounts).','สิทธิ์ยศบนเว็บจะเปลี่ยนตามโปรไฟล์ที่เลือก (เฉพาะแอคทดสอบ)')}</p>
   <h4>${T('MY CHARACTERS','ตัวละครของฉัน')}</h4><div class="grid">${chars.map(c=>opt(c.id,c.name,c.role,c.portrait,c.id===S.acting_character)).join('')||`<p>${T('No characters yet.','ยังไม่มีตัวละคร')}</p>`}</div>
   <h4>${T('RANK ONLY (no character)','ยศอย่างเดียว (ไม่มีตัวละคร)')}</h4><div class="grid">${ranks.map(r=>opt('',roleName(r),r,'',!S.acting_character&&S.acting_role===r)).join('')}</div>
   <p class="err"></p></form>`;
  document.body.append(d);d.showModal();d.querySelector('.x').onclick=()=>{d.close();d.remove()};
  d.querySelector('form').addEventListener('click',async e=>{const b=e.target.closest('.opt');if(!b)return;d.querySelectorAll('.opt').forEach(x=>x.disabled=true);b.querySelector('b').textContent='…';
    try{await act(b.dataset.role,b.dataset.id)}catch(err){d.querySelector('.err').textContent=err.message||String(err);d.querySelectorAll('.opt').forEach(x=>x.disabled=false)}});
}

async function init(){const s=(await db.auth.getSession()).data.session;if(!s)return;uid=s.user.id;
  const r=await db.rpc('custia_tester14_state');if(r.error||!r.data?.tester)return;S=r.data;
  await Promise.all((S.characters||[]).map(async c=>{if(c.portrait&&!/^(https?:|data:)/.test(c.portrait)){try{const q=await db.storage.from('custia-portraits').createSignedUrl(c.portrait,3600);c.portrait=q.data?.signedUrl||''}catch(e){c.portrait=''}}}));
  style();chip();
  // opening the Database asks once per session which profile to use
  let picked=false;try{picked=sessionStorage.getItem('custia.profile14.picked')==='1'}catch(e){}
  if(/database(\.html)?$/.test(location.pathname)&&!picked){try{sessionStorage.setItem('custia.profile14.picked','1')}catch(e){}setTimeout(pick,600)}}
init().catch(e=>console.warn('[profile14]',e));
window.custiaProfile14={open:()=>S&&pick()};
