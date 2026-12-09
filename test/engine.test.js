/* Checks the course text, verb endings, numbers, answer marking and the review schedule.
   node test/engine.test.js */
const load=require('./load.js'),vm=require('vm');
const c=load(['content.js','course.js','check.js','numbers.js','conj.js','srs.js']);
const g=n=>vm.runInContext(n,c);
const CO=g('CO'),CHK=g('CHK'),NUM=g('NUM'),VB=g('VB'),SRS=g('SRS');
let fails=0,checks=0;
const eq=(a,b,msg)=>{checks++;const A=JSON.stringify(a),B=JSON.stringify(b);if(A!==B){fails++;console.log('FAIL',msg,'\n  got ',A,'\n  want',B)}};
const ok=(v,msg)=>{checks++;if(!v){fails++;console.log('FAIL',msg)}};

/* ---------- course ---------- */
ok(CO.UNITS.length>=15,'units');ok(CO.LESSONS.length>=55,'lessons');
const seen=new Set();
for(const l of CO.LESSONS){
  ok(l.items.length>=6&&l.items.length<=12,'lesson size '+l.id+' '+l.items.length);
  ok(l.sents.length>=2,'sentences '+l.id);ok(l.tip.length>40,'tip '+l.id);
  for(const it of l.items){
    ok(!seen.has(it.k),'unique '+it.k);seen.add(it.k);
    ok(it.es&&it.en,'filled '+it.k);
    ok(!/\s{2}|^\s|\s$/.test(it.es+it.en),'spacing '+it.k);
    // ¿ ... ? and ¡ ... ! must pair up
    ok((it.es.match(/¿/g)||[]).length===(it.es.match(/\?/g)||[]).length,'question marks '+it.es);
    ok((it.es.match(/¡/g)||[]).length===(it.es.match(/!/g)||[]).length,'exclamation marks '+it.es);
  }
  for(const s of l.sents){
    ok((s.es.match(/¿/g)||[]).length===(s.es.match(/\?/g)||[]).length,'question marks '+s.es);
    ok((s.es.match(/¡/g)||[]).length===(s.es.match(/!/g)||[]).length,'exclamation marks '+s.es);
    ok(/[.?!]$/.test(s.es)&&/[.?!"]$/.test(s.en),'ends with punctuation '+s.es);
    for(const a of s.accept)for(const w of CO.key(a).split(' '))ok(CO.GLOSS.has(w),'gloss for "'+w+'" in '+s.es);
  }
}
// no Spain-only words in a Mexican course
for(const bad of ['vosotros','coger','zumo','ordenador','móvil','vale','coche'])ok(![...CO.ITEMS.values()].some(it=>it.es===bad||it.es==='el '+bad),'no Spain-only '+bad);
// pattern expansion
eq(CO.expand('(Yo) soy de Texas.'),['Soy de Texas.','Yo soy de Texas.'],'optional words');
eq(CO.expand('Voy al {mercado|tianguis}.'),['Voy al mercado.','Voy al tianguis.'],'choices');
eq(CO.display('(Nosotros) somos de {aquí|allá}.'),'Nosotros somos de aquí.','display');
eq(CO.key('¿Cómo estás?'),'cómo estás','key');

/* ---------- verbs ---------- */
const T={
  'hablar pres':'hablo hablas habla hablamos hablan','comer pres':'como comes come comemos comen','vivir pres':'vivo vives vive vivimos viven',
  'ser pres':'soy eres es somos son','estar pres':'estoy estás está estamos están','ir pres':'voy vas va vamos van',
  'tener pres':'tengo tienes tiene tenemos tienen','venir pres':'vengo vienes viene venimos vienen','decir pres':'digo dices dice decimos dicen',
  'poder pres':'puedo puedes puede podemos pueden','querer pres':'quiero quieres quiere queremos quieren','hacer pres':'hago haces hace hacemos hacen',
  'saber pres':'sé sabes sabe sabemos saben','conocer pres':'conozco conoces conoce conocemos conocen','salir pres':'salgo sales sale salimos salen',
  'dormir pres':'duermo duermes duerme dormimos duermen','pedir pres':'pido pides pide pedimos piden','seguir pres':'sigo sigues sigue seguimos siguen',
  'jugar pres':'juego juegas juega jugamos juegan','empezar pres':'empiezo empiezas empieza empezamos empiezan','entender pres':'entiendo entiendes entiende entendemos entienden',
  'preferir pres':'prefiero prefieres prefiere preferimos prefieren','recordar pres':'recuerdo recuerdas recuerda recordamos recuerdan','oír pres':'oigo oyes oye oímos oyen',
  'traer pres':'traigo traes trae traemos traen','ver pres':'veo ves ve vemos ven','dar pres':'doy das da damos dan','repetir pres':'repito repites repite repetimos repiten',
  'hablar pret':'hablé hablaste habló hablamos hablaron','comer pret':'comí comiste comió comimos comieron','vivir pret':'viví viviste vivió vivimos vivieron',
  'buscar pret':'busqué buscaste buscó buscamos buscaron','llegar pret':'llegué llegaste llegó llegamos llegaron','pagar pret':'pagué pagaste pagó pagamos pagaron',
  'empezar pret':'empecé empezaste empezó empezamos empezaron','jugar pret':'jugué jugaste jugó jugamos jugaron','practicar pret':'practiqué practicaste practicó practicamos practicaron',
  'ser pret':'fui fuiste fue fuimos fueron','ir pret':'fui fuiste fue fuimos fueron','estar pret':'estuve estuviste estuvo estuvimos estuvieron',
  'tener pret':'tuve tuviste tuvo tuvimos tuvieron','hacer pret':'hice hiciste hizo hicimos hicieron','poder pret':'pude pudiste pudo pudimos pudieron',
  'querer pret':'quise quisiste quiso quisimos quisieron','decir pret':'dije dijiste dijo dijimos dijeron','venir pret':'vine viniste vino vinimos vinieron',
  'saber pret':'supe supiste supo supimos supieron','poner pret':'puse pusiste puso pusimos pusieron','traer pret':'traje trajiste trajo trajimos trajeron',
  'dar pret':'di diste dio dimos dieron','ver pret':'vi viste vio vimos vieron','leer pret':'leí leíste leyó leímos leyeron','oír pret':'oí oíste oyó oímos oyeron',
  'dormir pret':'dormí dormiste durmió dormimos durmieron','pedir pret':'pedí pediste pidió pedimos pidieron','sentir pret':'sentí sentiste sintió sentimos sintieron',
  'preferir pret':'preferí preferiste prefirió preferimos prefirieron','seguir pret':'seguí seguiste siguió seguimos siguieron','repetir pret':'repetí repetiste repitió repetimos repitieron',
  'entender pret':'entendí entendiste entendió entendimos entendieron','volver pret':'volví volviste volvió volvimos volvieron','conocer pret':'conocí conociste conoció conocimos conocieron',
  'salir pret':'salí saliste salió salimos salieron','pensar pret':'pensé pensaste pensó pensamos pensaron',
  'hablar impf':'hablaba hablabas hablaba hablábamos hablaban','comer impf':'comía comías comía comíamos comían','vivir impf':'vivía vivías vivía vivíamos vivían',
  'ser impf':'era eras era éramos eran','ir impf':'iba ibas iba íbamos iban','ver impf':'veía veías veía veíamos veían',
  'hablar fut':'hablaré hablarás hablará hablaremos hablarán','comer fut':'comeré comerás comerá comeremos comerán','ir fut':'iré irás irá iremos irán',
  'tener fut':'tendré tendrás tendrá tendremos tendrán','hacer fut':'haré harás hará haremos harán','decir fut':'diré dirás dirá diremos dirán',
  'poder fut':'podré podrás podrá podremos podrán','salir fut':'saldré saldrás saldrá saldremos saldrán','venir fut':'vendré vendrás vendrá vendremos vendrán',
  'saber fut':'sabré sabrás sabrá sabremos sabrán','querer fut':'querré querrás querrá querremos querrán','poner fut':'pondré pondrás pondrá pondremos pondrán','oír fut':'oiré oirás oirá oiremos oirán'
};
for(const[k,v]of Object.entries(T)){const[inf,t]=k.split(' ');eq(VB.conj(inf,t).join(' '),v,k)}
for(const v of VB.V)for(const t of Object.keys(VB.TENSES)){const f=VB.conj(v.inf,t);ok(f.length===5&&f.every(x=>/^[a-záéíóúñü]+$/.test(x)),'forms '+v.inf+' '+t+' '+f)}

/* ---------- numbers ---------- */
const N={0:'cero',1:'uno',15:'quince',16:'dieciséis',21:'veintiuno',22:'veintidós',23:'veintitrés',26:'veintiséis',30:'treinta',31:'treinta y uno',45:'cuarenta y cinco',
  99:'noventa y nueve',100:'cien',101:'ciento uno',115:'ciento quince',200:'doscientos',350:'trescientos cincuenta',500:'quinientos',555:'quinientos cincuenta y cinco',
  700:'setecientos',999:'novecientos noventa y nueve',1000:'mil',1001:'mil uno',1500:'mil quinientos',2024:'dos mil veinticuatro',8000:'ocho mil',
  21000:'veintiún mil',100000:'cien mil',150000:'ciento cincuenta mil',1000000:'un millón',2500000:'dos millones quinientos mil'};
for(const[n,w]of Object.entries(N))eq(NUM.words(+n),w,'number '+n);
eq(NUM.pesos(1),'un peso','1 peso');eq(NUM.pesos(21),'veintiún pesos','21 pesos');eq(NUM.pesos(101),'ciento un pesos','101 pesos');
eq(NUM.pesos(350),'trescientos cincuenta pesos','350 pesos');eq(NUM.pesos(1000000),'un millón de pesos','million pesos');eq(NUM.pesos(0),'cero pesos','0 pesos');
eq(NUM.itIs(1,0),'Es la una.','1:00');eq(NUM.itIs(3,30),'Son las tres y media.','3:30');eq(NUM.itIs(13,15),'Es la una y cuarto.','13:15');
eq(NUM.itIs(12,45),'Es la una menos cuarto.','12:45');eq(NUM.itIs(8,45),'Son las nueve menos cuarto.','8:45');eq(NUM.itIs(10,20),'Son las diez y veinte.','10:20');

/* ---------- answer marking ---------- */
const chk=(a,acc,o)=>CHK.check(a,acc,o).how;
eq(chk('¿Cómo estás?',['¿Cómo estás?']),'exact','exact');
eq(chk('como estas',['¿Cómo estás?']),'accent','no accents is ok');
eq(chk('Como Estas?',['¿Cómo estás?']),'accent','case and marks');
eq(chk('nino',['el niño'],{bare:['niño']}),'article','no article, no tilde');
eq(chk('el nino',['el niño']),'accent','ñ typed as n');
eq(chk('la niño',['el niño']),'wrong','wrong article is wrong');
eq(chk('cerbeza',['la cerveza'],{bare:['cerveza']}),'wrong','bare + typo not accepted');
eq(chk('la cerbeza',['la cerveza']),'typo','one typo');
eq(chk('es',['está']),'wrong','es is not está');
eq(chk('hablo',['habló']),'accent','accent only');
eq(chk('',['hola']),'empty','empty');
eq(chk('Soy de Texas',CO.expand('(Yo) soy de Texas.')),'exact','optional pronoun dropped');
eq(chk('Yo soy de Texas.',CO.expand('(Yo) soy de Texas.')),'exact','optional pronoun kept');
eq(chk('Soy de Texsa',CO.expand('(Yo) soy de Texas.')),'typo','sentence typo');
eq(chk('Estoy de Texas',CO.expand('(Yo) soy de Texas.')),'wrong','wrong verb');
ok(CHK.heard(['me llamo ana'],['Me llamo Ana.']).score===1,'speech exact');
ok(CHK.heard(['me yamo ana'],['Me llamo Ana.']).score>.8,'speech close');
ok(CHK.heard(['hello'],['Me llamo Ana.']).score<.5,'speech far');

/* ---------- review schedule ---------- */
let st=SRS.learn(null,'2026-12-01',false,1);eq([st.iv,st.due],[1,'2026-12-02'],'learned -> tomorrow');
ok(!SRS.isDue(st,'2026-12-01')&&SRS.isDue(st,'2026-12-02')&&SRS.isDue(st,'2026-12-05'),'due dates');
st=SRS.grade(st,2,'2026-12-02',2);eq([st.iv,st.due],[3,'2026-12-05'],'right -> ~3 days');
st=SRS.grade(st,2,'2026-12-05',3);eq(st.iv,8,'right -> ~8 days');
const before=st.iv;st=SRS.grade(st,2,'2026-12-06',4);ok(st.iv>=before&&st.iv<before+5,'early practice is a small nudge');
st=SRS.grade(st,0,'2026-12-13',5);eq([st.iv,st.due,st.laps],[Math.max(1,Math.round(st.iv)),'2026-12-14',1],'miss -> tomorrow');
let s2=SRS.learn(null,'2026-12-01',false,1);for(let i=0;i<12;i++)s2=SRS.grade(s2,3,s2.due,i);ok(s2.iv<=365,'capped at a year');eq(SRS.level(s2),5,'mastered');
eq(SRS.level(null),0,'new');eq(SRS.addDays('2026-12-31',1),'2027-01-01','year end');eq(SRS.diff('2026-03-07','2026-03-09'),2,'day diff across DST');

console.log(fails?`${fails} of ${checks} checks failed`:`all ${checks} checks passed`);
process.exit(fails?1:0);
