/* Checks every Talk scene: links between steps, that the help phrases are accepted, that wrong choices are not,
   that playing with the help phrases always finishes with every goal, and that every Spanish word can be looked up.
   node test/scenes.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const stub=new Proxy(function(){},{get:(t,p)=>p===Symbol.toPrimitive?()=>'':p==='value'||p==='innerHTML'||p==='textContent'?'':stub,apply:()=>stub,set:()=>true});
const ctx={console,setTimeout:()=>0,clearTimeout(){},Date,Math,JSON,Map,Set,module:undefined,
  document:{getElementById:()=>stub,addEventListener(){},createElement:()=>stub,querySelectorAll:()=>[],body:stub,documentElement:stub,fonts:null},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},requestAnimationFrame(){},addEventListener(){},innerWidth:360,innerHeight:740};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['settings.js','content.js','course.js','check.js','numbers.js','scenes.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f});
// the parts of talk.js the tests need, with the screen stubbed out
vm.runInContext(`var VOICE={speak(){return Promise.resolve()},stop(){}},EAR={},SND={},SES={},ICON={},APP={};function show(){};function wordify(s){return s};function spkBtn(){return''};function hidePop(){};function toast(){};function sheet(){};function closeSheet(){};function accentKeys(){return stub};`,ctx);
ctx.stub=stub;
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','talk.js'),'utf8'),ctx,{filename:'talk.js'});
const g=n=>vm.runInContext(n,ctx);
const SCENES=g('SCENES'),TALK=g('TALK'),CO=g('CO'),CHK=g('CHK');
let fails=0,checks=0;const failSeen=new Set();
const ok=(v,msg)=>{checks++;if(!v){const key=msg.replace(/\(seed \d+[^)]*\)/,'');if(!failSeen.has(key)){failSeen.add(key);fails++;console.log('FAIL',msg)}}};

/* seeded random numbers so failures can be replayed */
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const glossOk=w=>{const b=CHK.base(w);return CO.GLOSS.has(b)||CO.GLOSS.has(CHK.noAcc(b))};
const words=s=>(String(s).match(/[A-Za-zÁÉÍÓÚÑÜáéíóúñü']+/g)||[]);
const missingGloss=new Map();
const checkWords=(s,where)=>{for(const w of words(s))if(!glossOk(w)){if(!missingGloss.has(CHK.base(w)))missingGloss.set(CHK.base(w),where)}};
const noBraces=(s,where)=>ok(!/[{}]/.test(s),'unfilled detail in '+where+': '+s);
const pairs=(s,where)=>{ok((s.match(/¿/g)||[]).length===(s.match(/\?/g)||[]).length,'¿? in '+where+': '+s);ok((s.match(/¡/g)||[]).length===(s.match(/!/g)||[]).length,'¡! in '+where+': '+s)};

ok(SCENES.length>=12,'at least 12 scenes');
const ids=new Set();
for(const sc of SCENES){
  ok(!ids.has(sc.id),'unique scene id '+sc.id);ids.add(sc.id);
  for(const f of ['id','title','es','icon','blurb','intro'])ok(sc[f],sc.id+' has '+f);
  ok(Object.keys(sc.goals).length>=3,sc.id+' has 3+ goals');
  ok(sc.cast&&sc.cast.names.length>=3,sc.id+' cast names');
  ok(sc.learn.length>=5,sc.id+' learn list');
  for(const u of sc.uses||[])ok(CO.unitOf(u),sc.id+' uses a real unit '+u);
  for(const l of sc.learn){const[es,en]=l.split(' = ');ok(es&&en,sc.id+' learn format '+l);ok(CO.ITEMS.has(CO.key(es)),sc.id+' learn phrase is reviewable '+es);pairs(es,sc.id+' learn');checkWords(es,sc.id+' learn')}
  const N=sc.nodes;ok(N.start,sc.id+' start');
  // every link points at a real step, and every step can be reached
  const refs=n=>[n.to,...(n.ok||[]).map(r=>r.to),...(n.rand||[]).map(r=>r[1])].filter(Boolean);
  for(const[k,n]of Object.entries(N)){
    for(const r of refs(n))ok(N[r],`${sc.id}.${k} links to missing step ${r}`);
    if(n.you){ok(n.help&&n.help.length===4,`${sc.id}.${k} help has 4 parts`);ok(n.ok&&n.ok.length,`${sc.id}.${k} has answers`)}
    else ok(n.end||n.to||n.rand,`${sc.id}.${k} goes somewhere`);
    if(n.rand){const t=n.rand.reduce((a,r)=>a+r[0],0);ok(n.rand[n.rand.length-1][0]>=1||Math.abs(t-1)<1e-9,`${sc.id}.${k} chances add up`)}
    for(const r of n.ok||[]){ok(Array.isArray(r.need)&&r.need.length,`${sc.id}.${k} need list`);if(r.goal)ok(sc.goals[r.goal],`${sc.id}.${k} goal ${r.goal} exists`)}
    if(n.goal)ok(sc.goals[n.goal],`${sc.id}.${k} goal ${n.goal} exists`);
    for(const[es,en]of n.say||[]){pairs(es,sc.id+'.'+k);ok(en,`${sc.id}.${k} say has English`)}
  }
  const seen=new Set(['start']),q=['start'];while(q.length){for(const r of refs(N[q.shift()]))if(N[r]&&!seen.has(r)){seen.add(r);q.push(r)}}
  for(const k of Object.keys(N))ok(seen.has(k),`${sc.id}.${k} is reachable`);

  // play it many times with the help phrases, with random details and twists
  const visited=new Set(),ends=new Set(),reached=new Set();let wins=0,runs=0;
  for(let seed=1;seed<=400;seed++){
    const r=rng(seed*7919+sc.id.length);const v=TALK.rollVars(sc,r);const goals=new Set();let node='start',steps=0,end=null;
    const sub=(s,lang)=>TALK.sub(s,v,lang);
    noBraces(sub(sc.intro,'en'),sc.id+' intro');for(const t of Object.values(sc.goals))noBraces(sub(t,'en'),sc.id+' goal');
    while(steps++<60){
      const n=N[node];visited.add(node);
      if(n.set)for(const[k,f]of Object.entries(n.set))v[k]=typeof f==='function'?f(v):v[f];
      for(const[es,en]of n.say||[]){const E=sub(es),EN=sub(en,'en');noBraces(E,sc.id+'.'+node);noBraces(EN,sc.id+'.'+node+' en');checkWords(E,sc.id+'.'+node)}
      if(n.goal)goals.add(n.goal);
      if(n.end){end=n;break}
      if(n.rand){let x=r(),acc=0,to=null;for(const[p,t]of n.rand){acc+=p;if(x<acc||p>=1){to=t;break}}node=to;continue}
      if(n.to&&!n.you){node=n.to;continue}
      // a step where you speak
      noBraces(sub(n.you,'en'),sc.id+'.'+node+' task');
      const [w,st,full,fe]=n.help.map((h,i)=>sub(h,i===3?'en':'es'));
      [w,st,full].forEach(h=>{noBraces(h,sc.id+'.'+node+' help');checkWords(h,sc.id+'.'+node+' help')});noBraces(fe,sc.id+'.'+node+' help en');pairs(full,sc.id+'.'+node+' help');
      for(const[es]of n.miss||[]){const E=sub(es);noBraces(E,sc.id+'.'+node+' miss');checkWords(E,sc.id+'.'+node+' miss')}
      const rule=TALK.matchRule(n,full,v);
      ok(rule,`${sc.id}.${node}: the full help phrase "${full}" is accepted (seed ${seed})`);
      ok(!TALK.isRepeat(full)||rule,`${sc.id}.${node}: help phrase isn't taken as "say that again"`);
      // the key word plus the starter should usually be enough too, but they must never be an empty match
      for(const[es]of n.wrong||[]){const E=sub(es);noBraces(E,sc.id+'.'+node+' wrong');checkWords(E,sc.id+'.'+node+' wrong');ok(!TALK.matchRule(n,E,v,true),`${sc.id}.${node}: wrong choice "${E}" is not accepted (seed ${seed})`)}
      ok(!TALK.matchRule(n,'hola',v)||node==='start'&&sc.id==='direcciones',`${sc.id}.${node}: a bare "hola" isn't accepted`);
      if(!rule)break;
      if(rule.goal)goals.add(rule.goal);
      if(rule.set)for(const[k,f]of Object.entries(rule.set))v[k]=typeof f==='function'?f(v):v[f];
      node=rule.to;
    }
    {const v=TALK.rollVars(sc,rng(seed*7919+sc.id.length)),sub=(s,lang)=>TALK.sub(s,v,lang);
    for(const[k,n]of Object.entries(N)){
      for(const[es,en]of n.say||[]){const E=sub(es);noBraces(E,sc.id+'.'+k);noBraces(sub(en,'en'),sc.id+'.'+k+' en');checkWords(E,sc.id+'.'+k)}
      for(const[es,en]of n.miss||[]){const E=sub(es);noBraces(E,sc.id+'.'+k+' miss');noBraces(sub(en,'en'),sc.id+'.'+k+' miss en');checkWords(E,sc.id+'.'+k+' miss')}
      if(n.you){noBraces(sub(n.you,'en'),sc.id+'.'+k+' task');n.help.forEach((h,i)=>{const H=sub(h,i===3?'en':'es');noBraces(H,sc.id+'.'+k+' help');if(i<3)checkWords(H,sc.id+'.'+k+' help')});
        ok(TALK.matchRule(n,sub(n.help[2]),v),`${sc.id}.${k}: help phrase accepted (static, seed ${seed})`);
        for(const[es]of n.wrong||[]){const E=sub(es);noBraces(E,sc.id+'.'+k+' wrong');checkWords(E,sc.id+'.'+k+' wrong');ok(!TALK.matchRule(n,E,v,true),`${sc.id}.${k}: wrong choice "${E}" is not accepted (seed ${seed})`)}
        // every answer can be reached: a line made of its first word options picks that answer
        for(const r of n.ok){const sample=r.need.map(g2=>TALK.sub(g2.replace(/\{(\w+)\}/g,(m,x)=>v[x]?'{'+x+'.k}':m),v).split('|')[0].replace(/\*$/,'')).join(' ');
          const m=TALK.matchRule(n,sample,v);ok(m,`${sc.id}.${k}: "${sample}" is accepted (seed ${seed})`);if(m===r)reached.add(k+'>'+n.ok.indexOf(r))}
      }
    }}
    runs++;ok(end,`${sc.id}: reaches an end (seed ${seed})`);
    if(end){ends.add(node);if(!end.fail){wins++;for(const gk of Object.keys(sc.goals))ok(goals.has(gk),`${sc.id}: goal "${gk}" done by the end (seed ${seed}, ended at ${node})`)}}
  }
  const targets=new Set(Object.values(N).flatMap(n=>(n.ok||[]).map(r=>r.to)));
  for(const k of Object.keys(N))ok(visited.has(k)||targets.has(k),`${sc.id}.${k} is played in some run`);
  for(const[k,n]of Object.entries(N))(n.ok||[]).forEach((r,i)=>ok(reached.has(k+'>'+i),`${sc.id}.${k}: answer ${i} (to ${r.to}) can be reached`));
  ok(wins>runs*.6,`${sc.id}: most runs are wins`);
}

/* matching: natural ways of saying things */
const sc=id=>SCENES.find(s=>s.id===id);
const fixed=(id,over)=>{const v=TALK.rollVars(sc(id),rng(5));return Object.assign(v,over)};
const accepts=(id,node,text,v,want=true)=>ok(!!TALK.matchRule(sc(id).nodes[node],text,v)===want,`${id}.${node} ${want?'accepts':'rejects'} "${text}"`);
{const v=fixed('tacos',{meat:{es:'pastor',en:'al pastor',k:'pastor'},n:{es:'tres',en:'three',k:'tres',num:3}});
  accepts('tacos','start','Quiero tres de pastor',v);accepts('tacos','start','3 tacos al pastor por favor',v);accepts('tacos','start','me das tres de pastor',v);
  ok(TALK.matchRule(sc('tacos').nodes.start,'unos tacos',v).to==='which','tacos without a meat asks which');
  ok(TALK.matchRule(sc('tacos').nodes.start,'de pastor',v).to==='howMany','meat without a number asks how many');
  accepts('tacos','start','tres de suadero',v,false);
  accepts('tacos','eat','¿cuánto es?',v);accepts('tacos','eat','la cuenta por favor',v);accepts('tacos','total','tiene cambio',v);}
{const v=fixed('taxi',{dest:{es:'al centro',en:'downtown',k:'centro',p:80},fare:{es:'80',en:'80',k:'ochenta',n:80}});
  accepts('taxi','start','al centro por favor',v);accepts('taxi','fareHigh','ochenta',v);accepts('taxi','fareHigh','¿Me lo deja en 80?',v);accepts('taxi','fareHigh','setenta',v,false);}
{const v=fixed('recarga',{});const ph=v.phone;const last=ph.es.split(' ').pop();
  accepts('recarga','confWrong','no, es '+ph.es,v);accepts('recarga','confWrong','no, el último es '+last,v);
  ok(TALK.matchRule(sc('recarga').nodes.confWrong,'sí',v).to==='oops','saying yes to a wrong number ends badly');
  ok(ph.bad!==ph.es,'the misheard number is different');}
{const v=fixed('banco',{});accepts('banco','rate','¿a '+v.rate.w+'?',v);accepts('banco','rate','a '+v.rate.es,v);}
ok(TALK.isRepeat('¿Mande?')&&TALK.isRepeat('más despacio, por favor')&&TALK.isRepeat('no entiendo'),'"say that again" phrases');
ok(!TALK.isRepeat('quiero dos tacos'),'normal line is not a repeat request');
ok(TALK.norm('Tengo 500 pesos').includes(' quinientos '),'digits become words');
ok(TALK.spoken('a 18.20 pesos')==='a dieciocho con veinte pesos','rates read out');
ok(TALK.cap('¿qué tal?')==='¿Qué tal?','capitals after ¿');

if(missingGloss.size){fails++;console.log('FAIL no look-up for '+missingGloss.size+' words:\n  '+[...missingGloss].map(([w,where])=>w+' ('+where+')').join('\n  '))}
console.log(fails?`${fails} of ${checks} checks failed`:`all ${checks} checks passed`);
process.exit(fails?1:0);
