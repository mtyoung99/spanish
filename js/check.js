/* Marks typed and spoken answers. Lenient the way a teacher would be:
   missing accents or a small typo still count, with a note showing the right spelling. */
const CHK=(()=>{
  const base=s=>String(s||'').normalize('NFC').toLowerCase()
    .replace(/[‘’`´]/g,"'").replace(/[¿¡?!.,;:"“”«»…()\-–—]/g,' ').replace(/\s+/g,' ').trim();
  /* no accents (á é í ó ú ü), keeps ñ */
  const noAcc=s=>base(s).normalize('NFD').replace(/[́̈̀]/g,'').normalize('NFC');
  /* no accents and ñ -> n */
  const loose=s=>noAcc(s).normalize('NFD').replace(/̃/g,'').normalize('NFC');
  function lev(a,b){
    if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
    let prev=Array.from({length:n+1},(_,j)=>j),cur=new Array(n+1);
    for(let i=1;i<=m;i++){cur[0]=i;for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))}[prev,cur]=[cur,prev]}
    return prev[n];
  }
  /* similarity 0..1 */
  const sim=(a,b)=>{const L=Math.max(a.length,b.length)||1;return 1-lev(a,b)/L};
  /* allowed typos for an answer of this length */
  const slack=len=>len<5?0:len<12?1:len<24?2:3;
  /* answer: what was typed. accepted: list of right answers (first is the main one).
     opts.bare: accepted answers without their article ("carro" for "el carro"), counted right with a reminder.
     returns {ok, how:'exact'|'accent'|'typo'|'article'|'wrong', best} */
  function check(answer,accepted,opts={}){
    const a=base(answer);if(!a)return{ok:false,how:'empty',best:accepted[0]};
    for(const r of accepted)if(base(r)===a)return{ok:true,how:'exact',best:r};
    for(const r of accepted)if(noAcc(r)===noAcc(a)||loose(r)===loose(a))return{ok:true,how:'accent',best:r};
    const la=loose(a);
    for(const r of accepted){const lr=loose(r);if(lev(lr,la)<=slack(lr.length)&&!wrongWordSwap(lr,la))return{ok:true,how:'typo',best:r}}
    for(const r of opts.bare||[]){if(base(r)===a||loose(r)===la)return{ok:true,how:'article',best:accepted[0]}}
    return{ok:false,how:'wrong',best:accepted[0]};
  }
  /* "el" vs "la", "es" vs "está": a one-letter slip that changes a whole short word is a real mistake */
  function wrongWordSwap(r,a){
    const rw=r.split(' '),aw=a.split(' ');if(rw.length!==aw.length)return false;
    for(let i=0;i<rw.length;i++)if(rw[i]!==aw[i]&&(rw[i].length<=3||aw[i].length<=3))return true;
    return false;
  }
  /* speech: the recogniser returns several guesses. Score the best one against the accepted answers. */
  function heard(guesses,accepted){
    let best={score:0,text:guesses[0]||''};
    for(const g of guesses)for(const r of accepted){const s=sim(loose(r),loose(g));if(s>best.score)best={score:s,text:g,target:r}}
    // numbers may come back as digits
    return best;
  }
  /* which words of the target were heard: for coloring the sentence after speaking */
  function wordsHeard(target,said){
    const got=new Set(loose(said).split(' '));
    return base(target).split(' ').map(w=>{const lw=loose(w);return{w,ok:got.has(lw)||[...got].some(g=>g.length>3&&lev(g,lw)<=1)}});
  }
  return{base,noAcc,loose,lev,sim,check,heard,wordsHeard};
})();
