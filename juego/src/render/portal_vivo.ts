// Los portales (23 dic 2026, Rick: "Haz los portales increíbles"). Antes: un óvalo de líneas blancas con una espiral, igual en todas partes. Ahora cada salida es un arco
// gótico en ruina (`umbral_arco`, engine catalogo/umbrales.ts) con una herida abierta adentro, y por la herida se ve DE VERDAD la zona a donde lleva (una vista sacada del
// juego, hornear/vistas_zona.cjs) que se corre al caminar delante, se ondula y se deshace en el borde. El portal del héroe es la mandorla: la misma herida sin arco, con
// vidrios de vitral girando alrededor. Todo a puntos del mundo, pintado por punto en un lienzo chico a 24 cuadros por segundo (14 en el teléfono), solo lo que se ve.
//  - `herida`: la vista con su paralaje, las ondas y los jirones; el filamento al blanco del borde; las llamas que lamen hacia arriba; las rajas en el aire; las motas que entran;
//  - `roseton`: la tracería del piso, tallada y ardiendo en olas que salen del centro;
//  - `dovelas`: las piedras que faltan en el arco, flotando cada una a su ritmo.
// `__portalViejo` vuelve al óvalo de antes. Costo: `window.__portales()`.
import { puntosDe } from '../motor/lectura';
import { E } from '../nucleo/lienzo';
import { objetoMeta, dibujar, type Cuadro } from '../motor/assets';

const G = globalThis as any; export const portalNuevo = () => !G.__portalViejo;
const W = 120, H = 164, CX = 60, BY = 138, VW = 88, VH = 128;
// ------------------------------------------------------------------ las vistas
let vistas: HTMLCanvasElement | null = null, sitios: Record<string, number> | null = null, pedidas = false, COLS = 10, FILAS = 7; interface Vista { fondo: Uint32Array; frente: Uint32Array } const tiles = new Map<string, Vista | null>();
const raiz = () => './mov/extra/portales/';
export function pedirVistas() { if (pedidas) return; pedidas = true; void (async () => { try { const [j, b] = await Promise.all([fetch(raiz() + 'vistas.json').then((r) => r.json()), fetch(raiz() + 'vistas.webp').then((r) => r.blob()).then((q) => createImageBitmap(q))]); const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d', { willReadFrequently: true })!.drawImage(b, 0, 0); b.close?.(); sitios = j.z; COLS = j.c; FILAS = j.f; vistas = c; } catch { /* sin vistas: la herida va de su color */ } })(); }
/** Las dos capas de la tierra `id`: lo de atrás y lo de adelante (con su máscara), que se corren a distinto paso. */
function vistaDe(id: string): Vista | null {
  const t = tiles.get(id); if (t !== undefined) return t; if (!vistas || !sitios) return null; const i = sitios[id] ?? sitios[id.split('~')[0]]; if (i === undefined) { tiles.set(id, null); return null; }
  const g = vistas.getContext('2d', { willReadFrequently: true })!, x = (i % COLS) * VW, y = Math.floor(i / COLS) * VH, lee = (y0: number) => new Uint32Array(g.getImageData(x, y0, VW, VH).data.buffer), v = { fondo: lee(y), frente: lee(y + FILAS * VH) }; tiles.set(id, v); return v;
}
// ------------------------------------------------------------------ ruido
const h2 = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const NT = 128; let NG: Float32Array, NF: Float32Array;
function ruidos() { if (NG) return; const arma = (cs: [number, number][], s: number) => { const a = new Float32Array(NT * NT); let mn = 9, mx = -9; for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { let v = 0; for (const [c, k] of cs) { const X = (x * c) / NT, Y = (y * c) / NT, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, w = Y - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const q = (i: number, j: number) => h2((i % c) + s, (j % c) + s * 3); v += k * ((q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - w) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * w); } a[y * NT + x] = v; mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < a.length; i++) a[i] = (a[i] - mn) / (mx - mn); return a; }; NG = arma([[6, 0.6], [13, 0.4]], 11); NF = arma([[16, 0.5], [32, 0.32], [64, 0.18]], 37); }
// ------------------------------------------------------------------ las dos formas
interface Forma { n: number; idx: Uint16Array; x: Int8Array; y: Int16Array; sd: Float32Array; raja: Float32Array }
const formas: (Forma | null)[] = [null, null];
/** 0 la ojiva del arco (en las medidas de umbrales.ts), 1 la mandorla del héroe. */
function forma(k: 0 | 1): Forma {
  if (formas[k]) return formas[k]!; const idx: number[] = [], xs: number[] = [], ys: number[] = [], sds: number[] = [], rj = new Float32Array(W * H);
  const sdDe = (x: number, y: number) => { if (k) { const yy = (y + 53) * 0.56, R = 38.5, d = 14.5; return Math.max(Math.hypot(x + d, yy) - R, Math.hypot(x - d, yy) - R) * 1.12; } const u = x / 1.414, z = -y / 1.2247, zz = z - 45, a = 18.2; const s = zz > 0 ? Math.max(Math.hypot(u + a, zz) - 2 * a, Math.hypot(u - a, zz) - 2 * a) : Math.abs(u) - a; return Math.max(s * 1.34, -z * 1.2 - 1); };
  // las rajas del aire: salen del borde, quebradas, cada vez más finas
  for (let i = 0; i < 13; i++) { let a = (i / 13) * 6.283 + h2(i, 5 + k) * 0.4, x = Math.cos(a) * 25, y = -52 + Math.sin(a) * 48; if (!k && y > -26) continue; const L = 9 + h2(i, 9) * 17; for (let q = 0; q < L; q += 0.5) { if (q % 4 < 0.5) a += (h2(i * 31 + q, 3) - 0.5) * 1.1; x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; const X = Math.round(x + CX), Y = Math.round(y + BY); if (X > 0 && Y > 0 && X < W && Y < H) rj[Y * W + X] = Math.max(rj[Y * W + X], 1 - q / L); } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - CX + 0.5, y = j - BY + 0.5, s = sdDe(x, y); if (s < 19 || rj[j * W + i]) { idx.push(j * W + i); xs.push(Math.round(x - 0.5)); ys.push(Math.round(y - 0.5)); sds.push(s); } }
  return formas[k] = { n: idx.length, idx: Uint16Array.from(idx), x: Int8Array.from(xs), y: Int16Array.from(ys), sd: Float32Array.from(sds), raja: rj };
}
// ------------------------------------------------------------------ cada portal vivo
interface Vivo { cv: HTMLCanvasElement; im: ImageData; px: Uint32Array; t: number; piso: HTMLCanvasElement | null; pim: ImageData | null; ppx: Uint32Array | null; tp: number; usado: number; cerca: number }
const vivos = new Map<string, Vivo>(); let n = 0; const ms: number[] = [];
const PW = 124, PH = 64; let traza: { idx: Uint16Array; s: Float32Array; r: Float32Array; a: Float32Array } | null = null;
/** La tracería del piso: dos aros, ocho arquillos apuntados, las runas entre los aros y el ojo del medio, medidos en casillas sobre el piso. */
function tracer() {
  if (traza) return traza; const idx: number[] = [], s: number[] = [], rr: number[] = [], aa: number[] = [];
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const X = i - PW / 2 + 0.5, Y = j - PH / 2 + 0.5, a = (X / 16 + Y / 8) / 2, b = (Y / 8 - X / 16) / 2, r = Math.hypot(a, b), th = Math.atan2(b, a); if (r > 1.92) continue; const linea = (d: number, w: number) => Math.max(0, 1 - Math.abs(d) / w); let k = Math.max(linea(r - 1.84, 0.05), linea(r - 1.5, 0.045), linea(r - 0.42, 0.05));
    const q = ((th / 6.2832) * 8 + 8.5) % 1 - 0.5, lx = q * 6.2832 / 8 * r; // (cada octavo: un arquillo apuntado entre el ojo y el aro)
    const h = r - 0.42; if (r > 0.42 && r < 1.5) { const w = 0.40 * Math.min(1, h / 0.36) * (r < 1.02 ? 1 : Math.sqrt(Math.max(0, 1 - ((r - 1.02) / 0.46) ** 2))); k = Math.max(k, linea(Math.abs(lx) - w, 0.045), r < 0.95 ? linea(lx, 0.03) * 0.7 : 0, linea(Math.hypot(lx, r - 1.12) - 0.13, 0.04)); }
    if (r > 1.56 && r < 1.79) { const c = ((th / 6.2832) * 28 + 56) % 1, i0 = Math.floor((th / 6.2832) * 28 + 56) % 28, v = (r - 1.56) / 0.23, g = h2(i0, 71); k = Math.max(k, Math.abs(c - 0.5) < 0.09 ? 0.95 : 0, g < 0.6 && Math.abs(v - (0.3 + g * 0.6)) < 0.16 && c > 0.3 && c < 0.78 ? 0.9 : 0); }
    if (r < 0.3) k = Math.max(k, linea(Math.hypot(lx * 0, r - 0.2), 0.05) * 0.8); if (k < 0.18) continue; idx.push(j * PW + i); s.push(k); rr.push(r); aa.push(th);
  }
  return traza = { idx: Uint16Array.from(idx), s: Float32Array.from(s), r: Float32Array.from(rr), a: Float32Array.from(aa) };
}
const mez = (a: number, b: number, f: number) => a + (b - a) * f, rgba = (r: number, g: number, b: number, a: number) => ((a & 255) << 24) | ((b > 255 ? 255 : b & 255) << 16) | ((g > 255 ? 255 : g & 255) << 8) | (r > 255 ? 255 : r & 255);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pintar(v: Vivo, k: 0 | 1, zona: string, c: number[], t: number, par: number, abre: number, vida: number) {
  ruidos(); const f = forma(k), px = v.px, V = vistaDe(zona); px.fill(0); const [r0, g0, b0] = c, t1 = t * 9, t2 = t * 46, an = Math.max(0.02, abre);
  for (let q = 0; q < f.n; q++) {
    const x0 = f.x[q], y = f.y[q], o = f.idx[q], x = an < 1 ? x0 / an : x0, sd0 = an < 1 ? f.sd[q] + (Math.abs(x) - Math.abs(x0)) * 1.0 : f.sd[q], n1 = NG[(((y * 1.4 - t1 * 1.7) & 127) << 7) | ((x * 1.4 + 300 + t1) & 127)], sd = sd0 + (n1 - 0.5) * 4.2;
    if (sd < -1.5) {
      // adentro: la otra tierra, corrida por la onda y por donde camina el héroe
      const d = -sd, on = Math.sin(d * 0.42 - t * 4.2) * Math.max(0, 1.7 - d * 0.075), n2 = NF[(((y + t1) & 127) << 7) | ((x * 1.2 + 200) & 127)], dx = (n2 - 0.5) * 5 * Math.max(0.12, 1 - d / 13) + on, dy = (n1 - 0.5) * 5 * Math.max(0.12, 1 - d / 13), bor = Math.max(0, 1 - d / 8.5), ve = Math.max(0, NG[(((y * 0.8 + t1 * 2.6) & 127) << 7) | ((x * 1.9 + 90 - t1) & 127)] - 0.66) * 1.5 * vida;
      let R = r0 * 0.16, Gg = g0 * 0.16, B = b0 * 0.16; if (V) { const w = Math.max(0, Math.min(VH - 1, (y + VH - 8 + dy) | 0)) * VW, u0 = x + VW / 2 + dx; let p = V.frente[w + Math.max(0, Math.min(VW - 1, (u0 + par) | 0))]; if (p >>> 24 < 128) p = V.fondo[w + Math.max(0, Math.min(VW - 1, (u0 + par * 0.36) | 0))]; const lum = 0.86 + 0.34 * vida; R = (p & 255) * lum; Gg = ((p >> 8) & 255) * lum; B = ((p >> 16) & 255) * lum; }
      const e = bor * bor * 0.85 + ve; R = mez(R, r0, Math.min(0.92, e)) + bor * bor * bor * 60; Gg = mez(Gg, g0, Math.min(0.92, e)) + bor * bor * bor * 60; B = mez(B, b0, Math.min(0.92, e)) + bor * bor * bor * 60; px[o] = rgba(R, Gg, B, 255) >>> 0; continue;
    }
    if (sd < 1.5) { const w = 1 - Math.abs(sd) / 1.5, k2 = 0.55 + 0.45 * w; px[o] = rgba(mez(r0, 255, k2), mez(g0, 250, k2), mez(b0, 238, k2), 255) >>> 0; continue; } // (el filamento)
    // afuera: las llamas del borde, en bandas, que lamen hacia arriba
    const ff = NF[(((y * 0.85 + t2) & 127) << 7) | ((x * 1.25 + 256 + (n1 - 0.5) * 9) & 127)] * 1.42 - sd / (6.5 + 5.5 * vida) - 0.34 + (y < -60 ? 0.10 : 0); let hecho = false;
    if (ff > 0) { const b = Math.min(4, (ff * 9 + BAYER[(y & 3) * 4 + (x0 & 3)] / 24) | 0), al = [90, 150, 205, 238, 250][b], q2 = [0.42, 0.72, 1, 1.12, 1.2][b], wh = b >= 3 ? (b - 2) * 0.32 : 0; px[o] = rgba(mez(r0 * q2, 255, wh), mez(g0 * q2, 250, wh), mez(b0 * q2, 235, wh), al) >>> 0; hecho = true; }
    const ra = f.raja[o]; if (!hecho && ra > 0 && an > 0.9) { const lt = ra - (0.35 + 0.3 * Math.sin(t * 2.3 + o * 0.0004)); if (lt > 0) { const w = Math.min(1, ra * 1.2); px[o] = rgba(mez(r0, 255, w * 0.7), mez(g0, 250, w * 0.7), mez(b0, 235, w * 0.7), 70 + 170 * w) >>> 0; } }
  }
  const pon = (X: number, Y: number, R: number, Gg: number, B: number, A: number) => { X = (X + CX) | 0; Y = (Y + BY) | 0; if (X < 0 || Y < 0 || X >= W || Y >= H) return; px[Y * W + X] = rgba(R, Gg, B, A) >>> 0; };
  // las motas que la herida se traga: espiral hacia el ojo, con cola
  for (let i = 0; i < 16; i++) { const q = (t * (0.24 + (i % 5) * 0.05) + i * 0.137) % 1, a = i * 2.4 + q * 5.2, R = (1.75 - 1.6 * q), al = Math.sin(q * 3.14); for (let z = 0; z < 3; z++) { const a2 = a - z * 0.07, R2 = R + z * 0.05, X = Math.cos(a2) * 26 * R2 * an, Y = -52 + Math.sin(a2) * 48 * R2; if (Y > 2) continue; const w = z ? 0.2 : 0.8; pon(X, Y, mez(r0, 255, w), mez(g0, 250, w), mez(b0, 235, w), (al * 255 * (1 - z * 0.3)) | 0); } }
  // los vidrios del portal del héroe: pedazos de vitral con su plomo que giran alrededor de la mandorla
  if (k) for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + t * (0.16 + (i % 3) * 0.02) * (i % 2 ? 1 : 1.12), R = 1.32 + 0.12 * Math.sin(t * 0.9 + i * 1.7) + (1 - an) * 1.1, X = Math.cos(a) * 28 * R, Y = -52 + Math.sin(a) * 47 * R, g = t * (0.5 + h2(i, 2)) + i, tam = 3.2 + h2(i, 4) * 3.4, co = [[214, 38, 34], [40, 74, 190], [236, 158, 40], [34, 138, 74], [150, 44, 168]][i % 5], giro = Math.abs(Math.cos(t * 0.8 + i * 2.1)) * 0.75 + 0.25; if (Y > 6) continue;
    const P: [number, number][] = [0, 1, 2, 3].slice(0, i % 3 ? 3 : 4).map((q, _z, l) => { const w = g + (q / l.length) * 6.283 + h2(i, q + 20) * 0.7, m = tam * (0.7 + h2(i, q + 40) * 0.6); return [X + Math.cos(w) * m * giro, Y + Math.sin(w) * m]; });
    const x0 = Math.floor(Math.min(...P.map((p) => p[0]))), x1 = Math.ceil(Math.max(...P.map((p) => p[0]))), y0 = Math.floor(Math.min(...P.map((p) => p[1]))), y1 = Math.ceil(Math.max(...P.map((p) => p[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let m = 99; for (let q = 0; q < P.length; q++) { const A = P[q], B = P[(q + 1) % P.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; m = Math.min(m, ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) / L); } if (m < -0.2) continue; const lz = 0.62 + 0.5 * giro + ((x - X) * -0.05 + (y - Y) * -0.07), de = giro > 0.93 ? 80 : 0; if (m < 0.75) pon(x, y, 26, 22, 26, 255); else pon(x, y, co[0] * lz + de, co[1] * lz + de, co[2] * lz + de, 226); }
  }
  v.cv.getContext('2d')!.putImageData(v.im, 0, 0);
}
function pintarPiso(v: Vivo, c: number[], t: number, vida: number) {
  const T = tracer(); if (!v.piso) { v.piso = document.createElement('canvas'); v.piso.width = PW; v.piso.height = PH; v.pim = new ImageData(PW, PH); v.ppx = new Uint32Array(v.pim.data.buffer); } const px = v.ppx!; px.fill(0); const [r0, g0, b0] = c;
  for (let q = 0; q < T.idx.length; q++) { const o = T.idx[q], s = T.s[q], r = T.r[q], ola = Math.max(0, Math.sin(r * 4.2 - t * 2.6)), gi = 0.5 + 0.5 * Math.sin(T.a[q] * 3 + t * 0.8 - r * 2), k = s * (0.30 + 0.50 * ola * ola + 0.20 * gi) * (0.45 + 0.55 * vida), w = Math.max(0, k - 0.55) * 1.5; px[o] = rgba(mez(r0, 255, w), mez(g0, 248, w), mez(b0, 225, w), Math.min(250, 40 + k * 250) | 0) >>> 0; if (o + PW < px.length && !px[o + PW]) px[o + PW] = rgba(0, 0, 0, (s * 120) | 0) >>> 0; }
  v.piso.getContext('2d')!.putImageData(v.pim!, 0, 0);
}
/** Cuánto se aclara la piedra del arco en las tierras oscuras (sobre el pasto y la hojarasca se perdía). */
const CLARO: Record<string, number> = { paramo: 0.5, cementerio: 0.45, selva: 0.45, infierno: 0.3, ahogada: 0.4 };
/** Las piedras del arco encendidas por dentro: lo que da a la herida toma su luz (una vez por tierra y color), más en el canto que la mira. */
const cantos = new Map<string, HTMLCanvasElement | null>();
function cantoArco(estilo: string, q: Cuadro, c: number[]): HTMLCanvasElement | null {
  const k = estilo + c.join(), y = cantos.get(k); if (y !== undefined) return y; if (!q.img) return null; const P = puntosDe(q, true); if (P === null) return null; // (en un PC con tarjeta los trae el hilo de lectura: el canto sale uno o dos cuadros después)
  const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; const g = cv.getContext('2d', P ? undefined : { willReadFrequently: true })!; let p: Uint8ClampedArray;
  if (P) p = P; else try { g.drawImage(q.img as CanvasImageSource, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); p = g.getImageData(0, 0, q.w, q.h).data; } catch { cantos.set(k, null); return null; } const W0 = q.w, a = (i: number, j: number) => (i < 0 || j < 0 || i >= W0 || j >= q.h ? 0 : p[(j * W0 + i) * 4 + 3]), out = new ImageData(W0, q.h);
  for (let j = 0; j < q.h; j++) for (let i = 0; i < W0; i++) {
    const o = (j * W0 + i) * 4; if (p[o + 3] < 128) continue; const x = i - q.ax + 0.5, yy = j - q.ay + 0.5, u = x / 1.414, z = -yy / 1.2247, zz = z - 45, A = 18.2, sd = (zz > 0 ? Math.max(Math.hypot(u + A, zz) - 2 * A, Math.hypot(u - A, zz) - 2 * A) : Math.abs(u) - A) * 1.34; if (sd > 30 || sd < -6) continue;
    const L = (p[o] * 0.3 + p[o + 1] * 0.59 + p[o + 2] * 0.11) / 255, s = x > 0 ? -1 : 1, canto = zz > 0 ? (a(i, j + 1) < 60 || a(i + s, j) < 60 ? 1 : 0) : a(i + s, j) < 60 || a(i + s * 2, j) < 60 ? 1 : 0, f = Math.exp(-Math.max(0, sd) / 8) * (0.30 + L * 1.5) * 0.8 + canto * Math.exp(-Math.max(0, sd) / 13) * 0.75; if (f < 0.03) continue;
    const w = canto * 0.4; out.data[o] = Math.min(255, (c[0] + (255 - c[0]) * w)); out.data[o + 1] = Math.min(255, c[1] + (250 - c[1]) * w); out.data[o + 2] = Math.min(255, c[2] + (235 - c[2]) * w); out.data[o + 3] = Math.min(255, f * 255);
  }
  g.clearRect(0, 0, W0, q.h); g.putImageData(out, 0, 0); cantos.set(k, cv); return cv;
}
const halo = new Map<string, HTMLCanvasElement>();
function haloDe(c: number[]) { const k = c.join(); let cv = halo.get(k); if (cv) return cv; cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; const g = cv.getContext('2d')!, r = g.createRadialGradient(48, 48, 4, 48, 48, 48); r.addColorStop(0, `rgba(${c},0.55)`); r.addColorStop(0.4, `rgba(${c},0.2)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 96, 96); halo.set(k, cv); return cv; }
/** Un portal o una salida en (px, py) (el pie, en puntos de pantalla). Devuelve lo que se pinta en cada orden: el piso, lo de atrás y las piedras sueltas. `h` el héroe respecto del
 *  portal en puntos (para el paralaje y para que despierte al acercarse); `abre` 0 a 1 lo que lleva abierto; `estilo` el del arco (sin arco: la mandorla del héroe). */
export function portalVivo(ctx: CanvasRenderingContext2D, id: string, zona: string, px: number, py: number, c: number[], t: number, hx: number, hy: number, abre: number, estilo: string | null): { piso: () => void; herida: () => void; arco: () => void; sueltas: () => void } {
  pedirVistas(); let v = vivos.get(id); if (!v) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const im = new ImageData(W, H); v = { cv, im, px: new Uint32Array(im.data.buffer), t: -9, piso: null, pim: null, ppx: null, tp: -9, usado: n, cerca: 0 }; vivos.set(id, v); if (vivos.size > 8) { let peor: string | null = null, u = 1e9; for (const [k, q] of vivos) if (k !== id && q.usado < u) { u = q.usado; peor = k; } if (peor) vivos.delete(peor); } }
  v.usado = ++n; const dist = Math.hypot(hx, hy * 2), meta = Math.max(0, Math.min(1, (240 - dist) / 150)); v.cerca += (meta - v.cerca) * 0.06; const vida = 0.45 + 0.55 * v.cerca, X = Math.round(px), Y = Math.round(py), V0 = v, paso = E.tactil ? 1 / 14 : 1 / 24;
  return {
    piso: () => { if (t - V0.tp > paso * 1.6 || t < V0.tp) { V0.tp = t; pintarPiso(V0, c, t, vida * Math.min(1, abre * 1.4)); } ctx.save(); ctx.globalAlpha = 0.9 * Math.min(1, abre * 1.3); ctx.drawImage(V0.piso!, X - PW / 2, Y - PH / 2); ctx.restore(); },
    herida: () => {
      if (t - V0.t > paso || t < V0.t) { const m0 = performance.now(); V0.t = t; pintar(V0, estilo ? 0 : 1, zona, c, t, Math.max(-13, Math.min(13, -hx * 0.055)), abre, vida); ms.push(performance.now() - m0); if (ms.length > 90) ms.shift(); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.5 + 0.4 * v!.cerca) * (0.9 + 0.1 * Math.sin(t * 7)) * abre; ctx.drawImage(haloDe(c), X - 82, Y - 134, 164, 176); ctx.restore(); ctx.drawImage(V0.cv, X - CX, Y - BY);
    },
    arco: () => { const m = estilo && objetoMeta('umbral_arco', estilo); if (!m) return; const q = m.f[0] as Cuadro; dibujar(ctx, q, X, Y); const cl = CLARO[estilo!] ?? 0; if (cl && q.img) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = cl; ctx.drawImage(q.img, q.x, q.y, q.w, q.h, X - q.ax, Y - q.ay, q.w, q.h); ctx.restore(); } const g = cantoArco(estilo!, q, c); if (g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = abre * (0.62 + 0.38 * v!.cerca) * (0.88 + 0.12 * Math.sin(t * 6.3 + X)); ctx.drawImage(g, X - q.ax, Y - q.ay); ctx.restore(); } },
    sueltas: () => { if (!estilo) return; for (let i = 0; i < 4; i++) { const m = objetoMeta('umbral_dovela', `${estilo}_${i}`); if (!m) return; const q = m.f[0] as Cuadro, S = [[17, -92], [27, -80], [9, -112], [36, -96]][i], y = Math.sin(t * (0.9 + i * 0.17) + i * 2.1) * 2.6, x = Math.sin(t * 0.5 + i * 1.3) * 1.4; dibujar(ctx, q, X + S[0] + Math.round(x), Y + S[1] + 22 + Math.round(y)); } },
  };
}
/** El arco de cada tierra (las salidas del borde de los mundos abiertos y los pueblos). */
const TIERRA = new Set(['paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial']); export const estiloArco = (tema?: string) => (tema && TIERRA.has(tema) ? tema : 'cementerio');
G.__portales = () => ({ vivos: vivos.size, ms: ms.reduce((a, b) => a + b, 0) / Math.max(1, ms.length), max: Math.max(0, ...ms), vistas: !!vistas, puntos: formas.map((f) => f?.n ?? 0) });
