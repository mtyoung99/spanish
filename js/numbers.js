/* Numbers in Spanish words, as said in Mexico (masculine forms, as for pesos). */
const NUM=(()=>{
  const U=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte',
    'veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
  const T=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
  const H=['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
  function under100(n){if(n<30)return U[n];const t=Math.floor(n/10),u=n%10;return T[t]+(u?' y '+U[u]:'')}
  function under1000(n){if(n===100)return 'cien';const h=Math.floor(n/100),r=n%100;return [H[h],r?under100(r):''].filter(Boolean).join(' ')}
  /* before a noun (or "mil"), uno shortens: veintiún pesos, un peso, treinta y un mil */
  const apoc=s=>s.replace(/veintiuno$/,'veintiún').replace(/(^| )uno$/,'$1un');
  function words(n,beforeNoun){
    n=Math.floor(Math.abs(n));
    if(n<1000){const w=n===0?'cero':under1000(n);return beforeNoun?apoc(w):w}
    if(n<1e6){const th=Math.floor(n/1000),r=n%1000;const tw=th===1?'mil':apoc(under1000(th))+' mil';return r?tw+' '+words(r,beforeNoun):tw}
    const m=Math.floor(n/1e6),r=n%1e6;const mw=m===1?'un millón':apoc(words(m))+' millones';
    return r?mw+' '+words(r,beforeNoun):mw;
  }
  /* "350 pesos" said out loud */
  const pesos=n=>n===1?'un peso':words(n,true)+(n>=1e6&&n%1e6===0?' de pesos':' pesos');
  /* a clock time: 3:30 -> "las tres y media" */
  function clock(h,m){
    const hh=((h+11)%12)+1;let next=(hh%12)+1;
    const hw=x=>x===1?'la una':'las '+words(x);
    if(m===0)return hw(hh);if(m===15)return hw(hh)+' y cuarto';if(m===30)return hw(hh)+' y media';
    if(m===45)return hw(next)+' menos cuarto';
    return hw(hh)+' y '+words(m);
  }
  const itIs=(h,m)=>{const c=clock(h,m);const one=/^la una/.test(c);return(one?'Es ':'Son ')+c+'.'};
  return{words,pesos,clock,itIs};
})();
