// La forma del Muelle de Kesh en números: el río, lo que se pisa y a qué altura. La usan el plano (mapas/a3_muelle.ts), que saca de acá las celdas, y su guion (guion_muelle.ts), que levanta la obra y mueve el agua.
// Todo se mide como se ve en pantalla, desde el centro de la plaza: `a` celdas hacia la derecha y `b` celdas hacia abajo (el río corre por `a`, de derecha a izquierda). `cel` lo pasa a celdas del mapa y `pant` lo devuelve.
export type P2 = [number, number]; export type P3 = [number, number, number];
export const W = 170, H = 160, CX = 86, CY = 80, S2 = Math.SQRT1_2;
export const cel = (a: number, b: number): P2 => [CX + (a + b) * S2, CY + (b - a) * S2], pant = (x: number, y: number): P2 => [(x - CX - (y - CY)) * S2, (x - CX + y - CY) * S2];
const lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ el agua
/** Los tres niveles del río. Lo que tiene hasta `MOJA` de agua encima se pisa. */
export const NIVEL = { alto: 0.45, medio: -1.5, bajo: -3.4 } as const, MOJA = 0.5; export type Nivel = keyof typeof NIVEL;
/** Lo que flota baja con el agua hasta que toca el barro: cuánto baja, como mucho. */
const FONDO = { balsa: 2.4, barco: 1.2 }; export type Flota = keyof typeof FONDO;
export const flota = (q: Flota, y: number) => lim(-FONDO[q], 0.1, y - NIVEL.alto);

// ------------------------------------------------------------------ lo que se pisa por encima del río: tablas, cubiertas, sogas
/** Una tira por una línea de puntos [a, b, altura con el agua alta]. `f`: por punto, con qué sube y baja (nada: está clavado). `r`: un disco. */
export interface Tira { id: string; L: P3[]; an: number; que: 'tabla' | 'plaza' | 'barco' | 'balsa' | 'plancha' | 'soga' | 'rampa' | 'tierra'; f?: (Flota | 0)[]; r?: number; cae?: number }
/** En orden: donde dos se tocan manda la primera. */
export const TABLAS: Tira[] = [
  { id: 'plaza', que: 'plaza', L: [[0, 0, 1.6]], an: 0, r: 10.5 },
  { id: 'escala', que: 'barco', L: [[-68, 0.8, 2.2], [-74, 0.8, 4.4]], an: 3, f: ['barco', 'barco'] },
  { id: 'castillo', que: 'barco', L: [[-74, 4, 4.4], [-83, 4, 4.4]], an: 9.4, f: ['barco', 'barco'] },
  { id: 'cubierta', que: 'barco', L: [[-57.5, 4, 2.2], [-74, 4, 2.2]], an: 10, f: ['barco', 'barco'] },
  { id: 'planchada', que: 'plancha', L: [[-51, 4, 1.5], [-57.6, 4, 2.2]], an: 3.6, f: [0, 'barco'] },
  { id: 'muelle', que: 'tabla', L: [[-9.6, 0, 1.6], [-17, 2.6, 1.3], [-21, 4, 0], [-32, -1, 0], [-41, 4.2, 0], [-45, 4.6, 1.3], [-52, 4, 1.5]], an: 8 },
  { id: 'escalera_bajos', que: 'rampa', L: [[-23.4, -0.4, 0], [-25.8, -7.2, -1.25]], an: 3.8 },
  { id: 'escalera_sur', que: 'rampa', L: [[-36, 4.6, 0], [-37.6, 11.4, -3]], an: 3.8 },
  { id: 'pasarela_alta', que: 'tabla', L: [[0, -10, 1.6], [0, -17, 2.4]], an: 5 },
  { id: 'pasarela_baja', que: 'tabla', L: [[-3, 10, 1.6], [-4, 18, 1.2]], an: 5 },
  { id: 'canoas', que: 'rampa', L: [[8, 6, 1.6], [13.5, 9, 0.9], [21.4, 11.6, -3]], an: 3.8 },
  { id: 'plancha_oeste', que: 'plancha', L: [[9.8, -3, 1.6], [17.2, -5, 0.95]], an: 4.2, f: [0, 'balsa'] },
  { id: 'balsa', que: 'balsa', L: [[17, -5.4, 0.95], [31, -8.6, 0.95]], an: 11, f: ['balsa', 'balsa'] },
  { id: 'plancha_este', que: 'plancha', L: [[38.6, -10, 1.2], [30.8, -8.6, 0.95]], an: 4.2, f: [0, 'balsa'] },
  { id: 'muelle_selva', que: 'tabla', L: [[38.4, -10, 1.2], [46, -8.4, 1.2], [55, -11.4, 1.6]], an: 6 },
  { id: 'canoas_selva', que: 'rampa', L: [[48.4, -8.6, 1.2], [50, -3.4, 0.9], [51.4, 4.2, -2.9]], an: 3.8 },
  { id: 'subida_selva', que: 'tabla', L: [[54.8, -11.4, 1.6], [62, -13.4, 2.6], [76, -13.4, 3.9]], an: 6 },
  { id: 'sogas_rio', que: 'soga', L: [[-53.4, -18, 5.5], [-78, 0, 4.4]], an: 2.8, f: [0, 'barco'], cae: 1.3 },
  { id: 'sogas_raiz', que: 'soga', L: [[-48, -23.6, 5.5], [-29.6, -36, 6.5]], an: 2.8, cae: 1 },
];
/** El punto de una tira más cercano: a qué distancia, por dónde va y (en las puntas) si se pasó. */
function cerca(L: P3[], a: number, b: number): { d: number; k: number; t: number; fuera: boolean } { let me = { d: 1e9, k: 0, t: 0, fuera: false }; for (let k = 0; k + 1 < L.length; k++) { const p = L[k], q = L[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), t0 = ((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy), t = lim(0, 1, t0), d = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (d < me.d) me = { d, k, t, fuera: (k === 0 && t0 * l < -0.8) || (k === L.length - 2 && (t0 - 1) * l > 0.8) }; } return me; }
/** Por dónde va una tira en (a, b): entre qué dos puntos y cuánto, o nada si no la toca. */
export function enTira(q: Tira, a: number, b: number): { k: number; t: number } | null { if (q.r) return Math.hypot(a - q.L[0][0], b - q.L[0][1]) <= q.r ? { k: 0, t: 0 } : null; const c = cerca(q.L, a, b); return c.fuera || c.d > q.an / 2 ? null : c; }
/** La altura de una tira ahí, con el agua en `y`. */
export function altoTira(q: Tira, e: { k: number; t: number }, y: number): number { const h = (i: number) => q.L[i][2] + (q.f?.[i] ? flota(q.f[i] as Flota, y) : 0); if (q.r) return h(0); return mz(h(e.k), h(e.k + 1), e.t) - (q.cae ? q.cae * 4 * e.t * (1 - e.t) : 0); }
export function tablaEn(a: number, b: number): { q: Tira; e: { k: number; t: number } } | null { for (const q of TABLAS) { const e = enTira(q, a, b); if (e) return { q, e }; } return null; }

// ------------------------------------------------------------------ el piso: las orillas, la ceiba y el lecho
/** La ceiba: su centro, el tronco, la subida que lo rodea y lo alto (radios y rumbos en grados: 0 a la derecha, 90 hacia abajo). */
export const CEIBA = { a: -11, b: -39, tronco: 5.6, subida: [14, 18] as P2, alta: [7.4, 11.2] as P2 }, ISLOTE = { a: 35, b: 8, r: 6.5 };
/** Lo que se pisa sobre la tierra con su propia pendiente. */
const SENDAS: Tira[] = [
  { id: 'a_la_ceiba', que: 'tierra', L: [[3, -25.5, 2.4], [1.2, -29, 3]], an: 5 }, { id: 'raiz', que: 'tierra', L: [[-28.4, -11.6, -1.25], [-29.8, -21, 2], [-27.2, -30.6, 6.5]], an: 4.2 },
  { id: 'playa_este', que: 'tierra', L: [[18.6, 21, 1.2], [23.4, 18.2, -1.2], [25.2, 14.2, -3]], an: 5.4 }, { id: 'playa_oeste', que: 'tierra', L: [[-17, 22, 1.2], [-26, 17, -1.6], [-28.6, 12, -3]], an: 5 },
];
/** Lo que asoma con el agua media: bancos de barro [a, b, radio]. */
const BANCOS: P3[] = [[-26, -8.8, 2.8], [-31.6, -10.6, 3], [-28.4, -10.8, 2.8], [-23.6, -10.2, 2.8], [-19.6, -9.8, 4], [-36.6, -11.4, 2.6], [-40.6, -9.2, 3.4], [-20, 10.4, 2.6], [-47, 11, 2.4], [20.6, -0.6, 2], [47, 9, 2.6]];
/** El hilo hondo que nunca se seca, y dónde se vadea. */
const HILO: P2[] = [[72, 9], [58, 13], [44, 15], [30, 16.6], [14, 14.6], [0, 14], [-14, 14], [-32, 14.4], [-46, 12], [-58, 9]];
/** El medio del río y su ancho a cada lado. */
export const medio = (a: number) => 3 * Math.sin(a / 20) + Math.max(0, a - 42) * 0.45; const ANCHO = 15.4;
const onda = (a: number, b: number) => Math.sin(a * 0.7 + b * 0.31) * 0.5 + Math.sin(b * 0.9 - a * 0.23) * 0.5;
/** El lecho del río. */
export function lecho(a: number, b: number): { h: number; vado: boolean } {
  let h = -3 + onda(a, b) * 0.16; for (const [x, z, r] of BANCOS) h = Math.max(h, mz(-3.2, -1.22, 1 - ss(r - 0.4, r + 2.6, Math.hypot(a - x, b - z)))); const d = cerca(HILO.map((q) => [q[0], q[1], 0]), a, b).d, vado = Math.abs(a - 24.6) < 3.4 || Math.abs(a + 28) < 3.4; if (!vado) h = mz(-4.7, h, ss(1.1, 2.6, d));
  h = mz(-5, h, ss(0.9, 1.2, Math.hypot((a + 70) / 19, (b - 4) / 8.6))); /* (la poza donde quedó el barco) */ if (a > 4 && a < 17 && b < -4) h = Math.min(h, -4.4); /* (la poza de la balsa) */
  return { h, vado };
}
/** El piso de tierra en (a, b): su altura, si se camina y de qué es (0 barro, 1 tierra, 2 pisada). */
export function suelo(a: number, b: number): { h: number; pisa: boolean; m: number } {
  for (const q of SENDAS) { const e = enTira(q, a, b); if (e) { const h = altoTira(q, e, 0); return { h, pisa: true, m: h < -0.4 ? 0 : 2 }; } }
  const dx = a - CEIBA.a, dz = b - CEIBA.b, r = Math.hypot(dx, dz); let g = (Math.atan2(dz, dx) * 180) / Math.PI; if (g < -90) g += 360;
  if (r < 21) { // la subida, el descanso de la izquierda, la vuelta de adentro y lo alto
    if (g > 150 && g < 180 && r > 7 && r < 20) return { h: 6.5, pisa: true, m: 2 }; if (g >= 40 && g <= 150 && r >= 14 && r <= 18) return { h: mz(3, 6.5, (g - 40) / 110), pisa: true, m: 2 };
    if (g >= 88 && g <= 150 && r >= 7.4 && r <= 11.2) return { h: mz(10, 6.5, (g - 88) / 62), pisa: true, m: 2 }; if (g > 22 && g < 88 && r >= 5.8 && r <= 13) return { h: 10, pisa: true, m: 2 };
    if (r < 14) return { h: g > 88 && g < 150 ? mz(10, 6.5, (g - 88) / 62) - ss(11, 14, r) * 2.2 : g > -10 && g < 95 ? mz(10, 3.4, ss(12.4, 14, r)) : 6.5, pisa: false, m: 1 };
  }
  const me = medio(a), arriba = b < me - ANCHO, abajo = b > me + ANCHO; if (Math.hypot(a + 51.5, b + 21) < 5) return { h: 5.5, pisa: true, m: 2 }; /* el peñón */
  if (a > -23.6 && a < 25 && b > -28 && b < me - ANCHO - 0.1) return { h: 2.4, pisa: true, m: b > -21.5 ? 2 : 1 }; if (a > -20 && a < 22 && b > me + ANCHO + 0.3 && b < 28.5) return { h: 1.2, pisa: true, m: b > 22 ? 2 : 1 };
  if (arriba) { const f = me - ANCHO - b, pe = Math.hypot(a + 51.5, b + 21); return { h: Math.max(a > -26 && a < 27 ? 2.4 + Math.max(0, f - 12) * 0.22 : 0.9 + f * 0.12, pe < 12 ? mz(5.4, 0.9, ss(4.6, 9, pe)) : -9), pisa: false, m: 1 }; } if (abajo) return { h: 1.2, pisa: false, m: 1 };
  const L = lecho(a, b), oril = Math.min(b - (me - ANCHO), me + ANCHO - b), i = Math.hypot(a - ISLOTE.a, b - ISLOTE.b); let h = L.h; if (oril < 2.6) h = mz(-0.9, h, ss(0, 2.6, oril)); if (i < 16) { const c = 1.4 - Math.max(0, i - ISLOTE.r) * 0.56; if (c > h) return { h: c, pisa: true, m: c > 1 ? 1 : 0 }; }
  return { h, pisa: a > -52 && a < 57 && h > -4 && oril > 1.4, m: 0 };
}
/** La altura de lo que se pisa (o de lo que se ve) en una celda del mapa, con el agua en `y`. */
export function altoEn(x: number, z: number, y: number): number { const [a, b] = pant(x, z), t = tablaEn(a, b); return t ? altoTira(t.q, t.e, y) : suelo(a, b).h; }

// ------------------------------------------------------------------ los bultos: lo que está puesto y no se atraviesa [a, b, medio ancho, medio largo]
export const TAMBOR = { a: 0, b: 0, r: 2.7 }, MASTIL: P2 = [-64.5, 4], CASA_TLALLI = { a: 17, b: -23, an: 8, l: 5 }, CASA_IXEL = { a: CEIBA.a + 6.6, b: CEIBA.b + 6.4, an: 5, l: 3.6 }, FRAGUA = { a: 24.5, b: -10.2, an: 5.4, l: 2.4 };
/** El banco de dos que salió en la red, puesto donde da el fuego de la olla (sentarse3d.ts). Mira a la izquierda. */ export const BANCO_OLLA = { a: 16.25, b: 22.1, an: 2.6 };
export const BULTOS: [number, number, number, number][] = [[BANCO_OLLA.a, BANCO_OLLA.b, 0.5, 1.3],
  [MASTIL[0], MASTIL[1], 0.8, 0.8], [CASA_TLALLI.a, CASA_TLALLI.b, CASA_TLALLI.an / 2, CASA_TLALLI.l / 2], [CASA_IXEL.a, CASA_IXEL.b, CASA_IXEL.an / 2, CASA_IXEL.l / 2], [FRAGUA.a, FRAGUA.b, FRAGUA.an / 2, FRAGUA.l / 2], [27.6, -5, 1, 0.8],
  [-13.6, 19.4, 4, 2.2], [7.5, 20, 3.6, 2.2], /* las casas de la orilla baja, sobre el agua: no tapan el camino */ [-13.2, -1.9, 1.6, 0.9], [-39.4, 0.4, 1.6, 0.9], [-47.6, 1.9, 1.8, 0.9], /* los puestos, contra la baranda de arriba */ [8.4, -20, 3, 1], [4.6, -23.4, 1.4, 2], /* el jardín */ [-80, 6.4, 1.6, 1.2],
];
/** El pueblo de antes, donde se ve cuando el río baja (lo que queda a menos de 6 celdas de la orilla de uno lo tapa la orilla): las casas [a, b, cuánto se inclina su fila] y los escalones de piedra que bajan a la poza. */
export const CASAS_HONDAS: P3[] = [[-54, -7, 0.05], [58.8, 1.4, -0.06], [54.2, 9.2, -0.08]], ESCALONES = { a: 10, an: 7 };
/** Lo que no se atraviesa y solo se encuentra con el agua baja. */
const HONDOS: [number, number, number, number][] = [...CASAS_HONDAS.map(([a, b]) => [a, b, 2.8, 1.7] as [number, number, number, number]), [ESCALONES.a, -12.6, ESCALONES.an / 2 + 0.2, 1.7]];
export const bulto = (a: number, b: number) => Math.hypot(a, b) < TAMBOR.r || [...BULTOS, ...HONDOS].some((q) => Math.abs(a - q[0]) < q[2] && Math.abs(b - q[1]) < q[3]);
/** Los faroles: [a, b]. Los últimos, los de la selva, cada vez más separados. */
export const FAROLES: P2[] = [[-59, 7.6], [-49, 7.4], [-41, 7.2], [-31.4, 2.4], [-19, 7], [-11.8, -3], [8.6, 4.6], [-8.4, 5], [2.4, -17.6], [-22, -17], [-49.4, -24.4], [-24, -33.4], [-3, -27.4], [-18, 23.4], [18.6, 23], [38.6, -7.4], [35, 3.4], [49.4, -11.4], [57, -9.2], [67.6, -10.6]];
/** Las canoas: de dónde sale, hacia dónde va. `muelle`: esa punta es una rampa de tablas; si no, la orilla del islote. */
export const CANOAS: { id: string; de: P2; a: P2; baja: P2; sube: P2 }[] = [{ id: 'canoa_plaza', de: [15.6, 7.4], a: [ISLOTE.a, ISLOTE.b], baja: [29.8, 8], sube: [12.6, 8.4] }, { id: 'canoa_selva', de: [47.6, -1.6], a: [ISLOTE.a, ISLOTE.b], baja: [39.4, 5], sube: [49.8, -4.4] }];
