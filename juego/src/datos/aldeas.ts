// La gente de las aldeas (24 dic 2026, Rick: "los NPCs de las aldeas, flojos, quiero que tengan más vida que sean más dinámicos, no así de sosos. Esto le da vida a las aldeas").
// Quién vive en cada pueblo sin tener nombre, a qué se dedica, qué animales hay y qué se dice. Solo datos: los cuerpos los hornea juego/herramientas/b3d/aldea_datos.cjs, los
// mueve juego/aldea.ts y los globos los pinta render/aldea_mundo.ts. Cada pueblo es otro: el Refugio entierra, el Oasis regatea, el Muelle carga, el Fortín bebe, el Bastión cura,
// el Barco espera y el pie de la Escalera reza.

/** [español, inglés] */
export type Txt = [string, string];
export type Rol =
  | 'reza' | 'lena' | 'agua' | 'carga' | 'sentado' | 'nino' | 'guardia' | 'cura' | 'herido' | 'cava' | 'mercader' | 'dados' | 'camellero' | 'taller' | 'tambor' | 'bebe'
  | 'hacha' | 'muleta' | 'hala' | 'borracho' | 'espera' | 'peregrino' | 'peregrina' | 'marcada';
export interface Vecino {
  /** El cuerpo (y con `carga`, también `<id>_c`: el mismo con lo que carga). */
  id: string; rol: Rol; carga?: boolean;
  /** Tono de su voz al murmurar (1 un hombre, más alto una mujer o un niño). */
  voz?: number;
  /** Lo que comenta cuando pasas cerca o cuando está en lo suyo. */
  dice: Txt[];
}
export type QueBicho = 'gallina' | 'perro' | 'gato' | 'ave' | 'pasta' | 'echado';
export interface Bicho { id: string; que: QueBicho; n?: number }
/** Una conversación entre dos (los que tienen nombre van con el suyo): cada renglón dice quién habla. Se oye al pasar. */
export interface Charla { de: [string, string]; l: [0 | 1, string, string][] }
export interface Aldea { gente: Vecino[]; bichos: Bicho[]; charlas: Charla[]; sangre: Txt[]; jefe: Txt[] }

/** Lo que cualquiera dice según cómo llegas ({q}: quien te espera con la misión cumplida). */
export const COMUN: Record<'sangre' | 'murio' | 'jefe' | 'mision' | 'huesos' | 'bestia' | 'vida' | 'thor' | 'trueno' | 'ofrece' | 'recibe', Txt[]> = {
  sangre: [['¿Esa sangre es tuya?', 'Is that blood yours?'], ['Lávate antes de que te vean los niños.', 'Wash before the children see you.'], ['Alguien tuvo un mal día. No fuiste tú.', 'Someone had a bad day. It was not you.'], ['No me toques. No quiero saber de quién es.', 'Do not touch me. I do not want to know whose it is.']],
  murio: [['Te vi caer. No me des la mano.', 'I saw you fall. Do not offer me your hand.'], ['Ya te habíamos llorado. Qué incómodo.', 'We had already mourned you. How awkward.'], ['Cada vez vuelves con menos color.', 'Each time you come back with less color.']],
  jefe: [['¿Es cierto? ¿Cayó?', 'Is it true? Did it fall?'], ['Hoy dormimos. Mañana, ya veremos.', 'Tonight we sleep. Tomorrow, we will see.'], ['Dicen que lo mataste. Dilo tú, que no me lo creo.', 'They say you killed it. Say it yourself, I do not believe it.']],
  mision: [['{q} te espera. No sonríe, pero te espera.', '{q} is waiting for you. Not smiling, but waiting.'], ['Busca a {q}. El chisme llegó antes que tú.', 'Go see {q}. The gossip got here before you.']],
  huesos: [['Eso que te sigue no respira.', 'That thing behind you is not breathing.'], ['Ayer enterré a uno igualito.', 'I buried one just like that yesterday.'], ['Si se le cae un hueso, no es mi culpa.', 'If it drops a bone, that is not my fault.']],
  bestia: [['¿Eso muerde?', 'Does that bite?'], ['Que se quede afuera. Eso. Lo que sea.', 'Keep it outside. That. Whatever it is.'], ['No lo mires a los ojos. Si es que tiene.', 'Do not look it in the eyes. If it has any.']],
  vida: [['Busca a quien cura antes de que te busque quien entierra.', 'Find the one who heals before the one who buries finds you.'], ['Siéntate antes de caerte.', 'Sit down before you fall down.']],
  thor: [['¡Thor! ¡Ven, Thor!', 'Thor! Here, Thor!'], ['¿Lo puedo acariciar? ¿Muerde?', 'Can I pet him? Does he bite?'], ['¡Es más grande que yo!', 'He is bigger than me!']],
  // (los que tienen nombre, cuando pasas y tienen algo que pedirte o te esperan con el encargo hecho)
  ofrece: [['Tú. Acércate.', 'You. Come closer.'], ['Un momento. Esto te importa.', 'One moment. This concerns you.'], ['Espera. Tengo algo que pedirte.', 'Wait. I have something to ask of you.']],
  recibe: [['Volviste. Cuéntame.', 'You came back. Tell me.'], ['¿Está hecho?', 'Is it done?'], ['Habla. Llevo rato esperando.', 'Speak. I have been waiting.']],
  trueno: [['¡Ese cayó cerca!', 'That one fell close!'], ['Otro más. Van contando.', 'One more. They are counting.']],
};
/** Lo que contesta cualquiera cuando dos se cruzan y no hay nada escrito para ellos. */
export const CRUCE: [Txt, Txt][] = [
  [['¿Cómo sigue eso?', 'How is that going?'], ['Sigue.', 'It is going.']],
  [['¿Dormiste?', 'Did you sleep?'], ['Con un ojo.', 'With one eye.']],
  [['¿Oíste anoche?', 'Did you hear it last night?'], ['No. Y tú tampoco.', 'No. And neither did you.']],
  [['Buenos días.', 'Good morning.'], ['¿Quién dice?', 'Says who?']],
  [['¿Cuántos quedamos?', 'How many of us are left?'], ['No cuentes en voz alta.', 'Do not count out loud.']],
];

export const ALDEAS: Record<number, Aldea> = {
  // ---------------------------------------------------------------- 1. El Refugio: lo que quedó del valle. Aquí se reza, se quema leña y se entierra
  1: {
    gente: [
      { id: 'al1_viuda', rol: 'reza', voz: 1.3, dice: [['Rezo para que el mío no se levante.', 'I pray that mine does not get up.'], ['Si ves a un hombre con mi anillo, remátalo bien.', 'If you meet a man wearing my ring, finish him well.'], ['Las velas se acaban antes que los nombres.', 'The candles run out before the names do.']] },
      { id: 'al1_lenador', rol: 'lena', carga: true, voz: 0.95, dice: [['El bosque da leña. También da ahorcados.', 'The woods give firewood. Hanged men too.'], ['Hoy corté un árbol que todavía tenía dueño.', 'I cut a tree today that still had its owner on it.'], ['Mientras haya fuego, no entran. Eso digo yo.', 'While the fire lasts they stay out. So I say.']] },
      { id: 'al1_abuelo', rol: 'sentado', voz: 0.85, dice: [['En mis tiempos los muertos sabían quedarse.', 'In my day the dead knew how to stay put.'], ['Sesenta inviernos y ninguno tan callado.', 'Sixty winters, and none this quiet.'], ['¿Te conté la del pozo? Mejor no la cuento.', 'Did I tell you the one about the well? Better not.']] },
      { id: 'al1_nino', rol: 'nino', voz: 1.7, dice: [['¡Yo soy el héroe! ¡Tú eres el muerto!', 'I am the hero! You are the dead one!'], ['¿Cuántos mataste hoy?', 'How many did you kill today?'], ['Yo también tengo una espada. Mira.', 'I have a sword too. Look.']] },
      { id: 'al1_nina', rol: 'nino', voz: 1.8, dice: [['¡Siempre me toca ser el muerto!', 'I always have to be the dead one!'], ['Mi muñeca no duerme. Yo tampoco.', 'My doll does not sleep. Neither do I.'], ['¿Allá afuera está oscuro?', 'Is it dark out there?']] },
      { id: 'al1_miliciano', rol: 'guardia', voz: 1, dice: [['Pasa. Cierro rápido y sin mirar.', 'Go on. I close fast and I do not look.'], ['Anoche tocaron a la puerta. Nadie respiraba.', 'Someone knocked last night. No one was breathing.'], ['Cuento a los que salen. A los que vuelven, casi no.', 'I count the ones who leave. The ones who return, hardly.']] },
      { id: 'al1_herido', rol: 'herido', voz: 0.9, dice: [['No me bajen todavía. Todavía no.', 'Do not lower me yet. Not yet.'], ['Agua. Y que alguien cierre la ventana.', 'Water. And someone close the window.'], ['¿Siguen ahí mis piernas?', 'Are my legs still there?']] },
      { id: 'al1_novicia', rol: 'cura', voz: 1.35, dice: [['Quieto. Si duele es que sigues vivo.', 'Hold still. If it hurts, you are alive.'], ['Nos quedan dos vendas y un santo.', 'We have two bandages left, and one saint.'], ['No lo despiertes. Cuando despierta, se acuerda.', 'Do not wake him. When he wakes, he remembers.']] },
      { id: 'al1_sepulturero', rol: 'cava', voz: 0.8, dice: [['Esta es de tu tamaño. Por si acaso.', 'This one is your size. Just in case.'], ['Los entierro hondo. Igual suben.', 'I bury them deep. They climb anyway.'], ['Me pagan por pala. Estoy rico.', 'I am paid by the shovel. I am rich.']] },
    ],
    bichos: [{ id: 'al_gallina', que: 'gallina', n: 2 }, { id: 'al_gallina_b', que: 'gallina', n: 1 }, { id: 'al_gallo', que: 'gallina', n: 1 }, { id: 'al_perro', que: 'perro' }, { id: 'al_cuervo', que: 'ave', n: 2 }],
    charlas: [
      { de: ['ysolde', 'al1_viuda'], l: [[0, 'Vi a tu marido.', 'I saw your husband.'], [1, '¿Vivo?', 'Alive?'], [0, 'De pie.', 'Standing.']] },
      { de: ['al1_sepulturero', 'al1_novicia'], l: [[1, 'Todavía respira.', 'He is still breathing.'], [0, 'No tengo apuro.', 'I am in no hurry.']] },
      { de: ['al1_miliciano', 'al1_lenador'], l: [[0, '¿Viste algo en el bosque?', 'See anything in the woods?'], [1, 'Árboles. Y unos pies.', 'Trees. And some feet.']] },
      { de: ['al1_viuda', 'al1_sepulturero'], l: [[0, '¿Cabe él ahí?', 'Will he fit in there?'], [1, 'Caben dos, si se llevan bien.', 'It fits two, if they get along.']] },
      { de: ['brannoc', 'al1_miliciano'], l: [[0, 'Esa lanza está torcida.', 'That spear is bent.'], [1, 'El que la probó también.', 'So is the man who tried it.']] },
      { de: ['lys', 'al1_novicia'], l: [[0, 'Hacen falta más vendas.', 'We need more bandages.'], [1, 'Ya cortamos el mantel del altar.', 'We already cut up the altar cloth.']] },
      { de: ['al1_abuelo', 'al1_nino'], l: [[0, 'Y entonces tocaron a la puerta.', 'And then came a knock at the door.'], [1, '¡Era el muerto!', 'It was the dead man!'], [0, 'Era tu tía. Peor.', 'It was your aunt. Worse.']] },
      { de: ['odran', 'al1_lenador'], l: [[0, '¿Alcanza para esta noche?', 'Is there enough for tonight?'], [1, 'Para esta, sí.', 'For tonight, yes.']] },
    ],
    sangre: [['Aquí ya enterramos por menos sangre.', 'We have buried people over less blood than that.']],
    jefe: [['Las campanas de Santa Oria callaron. ¿Fuiste tú?', 'The bells of Santa Oria went quiet. Was that you?']],
  },
  // ---------------------------------------------------------------- 2. El Oasis: la caravana que se quedó sin camino. Se compra, se vende y se apuesta
  2: {
    gente: [
      { id: 'al2_aguadora', rol: 'agua', carga: true, voz: 1.3, dice: [['El pozo suena a hueco. No se lo digas a nadie.', 'The well sounds hollow. Tell no one.'], ['Si el agua sabe a un nombre, escúpela.', 'If the water tastes like a name, spit it out.'], ['Un cántaro para beber. Otro para lavar muertos.', 'One jar to drink. One to wash the dead.']] },
      { id: 'al2_mercader', rol: 'mercader', voz: 0.95, dice: [['Barato. El dueño ya no lo necesita.', 'Cheap. The owner has no more use for it.'], ['Vendo sombra. Es lo único que falta aquí.', 'I sell shade. It is the one thing we lack.'], ['No doy fiado. Mis clientes se mueren.', 'No credit. My customers keep dying.']] },
      { id: 'al2_dados_a', rol: 'dados', voz: 0.85, dice: [['Tira tú. A mí ya me conocen.', 'You throw. They know me already.'], ['Tres. Los que enterré esta semana.', 'Three. The ones I buried this week.']] },
      { id: 'al2_dados_b', rol: 'dados', voz: 1.05, dice: [['¡Esos dados están cargados!', 'Those dice are loaded!'], ['Doble o nada. Nada ya tengo.', 'Double or nothing. Nothing I already have.']] },
      { id: 'al2_camellero', rol: 'camellero', voz: 1, dice: [['Ella huele a los muertos antes que yo.', 'She smells the dead before I do.'], ['Salieron treinta. Volvió la más terca.', 'Thirty went out. The most stubborn one came back.'], ['No está en venta. Yo sí.', 'She is not for sale. I am.']] },
      { id: 'al2_nina', rol: 'nino', voz: 1.8, dice: [['Mi hermano está en la arena. Duerme mucho.', 'My brother is in the sand. He sleeps a lot.'], ['Yo vi al rey sin sombra. Él no me vio.', 'I saw the king with no shadow. He did not see me.'], ['¡A que no la alcanzas!', 'Bet you cannot catch her!']] },
    ],
    bichos: [{ id: 'al_camello', que: 'echado' }, { id: 'al_cabra', que: 'pasta', n: 2 }, { id: 'al_cabra_b', que: 'pasta', n: 1 }, { id: 'al_gallina_n', que: 'gallina', n: 2 }, { id: 'al_gato', que: 'gato' }],
    charlas: [
      { de: ['al2_mercader', 'al2_aguadora'], l: [[0, '¿Dos monedas por el agua?', 'Two coins for the water?'], [1, 'Una por el agua. Otra por no decirte qué trae.', 'One for the water. One for not telling you what is in it.']] },
      { de: ['al2_dados_a', 'al2_dados_b'], l: [[0, 'Siempre sale tres.', 'It always comes up three.'], [1, 'Siempre somos tres.', 'There are always three of us.'], [0, 'Somos dos.', 'There are two of us.']] },
      { de: ['al2_mercader', 'al2_camellero'], l: [[0, '¿Cuánto por la camella?', 'How much for the camel?'], [1, 'Pregúntale a ella. Muerde.', 'Ask her. She bites.']] },
      { de: ['nahla', 'al2_nina'], l: [[0, 'Abre la boca.', 'Open your mouth.'], [1, 'Si la abro, se me sale la arena.', 'If I open it, the sand falls out.']] },
      { de: ['barzin', 'al2_mercader'], l: [[0, 'Esa espada la hice yo.', 'I made that sword.'], [1, 'Y su dueño la devolvió. Más o menos.', 'And its owner returned it. More or less.']] },
      { de: ['cartografo', 'al2_camellero'], l: [[0, '¿Queda algo al sur?', 'Is anything left to the south?'], [1, 'El sur.', 'The south.']] },
      { de: ['al2_dados_b', 'al2_dados_a'], l: [[0, '¡Están cargados!', 'They are loaded!'], [1, 'Están hechos de tu primo. Claro que pesan.', 'They are made from your cousin. Of course they weigh.']] },
    ],
    sangre: [['La sangre se vende aparte.', 'Blood is sold separately.']],
    jefe: [['Dicen que el rey encontró su sombra. ¿Se la diste tú?', 'They say the king found his shadow. Did you give it to him?']],
  },
  // ---------------------------------------------------------------- 3. El Muelle: el río, la selva y los tambores que contestan
  3: {
    gente: [
      { id: 'al3_cargador', rol: 'carga', carga: true, voz: 0.95, dice: [['Sacos llenos, barcos vacíos. Mal negocio.', 'Full sacks, empty boats. Bad business.'], ['No preguntes qué gotea.', 'Do not ask what is dripping.'], ['Pesa como un cura. No es un cura.', 'It weighs like a priest. It is not a priest.']] },
      { id: 'al3_redera', rol: 'taller', voz: 1.2, dice: [['Esta red ya sacó a dos hombres. Uno respiraba.', 'This net has pulled out two men. One was breathing.'], ['Nudo doble. Lo de abajo tira.', 'Double knots. The thing down there pulls.']] },
      { id: 'al3_tamborero', rol: 'tambor', voz: 0.9, dice: [['Si dejo de tocar, empiezan ellos.', 'If I stop playing, they begin.'], ['La selva contesta. No me gusta lo que dice.', 'The jungle answers. I do not like what it says.']] },
      { id: 'al3_nino', rol: 'nino', voz: 1.75, dice: [['Yo sé nadar. Mi tío sabía.', 'I can swim. My uncle could.'], ['¡Hay un ojo en el río! ¡Grandote!', 'There is an eye in the river! A big one!'], ['¿Me cambias la bota por un sapo?', 'Trade me your boot for a toad?']] },
      { id: 'al3_pescadora', rol: 'carga', carga: true, voz: 1.25, dice: [['Hoy picaron tres. Uno tenía dientes de gente.', 'Three bites today. One had human teeth.'], ['Fresco de hoy. No le mires los ojos.', 'Fresh today. Do not look at its eyes.']] },
      { id: 'al3_cazador', rol: 'guardia', voz: 1, dice: [['Algo camina en círculos allá afuera. Es grande.', 'Something walks in circles out there. It is big.'], ['Huellas de ida, muchas. De vuelta, ninguna.', 'Many tracks going out. None coming back.']] },
    ],
    bichos: [{ id: 'al_cerdo', que: 'pasta', n: 1 }, { id: 'al_guacamaya', que: 'ave', n: 2 }, { id: 'al_gallina', que: 'gallina', n: 2 }, { id: 'al_gallina_n', que: 'gallina', n: 1 }],
    charlas: [
      { de: ['al3_redera', 'al3_pescadora'], l: [[0, '¿Qué sacaste hoy?', 'What did you catch today?'], [1, 'Una bota. Con dueño.', 'A boot. With its owner.']] },
      { de: ['al3_cazador', 'al3_tamborero'], l: [[0, '¿Por qué paraste?', 'Why did you stop?'], [1, 'Yo no estaba tocando.', 'I was not playing.']] },
      { de: ['al3_cargador', 'al3_cazador'], l: [[0, '¿Y el barco?', 'What about the boat?'], [1, 'Ya vino. Lo trajo la corriente, solo.', 'It came. The current brought it. Empty.']] },
      { de: ['oya', 'al3_cargador'], l: [[0, '¿Eso se mueve?', 'Is that thing moving?'], [1, 'Solo cuando lo sueltas.', 'Only when you put it down.']] },
      { de: ['tlalli', 'al3_pescadora'], l: [[0, 'Ese no lo eches a la olla.', 'Do not put that one in the pot.'], [1, '¿Por qué?', 'Why?'], [0, 'Me saludó.', 'It said hello.']] },
      { de: ['jorun', 'al3_cargador'], l: [[0, 'Se me oxida todo.', 'Everything I own is rusting.'], [1, 'A mí me salió musgo.', 'I am growing moss.']] },
    ],
    sangre: [['Con esa sangre no te acerques al agua.', 'Do not go near the water with that blood on you.']],
    jefe: [['Se callaron los tambores del templo. Todos.', 'The temple drums went quiet. All of them.']],
  },
  // ---------------------------------------------------------------- 4. El Fortín: el norte, la leña que se acaba y lo que se bebe para que no importe
  4: {
    gente: [
      { id: 'al4_centinela', rol: 'guardia', voz: 0.9, dice: [['Mi relevo lleva tres días parado. Creo que es hielo.', 'My relief has stood there three days. I think he is ice.'], ['Si se te duermen los dedos, despiértalos a golpes.', 'If your fingers fall asleep, beat them awake.'], ['El viento dice nombres. El mío ya lo dijo.', 'The wind says names. It has said mine.']] },
      { id: 'al4_bebedor', rol: 'bebe', voz: 0.85, dice: [['¡Por los muertos! Y que no vengan a cobrar.', 'To the dead! May they not come to collect.'], ['Esto no calienta. Hace que no importe.', 'This does not warm you. It makes you not care.'], ['Bebe. Se congela si la miras.', 'Drink. It freezes if you look at it.']] },
      { id: 'al4_bebedora', rol: 'bebe', voz: 1.15, dice: [['Bebe tú primero. Si caes, me quedo tus botas.', 'You drink first. If you fall, I keep your boots.'], ['Le gané a un muerto. Hizo trampa, ya estaba frío.', 'I outdrank a dead man. He cheated, he was cold already.']] },
      { id: 'al4_lenadora', rol: 'hacha', carga: true, voz: 1.15, dice: [['Pino, abeto o la mesa del jarl. Todo arde.', 'Pine, fir or the jarl\'s table. It all burns.'], ['La leña se acaba el jueves. El invierno no.', 'The wood runs out on Thursday. The winter does not.'], ['Más fácil un tronco que un hombre. Grita menos.', 'A log is easier than a man. It screams less.']] },
      { id: 'al4_nina', rol: 'nino', voz: 1.8, dice: [['¡Te di! ¡Estás muerto!', 'Got you! You are dead!'], ['¿Juegas? Pierde el que se congele.', 'Want to play? First to freeze loses.']] },
      { id: 'al4_nino', rol: 'nino', voz: 1.7, dice: [['¡Los muertos no tiran nieve!', 'The dead do not throw snow!'], ['El niño blanco no quiere jugar. Nunca tiene frío.', 'The white boy will not play. He is never cold.']] },
      { id: 'al4_curtidor', rol: 'taller', voz: 0.85, dice: [['Raspa bien y hasta un lobo te abriga.', 'Scrape it well and even a wolf keeps you warm.'], ['Esta piel me miró feo. Ahora es una bota.', 'This hide gave me a dirty look. Now it is a boot.']] },
    ],
    bichos: [{ id: 'al_husky', que: 'perro', n: 2 }, { id: 'al_cabra_b', que: 'pasta', n: 2 }, { id: 'al_cuervo', que: 'ave', n: 3 }],
    charlas: [
      { de: ['al4_bebedor', 'al4_bebedora'], l: [[0, '¿Por quién brindamos?', 'Who do we drink to?'], [1, 'Por Sven.', 'To Sven.'], [0, 'Sven está ahí.', 'Sven is right there.'], [1, 'Por eso. Que no se entere.', 'Exactly. Do not tell him.']] },
      { de: ['al4_centinela', 'al4_lenadora'], l: [[0, 'Hace frío.', 'It is cold.'], [1, 'Hace cuatro meses que hace frío.', 'It has been cold for four months.']] },
      { de: ['sigrun', 'al4_centinela'], l: [[0, '¿Novedades?', 'Any news?'], [1, 'El muerto de la puerta ya no está en la puerta.', 'The dead man at the gate is no longer at the gate.']] },
      { de: ['vigdis', 'al4_bebedor'], l: [[0, 'Eso te va a matar.', 'That is going to kill you.'], [1, 'Que haga fila.', 'It can wait in line.']] },
      { de: ['al4_curtidor', 'hakon'], l: [[1, '¿De qué es esta piel?', 'What hide is this?'], [0, 'No preguntes. Abriga.', 'Do not ask. It is warm.']] },
      { de: ['al4_nino', 'al4_nina'], l: [[0, '¡Fuera! ¡Es mi fuerte!', 'Get out! This is my fort!'], [1, '¡Mi papá dijo eso y mira!', 'My papa said that, and look!']] },
      { de: ['al4_bebedora', 'al4_lenadora'], l: [[0, 'Deja el hacha y bebe.', 'Put the axe down and drink.'], [1, 'La última vez hice las dos. Mira mi pulgar.', 'Last time I did both. Look at my thumb.']] },
    ],
    sangre: [['Esa sangre se va a congelar. Te va a crujir la ropa.', 'That blood will freeze. Your clothes are going to crunch.']],
    jefe: [['Hjaldur cayó. ¡Otra ronda!', 'Hjaldur fell. Another round!']],
  },
  // ---------------------------------------------------------------- 5. El Bastión: los que aguantan. Vendas, agua que no alcanza y un muro
  5: {
    gente: [
      { id: 'al5_soldado', rol: 'guardia', voz: 0.95, dice: [['Quedamos once. Ayer éramos doce y un gato.', 'Eleven of us left. Yesterday it was twelve and a cat.'], ['Si ves humo al sur, todo va normal.', 'If you see smoke to the south, all is normal.'], ['Duermo de pie. Las camas son para los que mueren.', 'I sleep standing. The beds are for the dying.']] },
      { id: 'al5_soldado', rol: 'guardia', voz: 1.05, dice: [['Este muro aguanta. Yo ya no sé.', 'This wall will hold. I am not so sure about me.'], ['¿Vienes de afuera? ¿Todavía hay afuera?', 'You come from outside? Is there still an outside?']] },
      { id: 'al5_muleta', rol: 'muleta', voz: 0.85, dice: [['La pierna me avisa cuando va a llover ceniza.', 'My leg tells me when it is going to rain ash.'], ['Di media vida por este muro. La otra media me duele.', 'I gave half my life for this wall. The other half hurts.']] },
      { id: 'al5_herido', rol: 'herido', voz: 0.95, dice: [['¿Ganamos?', 'Did we win?'], ['Dile a mi madre que fue rápido. Miente bien.', 'Tell my mother it was quick. Lie well.'], ['Tengo sed. No es la mía.', 'I am thirsty. It is not my thirst.']] },
      { id: 'al5_enfermera', rol: 'cura', carga: true, voz: 1.25, dice: [['El que grita, espera. El que calla va primero.', 'The one who screams waits. The quiet one goes first.'], ['Herví las vendas. Igual huelen a guerra.', 'I boiled the bandages. They still smell of war.']] },
      { id: 'al5_escudero', rol: 'agua', carga: true, voz: 1.5, dice: [['Agua para nosotros. Aceite para ellos.', 'Water for us. Oil for them.'], ['Cuando sea grande, quiero llegar a grande.', 'When I grow up, I want to grow up.'], ['No derramé nada. Bueno, casi.', 'I did not spill any. Well, almost.']] },
    ],
    bichos: [{ id: 'al_cuervo', que: 'ave', n: 4 }, { id: 'al_perro', que: 'perro' }, { id: 'al_gallina_n', que: 'gallina', n: 2 }],
    charlas: [
      { de: ['al5_soldado', 'al5_muleta'], l: [[0, '¿Te duele?', 'Does it hurt?'], [1, 'Solo cuando camino, duermo o respiro.', 'Only when I walk, sleep or breathe.']] },
      { de: ['al5_herido', 'al5_enfermera'], l: [[0, '¿Voy a vivir?', 'Am I going to live?'], [1, 'Hoy, sí.', 'Today, yes.']] },
      { de: ['al5_enfermera', 'al5_escudero'], l: [[0, 'Más agua.', 'More water.'], [1, 'El pozo dice que no.', 'The well says no.'], [0, 'Dile que insisto.', 'Tell it I insist.']] },
      { de: ['brannoc', 'al5_soldado'], l: [[0, '¿Qué le pasó a esa coraza?', 'What happened to that breastplate?'], [1, 'Funcionó.', 'It worked.']] },
      { de: ['auren', 'al5_muleta'], l: [[1, '¿Cantará esta noche?', 'Will you sing tonight?'], [0, 'Solo si alguien contesta.', 'Only if someone answers.']] },
      { de: ['odran', 'al5_escudero'], l: [[0, '¿Cuántos años tienes?', 'How old are you?'], [1, 'Los de la guerra cuentan doble.', 'War years count double.']] },
    ],
    sangre: [['Ponte en la fila de los heridos o en la de los otros.', 'Get in line with the wounded, or with the others.']],
    jefe: [['Se apagó la fragua. Se ve el cielo. Es feo, pero se ve.', 'The forge went out. You can see the sky. It is ugly, but you can see it.']],
  },
  // ---------------------------------------------------------------- 6. El Barco: lo que el mar devolvió y los que esperan lo que no
  6: {
    gente: [
      { id: 'al6_marinero', rol: 'hala', voz: 0.95, dice: [['¡Tira! El mar no suelta nada gratis.', 'Pull! The sea lets go of nothing for free.'], ['Esta soga está atada a algo. No quiero saber.', 'This rope is tied to something. I do not want to know.']] },
      { id: 'al6_borracho', rol: 'borracho', voz: 0.85, dice: [['El mar me debe un barco. Y dos hermanos.', 'The sea owes me a ship. And two brothers.'], ['No ando borracho. Es el suelo el que navega.', 'I am not drunk. It is the ground that sails.'], ['¡Salud! Por los que beben agua de mar.', 'Cheers! To those who drink sea water.']] },
      { id: 'al6_espera', rol: 'espera', voz: 1.3, dice: [['Dijo que volvía con la marea. No dijo cuál.', 'He said he would be back with the tide. He did not say which.'], ['Alzo el farol para que me vea. O para que no venga otro.', 'I raise the lantern so he can see me. Or so nothing else comes.']] },
      { id: 'al6_pescador', rol: 'taller', voz: 0.85, dice: [['Suena una campana allá abajo. Los peces van a misa.', 'A bell rings down there. The fish go to mass.'], ['Tres redes. Dos vacías y una con un zapato.', 'Three nets. Two empty, and one with a shoe.'], ['El zapato traía pie.', 'The shoe came with a foot.']] },
      { id: 'al6_nino', rol: 'nino', voz: 1.75, dice: [['Encontré un diente. ¿Es tuyo?', 'I found a tooth. Is it yours?'], ['¡El último es un ahogado!', 'Last one is a drowned man!'], ['Los cangrejos caminan así para no ver.', 'Crabs walk like that so they do not have to look.']] },
    ],
    bichos: [{ id: 'al_gaviota', que: 'ave', n: 4 }, { id: 'al_gato', que: 'gato' }, { id: 'al_gallina_b', que: 'gallina', n: 2 }],
    charlas: [
      { de: ['al6_borracho', 'al6_marinero'], l: [[0, '¡Leven anclas!', 'Raise the anchor!'], [1, 'Estamos en tierra.', 'We are on land.'], [0, 'Ese es el problema.', 'That is the problem.']] },
      { de: ['al6_espera', 'al6_pescador'], l: [[0, '¿Viste un barco?', 'Did you see a ship?'], [1, 'Vi la mitad.', 'I saw half of one.']] },
      { de: ['nerea', 'al6_nino'], l: [[0, 'Mi mamá canta allá abajo.', 'My mama sings down there.'], [1, 'La mía también.', 'So does mine.']] },
      { de: ['tarn', 'al6_marinero'], l: [[0, '¿Aguantará el casco?', 'Will the hull hold?'], [1, 'Está en la arena. Aguanta.', 'It is on sand. It holds.']] },
      { de: ['sor_salitre', 'al6_borracho'], l: [[0, 'El vino también se confiesa.', 'Wine must be confessed too.'], [1, 'Entonces siéntese, hermana. Es larga.', 'Then sit down, sister. It is a long one.']] },
      { de: ['al6_pescador', 'al6_marinero'], l: [[0, '¿Qué hay en la otra punta?', 'What is on the other end?'], [1, 'Algo que también tira.', 'Something that pulls back.']] },
    ],
    sangre: [['No te laves en la orilla. Vienen.', 'Do not wash at the shore. They come.']],
    jefe: [['Se calló la campana. Ahora se oye el mar. Peor.', 'The bell went quiet. Now you can hear the sea. Worse.']],
  },
  // ---------------------------------------------------------------- 7. El pie de la Escalera: los que esperan que los llamen
  7: {
    gente: [
      { id: 'al7_peregrino', rol: 'peregrino', voz: 0.9, dice: [['Me llama desde hace nueve años. No dice para qué.', 'He has called me for nine years. He does not say what for.'], ['Siete subieron. Bajó uno.', 'Seven went up. One came down.']] },
      { id: 'al7_peregrina', rol: 'peregrina', voz: 1.25, dice: [['Tengo sed y acabo de beber.', 'I am thirsty, and I have just had a drink.'], ['No mires la luz. Te mira de vuelta.', 'Do not look at the light. It looks back.']] },
      { id: 'al7_marcada', rol: 'marcada', voz: 1.2, dice: [['A mí también me habló. Le dije que no. Mira cómo quedé.', 'It spoke to me too. I said no. Look what is left.'], ['Tu Marca canta. ¿No la oyes?', 'Your Mark is singing. Can you not hear it?']] },
      { id: 'al7_peregrino', rol: 'peregrino', voz: 1, dice: [['Cuando suba, que alguien riegue mis flores.', 'When I go up, someone water my flowers.'], ['Hoy la escalera tiene un escalón menos.', 'The stair has one step less today.']] },
      { id: 'al7_peregrina', rol: 'peregrina', voz: 1.4, dice: [['Vendí la casa para venir. Aquí no hay techo.', 'I sold my house to come. There is no roof here.'], ['Si te contesta, no le digas tu nombre.', 'If he answers, do not tell him your name.']] },
    ],
    bichos: [{ id: 'al_paloma', que: 'ave', n: 5 }, { id: 'al_gato', que: 'gato' }],
    charlas: [
      { de: ['al7_peregrino', 'al7_peregrina'], l: [[0, '¿Te llamó?', 'Did he call you?'], [1, 'Dijo mi nombre.', 'He said my name.'], [0, '¿Y qué más?', 'And what else?'], [1, 'Que tiene sed.', 'That he is thirsty.']] },
      { de: ['al7_marcada', 'eskel'], l: [[0, '¿Por qué bajaste?', 'Why did you come down?'], [1, 'Alguien tenía que contar los escalones.', 'Someone had to count the steps.']] },
      { de: ['al7_peregrino', 'al7_marcada'], l: [[0, '¿Duele?', 'Does it hurt?'], [1, 'Solo cuando se calla.', 'Only when it goes quiet.']] },
      { de: ['hollin', 'al7_peregrina'], l: [[0, 'Todo esto es ceniza.', 'All of this is ash.'], [1, '¿Cuándo?', 'When?'], [0, 'Ya.', 'Already.']] },
      { de: ['mira', 'al7_marcada'], l: [[0, 'Hoy hay una estrella menos.', 'There is one star less today.'], [1, 'Me la bebí yo.', 'I drank it.']] },
      { de: ['auren', 'al7_peregrino'], l: [[1, '¿Falta mucho?', 'Is it far?'], [0, 'Para arriba, siempre.', 'Going up, always.']] },
    ],
    sangre: [['Arriba les gusta ese color.', 'They like that color up there.']],
    jefe: [['La luz ya no llama. No sé qué hacer con las manos.', 'The light has stopped calling. I do not know what to do with my hands.']],
  },
};
/** Todos los cuerpos que usa un pueblo (para pedir sus dibujos y ninguno más). */
export const cuerposAldea = (acto: number): string[] => { const a = ALDEAS[acto]; if (!a) return []; const s = new Set<string>(); for (const g of a.gente) { s.add(g.id); if (g.carga) s.add(g.id + '_c'); } for (const b of a.bichos) s.add(b.id); return [...s]; };
/** Cuadros por segundo de cada cosa que hacen (los oficios de siempre van en juego/pueblo_vivo.ts, que suma estos). */
export const FPS_ALDEA: Record<string, number> = {
  of_fuego: 5, of_charla: 7, of_descansa: 6, of_junta: 6, of_sentado: 4, of_cuenta: 6, of_salta: 10, of_juega: 4, of_susto: 8, of_otea: 4, of_saluda: 7, of_venda: 6, of_rezo: 4, of_tirado: 4, of_queja: 5, of_cava: 7,
  of_dados: 7, of_espera: 4, of_acaricia: 5, of_rie: 9, of_teje: 7, of_raspa: 7, of_tambor: 8, of_limpia: 6, of_patea: 8, of_brinda: 6, of_hacha: 9, of_bola: 10, of_hala: 5, of_alza: 4, of_postra: 5, of_cielo: 4, of_mece: 5,
  of_pica: 7, of_ladra: 10, of_duerme: 3, of_pasta: 5, of_echado: 3, vuela: 14,
};
