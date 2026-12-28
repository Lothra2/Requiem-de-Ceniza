// El Bosque de los Ahorcados: el mundo abierto entre el Páramo y la mina. Lo que se talla por código (los árboles con su carga, las cintas, el roble, la cabria, la carbonera) se anota en `extra.bosque` y lo arma guion_bosque.ts.
import type { DefZona } from '../../mundo/zona';
import type { ArbolP, CintaP, ObraBosque, TallaP } from '../guion_bosque';
import { AGUA, Plano, PISO, VANO, type P2 } from './plano';

/** Con qué se pinta el piso (temas3d.ts, `bosque`). */
const HOJAS = 0, SENDA = 1, CAMINO = 2, RIPIO = 3, LAJA = 4, CLARO = 5, CENIZA = 6;
const mina = (p: Plano) => (p.extra.mina ??= { cuadros: [], forros: [], vias: [], vetas: [], ruedas: [], faroles: [], jaulas: [], barandas: [], andamios: [], rejas: [], muebles: [] });
const obra = (p: Plano): ObraBosque => (p.extra.bosque ??= { arboles: [], cintas: [], tallas: [], zapatos: [], ralo: [], zonas: [] });
/** Una línea de puntos, suave y pareja (cada `paso` celdas). */
function suave(L: P2[], paso = 0.5): P2[] { const o: P2[] = [], n = L.length, P = (i: number) => L[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let k = 0; k < m; k++) { const t = k / m, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(L[n - 1]); return o; }
/** Una huella de camino por una curva suave: `r` a cada lado del medio. */
function pisa(p: Plano, L: P2[], r: number, mat: number) { for (const q of suave(L, 0.7)) for (let y = Math.floor(q[1] - r); y <= q[1] + r; y++) for (let x = Math.floor(q[0] - r); x <= q[0] + r; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) < r) p.mat[p.i(x, y)] = mat; }
/** La vía vieja, con lo que le falta. */
function tiende(p: Plano, L: P2[], op: { tope?: 'ini' | 'fin' | 'los dos'; falta?: [number, number][] } = {}) { mina(p).vias.push({ L: suave(L), ...op }); }
/** Un árbol puesto a mano. `lado`: hacia dónde echa el brazo (1 la derecha de la pantalla); `cuelga`: qué lleva en cada uno de sus tres puntos, de adentro hacia afuera. */
function arbol(p: Plano, que: ArbolP['que'], x: number, y: number, op: Partial<ArbolP> = {}) { const g = que === 'horca' ? 2 : que === 'raigon' ? 3 : 1; p.pon('m3_tapa', que, [x, y], { h: [g, g], bloquea: true }); obra(p).arboles.push({ que, x, y, ...op }); }
/** Cintas atadas de punta a punta, en celdas y con su alto. */
const cinta = (p: Plano, a: [number, number, number], b: [number, number, number], op: Partial<CintaP> = {}) => obra(p).cintas.push({ a, b, ...op });
/** Algo tallado para este bosque (guion_bosque.ts), con las celdas que ocupa. */
function talla(p: Plano, que: TallaP['que'], x: number, y: number, h: P2, op: Partial<TallaP> & { pasa?: boolean } = {}) { if (!op.pasa) p.pon('m3_tapa', que, [x, y], { h, bloquea: true }); obra(p).tallas.push({ que, x, y, ...op }); }

/**
 * Se entra por el sur, por donde bajaban las carretas. La ruta clara sigue los rieles: el claro del carro, el cruce de la horca, el puente y el roble; de ahí, el cementerio de los mineros y la boca de la mina. Todo lo demás sale
 * de ese camino y vuelve a él: al oeste la cabaña, el pino que se tumba sobre el barranco, la capilla de las cintas y el sendero que no sale; al sur la carbonera y el campamento de los que cobran el paso; al este el vado,
 * la cascada y los lobos; arriba, el círculo. Los faroles son de la mina, las velas de la capilla, las brasas de la carbonera: de lejos, el color de la luz ya dice a dónde se va.
 */
export function bosque(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'bosque', '', semilla, { W: 220, H: 200 }), B = obra(p);
  // ---------------------------------------------------------------- la ruta de los rieles
  p.tunel([[5, 168], [16, 168]], 8, SENDA).punto('S', 7, 168).camara('E', 26, 167, 10, HOJAS);
  p.tunel([[32, 166], [44, 162], [56, 158]], 9, HOJAS).camara('A', 70, 154, 11.5, HOJAS, { an: 1.15 });
  p.tunel([[78, 151], [90, 143]], 9, HOJAS).camara('X', 101, 136, 12, HOJAS);
  p.tunel([[104, 128], [106, 118], [106, 112]], 9, HOJAS).tunel([[106, 98], [105, 90], [104, 80]], 9.5, HOJAS); // (el pasillo de los ahorcados)
  p.camara('O', 104, 56, 22, HOJAS);
  p.tunel([[120, 50], [132, 44], [146, 40], [154, 40]], 9, HOJAS).camara('C', 166, 40, 13.5, HOJAS, { an: 1.1 });
  p.tunel([[174, 34], [184, 30]], 9, HOJAS).camara('M', 194, 27, 14.5, SENDA, { an: 1.1 }).tunel([[196, 20], [196, 11]], 9, SENDA).punto('m', 196, 11);
  // ---------------------------------------------------------------- el oeste: la cabaña, el pino, la capilla y la niebla
  p.tunel([[52, 156], [48, 148], [44, 142]], 6.5, HOJAS).camara('D', 38, 136, 11.5, HOJAS);
  p.tunel([[30, 140], [18, 142], [12, 150]], 5, HOJAS).camara('y', 11, 152, 5.5, HOJAS); // (detrás de los cueros: el escondite del leñador)
  p.tunel([[46, 132], [58, 126], [76, 124], [92, 130]], 6, HOJAS); // (la cornisa del barranco, de la cabaña al cruce)
  p.tunel([[38, 126], [40, 118]], 6.5, HOJAS).camara('d', 41, 116, 5.5, HOJAS).camara('u', 41, 92, 6, HOJAS);
  p.tunel([[42, 88], [48, 80], [52, 74]], 6.5, HOJAS).camara('P', 57, 68, 11, HOJAS).tunel([[66, 66], [76, 62], [84, 60]], 7, HOJAS);
  p.camara('z', 80, 78, 5.5, HOJAS).tunel([[78, 66], [80, 74]], 4.5, HOJAS); // (el arca que cuelga)
  p.tunel([[50, 62], [46, 54]], 6, HOJAS).camara('n', 44, 47, 7.5, HOJAS); // la niebla: tres claros iguales, y en cada uno tres salidas
  p.tunel([[38, 44], [28, 42]], 5.5, HOJAS).camara('ñ', 21, 41, 7, HOJAS).tunel([[21, 34], [23, 26]], 5.5, HOJAS).camara('q', 25, 20, 7, HOJAS).tunel([[19, 18], [13, 13]], 5, HOJAS).camara('F', 9, 9, 7, HOJAS);
  for (const L of [[[46, 40], [48, 28]], [[51, 46], [64, 44]], [[16, 46], [10, 56]], [[14, 38], [5, 32]], [[31, 18], [42, 12]], [[26, 26], [34, 32]]] as P2[][]) p.tunel(L, 5, HOJAS); // (los que no salen)
  // ---------------------------------------------------------------- el sur: la carbonera y el campamento
  p.tunel([[99, 146], [94, 158], [90, 168]], 6.5, HOJAS).camara('K', 85, 181, 12.5, CENIZA);
  p.tunel([[74, 182], [62, 184], [52, 190]], 4.5, HOJAS).camara('h', 46, 190, 5.5, HOJAS); // (el tronco hueco)
  p.tunel([[97, 183], [112, 186], [126, 180], [138, 168]], 6, HOJAS);
  p.tunel([[112, 138], [124, 142], [134, 146]], 8, HOJAS).camara('B', 150, 154, 16.5, SENDA);
  p.tunel([[160, 144], [170, 136], [180, 126]], 7, HOJAS).camara('V', 188, 118, 13, RIPIO, { an: 1.15 });
  // ---------------------------------------------------------------- el este: el arroyo, la cascada, los lobos
  p.tunel([[219, 106], [208, 110], [198, 114]], 6, RIPIO, AGUA).tunel([[178, 119], [168, 116], [158, 109]], 6, RIPIO, AGUA);
  p.tunel([[180, 126], [172, 128], [164, 124]], 4.5, RIPIO).camara('w', 160, 121, 5, LAJA); // (detrás de la cascada)
  p.tunel([[192, 106], [198, 96], [198, 88]], 7, HOJAS).camara('L', 197, 74, 14, CLARO);
  p.tunel([[207, 68], [212, 60]], 5, HOJAS).camara('G', 211, 54, 6.5, SENDA).tunel([[207, 48], [200, 44], [188, 42], [178, 42]], 4.5, HOJAS);
  p.tunel([[186, 66], [178, 56], [172, 50]], 6.5, HOJAS);
  p.tunel([[124, 62], [136, 70]], 6.5, HOJAS).camara('J', 147, 76, 10.5, CLARO).tunel([[156, 78], [168, 82], [184, 78]], 6.5, HOJAS); // (el paso de los ojos: del roble a los lobos)
  p.tunel([[164, 160], [176, 166], [186, 172]], 6.5, HOJAS).camara('f', 199, 174, 13.5, HOJAS, { an: 1.1 }).tunel([[204, 162], [208, 148], [200, 132], [194, 128]], 5.5, HOJAS); // (la fila)
  // ---------------------------------------------------------------- arriba: el círculo
  p.tunel([[136, 42], [134, 34], [130, 28]], 6.5, HOJAS).camara('Z', 127, 17, 13, CLARO);
  p.tunel([[96, 36], [90, 28]], 6.5, HOJAS).camara('T', 82, 20, 10.5, HOJAS).tunel([[92, 15], [104, 12], [115, 14]], 6, HOJAS); // (el árbol de las campanillas)
  // ---------------------------------------------------------------- el barranco parte el bosque en dos
  p.tunel([[1, 100], [24, 103], [50, 105], [78, 104], [106, 105], [130, 103], [150, 105]], 15, 0, VANO).hueco(152, 106, 8, 7);
  p.roer(1.5); p.extra.vano = { hondo: 9 };
  // lo que el arroyo cruza se pisa: agua a los tobillos por el vado
  for (const q of suave([[199, 114], [192, 117], [184, 119], [177, 119]], 0.5)) for (let y = Math.floor(q[1] - 4); y <= q[1] + 4; y++) for (let x = Math.floor(q[0] - 4); x <= q[0] + 4; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) < 3.4) p.som[p.i(x, y)] = 1;
  const borde = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < l; d += 0.25) { const x = a[0] + ((b[0] - a[0]) * d) / l, y = a[1] + ((b[1] - a[1]) * d) / l; if (p.es(x, y) !== PISO) return [x, y]; } return b; };
  p.puente(borde([106, 122], [106, 90]), borde([106, 88], [106, 122]), 5, { cae: 0.45, patas: 9, falta: 0.05 });
  p.cuestas([['S', 2.4], ['E', 2.4], ['A', 3], ['X', 3.6], [[106, 118], 4], [[106, 92], 4.6], [[104, 80], 5], ['O', 5.6], [[132, 44], 6], ['C', 5.8], ['M', 6.6], ['m', 6.6], ['D', 3.4], ['y', 3], ['d', 3.6], ['u', 4.4], ['P', 5], ['z', 5], ['n', 1.4], ['ñ', 0.8], ['q', 1.1], ['F', 4], ['K', 2.2], ['h', 1.8], [[126, 180], 2.2], ['B', 3.2], [[172, 134], 2], ['V', 0.7], ['w', 0.6], [[219, 106], 1.4], [[168, 116], 0.4], [[198, 92], 2.2], ['L', 3.6], ['G', 3.2], ['Z', 8.6], [[134, 34], 7], ['J', 4.6], ['f', 2.6], [[208, 148], 2], ['T', 6.6], [[104, 12], 7.4]]);
  p.extra.hierba = [0.13, 0.05, 0.03, 0.06, 0.1, 0.9, 0]; p.extra.sube = (x: number, y: number) => 1 + 3.4 * Math.max(0, Math.min(1, (x - 176) / 10)) * Math.max(0, Math.min(1, (24 - y) / 8)); // (la loma de la mina es de roca y sube de verdad)

  // ---------------------------------------------------------------- lo que se pisó tantas veces
  const RUTA: P2[] = [[8, 168], [18, 168], [30, 166], [44, 162], [57, 158], [70, 155], [80, 150], [90, 143], [101, 137], [105, 128], [106, 116]], RUTA2: P2[] = [[106, 96], [105, 88], [104, 79], [105, 70], [111, 60], [121, 51], [133, 44], [147, 40], [160, 38], [172, 35], [184, 30], [193, 25], [196, 17], [196, 9]];
  pisa(p, RUTA, 2.9, CAMINO); pisa(p, RUTA2, 2.9, CAMINO); p.disco('A', 6, PISO, SENDA); p.disco('X', 6, PISO, SENDA); p.disco('M', 9, PISO, CAMINO); p.disco('B', 10, PISO, CAMINO); p.disco('K', 9, PISO, CENIZA);
  for (const L of [[[53, 156], [48, 148], [40, 138]], [[38, 128], [40, 118]], [[46, 132], [58, 126], [76, 124], [94, 131]], [[42, 90], [48, 80], [56, 70]], [[62, 67], [76, 62], [90, 58]], [[54, 64], [46, 53], [44, 47], [30, 42], [21, 41], [22, 28], [25, 20], [16, 15], [9, 9]], [[99, 146], [94, 158], [88, 174]], [[92, 184], [112, 186], [126, 180], [140, 166]], [[110, 138], [124, 142], [142, 151]], [[156, 146], [170, 136], [181, 124]], [[191, 108], [198, 96], [197, 80]], [[190, 68], [178, 56], [170, 46]], [[136, 42], [133, 33], [128, 22]], [[206, 68], [212, 58]], [[122, 61], [136, 70], [158, 79], [184, 78]], [[162, 159], [176, 166], [190, 173]], [[205, 164], [208, 148], [199, 131]], [[98, 40], [90, 28], [84, 22], [94, 15], [106, 12], [120, 15]]] as P2[][]) pisa(p, L, 1.7, SENDA);
  p.disco('O', 8, PISO, SENDA); p.disco('Z', 6.5, PISO, LAJA); p.disco('P', 4.5, PISO, LAJA);

  // qué monte es cada parte: tocones donde trabajó el leñador, abedules en la niebla, pinos arriba y con los lobos
  for (const [que, x, y, r] of [['tala', 38, 136, 17], ['tala', 85, 181, 19], ['tala', 194, 27, 12], ['abedul', 26, 36, 30], ['abedul', 57, 68, 12], ['pinar', 197, 74, 24], ['pinar', 127, 20, 24], ['pinar', 82, 20, 16], ['pinar', 199, 174, 22]] as const) B.zonas.push({ que, x, y, r });

  // ---------------------------------------------------------------- salidas y sitios con nombre
  p.salida('a1_paramo', 'S', 'camino', [1, 0], 6).entrada('n', [14, 168]); p.salida('a1_mina1', 'm', 'cueva', [0, 1], 6);
  p.lugar('F', 6.5, ['El nicho de las cintas', 'The Ribbon Niche'], ['Cada cinta atada aquí es el nombre de un ahorcado. La última quedó sin atar.', 'Every ribbon tied here is the name of a hanged man. The last one was never tied.'], 'desvio');
  p.lugar('O', 19, ['El Roble de las Sogas', 'The Oak of Ropes'], ['Los zapatos están en fila, por tamaño. Alguien los ordena.', 'The shoes stand in a row, by size. Someone keeps them in order.'], 'hito');
  p.lugar('A', 11, ['El Carro del Pan', 'The Bread Cart'], ['Las carretas entraban cargadas de pan. Salían de noche, con la lona puesta.', 'The carts came in loaded with bread. They left at night, with the canvas down.']);
  p.lugar('X', 11, ['El Cruce de la Horca', 'Gallows Cross'], ['Tres sogas. La del medio la cambian cada tanto.', 'Three ropes. The middle one gets replaced now and then.']);
  p.lugar([105, 105], 8, ['El Puente', 'The Bridge'], ['Debajo cuelgan los que no quisieron cruzar.', 'Below it hang the ones who refused to cross.']);
  p.lugar('D', 10, ['La Cabaña del Leñador', 'The Woodcutter\'s Cabin'], ['Dos platos en la mesa. Uno está tapado con el otro, para que no se enfríe.', 'Two plates on the table. One covers the other, to keep it warm.']);
  p.lugar('K', 11, ['La Carbonera', 'The Charcoal Mound'], ['Hace un mes que nadie la atiende. Sigue humeando.', 'No one has tended it for a month. It still smokes.']);
  p.lugar('B', 14, ['Los que Cobran el Paso', 'The Toll Keepers'], ['Colgaron a uno de los suyos por hablar de la campana.', 'They hanged one of their own for talking about the bell.']);
  p.lugar('V', 11, ['El Vado de los Zapatos', 'Shoe Ford'], ['El agua trae zapatos. Nunca el par.', 'The water brings shoes. Never the pair.']);
  p.lugar('L', 13, ['El Claro de los Lobos', 'Wolves\' Clearing'], ['No comen de los que cuelgan. Ni ellos.', 'They do not feed on the ones who hang. Not even they.']);
  p.lugar('P', 10, ['La Capilla de las Cintas', 'The Chapel of Ribbons'], ['Las blancas las ataron las madres. Las rojas no las ató nadie.', 'The white ones were tied by mothers. No one tied the red ones.']);
  p.lugar('n', 7, ['El Sendero que no Sale', 'The Path That Does Not Leave']);
  p.lugar('Z', 12, ['Las Doce que Esperan', 'The Twelve Who Wait'], ['Doce piedras y, en el medio, dos huellas gastadas de tanto esperar de pie.', 'Twelve stones and, in the middle, two footprints worn down by all that standing and waiting.']);
  p.lugar('C', 12, ['Las Cruces de la Mina', 'The Mine Crosses'], ['Cuarenta y una cruces. Ninguna tiene a nadie debajo.', 'Forty-one crosses. No one lies beneath any of them.']);
  p.lugar('M', 13, ['La Cabria', 'The Headframe'], ['La rueda gira sola cuando abajo alguien tira de la soga.', 'The wheel turns by itself when someone below pulls the rope.'], 'hito');
  p.lugar('J', 10, ['El Paso de los Ojos', 'The Pass of Eyes'], ['Primero se ven los ojos. Después ya da igual.', 'First you see the eyes. After that it does not matter.']);
  p.lugar('f', 12, ['La Fila', 'The Queue'], ['Hicieron fila. La soga es una sola.', 'They queued. There is only one rope.']);
  p.lugar('T', 10, ['El Árbol de las Campanillas', 'The Tree of Little Bells'], ['Eran de las ovejas. Las colgó la pastora, para que se callara la otra.', 'They belonged to the sheep. The shepherdess hung them up to drown out the other one.']);
  p.lugar('w', 5, ['Detrás del Agua', 'Behind the Water'], ['Aquí se escondía uno. Escuchó la campana igual.', 'A man hid here. He heard the bell all the same.'], 'desvio').lugar('y', 5, ['El Escondite', 'The Hideout'], ['Pan duro para un mes. No llegó a morder el primero.', 'Hard bread for a month. He never bit into the first loaf.'], 'desvio').lugar('h', 5, ['El Tronco Hueco', 'The Hollow Trunk'], ['Cabe una persona sentada. Todavía está.', 'It fits one person, sitting. She is still there.'], 'desvio').lugar('G', 6, ['La Guarida', 'The Den'], ['Huesos de ciervo y una campanilla de oveja, limpia de tanto lamerla.', 'Deer bones, and a sheep bell licked clean.'], 'desvio');
  // las pistas de «Los que cuelgan»: tres árboles, lejos uno del otro
  p.marca('caza', [152, 38]).marca('caza', [60, 60]).marca('caza', [176, 60]);

  void CLARO; return p;
}
