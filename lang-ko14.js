/* CUSTIA Stage 14.29 — extra display language: Korean (한국어), chosen in Account → Language settings.
   The EN / TH buttons stay as they are. Korean is a machine translation of the English page (Google
   Website Translator), so it is good for showing the site, not for exact wording. */
(function(){
if(window.custiaKo14)return;
const KEY='custia.lang2';
const get=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return''}};
const setCookie=v=>{const exp=v?'':';expires=Thu, 01 Jan 1970 00:00:00 GMT';const h=location.hostname;
  document.cookie='googtrans='+(v||'')+';path=/'+exp;document.cookie='googtrans='+(v||'')+';path=/;domain='+h+exp;
  const parts=h.split('.');if(parts.length>2)document.cookie='googtrans='+(v||'')+';path=/;domain=.'+parts.slice(-2).join('.')+exp;};
function enableKo(){try{localStorage.setItem(KEY,'ko');localStorage.setItem('custia.language','en')}catch(e){}setCookie('/en/ko');location.reload()}
function disableKo(lang){try{localStorage.removeItem(KEY);if(lang)localStorage.setItem('custia.language',lang)}catch(e){}setCookie('');location.reload()}
window.custiaKo14={enable:enableKo,disable:disableKo,active:()=>get()==='ko'};

const style=document.createElement('style');
style.textContent=`.goog-te-banner-frame,iframe.skiptranslate,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame,.goog-tooltip,.goog-te-spinner-pos,#gt14{display:none!important}
body{top:0!important;position:static}html.translated-ltr body,html.translated-rtl body{top:0!important}
.goog-text-highlight{background:none!important;box-shadow:none!important}
#custia-lang .ko14-pill{display:inline-flex;align-items:center;justify-content:center;font:700 12px system-ui;padding:0 10px;background:#fff;color:#111;border-left:1px solid rgba(0,0,0,.15)}
.lang14{margin:24px auto;max-width:560px;border:1px solid currentColor;padding:18px;border-radius:12px;text-align:left}
.lang14 h2{margin:0 0 4px;font-size:18px;letter-spacing:.08em}
.lang14 p{margin:0 0 12px;font-size:13px;opacity:.75}
.lang14 .opts{display:grid;gap:8px}
.lang14 label{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1.5px solid rgba(127,127,127,.4);border-radius:10px;cursor:pointer;font-size:15px}
.lang14 label:has(input:checked){border-color:currentColor;background:rgba(127,127,127,.12)}
.lang14 input{width:18px;height:18px;margin:0}
.lang14 small{display:block;font-size:11.5px;opacity:.65}`;
document.head.append(style);

if(get()==='ko'){
  document.documentElement.setAttribute('data-lang2','ko');
  if(!/googtrans=\/en\/ko/.test(document.cookie))setCookie('/en/ko');
  const host=document.createElement('div');host.id='gt14';(document.body||document.documentElement).append(host);
  window.googleTranslateElementInit=function(){try{new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:'ko',autoDisplay:false},'gt14')}catch(e){console.warn('[ko14]',e)}};
  const s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';s.async=true;
  s.onerror=()=>console.warn('[ko14] translator could not load');document.head.append(s);
  // EN / TH buttons still work: pressing one leaves Korean and switches to that language
  const hook=()=>{const box=document.getElementById('custia-lang');if(!box){return setTimeout(hook,300)}
    box.setAttribute('translate','no');box.classList.add('notranslate');
    if(!box.querySelector('.ko14-pill')){const p=document.createElement('span');p.className='ko14-pill';p.textContent='한';p.title='한국어 (Korean)';box.append(p)}
    box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
    box.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();disableKo(b.dataset.lang)},true)};
  hook();
}

/* settings card on the Account page */
function card(){
  if(!/\/portal(\.html)?$/.test(location.pathname)||document.querySelector('.lang14'))return;
  const main=document.querySelector('main');if(!main)return;
  const cur=get()==='ko'?'ko':(localStorage.getItem('custia.language')||'en');
  const sec=document.createElement('section');sec.className='lang14 notranslate';sec.setAttribute('translate','no');sec.setAttribute('data-no-translate','');
  sec.innerHTML=`<h2>LANGUAGE · ภาษา · 언어</h2><p>Choose the display language. EN / TH buttons on every page still work. · เลือกภาษาที่แสดงบนเว็บ</p>
   <div class="opts">
    <label><input type="radio" name="lang14" value="en" ${cur==='en'?'checked':''}> English</label>
    <label><input type="radio" name="lang14" value="th" ${cur==='th'?'checked':''}> ไทย (Thai)</label>
    <label><input type="radio" name="lang14" value="ko" ${cur==='ko'?'checked':''}> <span>한국어 (Korean)<small>자동 번역 · Machine translation of the English page</small></span></label>
   </div>`;
  sec.addEventListener('change',e=>{const v=e.target.value;if(v==='ko'){enableKo();return}
    if(get()==='ko'){disableKo(v);return}
    try{localStorage.setItem('custia.language',v)}catch(x){}const b=document.querySelector(`#custia-lang [data-lang="${v}"]`);if(b)b.click();else location.reload()});
  main.append(sec);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',card);else card();
})();
