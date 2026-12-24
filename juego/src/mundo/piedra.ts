// «La piedra boca abajo» (24 dic 2026, Rick: "una historia que me deje conectado horas y horas"). Un misterio que cruza los siete actos y que
// no se anuncia: se tropieza con él quien mira. Todo lo que se lee vive en este archivo (español e inglés), para poder corregirlo de una vez.
//
// OJO, LO QUE SIGUE CUENTA EL SECRETO. La historia de siempre dice que la astilla de la brasa «se metió en la piel de alguien que dormía en el
// valle». En Santa Oria nunca escribían «murió»: escribían «durmió». El héroe llegó con fiebre la víspera de la cosecha, se murió esa tarde y
// Odrán lo enterró en el Camposanto, al lado de Maren, la madre de Vesperio (por eso sus cartas nunca se mandan). Vesperio le cantaba a ella
// «levántate», el cielo contestó y la astilla cayó dos palmos a la izquierda. Odrán lo sabe, se lo escondió y dejó la piedra boca abajo.
// Lo que lo tiene en pie no es la brasa: es la gente a la que ayudó.
//
// - `HUELLAS`: lo que se encuentra en el mundo (se pone al entrar a la zona, juego/piedra.ts; nada cambia la generación).
// - `PREGUNTAS`: «Preguntar por la piedra» a la gente, cuando ya se leyó lo que hace falta.
// - `SUENOS`: al volver a la partida, lo que se soñó (ui/cine_suenos.ts).
// - `VINIERON` y `DEL_DIOS`: el último tramo.
// Las piezas del Libro de Odrán salen de aquí (mundo/libro_hilos.ts). `__sinPiedra` apaga todo el hilo.

export type Par = [string, string];

export interface Huella {
  id: string; zona: string; titulo: Par; texto: Par;
  /** La pieza que se lee y lo que la acompaña (corrimientos en casillas respecto de su sitio). */
  obj: string; v: string; con?: [string, string, number, number][];
  /** Dónde va: junto al hito, en el desvío escondido, o lejos de la entrada. `cerca` la pone a unas casillas de otra huella. */
  sitio: 'hito' | 'desvio' | 'lejos' | { cerca: string; dx: number; dy: number };
  /** Lo que dice la voz de la Marca al leerla la primera vez (no quiere que mires). */
  marca?: Par;
}
export const HUELLAS: Huella[] = [
  { id: 'lapida', zona: 'a1_cementerio', obj: 'cem2_tumba_reventada', v: 'tapa_rota', con: [['cem2_lapida_rota', 'caida', 2.4, -1]], sitio: 'desvio',
    titulo: ['Una piedra boca abajo', 'A Stone Lying Face Down'],
    texto: ['Una tumba reventada. La tierra cayó hacia afuera, como si la hubieran empujado desde abajo. La lápida está boca abajo y pesa demasiado para darle la vuelta. La tocas y tu Marca se enfría. Es la primera vez que se enfría.',
      'A burst grave. The earth fell outward, as if pushed from below. The headstone lies face down and is too heavy to turn. You touch it and your Mark goes cold. It is the first time it has ever gone cold.'],
    marca: ['No mires ahí. Ahí no hay nada tuyo.', 'Do not look there. There is nothing of yours there.'] },
  { id: 'pala', zona: 'a1_cementerio', obj: 'cem2_pala_clavada', v: 'pala_farol', sitio: { cerca: 'lapida', dx: -1.4, dy: -2.2 },
    titulo: ['La pala y el farol', 'The Spade and the Lantern'],
    texto: ['Una pala clavada y un farol colgado del mango. El farol tiene aceite, y el aceite es nuevo. En la madera hay dos letras quemadas: S. O. Alguien viene todavía. Viene de noche y se queda un rato largo. Hay un círculo de cera donde se sienta.',
      'A spade driven into the ground, a lantern hung from its handle. The lantern has oil in it, and the oil is fresh. Two letters are burned into the wood: S. O. Someone still comes here. They come at night and stay a long while. There is a ring of wax where they sit.'] },
  { id: 'maren', zona: 'a1_cementerio', obj: 'cem2_lapida_nombre', v: 'hombros', con: [['cem2_velas_tumba', 'altarcito', 0.2, 1.4]], sitio: { cerca: 'lapida', dx: -1.4, dy: 3 },
    titulo: ['La tumba de al lado', 'The Grave Beside It'],
    texto: ['«Maren». Nada más, ni año ni oficio. Flores frescas, de esas pálidas que no crecen en el páramo. Delante hay dos huecos de rodillas en la tierra, tan hondos que la lluvia ya no los borra. Esta tumba está entera. De aquí no salió nadie.',
      '"Maren". Nothing else, no year, no trade. Fresh flowers, the pale kind that do not grow on the moor. Before it, two hollows left by knees, so deep the rain no longer fills them. This grave is whole. No one came out of here.'] },
  { id: 'nombre', zona: 'a2_nombres1', obj: 'a2_piedra_nombres', v: 'nombres', con: [['cem2_velas_tumba', 'altarcito', 0.1, 1.9]], sitio: 'lejos',
    titulo: ['Tu nombre en la pared de los muertos', 'Your Name on the Wall of the Dead'],
    texto: ['Tu nombre, entero y bien escrito, entre los que ya bajaron. No es de ayer. Las letras tienen un año de polvo y en la última vive una araña. Los otros nombres los talló gente que lloraba, se nota en el pulso. Este lo talló alguien con la mano tranquila, por encargo.',
      'Your name, whole and well spelled, among those who have already gone down. It was not carved yesterday. The letters hold a year of dust and a spider lives in the last one. The other names were cut by people who were weeping, you can see it in the hand. This one was cut by someone calm, on commission.'],
    marca: ['Muchos se llaman como tú.', 'Many share your name.'] },
  { id: 'agua', zona: 'a3_hundida1', obj: 'mon_pila_bautismal', v: 'agua', con: [['cem2_velas_tumba', 'altarcito', -1.1, 1.1]], sitio: 'lejos',
    titulo: ['El agua quieta', 'The Still Water'],
    texto: ['Una pila de piedra con el agua tan quieta que parece vidrio. Te asomas. Está el techo. Está la raíz que cuelga. Está la brasa de tu pecho, encendida, a la altura justa. No la lleva nadie.',
      'A stone basin, its water still as glass. You lean over. There is the ceiling. There is the hanging root. There is the ember of your chest, lit, at just the right height. No one is wearing it.'],
    marca: ['El agua miente. Yo no.', 'Water lies. I do not.'] },
  { id: 'volteadas', zona: 'a4_picos', obj: 'cem2_lapida_rota', v: 'caida', con: [['cem2_lapida_rota', 'caida', 1.9, -0.9], ['cem2_lapida_rota', 'caida', 3.7, -1.7], ['cem2_lapida_rota', 'caida', 1.2, 1.6], ['cem2_lapida_rota', 'caida', 3.1, 0.7]], sitio: 'desvio',
    titulo: ['Las piedras volteadas', 'The Turned Stones'],
    texto: ['Cinco lápidas boca abajo en la nieve, puestas con cuidado. No las tumbó el viento y no es desprecio. En el norte le dan la vuelta a la piedra cuando debajo ya no queda nadie, para que los vivos no le recen a un hueco.',
      'Five headstones lie face down in the snow, set there with care. The wind did not topple them and it is not contempt. In the north they turn the stone when no one is left beneath it, so the living will not pray to a hole.'],
    marca: ['Los vivos hablan demasiado.', 'The living talk too much.'] },
];

export interface Pregunta { id: string; npc: string; acto: number; pide: string; texto: Par; /** Entra en el Libro de Odrán. */ libro?: boolean; /** Solo con esta misión terminada, o sin terminar. */ hecha?: string }
/** «Preguntar por la piedra»: gana la última de la lista que se cumpla. */
export const PREGUNTAS: Pregunta[] = [
  // ---- acto 1: todos saben un pedazo y ninguno lo junta en voz alta
  { id: 'odran1', npc: 'odran', acto: 1, pide: 'lapida', texto: ['Odrán tapa con la mano el renglón que estaba escribiendo. «Hay cuatrocientas piedras en ese camposanto y me las sé todas. Esa la tumbó el viento.» Afuera no se mueve ni una lona. «No vuelvas por ahí.»', 'Odran covers with his hand the line he was writing. "There are four hundred stones in that churchyard and I know them all. The wind knocked that one down." Outside, not a single tent flap moves. "Do not go back there."'] },
  { id: 'lys1', npc: 'lys', acto: 1, pide: 'lapida', libro: true, texto: ['La semana de la cosecha cosí dos mortajas. Una era para Maren, la de las flores. La otra me la pidió el maestre la última tarde, con prisa, y no me dijo para quién. No pregunté. En Santa Oria una aprende a no preguntar.', 'The week of the harvest I sewed two shrouds. One was for Maren, the one with the flowers. The master asked me for the other on the last afternoon, in a hurry, and did not say who it was for. I did not ask. At Santa Oria you learn not to ask.'] },
  { id: 'tomas1', npc: 'tomas', acto: 1, pide: 'lapida', libro: true, texto: ['Tomás dibuja rápido, con el carbón casi acostado. Tierra, y de la tierra una mano. Mira tu mano. Mira el dibujo. Después arranca la hoja, se la mete en la boca y la mastica hasta tragársela.', 'Tomas draws fast, the charcoal almost flat. Earth, and from the earth a hand. He looks at your hand. He looks at the drawing. Then he tears out the page, puts it in his mouth and chews until he swallows it.'] },
  { id: 'brannoc1', npc: 'brannoc', acto: 1, pide: 'lapida', libro: true, texto: ['El maestre me pidió diez clavos largos la víspera de la cosecha y me los devolvió a la semana. Seis estaban derechos. Los otros cuatro, doblados. Llevo treinta años sacando clavos y así no se doblan cuando uno los saca. Se doblan cuando empujan del otro lado.', 'The master asked me for ten long nails on the eve of the harvest and gave them back a week later. Six were straight. The other four were bent. I have pulled nails for thirty years and they do not bend like that when you pull them. They bend when something pushes from the other side.'] },
  { id: 'ysolde1', npc: 'ysolde', acto: 1, pide: 'lapida', texto: ['Echo tres cartas y las tres son la misma. La Muerte. No la del caballo, la otra, la que está de pie. No te asustes, no viene por ti. En la arena hay un pozo donde guardan los nombres. Alguien llegó antes que tú con el que buscas.', 'I lay three cards and all three are the same. Death. Not the one on the horse, the other one, the one standing up. Do not be afraid, it is not coming for you. In the sand there is a well where names are kept. Someone got there before you with the one you are looking for.'] },
  // ---- acto 2: el nombre
  { id: 'nahla2', npc: 'nahla', acto: 2, pide: 'nombre', libro: true, texto: ['Hay gente que paga para que tallen un nombre, porque el muerto les quedó lejos. El tuyo llegó hace un año, con una caravana del norte y una moneda por el trabajo. La guardé porque nunca vi otra igual. Tiene una torre y siete campanas. Dime tú qué pueblo acuña campanas.', 'Some people pay to have a name carved, because their dead lie far away. Yours came a year ago, with a caravan from the north and a coin for the work. I kept it because I have never seen another like it. It has a tower and seven bells. You tell me what town mints bells.'] },
  { id: 'cartografo2', npc: 'cartografo', acto: 2, pide: 'nombre', libro: true, texto: ['Yo leo los mapas con los dedos, y a la gente también. Dame la mano. Tú cavaste. No con pala. Con las uñas. Te volvieron a crecer, pero te crecieron torcidas, todas hacia el mismo lado. Hacia arriba.', 'I read maps with my fingers, and people too. Give me your hand. You dug. Not with a spade. With your nails. They grew back, but they grew back crooked, all of them in the same direction. Upward.'] },
  { id: 'ysolde2', npc: 'ysolde', acto: 2, pide: 'nombre', texto: ['El pozo te dio el nombre. Ahora falta la cara. Busca un agua quieta, bajo tierra, donde no llegue ni una gota. Ve sin compañía. Es de mala educación que otro se dé cuenta primero.', 'The well gave you the name. Now you need the face. Look for still water, underground, where not a single drop falls. Go alone. It is bad manners to let someone else notice first.'] },
  // ---- acto 3: la cara
  { id: 'oya3', npc: 'oya', acto: 3, pide: 'agua', libro: true, texto: ['El agua no se equivoca con la gente. A mi madre la pintaba más vieja, y a los mentirosos los dobla. A ti no te puso. Lo vi una sola vez, con un ahogado que todavía caminaba. No te lo digo para asustarte. En mi cubierta sigues valiendo por dos.', 'Water is never wrong about people. It painted my mother older, and it bends liars. It left you out. I have seen that only once, with a drowned man who was still walking. I am not saying it to frighten you. On my deck you are still worth two.'] },
  { id: 'tlalli3', npc: 'tlalli', acto: 3, pide: 'agua', libro: true, texto: ['No te muevas un momento, que te escucho el pecho. Se oye un horno. No se oye un tambor. He curado a media selva y todos traían un tambor.', 'Hold still a moment while I listen to your chest. I hear a furnace. I do not hear a drum. I have healed half the jungle and every one of them carried a drum.'] },
  { id: 'ixel3', npc: 'ixel', acto: 3, pide: 'agua', libro: true, texto: ['En Santa Oria había una regla para el libro de los difuntos. Nunca se escribía «murió». Se escribía «durmió». El primer abad creía que la otra palabra le da ideas a la tierra. Copié ese libro ocho años. Nunca pensé que alguien fuera a leerlo tan al pie de la letra.', 'At Santa Oria there was a rule for the book of the departed. You never wrote "died". You wrote "slept". The first abbot believed the other word gives the earth ideas. I copied that book for eight years. I never thought anyone would read it so literally.'] },
  { id: 'ysolde3', npc: 'ysolde', acto: 3, pide: 'agua', texto: ['Ya lo sabes. Se te nota en cómo pisas. No lo digas en voz alta, todavía no. En el norte le dan la vuelta a las piedras. Pregúntales por las suyas y van a contestarte por la tuya.', 'You already know. It shows in the way you walk. Do not say it aloud, not yet. In the north they turn their stones. Ask them about theirs and they will answer about yours.'] },
  // ---- acto 4: lo que significa
  { id: 'sigrun4', npc: 'sigrun', acto: 4, pide: 'volteadas', libro: true, texto: ['La piedra se voltea cuando debajo no queda nadie. Si alguien volteó la tuya no fue por desprecio. Fue para dejar de mentirle a quien reza. El que lo hizo sabía muy bien que ya no estabas ahí.', 'The stone is turned when no one is left beneath it. If someone turned yours, it was not contempt. It was to stop lying to whoever prays there. The one who did it knew very well you were gone.'] },
  { id: 'hakon4', npc: 'hakon', acto: 4, pide: 'volteadas', texto: ['Mis perros le ladran a todo lo vivo. A ti te huelen la mano y se echan. Así se echaban en la puerta cuando había un muerto en la casa. No te ofendas. Se echan con respeto.', 'My dogs bark at everything that lives. They smell your hand and lie down. They used to lie down like that at the door when there was a dead man in the house. Do not take offense. They do it with respect.'] },
  { id: 'vigdis4', npc: 'vigdis', acto: 4, pide: 'volteadas', libro: true, texto: ['La primera vez que te cosí metí la aguja y no salió nada. Levanté la cara, te miré, y entonces sí sangraste. Como si te hubieras acordado. No se lo dije a nadie.', 'The first time I stitched you I pushed the needle in and nothing came out. I raised my head, I looked at you, and then you bled. As if you had remembered to. I told no one.'] },
  { id: 'nino4', npc: 'nino_nieve', acto: 4, pide: 'volteadas', texto: ['El niño te mira la mano y después mira la nieve. «Cuando uno se despierta abajo, la madera está fría un rato», dice. «Después ya no. Después uno empuja.»', 'The child looks at your hand and then at the snow. "When you wake up down there, the wood is cold for a while," he says. "Then it is not. Then you push."'] },
  { id: 'ysolde4', npc: 'ysolde', acto: 4, pide: 'volteadas', texto: ['No me preguntes más a mí. Pregúntale al que lleva el libro. Un archivero nunca tira una hoja. La arranca, la dobla y la lleva encima hasta que alguien se la pide.', 'Do not ask me any more. Ask the one who keeps the book. An archivist never throws a page away. He tears it out, folds it and carries it until someone asks for it.'] },
  // ---- acto 5: antes de que Odrán hable
  { id: 'lys5', npc: 'lys', acto: 5, pide: 'lapida', texto: ['Hace un año que quiero decírtelo. Detrás de la oreja izquierda tienes un nudo de hilo blanco. No te lo quites. Es mío. Lo cosí yo.', 'I have wanted to tell you for a year. Behind your left ear there is a knot of white thread. Do not pull it out. It is mine. I sewed it.'], libro: true },
  { id: 'brannoc5', npc: 'brannoc', acto: 5, pide: 'lapida', texto: ['Todavía guardo los cuatro clavos doblados. No sé por qué. Será que me gusta saber que algo empujó y ganó.', 'I still keep the four bent nails. I do not know why. Perhaps I like knowing that something pushed and won.'] },
  { id: 'auren5', npc: 'auren', acto: 5, pide: 'lapida', libro: true, texto: ['Vesperio no cantaba en la capilla. Cantaba en el camposanto, de rodillas, las tres noches antes de la cosecha. Una palabra sola, muchas veces. «Levántate.» Yo creía que se lo decía a sí mismo.', 'Vesperio did not sing in the chapel. He sang in the churchyard, on his knees, the three nights before the harvest. One word, many times. "Rise." I thought he was saying it to himself.'] },
  { id: 'odran5', npc: 'odran', acto: 5, pide: 'lapida', texto: ['Odrán cierra el libro. Es la primera vez que lo ves cerrado. «Déjame llegar vivo a la Fragua», dice. «Después te digo lo de la piedra. Te lo juro por la abadía, que ya no existe, así que júzgalo tú.»', 'Odran closes the book. It is the first time you have seen it closed. "Let me live to see the Forge," he says. "Then I will tell you about the stone. I swear it on the abbey, which no longer exists, so judge for yourself."'] },
  { id: 'odran5b', npc: 'odran', acto: 5, pide: 'lapida', hecha: 'm5t_piedra', texto: ['Me preguntaste una vez qué escribo de noche. Escribía siempre lo mismo. Ahora escribo cosas distintas y se me acaba la tinta.', 'You once asked me what I write at night. I always wrote the same thing. Now I write different things and I run out of ink.'] },
];

export interface Sueno { acto: number; lineas: [number, number, string, string][]; titulo: Par }
/** Lo que se sueña al volver a la partida, uno por vez y en orden (segundos en que entra y sale cada línea). */
export const SUENOS: Sueno[] = [
  { acto: 1, titulo: ['La madera', 'The Wood'], lineas: [
    [0.8, 4.2, 'Sueñas con madera.', 'You dream of wood.'],
    [4.6, 8.4, 'Llueve encima. Cuentas las gotas. No tienes frío.', 'It rains above. You count the drops. You are not cold.'],
    [8.8, 12.8, 'Cuentas un rato muy largo. Nunca te falta el aire.', 'You count for a very long while. You never run out of air.']] },
  { acto: 2, titulo: ['El farol', 'The Lantern'], lineas: [
    [0.8, 4.2, 'Arriba hay un hombre con un farol.', 'Above there is a man with a lantern.'],
    [4.6, 8.2, 'Reza mal. Se salta renglones.', 'He prays badly. He skips lines.'],
    [8.6, 12.8, 'Llega a tu nombre y se queda callado. No se sabe el resto.', 'He reaches your name and falls silent. He does not know the rest.']] },
  { acto: 3, titulo: ['La tierra', 'The Earth'], lineas: [
    [0.8, 4.4, 'Cae la primera palada. Después la segunda.', 'The first spadeful falls. Then the second.'],
    [4.8, 8.6, 'Queda una rendija. Por ahí pasa una estrella roja.', 'One gap is left. Through it a red star passes.'],
    [9.0, 13.0, 'Se le cae un pedazo. Nadie más lo ve.', 'A piece of it falls. No one else sees.']] },
  { acto: 4, titulo: ['Al lado', 'Next Door'], lineas: [
    [0.8, 4.6, 'Al lado alguien canta bajito. Le canta a otra tumba.', 'Next door someone is singing softly. He sings to another grave.'],
    [5.0, 8.4, '«Levántate», dice. «Levántate.»', '"Rise," he says. "Rise."'],
    [8.8, 13.4, 'No es a ti. Pero eres tú quien lo oye.', 'He does not mean you. But you are the one who hears it.']] },
  { acto: 5, titulo: ['La tapa', 'The Lid'], lineas: [
    [0.8, 4.4, 'La tapa se abre. Un viejo suelta la pala.', 'The lid opens. An old man drops his spade.'],
    [4.8, 8.6, 'No grita. Se quita el manto y te lo pone.', 'He does not scream. He takes off his cloak and puts it on you.'],
    [9.0, 13.6, '«Dormiste mucho», dice. Y le crees.', '"You slept a long while," he says. And you believe him.']] },
];

/** La misión del acto 5 (se registra en misiones_historia.ts). */
export const M_PIEDRA = {
  id: 'm5t_piedra', nombre: ['La piedra boca abajo', 'The Stone Lying Face Down'] as Par,
  pedido: ['Vesperio te dijo que tu Marca nunca fue ceniza. Yo lo sé hace un año. Vuelve al camposanto y dale la vuelta a la piedra. Hice mal en ponerla así. No te cuento lo que dice porque no me toca decirlo primero. Cuando la hayas leído, ven. Yo de aquí no me muevo.',
    'Vesperio told you your Mark was never ash. I have known it for a year. Go back to the churchyard and turn the stone over. I was wrong to leave it like that. I will not tell you what it says, because it is not my place to say it first. When you have read it, come back. I am not going anywhere.'] as Par,
  hecho: ['Ya lo leíste.', 'You have read it.'] as Par,
  pistas: [
    { obj: 'cem2_lapida_nombre', v: 'pergamino', texto: ['Le das la vuelta. Pesa como una puerta. Tiene tu nombre, y debajo una fecha, la víspera de la cosecha, y debajo una sola palabra. No dice «murió». Dice «durmió».', 'You turn it over. It weighs like a door. It bears your name, and beneath it a date, the eve of the harvest, and beneath that a single word. It does not say "died". It says "slept".'] as Par },
    { obj: 'cem2_tumba_reventada', v: 'tapa_rota', texto: ['La tapa está entre la tierra, partida en dos. Diez huecos de clavo, cuatro rajados. Por dentro alguien arañó la madera durante horas. Pones los dedos en las marcas. Calzan.', 'The lid lies in the dirt, split in two. Ten nail holes, four of them torn. On the inside someone clawed at the wood for hours. You put your fingers in the marks. They fit.'] as Par },
    { obj: 'cem2_velas_tumba', v: 'altarcito', texto: ['En el fondo del hoyo hay una gota de tierra hecha vidrio, del tamaño de una uña. De ahí salió lo que llevas en el pecho. Mides con la mano hasta la tumba de Maren. Dos palmos.', 'At the bottom of the hole there is a drop of earth turned to glass, no bigger than a fingernail. That is where what you carry in your chest came from. You measure with your hand to Maren\'s grave. Two palms.'] as Par },
  ],
  pregunta: ['Odrán no levanta la cara del libro. «Llegaste con fiebre la víspera de la cosecha y te me moriste en las manos al caer el sol. Te enterré yo. La noche siguiente cayó la brasa, y al amanecer estabas en el borde del hoyo, con tierra en la boca, preguntando la hora. Te dije que habías dormido. Un año te miré pelear por nosotros, y todas las noches escribí la misma mentira con buena letra.»',
    'Odran does not raise his face from the book. "You came with a fever on the eve of the harvest and you died in my hands as the sun went down. I buried you myself. The next night the ember fell, and at dawn you were at the edge of the hole, with earth in your mouth, asking what time it was. I told you that you had slept. For a year I watched you fight for us, and every night I wrote the same lie in my best hand."'] as Par,
  opciones: [
    { texto: ['«Me pusiste tu manto. A un muerto nadie le pone un manto.»', '"You put your cloak on me. No one puts a cloak on the dead."'] as Par,
      hecho: ['Odrán arranca la hoja, la mira por los dos lados y la echa al fuego. Escribe otra. Cuando se seca la tinta te la enseña. Tiene tu nombre y una palabra. «Despertó». El resto lo deja en blanco, y te dice que ese es el pedazo que te toca a ti.', 'Odran tears out the page, looks at both sides and throws it on the fire. He writes another. When the ink is dry he shows it to you. It has your name and one word. "Woke". He leaves the rest blank, and tells you that is the part that belongs to you.'] as Par },
    { texto: ['«Dame las hojas. Lo que soy lo escribo yo.»', '"Give me the pages. What I am, I will write myself."'] as Par,
      hecho: ['Te las da sin discutir. Son muchas, todas iguales, todas con buena letra. Las doblas y las guardas contra la Marca. Odrán se queda con la mano abierta un rato, como quien espera que le devuelvan algo.', 'He hands them over without a word. There are many, all the same, all in his best hand. You fold them and keep them against the Mark. Odran stands a while with his hand open, like someone waiting to be given something back.'] as Par },
  ],
};

/** Vesperio ante la tumba de su madre (solo mientras se hace la misión y después). No cuenta para su línea del epílogo. */
export const V_MADRE: { titulo: Par; lineas: Par[] } = {
  titulo: ['Vesperio, ante la tumba de Maren', 'Vesperio, at Maren\'s grave'],
  lineas: [
    ['Tres noches le canté. Levántate, levántate. Y el cielo me oyó, que es lo peor que le puede pasar a quien reza.', 'Three nights I sang to her. Rise, rise. And the sky heard me, which is the worst thing that can happen to someone who prays.'],
    ['La astilla venía para ella. Cayó dos palmos a la izquierda. ¿Sabes lo que es odiar a alguien por dos palmos?', 'The splinter was meant for her. It fell two palms to the left. Do you know what it is to hate someone over two palms?'],
    ['Te vi salir. Yo estaba ahí, de rodillas, con las flores en la mano. Te vi salir a ti, y me quedé toda la noche esperando que saliera ella.', 'I saw you come out. I was right there, on my knees, with the flowers in my hand. I saw you come out, and I stayed all night waiting for her.'],
    ['Ya no te odio. Desde tan lejos no se puede. Cuando pases por aquí, tráele de las pálidas. Le gustaban.', 'I do not hate you anymore. You cannot, from this far away. When you pass by, bring her the pale ones. She was fond of them.'],
  ],
};

/** Lo que dice cada uno después (se suma a DIALOGOS en juego/piedra.ts): persona, acto, decisión y línea. */
export const DESPUES: { npc: string; acto: number; piedra?: 'perdonar' | 'callar'; texto: Par }[] = [
  { npc: 'odran', acto: 5, piedra: 'perdonar', texto: ['Anoche no escribí nada. Es la primera noche en un año. Dormí.', 'Last night I wrote nothing. It is the first night in a year. I slept.'] },
  { npc: 'odran', acto: 5, piedra: 'callar', texto: ['Escribo tu nombre y se me corre la tinta. Será la humedad.', 'I write your name and the ink runs. It must be the damp.'] },
  { npc: 'lys', acto: 6, texto: ['Te tomo el pulso y encuentro un horno. Ya no me asusta. Hay hornos que calientan una casa entera.', 'I take your pulse and find a furnace. It no longer frightens me. Some furnaces warm a whole house.'] },
  { npc: 'brannoc', acto: 6, texto: ['Fundí los cuatro clavos doblados anoche. Si me dejas, te los pongo en la empuñadura. Para que te acuerdes de quién empujó.', 'I melted down the four bent nails last night. If you let me, I will set them in your grip. So you remember who pushed.'] },
  { npc: 'ysolde', acto: 6, texto: ['Volvió a salir la Muerte de pie. Pero esta vez se está riendo.', 'Death came up again, standing. But this time it is laughing.'] },
  { npc: 'mira', acto: 7, texto: ['Tengo contadas las estrellas de la noche de la cosecha. Falta una muy chica. La llevas tú, y no pienso reclamártela.', 'I have counted the stars from the night of the harvest. One very small one is missing. You carry it, and I do not intend to ask for it back.'] },
  { npc: 'eskel', acto: 7, texto: ['Nosotros siete subimos a buscar al que hace esto y nos morimos arriba. Tú te moriste primero y después subiste. Es mejor orden.', 'The seven of us climbed to find the one who does this and died up here. You died first and then climbed. It is the better order.'] },
  { npc: 'auren', acto: 7, texto: ['Le enseñé la canción para que su madre descansara. Él la cantó al revés, para que volviera. Yo habría hecho lo mismo. Eso es lo que nunca le dije.', 'I taught him the song so his mother could rest. He sang it backwards, so she would return. I would have done the same. That is what I never told him.'] },
];

export interface Viene { id: string; npc: string; /** Se cumple si vino. */ si: { mision?: [string, number]; decision?: [string, string]; hecha?: string }; texto: Par; /** Lo que hay en su sitio si no vino. */ falta: Par; bono: Record<string, number>; que: Par }
/** «Los que vinieron»: la última fogata, al final de las Escaleras. Cada uno está si te lo ganaste, y lo que te da dura hasta el trono. */
export const VINIERON: Viene[] = [
  { id: 'odran', npc: 'odran', si: { decision: ['piedra', 'perdonar'] }, texto: ['Subí contando los escalones. Me perdí en trescientos. No importa, vine a ver, no a contar. Anda. Yo te guardo el sitio junto al fuego.', 'I climbed counting the steps. I lost track at three hundred. It does not matter, I came to see, not to count. Go on. I will keep your place by the fire.'],
    falta: ['Hay un sitio junto al fuego y nadie en él. Alguien dejó un libro cerrado, y se fue.', 'There is a place by the fire and no one in it. Someone left a closed book there, and went away.'], bono: { vida_pct: 10 }, que: ['más vida', 'more life'] },
  { id: 'tomas', npc: 'tomas', si: { mision: ['m1_reliquia', 0] }, texto: ['Tomás tiene la voz chiquita, de poco uso. «Yo te vi salir», dice. «No me asusté.»', 'Tomas has a small voice, seldom used. "I saw you come out," he says. "I was not scared."'],
    falta: ['Un carbón partido y una hoja en blanco. Quien se sentaba aquí nunca aprendió a pedirte nada.', 'A broken piece of charcoal and a blank page. Whoever sat here never learned to ask you for anything.'], bono: { res_todo: 12 }, que: ['más resistencia', 'more resistance'] },
  { id: 'nahla', npc: 'nahla', si: { mision: ['m2_nombres', 0] }, texto: ['Bajé al Pozo antes de venir. Mandé borrar tu nombre. Allá abajo son para los que ya no van a necesitarlo.', 'I went down to the Well before coming here. I had your name erased. Down there they are for those who will not need them anymore.'],
    falta: ['Un vaso de té, frío y lleno. No lo sirvieron para ti.', 'A glass of tea, cold and full. It was not poured for you.'], bono: { def_pct: 25 }, que: ['más defensa', 'more defense'] },
  { id: 'vigdis', npc: 'vigdis', si: { decision: ['vigdis', 'salvar'] }, texto: ['Dame la mano. Tibia. No me importa de dónde sale. Eirik también decía que el calor es prestado y que se devuelve dándolo.', 'Give me your hand. Warm. I do not care where it comes from. Eirik used to say that warmth is borrowed, and you pay it back by giving it.'],
    falta: ['Una lámpara del norte, apagada, y nieve que no se derrite alrededor.', 'A lamp from the north, unlit, and snow around it that does not melt.'], bono: { regen_vida: 14 }, que: ['tus heridas cierran solas', 'your wounds close on their own'] },
  { id: 'oya', npc: 'oya', si: { mision: ['m3_tunde', 0] }, texto: ['Tunde se quedó en el timón y yo vine por los dos. Mi madre cambió su vida para que el mar no me tocara. Tú nunca me pediste nada. Eso se paga.', 'Tunde stayed at the helm and I came for both of us. My mother traded her life so the sea would not touch me. You never asked me for anything. That gets paid back.'],
    falta: ['Una soga enrollada con cuidado, como la dejan los que piensan volver. No volvieron.', 'A rope coiled with care, the way people leave it when they mean to return. They did not.'], bono: { dano_pct: 18 }, que: ['más daño', 'more damage'] },
];
/** Cuántos tienen que haber venido para que te levanten una vez. */
export const LEVANTAN = 3;
export const LEVANTATE: { quien: Par; dicho: Par; marca: Par } = {
  quien: ['Los que vinieron', 'Those who came'],
  dicho: ['Levántate.', 'Rise.'],
  marca: ['Esa palabra ya la oíste una vez. Esta vez es para ti.', 'You have heard that word once before. This time it is meant for you.'],
};

/** Lo que te dice Aun-Saar al cambiar de fase (la primera vez de cada una por pelea): gana la primera que se cumpla. */
export const DEL_DIOS: { fase: 1 | 2; si?: { decision: [string, string] }; pocos?: boolean; texto: Par }[] = [
  { fase: 1, texto: ['Cuando te encontré ya no había nadie. Yo solo entré.', 'When I found you there was no one left. I only walked in.'] },
  { fase: 2, si: { decision: ['vigdis', 'sacrificar'] }, texto: ['Dejaste que ella se enfriara en tu lugar. Eso no te lo enseñé yo. Eso ya lo traías.', 'You let her go cold in your place. I did not teach you that. You brought it with you.'] },
  { fase: 2, si: { decision: ['brasa', 'absorber'] }, texto: ['Ya bebes como yo. Falta que te sientes donde yo.', 'You drink as I do. All that is left is to sit where I sit.'] },
  { fase: 2, si: { decision: ['piedra', 'callar'] }, texto: ['El viejo te mintió por lástima. Yo no te mentí nunca. ¿Quién te quiso mejor?', 'The old man lied to you out of pity. I never lied to you. Which of us loved you better?'] },
  { fase: 2, pocos: true, texto: ['¿Quién te espera abajo? Dime un nombre. Uno.', 'Who waits for you below? Tell me a name. One.'] },
  { fase: 2, texto: ['¿Por qué te sostienen? No tienes nada que darles. Eso no lo entiendo. Explícamelo.', 'Why do they hold you up? You have nothing to give them. I do not understand it. Explain it to me.'] },
];

/** Las dos líneas del epílogo que deja esta historia. */
export const ECO_PIEDRA: Record<'perdonar' | 'callar', Par> = {
  perdonar: ['En el camposanto hay una piedra nueva, de pie. Tiene tu nombre y una sola palabra. «Despertó».', 'In the churchyard there is a new stone, standing. It bears your name and a single word. "Woke".'],
  callar: ['En el camposanto la piedra sigue boca abajo. Odrán va todas las noches con el farol. Nadie le ha dicho que ya puede parar.', 'In the churchyard the stone still lies face down. Odran goes every night with his lantern. No one has told him he can stop.'],
};
/** El reflejo que vuelve (la primera vez que te ves en el agua después de perdonar a Odrán). */
export const REFLEJO: Par = ['En el agua hay alguien. Tarda un momento en parecerse a ti.', 'There is someone in the water. It takes a moment to look like you.'];
export const TEXTO_PIEDRA: Record<'perdonar' | 'callar', Par> = {
  perdonar: ['Perdonaste a Odrán. En su libro dice que despertaste.', 'You forgave Odran. In his book it says you woke.'],
  callar: ['Te llevaste las hojas de Odrán. Lo que eres lo sabes tú.', 'You took Odran\'s pages. What you are is yours to know.'],
};
