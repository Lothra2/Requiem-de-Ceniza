// La forma del Fortín de Vel en números: lo que se pisa, a qué altura, las casas, los puestos y los rincones. La usan el plano (mapas/a4_fortin.ts), su guion (guion_fortin.ts), lo gris (fortin_gris.ts) y los bots. Mover algo es tocar acá.
// Todo se mide como se ve en pantalla: `a` celdas a la derecha y `b` celdas hacia abajo (`cel` lo pasa a celdas del mapa y `pant` lo devuelve). El pueblo es una escalera: abajo el hielo del puerto, tres alturas de casas metidas en la cuesta, y arriba la montaña.
// La idea del trazado: **el pueblo tiene dos calles**. La de adelante pasa por las puertas de abajo de las casas (trabajo, gente, nieve pisada). La de atrás va por donde cada casa asoma el techo en la cuesta y tiene su otra puerta, la que mira a la montaña.
// Las dos van del puerto a la puerta norte, y se tocan en los callejones. (El porqué está en notas/acto4_3d.md, que Rick no lee.)
export type P2 = [number, number]; export type P3 = [number, number, number]; export type R4 = [number, number, number, number];
export const W = 150, H = 140, CX = 67, CY = 62, S2 = Math.SQRT1_2;
export const cel = (a: number, b: number): P2 => [CX + (a + b) * S2, CY + (b - a) * S2], pant = (x: number, y: number): P2 => [(x - CX - (y - CY)) * S2, (x - CX + y - CY) * S2], ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x);
export const lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Las alturas. */
export const Y = { hielo: 0.15, muelle: 1.7, orilla: 2.4, bajo: 2.6, repisa: 5, medio: 7.4, alto: 12.2 } as const;
/** Con qué se pinta: nieve limpia, nieve pisada, pizarra, turba, lajas, hielo (los `pisos` del tema). */
export const M = { nieve: 0, pisada: 1, pizarra: 2, turba: 3, lajas: 4, hielo: 5, /* el piso de la sala: las mismas lajas, sin nieve */ salon: 6 } as const;
const onda = (a: number, b: number) => Math.sin(a * 0.31 + b * 0.17) * 0.6 + Math.sin(b * 0.43 - a * 0.21) * 0.4, grano = (a: number, b: number) => Math.sin(a * 1.9 + b * 0.7) * 0.5 + Math.sin(b * 2.3 - a * 1.1) * 0.5;

// ------------------------------------------------------------------ por dónde se sube: rampas, callejones y tablas
export interface Tira { id: string; L: P3[]; an: number; m: number; /** tablas por encima del terreno */ tabla?: boolean }
export const TIRAS: Tira[] = [
  { id: 'cubierta', L: [[-12, 82.8, 2.6], [12.5, 82.8, 2.6]], an: 6.2, m: 2, tabla: true }, { id: 'planchada', L: [[-4, 80.4, 2.6], [-4, 75.8, 1.7]], an: 3, m: 2, tabla: true }, { id: 'muelle', L: [[-4, 62.6, 2.4], [-4, 67, 1.7], [-4, 76, 1.7]], an: 5, m: 2, tabla: true },
  /* las tablas de la entrada de Vigdis: suenan huecas */ { id: 'tablas_vigdis', L: [[-32.4, 11, 7.6], [-21.8, 11, 7.6]], an: 3.8, m: 2, tabla: true },
  { id: 'porton', L: [[-4, 53, 2.6], [-4, 61, 2.4]], an: 6, m: 1 }, { id: 'al_hielo_d', L: [[10, 61.4, 2.4], [18, 67.4, 0.15]], an: 4.2, m: 1 }, { id: 'al_hielo_i', L: [[-12.4, 61.4, 2.4], [-17.6, 66.4, 0.15]], an: 4, m: 1 },
  /* la calle que sube en zigzag */ { id: 'cuesta1', L: [[41, 50, 2.6], [49.5, 45, 4.2], [52, 36.6, 6], [48.6, 28, 7.4]], an: 7, m: 0 }, { id: 'cuesta2', L: [[-53, 17, 7.4], [-60.5, 9, 8.9], [-62, 0, 10.9], [-55, -6.4, 12.2]], an: 6.6, m: 1 },
  /* los callejones de abajo, de la calle a la repisa de atrás */ { id: 'callejon_halla', L: [[-22.5, 45, 2.6], [-22.5, 34.4, 5]], an: 3.6, m: 1 }, /* (termina en una pared: nieve que nadie pisó. Por dónde se sube lo dicen las pisadas y los candiles de fortin_camino.ts) */ { id: 'pasadizo', L: [[1.5, 45, 2.6], [1.5, 34.4, 5]], an: 3, m: 0 }, { id: 'callejon_kari', L: [[28.7, 45, 2.6], [28.7, 34.4, 5]], an: 3.6, m: 1 },
  /* la repisa se junta con lo de arriba en las dos puntas */ { id: 'punta_este', L: [[38, 33.8, 5], [47.6, 34.8, 6.2]], an: 3.8, m: 0 }, { id: 'punta_oeste', L: [[-36, 33.8, 5], [-43, 32, 6.2], [-47.6, 26.6, 7.4]], an: 3.8, m: 0 },
  /* los de arriba, del patio a la calle de atrás */ { id: 'escalera', L: [[-19.3, 10.6, 7.4], [-19.3, -3.6, 12.2]], an: 3.4, m: 4 }, { id: 'escalera_este', L: [[51, 10.6, 7.4], [51, -3.6, 12.2]], an: 5, m: 4 },
  /* y dos que no salen a ninguna parte */ { id: 'rincon', L: [[-34.8, 10, 7.4], [-34.8, 1.4, 7.4]], an: 2.8, m: 0 }, { id: 'rincon_carbon', L: [[19.2, 10.6, 7.4], [19.2, 0.6, 7.4]], an: 3, m: 1 },
  /* la puerta norte y la subida a los Picos */ { id: 'norte', L: [[0, -43, 12.2], [0.5, -52, 13.2], [3, -60, 15.2], [5, -71, 17.8]], an: 6, m: 0 },
];
function cerca(L: P3[], a: number, b: number): { d: number; k: number; t: number; fuera: boolean } { let me = { d: 1e9, k: 0, t: 0, fuera: false }; for (let k = 0; k + 1 < L.length; k++) { const p = L[k], q = L[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), t0 = ((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy), t = lim(0, 1, t0), d = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (d < me.d) me = { d, k, t, fuera: (k === 0 && t0 * l < -0.6) || (k === L.length - 2 && (t0 - 1) * l > 0.6) }; } return me; }
const enTira = (q: Tira, a: number, b: number) => { const c = cerca(q.L, a, b); return c.fuera || c.d > q.an / 2 ? null : mz(q.L[c.k][2], q.L[c.k + 1][2], c.t); };
/** La punta del muelle, más ancha: ahí está el banco que mira al mar. */
export const PUNTA: R4 = [-8.5, 70, 3, 76.2];
/** Las tablas que hay en (a, b), a su altura, o -99. */
export function tablaEn(a: number, b: number): number { for (const q of TIRAS) if (q.tabla) { const h = enTira(q, a, b); if (h !== null) return h; } return a > PUNTA[0] && a < PUNTA[2] && b > PUNTA[1] && b < PUNTA[3] ? Y.muelle : -99; }

// ------------------------------------------------------------------ las casas: metidas en la cuesta, con una puerta abajo y otra atrás, arriba
export interface Casa { id: string; r: R4; /** su piso de adelante y su techo de atrás */ y: number; t: number; /** el frente abierto: se ve y se entra */ abre?: boolean; /** sellada con turba: ya no vive nadie */ sella?: boolean; /** la puerta de abajo y la de arriba (`a`) */ abajo: number; arriba?: number; /** tiene fuego adentro */ humo?: boolean }
export const CASAS: Casa[] = [
  { id: 'halla', r: [-35, 36, -25, 44], y: Y.bajo, t: 5.9, abajo: -30, arriba: -26.2, humo: true }, { id: 'sellada', r: [-20, 36, -12.4, 44], y: Y.bajo, t: 6, sella: true, abajo: -16 }, { id: 'deposito', r: [-11.8, 36, -0.6, 44], y: Y.bajo, t: 6.2, abajo: -6 },
  { id: 'una', r: [3.6, 36, 14, 44], y: Y.bajo, t: 5.9, abajo: 8.6, arriba: 12, humo: true }, { id: 'aceite', r: [15, 36, 26.2, 44], y: Y.bajo, t: 6.2, abre: true, abajo: 20.6, humo: true }, { id: 'kari', r: [31.2, 36, 39.8, 44], y: Y.bajo, t: 6.2, abre: true, abajo: 35.5 },
  { id: 'huespedes', r: [-26, 21.4, -18, 27], y: Y.medio, t: 10.7, abajo: -22, humo: true }, { id: 'tejedora', r: [-47.6, -2.4, -36.6, 9], y: Y.medio, t: 12.9, abre: true, abajo: -42, humo: true }, { id: 'vigdis', r: [-33, -2.4, -21.6, 9], y: Y.medio, t: 13, abajo: -27, arriba: -23.6, humo: true }, { id: 'sala', r: [-17, -2.8, 17, 10], y: Y.medio, t: 14, abre: true, abajo: -12, arriba: -7.8 },
  { id: 'fragua', r: [21.4, -2.4, 33.6, 9], y: Y.medio, t: 12.9, abre: true, abajo: 27.5, arriba: 31, humo: true }, { id: 'hakon', r: [36, -2.4, 47.4, 9], y: Y.medio, t: 13, abajo: 41.5, arriba: 46 }, { id: 'orm', r: [55, -2.4, 64.4, 5.4], y: Y.medio, t: 12.9, abajo: 59.6, arriba: 56.8, humo: true },
];
/** Lo que tapa al que juega visto desde arriba: de qué a qué a lo ancho, su borde de atrás y el de adelante, desde qué altura y hasta cuál. Sin esto, detrás de una casa o de la muralla no se lo veía (escena3d.ts, `tapaMas`, le abre la ventana). `porton`: cuánto subió la puerta del puerto. */
export function tapa4(porton: () => number): (x: number, y: number, z: number) => boolean {
  const L: [number, number, number, number, number, number, Casa | null][] = [...CASAS.map((c) => [c.r[0] - 0.7, c.r[2] + 0.7, c.r[1] - 0.8, c.r[3], -9, c.t + 0.7, c] as [number, number, number, number, number, number, Casa]), [-43, -8.4, 56.6, 58.6, -9, 5.7, null], [0.4, 47, 56.6, 58.6, -9, 5.7, null], [-9.6, -7, 56.2, 59, -9, 8.4, null], [-1, 1.6, 56.2, 59, -9, 8.4, null], [-31, -3.6, -47, -46.2, -9, 16.6, null], [3.6, 31, -47, -46.2, -9, 16.6, null], [-4.6, 4.6, -47.2, -46, 18.2, 20.6, null]];
  return (x, y, z) => { const [a, b] = pant(x, z), ve = (a0: number, a1: number, b0: number, b1: number, y0: number, t: number) => { if (a < a0 || a > a1 || b > b1 - 0.4 || b0 - b > 17) return false; const d = Math.max(0, b0 - b) * 0.577; let n = 0; for (const h of [0.9, 2, 3.2]) { const q = y + h + d; if (q < t && q > y0) n++; } return n > 1; }; for (const [a0, a1, b0, b1, y0, t, c] of L) if (!(c && adentro(c, a, b)) && ve(a0, a1, b0, b1, y0, t)) return true; const k = porton(); return k > 0.5 && ve(-7.4, -0.7, 57.2, 58.1, 1.8 + k * 4.9, 6.6 + k * 4.9); };
}
/** Lo de adentro de las casas abiertas: de pared a pared, hasta el fondo. */
const adentro = (c: Casa, a: number, b: number) => !!c.abre && a > c.r[0] + 0.9 && a < c.r[2] - 0.9 && b > c.r[1] + 1.2 && b <= c.r[3] + 0.2;

/** Lo que queda entre ese piso y la pared del fondo: no se pisa, pero está a la altura del piso (si no, el cerro tapa la pared y lo que cuelga de ella). */
const alFondo = (c: Casa, a: number, b: number) => !!c.abre && a > c.r[0] + 0.5 && a < c.r[2] - 0.5 && b > c.r[1] - 0.12 && b <= c.r[1] + 1.2;

// ------------------------------------------------------------------ el terreno
const izqA = (b: number) => Math.max(-57 + onda(b, 3) * 1.2, -84 - b), derA = (b: number) => Math.min(66 + onda(b, 9) * 1.2, 77.6 + b);
/** Los dos pedazos de hielo del puerto que se caminan: [a, b, radio a lo ancho, radio a lo alto]. */
export const HIELOS: [number, number, number, number][] = [[-21, 69.4, 11, 6], [24, 70, 14, 7.4]];
/** Roca negra que asoma, los dedos de la montaña: [a, b, radio, alto, cuánto se alarga, hacia dónde]. */
export const ROCAS: [number, number, number, number, number, number][] = [[-12, -24, 2.9, 3.2, 1.5, 1.1], [13.5, -31, 2.8, 3.8, 1.7, 1.9], [-4.4, -35, 1.7, 1.8, 1, 0], [20.4, -24.6, 1.5, 2.4, 2.8, 1.35], [37.6, -28.4, 1.6, 3, 2.7, 1.2], [56, -17, 2.2, 2.6, 1.4, 0.6], [-35, -39.2, 1.3, 2, 5.4, 0.02], [-20.4, -37, 1.5, 2.8, 2.2, 1.3], [-63.8, 20, 2.2, 2.4, 1.2, 1.4], [66.4, 27.6, 2.2, 2.6, 1.2, 0]];
const enRoca = (q: (typeof ROCAS)[number], a: number, b: number) => { const c = Math.cos(q[5]), s = Math.sin(q[5]), x = a - q[0], y = b - q[1]; return Math.hypot((x * c + y * s) / (q[2] * q[4]), (y * c - x * s) / q[2]) < 1; };
/** El redil de los pastores: un anillo de piedra con su entrada (hacia qué ángulo, en radianes) y las campanillas colgadas. */
export const REDIL = { a: 43.6, b: -14.6, r: 4.6, boca: 2.6 };
/** El banco más viejo del pueblo: está tallado en la roca, en el rincón de atrás del camposanto. */
export const PIEDRA_REY = { a: -38.6, b: -43.4 };
/** Los costados, del lado de la cámara: roca baja, que no tape a nadie de los de arriba. */ const bajito = (b: number, mas: number) => mz(7.5, 4.6, ss(31, 52, b)) + mas;
/** Donde se junta el agua que baja y se hiela: [a, b, medio largo, medio ancho]. Solo cambia la pintura del piso. */
export const HELADAS: R4[] = [[-35, -36.6, 7.4, 1.5], [18.4, -31.8, 4.4, 2.1]], helada = (a: number, b: number, o: number) => HELADAS.some(([x, y, r, s]) => Math.hypot((a - x) / r, (b - y) / s) < 1 + o * 0.2);
/** Qué hay en (a, b): su altura, si se camina y con qué se pinta. Sin las casas ni los bultos (`pisa` los descuenta). */
function sueloLlano(a: number, b: number): { h: number; pisa: boolean; m: number } {
  for (const q of TIRAS) if (!q.tabla) { const h = enTira(q, a, b); if (h !== null) return { h, pisa: true, m: q.m }; } for (const c of CASAS) if (adentro(c, a, b)) return { h: c.y, pisa: true, m: c.id === 'sala' ? M.salon : M.turba }; for (const c of CASAS) if (alFondo(c, a, b)) return { h: c.y, pisa: false, m: c.id === 'sala' ? M.salon : M.turba };
  const o = onda(a, b);
  if (b < -47.6 + o * 0.3) { const f = -47.6 - b; return { h: Y.alto + 1.4 + f * 1.55 + grano(a * 0.4, b * 0.4) * Math.min(2.6, f * 0.3) + Math.max(0, Math.abs(a) - 20) * 0.1, pisa: false, m: M.pizarra }; } // la montaña
  if (b < -2.4) { const i = izqA(b), d = derA(b); if (a < i || a > d) { const f = a < i ? i - a : a - d; return { h: Y.alto + 0.8 + f * 1.3 + grano(a * 0.5, b * 0.5) * 0.8, pisa: false, m: M.pizarra }; } /* lo alto: la calle de atrás, el camposanto, la explanada y la ladera de la derecha, que sube */ return { h: Y.alto + o * 0.16 + ss(34, 58, a) * ss(-9, -24, b) * 2.2, pisa: true, m: helada(a, b, o) ? M.hielo : b > -8.6 || (Math.abs(a - 1.2 * Math.sin(b * 0.2)) < 2.2 && b > -44) ? (b > -8.6 ? M.nieve : M.pisada) : M.nieve }; }
  if (b < 9) return { h: mz(Y.alto, Y.medio, ss(-2.4, 9, b)) + (a < -50 || a > 66 ? 1.5 : 0.3) + Math.max(0, Math.abs(a - 2) - 66) * 1.1, pisa: a > 55 && a < 68 && b > 5.6, m: M.pizarra };
  if (b < 31) { const i = -67 + o, d = 70 + o; if (a < i || a > d) return { h: Y.medio + 0.6 + (a < i ? i - a : a - d) * 1.2, pisa: false, m: M.pizarra }; const calle = Math.abs(b - 13.6 - Math.sin(a * 0.11) * 1.2) < 3.4; return { h: Y.medio + (calle ? 0 : o * 0.08), pisa: true, m: a > 55 && b < 25 ? M.turba : Math.hypot(a, (b - 19) * 1.2) < 9.5 ? M.lajas : calle ? M.pisada : M.nieve }; }
  if (b < 36) return a > -40 && a < 40.5 ? { h: b < 31.7 ? mz(Y.medio, Y.repisa, ss(31, 31.7, b)) : Y.repisa + o * 0.05, pisa: b > 31.7, m: M.nieve } : { h: bajito(b, 0.3), pisa: false, m: M.pizarra };
  if (b < 44) return { h: Math.abs(a) > 41 ? bajito(b, (Math.abs(a) - 41) * 0.06) : mz(Y.repisa, Y.bajo, ss(36, 44, b)) + 0.2, pisa: false, m: M.pizarra };
  if (b < 56.4) { const i = -40.6 + o, d = 45.4 + o; return a < i || a > d ? { h: Math.min(bajito(b, 0.6), Y.bajo + 0.4 + (a < i ? i - a : a - d) * 0.5), pisa: false, m: M.pizarra } : { h: Y.bajo + o * 0.04, pisa: true, m: a < -12 ? M.hielo : a < -7.6 || a > 42 ? M.nieve : Math.abs(b - 49.4) < 1.3 + o * 0.3 ? M.pisada : M.nieve }; /* (lo revuelto es angosto: a los costados se leen los pies de cada uno) */ }
  if (b < 58.8) return { h: Y.bajo, pisa: false, m: M.hielo }; if (b < 63.2 && a > -15 && a < 13) return { h: Y.orilla, pisa: true, m: Math.abs(a + 4) < 3 ? M.pisada : M.nieve };
  for (const [x, y, rx, ry] of HIELOS) if (Math.hypot((a - x) / rx, (b - y) / ry) < 1 + o * 0.06) return { h: Y.hielo + grano(Math.round(a / 3.4), Math.round((b + a * 0.4) / 2.8)) * 0.07, pisa: true, m: M.hielo };
  return { h: b < 64.6 ? mz(Y.orilla, Y.hielo + 0.3, ss(62, 66, b)) : Y.hielo + 0.25 + Math.max(0, grano(a * 0.34, b * 0.5)) * 1.1, pisa: false, m: b < 65 ? M.pizarra : M.hielo };
}

// ------------------------------------------------------------------ los puestos
export type IdPuesto = 'gemela' | 'guante' | 'perro' | 'familia' | 'sigrid' | 'siete' | 'eirik' | 'padre' | 'ulfar' | 'tuya';
/** Un puesto: el banco (centro y largo), para dónde mira, cuántos platos lleva, dónde está su lámpara, su gancho en la empalizada, de qué casa es, y dónde se para el que sirve. */
export interface Puesto4 { id: IdPuesto; a: number; b: number; an: number; mira: 'monte' | 'mar'; platos: number; luz: P2; gancho: number | null; casa: string | null; sirve: P2; /** en el piso: no es para alguien que se siente */ bajo?: boolean; /** el palo corto: llega un niño */ corto?: boolean }
export const PUESTOS: Puesto4[] = [
  { id: 'gemela', a: -29.5, b: 33.5, an: 2.4, mira: 'monte', platos: 1, luz: [-31.5, 33.1], gancho: -19, casa: 'halla', sirve: [-27.6, 33.1] }, { id: 'guante', a: 8.6, b: 33.5, an: 2.4, mira: 'monte', platos: 1, luz: [6.6, 33.1], gancho: -15, casa: 'una', sirve: [10.6, 33.1] },
  { id: 'perro', a: 60.4, b: -5.2, an: 1.6, mira: 'monte', platos: 1, luz: [61.9, -5.5], gancho: -11, casa: 'orm', sirve: [58.6, -5.4], bajo: true }, { id: 'familia', a: 41.5, b: -5.2, an: 4.6, mira: 'monte', platos: 4, luz: [38.4, -5.5], gancho: -7, casa: 'hakon', sirve: [44.8, -5.5] },
  { id: 'sigrid', a: 27.5, b: -5.2, an: 2.4, mira: 'monte', platos: 1, luz: [25.5, -5.5], gancho: 7, casa: 'fragua', sirve: [29.5, -5.5] }, { id: 'siete', a: 1, b: -6, an: 13.4, mira: 'monte', platos: 7, luz: [-6.8, -6.3], gancho: 11, casa: 'sala', sirve: [-4, -7.8] },
  { id: 'eirik', a: -27, b: -5.2, an: 2.4, mira: 'monte', platos: 1, luz: [-29, -5.5], gancho: 15, casa: 'vigdis', sirve: [-25, -5.5] }, { id: 'padre', a: 27.4, b: -36.4, an: 2.4, mira: 'monte', platos: 1, luz: [29.6, -36.7], gancho: 19, casa: null, sirve: [25.4, -36.7] },
  { id: 'ulfar', a: 47.4, b: -24, an: 2.4, mira: 'monte', platos: 1, luz: [49.6, -24.3], gancho: 23, casa: null, sirve: [45.4, -24.3] }, { id: 'tuya', a: 0.4, b: 74.3, an: 2.4, mira: 'mar', platos: 1, luz: [2.2, 73.4], gancho: -23, casa: null, sirve: [0.4, 72.2], corto: true },
];
export const puesto = (id: IdPuesto) => PUESTOS.find((q) => q.id === id)!;
/** La empalizada: su línea, y el hueco de la puerta. */
export const EMPALIZADA = { b: -46.6, a0: -31, a1: 31, puerta: 3.2 };

// ------------------------------------------------------------------ los bultos: lo que está puesto y no se atraviesa
export type QueBulto = 'pila' | 'tripa' | 'ahumadero' | 'barda' | 'leña' | 'carbon' | 'perrera' | 'trineo' | 'tumba' | 'barco' | 'bote' | 'torno' | 'yunque' | 'telar' | 'fuego' | 'silla' | 'mesa' | 'cama' | 'olla' | 'jarras' | 'torre' | 'hoyo' | 'bloque' | 'costillas' | 'palos' | /* (vestido: lo que solo se ve con la tierra vestida) */ 'tina' | 'mueble';
export interface Bulto { q: QueBulto; a: number; b: number; /** medio ancho, medio fondo, alto */ an: number; fo: number; al: number; giro?: number; id?: string }
const B = (q: QueBulto, a: number, b: number, an: number, fo: number, al: number, giro = 0, id?: string): Bulto => ({ q, a, b, an, fo, al, giro, id });
/** Dónde trabaja cada vecino que tiene cuerpo propio (halla.py, una.py, ketil.py, asa.py), y hacia dónde mira: a la vista de la cámara. Lo que tocan con las manos está dicho en metros desde sus pies (`deOficio`) y lo dibuja fortin_oficios.ts: si se corre uno, se corre todo lo suyo. Una y Ketil se pasan la tripa: el uno sin el otro no se mueve. (`__fortinPrestados`, antes de cargar: los sitios de antes) */
export const PRESTADOS4 = !!(globalThis as any).__fortinPrestados;
export const OFICIO: Record<'halla' | 'una' | 'ketil' | 'asa', { en: P2; mira: P2 }> = { halla: { en: [-11.2, 48.9], mira: [-0.977, 0.215] }, una: { en: [20.46, 50.15], mira: [-0.3, 0.954] }, ketil: { en: [22.5, 49.77], mira: [0.5, 0.866] }, asa: { en: [-43.4, 10.9], mira: [0.12, 0.993] } };
/** Un lugar dicho en metros desde los pies de uno de ellos: a su izquierda y para adelante. */
export const deOficio = (q: keyof typeof OFICIO, iz: number, ad: number): P2 => { const { en, mira: [fa, fb] } = OFICIO[q]; return [en[0] + 2.19 * (iz * fb + ad * fa), en[1] + 2.19 * (ad * fb - iz * fa)]; };
export const BULTOS: Bulto[] = [
  /* el puerto: el barco apretado, la cantera de hielo y el bloque con algo adentro; del otro lado, la barca boca abajo y el respiradero de las focas */
  B('barco', -8.6, 84, 0.7, 0.7, 15), B('hoyo', 21, 67.4, 2.6, 1.5, 0), B('hoyo', 27, 69.8, 2.6, 1.5, 0), B('pila', 16.4, 71.4, 1.5, 1, 1.7), B('pila', 32, 66.6, 1.2, 1.6, 2.4), B('bloque', 34.4, 71, 1.3, 1.1, 2.4, 0, 'bloque'), B('bote', -26.4, 67.6, 3, 1.6, 2, 0.24), B('hoyo', -17.4, 71.8, 1.2, 1, 0),
  /* la calle de abajo: a la izquierda el patio de la que corta hielo (pilas que hacen callejones), a la derecha los tendederos de tripa, los ahumaderos y el armazón de un bote */
  B('torno', -10.4, 54.4, 1, 0.9, 2), B('pila', -15.4, 48, 1, 2.6, 2.6), B('pila', -20.6, 53.6, 2.8, 1, 2.2), B('pila', -25.4, 48.8, 1, 2.2, 3), B('pila', -30, 53.8, 2.6, 1, 2.4), B('pila', -34.4, 48.2, 1, 2.4, 2.8), B('pila', -37.6, 53.4, 1.6, 1, 2),
  B('tripa', 7.4, 51.2, 0.3, 2.6, 2.7, -0.85), B('tripa', 12.4, 49.6, 0.3, 2.6, 2.7, -0.95), B('tripa', 16.4, 52.6, 0.3, 2.4, 2.7, -0.8), B('tripa', PRESTADOS4 ? 23 : 24.2, PRESTADOS4 ? 50.2 : 50, 0.3, 2.6, 2.7, -0.9), B('ahumadero', 27, 53.6, 1.7, 1.6, 3), B('costillas', 36.4, 53, 3.2, 1.3, 1.6),
  /* adentro de la casa del aceite y de la de Kari */ B('olla', 18.6, 39.8, 1.3, 1.1, 1.3), B('jarras', 23, 38.2, 2.3, 0.6, 1.1), B('cama', 33.4, 38.8, 0.9, 1.2, 0.7), B('cama', 37.6, 38.6, 0.7, 0.9, 0.5), B('mesa', 35.6, 41, 0.8, 0.6, 1),
  /* el patio de la jarla y lo que da a los lados */ B('leña', -31, 25.4, 2, 1, 2), B('palos', -66, 1.4, 2.6, 0.8, 0.9, 1.35, 'palos'), B('ahumadero', -40, 21, 1.8, 1.7, 3.1), B('leña', -47, 21.6, 1, 2.4, 1.8), B('trineo', -56.6, 24, 2.4, 1, 1.2, 0.3), B('trineo', -60.6, 27.4, 2, 0.9, 1.2, -0.2), B('ahumadero', 27.4, 24.4, 1.8, 1.7, 3.1), B('carbon', 34.8, 15, 1.7, 1.3, 1.5), B('leña', 36.4, 24, 2.6, 1, 2), B('carbon', 24, 18.4, 1.2, 1, 1),
  B('barda', -12, 29.9, 9, 0.5, 1), B('barda', 20, 29.9, 9, 0.5, 1), B('barda', -35, 29.9, 7, 0.5, 1), B('barda', 38, 29.9, 4, 0.5, 1),
  /* la sala larga: el fuego en dos tramos, la silla tapada y las mesas */ B('fuego', -7.6, 3.4, 5.4, 0.8, 0.5), B('fuego', 7.6, 3.4, 5.4, 0.8, 0.5), B('silla', 0, -0.7, 1.1, 0.8, 2.8), B('mesa', -9.6, 0, 3.6, 0.5, 1.1), B('mesa', 9.6, 0, 3.6, 0.5, 1.1),
  B('yunque', 27.4, 6.2, 0.7, 0.5, 1.1), B('fuego', 24, 1.4, 1.4, 1, 1.2), B('telar', -42, 1, 3.4, 0.6, 3.2), B('trineo', -34.8, 2, 0.9, 1, 1.5, 1.57, 'trineo_viejo'),
  /* los corrales: siete perreras y el cerco */ B('perrera', 58, 21.4, 0.9, 0.8, 1.2), B('perrera', 61.4, 22.4, 0.9, 0.8, 1.2), B('perrera', 64.8, 21.4, 0.9, 0.8, 1.2), B('perrera', 67, 18, 0.8, 0.9, 1.2), B('perrera', 67.4, 14.4, 0.8, 0.9, 1.2), B('perrera', 66, 10.8, 0.8, 0.9, 1.2), B('perrera', 62.6, 9, 0.9, 0.8, 1.2), B('trineo', 58.4, 14.6, 2.3, 0.9, 1.1, 0.1, 'de_ocho'),
  B('barda', 55.2, 20.6, 0.5, 4.2, 1), B('barda', 55.2, 9.2, 0.5, 2.6, 1), B('barda', 62.4, 25.2, 6.8, 0.5, 1),
  /* lo alto: el muro del camposanto, las bardas que parten la explanada y el puesto del que mira el camino */ B('barda', -40.6, -11.4, 10, 0.5, 1.1), B('barda', -24, -17.4, 0.5, 5, 1.1), B('barda', -24, -30.6, 0.5, 3, 1.1), B('barda', 25, -11, 5.6, 0.5, 1.1), B('leña', 8.4, -14.2, 2, 0.9, 1.6), B('torre', 24.2, -41.6, 2.2, 1.9, 3.4),
  /* lo que se sumó al vestirla: la tina del temple y las de los tintes y el aceite, el barril de sal, el cortaviento de costillas y las varas del camino */ B('tina', 24.2, 5.6, 0.9, 0.4, 0.8), B('mueble', -46, 7.4, 0.6, 0.6, 0.8), B('mueble', -44.8, 7.8, 0.5, 0.5, 0.8), B('mueble', -38, 7.5, 0.6, 0.6, 0.8), B('mueble', 16.5, 41.8, 0.7, 0.7, 1.2), B('mueble', 24.9, 42.1, 0.6, 0.6, 1), B('mueble', 35.6, 38.4, 0.8, 0.7, 0.3), B('mueble', 14.5, 45.1, 0.4, 0.3, 0.8), B('mueble', -17.4, -14.6, 3.4, 0.6, 3.6, 0, 'costillar'),
  /* lo de los oficios (fortin_oficios.ts): el bloque de Halla, el caballete, el balde y la sal de Una, y el telar de un palo de Asa */
  ...(PRESTADOS4 ? [] : [B('mueble', ...deOficio('halla', -0.11, 0.85), 0.78, 0.7, 1.3, -0.217), B('mueble', ...deOficio('una', -0.12, 0.92), 0.3, 1.2, 1.4, 0.305), B('mueble', ...deOficio('una', 0.36, 0.4), 0.36, 0.36, 0.8), B('mueble', ...deOficio('una', -0.46, 0.14), 0.34, 0.3, 1.3), B('mueble', ...deOficio('asa', -0.515, 0.46), 0.22, 0.22, 4.4), B('mueble', ...deOficio('asa', 0.52, 0.36), 0.44, 0.4, 0.7)]),
  ...([[-3.6, -12.4], [3.9, -17.6], [-3.3, -22.6], [3.5, -27.4], [3.4, -37.6], [-3.4, -40.4]] as P2[]).map(([a, b]) => B('mueble', a, b, 0.3, 0.3, 3, 0, 'vara')), /* los dos pies del arco */ B('mueble', 2.7, -68.4, 0.4, 0.5, 7), B('mueble', 7.3, -68.4, 0.4, 0.5, 7),
];
/** El camposanto: filas dispares de piedras talladas del lado que no se ve. La última de la izquierda se abrió desde adentro. */
export const TUMBAS: P3[] = (() => { const L: P3[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = -51 + i * 4.5 + (j % 2) * 1.7 + grano(i * 2.1, j * 3.3) * 0.7, b = -34.4 + j * 5.6 + grano(j * 1.7, i * 2.9) * 0.6; if (a > -84 - b + 3 && !(i === 2 && j === 2) && a < -26) L.push([a, b, 1.5 + ((i * 7 + j * 5) % 4) * 0.28]); } return L; })();
export const ABIERTA = { a: -46.4, b: -18.2 };
const enBulto = (q: Bulto, a: number, b: number, m = 0) => { const c = Math.cos(q.giro ?? 0), s = Math.sin(q.giro ?? 0), x = a - q.a, y = b - q.b; return Math.abs(x * c + y * s) < q.an + m && Math.abs(y * c - x * s) < q.fo + m; };
/** ¿Hay algo puesto ahí? (casas, cosas, tumbas, bancos, rocas, el muro de hielo y la empalizada) */
export function puestoAhi(a: number, b: number): boolean {
  for (const c of CASAS) if (a > c.r[0] - 0.2 && a < c.r[2] + 0.2 && b > c.r[1] - 0.2 && b < c.r[3] && !adentro(c, a, b)) return true; for (const q of BULTOS) if (enBulto(q, a, b)) return true; for (const [x, y] of TUMBAS) if (Math.abs(a - x) < 0.8 && Math.abs(b - y) < 0.5) return true; if (Math.abs(a - ABIERTA.a) < 1.1 && Math.abs(b - ABIERTA.b) < 1.4) return true;
  for (const q of PUESTOS) if (Math.abs(a - q.a) < q.an / 2 && Math.abs(b - q.b) < (q.bajo ? 0.6 : 0.5)) return true; for (const q of ROCAS) if (enRoca(q, a, b)) return true; { const u = a - REDIL.a, v = b - REDIL.b, r = Math.hypot(u, v); if (Math.abs(r - REDIL.r) < 0.6 && Math.abs(Math.atan2(Math.sin(Math.atan2(v, u) - REDIL.boca), Math.cos(Math.atan2(v, u) - REDIL.boca))) > 0.42) return true; } if (Math.abs(a - PIEDRA_REY.a) < 1.4 && Math.abs(b - PIEDRA_REY.b) < 0.6) return true; return Math.abs(b - EMPALIZADA.b) < 0.9 && Math.abs(a) > EMPALIZADA.puerta && Math.abs(a) < 34;
}
/** De cada celda: su altura, si se camina y de qué es. Al pie de un canto de más de tres cuartos no se pisa. */
export function celdas(): { alto: Float32Array; pisa: Uint8Array; mat: Uint8Array } {
  const alto = new Float32Array(W * H), pisa = new Uint8Array(W * H), mat = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x, [a, b] = pant(x + 0.5, y + 0.5), t = tablaEn(a, b), s = suelo(a, b), orilla = x < 3 || y < 3 || x > W - 4 || y > H - 4; alto[o] = t > -90 ? t : s.h; mat[o] = t > -90 ? M.pizarra : s.m; pisa[o] = !orilla && (t > -90 || s.pisa) && !puestoAhi(a, b) ? 1 : 0; }
  const pie: number[] = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; if (pisa[o]) for (const q of [o - 1, o + 1, o - W, o + W]) if (pisa[q] && alto[q] - alto[o] > 0.75) { pie.push(o); break; } } for (const o of pie) pisa[o] = 0; return { alto, pisa, mat };
}
/** El suelo del pueblo por encima del terreno: solo las tablas del puerto (terreno_plano.ts, `sobre`). */
export const sobre = (x: number, z: number) => tablaEn(...pant(x, z));

// ------------------------------------------------------------------ las puertas, lo que se abre, y por dónde anda cada uno
/** Las celdas que cierra cada cosa [a0, b0, a1, b1]. */
export const CIERRAN: Record<'porton' | 'norte' | 'escalera', R4> = { porton: [-7.2, 56.6, -0.8, 58.6], norte: [-3.3, -47.6, 3.3, -45.6], escalera: [-21.2, 4, -17.4, 7] };
export const celdasDe = (r: R4): number[] => { const L: number[] = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const [a, b] = pant(x + 0.5, y + 0.5); if (a > r[0] && a < r[2] && b > r[1] && b < r[3]) L.push(y * W + x); } return L; };
/** Lo que está puesto en un sitio y no es un bulto. */
export const SITIOS = { petirrojo: [-0.9, 60.4] as P2, cubierta: [-4, 82] as P2, bloque: [34.4, 71] as P2, hueco: [-16.4, 33.3] as P2, muñecos: [-63, 24.6] as P2, tumbaVigdis: [13.4, 7.4] as P2, piedra: [-14, 6.6] as P2, jarras: [23, 38.2] as P2, telar: [-42, 1] as P2, campana: [-34.8, 2] as P2, mirador: [20.6, -41.4] as P2, rey: [-38.6, -42.2] as P2, redil: [43.6, -14.6] as P2, palos: [-62.6, 3] as P2 };
/** El patio, y los que están ahí. */
export const PATIO = { viaje: [-6.4, 21.4] as P2, baul: [6.6, 14.8] as P2, centro: [0.6, 15.6] as P2, portal: [3.6, 22] as P2 };
/** Por dónde va cada uno a servir: los pasos hasta su puerta de abajo, y por dónde asoma atrás (una trampa en el borde del techo). */
export const SUBEN: Record<string, { baja: P2[]; trampa: P2 | null }> = { sigrun: { baja: [[-1.4, 5.8], [-2, 1]], trampa: [-7.8, -4.2] }, vigdis: { baja: [[-27, 9.8]], trampa: [-23.6, -4] }, hakon: { baja: [[31.4, 4.6], [31.6, 0]], trampa: [31, -4] }, halla: { baja: PRESTADOS4 ? [[-18.4, 45.5], [-29, 45.3], [-30, 44.7]] : [[-12.6, 44.95], [-18.4, 45.1], [-29, 45.3], [-30, 44.7]], trampa: [-26.2, 34.9] }, una: { baja: PRESTADOS4 ? [[10.2, 45.7], [8.6, 44.8]] : [[19.4, 46.3], [10.2, 45.9], [8.6, 44.8]], trampa: [12, 34.9] }, ketil: { baja: PRESTADOS4 ? [[19, 45.7], [8.8, 45.5], [8.6, 44.8]] : [[21.4, 46.2], [8.8, 45.7], [8.6, 44.8]], trampa: [12, 34.9] }, orm: { baja: [[61.7, 13.6], [60.2, 10], [59.6, 6.2]], trampa: [56.8, -4] }, kari: { baja: [[21, -38.2]], trampa: null } };
/** Las casas que tienen plato para el que trae noticias: dónde te lo ponen (en la puerta de abajo). */
export const MESAS: Record<string, P2> = { gemela: [-27.4, 45.2], guante: [11.6, 45.2], perro: [57, 7.2], familia: [44.6, 10.4], sigrid: [31, 10.2], siete: [-13.4, 11.2], eirik: [-24, 10.6], padre: [22.6, -38.6], ulfar: [44, -27] };
/** Hasta dónde se mete la nieve en el hielo del puerto. La orilla derecha, pintada en celdas que van en rombo, salía en picos parejos: de noche eran montañas. Ahora va y viene, y nunca sube por la cuesta. Solo cambia la pintura. */
const ORILLA4 = (a: number) => 66 + 1.5 * Math.sin(a * 0.42 + 1) + 1.1 * Math.sin(a * 1.07) + 0.5 * Math.sin(a * 2.3 + 2);
export function suelo(a: number, b: number): { h: number; pisa: boolean; m: number } { const s = sueloLlano(a, b); return s.m === M.hielo && s.h < 0.6 && b > 60 && b < ORILLA4(a) && !(globalThis as any).__bordesSierra ? { ...s, m: M.nieve } : s; }
