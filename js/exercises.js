/* Exercise types. Each one draws itself into the lesson screen and marks the answer.
   An exercise: {t, keys:[item keys it tests], render(body, api), grade() -> result}
   api: ready(bool) turns the Check button on; done(result) for exercises that mark themselves (match, speak).
   result: {ok, how, correct, en, say, user, per:[{k,ok,how}]} */
const EX=(()=>{
  const ITEMS=[...CO.ITEMS.values()];
  /* proper nouns keep their capital letter on word tiles */
  const PROPER_ES=new Set(),PROPER_EN=new Set(['I']);
  for(const s of CO.SENTS){
    s.es.split(' ').forEach((w,i,a)=>{const c=w.replace(/[¿¡?!.,;:"]/g,'');if(i>0&&!/[.?!]$/.test(a[i-1])&&/^[A-ZÁÉÍÓÚÑ]/.test(c))PROPER_ES.add(c)});
    s.en.split(' ').forEach((w,i,a)=>{const c=w.replace(/[?!.,;:"]/g,'');if(i>0&&!/[.?!]$/.test(a[i-1])&&/^[A-Z]/.test(c))PROPER_EN.add(c)});
  }
  for(const it of ITEMS)if(/^[A-ZÁÉÍÓÚ]/.test(it.es)&&!/[¿¡?!]/.test(it.es))it.es.split(' ').forEach(w=>PROPER_ES.add(w));
  function tokens(s,lang){
    const P=lang==='es'?PROPER_ES:PROPER_EN;
    return s.split(' ').map(w=>w.replace(/^[¿¡"“(]+|[?!.,;:"”)]+$/g,'')).filter(Boolean).map(w=>{
      if(P.has(w)||(lang==='en'&&/^I'/.test(w)))return w;return w.toLowerCase()});
  }
  const kindOf=it=>/\(\d/.test(it.en)?'number':it.kind;
  /* wrong choices that look like real options: same kind of word, different meaning, nearby in the course */
  function distract(it,n,pool){
    const lessonIdx=CO.LESSONS.findIndex(l=>l.id===it.lesson);
    const cand=(pool||ITEMS).filter(o=>o.k!==it.k&&o.en!==it.en&&CHK.base(o.es)!==CHK.base(it.es)&&kindOf(o)===kindOf(it)&&!o.en.startsWith(it.en.split(' (')[0]+' (')&&!it.en.startsWith(o.en.split(' (')[0]+' ('));
    const near=o=>{const d=Math.abs(CO.LESSONS.findIndex(l=>l.id===o.lesson)-lessonIdx);return d+(o.unit===it.unit?0:3)+Math.random()*4};
    const sorted=cand.map(o=>[near(o),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    const out=[],seenEn=new Set([it.en]),seenEs=new Set([CHK.base(it.es)]);
    for(const o of sorted){if(out.length>=n)break;if(seenEn.has(o.en)||seenEs.has(CHK.base(o.es)))continue;seenEn.add(o.en);seenEs.add(CHK.base(o.es));out.push(o)}
    if(out.length<n){for(const o of shuffle(ITEMS)){if(out.length>=n)break;if(o.k===it.k||seenEn.has(o.en)||seenEs.has(CHK.base(o.es)))continue;seenEn.add(o.en);seenEs.add(CHK.base(o.es));out.push(o)}}
    return out;
  }
  const exampleFor=it=>{
    const core=it.art?it.k.split(' ').slice(1).join(' '):it.k;
    const re=new RegExp('(^| )'+core.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'( |$)');
    return CO.SENTS.find(s=>s.lesson===it.lesson&&re.test(CO.key(s.es)))||null;
  };
  const enShort=en=>en;
  const accepted=it=>[it.es,...it.alts];
  const bare=it=>it.art?accepted(it).map(f=>{const w=f.split(' ');return ARTS2.includes(w[0].toLowerCase())?w.slice(1).join(' '):f}):[];
  const ARTS2=['el','la','los','las'];
  const say=(api,text,opt)=>{if(SO.auto&&!SO.mute)setTimeout(()=>VOICE.speak(text,opt),opt&&opt.delay||250)};
  const res=(ok,how,extra)=>Object.assign({ok,how},extra);
  /* =========== the exercise types =========== */
  const T={};
  T.tip=(lesson)=>({t:'tip',keys:[],cont:true,render(b,api){b.innerHTML=`<p class="kind">Tip</p><p class="q">${esc(lesson.title)}</p><div class="tipcard">${lesson.tip}</div>`;api.ready(true)}});
  T.intro=(it)=>({t:'intro',keys:[it.k],cont:true,render(b,api){
    const ex=exampleFor(it);
    b.innerHTML=`<div class="intro"><span class="newtag">NEW</span><div class="say">${spkBtn(it.es)}${spkBtn(it.es,1)}</div>
      <div class="es">${esc(it.es)}</div><div class="en">${esc(it.en)}</div>
      ${it.alts.length?`<p class="sub">Also: ${it.alts.map(esc).join(', ')}</p>`:''}
      ${it.note?`<p class="note">${esc(it.note)}</p>`:''}
      ${ex?`<p class="ex">${wordify(ex.es)}<span class="tr">${esc(ex.en)}</span></p>`:''}</div>`;
    say(api,it.es);api.ready(true)}});
  /* pick the meaning */
  T.mc=(it,dir)=>{let choice=null,opts;return{t:'mc',keys:[it.k],ans:dir!=='en2es'?it.en:it.es,render(b,api){
    opts=shuffle([it,...distract(it,3)]);
    const es2en=dir!=='en2es';
    b.innerHTML=`<p class="kind">${es2en?'What does this mean?':'How do you say this in Spanish?'}</p>
      ${es2en?`<div class="say">${spkBtn(it.es)}<p class="q es">${wordify(it.es)}</p></div>`:`<p class="q">${esc(it.en)}</p>`}
      <div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}" aria-pressed="false"><span class="on2">${i+1}</span>${esc(es2en?o.en:o.es)}</button>`).join('')}</div>`;
    b.querySelector('.opts').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||api.locked())return;b.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===o));choice=+o.dataset.i;if(!es2en)VOICE.speak(opts[choice].es);api.ready(true)});
    if(es2en)say(api,it.es);
  },grade(){const ok=opts[choice]===it;const bs=document.querySelectorAll('#xbody .opt');bs.forEach((x,i)=>{if(opts[i]===it)x.classList.add('right');else if(i===choice)x.classList.add('wrong')});
    return res(ok,ok?'exact':'wrong',{correct:it.es,en:it.en,say:it.es,per:[{k:it.k,ok}]})}}};
  /* hear it, pick what was said */
  T.listen=(it)=>{let choice=null,opts;return{t:'listen',keys:[it.k],ans:it.es,render(b,api){
    opts=shuffle([it,...distract(it,3)]);
    b.innerHTML=`<p class="kind">Listen and choose</p><div class="say" style="justify-content:center">${spkBtn(it.es).replace('class="spk"','class="spk big"')}${spkBtn(it.es,1)}</div>
      <div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}" aria-pressed="false"><span class="on2">${i+1}</span>${esc(o.es)}</button>`).join('')}</div>`;
    b.querySelector('.opts').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||api.locked())return;b.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===o));choice=+o.dataset.i;api.ready(true)});
    setTimeout(()=>VOICE.speak(it.es),300);
  },grade(){const ok=opts[choice]===it;document.querySelectorAll('#xbody .opt').forEach((x,i)=>{if(opts[i]===it)x.classList.add('right');else if(i===choice)x.classList.add('wrong')});
    return res(ok,ok?'exact':'wrong',{correct:it.es,en:it.en,say:it.es,per:[{k:it.k,ok}]})}}};
  /* type the Spanish */
  function typed(b,api,{kind,prompt,ph,cap}){
    b.innerHTML=`<p class="kind">${kind}</p>${prompt}<input class="ans" id="ans" type="text" lang="es" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(ph||'Type in Spanish')}" data-cap="${cap?1:0}">`;
    const inp=b.querySelector('#ans');b.appendChild(accentKeys(inp));
    inp.addEventListener('input',()=>api.ready(inp.value.trim().length>0));
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();api.submit()}});
    setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},350);
    return inp;
  }
  T.type=(it)=>{let inp;return{t:'type',keys:[it.k],ans:it.es,skippable:true,render(b,api){
    inp=typed(b,api,{kind:'Write this in Spanish',prompt:`<p class="q">${esc(it.en)}</p>`,cap:false});
  },grade(){const r=CHK.check(inp.value,accepted(it),{bare:bare(it)});inp.classList.add(r.ok?'right':'wrong');inp.blur();
    return res(r.ok,r.how,{correct:it.es,en:it.en,say:it.es,user:inp.value,per:[{k:it.k,ok:r.ok,how:r.how,typed:1}]})}}};
  T.listenType=(it)=>{let inp;return{t:'listenType',keys:[it.k],ans:it.es,skippable:true,render(b,api){
    inp=typed(b,api,{kind:'Type what you hear',prompt:`<div class="say">${spkBtn(it.es)}${spkBtn(it.es,1)}</div>`,ph:'Type in Spanish'});
    setTimeout(()=>VOICE.speak(it.es),300);
  },grade(){const r=CHK.check(inp.value,accepted(it),{bare:bare(it)});inp.classList.add(r.ok?'right':'wrong');inp.blur();
    return res(r.ok,r.how,{correct:it.es,en:it.en,say:it.es,user:inp.value,per:[{k:it.k,ok:r.ok,how:r.how,typed:1}]})}}};
  /* el or la? */
  T.gender=(it)=>{let choice=null;const art=it.k.split(' ')[0],rest=it.es.split(' ').slice(1).join(' ');const plur=art==='los'||art==='las';const opts=plur?['los','las']:['el','la'];
    return{t:'gender',keys:[it.k],ans:art,render(b,api){
      b.innerHTML=`<p class="kind">Pick the right word for "the"</p><p class="q es">___ ${esc(rest)}</p><p class="sub">${esc(it.en)}</p>
        <div class="opts two">${opts.map((o,i)=>`<button class="opt big2" data-i="${i}" aria-pressed="false">${o}</button>`).join('')}</div>`;
      b.querySelector('.opts').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||api.locked())return;b.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===o));choice=opts[+o.dataset.i];api.ready(true)});
    },grade(){const ok=choice===art;document.querySelectorAll('#xbody .opt').forEach(x=>{if(x.textContent===art)x.classList.add('right');else if(x.textContent===choice)x.classList.add('wrong')});
      return res(ok,ok?'exact':'wrong',{correct:it.es,en:it.en,say:it.es,per:[{k:it.k,ok}],note:it.k==='el agua'||it.k==='el agua fresca'?'Agua is feminine but takes el because it starts with a stressed "a".':it.k==='la mano'?'Mano is feminine even though it ends in -o.':''})}}};
  /* build the sentence from word tiles. dir: en2es (build Spanish), es2en (build English), hear (build what you hear) */
  T.tiles=(s,dir)=>{
    const toEs=dir!=='es2en';const target=toEs?tokens(s.es,'es'):tokens(s.en,'en');
    const acc=toEs?s.accept:s.enAccept;let order=[];let bank;
    return{t:'tiles',keys:[],sent:s,ans:target,render(b,api){
      // a few wrong words from nearby sentences
      const pool=CO.SENTS.filter(x=>x.unit===s.unit&&x!==s).flatMap(x=>toEs?tokens(x.es,'es'):tokens(x.en,'en'));
      const have=new Set(target.map(w=>w.toLowerCase()));
      const extra=shuffle([...new Set(pool.filter(w=>!have.has(w.toLowerCase())))]).slice(0,target.length<=3?2:3);
      bank=shuffle([...target,...extra]);
      const prompt=dir==='hear'?`<div class="say">${spkBtn(s.es)}${spkBtn(s.es,1)}</div>`:toEs?`<p class="q">${esc(s.en)}</p>`:`<div class="say">${spkBtn(s.es)}<p class="q es">${wordify(s.es)}</p></div>`;
      b.innerHTML=`<p class="kind">${dir==='hear'?'Build what you hear':toEs?'Build this in Spanish':'What does this mean?'}</p>${prompt}
        <div class="ansline" id="ansl"></div><div class="ansline" aria-hidden="true"></div><div class="bank" id="bank">${bank.map((w,i)=>`<button class="tl" data-i="${i}">${esc(w)}</button>`).join('')}</div>`;
      const ansl=b.querySelector('#ansl'),bk=b.querySelector('#bank');
      const draw=()=>{ansl.innerHTML=order.map(i=>`<button class="tl" data-i="${i}">${esc(bank[i])}</button>`).join('');bk.querySelectorAll('.tl').forEach(t=>t.classList.toggle('used',order.includes(+t.dataset.i)));api.ready(order.length>0)};
      bk.addEventListener('click',e=>{const t=e.target.closest('.tl');if(!t||api.locked()||t.classList.contains('used'))return;order.push(+t.dataset.i);SND.pop(order.length%6);if(toEs)VOICE.speak(bank[+t.dataset.i]);draw()});
      ansl.addEventListener('click',e=>{const t=e.target.closest('.tl');if(!t||api.locked())return;order=order.filter(i=>i!==+t.dataset.i);SND.flip();draw()});
      if(dir==='hear')setTimeout(()=>VOICE.speak(s.es),300);else if(!toEs)say(api,s.es);
    },grade(){
      const ans=order.map(i=>bank[i]).join(' ');
      const ok=acc.some(a=>CHK.base(a)===CHK.base(ans))||(!toEs&&acc.some(a=>CHK.base(a.replace(/\bI'm\b/g,'I am').replace(/'s\b/g,' is'))===CHK.base(ans.replace(/\bI'm\b/g,'I am'))));
      return res(ok,ok?'exact':'wrong',{correct:toEs?s.es:s.en,en:toEs?s.en:s.es,say:s.es,user:ans,per:[],sentence:s.id})}};
  };
  /* type a whole sentence in Spanish */
  T.typeSent=(s)=>{let inp;return{t:'typeSent',keys:[],sent:s,ans:s.es,skippable:true,render(b,api){
    inp=typed(b,api,{kind:'Write this in Spanish',prompt:`<p class="q">${esc(s.en)}</p>`,cap:true});
  },grade(){const r=CHK.check(inp.value,s.accept);inp.classList.add(r.ok?'right':'wrong');inp.blur();
    return res(r.ok,r.how,{correct:r.ok?r.best:s.es,en:s.en,say:r.ok?r.best:s.es,user:inp.value,per:[],sentence:s.id})}}};
  /* tap the pairs */
  T.match=(its)=>({t:'match',keys:its.map(i=>i.k),self:true,render(b,api){
    const L=shuffle(its),R=shuffle(its);let sel=null,left=its.length;const miss=new Set();
    b.innerHTML=`<p class="kind">Tap the matching pairs</p><div class="match">${L.map((it,i)=>`<button class="opt" data-s="L" data-k="${esc(it.k)}" style="grid-column:1;grid-row:${i+1}">${esc(it.es)}</button>`).join('')}${R.map((it,i)=>`<button class="opt" data-s="R" data-k="${esc(it.k)}" style="grid-column:2;grid-row:${i+1}">${esc(it.en)}</button>`).join('')}</div>`;
    b.querySelector('.match').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||o.classList.contains('gone'))return;
      if(o.dataset.s==='L')VOICE.speak(CO.ITEMS.get(o.dataset.k).es);
      if(!sel||sel.dataset.s===o.dataset.s){if(sel)sel.setAttribute('aria-pressed','false');sel=o;o.setAttribute('aria-pressed','true');return}
      if(sel.dataset.k===o.dataset.k){
        [sel,o].forEach(x=>{x.classList.add('right');x.setAttribute('aria-pressed','false');setTimeout(()=>x.classList.add('gone'),300)});SND.pop(its.length-left);
        sel=null;api.pair&&api.pair();if(--left===0)setTimeout(()=>api.done(res(miss.size===0,'exact',{per:its.map(it=>({k:it.k,ok:!miss.has(it.k)})),quiet:true})),450);
      }else{
        miss.add(sel.dataset.k);miss.add(o.dataset.k);SND.bad();buzz(40);[sel,o].forEach(x=>{x.classList.add('wrong','shake');setTimeout(()=>x.classList.remove('wrong','shake'),450);x.setAttribute('aria-pressed','false')});sel=null;api.miss();
      }
    });
  }});
  /* say it out loud */
  T.speak=(target,en,keys)=>({t:'speak',keys:keys||[],self:true,render(b,api){
    const acc=Array.isArray(target)?target:[target],shown=CO.display(acc[0].includes('(')||acc[0].includes('{')?acc[0]:acc[0]);
    const forms=acc.flatMap(a=>CO.expand(a));
    let tries=0;
    b.innerHTML=`<p class="kind">Say this out loud</p><div class="say">${spkBtn(shown)}${spkBtn(shown,1)}<p class="q es">${wordify(shown)}</p></div><p class="sub">${esc(en)}</p>
      <button class="mic" id="micB" aria-label="Tap and speak">${ICON.mic}</button><p class="heard" id="heard">Tap the microphone and speak</p><div class="meter" hidden id="meter"><i style="width:0"></i></div>`;
    const mic=b.querySelector('#micB'),heard=b.querySelector('#heard'),meter=b.querySelector('#meter');
    api.skip('Can\'t speak now',()=>{LRN.noSpeakUntil=Date.now()+15*60e3;saveLRN();api.dropSpeak&&api.dropSpeak();api.done(res(true,'skip',{per:[],quiet:true,skip:true}))});
    let self=false;
    /* no recogniser: say it out loud and check yourself by listening */
    const selfMode=msg=>{self=true;heard.textContent=msg;meter.hidden=true;mic.classList.remove('on');mic.innerHTML=ICON.check;mic.setAttribute('aria-label','I said it')};
    const selfDone=()=>{mic.disabled=true;VOICE.speak(shown).then(()=>api.done(res(true,'self',{per:keys?keys.map(k=>({k,ok:true,how:'self'})):[],quiet:true})))};
    if(!EAR.available())selfMode(EAR.kind==='none'?'Say it out loud, then tap the check to hear it and compare.':'The microphone is off. Say it out loud, then tap the check to hear it.');
    let fails=0;
    mic.addEventListener('click',async()=>{
      if(self){selfDone();return}
      if(EAR.busy){EAR.stop();return}
      VOICE.stop();mic.classList.add('on');heard.textContent='Listening…';
      const r=await EAR.listen(t=>{heard.textContent=t});
      mic.classList.remove('on');tries++;
      if(!r.ok){fails++;
        if(r.err==='denied'||r.err==='unavailable'||fails>=3){selfMode(r.err==='denied'?'The microphone isn\'t allowed, so say it out loud and tap the check to compare. (You can allow it in your browser or phone settings.)':'Speech checking isn\'t working here right now. Say it out loud and tap the check to compare.');return}
        heard.textContent=r.err==='network'?'Speech checking needs an internet connection. Try again.':'I didn\'t catch that. Tap the microphone and try again.';tries--;return}
      const h=CHK.heard(r.guesses,forms);
      const words=CHK.wordsHeard(h.target||forms[0],h.text);
      heard.innerHTML=words.map(x=>`<span class="${x.ok?'ok':'no'}">${esc(x.w)}</span>`).join(' ');
      meter.hidden=false;meter.firstChild.style.width=Math.round(h.score*100)+'%';
      if(h.score>=.75){SND.ok();api.done(res(true,h.score>.95?'exact':'close',{correct:shown,en,say:null,user:h.text,per:keys?keys.map(k=>({k,ok:true,how:'speak'})):[],speech:Math.round(h.score*100)}))}
      else if(tries>=3){api.done(res(true,'skip',{per:[],quiet:true,skip:true,correct:shown,en,note:'Keep practising this one out loud.'}))}
      else{SND.bad();heard.insertAdjacentHTML('beforeend','<br><small>Almost. Listen again and try once more.</small>')}
    });
  }});
  /* verb endings */
  T.conj=(inf,tense,p)=>{let inp;const v=VB.BY.get(inf),forms=VB.conj(inf,tense),ans=forms[p];return{t:'conj',keys:[],verb:inf,ans,skippable:true,render(b,api){
    inp=typed(b,api,{kind:VB.TENSES[tense],prompt:`<div class="conjp"><span class="who">${esc(VB.P[p])}</span><p class="q es">${esc(inf)} <span class="sub" style="font-weight:400">${esc(v.en)}</span></p></div>`,ph:'Type the verb'});
  },grade(){const r=CHK.check(inp.value,[ans]);inp.classList.add(r.ok?'right':'wrong');inp.blur();
    // the full table helps after a miss
    const table=`<table class="ct">${forms.map((f,i)=>`<tr class="${i===p?'hl':''}"><td>${esc(VB.P[i])}</td><td><b>${esc(f)}</b></td></tr>`).join('')}</table>`;
    return res(r.ok,r.how,{correct:ans,en:`${VB.PS[p]} · ${inf} · ${VB.TENSES[tense].toLowerCase()}`,say:(p===0?'yo ':p===1?'tú ':p===3?'nosotros ':'')+ans,user:inp.value,per:[],table:r.ok&&r.how==='exact'?'':table})}}};
  /* numbers and prices by ear */
  T.numHear=(n,asPesos)=>{let inp;const text=asPesos?NUM.pesos(n):NUM.words(n);return{t:'numHear',keys:[],ans:String(n),render(b,api){
    b.innerHTML=`<p class="kind">${asPesos?'How much is it?':'Which number is it?'}</p><div class="say" style="justify-content:center">${spkBtn(text).replace('class="spk"','class="spk big"')}${spkBtn(text,1)}</div>
      <input class="ans" id="ans" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Type the number" style="text-align:center;font-size:28px">`;
    inp=b.querySelector('#ans');inp.addEventListener('input',()=>{inp.value=inp.value.replace(/[^\d]/g,'');api.ready(inp.value.length>0)});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();api.submit()}});
    setTimeout(()=>{VOICE.speak(text);try{inp.focus({preventScroll:true})}catch(e){}},300);
  },grade(){const ok=+inp.value===n;inp.classList.add(ok?'right':'wrong');inp.blur();
    return res(ok,ok?'exact':'wrong',{correct:(asPesos?'$':'')+num(n),en:text,say:text,user:inp.value,per:[]})}}};
  T.numRead=(n,asPesos)=>{let choice=null,opts;return{t:'numRead',keys:[],ans:asPesos?NUM.pesos(n):NUM.words(n),render(b,api){
    const near=new Set([n]);const spread=Math.max(2,Math.round(n*.25));let guard=0;
    while(near.size<4&&guard++<100){const d=pick([1,-1,10,-10,100,-100,spread,-spread,n<30?2:50,n<30?-2:-50]);const m=n+d;if(m>=0)near.add(m)}
    // a classic mix-up: 60/70, 500/5000
    opts=shuffle([...near]);
    b.innerHTML=`<p class="kind">How do you say this?</p><p class="q" style="font-size:34px;text-align:center">${asPesos?'$':''}${num(n)}${asPesos?' <span class="sub">pesos</span>':''}</p>
      <div class="opts">${opts.map((m,i)=>`<button class="opt" data-i="${i}" aria-pressed="false">${esc(asPesos?NUM.pesos(m):NUM.words(m))}</button>`).join('')}</div>`;
    b.querySelector('.opts').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||api.locked())return;b.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===o));choice=+o.dataset.i;VOICE.speak(o.textContent);api.ready(true)});
  },grade(){const ok=opts[choice]===n;document.querySelectorAll('#xbody .opt').forEach((x,i)=>{if(opts[i]===n)x.classList.add('right');else if(i===choice)x.classList.add('wrong')});
    const t=asPesos?NUM.pesos(n):NUM.words(n);return res(ok,ok?'exact':'wrong',{correct:t,en:(asPesos?'$':'')+num(n),say:t,per:[]})}}};
  /* telling the time by ear */
  T.clock=(h,m)=>{let choice=null,opts;const fmt=(h,m)=>h+':'+String(m).padStart(2,'0');return{t:'clock',keys:[],ans:fmt(h,m),render(b,api){
    const text=NUM.itIs(h,m);const set=new Map([[fmt(h,m),[h,m]]]);let g=0;
    while(set.size<4&&g++<60){const hh=pick([h,h,(h%12)+1,((h+10)%12)+1]),mm=pick([0,15,30,45,m,(m+5)%60,(m+50)%60]);set.set(fmt(hh,mm),[hh,mm])}
    opts=shuffle([...set.values()]);
    b.innerHTML=`<p class="kind">What time is it?</p><div class="say" style="justify-content:center">${spkBtn(text).replace('class="spk"','class="spk big"')}${spkBtn(text,1)}</div>
      <div class="opts two">${opts.map(([a,c],i)=>`<button class="opt big2" data-i="${i}" aria-pressed="false">${fmt(a,c)}</button>`).join('')}</div>`;
    b.querySelector('.opts').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o||api.locked())return;b.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===o));choice=+o.dataset.i;api.ready(true)});
    setTimeout(()=>VOICE.speak(text),300);
  },grade(){const[a,c]=opts[choice];const ok=a===h&&c===m;document.querySelectorAll('#xbody .opt').forEach((x,i)=>{if(opts[i][0]===h&&opts[i][1]===m)x.classList.add('right');else if(i===choice)x.classList.add('wrong')});
    const t=NUM.itIs(h,m);return res(ok,ok?'exact':'wrong',{correct:t,en:fmt(h,m),say:t,per:[]})}}};
  return{T,tokens,distract,exampleFor,accepted,bare,kindOf};
})();
