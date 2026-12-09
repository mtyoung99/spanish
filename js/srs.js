/* Spaced repetition: each word comes back just before you'd forget it.
   A word you get right waits longer each time (1 day, ~3, ~7, ~2 weeks...); a miss brings it back tomorrow.
   State per word: {iv: days until next review, ef: growth factor, due: 'YYYY-MM-DD', reps, laps, ok, bad, first, last} */
const SRS=(()=>{
  const DAY=864e5;
  const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const addDays=(day,k)=>{const[y,m,d]=day.split('-').map(Number);return ymd(new Date(y,m-1,d+k))};
  const diff=(a,b)=>{const p=x=>{const[y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((p(b)-p(a))/DAY)};
  const MAXIV=365;
  /* a new word finished in a lesson */
  function learn(st,day,missed,now){
    st=st||{};
    if(st.iv)return st; // already known: leave its schedule alone
    return Object.assign({},st,{iv:1,ef:missed?2.3:2.5,due:addDays(day,1),reps:1,laps:0,ok:(st.ok||0)+1,bad:(st.bad||0)+(missed?1:0),first:st.first||now,last:now});
  }
  /* placement test passed: known words start a few days out */
  function known(st,day,now){st=st||{};if(st.iv)return st;return Object.assign({},st,{iv:4,ef:2.5,due:addDays(day,4),reps:1,laps:0,ok:(st.ok||0)+1,bad:st.bad||0,first:st.first||now,last:now})}
  /* q: 0 missed, 1 right but shaky (after a miss, typo or hint), 2 right, 3 right and easy */
  function grade(st,q,day,now){
    if(!st||!st.iv)return learn(st,day,q===0,now);
    const s=Object.assign({},st);s.last=now;s.reps=(s.reps||0)+1;
    const early=diff(day,s.due)>0; // reviewed before it was due
    if(q===0){
      s.bad=(s.bad||0)+1;s.laps=(s.laps||0)+1;s.ef=Math.max(1.3,(s.ef||2.5)-.2);
      s.iv=Math.max(1,Math.round(s.iv*.3));s.due=addDays(day,1);return s;
    }
    s.ok=(s.ok||0)+1;
    if(early){ // practice ahead of time: a small nudge only
      if(q>=2){const done=Math.max(0,s.iv-diff(day,s.due));const iv=Math.min(MAXIV,Math.max(s.iv,Math.round(s.iv+done*(s.ef-1)*.5)));if(iv>s.iv){s.iv=iv;s.due=addDays(day,iv)}}
      return s;
    }
    const late=Math.min(Math.max(0,-diff(day,s.due)),s.iv*2+2); // days overdue: remembering it after a long gap counts for more (up to a point)
    const base=s.iv+late*.5;
    let iv;
    if(q===1){s.ef=Math.max(1.3,s.ef-.15);iv=Math.max(s.iv+1,Math.round(base*1.2))}
    else if(q===2){iv=Math.max(s.iv+1,Math.round(base*s.ef))}
    else{s.ef=Math.min(3,s.ef+.1);iv=Math.max(s.iv+2,Math.round(base*s.ef*1.3))}
    s.iv=Math.min(MAXIV,iv);s.due=addDays(day,s.iv);return s;
  }
  const isDue=(st,day)=>!!(st&&st.iv&&diff(day,st.due)<=0);
  /* 0 new, 1 just learned, 2 learning, 3 familiar, 4 strong, 5 mastered (3 weeks or more) */
  function level(st){if(!st||!st.iv)return 0;const iv=st.iv;return iv>=21?5:iv>=8?4:iv>=3?3:iv>=2?2:1}
  const LEVELS=['New','Just learned','Learning','Familiar','Strong','Mastered'];
  return{learn,known,grade,isDue,level,LEVELS,addDays,diff,ymd};
})();
