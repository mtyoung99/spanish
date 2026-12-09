/* Shared screen pieces: tappable Spanish words, the word pop-up, accent keys, sheets and toasts. */
const ICON={
  spk:'<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  slow:'<svg class="i" viewBox="0 0 24 24"><path d="M3 17c0-4 3-7 7-7s7 3 7 7z"/><path d="M17 15h2.5a1.5 1.5 0 0 0 0-3H17"/><path d="M6 17v2M14 17v2"/><circle cx="10" cy="7" r="1" fill="currentColor"/></svg>',
  mic:'<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  check:'<svg class="i" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>',
  x:'<svg class="i" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  chev:'<svg class="i" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
  down:'<svg class="i" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  lock:'<svg class="i" viewBox="0 0 24 24" style="width:18px;height:18px"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  flame:'<svg viewBox="0 0 24 24"><path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.4 1.2-4 2.5-5.2.2 1.7 1 2.8 2 3.2C11 8 11.5 5 12 2z" fill="#f2a922"/><path d="M12 22a3 3 0 0 1-3-3c0-1.8 1.4-2.8 2.2-3.8.2 1 .8 1.6 1.4 1.8.2-1.2.6-2 1-2.6.8 1.2 1.4 2.4 1.4 4.6a3 3 0 0 1-3 3z" fill="#e2552b"/></svg>',
  flameOff:'<svg viewBox="0 0 24 24"><path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.4 1.2-4 2.5-5.2.2 1.7 1 2.8 2 3.2C11 8 11.5 5 12 2z" fill="#b9b3a6"/></svg>',
  snow:'<svg viewBox="0 0 24 24"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" stroke="#4aa3df" stroke-width="2" stroke-linecap="round"/></svg>',
  review:'<svg class="i" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
  weak:'<svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 7v6M12 16v.5"/></svg>',
  match:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="7" rx="2"/><rect x="14" y="13" width="7" height="7" rx="2"/><path d="M10 7.5h2a2 2 0 0 1 2 2v3.5"/><path d="m12 11 2 2 2-2"/></svg>',
  verb:'<svg class="i" viewBox="0 0 24 24"><path d="M4 6h10M4 12h7M4 18h10"/><path d="m15 15 3 3 4-6"/></svg>',
  ear:'<svg class="i" viewBox="0 0 24 24"><path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 17 14 18a3 3 0 0 1-6 0"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3"/></svg>',
  num:'<svg class="i" viewBox="0 0 24 24"><path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/></svg>',
  clock:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
  book:'<svg class="i" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/></svg>',
  table:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/></svg>'
};
let VIEW='talk';
const TABS=['talk','home','prac','words','prog'];
function show(v){
  VIEW=v;
  for(const id of ['talk','home','prac','words','prog','ex','talkx','fin'])$(id).hidden=id!==v;
  $('nav').hidden=!TABS.includes(v);
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  hidePop();
}
/* ---------- tappable Spanish: each word shows its meaning ---------- */
const PHRASES=(()=>{const m=new Map();for(const it of CO.ITEMS.values()){const k=CHK.base(it.es);if(k.includes(' '))m.set(k,it)}return m})();
function wordify(text){
  // keep punctuation outside the tappable spans
  return esc(text).replace(/[A-Za-zÁÉÍÓÚÑÜáéíóúñü']+/g,w=>`<span class="w" data-w="${w}">${w}</span>`);
}
function glossFor(el){
  const w=CHK.base(el.dataset.w);
  // a phrase this word belongs to, e.g. "buenos días"
  const sibs=[...el.parentNode.querySelectorAll('.w')],i=sibs.indexOf(el);
  for(let len=4;len>=2;len--)for(let s=Math.max(0,i-len+1);s<=i;s++){
    const seg=sibs.slice(s,s+len);if(seg.length<len)continue;const k=CHK.base(seg.map(x=>x.dataset.w).join(' '));
    if(PHRASES.has(k)){const it=PHRASES.get(k);return{els:seg,es:it.es,en:it.en}}
  }
  return{els:[el],es:el.dataset.w,en:CO.GLOSS.get(w)||CO.GLOSS.get(CHK.noAcc(w))||'(no look-up for this word yet)'};
}
let popEls=[];
function hidePop(){$('pop').hidden=true;popEls.forEach(e=>e.classList.remove('hit'));popEls=[]}
document.addEventListener('click',e=>{
  const w=e.target.closest('.w');
  if(!w){if(!e.target.closest('#pop'))hidePop();return}
  e.stopPropagation();hidePop();
  const g=glossFor(w);popEls=g.els;popEls.forEach(x=>x.classList.add('hit'));
  const p=$('pop');p.innerHTML=`<b>${esc(g.es)}</b>${esc(g.en)}`;p.hidden=false;
  const r=w.getBoundingClientRect(),pr=p.getBoundingClientRect();
  let x=Math.min(innerWidth-pr.width-8,Math.max(8,r.left+r.width/2-pr.width/2)),y=r.bottom+8;if(y+pr.height>innerHeight-8)y=r.top-pr.height-8;
  p.style.left=x+'px';p.style.top=y+'px';
  VOICE.speak(g.es);
},true);
/* ---------- accent keys for typed answers ---------- */
function accentKeys(input){
  const d=document.createElement('div');d.className='acc';d.setAttribute('aria-label','Spanish letters');
  d.innerHTML=['á','é','í','ó','ú','ñ','ü','¿','¡'].map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('');
  d.addEventListener('pointerdown',e=>e.preventDefault()); // keep the keyboard open
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;
    const s=input.selectionStart??input.value.length,t=input.selectionEnd??s;
    // a capital after the start or a full stop
    const cap=input.value.slice(0,s).trim()===''&&input.dataset.cap==='1'&&!/[¿¡]/.test(c);
    const ch=cap?c.toUpperCase():c;
    input.value=input.value.slice(0,s)+ch+input.value.slice(t);input.focus();input.setSelectionRange(s+1,s+1);input.dispatchEvent(new Event('input'))});
  return d;
}
/* ---------- bottom sheet ---------- */
function sheet(html,onOpen){$('sheetIn').innerHTML=html;$('sheet').hidden=false;$('sheetIn').scrollTop=0;if(onOpen)onOpen($('sheetIn'))}
const closeSheet=()=>{$('sheet').hidden=true;VOICE.stop()};
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))closeSheet()});
let toastT=null;function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
/* a speaker button that says text */
const spkBtn=(text,slow)=>`<button class="spk${slow?' slow':''}" data-say="${esc(text)}"${slow?' data-slow="1"':''} aria-label="${slow?'Hear it slowly':'Hear it'}">${slow?ICON.slow:ICON.spk}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;b.classList.add('on');VOICE.speak(b.dataset.say,{slow:!!b.dataset.slow}).then(()=>b.classList.remove('on'))});
function levelBars(lv){return`<span class="lv l${lv}" aria-label="${SRS.LEVELS[lv]}">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</span>`}
