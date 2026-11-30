import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const db=createClient('https://mtupbtlqbjtladkogjrq.supabase.co','sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu');
export function applyRole(role){const theme={'Guard':'guard','Teacher':'teacher','Judge':'manager','Manager':'manager','Special Manager':'manager','Clairvoyant':'clairvoyant','Doctor':'doctor','Judge':'judge'}[role];const h=document.documentElement;if(theme){h.dataset.personnel=theme;h.dataset.staffRole=role;try{sessionStorage.setItem('custia-theme14',theme)}catch{}}else{delete h.dataset.personnel;delete h.dataset.staffRole;try{sessionStorage.removeItem('custia-theme14')}catch{}}}
async function refresh(){const {data}=await db.auth.getSession();const u=data?.session?.user;if(!u||sessionStorage.getItem('custia-staff-'+u.id)!=='on'){applyRole(null);return}const r=await db.rpc('custia_staff_role');applyRole(r.error?null:r.data)}
window.addEventListener('custia-personnel',e=>applyRole(e.detail));window.addEventListener('pageshow',refresh);refresh();

db.auth.onAuthStateChange(()=>{setTimeout(refresh,0)});
