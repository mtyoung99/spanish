/* Screens: Learn (course and daily goal), Practice, Words, Progress, settings; saving and syncing. */

/* ---------- saved progress ---------- */
// review schedule for each word you've learned
const WORDS=new Map(Object.entries(store.get('sp-words-v1',{})));
// every finished lesson, review and game
const RES=new Map(store.get('sp-res-v1',[]).map(r=>[r.id,r]));
const deleting=new Set();
const saveWords=()=>store.set('sp-words-v1',Object.fromEntries(WORDS));
const saveRes=()=>store.set('sp-res-v1',[...RES.values()]);
const KINDS={scene:'Talk scene',lesson:'Lesson',review:'Review',weak:'Weak words',test:'Unit test',match:'Speed match',verbs:'Verbs',listen:'Listening',speak:'Speaking',numbers:'Numbers',time:'Telling time'};

/* lessons done: finished lessons plus units passed with a test */
function doneSet(){
  const d=new Set();
  for(const r of RES.values()){if(r.kind==='lesson')d.add(r.ref);else if(r.kind==='test'&&r.pass){const u=CO.unitOf(r.ref);if(u)u.lessons.forEach(l=>d.add(l.id))}}
  return d;
}
const nextLesson=()=>{const d=doneSet();return CO.LESSONS.find(l=>!d.has(l.id))||null};
const learnedKeys=()=>[...WORDS.keys()].filter(k=>WORDS.get(k).iv&&CO.ITEMS.has(k));
const dueKeys=(day=today())=>learnedKeys().filter(k=>SRS.isDue(WORDS.get(k),day)).sort((a,b)=>WORDS.get(a).due.localeCompare(WORDS.get(b).due)||(WORDS.get(a).iv-WORDS.get(b).iv));
function weakKeys(){
  const sc=k=>{const s=WORDS.get(k);return(s.ef||2.5)*3-(s.laps||0)*2-((s.bad||0)/Math.max(1,(s.ok||0)+(s.bad||0)))*4+Math.min(s.iv,30)/10};
  return learnedKeys().sort((a,b)=>sc(a)-sc(b)).slice(0,15);
}
/* XP per day and the streak. A day counts when the daily goal was met.
   Every 7 days in a row earns a streak freeze (up to 2), used up on a missed day. */
function days(){
  const m=new Map();
  for(const r of RES.values()){const d=m.get(r.day)||{xp:0,sec:0,n:0,goal:r.goal||LRN.goal};d.xp+=r.xp||0;d.sec+=r.sec||0;d.n++;d.goal=r.goal||d.goal;m.set(r.day,d)}
  return m;
}
function streakInfo(){
  const D=days(),t=today();const met=d=>{const x=D.get(d);return!!x&&x.xp>=(x.goal||LRN.goal)};
  const all=[...D.keys()].filter(met).sort();
  if(!all.length)return{streak:0,best:0,freezes:0,todayMet:false,frozen:new Set()};
  let day=all[0],streak=0,best=0,fr=0,frozen=new Set();
  while(day<=t){
    if(met(day)){streak++;if(streak%7===0&&fr<2)fr++}
    else if(day!==t){if(streak>0&&fr>0){fr--;frozen.add(day)}else streak=0}
    best=Math.max(best,streak);day=shiftDay(day,1);
  }
  return{streak,best,freezes:fr,todayMet:met(t),frozen};
}
const todayXp=()=>{const d=days().get(today());return d?d.xp:0};

/* ---------- recording a finished session ---------- */
function record(S,partial,sec){
  const day=today(),now=Date.now(),before=todayXp(),goalWas=before>=LRN.goal;
  const o={kind:S.kind,n:S.n,ok:S.ok,sec,missed:S.missed,xp:0,best:S.best,score:S.pairs||0};
  const changed=[];
  const qOf=p=>{if(p.bad)return 0;if(p.how.some(h=>h==='typo'||h==='accent'||h==='article'))return 1;if(p.types.some(t=>t==='type'||t==='listenType'||t==='speak'))return 3;return 2};
  if(S.kind==='lesson'){
    const lesson=CO.lessonOf(S.meta.lesson);let learned=0;
    for(const it of lesson.items){const p=S.per.get(it.k);const st=WORDS.get(it.k);if(!st||!st.iv)learned++;const ns=SRS.learn(st,day,!!(p&&p.bad),now);WORDS.set(it.k,ns);changed.push(it.k)}
    o.learned=learned;o.xp=S.ok+5+(S.missed.length?0:5);
  }else if(S.kind==='review'||S.kind==='weak'){
    let g=0;for(const[k,p]of S.per){if(!CO.ITEMS.has(k))continue;const st=WORDS.get(k);if(!st||!st.iv)continue;
      if(p.how.every(h=>h==='skip'||h==='self'))continue;
      WORDS.set(k,SRS.grade(st,qOf(p),day,now));changed.push(k);g++}
    o.graded=g;o.xp=S.ok+(partial?0:3);
    const nd=learnedKeys().map(k=>WORDS.get(k).due).filter(d=>d>day).sort()[0];if(nd)o.nextDue=dayDiff(day,nd)===1?'tomorrow':niceDay(nd);
  }else if(S.kind==='test'){
    o.need=Math.ceil(S.n*.8);o.pass=S.ok>=o.need&&!partial;o.xp=S.ok;
    if(o.pass){const u=CO.unitOf(S.meta.unit);for(const l of u.lessons)for(const it of l.items){WORDS.set(it.k,SRS.known(WORDS.get(it.k),day,now));changed.push(it.k)}}
  }else if(S.kind==='match'){o.xp=Math.min(30,Math.floor((S.pairs||0)/2))}
  else{o.xp=Math.min(30,S.ok)}
  const r={id:gid(),at:now,day,kind:S.kind,ref:S.meta.lesson||S.meta.unit||S.meta.ref||'',n:S.n,ok:S.ok,xp:o.xp,sec,goal:LRN.goal};
  if(S.kind==='test')r.pass=!!o.pass;if(S.kind==='match')r.score=S.pairs||0;
  RES.set(r.id,r);saveRes();queueUp(r);
  saveWords();changed.forEach(k=>queueWord(k));
  const si=streakInfo();o.goalNow=!goalWas&&si.todayMet;o.streak=si.streak;
  if(S.kind==='match'){o.best=Math.max(0,...[...RES.values()].filter(x=>x.kind==='match').map(x=>x.score||0))}
  return o;
}

/* ---------- Talk scenes ---------- */
/* the scene's phrases start their review schedule (phrases already learned keep theirs) */
function learnScene(sc){
  const day=today(),now=Date.now();let n=0;
  for(const l of sc.learn){const k=CO.key(l.split(' = ')[0]);if(!CO.ITEMS.has(k))continue;const st=WORDS.get(k);if(st&&st.iv)continue;WORDS.set(k,SRS.learn(st,day,false,now));queueWord(k);n++}
  if(n)saveWords();return n;
}
function recordScene(o){
  const now=Date.now(),day=today(),goalWas=todayXp()>=LRN.goal;
  const xp=Math.max(5,o.turns*2+o.stars*3);
  const r={id:gid(),at:now,day,kind:'scene',ref:o.id,n:o.turns,ok:Math.max(0,o.turns-o.help),xp,sec:o.sec,goal:LRN.goal,stars:o.stars};
  RES.set(r.id,r);saveRes();queueUp(r);
  const si=streakInfo();return{xp,goalNow:!goalWas&&si.todayMet,streak:si.streak};
}
function sceneStars(){const b={};for(const r of RES.values())if(r.kind==='scene')b[r.ref]=Math.max(b[r.ref]||0,r.stars||0);return b}
function drawTalk(){streakChip($('tStreak'),streakInfo());TALK.draw()}
$('tStyle').addEventListener('click',()=>openStyle());

/* ---------- Learn ---------- */
const openUnits=new Set();
function streakChip(el,si){
  el.innerHTML=(si.streak?ICON.flame:ICON.flameOff)+si.streak+(si.freezes?` <span style="display:flex;align-items:center;gap:1px;font-size:13px">${ICON.snow.replace('<svg','<svg style="width:16px;height:16px"')}${si.freezes}</span>`:'');
  el.setAttribute('aria-label',plural(si.streak,'day')+' streak'+(si.freezes?', '+plural(si.freezes,'streak freeze'):''));
}
function drawHome(){
  const si=streakInfo(),xp=todayXp(),g=LRN.goal,due=dueKeys().length,nl=nextLesson();
  streakChip($('hStreak'),si);
  const pct=Math.min(1,xp/g),C=2*Math.PI*32;
  $('goalCard').innerHTML=`<div class="ring" aria-hidden="true"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="32" fill="none" stroke="var(--btn)" stroke-width="9"/><circle cx="38" cy="38" r="32" fill="none" stroke="${pct>=1?'var(--acc2)':'var(--acc)'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C*pct} ${C}" opacity="${pct>0?1:0}"/></svg><b>${pct>=1?'✓':xp}</b></div>
    <div><div class="gt">${pct>=1?'Daily goal done':`${xp} of ${g} XP today`}</div><p>${si.streak?`${plural(si.streak,'day')} in a row${si.todayMet?'':'. Keep it going today!'}`:'Meet your goal to start a streak.'}</p></div>
    <div class="btnrow">${nl?`<button class="big" id="goNext">${learnedKeys().length?'Continue':'Start'}<small>${esc(nl.title)}</small></button>`:''}
    ${due?`<button class="big alt" id="goRev">Review<small>${due} due</small></button>`:(!nl?`<button class="big alt" id="goWeak">Practise</button>`:'')}</div>`;
  const gn=$('goNext');if(gn)gn.onclick=()=>openLesson(nl.id,true);
  const gr=$('goRev');if(gr)gr.onclick=startReview;
  const gw=$('goWeak');if(gw)gw.onclick=()=>show('prac')||drawPrac();
  const d=doneSet();
  if(!openUnits.size){const u=nl?nl.unit:CO.UNITS[0].id;openUnits.add(u)}
  $('units').innerHTML=CO.UNITS.map(u=>{
    const n=u.lessons.length,k=u.lessons.filter(l=>d.has(l.id)).length,open=openUnits.has(u.id);
    return`<div class="unit${open?'':' closed'}" data-u="${u.id}"><button class="uhead" data-uh="${u.id}" aria-expanded="${open}"><span class="uicon">${u.icon}</span><span><b>${esc(u.title)}</b><span>${esc(u.es)}</span></span><span class="upct${k===n?' full':''}">${k===n?ICON.check.replace('class="i"','class="i" style="width:18px;height:18px"'):k+'/'+n}${open?ICON.down.replace('class="i"','class="i" style="width:18px;height:18px;transform:rotate(180deg)"'):ICON.down.replace('class="i"','class="i" style="width:18px;height:18px"')}</span></button>
      <div class="ubar"><i style="width:${Math.round(100*k/n)}%"></i></div>
      <div class="lessons">${u.lessons.map(l=>{const st=d.has(l.id)?'done':nl&&nl.id===l.id?'next':(LRN.open||isOpen(l,d))?'':'locked';
        return`<button class="lrow ${st}" data-l="${l.id}"><span class="lnum">${st==='done'?'✓':l.num}</span><span><b>${esc(l.title)}</b><span>${plural(l.items.length,'word')}</span></span><span class="go">${st==='locked'?ICON.lock:ICON.chev}</span></button>`}).join('')}
      ${k<n?`<button class="utest" data-t="${u.id}">${ICON.verb.replace('class="i"','class="i" style="width:20px;height:20px"')} Already know this? Test out</button>`:''}</div></div>`}).join('');
}
/* lessons open in order; a lesson is open when the one before it is done */
function isOpen(l,d){const i=CO.LESSONS.indexOf(l);return i===0||d.has(CO.LESSONS[i-1].id)}
$('units').addEventListener('click',e=>{
  const h=e.target.closest('[data-uh]');if(h){const u=h.dataset.uh;if(openUnits.has(u))openUnits.delete(u);else openUnits.add(u);drawHome();return}
  const l=e.target.closest('[data-l]');if(l){openLesson(l.dataset.l);return}
  const t=e.target.closest('[data-t]');if(t){openTest(t.dataset.t)}
});
function openLesson(id,direct){
  const l=CO.lessonOf(id),u=CO.unitOf(l.unit),d=doneSet(),done=d.has(id),ahead=!done&&!isOpen(l,d)&&!LRN.open;
  if(direct&&!done&&!ahead){startLesson(id);return}
  sheet(`<h2>${esc(l.title)}</h2><p>${u.icon} ${esc(u.title)} · Lesson ${l.num}</p>
    <div class="card" style="box-shadow:none;background:var(--btn);margin-top:12px;padding:10px 12px">${l.items.map(it=>{const lv=SRS.level(WORDS.get(it.k));return`<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;align-items:center"><span><b>${esc(it.es)}</b> <span style="color:var(--mute)">${esc(it.en)}</span></span>${lv?levelBars(lv):''}</div>`}).join('')}</div>
    ${ahead?'<p class="wn">This lesson is further along than where you are. You can still take it.</p>':''}
    <button class="big" id="lsGo">${done?'Practise again':'Start lesson'}</button><button class="ghost" data-close>Not now</button>`,el=>{el.querySelector('#lsGo').onclick=()=>{closeSheet();startLesson(id)}});
}
function startLesson(id){const l=CO.lessonOf(id);SES.start('lesson',SES.lessonQueue(l),{lesson:id});LAST=()=>startLesson(id)}
function openTest(uid){
  const u=CO.unitOf(uid);
  sheet(`<h2>Test out of ${esc(u.title)}</h2><p>14 questions from all ${u.lessons.length} lessons. Get 80% right and the whole unit is marked done.</p><button class="big" id="tGo">Start the test</button><button class="ghost" data-close>Not now</button>`,el=>{el.querySelector('#tGo').onclick=()=>{closeSheet();SES.start('test',SES.testQueue(u),{unit:uid})}});
}
function startReview(){const k=dueKeys().slice(0,20);if(!k.length){toast('Nothing to review right now. Nice!');return}SES.start('review',SES.reviewQueue(k),{});LAST=startReview}
let LAST=null;

/* ---------- Practice ---------- */
const pool=()=>{const k=learnedKeys();if(k.length>=6)return k.map(x=>CO.ITEMS.get(x));return CO.LESSONS.slice(0,2).flatMap(l=>l.items)};
const sentPool=()=>{const d=doneSet();const s=CO.SENTS.filter(x=>d.has(x.lesson));return s.length>=4?s:CO.SENTS.filter(x=>x.lesson==='u1l1'||x.lesson==='u1l2'||x.lesson==='u1l3')};
const GAMES=[
  {id:'review',icon:'review',name:'Review',desc:'Words that are due today',badge:()=>dueKeys().length||'',go:startReview},
  {id:'weak',icon:'weak',name:'Weak words',desc:'The words you miss most',go:()=>{const k=weakKeys();if(k.length<3){toast('Finish a lesson first.');return}SES.start('weak',SES.reviewQueue(k),{});LAST=GAMES[1].go}},
  {id:'match',icon:'match',name:'Speed match',desc:'Match pairs against the clock',go:()=>{const make=()=>{const p=shuffle(pool());const out=[];for(let i=0;i+5<=p.length&&out.length<4;i+=5)out.push(EX.T.match(p.slice(i,i+5)));return out};SES.start('match',make(),{seconds:60,endless:true,more:make});LAST=GAMES[2].go}},
  {id:'verbs',icon:'verb',name:'Verbs',desc:'Present, past and future endings',go:verbSetup},
  {id:'listen',icon:'ear',name:'Listening',desc:'Hear it, write it',go:()=>{const s=shuffle(sentPool()).slice(0,5),it=shuffle(pool()).slice(0,5);SES.start('listen',shuffle([...s.map(x=>EX.T.tiles(x,'hear')),...it.map(x=>EX.T.listenType(x))]),{});LAST=GAMES[4].go}},
  {id:'speak',icon:'mic',name:'Speaking',desc:'Say it, get checked',go:()=>{if(!EAR.available()){toast(EAR.kind==='none'?'Speech checking isn\'t available in this browser. Try Chrome or the Android app.':'The microphone isn\'t available. Check its permission.');return}
    const s=shuffle(sentPool()).slice(0,4),it=shuffle(pool().filter(x=>x.es.length>=4)).slice(0,4);SES.start('speak',shuffle([...s.map(x=>EX.T.speak([x.es,...x.accept],x.en)),...it.map(x=>EX.T.speak([x.es,...x.alts],x.en,[x.k]))]),{});LAST=GAMES[5].go}},
  {id:'numbers',icon:'num',name:'Numbers and prices',desc:'Understand prices by ear',go:numSetup},
  {id:'time',icon:'clock',name:'Telling time',desc:'¿Qué hora es?',go:()=>{const q=[];for(let i=0;i<10;i++){const h=1+Math.floor(Math.random()*12),m=pick([0,0,15,30,30,45,5,10,20,25,35,40,50,55]);q.push(EX.T.clock(h,m))}SES.start('time',q,{});LAST=GAMES[7].go}},
  {id:'tables',icon:'table',name:'Verb tables',desc:'Look up any verb',go:verbTables,wide:true},
  {id:'about',icon:'book',name:'How this app teaches',desc:'Spaced review, and tips for learning faster',go:about,wide:true}
];
function drawPrac(){
  $('games').innerHTML=GAMES.map(g=>{const b=g.badge&&g.badge();return`<button class="game${g.wide?' wide':''}" data-g="${g.id}"><span class="gi">${ICON[g.icon]}</span><div><b>${esc(g.name)}</b><span>${esc(g.desc)}</span></div>${b?`<span class="badge">${b} due</span>`:''}</button>`}).join('');
}
$('games').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)GAMES.find(g=>g.id===b.dataset.g).go()});
let VSET=store.get('sp-verbs-v1',{tense:'pres',set:'common'});
const VSETS={common:{name:'Most used',list:['ser','estar','ir','tener','hacer','poder','querer','decir','venir','saber','dar','ver','hablar','comer','vivir']},regular:{name:'Regular',list:VB.V.filter(v=>!v.pres&&!v.yo&&!v.st&&!v.strong&&!v.pret&&!v.fs).map(v=>v.inf)},irregular:{name:'Irregular',list:VB.V.filter(v=>v.pres||v.yo||v.st||v.strong||v.pret||v.fs).map(v=>v.inf)},all:{name:'All '+VB.V.length,list:VB.V.map(v=>v.inf)}};
function verbSetup(){
  const chips=(id,obj,cur)=>`<div class="chipset" id="${id}">${Object.entries(obj).map(([k,v])=>`<button data-k="${k}" aria-pressed="${k===cur}">${esc(typeof v==='string'?v:v.name)}</button>`).join('')}</div>`;
  sheet(`<h2>Verbs</h2><p>Type the right form. Misses show the whole table.</p><div class="lbl">Tense</div>${chips('vT',VB.TENSES,VSET.tense)}<p class="wn" id="vNote">${esc(VB.TENSE_NOTE[VSET.tense])}</p><div class="lbl">Verbs</div>${chips('vS',VSETS,VSET.set)}<button class="big" id="vGo">Start (15 questions)</button><button class="ghost" id="vTab">Verb tables</button><button class="ghost" data-close>Cancel</button>`,el=>{
    el.querySelector('#vT').onclick=e=>{const b=e.target.closest('button');if(!b)return;VSET.tense=b.dataset.k;el.querySelectorAll('#vT button').forEach(x=>x.setAttribute('aria-pressed',x===b));el.querySelector('#vNote').textContent=VB.TENSE_NOTE[VSET.tense]};
    el.querySelector('#vS').onclick=e=>{const b=e.target.closest('button');if(!b)return;VSET.set=b.dataset.k;el.querySelectorAll('#vS button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
    el.querySelector('#vTab').onclick=verbTables;
    el.querySelector('#vGo').onclick=()=>{store.set('sp-verbs-v1',VSET);closeSheet();startVerbs()};
  });
}
function startVerbs(){const list=VSETS[VSET.set].list,q=[];let last='';for(let i=0;i<15;i++){let v;do v=pick(list);while(v===last&&list.length>1);last=v;q.push(EX.T.conj(v,VSET.tense,Math.floor(Math.random()*5)))}SES.start('verbs',q,{tense:VSET.tense,ref:VSET.tense});LAST=startVerbs}
function verbTables(){
  let cur=null;
  const list=()=>`<div class="verbs">${VB.V.slice().sort((a,b)=>a.inf.localeCompare(b.inf,'es')).map(v=>`<button data-v="${v.inf}"><b>${v.inf}</b><span>${esc(v.en)}</span></button>`).join('')}</div>`;
  sheet(`<h2>Verb tables</h2><div id="vtBody">${list()}</div><button class="big" data-close>Close</button>`,el=>{
    el.querySelector('#vtBody').addEventListener('click',e=>{
      const b=e.target.closest('[data-v]');if(b){cur=b.dataset.v;const v=VB.BY.get(cur);
        el.querySelector('#vtBody').innerHTML=`<p style="text-align:center;margin:6px 0 0"><b style="font-size:24px;color:var(--acc)">${cur}</b><br><span style="color:var(--mute)">${esc(v.en)}</span></p>${Object.entries(VB.TENSES).map(([t,n])=>`<div class="lbl">${n}</div><table class="ct">${VB.conj(cur,t).map((f,i)=>`<tr><td>${esc(VB.P[i])}</td><td><b>${esc(f)}</b> <button class="fbs" style="width:32px;height:32px;display:inline-grid;vertical-align:middle;background:none" data-say="${esc(f)}" aria-label="Hear ${esc(f)}">${ICON.spk.replace('class="i"','class="i" style="width:18px;height:18px"')}</button></td></tr>`).join('')}</table>`).join('')}<button class="lnk2" id="vtBack">All verbs</button>`;
        el.scrollTop=0;return}
      if(e.target.closest('#vtBack')){el.querySelector('#vtBody').innerHTML=list()}
    });
  });
}
let NSET=store.get('sp-num-v1',{range:'100'});
const NRANGES={'20':{name:'0 to 20',f:()=>Math.floor(Math.random()*21)},'100':{name:'0 to 100',f:()=>Math.floor(Math.random()*101)},'1000':{name:'100 to 1,000',f:()=>100+Math.floor(Math.random()*901)},'price':{name:'Prices',f:()=>pick([Math.floor(Math.random()*20)*5+10,Math.floor(Math.random()*50)*10+50,Math.floor(Math.random()*90)*50+500,Math.floor(Math.random()*95)*100+500])}};
function numSetup(){
  sheet(`<h2>Numbers and prices</h2><p>Hear a number and type it, or pick how to say it.</p><div class="lbl">Numbers</div><div class="chipset" id="nR">${Object.entries(NRANGES).map(([k,v])=>`<button data-k="${k}" aria-pressed="${k===NSET.range}">${v.name}</button>`).join('')}</div><button class="big" id="nGo">Start (10 questions)</button><button class="ghost" data-close>Cancel</button>`,el=>{
    el.querySelector('#nR').onclick=e=>{const b=e.target.closest('button');if(!b)return;NSET.range=b.dataset.k;el.querySelectorAll('#nR button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
    el.querySelector('#nGo').onclick=()=>{store.set('sp-num-v1',NSET);closeSheet();startNums()};
  });
}
function startNums(){const R=NRANGES[NSET.range],p=NSET.range==='price',q=[];for(let i=0;i<10;i++){const n=R.f();q.push(i%3===2?EX.T.numRead(n,p):EX.T.numHear(n,p))}SES.start('numbers',q,{ref:NSET.range});LAST=startNums}
function about(){
  sheet(`<h2>How this app teaches</h2><div style="font-size:16px;line-height:1.5">
  <p><b>Short lessons.</b> Each lesson brings 7 to 10 new words or phrases with a tip, then practises them in different ways: picking, listening, typing, building sentences and saying them out loud.</p>
  <p><b>Reviews at the right time.</b> Every word you learn comes back for review just before you'd likely forget it: the next day, then after a few days, a week, two weeks, and longer. Words you miss come back sooner. Doing your <b>Review</b> each day is the most powerful habit in the app.</p>
  <p><b>Mexican Spanish.</b> The words, voice and tips are for Mexico: <i>carro</i>, <i>camión</i>, <i>jugo</i>, <i>celular</i>, <i>¿mande?</i>, and <i>ustedes</i> for "you all".</p>
  <p><b>Tap any Spanish word</b> in an exercise to see what it means and hear it.</p>
  <p><b>Say everything out loud,</b> even when the app isn't checking. Speaking is what makes words stick.</p>
  <p><b>A little every day</b> beats a lot once a week. The daily goal and streak are there to help with that. A streak freeze, earned every 7 days in a row, covers a missed day.</p></div>
  <button class="big" data-close>Got it</button>`);
}

/* ---------- Words ---------- */
let WF=null,wShow=60;
const WFILT={learned:'Learned',due:'Due',weak:'Weak',mastered:'Mastered',all:'All'};
function drawWords(){
  if(!WF)WF=learnedKeys().length?'learned':'all';
  $('wFilt').innerHTML=Object.entries(WFILT).map(([k,v])=>`<button data-f="${k}" class="${k===WF?'on':''}">${v}</button>`).join('');
  const q=CHK.loose($('wFind').value||''),day=today(),weak=new Set(weakKeys());
  const pass=it=>{const st=WORDS.get(it.k),lv=SRS.level(st);
    if(WF==='learned'&&!lv)return false;if(WF==='due'&&!SRS.isDue(st,day))return false;if(WF==='weak'&&!weak.has(it.k))return false;if(WF==='mastered'&&lv<5)return false;
    if(q&&!CHK.loose(it.es+' '+it.alts.join(' ')).includes(q)&&!CHK.loose(it.en).includes(q))return false;return true};
  const L=learnedKeys().length;$('wCount').textContent=`${L} of ${CO.ITEMS.size}`;
  let h='',shown=0,total=0;
  const groups=CO.UNITS.map(u=>({icon:u.icon,title:u.title,its:u.lessons.flatMap(l=>l.items)}));
  groups.push({icon:'💬',title:'Talk scenes',its:[...CO.ITEMS.values()].filter(it=>it.unit==='scenes')});
  for(const u of groups){const its=u.its.filter(pass);if(!its.length)continue;total+=its.length;if(shown>=wShow)continue;
    h+=`<div class="wgrp">${u.icon} ${esc(u.title)}</div>`;
    for(const it of its){if(shown>=wShow)break;shown++;const lv=SRS.level(WORDS.get(it.k));h+=`<button class="wrow${lv?'':' new'}" data-k="${esc(it.k)}"><b>${esc(it.es)}</b><span>${esc(it.en)}</span>${levelBars(lv)}</button>`}}
  if(!total)h=`<p class="empty">${WF==='due'?'Nothing due right now.':WF==='learned'?'Words you learn in lessons show up here.':WF==='mastered'?'Words you know for 3 weeks or more show up here.':'No words match.'}</p>`;
  if(total>shown)h+=`<button class="more" id="wMore">Show more (${total-shown} left)</button>`;
  $('wList').innerHTML=h;
}
$('wFilt').addEventListener('click',e=>{const b=e.target.closest('button');if(b){WF=b.dataset.f;wShow=60;drawWords()}});
$('wFind').addEventListener('input',()=>{wShow=60;drawWords()});
$('wList').addEventListener('click',e=>{if(e.target.closest('#wMore')){wShow+=100;drawWords();return}const r=e.target.closest('[data-k]');if(r)wordDetail(r.dataset.k)});
function wordDetail(k){
  const it=CO.ITEMS.get(k),st=WORDS.get(k),lv=SRS.level(st),l=CO.lessonOf(it.lesson),sc=it.scene&&SCENES.find(x=>x.id===it.scene);
  const core=CHK.base(it.art?it.es.split(' ').slice(1).join(' '):it.es);
  const ex=CO.SENTS.filter(s=>(' '+CHK.base(s.es)+' ').includes(' '+core+' ')).slice(0,3);
  sheet(`<div class="detail"><div class="say" style="justify-content:center">${spkBtn(it.es)}${spkBtn(it.es,1)}</div><div class="es">${esc(it.es)}</div><p class="en">${esc(it.en)}</p>
    ${it.alts.length?`<p class="sub" style="text-align:center">Also: ${it.alts.map(esc).join(', ')}</p>`:''}
    ${it.note?`<p class="note">${esc(it.note)}</p>`:''}
    ${ex.length?`<div class="lbl">Examples</div><ul>${ex.map(s=>`<li>${wordify(s.es)}<span class="tr">${esc(s.en)}</span></li>`).join('')}</ul>`:''}
    <div class="kv"><span>Strength</span><b>${SRS.LEVELS[lv]} ${lv?levelBars(lv):''}</b>${st&&st.iv?`<span>Next review</span><b>${SRS.isDue(st,today())?'Due now':dayDiff(today(),st.due)===1?'Tomorrow':niceDay(st.due)}</b><span>Right / missed</span><b>${st.ok||0} / ${st.bad||0}</b>`:''}<span>${l?'Lesson':'Scene'}</span><b>${esc(l?l.title:sc?sc.title:'')}</b></div></div>
    <button class="big" data-close>Close</button>`,()=>VOICE.speak(it.es));
}

/* ---------- Progress ---------- */
let showN=20;
function drawProg(){
  const si=streakInfo(),D=days(),L=learnedKeys(),mast=L.filter(k=>SRS.level(WORDS.get(k))>=5).length;
  const all=[...RES.values()],xp=all.reduce((a,r)=>a+(r.xp||0),0),sec=all.reduce((a,r)=>a+(r.sec||0),0),n=all.reduce((a,r)=>a+(r.n||0),0),ok=all.reduce((a,r)=>a+(r.ok||0),0);
  const d=doneSet();
  const hm=s=>s<3600?Math.round(s/60)+'m':(s/3600).toFixed(1)+'h';
  let h=`<div class="tiles">
    <div class="tile"><b>${si.streak}</b><span>day streak</span></div><div class="tile"><b>${si.best}</b><span>best streak</span></div><div class="tile"><b>${num(xp)}</b><span>total XP</span></div>
    <div class="tile"><b>${L.length}</b><span>words learned</span></div><div class="tile"><b>${mast}</b><span>mastered</span></div><div class="tile"><b>${n?Math.round(100*ok/n)+'%':'–'}</b><span>right</span></div>
    <div class="tile"><b>${d.size}</b><span>of ${CO.LESSONS.length} lessons</span></div><div class="tile"><b>${hm(sec)}</b><span>studied</span></div><div class="tile"><b>${si.freezes}</b><span>streak freezes</span></div></div>`;
  // last 7 days
  const wk=[];for(let i=6;i>=0;i--)wk.push(shiftDay(today(),-i));
  const mx=Math.max(LRN.goal,...wk.map(x=>(D.get(x)||{}).xp||0));
  h+=`<div class="card"><h3>Last 7 days</h3><div class="week">${wk.map(x=>{const v=(D.get(x)||{}).xp||0,g=(D.get(x)||{}).goal||LRN.goal,[y,m,dd]=x.split('-').map(Number);const wd=new Date(y,m-1,dd).toLocaleDateString([],{weekday:'short'}).slice(0,2);
    return`<div><b>${v||''}</b><i class="${v>=g?'met':''}" style="height:${Math.max(3,Math.round(90*v/mx))}px"></i><span>${si.frozen.has(x)?'❄️':wd}</span></div>`}).join('')}</div></div>`;
  // units
  h+=`<div class="card"><h3>Course</h3>${CO.UNITS.map(u=>{const k=u.lessons.filter(l=>d.has(l.id)).length;return`<div class="prow"><em>${u.icon}</em><span>${esc(u.title)}</span><small>${k}/${u.lessons.length}</small><div class="pb"><i style="width:${Math.round(100*k/u.lessons.length)}%"></i></div></div>`}).join('')}</div>`;
  // trophies
  const best=Math.max(0,...all.filter(r=>r.kind==='match').map(r=>r.score||0));
  const sb=sceneStars(),sv=Object.values(sb);
  const T=[['💬','First conversation',all.some(r=>r.kind==='scene')],['🌟','3 stars in 5 scenes',sv.filter(x=>x>=3).length>=5],['🇲🇽','Every scene done',SCENES.every(x=>sb[x.id])],['🌱','First lesson',d.size>=1],['🔥','7-day streak',si.best>=7],['🏆','30-day streak',si.best>=30],['📚','100 words',L.length>=100],['📖','300 words',L.length>=300],['💎','50 mastered',mast>=50],
    ['⭐','Perfect lesson',all.some(r=>r.kind==='lesson'&&r.n>0&&r.ok===r.n)],['✅','Passed a unit test',all.some(r=>r.kind==='test'&&r.pass)],['⚡','20 pairs in Speed match',best>=20],['🗣️','Speaking practice',all.some(r=>r.kind==='speak')],['🔁','10 reviews',all.filter(r=>r.kind==='review').length>=10],['🎓','Whole course',d.size>=CO.LESSONS.length]];
  h+=`<div class="card"><h3>Milestones</h3><div class="troph">${T.map(([e,t,on])=>`<div class="tro${on?'':' off'}"><em>${e}</em><b>${t}</b></div>`).join('')}</div></div>`;
  // history
  const rows=all.sort((a,b)=>b.at-a.at);
  h+=`<div class="card"><h3>History</h3>${rows.length?`<ul class="hist">${rows.slice(0,showN).map(r=>{const l=r.kind==='lesson'?CO.lessonOf(r.ref):null,u=r.kind==='test'?CO.unitOf(r.ref):null;
    const scn=r.kind==='scene'?SCENES.find(x=>x.id===r.ref):null;
    const what=scn?scn.title+' '+'★'.repeat(r.stars||0):l?l.title:u?u.title+(r.pass?' (passed)':''):r.kind==='verbs'?VB.TENSES[r.ref]||'':r.kind==='numbers'?(NRANGES[r.ref]||{}).name||'':'';
    return`<li><div><b>${esc(KINDS[r.kind]||r.kind)}</b><span>${esc(what)}${what?' · ':''}${when(r.at)}</span></div><div class="rt"><b>+${r.xp} XP</b><span>${r.kind==='match'?r.score+' pairs':r.n?Math.round(100*r.ok/r.n)+'% of '+r.n:''}</span></div></li>`}).join('')}</ul>${rows.length>showN?`<button class="more" id="moreBtn">Show more (${rows.length-showN} left)</button>`:''}`:'<p class="empty">Finish a lesson to see it here.</p>'}</div>`;
  $('progBody').innerHTML=h;
}
const when=t=>{const d=new Date(t),td=today(),dd=today(d);return(dd===td?'Today':dd===shiftDay(td,-1)?'Yesterday':niceDay(dd))+' '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
$('progBody').addEventListener('click',e=>{if(e.target.closest('#moreBtn')){showN+=30;drawProg()}});

/* ---------- Copy CSV / Import ---------- */
const CSVH='date,activity,detail,questions,correct,xp,seconds,goal,result';
const WCSVH='word,meaning,interval_days,ease,due,reviews,lapses,right,missed,first,last';
const csvq=s=>{s=String(s==null?'':s);return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function splitCsv(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(q){if(c==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===','){out.push(cur);cur=''}else cur+=c}out.push(cur);return out.map(x=>x.trim())}
const stamp=t=>{const d=new Date(t),p=x=>String(x).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
function makeCsv(){
  const rows=[...RES.values()].sort((a,b)=>a.at-b.at).map(r=>[stamp(r.at),KINDS[r.kind]||r.kind,r.ref,r.n,r.ok,r.xp,r.sec,r.goal,r.kind==='test'?(r.pass?'passed':'not passed'):r.kind==='match'?(r.score||0)+' pairs':r.kind==='scene'?(r.stars||0)+' stars':''].map(csvq).join(','));
  const words=learnedKeys().map(k=>{const s=WORDS.get(k),it=CO.ITEMS.get(k);return[it.es,it.en,s.iv,(s.ef||2.5).toFixed(2),s.due,s.reps||0,s.laps||0,s.ok||0,s.bad||0,s.first?stamp(s.first):'',s.last?stamp(s.last):''].map(csvq).join(',')});
  return CSVH+'\n'+rows.join('\n')+'\n\n'+WCSVH+'\n'+words.join('\n');
}
$('copyBtn').addEventListener('click',()=>{
  const csv=makeCsv(),b=$('copyBtn'),fallback=()=>{$('csvBox').innerHTML='<textarea class="csv" readonly></textarea>';const t=$('csvBox').firstChild;t.value=csv;t.focus();t.select();b.textContent='Select all and copy'};
  try{navigator.clipboard.writeText(csv).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy CSV',2000)},fallback)}catch(e){fallback()}
});
$('impBtn').addEventListener('click',()=>{
  $('csvBox').innerHTML=`<div class="imp"><p>Paste progress copied with Copy CSV from another copy of this app. Sessions already here are skipped, and each word keeps its most recent review.</p><textarea class="csv" id="impTxt" placeholder="${CSVH}"></textarea><button class="lnk" id="impGo">Import</button><p id="impMsg"></p></div>`;
  $('impGo').addEventListener('click',()=>{const r=importCsv($('impTxt').value);$('impMsg').textContent=r.s||r.w?`Imported ${plural(r.s,'session')} and ${plural(r.w,'word')}.`:'Nothing new to import. Check that you pasted the copied progress.'});
});
function importCsv(txt){
  const K2=Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[v,k]));const byEs=new Map([...CO.ITEMS.values()].map(it=>[it.es,it.k]));
  const key=r=>Math.floor(r.at/60000)+'|'+r.kind+'|'+r.ref+'|'+r.n+'|'+r.ok,have=new Set([...RES.values()].map(key));
  const parseT=s=>{const m=String(s).match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/);return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime():0};
  let mode='',s=0,w=0;
  for(const line of String(txt).split(/\r?\n/)){
    if(!line.trim())continue;
    if(line.startsWith('date,activity')){mode='s';continue}if(line.startsWith('word,meaning')){mode='w';continue}
    const f=splitCsv(line);
    if(mode!=='w'&&f.length>=8&&parseT(f[0])){
      const at=parseT(f[0]),kind=K2[f[1]];if(!kind)continue;
      const r={id:'imp-'+at.toString(36)+'-'+kind+'-'+f[2].replace(/[^\w]/g,'')+'-'+f[3]+'-'+f[4],at,day:today(new Date(at)),kind,ref:f[2],n:+f[3]||0,ok:+f[4]||0,xp:+f[5]||0,sec:+f[6]||0,goal:+f[7]||LRN.goal};
      if(kind==='test')r.pass=f[8]==='passed';if(kind==='match')r.score=parseInt(f[8])||0;if(kind==='scene')r.stars=parseInt(f[8])||0;
      if(have.has(key(r))||RES.has(r.id))continue;have.add(key(r));RES.set(r.id,r);queueUp(r);s++;
    }else if(mode==='w'&&f.length>=9){
      const k=byEs.get(f[0]);if(!k)continue;const last=parseT(f[10])||0,cur=WORDS.get(k);
      if(cur&&(cur.last||0)>=last)continue;
      WORDS.set(k,{iv:Math.max(1,+f[2]||1),ef:+f[3]||2.5,due:/^\d{4}-\d\d-\d\d$/.test(f[4])?f[4]:today(),reps:+f[5]||0,laps:+f[6]||0,ok:+f[7]||0,bad:+f[8]||0,first:parseT(f[9])||last,last});queueWord(k);w++;
    }
  }
  saveRes();saveWords();drawProg();return{s,w};
}
let resetArm=null;
$('resetBtn').addEventListener('click',async()=>{
  const b=$('resetBtn');if(!RES.size&&!WORDS.size)return;
  if(!resetArm){b.textContent='Clear all?';resetArm=setTimeout(()=>{resetArm=null;b.textContent='Clear'},4000);return}
  clearTimeout(resetArm);resetArm=null;b.textContent='Clear';
  const ids=[...RES.keys()].concat([...WORDS.keys()].map(wid));ids.forEach(id=>deleting.add(id));RES.clear();WORDS.clear();up.length=0;saveRes();saveWords();drawProg();
  if(col)for(const id of ids){try{await col.doc(id).delete()}catch(e){}}
});

/* ---------- sync to the Claude account when this runs as a Claude artifact ---------- */
let col=null,upBusy=false;const up=[];
const SYNC={local:'Progress is saved on this device.',loading:'Loading your saved progress…',slow:"Can't reach your saved progress yet. Showing this device's copy.",synced:'Progress syncs to your Claude account, so it follows you across devices.',error:'Syncing stopped. Progress is still saved on this device.',full:'Your storage is full. New progress is saved on this device only.'};
const setSync=k=>{$('sync').textContent=SYNC[k]};
/* a word's document id: letters and digits only */
function wid(k){let h=2166136261;for(const c of k){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return'w-'+h.toString(36)+'-'+k.length}
function queueUp(r){if(col){up.push({id:r.id,body:()=>{const c=RES.get(r.id);if(!c)return null;const{synced,...b}=c;return Object.assign({type:'s'},b)}});pump()}}
function queueWord(k){if(col){const id=wid(k);if(up.some(u=>u.id===id))return;up.push({id,body:()=>{const s=WORDS.get(k);return s?Object.assign({type:'w',k},s):null}});pump()}}
async function pump(){if(upBusy)return;upBusy=true;while(up.length){const u=up.shift();const body=u.body();if(!body)continue;
  for(let k=0;k<2;k++){try{await col.doc(u.id).set(body);break}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(z=>setTimeout(z,800+Math.random()*1200));continue}setSync(e&&e.code==='quota_exceeded'?'full':'error');up.length=0;break}}}upBusy=false}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
  const uid=await user.id();if(!uid)return;col=db.collection('data/users/'+uid);setSync('loading');
  const tm=setTimeout(()=>setSync('slow'),10000);
  col.onSnapshot(snap=>{
    const seenIds=new Set();
    for(const d of snap.docs){if(deleting.has(d.id))continue;const v=d.data();seenIds.add(d.id);
      if(v.type==='w'&&CO.ITEMS.has(v.k)){const cur=WORDS.get(v.k);if(!cur||(v.last||0)>(cur.last||0)){const{type,k,...st}=v;WORDS.set(v.k,st)}}
      else if(v.type==='s'&&KINDS[v.kind]){const{type,...r}=v;RES.set(d.id,Object.assign(r,{id:d.id,synced:true}))}}
    if(!snap.metadata.fromCache){clearTimeout(tm);setSync('synced');
      // anything on this device the account doesn't have yet goes up
      for(const r of RES.values())if(!seenIds.has(r.id))queueUp(r);
      for(const k of WORDS.keys())if(!seenIds.has(wid(k)))queueWord(k);
    }
    saveRes();saveWords();refresh();
  },()=>{clearTimeout(tm);setSync('error')});
}catch(e){setSync('local')}})();

/* ---------- settings ---------- */
const THEMES={talavera:['Talavera','#f6f1e6','#1f4fa3'],mercado:['Mercado','#fbefe3','#b9502a'],jacaranda:['Jacaranda','#f3eef9','#6646b0'],noche:['Noche','#111827','#6fa2ff']};
function applyTheme(){document.body.className=OPT.theme==='talavera'?'':OPT.theme;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=OPT.theme==='noche'?'#111827':THEMES[OPT.theme][1];try{if(window.SpanishApp&&window.SpanishApp.setDark)window.SpanishApp.setDark(OPT.theme==='noche')}catch(e){}
  // a chosen background (the same set as Solitaire's tables) sits behind every screen; the bars take its colour
  const edge=BACKDROP.set(OPT.bg,OPT.bgmove,OPT.theme==='noche');if(edge){if(m)m.content=edge;BACKDROP.bars(edge)}}
function chipset(id,opts,cur,on){const el=$(id);el.innerHTML=opts.map(([k,l])=>`<button data-k="${k}" aria-pressed="${String(k)===String(cur)}">${l}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;on(b.dataset.k);el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}}
function openStyle(){
  chipset('goalSet',GOALS.map(g=>[g.xp,`${g.name} <small>${g.xp} XP</small>`]),LRN.goal,k=>{LRN.goal=+k;saveLRN()});
  chipset('spkSet',[[1,'On'],[0,'Off']],LRN.speak?1:0,k=>{LRN.speak=k==='1';LRN.noSpeakUntil=0;saveLRN()});
  chipset('lisSet',[[1,'On'],[0,'Off']],LRN.listen?1:0,k=>{LRN.listen=k==='1';saveLRN()});
  chipset('openSet',[[0,'In order'],[1,'All open']],LRN.open?1:0,k=>{LRN.open=k==='1';saveLRN()});
  chipset('rateSet',[['.75','Slow'],['.9','Normal'],['1.05','Natural']],String(SO.rate),k=>{SO.rate=+k;saveSO();VOICE.speak('Hola, ¿cómo estás?')});
  chipset('autoSet',[[1,'On'],[0,'Off']],SO.auto?1:0,k=>{SO.auto=k==='1';saveSO()});
  chipset('sfxSet',[[1,'On'],[0,'Off']],SO.sfx?1:0,k=>{SO.sfx=k==='1';saveSO();SND.ok()});
  chipset('musSet',[[1,'On'],[0,'Off']],SO.music?1:0,k=>{SO.music=k==='1';saveSO();SND.init();SND.music()});
  chipset('vibSet',[[1,'On'],[0,'Off']],LRN.vib===false?0:1,k=>{LRN.vib=k==='1';saveLRN();if(LRN.vib)buzz(40)});
  $('musVol').value=SO.vol;
  $('themes').innerHTML=Object.entries(THEMES).map(([k,[n,bg,a]])=>`<button class="sty" data-k="${k}" aria-pressed="${k===OPT.theme}"><i style="background:linear-gradient(135deg,${bg} 0 55%,${a} 55%)"></i>${n}</button>`).join('');
  drawBg();
  fillVoices();$('style').hidden=false;$('style').querySelector('.sheet').scrollTop=0;
}
function drawBg(){BACKDROP.picker($('bgSet'),{value:OPT.bg,move:OPT.bgmove,night:OPT.theme==='noche',orig:{name:'Original',bg:'var(--bg)'},accent:'var(--acc)',
  onChange:(v,mv)=>{OPT.bg=v;OPT.bgmove=mv;saveOPT();applyTheme();drawBg()}})}
function fillVoices(){
  const sel=$('voiceSel'),note=$('voiceNote');
  if(VOICE.isApp){sel.hidden=true;note.textContent=VOICE.hasSpanish()?'Uses your phone\'s Spanish voice (Mexico, or US Spanish if there is none).':'Your phone has no Spanish voice yet. Settings > General management > Text-to-speech > Preferred engine: Google > settings > Install voice data > Spanish (Mexico or United States).';return}
  const vs=VOICE.voices();sel.hidden=!vs.length;
  sel.innerHTML='<option value="">Best Mexican voice</option>'+vs.map(v=>`<option value="${esc(v.name)}"${v.name===SO.voiceName?' selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  const p=VOICE.pick();
  note.textContent=!vs.length?'This browser has no Spanish voice. On Android: Settings > General management > Text-to-speech > Google > Install voice data > Spanish. The Android app may also work better.':p&&VOICE.RANK(p.lang)===5?'Only a Spain Spanish voice was found. It works, but install Spanish (Mexico or United States) for the Mexican accent.':'';
}
$('voiceSel').addEventListener('change',e=>{SO.voiceName=e.target.value;saveSO();VOICE.speak('Hola, mucho gusto.')});
$('voiceTest').addEventListener('click',()=>VOICE.speak('Hola, buenos días. ¿Cómo está usted?'));
$('themes').addEventListener('click',e=>{const b=e.target.closest('.sty');if(!b)return;OPT.theme=b.dataset.k;saveOPT();applyTheme();drawBg();$('themes').querySelectorAll('.sty').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('musVol').addEventListener('input',e=>{SO.vol=+e.target.value;saveSO();SND.music()});
$('hStyle').addEventListener('click',openStyle);
$('styDone').addEventListener('click',()=>{$('style').hidden=true;refresh()});
$('aboutBtn').addEventListener('click',()=>{$('style').hidden=true;about()});
if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{if(!$('style').hidden)fillVoices()});

/* ---------- navigation ---------- */
function refresh(){if(VIEW==='talk')drawTalk();else if(VIEW==='home')drawHome();else if(VIEW==='prac')drawPrac();else if(VIEW==='words')drawWords();else if(VIEW==='prog')drawProg()}
function go(v){show(v);if(v==='prog')$('csvBox').innerHTML='';refresh();$(v).scrollTop=0}
$('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
const APP={home:()=>go('home'),go,record,nextLesson,openLesson:id=>startLesson(id),again:()=>{if(LAST)LAST();else go('home')},learnScene,recordScene,sceneStars};
/* Android back button: close whatever is open, then step back towards Talk. Returns false at Talk. */
window.__back=()=>{
  if(!$('pop').hidden){hidePop();return true}
  const open=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(open.length){open[open.length-1].hidden=true;VOICE.stop();return true}
  if(VIEW==='ex'){$('xClose').click();return true}
  if(VIEW==='talkx'){TALK.quit();return true}
  if(VIEW==='fin'){go(RES.size&&[...RES.values()].sort((a,b)=>b.at-a.at)[0].kind==='scene'?'talk':'home');return true}
  if(VIEW!=='talk'){go('talk');return true}
  return false;
};
/* open straight from a link such as index.html#review (the Android app's shortcuts use this) */
function deepLink(){const h=location.hash.slice(1);if(!h)return;if(h==='review'){go('home');startReview()}else if(h==='lesson'){const l=nextLesson();if(l)startLesson(l.id)}else if(TABS.includes(h))go(h);history.replaceState(null,'',location.pathname+location.search)}
addEventListener('hashchange',deepLink);

/* ---------- start ---------- */
let TS=textScale();document.documentElement.style.setProperty('--ts',TS);
applyTheme();go('talk');deepLink();
if(document.fonts&&document.fonts.load)document.fonts.load('700 20px Outfit').then(()=>{const t=textScale();if(Math.abs(t-TS)>.02){TS=t;document.documentElement.style.setProperty('--ts',TS)}}).catch(()=>{});
window.__sp={WORDS,RES,TALK,sceneStars,get S(){return SES.S},record,streakInfo,dueKeys,doneSet,importCsv,makeCsv};
