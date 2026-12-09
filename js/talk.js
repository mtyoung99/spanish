/* Talk: everyday scenes in Mexico played as a conversation. No AI: each scene is a branching script (scenes.js).
   Your spoken or typed line is matched by key words against what each step accepts.
   Help comes on a ladder: a key word, a sentence starter, the full phrase with English, then choices. Less help, more stars. */
const TALK=(()=>{
  /* ---------- matching ---------- */
  const norm=s=>' '+CHK.loose(String(s).replace(/\d[\d,]*/g,d=>' '+NUM.words(+d.replace(/,/g,''))+' ')).replace(/\s+/g,' ').trim()+' ';
  function hasAlt(t,alt){alt=alt.trim();if(!alt)return false;const pre=alt.endsWith('*');const a=CHK.loose(pre?alt.slice(0,-1):alt);if(!a)return false;return pre?t.includes(' '+a):t.includes(' '+a+' ')}
  const hasGroup=(t,g)=>g.split('|').some(a=>hasAlt(t,a));
  const REPEAT='mande|repetir|repite|repita|otra vez|mas despacio|no entiendo|no entendi|como dijo|perdon como|que dijo';
  /* ---------- scene variables: {name}, {n}, {price}... each {es, en, k (match words)} ---------- */
  function rollVars(sc,rnd=Math.random){
    const v={};
    const cast=sc.cast;v.name=pickV(cast.names.map(n=>({es:n,en:n,k:n.split(' ').pop()})),rnd);
    for(const[k,f]of Object.entries(sc.vars||{})){const r=typeof f==='function'?f(v,rnd):pickV(f,rnd);v[k]=typeof r==='object'?r:{es:String(r),en:String(r)}}
    return v;
  }
  const pickV=(a,rnd)=>a[Math.floor(rnd()*a.length)];
  function sub(s,v,lang){return String(s).replace(/\{(\w+)(?:\.(\w+))?\}/g,(m,k,f)=>{const x=v[k];if(!x)return m;const fld=f||(lang==='en'?'en':'es');return x[fld]!=null?x[fld]:x.es})}
  /* capital letter at the start of a line (after ¿ ¡ or a quote) */
  const cap=s=>String(s).replace(/^([¿¡"“]*)(\p{Ll})/u,(_,p,c)=>p+c.toUpperCase());
  /* numbers as words for the voice: 18.20 -> dieciocho con veinte, 500 -> quinientos */
  const spoken=s=>String(s).replace(/(\d+)\.(\d\d)\b/g,(m,a,b)=>NUM.words(+a)+' con '+NUM.words(+b)).replace(/\d[\d,]*/g,d=>NUM.words(+d.replace(/,/g,'')));
  /* the words that count for a variable when matching */
  const subNeed=(g,v)=>g.replace(/\{(\w+)\}/g,(m,k)=>{const x=v[k];if(!x)return m;return x.k||x.es});
  /* noTrap: skip answers that lead somewhere bad on purpose (like saying yes to a wrong number) */
  function matchRule(N,text,v,noTrap){
    const t=norm(text);
    for(const r of N.ok||[]){if(noTrap&&r.trap)continue;if(r.need.every(g=>hasGroup(t,subNeed(g,v)))&&!(r.not||[]).some(g=>hasGroup(t,subNeed(g,v))))return r}
    return null;
  }
  const isRepeat=text=>hasGroup(norm(text),REPEAT);
  /* ---------- state ---------- */
  let P=null;const SAVE='sp-scene-save-v1';
  const save=()=>{if(P&&!P.over)store.set(SAVE,{id:P.id,vars:P.vars,node:P.node,log:P.log,goals:[...P.goals],help:P.help,misses:P.misses,turns:P.turns,t0:P.t0,said:P.said,lastSay:P.lastSay,hl:P.hl,tm:P.tm})};
  const saved=()=>store.get(SAVE,null);
  const sceneOf=id=>SCENES.find(s=>s.id===id);
  function start(id,resume,vars){
    const sc=sceneOf(id);if(!sc)return;
    const sv=saved();
    if(resume&&sv&&sv.id===id){P=Object.assign({sc,over:false},sv,{goals:new Set(sv.goals)})}
    else{P={id,sc,vars:vars||rollVars(sc),node:null,log:[],goals:new Set(),help:[],misses:0,turns:0,t0:Date.now(),said:[],lastSay:null,hl:0,tm:0,over:false}}
    show('talkx');$('tTitle').textContent=sc.title;
    drawGoals();$('chat').innerHTML='';$('tHint').innerHTML='';$('tChoices').innerHTML='';
    // replay the conversation so far
    $('tGoals').hidden=true;$('tGoalsBtn').setAttribute('aria-expanded','false');
    bubble('sys',`<b>${esc(sc.icon)} ${esc(sc.title)}</b><span>${esc(sub(sc.intro,P.vars,'en'))}</span><ul>${Object.values(sc.goals).map(g=>`<li>🎯 ${esc(cap(sub(g,P.vars,'en')))}</li>`).join('')}</ul>`,{raw:true});
    for(const m of P.log)if(m.who==='npc')npcBubble(m.es,m.en,false);else if(m.who==='you')bubble('you',esc(m.es),{raw:true});else if(m.who==='goal')bubble('gl',m.es,{anim:false});
    SND.init&&SND.init();
    if(P.node)await_(P.node,true);else enter('start');
  }
  /* ---------- the conversation ---------- */
  function enter(id){
    const N=P.sc.nodes[id];if(!N){console.warn('no node',id);return}
    P.node=id;P.hl=0;P.tm=0;
    const go=()=>{
      if(N.set)for(const[k,f]of Object.entries(N.set))P.vars[k]=typeof f==='function'?f(P.vars):P.vars[f];
      if(N.say){const[es,en]=pickV(N.say,Math.random);say(cap(sub(es,P.vars)),cap(sub(en,P.vars,'en')))}
      if(N.goal)reach(N.goal);
      if(N.end){setTimeout(()=>finish(N),N.say?1800:200);return}
      if(N.rand){let r=Math.random(),acc=0;for(const[p,to]of N.rand){acc+=p;if(r<acc||p>=1){setTimeout(()=>enter(to),900);return}}}
      if(N.to&&!N.you){setTimeout(()=>enter(N.to),1100);return}
      await_(id);
    };
    go();
  }
  function await_(id,resumed){
    const N=P.sc.nodes[id];P.node=id;save();
    $('tTask').innerHTML=`<b>Your turn:</b> ${esc(cap(sub(N.you,P.vars,'en')))}`;
    $('tHint').innerHTML='';$('tChoices').innerHTML='';$('tIn').value='';
    if(P.hl>0)for(let i=1;i<=P.hl;i++)showHelp(i,true);
    setBusy(false);
    if(resumed&&P.lastSay)setTimeout(()=>VOICE.speak(spoken(P.lastSay)),300);
  }
  function say(es,en){
    P.log.push({who:'npc',es,en});P.lastSay=es;npcBubble(es,en,true);
    if(SO.auto&&!SO.mute)VOICE.speak(spoken(es));
  }
  function npcBubble(es,en,anim){
    const who=P.sc.cast;
    bubble('npc',`<div class="who">${esc(who.icon)} ${esc(P.vars.name.es)} <small>${esc(who.role)}</small></div><p class="es">${wordify(es)}</p><p class="en" hidden>${esc(en)}</p>
      <div class="bacts"><button data-say="${esc(spoken(es))}" aria-label="Hear it">${ICON.spk}</button><button data-say="${esc(spoken(es))}" data-slow="1" aria-label="Hear it slowly">${ICON.slow}</button><button class="ten" aria-label="Show English">EN</button></div>`,{raw:true,anim});
  }
  function bubble(who,html,{raw,anim}={}){
    const d=document.createElement('div');d.className='bub '+who+(anim===false?'':' in');d.innerHTML=raw?html:esc(html);
    $('chat').appendChild(d);requestAnimationFrame(()=>{$('chat').scrollTop=$('chat').scrollHeight});return d;
  }
  $('chat').addEventListener('click',e=>{const b=e.target.closest('.ten');if(b){const en=b.closest('.bub').querySelector('.en');en.hidden=!en.hidden;b.classList.toggle('on',!en.hidden)}});
  let busy=false;const setBusy=on=>{busy=on;$('tSend').disabled=on;$('tMic').disabled=on};
  /* the learner's line */
  function submit(text,how){
    if(!P||busy||P.over)return;text=String(text||'').trim();if(!text)return;
    const N=P.sc.nodes[P.node];if(!N||!N.you)return;
    hidePop();bubble('you',esc(text),{raw:true});P.log.push({who:'you',es:text});$('tIn').value='';
    setBusy(true);
    if(isRepeat(text)&&!matchRule(N,text,P.vars)){
      setTimeout(()=>{const es=P.lastSay||'';const pre=pickV(['Claro.','Sí, cómo no.','Ah, sí.'],Math.random);P.log.push({who:'npc',es:pre+' '+es,en:''});npcBubble(pre+' '+es,'(says it again, more slowly)',true);VOICE.speak(spoken(es),{slow:true});setBusy(false);save()},500);
      return;
    }
    const r=matchRule(N,text,P.vars);
    if(r){
      P.turns++;P.help.push(Math.max(P.hl,how==='choice'?3:0));P.said.push({task:cap(sub(N.you,P.vars,'en')),you:text,model:cap(sub(N.help[2],P.vars)),en:cap(sub(N.help[3]||'',P.vars,'en')),hl:Math.max(P.hl,how==='choice'?3:0)});
      if(r.goal&&!P.goals.has(r.goal)){reach(r.goal);SND.combo&&SND.combo(P.goals.size)}else SND.pop&&SND.pop(2);
      if(r.set)for(const[k,f]of Object.entries(r.set))P.vars[k]=typeof f==='function'?f(P.vars):P.vars[f];
      $('tHint').innerHTML='';$('tChoices').innerHTML='';
      setTimeout(()=>{setBusy(false);enter(r.to)},650);
    }else{
      P.misses++;P.tm++;SND.bad&&SND.bad();buzz(40);
      setTimeout(()=>{
        const lines=N.miss||[['¿Mande?','Pardon?'],['Perdón, ¿cómo?','Sorry, what?'],['No le entendí bien. ¿Me lo repite?','I didn\'t quite understand. Could you say it again?']];
        const ln=lines[(P.tm-1)%lines.length],es=cap(sub(ln[0],P.vars)),en=cap(sub(ln[1],P.vars,'en'));P.log.push({who:'npc',es,en});npcBubble(es,en,true);if(SO.auto&&!SO.mute)VOICE.speak(spoken(es));
        setBusy(false);
        if(P.tm>=2&&P.hl<4){P.hl=4;showHelp(4)}else if(P.tm===1&&P.hl<1){P.hl=1;showHelp(1)}
        save();
      },500);
    }
  }
  /* ---------- help ladder ---------- */
  function showHelp(lv,quiet){
    const N=P.sc.nodes[P.node];if(!N||!N.you)return;const[word,starter,full]=N.help.map(x=>sub(x||'',P.vars)).map((x,i)=>i?cap(x):x);const enT=cap(sub(N.help[3]||'',P.vars,'en'));
    const h=$('tHint');
    if(lv===1)h.innerHTML=`<p><span class="lab">Key word</span> <b>${wordify(word)}</b> ${spkBtn(spoken(word)).replace('class="spk"','class="spk mini"')}</p>`;
    if(lv===2)h.insertAdjacentHTML('beforeend',`<p><span class="lab">Start with</span> <b>${wordify(starter)}</b></p>`);
    if(lv===3)h.insertAdjacentHTML('beforeend',`<p><span class="lab">You could say</span> <b>${wordify(full)}</b> ${spkBtn(spoken(full)).replace('class="spk"','class="spk mini"')}<br><small>${esc(enT)}</small></p>`);
    if(lv===4){
      const opts=choicesFor(N);h.innerHTML='';
      $('tChoices').innerHTML=opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.es)}</button>`).join('');
      $('tChoices').onclick=e=>{const b=e.target.closest('.opt');if(!b||busy)return;const o=opts[+b.dataset.i];
        if(o.ok){submit(o.es,'choice')}else{b.classList.add('wrong','shake');P.misses++;SND.bad&&SND.bad();setTimeout(()=>b.classList.remove('shake'),400);toast(o.why||'That doesn\'t fit here.')}};
    }
    $('tHelp').textContent=P.hl>=4?'Help':['Help','More help','More help','Show choices'][P.hl]||'Help';
    if(!quiet)requestAnimationFrame(()=>{$('chat').scrollTop=$('chat').scrollHeight;const d=document.querySelector('.tdtop'),el=lv===4?$('tChoices'):$('tHint').lastElementChild;if(el)d.scrollTop+=el.getBoundingClientRect().top-d.getBoundingClientRect().top-4});
  }
  function choicesFor(N){
    if(N._choices&&N._choicesFor===P.node+P.turns)return N._choices;
    const right={es:cap(sub(N.help[2],P.vars)),ok:true},seen=new Set([CHK.base(right.es)]);
    // a wrong choice must not be something this step would accept
    const fits=o=>{const b=CHK.base(o.es);if(seen.has(b)||matchRule(N,o.es,P.vars,true)||o.es.includes('{'))return false;seen.add(b);return true};
    let wrong=(N.wrong||[]).map(([es,why])=>({es:cap(sub(es,P.vars)),why:why&&cap(sub(why,P.vars,'en')),ok:false})).filter(fits);
    if(wrong.length<2){const others=Object.entries(P.sc.nodes).filter(([k,n])=>n.you&&n!==N&&n.help).map(([k,n])=>({es:cap(sub(n.help[2],P.vars)),why:'That fits a different moment in this scene.',ok:false}));wrong=wrong.concat(shuffle(others).filter(fits)).slice(0,2)}
    const list=shuffle([right,...wrong.slice(0,2)]);N._choices=list;N._choicesFor=P.node+P.turns;return list;
  }
  $('tHelp').addEventListener('click',()=>{if(!P||busy)return;if(P.hl<4){P.hl++;showHelp(P.hl);save()}});
  $('tSend').addEventListener('click',()=>submit($('tIn').value,'typed'));
  $('tIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit($('tIn').value,'typed')}});
  $('tAcc').addEventListener('click',()=>{const row=$('tAccRow');if(!row.firstChild)row.appendChild(accentKeys($('tIn')));row.hidden=!row.hidden;$('tAcc').classList.toggle('on',!row.hidden)});
  $('tReplay').addEventListener('click',()=>{if(P&&P.lastSay)VOICE.speak(P.lastSay,{slow:true})});
  $('tMic').addEventListener('click',async()=>{
    if(!P||busy)return;
    if(EAR.busy){EAR.stop();return}
    if(!EAR.available()){toast(EAR.kind==='none'?'Speech isn\'t available in this browser. Type instead, or use the Android app.':'The microphone is off. Type instead.');return}
    VOICE.stop();const m=$('tMic');m.classList.add('on');const inp=$('tIn');inp.placeholder='Listening…';
    const r=await EAR.listen(t=>{inp.value=t});
    m.classList.remove('on');inp.placeholder='Say it or type it in Spanish';
    if(!r.ok){inp.value='';toast(r.err==='denied'?'The microphone isn\'t allowed. Type instead.':r.err==='network'?'Speech needs an internet connection. Type instead.':'I didn\'t catch that. Try again.');return}
    // pick the guess that the scene understands, if any
    const N=P.sc.nodes[P.node];const g=r.guesses.find(x=>matchRule(N,x,P.vars))||r.guesses.find(isRepeat)||r.guesses[0];
    submit(g,'spoken');
  });
  function reach(g){if(P.goals.has(g))return;P.goals.add(g);drawGoals();const t='✓ '+cap(sub(P.sc.goals[g],P.vars,'en'));P.log.push({who:'goal',es:t});bubble('gl',t)}
  function drawGoals(){
    const sc=P.sc,n=Object.keys(sc.goals).length;$('tGoalsBtn').textContent=`🎯 ${P.goals.size}/${n}`;$('tGoalsBtn').setAttribute('aria-label',`Goals: ${P.goals.size} of ${n} done`);$('tGoals').innerHTML=Object.entries(sc.goals).map(([k,t])=>`<span class="${P.goals.has(k)?'done':''}">${P.goals.has(k)?'✓':'○'} ${esc(sub(t,P.vars,'en'))}</span>`).join('');
  }
  /* ---------- the end ---------- */
  function stars(){const pts=P.help.reduce((a,h)=>a+(h>=3?2:h>=1?.5:0),0)+P.misses*.25;const all=Object.keys(P.sc.goals).every(g=>P.goals.has(g));if(!all)return 0;return pts===0?3:pts<=Math.max(1,P.turns*.5)?2:1}
  function finish(N){
    P.over=true;store.del(SAVE);VOICE.stop();
    const st=stars(),sec=Math.round((Date.now()-P.t0)/1000);
    const learned=APP.learnScene(P.sc);
    const o=APP.recordScene({id:P.id,turns:P.turns,stars:st,sec,help:P.help.filter(h=>h>0).length,goals:P.goals.size,of:Object.keys(P.sc.goals).length});
    const sc=P.sc;
    $('fin').innerHTML=`<div class="burst">${st===3?'🌟':st?'🎉':'👏'}</div><h2>${N.fail?'Not this time':st?'¡Lo lograste!':'Scene over'}</h2>
      <p class="sub">${esc(sc.title)}${N.fail?'. Try again for a different ending.':''}</p>
      <div class="starsbig" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<span class="${i<=st?'on':''}">★</span>`).join('')}</div>
      <div class="res3"><div><b>+${o.xp}</b><span>XP</span></div><div><b>${P.goals.size}/${Object.keys(sc.goals).length}</b><span>goals</span></div><div><b>${SES.fmtTime(sec)}</b><span>time</span></div></div>
      <div class="streakmsg" ${o.goalNow?'':'hidden'}>🔥 Daily goal reached! ${o.streak}-day streak.</div>
      <div class="card watch"><h3>What you said</h3><ul class="said">${P.said.map(s=>`<li><span class="tk">${esc(s.task)}</span><b>${esc(s.you)}</b>${CHK.base(s.you)!==CHK.base(s.model)?`<span class="alt">${s.hl?'You had help. ':''}Also natural: <i>${esc(s.model)}</i> <button class="fbs mini" data-say="${esc(s.model)}" aria-label="Hear it">${ICON.spk}</button></span>`:''}</li>`).join('')}</ul></div>
      <div class="card watch"><h3>Phrases from this scene</h3><p class="sub" style="text-align:left">${learned?plural(learned,'new phrase')+' added to your daily review.':'These are already in your reviews.'}</p><ul class="said">${sc.learn.map(l=>{const[es,en]=l.split(' = ');return`<li><b>${esc(es)}</b> <button class="fbs mini" data-say="${esc(es)}" aria-label="Hear it">${ICON.spk}</button><span class="tk">${esc(en)}</span></li>`}).join('')}</ul></div>
      <div style="display:flex;flex-direction:column;gap:8px"><button class="big" id="finAgain">Play again<small>Names, prices and twists change</small></button><button class="ghost" id="finHome">Done</button></div>`;
    show('fin');if(o.goalNow)SND.streak();else SND.done();
    $('finHome').onclick=()=>APP.go('talk');$('finAgain').onclick=()=>start(P.id);
  }
  function quit(){
    if(!P)return;EAR.stop();VOICE.stop();
    if(P.over||!P.turns){if(!P.turns)store.del(SAVE);P=null;APP.go('talk');return}
    save();P=null;APP.go('talk');toast('Saved. You can pick up where you left off.');
  }
  $('tClose').addEventListener('click',quit);
  $('tGoalsBtn').addEventListener('click',()=>{const g=$('tGoals');g.hidden=!g.hidden;$('tGoalsBtn').setAttribute('aria-expanded',!g.hidden)});
  /* ---------- the Talk screen ---------- */
  function draw(){
    const sv=saved(),best=APP.sceneStars();
    const next=SCENES.find(s=>!best[s.id]);
    $('scenes').innerHTML=SCENES.map(s=>{const b=best[s.id]||0,res=sv&&sv.id===s.id;
      return`<button class="scard${next&&next.id===s.id&&!res?' next':''}" data-s="${s.id}"><span class="sicon">${s.icon}</span><span class="sbody"><b>${esc(s.title)}</b><span>${esc(s.es)}</span><span class="sgoal">${esc(sub(s.blurb,{},'en'))}</span></span><span class="sstars">${res?'<em>Resume</em>':[1,2,3].map(i=>`<i class="${i<=b?'on':''}">★</i>`).join('')}</span></button>`}).join('');
  }
  $('scenes').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const sc=sceneOf(b.dataset.s),sv=saved();
    const helps=(sc.uses||[]).map(u=>CO.unitOf(u)).filter(Boolean),res=sv&&sv.id===sc.id,v=res?sv.vars:rollVars(sc);
    sheet(`<h2>${esc(sc.icon)} ${esc(sc.title)}</h2><p>${esc(sc.es)}</p><div class="card" style="box-shadow:none;background:var(--btn);margin-top:12px"><p style="margin:0 0 6px">${esc(sub(sc.intro,v,'en'))}</p><b>Goals</b><ul style="margin:4px 0 0;padding-left:20px">${Object.values(sc.goals).map(g=>`<li>${esc(cap(sub(g,v,'en')))}</li>`).join('')}</ul></div>
      ${helps.length?`<p class="wn">Helpful lessons: ${helps.map(u=>esc(u.icon+' '+u.title)).join(', ')}</p>`:''}
      <p class="wn">Speak or type your lines in Spanish. Stuck? Tap <b>Help</b> for a key word, then a starter, then the whole phrase. Less help earns more stars.</p>
      ${res?`<button class="big" id="scRes">Continue where you left off</button><button class="ghost" id="scGo">Start over</button>`:`<button class="big" id="scGo">Start</button>`}<button class="ghost" data-close>Not now</button>`,el=>{
      const g=el.querySelector('#scGo');if(g)g.onclick=()=>{closeSheet();store.del(SAVE);start(sc.id,false,res?rollVars(sc):v)};
      const r=el.querySelector('#scRes');if(r)r.onclick=()=>{closeSheet();start(sc.id,true)};
    });
  });
  return{draw,start,quit,norm,matchRule,rollVars,sub,cap,spoken,isRepeat,choicesFor:N=>choicesFor(N),get P(){return P},submit,showHelp};
})();
