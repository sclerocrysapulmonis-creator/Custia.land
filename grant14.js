/* CUSTIA Stage 14.25 — "Add Custia" for roleplay (Mission page).
   Manager / Clairvoyant / Judge / Guard can give 1–20 Custia to a prisoner with a reason. Every grant is logged. */
import {db} from './mail-notifications948.js?v=1415';
const ALLOWED=['manager','clairvoyant','judge','guard'];
const TH=()=>document.documentElement.lang==='th';
const T=(en,th)=>TH()?th:(window.custiaKoT?window.custiaKoT(en):en);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let dlg,list=[],pick=null,amt=1;

function css(){if(document.querySelector('link[href^="grant14.css"]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='grant14.css?v=3';document.head.append(l)}
function coin(){try{const a=new (window.AudioContext||window.webkitAudioContext)(),t=a.currentTime;[988,1319,1760].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.07);g.gain.exponentialRampToValueAtTime(.09,t+i*.07+.01);g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.35);o.connect(g).connect(a.destination);o.start(t+i*.07);o.stop(t+i*.07+.4)})}catch(e){}}

function build(){
  css();dlg=document.createElement('dialog');dlg.className='g14';dlg.setAttribute('translate','no');
  dlg.innerHTML=`<form method="dialog" class="g14-box">
    <header><div><small>CUSTIA · ROLEPLAY</small><h2>${T('Add Custia','เพิ่มคัสเตีย')}</h2></div><button type="button" class="g14-x" aria-label="Close">✕</button></header>
    <p class="g14-sub">${T('Give Custia straight to a prisoner for something that happened in roleplay. No mission needed.','ให้คัสเตียกับนักโทษโดยตรงจากเหตุการณ์ในโรล ไม่ต้องทำภารกิจ')}</p>
    <label class="g14-l">${T('Prisoner','นักโทษ')}<input class="g14-q" type="search" placeholder="${T('Search name or number','ค้นหาชื่อหรือหมายเลข')}" autocomplete="off"></label>
    <div class="g14-list" role="listbox"></div>
    <label class="g14-l">${T('Amount','จำนวน')}</label>
    <div class="g14-amt"><button type="button" data-d="-1" aria-label="-">−</button><output>1</output><button type="button" data-d="1" aria-label="+">+</button>
      <span class="g14-chips">${[1,3,5,10,20].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('')}</span></div>
    <label class="g14-l">${T('Reason (shown in the log)','เหตุผล (บันทึกไว้ในประวัติ)')}<textarea class="g14-r" maxlength="200" rows="2" placeholder="${T('e.g. Won the card game in the yard scene','เช่น ชนะการพนันไพ่ในโรลที่ลานกว้าง')}"></textarea></label>
    <div class="g14-sum"></div>
    <div class="g14-err" role="alert"></div>
    <button type="button" class="g14-go" disabled>${T('Add Custia','เพิ่มคัสเตีย')}</button>
    <details class="g14-log"><summary>${T('Recent grants','ประวัติการเพิ่มล่าสุด')}</summary><ol></ol></details>
  </form>`;
  document.body.append(dlg);
  const $=s=>dlg.querySelector(s);
  $('.g14-x').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('.g14-q').oninput=renderList;
  $('.g14-list').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;pick=list.find(x=>x.id===b.dataset.id);renderList();sum()};
  $('.g14-amt').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)amt=Math.min(20,Math.max(1,amt+ +b.dataset.d));if(b.dataset.n)amt=+b.dataset.n;sum()};
  $('.g14-r').oninput=sum;
  $('.g14-go').onclick=go;
  $('.g14-log').addEventListener('toggle',e=>{if(e.target.open)log()});
}
function renderList(){const q=dlg.querySelector('.g14-q').value.trim().toLowerCase();
  const L=list.filter(x=>!q||String(x.alias||'').toLowerCase().includes(q)||String(x.number||'').includes(q)).slice(0,60);
  dlg.querySelector('.g14-list').innerHTML=L.length?L.map(x=>`<button type="button" role="option" data-id="${x.id}" aria-selected="${pick&&pick.id===x.id}"><b>${esc(x.alias)}</b><span>#${esc(x.number)}</span><em>${x.balance} C</em></button>`).join(''):`<p>${T('No prisoner found','ไม่พบนักโทษ')}</p>`}
function sum(){const $=s=>dlg.querySelector(s);$('.g14-amt output').textContent=amt;
  dlg.querySelectorAll('.g14-chips button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.n===amt)));
  const ok=pick&&$('.g14-r').value.trim().length>=2;
  $('.g14-sum').innerHTML=pick?`<b>${esc(pick.alias)}</b> #${esc(pick.number)} · ${pick.balance} → <strong>${pick.balance+amt}</strong> Custia`:'';
  $('.g14-go').disabled=!ok;$('.g14-go').textContent=pick?T(`Add ${amt} Custia to ${pick.alias}`,`เพิ่ม ${amt} คัสเตียให้ ${pick.alias}`):T('Add Custia','เพิ่มคัสเตีย');$('.g14-err').textContent=''}
async function go(){const $=s=>dlg.querySelector(s),b=$('.g14-go');b.disabled=true;
  const r=await db.rpc('custia_grant14',{p_character:pick.id,p_amount:amt,p_reason:$('.g14-r').value.trim()});
  if(r.error){$('.g14-err').textContent=r.error.message;b.disabled=false;return}
  coin();pick.balance=r.data.balance;$('.g14-sum').innerHTML=`✓ ${T('Done','เรียบร้อย')} — <b>${esc(pick.alias)}</b> ${T('now has','มี')} <strong>${pick.balance}</strong> Custia`;
  $('.g14-r').value='';amt=1;$('.g14-amt output').textContent=1;dlg.querySelectorAll('.g14-chips button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.n==='1')));renderList();b.textContent=T('Add Custia','เพิ่มคัสเตีย');
  if($('.g14-log').open)log();window.dispatchEvent(new Event('custia-wallet-changed'))}
async function log(){const ol=dlg.querySelector('.g14-log ol');const r=await db.rpc('custia_grant14_log',{p_limit:15});
  ol.innerHTML=(r.data||[]).map(x=>`<li><b>+${x.amount}</b> ${esc(x.alias)} #${esc(x.number)} <span>· ${esc(x.granter_role)} · ${new Date(x.created_at).toLocaleString(TH()?'th-TH':'en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span><i>${esc(x.reason)}</i></li>`).join('')||`<li>${T('No grants yet','ยังไม่มีประวัติ')}</li>`}
async function open(){if(!dlg)build();pick=null;amt=1;dlg.querySelector('.g14-q').value='';dlg.querySelector('.g14-r').value='';
  dlg.querySelector('.g14-list').innerHTML='<p>…</p>';sum();dlg.showModal();
  const r=await db.rpc('custia_ranking938');list=(r.data||[]).sort((a,b)=>String(a.alias).localeCompare(String(b.alias)));renderList()}

async function init(){
  const s=(await db.auth.getSession()).data.session;if(!s)return;
  const st=await db.rpc('custia_staff_state');const role=String(st.data?.role||'').toLowerCase();
  if(!st.data?.active||!ALLOWED.includes(role))return;
  const wrap=document.querySelector('.mission-create-wrap');if(!wrap||wrap.querySelector('.g14-open'))return;
  css();const b=document.createElement('button');b.type='button';b.className='g14-open';b.textContent=T('+ Add Custia','+ เพิ่มคัสเตีย');b.onclick=open;wrap.append(b);
  new MutationObserver(()=>{b.textContent=T('+ Add Custia','+ เพิ่มคัสเตีย')}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
init().catch(e=>console.warn('[grant14]',e));
