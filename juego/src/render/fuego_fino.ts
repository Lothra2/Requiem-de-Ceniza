// El fuego que nace de los puntos exactos de lo que arde (26 dic 2026, para el arma viva en grande, render/arma_grande.ts). Con las hogueras simuladas una espada
// parecía llevar cuatro fogatas apiladas. Acá el calor sale de cada punto del arma (la plantilla que da el pintor), sube, se enrosca y se enfría en una grilla fina
// que vive con la figura: una sola llama continua, que se queda atrás cuando el arma se mueve. Lo mismo, con otros números, hace el vaho que cae del hielo, el vapor
// del veneno y el temblor del aire de la luz.
//
// Es un transporte de calor de los de verdad, chico: cada celda mira de dónde viene (semi lagrangiano), la velocidad es la subida (más rápida cuanto más caliente) más
// un remolino sin divergencia (el rotor de un ruido que se repite) y el enfriado es disparejo y sube con la llama: de ahí salen las lenguas.

const N = 64, M = N - 1;
/** Ruido suave que se repite cada N celdas, con `p` ondas por lado. */
function trama(p: number, s: number): Float32Array {
  const o = new Float32Array(N * N), h = (x: number, y: number) => { let q = (((x % p) + p) % p) * 374761393 + (((y % p) + p) % p) * 668265263 + s * 1440662683; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x / N) * p, Y = (y / N) * p, a = Math.floor(X), b = Math.floor(Y), f = (v: number) => v * v * v * (v * (v * 6 - 15) + 10), u = f(X - a), v = f(Y - b); o[y * N + x] = (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; }
  return o;
}
let RX: Float32Array[] | null = null, RY: Float32Array[] = [], FRIO: Float32Array, CHISPA: Float32Array, GRANO: Float32Array;
function tramas() {
  if (RX) return; RX = []; RY = [];
  for (const [p, s] of [[5, 11], [13, 23]]) { const t = trama(p, s), x = new Float32Array(N * N), y = new Float32Array(N * N); let m = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; x[k] = t[((j + 1) & M) * N + i] - t[((j - 1) & M) * N + i]; y[k] = -(t[j * N + ((i + 1) & M)] - t[j * N + ((i - 1) & M)]); m = Math.max(m, Math.hypot(x[k], y[k])); } for (let k = 0; k < N * N; k++) { x[k] /= m; y[k] /= m; } RX.push(x); RY.push(y); }
  const a = trama(9, 5), b = trama(19, 7), c = trama(12, 3), e = trama(16, 29), z = trama(29, 31); FRIO = new Float32Array(N * N); CHISPA = c; GRANO = new Float32Array(N * N); for (let k = 0; k < N * N; k++) { FRIO[k] = a[k] * 0.6 + b[k] * 0.4; GRANO[k] = e[k] * 0.6 + z[k] * 0.4 - 0.5; }
}

/** Cómo se comporta: todo en puntos del mundo por segundo (se multiplica por el tamaño de la figura). */
export interface Humor { sube: number; tira: number; giro: number; fino: number; frio: number; lenguas: number; /** la panza y la punta de cada lengua: lo muy caliente se abre a los lados y lo que se enfría se aprieta hacia su corazón */ pinza?: number; viento?: number }
export interface FuegoFino { g: number; w: number; h: number; ox: number; oy: number; T: Float32Array; U: Float32Array; x0: number; y0: number; x1: number; y1: number; t: number; cv: HTMLCanvasElement; c: CanvasRenderingContext2D; im: ImageData | null }

/** Una grilla de celdas de `g` puntos que cubre de (x, y) a (x + ancho, y + alto), en puntos de la figura desde su ancla. */
export function crearFino(x: number, y: number, ancho: number, alto: number, g: number): FuegoFino {
  tramas(); const w = Math.ceil(ancho / g) + 2, h = Math.ceil(alto / g) + 2, cv = document.createElement('canvas'); cv.width = cv.height = 8;
  return { g, w, h, ox: g < 1 ? Math.floor(x) : Math.floor(x / g) * g, oy: g < 1 ? Math.floor(y) : Math.floor(y / g) * g, T: new Float32Array(w * h), U: new Float32Array(w * h), x0: w, y0: h, x1: -1, y1: -1, t: Math.random() * 60, cv, c: cv.getContext('2d', { willReadFrequently: true })!, im: null };
}
/** Pone calor en el punto (x, y) de la figura. */
export function prenderFino(f: FuegoFino, x: number, y: number, v: number) { const i = Math.floor((x - f.ox) / f.g), j = Math.floor((y - f.oy) / f.g); if (i < 1 || j < 1 || i >= f.w - 1 || j >= f.h - 1) return; const k = j * f.w + i; if (v > f.T[k]) f.T[k] = v; if (i < f.x0) f.x0 = i; if (i > f.x1) f.x1 = i; if (j < f.y0) f.y0 = j; if (j > f.y1) f.y1 = j; }
/** Prende los puntos de una plantilla (`m` de `w` x `h`, su esquina en `x`, `y`). `v` el calor; titila disparejo y corre hacia arriba. */
export function prenderPlantilla(f: FuegoFino, m: Uint8Array, x: number, y: number, w: number, h: number, v: number, parejo = 0.5) {
  const g = f.g, d = f.t * 34, paso = g > 1 ? 2 : 1; for (let j = 0; j < h; j += paso) for (let i = 0; i < w; i += paso) { if (!m[j * w + i]) continue; const X = Math.floor((x + i - f.ox) / g), Y = Math.floor((y + j - f.oy) / g), r = CHISPA[((Y + (d | 0)) & M) * N + (X & M)]; prenderFino(f, x + i, y + j, v * (parejo + (1 - parejo) * Math.min(1, r * 1.7))); }
}
/** Prende un tramo: `ancho` puntos a los lados se encienden a ratos, disparejo (parado, un filo es una sola columna y el fuego subía pegado a él). */
export function prenderTramo(f: FuegoFino, x0: number, y0: number, x1: number, y1: number, v: number, ancho: number, sem = 0) {
  const g = f.g, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / g)), d = Math.floor(f.t * 30), l = Math.floor(f.t * 9) + sem * 19;
  for (let k = 0; k <= n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, j = Math.floor(y / g); prenderFino(f, x, y, v * (0.45 + 0.55 * CHISPA[((j + d) & M) * N + ((l + 7) & M)])); if (ancho > 0) for (const s of [-1, 1]) { const r = CHISPA[((((j + d) * 3) >> 2) & M) * N + ((l + s * 21) & M)]; if (r < 0.34) continue; const m = ancho * Math.min(1, (r - 0.34) * 2.4); for (let q = g; q <= m; q += g) prenderFino(f, x + s * q, y - q * 0.5, v * (0.84 - (0.34 * q) / m)); } }
}
/** Avanza `dt` segundos. `K` cuánto más grande que en el mundo es la figura. */
export function pasoFino(f: FuegoFino, dt: number, q: Humor, K: number) {
  if (f.x1 < f.x0) { f.t += dt; return; } const n = Math.max(1, Math.min(3, Math.ceil(dt / 0.02))), d = dt / n, e = K / f.g, { w, h } = f, X1 = RX![0], Y1 = RY[0], X2 = RX![1], Y2 = RY[1], pz = q.pinza ?? 0;
  for (let s = 0; s < n; s++) { f.t += d; const T = f.T, U = f.U, t = f.t, m = Math.ceil(Math.max(Math.abs(q.sube) + q.tira, q.giro + q.fino) * e * d) + 1, x0 = Math.max(1, f.x0 - m), x1 = Math.min(w - 2, f.x1 + m), y0 = Math.max(1, f.y0 - m), y1 = Math.min(h - 2, f.y1 + m), sg = Math.sign(q.sube) || 1;
    // (los remolinos suben con la llama, el fino más rápido que el ancho; el enfriado, casi a su paso)
    const c1 = Math.floor(sg * t * Math.abs(q.sube) * 0.55 * e), c2 = Math.floor(sg * t * Math.abs(q.sube) * 0.85 * e) + 17, c3 = Math.floor(sg * t * (Math.abs(q.sube) + q.tira * 0.4) * 0.92 * e), l1 = Math.floor(t * 5), l2 = Math.floor(-t * 7) + 31; let a0 = w, a1 = -1, b0 = h, b1 = -1;
    for (let y = y0; y <= y1; y++) { const fila = y * w, r1 = ((y + c1) & M) * N, r2 = ((y + c2) & M) * N, r3 = ((((y + c3) * 5) >> 3) & M) * N; for (let x = x0; x <= x1; x++) { const k = fila + x, T0 = T[k], i1 = r1 + ((x + l1) & M), i2 = r2 + ((x + l2) & M);
        const vx = ((X1[i1] * q.giro + X2[i2] * q.fino) * (0.45 + T0) + (q.viento || 0) + (pz ? (T[k + 1] - T[k - 1]) * pz * (1.15 - 2 * T0) : 0)) * e, vy = (-q.sube - sg * q.tira * T0 + (Y1[i1] * q.giro + Y2[i2] * q.fino) * 0.6) * e; let X = x - vx * d, Y = y - vy * d; if (X < 0.5) X = 0.5; else if (X > w - 1.5) X = w - 1.5; if (Y < 0.5) Y = 0.5; else if (Y > h - 1.5) Y = h - 1.5;
        const i = X | 0, j = Y | 0, u = X - i, v = Y - j, p = j * w + i; let c = (T[p] * (1 - u) + T[p + 1] * u) * (1 - v) + (T[p + w] * (1 - u) + T[p + w + 1] * u) * v; if (c > 0) { c -= q.frio * d * (1 - q.lenguas + q.lenguas * 2 * FRIO[r3 + (((x * 7) >> 2) & M)]); if (c > 0.02) { if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; } else c = 0; } U[k] = c; } }
    // (lo que quedó afuera de la caja que se movió ya estaba en cero: solo se limpia el borde)
    f.T = U; f.U = T; for (let y = Math.max(0, f.y0 - m - 2); y <= Math.min(h - 1, f.y1 + m + 2); y++) T.fill(0, y * w + Math.max(0, f.x0 - m - 2), y * w + Math.min(w, f.x1 + m + 3)); f.x0 = a0; f.x1 = a1; f.y0 = b0; f.y1 = b1; if (a1 < a0) break; }
}
/** Corre todo el calor `dx`, `dy` celdas enteras (la figura caminó y lo que ya ardía se queda atrás). Lo que sale de la grilla se pierde. */
export function correrFino(f: FuegoFino, dx: number, dy: number) {
  if ((!dx && !dy) || f.x1 < f.x0) return; const { w, h, T, U } = f, x0 = Math.max(1, f.x0 + dx), x1 = Math.min(w - 2, f.x1 + dx), y0 = Math.max(1, f.y0 + dy), y1 = Math.min(h - 2, f.y1 + dy); U.fill(0);
  if (x1 < x0 || y1 < y0) { T.fill(0); f.x0 = w; f.y0 = h; f.x1 = f.y1 = -1; return; } for (let y = y0; y <= y1; y++) U.set(T.subarray((y - dy) * w + x0 - dx, (y - dy) * w + x1 - dx + 1), y * w + x0); f.T = U; f.U = T; T.fill(0); f.x0 = x0; f.x1 = x1; f.y0 = y0; f.y1 = y1;
}
/** La apaga de golpe. */
export function apagarFino(f: FuegoFino) { f.T.fill(0); f.U.fill(0); f.x0 = f.w; f.y0 = f.h; f.x1 = f.y1 = -1; }
/**
 * Pinta el calor a punto entero (entre celda y celda se interpola: el canto sale fino). `tonos` son los colores (ABGR con su alfa) de lo tibio a lo más caliente y
 * `piso` desde qué calor se ve. Devuelve dónde quedó, en puntos de la figura, o null si no arde nada.
 */
export function pintarFino(f: FuegoFino, tonos: Uint32Array, piso: number, gama = 1, grano = 0, sube = 40): { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null {
  if (f.x1 < f.x0) return null; const { g, w: W, T } = f, par = g < 1 ? Math.round(1 / g) : 1, x0 = Math.floor(Math.max(0, f.x0 - 1) / par) * par, y0 = Math.floor(Math.max(0, f.y0 - 1) / par) * par, x1 = Math.min(W - 2, f.x1 + 1), y1 = Math.min(f.h - 2, f.y1 + 1), w = Math.floor((x1 - x0 + 1) * g), h = Math.floor((y1 - y0 + 1) * g); // (con más de una celda por punto, el punto cae siempre en la misma celda: si no, la llama hierve)
  if (w < 1 || h < 1) return null;
  if (f.cv.width < w || f.cv.height < h) { f.cv.width = Math.max(f.cv.width, Math.ceil(w / 32) * 32); f.cv.height = Math.max(f.cv.height, Math.ceil(h / 32) * 32); f.im = null; }
  if (!f.im || f.im.width < w || f.im.height < h) f.im = f.c.createImageData(f.cv.width, f.cv.height); const o = new Uint32Array(f.im.data.buffer), A = f.im.width, n = tonos.length, esc = n / (1 - piso), gy = Math.floor(f.t * sube), G = GRANO;
  for (let y = 0; y < h; y++) { const fy = y / g + y0, j = fy | 0, v = fy - j, a = j * W, b = a + W, fo = y * A; for (let x = 0; x < w; x++) { const fx = x / g + x0, i = fx | 0, u = fx - i; let c = g <= 1 ? T[a + i] : (T[a + i] * (1 - u) + T[a + i + 1] * u) * (1 - v) + (T[b + i] * (1 - u) + T[b + i + 1] * u) * v; if (c <= 0.01) { o[fo + x] = 0; continue; } if (grano) c += G[(((((y + y0 * g + gy) * 3) >> 2) & M) << 6) + ((x + x0 * g) & M)] * grano * (0.35 + c); if (c <= piso) { o[fo + x] = 0; continue; } if (gama !== 1) c = Math.pow(c, gama); const q = ((c - piso) * esc) | 0; o[fo + x] = tonos[q < 0 ? 0 : q >= n ? n - 1 : q]; } }
  f.c.putImageData(f.im, 0, 0, 0, 0, w, h); return { cv: f.cv, x: f.ox + x0 * g, y: f.oy + y0 * g, w, h };
}
/** Junta colores '#rrggbb' con sus alfas en la forma que pide `pintarFino`. */
export const paletaFina = (cs: string[], as: number[]) => new Uint32Array(cs.map((h, i) => ((Math.round((as[i] ?? 1) * 255) << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0));
