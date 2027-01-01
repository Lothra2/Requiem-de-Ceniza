// El Manglar Negro (a3_pantano): todas las medidas. Mover algo es tocar acá.
// LA LEY, de donde sale todo lo demás: **todo silencio tiene dueño**. La voz la pone donde quiere; el silencio lo lleva puesto. Donde las ranas cantan y hay luciérnagas no hay nadie, y el suelo sostiene. Donde se callan, hay alguien:
// ella si el hueco camina, los suyos si está quieto debajo del barro, un marinero de Oyá si además habla y no sabe tu nombre, y tú mismo si vas corriendo. Por tu hueco te encuentra ella. No se explica nunca en pantalla.
// Se mide como la Selva: `a` a la derecha de la pantalla, `b` hacia abajo, desde el medio del mapa. El tercer número de las sendas es la altura.
export type P2 = [number, number]; export type P3 = [number, number, number];
export const W = 275, H = 275; const CX = 137, CY = 137, S2 = Math.SQRT1_2;
export const cel = (a: number, b: number): P2 => [CX + (a + b) * S2, CY + (b - a) * S2], pant = (x: number, y: number): P2 => [(x - CX - (y - CY)) * S2, (x - CX + y - CY) * S2];
/** El agua: a cuánto queda con cada marea. La mueven los tambores del Muelle. */ export const AGUA = { baja: 0, alta: 0.85 } as const;
/** Cuánto dura cada una, y con cuánto aviso suenan los tambores (segundos). */ export const TURNO = { baja: 46, alta: 30, avisa: 7 } as const;
/** Con cuánta agua encima se camina. */ export const MOJA = 1.2; /** El escalón más alto que se sube. */ export const ESCALON = 0.85; /** El fondo de los canales. */ export const HONDO = -3.4;

// ------------------------------------------------------------------ la tierra
export interface Isla { id: string; a: number; b: number; r: number; /** achatada */ al?: number; h: number; m: number }
/** Lo firme. `m`: con qué se pinta (TEMA.pisos). */
export const ISLAS: Isla[] = [
  { id: 'E', a: -161, b: 0, r: 11, h: 0.9, m: 0 }, { id: 'R', a: -120, b: 1, r: 23, h: 0.75, m: 0 }, { id: 'V1', a: -80, b: -44, r: 18, h: 1, m: 0 }, { id: 'V2', a: -72, b: 51, r: 18, h: 1, m: 0 }, { id: 'O', a: -29, b: 10, r: 21, al: 0.82, h: 0.75, m: 0 }, { id: 'D', a: -28, b: 93, r: 15, al: 0.8, h: 0.9, m: 0 },
  { id: 'BA', a: -42, b: -53, r: 12, h: 0.85, m: 0 }, { id: 'BB', a: 23, b: -61, r: 11, h: 0.85, m: 0 }, { id: 'A', a: 25, b: 47, r: 18, h: 0.9, m: 0 }, { id: 'V3', a: 40, b: -92, r: 17, al: 0.85, h: 1, m: 0 }, { id: 'M', a: 60, b: -5, r: 17, h: 0.9, m: 0 }, { id: 'N', a: 106, b: -58, r: 14, h: 1, m: 0 }, { id: 'T', a: 104, b: 60, r: 14, h: 1, m: 0 },
  // los rincones
  { id: 'X1', a: -115, b: -49, r: 8, h: 0.9, m: 0 }, { id: 'X2', a: -126, b: 41, r: 8.5, h: 0.9, m: 0 }, { id: 'X3', a: -24, b: -110, r: 9, h: 0.9, m: 0 }, { id: 'X4', a: 62, b: 94, r: 9, h: 0.9, m: 0 }, { id: 'X5', a: 79, b: -38, r: 7.5, h: 0.9, m: 0 }, { id: 'X6', a: 8, b: 112, r: 8.5, h: 0.9, m: 0 }, { id: 'X7', a: 70, b: 31, r: 7, h: 0.9, m: 0 },
  // (un secreto: no contárselo a Rick) el islote al que no llega ninguna senda
  { id: 'X9', a: 29, b: -17, r: 4.5, h: 0.9, m: 0 },
];
/** El Espejo: la sala abierta de agua negra. Un palmo de agua, quieta. */ export const ESPEJO = { a: 121, b: 0, r: 25.5, h: -0.28 };
export type Que = 'fango' | 'raiz' | 'vado' | 'calzada' | 'tabla';
export interface Senda { id: string; q: Que; an: number; L: P3[] }
/** El **fango** es ancho, liso, claro, con flores: por ahí llama la voz, y **no lleva a ninguna parte**: termina en barro que traga, y de ahí para allá hay agua. Ella llama siempre hacia donde no hay camino, así que el que lo entiende la usa al revés. La **raíz** es angosta, torcida y fea, y sostiene. El **vado** es raíz baja: con la alta no se pisa. */
export const SENDAS: Senda[] = [
  { id: 'calzada', q: 'calzada', an: 10, L: [[-172, 0, 1.2], [-160, 0, 1.1], [-150, -1, 0.9], [-138, 0, 0.8]] },
  { id: 'f1', q: 'fango', an: 11, L: [[-106, 12, 0.5], [-98, 20, 0.35], [-93, 26.5, 0.35]] }, { id: 'f2', q: 'fango', an: 11, L: [[-61, 46, 0.6], [-55, 41, 0.35], [-50.5, 37, 0.35]] }, { id: 'f3', q: 'fango', an: 13, L: [[-14, 9, 0.5], [2, 10, 0.3], [14, 9.5, 0.3], [20, 8.5, 0.35]] },
  { id: 'f4', q: 'fango', an: 10, L: [[74, -4, 0.6], [79, -3, 0.35], [82, -3, 0.35]] }, { id: 'f6', q: 'fango', an: 11, L: [[38, 53, 0.6], [50, 57.5, 0.35], [59, 60, 0.35]] }, { id: 'f7', q: 'fango', an: 11, L: [[54, -89, 0.6], [62, -85, 0.35], [69, -80.5, 0.35]] }, { id: 'f10', q: 'fango', an: 10, L: [[-66, -36, 0.6], [-60, -32, 0.35], [-54.5, -29, 0.35]] },
  { id: 'f5', q: 'calzada', an: 8, L: [[24, -68, 0.8], [28, -76, 0.9], [33, -84, 0.9]] }, { id: 'f9', q: 'calzada', an: 8, L: [[-15, 90, 0.8], [0, 80, 1], [12, 68, 1], [18, 58, 0.8]] },
  { id: 'r1', q: 'raiz', an: 5.4, L: [[-116, -16, 0.9], [-110, -25, 1.9], [-101, -30, 2.2], [-93, -37, 1]] }, { id: 'r2', q: 'raiz', an: 5.4, L: [[-122, 20, 0.9], [-127, 28, 2], [-126, 38, 1]] }, { id: 'r2b', q: 'raiz', an: 5.4, L: [[-120, 47, 1], [-110, 54, 2.1], [-99, 60, 2], [-87, 56, 1]] },
  { id: 'r3', q: 'raiz', an: 5.4, L: [[-76, -30, 1], [-71, -19, 2], [-62, -8, 2.3], [-51, -3, 1.9], [-44, 3, 0.9]] }, { id: 'r4', q: 'raiz', an: 5.4, L: [[-64, 64, 1], [-57, 76, 2.1], [-46, 84, 2], [-38, 89, 1]] },
  { id: 'r5', q: 'raiz', an: 5.4, L: [[-80, -59, 1], [-76, -74, 2.1], [-62, -84, 2.3], [-50, -98, 2.1], [-32, -109, 1]] }, { id: 'r5b', q: 'raiz', an: 5.4, L: [[-16, -111, 1], [-4, -107, 2], [10, -103, 2.2], [26, -97, 1]] },
  { id: 'r6', q: 'raiz', an: 5.4, L: [[-26, 26, 0.9], [-18, 37, 2], [-6, 44, 2.2], [9, 46, 1]] }, { id: 'r7', q: 'raiz', an: 5.4, L: [[-18, 101, 1], [-8, 109, 2], [0, 112, 1]] }, { id: 'r7b', q: 'raiz', an: 5.4, L: [[16, 111, 1], [30, 104, 2.1], [44, 102, 2.1], [54, 97, 1]] }, { id: 'r7c', q: 'raiz', an: 5.4, L: [[69, 89, 1], [80, 82, 2], [92, 73, 2], [97, 69, 1]] },
  { id: 'r8', q: 'raiz', an: 5.4, L: [[-26, -6, 0.9], [-24, -16, 2], [-17, -25, 2.4], [-11, -32, 2.4]] }, { id: 'r9', q: 'raiz', an: 5.4, L: [[32, -57, 0.95], [38, -45, 2.1], [45, -33, 2.3], [50, -24, 2], [54, -18, 1]] },
  { id: 'r10', q: 'raiz', an: 5.4, L: [[36, 34, 1], [44, 26, 2.1], [51, 19, 2.1], [55, 10, 1]] }, { id: 'r11', q: 'raiz', an: 5.4, L: [[67, -19, 1], [74, -30, 1.4], [79, -38, 1]] }, { id: 'r11b', q: 'raiz', an: 5.4, L: [[83, -44, 1], [90, -52, 2], [97, -57, 1]] }, { id: 'r12', q: 'raiz', an: 5.4, L: [[67, 9, 1], [71, 19, 1.6], [71, 27, 1]] }, { id: 'r12b', q: 'raiz', an: 5.4, L: [[75, 36, 1], [84, 44, 2.1], [94, 52, 1]] },
  { id: 'r13', q: 'raiz', an: 5.4, L: [[112, -46, 1], [121, -39, 2], [126, -30, 1.4], [125, -22, 0]] }, { id: 'r14', q: 'raiz', an: 5.4, L: [[111, 48, 1], [121, 40, 2], [126, 31, 1.4], [125, 22, 0]] }, { id: 'r15', q: 'raiz', an: 5.4, L: [[46, -80, 1], [54, -66, 2.1], [56, -50, 2.3], [58, -34, 2], [59, -20, 1]] },
  { id: 'r20', q: 'raiz', an: 5.4, L: [[-38, -63, 1], [-26, -72, 2.1], [-4, -76, 2.3], [10, -72, 2], [16, -67, 1]] }, { id: 'r21', q: 'raiz', an: 5.4, L: [[-68, -56, 1], [-60, -64, 2], [-52, -61, 1]] }, { id: 'r22', q: 'raiz', an: 5.4, L: [[-98, -46, 1], [-103, -50, 1.7], [-108, -50, 1]] },
  // la Raíz Madre: el arco que pasa por encima del fango grande. Desde arriba se ve quién espera abajo
  { id: 'madre', q: 'raiz', an: 6, L: [[-13, -28, 2.4], [-4, -21, 3.4], [6, -10, 4.5], [13, 1, 4.7], [19, 11, 4.7], [23, 22, 3.9], [24, 32, 1]] },
  // por donde se sube al barco, y por donde se baja de la proa
  { id: 'plancha', q: 'tabla', an: 4.4, L: [[-35, -58, 0.9], [-26, -63, 2.6], [-15, -63, 4.4], [-8.5, -61, 4.6], [-7.5, -54, 4.6]] }, { id: 'cadena', q: 'tabla', an: 4.4, L: [[12, -46.8, 4.6], [19.5, -46.5, 4.55], [26, -49, 2.9], [26, -56, 0.95]] },
  // las raíces bajas: solo con la baja
  { id: 'v1', q: 'vado', an: 5.6, L: [[-131, -17, 0.3], [-129, -29, -0.72], [-121, -42, 0.3]] }, { id: 'v2', q: 'vado', an: 5.6, L: [[-35, -6, 0.3], [-36, -22, -0.72], [-38, -42, 0.3]] }, { id: 'v3', q: 'vado', an: 5.6, L: [[34, 31, 0.3], [38, 18, -0.72], [44, 2, 0.3]] }, { id: 'v4', q: 'vado', an: 5.6, L: [[-88, 66, 0.3], [-80, 82, -0.72], [-60, 95, -0.72], [-42, 95, 0.3]] },
];
/** Lo que flota y solo une con la alta: [a, b] de punta a punta, entre dos raíces altas. */
export interface Tronco { id: string; de: P2; a: P2; an: number }
export const TRONCOS: Tronco[] = [{ id: 't1', de: [-97, -10], a: [-71, -17], an: 3.8 }, { id: 't2', de: [-62, -82], a: [-28, -72], an: 3.8 }, { id: 't3', de: [56, 20], a: [84, 42], an: 3.8 }];
/** Los muñones donde apoyan: un pedazo de raíz alta. */
SENDAS.push({ id: 'm1', q: 'raiz', an: 5, L: [[-100, -3, 0.9], [-97, -9, 1.9]] });
/** A cuánto queda la cubierta de un tronco sobre el agua. */ export const SOBRE = 0.5;

/** El barro que traga. `de`: quién espera debajo. El piso de verdad está más abajo: encima va la costra (guion_manglar.ts). */
export interface Traga { id: string; a: number; b: number; r: number; n: number }
export const TRAGAN: Traga[] = [{ id: 'l1', a: -92.5, b: 27, r: 7, n: 3 }, { id: 'l2', a: -50, b: 37, r: 6.5, n: 4 }, { id: 'l3', a: 20.5, b: 8.5, r: 7.5, n: 5 }, { id: 'l4', a: 82.5, b: -3, r: 5.6, n: 4 }, { id: 'l5', a: -54, b: -29, r: 6, n: 4 }, { id: 'l6', a: 59.5, b: 60, r: 7, n: 5 }, { id: 'l7', a: 69.5, b: -80, r: 7, n: 5 }];
/** La costra, y hasta dónde se hunde uno (a la rodilla larga). */ export const COSTRA = 0.36, TRAGO = 1.25;

// ------------------------------------------------------------------ el barco de Ama: la popa al oeste, la proa al este
export const BARCO = { a: -7, b: -49, g: 0.1, l: 46, an: 14, cub: 4.6, popa: 6.7 };
/** De lo de la pantalla a lo del barco: `u` a lo largo (la popa en menos), `v` a lo ancho. */
export const enBarco = (a: number, b: number): P2 => { const c = Math.cos(BARCO.g), s = Math.sin(BARCO.g), x = a - BARCO.a, y = b - BARCO.b; return [x * c + y * s, -x * s + y * c]; }, deBarco = (u: number, v: number): P2 => { const c = Math.cos(BARCO.g), s = Math.sin(BARCO.g); return [BARCO.a + u * c - v * s, BARCO.b + u * s + v * c]; };
/** La media manga a cada altura de la eslora. */ export const manga = (u: number) => (BARCO.an / 2) * (u > 6 ? Math.sqrt(Math.max(0, 1 - ((u - 6) / (BARCO.l / 2 - 5.9)) ** 2)) : u < -17 ? 1 - ((-17 - u) / 6) ** 2 * 0.22 : 1);
const cubierta = (a: number, b: number): number => { const [u, v] = enBarco(a, b); if (Math.abs(u) > BARCO.l / 2 || Math.abs(v) > manga(u) - 0.3) return -99; return u < -13 ? BARCO.popa : u < -8 && Math.abs(v) < 2.4 ? BARCO.popa + ((u + 13) / 5) * (BARCO.cub - BARCO.popa) : BARCO.cub; };
/** Las cosas del barco, en (u, v). */ export const DEL_BARCO = { campana: [-9.2, -4.4] as P2, mira: [-19, 0] as P2, paginas: [[-16.5, 3.6], [2, -3.4], [14.5, 1.2]] as P2[], cofre: [-20.5, -3.4] as P2, mastil: [0, 0] as P2, trinquete: [11.5, 0] as P2 };
/** La escala de soga enrollada en la borda del sur: baja a la raíz que viene de los que contestaron. */ export const ESCALA = { de: [-11, -31] as P2, a: [-10.4, -43] as P2, an: 3.8, h0: 2.4, h1: 4.6 };
/** La estacada: cierra lo que va de la boca al nido de las garzas. Se abre del lado del nido. */ export const ESTACADA = { L: [[-150, 7, 0.9], [-143, 20, 1.9], [-133, 35, 1]] as P3[], a: -142, b: 21.6, an: 5.4, lado: 1 };
SENDAS.push({ id: 'estacada', q: 'raiz', an: 5, L: ESTACADA.L });

// ------------------------------------------------------------------ lo que hay en cada lugar
/** Chozas de palos: a, b, giro (grados en la pantalla), ancho, hondo. Debajo no se pasa. */
export const CHOZAS: [number, number, number, number, number][] = [[-88, -50, 12, 8, 6], [-74, -53, -14, 7, 6], [-69.5, -37, 30, 7, 6], [-87, -36, -8, 7, 5], [-81, 45, 8, 8, 6], [-64, 43, -20, 7, 6], [-62, 57, 14, 7, 6], [-77, 62, -6, 8, 6], [31, -97, 10, 7, 6], [44, -101, -8, 8, 6], [51, -91, 24, 7, 6], [36, -85.5, -18, 6, 5], [-30, 99, 6, 9, 5]];
/** Los mangles grandes: a, b, radio del tronco, alto. */
export const MANGLES: [number, number, number, number][] = [[-137, 16, 1.5, 17], [-131, -15, 1.3, 15], [-104, -15, 1.4, 16], [-102, 17, 1.2, 14], [-93, -28, 1.2, 15], [-66, -28, 1.5, 18], [-95, 46, 1.3, 15], [-56, 64, 1.4, 16], [-45, -8, 1.3, 16], [-12, 24, 1.4, 17], [-47, 17, 1.2, 15], [-56, -58, 1.2, 15], [12, 34, 1.7, 20], [39, 58, 1.7, 20], [36, 38, 1.5, 19], [14, 57, 1.6, 20], [52, 8, 1.3, 16], [79, 9, 1.4, 17], [54, -14, 1.2, 15], [30, -55, 1.2, 14], [57, -99, 1.4, 16], [27, -86, 1.2, 14], [-38, 103, 1.3, 15], [-15, 84, 1.2, 14], [-33, -116, 1.3, 16], [93, -68, 1.5, 18], [119, -56, 1.5, 18], [91, 68, 1.5, 18], [118, 57, 1.5, 18], [-122, -56, 1.1, 14], [-134, 46, 1.2, 15], [70, 100, 1.2, 14], [3, 119, 1.2, 15]];
/** (vestido) Las cosas que no se atraviesan: a, b y cuánto ocupan. Son pocas, en lo ancho de cada lugar, y ninguna corta un paso. */
export const SOLIDOS: [number, number, number][] = [[-163, -5.4, 0.45], [-110.6, -47.2, 1.3], [-124.2, 38.4, 1.5], [-80, -45, 1.5], [-77.4, -49.5, 0.4], [-71, 53, 1.1], [41.6, -93.4, 1], [-20.6, -113.6, 0.9], [8.6, 110.4, 1.2], [60, 91.6, 1.7], [63.4, -8.4, 1], [103, -61.5, 0.9]];
/** Los arcos de raíz de Los Arcos: de dónde a dónde y qué tan altos. Se pasa por debajo. */
export const ARQUEAN: [P2, P2, number][] = [[[10, 40], [30, 31], 9], [[17, 60], [40, 50], 11], [[27, 62], [42, 41], 8], [[8, 50], [20, 62], 7], [[32, 32], [43, 45], 7.5]];
/** Los que contestaron: a, b y hacia dónde miran (grados). El que no tiene rana todavía está. */
export const SENTADOS: [number, number, number][] = [[-46, 15, 150], [-43, 21, 130], [-36.5, 25.4, 110], [-31, 26.2, 95], [-22, 25, 75], [-15.6, 20.6, 50], [-12, 14.5, 20], [-12.8, 3.4, -25], [-31.5, -6, -95], [-37, -5, -110], [-44.5, 0.5, -150], [-47.6, 7, 175], [-20, -4.6, -60]];
export interface Marinero { id: string; a: number; b: number; g: number }
export const MARINEROS: Marinero[] = [{ id: 's1', a: -118.5, b: -53, g: -140 }, { id: 's2', a: -16.5, b: -1.5, g: -45 }, { id: 's3', a: -27.5, b: -115, g: -110 }];
/** Los seis sitios del Espejo donde se para: un muñón y sus ranas. */ export const PUESTOS: P2[] = [0, 1, 2, 3, 4, 5].map((i) => { const g = (i / 6) * Math.PI * 2 + 0.5; return [ESPEJO.a + Math.cos(g) * 16.5, ESPEJO.b + Math.sin(g) * 16.5] as P2; });

// ------------------------------------------------------------------ el silencio que camina
/** Por dónde anda ella cuando no sabe de ti. Va en línea recta, por encima del agua. */
export const RONDA: P2[] = [[-96, -2], [-62, 14], [-58, -24], [-24, -22], [-8, 30], [6, -62], [22, -30], [44, 26], [60, 42], [36, 78], [84, -18], [92, 26], [88, -62], [-52, 92], [-44, -84], [-106, 34]];

// ------------------------------------------------------------------ las cuentas
const onda = (a: number, b: number) => Math.sin(a * 0.43 + b * 0.19) * 0.6 + Math.sin(b * 0.61 - a * 0.27) * 0.45 + Math.sin(a * 1.1 + b * 0.9) * 0.25;
const cerca = (L: readonly P3[], a: number, b: number): { d: number; h: number; k: number } => { let d = 1e9, h = 0, k = 0; for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy))), e = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (e < d) { d = e; h = p[2] + (q[2] - p[2]) * t; k = i + t; } } return { d, h, k }; };
/** ¿Cuánto falta para la orilla de una isla? (en menos, adentro) */
const alBorde = (q: { a: number; b: number; r: number; al?: number }, a: number, b: number, ru = 0.08) => { const x = a - q.a, y = (b - q.b) / (q.al ?? 1), g = Math.atan2(y, x); return Math.hypot(x, y) - q.r * (1 + Math.sin(g * 3 + q.a) * ru + Math.sin(g * 5 + q.b) * ru * 0.6); };
/** Qué hay en cada celda. */ export const QUE = { hondo: 0, isla: 1, fango: 2, raiz: 3, vado: 4, barco: 5, calzada: 6, espejo: 7, tronco: 8, tabla: 9, choza: 10, fuera: 11 } as const;
export interface Mapa { /** la altura del terreno */ alto: Float32Array; /** el lomo de lo que pasa por encima, o -99 */ arco: Float32Array; que: Uint8Array; /** 1 + qué tronco flota ahí */ flota: Uint8Array; /** 1 + qué barro traga ahí */ traga: Uint8Array; /** hay piso o agua (lo demás no se pisa nunca) */ pisa: Uint8Array }
let hecho: Mapa | null = null;
export function mapa(): Mapa {
  if (hecho) return hecho; const N = W * H, M: Mapa = { alto: new Float32Array(N), arco: new Float32Array(N).fill(-99), que: new Uint8Array(N), flota: new Uint8Array(N), traga: new Uint8Array(N), pisa: new Uint8Array(N) };
  const caja = SENDAS.map((s) => { const A = s.L.map((q) => q[0]), B = s.L.map((q) => q[1]), m = s.an / 2 + 5; return [Math.min(...A) - m, Math.max(...A) + m, Math.min(...B) - m, Math.max(...B) + m]; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x, [a, b] = pant(x + 0.5, y + 0.5), fuera = x < 4 || y < 4 || x > W - 5 || y > H - 5, on = onda(a, b); let h = HONDO + on * 0.25, q: number = QUE.hondo, alto = -99, qa: number = QUE.raiz;
    for (const i of ISLAS) { if (Math.abs(a - i.a) > i.r + 6 || Math.abs(b - i.b) > i.r + 6) continue; const d = alBorde(i, a, b), v = d <= 0 ? i.h + Math.min(0.3, -d * 0.03) + on * 0.09 : d < 2.2 ? i.h - d * 0.55 : i.h - 1.2 - (d - 2.2) * 1.9; if (v > h) { h = v; if (d < 2.2) q = QUE.isla; } }
    { const d = alBorde(ESPEJO, a, b, 0.05); if (d < 3) { const v = d <= 0 ? ESPEJO.h + on * 0.03 : ESPEJO.h - d * 1.6; if (v > h) { h = v; if (d <= 0) q = QUE.espejo; } } }
    for (let i = 0; i < SENDAS.length; i++) { const s = SENDAS[i], c = caja[i]; if (a < c[0] || a > c[1] || b < c[2] || b > c[3]) continue; const r = cerca(s.L, a, b), an = s.an / 2 * (1 + Math.sin(r.k * 5.3 + i) * (s.q === 'raiz' ? 0.13 : 0.07)), d = r.d - an;
      if (s.q === 'raiz' || s.q === 'tabla') { if (d <= 0) { const v = r.h + on * 0.05 - (r.d / an) ** 2 * (s.q === 'raiz' ? 0.16 : 0); if (v > alto) { alto = v; qa = s.q === 'raiz' ? QUE.raiz : QUE.tabla; } } else if (d < 2) { const v = r.h - d * 2.6; if (v > h && r.h < 3.3) { h = v; if (v > -1) q = s.q === 'raiz' ? QUE.raiz : QUE.tabla; } } }
      else { const v = d <= 0 ? r.h + on * 0.05 : d < 2 ? r.h - d * 0.5 : r.h - 1 - (d - 2) * 1.9; if (v > h) { h = v; if (d < 2) q = s.q === 'fango' ? QUE.fango : s.q === 'vado' ? QUE.vado : QUE.calzada; } } }
    for (let i = 0; i < TRAGAN.length; i++) { const t = TRAGAN[i], d = Math.hypot(a - t.a, b - t.b) + on * 0.3; if (d < t.r && q !== QUE.raiz && h > -1) { M.traga[o] = i + 1; h = COSTRA - TRAGO - 0.15; q = QUE.fango; } }
    { const c = cubierta(a, b); if (c > -90) { h = c; q = QUE.barco; if (alto > -90 && alto < c + 0.05) alto = -99; } }
    // lo alto: si abajo cabe una persona, la celda es de los dos pisos
    if (alto > -90) { if (alto - h >= 3.5 && h > -1.6 && (q === QUE.fango || q === QUE.isla || q === QUE.vado || M.traga[o])) M.arco[o] = alto; else if (alto > h) { h = alto; q = qa; M.traga[o] = 0; } }
    if (!fuera) for (let i = 0; i < TRONCOS.length; i++) { const t = TRONCOS[i], r = cerca([[t.de[0], t.de[1], 0], [t.a[0], t.a[1], 0]], a, b); if (r.d < t.an / 2 && h < 0.9) { M.flota[o] = i + 1; if (q === QUE.hondo) q = QUE.tronco; } }
    for (const c of CHOZAS) { const g = (c[2] * Math.PI) / 180, u = (a - c[0]) * Math.cos(g) + (b - c[1]) * Math.sin(g), v = -(a - c[0]) * Math.sin(g) + (b - c[1]) * Math.cos(g); if (Math.abs(u) < c[3] / 2 && Math.abs(v) < c[4] / 2) q = QUE.choza; }
    if (fuera) q = QUE.fuera; M.alto[o] = h; M.que[o] = q; M.pisa[o] = q === QUE.choza || q === QUE.fuera || MANGLES.some((m) => Math.hypot(a - m[0], b - m[1]) < m[2] + 0.5) || (!(globalThis as any).__manglarGris && SOLIDOS.some((m) => Math.hypot(a - m[0], b - m[1]) < m[2])) ? 0 : 1; }
  return (hecho = M);
}
/** A qué altura se pisa una celda con el agua en `y`, por arriba o por abajo del arco. */
export const altoDe = (m: Mapa, i: number, y: number, arriba: boolean, alto: ArrayLike<number> = m.alto) => { if (m.flota[i]) return Math.max(alto[i], Math.max(HONDO + 0.6, y + SOBRE)); if (arriba && m.arco[i] > -90) return m.arco[i]; return m.traga[i] ? COSTRA - 0.3 : alto[i]; };
/** Una celda por cada pedazo que nunca se hunde: de ahí sale lo que se pisa. */
export const FIRMES: P2[] = ISLAS.map((q) => cel(q.a + (q.id === 'D' ? 6 : 0), q.b + (/^V/.test(q.id) ? 2 : 0)));

// ------------------------------------------------------------------ las ranas
export interface Coro { x: Float32Array; y: Float32Array; h: Float32Array; n: number; /** solo cantan con la alta (1) o con la baja (2) */ con: Uint8Array }
/** Dónde se sienta cada rana: cerca del agua, sobre algo que sostiene, a distancia natural. En el claro de la entrada hay una fiesta. Donde no canta ninguna nunca, algo pasa. */
export function ranas(sem = 7): Coro {
  let s = sem >>> 0; const R = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const M = mapa(), G = new Map<number, number[]>(), X: number[] = [], Y: number[] = [], A: number[] = [], C: number[] = [], cabe = (x: number, y: number, d: number) => { for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) for (const i of G.get((Math.floor(y / 4) + v) * 200 + Math.floor(x / 4) + u) ?? []) if (Math.hypot(X[i] - x, Y[i] - y) < d) return false; return true; }, pone = (x: number, y: number, h: number, c: number) => { const k = Math.floor(y / 4) * 200 + Math.floor(x / 4); (G.get(k) ?? G.set(k, []).get(k)!).push(X.length); X.push(x); Y.push(y); A.push(h); C.push(c); };
  const R0 = cel(-120, 1), ES = cel(ESPEJO.a, ESPEJO.b), PU = PUESTOS.map((q) => cel(...q));
  for (let k = 0; k < 46000; k++) { const x = 4 + R() * (W - 8), y = 4 + R() * (H - 8), o = Math.floor(y) * W + Math.floor(x), q = M.que[o]; if (q === QUE.hondo || q >= QUE.choza || !M.pisa[o] || M.traga[o] || (q === QUE.fango && !(globalThis as any).__manglarGris)) continue; /* (vestido: en el barro liso no hay ni una) */ if (TRAGAN.some((t) => { const [tx, ty] = cel(t.a, t.b); return Math.hypot(tx - x, ty - y) < t.r + 1.2; })) continue;
    const enE = Math.hypot(x - ES[0], y - ES[1]) < ESPEJO.r, pu = enE ? Math.min(...PU.map((p) => Math.hypot(p[0] - x, p[1] - y))) : 99; if (enE && (pu > 6.5 || pu < 1.6)) continue; let agua = 9; if (!enE) for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) { const i = o + u + v * W; if (i >= 0 && i < M.que.length && (M.que[i] === QUE.hondo || M.alto[i] < 0.1)) agua = Math.min(agua, Math.hypot(u, v)); }
    const fies = Math.hypot(x - R0[0], y - R0[1]) < 24, d = enE ? 1.9 : fies ? 2.5 : q === QUE.barco ? 4 : q === QUE.fango ? 6.4 : agua < 9 ? 3.9 : 7.5; if (!cabe(x, y, d)) continue; pone(x, y, M.arco[o] > -90 ? M.arco[o] : M.flota[o] ? SOBRE : M.alto[o], M.flota[o] ? 1 : q === QUE.vado ? 2 : 0); }
  return { x: Float32Array.from(X), y: Float32Array.from(Y), h: Float32Array.from(A), con: Uint8Array.from(C), n: X.length };
}
