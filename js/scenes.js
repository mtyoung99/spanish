/* Talk scenes: everyday moments in Mexico, written as branching scripts. No AI.
   Each scene has goals, a cast, random details (vars) and nodes.
   A node: say [[es,en],...] (one is picked), you (your task, in English), ok [{need:[word groups], to, goal, set}],
   help [key word, starter, full phrase, its English], wrong [[a wrong choice, why]], miss [[es,en]], rand [[chance,to]], to, end, fail, goal, set.
   need: every group must be in what you say. "a|b" = either, "abc*" = a word starting with abc, {var} = that detail's key words.
   Matching ignores accents, ñ, capitals and punctuation, and digits count as the number's words. */
const SCENES=(()=>{
  const nK=n=>{const a=NUM.words(n),b=NUM.words(n,true);return a===b?a:a+'|'+b};
  /* a random detail: es (shown and spoken), en (English), k (the words that count when matching) */
  const V=(es,en,k,more)=>Object.assign({es,en,k:k||es},more||{});
  const money=n=>({es:String(n),en:String(n),k:nK(n),n});
  const pk=(a,r)=>a[Math.floor(r()*a.length)];
  const round=(x,to)=>Math.round(x/to)*to;
  const PRICE='cuant*|precio|cuesta*|cuestan|a como|cobra*|debo|la cuenta';
  const YES='si|claro|sale|esta bien|ok|okay|va|andale|bueno|de acuerdo|perfecto|me parece|con gusto|vale';
  const PAY='gracias|aqui tiene|aqui esta|tenga|listo';
  const BYE='gracias|adios|hasta luego|nos vemos|que le vaya bien|igualmente|bye';

  const S=[];

  /* ================= 1. Tacos ================= */
  const MEATS=[V('pastor','al pastor','pastor'),V('suadero','suadero (brisket)','suadero'),V('bistec','steak','bistec|bistek|bisteck'),V('chorizo','chorizo','chorizo')];
  S.push({id:'tacos',title:'Tacos at the stand',es:'En la taquería',icon:'🌮',uses:['u4','u3','u10'],
    blurb:'Order tacos and a drink, then pay',
    intro:"It's evening and the taco stand on the corner smells amazing. You're hungry.",
    goals:{order:'Order {n.en} {meat.en} tacos',drink:'Get something to drink',pay:'Ask what you owe and pay'},
    cast:{role:'taquero',icon:'👨‍🍳',names:['Don Chuy','Don Beto','Doña Lupe','Toño']},
    vars:{
      meat:MEATS,
      alt:(v,r)=>pk(MEATS.filter(m=>m.es!==v.meat.es),r),
      n:[V('dos','two','dos',{num:2}),V('tres','three','tres',{num:3}),V('cuatro','four','cuatro',{num:4})],
      drink:[V('una horchata','an horchata (rice drink)','horchata',{w:'horchata'}),V('un agua de jamaica','a hibiscus water','jamaica',{w:'jamaica'}),V('un refresco','a soda','refresco|coca*',{w:'refresco'}),V('un agua de tamarindo','a tamarind water','tamarindo',{w:'tamarindo'})],
      where:[V('para aquí','for here','aqui|aca',{task:"Say you'll eat here.",ack:'Sale, aquí se los paso.',ackEn:"OK, here you go."}),V('para llevar','to go','llevar',{task:'Say you want them to go.',ack:'Sale, se los pongo para llevar.',ackEn:"OK, I'll wrap them to go."})],
      each:[V('18','18','',{n:18}),V('20','20','',{n:20}),V('22','22','',{n:22})],
      total:v=>money(v.n.num*v.each.n+25),
      chg:v=>money(500-(v.n.num*v.each.n+25))
    },
    nodes:{
      start:{say:[['¡Buenas! ¿Qué le damos?','Evening! What can I get you?'],['Pásele. ¿Qué va a llevar?','Come on in. What will you have?'],['¡Buenas noches! ¿Qué le sirvo?','Good evening! What can I serve you?']],
        you:'Order {n.en} {meat.en} tacos.',
        ok:[{need:['{meat}','{n}'],to:'roll'},{need:['{meat}'],to:'howMany'},{need:['taco*'],not:['pastor|suadero|bistec|bistek|chorizo'],to:'which'}],
        miss:[['¿Perdón? ¿De qué le doy?','Sorry? What kind can I give you?'],['¿Mande? ¿Cuántos y de qué?','Pardon? How many, and what kind?']],
        help:['{meat.es}','Me da {n.es}…','Me da {n.es} tacos de {meat.es}, por favor.','Can I have {n.en} {meat.en} tacos, please?'],
        wrong:[['Me da {n.es} tortas, por favor.','A torta is a sandwich, not a taco.'],['Quiero {n.es} tacos de {alt.es}.','That\'s {alt.en}, not {meat.en}.']]},
      howMany:{say:[['¿Cuántos le doy?','How many shall I give you?'],['Sale, ¿cuántos?','Sure, how many?']],
        you:'Say how many: {n.en}.',ok:[{need:['{n}'],to:'roll'}],
        help:['{n.es}','{n.es}…','{n.es}, por favor.','{n.en}, please.']},
      which:{say:[['¿De qué los quiere? Hay de pastor, de suadero, de bistec y de chorizo.','What kind do you want? There\'s pastor, suadero, steak and chorizo.']],
        you:'Say {n.en} of {meat.en}.',ok:[{need:['{meat}','{n}'],to:'roll'},{need:['{meat}'],to:'howMany'}],
        help:['{meat.es}','{n.es} de…','{n.es} de {meat.es}, por favor.','{n.en} {meat.en}, please.']},
      roll:{rand:[[.35,'soldOut'],[1,'conTodo']]},
      soldOut:{say:[['Uy, ya se me acabó el {meat.es}. Nada más me queda de {alt.es}.','Oh, I just ran out of {meat.en}. I only have {alt.en} left.']],
        you:'No problem. Order {alt.en} instead.',
        ok:[{need:['{alt}'],to:'conTodo',set:{meat:'alt'}},{need:[YES],to:'conTodo',set:{meat:'alt'}}],
        help:['{alt.es}','Está bien, de…','Está bien, de {alt.es} entonces.','OK, {alt.en} then.']},
      conTodo:{goal:'order',say:[['¿Con todo?','With everything?'],['¿Se los preparo con todo? ¿Cebolla y cilantro?','Shall I make them with everything? Onion and cilantro?']],
        you:'Say yes, with everything (or no onion, if you like).',
        ok:[{need:['sin cebolla|sin cilantro|sin nada'],to:'noOnion'},{need:['con todo|si|sale|claro|por favor'],to:'drinkQ'}],
        help:['con todo','Sí, con…','Sí, con todo, por favor.','Yes, with everything, please.']},
      noOnion:{say:[['Sale, sin cebolla.','OK, no onion.']],to:'drinkQ'},
      drinkQ:{say:[['¿Y de tomar?','And to drink?'],['¿Algo de tomar?','Anything to drink?']],
        you:'Order {drink.en}.',ok:[{need:['{drink}'],goal:'drink',to:'here'}],
        help:['{drink.w}','Me da…','Me da {drink.es}, por favor.','Can I have {drink.en}, please?']},
      here:{say:[['¿Para aquí o para llevar?','For here or to go?']],
        you:'{where.task}',ok:[{need:['{where}'],to:'eat'}],
        help:['{where.es}','Para…','{where.es}, por favor.','{where.en}, please.'],
        wrong:[['Para mí, por favor.','"Para mí" means "for me". He asked: here or to go?']]},
      eat:{say:[['{where.ack} ¡Buen provecho!','{where.ackEn} Enjoy your meal!']],
        you:"When you're done eating, ask how much you owe.",
        ok:[{need:[PRICE],to:'total'}],
        help:['cuánto','¿Cuánto le…?','¿Cuánto le debo?','How much do I owe you?']},
      total:{say:[['Son {total} pesos.',"That's {total} pesos."],['Serían {total}.','That would be {total}.']],
        you:'You only have a 500-peso bill. Ask if they have change.',
        ok:[{need:['cambio|feria'],to:'chgRoll'}],
        help:['cambio','¿Tiene cambio…?','¿Tiene cambio de 500?','Do you have change for 500?'],
        wrong:[['¿Tiene cambiar de 500?','"Cambiar" is the verb. Change (money) is "cambio".']]},
      chgRoll:{rand:[[.5,'chgYes'],[1,'chgNo']]},
      chgYes:{say:[['Sí, cómo no. Aquí está su cambio: {chg} pesos.','Yes, of course. Here\'s your change: {chg} pesos.']],
        you:'Thank them and say goodbye.',ok:[{need:[BYE],goal:'pay',to:'bye'}],
        help:['gracias','Muchas…','Muchas gracias. ¡Hasta luego!','Thank you very much. See you later!']},
      chgNo:{say:[['Híjole, no tengo cambio. ¿No tiene más chico?',"Oh boy, I don't have change. Don't you have anything smaller?"]],
        you:'Say sorry, you only have the 500.',
        ok:[{need:['solo|nada mas|no tengo|no traigo|lo siento|perdon|disculpe|nomas'],to:'chgGet'}],
        help:['perdón','Perdón, nada más…','Perdón, nada más traigo el de 500.','Sorry, I only have the 500.']},
      chgGet:{say:[['No se preocupe, ahorita se lo consigo... Aquí tiene: {chg} pesos.',"Don't worry, I'll get it right now... Here you go: {chg} pesos."]],
        you:'Thank them and say goodbye.',ok:[{need:[BYE],goal:'pay',to:'bye'}],
        help:['gracias','Muchas…','Muchas gracias. ¡Hasta luego!','Thank you very much. See you later!']},
      bye:{say:[['¡Gracias a usted! Que le vaya bien.','Thank you! Take care.'],['A la orden. ¡Vuelva pronto!','At your service. Come back soon!']],end:true}
    },
    learn:['¿Qué le damos? = What can I get you?','¿Con todo? = With everything? (onion and cilantro)','¿Y de tomar? = And to drink?','¿Para aquí o para llevar? = For here or to go?','¿Cuánto le debo? = How much do I owe you?','¿Tiene cambio? = Do you have change?','Ya se me acabó. = I just ran out.','¡Buen provecho! = Enjoy your meal!']
  });

  /* ================= 2. Tianguis ================= */
  S.push({id:'tianguis',title:'Fruit at the street market',es:'En el tianguis',icon:'🍉',uses:['u4','u10','u3'],
    blurb:'Ask prices, buy fruit, try for a deal',
    intro:"It's Tuesday, market day. The street is full of stalls, and a seller waves you over.",
    goals:{price:'Ask the price of {fruit.en}',buy:'Buy {amt.en} of {fruit.en}',more:'Get {fruit2.en} too',deal:'Ask for a better price'},
    cast:{role:'fruit seller',icon:'🧺',names:['Doña Mari','Doña Chela','Don Pepe','Doña Rosa']},
    vars:{
      fruit:[V('aguacates','avocados','aguacate*',{p:[60,70,80]}),V('mangos','mangoes','mango*',{p:[30,35,40]}),V('jitomates','tomatoes','jitomate*|tomate*',{p:[25,30,35]}),V('limones','limes','limon*',{p:[30,40,45]})],
      ppk:(v,r)=>money(pk(v.fruit.p,r)),
      amt:[V('un kilo','a kilo','un kilo|uno kilo',{m:1}),V('medio kilo','half a kilo','medio',{m:.5}),V('dos kilos','two kilos','dos kilos',{m:2})],
      when:[V('hoy','today','hoy'),V('mañana','tomorrow','manana'),V('el fin de semana','the weekend','fin de semana')],
      fruit2:[V('una piña','a pineapple','pina',{p:35}),V('un kilo de plátanos','a kilo of bananas','platano*',{p:25}),V('una papaya','a papaya','papaya',{p:40}),V('un kilo de naranjas','a kilo of oranges','naranja*',{p:20})],
      total:v=>money(Math.round(v.ppk.n*v.amt.m)+v.fruit2.p),
      offer:v=>money(Math.max(10,Math.floor((Math.round(v.ppk.n*v.amt.m)+v.fruit2.p)/10)*10-10))
    },
    nodes:{
      start:{say:[['¡Pásele, pásele! ¿Qué le damos?','Come on, come on! What can I get you?'],['¡Bara, bara! ¿Qué va a llevar?','Cheap, cheap! What will you take?'],['¿Qué le doy, marchante?','What can I give you, my friend?']],
        you:'Ask how much the {fruit.en} are.',
        ok:[{need:[PRICE+'|a cuanto','{fruit}'],to:'price'},{need:[PRICE+'|a cuanto'],to:'whichP'}],
        help:['a cómo','¿A cómo están…?','¿A cómo están los {fruit.es}?','How much are the {fruit.en}?'],
        wrong:[['¿Cómo están los {fruit.es}?','Without "a", that asks how the {fruit.en} are feeling. Price: "¿A cómo...?"']]},
      whichP:{say:[['¿Cuáles, marchante?','Which ones, my friend?']],you:'Say the {fruit.en}.',ok:[{need:['{fruit}'],to:'price'}],
        help:['{fruit.es}','Los…','Los {fruit.es}.','The {fruit.en}.']},
      price:{goal:'price',say:[['Los {fruit.es} están a {ppk} el kilo.','The {fruit.en} are {ppk} a kilo.'],['A {ppk} el kilo. Están bien buenos.',"{ppk} a kilo. They're really good."]],
        you:'Ask for {amt.en}.',ok:[{need:['{amt}'],goal:'buy',to:'roll'}],
        help:['{amt.es}','Me da…','Me da {amt.es}, por favor.','Can I have {amt.en}, please?'],
        wrong:[['Me da un kilómetro, por favor.','A kilómetro is a distance. Use kilo.']]},
      roll:{rand:[[.5,'ripe'],[1,'more']]},
      ripe:{say:[['¿Para cuándo los quiere? ¿Para hoy o para después?','When do you want them for? Today or later?']],
        you:'Say you want them for {when.en}.',ok:[{need:['{when}'],to:'more'}],
        help:['{when.es}','Para…','Para {when.es}, por favor.','For {when.en}, please.']},
      more:{say:[['Sale. ¿Qué más le damos?','OK. What else can I get you?'],['Aquí tiene. ¿Algo más?','Here you go. Anything else?']],
        you:'Ask for {fruit2.en} too.',ok:[{need:['{fruit2}'],goal:'more',to:'total'}],
        help:['{fruit2.es}','También…','También {fruit2.es}, por favor.','Also {fruit2.en}, please.']},
      total:{say:[['Son {total} pesos por todo.',"That's {total} pesos for everything."],['Serían {total}, marchante.','That would be {total}, my friend.']],
        you:'Ask if they can do {offer} pesos.',
        ok:[{need:['deja|descuento|rebaja|menos|mas barato|{offer}'],goal:'deal',to:'dealRoll'}],
        help:['deja','¿Me lo deja en…?','¿Me lo deja en {offer}?','Will you let me have it for {offer}?']},
      dealRoll:{rand:[[.6,'dealYes'],[1,'dealNo']]},
      dealYes:{say:[['Ándele pues, se lo dejo en {offer}.',"Alright then, I'll let you have it for {offer}."]],
        you:'Pay and thank them.',ok:[{need:[PAY],to:'bye'}],
        help:['gracias','Aquí tiene…','Aquí tiene, muchas gracias.','Here you go, thank you very much.']},
      dealNo:{say:[['Ay no, marchante, así ya está bien barato. Pero le pongo un limón de pilón.',"Oh no, my friend, it's already really cheap. But I'll throw in a lime for free."]],
        you:'Pay and thank them.',ok:[{need:[PAY],to:'bye'}],
        help:['gracias','Aquí tiene…','Aquí tiene, muchas gracias.','Here you go, thank you very much.']},
      bye:{say:[['¡Gracias, marchante! Vuelva pronto.','Thank you, my friend! Come back soon.']],end:true}
    },
    learn:['¿A cómo están? = How much are they? (at the market)','el kilo = the kilo','medio kilo = half a kilo','¿Algo más? = Anything else?','¿Me lo deja en cien? = Will you let me have it for a hundred?','el pilón = a little free extra','¿Para cuándo? = For when?']
  });

  /* ================= 3. Taxi ================= */
  S.push({id:'taxi',title:'Taking a taxi',es:'En el taxi',icon:'🚕',uses:['u11','u7','u3'],
    blurb:'Agree on the fare, chat, get dropped off',
    intro:'You flag down a taxi on the street. Street taxis often have no meter, so agree on the price before you get in.',
    goals:{dest:"Say where you're going",fare:'Agree on the price first',chat:'Chat on the way',stop:'Say where to stop'},
    cast:{role:'taxi driver',icon:'🚕',names:['Don Raúl','Don Memo','Don Paco','Doña Gaby']},
    vars:{
      dest:[V('al centro','downtown','centro',{p:80}),V('al mercado','to the market','mercado',{p:70}),V('a la plaza principal','to the main square','plaza',{p:90}),V('al aeropuerto','to the airport','aeropuerto',{p:250}),V('a la central de autobuses','to the bus station','central|autobuses|camiones',{p:120})],
      fare:v=>money(v.dest.p),
      high:v=>money(round(v.dest.p*1.6,10)),
      mid:v=>money(round((v.dest.p+v.dest.p*1.6)/2,10))
    },
    nodes:{
      start:{say:[['Buenas tardes. ¿A dónde lo llevo?','Good afternoon. Where can I take you?'],['¿A dónde vamos?','Where are we going?']],
        you:'Say you want to go {dest.en}.',ok:[{need:['{dest}'],goal:'dest',to:'fareQ'}],
        help:['{dest.es}','Voy…','Voy {dest.es}, por favor.','I\'m going {dest.en}, please.']},
      fareQ:{say:[['{dest.es}, sí, cómo no.','{dest.en}, yes, of course.']],
        you:'Before you get in, ask how much it will be.',ok:[{need:[PRICE],to:'roll'}],
        help:['cuánto','¿Cuánto me…?','¿Cuánto me cobra?','How much will you charge me?']},
      roll:{rand:[[.55,'fareHigh'],[1,'fareOk']]},
      fareHigh:{say:[['Le cobro {high} pesos.',"I'll charge you {high} pesos."]],
        you:"That's too much. Offer {fare} pesos.",ok:[{need:['{fare}'],to:'deal'}],
        help:['{fare} pesos','¿Me lleva por…?','¿Me lleva por {fare} pesos?','Will you take me for {fare} pesos?']},
      deal:{rand:[[.5,'dealOk'],[1,'dealMid']]},
      dealOk:{say:[['Ándele pues. Súbase.','Alright then. Get in.']],goal:'fare',to:'ride'},
      dealMid:{say:[['No, joven, mínimo {mid}.','No, young man, {mid} at least.']],
        you:'Accept: say OK.',ok:[{need:[YES],goal:'fare',to:'rideMid',set:{fare:'mid'}}],
        help:['está bien','Está…','Está bien, vamos.',"OK, let's go."]},
      rideMid:{say:[['Súbase.','Get in.']],to:'ride'},
      fareOk:{say:[['Son {fare} pesos.',"It's {fare} pesos."]],
        you:"That's fair. Say OK.",ok:[{need:[YES],goal:'fare',to:'ride'}],
        help:['está bien','Está…','Está bien, vamos.',"OK, let's go."]},
      ride:{say:[['Oiga, ¿y usted de dónde es?','Say, where are you from?'],['¿Y de dónde es usted?','And where are you from?']],
        you:"Say where you're from.",ok:[{need:['soy de|vengo de|estados unidos|canada|soy americano|soy estadounidense|texas|california'],to:'ride2'}],
        help:['soy de','Soy de…','Soy de Estados Unidos.',"I'm from the United States."]},
      ride2:{say:[['¡Ah, qué bien! ¿Y le gusta México?','Oh, nice! And do you like Mexico?']],
        you:'Say you like it a lot.',ok:[{need:['gusta|encanta|si|mucho'],goal:'chat',to:'roll2'}],
        help:['me encanta','Sí, me…','Sí, me encanta.','Yes, I love it.']},
      roll2:{rand:[[.45,'traffic'],[1,'arrive']]},
      traffic:{say:[['Híjole, hay mucho tráfico. ¿Le parece si nos vamos por otro lado?',"Oh boy, there's a lot of traffic. Is it OK if we go another way?"]],
        you:"Say yes, that's fine.",ok:[{need:[YES],to:'arrive'}],
        help:['claro','Sí, claro…','Sí, claro, no hay problema.',"Yes, sure, no problem."]},
      arrive:{say:[['Ya casi llegamos. ¿Dónde lo dejo?',"We're almost there. Where should I drop you?"]],
        you:'Ask him to leave you at the corner.',ok:[{need:['esquina|aqui'],goal:'stop',to:'stop'}],
        help:['esquina','En la…','En la esquina, por favor.','At the corner, please.']},
      stop:{say:[['Aquí está bien. Son {fare} pesos.',"Here's good. It's {fare} pesos."]],
        you:'Pay and thank him.',ok:[{need:[PAY],to:'bye'}],
        help:['gracias','Aquí tiene…','Aquí tiene. Muchas gracias.','Here you go. Thank you very much.']},
      bye:{say:[['Gracias a usted. ¡Que le vaya bien!','Thank you. Take care!']],end:true}
    },
    learn:['¿A dónde lo llevo? = Where can I take you?','¿Cuánto me cobra? = How much will you charge me?','Súbase. = Get in.','¿Dónde lo dejo? = Where should I drop you off?','En la esquina, por favor. = At the corner, please.','Ya casi llegamos. = We\'re almost there.','¿Le gusta México? = Do you like Mexico?']
  });

  /* ================= 4. Pharmacy ================= */
  S.push({id:'farmacia',title:'At the pharmacy',es:'En la farmacia',icon:'💊',uses:['u14'],
    blurb:"Say what's wrong, get medicine, ask how to take it",
    intro:"You haven't been feeling well, so you stop at the neighborhood pharmacy.",
    goals:{sym:"Explain what's wrong",dose:'Find out how to take the medicine',extra:'Ask for {extra.en}'},
    cast:{role:'pharmacist',icon:'💊',names:['Lupita','Karla','Don Ernesto','Andrea']},
    vars:{
      sym:[V('me duele la cabeza','you have a headache','cabeza',{w:'cabeza',med:'un paracetamol',p:45}),V('me duele el estómago','your stomach hurts','estomago|panza',{w:'estómago',med:'un antiácido',p:60}),V('me duele la garganta','you have a sore throat','garganta',{w:'garganta',med:'unas pastillas para la garganta',p:75}),V('tengo gripa','you have a cold','gripa|gripe|resfriado|resfrio',{w:'gripa',med:'algo para la gripa',p:90})],
      since:[V('ayer','yesterday','ayer',{f:'Desde ayer.'}),V('hoy en la mañana','this morning','manana|hoy',{f:'Desde hoy en la mañana.'}),V('hace dos días','two days ago','dos dias',{f:'Desde hace dos días.'})],
      allergy:[V('no','not allergic to anything','no',{st:'No, no soy…',task:"Say you're not allergic to anything.",f:'No, no soy alérgico a nada.',fe:"No, I'm not allergic to anything."}),V('penicilina','allergic to penicillin','penicilina',{st:'Sí, soy alérgico a…',task:"Say you're allergic to penicillin.",f:'Sí, soy alérgico a la penicilina.',fe:"Yes, I'm allergic to penicillin."})],
      hrs:[V('ocho','eight','ocho'),V('seis','six','seis'),V('doce','twelve','doce')],
      extra:[V('bloqueador','sunscreen','bloqueador|protector solar',{p:180,f:'bloqueador'}),V('repelente','insect repellent','repelente',{p:120,f:'repelente'}),V('una botella de agua','a bottle of water','agua',{p:15,f:'una botella de agua'}),V('curitas','band-aids','curita*',{p:40,f:'curitas'})],
      price:v=>money(v.sym.p),
      total:v=>money(v.sym.p+v.extra.p)
    },
    nodes:{
      start:{say:[['Buenas tardes. ¿En qué le puedo ayudar?','Good afternoon. How can I help you?'],['¿Qué se le ofrece?','What can I do for you?']],
        you:'Explain your problem: {sym.en}.',ok:[{need:['{sym}'],goal:'sym',to:'since'}],
        help:['{sym.w}','Me…','{sym.es}.','{sym.en}.']},
      since:{say:[['¿Desde cuándo?','Since when?'],['¿Y desde cuándo se siente así?','And since when have you felt like this?']],
        you:'Say since {since.en}.',ok:[{need:['{since}'],to:'allergy'}],
        help:['{since.es}','Desde…','{since.f}','Since {since.en}.']},
      allergy:{say:[['¿Es alérgico a algún medicamento?','Are you allergic to any medicine?']],
        you:'{allergy.task}',ok:[{need:['{allergy}'],to:'rec'}],
        help:['{allergy.es}','{allergy.st}','{allergy.f}','{allergy.fe}']},
      rec:{say:[['Le recomiendo {sym.med}.','I recommend {sym.med}.'],['Le puedo dar {sym.med}.','I can give you {sym.med}.']],
        you:'Ask how often you should take it.',
        ok:[{need:['cada cuant*|cada cuando|cuantas veces|como se toma|como lo tomo|cuantas al dia|cada que'],goal:'dose',to:'dose'}],
        help:['cada cuánto','¿Cada cuánto…?','¿Cada cuánto lo tomo?','How often do I take it?']},
      dose:{say:[['Tómese una cada {hrs} horas. Si no se siente mejor en tres días, vaya al médico.',"Take one every {hrs.en} hours. If you don't feel better in three days, see a doctor."]],
        you:'Ask how much it is.',ok:[{need:[PRICE],to:'price'}],
        help:['cuánto','¿Cuánto…?','¿Cuánto es?','How much is it?']},
      price:{say:[['Son {price} pesos. ¿Necesita algo más?',"It's {price} pesos. Do you need anything else?"]],
        you:'Also ask for {extra.en}.',ok:[{need:['{extra}'],goal:'extra',to:'roll'}],
        help:['{extra.f}','¿Tiene…?','¿Tiene {extra.f}?','Do you have {extra.en}?']},
      roll:{rand:[[.35,'noExtra'],[1,'yesExtra']]},
      noExtra:{say:[['Ay, eso no lo tengo. Pero hay otra farmacia aquí a la vuelta.',"Oh, I don't have that. But there's another pharmacy around the corner."]],
        you:"Say OK, that's all, and pay.",ok:[{need:[PAY+'|es todo|nada mas'],to:'bye'}],
        help:['es todo','Bueno, es…','Bueno, es todo. Aquí tiene.',"OK, that's all. Here you go."]},
      yesExtra:{say:[['Claro, aquí tiene. Entonces son {total} pesos.',"Sure, here you go. So that's {total} pesos."]],
        you:'Pay and thank her.',ok:[{need:[PAY],to:'bye'}],
        help:['gracias','Aquí tiene…','Aquí tiene. Muchas gracias.','Here you go. Thank you very much.']},
      bye:{say:[['¡Que se mejore! Hasta luego.','Get well soon! Goodbye.']],end:true}
    },
    learn:['¿Qué se le ofrece? = What can I do for you?','Me duele la cabeza. = I have a headache.','tengo gripa = I have a cold','¿Desde cuándo? = Since when?','No soy alérgico a nada. = I\'m not allergic to anything.','¿Cada cuánto lo tomo? = How often do I take it?','¡Que se mejore! = Get well soon!']
  });

  /* ================= 5. Neighbor ================= */
  S.push({id:'vecino',title:'Meeting a neighbor',es:'Los vecinos',icon:'🏡',uses:['u17','u1','u2'],
    blurb:'Introduce yourself and get the inside scoop',
    intro:"You've just moved in. A neighbor is sweeping the sidewalk in front of their house and smiles at you.",
    goals:{intro:'Introduce yourself',about:"Say why you're here",info:'Find out when {svc.en} comes by',invite:'Accept the invitation'},
    cast:{role:'neighbor',icon:'👵',names:['Doña Carmen','Doña Elena','Don Javier','Doña Tere']},
    vars:{
      house:[V('la casa azul','the blue house'),V('la casa de la esquina','the corner house'),V('el departamento de arriba','the upstairs apartment')],
      svc:[V('el camión de la basura','the garbage truck','',{tip:'Toca una campana.',tipEn:'It rings a bell.'}),V('el señor del agua','the water delivery man','',{tip:'Grita: "¡El agua!"',tipEn:'He shouts: "Water!"'}),V('el camión del gas','the gas truck','',{tip:'Ya lo va a oír, pone su musiquita.',tipEn:"You'll hear it, it plays its little tune."})],
      day:[V('lunes y jueves','Mondays and Thursdays'),V('martes y viernes','Tuesdays and Fridays'),V('miércoles y sábados','Wednesdays and Saturdays')],
      hr:[V('siete','seven','siete'),V('ocho','eight','ocho'),V('nueve','nine','nueve')]
    },
    nodes:{
      start:{say:[['¡Buenos días! Usted es el vecino nuevo, ¿verdad?',"Good morning! You're the new neighbor, right?"]],
        you:'Say yes, and tell them your name.',ok:[{need:['me llamo|soy|mi nombre'],goal:'intro',to:'n2'}],
        help:['me llamo','Sí, me llamo…','Sí, me llamo Tom. Mucho gusto.',"Yes, my name is Tom. Nice to meet you."]},
      n2:{say:[['Mucho gusto. Yo vivo en {house.es}, para lo que se le ofrezca.','Nice to meet you. I live in {house.en}, if you ever need anything.']],
        you:'Say nice to meet you, too.',ok:[{need:['mucho gusto|igualmente|encantad*|el gusto es mio|gracias'],to:'n3'}],
        help:['igualmente','Mucho gusto…','Mucho gusto, igualmente.','Nice to meet you, too.']},
      n3:{say:[['¿Y de dónde es usted?','And where are you from?']],
        you:"Say where you're from.",ok:[{need:['soy de|vengo de|estados unidos|canada|texas|california'],to:'n4'}],
        help:['soy de','Soy de…','Soy de Estados Unidos.',"I'm from the United States."]},
      n4:{say:[['¡Qué bien! ¿Y piensa quedarse mucho tiempo?','How nice! And are you planning to stay a long time?']],
        you:"Say yes, you've retired and you're going to live here.",
        ok:[{need:['vivir|jubil*|retir*|quedarme|me voy a quedar|para siempre|vivo aqui'],goal:'about',to:'n5'}],
        help:['vivir','Sí, voy a…','Sí, voy a vivir aquí. Ya me jubilé.',"Yes, I'm going to live here. I've retired."]},
      n5:{say:[['¡Qué bueno! Le aviso: {svc.es} pasa los {day.es}. {svc.tip}','Great! A heads-up: {svc.en} comes by on {day.en}. {svc.tipEn}']],
        you:'Ask what time it comes.',ok:[{need:['que hora|a que hora|hora|cuando'],goal:'info',to:'n6'}],
        help:['a qué hora','¿A qué…?','¿A qué hora pasa?','What time does it come by?']},
      n6:{say:[['Como a las {hr} de la mañana, más o menos.','Around {hr.en} in the morning, more or less.']],
        you:'Thank them for the tip.',ok:[{need:['gracias'],to:'inv'}],
        help:['gracias','Muchas gracias por…','Muchas gracias por el aviso.','Thanks a lot for the heads-up.']},
      inv:{say:[['Oiga, el domingo hacemos una carne asada en la casa. ¿Quiere venir?',"Say, on Sunday we're having a cookout at our house. Would you like to come?"]],
        you:'Accept the invitation.',ok:[{need:['si|claro|me encantaria|con gusto|me gustaria|encantado'],goal:'invite',to:'inv2'}],
        help:['me encantaría','Sí, me…','Sí, me encantaría. Gracias.',"Yes, I'd love to. Thank you."]},
      inv2:{say:[['¡Qué bueno! Es a las dos de la tarde.',"Great! It's at two in the afternoon."]],
        you:'Ask if you should bring anything.',ok:[{need:['llevo|traigo|llevar|traer'],to:'inv3'}],
        help:['llevo','¿Llevo…?','¿Llevo algo?','Shall I bring anything?']},
      inv3:{say:[['No, nomás traiga hambre. Bueno, unos refrescos si quiere.','No, just bring your appetite. Well, some sodas if you like.']],
        you:'Say great, see you Sunday.',ok:[{need:['domingo|nos vemos'],to:'bye'}],
        help:['el domingo','Perfecto, nos vemos…','Perfecto, nos vemos el domingo.','Great, see you Sunday.']},
      bye:{say:[['Bienvenido a la colonia. ¡Aquí estamos para lo que necesite!',"Welcome to the neighborhood. We're here for whatever you need!"]],end:true}
    },
    learn:['para lo que se le ofrezca = if you ever need anything','Ya me jubilé. = I\'ve retired.','¿A qué hora pasa? = What time does it come by?','Gracias por el aviso. = Thanks for the heads-up.','¿Quiere venir? = Would you like to come?','Me encantaría. = I\'d love to.','¿Llevo algo? = Shall I bring anything?','la carne asada = cookout, grilled meat','la colonia = the neighborhood']
  });

  /* ================= 6. Directions ================= */
  const SIDES=[V('derecha','right','derecha'),V('izquierda','left','izquierda')];
  S.push({id:'direcciones',title:'Asking for directions',es:'¿Dónde queda?',icon:'🗺️',uses:['u7','u5'],
    blurb:'Find a place, check you understood',
    intro:"You're walking around town looking for something, and you're not sure where it is. Someone is waiting at the corner.",
    goals:{ask:'Ask where {place.en} is',got:'Check the directions',far:"Find out if it's far"},
    cast:{role:'passer-by',icon:'🧭',names:['Don Luis','Doña Paty','Alejandro','Sofía']},
    vars:{
      place:[V('el banco','the bank','banco',{q:'¿Dónde está el banco?'}),V('una farmacia','a pharmacy','farmacia',{q:'¿Hay una farmacia por aquí?'}),V('el mercado','the market','mercado',{q:'¿Dónde está el mercado?'}),V('un cajero','an ATM','cajero',{q:'¿Hay un cajero por aquí?'}),V('la parada del camión','the bus stop','parada|camion',{q:'¿Dónde está la parada del camión?'})],
      blocks:[V('una cuadra','one block'),V('dos cuadras','two blocks'),V('tres cuadras','three blocks')],
      side:SIDES,
      other:v=>SIDES.find(s=>s.es!==v.side.es),
      land:[V('al lado de una tienda','next to a store'),V('enfrente del parque','across from the park'),V('en la esquina','on the corner'),V('junto a la iglesia','next to the church')],
      dist:[V('No, está cerquita. Como cinco minutos caminando.',"No, it's really close. About five minutes' walk."),V('Un poquito. Como quince minutos a pie.','A little. About fifteen minutes on foot.')]
    },
    nodes:{
      start:{you:"Get someone's attention politely.",
        ok:[{need:['disculpe|perdon|oiga|buenos dias|buenas tardes|buenas|con permiso|joven|senor|senora|senorita|una pregunta'],to:'s2'}],
        help:['disculpe','Disculpe…','Disculpe, ¿me puede ayudar?','Excuse me, can you help me?']},
      s2:{say:[['Sí, dígame.','Yes, go ahead.'],['Sí, ¿en qué le ayudo?','Yes, how can I help you?']],
        you:'Ask where {place.en} is.',ok:[{need:['donde|hay|queda|busco|esta','{place}'],goal:'ask',to:'s3'}],
        help:['dónde','¿Dónde…?','{place.q}','Where is {place.en}?']},
      s3:{say:[['Sí, mire: siga derecho {blocks.es} y luego dé vuelta a la {side.es}. Está {land.es}.','Yes, look: go straight {blocks.en} and then turn {side.en}. It\'s {land.en}.']],
        you:'Check you understood: which way do you turn?',ok:[{need:['{side}'],goal:'got',to:'s4'}],
        help:['vuelta','¿Doy vuelta a la…?','¿Doy vuelta a la {side.es}?','Do I turn {side.en}?'],
        wrong:[['¿Doy vuelta a la {other.es}?','Listen again: which way did they say?']],
        miss:[['Le repito: siga derecho {blocks.es} y dé vuelta a la {side.es}.',"I'll say it again: go straight {blocks.en} and turn {side.en}."],['A la {side.es}. ¿Sí me entendió?','To the {side.en}. Did you understand me?']]},
      s4:{say:[['Exacto, a la {side.es}.','Exactly, to the {side.en}.'],['Ándele, a la {side.es}.','That\'s it, to the {side.en}.']],
        you:"Ask if it's far.",ok:[{need:['lejos|cerca|cuanto tiempo|caminando|a pie'],goal:'far',to:'s5'}],
        help:['lejos','¿Está…?','¿Está lejos?',"Is it far?"]},
      s5:{say:[['{dist.es}','{dist.en}']],
        you:'Thank them.',ok:[{need:['gracias'],to:'bye'}],
        help:['gracias','Muchas…','Muchas gracias, muy amable.',"Thank you very much, that's very kind."]},
      bye:{say:[['De nada. ¡Que le vaya bien!','You\'re welcome. Take care!'],['No hay de qué.','Don\'t mention it.']],end:true}
    },
    learn:['Disculpe, ¿me puede ayudar? = Excuse me, can you help me?','Siga derecho. = Go straight.','Dé vuelta a la derecha. = Turn right.','Dé vuelta a la izquierda. = Turn left.','la cuadra = the block (street)','¿Está lejos? = Is it far?','Está cerquita. = It\'s really close.','muy amable = very kind']
  });

  /* ================= 7. Café ================= */
  S.push({id:'cafe',title:'Coffee and pan dulce',es:'En el café',icon:'☕',uses:['u4','u10'],
    blurb:'Order breakfast, get the Wi-Fi, pay and tip',
    intro:'A quiet morning. You sit down at a café with a basket of pan dulce on the counter.',
    goals:{coffee:'Order {coffee.en}',food:'Order something to eat',wifi:'Get the Wi-Fi password',pay:'Pay and leave a tip'},
    cast:{role:'waiter',icon:'☕',names:['Daniel','Fer','Mariana','Diego']},
    vars:{
      coffee:[V('un café americano','an americano','americano',{n:'café'}),V('un café de olla','a café de olla (spiced coffee)','olla',{n:'café de olla'}),V('un capuchino','a cappuccino','capuchino|cappuccino|capuccino',{n:'capuchino'}),V('un café con leche','a coffee with milk','con leche',{n:'café con leche'})],
      temp:[V('caliente','hot','caliente'),V('frío','iced','frio|helado|con hielo')],
      pan:[V('una concha','a concha (sweet bun)','concha',{n:'concha'}),V('un cuerno','a croissant','cuerno',{n:'cuerno'}),V('una oreja','an oreja (palmier)','oreja',{n:'oreja'}),V('una dona','a donut','dona',{n:'dona'})],
      pw:[V('cafecito','cafecito'),V('conchita','conchita'),V('pandulce','pandulce')],
      pay:[V('con tarjeta','by card','tarjeta'),V('en efectivo','in cash','efectivo')],
      total:(v,r)=>money(pk([75,85,95,110],r))
    },
    nodes:{
      start:{say:[['Buenos días. ¿Ya sabe qué va a pedir?','Good morning. Do you know what you\'d like?'],['Bienvenido. ¿Qué le traigo?','Welcome. What can I bring you?']],
        you:'Order {coffee.en}.',ok:[{need:['{coffee}'],goal:'coffee',to:'roll'}],
        help:['{coffee.es}','Me trae…','Me trae {coffee.es}, por favor.','Could you bring me {coffee.en}, please?']},
      roll:{rand:[[.4,'temp'],[1,'pan']]},
      temp:{say:[['¿Lo quiere caliente o frío?','Do you want it hot or iced?']],
        you:'Say {temp.en}.',ok:[{need:['{temp}'],to:'pan'}],
        help:['{temp.es}','{temp.es}…','{temp.es}, por favor.','{temp.en}, please.']},
      pan:{say:[['¿Algo de comer? Tenemos pan dulce recién hecho.','Anything to eat? We have fresh pan dulce.']],
        you:'Order {pan.en}.',ok:[{need:['{pan}'],goal:'food',to:'wifi'}],
        help:['{pan.n}','Sí, me da…','Sí, me da {pan.es}, por favor.','Yes, can I have {pan.en}, please?']},
      wifi:{say:[['Muy bien, ahorita se lo traigo.',"Very good, I'll bring it right away."]],
        you:'Ask for the Wi-Fi password.',ok:[{need:['contrasena|clave|password|wifi|internet|red'],goal:'wifi',to:'pw'}],
        help:['la contraseña','¿Cuál es la…?','¿Cuál es la contraseña del wifi?',"What's the Wi-Fi password?"]},
      pw:{say:[['Es "{pw.es}", todo junto y en minúsculas.','It\'s "{pw.en}", all one word, lowercase.']],
        you:'Thank them.',ok:[{need:['gracias'],to:'served'}],
        help:['gracias','Muchas…','Muchas gracias.','Thank you very much.']},
      served:{say:[['Aquí tiene su {coffee.n} y su {pan.n}. ¡Buen provecho!','Here\'s your {coffee.en} and your {pan.en}. Enjoy!']],
        you:"When you're done, ask for the check.",ok:[{need:[PRICE],to:'bill'}],
        help:['la cuenta','¿Me trae la…?','¿Me trae la cuenta, por favor?','Could you bring me the check, please?']},
      bill:{say:[['Son {total} pesos. ¿Va a pagar con tarjeta o en efectivo?',"It's {total} pesos. Will you pay by card or cash?"]],
        you:'Say {pay.en}.',ok:[{need:['{pay}','tarjeta'],to:'cardRoll'},{need:['{pay}'],to:'tip'}],
        help:['{pay.es}','{pay.es}…','{pay.es}, por favor.','{pay.en}, please.']},
      cardRoll:{rand:[[.4,'noTerm'],[1,'tip']]},
      noTerm:{say:[['Ay, perdón, la terminal no tiene señal. ¿No tendrá efectivo?',"Oh, sorry, the card machine has no signal. Would you have cash?"]],
        you:"Say yes, you'll pay in cash.",ok:[{need:['efectivo|si|claro|sale'],to:'tip'}],
        help:['efectivo','Sí, en…','Sí, en efectivo.','Yes, in cash.']},
      tip:{say:[['Muy bien.','Very good.'],['Perfecto.','Perfect.']],
        you:'Pay, and tell them to keep the change as a tip.',ok:[{need:['cambio|propina'],goal:'pay',to:'bye'}],
        help:['el cambio','Quédese con…','Quédese con el cambio.','Keep the change.']},
      bye:{say:[['¡Muchas gracias! Que tenga buen día.','Thank you very much! Have a nice day.']],end:true}
    },
    learn:['¿Qué le traigo? = What can I bring you?','pan dulce = sweet bread','¿Cuál es la contraseña? = What\'s the password?','¿Me trae la cuenta? = Could you bring me the check?','¿Con tarjeta o en efectivo? = By card or cash?','Quédese con el cambio. = Keep the change.','la propina = the tip']
  });

  /* ================= 8. Renting ================= */
  S.push({id:'renta',title:'Renting an apartment',es:'Rentar un departamento',icon:'🔑',uses:['u12','u3','u10'],
    blurb:"Ask the rent, what's included, deposit and move-in",
    intro:"You're looking at an apartment for rent. The owner meets you at the door.",
    goals:{rent:'Ask about the rent',incl:"Find out what's included",term:'Agree on how long',move:'Find out when you can move in'},
    cast:{role:'owner',icon:'🔑',names:['Don Arturo','Doña Silvia','Don Ramiro','Doña Graciela']},
    vars:{
      rooms:[V('dos recámaras','two bedrooms'),V('tres recámaras','three bedrooms')],
      rent:(v,r)=>money(pk([9000,10500,12000,14000],r)),
      incl:[V('El agua sí está incluida, pero la luz la paga usted.','Water is included, but you pay for electricity.'),V('No, el agua y la luz las paga usted.','No, you pay for water and electricity.'),V('Sí, todo está incluido, hasta el internet.','Yes, everything is included, even the internet.')],
      pet:[V('no','you have no pets','no',{st:'No, no tengo…',task:'Say no, you have no pets.',f:'No, no tengo mascotas.',fe:"No, I don't have pets."}),V('perro','you have a small dog','perr*',{st:'Sí, tengo un…',task:'Say you have a small dog.',f:'Sí, tengo un perrito.',fe:'Yes, I have a little dog.'}),V('gato','you have a cat','gat*',{st:'Sí, tengo un…',task:'Say you have a cat.',f:'Sí, tengo un gato.',fe:'Yes, I have a cat.'})],
      move:[V('Puede mudarse el primero del mes.','You can move in on the first of the month.'),V('Está listo desde este fin de semana.',"It's ready from this weekend."),V('A partir del lunes. Ya está limpio.','From Monday on. It\'s already clean.')]
    },
    nodes:{
      start:{say:[['Buenas tardes. ¿Usted viene a ver el departamento?','Good afternoon. Are you here to see the apartment?']],
        you:"Say yes, you're interested in renting it.",ok:[{need:['si|rentar|interesa|vengo'],to:'s2'}],
        help:['me interesa','Sí, me…','Sí, me interesa rentarlo.',"Yes, I'm interested in renting it."]},
      s2:{say:[['Pásele. Tiene {rooms.es}, cocina y un baño completo.','Come in. It has {rooms.en}, a kitchen and a full bathroom.']],
        you:'Ask how much the rent is.',ok:[{need:[PRICE+'|renta'],goal:'rent',to:'s3'}],
        help:['la renta','¿Cuánto es la…?','¿Cuánto es la renta?','How much is the rent?']},
      s3:{say:[['La renta es de {rent} pesos al mes.','The rent is {rent} pesos a month.']],
        you:'Ask if water and electricity are included.',ok:[{need:['incluid*|incluye|agua|luz'],goal:'incl',to:'s4'}],
        help:['incluye','¿Incluye…?','¿Incluye el agua y la luz?','Does it include water and electricity?']},
      s4:{say:[['{incl.es}','{incl.en}']],
        you:'Ask how much the deposit is.',ok:[{need:['deposito|garantia|adelantado|anticipo'],to:'s5'}],
        help:['el depósito','¿Cuánto es el…?','¿Cuánto es el depósito?','How much is the deposit?']},
      s5:{say:[['Es un mes de depósito y un mes por adelantado. ¿Tiene mascotas?','It\'s one month deposit and one month in advance. Do you have pets?']],
        you:'{pet.task}',ok:[{need:['{pet}','perr*|gat*'],to:'petRoll'},{need:['{pet}'],to:'s6'}],
        help:['{pet.es}','{pet.st}','{pet.f}','{pet.fe}']},
      petRoll:{rand:[[.5,'petOk'],[1,'petAsk']]},
      petOk:{say:[['No hay problema, mientras no haga mucho ruido.',"No problem, as long as it doesn't make a lot of noise."]],to:'s6'},
      petAsk:{say:[['Mmm, normalmente no aceptamos mascotas. ¿Es grande?',"Hmm, we don't usually accept pets. Is it big?"]],
        you:"Say it's small and very calm.",ok:[{need:['chiquit*|pequen*|chico|chica|tranquil*'],to:'petOk2'}],
        help:['chiquito','No, es…','No, es chiquito y muy tranquilo.',"No, it's small and very calm."]},
      petOk2:{say:[['Bueno, está bien. Nada más le pido un depósito extra.','Well, all right. I just ask for an extra deposit.']],to:'s6'},
      s6:{say:[['¿Y por cuánto tiempo lo quiere rentar?','And how long do you want to rent it for?']],
        you:'Say for one year.',ok:[{need:['ano|doce meses'],goal:'term',to:'s7'}],
        help:['un año','Por…','Por un año.','For one year.']},
      s7:{say:[['Perfecto. Necesito una copia de su identificación y firmamos el contrato.','Perfect. I need a copy of your ID and we sign the contract.']],
        you:'Ask when you can move in.',ok:[{need:['cuando|mudar*|cambiar*|entrar'],goal:'move',to:'s8'}],
        help:['mudarme','¿Cuándo me puedo…?','¿Cuándo me puedo mudar?','When can I move in?']},
      s8:{say:[['{move.es}','{move.en}']],
        you:"Say great, you'll take it.",ok:[{need:['lo rento|me lo quedo|lo tomo|perfecto|muy bien|de acuerdo|sale|gracias|excelente'],to:'bye'}],
        help:['me lo quedo','Perfecto, me…','Perfecto, me lo quedo.',"Great, I'll take it."]},
      bye:{say:[['¡Excelente! Bienvenido.','Excellent! Welcome.']],end:true}
    },
    learn:['la renta = the rent','¿Cuánto es la renta? = How much is the rent?','¿Incluye el agua y la luz? = Does it include water and electricity?','un mes por adelantado = one month in advance','las mascotas = pets','el contrato = the contract','¿Cuándo me puedo mudar? = When can I move in?','Me lo quedo. = I\'ll take it.']
  });

  /* ================= 9. Doctor ================= */
  S.push({id:'doctor',title:'At the doctor',es:'En el consultorio',icon:'🩺',uses:['u14','u3'],
    blurb:'Describe symptoms, understand the treatment',
    intro:"You're at a doctor's office. The doctor calls you in.",
    goals:{sym:'Explain your symptoms',treat:'Ask how to take the medicine',check:'Repeat back the dose',back:'Ask about a follow-up'},
    cast:{role:'doctor',icon:'🩺',names:['Dra. Hernández','Dr. Morales','Dra. Ruiz','Dr. Castillo']},
    vars:{
      sym:[V('tengo fiebre','you have a fever','fiebre',{w:'fiebre',dx:'Parece una infección. Le voy a recetar un antibiótico.',dxEn:"It looks like an infection. I'm going to prescribe an antibiotic."}),
        V('me duele mucho la espalda','your back hurts a lot','espalda',{w:'espalda',dx:'Es un músculo inflamado. Le voy a recetar un antiinflamatorio.',dxEn:"It's an inflamed muscle. I'm going to prescribe an anti-inflammatory."}),
        V('tengo mucha tos','you have a bad cough','tos',{w:'tos',dx:'Es una infección leve. Le voy a dar un jarabe.',dxEn:"It's a mild infection. I'm going to give you a syrup."}),
        V('me duele el oído','your ear hurts','oido|oreja',{w:'oído',dx:'Tiene una infección en el oído. Le voy a recetar unas gotas.',dxEn:"You have an ear infection. I'm going to prescribe some drops."})],
      days:[V('hace tres días','for three days','tres',{f:'Desde hace tres días.'}),V('hace una semana','for a week','semana',{f:'Desde hace una semana.'}),V('ayer','since yesterday','ayer',{f:'Desde ayer.'})],
      other:[V('no','no, just that','nada mas|solo|no',{w:'nada más',st:'No, nada…',f:'No, nada más eso.'}),V('cabeza','a bit of a headache','cabeza',{w:'dolor de cabeza',st:'Sí, un poco de…',f:'Sí, un poco de dolor de cabeza.'}),V('cansado','very tired','cansad*',{w:'cansado',st:'Sí, estoy…',f:'Sí, estoy muy cansado.'})],
      med:[V('pastillas para la presión','you take blood pressure pills','presion',{st:'Sí, tomo…',f:'Sí, tomo pastillas para la presión.',fe:'Yes, I take blood pressure pills.'}),V('nada',"you don't take anything",'nada|ninguno',{st:'No, no…',f:'No, no tomo nada.',fe:"No, I don't take anything."}),V('vitaminas','you take vitamins','vitamina*',{st:'Sí, tomo…',f:'Sí, tomo vitaminas.',fe:'Yes, I take vitamins.'})],
      hrs:[V('ocho','eight','ocho'),V('doce','twelve','doce'),V('seis','six','seis')],
      nd:[V('cinco','five'),V('siete','seven')]
    },
    nodes:{
      start:{say:[['Pásele, siéntese. ¿Qué le pasa?',"Come in, have a seat. What's wrong?"],['Buenos días. Cuénteme, ¿cómo se siente?','Good morning. Tell me, how do you feel?']],
        you:'Tell the doctor {sym.en}.',ok:[{need:['{sym}'],goal:'sym',to:'q1'}],
        help:['{sym.w}','{sym.es}…','{sym.es}.','{sym.en}.']},
      q1:{say:[['¿Desde hace cuánto?','For how long?']],
        you:'Say how long: {days.en}.',ok:[{need:['{days}'],to:'q2'}],
        help:['{days.es}','Desde…','{days.f}','{days.en}.']},
      q2:{say:[['¿Tiene alguna otra molestia?','Do you have any other discomfort?']],
        you:'Say {other.en}.',ok:[{need:['{other}'],to:'q3'}],
        help:['{other.w}','{other.st}','{other.f}','{other.en}.']},
      q3:{say:[['¿Toma algún medicamento?','Do you take any medication?']],
        you:'Say {med.en}.',ok:[{need:['{med}'],to:'exam'}],
        help:['{med.es}','{med.st}','{med.f}','{med.fe}']},
      exam:{say:[['A ver, voy a revisarlo. Respire hondo... Muy bien.',"Let's see, I'm going to examine you. Breathe deeply... Very good."]],to:'dx'},
      dx:{say:[['{sym.dx}','{sym.dxEn}']],
        you:'Ask how often you take it.',ok:[{need:['cada cuant*|cada cuando|cuantas veces|como lo tomo|como se toma|cada que'],goal:'treat',to:'dose'}],
        help:['cada cuánto','¿Cada cuánto…?','¿Cada cuánto lo tomo?','How often do I take it?']},
      dose:{say:[['Cada {hrs} horas, durante {nd} días. Y tome muchos líquidos.','Every {hrs.en} hours, for {nd.en} days. And drink lots of fluids.']],
        you:'Check you understood: every how many hours?',ok:[{need:['{hrs}'],goal:'check',to:'chk'}],
        help:['horas','¿Cada…?','¿Cada {hrs} horas?','Every {hrs.en} hours?'],
        miss:[['Le repito: cada {hrs} horas.',"I'll repeat: every {hrs.en} hours."],['Cada {hrs} horas, ¿sí?','Every {hrs.en} hours, OK?']]},
      chk:{say:[['Exacto, cada {hrs} horas.','Exactly, every {hrs.en} hours.']],
        you:'Ask if you need to come back.',ok:[{need:['regres*|volver|vuelvo|cita|otra vez'],goal:'back',to:'back'}],
        help:['regresar','¿Tengo que…?','¿Tengo que regresar?','Do I need to come back?']},
      back:{say:[['Sí, regrese en una semana si no se siente mejor.',"Yes, come back in a week if you don't feel better."]],
        you:'Thank the doctor.',ok:[{need:['gracias'],to:'bye'}],
        help:['gracias','Muchas gracias…','Muchas gracias, doctor.','Thank you very much, doctor.']},
      bye:{say:[['De nada. ¡Que se mejore!',"You're welcome. Get well soon!"]],end:true}
    },
    learn:['¿Qué le pasa? = What\'s wrong?','Tengo fiebre. = I have a fever.','¿Desde hace cuánto? = For how long?','Le voy a recetar... = I\'m going to prescribe...','Respire hondo. = Breathe deeply.','cada ocho horas = every eight hours','¿Tengo que regresar? = Do I need to come back?']
  });

  /* ================= 10. Corner store top-up ================= */
  S.push({id:'recarga',title:'Phone top-up at the store',es:'Recarga en la tienda',icon:'📱',uses:['u15','u3'],
    blurb:'Top up your phone and catch a mistake',
    intro:'Your prepaid phone is out of credit. You walk into the corner store (an OXXO).',
    goals:{ask:'Ask for a {amount}-peso top-up',number:'Give your phone number',extra:'Buy {extra.en}'},
    cast:{role:'cashier',icon:'🏪',names:['Brenda','Kevin','Jessica','Luis']},
    vars:{
      carrier:[V('Telcel','Telcel','telcel'),V('Movistar','Movistar','movistar')],
      amount:(v,r)=>money(pk([50,100,150,200],r)),
      phone:r=>null,
      extra:[V('una bolsa de hielo','a bag of ice','hielo',{p:30,w:'hielo'}),V('unas pilas','some batteries','pila*',{p:65,w:'pilas'}),V('un garrafón de agua','a big jug of water','garrafon',{p:45,w:'garrafón'})],
      total:v=>money(v.amount.n+v.extra.p)
    },
    nodes:{
      start:{say:[['Buenas tardes. ¿Qué le damos?','Good afternoon. What can I get you?'],['Buenas. ¿Le cobro algo?','Hi. Can I ring something up?']],
        you:'Ask for a {amount}-peso top-up for {carrier.es}.',
        ok:[{need:['recarga*|saldo|tiempo aire','{amount}','{carrier}'],goal:'ask',to:'num'},{need:['recarga*|saldo|tiempo aire','{amount}'],goal:'ask',to:'which'},{need:['recarga*|saldo|tiempo aire'],to:'howMuch'}],
        help:['una recarga','Una recarga de…','Una recarga de {amount} pesos de {carrier.es}, por favor.','A {amount}-peso {carrier.es} top-up, please.'],
        wrong:[['Una carga de {amount} pesos, por favor.','The word is "recarga" (top-up).']]},
      howMuch:{say:[['¿De cuánto?','How much?']],you:'Say {amount} pesos.',ok:[{need:['{amount}'],goal:'ask',to:'which'}],
        help:['{amount}','De…','De {amount} pesos.','{amount} pesos.']},
      which:{say:[['¿De qué compañía?','Which company?']],you:'Say {carrier.es}.',ok:[{need:['{carrier}'],to:'num'}],
        help:['{carrier.es}','De…','De {carrier.es}.','{carrier.es}.']},
      num:{say:[['¿A qué número?','To what number?']],
        you:'Give your number, in pairs: {phone.es}.',ok:[{need:['{phone}'],to:'roll'}],
        help:['{phone.es}','{phone.es}','{phone.es}','{phone.es}']},
      roll:{rand:[[.5,'confWrong'],[1,'confOk']]},
      confOk:{say:[['A ver, le repito: {phone.es}. ¿Correcto?',"Let me repeat it: {phone.es}. Correct?"]],
        you:"Listen carefully. If it's right, say yes.",ok:[{need:['si|correcto|exacto|asi es|eso'],to:'pay'}],
        help:['correcto','Sí…','Sí, correcto.',"Yes, that's right."],
        wrong:[['No, es otro número.',"Listen again: it was right."]]},
      confWrong:{say:[['A ver, le repito: {phone.bad}. ¿Correcto?',"Let me repeat it: {phone.bad}. Correct?"]],
        you:"Listen carefully. If it's right, say yes. If not, correct it.",
        ok:[{need:['{phone}'],to:'fixed'},{need:['si|correcto|exacto|asi es|eso'],to:'oops',trap:true}],
        help:['no','No, es…','No, es {phone.es}.','No, it\'s {phone.es}.'],
        wrong:[['Sí, correcto.','Listen again: the last pair was wrong.']]},
      fixed:{say:[['Ah, perdón. {phone.es}. Ya quedó.','Oh, sorry. {phone.es}. All done.']],to:'pay'},
      oops:{say:[['Listo, ya quedó la recarga... Ay, ¿no era su número? Uy, ya no se puede cancelar.','Done, the top-up went through... Oh, it wasn\'t your number? Oh no, it can\'t be canceled now.']],end:true,fail:true},
      pay:{goal:'number',say:[['Son {amount} pesos. ¿Algo más?',"It's {amount} pesos. Anything else?"]],
        you:'Also ask for {extra.en}.',ok:[{need:['{extra}'],goal:'extra',to:'total'}],
        help:['{extra.w}','Y…','Y {extra.es}, por favor.','And {extra.en}, please.']},
      total:{say:[['Le cobro {total} en total. ¿Quiere redondear?',"That's {total} in total. Would you like to round up (to donate)?"]],
        you:'Say no thanks, or yes if you like.',ok:[{need:['no gracias|si|claro|no|esta bien|ok'],to:'ticket'}],
        help:['no, gracias','No…','No, gracias.','No, thank you.']},
      ticket:{say:[['Aquí está su ticket. Guárdelo por si no le llega la recarga.',"Here's your receipt. Keep it in case the top-up doesn't arrive."]],
        you:'Thank them and say goodbye.',ok:[{need:[BYE],to:'bye'}],
        help:['gracias','Gracias…','Gracias, hasta luego.','Thanks, see you later.']},
      bye:{say:[['Que tenga buena tarde.','Have a good afternoon.']],end:true}
    },
    learn:['una recarga de cien pesos = a hundred-peso top-up','¿De qué compañía? = Which company?','¿A qué número? = To what number?','¿Correcto? = Correct?','¿Quiere redondear? = Would you like to round up? (to donate)','el ticket = the receipt','Guárdelo. = Keep it.']
  });
  /* phone numbers: an area code and four pairs, said in pairs as people do in Mexico */
  S[S.length-1].vars.phone=(v,r)=>{
    const pr=()=>10+Math.floor(r()*90);const pairs=[pk([33,55,81,44,998],r),pr(),pr(),pr(),pr()];
    let last=pairs[4],bad=last;while(bad===last||Math.abs(bad-last)<3)bad=10+Math.floor(r()*90);
    const show=a=>a.join(' ');
    return{es:show(pairs),en:show(pairs),k:NUM.words(last),bad:show(pairs.slice(0,4).concat(bad)),n:last};
  };

  /* ================= 11. Plumber ================= */
  S.push({id:'plomero',title:'Calling the plumber',es:'Llamar al plomero',icon:'🔧',uses:['u12','u8','u7'],
    blurb:'Explain the problem, give your address, set a time',
    intro:'Something is wrong with the plumbing at home. You call a plumber a neighbor recommended.',
    goals:{prob:'Explain the problem',addr:'Give your address',time:'Set a time that works',cost:'Ask what the visit costs'},
    cast:{role:'plumber',icon:'🔧',names:['Don Rogelio','Don Chava','Don Julio','Don Efraín']},
    vars:{
      prob:[V('hay una fuga en la cocina',"there's a leak in the kitchen",'fuga|gotea',{w:'fuga'}),V('el baño no funciona',"the toilet isn't working",'bano|escusado|inodoro|taza',{w:'baño'}),V('no hay agua caliente',"there's no hot water",'agua caliente|calentador|boiler',{w:'agua caliente'}),V('el lavabo está tapado','the sink is clogged','tapad*',{w:'tapado'})],
      addr:[V('Calle Hidalgo 24','24 Hidalgo Street','hidalgo'),V('Calle Morelos 115','115 Morelos Street','morelos'),V('Avenida Juárez 8','8 Juárez Avenue','juarez')],
      color:[V('amarilla','yellow','amarill*'),V('blanca','white','blanca'),V('verde','green','verde'),V('rosa','pink','rosa|rosita')],
      day:[V('el lunes','Monday'),V('el jueves','Thursday'),V('el viernes','Friday')],
      alt:[V('mañana','tomorrow','manana',{hr:'diez',hrEn:'ten'}),V('el sábado','Saturday','sabado',{hr:'once',hrEn:'eleven'}),V('hoy en la tarde','this afternoon','hoy',{hr:'cinco',hrEn:'five'})],
      visit:(v,r)=>money(pk([200,250,300,350],r))
    },
    nodes:{
      start:{say:[['¿Bueno?','Hello?']],
        you:'Greet him and say you need a plumber.',ok:[{need:['plomero|ayuda|necesito|problema'],to:'s2'}],
        help:['plomero','Buenas tardes, necesito un…','Buenas tardes, necesito un plomero.','Good afternoon, I need a plumber.']},
      s2:{say:[['Sí, a sus órdenes. ¿Qué problema tiene?',"Yes, at your service. What's the problem?"]],
        you:'Explain: {prob.en}.',ok:[{need:['{prob}'],goal:'prob',to:'s3'}],
        help:['{prob.w}','En mi casa…','En mi casa {prob.es}.','At my house {prob.en}.']},
      s3:{say:[['Ah, eso sí se arregla. ¿Dónde vive?','Ah, that can be fixed. Where do you live?']],
        you:'Give your address: {addr.es}.',ok:[{need:['{addr}'],to:'s4'}],
        help:['vivo en','Vivo en…','Vivo en {addr.es}.','I live at {addr.en}.']},
      s4:{say:[['¿Y cómo es la casa?','And what does the house look like?']],
        you:"Say it's the {color.en} house with the black gate.",ok:[{need:['{color}'],goal:'addr',to:'s5'}],
        help:['{color.es}','Es la casa…','Es la casa {color.es} con el portón negro.',"It's the {color.en} house with the black gate."]},
      s5:{say:[['Muy bien. Puedo ir {day.es}. ¿Le queda bien?','Very good. I can come {day.en}. Does that work for you?']],
        you:"That's too late. Ask if he can come {alt.en}.",ok:[{need:['{alt}'],to:'roll'}],
        help:['{alt.es}','¿No puede…?','¿No puede venir {alt.es}?',"Can't you come {alt.en}?"],
        wrong:[['Sí, {day.es} está bien.',"You wanted something sooner than {day.en}."]]},
      roll:{rand:[[.5,'altOk'],[1,'altNo']]},
      altOk:{say:[['Sí, {alt.es} sí puedo. Como a las {alt.hr}.','Yes, {alt.en} I can. Around {alt.hrEn}.']],goal:'time',to:'cost'},
      altNo:{say:[['Híjole, {alt.es} no puedo. Pero si es urgente, paso hoy en la noche.',"Oh boy, {alt.en} I can't. But if it's urgent, I'll come by tonight."]],
        you:'Say yes, tonight is great.',ok:[{need:[YES+'|en la noche|hoy'],goal:'time',to:'cost'}],
        help:['perfecto','Sí, perfecto…','Sí, perfecto, en la noche.','Yes, great, tonight.']},
      cost:{you:'Ask how much he charges to come and look.',ok:[{need:[PRICE],goal:'cost',to:'costA'}],
        help:['cuánto','¿Cuánto cobra…?','¿Cuánto cobra por la visita?','How much do you charge for the visit?']},
      costA:{say:[['La visita son {visit} pesos, y ya allá le digo cuánto sale el arreglo.',"The visit is {visit} pesos, and once I'm there I'll tell you how much the repair costs."]],
        you:'Say OK, see you then.',ok:[{need:[YES+'|nos vemos|lo espero|gracias'],to:'bye'}],
        help:['lo espero','Está bien…','Está bien, lo espero. Gracias.',"OK, I'll expect you. Thanks."]},
      bye:{say:[['Sale pues, ahí nos vemos. Hasta luego.','Alright then, see you there. Bye.']],end:true}
    },
    learn:['¿Bueno? = Hello? (answering the phone)','a sus órdenes = at your service','una fuga = a leak','Está tapado. = It\'s clogged.','el portón = the gate','¿Le queda bien? = Does that work for you?','¿Cuánto cobra por la visita? = How much do you charge for the visit?']
  });

  /* ================= 12. Bank ================= */
  S.push({id:'banco',title:'Changing dollars at the bank',es:'En el banco',icon:'🏦',uses:['u15','u10','u3'],
    blurb:'Change money, understand the rate, ask for small bills',
    intro:"You're at the bank to change some dollars. Your number is called.",
    goals:{ask:'Change {usd} dollars',rate:'Understand the exchange rate',bills:'Ask for small bills',atm:'Find the ATM'},
    cast:{role:'teller',icon:'🏦',names:['Mónica','Ricardo','Alejandra','Óscar']},
    vars:{
      usd:(v,r)=>money(pk([100,200,300,500],r)),
      rate:(v,r)=>{const w=pk([17,18,19],r),c=pk([10,20,35,50,80],r);return{es:w+'.'+c,en:w+'.'+c,k:NUM.words(w),w,c}},
      pesos:v=>money(Math.floor(v.usd.n*(v.rate.w+v.rate.c/100))),
      where:[V('a la entrada','at the entrance'),V('al fondo, a la derecha','at the back, on the right'),V('afuera, junto a la puerta','outside, next to the door')]
    },
    nodes:{
      start:{say:[['Buenos días. ¿En qué le puedo servir?','Good morning. How can I help you?']],
        you:'Say you want to change {usd} dollars.',ok:[{need:['cambiar|cambio','dolar*'],goal:'ask',to:'id'}],
        help:['cambiar','Quiero cambiar…','Quiero cambiar {usd} dólares, por favor.','I want to change {usd} dollars, please.']},
      id:{say:[['Claro. ¿Me permite su pasaporte, por favor?','Of course. May I have your passport, please?']],
        you:'Hand it over: "Here you go."',ok:[{need:['aqui|tenga|claro|si'],to:'roll'}],
        help:['aquí tiene','Sí, aquí…','Sí, aquí tiene.','Yes, here you go.']},
      roll:{rand:[[.4,'slow'],[1,'rate']]},
      slow:{say:[['Permítame tantito, el sistema está un poco lento.','Give me a moment, the system is a bit slow.']],
        you:'Say no problem.',ok:[{need:['no hay problema|no se preocupe|claro|esta bien|si|sale|ok|no pasa nada'],to:'rate'}],
        help:['no hay problema','No hay…','No hay problema.','No problem.']},
      rate:{say:[['El tipo de cambio hoy está a {rate} pesos por dólar.','The exchange rate today is {rate} pesos per dollar.']],
        you:'Check you understood: repeat the rate (the whole pesos are enough).',ok:[{need:['{rate}'],goal:'rate',to:'rateOk'}],
        help:['pesos por dólar','¿A…?','¿A {rate}?','At {rate}?'],
        miss:[['Le repito: a {rate} pesos por dólar.',"I'll repeat: {rate} pesos per dollar."],['A {rate}, ¿sí?','{rate}, OK?']]},
      rateOk:{say:[['Así es. Entonces le tocan {pesos} pesos.',"That's right. So you get {pesos} pesos."]],
        you:'Ask for small bills, please.',ok:[{need:['chic*|sueltos|feria|cien|cincuenta|doscientos|pequen*|baja*|menud*'],goal:'bills',to:'bills'}],
        help:['billetes chicos','¿Me lo puede dar en…?','¿Me lo puede dar en billetes chicos?','Can you give it to me in small bills?']},
      bills:{say:[['Claro. Se lo doy en billetes de doscientos y de cien. ¿Algo más?',"Sure. I'll give it to you in two-hundreds and hundreds. Anything else?"]],
        you:'Ask where there is an ATM.',ok:[{need:['cajero','donde|hay'],goal:'atm',to:'atm'}],
        help:['cajero','¿Dónde hay un…?','¿Dónde hay un cajero?','Where is there an ATM?']},
      atm:{say:[['Hay un cajero {where.es}.','There\'s an ATM {where.en}.']],
        you:'Thank them and say goodbye.',ok:[{need:[BYE],to:'bye'}],
        help:['gracias','Muchas gracias…','Muchas gracias, que tenga buen día.','Thank you very much, have a good day.']},
      bye:{say:[['A usted. ¡Que tenga buen día!','Thank you. Have a good day!']],end:true}
    },
    learn:['Quiero cambiar dólares. = I want to change dollars.','¿Me permite su pasaporte? = May I have your passport?','el tipo de cambio = the exchange rate','Permítame tantito. = Give me a moment.','los billetes chicos = small bills','la feria = small change (slang)','¿Dónde hay un cajero? = Where is there an ATM?']
  });

  return S;
})();

/* Scene phrases join the word list, so they come back in daily reviews. Items already in the course are reused. */
(()=>{
  for(const sc of SCENES)sc.learn.forEach((l,i)=>{
    const[es,en]=l.split(' = ');const k=CO.key(es);
    if(CO.ITEMS.has(k))return;
    const first=k.split(' ')[0],art=['el','la','los','las'].includes(first)&&k.split(' ').length===2?first:'';
    const kind=/[?¿!¡]|\.\.\./.test(es)||k.split(' ').length>(art?2:1)?'phrase':art?'noun':'word';
    CO.ITEMS.set(k,{k,es,alts:[],en,note:'',art,kind,lesson:'scene-'+sc.id,unit:'scenes',ord:i,scene:sc.id});
  });
})();
if(typeof module!=='undefined')module.exports=SCENES;
