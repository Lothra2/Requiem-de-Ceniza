// Las Minas de los Gigantes, los Socavones: todas las medidas. Mover algo es tocar acá; el plano (mapas/a4_minas1.ts), lo que pasa (guion_socavon.ts), lo que se ve en gris (socavon_gris.ts), la lámina y los bots (herramientas/acto3d/socavon_*) leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **aquí nada se abre a la fuerza, se abre con peso**. Dos pisos enteros cuelgan de la misma soga: cuando uno baja, el otro sube, con lo que tenga encima. Pesan los vivos, los muertos, el agua y el hierro. El que juega, no.
//
// LA BRÚJULA, que se aprende con los pies: **al norte se sube, al sur se baja, a los lados es el medio**. Cada piso colgado atraca arriba por su borde norte, abajo por su borde sur y a media altura por el costado que da a la roca. A la misma altura, los dos se tocan.
// La cámara mira desde el sudeste: por eso lo alto va al noroeste y lo bajo al sudeste, y nada de lo que se pisa queda detrás de un borde.

/** El tamaño del mapa. */ export const W = 190, H = 170;
export type P2 = [number, number]; export type P3 = [number, number, number]; /** x0, y0, x1, y1: del primero incluido al último sin incluir */ export type R4 = [number, number, number, number];
/** Las alturas. Son las de sus muebles: la mesa, el asiento, el piso de su cuarto, y el hoyo que cavaron en él. */ export const AL = 8, ME = 0, BA = -8, HO = -16;
/** El escalón más alto que se sube. */ export const ESCALON = 0.8;
export const ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x), lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, v: number) => { const t = lim(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const en = (r: R4, x: number, y: number, m = 0) => x >= r[0] - m && x < r[2] + m && y >= r[1] - m && y < r[3] + m, medio = (r: R4): P2 => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];

// ------------------------------------------------------------------ el trazo: lo último pintado tapa lo de antes
/** De qué región es cada celda (para el mapa grande, la luz y los bots). */
export const ZONA = { entrada: 1, mesa: 2, banco: 3, agua: 4, pesas: 5, cama: 6, cava: 7, hoyo: 8, oscuro: 9, tablas: 10 } as const;
type Trazo = /** mancha de roca: centro, radios, altura */ { o: [number, number, number, number, number]; q: number; m?: number } | /** a escuadra (lo que hicieron ellos) */ { r: R4; h: number; q: number; m?: number } | /** un camino con su altura en cada punto */ { v: P3[]; an: number; q: number; m?: number } | /** el vacío */ { x: R4; mu?: number };
/** Con qué se pinta: 0 pizarra, 1 nieve que entró, 2 lajas, 3 tablas, 4 turba */
const PIZ = 0, NIE = 1, LAJ = 2, TAB = 3, TUR = 4, Z = ZONA;
export const TRAZOS: Trazo[] = [
  // ---- el abismo: la grieta del puente, el brazo del norte y el medio
  { x: [60, 48, 131, 108], mu: 1.6 }, { x: [57, 5, 67, 62], mu: 0 }, { x: [92, 5, 108, 56], mu: 0 }, { x: [139, 49, 157, 57], mu: 0 }, { x: [146, 139, 168, 149], mu: 0 },
  // ---- ARRIBA, al oeste: la boca, la puerta del balde y la galería del puesto
  { o: [20, 27, 13, 11, AL], q: Z.entrada }, { o: [9, 27, 6, 6.5, AL], q: Z.entrada, m: NIE }, { o: [14, 28, 8, 7, AL], q: Z.entrada, m: NIE }, { r: [31, 22, 38, 33], h: AL, q: Z.entrada, m: LAJ }, { o: [47, 27, 11, 10.5, AL], q: Z.entrada, m: LAJ }, { o: [46, 38, 8, 6.5, AL], q: Z.entrada, m: LAJ }, { o: [45, 14, 6, 5, AL], q: Z.entrada }, { r: [50, 21, 57, 33], h: AL, q: Z.entrada, m: LAJ },
  // ---- ARRIBA, en el medio: la mesa, y el muelle del piso del oeste
  { r: [67, 9, 92, 50], h: AL, q: Z.mesa, m: TAB }, { r: [70, 49, 86, 68], h: AL, q: Z.mesa, m: LAJ },
  // ---- ARRIBA, al este: el banco del que hacía las herramientas, y el muelle del piso del este
  { r: [108, 9, 152, 49], h: AL, q: Z.banco, m: TAB }, { r: [104, 46, 120, 68], h: AL, q: Z.banco, m: LAJ },
  // ---- las tablas de los que vinieron después por hierro: angostas, a su medida, oscuras
  { v: [[40.5, 40, AL], [40.5, 44, AL], [42, 53, 4.6], [46, 62, 1.6], [50, 68, ME], [52, 73, ME]], an: 5, q: Z.tablas, m: TUR },
  // ---- EN EL MEDIO, al oeste: el agua, la pared de las cuentas y el pozo del hierro
  { o: [30, 80, 23, 15, ME], q: Z.agua }, { r: [46, 71, 68, 89], h: ME, q: Z.agua, m: LAJ }, { r: [30, 88, 54, 97], h: ME, q: Z.agua, m: LAJ },
  { v: [[12, 89, ME], [8, 98, -2.4], [8, 108, -6], [12, 115, BA]], an: 5, q: Z.tablas, m: TUR },
  // ---- EN EL MEDIO, al este: la sala del que pesaba
  { o: [157, 70, 27, 12.5, ME], q: Z.pesas }, { r: [122, 70, 138, 83], h: ME, q: Z.pesas, m: LAJ }, { r: [142, 57, 158, 68], h: ME, q: Z.pesas, m: LAJ },
  { v: [[139, 79, ME], [140, 83, ME], [142, 92, -3.9], [139, 102, -7.6], [138, 108, BA]], an: 5, q: Z.tablas, m: TUR },
  // ---- ABAJO, al oeste: el piso de su cuarto, con la cama
  { o: [44, 129, 36, 21, BA], q: Z.cama }, { r: [11, 112, 32, 121], h: BA, q: Z.cama }, { r: [70, 91, 86, 120], h: BA, q: Z.cama, m: LAJ }, { r: [60, 110, 80, 126], h: BA, q: Z.cama }, { r: [34, 103, 40, 114], h: BA, q: Z.cama },
  { r: [18, 122, 44, 141], h: -5.2, q: Z.cama, m: TUR }, { v: [[42, 131, -5.2], [44.5, 131, -5.2], [52, 131, BA]], an: 9, q: Z.cama, m: TUR },
  // ---- lo oscuro: la vuelta larga por debajo de todo. El guante, los lobos
  { v: [[27, 146, BA], [24, 155, -8.6], [35, 161, -9], [46, 160, -8.4], [57, 158, -8.4], [68, 161, -9], [78, 157, -9.7], [87, 152, -10]], an: 6, q: Z.oscuro }, { o: [95, 149, 13, 9.5, -10], q: Z.oscuro, m: TUR }, { v: [[90, 142, -10], [88.5, 130, -10], [92, 118, -10]], an: 5.4, q: Z.oscuro }, /* el balcón: la vuelta larga pasa por debajo de la balanza, y desde ahí se la ve entera */ { o: [95.2, 110.4, 5, 5, -10], q: Z.oscuro, m: LAJ }, { v: [[97, 113, -10], [98.5, 121, -9.4], [104, 126, -8.3], [111, 127, BA]], an: 5, q: Z.oscuro },
  // ---- ABAJO, al este: donde cavaban
  { o: [142, 121, 36, 18, BA], q: Z.cava }, { r: [104, 91, 120, 118], h: BA, q: Z.cava, m: LAJ }, { r: [147, 128, 167, 139], h: BA, q: Z.cava, m: LAJ },
  // ---- EL HOYO: la bajada a la veta
  { o: [161, 158, 18, 8.5, HO], q: Z.hoyo }, { r: [149, 149, 165, 158], h: HO, q: Z.hoyo, m: LAJ }, /* (y la de ellos, que no baja del hoyo: nace arriba, en la sala de las pesas, y da toda la vuelta) */ { v: [[178, 74, ME], [182, 79, ME], [185, 92, -3.6], [184.6, 112, -8.4], [185.4, 132, -12.4], [181, 149, -15.6], [175, 158, HO]], an: 4.6, q: Z.tablas, m: TUR },
];

// ------------------------------------------------------------------ lo que cuelga, sube o se inclina
export type IdPlato = 'A' | 'B' | 'U' | 'F' | 'P' | 'Q' | 'puente' | 'cuchara' | 'silla' | 'andamio';
/** El piso del oeste (A) y el del este (B), de la misma soga. El último (U). El farol que sube (F). El hierro (P) y ella (Q). El puente de la grieta, la cuchara, el plato donde siempre había uno sentado, y la tabla colgada de los tres ballesteros (una sola soga, y el nudo abajo). */
export const PLATOS: Record<IdPlato, R4> = { A: [68, 68, 93, 91], B: [97, 68, 122, 91], U: [152, 139, 162, 149], F: [144, 49, 152, 57], P: [34, 97, 40, 103], Q: [44, 97, 50, 103], puente: [57, 24, 67, 30], cuchara: [92, 28, 108, 32], silla: [43, 38, 49, 44], andamio: [60, 98, 67, 103] };
/** A qué altura cuelga la tabla de los ballesteros. */ export const ANDAMIO = -4;
/** La lengua de tablas que va clavada al piso del oeste: a la misma altura, llega al otro. */ export const LENGUA: R4 = [93, 74, 97, 85];
/** Por dónde se entra a cada uno: la tira del borde, a qué altura atraca, y hacia dónde queda lo firme. */
export interface Muelle { id: string; de: IdPlato; r: R4; h: number; d: P2 }
export const MUELLES: Muelle[] = [
  { id: 'A_alto', de: 'A', r: [70, 67, 86, 68], h: AL, d: [0, -1] }, { id: 'A_medio', de: 'A', r: [67, 71, 68, 89], h: ME, d: [-1, 0] }, { id: 'A_bajo', de: 'A', r: [70, 91, 86, 92], h: BA, d: [0, 1] },
  { id: 'B_alto', de: 'B', r: [104, 67, 120, 68], h: AL, d: [0, -1] }, { id: 'B_medio', de: 'B', r: [122, 70, 123, 83], h: ME, d: [1, 0] }, { id: 'B_bajo', de: 'B', r: [104, 91, 120, 92], h: BA, d: [0, 1] },
  { id: 'U_alto', de: 'U', r: [152, 138, 162, 139], h: BA, d: [0, -1] }, { id: 'U_bajo', de: 'U', r: [152, 149, 162, 150], h: HO, d: [0, 1] }, { id: 'F_alto', de: 'F', r: [144, 48, 152, 49], h: AL, d: [0, -1] }, { id: 'F_bajo', de: 'F', r: [144, 57, 152, 58], h: ME, d: [0, 1] },
  { id: 'P_alto', de: 'P', r: [34, 96, 40, 97], h: ME, d: [0, -1] }, { id: 'P_bajo', de: 'P', r: [34, 103, 40, 104], h: BA, d: [0, 1] }, { id: 'Q_alto', de: 'Q', r: [44, 96, 50, 97], h: ME, d: [0, -1] },
  { id: 'puente_este', de: 'puente', r: [67, 24, 68, 30], h: AL, d: [1, 0] }, { id: 'puente_oeste', de: 'puente', r: [56, 24, 57, 30], h: AL, d: [-1, 0] },
];
/** La piedra que sube un dedo con cada gota. */ export const PUERTA: R4 = [34, 21, 36, 34];

// ------------------------------------------------------------------ los pesos. Una persona es uno
export const PESA: Record<string, [vivo: number, muerto: number]> = { bandido: [1, 1], saqueador: [1, 1], ballestero_oscuro: [1, 1], escarchado: [1.5, 1] /* (lleva el hielo encima: al caer se le suelta) */, lobo_sombrio: [0.6, 0.6], murcielago_gigante: [0.02, 0.02], thor: [0.4, 0.4], sigrid: [3, 3] };
/** Lo que cada plato aguanta de cuerpos (el resto se cae al vacío), lo que le cabe de agua, lo que entra y lo que gotea por segundo. */ export const AGUA = { cuerpos: 13, cabe: 22, entra: 0.8, gotea: 0.3 };
/** Cuánta diferencia hace falta para que un piso se vaya hasta abajo, cuánta menos para que lo suelte, y a cuántas celdas por segundo va, la primera vez y después. */ export const BALANZA = { baja: 7, suelta: 1.2, vel: 1.9, luego: 2.5 };
/** El hierro y ella, en el pozo chico: por eso está abajo. */ export const HIERRO = 1, ELLA = 1.7;

// ------------------------------------------------------------------ los sitios
export const SITIOS: Record<string, P2> = {
  sale: [7, 27], balde: [30.5, 16.5], gota: [30.5, 16.5], puerta: [35, 27.5], nicho: [45, 12.5], puesto: [46, 41], nudo: [39.5, 34.5], gancho: [70, 32.5], soga: [59.5, 112.5], andamio: [63.5, 100.5], grieta: [54, 27], mesa: [80, 30], pan: [75, 16], tazon: [87, 15], taza: [72, 43], chico: [88.5, 46.5], muelleA: [78, 60], cuchara: [89, 30], cucharaE: [111, 30],
  banco: [130, 28], viruta: [121, 18], torno: [146, 15], muelleB: [112, 60], farolA: [148, 46], farolB: [148, 60.5], agua: [13, 80], canal: [25, 78], asiento: [39, 72], cuentas: [31, 67.6], pozo: [42, 94], terraza: [58, 80], tablas1: [40.5, 42], tablas2: [12, 91],
  pesas: [158, 70], chica: [171, 67], ella: [47, 100], hielo: [47, 107.5], cama: [31, 131], almohada: [22, 125.5], sigrid: [64, 117], muelleBO: [78, 100], guante: [51, 159], lobos: [95, 149], camas: [93, 145], oscuro: [27, 147], balcon: [95.5, 109.5], cava: [140, 118], mano: [166, 110.5], capataz: [157, 126], ultimo: [157, 136], U: [157, 144], hoyo: [157, 154], baja: [144, 160], veta: [150, 160], muelleBE: [112, 100], tablas3: [140, 82], tablas4: [181.5, 78],
};
/** Los siete helados, en el borde de adelante del piso del oeste, mirando el fondo: llevan ahí más que nadie. Y los cinco del fuego, en el del este. */ export const SIETE: P2[] = [[71.5, 88.5], [75.5, 89.3], [80.5, 88.6], [85.5, 89.2], [89.6, 87.4], [91, 82.5], [90.4, 77]], FUEGO: P2 = [109.5, 79.5], CINCO: P2[] = [[106.6, 77.4], [112.6, 77.2], [113.4, 82], [108, 83], [110, 75.4]];
/** Lo que alumbra: los faroles fijos, y los que van colgados de algo que se mueve (`de`). `r`: hasta dónde se camina con luz. */
export interface Farol { id: string; x: number; y: number; /** a qué altura del piso que lo sostiene */ al: number; r: number; de?: IdPlato | 'puerta'; c?: P3; /** solo un fuego chico */ chico?: boolean }
export const FAROLES: Farol[] = [
  { id: 'dia', x: 8, y: 26, al: 5, r: 13, c: [0.5, 0.72, 1.15] }, { id: 'puerta', x: 37.5, y: 20, al: 5, r: 15, de: 'puerta' }, { id: 'grieta', x: 63, y: 21.5, al: 5.5, r: 16, de: 'puente' }, { id: 'mesa', x: 80, y: 24, al: 1.2, r: 14, chico: true }, { id: 'A', x: 72, y: 70.5, al: 6.5, r: 21, de: 'A' }, { id: 'B', x: 101, y: 70.5, al: 6.5, r: 21, de: 'B' },
  { id: 'banco', x: 131, y: 13, al: 5, r: 15 }, { id: 'pesas', x: 150, y: 63, al: 5, r: 15, de: 'F' }, { id: 'agua', x: 27, y: 68, al: 3, r: 11, c: [0.42, 0.72, 1.05] }, { id: 'lumbre', x: 66, y: 114.5, al: 0.8, r: 7, chico: true }, { id: 'cava', x: 138, y: 109, al: 1.2, r: 13, chico: true }, { id: 'veta', x: 146, y: 158, al: 3, r: 16, c: [1.5, 0.2, 0.09] },
];
/** Lo que dejaron, del tamaño de ellos. `h`: cuánto levanta. `pasa`: no estorba. */
export interface Bulto { que: string; r: R4; h: number; pasa?: boolean }
export const BULTOS: Bulto[] = [
  { que: 'pan', r: [69, 11, 79, 19], h: 5 }, { que: 'tazon', r: [83, 11, 91, 19], h: 4 }, { que: 'taza', r: [67, 38, 76, 39], h: 4.6 }, { que: 'taza2', r: [67, 47, 76, 48], h: 4.6 }, { que: 'dedal', r: [87, 44, 90, 46], h: 1.1 },
  { que: 'viruta', r: [112, 13, 119, 16], h: 2.2 }, { que: 'viruta', r: [123, 21, 131, 24], h: 2.6 }, { que: 'viruta', r: [136, 30, 142, 34], h: 2.4 }, { que: 'viruta', r: [113, 38, 118, 42], h: 2 }, { que: 'cepillo', r: [126, 35, 134, 41], h: 5 }, { que: 'mango', r: [120, 27, 134, 29], h: 1.6 }, { que: 'clavo', r: [144, 24, 146, 26], h: 6 }, { que: 'clavo', r: [148, 29, 150, 31], h: 4 }, { que: 'torno', r: [141, 10, 143, 20], h: 5 },
  { que: 'asiento', r: [35, 69, 43, 75], h: 1.2, pasa: true }, { que: 'pila', r: [8, 77, 13, 85], h: 3 }, { que: 'chica', r: [168, 61, 174, 63], h: 3.4 }, { que: 'pesa', r: [144, 74, 148, 78], h: 3.4 }, { que: 'pesa', r: [150, 76, 153, 79], h: 2.4 }, { que: 'pesa', r: [155, 77, 157, 79], h: 1.5 },
  { que: 'almohada', r: [19, 123, 27, 130], h: 1.6, pasa: true }, { que: 'lumbre', r: [65, 114, 67, 116], h: 0.5 }, { que: 'mena', r: [122, 112, 130, 118], h: 3.2 }, { que: 'mena', r: [152, 107, 161, 112], h: 3.6 }, { que: 'pico', r: [134, 124, 148, 126], h: 1.8 },
];

/** Lo que es más alto que uno y lo taparía: los bultos grandes, la pared de las cuentas, la de la mano, la cabecera de la cama y las costillas del guante. `y`: dónde nace. */
export const ALTOS: { r: R4; y: number; h: number }[] = [...BULTOS.filter((b) => b.h > 2.5).map((b) => ({ r: b.r, h: b.h, y: b.r[1] < 50 ? AL : b.r[1] < 90 ? ME : BA })), { r: [24.4, 65.4, 38.2, 66.6], y: ME, h: 7.4 }, { r: [160, 105.8, 172, 107], y: BA, h: 8 }, { r: [17, 121, 18.2, 142], y: BA, h: 7 }, { r: [41.6, 154.4, 60.6, 164], y: -3.6, h: 1.9 }];
export interface Socavon { /** 0 roca, 1 piso, 3 vacío */ cel: Uint8Array; alto: Float32Array; mat: Uint8Array; que: Uint8Array; /** qué plato va en cada celda (desde 1, en el orden de PLATOS; LEN la lengua) */ plato: Uint8Array; /** el pie de lo que es demasiado alto para subirlo: no se pisa */ pie: number[] }
const h2 = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, ru = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mz(mz(h2(i, j), h2(i + 1, j), u), mz(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
export const ORDEN = Object.keys(PLATOS) as IdPlato[], /** la marca de la lengua en `plato` */ LEN = 20;
/** La forma entera. Es siempre la misma: un mapa que se aprende no puede cambiar de forma. */
export function socavon(): Socavon {
  const N = W * H, cel = new Uint8Array(N), alto = new Float32Array(N), mat = new Uint8Array(N), que = new Uint8Array(N), plato = new Uint8Array(N); let k = 0;
  for (const t of TRAZOS) { k++; const pinta = (x: number, y: number, h: number, q: number, m: number) => { const o = y * W + x; cel[o] = 1; alto[o] = h; que[o] = q; mat[o] = m; }, muerde = (x: number, y: number) => (ru(x * 0.21 + k * 7.1, y * 0.21) * 0.65 + ru(x * 0.5, y * 0.5 + k * 3.3) * 0.35 - 0.5) * 2;
    if ('x' in t) { const [x0, y0, x1, y1] = t.x, mu = t.mu ?? 1; for (let y = Math.max(1, y0 - 3); y < Math.min(H - 1, y1 + 3); y++) for (let x = Math.max(1, x0 - 3); x < Math.min(W - 1, x1 + 3); x++) { const d = Math.max(x0 - x - 0.5, x + 0.5 - x1, y0 - y - 0.5, y + 0.5 - y1) + (mu ? muerde(x, y) * mu : 0); if (d <= 0) { cel[y * W + x] = 3; que[y * W + x] = 0; } } }
    else if ('r' in t) { const [x0, y0, x1, y1] = t.r; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) pinta(x, y, t.h, t.q, t.m ?? PIZ); }
    else if ('o' in t) { const [cx, cy, rx, ry, h] = t.o; for (let y = Math.max(1, Math.floor(cy - ry - 2)); y <= Math.min(H - 2, cy + ry + 2); y++) for (let x = Math.max(1, Math.floor(cx - rx - 2)); x <= Math.min(W - 2, cx + rx + 2); x++) { const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (d + (muerde(x, y) * 1.1) / Math.min(rx, ry) <= 1) pinta(x, y, h, t.q, t.m ?? PIZ); } }
    else { const L = t.v; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let me = 1e9, h = 0; for (let i = 0; i + 1 < L.length; i++) { const [ax, ay, ah] = L[i], [bx, by, bh] = L[i + 1], l2 = (bx - ax) ** 2 + (by - ay) ** 2, u = lim(0, 1, ((x + 0.5 - ax) * (bx - ax) + (y + 0.5 - ay) * (by - ay)) / l2), d = Math.hypot(x + 0.5 - ax - (bx - ax) * u, y + 0.5 - ay - (by - ay) * u); if (d < me) { me = d; h = mz(ah, bh, u); } } const o = y * W + x; if (me <= t.an / 2 + (t.q === Z.oscuro ? muerde(x, y) * 0.7 : 0) && !(cel[o] === 1 && Math.abs(alto[o] - h) < 0.35)) pinta(x, y, h, t.q, t.m ?? PIZ); } } }
  // lo que cuelga va siempre sobre el vacío (menos el plato donde se sentaban, que está en el piso)
  ORDEN.forEach((id, i) => { const r = PLATOS[id]; for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) { const o = y * W + x; plato[o] = i + 1; if (id !== 'silla') { cel[o] = 3; que[o] = 0; } } }); for (let y = LENGUA[1]; y < LENGUA[3]; y++) for (let x = LENGUA[0]; x < LENGUA[2]; x++) { plato[y * W + x] = LEN; cel[y * W + x] = 3; }
  // el pie de un tajo: la celda de abajo pegada a otra que también se pisa y está más de un escalón arriba
  const pie: number[] = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; if (cel[o] !== 1) continue; for (const e of [1, -1, W, -W, W + 1, W - 1, 1 - W, -W - 1]) if (cel[o + e] === 1 && alto[o + e] - alto[o] > ESCALON) { pie.push(o); break; } }
  return { cel, alto, mat, que, plato, pie };
}
