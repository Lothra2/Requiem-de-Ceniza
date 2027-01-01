// La Ciudad Hundida, las Calles: todas las medidas. Mover algo es tocar acá; el plano (mapas/a3_hundida1.ts), la noche (hundida_noche.ts), el guion, lo que se ve en gris, la prueba sin navegador y los bots leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **a cada uno lo paró una cosa, y la cosa sigue ahí.** La noche en que la ciudad se hundió se repite cada cuatro minutos, y cada cual hace lo mismo hasta que algo lo frena: una cuerda, una tranca, una llave
// que se cae, un hueco. Lo que se quita de en medio ahora, la próxima noche ya no está, y ese sigue de largo. Y el que sigue le abre el paso a otro.
//
// Dos ciudades en las mismas celdas. Con el agua abajo se anda por las calles, los patios y los zaguanes; con el agua arriba, por las azoteas y las canoas, que quedan en fila de techo a techo. La cámara mira desde el sudeste y lo que mide `q` de
// alto tapa 1,22 x `q` celdas hacia el noroeste: por eso los patios se abren al sur y al este, las escaleras van pegadas a esas caras, y del lado de abajo de cada calle hay aire.

import { CAMBIOS, plan, type Cambio, type Tiempos } from './hundida_noche';
import { COFRES, PELEAS } from './hundida_puesto';

/** El tamaño del mapa. */ export const W = 225, H = 235;
/** Las alturas: la calle es el 0. */ export const TECHO = 4.6, MEDIO = 5.2, LECHO = -3.6, PLINTO = 5.2;
/** El agua quieta de abajo (en el canal y el río) y la de arriba (a un palmo de las azoteas). */ export const AGUA = { baja: -1.3, alta: 4.2 } as const;
/** Con cuánta agua encima se camina. */ export const MOJA = 1.5; /** El escalón más alto que se sube. */ export const ESCALON = 0.8;
export type P2 = [number, number]; export type P3 = [number, number, number]; /** x0, y0, x1, y1 (el último no entra) */ export type R4 = [number, number, number, number];

// ------------------------------------------------------------------ el piso de abajo: la calle, el canal, el río, y lo que es tierra en alto
interface Suelo { r: R4; h: number; /** hasta dónde baja o sube, y en qué eje va */ a?: number; eje?: 'x' | 'y'; /** con qué se pinta: 0 losa, 1 barro, 2 piedra de la calzada, 3 lecho, 4 escombro */ m: number }
export const SUELOS: Suelo[] = [
  // el río, por el sur y por el este, y el canal con su brazo
  { r: [14, 212, 224, 232], h: -5, m: 3 }, { r: [210, 56, 222, 232], h: -5, m: 3 }, { r: [84, 62, 93, 226], h: LECHO, m: 3 },
  // el oeste: el malecón, los Telares, la plaza, el mercado
  { r: [12, 134, 69, 212], h: 0, m: 0 }, { r: [12, 84, 70, 134], h: 0, m: 0 }, { r: [12, 58, 70, 84], h: 0, m: 1 }, { r: [44, 50, 66, 58], h: 0, m: 1 },
  // la calzada, de las gradas del Palacio a las del río
  { r: [69, 62, 84, 212], h: 0, m: 2 }, { r: [68, 49, 86, 62], h: PLINTO, a: 0, eje: 'y', m: 2 }, { r: [60, 212, 84, 226], h: 0, a: -4.9, eje: 'y', m: 2 },
  // el este: los Tamborileros, el jardín, y los que vivían del río
  { r: [93, 62, 210, 128], h: 0, m: 0 }, { r: [93, 50, 128, 63], h: 0, m: 1 }, { r: [93, 128, 210, 136], h: LECHO, m: 3 }, { r: [93, 136, 210, 206], h: -0.3, m: 1 }, { r: [93, 206, 210, 217], h: -0.3, a: -4.9, eje: 'y', m: 1 },
  // los puentes de piedra: el de la plaza, el de la Compuerta y el del brazo (bajo ninguno pasa nadie)
  { r: [84, 107, 93, 114], h: 0.35, m: 2 }, { r: [84, 200, 93, 205], h: 0.35, m: 2 }, { r: [114, 128, 121, 136], h: 0.25, m: 2 },
  // lo que es tierra en alto: la terraza por donde se llega y su cuesta, el plinto del Palacio, sus dos cornisas y el rellano
  { r: [8, 198, 20, 211], h: TECHO, m: 0 }, { r: [20, 203, 31, 209], h: TECHO, a: 0, eje: 'x', m: 0 }, { r: [44, 12, 112, 44], h: PLINTO, m: 2 }, { r: [66, 44, 88, 49], h: PLINTO, m: 2 }, { r: [44, 44, 66, 50], h: 4.7, m: 2 }, { r: [96, 44, 112, 50], h: 4.7, m: 2 },
  // el techo que se cayó: por acá sube el perro
  { r: [43, 194, 50, 204], h: TECHO, a: 0, eje: 'y', m: 4 },
];
/** El tambor de la plaza: una tarima redonda con su escalón alrededor. */ export const TAMBOR = { x: 57, y: 115, r: 4, h: 1.4, cuero: 1.7 };

// ------------------------------------------------------------------ las casas: cajas con azotea. Lo que no dice otra cosa se pisa por arriba
export interface Casa { id: string; r: R4; t: number; /** no se pisa (el Palacio, la casa del tambor, los cuartos de arriba) */ macizo?: boolean; /** no prende las ventanas */ oscura?: boolean; /** qué cara da a la calle: por ahí van la puerta y las ventanas */ cara?: 's' | 'e' }
export const CASAS: Casa[] = [
  // Los Telares (los tejedores)
  { id: 'c1a', r: [12, 186, 21, 198], t: TECHO }, { id: 'c1b', r: [21, 186, 30, 198], t: MEDIO, cara: 'e' }, { id: 'c2r', r: [43, 186, 50, 194], t: TECHO }, { id: 'c2a', r: [50, 186, 60, 198], t: TECHO }, { id: 'c2b', r: [60, 186, 69, 198], t: MEDIO },
  { id: 'b1n', r: [12, 159, 30, 165], t: TECHO }, { id: 'b1o', r: [12, 165, 19, 174], t: TECHO }, { id: 'b2n', r: [43, 159, 69, 165], t: TECHO }, { id: 'b2o', r: [43, 165, 49, 174], t: TECHO }, { id: 'b2e', r: [60, 165, 69, 174], t: TECHO },
  { id: 'a1a', r: [12, 134, 21, 147], t: TECHO }, { id: 'a1b', r: [21, 134, 30, 147], t: MEDIO }, { id: 'a2n', r: [43, 134, 69, 140], t: TECHO }, { id: 'a2o', r: [43, 140, 48, 147], t: TECHO, cara: 'e' }, { id: 'a2e', r: [65, 140, 69, 147], t: MEDIO }, { id: 'a2c', r: [62, 134, 69, 139], t: 8.8, macizo: true },
  // la plaza y el mercado
  { id: 'w1', r: [24, 100, 38, 114], t: TECHO, cara: 'e' }, { id: 'w2', r: [24, 114, 38, 130], t: MEDIO, cara: 'e' }, { id: 'tambor', r: [47, 86, 70, 98], t: 9.6, macizo: true }, { id: 'm1', r: [12, 58, 26, 68], t: TECHO }, { id: 'm2', r: [30, 58, 44, 68], t: MEDIO }, { id: 'm3', r: [50, 58, 66, 70], t: TECHO },
  // los Tamborileros
  { id: 't1a', r: [93, 63, 105, 79], t: TECHO }, { id: 't1b', r: [105, 63, 116, 79], t: MEDIO }, { id: 't2a', r: [128, 63, 137, 79], t: TECHO }, { id: 't2b', r: [137, 63, 146, 79], t: MEDIO }, { id: 't3a', r: [158, 63, 167, 79], t: TECHO }, { id: 't3b', r: [167, 63, 176, 79], t: 9 },
  { id: 'u1a', r: [93, 91, 105, 106], t: TECHO }, { id: 'u1b', r: [105, 91, 116, 106], t: MEDIO, cara: 'e' }, { id: 'u2a', r: [128, 91, 137, 106], t: TECHO }, { id: 'u2b', r: [137, 91, 146, 106], t: MEDIO }, { id: 'u3a', r: [158, 91, 167, 106], t: TECHO }, { id: 'u3b', r: [167, 91, 176, 106], t: MEDIO }, { id: 'u4', r: [186, 91, 206, 106], t: TECHO },
  { id: 'v1', r: [97, 118, 112, 128], t: TECHO }, { id: 'v2', r: [130, 118, 145, 124], t: TECHO }, { id: 'v3', r: [160, 118, 174, 128], t: 5 }, { id: 'v4', r: [188, 118, 202, 128], t: TECHO },
  // la Torre de los Vigías: el pie, el segundo cuerpo y lo más alto de la ciudad
  { id: 'to1', r: [186, 77, 206, 81], t: TECHO }, { id: 'to2', r: [186, 63, 206, 77], t: 9.2 }, { id: 'to3', r: [194, 63, 206, 73], t: 13.6 },
  // los que vivían del río: el barrio entero está a oscuras esa noche, menos una ventana (no contarlo en ningún lado: se ve desde los techos)
  { id: 'r1a', r: [93, 136, 108, 147], t: TECHO, oscura: true }, { id: 'r1b', r: [130, 136, 145, 147], t: TECHO, oscura: true }, { id: 'r1c', r: [158, 136, 173, 147], t: TECHO, oscura: true }, { id: 'r1d', r: [186, 136, 199, 147], t: TECHO, oscura: true }, { id: 'r2a', r: [98, 160, 113, 170], t: TECHO, oscura: true }, { id: 'r2b', r: [132, 160, 147, 170], t: TECHO, oscura: true }, { id: 'r2c', r: [163, 160, 178, 170], t: TECHO, oscura: true }, { id: 'r2d', r: [192, 160, 205, 170], t: 4 },
  { id: 'r3a', r: [93, 184, 108, 196], t: TECHO, oscura: true }, { id: 'r3b', r: [132, 184, 147, 195], t: TECHO, oscura: true }, { id: 'r3c', r: [163, 184, 178, 195], t: TECHO, oscura: true },
  // el Palacio, que se ve desde todas partes
  { id: 'palacio', r: [46, 12, 110, 30], t: 24, macizo: true },
];
/** Por encima se anda por el techo y por debajo por la calle: zaguanes, arcos entre azoteas y pasarelas. `si`: recién cuando pasa eso. */
export interface Doble { id: string; r: R4; t: number; si?: 'palma' }
export const DOBLES: Doble[] = [
  { id: 'zaguan', r: [56, 134, 61, 140], t: TECHO }, { id: 'hilo', r: [43, 147, 48, 159], t: TECHO }, { id: 'muro', r: [25, 130, 29, 134], t: 4.9 }, { id: 'balanza1', r: [26, 61, 30, 65], t: 4.9 }, { id: 'balanza2', r: [44, 61, 50, 65], t: 4.9 }, { id: 'arco1', r: [116, 66, 128, 71], t: 4.9 }, { id: 'arco2', r: [146, 68, 158, 73], t: 4.9 }, { id: 'arco3', r: [97, 79, 102, 91], t: TECHO },
  { id: 'celda1', r: [131, 97, 137, 106], t: TECHO }, { id: 'celda2', r: [137, 97, 142, 106], t: MEDIO }, { id: 'palma', r: [176, 70, 186, 72], t: 9.1, si: 'palma' },
];
/** Escaleras de piedra pegadas a una cara que se ve. `h0` en el primer borde de su eje, `h1` en el otro. */
export interface Escalera { id: string; r: R4; eje: 'x' | 'y'; h0: number; h1: number }
export const ESCALERAS: Escalera[] = [
  { id: 'telar', r: [30, 160, 34, 171], eje: 'y', h0: 4.9, h1: 0 }, { id: 'calzada', r: [69, 149, 73, 161], eje: 'y', h0: 0, h1: 4.9 }, { id: 'plaza', r: [38, 116, 42, 128], eje: 'y', h0: 5.2, h1: 0 }, { id: 'tinajas', r: [116, 95, 126, 99], eje: 'x', h0: 5.2, h1: 0 }, { id: 'farol', r: [186, 106, 197, 110], eje: 'x', h0: 4.8, h1: 0 },
  { id: 'cuarto', r: [158, 75, 168, 79], eje: 'x', h0: 4.6, h1: 9.2 }, { id: 'vigia', r: [190, 73, 201, 77], eje: 'x', h0: 9.2, h1: 13.8 }, { id: 'rio1', r: [131, 147, 142, 151], eje: 'x', h0: 4.9, h1: -0.3 }, { id: 'rio2', r: [163, 170, 174, 174], eje: 'x', h0: 4.9, h1: -0.3 }, { id: 'rio3', r: [94, 196, 105, 200], eje: 'x', h0: 4.9, h1: -0.3 },
];
/** Lo que no se pisa con ninguna agua y no es casa: [qué, r, alto]. Las tapias se ven por encima; los muros del barrio no. */
export const TAPIAS: { que: 'muro' | 'tapia' | 'horno' | 'puesto' | 'pilar'; r: R4; h: number }[] = [
  // los dos muros que cerraron el barrio esa noche, y el del norte
  { que: 'muro', r: [68, 147, 69, 159], h: 4.3 }, { que: 'muro', r: [68, 174, 69, 186], h: 4.3 }, { que: 'muro', r: [30, 133, 43, 134], h: 4.3 },
  // los patios
  { que: 'tapia', r: [19, 173, 23, 174], h: 1.3 }, { que: 'tapia', r: [27, 173, 30, 174], h: 1.3 }, { que: 'tapia', r: [29, 165, 30, 173], h: 1.3 }, { que: 'tapia', r: [49, 173, 53, 174], h: 1.3 }, { que: 'tapia', r: [57, 173, 60, 174], h: 1.3 }, { que: 'tapia', r: [48, 146, 52, 147], h: 1.3 }, { que: 'tapia', r: [57, 146, 65, 147], h: 1.3 }, { que: 'horno', r: [49, 140, 54, 143], h: 2.9 },
  // el borde del plinto: la puerta en el medio y un boquete al este
  { que: 'muro', r: [44, 42, 70, 44], h: 8 }, { que: 'muro', r: [84, 42, 100, 44], h: 8 }, { que: 'muro', r: [107, 42, 112, 44], h: 8 },
  // los puestos del mercado
  ...([[16, 74], [26, 76], [45, 76], [55, 77], [20, 92], [14, 106], [18, 122]] as P2[]).map(([x, y]) => ({ que: 'puesto' as const, r: [x, y, x + 4, y + 2] as R4, h: 1.4 })),
  ...([[56, 34], [66, 34], [88, 34], [98, 34]] as P2[]).map(([x, y]) => ({ que: 'pilar' as const, r: [x, y, x + 2, y + 2] as R4, h: 9 })),
];

// ------------------------------------------------------------------ lo que flota: de techo a techo con el agua arriba, acostado en la calle con el agua abajo
export interface Flota { id: string; que: 'canoa' | 'balsa'; x: number; y: number; /** hacia dónde va su largo, en grados */ g: number; l: number; an: number }
const ca = (id: string, x: number, y: number, g: number, l: number): Flota => ({ id, que: 'canoa', x, y, g, l, an: 3.4 }), ba = (id: string, x: number, y: number, g: number, l: number): Flota => ({ id, que: 'balsa', x, y, g, l, an: 4 });
/** La cubierta, por encima del agua, y por encima del piso cuando está varada. */ export const SOBRE = 0.35, GORDO = 0.55;
export const FLOTAN: Flota[] = [
  // en los Telares
  ca('k1', 36.5, 190, 0, 12.9), ca('k2', 15.5, 180, 90, 11.9), ca('k3', 64.5, 180, 90, 11.9), ca('k4', 16.5, 153, 90, 11.9),
  // de los Telares al otro lado: una canoa larga en la calzada y una balsa en el canal
  ca('k5', 76.5, 190, 0, 14.9), ba('b1', 88.5, 190, 0, 8.9),
  // la plaza, de punta a punta
  ca('p1', 43.8, 103, 0, 11.5), ca('p2', 55.3, 103, 0, 11.5), ca('p3', 66.8, 103, 0, 11.5), ca('p4', 78.3, 103, 0, 11.5), ba('b2', 88.5, 103, 0, 8.9),
  // del mercado a la plaza y a la cornisa del Palacio
  ca('m1', 34, 73.4, 90, 10.7), ca('m2', 34, 84, 90, 10.7), ca('m3', 34, 94.6, 90, 10.7), ca('m4', 58, 54, 90, 7.9),
  // en los Tamborileros
  ca('t1', 100.5, 56.5, 90, 12.9), ca('t2', 132.5, 85, 90, 11.9), ca('t3', 122, 103, 0, 11.9), ca('t4', 152, 98, 0, 11.9), ca('t5', 181, 98, 0, 9.9), ca('t6', 200, 86, 90, 9.9),
  ca('f1', 104, 112, 90, 11.9), ca('f2', 144, 112, 90, 11.9), ca('f3', 167, 112, 90, 11.9), ca('f4', 200.2, 112, 90, 11.9), ba('b3', 104, 132, 90, 7.9),
  // los del río
  ca('r1', 103, 153.5, 90, 12.9), ca('r2', 143.6, 153.5, 90, 12.9), ca('r3', 170.5, 153.5, 90, 12.9), ca('r4', 195.5, 153.5, 90, 12.9), ca('r5', 103, 177, 90, 13.9), ca('r6', 140, 177, 90, 13.9), ca('r7', 176.2, 177, 90, 13.9), ca('r8', 151.5, 141, 0, 12.9), ca('r9', 179.5, 141, 0, 12.9), ca('r10', 155, 190, 0, 15.9), ca('r11', 114, 190, 0, 11.9), ca('r12', 126, 190, 0, 11.9),
  // la del barquero: solo si esa noche llegó (hundida_noche.ts). Une el muelle de los chicos con los del río
  ca('barca', 137.5, 130, 90, 11.9),
];
/** Por dónde se baja de un techo que no tiene escalera: el toldo de la puerta. Se baja y no se sube. */
export const TOLDOS: { id: string; L: P3[] }[] = ([
  ['a2', 66, 146, 0, 1, MEDIO], ['m2', 41, 67, 0, 1, MEDIO], ['u2', 145, 94, 1, 0, MEDIO], ['u3', 161, 105, 0, 1, TECHO], ['v1', 111, 122, 1, 0, TECHO], ['v2', 133, 123, 0, 0.6, TECHO], ['v3', 161, 123, -1, 0, 5], ['v4', 189, 123, -1, 0, TECHO], ['to1', 190, 80, 0, 1, TECHO], ['r1a', 97, 146, 0, 1, TECHO], ['r1c', 161, 146, 0, 1, TECHO], ['r1d', 189, 146, 0, 1, TECHO], ['r2a', 110, 169, 0, 1, TECHO], ['r2b', 135, 169, 0, 1, TECHO], ['r2d', 203, 169, 0, 1, 4], ['r3b', 139, 194, 0, 1, TECHO], ['r3c', 170, 194, 0, 1, TECHO], ['cornisa', 109, 49, 0, 1, 4.7],
] as [string, number, number, number, number, number][]).map(([id, x, y, dx, dy, h]) => { const pie = y > 136 ? -0.3 : 0; return { id, L: [[x + 0.5, y + 0.5, h], [x + 0.5 + dx * 2.6, y + 0.5 + dy * 2.6, h * 0.62], [x + 0.5 + dx * 5.4, y + 0.5 + dy * 5.4, pie]] as P3[] }; })
/* (y del segundo cuerpo de la Torre al pie: al que llega de un salto no lo encierra) */ TOLDOS.push({ id: 'to2', L: [[203.5, 76.5, 9.2], [203.5, 77.9, 6.4], [203.5, 79.5, TECHO]] });

// ------------------------------------------------------------------ lo que cierra un paso, y queda abierto si alguien lo abre
/** La puerta que hay al lado del horno (`puerta`), las rejas de la cárcel (`carcel`) y la del Palacio (`palacio`, que abre la Novia cada noche). */
export const CIERRAN: { id: 'puerta' | 'carcel' | 'palacio'; r: R4; h: number }[] = [{ id: 'puerta', r: [56, 139, 61, 140], h: 4.2 }, { id: 'carcel', r: [131, 105, 142, 106], h: 4.2 }, { id: 'palacio', r: [70, 42, 84, 44], h: 8 }];

// ------------------------------------------------------------------ las cosas que pararon a cada uno, y desde dónde se tocan
export const COSAS = {
  /** el perro: la estaca y la cuerda, en el malecón */ cuerda: { x: 38.5, y: 207 },
  /** la mujer: la tranca está del otro lado, en el zaguán que da a la plaza */ tranca: { x: 58.5, y: 138.2 }, /** y de este */ afuera: { x: 58.5, y: 141.2 },
  /** el sacerdote: las dos argollas de la compuerta, sin nada en el medio */ argollas: { x: 82, y: 209.2 },
  /** el guardia: dónde se le cae la llave (el desagüe, a la salida del puente) */ llave: { x: 95.5, y: 115.4 }, /** y la cerradura */ cerradura: { x: 136.5, y: 107.4 },
  /** el ladrón: la palma seca, al borde del hueco */ palma: { x: 174.4, y: 71 },
  /** el que toca: su lado del cuero, y el otro */ cuero: { x: 57, y: 118.2 }, otro: { x: 60.4, y: 115 },
  /** el torno de la cadena: lo suelta el preso, si sale */ torno: { x: 151.5, y: 126.4 }, cadena: { x: 152 },
} as const;
/** Los otros dos tambores de la ciudad, chicos y en alto: uno en la terraza por la que se llega y otro en los Tamborileros. Con cualquiera empieza la noche, o se va antes el agua. */
export const TAMBORCITOS: { id: string; x: number; y: number }[] = [{ id: 'chico1', x: 12.5, y: 209.5 }, { id: 'chico2', x: 99, y: 94.5 }, { id: 'chico3', x: 139.5, y: 166 }];
/** Los siete faroles de la calle, del primero que prende ella al último. */ export const FAROLES: P2[] = [[98.5, 107.5], [114.5, 107.5], [129.5, 107.9], [146.5, 107.5], [161.5, 107.5], [179.5, 107.5], [199.5, 107.9]];
/** La cadena de ocho que cierra el brazo del canal. */
export const SLUICE: R4 = [84, 206, 93, 207];

/**
 * (un detalle de la historia: no contárselo a Rick ni nombrarlo en los commits. Está en notas/secreto_hilo.md, el del acto 3.) EL SITIO RESERVADO: la cara sur de la casa del tambor, que da a la plaza. El pie de lo tallado va justo en la línea del
 * agua de arriba (`y0`), lo de arriba llega a `y1`. Con el agua alta y quieta hay cinco celdas de agua limpia delante, antes de la fila de canoas: desde ahí se mira, y moverse en la canoa la ensucia. El sacerdote, cuando por fin suelta la compuerta,
 * sube a la azotea de enfrente (`mira`) y se queda de rodillas, quieto, mirando eso hasta que el agua baja. Lo siembra quien la vista: no poner nada en esa pared ni en esa agua.
 */
export const RESERVADO = { x0: 48.5, x1: 68.5, z: 98, y0: AGUA.alta, y1: AGUA.alta + 2.3, agua: [47, 98, 70, 101.2] as R4, mira: [36.4, 101.6] as P2 };

// ------------------------------------------------------------------ los sitios (la letra del plano, dónde, y si es de arriba)
export const SITIOS: Record<string, { p: P2; alto?: boolean }> = {
  E: { p: [15, 204], alto: true }, K: { p: [50, 208] }, L: { p: [36, 165] }, O: { p: [55, 144] }, P: { p: [50, 112] }, M: { p: [34, 80] }, B: { p: [22, 120] }, C: { p: [77, 150] }, G: { p: [77, 46], alto: true }, A: { p: [92, 37], alto: true }, J: { p: [122, 90] }, F: { p: [150, 111] }, N: { p: [136, 109] }, S: { p: [80, 203] }, R: { p: [122, 156] }, V: { p: [186, 178] }, Q: { p: [128, 126] }, D: { p: [112, 56] }, X: { p: [55, 54] },
  a: { p: [55, 192], alto: true }, b: { p: [55, 162], alto: true }, c: { p: [16, 192], alto: true }, d: { p: [16, 170], alto: true }, e: { p: [17, 141], alto: true }, f: { p: [46, 143], alto: true }, g: { p: [30, 108], alto: true }, h: { p: [18, 62], alto: true }, i: { p: [57, 62], alto: true }, j: { p: [98, 70], alto: true }, k: { p: [98, 99], alto: true }, l: { p: [132, 70], alto: true }, m: { p: [161, 68], alto: true }, n: { p: [131, 94], alto: true }, o: { p: [162, 98], alto: true }, p: { p: [200, 98], alto: true }, q: { p: [104, 122], alto: true }, r: { p: [138, 121], alto: true }, s: { p: [166, 122], alto: true }, t: { p: [194, 122], alto: true },
  u: { p: [100, 141], alto: true }, v: { p: [136, 141], alto: true }, w: { p: [166, 141], alto: true }, x: { p: [192, 141], alto: true }, y: { p: [138, 190], alto: true }, z: { p: [200, 68], alto: true },
};
/** De acá se reparte por dónde se camina (nivel_agua.ts, `Marea`): una celda firme de cada azotea y de la calle. Cada azotea tiene cómo llegar y cómo irse (hundida_plano.mjs lo cuenta). */
export const FIRMES: P2[] = [[15, 204], [77, 150], [36, 165], [112, 56], [92, 37], [55, 54], [77, 46], [104, 47], [16, 192], [55, 192], [15, 170], [50, 162], [66, 170], [50, 137], [16, 140], [30, 108], [18, 62], [36, 62], [56, 62], [98, 70], [132, 70], [162, 68], [171, 70], [190, 67], [200, 68], [204, 79], [98, 98], [130, 94], [162, 98], [200, 98], [104, 122], [138, 121], [167, 122], [195, 122], [100, 141], [137, 141], [165, 141], [192, 141], [105, 165], [139, 165], [170, 165], [198, 165], [100, 190], [139, 190], [170, 190]];
/** Por dónde se llega del Manglar, y el pie de las gradas del Palacio. */ export const BOCA: P2 = [10, 204], PUERTA: P2 = [77, 46], HONDO: P2 = [77, 33];
/** El barco de Ama, por el río del este: se lo ve pasar desde lo más alto, en el instante justo. */ export const BARCO: P2[] = [[228, 8], [220.5, 46], [219, 86], [225, 138], [240, 200]];
/** Hasta dónde llega el que cuenta: desde estos techos la vista se abre. */ export const MIRADORES: { x: number; y: number; r: number; abre: number }[] = [{ x: 200, y: 68, r: 7, abre: 420 }, { x: 14, y: 205, r: 5, abre: 300 }, { x: 171, y: 71, r: 5, abre: 300 }];

// ------------------------------------------------------------------ lo que dejaron: no se atraviesa, y nunca corta un paso
/** Lo que quedó en la calle, contra una pared o en un patio: telares, tinas de teñir, tambores, cueros, redes, las sillas de los invitados. [qué, r, hacia dónde da la cara] */
export const ENSERES: { que: 'telar' | 'tina' | 'tambores' | 'cueros' | 'redes' | 'volcada' | 'nasas' | 'balanza' | 'sillas'; r: R4; cara: 's' | 'e' }[] = ([
  ['telar', 20, 165, 22, 166, 's'], ['telar', 26, 165, 28, 166, 's'], ['telar', 50, 165, 52, 166, 's'], ['telar', 53, 165, 55, 166, 's'], ['telar', 56, 165, 58, 166, 's'], ['telar', 62, 140, 64, 141, 's'], ['telar', 14, 147, 16, 148, 's'], ['telar', 17, 147, 19, 148, 's'], ['tina', 31, 194, 33, 196, 'e'], ['tina', 31, 191, 33, 193, 'e'], ['tina', 44, 176, 46, 178, 's'], ['tina', 47, 176, 49, 178, 's'],
  ['tambores', 107, 79, 111, 80, 's'], ['tambores', 139, 79, 143, 80, 's'], ['tambores', 169, 79, 174, 80, 's'], ['tambores', 106, 106, 110, 107, 's'], ['tambores', 170, 106, 174, 107, 's'], ['tambores', 189, 128, 190, 128, 's'], ['cueros', 116, 73, 117, 78, 'e'], ['cueros', 146, 74, 147, 78, 'e'], ['cueros', 146, 101, 147, 105, 'e'], ['cueros', 176, 101, 177, 105, 'e'], ['cueros', 112, 120, 113, 124, 'e'],
  ['redes', 112, 150, 117, 151, 's'], ['redes', 149, 167, 154, 168, 's'], ['redes', 181, 165, 186, 166, 's'], ['redes', 117, 185, 122, 186, 's'], ['redes', 149, 150, 154, 151, 's'], ['volcada', 120, 143, 126, 145, 's'], ['volcada', 184, 190, 190, 192, 's'], ['volcada', 152, 174, 158, 176, 's'], ['nasas', 117, 166, 120, 167, 's'], ['nasas', 181, 152, 184, 153, 's'], ['nasas', 110, 200, 113, 201, 's'],
  ['balanza', 40, 80, 43, 81, 's'], ['sillas', 48, 37, 58, 38, 's'], ['sillas', 48, 40, 58, 41, 's'], ['sillas', 98, 38, 108, 39, 's'],
] as [string, number, number, number, number, string][]).map(([que, a, b, c, d, cara]) => ({ que: que as 'telar', r: [a, b, c, d] as R4, cara: cara as 's' }));
/** Un rincón de alguien en su azotea: qué vida es (hundida_azoteas.ts), dónde empieza contra el pretil, cuánto ocupa a lo largo y hacia adentro, de qué lado tiene el pretil (`n` o `o`: así nada tapa al que pasa por delante) y si es alto y no se pisa. */
export interface Rincon { v: number; casa: number; x: number; z: number; an: number; fo: number; l: 'n' | 'o'; alto: boolean; sem: number }
/** [ancho, fondo, se pisa] de cada vida. 1 cama, 2 tinajas de lluvia, 3 ají secándose, 4 juego a medio jugar, 5 jaulas, 6 juguetes, 7 telar chico, 8 cocina, 9 matas, 10 ropa tendida, 11 redes, 12 altar, 13 ollas sin quemar, 14 tambores, 15 amates, 16 la escotilla por donde se sube de la casa */
export const VIDAS: [number, number, boolean][] = [[0, 0, true], [3, 2, false], [4, 1, false], [4, 2, true], [2, 2, true], [3, 1, false], [3, 2, true], [2, 1, false], [3, 1, false], [4, 1, false], [5, 1, false], [4, 1, false], [2, 1, false], [3, 2, false], [3, 1, false], [3, 1, false], [2, 2, false]];
/** Cuáles vidas son de cada barrio (1 Telares, 2 plaza, 3 Tamborileros, 4 río, 5 mercado). Los del río recogieron antes de irse. */
const DE: Record<number, number[]> = { 1: [7, 10, 1, 6, 3, 2, 8, 12, 10, 4], 2: [3, 8, 4, 1, 12, 9, 2, 15], 3: [14, 1, 8, 4, 2, 6, 5, 9, 10, 15, 13], 4: [11, 2, 11, 9], 5: [13, 5, 3, 9, 8, 2, 15] };
function rincones(C: Ciudad): Rincon[] {
  const L: Rincon[] = [], usa = new Set<number>(), T0 = (...k: Cambio[]) => Object.fromEntries(CAMBIOS.map((c) => [c, k.includes(c) ? -Infinity : Infinity])) as Tiempos, SE: [number, number, number, number][] = []; for (const T of [T0(), T0(...CAMBIOS.filter((c) => c !== 'tambor')), T0(...CAMBIOS), ...CAMBIOS.map((c) => T0(c))]) for (const c of Object.values(plan(T).C)) for (let i = 0; i < c.P.length; i++) { const a = c.P[i], b = c.P[i + 1] ?? a; SE.push([a.x, a.y, b.x, b.y]); }
  const seg = (x: number, y: number) => { let m = 99; for (const [a, b, c, d] of SE) { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0, q = Math.hypot(a + (c - a) * t - x, b + (d - b) * t - y); if (q < m) m = q; } return m; }, PU: [number, number, number][] = [...FIRMES.map((q) => [q[0] + 0.5, q[1] + 0.5, 1.9]), ...COFRES.map((q) => [q.x + 0.5, q.y + 0.5, 2.4]), ...Object.values(SITIOS).map((q) => [...q.p, 1.4]), ...TAMBORCITOS.map((q) => [q.x, q.y, 3]), ...Object.values(COSAS).filter((q) => 'y' in q).map((q) => [q.x, (q as any).y, 3]), ...TOLDOS.map((q) => [q.L[0][0], q.L[0][1], 2.8]), ...PELEAS.filter((q) => q.alto).map((q) => [q.x, q.y, 1.6]), [RESERVADO.mira[0], RESERVADO.mira[1], 3], [196.5, 163.5, 3]] as [number, number, number][];
  CASAS.forEach((c, n) => { if (c.macizo || c.t > 10) return; const [x0, z0, x1, z1] = c.r, bar = c.r[0] >= 93 ? (c.r[1] >= 130 ? 4 : 3) : c.r[1] >= 132 ? 1 : c.r[1] < 80 ? 5 : 2, D = DE[bar]; let s = n * 977 + 13, vez = n * 3; const az = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }, suya = (x: number, z: number) => x >= x0 && z >= z0 && x < x1 && z < z1, sirve = (a: number, b: number, an: number, fo: number, l: 'n' | 'o') => { const w = l === 'n' ? an : fo, h = l === 'n' ? fo : an; for (let z = b - 1; z < b + h + 1; z++) for (let x = a - 1; x < a + w + 1; x++) { const i = z * W + x, den = x >= a && x < a + w && z >= b && z < b + h; if (usa.has(i)) return false; if (!suya(x, z)) { if (C.flota[i] || C.esc[i] || C.que[i] === QUE.doble || C.que[i] === QUE.palma || (C.que[i] === QUE.azotea && C.alto[i] < c.t + 0.1 && C.alto[i] > c.t - 0.9)) return false; continue; } if (den && (C.que[i] !== QUE.azotea || C.flota[i] || seg(x + 0.5, z + 0.5) < 1.15 || PU.some((q) => Math.hypot(q[0] - x - 0.5, q[1] - z - 0.5) < q[2]))) return false; } return true; };
    const pone = (v: number, l: 'n' | 'o', u: number) => { const [an, fo, pisa] = VIDAS[v], a = l === 'n' ? x0 + u : x0, b = l === 'n' ? z0 : z0 + u; if (u < 0 || u + an > (l === 'n' ? x1 - x0 : z1 - z0) || !sirve(a, b, an, fo, l) || (l === 'n' ? z1 - z0 : x1 - x0) < fo + 4) return false; L.push({ v, casa: n, x: a, z: b, an, fo, l, alto: !pisa, sem: n * 31 + L.length * 7 }); const w = l === 'n' ? an : fo, h = l === 'n' ? fo : an; for (let z = b; z < b + h; z++) for (let x = a; x < a + w; x++) { usa.add(z * W + x); if (!pisa) { C.que[z * W + x] = QUE.tapia; } } return true; };
    let hay = 0; const tope = bar === 4 ? 2 : Math.max(2, Math.min(5, Math.round(((x1 - x0) * (z1 - z0)) / 34))), lados: ('n' | 'o')[] = az() < 0.5 ? ['n', 'o'] : ['o', 'n']; /* (la escotilla primero: por algún lado subieron) */ if (!C.esc.some((e, i) => e > 0 && suya((i % W) - 1, Math.floor(i / W)) )) for (let k = 0, ya = false; k < 30 && !ya; k++) ya = pone(16, lados[k % 2], Math.floor(az() * 12)); for (let k = 0; k < 70 && hay < tope; k++) { const l = lados[k % 2], v = D[vez % D.length]; if (pone(v, l, Math.floor(az() * ((l === 'n' ? x1 - x0 : z1 - z0) - VIDAS[v][0] + 1)))) { hay++; vez++; } else if (k % 6 === 5) vez++; } });
  return L;
}

// ------------------------------------------------------------------ las cuentas
/** Qué es cada celda. */ export const QUE = { nada: 0, calle: 1, azotea: 2, canal: 3, macizo: 4, escalera: 5, doble: 6, tapia: 7, palma: 8 } as const;
export interface Ciudad {
  /** ¿hay piso (o agua) ahí? */ pisa: Uint8Array; /** el terreno: la calle, el lecho, lo que es tierra en alto */ suelo: Float32Array; /** a qué altura se pisa yendo por abajo (la azotea, si ahí no se pasa por debajo) */ alto: Float32Array; /** el techo de lo que es de dos pisos, o -99 */ arco: Float32Array; que: Uint8Array; mat: Uint8Array;
  /** qué flota encima (1 + índice) */ flota: Uint8Array; /** a cuánto queda cada cubierta cuando está varada */ posa: number[]; /** qué escalera es (1 + índice) */ esc: Uint8Array;
  /** lo que dejaron en las azoteas */ rincones: Rincon[]; /** lo que cambia el mapa: la palma tendida, la canoa del barquero */ E: { palma: boolean; barca: boolean };
}
export const ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x), dentro = (r: R4, x: number, y: number) => x >= r[0] && y >= r[1] && x < r[2] && y < r[3];
/** ¿Está (x, y) encima de lo que flota? */
export const encima = (f: Flota, x: number, y: number, mas = 0) => { const a = (f.g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), u = (x - f.x) * c + (y - f.y) * s, v = -(x - f.x) * s + (y - f.y) * c; return Math.abs(u) <= f.l / 2 + mas && Math.abs(v) <= f.an / 2 + mas; };
/** La cubierta de lo que flota con el agua en `y`, si en el piso queda a `posa`. */ export const cubierta = (posa: number, y: number) => Math.max(posa, y + SOBRE);
/** ¿Esa canoa está donde la pinta el mapa? (La del barquero, solo si llegó, y recién cuando el agua la cruza.) */ export const puesta = (C: Ciudad, k: number, y: number) => FLOTAN[k].id !== 'barca' || (C.E.barca && y > 1.5);
/** A qué altura se pisa una celda con el agua en `y`, yendo por arriba o por abajo. */
export const altoDe = (C: Ciudad, i: number, y: number, arriba: boolean): number => { const k = C.flota[i]; if (k && puesta(C, k - 1, y)) { const d = cubierta(C.posa[k - 1], y); if (d > C.alto[i]) return d; } return arriba && C.arco[i] > -90 && (C.que[i] !== QUE.palma || C.E.palma) ? C.arco[i] : C.alto[i]; };
/** Una cuesta o una escalera, en un punto cualquiera (sin saltos de celda en celda). */
const sube = (r: R4, eje: 'x' | 'y', h0: number, h1: number, x: number, y: number) => { const f = eje === 'x' ? (x - r[0]) / (r[2] - r[0]) : (y - r[1]) / (r[3] - r[1]); return h0 + (h1 - h0) * Math.max(0, Math.min(1, f)); };
export const altoEscalera = (k: number, x: number, y: number) => { const e = ESCALERAS[k]; return Math.max(0, sube(e.r, e.eje, e.h0, e.h1, x, y)); };

/** La ciudad entera, celda por celda. Es siempre la misma: la gente de esa noche se la sabe de memoria. */
export function ciudad(): Ciudad {
  const N = W * H, pisa = new Uint8Array(N), suelo = new Float32Array(N), mat = new Uint8Array(N), arco = new Float32Array(N).fill(-99), que = new Uint8Array(N), flota = new Uint8Array(N), esc = new Uint8Array(N), cada = (r: R4, f: (i: number, x: number, y: number) => void) => { for (let y = Math.max(0, r[1]); y < Math.min(H, r[3]); y++) for (let x = Math.max(0, r[0]); x < Math.min(W, r[2]); x++) f(y * W + x, x, y); };
  for (const s of SUELOS) cada(s.r, (i, x, y) => { pisa[i] = 1; suelo[i] = s.a === undefined ? s.h : sube(s.r, s.eje!, s.h, s.a, x + 0.5, y + 0.5); mat[i] = s.m; que[i] = suelo[i] <= LECHO + 0.1 ? QUE.canal : QUE.calle; });
  { const t = TAMBOR, b = t.r + 2.6; cada([Math.floor(t.x - b), Math.floor(t.y - b), Math.ceil(t.x + b), Math.ceil(t.y + b)], (i, x, y) => { const d = Math.hypot(x + 0.5 - t.x, y + 0.5 - t.y); if (d < b) { suelo[i] = t.h * Math.max(0, Math.min(1, (b - d) / 2.6)); mat[i] = 2; } if (d < t.cuero) que[i] = QUE.tapia; }); }
  const alto = suelo.slice();
  for (const c of CASAS) cada(c.r, (i) => { alto[i] = c.t; que[i] = c.macizo ? QUE.macizo : QUE.azotea; });
  ESCALERAS.forEach((e, k) => cada(e.r, (i, x, y) => { alto[i] = Math.max(0, sube(e.r, e.eje, e.h0, e.h1, x + 0.5, y + 0.5)); que[i] = QUE.escalera; esc[i] = k + 1; }));
  for (const d of DOBLES) cada(d.r, (i) => { alto[i] = suelo[i]; arco[i] = d.t; que[i] = d.si ? QUE.palma : QUE.doble; });
  for (const t of TAPIAS) cada(t.r, (i) => { que[i] = t.que === 'muro' ? QUE.macizo : QUE.tapia; });
  // los faroles no se atraviesan
  for (const [x, y] of FAROLES) que[ce(x, y)] = QUE.tapia;
  const posa = FLOTAN.map((f, k) => { const L: number[] = []; cada([Math.floor(f.x - f.l), Math.floor(f.y - f.l), Math.ceil(f.x + f.l), Math.ceil(f.y + f.l)], (i, x, y) => { if (!pisa[i] || !encima(f, x + 0.5, y + 0.5) || que[i] === QUE.azotea || que[i] === QUE.macizo || que[i] === QUE.escalera || que[i] === QUE.tapia) return; flota[i] = k + 1; L.push(suelo[i]); }); L.sort((a, b) => a - b); return (L[Math.floor(L.length * 0.35)] ?? 0) + GORDO; });
  const C: Ciudad = { pisa, suelo, alto, arco, que, mat, flota, posa, esc, rincones: [], E: { palma: false, barca: false } }; for (const e of ENSERES) cada(e.r, (i) => { if (pisa[i] && que[i] === QUE.calle && !flota[i]) que[i] = QUE.tapia; }); C.rincones = rincones(C); return C;
}
/** Las celdas de un rectángulo. */ export const celdas = (r: R4): number[] => { const L: number[] = []; for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) L.push(y * W + x); return L; };
