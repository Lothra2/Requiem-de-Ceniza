// La sangre en el piso (23 dic 2026). Rick: "Mejora escenarios, blood, gore. Hazlo increíble". Antes cada mancha era una calcomanía roja pareja pegada
// encima del piso, siempre igual de fresca. Ahora la sangre ES parte del piso vivo (suelo_vivo.ts): cada trozo lleva por punto cuánta sangre tiene, qué tan
// fresca está y de qué es, y se pinta con el alto del piso:
//  - corre: primero llena las juntas y lo hondo, después tapa la losa; el charco del que cae crece unos segundos y manda dedos por las rendijas;
//  - se tira hacia donde iba el golpe: gotas con cabeza y cola, cada vez más chicas, y una llovizna fina;
//  - brilla mojada: el canto que mira a la luz clarea, el de abajo se hunde, y lo espeso lleva destellos;
//  - se seca: en un minuto pasa del rojo hondo al marrón, sin brillo y con el borde más oscuro;
//  - lo que ya estaba en la zona (los rastros, las huellas y los charcos secos de las escenas) sale del mismo pincel, seco.
// Nada cuesta por cuadro: se estampa una vez y se vuelve a pintar solo el pedazo que cambió. `__sangreVieja` vuelve a las calcomanías.
import type { Juego, Mancha } from '../juego/mundo';
import { alPintar, sueloNuevo, trozoEn, trozosVivos, type TrozoVivo } from './suelo_vivo';
import { N_TROZO as N } from './suelo_pintor';
import { mancharMuro } from './sangre_muro';

const G = globalThis as any;
export const sangreViva = () => !G.__sangreVieja && sueloNuevo();
/** Lo que un trozo guarda de la sangre: espesor (6 bits) con su paleta (2 bits), frescura, la imagen final y el pedazo por repintar. */
interface Capa { sg: Uint8Array; fr: Uint8Array; fin: Uint32Array; im: ImageData; x0: number; y0: number; x1: number; y1: number; bx0: number; by0: number; bx1: number; by1: number; v: number }
const capas = new WeakMap<TrozoVivo, Capa>();
function capaDe(t: TrozoVivo): Capa | null {
  let c = capas.get(t); if (c && c.v === t.v) return c; if (!t.px || !t.cv) return null;
  const fin = t.px.slice(); c = { sg: new Uint8Array(N * N), fr: new Uint8Array(N * N), fin, im: new ImageData(new Uint8ClampedArray(fin.buffer), N, N), x0: N, y0: N, x1: -1, y1: -1, bx0: N, by0: N, bx1: -1, by1: -1, v: t.v }; capas.set(t, c); return c;
}

// ------------------------------------------------------------------ azar y ruido
const h2 = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vn(x: number, y: number): number { const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; }
const azar = (s: number) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const NF = 128; let FINO: Float32Array | null = null;
const fino = () => { if (FINO) return FINO; FINO = new Float32Array(NF * NF); for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) { let s = 0; for (const [c, k] of [[8, 0.5], [21, 0.3], [64, 0.2]]) { const f = c / NF, X = x * f, Y = y * f, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a: number, b: number) => h2((a % c) + c * 7, (b % c) + c * 13); s += k * ((h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v); } FINO[y * NF + x] = s - 0.5; } return FINO; };

// ------------------------------------------------------------------ el pincel: todo en unidades del piso (16 por celda)
type Forma = (a: number, b: number, X: number, Y: number) => number;
/** Recorre los puntos de un óvalo girado (centro u, v; medio largo L, medio ancho A) en los trozos que toca y deja el espesor que diga `f` (0 a 1). */
function pincel(u0: number, v0: number, ang: number, L: number, A: number, f: Forma, frescura: number, pal: number, solo: TrozoVivo | null, suma = false) {
  const R = Math.max(L, A) * 1.05, cs = Math.cos(ang), sn = Math.sin(ang), X0 = u0 - v0, Y0 = (u0 + v0) / 2, ex = R * 1.42, ey = R * 0.71, xa = Math.floor(X0 - ex), xb = Math.ceil(X0 + ex), ya = Math.floor(Y0 - ey), yb = Math.ceil(Y0 + ey), F = fino();
  for (let ty = Math.floor(ya / N); ty <= Math.floor(yb / N); ty++) for (let tx = Math.floor(xa / N); tx <= Math.floor(xb / N); tx++) {
    const t = solo ? (solo.tx === tx && solo.ty === ty ? solo : null) : trozoEn(tx * N, ty * N); if (!t || !t.alto || !t.px) continue; const c = capaDe(t); if (!c) continue; const al = t.alto, px = t.px;
    const i0 = Math.max(0, xa - tx * N), i1 = Math.min(N - 1, xb - tx * N), j0 = Math.max(0, ya - ty * N), j1 = Math.min(N - 1, yb - ty * N); let toco = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = tx * N + i, Y = ty * N + j, du = Y + X / 2 + 0.75 - u0, dv = Y - X / 2 + 0.25 - v0, a = (du * cs + dv * sn) / L, b = (-du * sn + dv * cs) / A; if (a < -1.1 || a > 1.1 || b < -1.1 || b > 1.1) continue;
      const o = j * N + i, h = al[o]; if (h === 255 || (px[o] >>> 24) < 250) continue; let e = f(a, b, X, Y); if (e <= 0) continue;
      // corre a lo hondo: la junta se llena, lo alto de la piedra apenas se tiñe
      const hn = h / 127; e = e * (1.34 - 0.62 * hn) - 0.10 * hn + F[((Y * 2) & 127) * NF + (X & 127)] * 0.16; if (e <= 0.02) continue; if (e > 1) e = 1;
      const v = c.sg[o], eA = (v >> 2) / 63, eN = suma ? Math.min(1, eA + e * 0.6) : Math.max(eA, e); if (e < eA * 0.4 && frescura <= c.fr[o]) continue;
      c.sg[o] = (Math.round(eN * 63) << 2) | (e >= eA * 0.55 ? pal : v & 3); if (frescura > c.fr[o]) c.fr[o] = frescura; toco = true;
      if (i < c.x0) c.x0 = i; if (i > c.x1) c.x1 = i; if (j < c.y0) c.y0 = j; if (j > c.y1) c.y1 = j;
    }
    if (toco) { c.bx0 = Math.min(c.bx0, c.x0); c.by0 = Math.min(c.by0, c.y0); c.bx1 = Math.max(c.bx1, c.x1); c.by1 = Math.max(c.by1, c.y1); }
  }
}
/** Una gota tirada: cabeza redonda adelante y cola atrás. */
const lagrima: Forma = (a, b) => { const w = Math.sqrt(Math.max(0, 1 - a * a)) * (0.62 + 0.38 * a); return w <= 0 ? 0 : Math.max(0, 1 - Math.abs(b) / w) * 1.5 + 0.25 - (Math.abs(b) > w ? 9 : 0); };
const redonda: Forma = (a, b) => { const d = Math.hypot(a, b); return d >= 1 ? 0 : 0.35 + (1 - d) * 1.4; };
/** El charco: borde con dedos, y `k` (0 a 1) cuánto lleva crecido. Lo hondo se moja antes que lo alto (lo resuelve el pincel con el alto). */
const charco = (k: number, s: number): Forma => (a, b, X, Y) => {
  const d = Math.hypot(a, b), an = Math.atan2(b, a), R = k * (0.56 + 0.36 * vn(Math.cos(an) * 1.7 + s * 3.1 + 9, Math.sin(an) * 1.7 + s * 1.7 + 9) + 0.20 * vn(Math.cos(an) * 5 + s, Math.sin(an) * 5 + 20)) + (vn(X * 0.13 + s, Y * 0.26) - 0.5) * 0.22 + (vn(X * 0.37, Y * 0.74 + s) - 0.5) * 0.10;
  if (d > R + 0.24) return 0; if (d > R + 0.02) return 0.20 * (1 - (d - R) / 0.24); return Math.min(1, (R + 0.05 - d) * 3.0 + 0.16) * (0.84 + 0.16 * vn(X * 0.21 + 40, Y * 0.42)); };

const PAL: Record<string, number> = { rojo: 0, negro: 1, verde: 2 };
/** Estampa una mancha del juego. `k` es cuánto creció el charco. `solo`: en un trozo recién pintado, sin tocar los demás. */
function estampar(m: Mancha, k: number, frescura: number, solo: TrozoVivo | null) {
  const u = m.x * 16, v = m.y * 16, pal = PAL[m.pal ?? (m.color && /^#[0-3][0-9a-f][4-9a-f]/i.test(m.color) && !/^#[4-9a-f]/i.test(m.color) ? 'verde' : 'rojo')] ?? 0, s = (m.sem ?? 0) + Math.floor(m.x * 13 + m.y * 7), r = azar(s * 97 + 5), an = m.ang ?? r() * 6.283;
  if (m.forma === 'charco') { const R = (m.rmax ?? m.r) * 15; pincel(u, v, r() * 6.283, R * 1.25, R, charco(k, s % 17), frescura, pal, solo); return; }
  if (m.forma === 'gota') { const R = 1.4 + m.r * 9; pincel(u, v, 0, R, R, redonda, frescura, pal, solo); if (r() < 0.6) pincel(u + (r() - 0.5) * 9, v + (r() - 0.5) * 9, 0, 1.2, 1.2, redonda, frescura, pal, solo); return; }
  if (m.forma === 'rastro') { for (let i = 0; i < 3; i++) { const q = 1.4 + r() * 2.2 + m.r * 5; pincel(u + (r() - 0.5) * 9, v + (r() - 0.5) * 9, an, q * (1.2 + r()), q, lagrima, frescura, pal, solo); } return; }
  // la salpicadura: el golpe grande, las gotas que salen en abanico cada vez más chicas y la llovizna
  const q = Math.max(0.3, m.rmax ?? m.r), c = Math.cos(an), n = Math.sin(an), largo = q * 30; pincel(u + c * q * 3, v + n * q * 3, an, q * 13, q * 7.5, charco(1, s % 13), frescura, pal, solo);
  const nG = 7 + Math.round(q * 12); for (let i = 0; i < nG; i++) { const t = Math.pow(r(), 0.8), d = q * 5 + t * largo, ab = (r() - 0.5) * (0.5 + 0.5 * (1 - t)) * 1.1, ca = Math.cos(an + ab), sa = Math.sin(an + ab), g = (1 - t * 0.72) * (1.1 + r() * 2.4) * (0.6 + q * 0.7); pincel(u + ca * d, v + sa * d, an + ab, g * (1.35 + t * 1.6), g, lagrima, frescura, pal, solo); }
  for (let i = 0; i < 6 + q * 8; i++) { const d = q * 6 + r() * largo * 1.25, ab = (r() - 0.5) * 1.5; pincel(u + Math.cos(an + ab) * d, v + Math.sin(an + ab) * d, 0, 0.9, 0.9, redonda, frescura, pal, solo); }
}

// ------------------------------------------------------------------ el color
const hex = (l: string[]) => l.map((q) => [parseInt(q.slice(1, 3), 16), parseInt(q.slice(3, 5), 16), parseInt(q.slice(5, 7), 16)]);
/** De lo hondo a lo que brilla, fresca y seca, por paleta; y el tinte de la película fina. */
const FRESCA = [hex(['#0f0102', '#1f0304', '#360507', '#50080a', '#6e0d0d', '#921714', '#bd3428', '#ea8a78']), hex(['#050508', '#0c0b11', '#16141d', '#22202b', '#312d3c', '#403b4d', '#565167', '#7f7b92']), hex(['#070b02', '#101a04', '#1c2d07', '#2c450b', '#406211', '#5c861a', '#86b52f', '#cfe88a'])];
const SECA = [hex(['#0c0302', '#170605', '#230a07', '#30100b', '#3e160f', '#4d1e15', '#5c281d', '#6b3326']), hex(['#060606', '#0d0c0d', '#151415', '#1e1c1e', '#282528', '#332f33', '#3e3a3e', '#4a454a']), hex(['#090b04', '#121608', '#1c220d', '#272f13', '#333d1a', '#404b22', '#4e592b', '#5c6735'])];
const FINA = [[0.62, 0.17, 0.14], [0.42, 0.40, 0.48], [0.46, 0.62, 0.24]], FINAS = [[0.60, 0.36, 0.28], [0.52, 0.50, 0.52], [0.58, 0.62, 0.42]];
function tono(R: number[][], t: number, o: number[]) { t = t < 0 ? 0 : t > 1 ? 1 : t; const q = t * 7, i = q >= 7 ? 6 : q | 0, f = q - i, a = R[i], b = R[i + 1]; o[0] = a[0] + (b[0] - a[0]) * f; o[1] = a[1] + (b[1] - a[1]) * f; o[2] = a[2] + (b[2] - a[2]) * f; }
const cA = [0, 0, 0], cB = [0, 0, 0];
/** Pinta el pedazo que cambió: la película fina tiñe el piso, lo espeso lo tapa con su menisco y su brillo. */
function componer(t: TrozoVivo, c: Capa) {
  const { sg, fr, fin } = c, px = t.px!, al = t.alto!, F = fino(), x0 = Math.max(0, c.x0 - 1), y0 = Math.max(0, c.y0 - 1), x1 = Math.min(N - 1, c.x1 + 1), y1 = Math.min(N - 1, c.y1 + 1); c.x0 = c.y0 = N; c.x1 = c.y1 = -1; if (x1 < x0 || y1 < y0) return;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const o = j * N + i, v = sg[o]; if (!(v >> 2)) continue; const e = (v >> 2) / 63, p = v & 3, f = fr[o] / 255, B = px[o], bR = B & 255, bG = (B >> 8) & 255, bB = (B >> 16) & 255;
    const iz = i > 0 ? sg[o - 1] >> 2 : v >> 2, de = i < N - 1 ? sg[o + 1] >> 2 : v >> 2, ar = j > 0 ? sg[o - N] >> 2 : v >> 2, ab = j < N - 1 ? sg[o + N] >> 2 : v >> 2, ex = (de - iz) / 63, ey = (ab - ar) / 63, X = t.tx * N + i, Y = t.ty * N + j;
    const lum = (bR * 0.3 + bG * 0.59 + bB * 0.11) / 255, sombra = 0.62 + Math.min(0.55, lum * 1.25), borde = Math.max(Math.abs(ex), Math.abs(ey));
    // fresca: honda en el medio, clara en el canto de arriba a la izquierda, con destellos acostados
    let q = 0.55 - e * 0.27 + (ex * 0.30 + ey * 0.62) * (0.35 + 0.65 * f) + F[((Y * 3) & 127) * NF + ((X >> 1) & 127)] * 0.10; if (f > 0.45 && e > 0.5) { const g = F[((Y * 5 + 31) & 127) * NF + ((X >> 1) & 127)] + (ex * 0.2 + ey * 0.5); if (g > 0.245) q += 0.34 * (f - 0.3); }
    tono(FRESCA[p] ?? FRESCA[0], q, cA); tono(SECA[p] ?? SECA[0], 0.60 - e * 0.34 - borde * 0.45 + F[((Y * 3) & 127) * NF + (X & 127)] * 0.22, cB); const T0 = FINA[p] ?? FINA[0], T1 = FINAS[p] ?? FINAS[0];
    const gr = f < 0.35 && e > 0.3 ? Math.abs(vn(X * 0.16 + 7, Y * 0.32) - 0.5) + F[((Y * 2) & 127) * NF + (X & 127)] * 0.25 : 1, k = e < 0.14 ? 0 : e > 0.52 ? 1 : (e - 0.14) / 0.38, tapa = k * k * (3 - 2 * k) * (0.74 + 0.23 * f) * (gr < 0.028 ? 0.45 : 1), fina = Math.min(1, e * 3.2);
    let R = 0, Gv = 0, Bl = 0; for (let ch = 0; ch < 3; ch++) { const b = ch === 0 ? bR : ch === 1 ? bG : bB, liq = (cB[ch] + (cA[ch] - cB[ch]) * f) * sombra, del = b * (1 + ((T1[ch] + (T0[ch] - T1[ch]) * f) - 1) * fina), z = del + (liq - del) * tapa; if (ch === 0) R = z; else if (ch === 1) Gv = z; else Bl = z; }
    fin[o] = (0xff000000 | ((Bl > 255 ? 255 : Bl | 0) << 16) | ((Gv > 255 ? 255 : Gv | 0) << 8) | (R > 255 ? 255 : R | 0)) >>> 0;
  }
  t.cv!.getContext('2d')!.putImageData(c.im, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); void al;
}

// ------------------------------------------------------------------ la vida de cada mancha
interface Estado { k: number; t: number }
const estados = new WeakMap<Mancha, Estado>(); let juego: Juego | null = null, turno = 0, tSeca = 0;
const DURA = 62; // segundos hasta quedar seca
const frescuraDe = (edad: number) => Math.round(255 * Math.max(0, 1 - Math.max(0, edad - 6) / DURA));
/** Las que se dibujan acá (sangre con forma) no pasan por el dibujo de siempre. */
export const esDelPiso = (m: Mancha) => m.tipo === 'sangre' && !!m.forma && sangreViva();
/** Los charcos y rastros que ya estaban en la zona: qué pincel los hace. Los que traen huesos, manos o letras siguen con su dibujo. */
const DIR: Record<string, number> = { e: 0, se: 1, s: 2, so: 3, o: 4, no: 5, n: 6, ne: 7 };
const angDe = (d: string) => { const a = (DIR[d] ?? 0) * Math.PI / 4, sx = Math.cos(a), sy = Math.sin(a); return Math.atan2(sy * 2 - sx, sx + sy * 2); };
export const esSangreFija = (id: string, v: string) => (id === 'cri_sangre_seca' && /^(charco|rastro|salpicadura)$/.test(v)) || /^gore_(huellas|gotas|rastro|sangre_seca|charco)$/.test(id) || (id === 'inf2_sangre' && v === 'charca') || id === 'mon_charco_sangre';
function fijas(j: Juego, solo: TrozoVivo) {
  const x0 = solo.tx * N - 90, x1 = x0 + N + 180, y0 = solo.ty * N - 60, y1 = y0 + N + 120;
  for (const o of j.zona.objetos) {
    const X = (o.cx - o.cy) * 16, Y = (o.cx + o.cy + 1) * 8; if (X < x0 || X > x1 || Y < y0 || Y > y1 || !esSangreFija(o.id, o.v)) continue; const u = (o.cx + 0.5) * 16, v = (o.cy + 0.5) * 16, s = Math.floor(o.cx * 31 + o.cy * 17), r = azar(s + 3), d = o.v.split('_').pop() ?? 'e';
    if (o.id === 'gore_huellas') { const a = angDe(d), c = Math.cos(a), n = Math.sin(a); for (let i = 0; i < 9; i++) { const q = (i - 4) * 9.5, l = i % 2 ? 2.6 : -2.6, f = 1 - i * 0.09; if (r() < 0.08) continue; pincel(u + c * q - n * l, v + n * q + c * l, a, 3.6, 1.7, (x, y) => redonda(x, y, 0, 0) * f * 0.62, 24, 0, solo); pincel(u + c * (q - 4.4) - n * l, v + n * (q - 4.4) + c * l, a, 1.5, 1.3, (x, y) => redonda(x, y, 0, 0) * f * 0.6, 24, 0, solo); } }
    else if (o.id === 'gore_rastro' || (o.id === 'cri_sangre_seca' && o.v === 'rastro')) { const a = o.id === 'gore_rastro' ? angDe(d) : r() * 6.283, c = Math.cos(a), n = Math.sin(a), L = o.id === 'gore_rastro' ? 40 : 20; for (const l of [-3.2, 2.6]) pincel(u - n * l, v + c * l, a, L, 3.4 + r() * 1.6, (x, y, X2, Y2) => { const w = 0.55 + 0.45 * vn(x * 5 + s, l), z = 1 - Math.abs(y) / w; return z <= 0 ? 0 : z * (0.42 + 0.45 * vn(x * 9, X2 * 0.02 + Y2 * 0.05)) * (1 - Math.max(0, Math.abs(x) - 0.7) * 3); }, 30, 0, solo); for (let i = 0; i < 6; i++) pincel(u + (r() - 0.5) * L * 1.6 * Math.abs(c) + (r() - 0.5) * 10, v + (r() - 0.5) * L * 1.6 * Math.abs(n) + (r() - 0.5) * 10, a, 2, 1.4, redonda, 30, 0, solo); }
    else if (o.id === 'gore_gotas') { for (let i = 0; i < 9; i++) { const q = 0.9 + r() * 2.2; pincel(u + (r() - 0.5) * 36, v + (r() - 0.5) * 36, 0, q, q, redonda, 40, 0, solo); } }
    else if (o.v === 'salpicadura') estampar({ x: u / 16, y: v / 16, r: 0.75, color: '', t: 0, tipo: 'sangre', forma: 'salpicadura', ang: r() * 6.283, sem: s % 97, pal: 'rojo' }, 1, 34, solo);
    else { const R = o.id === 'gore_charco' || o.id === 'inf2_sangre' ? 1.25 : o.id === 'cri_sangre_seca' ? 0.9 : 1.05; estampar({ x: u / 16, y: v / 16, r: R, rmax: R, color: '', t: 0, tipo: 'sangre', forma: 'charco', sem: s % 97, pal: 'rojo' }, 1, o.id === 'gore_charco' ? 120 : 46, solo); }
  }
}
/** Un trozo recién pintado: vuelve a ponerle la sangre que le toca. */
alPintar.f = (t) => {
  const j = juego; if (!j || !sangreViva()) return; const x0 = t.tx * N - 80, x1 = x0 + N + 160, y0 = t.ty * N - 50, y1 = y0 + N + 100; fijas(j, t);
  for (const m of j.manchas) { if (m.tipo !== 'sangre' || !m.forma) continue; const X = (m.x - m.y) * 16, Y = (m.x + m.y) * 8; if (X < x0 || X > x1 || Y < y0 || Y > y1) continue; const q = estados.get(m); if (!q) continue; estampar(m, q.k, frescuraDe(j.t - q.t), t); }
  const c = capas.get(t); if (c && c.v === t.v && c.x1 >= 0) componer(t, c);
};
/** Una vez por cuadro, antes de pintar el piso: estampa lo nuevo, hace crecer los charcos y seca de a un trozo. */
export function sangreCuadro(j: Juego) {
  juego = j; if (!sangreViva()) return; let hubo = sueltas; sueltas = false;
  for (const m of j.manchas) {
    if (m.tipo !== 'sangre' || !m.forma) continue; let q = estados.get(m);
    if (!q) { q = { k: m.forma === 'charco' ? 0 : 1, t: j.t }; estados.set(m, q); if (m.forma !== 'charco') { estampar(m, 1, 255, null); hubo = true; if (m.forma === 'salpicadura' && (m.rmax ?? m.r) > 0.42 && m.ang !== undefined) mancharMuro(j.zona, m.x - Math.cos(m.ang) * 0.5, m.y - Math.sin(m.ang) * 0.5, m.ang, m.rmax ?? m.r, PAL[m.pal ?? 'rojo'] ?? 0, j.t, (m.sem ?? 0) + Math.floor(m.x * 37)); continue; } }
    if (m.forma === 'charco' && q.k < 1) { const ed = j.t - q.t, k = Math.min(1, 0.22 + 0.78 * (1 - Math.pow(1 - Math.min(1, ed / 4.5), 2.2))); if (k - q.k > 0.035 || k >= 1) { q.k = k; estampar(m, k, 255, null); hubo = true; } }
  }
  if (hubo) for (const t of trozosVivos()) { const c = capas.get(t); if (c && c.v === t.v && c.x1 >= 0 && t.cv) componer(t, c); }
  // el secado: cada 2,5 s le toca a los trozos con sangre fresca, de a uno por cuadro
  if (j.t - tSeca > 2.5 || j.t < tSeca) { tSeca = j.t; turno = 1; }
  if (turno) { let n = 0, hecho = false; for (const t of trozosVivos()) { n++; if (n < turno) continue; turno = n + 1; const c = capas.get(t); if (!c || c.v !== t.v || !t.cv || c.bx1 < 0) continue; const { fr, sg } = c; let vivo = false; for (let y = c.by0; y <= c.by1; y++) for (let x = c.bx0; x <= c.bx1; x++) { const o = y * N + x; if (sg[o] && fr[o]) { fr[o] = fr[o] > 10 ? fr[o] - 10 : 0; vivo = true; } } if (vivo) { c.x0 = c.bx0; c.y0 = c.by0; c.x1 = c.bx1; c.y1 = c.by1; componer(t, c); hecho = true; } if (hecho) break; } if (!hecho) turno = 0; }
}
/** Una gota suelta que cae del aire (no se guarda como mancha: se va con el trozo). */
let sueltas = false; export function gotaPiso(x: number, y: number, pal: number) { if (!sangreViva()) return; const q = 0.9 + Math.random() * 1.5; pincel(x * 16, y * 16, 0, q, q, redonda, 255, pal, null); sueltas = true; }
/** De qué es la sangre de ese color (-1 si no es sangre: astillas de hueso, polvo). */
export function palDe(c: string): number { const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16); if (r > 150 && g > 110) return -1; if (g > r * 1.25) return 2; if (r > g * 1.7) return 0; return r < 90 ? 1 : -1; }
/** Cuánta sangre fresca hay en ese punto del piso (0 a 1, celdas): las botas que la pisan dejan huella (ambiente.ts). */
export function sangreEn(x: number, y: number): { e: number; pal: number } | null {
  if (!sangreViva()) return null; const X = Math.floor((x - y) * 16), Y = Math.floor((x + y) * 8), t = trozoEn(X, Y); if (!t) return null; const c = capas.get(t); if (!c || c.v !== t.v) return null; const o = (Y - t.ty * N) * N + X - t.tx * N, v = c.sg[o]; return (v >> 2) > 22 && c.fr[o] > 70 ? { e: (v >> 2) / 63, pal: v & 3 } : null;
}
/** Una huella de bota con sangre: suela y taco. `f` cuánta queda (0 a 1). */
export function huellaSangre(x: number, y: number, ang: number, f: number, pal: number) {
  if (!sangreViva()) return; const u = x * 16, v = y * 16, c = Math.cos(ang), n = Math.sin(ang); pincel(u + c * 1.4, v + n * 1.4, ang, 3.3, 1.7, (a, b) => redonda(a, b, 0, 0) * f, 235, pal, null); pincel(u - c * 3, v - n * 3, ang, 1.5, 1.3, (a, b) => redonda(a, b, 0, 0) * f * 0.9, 235, pal, null);
}
G.__sangre = () => { let conSangre = 0, puntos = 0; for (const t of trozosVivos()) { const c = capas.get(t); if (!c) continue; conSangre++; for (let i = 0; i < c.sg.length; i++) if (c.sg[i] >> 2) puntos++; } return { conSangre, puntos }; };
