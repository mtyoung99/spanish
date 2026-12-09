/* Turns the course text in content.js into lessons, items and a word list for look-ups. */
const CO=(()=>{
  /* "(Yo) soy de {Texas|Ohio}." -> every accepted way of writing it */
  function expand(s){
    let out=[''];
    const re=/\(([^()]*)\)|\{([^{}]*)\}|([^({]+)/g;let m;
    while((m=re.exec(s))){
      let opts;
      if(m[1]!=null)opts=['',m[1]];
      else if(m[2]!=null)opts=m[2].split('|');
      else opts=[m[3]];
      const next=[];for(const a of out)for(const o of opts)next.push(a+o);out=next;
      if(out.length>64)break;
    }
    return [...new Set(out.map(tidy))];
  }
  /* the version shown: optional words included, first of each choice */
  const display=s=>tidy(s.replace(/\(([^()]*)\)/g,'$1').replace(/\{([^{}|]*)(\|[^{}]*)?\}/g,'$1'));
  /* fix spacing, and capitalize the first letter (after any ¿ or ¡) when a sentence lost its first word */
  function tidy(s){
    s=s.replace(/\s+/g,' ').replace(/\s+([,.?!])/g,'$1').replace(/([¿¡])\s+/g,'$1').trim();
    return s.replace(/^([¿¡"]*)(\p{Ll})/u,(_,p,c)=>p+c.toUpperCase());
  }
  /* comparison key: lower case, no punctuation */
  const key=s=>String(s).normalize('NFC').toLowerCase().replace(/[¿¡?!.,;:"“”«»…()]/g,' ').replace(/\.\.\./g,' ').replace(/\s+/g,' ').trim();
  const ARTS=['el','la','los','las'];
  function parseWord(line,lesson,unit,i){
    let note='';const h=line.indexOf(' # ');if(h>=0){note=line.slice(h+3).trim();line=line.slice(0,h)}
    const eq=line.indexOf(' = ');const left=line.slice(0,eq).trim(),en=line.slice(eq+3).trim();
    const forms=left.split(' | ').map(x=>x.trim());
    const es=forms[0],k=key(es),first=k.split(' ')[0];
    const art=ARTS.includes(first)&&k.split(' ').length>1?first:'';
    const kind=/[?¿!¡]|\.\.\./.test(es)||k.split(' ').length>(art?2:1)?'phrase':art?'noun':'word';
    return{k,es,alts:forms.slice(1),en,note,art,kind,lesson:lesson.id,unit:unit.id,ord:i};
  }
  function parseSent(line,lesson,unit,i){
    const eq=line.indexOf(' = ');const es=line.slice(0,eq).trim(),en=line.slice(eq+3).trim().split(' | ').map(x=>x.trim());
    return{id:lesson.id+'s'+i,es:display(es),accept:expand(es),en:en[0],enAccept:en,lesson:lesson.id,unit:unit.id};
  }
  const UNITS=[],LESSONS=[],ITEMS=new Map(),SENTS=[];let n=0;
  for(const u of COURSE_SRC){
    const unit={id:u.id,title:u.title,es:u.es,icon:u.icon,lessons:[]};UNITS.push(unit);
    for(const l of u.lessons){
      const lesson={id:l.id,title:l.title,tip:l.tip||'',unit:u.id,num:++n,items:[],sents:[]};
      l.words.split('\n').map(s=>s.trim()).filter(Boolean).forEach((line,i)=>{
        const it=parseWord(line,lesson,unit,i);
        if(ITEMS.has(it.k)){console.warn('duplicate item',it.k);return}
        ITEMS.set(it.k,it);lesson.items.push(it);
      });
      (l.sents||'').split('\n').map(s=>s.trim()).filter(Boolean).forEach((line,i)=>{const s=parseSent(line,lesson,unit,i);lesson.sents.push(s);SENTS.push(s)});
      unit.lessons.push(lesson);LESSONS.push(lesson);
    }
  }
  /* look-up list: every single word in the course and the extra word list */
  const GLOSS=new Map();
  const addG=(w,m)=>{w=key(w);if(!w||w.includes(' '))return;if(!GLOSS.has(w))GLOSS.set(w,m)};
  GLOSS_SRC.split('\n').forEach(l=>{const[a,b]=l.split(' = ');if(b)addG(a,b.trim())});
  for(const it of ITEMS.values()){
    const ws=it.k.split(' ');
    if(ws.length===1)addG(it.k,it.en);
    else if(it.art&&ws.length===2)addG(ws[1],it.en.replace(/^the /,''));
    for(const a of it.alts){const ak=key(a).split(' ');if(ak.length===1)addG(ak[0],it.en);else if(ARTS.includes(ak[0])&&ak.length===2)addG(ak[1],it.en.replace(/^the /,''))}
  }
  const unitOf=id=>UNITS.find(u=>u.id===id),lessonOf=id=>LESSONS.find(l=>l.id===id);
  return{UNITS,LESSONS,ITEMS,SENTS,GLOSS,expand,display,key,unitOf,lessonOf,tidy};
})();
if(typeof module!=='undefined')module.exports=CO;
