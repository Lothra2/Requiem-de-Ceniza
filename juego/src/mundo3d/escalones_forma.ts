// Los Escalones Hundidos: todas las medidas. Mover algo es tocar acá; el plano (mapas/a3_templo1.ts), el guion (guion_escalones.ts), lo que se ve (escalones_gris.ts) y el que los juega sin navegador (herramientas/acto3d/templo_bot.mjs) leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **el templo cuenta contigo**. De las escaleras de cada rellano una sola baja, y tiene un escalón más que la última que bajó. El tambor lo va diciendo: en cada rellano da tantos golpes como escalones tiene esa, y mientras los da,
// las raíces están abiertas. Por cada golpe algo que no se ve baja un escalón en cada escalera: donde el último golpe cae en el último escalón, por ahí es. Seis, siete, ocho, nueve y diez son cuarenta: los años que la Marca lleva esperando, los mismos que hace que siete marcados
// subieron y no volvieron. El que no cuenta da la vuelta entera por debajo, sube por otra de las falsas al mismo rellano, y con él suben los que contaron mal antes.
//
// El mapa es un cuerpo acostado, y eso tampoco se dice: los rellanos y las que bajan son el espinazo, en diagonal, y las vueltas, una costilla a cada lado. Solo se ve entero en el mapa grande, cuando ya se bajó todo.
// Las escaleras bajan siempre hacia +x o +y, que es hacia la cámara: así se les ve cada escalón.
//
// Los escalones no siempre son los mismos: al que ya llegó a cuarenta, la próxima vez el templo lo espera dado vuelta (`voltea`: lo que bajaba al este baja al sur). Acordarse de dónde estaba la buena no sirve. Contar, sí.

export type P2 = [number, number]; export type P3 = [number, number, number]; export type R4 = [number, number, number, number];
export let W = 240, H = 210; export const ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x);
/** Un escalón: lo que baja, lo que mide de hondo, y el ancho de las escaleras. */ export const ALTO = 0.6, FONDO = 1.5, ANCHO = 5;

// ------------------------------------------------------------------ los rellanos
/** `n`: cuántos escalones tiene la que baja de verdad desde acá, y cuántos golpes da el tambor. */
export interface Rellano { id: string; r: R4; h: number; n: number }
const baja = (h: number, n: number) => +(h - (n + 1) * ALTO).toFixed(3), H1 = baja(0, 6), H2 = baja(H1, 7), H3 = baja(H2, 8), H4 = baja(H3, 9), H5 = baja(H4, 10), H6 = baja(H5, 11);
export const RELLANOS: Rellano[] = [
  { id: 'umbral', r: [14, 22, 40, 44], h: 0, n: 6 }, { id: 'aliento', r: [62, 20, 98, 48], h: H1, n: 7 }, { id: 'fuelle', r: [66, 72, 98, 106], h: H2, n: 8 },
  { id: 'cuenta', r: [123, 78, 159, 106], h: H3, n: 9 }, { id: 'varas', r: [125, 133, 161, 167], h: H4, n: 10 }, { id: 'ultimo', r: [189, 136, 225, 170], h: H5, n: 11 },
];
/** Cuántos escalones suman las que bajan. */ export const CUARENTA = 40;

// ------------------------------------------------------------------ las escaleras
/** `x, y`: el medio del borde de arriba. `d`: hacia dónde baja. `que`: la que `baja`; las dos de la `vuelta` (se baja por una y se sube por la otra); la `ciega`, que da contra la piedra; y la de `once`, que nadie ve. */
export interface Tramo { id: string; de: number; n: number; x: number; y: number; d: 'e' | 's'; que: 'baja' | 'vuelta' | 'ciega' | 'once' }
export const TRAMOS: Tramo[] = [
  { id: 'b0', de: 0, n: 6, x: 40, y: 33, d: 'e', que: 'baja' },
  { id: 'b1', de: 1, n: 7, x: 82, y: 48, d: 's', que: 'baja' }, { id: 'v1a', de: 1, n: 6, x: 93, y: 48, d: 's', que: 'vuelta' }, { id: 'v1b', de: 1, n: 9, x: 98, y: 30, d: 'e', que: 'vuelta' },
  { id: 'b2', de: 2, n: 8, x: 98, y: 91, d: 'e', que: 'baja' }, { id: 'v2a', de: 2, n: 9, x: 98, y: 101, d: 'e', que: 'vuelta' }, { id: 'v2b', de: 2, n: 11, x: 74, y: 106, d: 's', que: 'vuelta' },
  { id: 'b3', de: 3, n: 9, x: 143, y: 106, d: 's', que: 'baja' }, { id: 'v3a', de: 3, n: 8, x: 154, y: 106, d: 's', que: 'vuelta' }, { id: 'v3b', de: 3, n: 7, x: 159, y: 84, d: 'e', que: 'vuelta' }, { id: 'ciega', de: 3, n: 8, x: 159, y: 96, d: 'e', que: 'ciega' },
  { id: 'b4', de: 4, n: 10, x: 161, y: 152, d: 'e', que: 'baja' }, { id: 'v4a', de: 4, n: 9, x: 161, y: 162, d: 'e', que: 'vuelta' }, { id: 'v4b', de: 4, n: 12, x: 134, y: 167, d: 's', que: 'vuelta' },
  { id: 'once', de: 5, n: 11, x: 197, y: 170, d: 's', que: 'once' },
];
export const tramo = (id: string) => TRAMOS.find((q) => q.id === id)!;
/** Dónde está ese punto en la escalera: `t` lo andado desde arriba, `u` a cuánto del medio. */ export const enTramo = (q: Tramo, x: number, y: number) => (q.d === 'e' ? { t: x - q.x, u: y - q.y } : { t: y - q.y, u: x - q.x });
/** El punto a `t` de arriba y `u` del medio. */ export const ptTramo = (q: Tramo, t: number, u = 0): P2 => (q.d === 'e' ? [q.x + t, q.y + u] : [q.x + u, q.y + t]);
/** Dónde queda el pie, y a qué altura. */ export const pie = (q: Tramo, mas = 2.5): P3 => [...ptTramo(q, q.n * FONDO + mas), baja(RELLANOS[q.de].h, q.n)] as P3;
/** En qué escalón se está (1 el primero). 0 arriba, n + 1 abajo. */ export const escalon = (q: Tramo, t: number) => (t < 0 ? 0 : Math.min(q.n + 1, Math.floor(t / FONDO) + 1));
/** A qué altura se pisa en esa escalera: el escalón, con el canto apenas redondeado para el pie. */
export const altoTramo = (q: Tramo, t: number) => { const h0 = RELLANOS[q.de].h, k = escalon(q, t), e = Math.max(0, Math.min(1, (t - (k - 1) * FONDO) / 0.34)); return k === 0 ? h0 : h0 - ALTO * (k - 1 + e * e * (3 - 2 * e)); };

// ------------------------------------------------------------------ las gargantas (de cada una que baja al rellano que sigue) y las vueltas
/** Por dónde va una vuelta: del pie de una falsa al de la otra. Las alturas salen solas. `rincon`: el hueco que tiene, y por dónde se entra. */
export interface Vuelta { de: number; a: string; b: string; P: P2[]; an: number; rincon: { p: P2; r: P2; por: P2 } }
export const VUELTAS: Vuelta[] = [
  { de: 1, a: 'v1a', b: 'v1b', P: [[93, 60], [104, 61], [117, 57], [126, 48], [127, 38], [121, 31], [114, 30]], an: 5.4, rincon: { p: [138, 50], r: [6, 5], por: [128, 46] } },
  { de: 2, a: 'v2a', b: 'v2b', P: [[114, 101], [115, 110], [112, 121], [104, 129], [93, 132], [82, 130], [74, 125]], an: 5.4, rincon: { p: [102, 142], r: [6, 5], por: [100, 131] } },
  { de: 3, a: 'v3a', b: 'v3b', P: [[154, 121], [165, 122], [179, 119], [190, 110], [194, 98], [189, 87], [180, 83], [172, 84]], an: 5.4, rincon: { p: [205, 106], r: [5.6, 6], por: [193, 103] } },
  { de: 4, a: 'v4a', b: 'v4b', P: [[177, 162], [178, 173], [172, 184], [160, 190], [147, 192], [134, 188]], an: 5.4, rincon: { p: [165, 200], r: [6.4, 4.6], por: [163, 189] } },
];
/** Lo que se ve asomándose: un hoyo al lado de cada rellano, y en el fondo lo que alumbra. La vuelta le da la vuelta. `k`: cuánto llega de la luz. */
export const HOYOS: { de: number; r: R4; k: number }[] = [{ de: 0, r: [20, 45, 40, 62], k: 0.34 }, { de: 1, r: [99, 36, 117, 51], k: 0.5 }, { de: 2, r: [80, 107, 106, 123], k: 0.68 }, { de: 3, r: [159, 102, 182, 113], k: 0.86 }, { de: 4, r: [140, 168, 170, 182], k: 1.1 }];
/** El quinto rincón, en el umbral, y los dos cuartos escondidos. (No contárselo a Rick: detrás de la ciega hay uno, y once escalones más abajo del último rellano, otro.) */
export const CUARTOS: { id: string; r: R4; h: number }[] = [{ id: 'huesped', r: [16, 8, 27, 17], h: 0 }, { id: 'noveno', r: [176, 92, 185, 101], h: baja(H3, 8) }, { id: 'siete', r: [188, 190, 207, 204], h: H6 }];
/** Por dónde se llega al del umbral: un hueco en la pared del norte. */ const HUECO: R4 = [19, 17, 24, 22];

// ------------------------------------------------------------------ las raíces
/** Un paso que respira: abre mientras el tambor cuenta y se cierra cuando se calla. `cruza`: por qué eje se lo cruza. `cada`: 'cuenta' con todos; 'noveno', solo en ese golpe; 'once', solo después del último. */
export interface Paso { id: string; r: R4; cruza: 'x' | 'y'; de: number; cada?: 'noveno' | 'once' }
export const PASOS: Paso[] = [
  { id: 'd1', r: [73, 30, 75, 36], cruza: 'x', de: 1 }, { id: 'd2', r: [79, 83, 85, 85], cruza: 'y', de: 2 }, { id: 'd3', r: [134, 88, 136, 94], cruza: 'x', de: 3 }, { id: 'd4', r: [140, 144, 146, 146], cruza: 'y', de: 4 },
  { id: 'g0', r: [55, 30, 57, 36], cruza: 'x', de: 0 }, { id: 'g1', r: [79, 64, 85, 66], cruza: 'y', de: 1 }, { id: 'g2', r: [116, 88, 118, 94], cruza: 'x', de: 2 }, { id: 'g3', r: [140, 125, 146, 127], cruza: 'y', de: 3 }, { id: 'g4', r: [182, 149, 184, 155], cruza: 'x', de: 4 },
  { id: 'noveno', r: [171, 93, 174, 99], cruza: 'x', de: 3, cada: 'noveno' }, { id: 'telon', r: [194, 168, 200, 170], cruza: 'y', de: 5, cada: 'once' },
];
/** Las raíces que no se mueven: parten el rellano de pared a pared y dejan el paso en el medio. Se pasa la vista y el que tira, pero no se camina. */
export const FIJAS: { de: number; r: R4 }[] = [{ de: 1, r: [73, 20, 75, 30] }, { de: 1, r: [73, 36, 75, 48] }, { de: 2, r: [66, 83, 79, 85] }, { de: 2, r: [85, 83, 98, 85] }, { de: 3, r: [134, 78, 136, 88] }, { de: 3, r: [134, 94, 136, 106] }, { de: 4, r: [125, 144, 140, 146] }, { de: 4, r: [146, 144, 161, 146] }];
/** Los pilares de piedra, para cubrirse: dos y dos, como dientes, en el umbral; varas curvas, de a pares, en el cuarto. */
export const PILARES: { x: number; y: number; r: number; que: 'diente' | 'pilar' | 'vara' }[] = [
  ...([[19, 24.5], [23.5, 24.5], [28, 24.5], [32.5, 24.5], [19, 41.5], [23.5, 41.5], [28, 41.5], [32.5, 41.5]] as P2[]).map(([x, y]) => ({ x, y, r: 0.9, que: 'diente' as const })),
  { x: 82, y: 27, r: 1.2, que: 'pilar' }, { x: 82, y: 40, r: 1.2, que: 'pilar' }, { x: 73, y: 95, r: 1.2, que: 'pilar' }, { x: 88, y: 97, r: 1.2, que: 'pilar' }, { x: 145, y: 86, r: 1.2, que: 'pilar' }, { x: 148, y: 99, r: 1.2, que: 'pilar' },
  ...([[127, 136], [127, 140.5], [127, 150], [127, 154.5], [159, 136], [159, 140.5]] as P2[]).map(([x, y]) => ({ x, y, r: 0.8, que: 'vara' as const })), { x: 200, y: 145, r: 1.3, que: 'pilar' }, { x: 214, y: 158, r: 1.3, que: 'pilar' },
];

// ------------------------------------------------------------------ los sitios
/** Por dónde se llega del Manglar, dónde está la piedra, por dónde se sigue, y dónde se sienta el que cuenta (arriba de la que no baja, mirando hacia abajo). */
export const LLEGA: P2 = [15, 33], LLEGADA: P2 = [21, 33], PIEDRA: P2 = [33, 28], SALE: P2 = [207, 168], ANTESALE: P2 = [207, 161], SILLA: P2 = [157.6, 96], MAQUETA: P2 = [30, 38];
/** La pared del último rellano que no es pared (al norte: se hincha con el golpe). */ export const PANZA: R4 = [196, 134.4, 219, 136];

// ------------------------------------------------------------------ cómo se reparte en celdas
/** Qué es cada celda (0 roca): 1 a 6 el rellano, 10 + i la que baja desde i con su garganta, 20 + i la vuelta de i, 30 la ciega, 31 la once, 40 + k un cuarto, 50 + i el rincón de la vuelta i. */
export interface Escalones { que: Uint8Array; cel: Uint8Array; alto: Float32Array; mat: Uint8Array; escalera: Uint8Array }
const azar2 = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, VANO = 3, PISO = 1; let hecho: Escalones | null = null, REVES = false;
export function escalones(): Escalones {
  if (hecho) return hecho; const N = W * H, C: Escalones = { que: new Uint8Array(N), cel: new Uint8Array(N), alto: new Float32Array(N), mat: new Uint8Array(N), escalera: new Uint8Array(N) };
  const pinta = (x: number, y: number, q: number, h: number, m: number) => { if (x < 3 || y < 3 || x > W - 4 || y > H - 4) return; const i = y * W + x; if (C.que[i]) return; C.que[i] = q; C.cel[i] = PISO; C.alto[i] = h; C.mat[i] = m; }, caja = (r: R4, q: number, h: number, m: number) => { for (let y = Math.floor(r[1]); y < r[3]; y++) for (let x = Math.floor(r[0]); x < r[2]; x++) pinta(x, y, q, h, m); };
  /** Un camino de ancho `an` por esos puntos, con la altura que va de uno al otro. */
  const camino = (P: P3[], an: number, q: number, m: number) => { const r = an / 2, x0 = Math.min(...P.map((p) => p[0])) - r - 1, x1 = Math.max(...P.map((p) => p[0])) + r + 1, y0 = Math.min(...P.map((p) => p[1])) - r - 1, y1 = Math.max(...P.map((p) => p[1])) + r + 1; for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let md = 1e9, mh = 0; for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x + 0.5 - a[0]) * dx + (y + 0.5 - a[1]) * dy) / l)), d = Math.hypot(x + 0.5 - a[0] - dx * t, y + 0.5 - a[1] - dy * t); if (d < md) { md = d; mh = a[2] + (b[2] - a[2]) * t; } } if (md <= r) pinta(x, y, q, mh, m); } };
  RELLANOS.forEach((q, i) => caja(q.r, i + 1, q.h, i === 4 ? 1 : 0)); { /* el último deja de ser de piedra de a poco, hacia la pared tibia */ const r = RELLANOS[5].r; for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) { const n = (azar2(Math.floor(x / 4), Math.floor(y / 4)) - 0.5) * 0.5 + (azar2(x, y) - 0.5) * 0.24, a = REVES ? x - r[0] : y - r[1], b = REVES ? y - r[1] : x - r[0], s = 0.62 * (1 - a / 34) + 0.42 * (b / 36) + n; C.mat[y * W + x] = s > 0.72 ? 3 : s > 0.4 ? 4 : 0; } } CUARTOS.forEach((q, k) => caja(q.r, 40 + k, q.h, 2)); caja(HUECO, 40, 0, 2);
  for (const q of TRAMOS) { const cod = q.que === 'baja' ? 10 + q.de : q.que === 'vuelta' ? 20 + q.de : q.que === 'ciega' ? 30 : 31, l = Math.round(q.n * FONDO * 100) / 100; for (let y = Math.floor(q.y - ANCHO - 20); y < q.y + 22; y++) for (let x = Math.floor(q.x - ANCHO - 20); x < q.x + 22; x++) { const { t, u } = enTramo(q, x + 0.5, y + 0.5); if (t < 0 || t > l + 0.5 || Math.abs(u) > ANCHO / 2) continue; pinta(x, y, cod, RELLANOS[q.de].h - ALTO * (Math.min(t, l) / FONDO + 0.5) - 0.3, 1); const i = y * W + x; if (C.que[i] === cod) C.escalera[i] = TRAMOS.indexOf(q) + 1; } }
  // las gargantas: derechas, del pie de la que baja al rellano que sigue
  for (const q of TRAMOS) if (q.que === 'baja') { const [x, y, h] = pie(q, 0), s = RELLANOS[q.de + 1]; camino(q.d === 'e' ? [[x + 2.4, y, h], [s.r[0] + 1, y, s.h]] : [[x, y + 2.4, h], [x, s.r[1] + 1, s.h]], 6, 10 + q.de, 1); }
  for (const v of VUELTAS) { const a = pie(tramo(v.a)), b = pie(tramo(v.b)), L: number[] = [0]; for (let k = 1; k < v.P.length; k++) L.push(L[k - 1] + Math.hypot(v.P[k][0] - v.P[k - 1][0], v.P[k][1] - v.P[k - 1][1])); const P = v.P.map((p, k): P3 => [p[0], p[1], a[2] + (b[2] - a[2]) * (L[k] / L[L.length - 1])]); camino(P, v.an, 20 + v.de, 2); const o = v.P.reduce((m, p, k) => (Math.hypot(p[0] - v.rincon.por[0], p[1] - v.rincon.por[1]) < Math.hypot(v.P[m][0] - v.rincon.por[0], v.P[m][1] - v.rincon.por[1]) ? k : m), 0), h = P[o][2]; camino([[...v.rincon.por, h], [...v.rincon.p, h]], 4, 50 + v.de, 2); for (let y = Math.floor(v.rincon.p[1] - v.rincon.r[1]); y <= v.rincon.p[1] + v.rincon.r[1]; y++) for (let x = Math.floor(v.rincon.p[0] - v.rincon.r[0]); x <= v.rincon.p[0] + v.rincon.r[0]; x++) if (((x + 0.5 - v.rincon.p[0]) / v.rincon.r[0]) ** 2 + ((y + 0.5 - v.rincon.p[1]) / v.rincon.r[1]) ** 2 <= 1) pinta(x, y, 50 + v.de, h, 2); }
  for (const [id, c] of [['ciega', 1], ['once', 2]] as [string, number][]) { const q = tramo(id), [x, y, h] = pie(q, 0), r = CUARTOS[c].r; camino(q.d === 'e' ? [[x + 0.5, y, h], [r[0] + 1, y, h]] : [[x, y + 0.5, h], [x, r[1] + 1, h]], 5, 40 + c, 2); }
  for (const q of HOYOS) for (let y = q.r[1]; y < q.r[3]; y++) for (let x = q.r[0]; x < q.r[2]; x++) { const i = y * W + x; if (C.que[i]) continue; let cerca = false; for (let b = -2; b <= 2 && !cerca; b++) for (let a = -2; a <= 2; a++) { const e = C.que[i + b * W + a]; if (e && e !== q.de + 1) cerca = true; } if (!cerca) C.cel[i] = VANO; }
  return (hecho = C);
}
/** ¿Está dado vuelta? */ export const alReves = () => REVES;
/** Un punto escrito a mano, puesto como esté el templo. */ export const gira = (x: number, y: number): P2 => (REVES ? [y, x] : [x, y]);
/** Lo da vuelta por la diagonal (o lo vuelve a poner), con todo adentro. */
export function voltea(si: boolean) { if (si === REVES) return; REVES = si; [W, H] = [H, W]; hecho = null; const p = (q: number[]) => { [q[0], q[1]] = [q[1], q[0]]; }, r = (q: number[]) => { p(q); [q[2], q[3]] = [q[3], q[2]]; }; for (const q of [...RELLANOS, ...HOYOS, ...CUARTOS, ...PASOS, ...FIJAS]) r(q.r); for (const q of PASOS) q.cruza = q.cruza === 'x' ? 'y' : 'x'; r(PANZA); r(HUECO); for (const q of TRAMOS) { [q.x, q.y] = [q.y, q.x]; q.d = q.d === 'e' ? 's' : 'e'; } for (const q of PILARES) [q.x, q.y] = [q.y, q.x]; for (const v of VUELTAS) { v.P.forEach(p); p(v.rincon.p); p(v.rincon.r); p(v.rincon.por); } for (const q of [LLEGA, LLEGADA, PIEDRA, SALE, ANTESALE, SILLA, MAQUETA]) p(q); }
const C0 = () => hecho ?? escalones();
/** Qué hay en ese punto (los números de arriba). */ export const queEs = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : C0().que[ce(x, y)]);
/** En qué escalera se está parado, si es en una. */ export const tramoEn = (x: number, y: number): Tramo | null => { const k = x < 0 || y < 0 || x >= W || y >= H ? 0 : C0().escalera[ce(x, y)]; return k ? TRAMOS[k - 1] : null; };
/** Lo que se pisa por encima del terreno: los escalones. */ export const sobre = (x: number, y: number) => { const q = tramoEn(x, y); if (!q) return -99; const { t } = enTramo(q, x, y); return t >= q.n * FONDO + 0.34 ? -99 : altoTramo(q, t); };
/** Con qué cuenta late el sitio donde uno está: el rellano, o el que dejó arriba. */ export const nivelEn = (x: number, y: number) => { const q = queEs(x, y); return q >= 1 && q <= 6 ? q - 1 : q >= 10 && q < 16 ? q - 10 : q >= 20 && q < 26 ? q - 20 : q >= 50 && q < 56 ? q - 50 : q === 30 || q === 41 ? 3 : q === 31 || q === 42 ? 5 : q === 40 ? 0 : -1; };
