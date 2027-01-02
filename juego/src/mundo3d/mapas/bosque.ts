// El Bosque de los Ahorcados: el mundo abierto entre el Páramo y la mina. Lo que se talla por código (los árboles con su carga, las cintas, el roble, la cabria, la carbonera) se anota en `extra.bosque` y lo arma guion_bosque.ts.
import type { DefZona } from '../../mundo/zona';
import type { ArbolP, CintaP, ObraBosque, TallaP } from '../guion_bosque';
import { AGUA, Plano, PISO, VANO, type P2 } from './plano';

/** Con qué se pinta el piso (temas3d.ts, `bosque`). */
const HOJAS = 0, SENDA = 1, CAMINO = 2, RIPIO = 3, LAJA = 4, CLARO = 5, CENIZA = 6, SOMBRA = 7;
const mina = (p: Plano) => (p.extra.mina ??= { cuadros: [], forros: [], vias: [], vetas: [], ruedas: [], faroles: [], jaulas: [], barandas: [], andamios: [], rejas: [], muebles: [] });
const obra = (p: Plano): ObraBosque => (p.extra.bosque ??= { arboles: [], cintas: [], tallas: [], zapatos: [], ralo: [], zonas: [] });
/** Una línea de puntos, suave y pareja (cada `paso` celdas). */
function suave(L: P2[], paso = 0.5): P2[] { const o: P2[] = [], n = L.length, P = (i: number) => L[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let k = 0; k < m; k++) { const t = k / m, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(L[n - 1]); return o; }
/** Una huella de camino por una curva suave: `r` a cada lado del medio. */
function pisa(p: Plano, L: P2[], r: number, mat: number) { for (const q of suave(L, 0.7)) for (let y = Math.floor(q[1] - r); y <= q[1] + r; y++) for (let x = Math.floor(q[0] - r); x <= q[0] + r; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) < r) p.mat[p.i(x, y)] = mat; }
/** La vía vieja, con lo que le falta. */
function tiende(p: Plano, L: P2[], op: { tope?: 'ini' | 'fin' | 'los dos'; falta?: [number, number][] } = {}) { mina(p).vias.push({ L: suave(L), ...op }); }
/** Hacia dónde echa el brazo un árbol: a la derecha de la pantalla, por el eje x, hacia la cámara, por el eje y, a la izquierda, o para atrás por x. */
const DER = 0, POR_X = -Math.PI / 4, ACA = -Math.PI / 2, POR_Y = (-3 * Math.PI) / 4, IZQ = Math.PI, POR_MENOS_X = (3 * Math.PI) / 4;
/** Un árbol puesto a mano. `cuelga`: qué lleva en cada uno de sus tres puntos, de adentro hacia afuera ('cuerpo', 'soga', 'cortada', nada, o el grupo que se descuelga de ahí). */
function arbol(p: Plano, que: ArbolP['que'], x: number, y: number, op: Partial<ArbolP> = {}) { { const n = p.en.n, d = n && (x - n[0] + y - n[1]) / 2; if (n && que !== 'horca' && que !== 'raigon' && !op.cuelga && !(globalThis as any).__campoViejo && d > 0.4 && d < 11 && Math.abs(x - n[0] - y + n[1]) / 2 < 3.4) return; } /* (en El Sendero que no Sale no va ninguno delante de uno: el tronco se deshacía en un cuadrado de puntos al lado del perro) */ const g = que === 'horca' ? 2 : que === 'raigon' ? 3 : 1; p.pon('m3_tapa', que, [x, y], { h: [g, g], bloquea: true }); obra(p).arboles.push({ que, x, y, ...op }); }
/** Una horca viva: el árbol y su brazo por encima del camino. */
const horca = (p: Plano, x: number, y: number, giro: number, cuelga: string[], talla = 1) => arbol(p, 'horca', x, y, { giro, cuelga, talla });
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
  p.camara('z', 71, 88, 5.5, HOJAS).tunel([[70, 65], [68, 73], [69, 80], [71, 85]], 4.5, HOJAS); // (el arca que cuelga)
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
  p.camara('c', 205, 108, 6.5, RIPIO).tunel([[205, 104], [205, 99]], 6, LAJA).camara('w', 205, 96, 4.4, LAJA); // (la poza y, detrás de la cascada, el hueco)
  p.tunel([[176, 119], [167, 116], [158, 109]], 6, RIPIO, AGUA);
  p.tunel([[186, 108], [189, 97], [195, 88]], 7, HOJAS).camara('L', 197, 74, 14, CLARO);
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
  for (const q of suave([[205, 104], [204, 109], [198, 114], [190, 117], [183, 119], [175, 119]], 0.5)) for (let y = Math.floor(q[1] - 4); y <= q[1] + 4; y++) for (let x = Math.floor(q[0] - 4); x <= q[0] + 4; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) < 3.4) p.som[p.i(x, y)] = 1;
  const borde = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < l; d += 0.25) { const x = a[0] + ((b[0] - a[0]) * d) / l, y = a[1] + ((b[1] - a[1]) * d) / l; if (p.es(x, y) !== PISO) return [x, y]; } return b; };
  p.puente(borde([106, 122], [106, 90]), borde([106, 88], [106, 122]), 5, { cae: 0.45, patas: 9, falta: 0.05 });
  p.cuestas([['S', 2.4], ['E', 2.4], ['A', 3], ['X', 3.6], [[106, 118], 4], [[106, 92], 4.6], [[104, 80], 5], ['O', 5.6], [[132, 44], 6], ['C', 5.8], ['M', 6.6], ['m', 6.6], ['D', 3.4], ['y', 3], ['d', 3.6], ['u', 4.4], ['P', 5], ['z', 5], ['n', 1.4], ['ñ', 0.8], ['q', 1.1], ['F', 4], ['K', 2.2], ['h', 1.8], [[126, 180], 2.2], ['B', 3.2], [[172, 134], 2], ['V', 0.7], ['c', 0.9], ['w', 1.3], [[168, 116], 0.4], [[190, 95], 2.2], ['L', 3.6], ['G', 3.2], ['Z', 8.6], [[134, 34], 7], ['J', 4.6], ['f', 2.6], [[208, 148], 2], ['T', 6.6], [[104, 12], 7.4]]);
  p.extra.hierba = [0.13, 0.05, 0.03, 0.06, 0.1, 0.62, 0, 0.02]; const loma = (x: number, y: number, cx: number, cy: number, r: number) => Math.max(0, Math.min(1, (r - Math.hypot(x - cx, y - cy)) / 6)); p.extra.sube = (x: number, y: number) => 1 + 3.4 * Math.max(0, Math.min(1, (x - 176) / 10)) * Math.max(0, Math.min(1, (24 - y) / 8)) + 2.6 * loma(x, y, 206, 92, 13); // (la loma de la mina y la peña de la cascada son de roca y suben de verdad)

  B.niebla = [{ L: [[44, 47], [36, 44], [28, 42], [21, 41], [21, 33], [23, 26], [25, 20], [18, 17]], r: 11, den: 1.5, alto: 4.2, luna: 0.17, c: [0.04, 0.056, 0.066], vara: 0.42 }, { L: [[9, 9]], r: 6, den: 0.7 }, { L: [[176, 119], [190, 117], [205, 106], [205, 96]], r: 12, den: 0.55, alto: 2.2 }, { L: [[104, 58]], r: 16, den: 0.72, alto: 2.4 }, { L: [[127, 17]], r: 11, den: 1.25, alto: 2.2, luna: 0.34 }, { L: [[85, 181]], r: 10, den: 1.1, c: [0.062, 0.056, 0.052] }, { L: [[147, 76]], r: 10, den: 1.5, alto: 2.4 }, { L: [[42, 96], [42, 112]], r: 6, den: 0.6, alto: 2.4 }]; // el aire de cada lugar
  p.extra.alza = [{ x: 104, y: 58, r: 25, alto: 104 }, { x: 189, y: 22, r: 19, alto: 70 }, { x: 205, y: 104, r: 15, alto: 40 }];
  // ---------------------------------------------------------------- lo que se pisó tantas veces
  const RUTA: P2[] = [[8, 168], [18, 168], [30, 166], [44, 162], [57, 158], [70, 155], [80, 150], [90, 143], [101, 137], [105, 128], [106, 116]], RUTA2: P2[] = [[106, 96], [105, 88], [104, 79], [105, 70], [111, 60], [121, 51], [133, 44], [147, 40], [160, 38], [172, 35], [184, 30], [193, 25], [196, 17], [196, 9]];
  pisa(p, RUTA, 2.9, CAMINO); pisa(p, RUTA2, 2.9, CAMINO); p.disco('A', 6, PISO, SENDA); p.disco('X', 6, PISO, SENDA); p.disco('M', 9, PISO, CAMINO); p.disco('B', 10, PISO, CAMINO); p.disco('K', 9, PISO, CENIZA);
  for (const L of [[[53, 156], [48, 148], [40, 138]], [[38, 128], [40, 118]], [[46, 132], [58, 126], [76, 124], [94, 131]], [[42, 90], [48, 80], [56, 70]], [[62, 67], [76, 62], [90, 58]], [[54, 64], [46, 53], [44, 47], [30, 42], [21, 41], [22, 28], [25, 20], [16, 15], [9, 9]], [[99, 146], [94, 158], [88, 174]], [[92, 184], [112, 186], [126, 180], [140, 166]], [[110, 138], [124, 142], [142, 151]], [[156, 146], [170, 136], [181, 124]], [[187, 110], [189, 97], [196, 82]], [[190, 68], [178, 56], [170, 46]], [[136, 42], [133, 33], [128, 22]], [[206, 68], [212, 58]], [[122, 61], [136, 70], [158, 79], [184, 78]], [[162, 159], [176, 166], [190, 173]], [[205, 164], [208, 148], [199, 131]], [[98, 40], [90, 28], [84, 22], [94, 15], [106, 12], [120, 15]]] as P2[][]) pisa(p, L, 1.7, SENDA);
  for (let y = 28; y < 84; y++) for (let x = 76; x < 132; x++) if (p.es(x, y) === PISO && p.mat[p.i(x, y)] === HOJAS && Math.hypot(x - 102, y - 53) < 19.5) p.mat[p.i(x, y)] = SOMBRA; p.disco('Z', 6.5, PISO, LAJA); p.disco('P', 4.5, PISO, LAJA);

  // qué monte es cada parte: tocones donde trabajó el leñador, abedules en la niebla, pinos arriba y con los lobos
  for (const [que, x, y, r] of [['tala', 38, 136, 17], ['tala', 85, 181, 19], ['tala', 194, 27, 12], ['abedul', 26, 36, 30], ['abedul', 57, 68, 12], ['pinar', 197, 74, 24], ['pinar', 127, 20, 24], ['pinar', 82, 20, 16], ['pinar', 199, 174, 22]] as const) B.zonas.push({ que, x, y, r });

  // donde el monte no puede taparle a uno lo que tiene delante
  for (const [x, y, r] of [[14, 176, 7], [25, 182, 6], [50, 147, 9], [52, 140, 6], [178, 52, 9], [170, 56, 7], [201, 129, 8], [206, 40, 8], [118, 74, 8], [108, 80, 5], [98, 194, 8], [80, 95, 7], [214, 184, 8], [164, 170, 8], [138, 30, 7]] as const) B.ralo.push({ x, y, r });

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
  // ---------------------------------------------------------------- lo tallado: primero la mina (vías, puente, faroles de poste) y después lo del bosque, que se apoya en lo que ella arma
  p.libres.add('m3_tapa'); p.mec('obra_mina', 'S', { id: 'obra' }); p.mec('obra_bosque', 'S', { id: 'bosque' }); p.mec('colgantes', 'S', { id: 'colgantes' });
  tiende(p, RUTA.slice(1, 7), { falta: [[33, 37], [44, 58]] }); tiende(p, [...RUTA.slice(7), ...RUTA2.slice(0, 4)], { falta: [[16, 21], [66, 80]] }); tiende(p, [...RUTA2.slice(5), [196, 5]], { falta: [[8, 12]] });
  const farol = (x: number, y: number, mx = 0.7, my = 0.7) => mina(p).faroles.push({ x: x + 0.5, z: y + 0.5, de: 'poste', mx, mz: my }), enc = (id: string, v: string, x: number, y: number, op: Parameters<Plano['pon']>[3] = {}) => p.pon(id, v, [x, y], op);
  farol(35, 159, 0.2, 0.9); farol(60, 152, 0.3, 0.9); farol(88, 137, 0.8, 0.5); farol(100, 117, 0.9, 0.3); farol(111, 95, -0.9, 0.3); farol(99, 72, 0.9, 0.2); farol(127, 41, 0.3, 0.9); farol(148, 34, 0.2, 0.9); farol(180, 26, 0.6, 0.8); farol(190, 14, 0.8, 0.6); farol(202, 14, -0.8, 0.6); farol(207, 30, -0.9, 0.4);
  // los árboles con su carga: unos están muertos y otros esperan
  horca(p, 29, 157, POR_Y, ['cuerpo', 'soga', 'cortada']); horca(p, 45, 155, POR_Y, ['cuerpo', 'd1', 'otro']); horca(p, 63, 145, POR_X, ['cuerpo', 'cortada', 'cuerpo'], 1.05); horca(p, 94, 127, POR_X, ['cuerpo', 'soga', 'otro'], 1.1);
  horca(p, 98, 91, POR_X, ['otro', 'd2', 'cuerpo']); horca(p, 96, 84, POR_X, ['d3', 'cuerpo', 'soga'], 1.05); horca(p, 94, 76, POR_X, ['cuerpo', 'otro', 'd4']);
  horca(p, 150, 33, POR_Y, ['cuerpo', 'soga', 'd5']); horca(p, 90, 151, POR_X, ['otro', 'd6', 'cortada'], 0.95); horca(p, 143, 142, POR_X, ['cuerpo', 'cortada', '']); horca(p, 185, 62, POR_X, ['cortada', 'otro', 'cuerpo'], 1.05); horca(p, 139, 67, POR_X, ['cuerpo', 'soga', 'otro']); horca(p, 66, 116, POR_Y, ['cuerpo', 'cortada', 'd7'], 0.95);
  for (const [id, x, y, q] of [['d1', 45, 160, 'zombi'], ['d2', 103, 91, 'zombi'], ['d3', 100, 84, 'penitente'], ['d4', 101, 76, 'zombi'], ['d5', 150, 40, 'zombi'], ['d6', 95, 151, 'penitente'], ['d7', 66, 123, 'zombi']] as const) p.pelea([x, y], [[q, 1]], { espera: id, r: 1 });

  // ---------------------------------------------------------------- la entrada: el letrero, lo que se cayó de la última carreta y nadie a la vista
  enc('campo_letrero', 'roto', 21, 160); enc('min_vagoneta_volcada', 'carbon', 33, 171); enc('par_carreta_rota', 'sin_rueda', 22, 177); enc('camp_sacos', 'derramado', 29, 162); enc('cem2_velas_tumba', 'derretidas', 20, 163); arbol(p, 'roble', 21, 157); arbol(p, 'tocon', 31, 175); enc('arb_tronco_caido', 'x', 24, 175);
  // el primer cruce: el que se descuelga, y los que lo oyen caer
  p.pelea([49, 160], [['zombi', 2]], { surge: 'piso', vista: 6 });

  // ---------------------------------------------------------------- el carro del pan, atravesado en el camino, y los que lo atravesaron
  talla(p, 'pan', 72, 158, [1, 1], { r: 4, pasa: true }); enc('par_carreta_rota', 'volcada', 72, 151); enc('camp_sacos', 'derramado', 67, 156); enc('camp_carreta', 'rota', 62, 160); enc('arb_tronco_caido', 'y', 78, 156); enc('par_cadaver', 'flechado', 66, 151); enc('par_cadaver', 'campesino', 75, 160); enc('com_barril_explosivo', 'entero', 78, 148, { tag: 'romper' }); arbol(p, 'tocon', 60, 154); arbol(p, 'flaco', 62, 146);
  p.pelea([70, 155], [['bandido', 2]], { hace: 'fuego', r: 2.4 }); p.pelea([64, 149], [['bandido', 3]], { espera: 'emboscada', r: 2.2 }); p.pelea([77, 161], [['bandido', 2]], { espera: 'emboscada', r: 2 }); p.mec('acecho', [70, 155], { id: 'emboscada', dato: { r: 5.5, llama: 'emboscada', suena: ['grito_guerra', 0.7, 1.1] } });

  // ---------------------------------------------------------------- el cruce: la horca de tres sogas y los que comen debajo
  enc('campo_letrero', 'tres', 107, 143); enc('cem2_velas_tumba', 'en_calavera', 99, 130); enc('cem2_velas_tumba', 'derretidas', 96, 133); enc('par_picota', 'rota', 110, 131); enc('com_pozo_vida', 'lleno', 92, 138, { tag: 'pozo' }); arbol(p, 'roto', 106, 125); arbol(p, 'tocon', 111, 141);
  p.pelea([98, 139], [['necrofago', 3]], { hace: 'come' }); p.pelea([107, 134], [['zombi', 3]], { surge: 'piso', vista: 7 });

  // ---------------------------------------------------------------- el pasillo y el roble
  talla(p, 'roble', 99, 50, [5, 5], { r: 8 }); B.zapatos.push({ a: [100, 59], b: [114, 59], n: 15 }, { a: [99, 61.6], b: [112, 61.6], n: 15 }); { const c = p.cofre([107, 52], 'cerrado', { id: 'com_cofre_ornado' }); p.mec('roble', [106, 60], { id: 'roble', dato: { r: 6.5, tandas: ['r1', 'r2', 'r3'], cofre: c } }); }
  enc('cem2_velas_tumba', 'derretidas', 94, 58); enc('cem2_velas_tumba', 'altarcito', 113, 50); enc('cem_velas', 'muchas', 105, 53); enc('cem2_velas_tumba', 'en_calavera', 90, 52); enc('com_pozo_mana', 'lleno', 121, 66, { tag: 'pozo' }); arbol(p, 'tocon', 88, 66); arbol(p, 'raigon', 118, 38, { giro: 0.5 }); p.libres.add('com_pozo_mana');
  p.pelea([97, 62], [['zombi', 3], ['penitente', 2]], { espera: 'r1', r: 6 }); p.pelea([110, 56], [['penitente', 2], ['zombi', 2], ['esqueleto', 1]], { espera: 'r2', r: 7 }); p.pelea([104, 62], [['penitente', 1], ['esqueleto', 3]], { espera: 'r3', r: 6, calidad: 2, nombre: ['El que Ordena los Zapatos', 'The One Who Sorts the Shoes'], mods: ['agorero', 'helado'] });

  // ---------------------------------------------------------------- el camino de la mina, las cruces y el patio
  enc('min_vagoneta_rota', 'sin_rueda', 141, 45); p.pelea([139, 42], [['zombi', 2]], { hace: 'come' });
  { const V = ['simple', 'con_casco', 'torcida', 'simple', 'con_trapo', 'con_casco', 'simple', 'con_rosario']; let n = 0; for (let f = 0; f < 6; f++) for (let c = 0; c < 8 && n < 41; c++) { const x = 155 + c * 3 + (f % 2), y = 27.5 + f * 2.9; if (f > 1 && f < 4 && c > 5) continue; if (Math.hypot(x - 165, y - 38) < 3.4 || (y > 35 && y < 41)) continue; enc('cem2_cruz_madera', V[(c * 3 + f) % 8], Math.round(x), Math.round(y), { bloquea: false }); n++; } for (let c = 0; n < 41 && c < 24; c++) { const x = 157 + (c % 8) * 2.8, y = 44 + Math.floor(c / 8) * 3; enc('cem2_cruz_madera', V[c % 8], Math.round(x), Math.round(y), { bloquea: false }); n++; } }
  enc('cem2_linterna_muertos', 'encendida', 154, 43); enc('cem2_pala_clavada', 'pala_farol', 174, 47); enc('cem_fosa_abierta', 'vacia', 172, 27); enc('cem2_velas_tumba', 'farolillos', 162, 34); enc('cem2_velas_tumba', 'derretidas', 168, 45); enc('com_ataud', 'abierto', 176, 31);
  p.pelea([160, 45], [['esqueleto', 2]], { surge: 'tumba', vista: 7, r: 3.4 }); p.pelea([168, 31], [['esqueleto', 2]], { surge: 'tumba', vista: 8, r: 3, calidad: 1, mods: ['helado'] }); p.pelea([164, 32], [['esqueleto', 2]], { surge: 'tumba', vista: 8, r: 3 });
  talla(p, 'boca', 196, 11, [1, 1], { r: 6, pasa: true }); talla(p, 'cabria', 187, 18, [5, 5], { r: 6 }); enc('min_vagoneta', 'carbon', 192, 20); enc('min_vagoneta_volcada', 'hierro', 203, 24); enc('min_cajones', 'pila', 206, 21); enc('min_cajones', 'rotos', 208, 25); enc('min_herramientas', 'soporte', 203, 17); enc('camp_carro_mano', 'cargado', 184, 33); enc('min_mineral', 'carbon', 206, 34); enc('min_cajones', 'pila', 183, 37); enc('min_cartel', 'peligro', 191, 12);  enc('min_minero_muerto', 'tendido', 199, 31); enc('par_fogata_bandidos', 'apagada', 196, 34); arbol(p, 'tocon', 202, 38); arbol(p, 'tocon', 186, 39);
  p.pelea([199, 30], [['zombi', 3]], { hace: 'come', solo: true }); p.pelea([188, 28], [['zombi', 3]], { surge: 'piso', vista: 7 });

  // ---------------------------------------------------------------- la cabaña y el escondite
  talla(p, 'cabana', 37, 131, [11, 9], { r: 8, pasa: true }); for (const [x, y, w, h] of [[37, 127, 12, 1], [32, 131, 1, 9], [34.5, 128, 4, 2], [40.5, 129, 3, 4], [38.5, 132, 4, 2]] as const) enc('m3_tapa', 'cabana', x, y, { h: [w, h], bloquea: true }); enc('camp_lena', 'con_hacha', 46, 138); enc('camp_lena', 'pila', 28, 139); enc('camp_lena', 'pila', 29, 143); enc('camp_lena', 'chica', 45, 142); enc('arb_tocon', 'con_hacha', 42, 143); enc('camp_carro_mano', 'cargado', 34, 144); arbol(p, 'tocon', 48, 134); arbol(p, 'tocon', 37, 147); arbol(p, 'tocon', 27, 133); enc('par_cadaver', 'con_cuervos', 40, 140);
  p.pelea([40, 140], [['necrofago', 3]], { hace: 'come', solo: true }); p.pelea([31, 140], [['zombi', 2]], { surge: 'piso', vista: 6 }); p.cofre([9, 150], 'cerrado', { escondido: true }); enc('camp_sacos', 'pila', 8, 154); enc('cat_cama_paja', 'paja', 13, 155); enc('cem2_velas_tumba', 'derretidas', 7, 151); p.mec('zarzal', [20, 142], { id: 'cueros', celdas: p.celdas(20, 142, 2, 8) });

  // ---------------------------------------------------------------- la cornisa y el pino a medio cortar
  p.pelea([78, 125], [['lobo_sombrio', 3]], { ronda: [[60, 126], [90, 130]] }); p.pon('m3_tapa', 'tocon', [41, 92], { h: [2, 2], bloquea: true }); p.mec('tala', [41, 93], { id: 'tala', dato: { eje: 42, orilla: 113.4, largo: 23 } });

  // ---------------------------------------------------------------- la capilla, la niebla y el nicho
  talla(p, 'capilla', 54, 62, [4, 4], { r: 5 }); enc('cem2_velas_tumba', 'derretidas', 61, 66); enc('cem2_velas_tumba', 'en_calavera', 50, 67); enc('cem2_banco_piedra', 'musgo', 57, 71); enc('cem2_banco_piedra', 'roto', 52, 72); enc('com_santuario_monolito', 'activo', 65, 73, { tag: 'santuario' }); arbol(p, 'abedul', 47, 64); arbol(p, 'abedul', 60, 58); arbol(p, 'abedul', 67, 63);
  p.pelea([56, 67], [['penitente', 5]], { hace: 'reza', solo: true, vista: 6, r: 3 });
  cinta(p, [47, 64, 4.4], [60, 58, 4.8], { n: 20 }); cinta(p, [60, 58, 4.8], [67, 63, 4.4], { n: 12 }); cinta(p, [47, 64, 3.6], [52, 61, 3.6], { n: 7, color: 'roja' }); cinta(p, [58, 62, 3.6], [67, 63, 3.8], { n: 12, color: 'roja' });
  p.mec('sendero', 'n', { id: 'sendero', dato: { inicio: [45, 50], fin: [[48, 28], [64, 44], [10, 56], [5, 32], [42, 12], [34, 32]], sigue: [{ p: [21, 41], dice: ['La misma piedra. Esta tiene otra marca.', 'The same stone. This one has a different mark.'] }, { p: [25, 20], dice: ['La misma piedra. El cordel está puesto y nadie ató nada.', 'The same stone. The cord is up, and no one tied anything to it.'] }], llama: 'perdido' } }); p.cofre([7, 5], 'cerrado', { id: 'com_cofre_ornado', escondido: true }); enc('par_santuario', 'nicho', 10, 3); enc('cem_velas', 'muchas', 13, 5); enc('cem2_velas_tumba', 'altarcito', 5, 8); enc('cem2_velas_tumba', 'derretidas', 13, 9); p.haz('F', { r: 4.2, h: 18, c: [0.5, 0.66, 0.86] });
  p.pelea([21, 41], [['aparecida', 2]], { r: 3 }); p.pelea([25, 20], [['aparecida', 2]], { r: 3 }); p.pelea([44, 47], [['aparecida', 2]], { espera: 'perdido', r: 4 });
  { const c = p.cofre([72, 89], 'cerrado', { escondido: true }); p.mec('arca', [72, 89], { id: 'arca', dato: { cofre: c, alto: 3.6 } }); horca(p, 64, 89, POR_X, ['otro', 'cortada', '']); }

  // tres claros iguales (la misma piedra, el mismo tocón, el mismo banco roto) y, en cada salida, un cordel: cintas blancas, cintas rojas, o ninguna
  for (const [x, y] of [[44, 47], [21, 41], [25, 20]] as const) { talla(p, 'menhir', x - 2, y - 5, [2, 2], { mira: [0.75, 1], r: 5.6, v: '12' }); arbol(p, 'tocon', x + 3, y + 3); enc('cem2_banco_piedra', 'roto', x - 4, y + 2); enc('cem2_velas_tumba', 'derretidas', x - 1, y - 2); }
  const cordel = (a: P2, b: P2, op: Partial<CintaP>) => { arbol(p, 'abedul', a[0], a[1], { talla: 0.86 }); arbol(p, 'abedul', b[0], b[1], { talla: 0.86 }); cinta(p, [a[0], a[1], 3.9], [b[0], b[1], 3.9], op); };
  cordel([37, 39], [37, 48], { n: 13 }); cordel([42, 38], [51, 38], { n: 11, color: 'roja' }); cordel([53, 41], [53, 50], { n: 11, color: 'roja' });
  cordel([17, 33], [26, 33], { n: 9 }); cordel([11, 44], [18, 51], { n: 11, color: 'roja' }); cordel([12, 34], [12, 42], { n: 10, color: 'roja' });
  cordel([16, 13], [21, 21], { n: 0 }); cordel([32, 12], [32, 21], { n: 12, color: 'roja' }); cordel([23, 27], [31, 25], { n: 9, color: 'roja' });

  // ---------------------------------------------------------------- la carbonera y el tronco hueco
  talla(p, 'carbonera', 82, 177, [9, 9], { r: 7 }); enc('camp_lena', 'pila', 94, 175); enc('camp_lena', 'pila', 96, 179); enc('camp_lena', 'con_hacha', 75, 186); enc('camp_carro_mano', 'cargado', 92, 188); enc('min_mineral', 'carbon', 74, 172); enc('par_farol', 'roto', 89, 171); enc('cat_cama_paja', 'con_huesos', 77, 190); arbol(p, 'tocon', 98, 186); arbol(p, 'tocon', 70, 180); arbol(p, 'tocon', 90, 192);
  p.pelea([87, 184], [['zombi', 4]], { espera: 'horno', surge: 'piso', r: 3 }); p.mec('horno', [82, 177], { id: 'horno', dato: { r: 8.6, llama: 'horno' } }); p.pelea([92, 183], [['necrofago', 2]], { hace: 'come' });
  { const u = 0.944, v = 0.33; talla(p, 'hueco', 47, 188, [1, 1], { r: 9, mira: [u, v], pasa: true }); for (let y = 182; y < 194; y++) for (let x = 36; x < 50; x++) { const a = x - 47, b = y - 188, d = a * u + b * v, l = Math.abs(a * v - b * u); if (p.es(x, y) === PISO && d < 0.4 && d > -9.5 && l < 2.3) enc('m3_tapa', 'hueco', x, y, { bloquea: true }); } } enc('sed_cuerpo_seco', 'sentado', 46, 188, { bloquea: false }); p.cofre([48, 192], 'cerrado', { escondido: true }); p.pelea([112, 185], [['bandido', 3]], { ronda: [[128, 178], [100, 184]] });

  // ---------------------------------------------------------------- los que cobran el paso
  for (const [id, v, x, y] of [['par_empalizada_bandidos', 'x', 141, 139], ['par_empalizada_bandidos', 'craneos', 147, 138], ['par_empalizada_bandidos', 'x', 153, 138], ['par_empalizada_bandidos', 'rota', 159, 139]] as const) enc(id, v, x, y); for (const [v, x, y] of [['x_y', 134, 156], ['craneos_y', 134, 162]] as const) enc('par_empalizada_bandidos', v, x, y);
  enc('par_tienda_bandidos', 'lona', 146, 144); enc('par_tienda_bandidos', 'pieles', 157, 145); enc('par_tienda_bandidos', 'lona', 140, 152); enc('par_fogata_bandidos', 'olla', 151, 154); enc('par_botin_bandidos', 'cofres', 151, 144); enc('par_botin_bandidos', 'sacos', 162, 150); enc('par_botin_bandidos', 'armas', 141, 158); enc('par_estandarte', 'negro', 147, 149); enc('par_jaula_colgante', 'preso', 160, 158); enc('par_cabezas_picas', 'mezcla', 163, 143); enc('com_barril_explosivo', 'entero', 144, 148, { tag: 'romper' }); enc('com_barril_explosivo', 'entero', 159, 151, { tag: 'romper' }); enc('camp_cajas', 'pila', 164, 156); enc('camp_sacos', 'pila', 154, 163); p.cofre([153, 147], 'cerrado', { id: 'com_cofre_herrado' });
  p.enser('banco', [148, 157], { mira: [0.4, -1], l: 3.6 }); p.enser('banco', [155, 156], { mira: [-1, -0.2], l: 3.6 }); p.enser('barriles', [138, 160], { mira: [1, 0], n: 3 });
  p.pelea([151, 156], [['bandido', 4]], { hace: 'fuego', r: 4 }); p.pelea([158, 162], [['bandido', 3]], { hace: 'charla', r: 3 }); p.pelea([151, 148], [['bandido', 3]], { calidad: 2, nombre: ['Bertrán, el que Cobra', 'Bertran the Toll-Taker'], mods: ['vampiro', 'rapido'], r: 3, mira: [0.3, 1] });
  p.mec('tranca', [132, 145], { id: 'tranca', celdas: p.celdas(132, 145, 2, 16) });

  // ---------------------------------------------------------------- la fila
  { const L = suave([[186, 171], [191, 178], [198, 182], [205, 179], [208, 172]], 2.35); L.forEach((q, i) => { if (i > 13) return; if (i % 2 || i > 11) enc('sed_cuerpo_seco', 'sentado', Math.round(q[0]), Math.round(q[1]), { bloquea: false }); }); p.pelea([198, 180], [['penitente', 6]], { forma: 'puntos', puntos: L.filter((_, i) => i % 2 === 0 && i < 12) as P2[], mira: [0.7, -0.7], hace: 'reza', solo: true, vista: 1.4 }); }
  horca(p, 206, 164, POR_Y, ['', 'soga', ''], 1.05); enc('arb_tocon', 'podrido', 206, 170); p.mec('fila', [206, 169], { id: 'fila', dato: { r: 2.6, de: [198, 180], cerca: 12 } }); p.cofre([199, 164], 'cerrado', { id: 'com_cofre_herrado' }); enc('cem2_velas_tumba', 'derretidas', 203, 170); enc('cem2_velas_tumba', 'derretidas', 190, 173); enc('cem2_corona_marchita', 'en_piso', 196, 166);

  // ---------------------------------------------------------------- el vado, la cascada y lo que hay detrás
  talla(p, 'cascada', 205, 102, [1, 1], { r: 6, pasa: true }); p.mec('cascada', [205, 102], { id: 'cascada' }); p.pelea([186, 123], [['necrofago', 4]], { hace: 'come' }); p.pelea([197, 119], [['zombi', 2]], { surge: 'agua', vista: 6 }); enc('par_cadaver', 'soldado', 178, 113); enc('camp_bote', 'volcado', 196, 125); enc('arb_tronco_caido', 'x_musgo', 181, 112); arbol(p, 'roto', 177, 129); arbol(p, 'raigon', 174, 126, { giro: 2.2 }); B.zapatos.push({ a: [190, 113.4], b: [193, 113.4], n: 2, solo: true }, { a: [189, 122.4], b: [198, 119.4], n: 10, solo: true }); talla(p, 'tendedero', 180, 124, [1, 1], { mira: [12, -12] }); p.pon('m3_tapa', 'tendedero', [192, 112], { h: [1, 1], bloquea: true }); p.haz([189, 116], { r: 4.4, h: 18, c: [0.5, 0.7, 0.92] });
  p.cofre([206, 94], 'cerrado', { id: 'com_cofre_herrado', escondido: true }); enc('sed_cuerpo_seco', 'sentado', 203, 94); enc('cem2_velas_tumba', 'en_calavera', 208, 96);

  // ---------------------------------------------------------------- los ojos, los lobos y su guarida
  p.pelea([147, 76], [['lobo_sombrio', 5]], { espera: 'ojos', r: 9 }); p.mec('ojos', [147, 76], { id: 'ojos', dato: { r: 5.5, n: 7, lejos: 10.5, llama: 'ojos' } }); enc('par_esqueleto_animal', 'ciervo', 148, 73); arbol(p, 'roble', 153, 71); arbol(p, 'roto', 141, 80); p.haz([148, 74], { r: 4.4, h: 18 });
  enc('par_esqueleto_animal', 'caballo', 199, 70); enc('par_huesos', 'dispersos', 193, 78); enc('par_huesos', 'fosa', 204, 78); arbol(p, 'pino', 190, 71); arbol(p, 'pino', 203, 83); arbol(p, 'raigon', 188, 83, { giro: 0.3 }); p.haz([197, 73], { r: 5, h: 18 });
  p.pelea([199, 71], [['lobo_sombrio', 2]], { calidad: 1, r: 2.4, mods: ['rapido'] }); p.pelea([195, 75], [['lobo_sombrio', 2]], { r: 2.4 }); p.pelea([211, 55], [['lobo_sombrio', 2]], { hace: 'duerme', r: 2.4 }); talla(p, 'guarida', 212, 51, [1, 1], { r: 5, pasa: true }); p.cofre([214, 53], 'cerrado', { escondido: true }); enc('par_huesos', 'craneos', 208, 52); enc('hor_nido_huesos', 'chico', 211, 57, { bloquea: false });

  // ---------------------------------------------------------------- las campanillas y el círculo
  talla(p, 'campanillas', 80, 17, [2, 2], { r: 4 }); p.mec('campanillas', [80, 17], { id: 'campanillas', dato: { r: 8.5, llama: 'pastora' } }); p.pelea([84, 23], [['aparecida', 1], ['esqueleto', 3]], { espera: 'pastora', calidad: 2, nombre: ['La Pastora', 'The Shepherdess'], mods: ['teletransporta', 'maldito'], r: 5 }); for (const [v, x, y] of [['disperso', 88, 19], ['vaca', 77, 26], ['disperso', 85, 27]] as const) enc('par_esqueleto_animal', v, x, y); enc('cem2_velas_tumba', 'derretidas', 84, 15); enc('cem_velas', 'muchas', 78, 20); p.haz([76, 15], { r: 3, h: 17 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.26, x = Math.round(127 + Math.cos(a) * 9.2 - 0.5), y = Math.round(17 + Math.sin(a) * 9.2 - 0.5); talla(p, 'menhir', x, y, [2, 2], { mira: [126.5 - x, 16.5 - y], r: [6.3, 5.4, 6.8, 5.7, 6, 5.1][i % 6] + (i > 5 ? 0.3 : 0), v: String(31 + i * 7) }); } talla(p, 'huellas', 127, 17, [1, 1], { r: 2, pasa: true }); enc('com_santuario_monolito', 'activo', 127, 11, { tag: 'santuario' }); p.haz('Z', { r: 6, h: 20, c: [0.5, 0.7, 0.92] }); for (const [x, y] of [[123, 13], [131, 13], [131, 21], [123, 21]] as const) enc('cem2_velas_tumba', 'derretidas', x, y);
  p.pelea([128, 16], [['penitente', 1]], { hace: 'reza', solo: true, vista: 5.5, r: 1.2, calidad: 1, mods: ['electrico'] }); p.pelea([127, 19], [['penitente', 4]], { hace: 'reza', solo: true, vista: 5.5, r: 3.6 });

  // donde un sendero deja los rieles, una estaca con cintas blancas que apunta para dónde (los rieles y los faroles son de la mina; las cintas, de los que buscan a alguien)
  for (const [x, y, dx, dy] of [[53, 153, -0.5, -1], [91, 128, -1, -0.4], [95, 148, -0.4, 1], [115, 137, 1, 0.4], [85, 57, -1, 0.3], [94, 38, -0.4, -1], [125, 60, 1, 0.6], [133, 39, -0.3, -1], [174, 51, 0.6, 1], [181, 40, 1, 0.2], [191, 105, 0.2, -1], [197, 131, 0.4, 1], [165, 158, 1, 0.5], [74, 180, -1, 0.3], [101, 182, 1, 0.1], [40, 122, 0.1, -1], [51, 77, 0.4, -1]] as const) talla(p, 'hito', x, y, [1, 1], { mira: [dx, dy] });

  // las pistas de «Los que cuelgan»: tres árboles, lejos uno del otro
  p.marca('caza', [152, 38]).marca('caza', [68, 122]).marca('caza', [189, 65]);

  void DER; void IZQ; void ACA; void POR_MENOS_X; return p;
}
