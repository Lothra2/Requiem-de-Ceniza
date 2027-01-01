// La forma de la Selva de Yhuantl en números: los claros, las sendas, el río con sus vados, las pasarelas de ellos en las copas, los tambores, los postes, las trampas y dónde va cada árbol. La usan el plano (mapas/a3_selva.ts) y su guion
// (guion_selva.ts). Se mide como se ve en pantalla, desde el medio del mapa: `a` celdas hacia la derecha y `b` hacia abajo. Mover algo es tocar acá y volver a correr selva_plano.mjs y selva_bot.cjs.
export type P2 = [number, number]; export type P3 = [number, number, number];
export const W = 275, H = 275, CX = 137, CY = 137, S2 = Math.SQRT1_2;
export const cel = (a: number, b: number): P2 => [CX + (a + b) * S2, CY + (b - a) * S2], pant = (x: number, y: number): P2 => [(x - CX - (y - CY)) * S2, (x - CX + y - CY) * S2];
export const lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ lo que se pisa en el suelo
/** Un claro: centro, radio, altura y con qué está pisado (0 hojas que suenan, 1 raíz y loma, 2 tierra pisada, 3 barro). `s`: cuánto más ancho que alto. */
export interface Claro { id: string; a: number; b: number; r: number; h: number; m: number; s?: number }
export const CLAROS: Claro[] = [
  // antes del río
  { id: 'puerta', a: -152, b: 0, r: 8, h: 0, m: 2 }, { id: 'postes', a: -117, b: -4, r: 13, h: 0.6, m: 2, s: 1.15 }, { id: 'vigia', a: -92, b: -48, r: 11, h: 5, m: 1, s: 1.2 }, { id: 'colgados', a: -104, b: 42, r: 13, h: 0.2, m: 0, s: 1.1 },
  { id: 'playa', a: -84, b: 68, r: 10, h: 0, m: 3, s: 1.25 }, { id: 'faroles', a: -136, b: 32, r: 8, h: 0.5, m: 0 }, { id: 'hamacas', a: -66, b: -98, r: 11, h: 2.2, m: 0, s: 1.2 },
  // del otro lado
  { id: 'ceiba', a: 20, b: 3, r: 31, h: 0.4, m: 0, s: 1.22 }, { id: 'troncos', a: -4, b: -60, r: 13.5, h: 1.4, m: 1, s: 1.2 }, { id: 'garganta', a: 22, b: -122, r: 14.5, h: 0.4, m: 3, s: 1.2 }, { id: 'idolo', a: 66, b: -52, r: 15.5, h: 2.2, m: 1, s: 1.15 },
  { id: 'campamento', a: 86, b: 42, r: 20, h: 0.8, m: 2, s: 1.2 }, { id: 'foso', a: -14, b: 56, r: 14.5, h: 0.1, m: 0, s: 1.2 }, { id: 'hilos', a: 46, b: 100, r: 14, h: 0.3, m: 0, s: 1.2 }, { id: 'guarida', a: 134, b: 22, r: 13, h: 1, m: 3, s: 1.1 },
  { id: 'gran_tambor', a: 120, b: -26, r: 17.5, h: 1.6, m: 2, s: 1.1 }, { id: 'flor', a: 48, b: -92, r: 9, h: 3, m: 1 }, { id: 'remanso', a: -44, b: 92, r: 9, h: 0, m: 3, s: 1.2 }, { id: 'bambu', a: 2, b: 112, r: 11, h: 0.1, m: 0, s: 1.3 }, { id: 'espejo', a: 88, b: -84, r: 9, h: 2.8, m: 1, s: 1.1 }, { id: 'pantano', a: 161, b: -14, r: 6, h: 0.8, m: 2 },
];
/** Una senda por puntos [a, b, altura], su ancho y de qué es. */
export interface Senda { id: string; L: P3[]; an: number; m: number }
export const SENDAS: Senda[] = [
  { id: 'entrada', L: [[-176, 0, 0], [-152, 0, 0], [-134, -5, 0.3], [-117, -4, 0.6]], an: 7, m: 2 }, { id: 'a_faroles', L: [[-152, 2, 0], [-146, 20, 0.3], [-136, 32, 0.5], [-120, 40, 0.3], [-104, 42, 0.2]], an: 5.4, m: 0 },
  { id: 'a_vigia', L: [[-119, -8, 0.6], [-127, -26, 2], [-112, -42, 3.8], [-92, -48, 5]], an: 6, m: 1 }, { id: 'atajo_vigia', L: [[-96, -38, 4.4], [-88, -24, 2.2], [-82, -6, 0.4], [-78, 6, 0]], an: 5, m: 0 },
  { id: 'a_colgados', L: [[-117, 4, 0.6], [-110, 22, 0.3], [-104, 42, 0.2]], an: 7.6, m: 0 }, { id: 'a_playa', L: [[-100, 48, 0.2], [-84, 68, 0]], an: 6.4, m: 0 }, { id: 'ribera', L: [[-80, 62, 0], [-80, 42, 0.1], [-77, 24, 0.1], [-78, 8, 0]], an: 6.6, m: 3 },
  { id: 'vado_ancho', L: [[-108, -2, 0.6], [-90, 4, 0.3], [-76, 8, -0.1], [-65, 9, -0.9], [-55, 9, -1.12], [-45, 8, -0.9], [-34, 6, 0], [-10, 2, 0.4]], an: 9, m: 2 },
  { id: 'a_vado_arriba', L: [[-84, -54, 5], [-70, -62, 2.4], [-58, -65, 0], [-49, -64, -0.9], [-41, -63, -1.12], [-33, -62, -0.9], [-22, -60, 0.4], [-4, -60, 1.4]], an: 7, m: 1 }, { id: 'a_hamacas', L: [[-66, -64, 1.6], [-70, -80, 2], [-66, -98, 2.2]], an: 5.4, m: 0 },
  { id: 'a_ribera', L: [[-104, 42, 0.2], [-90, 38, 0.1], [-79, 36, 0.1]], an: 5.6, m: 0 }, { id: 'a_remanso', L: [[-44, 92, 0], [-32, 76, 0.1], [-14, 56, 0.1]], an: 6, m: 0 },
  { id: 'a_troncos', L: [[6, -18, 0.5], [0, -36, 1], [-4, -60, 1.4]], an: 6.4, m: 0 }, { id: 'cuesta', L: [[-2, -64, 1.4], [4, -82, 4], [11, -96, 3.4], [17, -109, 1], [22, -122, 0.4]], an: 8, m: 1 }, { id: 'detras', L: [[16, -128, 0.4], [8, -140, 0.6], [-4, -147, 0.8]], an: 4.6, m: 3 },
  { id: 'a_idolo', L: [[40, -14, 0.4], [50, -32, 1.3], [66, -52, 2.2]], an: 7, m: 2 }, { id: 'loma', L: [[6, -62, 1.4], [24, -66, 2], [44, -62, 2.4], [66, -54, 2.2]], an: 6, m: 1 }, { id: 'a_flor', L: [[40, -63, 2.4], [42, -78, 2.8], [48, -92, 3]], an: 5, m: 1 },
  { id: 'a_campo', L: [[42, 12, 0.4], [60, 28, 0.5], [86, 42, 0.8]], an: 7, m: 2 }, { id: 'a_foso', L: [[2, 20, 0.4], [-4, 38, 0.2], [-14, 56, 0.1]], an: 6.4, m: 0 }, { id: 'foso_hilos', L: [[-10, 60, 0.1], [14, 76, 0.2], [46, 100, 0.3]], an: 6, m: 0 },
  { id: 'campo_hilos', L: [[86, 52, 0.8], [86, 72, 0.6], [72, 92, 0.3], [46, 100, 0.3]], an: 6, m: 0 }, { id: 'a_tambor', L: [[74, -52, 2.2], [92, -46, 2.3], [106, -34, 1.8], [120, -26, 1.6]], an: 7.4, m: 2 }, { id: 'campo_tambor', L: [[92, 32, 0.8], [104, 10, 1.1], [112, -10, 1.4], [120, -26, 1.6]], an: 6.4, m: 2 },
  { id: 'a_guarida', L: [[100, 40, 0.8], [118, 30, 0.9], [134, 22, 1]], an: 6, m: 3 }, { id: 'guarida_tambor', L: [[134, 18, 1], [132, 0, 1.3], [124, -18, 1.6]], an: 5.4, m: 0 }, { id: 'salida', L: [[126, -24, 1.6], [142, -19, 1.2], [161, -14, 0.8], [176, -10, 0.8]], an: 6.4, m: 2 },
  { id: 'sur_1', L: [[-40, 94, 0], [-22, 108, 0.1], [2, 112, 0.1]], an: 6, m: 3 }, { id: 'sur_2', L: [[2, 112, 0.1], [22, 108, 0.2], [46, 100, 0.3]], an: 6, m: 0 }, { id: 'alto_1', L: [[50, -92, 3], [70, -94, 3], [88, -84, 2.8]], an: 5.6, m: 1 }, { id: 'alto_2', L: [[88, -84, 2.8], [80, -68, 2.5], [68, -54, 2.2]], an: 5.6, m: 1 },
  { id: 'boca_inundadas', L: [[24, -124, 0.4], [31, -139, 0.2]], an: 7, m: 3 }, { id: 'boca_nido', L: [[46, 100, 0.3], [54, 86, 0.2], [56, 80, 0.1]], an: 7.6, m: 0 }, { id: 'vuelta', L: [[46, 6, 0.4], [62, -6, 0.9], [84, -12, 1.3], [108, -22, 1.6]], an: 5.4, m: 0 },
];

// ------------------------------------------------------------------ el río: del salto de agua, arriba, a la ribera de abajo, donde sigue hacia el Muelle
export const AGUA = -0.7, MOJA = 0.5, HONDO = -2.9;
export const RIO_L: P3[] = [[-8, -124, 8], [-20, -102, 6.2], [-34, -82, 6.4], [-41, -62, 7.4], [-47, -40, 7.6], [-55, -14, 8.4], [-55, 10, 10.4], [-50, 34, 8], [-55, 58, 7.6], [-66, 86, 8.4], [-82, 106, 9], [-104, 122, 10]], SALTO = { a: -9, b: -137, an: 9, alto: 9 };
/** Dónde se cruza a pie: por ahí mandan la cacería cuando suena «al río». */
export const VADOS: P2[] = [[-55, 9], [-41, -63]];

// ------------------------------------------------------------------ las pasarelas de ellos, en las copas bajas
/** Una tira por puntos [a, b, altura]. `r`: una plataforma redonda. `que`: tablas, soga, rampa (por donde se sube), o el tronco que cae y hace de puente. */
export interface Tira { id: string; L: P3[]; an: number; que: 'tabla' | 'soga' | 'rampa' | 'nido' | 'puente'; r?: number; cae?: number }
export const TABLAS: Tira[] = [
  { id: 'n_vigia', que: 'nido', L: [[-74, -38, 8]], an: 0, r: 4.6 }, { id: 'n_rio', que: 'nido', L: [[-30, -30, 8.4]], an: 0, r: 4.4 }, { id: 'n_ceiba', que: 'nido', L: [[20, -18, 9]], an: 0, r: 5.4 }, { id: 'n_claro', que: 'nido', L: [[58, 4, 8.2]], an: 0, r: 4.4 }, { id: 'n_campo', que: 'nido', L: [[72, 18, 7.4]], an: 0, r: 4 }, { id: 'n_alto', que: 'nido', L: [[32, -42, 9]], an: 0, r: 4.2 },
  { id: 'sube_vigia', que: 'rampa', L: [[-87, -44, 5], [-76, -38.8, 8]], an: 3.8 }, { id: 'sube_campo', que: 'rampa', L: [[80, 32, 0.8], [76.6, 25, 4.2], [73, 19.6, 7.4]], an: 3.8 }, { id: 'sube_raiz', que: 'rampa', L: [[5, -6, 0.5], [6, -14, 4.6], [14.6, -18, 9]], an: 3.8 },
  { id: 'c_rio', que: 'soga', L: [[-71, -37.4, 8], [-33, -30.6, 8.4]], an: 3, cae: 1.5 }, { id: 'c_senda', que: 'soga', L: [[-27, -29, 8.4], [16, -19.6, 9]], an: 3, cae: 1.1 }, { id: 'c_claro', que: 'soga', L: [[24, -16, 9], [55, 2.4, 8.2]], an: 3, cae: 1.3 }, { id: 'c_campo', que: 'tabla', L: [[60.4, 6.6, 8.2], [70, 15.8, 7.4]], an: 3 }, { id: 'c_alto', que: 'soga', L: [[21.4, -22, 9], [30.8, -39, 9]], an: 3, cae: 0.7 },
  { id: 'puente', que: 'puente', L: [[-38, 40, 0.3], [-77, 36, 0.3]], an: 3.4 }, { id: 'escala', que: 'puente', L: [[31.6, -45, 9], [29, -62.4, 2.2]], an: 2.8 },
];
/** El atajo de la ribera: el tronco seco que se empuja desde el lado de la ceiba. */
export const PUENTE = { empuja: [-36, 40] as P2, /** la escala de sogas: se suelta desde arriba */ escala: [32, -43] as P2, senda: [[-16, 48, 0.1], [-27, 42, 0.2], [-37, 40, 0.3]] as P3[] };
for (const q of SENDAS) q.an += 0.7;
SENDAS.push({ id: 'a_puente', L: PUENTE.senda, an: 5.4, m: 0 });

function cerca(L: P3[], a: number, b: number): { d: number; k: number; t: number; fuera: boolean } { let me = { d: 1e9, k: 0, t: 0, fuera: false }; for (let k = 0; k + 1 < L.length; k++) { const p = L[k], q = L[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), t0 = ((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy), t = lim(0, 1, t0), d = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (d < me.d) me = { d, k, t, fuera: (k === 0 && t0 * l < -0.6) || (k === L.length - 2 && (t0 - 1) * l > 0.6) }; } return me; }
/** La tabla que pasa por (a, b) y a qué altura, o nada. */
export function tablaEn(a: number, b: number): { q: Tira; h: number } | null { for (const q of TABLAS) { if (q.r) { if (Math.hypot(a - q.L[0][0], b - q.L[0][1]) <= q.r) return { q, h: q.L[0][2] }; continue; } const c = cerca(q.L, a, b); if (c.fuera || c.d > q.an / 2) continue; return { q, h: mz(q.L[c.k][2], q.L[c.k + 1][2], c.t) - (q.cae ? q.cae * 4 * c.t * (1 - c.t) : 0) }; } return null; }

// ------------------------------------------------------------------ el piso
const onda = (a: number, b: number) => Math.sin(a * 0.43 + b * 0.19) * 0.6 + Math.sin(b * 0.61 - a * 0.27) * 0.45 + Math.sin(a * 1.1 + b * 0.9) * 0.25;
/** La vieja del tronco. */ export const ABUELA: P2 = [30.6, -2.4];
/** Lo que tapa: el tronco de la ceiba, las chozas, el ídolo, el gran tambor... [a, b, medio ancho, medio alto] */
export const CEIBA = { a: 20, b: -9, r: 7 }, GRAN = { a: 120, b: -31, r: 3.4 }, IDOLO = { a: 66, b: -58, r: 3 };
export const CHOZAS: [number, number, number, number][] = [[93, 27.6, 3.6, 2.2], [103.4, 37, 2.6, 2.4], [69.6, 38, 2.4, 2.4]], RESTOS: [number, number, number, number][] = [[88, 48, 2.4, 0.7], [72, 47, 0.9, 2], [-92, 66, 1, 3]];
/** La reja de raíces que cierra la salida al Manglar: la abre el gran tambor. */
export const REJA = { a: 141, b: -19.4, an: 8 };
export const bulto = (a: number, b: number) => Math.hypot(a - CEIBA.a, b - CEIBA.b) < CEIBA.r || Math.hypot(a - GRAN.a, b - GRAN.b) < GRAN.r || Math.hypot(a - IDOLO.a, b - IDOLO.b) < IDOLO.r || TAMBORES.some((q) => Math.abs(a - q.a) < 2.5 && Math.abs(b - q.b) < 0.9) || POSTES.some((q) => Math.hypot(a - q.a, b - q.b) < 0.75) || CHOZAS.concat(RESTOS).some((q) => Math.abs(a - q[0]) < q[2] && Math.abs(b - q[1]) < q[3]);
/** El piso de tierra en (a, b): su altura, si se camina, de qué es, y cuánto falta para lo que se camina (`d`, negativo adentro). */
export function suelo(a: number, b: number): { h: number; pisa: boolean; m: number; d: number; rio: number } {
  let sw = 0, sh = 0, d = 1e9, m = 0, dm = 1e9; const n = onda(a, b); const mete = (e: number, h: number, mt: number) => { const q = e < 0 ? 0.6 : 0.6 + e, w = 1 / (q * q * q * q); sw += w; sh += w * h; if (e < d) d = e; const k = e - (mt === 2 ? 1.2 : 0); if (k < dm) { dm = k; m = mt; } };
  for (const c of CLAROS) { const dx = (a - c.a) / (c.s ?? 1), dy = b - c.b, r = Math.hypot(dx, dy); mete(r - c.r - n * 1.1, c.h, c.m); } for (const s of SENDAS) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of s.L) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (a < x0 - 40 || a > x1 + 40 || b < y0 - 40 || b > y1 + 40) continue; const c = cerca(s.L, a, b); mete(c.d - s.an / 2 - n * 0.55, mz(s.L[c.k][2], s.L[c.k + 1][2], c.t), s.m); }
  const g = sh / sw, c = cerca(RIO_L, a, b), an = mz(RIO_L[c.k][2], RIO_L[c.k + 1][2], c.t) + n * 0.5, r = c.d - an; let h = g;
  // el río come la tierra salvo donde una senda lo vadea; la orilla baja de a poco
  if (r < 5) { const f = ss(0, 5, r), fondo = mz(AGUA - 0.25, HONDO + n * 0.14, ss(0, 4.4, -r)), lib = ss(0.2, 2, d); h = mz(h, r < 0 ? fondo : mz(AGUA - 0.25, Math.max(g, 0.1), f), lib); }
  return { h, pisa: d < 0, m: h < AGUA + 0.35 ? 3 : m, d, rio: r };
}
/** Lo que sube el monte donde no se camina: del lado de la cámara queda bajo para no tapar. */
export function monte(a: number, b: number, d: number, rio: number): number { if (rio < 3) return 0; const atras = suelo(a, b - 4).d < 0 || suelo(a, b - 8).d < 0, f = ss(0.2, 2.6, d); return f * (atras ? 0.55 : 1.5) * (1 + 0.25 * onda(a * 1.7, b * 1.7)) * ss(3, 6, rio); }

// ------------------------------------------------------------------ el idioma: cada toque son cuatro golpes, largos y cortos. En el juego no se explica nunca: se ve en los postes y se ve lo que hacen ellos
export type Toque = 'hombre' | 'agua' | 'fiera' | 'luna';
export const TOQUES: Record<Toque, string> = { hombre: 'cccl', agua: 'cllc', fiera: 'llcc', luna: 'lccl' }, LATIDO = 'lclc';
/** Los tambores de ellos: un tronco ahuecado, largo. Una punta canta hondo (largo) y la otra seco (corto): la honda es la de la izquierda. [a, b] */
export const TAMBORES: { id: string; a: number; b: number }[] = [{ id: 't_vigia', a: -98, b: -53 }, { id: 't_colgados', a: -110, b: 36 }, { id: 't_troncos', a: -12, b: -66 }, { id: 't_foso', a: -18, b: 50 }, { id: 't_campo', a: 82, b: 38 }];
/** Los postes: dónde y qué figura lleva cada uno. */
export const POSTES: { a: number; b: number; q: Toque }[] = [{ a: -124, b: -12, q: 'hombre' }, { a: -84, b: -3, q: 'agua' }, { a: -100, b: -58, q: 'luna' }, { a: -76, b: -104, q: 'luna' }, { a: -2, b: -5, q: 'fiera' }, { a: -34, b: 0, q: 'agua' }, { a: -18, b: -68, q: 'fiera' }, { a: 76, b: 52, q: 'hombre' }, { a: 100, b: 48, q: 'luna' }, { a: 126, b: 32, q: 'fiera' }, { a: -26, b: 64, q: 'hombre' }, { a: -98, b: 78, q: 'agua' }];
/** Las trampas. `lazo`: soga en el piso. `foso`: hojas tendidas sobre estacas. `tronco`: cuelga en `L[0]` y rueda por la línea cuando alguien pisa la cuerda (`c`, `r`). */
export const TRAMPAS: { id: string; que: 'lazo' | 'foso' | 'tronco'; a: number; b: number; r: number; L?: P2[] }[] = [
  { id: 'l1', que: 'lazo', a: -105, b: 33, r: 1.2 }, { id: 'l2', que: 'lazo', a: -96, b: 45, r: 1.2 }, { id: 'l3', que: 'lazo', a: -112, b: 47, r: 1.2 }, { id: 'l4', que: 'lazo', a: 64, b: 30, r: 1.2 }, { id: 'l5', que: 'lazo', a: -128, b: 37, r: 1.2 },
  { id: 'f1', que: 'foso', a: -6, b: 47, r: 2 }, { id: 'f2', que: 'foso', a: -21, b: 60, r: 2 }, { id: 'f3', que: 'foso', a: -2, b: 64, r: 2 }, { id: 'f4', que: 'foso', a: 112, b: 32, r: 2 }, { id: 'f5', que: 'foso', a: 54, b: -37, r: 1.9 },
  { id: 'r1', que: 'tronco', a: -2.6, b: -48, r: 1.3, L: [[11, -100], [4, -84], [-2, -66], [-2.6, -45]] }, { id: 'r2', que: 'tronco', a: 99, b: -41, r: 1.3, L: [[86, -47], [94, -45], [106, -34], [116, -27]] },
];

// ------------------------------------------------------------------ los árboles: sitio, especie y tamaño (con los nombres de crece_selva.ts). Los tres que mandan, primero
export interface ArbolP { que: 'ceiba' | 'matapalo' | 'caido' | 'yarumo' | 'helechon' | 'arbolon'; a: number; b: number; alto: number; r: number; manda?: 1 }
export const ARBOLES: ArbolP[] = [
  { que: 'ceiba', a: CEIBA.a, b: CEIBA.b, alto: 46, r: 6.6, manda: 1 }, { que: 'matapalo', a: -83, b: -66, alto: 34, r: 4.2, manda: 1 }, { que: 'matapalo', a: 139, b: -44, alto: 36, r: 4.6, manda: 1 },
  ...([[-160, -14], [-137, -18], [-104, -20], [-124, 14], [-90, 24], [-120, 58], [-64, -44], [-76, -38], [-30, -33], [-64, 30], [-28, 24], [-34, -46], [-16, -84], [12, -74], [24, -96], [36, -130], [32, -45], [58, 1], [72, 15], [44, -46], [62, -76], [88, -62], [86, 8], [66, 62], [22, 50], [8, 90], [62, 114], [32, 118], [108, 56], [146, 36], [146, 4], [104, -56], [150, -32], [-96, 92], [-22, 104], [-34, 62]] as P2[]).map(([a, b], i) => ({ que: (i % 5 === 3 ? 'yarumo' : 'arbolon') as ArbolP['que'], a, b, alto: 20 + ((i * 7) % 9), r: 1.5 + ((i * 5) % 4) * 0.25 })),
  { que: 'caido', a: 30, b: 24, alto: 16, r: 1.5 }, { que: 'caido', a: 130, b: 27, alto: 12, r: 1.3 },
];
