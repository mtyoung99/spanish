/* Speech recognition for speaking practice, in Mexican Spanish:
   - inside the Android app, the phone's recogniser through the app's bridge (window.SpanishApp)
   - in Chrome and Samsung Internet, the Web Speech API (webkitSpeechRecognition)
   - in the Claude copy, Claude's dictation if the browser's own recogniser isn't allowed
   listen() resolves with {ok, guesses:[...]} or {ok:false, err:'denied'|'nothing'|'network'|'unavailable'|'busy'} */
const EAR=(()=>{
  const bridge=window.SpanishApp&&window.SpanishApp.canListen?window.SpanishApp:null;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
  let dict=null,cur=null,denied=false,tok=0;
  (async()=>{try{if(window.claude&&window.claude.use){const d=await window.claude.use('dictation');if(d)dict=d}}catch(e){}})();
  const available=()=>!denied&&!!((bridge&&bridge.canListen())||SR||dict);
  /* onPartial(text) shows what's being heard */
  function listen(onPartial){
    if(cur)return Promise.resolve({ok:false,err:'busy'});
    if(bridge&&bridge.canListen())return viaBridge(onPartial);
    if(SR)return viaWeb(onPartial).then(r=>(r.err==='denied'&&dict)?viaDictation(onPartial):r);
    if(dict)return viaDictation(onPartial);
    return Promise.resolve({ok:false,err:'unavailable'});
  }
  function viaBridge(onPartial){
    return new Promise(res=>{
      cur={stop:()=>bridge.stopListening()};
      window.__earPartial=t=>{if(onPartial)onPartial(t)};
      window.__earDone=json=>{cur=null;let r;try{r=JSON.parse(json)}catch(e){r={err:'nothing'}}
        if(r.err==='denied')denied=true;
        res(r.guesses&&r.guesses.length?{ok:true,guesses:r.guesses}:{ok:false,err:r.err||'nothing'})};
      try{bridge.listen('es-MX')}catch(e){cur=null;res({ok:false,err:'unavailable'})}
    });
  }
  function viaWeb(onPartial){
    return new Promise(res=>{
      let r;try{r=new SR()}catch(e){res({ok:false,err:'unavailable'});return}
      r.lang='es-MX';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
      let guesses=[],err=null,done=false;
      const end=()=>{if(done)return;done=true;cur=null;clearTimeout(t);res(guesses.length?{ok:true,guesses}:{ok:false,err:err||'nothing'})};
      const t=setTimeout(()=>{try{r.stop()}catch(e){}setTimeout(end,800)},9000);
      r.onresult=e=>{
        const res0=e.results[e.results.length-1];
        if(res0.isFinal){guesses=[...res0].map(a=>a.transcript.trim()).filter(Boolean)}
        else if(onPartial)onPartial([...e.results].map(x=>x[0].transcript).join(' '));
      };
      r.onerror=e=>{err=e.error==='not-allowed'||e.error==='service-not-allowed'?'denied':e.error==='network'?'network':e.error==='no-speech'?'nothing':e.error==='aborted'?'nothing':'nothing'};
      r.onend=end;
      cur={stop:()=>{try{r.stop()}catch(e){}}};
      try{r.start()}catch(e){cur=null;clearTimeout(t);res({ok:false,err:'unavailable'})}
    });
  }
  function viaDictation(onPartial){
    return new Promise(res=>{
      const my=++tok;let text='',done=false;const fin=()=>{if(done)return;done=true;cur=null;clearTimeout(t);res(text.trim()?{ok:true,guesses:[text.trim()]}:{ok:false,err:'nothing'})};
      const t=setTimeout(()=>{dict.stop().catch(()=>{}).then(fin)},8000);
      dict.onPartial(({text:p})=>{if(my!==tok)return;if(onPartial)onPartial(text+' '+p)});
      dict.onFinal(({text:f})=>{if(my!==tok)return;text+=' '+f;fin();dict.stop().catch(()=>{})});
      dict.onState(({state})=>{if(my!==tok)return;if(state==='idle')setTimeout(fin,300)});
      cur={stop:()=>dict.stop().catch(()=>{})};
      dict.start().catch(e=>{if(e&&e.code==='not_granted')denied=true;done=true;cur=null;clearTimeout(t);res({ok:false,err:e&&e.code==='not_granted'?'denied':'unavailable'})});
    });
  }
  const stop=()=>{if(cur)cur.stop()};
  return{available,listen,stop,get busy(){return !!cur},kind:bridge?'app':SR?'web':'none'};
})();
