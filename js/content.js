/* The course: Mexican Spanish for a beginner who wants to live in Mexico.
   Each lesson has words or phrases (one per line) and example sentences.
   Word lines:      spanish | other accepted spanish = english # note
   Sentence lines:  spanish = english | other accepted english
   In a Spanish sentence, (words) are optional and {a|b} are alternatives; the first choice is shown. */
const COURSE_SRC=[
{id:'u1',title:'Greetings',es:'Saludos',icon:'👋',lessons:[
{id:'u1l1',title:'Hello and goodbye',
tip:`Spanish greetings change with the time of day: <b>buenos días</b> until about noon, <b>buenas tardes</b> until dark, <b>buenas noches</b> after dark (it means both "good evening" and "good night"). In Mexico people greet everyone when they walk into a small shop or a waiting room.`,
words:`hola = hello
buenos días = good morning
buenas tardes = good afternoon
buenas noches = good evening # Also used for "good night".
adiós = goodbye
hasta luego = see you later
hasta mañana = see you tomorrow
nos vemos = see you # Very common in Mexico.`,
sents:`Hola, buenos días. = Hello, good morning.
Buenas noches, hasta mañana. = Good night, see you tomorrow.
Adiós, nos vemos. = Goodbye, see you.
Buenas tardes, señora. = Good afternoon, ma'am.`},
{id:'u1l2',title:'Polite words',
tip:`Mexicans are very polite. Add <b>por favor</b> to requests and <b>gracias</b> after. Say <b>con permiso</b> when you pass in front of someone or leave the table, and <b>disculpe</b> to get someone's attention.`,
words:`por favor = please
gracias = thank you
muchas gracias = thank you very much
de nada = you're welcome
perdón = sorry # Also "excuse me" when you bump into someone.
con permiso = excuse me # When passing by someone or leaving.
disculpe = excuse me # To get someone's attention politely.
sí = yes
no = no`,
sents:`Sí, por favor. = Yes, please.
No, gracias. = No, thank you.
Muchas gracias, señor. = Thank you very much, sir.
Disculpe, señora. = Excuse me, ma'am.`},
{id:'u1l3',title:'How are you?',
tip:`Spanish has two ways to say "you". <b>Tú</b> is for friends, family and kids. <b>Usted</b> is polite: use it with older people, officials, doctors and anyone you don't know well. So <b>¿Cómo estás?</b> is friendly and <b>¿Cómo está usted?</b> is polite. When in doubt in Mexico, use usted.`,
words:`¿Cómo estás? = How are you? (friendly)
¿Cómo está usted? | ¿Cómo está? = How are you? (polite)
bien = well
muy bien = very well
mal = bad # Also "badly".
más o menos = so-so
¿Y tú? = And you? (friendly)
¿Y usted? = And you? (polite)
¿Qué tal? = How's it going?`,
sents:`Muy bien, gracias. ¿Y tú? = Very well, thanks. And you?
Hola, ¿cómo estás? = Hello, how are you? | Hi, how are you?
Buenos días, ¿cómo está usted? = Good morning, how are you?
Más o menos, gracias. = So-so, thanks.`},
{id:'u1l4',title:'Names',
tip:`<b>Me llamo</b> literally means "I call myself". A man says <b>encantado</b> and a woman says <b>encantada</b>: many Spanish words end in <b>-o</b> for males and <b>-a</b> for females.`,
words:`¿Cómo te llamas? = What's your name? (friendly)
¿Cómo se llama usted? | ¿Cómo se llama? = What's your name? (polite)
me llamo = my name is
mucho gusto = nice to meet you
igualmente = likewise
encantado = pleased to meet you (said by a man)
encantada = pleased to meet you (said by a woman)
el nombre = the name`,
sents:`Me llamo Ana. = My name is Ana.
Hola, me llamo Luis. Mucho gusto. = Hello, my name is Luis. Nice to meet you. | Hi, my name is Luis. Nice to meet you.
Mucho gusto. Igualmente. = Nice to meet you. Likewise.
¿Cómo se llama usted? = What's your name?`}
]},
{id:'u2',title:'People',es:'Personas',icon:'🧑',lessons:[
{id:'u2l1',title:'I, you, he, she',
tip:`Spanish often drops the word for "I", "you" or "we" because the verb already tells you who it is. In Latin America <b>ustedes</b> is the only word for "you all", for friends and strangers alike. (Spain also uses vosotros, but you won't need it in Mexico.)`,
words:`yo = I
tú = you (friendly)
usted = you (polite)
él = he
ella = she
nosotros = we
ellos = they (men or mixed)
ellas = they (women)
ustedes = you all`,
sents:`Yo me llamo Carlos. = My name is Carlos.
Ella se llama María. = Her name is María.
¿Y usted? = And you?
Nosotros, bien. = We're fine. | We are fine.`},
{id:'u2l2',title:'To be: ser',
tip:`<b>Ser</b> means "to be" for who or what someone is: name, nationality, job, where you are from. <b>yo soy, tú eres, él/ella/usted es, nosotros somos, ellos/ustedes son</b>.`,
words:`ser = to be (who or what)
soy = I am
eres = you are (friendly)
es = he is # Also "she is", "it is" and polite "you are".
somos = we are
son = they are # Also "you all are".
¿De dónde eres? = Where are you from? (friendly)
¿De dónde es usted? = Where are you from? (polite)
soy de = I'm from`,
sents:`(Yo) soy de Texas. = I'm from Texas. | I am from Texas.
¿De dónde es usted? = Where are you from?
Ella es de Guadalajara. = She is from Guadalajara. | She's from Guadalajara.
(Nosotros) somos de Estados Unidos. = We are from the United States. | We're from the United States.`},
{id:'u2l3',title:'Countries',
tip:`Nationalities are not capitalized in Spanish: <b>mexicano</b>, <b>estadounidense</b>. Words ending in <b>-e</b> like <b>estadounidense</b> and <b>canadiense</b> are the same for men and women.`,
words:`México = Mexico
Estados Unidos = the United States
mexicano = Mexican (man)
mexicana = Mexican (woman)
estadounidense = American # From the United States. Same for men and women.
canadiense = Canadian
la ciudad = the city
el país = the country
el pueblo = the town`,
sents:`Soy estadounidense. = I'm American. | I am American.
Ella es mexicana. = She is Mexican. | She's Mexican.
Él es de un pueblo. = He is from a town. | He's from a town.
México es un país bonito. = Mexico is a pretty country. | Mexico is a beautiful country.`},
{id:'u2l4',title:'Men, women, neighbors',
tip:`Every noun is masculine or feminine. <b>el</b> and <b>un</b> go with masculine nouns, <b>la</b> and <b>una</b> with feminine ones. Most words ending in <b>-o</b> are masculine and most ending in <b>-a</b> are feminine. Learn each noun with its <b>el</b> or <b>la</b>.`,
words:`el hombre = the man
la mujer = the woman
el niño = the boy # Also "child".
la niña = the girl
el amigo = the friend (male)
la amiga = the friend (female)
el vecino = the neighbor (male)
la vecina = the neighbor (female)
el señor = the gentleman # Also "Mr." and "sir".
la señora = the lady # Also "Mrs." and "ma'am".`,
sents:`Él es mi vecino. = He is my neighbor. | He's my neighbor.
La señora es de Oaxaca. = The lady is from Oaxaca.
Ana es una amiga. = Ana is a friend.
El niño se llama Jorge. = The boy's name is Jorge.`}
]},
{id:'u3',title:'Numbers',es:'Números',icon:'🔢',lessons:[
{id:'u3l1',title:'0 to 10',
tip:`Practise numbers out loud: you will hear them every day in Mexico for prices, addresses and phone numbers. <b>Uno</b> becomes <b>un</b> before a masculine noun: <b>un peso</b>.`,
words:`cero = zero (0)
uno = one (1)
dos = two (2)
tres = three (3)
cuatro = four (4)
cinco = five (5)
seis = six (6)
siete = seven (7)
ocho = eight (8)
nueve = nine (9)
diez = ten (10)`,
sents:`Tres tacos, por favor. = Three tacos, please.
Dos cafés, por favor. = Two coffees, please.
Son diez pesos. = It's ten pesos. | That's ten pesos.`},
{id:'u3l2',title:'11 to 20',
tip:`11 to 15 have their own names. 16 to 19 are "ten and six" written as one word: <b>dieciséis</b>, <b>diecisiete</b>. Watch the accent on <b>dieciséis</b>.`,
words:`once = eleven (11)
doce = twelve (12)
trece = thirteen (13)
catorce = fourteen (14)
quince = fifteen (15)
dieciséis = sixteen (16)
diecisiete = seventeen (17)
dieciocho = eighteen (18)
diecinueve = nineteen (19)
veinte = twenty (20)`,
sents:`Son quince pesos. = It's fifteen pesos. | That's fifteen pesos.
Doce tortillas, por favor. = Twelve tortillas, please.`},
{id:'u3l3',title:'Age and phone numbers',
tip:`Spanish uses "to have" for age: <b>Tengo sesenta años</b> is literally "I have sixty years". Mexicans usually read phone numbers in pairs: 33 12 45 67 is <b>treinta y tres, doce, cuarenta y cinco, sesenta y siete</b>.`,
words:`tengo = I have
tienes = you have (friendly)
tiene = he has # Also "she has" and polite "you have".
el año = the year
¿Cuántos años tienes? = How old are you? (friendly)
¿Cuántos años tiene? = How old are you? (polite)
el número = the number
el teléfono = the telephone
el celular = the cell phone # Mexico says celular, not móvil.`,
sents:`Tengo veinte años. = I am twenty years old. | I'm twenty years old. | I am twenty. | I'm twenty.
¿Cuál es su número de teléfono? = What is your phone number? | What's your phone number?
Tengo un celular. = I have a cell phone.
Él tiene diez años. = He is ten years old. | He's ten years old. | He is ten. | He's ten.`},
{id:'u3l4',title:'21 to 100',
tip:`21 to 29 are one word: <b>veintiuno, veintidós</b>... From 31 on, use <b>y</b>: <b>treinta y uno</b>, <b>cuarenta y cinco</b>, <b>noventa y nueve</b>. 100 is <b>cien</b>.`,
words:`veintiuno = twenty-one (21)
veintidós = twenty-two (22)
treinta = thirty (30)
cuarenta = forty (40)
cincuenta = fifty (50)
sesenta = sixty (60)
setenta = seventy (70)
ochenta = eighty (80)
noventa = ninety (90)
cien = one hundred (100)`,
sents:`Tengo sesenta y cinco años. = I am sixty-five years old. | I'm sixty-five years old. | I am sixty-five. | I'm sixty-five.
Son cincuenta pesos. = It's fifty pesos. | That's fifty pesos.
Mi amiga tiene setenta años. = My friend is seventy years old. | My friend is seventy.`}
]},
{id:'u4',title:'Food and drink',es:'Comida y bebida',icon:'🌮',lessons:[
{id:'u4l1',title:'Drinks',
tip:`<b>Agua</b> is feminine but takes <b>el</b> (el agua fría) because it starts with a stressed "a" sound. In Mexico juice is <b>jugo</b> and a soft drink is a <b>refresco</b>. <b>Agua fresca</b> is a fruit drink you'll see everywhere.`,
words:`el agua = the water
el café = the coffee
la leche = the milk
el jugo = the juice
el refresco = the soda
la cerveza = the beer
el té = the tea
el vino = the wine
el agua fresca = fruit water # A drink of fruit blended with water and sugar.`,
sents:`Un café, por favor. = A coffee, please. | One coffee, please.
Una cerveza, por favor. = A beer, please. | One beer, please.
Agua, por favor. = Water, please.
Un jugo de naranja, por favor. = An orange juice, please. | One orange juice, please.`},
{id:'u4l2',title:'Food',
tip:`A <b>tortilla</b> in Mexico is the flat corn or flour bread, not the Spanish omelette. <b>Comida</b> means "food" and also the main meal of the day, eaten around 2 to 4 pm.`,
words:`la comida = the food # Also the main afternoon meal.
el pan = the bread
el huevo = the egg
el pollo = the chicken
la carne = the meat # Usually beef.
el pescado = the fish (food)
el arroz = the rice
los frijoles = the beans
la tortilla = the tortilla
el queso = the cheese`,
sents:`Quiero pollo con arroz. = I want chicken with rice.
Los frijoles son ricos. = The beans are delicious. | The beans are tasty.
Tortillas de maíz, por favor. = Corn tortillas, please.
La comida es muy rica. = The food is very good. | The food is delicious. | The food is very tasty.`},
{id:'u4l3',title:'Ordering',
tip:`<b>Quiero</b> (I want) is fine, but <b>quisiera</b> (I would like) or <b>¿Me trae...?</b> (Would you bring me...?) sounds softer. In Mexico the waiter won't bring the check until you ask: <b>La cuenta, por favor</b>.`,
words:`quiero = I want
quisiera = I would like
¿Me trae...? = Could you bring me...?
la cuenta = the check # Also "the bill" and "the account".
la mesa = the table
el menú = the menu
para llevar = to go
para comer aquí = for here
la propina = the tip`,
sents:`La cuenta, por favor. = The check, please. | The bill, please.
Quisiera un café, por favor. = I would like a coffee, please. | I'd like a coffee, please.
¿Me trae el menú, por favor? = Could you bring me the menu, please? | Can you bring me the menu, please?
Dos tacos para llevar. = Two tacos to go.
Una mesa para dos, por favor. = A table for two, please.`},
{id:'u4l4',title:'Fruit, vegetables, flavor',
tip:`Mexico has its own food words: <b>jitomate</b> is the red tomato (a <b>tomate</b> is often the green tomatillo), and a banana is a <b>plátano</b>. Ask <b>¿Pica?</b> (Is it spicy?) before you bite.`,
words:`la fruta = the fruit
la manzana = the apple
el plátano = the banana
el aguacate = the avocado
el jitomate = the tomato # In Mexico. Tomate often means the green tomatillo.
la cebolla = the onion
picante = spicy
rico = delicious # Also "rich". Used for food all the time.
con = with
sin = without`,
sents:`Sin cebolla, por favor. = Without onion, please. | No onion, please.
¿Es picante? = Is it spicy?
Quiero tacos con aguacate. = I want tacos with avocado.
La fruta es muy rica. = The fruit is very good. | The fruit is delicious.`}
]},
{id:'u5',title:'How and where',es:'Estar',icon:'📍',lessons:[
{id:'u5l1',title:'To be: estar',
tip:`<b>Estar</b> is the other "to be". Use it for how you feel and where things are: <b>yo estoy, tú estás, él/ella/usted está, nosotros estamos, ellos/ustedes están</b>. You already know it from <b>¿Cómo estás?</b>`,
words:`estar = to be (how or where)
estoy = I am
estás = you are (friendly)
está = he is # Also "she is", "it is" and polite "you are".
estamos = we are
están = they are # Also "you all are".
cansado = tired
ocupado = busy
contento = happy`,
sents:`Estoy muy cansado. = I am very tired. | I'm very tired.
¿Está ocupado? = Are you busy?
Estamos contentos. = We are happy. | We're happy.
Ella está bien. = She is fine. | She's fine. | She is well.`},
{id:'u5l2',title:'Feelings',
tip:`Describing words change their ending to match the person: <b>cansado</b> for a man, <b>cansada</b> for a woman, <b>cansados</b> for a group. For hunger and thirst Spanish uses "have": <b>tengo hambre</b> (I'm hungry), <b>tengo sed</b> (I'm thirsty).`,
words:`triste = sad
enfermo = sick
nervioso = nervous
aburrido = bored
enojado = angry # The usual word in Mexico.
listo = ready
tengo hambre = I'm hungry
tengo sed = I'm thirsty
tengo frío = I'm cold
tengo calor = I'm hot`,
sents:`Estoy enfermo. = I am sick. | I'm sick. | I am ill.
Tengo mucha hambre. = I am very hungry. | I'm very hungry.
¿Estás listo? = Are you ready?
Ella está triste. = She is sad. | She's sad.`},
{id:'u5l3',title:'Where is it?',
tip:`Use <b>estar</b> for location: <b>¿Dónde está el baño?</b> Mexicans often point with their lips or chin, and <b>ahí</b> (there) is heard much more than <b>allí</b>.`,
words:`¿Dónde está...? = Where is...?
el baño = the bathroom
aquí = here
ahí | allí = there
cerca = near
lejos = far
a la derecha = to the right
a la izquierda = to the left
derecho = straight ahead`,
sents:`¿Dónde está el baño? = Where is the bathroom? | Where's the bathroom?
El baño está a la derecha. = The bathroom is to the right. | The bathroom is on the right.
Está muy cerca. = It is very close. | It's very close. | It's very near.
¿Está lejos? = Is it far?`},
{id:'u5l4',title:'Ser or estar?',
tip:`<b>Ser</b> is for what something <i>is</i>: <b>Es alto</b> (he is tall). <b>Estar</b> is for how or where it is right now: <b>Está cansado</b> (he is tired), <b>Está aquí</b> (it's here). A trick: how you feel and where you are always use estar.`,
words:`alto = tall
bajo = short
simpático = nice # For a friendly person.
grande = big
chico = small # Pequeño also means small.
nuevo = new
viejo = old
bonito = pretty`,
sents:`Mi casa es grande. = My house is big.
El hotel es nuevo. = The hotel is new.
Mi vecina es muy simpática. = My neighbor is very nice.
La casa está cerca. = The house is close. | The house is near.`}
]},
{id:'u6',title:'Family',es:'La familia',icon:'👪',lessons:[
{id:'u6l1',title:'Parents and siblings',
tip:`The masculine plural covers mixed groups: <b>los padres</b> is "the parents" (mother and father) and <b>los hermanos</b> can mean "brothers and sisters". In Mexico <b>mamá</b> and <b>papá</b> are used by adults too.`,
words:`la familia = the family
el papá = the dad
la mamá = the mom
el padre = the father
la madre = the mother
los padres = the parents
el hermano = the brother
la hermana = the sister
los hermanos = the siblings # Also "the brothers".`,
sents:`Mi familia es grande. = My family is big. | My family is large.
Mi hermana es de Texas. = My sister is from Texas.
Mis padres están bien. = My parents are fine. | My parents are well.`},
{id:'u6l2',title:'Spouse, children, grandchildren',
tip:`<b>Esposo</b> and <b>esposa</b> are husband and wife. <b>Hijos</b> means "children" (sons and daughters) and <b>nietos</b> "grandchildren".`,
words:`el esposo = the husband
la esposa = the wife
el hijo = the son
la hija = the daughter
los hijos = the children # Your own sons and daughters.
el nieto = the grandson
la nieta = the granddaughter
los nietos = the grandchildren
los abuelos = the grandparents`,
sents:`Mi esposa se llama Linda. = My wife's name is Linda. | My wife is called Linda.
Tengo dos hijos. = I have two children. | I have two kids.
Tenemos cuatro nietos. = We have four grandchildren.`},
{id:'u6l3',title:'To have: tener',
tip:`<b>tener</b> (to have): <b>tengo, tienes, tiene, tenemos, tienen</b>. "My" is <b>mi</b> (mis for more than one), "your" is <b>tu</b> (friendly), and <b>su</b> is his, her, their or polite "your".`,
words:`tener = to have
tenemos = we have
tienen = they have # Also "you all have".
mi = my
mis = my (more than one)
tu = your (friendly)
su = his # Also her, their and polite "your".
nuestro = our`,
sents:`Tenemos una casa en México. = We have a house in Mexico.
¿Tiene hijos? = Do you have children? | Do you have kids?
Mis hijos tienen un perro. = My children have a dog. | My kids have a dog.
Nuestra casa es pequeña. = Our house is small.`},
{id:'u6l4',title:'Married, retired, pets',
tip:`Being retired is <b>jubilado</b> (jubilada for a woman). You'll hear both <b>Soy jubilado</b> and <b>Estoy jubilado</b>. For married people Mexicans say <b>Soy casado</b> or <b>Estoy casado</b>, both are fine.`,
words:`casado = married
soltero = single
jubilado = retired (man)
jubilada = retired (woman)
mayor = older
menor = younger
el perro = the dog
el gato = the cat`,
sents:`Estoy jubilado. = I am retired. | I'm retired.
Soy casado. = I am married. | I'm married.
Mi hermano mayor vive en Texas. = My older brother lives in Texas.
Tenemos un perro y un gato. = We have a dog and a cat.`}
]},
{id:'u7',title:'Around town',es:'La ciudad',icon:'🏘️',lessons:[
{id:'u7l1',title:'Places in town',
tip:`Many towns have a <b>tianguis</b>, a street market on a set day of the week, as well as the permanent <b>mercado</b>. The main square is the <b>plaza</b> or <b>zócalo</b>.`,
words:`la calle = the street
la tienda = the store
el mercado = the market
el tianguis = the street market # A weekly open-air market in Mexico.
el banco = the bank
la farmacia = the pharmacy
el supermercado = the supermarket
la iglesia = the church
el parque = the park
la plaza = the town square`,
sents:`El mercado está cerca. = The market is close. | The market is near. | The market is nearby.
¿Dónde está la farmacia? = Where is the pharmacy? | Where's the pharmacy?
La iglesia está en la plaza. = The church is in the square. | The church is on the square.
El banco está en esta calle. = The bank is on this street.`},
{id:'u7l2',title:'To go: ir',
tip:`<b>ir</b> (to go): <b>voy, vas, va, vamos, van</b>. "To" is <b>a</b>, and <b>a + el</b> always joins into <b>al</b>: <b>Voy al mercado</b>, but <b>Voy a la tienda</b>.`,
words:`ir = to go
voy = I go # Also "I'm going".
vas = you go (friendly)
va = he goes # Also "she goes" and polite "you go".
vamos = we go # Also "let's go".
van = they go # Also "you all go".
al = to the # a + el
¿Adónde vas? = Where are you going?`,
sents:`Voy al mercado. = I am going to the market. | I'm going to the market. | I go to the market.
Vamos a la playa. = We are going to the beach. | We're going to the beach. | Let's go to the beach.
¿Adónde va usted? = Where are you going?
Ella va a la farmacia. = She is going to the pharmacy. | She's going to the pharmacy. | She goes to the pharmacy.`},
{id:'u7l3',title:'Directions',
tip:`Mexicans give directions in blocks: <b>a dos cuadras</b> is "two blocks away". <b>Dé vuelta</b> means "turn" (polite) and <b>siga derecho</b> "keep going straight".`,
words:`la esquina = the corner
la cuadra = the block # A city block.
a dos cuadras = two blocks away
enfrente de = across from
al lado de = next to
entre = between
siga derecho = keep going straight (polite)
dé vuelta = turn (polite)`,
sents:`Está a dos cuadras. = It is two blocks away. | It's two blocks away.
Dé vuelta a la izquierda en la esquina. = Turn left at the corner.
El banco está al lado de la farmacia. = The bank is next to the pharmacy.
Siga derecho tres cuadras. = Keep going straight three blocks. | Go straight three blocks.`},
{id:'u7l4',title:'Going to do something',
tip:`<b>ir a</b> + a verb is the easy way to talk about the future: <b>Voy a comer</b> (I'm going to eat), <b>Vamos a ver</b> (We'll see). You can talk about plans with just this.`,
words:`voy a = I'm going to
vamos a ver = we'll see
¿Qué vas a hacer? = What are you going to do? (friendly)
¿Qué va a hacer? = What are you going to do? (polite)
hacer = to do # Also "to make".
comer = to eat
ver = to see
comprar = to buy`,
sents:`Voy a comer. = I am going to eat. | I'm going to eat.
Vamos a comprar fruta. = We are going to buy fruit. | We're going to buy fruit. | Let's buy fruit.
¿Qué vas a hacer mañana? = What are you going to do tomorrow?
Voy a ver a mi amigo. = I am going to see my friend. | I'm going to see my friend.`}
]},
{id:'u8',title:'Days and time',es:'Días y horas',icon:'🗓️',lessons:[
{id:'u8l1',title:'Days of the week',
tip:`Days aren't capitalized in Spanish. "On Monday" is <b>el lunes</b>, and "on Mondays" is <b>los lunes</b>. <b>Mañana</b> means "tomorrow", and <b>la mañana</b> means "the morning".`,
words:`lunes = Monday
martes = Tuesday
miércoles = Wednesday
jueves = Thursday
viernes = Friday
sábado = Saturday
domingo = Sunday
hoy = today
mañana = tomorrow
ayer = yesterday`,
sents:`Hoy es lunes. = Today is Monday.
El tianguis es los martes. = The street market is on Tuesdays.
Mañana es sábado. = Tomorrow is Saturday.
Nos vemos el viernes. = See you on Friday. | See you Friday.`},
{id:'u8l2',title:'What time is it?',
tip:`<b>Es la una</b> (it's one o'clock) is singular; every other hour uses <b>son las</b>: <b>Son las tres</b>. Add <b>y media</b> (half past) or <b>y cuarto</b> (quarter past). Mexicans often say <b>¿Qué horas son?</b>`,
words:`¿Qué hora es? | ¿Qué horas son? = What time is it?
es la una = it's one o'clock
son las dos = it's two o'clock
y media = half past
y cuarto = quarter past
menos cuarto = quarter to
de la mañana = in the morning
de la tarde = in the afternoon
de la noche = at night
¿A qué hora...? = At what time...?`,
sents:`Son las tres y media. = It is half past three. | It's half past three. | It's three thirty.
Es la una y cuarto. = It is quarter past one. | It's quarter past one. | It's one fifteen.
¿A qué hora es la cita? = What time is the appointment? | At what time is the appointment?
Son las ocho de la noche. = It is eight at night. | It's eight at night. | It's eight in the evening.`},
{id:'u8l3',title:'Months 1',
tip:`Months aren't capitalized either. Dates go day first: <b>el 5 de mayo</b> is "May 5th". In Mexico, the 16th of September is Independence Day.`,
words:`enero = January
febrero = February
marzo = March
abril = April
mayo = May
junio = June
el mes = the month
la semana = the week`,
sents:`Mi cumpleaños es en marzo. = My birthday is in March.
Hoy es el cinco de mayo. = Today is the fifth of May. | Today is May fifth.
Vamos a México en enero. = We are going to Mexico in January. | We're going to Mexico in January.`},
{id:'u8l4',title:'Months 2',
tip:`<b>El fin de semana</b> is the weekend. <b>Próximo</b> means "next" and <b>pasado</b> means "last": <b>la semana próxima</b>, <b>el año pasado</b>.`,
words:`julio = July
agosto = August
septiembre = September
octubre = October
noviembre = November
diciembre = December
el fin de semana = the weekend
próximo = next
pasado = last # As in last week or last year.`,
sents:`Vamos a la playa el fin de semana. = We are going to the beach on the weekend. | We're going to the beach this weekend.
El próximo mes es diciembre. = Next month is December.
Llegamos en noviembre. = We arrive in November. | We are arriving in November.`}
]},
{id:'u9',title:'Everyday verbs',es:'Verbos',icon:'💬',lessons:[
{id:'u9l1',title:'-ar verbs',
tip:`Spanish verbs end in <b>-ar</b>, <b>-er</b> or <b>-ir</b>. To use a regular <b>-ar</b> verb, drop the -ar and add: <b>-o, -as, -a, -amos, -an</b>. <b>hablar</b> → <b>hablo, hablas, habla, hablamos, hablan</b>.`,
words:`hablar = to speak
trabajar = to work
necesitar = to need
buscar = to look for
llegar = to arrive
pagar = to pay
tomar = to take # Also "to drink".
caminar = to walk`,
sents:`Necesito un taxi. = I need a taxi.
Busco la farmacia. = I am looking for the pharmacy. | I'm looking for the pharmacy.
Pago con tarjeta. = I pay by card. | I'll pay by card. | I'm paying by card.
Caminamos al mercado. = We walk to the market.`},
{id:'u9l2',title:'Do you speak English?',
tip:`Put <b>no</b> before the verb to make it negative: <b>No hablo inglés</b>. To ask a question, just raise your voice at the end: <b>¿Habla inglés?</b>`,
words:`hablo = I speak
hablas = you speak (friendly)
habla = he speaks # Also "she speaks" and polite "you speak".
hablamos = we speak
hablan = they speak # Also "you all speak".
español = Spanish (language)
inglés = English (language)
un poco = a little
poquito = a tiny bit # Very Mexican: "un poquito".`,
sents:`¿Habla inglés? = Do you speak English?
Hablo un poco de español. = I speak a little Spanish.
No hablo mucho español. = I don't speak much Spanish. | I do not speak much Spanish.
Mi esposa habla español. = My wife speaks Spanish.`},
{id:'u9l3',title:'-er and -ir verbs',
tip:`Regular <b>-er</b> verbs: <b>-o, -es, -e, -emos, -en</b> (como, comes, come, comemos, comen). Regular <b>-ir</b> verbs are the same except <b>nosotros</b>: <b>vivimos</b>. Some verbs change their middle: <b>entender</b> → <b>entiendo</b>.`,
words:`beber = to drink
vivir = to live
escribir = to write
aprender = to learn
leer = to read
abrir = to open
entender = to understand
vivo = I live
aprendo = I learn # Also "I'm learning".`,
sents:`Vivo en Guadalajara. = I live in Guadalajara.
Aprendo español. = I am learning Spanish. | I'm learning Spanish. | I learn Spanish.
¿A qué hora abre la tienda? = What time does the store open? | At what time does the store open?
Vivimos cerca del mercado. = We live near the market.`},
{id:'u9l4',title:'When you don\'t understand',
tip:`These phrases keep a conversation going. In Mexico, <b>¿Mande?</b> is the polite way to say "Pardon?" when you didn't catch something.`,
words:`no entiendo = I don't understand
¿Mande? = Pardon? # Very Mexican and polite.
¿Puede repetir? = Can you repeat?
más despacio = more slowly
¿Cómo se dice...? = How do you say...?
¿Qué significa...? = What does ... mean?
otra vez = again
no sé = I don't know`,
sents:`Más despacio, por favor. = More slowly, please. | Slower, please.
Perdón, no entiendo. = Sorry, I don't understand.
¿Puede repetir, por favor? = Can you repeat, please? | Could you repeat, please?
¿Cómo se dice "check" en español? = How do you say "check" in Spanish?`}
]},
{id:'u10',title:'Shopping',es:'De compras',icon:'🛍️',lessons:[
{id:'u10l1',title:'How much?',
tip:`<b>¿Cuánto cuesta?</b> asks the price of one thing, <b>¿Cuánto cuestan?</b> of several, and <b>¿Cuánto es?</b> means "how much is it altogether?". Small shops and markets often want <b>efectivo</b> (cash), so carry coins and small bills.`,
words:`¿Cuánto cuesta? = How much does it cost?
¿Cuánto es? = How much is it?
caro = expensive
barato = cheap
el dinero = the money
el efectivo = the cash
la tarjeta = the card
el peso = the peso
el cambio = the change # Coins or money back. Also "exchange".`,
sents:`¿Cuánto cuesta el café? = How much does the coffee cost? | How much is the coffee?
Es muy caro. = It is very expensive. | It's very expensive.
No tengo cambio. = I don't have change. | I do not have change.
¿Aceptan tarjeta? = Do you take cards? | Do you accept cards?`},
{id:'u10l2',title:'Colors',
tip:`Colors go after the noun and match it: <b>la casa blanca</b>, <b>los zapatos negros</b>. In Mexico <b>café</b> is the usual word for brown.`,
words:`rojo = red
azul = blue
verde = green
amarillo = yellow
blanco = white
negro = black
gris = gray
café = brown # Also "coffee". Mexicans use café for brown.
rosa = pink
morado = purple`,
sents:`Mi carro es rojo. = My car is red.
La casa blanca es bonita. = The white house is pretty.
Quiero la camisa azul. = I want the blue shirt.`},
{id:'u10l3',title:'Clothes and sizes',
tip:`<b>La talla</b> is clothing size. Ask for <b>más grande</b> (bigger) or <b>más chica</b> (smaller). Shoe size is <b>el número</b>.`,
words:`la ropa = the clothes
la camisa = the shirt
los pantalones = the pants
los zapatos = the shoes
el sombrero = the hat
la talla = the size # Clothing size.
más grande = bigger
más chico = smaller`,
sents:`¿Tiene una talla más grande? = Do you have a bigger size? | Do you have a larger size?
Los zapatos son muy caros. = The shoes are very expensive.
Busco una camisa blanca. = I am looking for a white shirt. | I'm looking for a white shirt.`},
{id:'u10l4',title:'At the counter',
tip:`<b>Este</b> (this) goes with masculine words and <b>esta</b> with feminine ones. <b>Me lo llevo</b> means "I'll take it". <b>Nada más estoy viendo</b> politely means "I'm just looking".`,
words:`este = this (masculine)
esta = this (feminine)
eso = that
me lo llevo = I'll take it
nada más estoy viendo = I'm just looking
la bolsa = the bag
el recibo = the receipt
¿Algo más? = Anything else?
es todo = that's all`,
sents:`Me lo llevo. = I'll take it. | I will take it.
Es todo, gracias. = That's all, thank you. | That's all, thanks.
¿Cuánto cuesta esta bolsa? = How much does this bag cost? | How much is this bag?
Nada más estoy viendo, gracias. = I'm just looking, thanks. | I'm just looking, thank you.`},
{id:'u10l5',title:'Big numbers for prices',
tip:`<b>cien</b> is exactly 100, but 101 to 199 use <b>ciento</b>: <b>ciento cincuenta</b>. Hundreds match feminine nouns (<b>doscientas personas</b>) but pesos are masculine: <b>doscientos pesos</b>. 500 is irregular: <b>quinientos</b>. 1,000 is just <b>mil</b>.`,
words:`ciento = one hundred (in 101 to 199)
doscientos = two hundred (200)
trescientos = three hundred (300)
quinientos = five hundred (500)
setecientos = seven hundred (700)
novecientos = nine hundred (900)
mil = one thousand (1,000)
dos mil = two thousand (2,000)
un millón = one million`,
sents:`Son quinientos pesos. = It's five hundred pesos. | That's five hundred pesos.
La renta es de ocho mil pesos. = The rent is eight thousand pesos.
Cuesta ciento veinte pesos. = It costs one hundred twenty pesos. | It costs a hundred and twenty pesos.`}
]},
{id:'u11',title:'Travel',es:'Viajar',icon:'✈️',lessons:[
{id:'u11l1',title:'Getting around',
tip:`In Mexico a city bus is often called a <b>camión</b> (elsewhere that means truck). A car is a <b>carro</b> or <b>coche</b>, and a ticket is a <b>boleto</b>.`,
words:`el avión = the airplane
el aeropuerto = the airport
el autobús = the bus
el camión = the bus (Mexico) # Elsewhere it means truck.
el carro | el coche = the car
el taxi = the taxi
la estación = the station
el boleto = the ticket
el pasaporte = the passport
la maleta = the suitcase`,
sents:`Necesito un boleto a Mérida. = I need a ticket to Mérida.
¿Dónde está la estación de autobuses? = Where is the bus station? | Where's the bus station?
Vamos al aeropuerto en taxi. = We are going to the airport by taxi. | We're going to the airport by taxi.
Mi maleta es azul. = My suitcase is blue.`},
{id:'u11l2',title:'At the hotel',
tip:`Mexico says <b>reservación</b> (Spain says reserva). The Wi-Fi password is <b>la contraseña del wifi</b>, often pronounced "wee-fee".`,
words:`el hotel = the hotel
la habitación | el cuarto = the room
la reservación = the reservation
la llave = the key
la cama = the bed
el aire acondicionado = the air conditioning
la contraseña = the password
¿Tiene una habitación? = Do you have a room?`,
sents:`Tengo una reservación. = I have a reservation.
¿Cuál es la contraseña del wifi? = What is the Wi-Fi password? | What's the Wi-Fi password?
El aire acondicionado no funciona. = The air conditioning doesn't work. | The air conditioning isn't working.
Una habitación para dos, por favor. = A room for two, please.`},
{id:'u11l3',title:'Leaving and arriving',
tip:`<b>salir</b> (to leave) and <b>llegar</b> (to arrive) are the verbs on every timetable. <b>La salida</b> is both "the exit" and "the departure"; <b>la llegada</b> is "the arrival".`,
words:`¿A qué hora sale...? = What time does ... leave?
¿A qué hora llega...? = What time does ... arrive?
salir = to leave # Also "to go out".
la salida = the exit # Also "the departure".
la llegada = the arrival
el vuelo = the flight
tarde = late
temprano = early`,
sents:`¿A qué hora sale el autobús? = What time does the bus leave? | At what time does the bus leave?
El vuelo llega tarde. = The flight arrives late. | The flight is arriving late.
¿Dónde está la salida? = Where is the exit? | Where's the exit?
Llegamos temprano. = We arrive early. | We are arriving early. | We arrived early.`}
]},
{id:'u12',title:'Home',es:'La casa',icon:'🏠',lessons:[
{id:'u12l1',title:'Rooms of the house',
tip:`In Mexico an apartment is a <b>departamento</b> (or <b>depa</b>), and a bedroom is a <b>recámara</b>. The living room is <b>la sala</b>.`,
words:`la casa = the house # Also "home".
el departamento = the apartment
la recámara = the bedroom # Mexico. Also "el cuarto".
la cocina = the kitchen
la sala = the living room
el jardín = the garden # Also "the yard".
la puerta = the door
la ventana = the window
el techo = the roof # Also "the ceiling".`,
sents:`La casa tiene tres recámaras. = The house has three bedrooms.
La cocina es muy grande. = The kitchen is very big. | The kitchen is very large.
Vivo en un departamento. = I live in an apartment.
La puerta está abierta. = The door is open.`},
{id:'u12l2',title:'Renting',
tip:`Mexico uses <b>rentar</b> (to rent) and <b>la renta</b> (the rent). Electricity is usually called <b>la luz</b>, and you'll pay the CFE bill (el recibo de luz). Ask <b>¿Está incluido?</b> about what's included.`,
words:`rentar = to rent
la renta = the rent
el dueño = the owner # Also the landlord.
el contrato = the contract # Also the lease.
el depósito = the deposit
amueblado = furnished
incluido = included
la luz = the electricity # Literally "the light".
el gas = the gas`,
sents:`Quiero rentar un departamento. = I want to rent an apartment.
¿Está amueblado? = Is it furnished?
¿El agua está incluida? = Is the water included?
El dueño vive al lado. = The owner lives next door. | The landlord lives next door.`},
{id:'u12l3',title:'Something is broken',
tip:`<b>Hay</b> means both "there is" and "there are": <b>Hay una fuga</b> (There's a leak). <b>No funciona</b> (it doesn't work) and <b>está descompuesto</b> (it's broken down) are what you'll say to a repair person.`,
words:`hay = there is # Also "there are".
no funciona = it doesn't work
descompuesto = broken down # For machines. Roto is for things that are physically broken.
roto = broken
la fuga = the leak
el plomero = the plumber
el electricista = the electrician
arreglar = to fix
¿Puede arreglar...? = Can you fix...?`,
sents:`Hay una fuga en la cocina. = There is a leak in the kitchen. | There's a leak in the kitchen.
El refrigerador está descompuesto. = The refrigerator is broken. | The fridge is broken.
Necesito un plomero. = I need a plumber.
¿Puede arreglar la ventana? = Can you fix the window? | Could you fix the window?`}
]},
{id:'u13',title:'Likes and weather',es:'Gustos y clima',icon:'☀️',lessons:[
{id:'u13l1',title:'I like it',
tip:`<b>Me gusta</b> means "it pleases me". Use <b>me gusta</b> for one thing or an activity and <b>me gustan</b> for several things: <b>Me gusta el café</b>, <b>Me gustan los tacos</b>. <b>Me encanta</b> means "I love it".`,
words:`me gusta = I like (one thing)
me gustan = I like (several things)
te gusta = you like (friendly)
le gusta = he likes # Also "she likes" and polite "you like".
nos gusta = we like
no me gusta = I don't like
me encanta = I love (a thing)
me gusta mucho = I like it a lot`,
sents:`Me gusta mucho México. = I like Mexico a lot. | I really like Mexico.
Me gustan los tacos. = I like tacos. | I like the tacos.
No me gusta la cerveza. = I don't like beer. | I do not like beer.
¿Le gusta la comida mexicana? = Do you like Mexican food?`},
{id:'u13l2',title:'Free time',
tip:`After <b>me gusta</b> you can put a verb as it is: <b>Me gusta leer</b> (I like to read). <b>Jugar</b> (to play a game or sport) changes to <b>juego</b>.`,
words:`cocinar = to cook
viajar = to travel
nadar = to swim
bailar = to dance
pescar = to fish
jugar = to play # Games and sports.
la música = the music
el fútbol = the soccer
la playa = the beach
el golf = the golf`,
sents:`Me gusta leer en la playa. = I like to read on the beach. | I like reading at the beach.
Nos gusta viajar. = We like to travel. | We like traveling.
Juego golf los sábados. = I play golf on Saturdays.
A mi esposa le gusta bailar. = My wife likes to dance. | My wife likes dancing.`},
{id:'u13l3',title:'The weather',
tip:`Weather mostly uses <b>hace</b> (it makes): <b>hace calor</b> (it's hot), <b>hace frío</b> (it's cold). From June to September much of Mexico has <b>la temporada de lluvias</b>, the rainy season, with afternoon storms.`,
words:`¿Qué tiempo hace? = What's the weather like?
hace calor = it's hot
hace frío = it's cold
hace sol = it's sunny
hace viento = it's windy
llueve = it rains # Also "it's raining".
está nublado = it's cloudy
la lluvia = the rain
la temporada de lluvias = the rainy season`,
sents:`Hoy hace mucho calor. = It's very hot today. | Today it is very hot.
En diciembre hace frío en la noche. = In December it's cold at night. | In December it is cold at night.
Llueve mucho en julio. = It rains a lot in July.
Mañana va a llover. = It is going to rain tomorrow. | It's going to rain tomorrow.`}
]},
{id:'u14',title:'Health',es:'La salud',icon:'🩺',lessons:[
{id:'u14l1',title:'The body',
tip:`To say something hurts use <b>me duele</b> + the body part with <b>el</b> or <b>la</b> (not "my"): <b>Me duele la cabeza</b> (my head hurts). For several parts: <b>Me duelen los pies</b>.`,
words:`la cabeza = the head
el estómago = the stomach
la espalda = the back
la garganta = the throat
el brazo = the arm
la pierna = the leg
el pie = the foot
la mano = the hand # Feminine even though it ends in -o.
los ojos = the eyes
la muela = the back tooth # A molar. "El diente" is any tooth, often a front one.`,
sents:`Me duele la cabeza. = My head hurts. | I have a headache.
Me duele mucho la espalda. = My back hurts a lot. | My back really hurts.
Me duelen los pies. = My feet hurt.
Me duele la garganta. = My throat hurts. | I have a sore throat.`},
{id:'u14l2',title:'At the doctor',
tip:`<b>Me siento</b> means "I feel": <b>Me siento mal</b> (I feel ill). In Mexico many pharmacies have a doctor next door (<b>consultorio</b>) for quick, cheap visits.`,
words:`el médico | el doctor = the doctor (man)
la doctora = the doctor (woman)
el hospital = the hospital
la cita = the appointment # Also "the date".
la receta = the prescription # Also "the recipe".
la pastilla = the pill
la medicina = the medicine
el seguro = the insurance
me duele = it hurts me # Me duele la cabeza: my head hurts.
me siento mal = I feel sick`,
sents:`Necesito una cita con el doctor. = I need an appointment with the doctor.
Me siento mal. = I feel sick. | I feel bad. | I don't feel well.
¿Tiene seguro? = Do you have insurance?
Tome una pastilla cada ocho horas. = Take one pill every eight hours. | Take a pill every eight hours.`},
{id:'u14l3',title:'Emergencies',
tip:`The emergency number in Mexico is <b>911</b>. Learn to say your address and <b>Es una emergencia</b>. If you have an allergy, know how to say <b>Soy alérgico a...</b> (alérgica for a woman).`,
words:`¡Ayuda! = Help!
es una emergencia = it's an emergency
llame a una ambulancia = call an ambulance (polite)
la policía = the police
necesito un médico = I need a doctor
soy alérgico a = I'm allergic to (man)
soy alérgica a = I'm allergic to (woman)
la presión = the blood pressure # Also "pressure".
el dentista = the dentist`,
sents:`¡Ayuda! Es una emergencia. = Help! It's an emergency. | Help! It is an emergency.
Llame a una ambulancia, por favor. = Call an ambulance, please.
Soy alérgico a la penicilina. = I'm allergic to penicillin. | I am allergic to penicillin.
Tengo la presión alta. = I have high blood pressure.`}
]},
{id:'u15',title:'Errands',es:'Trámites',icon:'🏦',lessons:[
{id:'u15l1',title:'At the bank',
tip:`To open a bank account or sign up for utilities you'll often need an <b>identificación</b>, your residency card, and a <b>comprobante de domicilio</b> (proof of address, usually a recent electric bill).`,
words:`la cuenta de banco = the bank account
abrir una cuenta = to open an account
el cajero | el cajero automático = the ATM
sacar dinero = to take out money
depositar = to deposit
la identificación = the ID
la firma = the signature
el comprobante de domicilio = the proof of address`,
sents:`Quiero abrir una cuenta. = I want to open an account.
¿Dónde hay un cajero? = Where is there an ATM? | Where is an ATM?
Necesito sacar dinero. = I need to take out money. | I need to get money out. | I need to withdraw money.
Aquí está mi identificación. = Here is my ID. | Here's my ID.`},
{id:'u15l2',title:'Phone and internet',
tip:`Many people in Mexico use prepaid phones and buy a <b>recarga</b> (top-up) at any corner store, like an OXXO. <b>Mandar un mensaje</b> is to send a text, often by WhatsApp.`,
words:`la recarga = the top-up # Prepaid phone credit.
la señal = the signal
el internet = the internet
el correo electrónico | el correo = the email
la llamada = the call
llamar = to call
mandar un mensaje = to send a message
la batería = the battery`,
sents:`No hay señal aquí. = There is no signal here. | There's no signal here.
Necesito una recarga de cien pesos. = I need a top-up of one hundred pesos. | I need a hundred-peso top-up.
Le mando un mensaje. = I'll send you a message. | I will send you a message.
¿Cuál es su correo electrónico? = What is your email? | What's your email address?`},
{id:'u15l3',title:'Paperwork',
tip:`Any official process is a <b>trámite</b>. For immigration you may be a <b>residente temporal</b> or <b>residente permanente</b>. Bring <b>copias</b> (copies) of everything: offices often ask for them.`,
words:`el trámite = the paperwork # Any official procedure.
la visa = the visa
la residencia = the residency
el residente temporal = the temporary resident
el residente permanente = the permanent resident
la oficina = the office
el formulario = the form
la copia = the copy
firmar = to sign`,
sents:`Necesito dos copias de mi pasaporte. = I need two copies of my passport.
Firme aquí, por favor. = Sign here, please.
Tengo una cita en la oficina de migración. = I have an appointment at the immigration office.
Soy residente permanente. = I am a permanent resident. | I'm a permanent resident.`}
]},
{id:'u16',title:'The past',es:'El pasado',icon:'⏪',lessons:[
{id:'u16l1',title:'What I did: -ar verbs',
tip:`The simple past (preterite) of regular <b>-ar</b> verbs: <b>-é, -aste, -ó, -amos, -aron</b>. <b>hablar</b> → <b>hablé, hablaste, habló, hablamos, hablaron</b>. The accent matters: <b>hablo</b> is "I speak" but <b>habló</b> is "he spoke".`,
words:`hablé = I spoke
compré = I bought
trabajé = I worked
llegué = I arrived # Llegar adds a u to keep the hard g sound.
pagué = I paid
anoche = last night
la semana pasada = last week
el año pasado = last year`,
sents:`Ayer compré fruta en el mercado. = Yesterday I bought fruit at the market. | I bought fruit at the market yesterday.
Llegué a México el año pasado. = I arrived in Mexico last year. | I came to Mexico last year.
Anoche hablé con mi hija. = Last night I spoke with my daughter. | Last night I talked to my daughter.
Trabajé treinta años. = I worked thirty years. | I worked for thirty years.`},
{id:'u16l2',title:'What I did: -er and -ir verbs',
tip:`Regular <b>-er</b> and <b>-ir</b> verbs share one set of past endings: <b>-í, -iste, -ió, -imos, -ieron</b>. <b>comer</b> → <b>comí, comiste, comió, comimos, comieron</b>.`,
words:`comí = I ate
bebí = I drank
viví = I lived
salí = I left # Also "I went out".
aprendí = I learned
entendí = I understood
comimos = we ate
vivimos = we lived # Same as "we live" in the present.`,
sents:`Comí en un restaurante muy bueno. = I ate at a very good restaurant.
Vivimos diez años en Texas. = We lived in Texas for ten years. | We lived ten years in Texas.
Anoche salimos a cenar. = Last night we went out to dinner. | Last night we went out for dinner.
No entendí. = I didn't understand. | I did not understand.`},
{id:'u16l3',title:'Irregular past',
tip:`A few common verbs are irregular in the past. <b>ir</b> and <b>ser</b> share the same forms: <b>fui</b> is both "I went" and "I was". Others: <b>hice</b> (I did), <b>tuve</b> (I had), <b>estuve</b> (I was), <b>pude</b> (I could).`,
words:`fui = I went # Also "I was" (from ser).
fue = it was # Also "he went", "she went".
fuimos = we went
hice = I did # Also "I made".
hizo = he did # Also "she did", "it made".
tuve = I had
estuve = I was (somewhere)
pude = I was able to`,
sents:`Fuimos a la playa el fin de semana. = We went to the beach on the weekend. | We went to the beach last weekend.
Fue un día muy bonito. = It was a very nice day. | It was a very beautiful day.
Ayer hizo mucho calor. = It was very hot yesterday. | Yesterday it was very hot.
Estuve en Oaxaca la semana pasada. = I was in Oaxaca last week.`},
{id:'u16l4',title:'Talking about your day',
tip:`To ask a friend about their day use the <b>tú</b> past: <b>¿Qué hiciste?</b> (What did you do?), <b>¿Adónde fuiste?</b> (Where did you go?). With usted: <b>¿Qué hizo?</b>, <b>¿Adónde fue?</b>`,
words:`¿Qué hiciste? = What did you do? (friendly)
¿Qué hizo? = What did you do? (polite)
¿Adónde fuiste? = Where did you go? (friendly)
¿Cómo te fue? = How did it go? (friendly)
¿Cómo le fue? = How did it go? (polite)
me fue bien = it went well
me la pasé bien = I had a good time
todo el día = all day`,
sents:`¿Qué hiciste ayer? = What did you do yesterday?
Me fue muy bien, gracias. = It went very well, thanks. | It went very well, thank you.
Me la pasé muy bien en la fiesta. = I had a great time at the party. | I had a very good time at the party.
Trabajé en el jardín todo el día. = I worked in the garden all day. | I worked in the yard all day.`}
]},
{id:'u17',title:'Neighbors and friends',es:'Vecinos y amigos',icon:'🤝',lessons:[
{id:'u17l1',title:'Small talk',
tip:`Mexican Spanish has lots of friendly expressions. <b>¡Qué padre!</b> means "How cool!". <b>Ahorita</b> can mean "right now" or "in a little while", so don't count on it being immediate!`,
words:`¿A qué se dedica? = What do you do for a living? (polite)
¿Desde cuándo vive aquí? = How long have you lived here? (polite)
me encanta vivir aquí = I love living here
¡Qué bonito! = How beautiful!
¡Qué padre! = How cool! # Very Mexican.
¡Claro! = Of course!
ahorita = right now # Also "in a little while".
¿Verdad? = Right?`,
sents:`Me encanta vivir aquí. = I love living here.
Vivo aquí desde enero. = I have lived here since January. | I've lived here since January.
¡Qué padre! ¿Verdad? = How cool! Right? | So cool! Right?
Ahorita voy. = I'm coming right now. | I'll be right there. | I'm coming.`},
{id:'u17l2',title:'Invitations and celebrations',
tip:`Say <b>¡Buen provecho!</b> to people who are eating (even strangers in a restaurant as you leave). <b>¡Salud!</b> is "cheers" and also "bless you" after a sneeze.`,
words:`¿Quiere venir? = Do you want to come? (polite)
con mucho gusto = with pleasure
la fiesta = the party
el cumpleaños = the birthday
¡Feliz cumpleaños! = Happy birthday!
¡Salud! = Cheers! # Also "Bless you!" after a sneeze.
¡Buen provecho! = Enjoy your meal!
gracias por todo = thanks for everything`,
sents:`¿Quiere venir a la fiesta? = Do you want to come to the party? | Would you like to come to the party?
Sí, con mucho gusto. = Yes, with pleasure. | Yes, gladly.
La fiesta es el sábado. = The party is on Saturday. | The party is Saturday.
Muchas gracias por todo. = Thank you very much for everything. | Thanks a lot for everything.`}
]}
];

/* Words used in the example sentences that aren't taught as lesson words, so every word can be looked up. */
const GLOSS_SRC=`buenos = good
buenas = good
días = days
tardes = afternoons
noches = nights
hasta = until
nos = us; ourselves
vemos = we see
por = for; by; through
favor = favor
muchas = many
cómo = how
más = more
o = or
menos = less; minus
llamo = I call (myself)
llama = calls (himself, herself)
gusto = pleasure
cafés = coffees
pesos = pesos
años = years
ricos = delicious
rica = delicious
trae = bring
llevar = to take away; to carry
contentos = happy
derecha = right
izquierda = left
adónde = where (to)
cuadras = blocks
dé = give
vuelta = turn
lado = side
siga = keep going; follow
media = half
noche = night
fin = end
necesito = I need
busco = I look for
pago = I pay
caminamos = we walk
poco = little
despacio = slowly
entiendo = I understand
puede = can you; he can
repetir = to repeat
check = check (English word)
cuánto = how much
blanca = white
lo = it
llevo = I take
todo = all; everything
nada = nothing
viendo = looking; seeing
wifi = Wi-Fi
aire = air
acondicionado = conditioned
sale = leaves
recámaras = bedrooms
gusta = pleases
gustan = please
juego = I play
sábados = Saturdays
hace = makes; does
calor = heat
frío = cold
duele = hurts
duelen = hurt
siento = I feel
emergencia = emergency
llame = call
ambulancia = ambulance
sacar = to take out
mensaje = message
electrónico = electronic
copias = copies
residente = resident
permanente = permanent
pasada = last
hiciste = you did
encanta = delights
desde = since; from
quiere = want; wants
venir = to come
ana = Ana (a name)
luis = Luis (a name)
carlos = Carlos (a name)
maría = María (a name)
linda = Linda (a name)
jorge = Jorge (a name)
texas = Texas
guadalajara = Guadalajara (a city)
oaxaca = Oaxaca (a city and state)
mérida = Mérida (a city)
estados = states
unidos = united
a = to; at
abierta = open
abre = opens
aceptan = do you accept; they accept
alta = high
alérgico = allergic
autobuses = buses
bonita = pretty
bueno = good
cada = every; each
caros = expensive
cenar = to have dinner
cinco = five
como = I eat
cuestan = they cost
cuesta = it costs
cumpleaños = birthday
cuál = which; what
de = of; from
del = of the; from the
dice = says
día = day
dónde = where
el = the
en = in; on; at; by
es = is
esta = this
están = are
firme = sign
funciona = works
habitación = room
hambre = hunger
hora = hour
horas = hours
incluida = included
la = the
las = the
le = to you; to him; to her
lleva = takes
llega = arrives
llegamos = we arrive; we arrived
llover = to rain
los = the
maíz = corn
mando = I send
me = me; myself
mexicana = Mexican
migración = immigration
mucha = a lot of; much
mucho = a lot; much
muy = very
naranja = orange
nuestra = our
para = for
pasé = I spent
penicilina = penicillin
pequeña = small
pies = feet
qué = what
refrigerador = refrigerator
renta = rent
restaurante = restaurant
salimos = we went out; we go out
se = himself; herself; yourself
simpática = nice
tacos = tacos
te = you; yourself
tome = take
tortillas = tortillas
tu = your
un = a; one
una = a; one
vive = lives
y = and
ya = already
zapatos = shoes
acabó = ran out; finished
aceptamos = we accept
adelantado = in advance (por adelantado)
afuera = outside
aguacates = avocados
ah = ah, oh
algo = something; anything
alguna = some; any
algún = some; any
allá = there (over there)
amable = kind
amarilla = yellow
americano = americano (coffee); American
antibiótico = antibiotic
antiinflamatorio = anti-inflammatory
antiácido = antacid
arregla = (it) gets fixed (se arregla)
arreglo = repair
arriba = upstairs; up
asada = grilled (carne asada = cookout)
así = like this; so
avenida = avenue
aviso = heads-up; notice
ay = oh! (surprise)
ayudar = to help
ayudo = I help
bara = cheap (market call, from barato)
basura = garbage
bienvenido = welcome
billetes = bills (money)
bistec = steak
bloqueador = sunscreen
botella = bottle
buen = good
buena = good
cafecito = little coffee
caliente = hot
cambiar = to change; to exchange
caminando = walking
campana = bell
cancelar = to cancel
capuchino = cappuccino
carga = load; charge
casi = almost
central = central (central de autobuses = bus station)
centro = downtown; center
cerquita = really close
chicos = small; kids
chiquito = small, little
chorizo = chorizo (spicy sausage)
cilantro = cilantro
cobra = (you/he) charges
cobro = I charge
colonia = neighborhood
compañía = company
completo = full; complete
concha = concha (sweet bun with a shell top)
conchita = little concha
consigo = I get (find)
correcto = correct
cuerno = croissant (literally "horn")
curitas = band-aids
cuáles = which ones
cuándo = when
cuántos = how many
cuénteme = tell me
da = give (me da = can you give me)
damos = we give (¿qué le damos? = what can we get you?)
dar = to give
debo = I owe; I must
deja = (you) let, leave (¿me lo deja en...? = will you let me have it for...?)
dejo = I leave; I let (se lo dejo = I'll let you have it)
después = after; later
digo = I tell; I say
dolor = pain
dona = donut
doy = I give
dulce = sweet
durante = for (a time); during
dígame = tell me; go ahead
dólar = dollar
dólares = dollars
encantaría = (I) would love (me encantaría)
enfrente = across, in front
entonces = so; then
entrada = entrance
entendió = (you) understood
era = (it) was
espero = I wait for; I hope (lo espero = I'll expect you)
exacto = exactly
excelente = excellent
extra = extra
feria = small change (slang)
fiebre = fever
firmamos = we sign
fondo = back (al fondo = at the back)
garrafón = big water jug
gotas = drops
gripa = a cold (Mexico)
grita = (he) shouts
guárdelo = keep it
hacemos = we make; we do
haga = (it) makes (subjunctive)
hecho = made (recién hecho = freshly made)
hidalgo = Hidalgo (a street name, after a hero of independence)
hielo = ice
hondo = deep (respire hondo = breathe deeply)
horchata = horchata (sweet rice drink)
híjole = oh boy! (Mexico)
incluye = (it) includes
infección = infection
inflamado = inflamed
interesa = interests (me interesa = I'm interested)
jamaica = hibiscus (agua de jamaica)
jarabe = syrup (cough syrup)
jitomates = tomatoes (Mexico)
joven = young man (a polite way to address a man)
jubilé = I retired (me jubilé)
junto = next (junto a = next to); together
juárez = Juárez (a street name, after President Benito Juárez)
kilo = kilo
kilos = kilos
kilómetro = kilometer
lavabo = bathroom sink
lento = slow
leve = mild
limones = limes
limpio = clean
limón = lime
luego = later; then
líquidos = fluids
mangos = mangoes
marchante = customer, my friend (at the market)
mascotas = pets
medicamento = medicine
medio = half
mejor = better
mejore = (you) get better (que se mejore = get well)
mientras = as long as; while
minutos = minutes
minúsculas = lowercase letters
mire = look
mmm = hmm
molestia = discomfort
morelos = Morelos (a street name, after a hero of independence)
movistar = Movistar (a phone company)
muchos = many; a lot of
mudar = to move (house)
mudarme = to move (house), myself
mudarse = to move (house)
musiquita = little tune
mínimo = at least; minimum
músculo = muscle
naranjas = oranges
necesita = (you) need
necesite = (you) need (subjunctive)
nomás = just; only (Mexico)
normalmente = usually
ofrece = (it) offers (¿qué se le ofrece? = what can I do for you?)
ofrezca = (you) might need (para lo que se le ofrezca)
oiga = say, listen (to get attention)
olla = clay pot (café de olla = spiced coffee)
orden = order (a la orden = at your service)
oreja = ear; oreja pastry
otra = another; other
otro = another; other
oído = ear (inner ear)
oír = to hear
paga = (you) pay
pandulce = pan dulce (as one word)
papaya = papaya
paracetamol = acetaminophen
parada = stop (bus stop)
parece = (it) seems
partir = (a partir de = starting from)
pasa = (it) comes by; happens
paso = I pass; I come by (se los paso = I'll hand them to you)
pastillas = pills
pastor = al pastor (spit-roasted pork)
pedir = to order; to ask for
perfecto = perfect
permite = (you) allow (¿me permite...? = may I have...?)
permítame = allow me; give me a moment
pero = but
perrito = little dog
pido = I ask for
piensa = (you) plan; think
pilas = batteries
pilón = a little free extra
piña = pineapple
plátanos = bananas
pone = (it) puts; plays
pongo = I put (se los pongo = I'll put them)
portón = gate
preocupe = (no se preocupe = don't worry)
preparo = I prepare
primero = first
principal = main
problema = problem
pronto = soon
provecho = (buen provecho = enjoy your meal)
pues = then, well
puedo = I can
pásele = come in, come on in
que = that; may (que le vaya bien = take care)
queda = (it) is left; is located (¿le queda bien? = does it work for you?)
quedarse = to stay
quedo = (me lo quedo = I'll take it)
quedó = (it's) done (ya quedó = all set)
quédese = keep (quédese con = keep)
recetar = to prescribe
recién = freshly; just
recomiendo = I recommend
redondear = to round up
refrescos = sodas
regresar = to come back
regrese = come back
rentarlo = to rent it
repelente = repellent
repito = I repeat
respire = breathe
revisarlo = to examine you (him)
ruido = noise
sabe = (you) know
servir = to serve
serían = (it) would be
si = if
siente = (you) feel
sirvo = I serve
sistema = system
siéntese = sit down, have a seat
suadero = suadero (beef brisket)
sus = your; his; her
súbase = get in (the car)
tamarindo = tamarind
también = also, too
tantito = a little bit (Mexico)
tapado = clogged
telcel = Telcel (a phone company)
tendrá = (you) would have
tenga = here you go (literally "have")
terminal = card machine
ticket = receipt
tiempo = time
tipo = type (tipo de cambio = exchange rate)
toca = (it) rings; plays
tocan = they ring; they play
tom = Tom (a name)
toma = (you) take
tomo = I take
tortas = tortas (Mexican sandwiches)
tos = cough
total = total
traiga = bring
traigo = I bring; I have on me
tranquilo = calm
tráfico = traffic
tómese = take (medicine)
unas = some
unos = some
urgente = urgent
uy = oops; oh
vaya = go (que le vaya bien = take care)
viene = (you) come
visita = visit
vitaminas = vitamins
vuelva = come back
ándele = alright then; go on
órdenes = orders (a sus órdenes = at your service)`;
