// El Vientre de la Madre: todas las medidas. Mover algo es tocar acá; el plano (mapas/a3_templo2.ts), el guion (guion_vientre.ts), lo que se ve (vientre_gris.ts) y el que lo juega sin navegador (herramientas/acto3d/templo_bot.mjs) leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **acá adentro nada se muere, vuelve a nacer, y nace de ti**. El que cae se hunde en el piso, algo corre por debajo hasta la pared, la pared se hincha, y sale otro igual y más grande, ya sin nada que lo ate. Todos los de acá están atados por un cordón: los que duermen no se
// paran si no los tocan, y los que tienen hambre llegan hasta donde les da el cordón y ni un paso más. Siempre hay por dónde pasar. Lo que uno mató, ella lo pare otra vez en su sala, a la hora de pelear. Al que no mató a nadie lo recibe sola, y los que dejó vivos entran detrás de él, se sientan contra la pared y miran.
//
// No hay una sola recta. La piedra se vuelve carne a medida que se baja, sin una línea donde empiece: cada celda sortea lo suyo, y lo que cambia es la suerte (`carne`).

export type P2 = [number, number]; export type P3 = [number, number, number];
export const W = 185, H = 165, ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x);
/** Un cuarto: centro, radios y altura. `s`: cuánto tiene de carne, de 0 a 1. */
export interface Cuarto { id: string; c: P2; r: P2; h: number; s: number }
export const CUARTOS: Cuarto[] = [
  { id: 'garganta', c: [22, 30], r: [13, 10], h: 0, s: 0.02 }, { id: 'primero', c: [49, 38], r: [14.5, 12], h: -1.6, s: 0.2 }, { id: 'dormidos', c: [61, 75], r: [17.5, 13.5], h: -4.6, s: 0.45 }, { id: 'cordones', c: [104, 68], r: [18.5, 14.5], h: -7.4, s: 0.68 }, { id: 'sala', c: [146, 127], r: [28, 25], h: -14, s: 1 },
  { id: 'cuna', c: [27, 92], r: [8, 6.6], h: -5.4, s: 0.55 }, { id: 'panal', c: [124, 41], r: [8.4, 6.6], h: -8, s: 0.75 }, { id: 'nadie', c: [83, 100], r: [6, 5], h: -6, s: 0.6 }, { id: 'adentro', c: [93, 42], r: [6.4, 5], h: -7.4, s: 0.9 },
];
export const cuarto = (id: string) => CUARTOS.find((q) => q.id === id)!;
/** Los caminos. `canal`: el último, el que aprieta y empuja con el golpe hacia ella. */
export const CAMINOS: { id: string; P: P3[]; an: number; s: [number, number] }[] = [
  { id: 'a', P: [[30, 33, 0], [38, 37, -1.2]], an: 7, s: [0.05, 0.15] }, { id: 'b', P: [[52, 48, -1.6], [59, 55, -2.6], [56, 62, -3.8], [58, 67, -4.6]], an: 6.6, s: [0.24, 0.4] }, { id: 'c', P: [[74, 79, -4.6], [83, 86, -5.6], [91, 81, -6.8], [94, 74, -7.4]], an: 6.6, s: [0.5, 0.62] },
  { id: 'canal', P: [[112, 79, -7.4], [111, 91, -8.6], [101, 99, -9.8], [95, 109, -11], [99, 121, -12.2], [110, 126, -13.2], [122, 125, -14]], an: 7, s: [0.74, 0.96] },
  { id: 'a_cuna', P: [[47, 81, -4.8], [40, 88, -5.2], [32, 91, -5.4]], an: 5, s: [0.47, 0.54] }, { id: 'a_panal', P: [[108, 56, -7.4], [113, 49, -7.8], [119, 43, -8]], an: 5, s: [0.7, 0.75] },
  { id: 'a_nadie', P: [[83, 88, -5.7], [83, 97, -6]], an: 4.4, s: [0.56, 0.6] }, { id: 'a_adentro', P: [[99, 55.6, -7.4], [95, 46, -7.4]], an: 4.4, s: [0.7, 0.9] },
];
/** Lo que se abre: la tela del final de un cordón que no lleva a nadie, y la pared por la que salen. (No contárselo a Rick: son los dos escondidos.) */
export interface Tela { id: 'cordon' | 'boca'; c: P2; r: number; por: P2 }
export const TELAS: Tela[] = [{ id: 'cordon', c: [83, 91.4], r: 2.6, por: [83, 88] }, { id: 'boca', c: [97.6, 51.6], r: 2.8, por: [99, 56] }];

// ------------------------------------------------------------------ los hijos
/** `duerme` no se para si no lo tocan. `hambre`: está despierto y llega hasta donde le da el cordón (`largo`, desde `ata`). */
export interface Hijo { id: string; p: P2; que: 'duerme' | 'hambre'; cuerpo: string; ata: P2; largo: number }
const du = (id: string, x: number, y: number, ax: number, ay: number, cuerpo = 'hombre_cienaga'): Hijo => ({ id, p: [x, y], que: 'duerme', cuerpo, ata: [ax, ay], largo: 2 }), ha = (id: string, x: number, y: number, ax: number, ay: number, largo: number, cuerpo = 'hombre_cienaga'): Hijo => ({ id, p: [x, y], que: 'hambre', cuerpo, ata: [ax, ay], largo });
export const HIJOS: Hijo[] = [
  ha('h1', 49, 32, 49, 26, 8), du('d1', 41, 45, 37, 47), du('d2', 60, 43, 63, 41, 'diablillo'), du('d3', 61.4, 58, 63, 57),
  du('d4', 50, 70, 46, 67), du('d5', 57, 73, 55, 62), du('d6', 64, 69, 64, 62, 'diablillo'), du('d7', 71, 72, 76, 68), du('d8', 52, 80, 49, 86), du('d9', 60, 82, 58, 88, 'diablillo'), du('d10', 68, 81, 69, 88), du('d11', 65, 76, 74, 84, 'diablillo'), ha('h2', 70, 65, 70, 62.6, 3.6),
  ha('h3', 35.5, 88.4, 35, 87, 1.6), ha('h4', 92, 61, 91, 57, 6.4), ha('h5', 118, 65, 121, 62, 7), ha('h6', 101, 79, 100, 82.6, 4.4), du('d12', 103, 69, 104, 54), du('d13', 109, 72, 120, 74, 'diablillo'), du('d14', 98, 67, 87, 66), ha('h7', 109, 58, 110, 54, 3.4, 'diablillo'),
  ha('h8', 93.4, 110, 91, 111, 1.6), ha('h9', 109, 127.6, 109, 129, 1.5), du('d15', 105.6, 97.6, 107.4, 99.4),
];
/** Hasta dónde alcanza de verdad uno con hambre, contando el brazo. */ export const alcanza = (q: Hijo) => q.largo + 2.4;

// ------------------------------------------------------------------ los sitios
export const LLEGA: P2 = [10, 30], LLEGADA: P2 = [16, 30.5];
/** Ella no se mueve de ahí: la sala es ella. */ export const MADRE: P2 = [146, 120], RUEDO = 21;
/** Dónde se sientan los que uno dejó vivos, contra la pared de la sala. */ export const SENTADOS: P2[] = Array.from({ length: 14 }, (_, i): P2 => { const a = -2.9 + (i / 13) * 5.1; return [146 + Math.cos(a) * 23, 127 + Math.sin(a) * 20.2]; });
/** Por dónde pare en su sala: la pared del norte y la del oeste, que son las que se ven. */ export const PARTOS: P2[] = [[134, 109], [157, 109], [125, 118], [146, 107]];

/** Qué es cada celda (0 roca): 1 + i el cuarto, 20 + k el camino. `dir`: hacia dónde empuja el canal. */
export interface Vientre { que: Uint8Array; cel: Uint8Array; alto: Float32Array; mat: Uint8Array; carne: Float32Array; dir: Float32Array }
const h2 = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)); let hecho: Vientre | null = null;
/** Cuánto se sale o se mete la pared en ese rumbo: así nada es un óvalo. */ const onda = (a: number, k: number) => 1 + 0.07 * Math.sin(a * 3 + k * 1.7) + 0.05 * Math.sin(a * 5 - k * 2.3) + 0.03 * Math.sin(a * 9 + k);
export function vientre(): Vientre {
  if (hecho) return hecho; const N = W * H, C: Vientre = { que: new Uint8Array(N), cel: new Uint8Array(N), alto: new Float32Array(N), mat: new Uint8Array(N), carne: new Float32Array(N), dir: new Float32Array(N * 2) };
  const pinta = (x: number, y: number, q: number, h: number, s: number) => { if (x < 3 || y < 3 || x > W - 4 || y > H - 4) return; const i = y * W + x; if (C.que[i]) return; C.que[i] = q; C.cel[i] = 1; C.alto[i] = h; C.carne[i] = s; };
  CUARTOS.forEach((q, k) => { for (let y = Math.floor(q.c[1] - q.r[1] * 1.2); y <= q.c[1] + q.r[1] * 1.2; y++) for (let x = Math.floor(q.c[0] - q.r[0] * 1.2); x <= q.c[0] + q.r[0] * 1.2; x++) { const u = (x + 0.5 - q.c[0]) / q.r[0], v = (y + 0.5 - q.c[1]) / q.r[1]; if (Math.hypot(u, v) <= onda(Math.atan2(v, u), k)) pinta(x, y, 1 + k, q.h, q.s); } });
  CAMINOS.forEach((q, k) => { const P = q.P, l: number[] = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = l[l.length - 1], r0 = q.an / 2, x0 = Math.min(...P.map((p) => p[0])) - r0 - 2, x1 = Math.max(...P.map((p) => p[0])) + r0 + 2, y0 = Math.min(...P.map((p) => p[1])) - r0 - 2, y1 = Math.max(...P.map((p) => p[1])) + r0 + 2;
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let md = 1e9, mt = 0, mh = 0, dx = 0, dy = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ux = b[0] - a[0], uy = b[1] - a[1], L = ux * ux + uy * uy || 1, t = lim(0, 1, ((x + 0.5 - a[0]) * ux + (y + 0.5 - a[1]) * uy) / L), d = Math.hypot(x + 0.5 - a[0] - ux * t, y + 0.5 - a[1] - uy * t); if (d < md) { md = d; mt = (l[i - 1] + t * Math.sqrt(L)) / T; mh = a[2] + (b[2] - a[2]) * t; dx = ux / Math.sqrt(L); dy = uy / Math.sqrt(L); } } const an = r0 * (1 + 0.16 * Math.sin(mt * T * 0.55 + k)); if (md <= an) { const i = y * W + x, era = C.que[i]; pinta(x, y, 20 + k, mh, q.s[0] + (q.s[1] - q.s[0]) * mt); if (!era && q.id === 'canal') { C.dir[i * 2] = dx; C.dir[i * 2 + 1] = dy; } } } });
  // la piedra se vuelve carne: la suerte de cada celda, con manchas de tres tamaños
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!C.que[i]) continue; const n = (h2(Math.floor(x / 5), Math.floor(y / 5)) - 0.5) * 0.5 + (h2(Math.floor(x / 2), Math.floor(y / 2) + 9) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.2; C.mat[i] = Math.floor(lim(0, 4.99, (C.carne[i] * 1.06 + n * (C.carne[i] > 0.97 ? 0.4 : 1)) * 5)); }
  return (hecho = C);
}
const C0 = () => hecho ?? vientre();
export const queEs = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : C0().que[ce(x, y)]);
/** En qué cuarto está, o '' en un camino. */ export const cuartoEn = (x: number, y: number) => { const q = queEs(x, y); return q >= 1 && q < 20 ? CUARTOS[q - 1].id : ''; };
export const caminoEn = (x: number, y: number) => { const q = queEs(x, y); return q >= 20 ? CAMINOS[q - 20].id : ''; };
/** La pared más cercana a ese punto, de las que se ven (al norte y al oeste primero): el punto donde empieza y hacia dónde da. */
export function pared(x: number, y: number): { x: number; y: number; nx: number; ny: number; d: number } { let me = { x, y: y - 3, nx: 0, ny: 1, d: 99 }, mk = 1e9; for (let g = 0; g < 32; g++) { const a = (g / 32) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); for (let d = 1; d < 30; d += 0.5) if (!queEs(x + c * d, y + s * d)) { const k = d * (s < -0.5 ? 1 : c < -0.5 ? 1.15 : 2.6) + (Math.abs(c) > 0.3 && Math.abs(s) > 0.3 ? 1 : 0); if (k < mk) { mk = k; me = { x: x + c * (d - 0.5), y: y + s * (d - 0.5), nx: -c, ny: -s, d }; } break; } } return me; }
