/* Runs a lesson, a review or a practice game: one exercise at a time, then the summary.
   Builders below choose the exercises. Results go to WORDS (review schedule) and RES (history) in app.js. */
const SES=(()=>{
  let S=null; // the session being played
  const PRAISE=['¡Bien!','¡Muy bien!','¡Excelente!','¡Perfecto!','¡Eso!','¡Correcto!'];
  const canSpeak=()=>LRN.speak&&EAR.available()&&Date.now()>(LRN.noSpeakUntil||0);
  const canListen=()=>LRN.listen&&VOICE.available()&&!SO.mute;
  const T=EX.T;

  /* ---------- building sessions ---------- */
  function lessonQueue(lesson){
    const its=lesson.items,q=[],late=[];
    if(lesson.tip)q.push(T.tip(lesson));
    for(let g=0;g<its.length;g+=3){
      const grp=its.slice(g,g+3);
      grp.forEach(it=>q.push(T.intro(it)));
      shuffle(grp).forEach(it=>q.push(canListen()&&Math.random()<.35?T.listen(it):T.mc(it,'es2en')));
    }
    // match pairs in rounds of up to 5
    const sh=shuffle(its);for(let i=0;i<sh.length;i+=5){const r=sh.slice(i,i+5);if(r.length>=3)q.push(T.match(r));else if(r.length)r.forEach(it=>late.push(T.mc(it,'en2es')))}
    // one harder exercise for most words
    for(const it of shuffle(its).slice(0,Math.min(its.length,6))){
      const opts=[()=>T.mc(it,'en2es')];
      if(LRN.type&&it.es.length<=22)opts.push(()=>T.type(it),()=>T.type(it));
      if(it.art)opts.push(()=>T.gender(it));
      if(canListen()&&it.es.length<=18)opts.push(()=>T.listenType(it));
      late.push(pick(opts)());
    }
    if(canSpeak()){shuffle(its.filter(it=>it.es.length>=4)).slice(0,2).forEach(it=>late.push(T.speak([it.es,...it.alts],it.en,[it.k])))}
    lesson.sents.forEach((s,i)=>late.push(T.tiles(s,i%3===1?'es2en':i%3===2&&canListen()?'hear':'en2es')));
    // keep the sentences spread out, but end on one
    const mixed=shuffle(late);return q.concat(mixed);
  }
  /* exercises for a word you've met before, harder as you know it better */
  function reviewEx(it,st){
    const lv=SRS.level(st),o=[];
    if(lv<=2){o.push(()=>T.mc(it,'es2en'),()=>T.mc(it,'en2es'));if(canListen())o.push(()=>T.listen(it))}
    else{if(LRN.type&&it.es.length<=24)o.push(()=>T.type(it),()=>T.type(it));o.push(()=>T.mc(it,'en2es'));if(canListen()&&it.es.length<=18)o.push(()=>T.listenType(it));if(it.art)o.push(()=>T.gender(it))}
    if(lv>=3&&canSpeak()&&it.es.length>=4&&Math.random()<.25)return T.speak([it.es,...it.alts],it.en,[it.k]);
    return pick(o)();
  }
  function reviewQueue(keys){
    const its=keys.map(k=>CO.ITEMS.get(k)).filter(Boolean);
    const q=its.map(it=>reviewEx(it,WORDS.get(it.k)));
    // sentences from the lessons these words come from
    const ls=new Set(its.map(it=>it.lesson));
    const sents=shuffle(CO.SENTS.filter(s=>ls.has(s.lesson))).slice(0,Math.min(4,Math.ceil(its.length/4)));
    sents.forEach((s,i)=>q.push(i%2&&LRN.type?T.typeSent(s):T.tiles(s,i%3===2&&canListen()?'hear':'en2es')));
    const out=shuffle(q);
    if(its.length>=5)out.unshift(T.match(shuffle(its).slice(0,5)));
    return out;
  }
  function testQueue(unit){
    const its=shuffle(unit.lessons.flatMap(l=>l.items)).slice(0,10),q=[];
    its.forEach((it,i)=>q.push(i%2&&LRN.type&&it.es.length<=22?T.type(it):T.mc(it,i%3?'en2es':'es2en')));
    shuffle(unit.lessons.flatMap(l=>l.sents)).slice(0,4).forEach((s,i)=>q.push(T.tiles(s,i%2?'es2en':'en2es')));
    return shuffle(q);
  }
  /* ---------- running ---------- */
  function start(kind,q,meta={}){
    if(!q.length){toast('Nothing to practise yet.');return}
    S={kind,meta,q,i:0,total:q.length,n:0,ok:0,combo:0,best:0,per:new Map(),sents:new Map(),missed:[],t0:Date.now(),retried:new Set(),locked:false,timer:null,left:meta.seconds||0,score:0};
    $('xTimer').hidden=!meta.seconds;
    show('ex');SND.init&&SND.init();
    if(meta.seconds){$('xTimer').textContent=meta.seconds;S.timer=setInterval(tick,1000)}
    render();
  }
  function tick(){if(!S)return;S.left--;const t=$('xTimer');t.textContent=Math.max(0,S.left);t.classList.toggle('low',S.left<=10);if(S.left<=5&&S.left>0)SND.tock();if(S.left<=0){clearInterval(S.timer);finish()}}
  function setBar(){$('xBar').style.width=Math.round(100*S.i/Math.max(1,S.total))+'%'}
  function setCombo(){const c=$('xCombo');c.classList.toggle('on',S.combo>=3);c.textContent=S.combo>=3?'×'+S.combo:'';if(S.combo>=3&&S.combo%5===0){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');SND.combo(Math.min(6,S.combo/5))}}
  const api={
    ready(on){if(!S||S.locked)return;$('xbtn').disabled=!on},
    submit(){if(!$('xbtn').disabled)$('xbtn').click()},
    locked:()=>!S||S.locked,
    done(r){if(S&&!S.locked)answered(r)},
    miss(){if(!S)return;S.combo=0;setCombo()},
    pair(){if(S)S.pairs=(S.pairs||0)+1},
    dropSpeak(){if(!S)return;const rest=S.q.slice(S.i+1).filter(e=>e.t!=='speak');S.total-=S.q.length-S.i-1-rest.length;S.q=S.q.slice(0,S.i+1).concat(rest)},
    skip(label,fn){const b=$('xSkip');b.textContent=label;b.hidden=false;b.onclick=()=>{b.hidden=true;fn()}}
  };
  function render(){
    if(!S)return;
    if(S.i>=S.q.length){if(S.meta.endless&&S.meta.more){S.q.push(...S.meta.more());}else{finish();return}}
    const ex=S.q[S.i];S.locked=false;
    setBar();setCombo();
    $('fb').hidden=true;$('xSkip').hidden=true;
    const btn=$('xbtn');btn.className='big';btn.disabled=true;btn.textContent=ex.cont?'Continue':'Check';btn.hidden=!!ex.self;
    if(ex.skippable)api.skip('I don\'t know',()=>{if(!S.locked){S.locked=true;answered(Object.assign(ex.grade(),{ok:false,how:'skip'}))}});
    const b=$('xbody');b.scrollTop=0;b.innerHTML='';
    ex.render(b,api);
  }
  $('xbtn').addEventListener('click',()=>{
    if(!S)return;const ex=S.q[S.i];
    if(S.locked){next();return}
    if(ex.cont){S.i++;S.locked=false;render();return}
    S.locked=true;answered(ex.grade());
  });
  function answered(r){
    S.locked=true;const ex=S.q[S.i];$('xSkip').hidden=true;
    for(const p of r.per||[]){const o=S.per.get(p.k)||{n:0,bad:0,how:[],types:[]};o.n++;if(!p.ok)o.bad++;o.how.push(p.how||'exact');o.types.push(ex.t);S.per.set(p.k,o)}
    if(r.sentence){const o=S.sents.get(r.sentence)||{n:0,bad:0};o.n++;if(!r.ok)o.bad++;S.sents.set(r.sentence,o)}
    if(!r.skip){S.n++;if(r.ok){S.ok++;S.combo++;S.best=Math.max(S.best,S.combo);S.score++}else{S.combo=0}}
    setCombo();
    // a miss comes back at the end (once), as an easier question
    if(!r.ok&&!r.skip&&!S.meta.seconds&&!S.retried.has(S.i)){
      const it=ex.keys&&ex.keys.length===1?CO.ITEMS.get(ex.keys[0]):null;
      let again=null;if(it)again=ex.t==='mc'?T.mc(it,'en2es'):T.mc(it,'es2en');else if(ex.sent)again=T.tiles(ex.sent,'en2es');else if(ex.t==='conj')again=T.conj(ex.verb,S.meta.tense||'pres',Math.floor(Math.random()*5));
      if(again){S.q.push(again);S.total++;S.retried.add(S.q.length-1)}
      if(it&&!S.missed.includes(it.k))S.missed.push(it.k);
      if(ex.sent&&!S.missed.includes(ex.sent.id))S.missed.push(ex.sent.id);
    }
    if(r.quiet){ if(r.ok||r.skip)SND.ok&&!r.skip&&SND.ok(); next(); return }
    feedback(r);
  }
  function feedback(r){
    const fb=$('fb'),btn=$('xbtn');
    const note=r.how==='accent'?'Watch the accents: '+r.best:r.how==='typo'?'Small typo. It\'s spelled':r.how==='article'?'Remember the little word for "the":':'';
    fb.className=r.ok?'ok':'bad';
    const sayBtn=r.say?`<button class="fbs" data-say="${esc(r.say)}" aria-label="Hear it">${ICON.spk}</button>`:'';
    let body='';
    if(r.ok){
      body=(r.how==='exact'||r.how==='close'||r.how==='self'||!r.correct)?(r.speech?`<p>You said it ${r.speech>=95?'perfectly':'clearly'}.</p>`:(r.en&&S.q[S.i].t!=='mc'&&S.q[S.i].t!=='listen'?`<p>${esc(r.correct||'')}<small>${esc(r.en)}</small></p>`:'')):`<p>${esc(note.replace(/:.*/,''))}${r.how==='accent'?':':''} <b>${esc(r.correct)}</b><small>${esc(r.en||'')}</small></p>`;
    }else{
      body=`<p>${r.how==='skip'?'The answer is':'Correct answer:'} <b>${esc(r.correct||'')}</b><small>${esc(r.en||'')}</small></p>${r.user&&r.how!=='skip'?`<p><small>You wrote: ${esc(r.user)}</small></p>`:''}${r.table||''}${r.note?`<p><small>${esc(r.note)}</small></p>`:''}`;
    }
    if(r.ok&&r.note)body+=`<p><small>${esc(r.note)}</small></p>`;
    fb.innerHTML=`<h4>${r.ok?esc(pick(PRAISE)):r.how==='skip'?'Here it is':'Not quite'}${sayBtn}</h4>${body}`;
    fb.hidden=false;
    btn.hidden=false;btn.disabled=false;btn.textContent='Continue';btn.className='big '+(r.ok?'okb':'badb');
    if(r.ok){SND.ok();if(r.say&&SO.auto&&S.q[S.i].t!=='listen'&&S.q[S.i].t!=='speak')setTimeout(()=>VOICE.speak(r.say),200)}else{SND.bad();buzz(60);if(r.say&&SO.auto)setTimeout(()=>VOICE.speak(r.say),350)}
    setTimeout(()=>{try{btn.focus({preventScroll:true})}catch(e){}},50);
    // keep the feedback visible above the keyboard
    $('xbody').scrollTop=$('xbody').scrollHeight;
  }
  function next(){if(!S)return;S.i++;S.locked=false;VOICE.stop();render()}
  function quit(){
    if(!S)return;
    const done=S.i;clearInterval(S.timer);
    // partly done: keep what was answered for review words, but no lesson credit
    if(S.n>=3&&(S.kind==='review'||S.kind==='weak'))finish(true);else{S=null;VOICE.stop();EAR.stop();APP.home()}
  }
  $('xClose').addEventListener('click',()=>{
    if(!S)return;if(S.i===0||S.n===0){quit();return}
    sheet(`<h2>Stop now?</h2><p>${S.kind==='lesson'?'You\'ll lose this lesson\'s progress.':S.kind==='review'||S.kind==='weak'?'Words you\'ve answered are saved.':'Your score won\'t be saved.'}</p><button class="big" data-close>Keep going</button><button class="ghost" id="qYes">Stop</button>`,el=>{el.querySelector('#qYes').onclick=()=>{closeSheet();quit()}});
  });
  function finish(partial){
    clearInterval(S.timer);VOICE.stop();EAR.stop();
    const sec=Math.round((Date.now()-S.t0)/1000);
    const out=APP.record(S,partial,sec);
    showFinish(out,partial);
    S=null;
  }
  function showFinish(o,partial){
    const acc=o.n?Math.round(100*o.ok/o.n):100;
    const title={lesson:'Lesson complete!',review:'Review done!',weak:'Practice done!',test:o.pass?'Unit passed!':'Not quite yet',match:'Time!',verbs:'Verbs done!',listen:'Listening done!',speak:'Speaking done!',numbers:'Numbers done!',time:'Time done!'}[o.kind]||'Done!';
    const em=o.kind==='test'&&!o.pass?'💪':acc===100?'🌟':acc>=80?'🎉':'👏';
    const words=(o.missed||[]).map(k=>CO.ITEMS.get(k)).filter(Boolean).slice(0,8);
    const nextL=APP.nextLesson();
    const big=o.kind==='match'?[[o.score,'pairs'],[o.best,'best'],['+'+o.xp,'XP']]:[['+'+o.xp,'XP'],[acc+'%','right'],[fmtTime(o.sec),'time']];
    $('fin').innerHTML=`<div class="burst">${em}</div><h2>${title}</h2>
      ${o.kind==='test'?`<p class="sub">${o.pass?'All of this unit\'s lessons are marked done, and its words go into your reviews.':`You got ${o.ok} of ${o.n}. You need ${o.need} to pass. The lessons will get you there.`}</p>`:''}
      ${o.kind==='lesson'?`<p class="sub">${plural(o.learned,'new word')} added to your reviews.</p>`:''}
      ${o.kind==='review'||o.kind==='weak'?`<p class="sub">${plural(o.graded,'word')} reviewed${o.nextDue?'. Next review: '+o.nextDue:''}.</p>`:''}
      <div class="res3">${big.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
      <div class="streakmsg" ${o.goalNow?'':'hidden'}>🔥 Daily goal reached! ${o.streak}-day streak.</div>
      ${words.length?`<div class="card watch"><h3>Words to watch</h3><ul style="margin:0;padding-left:18px">${words.map(it=>`<li><b>${esc(it.es)}</b> ${esc(it.en)}</li>`).join('')}</ul></div>`:''}
      <div style="display:flex;flex-direction:column;gap:8px">
      ${o.kind==='lesson'&&nextL?`<button class="big" id="finNext">Next lesson<small>${esc(nextL.title)}</small></button>`:''}
      ${o.kind==='test'&&!o.pass?`<button class="big" id="finLesson">Go to the lessons</button>`:''}
      ${['match','verbs','listen','speak','numbers','time'].includes(o.kind)?`<button class="big" id="finAgain">Play again</button>`:''}
      <button class="${o.kind==='lesson'&&nextL||['match','verbs','listen','speak','numbers','time'].includes(o.kind)?'ghost':'big'}" id="finHome">Done</button></div>`;
    show('fin');if(!partial){if(o.goalNow)SND.streak();else SND.done()}
    $('finHome').onclick=()=>APP.home();
    const n=$('finNext');if(n)n.onclick=()=>APP.openLesson(nextL.id);
    const a=$('finAgain');if(a)a.onclick=()=>APP.again();
    const l=$('finLesson');if(l)l.onclick=()=>APP.home();
  }
  const fmtTime=s=>s<60?s+'s':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  return{start,lessonQueue,reviewQueue,testQueue,reviewEx,get S(){return S},quit,canSpeak,canListen,fmtTime};
})();
