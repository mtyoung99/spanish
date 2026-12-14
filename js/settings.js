/* Small helpers and saved settings shared by every screen. */
const $=id=>document.getElementById(id);
const gid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const plural=(n,w,ws)=>n+' '+(n===1?w:(ws||w+'s'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Number(x).toLocaleString('en-US');
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function shiftDay(d,k){const[y,m,dd]=d.split('-').map(Number);return today(new Date(y,m-1,dd+k))}
function dayDiff(a,b){const p=x=>{const[y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((p(b)-p(a))/864e5)}
function niceDay(d){const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString([],{month:'short',day:'numeric'})}
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];

/* ---------- options ---------- */
// look
let OPT=Object.assign({theme:'talavera',bg:'',bgmove:true},store.get('sp-style-v1',{}));
// sound and voice. rate .9 is a little slower than natural speech, easier for learners
let SO=Object.assign({sfx:true,music:false,vol:.3,mute:false,voiceName:'',rate:.9,auto:true},store.get('sp-sound-v1',{}));
// how you learn
let LRN=Object.assign({goal:20,speak:true,listen:true,type:true,open:false,noSpeakUntil:0},store.get('sp-learn-v1',{}));
const saveOPT=()=>store.set('sp-style-v1',OPT),saveSO=()=>store.set('sp-sound-v1',SO),saveLRN=()=>store.set('sp-learn-v1',LRN);
const GOALS=[{xp:10,name:'Easy',min:'~5 min'},{xp:20,name:'Regular',min:'~10 min'},{xp:40,name:'Serious',min:'~20 min'},{xp:60,name:'Intense',min:'~30 min'}];

/* How big the phone's text setting makes text (1 = normal) */
function textScale(){
  const s=document.createElement('span');s.textContent='0';s.style.cssText='position:absolute;visibility:hidden;font:100px/1 Outfit,system-ui,sans-serif;white-space:nowrap';
  document.body.appendChild(s);const h=s.getBoundingClientRect().height;s.remove();
  return Math.max(1,Math.min(2.5,h/100||1));
}
/* a little buzz on a miss (phones only) */
function buzz(ms){if(!LRN.vib&&LRN.vib!==undefined)return;try{if(window.SpanishApp&&window.SpanishApp.vibrate)window.SpanishApp.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
