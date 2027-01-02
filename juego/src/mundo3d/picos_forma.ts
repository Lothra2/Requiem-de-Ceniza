// La forma de los Picos de Hrimgard en números: lo que se pisa, a qué altura, las peñas, las filas de huellas que ya estaban y quién está abajo. La usan el plano (mapas/a4_picos.ts), su guion (guion_picos.ts), lo gris (picos_gris.ts) y los bots. Mover algo es tocar acá.
// Se mide como se ve en pantalla: `a` celdas a la derecha y `b` celdas hacia abajo (`cel` lo pasa a celdas del mapa, `pant` lo devuelve). Es una escalera de tres peldaños: abajo el campo por donde salieron los siete, al medio la repisa del vigía y de las Minas, arriba la cresta.
// La ficha y el porqué están en notas/acto4_3d.md («Los Picos»), que cuenta sorpresas: a Rick no se le muestra.
export type P2 = [number, number]; export type P3 = [number, number, number];
export const W = 230, H = 200, CX = 115, CY = 100, S2 = Math.SQRT1_2;
export const cel = (a: number, b: number): P2 => [CX + (a + b) * S2, CY + (b - a) * S2], pant = (x: number, y: number): P2 => [(x - CX - (y - CY)) * S2, (x - CX + y - CY) * S2], ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x);
export const lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); }, dis = (a: number, b: number, c: number, d: number) => Math.hypot(a - c, b - d);
/** Con qué se pinta (los `pisos` del tema). Solo la nieve guarda huellas: en la pizarra, en las lajas y en lo ya pisado uno no deja nada. */
export const M = { nieve: 0, pisada: 1, pizarra: 2, turba: 3, lajas: 4, hielo: 5 } as const;
const onda = (a: number, b: number) => Math.sin(a * 0.31 + b * 0.17) * 0.6 + Math.sin(b * 0.43 - a * 0.21) * 0.4, grano = (a: number, b: number) => Math.sin(a * 1.9 + b * 0.7) * 0.5 + Math.sin(b * 2.3 - a * 1.1) * 0.5, loma = (u: number, v: number) => { const q = 1 - Math.min(1, u * u + v * v); return q * q; };

// ------------------------------------------------------------------ los dos farallones y el tobogán
/** Por dónde va el filo de cada peldaño (`b` según `a`). */
export const F1 = (a: number) => 41 + 5.5 * Math.sin(a * 0.047 + 0.5) + 2.6 * Math.sin(a * 0.121 + 1.9) + 1.1 * Math.sin(a * 0.31), F2 = (a: number) => -52 + 5 * Math.sin(a * 0.052 - 0.9) + 2.4 * Math.sin(a * 0.13 + 0.7) + Math.sin(a * 0.33 + 2);
/** El tobogán: por el canto derecho de la montaña, de la cresta hasta el campo de abajo. Solo se baja. */
export const TOBOGAN: P3[] = [[44, -71, 30.6], [58, -57, 28.6], [87, -28, 24], [107, -6, 20.6], [112, 10, 18.2], [104, 33, 14.4], [76, 61, 9.4], [50, 86, 5], [36, 97, 3.2], [27, 100, 2.6]];
const TA = (b: number) => { const T = TOBOGAN; for (let i = 0; i + 1 < T.length; i++) if (b <= T[i + 1][1]) return mz(T[i][0], T[i + 1][0], lim(0, 1, (b - T[i][1]) / (T[i + 1][1] - T[i][1]))); return T[T.length - 1][0]; };

// ------------------------------------------------------------------ por dónde se sube
export interface Tira { id: string; L: P3[]; an: number; m: number }
export const TIRAS: Tira[] = [
  { id: 'cuesta', L: [[18, 60, 4.6], [2, 50, 8], [-12, 40, 12], [-20, 28, 16]], an: 8, m: 0 }, { id: 'escalera', L: [[-49, 49.6, 6.9], [-61, 40, 9.6], [-69, 28, 13.2], [-73, 18, 16.6]], an: 5.4, m: 4 }, { id: 'del_hielo', L: [[64, 49, 7], [78, 38, 9.6], [80, 24, 13.4], [72, 14, 16.8]], an: 6, m: 0 },
  { id: 'oeste', L: [[-50, -31, 19.6], [-63, -41, 23], [-66, -53, 26.6], [-56, -64, 30.2]], an: 7.4, m: 2 }, { id: 'este', L: [[22, -31, 19.4], [35, -41, 22.6], [42, -53, 26.4], [35, -64, 30.2]], an: 6.2, m: 0 },
  /* al risco del vigía */ { id: 'vigia', L: [[35, 7, 17.6], [45, 9, 20.2], [55, 5.4, 23.4], [56, -3, 26]], an: 4, m: 2 }, /* y la cresta pelada hasta la cumbre */ { id: 'cresta', L: [[-4, -101, 32.6], [-11, -110, 34.4], [-10, -121, 37]], an: 6.4, m: 2 },
];
export function cerca(L: P3[], a: number, b: number): { d: number; k: number; t: number; fuera: boolean } { let me = { d: 1e9, k: 0, t: 0, fuera: false }; for (let k = 0; k + 1 < L.length; k++) { const p = L[k], q = L[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], t0 = ((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy), t = lim(0, 1, t0), d = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (d < me.d) me = { d, k, t, fuera: (k === 0 && t0 < -0.06) || (k === L.length - 2 && t0 > 1.06) }; } return me; }
const enTira = (q: Tira, a: number, b: number) => { const c = cerca(q.L, a, b); return c.fuera || c.d > q.an / 2 ? null : mz(q.L[c.k][2], q.L[c.k + 1][2], c.t); };

// ------------------------------------------------------------------ lo que hay en la montaña
/** Peñas de pizarra: [a, b, radio, alto]. Con el sol así de bajo cada una tira una sombra de tres veces y media su alto, hacia la derecha: por eso están donde están. */
export const PENAS: [number, number, number, number][] = [[10, 103, 3.7, 6], [-13, 93, 2.6, 7], [31, 90, 2.8, 9], [-8, 63, 3.4, 10], [33, 70, 3.2, 10], [20, 76, 2, 4.6], [47, 78, 2.2, 6], [-33, 21, 4.4, 12], [-11, 23, 3.8, 10], [9, 11, 2.4, 5], [-48, -6, 5, 14], [24, -14, 4.4, 15], [-83, 9, 4.6, 13], [-92, -40, 3.6, 10], [67, 3, 3.2, 9], [90, 0, 3.4, 11], [42, 27, 2.8, 7], [-64, -19, 2.8, 8], [57.6, -38, 2.3, 5.6], [66.4, -38.4, 2.2, 5], [-42, -80, 4.2, 12], [-4, -81, 3.2, 9], [20, -84, 3.4, 10], [-26, -98, 2.8, 8], [8, -101, 2.6, 9], [25, -71, 1.9, 4.4], [-100, 20, 3, 8], [-22, -30, 2.2, 5]];
/** Los túmulos de los jarls: [a, b, radio, alto]. El primero está abierto. */
export const TUMULOS: [number, number, number, number][] = [[-44, 56, 5.2, 3.8], [-29, 61, 4.2, 2.8], [-27, 79, 4.3, 3], [-56, 50.4, 3.2, 2.5], [-36, 88, 3.2, 2.2]];
/** Las dos cuevas, metidas en la cara de cada farallón: [a, b del fondo, b de la boca, medio ancho, piso]. */
export const CUEVAS: [number, number, number, number, number][] = [[-34, 27.4, 38, 4.6, 5.6], [-33, -62, -50, 5, 20.4]];
export const LAGUNA = { a: 52, b: 61, ra: 11.5, rb: 8.2, y: 3.7, /** la ventana que le limpiaron a la nieve */ ve: [54, 60.6, 2.7] as P3 };
export const VIGIA = { a: 50, b: -8, r: 7.6, y: 26.2 }, CUMBRE = { a: -10, b: -126, r: 7, y: 37.4 };
/** La cornisa: el pedazo de filo que cuelga sobre el campamento (`a` de punta a punta, cuánto entra) y el mordisco que ya le falta. */
export const CORNISA = { a0: -15, a1: 5, fo: 4.4, mordida: [5, 12] as P2, cae: [-15, 6, -52.6, -43] as [number, number, number, number] };
/** Cuánto falta para el borde (positivo, adentro), y si del otro lado la montaña sube o se cae: hacia la cámara siempre se cae, para no tapar a nadie. */
export function borde(a: number, b: number): { d: number; sube: boolean } {
  const [x, y] = cel(a, b), n = 1.7 * onda(a * 1.3, b * 1.3) + 0.5 * grano(a * 0.5, b * 0.5); let d = x - 13 - n, sube = true; const p = (q: number, s: boolean) => { if (q < d) { d = q; sube = s; } }; p(y - 13 - n, true); p(H - 13 - n - y, false); p(W - 13 - n - x, false); if (b > -72 && b < 104) p((TA(b) - 9.2 - a) * 0.72, true);
  if (b > 97) p(mz(8 + n * 0.6, 27, ss(117, 97, b)) - Math.abs(a - 9 - Math.sin(b * 0.1) * 1.4), b < 132); if (b < -101) p(b + 101, false); return { d, sube };
}
const CABO: P3 = [41, -70, 30.4], PIE: P3 = [24, 98.6, 2.6];
/** Cuánto baja el bulto del terreno debajo de una peña vestida: la punta la ponen sus láminas (picos_roca.ts), del mismo alto. No cambia nada de lo que se pisa. */
export function hundePena(a: number, b: number): number { if ((globalThis as any).__picosGris) return 0; for (const [u, v, r, h] of PENAS) { const d = Math.hypot(a - u, (b - v) * 1.12) / (r * (1 + 0.13 * Math.sin(Math.atan2(b - v, a - u) * 3 + u))); if (d < 1) return h * 0.44 * Math.pow(1 - d, 0.42); } return 0; }
/** Hasta dónde puede subir la montaña en (a, b) sin tapar el tobogán, que pasa por detrás: la cámara sube medio y pico por cada celda. Solo mira lo que no se pisa. */
let BAJADA: [number, number][][] | null = null; export function topeTobogan(a: number, b: number): number { if (!BAJADA) { BAJADA = Array.from({ length: 130 }, () => []); for (let i = 0; i + 1 < TOBOGAN.length; i++) { const p = TOBOGAN[i], q = TOBOGAN[i + 1]; for (let t = 0; t <= 1; t += 0.006) { const L = BAJADA[Math.round(mz(p[0], q[0], t))], e: [number, number] = [mz(p[1], q[1], t), mz(p[2], q[2], t)]; if (L && !L.some((o) => Math.abs(o[0] - e[0]) < 1)) L.push(e); } } } let s = 1e9; for (const [b0, y] of BAJADA[Math.round(a)] ?? []) if (b > b0 + 2.4) s = Math.min(s, y + 1.1 + (b - b0 - 2.4) * 0.4); return s; }
/** El suelo de cada peldaño, sin peñas. */
function llano(a: number, b: number): number {
  const o = 0.55 * onda(a * 0.6, b * 0.6), f1 = F1(a), f2 = F2(a); let bajo = 1.2 + (128 - b) * 0.046 + o + 0.0007 * (a - 6) ** 2; const medio = 15.6 + (f1 - b) * 0.05 + o + 3 * loma((a + 3) / 22, (b + 48) / 14), alto = 29.7 + (f2 - b) * 0.056 + o;
  const l = Math.hypot((a - LAGUNA.a) / LAGUNA.ra, (b - LAGUNA.b) / LAGUNA.rb); bajo = mz(LAGUNA.y, bajo, ss(0.82, 1.35, l)); return b > f1 ? mz(medio, bajo, ss(f1 - 1.1, f1 + 1.1, b)) : b > f2 + 20 ? mz(medio, bajo, ss(f1 - 1.1, f1 + 1.1, b)) : mz(alto, medio, ss(f2 - 1.1, f2 + 1.1, b));
}
/** Qué hay en (a, b): su altura, si se camina y con qué se pinta. Los bultos los descuenta `celdas`. */
export function suelo(a: number, b: number): { h: number; pisa: boolean; m: number } {
  const V = dis(a, b, VIGIA.a, VIGIA.b), K = dis(a, b, CUMBRE.a, CUMBRE.b); for (const q of TIRAS) { const h = enTira(q, a, b); if (h !== null && !(q.id === 'vigia' && V < VIGIA.r - 1.4) && !(q.id === 'cresta' && K < CUMBRE.r - 1)) return { h: h + 0.1 * grano(a, b), pisa: true, m: q.m === M.nieve ? M.nieve : q.m === M.pizarra && grano(a * 0.7, b * 0.7) > 0.52 ? M.nieve : q.m }; }
  for (const c of CUEVAS) if (Math.abs(a - c[0]) < c[3] && b > c[1] && b < c[2]) return { h: mz(c[4], llano(a, c[2]), ss(c[2] - 3, c[2], b)), pisa: true, m: b < c[2] - 3.4 ? M.turba : M.nieve };
  const g = llano(a, b); if (K < CUMBRE.r) return { h: CUMBRE.y, pisa: true, m: M.nieve }; if (V < VIGIA.r) return { h: VIGIA.y + 0.1 * grano(a, b), pisa: true, m: V > 5.4 || grano(a * 0.4, b * 0.4) > 0.3 ? M.pizarra : M.nieve }; if (V < VIGIA.r + 1.9) return { h: mz(VIGIA.y, g, ss(VIGIA.r, VIGIA.r + 1.9, V)), pisa: false, m: M.pizarra };
  const t = cerca(TOBOGAN, a, b); if (dis(a, b, CABO[0], CABO[1]) < 3.6) return { h: CABO[2], pisa: true, m: M.nieve }; const pd = dis(a, b, PIE[0], PIE[1]); if (pd < 5) return { h: mz(PIE[2], g, ss(2.2, 5, pd)), pisa: true, m: M.nieve }; if (t.d < 5.6 && !t.fuera) { const y = mz(TOBOGAN[t.k][2], TOBOGAN[t.k + 1][2], t.t); return t.d < 2.2 ? { h: y - 0.55 + t.d * t.d * 0.12, pisa: false, m: M.hielo } : { h: mz(y, Math.max(y + 1.5, g), ss(2.2, 5.4, t.d)), pisa: false, m: M.nieve }; }
  const e = borde(a, b); if (e.d < 0) return { h: e.sube ? g + Math.min(a + b < -96 && b < -30 && b > -96 ? 7.5 : 15, 0.9 - e.d * 2.7) * (0.84 + 0.3 * grano(a * 0.33, b * 0.33)) : g - Math.min(17, -e.d * 2.3), pisa: false, m: M.pizarra };
  for (const [u, v, r, h] of PENAS) { const d = Math.hypot(a - u, (b - v) * 1.12) / (r * (1 + 0.13 * Math.sin(Math.atan2(b - v, a - u) * 3 + u))); if (d < 1) return { h: g + h * Math.pow(1 - d, 0.42) * (0.94 + 0.12 * grano(a * 0.6, b * 0.6)), pisa: false, m: M.pizarra }; }
  for (const [u, v, r, h] of TUMULOS) { const d = dis(a, b, u, v) / r; if (d < 1) return { h: g + h * Math.sqrt(1 - d * d), pisa: false, m: M.nieve }; }
  const f = Math.min(Math.abs(b - F1(a)), Math.abs(b - F2(a))); if (f < 1.9) return { h: g, pisa: false, m: M.pizarra }; if (dis(a, b, LAGUNA.ve[0], LAGUNA.ve[1]) < LAGUNA.ve[2]) return { h: LAGUNA.y - 0.05, pisa: true, m: M.hielo };
  /* donde el viento no deja nada: la cresta, el filo de las repisas y el pie de cada peña del lado del sol */ const pel = b < -84 ? 0.2 - ss(-84, -96, b) * 0.9 : b < F2(a) && b > F2(a) - 30 ? 0.86 : 0.97, tri = (q: [number, number, number, number]) => dis(a, b, q[0] - q[2] * 0.7, q[1]) < q[2] + 1.1; let m: number = grano(a * 0.13 + 3, b * 0.17) * 0.6 + onda(a * 0.9, b * 0.9) * 0.4 > pel || PENAS.some(tri) ? M.pizarra : M.nieve;
  for (const [u, v, r] of PISADO) if (dis(a, b, u, v) < r + onda(a * 3, b * 3) * 0.7) m = M.pisada; let h = g; for (const E of ENTIERROS) for (const [u, v] of E.P) { const d = dis(a, b, u, v); if (d < 2) h += 0.3 * loma(d / 1.9, 0); } return { h, pisa: true, m };
}

// ------------------------------------------------------------------ los sitios
export const SITIOS: Record<string, P2> = {
  sale: [9.4, 131], filo: [8, 110], campo: [0, 86], piedras: [-38, 70], laguna: [50.6, 62.4], vieja: [58.4, 59.4], trineo: [-18, 70], tumba: [-44, 61.4], cueva1: [-34, 31], liso: [18, 27], paso: [-22, 18], fogata: [-4, 0], abrigo: [-38.8, -6.6], mira_atras: [-21, -19], vigia: [50, -8], puesto: [50, -11.4], altar: [4, -32], mujer: [78, -14], parado: [-62, 7],
  minas: [-116, -24], grua: [-106, -20], oso: [-33, -58], bandidos: [-4, -45], caido: [9, -47], filo_cornisa: [-5, -57.6], hueco_kari: [62, -37], pozos: [-36, -70], glaciar: [-82, -60], cabo: [41, -70], pie: [24, 98.6], cumbre: [-10, -129], viaje: [-5, 108], escondido: [61, -17],
};
/** La losa de la boca de las Minas: dónde está parada, hacia dónde mira (como el `g` de `en`) y su alto. La soga de la polea termina en su argolla (picos_cosas.ts) y quien la cierra o la abre es bocas_picos.ts. */
export const LOSA = { a: -117.6, b: -24.6, g: -0.6, al: 7.6 };
/** Donde la gente pasa todos los días la nieve está revuelta, y ahí tampoco se marca nada: [a, b, radio]. */
export const PISADO: P3[] = [[-44, 63.4, 4], [-2, -44, 6.4], [-104, -18, 7], [-112, -22, 5]];
export interface Bulto { q: string; a: number; b: number; an: number; fo: number; al: number; giro?: number }
/** Lo que ocupa sitio: medio ancho y medio fondo. */
export const BULTOS: Bulto[] = [{ q: 'trineo', a: -18, b: 70, an: 2.3, fo: 1, al: 1.6, giro: 0.5 }, { q: 'fogata', a: -4, b: 0, an: 0.9, fo: 0.9, al: 0.5 }, { q: 'altar', a: 4, b: -33.2, an: 1.5, fo: 0.9, al: 1.7 }, { q: 'puesto', a: 50, b: -12.2, an: 1.7, fo: 0.6, al: 1 }, { q: 'grua', a: -109, b: -33, an: 1.4, fo: 1.4, al: 21 }, { q: 'grua', a: -100, b: -24, an: 1.4, fo: 1.4, al: 21 }, { q: 'fuego', a: -2, b: -44, an: 0.8, fo: 0.8, al: 0.4 }, { q: 'tienda', a: 6, b: -42, an: 1.9, fo: 1.5, al: 2.6 }, { q: 'tienda', a: -11, b: -43.4, an: 1.9, fo: 1.5, al: 2.6 }, { q: 'estela', a: -12, b: 112, an: 0.6, fo: 0.4, al: 4.4 }];

// ------------------------------------------------------------------ quién está abajo
export interface Entierro { id: string; /** qué sale */ quien: string; /** dónde, uno por uno */ P: P2[]; /** respira: por encima de la nieve le sale un hilo de vapor (los muertos no) */ vivo?: boolean; /** no tiene trato especial o lo lleva aparte el guion */ modo?: 'gatea' | 'fuego' }
export const ENTIERROS: Entierro[] = [
  /* se apartó un momento, de cara a la piedra: a tres pasos y medio del medio del camino, así el que sube sin mirar lo despierta */ { id: 'uno', quien: 'escarchado', P: [[5.35, 105.5]] }, /* cuatro que bajaban atados con una soga */ { id: 'cordada', quien: 'escarchado', P: [[10.6, 67], [13.4, 65.8], [16.2, 64.6], [19, 63.4]] }, /* los que salieron del túmulo que abrieron */ { id: 'trineo', quien: 'escarchado', P: [[-21.8, 72.6], [-17.2, 73.6], [-14, 69]] },
  /* estos respiran */ { id: 'telas', quien: 'bandido', vivo: true, P: [[-27.4, 24], [-26.8, 18.8], [-25.6, 14], [-16.6, 17.4], [-15.4, 12.6]] }, /* vinieron a calentarse */ { id: 'fuego', quien: 'escarchado', modo: 'fuego', P: [[0.8, 0.4], [-4.4, 4.8], [-8.8, -0.4], [-3.6, -4.8]] }, { id: 'mujer', quien: 'escarchado', P: [[74.2, -11.4], [81.6, -10.8], [78.4, -18.8]] },
  /* la cuadrilla que bajaba de las Minas */ { id: 'bajaban', quien: 'escarchado', P: [[-44, -25], [-47.4, -27], [-42.6, -28.6], [-46, -30.6], [-50.6, -24.4]] }, { id: 'arriba', quien: 'escarchado', P: [[32.6, -67.4], [37.6, -67.2], [34.4, -71.4]] }, { id: 'gatean', quien: 'escarchado', modo: 'gatea', P: [[6, 33], [30, 32], [26, 19]] },
];

// ------------------------------------------------------------------ lo que la nieve guarda de anoche
/** Una fila de huellas, en celdas de pantalla. `forma`: 0 bota, 1 pata, 2 surco, 3 pie descalzo, 4 mano, 5 pezuña (PISA, rastro3d.ts). */
export interface Fila { id: string; L: P2[]; forma?: number; an?: number; la?: number; paso?: number; abre?: number; hondo?: number; alreves?: boolean; borracho?: number; s: number }
/** La línea suave que pasa por los puntos. */
export function curva(L: P2[], n = 5): P2[] { const R: P2[] = []; for (let i = 0; i + 1 < L.length; i++) { const p0 = L[Math.max(0, i - 1)], p1 = L[i], p2 = L[i + 1], p3 = L[Math.min(L.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, u = (e: 0 | 1) => 0.5 * (2 * p1[e] + (p2[e] - p0[e]) * t + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * t * t + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * t * t * t); R.push([u(0), u(1)]); } } R.push(L[L.length - 1]); return R; }
/** La misma línea corrida a un lado: cada uno en su carril. */
const carril = (L: P2[], c: number, s = 1): P2[] => L.map((p, i) => { const q = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, k = c + 0.24 * Math.sin(i * 1.3 + s * 2.1); return [p[0] - (dy / l) * k, p[1] + (dx / l) * k]; });
/** La subida de los siete, hasta donde prendieron fuego. */
export const SUBIDA: P2[] = [[9.4, 134], [8.4, 122], [6, 113], [1, 105], [0, 96], [-3, 87], [2, 78], [8, 71], [17, 61], [3, 50.8], [-11.6, 40], [-19.6, 28], [-21.6, 18], [-15, 8], [-6.6, 2.4]];
const hasta = (n: number) => SUBIDA.slice(0, n), ronda = (a: number, b: number, r: number, v: number, t0 = 0): P2[] => Array.from({ length: Math.ceil(v * 14) }, (_, i) => { const t = t0 + (i / 14) * Math.PI * 2, q = r + 0.5 * Math.sin(i * 1.7); return [a + Math.cos(t) * q * 1.15, b + Math.sin(t) * q] as P2; });
/** El que puso el pie al lado de una cosa y se quedó un rato: las dos huellas juntas, mirando hacia ahí. */
export const PARADOS: { id: string; a: number; b: number; da: number; db: number; an?: number; la?: number }[] = [{ id: 'uno', a: 5.7, b: 105.45, da: 1, db: -0.2 }, { id: 'padre1', a: 41, b: 84.6, da: 0.4, db: -1, an: 0.23, la: 0.42 }, { id: 'padre2', a: 70, b: -2, da: -1, db: -0.4, an: 0.23, la: 0.42 }, { id: 'padre3', a: 52, b: -28, da: -0.6, db: -1, an: 0.23, la: 0.42 }, { id: 'padre4', a: 2, b: -72, da: -1, db: 0.2, an: 0.23, la: 0.42 }, { id: 'mira', a: -21, b: -19, da: -1, db: 0.6, an: 0.24, la: 0.42 }, { id: 'tuya', a: -10, b: -129.6, da: 0, db: 1 }];
/** La que lleva tu suela. Sale de la quinta piedra volteada y no viene de ninguna parte; termina parada en la punta de la cumbre. La siembra el guion, con la medida del pie que traigas. */
export const TUYA: P2[] = [[-35.4, 70.2], [-38.8, 66.6], [-44, 63.6], [-50.6, 60.4], [-50, 50.6], [-61, 40], [-69, 28], [-75, 15], [-76.6, 4], [-86, -4], [-91, -14], [-82, -27], [-66, -27], [-54.6, -27.6], [-54, -34], [-62.6, -40.8], [-65.6, -47], [-63.6, -57], [-55, -65], [-53, -78], [-46, -87.6], [-32, -91], [-16, -92], [-5, -100], [-11, -110], [-10, -120], [-10, -129]];
const NINO: P2[] = [[14, 130], [13.6, 116], [16.6, 106], [18.4, 100], [23, 95], [26.4, 88.4], [36, 84], [43, 75], [47, 68.6], [49.6, 64.6], [43, 58], [48, 51.6], [56, 51.4], [63.4, 49.6], [70, 44.6], [78, 38], [80, 24], [74, 15], [78, 2], [79, -9], [76.6, -14.4], [66, -24], [44, -27], [22, -26], [10, -29], [4.4, -30.6], [-1, -20], [-7, -10], [-12, -3], [-28, 5], [-44, 12], [-58, 9], [-62, 8.6], [-76, 2], [-92, -10], [-104, -19], [-114, -23.4]];
const KARI: P2[] = [[14.8, 131], [14.4, 117], [17.6, 104.8], [19.8, 99], [23.4, 94], [27.4, 86.4], [36.6, 82.4], [41.6, 73], [38.2, 62], [41, 52.4], [54, 50.4], [64, 48.6], [70, 44.2], [77, 38.4], [79, 25], [71, 14], [63, 12.4], [61.6, 4], [64.6, -4.6], [71.6, -18], [66, -30], [62, -36.4]], KARI2: P2[] = [[61.4, -36], [54, -31], [38, -30], [26, -29.4], [24.6, -33], [34, -40.4], [41.6, -53], [36, -63], [38, -68], [42.6, -70.6]];
const PADRE: P2[] = [[12.4, 131], [12.8, 117], [16.4, 108], [18.6, 101], [22.6, 94.8], [25.8, 89.4], [33, 84.6], [41, 84.6], [38, 74], [52, 72], [61, 64], [60.6, 56], [63, 51], [65.4, 48.6], [70.6, 43.6], [78, 37.4], [81, 24], [74, 14], [84, 10], [70, -2], [84, -6], [70, -14], [70, -28.6], [52, -28], [34, -29], [24, -29.6], [25, -33.4], [34.6, -41], [42, -53], [34, -65], [16, -76], [2, -72], [-12, -64], [-26, -74], [-48, -70], [-60, -68], [-72, -62.6], [-79.6, -60.4]];
export const filas = (): Fila[] => {
  const c = (L: P2[]) => curva(L), E = (id: string) => ENTIERROS.find((q) => q.id === id)!.P, R: Fila[] = []; const pon = (id: string, L: P2[], o: Partial<Fila> = {}) => { R.push({ id, L: c(L), s: 11 + R.length * 7, ...o }); };
  // los siete. Uno se aparta detrás de la piedra; otro se va a cortar agua a la laguna; el tercero camina de espaldas hasta la cueva; a uno lo cargan; los otros tres llegan al fuego y de ahí cada cual por su lado
  const K = (n: number, off: number, s: number, mas: P2[] = []) => [...carril(hasta(n), off, s), ...mas]; pon('uno', [...carril(hasta(3), 1.9, 1), [6.9, 109.6], [5.7, 107.5], [5.3, 106.1]], { an: 0.2, la: 0.38, paso: 0.9, hondo: 0.72 });
  pon('agua', K(6, 1.25, 2, [[10, 86], [24, 82.4], [36, 76.6], [44, 68], [49, 63.6], [52.6, 61]]), { an: 0.185, la: 0.36, paso: 0.98, hondo: 0.66 }); pon('espaldas', K(7, -1.9, 3), { an: 0.19, la: 0.35, paso: 0.92, hondo: 0.66 }); pon('espaldas2', [[1.2, 77], [-5, 71.8], [-13.6, 67.4], [-17.4, 59.6], [-23, 51.6], [-31, 44], [-34, 36], [-34, 32.6]], { an: 0.19, la: 0.35, paso: 0.56, abre: 0.2, hondo: 0.8, alreves: true, borracho: 0.1 });
  pon('enfermo', K(8, 0.62, 4), { an: 0.175, la: 0.34, paso: 0.74, hondo: 0.52, borracho: 0.14 }); pon('enfermo2', [...carril(SUBIDA.slice(7, 9), 0.62, 4), [11, 57], [6, 52.6]], { an: 0.175, la: 0.34, paso: 0.56, hondo: 0.5, borracho: 0.34 });
  pon('carga', K(9, -0.6, 5), { an: 0.235, la: 0.42, paso: 0.96, hondo: 0.7 }); pon('carga2', [...carril(SUBIDA.slice(8), -0.6, 5), [-12, -3], [-25, -7.4], [-34, -7.6], [-37.4, -7]], { an: 0.25, la: 0.44, paso: 0.62, abre: 0.2, hondo: 1 }); pon('carga3', [[-37, -8.4], [-33, -14], [-26, -18], [-21.6, -19]], { an: 0.235, la: 0.42, paso: 0.66, hondo: 0.36, borracho: 0.12 });
  pon('borde', K(SUBIDA.length, 1.2, 6, [[-9, -4], [-16, -12], [-32, -22], [-45, -28.4], [-62, -40.4], [-65, -52], [-56, -63], [-40, -68], [-18, -66], [2, -62.6], [8.6, -58], [8.8, -55.4]]), { an: 0.18, la: 0.4, paso: 1.12, hondo: 0.62 }); pon('cuenta', K(SUBIDA.length, 0, 7, [[6, 4], [22, 8], [35, 7], [45, 9], [54.6, 5.4], [55.6, -3], [51, -8.6], [50, -10.6]]), { an: 0.21, la: 0.41, paso: 1.02, hondo: 0.7 });
  // la perra iba detrás. Le dio vueltas a la ventana hasta que se echó
  pon('vieja', [...carril(hasta(6), 2.9, 8), [11, 88], [25, 84], [38, 77.6], [45.6, 69], ...ronda(54, 60.6, 4.3, 5, 2.6), [58.4, 59.4]], { forma: 1, an: 0.14, la: 0.16, paso: 0.58, abre: 0.1, hondo: 0.6 });
  // el que no hunde, Kari, y el que lo buscaba: se para, silba, mira en cada hueco, y le pasa a cuatro pasos
  pon('nino', NINO, { forma: 3, an: 0.072, la: 0.135, paso: 0.46, abre: 0.08, hondo: 0.24 }); pon('kari', KARI, { an: 0.15, la: 0.28, paso: 0.68, hondo: 0.4 }); pon('kari2', KARI2, { an: 0.15, la: 0.28, paso: 0.62, hondo: 0.38, borracho: 0.1 }); pon('padre', PADRE, { an: 0.23, la: 0.42, paso: 0.82, hondo: 0.5, borracho: 0.12 });
  // los que bajan de noche y se acuestan donde los agarra el sol
  E('cordada').forEach((p, i) => pon('cordada' + i, [[-21 + i * 1.1, 26], [-12.6 + i * 1.1, 39.6], [2.4 + i * 0.5, 51.6 - i * 0.9], [11 + i * 2, 57.6], p], { an: 0.19, la: 0.36, paso: 0.6, abre: 0.17, hondo: 0.6, borracho: 0.1 })); for (let i = 0; i < 3; i++) { const p = E('cordada')[i], q = E('cordada')[i + 1]; pon('soga' + i, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.5], q], { forma: 2, an: 0.07, la: 0.3, paso: 0.4, abre: 0, hondo: 0.5, borracho: 0 }); }
  E('trineo').forEach((p, i) => pon('trineo' + i, [[-43 + i, 62.4], [-34 + i * 2, 70], [-27, 71.4 + i * 0.7], p], { an: 0.2, la: 0.36, paso: 0.55, abre: 0.2, hondo: 0.62, borracho: 0.16 })); E('telas').forEach((p, i) => pon('telas' + i, [[-76 + i, 13], [-58, 14 + i * 0.5], [-44, 16 + i * 0.5], [-38, 13 + i * 0.5], i < 3 ? [-31 + i, 13] : [-24, 11 - i * 0.5 + 1.5], p], { an: 0.19, la: 0.38, paso: 0.95, hondo: 0.62 }));
  ([[24, 4], [-6, 24], [-30, -2], [-2, -22]] as P2[]).forEach((q, i) => pon('fuego' + i, [q, [mz(q[0], -4, 0.5) + 1.4, mz(q[1], 0, 0.5) - 1], E('fuego')[i]], { an: 0.19, la: 0.35, paso: 0.5, abre: 0.18, hondo: 0.6, borracho: 0.14 })); ([[96, -2], [90, -12], [62, -22]] as P2[]).forEach((q, i) => pon('mujer' + i, [q, [mz(q[0], 78, 0.6), mz(q[1], -14, 0.6) + 2], E('mujer')[i]], { an: 0.19, la: 0.35, paso: 0.55, abre: 0.18, hondo: 0.6, borracho: 0.14 }));
  E('bajaban').forEach((p, i) => pon('bajaban' + i, [[-100 + i, -14 - i], [-84, -22 - (i % 2) * 1.4], [-70, -26 - (i % 2) * 1.4], [-56, -24 - (i % 2) * 1.6], p], { an: 0.21, la: 0.38, paso: 0.66, abre: 0.17, hondo: 0.7, borracho: 0.08 })); E('arriba').forEach((p, i) => pon('arriba' + i, [[-10 + i * 2, -90], [8, -78 + i], [20, -66 + i], [28, -66], p], { an: 0.19, la: 0.35, paso: 0.55, abre: 0.18, hondo: 0.55, borracho: 0.12 }));
  E('gatean').forEach((p, i) => pon('gatean' + i, [[[-2, 36], [37, 36], [30, 11]][i] as P2, p], { forma: 2, an: 0.34, la: 0.5, paso: 0.55, abre: 0, hondo: 0.7, borracho: 0.06 }));
  // las que empiezan: seis que ya se pararon, y están más allá, de espaldas
  GUARDIA.forEach((p, i) => pon('guardia' + i, [POZOS[i], [POZOS[i][0] - 7, POZOS[i][1] - 0.6], [-55, -72 + i * 0.9], p], { an: 0.2, la: 0.37, paso: 0.7, abre: 0.16, hondo: 0.7 }));
  // el oso entró a su cueva y no salió
  pon('oso', [[-14, -22], [-22, -36], [-30, -44], [-33, -52], [-33, -56]], { forma: 1, an: 0.34, la: 0.4, paso: 0.95, abre: 0.3, hondo: 0.9 }); return R;
};
// ------------------------------------------------------------------ los que están parados y las manadas
/** De dónde se levantaron los seis, y dónde están ahora. */
export const POZOS: P2[] = [[-34, -69], [-31, -72], [-36, -73.4], [-39.6, -70], [-33.6, -65.6], [-38.4, -66]], GUARDIA: P2[] = [[-68, -64], [-70.8, -66.6], [-66, -68], [-72, -63], [-64.4, -66.4], [-69, -70]];
/** Por dónde anda cada manada mientras no huele a nadie. */
export const MANADAS: { id: string; n: number; L: P2[] }[] = [{ id: 'baja', n: 5, L: [[-24, 90], [-4, 80], [14, 84], [38, 82], [30, 74], [12, 82], [-10, 76]] }, { id: 'media', n: 5, L: [[92, 12], [58, 16], [22, 17], [-6, 11], [-32, 3], [-12, -14], [30, -23], [62, -24], [84, -8]] }, { id: 'cresta', n: 4, L: [[10, -92], [-12, -74], [-30, -82], [-12, -90]] }];
/** Las celdas: qué se pisa, a qué altura y con qué se pinta. Lo que tiene un canto al lado no se pisa por abajo, y lo que queda suelto tampoco. */
export function celdas(): { pisa: Uint8Array; alto: Float32Array; mat: Uint8Array; sueltas: number } {
  const N = W * H, pisa = new Uint8Array(N), alto = new Float32Array(N), mat = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [a, b] = pant(x + 0.5, y + 0.5), s = suelo(a, b), o = y * W + x; pisa[o] = s.pisa && x > 3 && y > 3 && x < W - 4 && y < H - 4 ? 1 : 0; alto[o] = s.h; mat[o] = s.m; for (const q of BULTOS) { const c = Math.cos(q.giro ?? 0), n = Math.sin(q.giro ?? 0), u = a - q.a, v = b - q.b; if (Math.abs(u * c + v * n) < q.an + 0.25 && Math.abs(v * c - u * n) < q.fo + 0.25) pisa[o] = 0; } }
  for (let v = 0; v < 2; v++) { const pie: number[] = []; for (let o = W; o < N - W; o++) if (pisa[o]) for (const q of [1, -1, W, -W]) if (pisa[o + q] && alto[o + q] - alto[o] > 0.8) { pie.push(o); break; } for (const o of pie) pisa[o] = 0; }
  const e = cel(8.4, 122), V = new Uint8Array(N), Q = [ce(e[0], e[1])]; V[Q[0]] = 1; while (Q.length) { const o = Q.pop()!; for (const q of [1, -1, W, -W]) if (pisa[o + q] && !V[o + q]) { V[o + q] = 1; Q.push(o + q); } } let sueltas = 0; for (let o = 0; o < N; o++) if (pisa[o] && !V[o]) { pisa[o] = 0; sueltas++; } return { pisa, alto, mat, sueltas };
}
