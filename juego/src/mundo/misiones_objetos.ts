// Dos encargos cortos de los herreros (objetos de Diablo 2, 29 nov 2026): Brannoc forja en el acto 1 y Barzin abre huecos en
// el acto 2. Cada uno deja un favor guardado en el héroe (`favores`, campo opcional) que se cobra hablando con quien lo dio y
// eligiendo el objeto (ui/objetos_d2_ui.ts). Se suman a MISIONES al importarse (desde actos67).
import { MISIONES, type Mision } from './actos';

const M = (m: Mision & { alMatar?: [string, string] }) => m;
MISIONES.push(
  M({ id: 'm1o_yunque', acto: 1, lateral: true, da: 'brannoc', requiere: ['m1_hambre'], nombre: ['El yunque frío', 'The Cold Anvil'],
    pedido: ['Desde la noche de la brasa mi martillo no muerde. En las Galerías de la mina anda Gorm, el capataz que me robaba el carbón. Lo enterró un derrumbe y sigue picando, dicen, aunque ya no respira. Su pico es del hierro viejo de Velmora. Tráemelo y te templo una pieza tuya como no la templé nunca.', 'Since the night of the ember my hammer will not bite. In the mine Galleries walks Gorm, the foreman who stole my coal. A cave-in buried him and he keeps digging, they say, though he no longer breathes. His pick is old Velmora iron. Bring it to me and I will temper a piece of yours as I never tempered anything.'],
    hecho: ['Ese hierro todavía está caliente, y no por mi fragua. Dame una pieza común de las tuyas, una sola: el hierro no da para más. Cuando quieras, me hablas y la elijo contigo.', 'That iron is still warm, and not from my forge. Give me one plain piece of yours, just one: the iron will not stretch further. Whenever you like, speak to me and we will choose it together.'],
    objetivo: { tipo: 'cazar', zona: 'a1_mina1', monstruo: 'zombi', nombre: ['Gorm, el que Sigue Picando', 'Gorm Who Keeps Digging'], frase: ['«Más abajo está más tibio. Más abajo. Préstame tus manos, que las mías ya no cierran.»', '"Further down it is warmer. Further down. Lend me your hands, mine no longer close."'] },
    // (lo que pasa al matarlo: se lo dice al jugador, que si no no sabe que ya lleva el pico; main.ts lo muestra con la misión cumplida)
    alMatar: ['Gorm se queda quieto con el pico en la mano, como si al fin hubiera llegado abajo. El hierro está tibio. Te lo llevas para Brannoc.', 'Gorm goes still with the pick in his hand, as if he had finally reached the bottom. The iron is warm. You take it for Brannoc.'],
    premio: { forjar: true, oro: 150 },
    comentarios: [{ npc: 'odran', texto: ['Brannoc canta mientras martilla. No lo oía cantar desde antes de la lluvia tibia.', 'Brannoc sings while he hammers. I had not heard him sing since before the warm rain.'] }] }),
  M({ id: 'm2o_taladro', acto: 2, lateral: true, da: 'barzin', requiere: ['m2_saqueador'], nombre: ['El taladro de Hassur', 'Hassur\'s Drill'],
    pedido: ['Los saqueadores de las Ruinas del Sol le sacaron los ojos a la esfinge con un taladro de punta de diamante. El que lo usa se llama Hassur. Ya no vende lo que saca: se lo traga. Quítale el taladro. Con eso abro huecos en lo que tú quieras, piedra para tus piedras.', 'The raiders of the Ruins of the Sun took out the sphinx\'s eyes with a diamond-tipped drill. The one who wields it is called Hassur. He no longer sells what he digs out: he swallows it. Take the drill from him. With it I can open sockets in whatever you want, stone for your stones.'],
    hecho: ['La punta está roja por dentro. No es óxido. Trae lo que quieras abrir y lo abro; una sola pieza, que esta punta no aguanta dos.', 'The tip is red on the inside. It is not rust. Bring what you want opened and I will open it; just one piece, this tip will not take two.'],
    objetivo: { tipo: 'cazar', zona: 'a2_ruinas', monstruo: 'saqueador', nombre: ['Hassur el del Taladro', 'Hassur of the Drill'], frase: ['«Tus ojos. ¿Me los prestas? Brillan más que los de la esfinge.»', '"Your eyes. Will you lend them? They shine brighter than the sphinx\'s."'] },
    alMatar: ['Hassur suelta el taladro. La punta gira un poco más, sola, y se detiene. Te lo llevas para Barzin.', 'Hassur lets go of the drill. The tip turns a little longer, by itself, and stops. You take it for Barzin.'],
    premio: { huecos: true, oro: 400 },
    comentarios: [{ npc: 'qadir', texto: ['Barzin no deja que nadie toque ese taladro. Dice que de noche gira solo.', 'Barzin will not let anyone touch that drill. He says at night it turns by itself.'] }] }),
);
