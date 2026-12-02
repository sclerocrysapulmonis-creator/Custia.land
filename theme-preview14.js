/* CUSTIA Stage 14.33/14.38 — theme preview for guests and admins only.
   Lets anyone look at the site in each personnel theme (looks only — no staff powers). */
(function(){
if(window.custiaThemePreview14)return;
const H=document.documentElement,KEY='custia.themePreview';
const TH=()=>H.lang==='th';const T=(en,th)=>TH()?th:(window.custiaKoT?window.custiaKoT(en):en);
const OPTS=[['','PRISONER','นักโทษ','#e0003c'],['guard','GUARD','ผู้คุม','#b07cff'],['teacher','TEACHER','ครู','#f0558c'],['doctor','DOCTOR','หมอ','#b71c1c'],['manager','MANAGER','ผู้จัดการ','#e8e6e0'],['judge','JUDGE','ผู้พิพากษา','#7FA08E'],['clairvoyant','CLAIRVOYANT','ผู้หยั่งรู้','#8ab4ff']];
const get=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return''}};
const css=`.tp14-chip{position:fixed;left:12px;bottom:118px;z-index:9989;display:flex;align-items:center;gap:8px;padding:7px 12px 7px 8px;border-radius:999px;background:rgba(14,14,16,.86);color:#fff;border:1px solid rgba(255,255,255,.25);font:700 11px ui-monospace,Menlo,monospace;letter-spacing:.14em;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.35)}
.tp14-chip i{width:16px;height:16px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px rgba(255,255,255,.6)}
.tp14-chip.up{bottom:172px}
.tp14-sheet{position:fixed;left:12px;bottom:166px;z-index:9991;width:min(300px,calc(100vw - 24px));background:#f6f5f1;color:#111;border-radius:16px;padding:14px;box-shadow:0 20px 40px rgba(0,0,0,.4);font:14px/1.4 system-ui;text-align:left}
.tp14-sheet.up{bottom:220px}
.tp14-sheet[hidden]{display:none}
.tp14-sheet b{display:block;font:800 15px system-ui;margin-bottom:2px}
.tp14-sheet p{margin:0 0 10px;font-size:12px;color:#666}
.tp14-sheet .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.tp14-sheet button{display:flex;align-items:center;gap:8px;border:1.5px solid #ddd;background:#fff;border-radius:10px;padding:9px 10px;font:700 11.5px ui-monospace,Menlo,monospace;letter-spacing:.08em;color:#111;cursor:pointer;text-align:left}
.tp14-sheet button i{flex:none;width:14px;height:14px;border-radius:50%;background:var(--c);box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.tp14-sheet button[aria-pressed=true]{border-color:#111;box-shadow:0 0 0 2px var(--c)}
html body .tp14-sheet button{background:#fff!important;color:#111!important;border:1.5px solid #ddd!important;border-radius:10px!important;font:700 11.5px ui-monospace,Menlo,monospace!important;text-transform:none!important}
html body .tp14-sheet button[aria-pressed=true]{border-color:#111!important}
html body .tp14-sheet b,html body .tp14-sheet p{color:#111!important;font-family:system-ui!important}html body .tp14-sheet p{color:#666!important}
html body .tp14-chip{background:rgba(14,14,16,.86)!important;color:#fff!important;border:1px solid rgba(255,255,255,.25)!important;border-radius:999px!important}`;
let chip,sheet;
function build(){if(chip)return;const st=document.createElement('style');st.textContent=css;document.head.append(st);
  chip=document.createElement('button');chip.type='button';chip.className='tp14-chip';chip.setAttribute('translate','no');chip.setAttribute('data-no-translate','');
  sheet=document.createElement('div');sheet.className='tp14-sheet';sheet.hidden=true;sheet.setAttribute('translate','no');sheet.setAttribute('data-no-translate','');
  document.body.append(chip,sheet);
  chip.onclick=()=>{draw();sheet.hidden=!sheet.hidden};
  document.addEventListener('pointerdown',e=>{if(!sheet.hidden&&!sheet.contains(e.target)&&!chip.contains(e.target))sheet.hidden=true});
  sheet.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;try{b.dataset.v?localStorage.setItem(KEY,b.dataset.v):localStorage.removeItem(KEY)}catch(x){}
    window.dispatchEvent(new CustomEvent('custia-personnel',{detail:null}));setTimeout(()=>{draw();sync()},60)})}
function draw(){const cur=get();const o=OPTS.find(x=>x[0]===cur)||OPTS[0];
  chip.style.setProperty('--c',o[3]);chip.innerHTML=`<i></i>${T('THEME','ธีม')} · ${TH()?o[2]:o[1]}`;
  sheet.innerHTML=`<b>${T('Theme preview','ดูธีมของแต่ละยศ')}</b><p>${T('Changes the look only — no staff access.','เปลี่ยนแค่หน้าตาเว็บ ไม่ได้ให้สิทธิ์ยศ')}</p><div class="g">${OPTS.map(x=>`<button type="button" data-v="${x[0]}" style="--c:${x[3]}" aria-pressed="${x[0]===cur}"><i></i>${TH()?x[2]:x[1]}</button>`).join('')}</div>`}
/* 14.38: only guests (signed out) and admins (PULMONIS, Lipponnz, nu99et_7) get the theme picker */
const SB='https://mtupbtlqbjtladkogjrq.supabase.co',KEYPUB='sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu';
let allowed=null,checking=null;
function token(){try{const v=JSON.parse(localStorage.getItem('sb-mtupbtlqbjtladkogjrq-auth-token')||'null');return v&&(v.access_token||v.currentSession?.access_token)||null}catch(e){return null}}
async function check(){const t=token();if(!t)return true;
  try{const r=await fetch(SB+'/rest/v1/rpc/custia_theme_admin14',{method:'POST',headers:{apikey:KEYPUB,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'});
    if(!r.ok)return false;return (await r.json())===true}catch(e){return false}}
function drop(){if(chip){chip.remove();sheet.remove();chip=sheet=null}
  if(get()){try{localStorage.removeItem(KEY)}catch(e){}window.dispatchEvent(new CustomEvent('custia-personnel',{detail:null}))}}
async function sync(){
  if(allowed===null){checking=checking||check();allowed=await checking;checking=null}
  if(!allowed){drop();return}
  const staff=!!H.dataset.staffRole;
  if(staff){if(chip){chip.remove();sheet.remove();chip=sheet=null}return}
  build();draw();const up=!!document.querySelector('.pf14-chip');chip.classList.toggle('up',up);sheet.classList.toggle('up',up)}
window.addEventListener('custia-theme-changed',()=>setTimeout(sync,30));
new MutationObserver(()=>{if(chip)draw()}).observe(H,{attributes:true,attributeFilter:['lang']});
const start=()=>setTimeout(sync,1200);
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
window.custiaThemePreview14={sync};
})();
