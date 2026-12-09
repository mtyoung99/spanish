/* Plays the app in a phone-sized headless browser: a full lesson, a review, a unit test, every practice mode,
   the word list, progress, Copy CSV and Import, settings, and checks that nothing spills off the screen.
   Serve the folder on :8770 first.  node test/ui.js [width] [height] [textScale%] [ua]   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const W=+(process.argv[2]||360),H=+(process.argv[3]||740),TS=+(process.argv[4]||100),UA=process.argv[5]||'';
const OUT=process.env.OUT||'/tmp/sp-shots';require('fs').mkdirSync(OUT,{recursive:true});
const URL='http://localhost:'+(process.env.PORT||8770)+'/index.html';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true,...(UA?{userAgent:UA}:{})});
  await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:new globalThis.URL(URL).origin});
  const pg=await ctx.newPage();const errs=[],problems=[];
  pg.on('pageerror',e=>errs.push('pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/404|favicon/.test(m.text()))errs.push('console: '+m.text())});
  if(TS!==100)await pg.addInitScript(ts=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=`html{-webkit-text-size-adjust:${ts}%;text-size-adjust:${ts}%}`;document.head.appendChild(s)})},TS);
  await pg.addInitScript(()=>{try{if(!localStorage.getItem('sp-sound-v1'))localStorage.setItem('sp-sound-v1',JSON.stringify({sfx:true,music:false,auto:false}))}catch(e){}});
  await pg.goto(URL);await pg.waitForTimeout(700);
  // headless browsers have no microphone: the recogniser "hears" the sentence on screen
  const fakeEar=()=>pg.evaluate(()=>{EAR.listen=()=>Promise.resolve({ok:true,guesses:[document.querySelector('#xbody .q.es').textContent.toLowerCase()]});EAR.available=()=>true});
  await fakeEar();
  const tag=`${W}x${H}-${TS}${UA?'-ua':''}`,shots=new Set(),shot=async n=>{await pg.screenshot({path:`${OUT}/${tag}-${n}.png`})};
  const tap=async(sel,i=0)=>{const els=await pg.$$(sel);const el=els[i];if(!el)throw new Error('no element '+sel);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await pg.waitForTimeout(60)};
  /* layout check: nothing wider than the screen, buttons not clipped, the check button on screen */
  const fits=async where=>{const bad=await pg.evaluate(()=>{const out=[];const vw=innerWidth,vh=innerHeight;
    document.querySelectorAll('.scr:not([hidden]) *,.modal:not([hidden]) *').forEach(e=>{if(e.closest('.chips'))return;const r=e.getBoundingClientRect();if(!r.width)return;if(r.right>vw+1.5||r.left<-1.5)out.push('off screen: '+(e.id||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});
    document.querySelectorAll('.scr:not([hidden]) button,.modal:not([hidden]) button').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')out.push('clipped: '+(e.id||e.className)+' "'+e.textContent.trim().slice(0,30)+'"')});
    const x=document.getElementById('xbtn');if(!document.getElementById('ex').hidden&&!x.hidden){const r=x.getBoundingClientRect();if(r.bottom>vh+1)out.push('check button below the screen')}
    return[...new Set(out)].slice(0,6)});if(bad.length)problems.push(where+': '+bad.join('; '))};
  const cur=()=>pg.evaluate(()=>{const S=__sp.S;if(!S)return null;const e=S.q[S.i];return e?{t:e.t,ans:e.ans,cont:!!e.cont,self:!!e.self,keys:e.keys,i:S.i,total:S.total,locked:S.locked}:{done:true}});
  const seenTypes=new Set();
  /* answer the current exercise; wrong=true answers wrongly on purpose */
  async function answer(ex,wrong){
    seenTypes.add(ex.t);
    if(!shots.has(ex.t)){shots.add(ex.t);await shot('ex-'+ex.t);await fits('exercise '+ex.t)}
    if(ex.cont){await tap('#xbtn');return}
    if(ex.t==='match'){
      const keys=ex.keys;if(wrong){await tap('.match .opt[data-s=L]',0);await tap(`.match .opt[data-s=R]:not([data-k="${keys[0]}"])`)}
      for(const k of keys){await tap(`.match .opt[data-s=L][data-k="${k}"]`);await tap(`.match .opt[data-s=R][data-k="${k}"]`)}
      await pg.waitForTimeout(600);return 'self';
    }
    if(ex.t==='speak'){await tap('#micB');await pg.waitForTimeout(700);if(!shots.has('speak-ok')){shots.add('speak-ok');await shot('speak-heard')}await tap('#xbtn');return 'self'}
    if(['mc','listen','numRead'].includes(ex.t)){
      const i=await pg.evaluate(([a,wrong])=>{const o=[...document.querySelectorAll('#xbody .opt')];const k=o.findIndex(x=>x.textContent.replace(/^\d/,'').trim()===a);return wrong?(k+1)%o.length:k},[ex.ans,wrong]);
      if(i<0)throw new Error('answer not offered: '+ex.ans);await tap('#xbody .opt',i);
    }else if(ex.t==='gender'||ex.t==='clock'){
      const i=await pg.evaluate(([a,wrong])=>{const o=[...document.querySelectorAll('#xbody .opt')];const k=o.findIndex(x=>x.textContent.trim()===a);return wrong?(k+1)%o.length:k},[ex.ans,wrong]);await tap('#xbody .opt',i);
    }else if(ex.t==='tiles'){
      const order=wrong?ex.ans.slice().reverse():ex.ans;
      for(const w of order){const i=await pg.evaluate(w=>[...document.querySelectorAll('#bank .tl')].findIndex(x=>x.textContent===w&&!x.classList.contains('used')),w);if(i<0)throw new Error('tile missing: '+w);await tap('#bank .tl',i)}
    }else{
      // typed answers: type it without accents sometimes, to check the lenient marking
      const txt=wrong?'xyz':Math.random()<.3?ex.ans.normalize('NFD').replace(/[́]/g,''):ex.ans;
      await pg.fill('#ans','');await pg.type('#ans',txt,{delay:5});
      if(!wrong&&ex.t!=='numHear'&&Math.random()<.5){await tap('.acc button',0);await pg.keyboard.press('Backspace')}
    }
    await tap('#xbtn');await pg.waitForTimeout(80);
    if(!shots.has('fb-'+(wrong?'bad':'ok'))){shots.add('fb-'+(wrong?'bad':'ok'));await shot('feedback-'+(wrong?'bad':'ok'));await fits('feedback')}
    await tap('#xbtn');
  }
  async function play(name,wrongEvery=0){
    let n=0,guard=0;
    while(guard++<120){
      const ex=await cur();if(!ex||ex.done){break}
      if(await pg.isVisible('#fin'))break;
      n++;await answer(ex,wrongEvery&&n%wrongEvery===0&&!ex.cont&&ex.t!=='speak');
      await pg.waitForTimeout(40);
      if(await pg.isVisible('#fin'))break;
    }
    await pg.waitForTimeout(300);
    const fin=await pg.isVisible('#fin');if(!fin)problems.push(name+': did not reach the summary');
    await shot('fin-'+name);await fits('summary '+name);
    const t=await pg.textContent('#fin h2').catch(()=>'');console.log(name,'->',t.trim(),n,'exercises');
    return t;
  }
  const res={};
  /* ---------- Talk scenes ---------- */
  const T=()=>pg.evaluate(()=>{const P=__sp.TALK.P;if(!P)return null;const N=P.sc.nodes[P.node]||{};
    return{over:P.over,node:P.node,you:!!N.you,full:N.you?__sp.TALK.cap(__sp.TALK.sub(N.help[2],P.vars)):'',busy:document.getElementById('tSend').disabled,turns:P.turns,goals:P.goals.size,choices:document.querySelectorAll('#tChoices .opt').length}});
  const waitTurn=async()=>{for(let k=0;k<80;k++){if(await pg.isVisible('#fin'))return null;const t=await T();if(t&&t.you&&!t.busy&&!t.over)return t;await pg.waitForTimeout(150)}throw new Error('scene stuck')};
  const say=async txt=>{await pg.fill('#tIn',txt);await tap('#tSend');await pg.waitForTimeout(120)};
  async function playScene(id,how){
    await pg.evaluate(()=>{document.querySelectorAll('#nav button')[0].click()});await pg.waitForTimeout(150);
    await tap(`[data-s=${id}]`);await pg.waitForTimeout(200);
    if(!shots.has('scene-sheet')){shots.add('scene-sheet');await shot('scene-sheet');await fits('scene sheet')}
    await tap(await pg.isVisible('#scRes')?'#scRes':'#scGo');await pg.waitForTimeout(300);
    let turn=0,t;
    let lastKey='',same=0;
    while((t=await waitTurn())){
      turn++;const key=t.node+'|'+t.turns;same=key===lastKey?same+1:0;lastKey=key;if(same>4||turn>60){problems.push(id+': stuck at '+t.node+' ('+how+')');await shot('stuck-'+id);break}
      if(how==='full'&&turn===1){
        if(!shots.has('scene-first')){shots.add('scene-first');await shot('scene-first');await fits('scene')}
        for(let k=0;k<3;k++){await tap('#tHelp');await pg.waitForTimeout(80)}
        if(!shots.has('scene-help')){shots.add('scene-help');await shot('scene-help');await fits('scene help')}
        await say(t.full);continue;
      }
      if(how==='full'&&turn===2){
        // ask to hear it again, then get it wrong twice: choices appear
        await say('¿Mande?');await waitTurn();
        await say('no sé');await waitTurn();await say('hola');const t2=await waitTurn();
        if(!t2||!t2.choices)problems.push(id+': choices did not appear after two misses');
        if(!shots.has('scene-choices')){shots.add('scene-choices');await shot('scene-choices');await fits('scene choices')}
        const i=await pg.evaluate(full=>[...document.querySelectorAll('#tChoices .opt')].findIndex(b=>b.textContent===full),t2.full);
        if(i<0)problems.push(id+': the right phrase is not among the choices');else await tap('#tChoices .opt',i);
        continue;
      }
      if(how==='full'&&turn===3){
        // leave mid-scene and come back
        await tap('#tClose');await pg.waitForTimeout(300);
        const resume=await pg.isVisible(`[data-s=${id}] em`);if(!resume)problems.push(id+': no Resume after leaving');
        await shot('talk-resume');await tap(`[data-s=${id}]`);await pg.waitForTimeout(150);await tap('#scRes');await pg.waitForTimeout(400);
        const t3=await waitTurn();if(!t3||t3.node!==t.node)problems.push(id+': resumed at a different step');
        await say(t3.full);continue;
      }
      if(how==='mic'){await pg.evaluate(full=>{EAR.available=()=>true;EAR.listen=onP=>{onP&&onP(full.slice(0,5));return Promise.resolve({ok:true,guesses:['algo diferente',full.toLowerCase()]})}},t.full);await tap('#tMic');await pg.waitForTimeout(150);continue}
      await say(t.full);
    }
    await pg.waitForTimeout(400);
    if(!await pg.isVisible('#fin')){problems.push(id+': no recap');return}
    if(!shots.has('scene-fin')){shots.add('scene-fin');await shot('scene-fin');await fits('scene recap');await pg.evaluate(()=>document.getElementById('fin').scrollTop=9999);await shot('scene-fin-2')}
    const h=await pg.textContent('#fin h2'),stars=await pg.$$eval('#fin .starsbig .on',a=>a.length);
    console.log('scene',id,how,'->',h.trim(),stars+' stars,',turn,'turns');
    await tap('#finHome');await pg.waitForTimeout(200);
  }
  await shot('talk');await fits('talk');
  await playScene('tacos','full');
  await playScene('taxi','mic');
  await playScene('recarga','typed');
  if(process.env.ALLSCENES)for(const id of await pg.evaluate(()=>SCENES.map(s=>s.id)))if(!['tacos','taxi','recarga'].includes(id))await playScene(id,'typed');
  await shot('talk-after');await fits('talk after');
  res.scenes=await pg.evaluate(()=>({stars:__sp.sceneStars(),words:__sp.WORDS.size,res:[...__sp.RES.values()].filter(r=>r.kind==='scene').length}));
  await tap('#nav button',4);await pg.waitForTimeout(150);await shot('progress-scenes');
  if(process.env.SCENESONLY){console.log(JSON.stringify(res));console.log(problems.length?'PROBLEMS:\n'+problems.join('\n'):'layout ok');console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();process.exit(errs.length||problems.length?1:0)}
  await fakeEar();
  await tap('#nav button',1);await pg.waitForTimeout(150);
  await shot('home');await fits('home');
  // 1. first lesson, with some wrong answers
  await tap('#goNext');await pg.waitForTimeout(250);
  await play('lesson1',5);
  res.after1=await pg.evaluate(()=>({words:__sp.WORDS.size,res:__sp.RES.size,done:[...__sp.doneSet()]}));
  await tap('#finNext');await pg.waitForTimeout(200);await play('lesson2',0);
  await tap('#finHome');await pg.waitForTimeout(200);await shot('home-after');await fits('home after');
  // 2. make words due (pretend it's two days later) and review
  await pg.evaluate(()=>{for(const[k,s]of __sp.WORDS){s.due='2020-01-01'}});
  await pg.evaluate(()=>{document.querySelectorAll('#nav button')[1].click()});await pg.waitForTimeout(150);
  await shot('home-due');
  await tap('#goRev');await pg.waitForTimeout(200);await play('review',4);await tap('#finHome');
  res.afterReview=await pg.evaluate(()=>{const v=[...__sp.WORDS.values()];return{iv:v.map(s=>s.iv).join(','),due:__sp.dueKeys().length}});
  // 3. unit test of unit 2 (no lessons there yet)
  await pg.evaluate(()=>{document.querySelector('[data-uh=u2]').click()});await pg.waitForTimeout(150);
  await tap('[data-t=u2]');await pg.waitForTimeout(150);await shot('test-sheet');await fits('test sheet');await tap('#tGo');await pg.waitForTimeout(200);
  const tt=await play('unittest',0);res.unitTest=tt;
  await tap('#finHome');
  res.afterTest=await pg.evaluate(()=>[...__sp.doneSet()].filter(x=>x.startsWith('u2')).length);
  // 4. practice modes
  await tap('#nav button',2);await pg.waitForTimeout(150);await shot('practice');await fits('practice');
  for(const g of ['weak','listen','time','speak']){
    await tap(`[data-g=${g}]`);await pg.waitForTimeout(250);
    if(await pg.isVisible('#ex')){await play(g,6);await tap('#finHome');await tap('#nav button',2);await pg.waitForTimeout(100)}
    else{const t=await pg.textContent('#toast');console.log(g,'not started:',t);await pg.waitForTimeout(2800)}
  }
  await tap('[data-g=verbs]');await pg.waitForTimeout(150);await shot('verbs-setup');await fits('verbs setup');
  await tap('#vT button',1);await tap('#vS button',3);await tap('#vGo');await pg.waitForTimeout(200);await play('verbs',5);await tap('#finHome');await tap('#nav button',2);
  await tap('[data-g=numbers]');await pg.waitForTimeout(150);await tap('#nR button',3);await tap('#nGo');await pg.waitForTimeout(200);await play('numbers',4);await tap('#finHome');await tap('#nav button',2);
  // speed match: play a few boards, then let the clock run out
  await tap('[data-g=match]');await pg.waitForTimeout(250);
  for(let k=0;k<3;k++){const ex=await cur();if(ex&&ex.t==='match')await answer(ex,k===1);await pg.waitForTimeout(200)}
  await pg.evaluate(()=>{const S=__sp.S;S.left=1});await pg.waitForTimeout(1500);
  await shot('fin-match');res.match=await pg.textContent('#fin .res3');await tap('#finHome');
  await tap('#nav button',2);await tap('[data-g=tables]');await pg.waitForTimeout(150);await tap('.verbs button',5);await pg.waitForTimeout(100);await shot('verb-table');await fits('verb table');await tap('#sheet [data-close]');
  // 5. words
  await tap('#nav button',3);await pg.waitForTimeout(150);await shot('words');await fits('words');
  await pg.fill('#wFind','gracias');await pg.waitForTimeout(150);res.search=await pg.$$eval('.wrow',a=>a.length);
  await tap('.wrow');await pg.waitForTimeout(150);await shot('word-detail');await fits('word detail');await tap('#sheet [data-close]');
  await pg.fill('#wFind','');await tap('#wFilt button',4);await pg.waitForTimeout(150);res.allWords=await pg.$$eval('.wrow',a=>a.length);
  // 6. progress, Copy CSV, Import round trip
  await tap('#nav button',4);await pg.waitForTimeout(150);await shot('progress');await fits('progress');
  await tap('#copyBtn');await pg.waitForTimeout(200);
  const csv=await pg.evaluate(()=>navigator.clipboard.readText().catch(()=>__sp.makeCsv()));
  res.csvLines=csv.split('\n').length;
  const before=await pg.evaluate(()=>({r:__sp.RES.size,w:__sp.WORDS.size}));
  await pg.evaluate(()=>{localStorage.clear()});await pg.reload();await pg.waitForTimeout(600);await fakeEar();
  res.cleared=await pg.evaluate(()=>__sp.RES.size+__sp.WORDS.size);
  await tap('#nav button',4);await tap('#impBtn');await pg.fill('#impTxt',csv);await tap('#impGo');await pg.waitForTimeout(200);
  res.importMsg=await pg.textContent('#impMsg');
  const after=await pg.evaluate(()=>({r:__sp.RES.size,w:__sp.WORDS.size}));
  if(before.r!==after.r||before.w!==after.w)problems.push(`import lost data: before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
  await tap('#impGo');await pg.waitForTimeout(100);res.reimport=await pg.textContent('#impMsg');
  // 7. settings and back button
  await tap('#nav button',1);await tap('#hStyle');await pg.waitForTimeout(150);await shot('settings');await fits('settings');
  await tap('#themes .sty',3);await pg.waitForTimeout(100);await pg.evaluate(()=>document.querySelector('#style .sheet').scrollTop=0);await shot('settings-noche');
  await tap('#styDone');await shot('home-noche');await fits('home noche');
  await tap('#goNext');await pg.waitForTimeout(250);await shot('ex-noche');
  const back=await pg.evaluate(()=>[__back(),!document.getElementById('sheet').hidden]);await tap('#qYes').catch(()=>{});
  res.back=back;
  await tap('#hStyle');await tap('#themes .sty',0);await tap('#styDone');
  console.log(JSON.stringify(res,null,1));
  console.log('exercise types seen:',[...seenTypes].join(', '));
  console.log(problems.length?'LAYOUT/FLOW PROBLEMS:\n'+problems.join('\n'):'layout ok');
  console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');
  await b.close();process.exit(errs.length||problems.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
