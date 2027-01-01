// Las Cavernas Inundadas: todas las medidas. Mover algo es tocar acá; el plano (mapas/a3_inundadas.ts), la marea (guion_inundadas.ts), la prueba sin navegador (herramientas/acto3d/inundadas_plano.mjs) y el bot leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **el agua viene a lo que canta**. Cada piedra que suena es una colada que cuelga de la pared, y al golpearla el agua va hasta su punta y ahí se queda. Una larga canta grave y su punta está
// en el fondo: el agua baja hasta ella. Una corta canta agudo y su punta está arriba: el agua sube a buscarla. La campana de Bocaferro es una piedra más, que camina: el agua la sigue a la altura a la que él la lleve.
//
// Los pisos van por lo que el agua les hace: el fondo (-3,8) solo se seca con la baja, lo de en medio (-0,6 a 0,6) se pisa con la baja y la media, las cornisas de paso (2,8) se pisan siempre (con la alta, a la rodilla), y lo alto
// (4,4 y más) no se moja nunca. La cámara mira desde el sur y el este: los tajos van al norte y al oeste de cada sala, y del otro lado el piso baja en playa, así nada se pierde detrás de un borde.

/** El tamaño del mapa. */ export const W = 245, H = 215;
/** A qué altura queda el agua con cada canto. */ export const AGUA = { baja: -4, media: 0, alta: 3.6 } as const;
export type Agua = keyof typeof AGUA; export const AGUAS: Agua[] = ['baja', 'media', 'alta'];
/** La cuarta (un secreto: no contárselo a Rick): la punta de la piedra que alguien partió. */ export const QUEBRADA = -2;
/** Con cuánta agua encima se camina (una persona mide 3,8): de ahí para arriba se flota. */ export const MOJA = 1.5;
/** El escalón más alto que se sube. */ export const ESCALON = 0.8;
export type P2 = [number, number]; export type P3 = [number, number, number];

// ------------------------------------------------------------------ el trazo: lo último pintado tapa lo de antes
type Trazo =
  /** una mancha de piso a una altura: centro, radios, altura, con qué se pinta */ | { o: [number, number, number, number, number]; m?: number }
  /** un camino, cornisa, rampa o túnel: ancho, y puntos con su altura (entre uno y otro sube o baja parejo) */ | { v: P3[]; an: number; m?: number; /** solo donde ya hay piso */ dentro?: boolean }
  /** una playa: de la orilla de afuera (radio 1) a la de adentro, entre dos rumbos (grados, 0 al este y 90 al sur) */ | { p: [number, number, number, number]; r: [number, number]; h: [number, number]; a: [number, number]; m?: number }
  /** otra vez roca: un pilar */ | { x: [number, number, number] };
/** Con qué se pinta: 0 barro del fondo, 1 piedra que se pisa, 2 cascajo de la orilla, 3 cal, 4 huesos. */
const BARRO = 0, PIEDRA = 1, CASCAJO = 2, CAL = 3;
const F = -3.8, C = 4.4, S = 2.8, MU = 3.25 /* (donde atraca lo que flota con la alta) */;

export const TRAZOS: Trazo[] = [
  // ---- la boca: la sala de la entrada, que es la cueva entera en chico. Dos piedras, una larga y una corta, en la misma pared
  { o: [31, 99, 13, 12, F] }, { o: [44, 90, 6, 5.5, F] }, { p: [30, 101, 14, 13], r: [1, 0.2], h: [0.4, F], a: [-30, 105], m: CASCAJO }, { v: [[31, 100, F], [36, 108, F], [45, 122, F - 0.1], [54, 133, F], [61, 143, F]], an: 6.5 }, { v: [[32, 100, F], [42, 101, F], [49, 104, F + 0.2]], an: 5 }, { o: [51, 105, 4, 3.6, F + 0.2] },
  { v: [[10, 92, S], [16, 90, S], [21, 84, S], [30, 81, S], [37, 83, MU]], an: 7, m: PIEDRA }, { o: [25, 79.8, 2.5, 1.9, F] }, { v: [[15, 92, S], [15, 103, S], [19, 113, S], [25, 126, S], [36, 138, S], [44, 145, S]], an: 6, m: PIEDRA }, { v: [[17, 106, S], [22, 109, 0.6], [29, 110, -2], [36, 109, F]], an: 5.5, m: CASCAJO },
  // ---- el puerto que no era: el lago de las canoas. La cornisa de paso al oeste, la playa al sur, y la salida arriba, al noreste
  { o: [64, 150, 21, 16, F] }, { p: [66, 153, 23, 20], r: [1, 0.5], h: [0.6, F], a: [-4, 152], m: CASCAJO }, { v: [[44, 143, MU], [42, 152, S], [45, 162, S], [51, 168, S]], an: 6.5, m: PIEDRA }, { v: [[49, 166, S], [56, 169, 0.6], [62, 168, -0.1]], an: 6, m: CASCAJO }, { v: [[76, 135, C], [84, 138, C + 0.1]], an: 7, m: CAL },
  { o: [51.5, 173, 5.4, 4.6, 0.3], m: CASCAJO }, { o: [45.5, 167, 2.8, 2.4, MU], m: PIEDRA }, { o: [57.5, 179.5, 4.8, 3.5, C - 0.1], m: CAL }, { v: [[68, 155, F], [82, 157, F], [94, 157, F - 0.1], [105, 148, F], [113, 133, F]], an: 7 }, { v: [[80, 164.4, F], [88, 168, F]], an: 4.6 }, { o: [91.4, 169.6, 3.8, 3.3, QUEBRADA - 0.3], m: CAL },
  { v: [[84, 138, C + 0.1], [89, 126, C], [97, 113, C + 0.2]], an: 5.5, m: PIEDRA },
  // ---- la nave: la sala grande como una catedral. El tajo al norte y al oeste, la playa al este y al sur, el islote del órgano en el medio
  { o: [129, 112, 35, 32, F] }, { p: [129, 112, 35, 32], r: [0.8, 0.44], h: [S, F], a: [-8, 122], m: CASCAJO }, { p: [129, 112, 35, 32], r: [1, 0.8], h: [S, S], a: [-8, 122], m: PIEDRA },
  { v: [[98, 110, C + 0.2], [99, 102, C - 0.6], [102, 95, S], [110, 87, S], [120, 83, S], [131, 82, S], [142, 84, S], [151, 89, S], [158, 97, S]], an: 8, m: PIEDRA }, { o: [99, 112, 6.5, 6.5, C + 0.2], m: PIEDRA }, { o: [133, 87.5, 5, 3.6, MU], m: PIEDRA },
  { v: [[150, 107, F], [160, 106, F], [170, 106, F]], an: 7 }, { o: [172, 106, 5.5, 5, F] }, { o: [149, 101, 4.5, 3.6, -1.4], m: PIEDRA }, { v: [[148, 100.5, -1.4], [142, 97, F]], an: 5.5, m: PIEDRA } /* (y entre la rampa del islote y la playa queda libre el paso a la zanja) */,
  { o: [130, 111, 8.5, 7.5, 0.4], m: CAL }, { o: [130, 110, 7, 6, MU], m: CAL }, { v: [[138.5, 101, F], [140.4, 108, -2.4], [139.4, 116, -0.9], [134, 121, 0.1], [127, 121, 1], [121, 115, 2.2], [125, 112, MU]], an: 4.4, m: CAL }, { x: [126, 105.5, 2.6] }, { o: [129.6, 107, 2.6, 1.7, F], m: CAL },
  { o: [114, 77.5, 4, 3, C - 0.1], m: CAL },
  // ---- la pared de los que cantan, y la ventana que da a la boca
  { v: [[103, 94, S], [94, 86, 3], [84, 78, 3.2]], an: 5.5, m: PIEDRA }, { o: [76, 75, 11, 9, 3.2], m: PIEDRA }, { o: [76, 69.4, 3.2, 2.3, F] }, { v: [[68, 77, 3.2], [59, 81, 4], [51, 84.5, C]], an: 5.5, m: PIEDRA },
  // ---- las gradas de cal: se entra a media altura y se baja o se sube de poza en poza. Arriba, un hoyo con un tronco adentro
  { v: [[112, 87, S], [107, 80.5, 0.5], [102, 74, 0], [99, 69.5, 0.8], [96.4, 64.4, S], [95, 59, S]], an: 5.5, m: CASCAJO } /* (a media altura se hunde: con la alta no se entra a las gradas, hay que llamarla desde adentro) */, { o: [112, 46, 21, 18, C], m: CAL }, { o: [115, 50, 19, 15.5, S], m: CAL }, { o: [118, 53, 16, 12.5, 0.4], m: CAL }, { o: [121, 55, 12.5, 9.5, F], m: CAL },
  { v: [[98, 50, S], [103, 42, S + 0.1], [105, 34, C]], an: 5.5, m: CAL }, { o: [113, 29.8, 2.3, 1.6, S], m: CAL }, { v: [[95, 60, S], [99, 54, S], [104, 50, S]], an: 6, m: CAL }, { v: [[100, 55, S], [107, 60, 0.4]], an: 5.5, m: CAL }, { v: [[108, 52, 0.4], [113, 55, -1.6], [119, 57, F]], an: 5.5, m: CAL }, { o: [137, 37, 6.5, 6, F], m: CAL }, { v: [[130, 48, F], [137, 41, F]], an: 6, m: CAL }, { o: [122, 69, 4, 3.4, 0.2], m: CAL }, { v: [[118, 62, F], [116, 66, F]], an: 6, m: CAL },
  // ---- desde donde se lo ve: la galería más alta, y la bajada a su sala
  { v: [[143.5, 36, C], [156, 33, 5.2], [169, 36, 6]], an: 6, m: PIEDRA }, { o: [173, 37, 9, 7, 6], m: PIEDRA }, { v: [[180, 41, 6], [188, 49, 4.4], [195, 56, S]], an: 5.5, m: CAL },
  // ---- el pozo que no tiene subida, lo que hay arriba de él, y la puerta que se empuja desde adentro
  { o: [172.5, 98.5, 4.6, 2.6, 0.2], m: CAL }, { v: [[176, 97.5, 0.2], [178, 92, 1.8], [174, 87, S]], an: 4.6, m: CAL }, { o: [172, 84, 7, 5.5, S], m: PIEDRA }, { v: [[167, 86, S], [156, 91, S]], an: 5, m: PIEDRA }, { v: [[177, 84, S], [188, 82, S]], an: 6.5, m: PIEDRA },
  // ---- donde suena: la sala de Bocaferro. El ruedo en alto, la poza en el medio
  { o: [208, 78, 25, 24, S], m: PIEDRA }, { o: [207, 78, 14.5, 13.5, -1.1] }, { p: [207, 78, 20, 18.5], r: [1, 0.68], h: [S, -1.1], a: [-20, 125], m: CASCAJO }, { o: [208, 57.4, 2.6, 2, F] }, { x: [191, 66, 2.2] }, { x: [225, 69, 2.4] }, { x: [197, 96, 2.2] },
  // ---- la despensa: su puerta de siempre. Del lado de la nave se llega por el canal, y solo con la balsa a flote
  { o: [175.5, 134, 6.5, 12, F] }, { o: [166.5, 132, 3.4, 5, 0.2], m: CASCAJO }, { v: [[154, 124, S], [160, 128, 1.5], [165.5, 131.6, 0.2]], an: 6, m: PIEDRA }, { o: [203, 136, 14, 11, S + 0.2], m: PIEDRA }, { v: [[182.5, 132, 0.2], [189, 133, 1.6], [196, 134, S + 0.2]], an: 6.5, m: CASCAJO }, { v: [[205, 127, S + 0.2], [208, 114, S], [208, 100, S]], an: 6.5, m: PIEDRA }, { x: [207, 139, 2] },
  // ---- el dormitorio: la cornisa arriba, las filas abajo, y la zanja que va al canal
  { v: [[129, 140, S], [128, 152, S], [127, 164, S]], an: 6, m: PIEDRA }, { o: [131, 184, 22, 14.5, F] }, { v: [[109, 176, S], [115, 169, S], [127, 166, S], [140, 167, S], [149, 172, S]], an: 6.5, m: PIEDRA }, { v: [[108, 176, S], [106, 184, 0], [110, 192, F]], an: 6, m: CASCAJO }, { v: [[151, 185, F], [163, 176, F - 0.1], [172, 160, F], [176, 142, F]], an: 6 }, { o: [141, 199, 5, 4, F + 0.2] },
];
/** Los arcos de piedra: se pasa por arriba (con cualquier agua) y por abajo (con la baja). Centro, medio largo por medio ancho, a qué altura va el lomo. El paso de arriba va de norte a sur. */
export const ARCOS: { x: number; y: number; hx: number; hy: number; alto: number }[] = [{ x: 158.5, y: 106, hx: 3, hy: 6.5, alto: 3.3 }];

// ------------------------------------------------------------------ lo que flota. Con poca agua queda acostado en el barro donde se ve para qué sirve
export interface Flota { id: string; que: 'canoa' | 'tronco' | 'balsa'; x: number; y: number; /** hacia dónde va su largo, en grados */ g: number; l: number; an: number; /** la cubierta, por encima del agua */ sobre: number; /** la cubierta, por encima del piso cuando está varado */ gordo: number; /** amarrado: no sube más que esto */ soga?: number; /** a qué altura atraca cada punta (la de atrás y la de adelante); nada si ahí lo que hay es otra cosa que flota */ a: [number?, number?]; /** el piso que tiene debajo donde no haya otro */ lecho?: number }
export const FLOTAN: Flota[] = [
  { id: 'c1', que: 'canoa', x: 51.5, y: 142, g: -14, l: 11, an: 3.4, sobre: 0.2, gordo: 0.62, a: [MU] }, { id: 'c2', que: 'canoa', x: 61.5, y: 139.6, g: -13, l: 11, an: 3.4, sobre: 0.2, gordo: 0.62, a: [] }, { id: 'c3', que: 'canoa', x: 70, y: 137, g: -18, l: 9, an: 3.4, sobre: 0.2, gordo: 0.62, a: [undefined, C] },
  { id: 'c4', que: 'canoa', x: 51.2, y: 172.6, g: 43, l: 11, an: 3.4, sobre: 0.2, gordo: 0.62, a: [MU, C - 0.1], lecho: 0.3 }, { id: 'c5', que: 'canoa', x: 83.4, y: 165.9, g: 24, l: 10.4, an: 3, sobre: 0.2, gordo: 0.5, a: [QUEBRADA + 0.1, QUEBRADA - 0.3] },
  { id: 'boca', que: 'tronco', x: 43.8, y: 84, g: 4, l: 9.6, an: 3, sobre: 0.2, gordo: 0.62, a: [MU, C] },
  { id: 't1', que: 'tronco', x: 133.5, y: 94, g: 90, l: 9, an: 3.2, sobre: 0.2, gordo: 0.62, a: [MU] }, { id: 't2', que: 'tronco', x: 133.4, y: 101.6, g: 88, l: 8, an: 3.2, sobre: 0.2, gordo: 0.62, a: [undefined, MU] }, { id: 't3', que: 'tronco', x: 117.2, y: 81.4, g: 45, l: 6.5, an: 3, sobre: 0.15, gordo: 0.1, a: [C - 0.1, MU], lecho: S }, { id: 't4', que: 'tronco', x: 137, y: 36.5, g: 0, l: 13.6, an: 3.2, sobre: 0.2, gordo: 0.62, a: [C, C] },
  { id: 'islote', que: 'balsa', x: 133, y: 128, g: 88, l: 11, an: 4, sobre: 0.2, gordo: 0.5, soga: 0.4, a: [0.1, 0.1] }, { id: 'canal', que: 'balsa', x: 175, y: 132, g: 0, l: 15, an: 4.4, sobre: 0.2, gordo: 0.5, soga: 0.4, a: [0.2, 0.2] }, { id: 'poza', que: 'balsa', x: 115.5, y: 66, g: 15, l: 8, an: 3, sobre: 0.2, gordo: 0.5, soga: 0.4, a: [0.3, 0.2] },
];
/** Resbaladeros: se baja y no se sube. Por dónde se entra, por dónde va, y dónde deja. */
export const RESBALAN: { id: string; L: P3[] }[] = [
  { id: 'puerto', L: [[79, 139, C], [79, 145, 0.6], [77, 151, F]] }, { id: 'ventana', L: [[49.5, 86, C], [45, 90, 0.4], [39, 95, F]] }, { id: 'balcon', L: [[103, 114, C], [108, 115, 0.4], [114, 116, F]] }, { id: 'hoyo', L: [[145, 38, C], [140, 40, 0], [136, 43, F]] }, { id: 'despensa', L: [[190, 140, S + 0.2], [184, 142, -0.6], [177, 143, F]] }, { id: 'nido', L: [[59, 177.5, C], [60, 174, 1.6], [61, 169.5, 0]] }, { id: 'repisa', L: [[112.6, 79.4, C], [112.4, 84.6, S]] }, { id: 'gradas', L: [[96.5, 64, S], [101, 72, 0.3], [106.4, 79.6, 0.4]] },
];

// ------------------------------------------------------------------ las piedras que suenan
/** `punta`: hasta dónde cuelga, que es hasta dónde va el agua. `desde`: a qué altura nace en la pared. */
export interface Piedra { id: string; x: number; y: number; punta: number; /** desde dónde se le pega */ pie: P2; lejos?: number }
export const PIEDRAS: Piedra[] = [
  { id: 's_larga', x: 25, y: 79.4, punta: AGUA.baja, pie: [25, 83.4] }, { id: 's_corta', x: 33, y: 78.4, punta: AGUA.alta, pie: [33, 81] }, { id: 'k_corta', x: 38.6, y: 149, punta: AGUA.alta, pie: [41.4, 149] },
  { id: 'o_larga', x: 130.6, y: 106.8, punta: AGUA.baja, pie: [131.4, 110] }, { id: 'o_media', x: 128.4, y: 107.4, punta: AGUA.media, pie: [128.6, 110.6] }, { id: 'o_corta', x: 124.6, y: 108.6, punta: AGUA.alta, pie: [125.4, 111.6] },
  { id: 'g_corta', x: 113, y: 29.4, punta: AGUA.alta, pie: [113, 32.6] }, { id: 'n_media', x: 167.4, y: 104.4, punta: AGUA.media, pie: [170, 106] }, { id: 'j_larga', x: 208, y: 57, punta: AGUA.baja, pie: [208, 61] }, { id: 'j_corta', x: 184.4, y: 72, punta: AGUA.alta, pie: [187.4, 72.6] },
  { id: 'rota', x: 76, y: 69, punta: QUEBRADA, pie: [76, 73] },
];
/** Lo que cierra un paso hasta que se lo abre, y queda abierto. `g`: hacia dónde va el paso, en grados; `lado`: desde qué lado se abre (1 el de adelante, -1 el de atrás). */
export const CIERRAN = [{ id: 'tranca', x: 30, y: 131, g: 47, an: 5, gr: 1, lado: 1 }, { id: 'tapon', x: 161, y: 89, g: 155, an: 4.4, gr: 1.2, lado: -1 }, { id: 'atasco', x: 99, y: 153, g: -39, an: 5.4, gr: 2.2, lado: 0 }] as const;
export const cierra = (q: (typeof CIERRAN)[number], x: number, y: number) => { const a = (q.g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return Math.abs((x - q.x) * c + (y - q.y) * s) <= q.gr && Math.abs(-(x - q.x) * s + (y - q.y) * c) <= q.an; };

// ------------------------------------------------------------------ los sitios (la letra del plano, dónde, y desde dónde se camina siempre)
export const SITIOS: Record<string, P2> = { S: [18, 90], K: [66, 153], k: [45, 154], B: [99, 111], O: [129, 112], P: [76, 75], G: [110, 50], T: [173, 37], N: [172, 105], A: [172, 84], J: [207, 78], E: [203, 134], D: [131, 184], d: [128, 167], U: [175, 138], n: [160, 90], o: [141, 140], w: [84, 138], q: [106, 36] };
/** Lo que queda firme con cualquier agua: desde acá se reparte por dónde se camina (nivel_agua.ts, `Marea`). Cada uno tiene su manera de llegar y su manera de irse. */
export const FIRMES: P2[] = [[16, 91], [44, 150], [84, 137], [99, 110], [76, 75], [110, 31], [173, 37], [172, 84], [190, 80], [204, 132], [128, 166], [150, 135], [58, 179], [114, 77], [130, 112]];
export const BOCA: P2 = [10, 92];

// ------------------------------------------------------------------ las cuentas
const TAU = Math.PI * 2, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), h2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ru = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v; };
/** La cubierta de lo que flota con el agua en `y`, si en el piso queda a `posa`. */
export const cubierta = (f: Flota, posa: number, y: number) => Math.max(posa, Math.min(y, f.soga ?? 1e9) + f.sobre);
/** ¿Está (x, y) encima de lo que flota? */
export const encima = (f: Flota, x: number, y: number, mas = 0) => { const a = (f.g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), u = (x - f.x) * c + (y - f.y) * s, v = -(x - f.x) * s + (y - f.y) * c; return Math.abs(u) <= f.l / 2 + mas && Math.abs(v) <= f.an / 2 + mas; };

/** A qué altura se pisa una celda con el agua en `y`, yendo por arriba o por abajo de los arcos. */
export const altoDe = (c: Cueva, i: number, y: number, arriba: boolean, alto: ArrayLike<number> = c.alto) => { const k = c.flota[i]; if (k) return Math.max(alto[i], cubierta(FLOTAN[k - 1], c.posa[k - 1], y)); return arriba && c.arco[i] > -90 ? c.arco[i] : alto[i]; };
export interface Cueva { /** ¿hay piso? */ pisa: Uint8Array; alto: Float32Array; mat: Uint8Array; /** el lomo del arco, o -99 */ arco: Float32Array; /** qué flota encima (1 + índice) */ flota: Uint8Array; /** a cuánto queda la cubierta de cada cosa cuando está varada */ posa: number[] }
/** Lo que cada agua une, y que tiene que unirse con cualquier semilla (lo mira inundadas_plano.mjs): [agua, de, a], con los atajos cerrados. */
export const UNEN: [Agua | 'cuarta', P2, P2, string][] = [['baja', [16, 91], [64, 150], 'la boca y el puerto'], ['baja', [64, 150], [44, 150], 'el puerto y su cornisa'], ['baja', [150, 135], [172, 106], 'la nave y el pozo'], ['baja', [150, 135], [131, 184], 'la nave y el dormitorio'], ['baja', [131, 184], [175, 140], 'el dormitorio y el canal'], ['baja', [150, 135], [130, 111], 'la nave y el órgano'],
  ['media', [150, 135], [203, 132], 'la nave y la despensa'], ['media', [150, 135], [130, 111], 'la nave y el órgano'], ['media', [110, 50], [122, 69], 'las gradas y su alcoba'], ['media', [150, 135], [110, 50], 'la nave y las gradas'], ['baja', [150, 135], [110, 50], 'la nave y las gradas'], ['alta', [44, 150], [84, 138], 'la cornisa y la salida del puerto'], ['alta', [44, 150], [57, 179], 'la cornisa y el nido'], ['alta', [150, 135], [130, 111], 'la nave y el órgano'], ['alta', [150, 135], [114, 77], 'la nave y la repisa'], ['alta', [113, 33], [173, 37], 'las gradas y la ventana'], ['alta', [16, 91], [76, 74], 'la boca y los que cantan'], ['cuarta', [44, 150], [91, 169], 'el puerto y el hueco'], ['baja', [150, 89], [150, 128], 'la cornisa por el arco'], ['media', [150, 89], [150, 128], 'la cornisa por el arco'], ['alta', [150, 89], [150, 128], 'la cornisa por el arco'], ['baja', [150, 89], [51, 84], 'la nave y la ventana de la boca'], ['alta', [150, 89], [128, 166], 'la nave y la cornisa del dormitorio']];
/** La cueva entera, celda por celda. Los bordes cambian un poco con la semilla; las alturas y lo que se toca, no. */
export function cueva(semilla = 4242): Cueva {
  const N = W * H, pisa = new Uint8Array(N), alto = new Float32Array(N), mat = new Uint8Array(N), arco = new Float32Array(N).fill(-99), flota = new Uint8Array(N), s0 = semilla % 9973, mord = (x: number, y: number, k: number) => (ru(x * 0.21 + 7, y * 0.21, s0) * 0.62 + ru(x * 0.52, y * 0.52 + 3, s0 + 1) * 0.38 - 0.5) * k;
  const caja = (x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, o: number) => void) => { for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(H - 4, y1); y++) for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(W - 4, x1); x++) f(x, y, y * W + x); };
  const pon = (o: number, h: number, m: number) => { pisa[o] = 1; alto[o] = h; mat[o] = m; };
  for (const t of TRAZOS) {
    const m = (t as any).m ?? BARRO;
    if ('o' in t) { const [x, y, a, b, h] = t.o; caja(x - a - 2, y - b - 2, x + a + 2, y + b + 2, (u, v, o) => { const r = Math.hypot((u + 0.5 - x) / a, (v + 0.5 - y) / b); if (r <= 1 + mord(u, v, 1.9) / Math.min(a, b)) pon(o, h, m); }); }
    else if ('p' in t) { const [x, y, a, b] = t.p, [r0, r1] = t.r, [h0, h1] = t.h, [g0, g1] = t.a; caja(x - a - 2, y - b - 2, x + a + 2, y + b + 2, (u, v, o) => { const dx = (u + 0.5 - x) / a, dy = (v + 0.5 - y) / b, r = Math.hypot(dx, dy), g = (Math.atan2(dy, dx) * 360) / TAU; if (r > r0 + (r0 === 1 ? mord(u, v, 1.9) / Math.min(a, b) : 0) || r < r1 || g < g0 || g > g1) return; const q = lim(0, 1, (r - r1) / (r0 - r1 || 1)), bo = lim(0, 1, Math.min(g - g0, g1 - g) / 14) /* (en los cantos de la playa baja más rápido) */; void bo; pon(o, h1 + (h0 - h1) * q, m); }); }
    else if ('v' in t) { const an = t.an / 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of t.v) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      caja(x0 - an - 2, y0 - an - 2, x1 + an + 2, y1 + an + 2, (u, v, o) => { let me = 1e9, h = 0; for (let k = 0; k + 1 < t.v.length; k++) { const a = t.v[k], b = t.v[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], q = lim(0, 1, ((u + 0.5 - a[0]) * dx + (v + 0.5 - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(u + 0.5 - a[0] - dx * q, v + 0.5 - a[1] - dy * q); if (d < me) { me = d; h = a[2] + (b[2] - a[2]) * q; } } if (me <= an + mord(u, v, 1.1) && (!t.dentro || pisa[o])) pon(o, h, m); }); }
    else { const [x, y, r] = t.x; caja(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (u, v, o) => { if (Math.hypot(u + 0.5 - x, v + 0.5 - y) <= r) pisa[o] = 0; }); }
  }
  // un piso vivo: ondula poco, y lo del fondo guarda charcos
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (pisa[o]) alto[o] += (ru(x * 0.17, y * 0.17, s0 + 5) - 0.5) * 0.24; }
  // los muelles: a la altura justa y con piso debajo, caiga como caiga la roca
  for (const f of FLOTAN) { caja(f.x - f.l, f.y - f.l, f.x + f.l, f.y + f.l, (u, v, o) => { if (!pisa[o] && encima(f, u + 0.5, v + 0.5)) pon(o, f.lecho ?? F, BARRO); }); const a = (f.g * Math.PI) / 180; [-1, 1].forEach((s2, k) => { const h = f.a[k]; if (h === undefined) return; const X = f.x + Math.cos(a) * s2 * (f.l / 2 + 0.7), Y = f.y + Math.sin(a) * s2 * (f.l / 2 + 0.7); caja(X - 3, Y - 3, X + 3, Y + 3, (u, v, o) => { const d = Math.hypot(u + 0.5 - X, v + 0.5 - Y); if (d > 2.7 || (!pisa[o] && d > 1.7) || (encima(f, u + 0.5, v + 0.5, -0.4) && d > 1.2)) return; const w = d < 1 || !pisa[o] ? 0 : (d - 1) / 1.7; if (pisa[o] && Math.abs(alto[o] - h) > 1.6 && d > 1.4) return; pisa[o] = 1; alto[o] = h + (alto[o] - h) * w; });
      /* (y lo que sube desde ahí sube de a poco: un escalón pegado al muelle lo cerraba con algunas semillas) */ caja(X - 5, Y - 5, X + 5, Y + 5, (u, v, o) => { const d = Math.hypot(u + 0.5 - X, v + 0.5 - Y); if (pisa[o] && d < 4.6 && h < 2) alto[o] = Math.min(alto[o], h + 0.12 + 0.4 * Math.max(0, d - 1.4)); }); }); }
  // los arcos: con su zanja entera debajo y las dos puntas apoyadas
  for (const q of ARCOS) { caja(q.x - q.hx, q.y - q.hy, q.x + q.hx, q.y + q.hy, (u, v, o) => { if (Math.abs(u + 0.5 - q.x) < q.hx && Math.abs(v + 0.5 - q.y) < q.hy && !pisa[o]) pon(o, F, BARRO); }); for (const s2 of [-1, 1]) caja(q.x - q.hx - 1, q.y - q.hy - 4, q.x + q.hx + 1, q.y + q.hy + 4, (u, v, o) => { const d = Math.hypot((u + 0.5 - q.x) / (q.hx + 0.4), (v + 0.5 - q.y - s2 * (q.hy + 1.2)) / 1.7); if (d <= 1) pon(o, 2.95, PIEDRA); }); }
  for (const q of ARCOS) caja(q.x - q.hx - 1, q.y - q.hy - 1, q.x + q.hx + 1, q.y + q.hy + 1, (u, v, o) => { if (Math.abs(u + 0.5 - q.x) <= q.hx && Math.abs(v + 0.5 - q.y) <= q.hy && pisa[o] && alto[o] < 0) arco[o] = q.alto; });
  const posa = FLOTAN.map((f, k) => { const L: number[] = []; caja(f.x - f.l, f.y - f.l, f.x + f.l, f.y + f.l, (u, v, o) => { if (!pisa[o] || !encima(f, u + 0.5, v + 0.5)) return; flota[o] = k + 1; L.push(alto[o]); }); L.sort((a, b) => a - b); return (L[Math.floor(L.length * 0.35)] ?? F) + f.gordo; /* (se acuesta en lo más hondo que tiene debajo) */ });
  return { pisa, alto, mat, arco, flota, posa };
}
