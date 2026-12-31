// Todo lo que se lee del que te estudia (estudia3d.ts), en español y en inglés, junto para corregirlo de una vez.
//
// OJO, LO QUE SIGUE TOCA EL SECRETO (mundo/piedra.ts: el que no lo leyó, que no lo lea acá). Son los que oyeron la palabra que Vesperio cantó en el camposanto y se levantaron sin brasa, y en Sahrim los que el Pozo dejó sin nombre. Andan,
// pero nada los sostiene: copian cómo caminas, cómo te sientas y cómo pegas porque creen que ahí está lo que a ellos les falta. No está ahí. Lo que tiene en pie al héroe es la gente que lo espera, y Ansel, el de la tumba del otro lado, lo
// entiende al caer. Nada de esto se dice: se lee «dormía a tu lado» y quien después junte las piedras vuelve a acordarse de él.
export type Par = [string, string];

/** Lo que llevaba encima el que cae en cada tierra: el nombre de la cosa y su línea. */
export const LLEVABA: Record<string, [Par, Par]> = {
  a1_guarida1: [['Una cuchara de palo', 'A Wooden Spoon'], ['Gastada hasta el mango. Cavó con ella. Cavó hacia arriba.', 'Worn down to the handle. He dug with it. He dug upward.']],
  a1_guarida: [['Un rosario de semillas', 'A Rosary of Seeds'], ['Tiene un nudo por cada noche que llevaba despierto. Se le acabó el hilo.', 'One knot for every night he had been awake. He ran out of thread.']],
  a1_pastor: [['Un cencerro relleno de lana', 'A Sheep Bell Stuffed with Wool'], ['Fue pastor. No quería que lo oyeras venir, y tampoco quiso soltarlo.', 'He was a shepherd. He did not want you to hear him coming, and he would not let it go either.']],
  a1_mina1: [['Una lámpara de minero', 'A Miner\'s Lamp'], ['Tiene aceite y mecha nueva. La llevó apagada todo el camino.', 'It has oil and a fresh wick. He carried it dark the whole way.']],
  a1_mina2: [['Un jornal sin cobrar', 'An Unclaimed Wage'], ['La fecha es de hace tres inviernos. Nadie le avisó que ya podía dejar de bajar.', 'It is dated three winters ago. No one told him he could stop going down.']],
  a1_cripta: [['Dos monedas de Santa Oria', 'Two Coins from Santa Oria'], ['Se las habían puesto en los ojos. Se las quitó para mirarte.', 'They had been laid on his eyes. He took them off to look at you.']],
  a1_abadia1: [['Un voto de silencio', 'A Vow of Silence'], ['Firmado y con lacre. La tira en la quijada no era para callarlo. Se la dejó puesta él.', 'Signed and sealed. The strip around his jaw was not there to hush him. He chose to keep it on.']],
  a1_abadia2: [['Una hoja de canto', 'A Leaf of Song'], ['Tiene una sola palabra, muchas veces, tachada todas las veces. Abajo dice: «Yo también la oí».', 'It holds a single word, many times over, struck out every time. At the bottom: "I heard it too."']],
  a1_cata1: [['Un hueso con su nombre', 'A Bone with His Name'], ['Lo dejaba en su nicho cuando salía a buscarte, para saber a dónde volver.', 'He left it in his niche whenever he went out to find you, so he would know where to come back to.']],
  a1_pozo: [['Sus manos', 'His Hands'], ['Quemadas hasta la muñeca. Las metió en la brasa, a ver si a él también le prendía.', 'Burned to the wrist. He put them into the ember, to see if it would light in him too.']],
  a2_escarabajos: [['Una sandalia de niño', 'A Child\'s Sandal'], ['Llena de arena de hace cien años. Nadie le dijo que ya podía soltarla.', 'Full of sand a hundred years old. No one told him he could let it go.']],
  a2_nombres1: [['Una esquirla de la pared', 'A Sliver of the Wall'], ['Tiene tu nombre. Lo leyó antes de verte la cara. Te estaba esperando.', 'It bears your name. He read it before he ever saw your face. He was waiting for you.']],
  a2_nombres2: [['Una tablilla lisa', 'A Blank Tablet'], ['Tuvo un nombre. Por eso estaba aprendiendo el tuyo.', 'It held a name once. That is why he was learning yours.']],
  a2_sol: [['Un espejo de bronce', 'A Bronze Mirror'], ['Ensayaba frente a él tu manera de pararte. Le había tapado la parte de la cara.', 'He practiced the way you stand in front of it. He had covered the part where his face would be.']],
  a2_tumbas1: [['Canela en un pañuelo', 'Cinnamon in a Cloth'], ['A los demás los hace dormir. A él ya no.', 'It puts the others to sleep. It no longer worked on him.']],
  a2_tumbas2: [['Un retazo de tu sombra', 'A Scrap of Your Shadow'], ['Doblado con cuidado, como ropa ajena. No le quedaba.', 'Folded with care, like someone else\'s clothes. It did not fit him.']],
};
/** El que dejaste vivo tres tierras. */
export const ANSEL = {
  nombre: ['Ansel, el que Dormía a tu Lado', 'Ansel, Who Slept Beside You'] as Par,
  cosa: [['Un clavo largo, doblado', 'A Long Nail, Bent'], ['Doblado desde adentro. Lo llevaba colgado del cuello, como quien guarda una llave.', 'Bent from the inside. He wore it around his neck, the way one keeps a key.']] as [Par, Par],
  vuelve: ['Ya camino como tú. Ya me siento como tú. ¿Qué me falta?', 'I walk like you now. I sit like you now. What am I missing?'] as Par,
  /** `A`, `B` y `C` son las tierras donde lo dejaste ir. */
  donde: ['Te vi en {A}. Te vi en {B}. En {C} casi te toco.', 'I saw you in {A}. I saw you in {B}. In {C} I almost touched you.'] as Par,
  medio: ['Ese también me lo sé.', 'I know that one too.'] as Par,
  gana: ['Acuéstate. Yo sigo.', 'Lie down. I will go on from here.'] as Par,
  cae: ['Ah. Era eso. A ti te esperan.', 'Ah. So that was it. Someone is waiting for you.'] as Par,
};
export const AVISOS = {
  /** el nombre que lleva encima mientras no tiene uno */ sin: ['El que te estudia', 'The One Who Studies You'] as Par,
  /** la primera vez que le esquiva el poder que más usa */ sabe: ['Ese poder ya te lo vio. Lo está esperando. Prueba con otro.', 'He has seen you use that one. He is waiting for it. Try another.'] as Par,
  escapa: ['Se fue herido. Se va a acordar.', 'He got away, wounded. He will remember.'] as Par,
  duerme: ['El que te estudiaba se acostó. Llevaba algo encima.', 'The one who studied you lay down. He was carrying something.'] as Par,
  titulo: ['Lo que llevaba encima', 'What He Carried'] as Par,
};
