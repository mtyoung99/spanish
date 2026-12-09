/* Verb endings: present, simple past (preterite), "used to" past (imperfect) and future.
   Latin American Spanish: five persons (ustedes, no vosotros). */
const VB=(()=>{
  const P=['yo','tú','él / ella / usted','nosotros','ellos / ustedes'];
  const PS=['yo','tú','él','nosotros','ellos'];
  const TENSES={pres:'Present',pret:'Past (did)',impf:'Past (used to)',fut:'Future'};
  const TENSE_NOTE={pres:'I speak, I am speaking',pret:'I spoke, I did speak',impf:'I used to speak, I was speaking',fut:'I will speak'};
  /* st: stem change in the present (ie, ue, i, u=jugar). yo: irregular yo form in the present. */
  const V=[
    {inf:'ser',en:'to be (who or what)',pres:['soy','eres','es','somos','son'],pret:['fui','fuiste','fue','fuimos','fueron'],impf:['era','eras','era','éramos','eran']},
    {inf:'estar',en:'to be (how or where)',pres:['estoy','estás','está','estamos','están'],strong:'estuv'},
    {inf:'ir',en:'to go',pres:['voy','vas','va','vamos','van'],pret:['fui','fuiste','fue','fuimos','fueron'],impf:['iba','ibas','iba','íbamos','iban']},
    {inf:'tener',en:'to have',st:'ie',yo:'tengo',strong:'tuv',fs:'tendr'},
    {inf:'hacer',en:'to do, to make',yo:'hago',pret:['hice','hiciste','hizo','hicimos','hicieron'],fs:'har'},
    {inf:'poder',en:'to be able to',st:'ue',strong:'pud',fs:'podr'},
    {inf:'querer',en:'to want',st:'ie',strong:'quis',fs:'querr'},
    {inf:'decir',en:'to say, to tell',st:'i',yo:'digo',pret:['dije','dijiste','dijo','dijimos','dijeron'],fs:'dir'},
    {inf:'venir',en:'to come',st:'ie',yo:'vengo',strong:'vin',fs:'vendr'},
    {inf:'saber',en:'to know (a fact)',yo:'sé',strong:'sup',fs:'sabr'},
    {inf:'dar',en:'to give',pres:['doy','das','da','damos','dan'],pret:['di','diste','dio','dimos','dieron']},
    {inf:'ver',en:'to see',pres:['veo','ves','ve','vemos','ven'],pret:['vi','viste','vio','vimos','vieron'],impf:['veía','veías','veía','veíamos','veían']},
    {inf:'poner',en:'to put',yo:'pongo',strong:'pus',fs:'pondr'},
    {inf:'salir',en:'to leave, to go out',yo:'salgo',fs:'saldr'},
    {inf:'conocer',en:'to know (a person or place)',yo:'conozco'},
    {inf:'traer',en:'to bring',yo:'traigo',pret:['traje','trajiste','trajo','trajimos','trajeron']},
    {inf:'oír',en:'to hear',pres:['oigo','oyes','oye','oímos','oyen'],pret:['oí','oíste','oyó','oímos','oyeron'],impf:['oía','oías','oía','oíamos','oían'],fs:'oir'},
    {inf:'leer',en:'to read',pret:['leí','leíste','leyó','leímos','leyeron']},
    {inf:'creer',en:'to believe',pret:['creí','creíste','creyó','creímos','creyeron']},
    {inf:'hablar',en:'to speak'},
    {inf:'trabajar',en:'to work'},
    {inf:'necesitar',en:'to need'},
    {inf:'comprar',en:'to buy'},
    {inf:'buscar',en:'to look for'},
    {inf:'llegar',en:'to arrive'},
    {inf:'pagar',en:'to pay'},
    {inf:'tomar',en:'to take, to drink'},
    {inf:'caminar',en:'to walk'},
    {inf:'cocinar',en:'to cook'},
    {inf:'viajar',en:'to travel'},
    {inf:'rentar',en:'to rent'},
    {inf:'llamar',en:'to call'},
    {inf:'esperar',en:'to wait, to hope'},
    {inf:'ayudar',en:'to help'},
    {inf:'escuchar',en:'to listen'},
    {inf:'manejar',en:'to drive'},
    {inf:'limpiar',en:'to clean'},
    {inf:'nadar',en:'to swim'},
    {inf:'bailar',en:'to dance'},
    {inf:'cenar',en:'to have dinner'},
    {inf:'desayunar',en:'to have breakfast'},
    {inf:'practicar',en:'to practise'},
    {inf:'comer',en:'to eat'},
    {inf:'beber',en:'to drink'},
    {inf:'aprender',en:'to learn'},
    {inf:'vender',en:'to sell'},
    {inf:'vivir',en:'to live'},
    {inf:'escribir',en:'to write'},
    {inf:'abrir',en:'to open'},
    {inf:'subir',en:'to go up, to get on'},
    {inf:'entender',en:'to understand',st:'ie'},
    {inf:'pensar',en:'to think',st:'ie'},
    {inf:'cerrar',en:'to close',st:'ie'},
    {inf:'empezar',en:'to begin',st:'ie'},
    {inf:'preferir',en:'to prefer',st:'ie'},
    {inf:'sentir',en:'to feel',st:'ie'},
    {inf:'dormir',en:'to sleep',st:'ue'},
    {inf:'volver',en:'to return',st:'ue'},
    {inf:'encontrar',en:'to find',st:'ue'},
    {inf:'recordar',en:'to remember',st:'ue'},
    {inf:'costar',en:'to cost',st:'ue'},
    {inf:'jugar',en:'to play (a game)',st:'u'},
    {inf:'pedir',en:'to ask for, to order',st:'i'},
    {inf:'seguir',en:'to follow, to keep going',st:'i',yo:'sigo'},
    {inf:'repetir',en:'to repeat',st:'i'}
  ];
  const BY=new Map(V.map(v=>[v.inf,v]));
  const ending=inf=>inf.slice(-2).replace('í','i');
  const stemOf=inf=>inf.slice(0,-2);
  /* change the last e (or o, u) of the stem */
  function change(stem,st){
    const from={ie:'e',ue:'o',i:'e',u:'u'}[st],to={ie:'ie',ue:'ue',i:'i',u:'ue'}[st];
    const k=stem.lastIndexOf(from);if(k<0)return stem;return stem.slice(0,k)+to+stem.slice(k+1);
  }
  const E={pres:{ar:['o','as','a','amos','an'],er:['o','es','e','emos','en'],ir:['o','es','e','imos','en']},
    pret:{ar:['é','aste','ó','amos','aron'],er:['í','iste','ió','imos','ieron'],ir:['í','iste','ió','imos','ieron']},
    impf:{ar:['aba','abas','aba','ábamos','aban'],er:['ía','ías','ía','íamos','ían'],ir:['ía','ías','ía','íamos','ían']},
    fut:['é','ás','á','emos','án']};
  function conj(inf,tense){
    const v=BY.get(inf)||{inf};const e=ending(inf),stem=stemOf(inf);
    if(Array.isArray(v[tense]))return v[tense].slice();
    if(tense==='pres'){
      const out=E.pres[e].map((x,i)=>(v.st&&i!==3?change(stem,v.st):stem)+x);
      if(v.yo)out[0]=v.yo;
      return out;
    }
    if(tense==='pret'){
      if(v.strong){const s=v.strong,j=/j$/.test(s);return[s+'e',s+'iste',s+'o',s+'imos',s+(j?'eron':'ieron')]}
      const out=E.pret[e].map(x=>stem+x);
      // spelling: busqué, llegué, empecé
      if(e==='ar'){if(/c$/.test(stem))out[0]=stem.slice(0,-1)+'qué';else if(/g$/.test(stem))out[0]=stem+'ué';else if(/z$/.test(stem))out[0]=stem.slice(0,-1)+'cé'}
      // -ir stem changers: sintió, durmieron, pidió
      if(e==='ir'&&v.st){const s3=v.st==='ue'?stem.replace(/o(?=[^o]*$)/,'u'):change(stem,'i');out[2]=s3+'ió';out[4]=s3+'ieron'}
      return out;
    }
    if(tense==='impf')return E.impf[e].map(x=>stem+x);
    if(tense==='fut'){const s=v.fs||inf;return E.fut.map(x=>s+x)}
    return[];
  }
  return{P,PS,TENSES,TENSE_NOTE,V,BY,conj};
})();
