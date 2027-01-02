// Quién y qué hay en las Calles: los grupos, los cofres y los nombres de los lugares. Aparte de las medidas (hundida_forma.ts) para poder mover una pelea sin mirar una pared.
import type { Pelea } from './mapas/plano';
import type { P2 } from './hundida_forma';

const N = (es: string, en: string): [string, string] => [es, en];
export interface Grupo { x: number; y: number; quien: [string, number][]; /** en una azotea */ alto?: boolean; op?: Partial<Pelea> }
const A = 'ahogado', B = 'hombre_cienaga', I = 'diablillo', J = 'brujo_diablillo', K = 'cangrejo_cripta', M = 'murcielago_gigante', S = 'hechicera_sangre', /** las damas de la Novia (dama.c3d, novia3d.ts) */ DAMA = (globalThis as any).__noviaPrestada ? {} : { viste: 'dama', visten: true };
/**
 * Los ahogados son los de esa noche: los que no tienen nombre. Con el agua abajo andan por su calle; mientras suenan los tambores no le pegan a nadie, se paran y miran pasar; con el agua arriba están en el fondo, de pie, mirando para arriba.
 * Las azoteas son de los diablillos, que les vaciaron las casas. Los dos mundos no se mezclan: los de arriba no bajan y los de abajo no suben, salvo por una escalera y detrás de uno.
 */
export const PELEAS: Grupo[] = [
  // la calle: el malecón, los Telares, la calzada
  { x: 58, y: 207, quien: [[A, 3]], op: { r: 3.5 } }, { x: 36, y: 181, quien: [[A, 4]], op: { r: 3.5 } }, { x: 37, y: 153, quien: [[A, 3]], op: { r: 3 } }, { x: 20, y: 152, quien: [[K, 4]], op: { r: 2.5 } }, { x: 24, y: 169, quien: [[A, 3]], op: { r: 2 } }, { x: 81.5, y: 172, quien: [[A, 4]], op: { r: 2.5 } }, { x: 72.5, y: 138, quien: [[A, 4]], op: { r: 2.5 } }, { x: 81.5, y: 88, quien: [[A, 4]], op: { r: 2.5 } }, { x: 71.5, y: 74, quien: [[A, 3]], op: { r: 2 } },
  // la plaza y el mercado
  { x: 48, y: 124, quien: [[A, 5]], op: { r: 3.5 } }, { x: 62, y: 124, quien: [[A, 1], [A, 4]], op: { r: 4, calidad: 2, nombre: N('Ixmal, el que Mandó Cerrar', 'Ixmal, Who Ordered the Gates Shut'), id: 'ixmal' } }, { x: 36, y: 78, quien: [[K, 4]], op: { r: 3 } }, { x: 20, y: 82, quien: [[A, 4]], op: { r: 3 } }, { x: 60, y: 79, quien: [[A, 4]], op: { r: 2.5 } }, { x: 17, y: 114, quien: [[B, 3]], op: { r: 3 } },
  // los Tamborileros
  { x: 108, y: 84.5, quien: [[A, 4]], op: { r: 2.5 } }, { x: 122, y: 76, quien: [[A, 3]], op: { r: 2.5 } }, { x: 152, y: 84.5, quien: [[A, 5]], op: { r: 3 } }, { x: 181, y: 86, quien: [[B, 3]], op: { r: 2.5 } }, { x: 122, y: 121, quien: [[A, 4]], op: { r: 2.5 } }, { x: 156, y: 112, quien: [[A, 4]], op: { r: 3 } }, { x: 186, y: 113, quien: [[A, 1], [A, 3]], op: { r: 3, calidad: 1 } }, { x: 112, y: 56, quien: [[K, 4]], op: { r: 3 } },
  // los que vivían del río: ahí lo que hay es barro
  { x: 120, y: 154, quien: [[B, 3]], op: { r: 3.5 } }, { x: 122, y: 178, quien: [[B, 4]], op: { r: 4 } }, { x: 155, y: 156, quien: [[B, 3]], op: { r: 3.5 } }, { x: 184, y: 156, quien: [[A, 4]], op: { r: 3.5 } }, { x: 156, y: 178, quien: [[B, 1], [B, 3]], op: { r: 4, calidad: 1 } }, { x: 188, y: 180, quien: [[A, 5]], op: { r: 4 } }, { x: 120, y: 200, quien: [[K, 5]], op: { r: 4 } }, { x: 155, y: 202, quien: [[A, 4]], op: { r: 4 } },
  // las azoteas
  { x: 49, y: 190, alto: true, quien: [[I, 4]], op: { r: 2.5 } }, { x: 50, y: 162, alto: true, quien: [[I, 3], [J, 1]], op: { r: 2 } }, { x: 51, y: 137, alto: true, quien: [[I, 4]], op: { r: 2.5 } }, { x: 20, y: 141, alto: true, quien: [[I, 3], [J, 1]], op: { r: 3 } }, { x: 31, y: 122, alto: true, quien: [[I, 5]], op: { r: 3 } }, { x: 37, y: 63, alto: true, quien: [[I, 3], [J, 2]], op: { r: 3 } }, { x: 58, y: 64, alto: true, quien: [[M, 4]], op: { r: 3 } },
  { x: 100, y: 70, alto: true, quien: [[I, 4]], op: { r: 3 } }, { x: 137, y: 71, alto: true, quien: [[I, 1], [I, 3], [J, 1]], op: { r: 3, calidad: 2, nombre: N('Zipa, el de los Anillos', 'Zipa of the Rings'), id: 'zipa' } }, { x: 109, y: 99, alto: true, quien: [[I, 3], [J, 1]], op: { r: 3 } }, { x: 133, y: 94, alto: true, quien: [[I, 4]], op: { r: 2 } }, { x: 168, y: 99, alto: true, quien: [[I, 3], [J, 1]], op: { r: 3 } }, { x: 198, y: 97, alto: true, quien: [[M, 5]], op: { r: 4 } }, { x: 192, y: 68, alto: true, quien: [[M, 4]], op: { r: 2 } },
  { x: 104, y: 123, alto: true, quien: [[I, 4]], op: { r: 2.5 } }, { x: 167, y: 123, alto: true, quien: [[I, 4]], op: { r: 2.5 } }, { x: 100, y: 142, alto: true, quien: [[I, 3]], op: { r: 2.5 } }, { x: 165, y: 142, alto: true, quien: [[I, 3], [J, 1]], op: { r: 2.5 } }, { x: 139, y: 165, alto: true, quien: [[I, 4]], op: { r: 2.5 } }, { x: 104, y: 191, alto: true, quien: [[I, 3], [J, 1]], op: { r: 2.5 } }, { x: 170, y: 190, alto: true, quien: [[I, 4]], op: { r: 2.5 } },
  // las damas de la Novia, en el atrio: siguen esperando que vuelva
  { x: 62, y: 38, alto: true, quien: [[S, 2]], op: { r: 2, hace: 'quieto', mira: [0, 1], ...DAMA } }, { x: 94, y: 38, alto: true, quien: [[S, 1], [S, 1]], op: { r: 2, calidad: 1, hace: 'quieto', mira: [0, 1], ...DAMA } },
];
export interface CofreP { x: number; y: number; id: string; alto?: boolean; escondido?: boolean; /** aparece cuando pasa esto en la noche */ de?: string }
export const COFRES: CofreP[] = [
  { x: 24, y: 167, id: 'com_cofre' }, { x: 14, y: 78, id: 'com_cofre' }, { x: 120, y: 53, id: 'com_cofre' }, { x: 205, y: 123, id: 'com_cofre' }, { x: 206, y: 176, id: 'com_cofre' }, { x: 14, y: 128, id: 'com_cofre' }, { x: 180, y: 66, id: 'com_cofre_herrado' },
  { x: 35, y: 104, id: 'com_cofre_herrado', alto: true }, { x: 191, y: 79, id: 'com_cofre_herrado', alto: true }, { x: 171, y: 142, id: 'com_cofre_herrado', alto: true }, { x: 64, y: 67, id: 'com_cofre', alto: true }, { x: 107, y: 47, id: 'com_cofre', alto: true },
  // lo que deja cada uno cuando por fin pasa: el atado de la mujer, el saco del ladrón, lo que alumbra el último farol, lo que guardaba el preso
  { x: 32, y: 127, id: 'com_cofre_herrado', alto: true, de: 'mujer' }, { x: 196, y: 65, id: 'cofre_noble', alto: true, de: 'ladron' }, { x: 205, y: 108, id: 'com_cofre_herrado', de: 'farolera' }, { x: 133, y: 99, id: 'com_cofre_herrado' }, { x: 77, y: 211, id: 'cofre_noble', de: 'todos' },
];
export const LUGARES: { p: P2; r: number; n: [string, string]; d?: [string, string]; que?: 'claro' | 'hito' | 'desvio' }[] = [
  { p: [50, 207], r: 15, n: N('El Malecón', 'The Embankment'), d: N('Cuatro argollas para cuatro barcos. En tres quedó la soga, cortada con prisa.', 'Four rings for four boats. Three still hold their rope, cut in a hurry.'), que: 'hito' },
  { p: [36, 162], r: 16, n: N('Los Telares', 'The Looms'), d: N('En todos los telares la tela quedó a medio hacer, y en todos quedó en la misma fila.', 'On every loom the cloth is half done, and every one stopped at the same row.') },
  { p: [55, 143], r: 7, n: N('El Horno de la Esquina', 'The Corner Oven'), d: N('El pan de esa noche sigue adentro. Al lado hay una puerta con la madera gastada a la altura de una mano chica.', 'That night\'s bread is still inside. Beside it there is a door, its wood worn at the height of a small hand.'), que: 'desvio' },
  { p: [77, 206], r: 9, n: N('La Compuerta', 'The Sluice'), d: N('Dos argollas de hierro, una de cada lado, y nada en el medio.', 'Two iron brackets, one on each side, and nothing between them.') },
  { p: [56, 114], r: 16, n: N('La Plaza del Tambor', 'The Drum Square'), d: N('El cuero está gastado en un solo sitio. Del otro lado está nuevo.', 'The hide is worn in one spot only. On the other side it is new.'), que: 'hito' },
  { p: [38, 77], r: 15, n: N('El Mercado', 'The Market'), d: N('Las balanzas quedaron inclinadas. Alguien iba a cobrar.', 'The scales are still tipped. Someone was about to be paid.') },
  { p: [136, 109], r: 8, n: N('La Casa de los Presos', 'The Prison House'), d: N('Las rejas están dobladas desde afuera.', 'The bars are bent from the outside.'), que: 'desvio' },
  { p: [160, 110], r: 16, n: N('La Calle de los Siete Faroles', 'The Street of Seven Lamps'), d: N('Cinco tienen hollín. Los dos últimos no se usaron nunca.', 'Five are black with soot. The last two were never used.') },
  { p: [150, 160], r: 26, n: N('Los que Vivían del Río', 'Those Who Lived by the River'), d: N('Las redes están dobladas y colgadas. Nadie dobla una red si piensa volver de noche.', 'The nets are folded and hung. No one folds a net if they mean to be back by nightfall.') },
  { p: [200, 68], r: 8, n: N('La Torre de los Vigías', 'The Watchers\' Tower'), d: N('Desde aquí se ve venir todo, menos el agua.', 'From here you can see everything coming, except the water.'), que: 'hito' },
  { p: [110, 56], r: 8, n: N('El Jardín de la Reina', 'The Queen\'s Garden'), d: N('Las flores son de tela. Alguien las sigue cambiando.', 'The flowers are cloth. Someone still changes them.'), que: 'desvio' },
  { p: [55, 54], r: 6, n: N('El Rincón de lo Perdido', 'The Corner of Lost Things'), d: N('Sandalias, una máscara, un remo. La corriente lo deja todo aquí, siempre en el mismo orden.', 'Sandals, a mask, an oar. The current leaves everything here, always in the same order.'), que: 'desvio' },
  { p: [78, 38], r: 16, n: N('El Atrio del Palacio', 'The Palace Court'), d: N('La alfombra baja hasta la calle. Alguien salió y no volvió a subir.', 'The carpet runs down to the street. Someone went out and never came back up.'), que: 'hito' },
];
