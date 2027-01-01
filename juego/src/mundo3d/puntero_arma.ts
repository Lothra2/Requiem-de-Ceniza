// Los cuadros del puntero (puntero3d.ts). La garra viene esculpida y alumbrada del taller (herramientas/acto3d/puntero_garra.py y puntero_empaca.py): el hierro, cuánto arde cada punto y lo que la brasa alumbra, por separado. Acá se
// juntan como en una mesa de luz: la temperatura pone el color (como un hierro al rojo), la brasa tiñe el hierro que tiene cerca, y todo se achica en luz lineal a los puntos justos de la pantalla, con su canto oscuro para la arena y la
// nieve. Por eso respira, cambia de elemento y sirve para cualquier tamaño sin guardar cientos de dibujos.
import DATOS from './puntero_datos.json';
import type { Elem } from './puntero_colores';
import { rampa } from './puntero_colores';

type Lam = [number, number, number, number, number, number]; // x, y, ancho, alto en el atlas, y dónde va su esquina medida desde la punta
const LAM = DATOS.t as unknown as Record<string, Lam>, R = DATOS.r as number;
export interface Cuadro {
  pose: string; /** cuánto arde: 0 apagada, 1 la de siempre */ k: number; el: Elem;
  /** la punta con hielo o con sangre, y si va de otro color (la sangre vuelta veneno) */ parche?: string; tinte?: 'veneno';
  /** lámina, color y cuánto */ fuego?: [string, Elem, number]; /** lámina y cuánto */ humo?: [string, number];
  /** chispitas propias: x, y (unidades desde la punta), tamaño y cuánto arde */ motas?: [number, number, number, number][]; /** el destello de la luz */ estrella?: number;
}
export interface Hecho { c: HTMLCanvasElement; /** puntos del aparato */ w: number; h: number; /** la punta, en puntos CSS enteros */ hx: number; hy: number }
export const claveDe = (c: Cuadro): string => [c.pose, c.k.toFixed(2), c.el, c.parche ?? '', c.tinte ?? '', c.fuego?.join('') ?? '', c.humo?.join('') ?? '', c.estrella?.toFixed(2) ?? '', c.motas?.map((m) => m.map((v) => v.toFixed(1)).join('_')).join('|') ?? ''].join(';');

const LIN = new Float32Array(256), ESC = new Float32Array(256), LUZ = new Float32Array(256), SRGB = new Uint8Array(4097);
for (let i = 0; i < 256; i++) { const v = i / 255, l = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; LIN[i] = l; ESC[i] = -Math.log(1 - Math.min(0.985, l)) / 1.25; LUZ[i] = -Math.log(1 - Math.min(0.985, l)) / 0.9; }
for (let i = 0; i <= 4096; i++) { const x = i / 4096; SRGB[i] = Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)); }
const ALZA = new Float32Array(4097); for (let i = 0; i <= 4096; i++) ALZA[i] = 1 - Math.exp(-1.25 * (i / 512));
const alza = (x: number) => (x <= 0 ? 0 : x >= 8 ? 1 : ALZA[(x * 512) | 0]);

/** Los pesos para achicar de `n` puntos a `s`, con el punto `ce` del dibujo en el punto `cs` de la salida. */
function pesos(n: number, s: number, f: number, ce: number, cs: number): { a: Int16Array; n: Uint8Array; w: Float32Array; m: number } {
  const r = Math.max(0.8, f * 0.64), m = Math.ceil(r * 2) + 1, a = new Int16Array(s), k = new Uint8Array(s), w = new Float32Array(s * m);
  for (let i = 0; i < s; i++) { const c = ce + (i + 0.5 - cs) * f, i0 = Math.max(0, Math.ceil(c - r - 0.5)); a[i] = i0; let t = 0, q = 0; for (; q < m && i0 + q < n; q++) { const x = Math.abs(i0 + q + 0.5 - c) / r; if (x >= 1) { if (i0 + q + 0.5 > c) break; continue; } const v = 1 - x * x * (3 - 2 * x); w[i * m + q] = v; t += v; } k[i] = q; void t; const to = f >= 1 ? f * 0.64 : t; if (to > 0) for (let z = 0; z < q; z++) w[i * m + z] /= Math.max(to, t); }
  return { a, n: k, w, m };
}
function achica(b: Float32Array, C: number, w: number, h: number, sw: number, sh: number, X: ReturnType<typeof pesos>, Y: ReturnType<typeof pesos>): Float32Array {
  const t = new Float32Array(sw * h * C), o = new Float32Array(sw * sh * C);
  for (let y = 0; y < h; y++) for (let i = 0; i < sw; i++) { const u = (y * sw + i) * C; for (let q = 0; q < X.n[i]; q++) { const p = X.w[i * X.m + q]; if (!p) continue; const v = (y * w + X.a[i] + q) * C; for (let c = 0; c < C; c++) t[u + c] += b[v + c] * p; } }
  for (let j = 0; j < sh; j++) for (let q = 0; q < Y.n[j]; q++) { const p = Y.w[j * Y.m + q]; if (!p) continue; const v = (Y.a[j] + q) * sw * C, u = j * sw * C; for (let i = 0; i < sw * C; i++) o[u + i] += t[v + i] * p; }
  return o;
}
/** Desenfoque de caja, dos pasadas: el resplandor y la sombra. */
function borra(b: Float32Array, C: number, w: number, h: number, r: number): Float32Array {
  let a = b, o = b; const n = Math.max(1, Math.round(r)), d = 1 / (2 * n + 1);
  for (let p = 0; p < 4; p++) { const L = p & 1 ? w : h, M = p & 1 ? h : w, sl = p & 1 ? C : w * C, sm = p & 1 ? w * C : C; o = new Float32Array(b.length); for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) { const o0 = l * sl + c; let s = 0; for (let i = 0; i < n && i < M; i++) s += a[o0 + i * sm]; for (let i = 0; i < M; i++) { if (i + n < M) s += a[o0 + (i + n) * sm]; if (i > n) s -= a[o0 + (i - n - 1) * sm]; o[o0 + i * sm] = s * d; } } a = o; }
  return o;
}
/** Una lámina de hierro ya leída del atlas: solo sus puntos con algo, su color en luz de verdad, cuánto le llega de la brasa y cuánto arde. Se lee una vez y sirve para todos los cuadros de esa pose. */
interface Capa { n: number; w: number; o: Uint32Array; a: Float32Array; c: Float32Array; l: Float32Array; h: Float32Array }

export class Armador {
  private px: Uint8ClampedArray; private an: number; private capas = new Map<string, Capa>(); /** cuántos se armaron y cuánto llevó (para medir) */ hechos = 0; ms = 0;
  constructor(d: ImageData) { this.px = d.data; this.an = d.width; }
  static async trae(url: string): Promise<Armador> {
    const im = new Image(); im.decoding = 'async'; await new Promise<void>((ok, no) => { im.onload = () => ok(); im.onerror = () => no(new Error('sin puntero')); im.src = url; });
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0); return new Armador(x.getImageData(0, 0, c.width, c.height));
  }
  static hay = (n: string) => !!LAM[n];
  private capa(nom: string, hn: string, ln: string): Capa {
    const cl = nom + hn; let K = this.capas.get(cl); if (K) return K; const l = LAM[nom], px = this.px, an = this.an, lz = LAM[ln], hi = LAM[hn], n = l[2] * l[3], o = new Uint32Array(n), a = new Float32Array(n), c = new Float32Array(n * 3), L = new Float32Array(n), H = new Float32Array(n), lx = lz ? lz[4] - l[4] : 0, ly = lz ? lz[5] - l[5] : 0, hx = hi ? Math.round(hi[4] - l[4]) : 0, hy = hi ? Math.round(hi[5] - l[5]) : 0; let m = 0;
    for (let j = 0; j < l[3]; j++) for (let i = 0; i < l[2]; i++) {
      const s = ((l[1] + j) * an + l[0] + i) * 4, al = px[s + 3] / 255; if (al <= 0.01) continue; o[m] = j * l[2] + i; a[m] = al; c[m * 3] = ESC[px[s]]; c[m * 3 + 1] = ESC[px[s + 1]]; c[m * 3 + 2] = ESC[px[s + 2]];
      if (hi) { const x = i - hx, y = j - hy; if (x >= 0 && y >= 0 && x < hi[2] && y < hi[3]) H[m] = px[((hi[1] + y) * an + hi[0] + x) * 4] / 255; }
      if (lz) { const p = (i + 0.5 - lx) / 2 - 0.5, q = (j + 0.5 - ly) / 2 - 0.5, I = Math.floor(p), J = Math.floor(q), f = p - I, g = q - J; let t = 0; for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const X = I + u, Y = J + v; if (X < 0 || Y < 0 || X >= lz[2] || Y >= lz[3]) continue; t += LUZ[px[((lz[1] + Y) * an + lz[0] + X) * 4]] * (u ? f : 1 - f) * (v ? g : 1 - g); } L[m] = t; }
      m++;
    }
    K = { n: m, w: l[2], o: o.slice(0, m), a: a.slice(0, m), c: c.slice(0, m * 3), l: L.slice(0, m), h: H.slice(0, m) }; this.capas.set(cl, K); return K;
  }
  /** Arma un cuadro. `u`: puntos CSS por unidad (1 es el mediano a 1080). `d`: puntos del aparato por punto CSS. */
  arma(q: Cuadro, u: number, d: number): Hecho {
    const t0 = performance.now(), P = LAM[q.pose], px = this.px, an = this.an, usa: Lam[] = [P]; if (q.parche) usa.push(LAM[q.parche]); if (q.fuego) usa.push(LAM[q.fuego[0]]); if (q.humo) usa.push(LAM[q.humo[0]]);
    const aire = Math.ceil((2.2 + 1.6 * Math.min(1, q.k)) * R), xf = P[4] - Math.floor(P[4]), yf = P[5] - Math.floor(P[5]); let x0 = 0, y0 = 0, x1 = 0, y1 = 0; for (const l of usa) { x0 = Math.min(x0, l[4]); y0 = Math.min(y0, l[5]); x1 = Math.max(x1, l[4] + l[2]); y1 = Math.max(y1, l[5] + l[3]); } if (q.k > 0.05 || q.estrella) { const r = (q.estrella ? 6.5 : 4.5) * R; x0 = Math.min(x0, -r); y0 = Math.min(y0, -r); x1 = Math.max(x1, r); y1 = Math.max(y1, r); } for (const m of q.motas ?? []) { x0 = Math.min(x0, m[0] * R - 3); y0 = Math.min(y0, m[1] * R - 3); x1 = Math.max(x1, m[0] * R + 3); y1 = Math.max(y1, m[1] * R + 3); }
    x0 = Math.floor(x0 - aire) + xf; y0 = Math.floor(y0 - aire) + yf; const w = Math.ceil(x1 - x0 + aire), h = Math.ceil(y1 - y0 + aire), B = new Float32Array(w * h * 5), E = new Float32Array(w * h * 3), C = rampa(q.el), donde = (l: Lam) => [Math.round(l[4] - x0), Math.round(l[5] - y0)] as const, calor = 0.55 + 0.5 * q.k, bri = Math.min(1, q.k * 1.25);
    const c0 = C[474] * 0.62 * q.k, c1 = C[475] * 0.62 * q.k, c2 = C[476] * 0.62 * q.k;
    // el hierro, con lo que la brasa le alumbra y lo que arde
    const lamina = (nom: string, par: boolean) => { const l = LAM[nom], K = this.capa(nom, q.parche === 'hielo' ? 'hielo.h' : q.pose + '.h', (q.parche === 'hielo' ? 'senala' : q.pose) + '.l'), [ox, oy] = donde(l), base = oy * w + ox; for (let i = 0; i < K.n; i++) {
      const s = K.o[i], P0 = base + ((s / K.w) | 0) * w + (s % K.w), o = P0 * 5, e = P0 * 3, a = K.a[i], L = K.l[i], H = K.h[i]; let r = K.c[i * 3], g = K.c[i * 3 + 1], b = K.c[i * 3 + 2]; if (par && q.tinte) { const v = Math.max(0, r - g * 1.4), z = g; r = z + v * 0.20; g = z + v * 0.95; b = z * 0.7 + v * 0.05; } const T = Math.min(255, (H * calor * 255 + 0.5) | 0) * 3, ne = q.k < 0.3 && !par ? 1 - 0.55 * H * (1 - q.k / 0.3) : 1;
      const er = C[T] * bri, eg = C[T + 1] * bri, eb = C[T + 2] * bri; r = alza(r * ne + L * c0 + er); g = alza(g * ne + L * c1 + eg); b = alza(b * ne + L * c2 + eb); const k = 1 - a; B[o] = B[o] * k + r * a; B[o + 1] = B[o + 1] * k + g * a; B[o + 2] = B[o + 2] * k + b * a; B[o + 3] = B[o + 3] * k + a; if (a > B[o + 4]) B[o + 4] = a; if (T > 24) { E[e] = E[e] * k + alza(er) * a; E[e + 1] = E[e + 1] * k + alza(eg) * a; E[e + 2] = E[e + 2] * k + alza(eb) * a; }
    } }; lamina(q.pose, false); if (q.parche) lamina(q.parche, true);
    // la llama y el humo, delante
    if (q.humo) { const l = LAM[q.humo[0]], [ox, oy] = donde(l); for (let j = 0; j < l[3]; j++) for (let i = 0; i < l[2]; i++) { const v = (px[((l[1] + j) * an + l[0] + i) * 4] / 255) ** 0.8 * q.humo[1]; if (v < 0.01) continue; const o = ((oy + j) * w + ox + i) * 5, a = Math.min(0.80, v), c = 0.34 + 0.22 * v; for (let z = 0; z < 3; z++) B[o + z] = B[o + z] * (1 - a) + c * (z === 2 ? 1.06 : 1) * a; B[o + 3] = B[o + 3] * (1 - a) + a; } }
    if (q.fuego) { const l = LAM[q.fuego[0]], F = rampa(q.fuego[1]), g = q.fuego[2], [ox, oy] = donde(l); for (let j = 0; j < l[3]; j++) for (let i = 0; i < l[2]; i++) { const T = Math.min(255, Math.round(px[((l[1] + j) * an + l[0] + i) * 4] * g)) * 3; if (!T) continue; const r = alza(F[T]), n = alza(F[T + 1]), b = alza(F[T + 2]), a = Math.max(r, n, b); if (a < 0.01) continue; const o = ((oy + j) * w + ox + i) * 5, e = ((oy + j) * w + ox + i) * 3, k = 1 - a * 0.9; B[o] = Math.min(1, B[o] * k + r); B[o + 1] = Math.min(1, B[o + 1] * k + n); B[o + 2] = Math.min(1, B[o + 2] * k + b); B[o + 3] = B[o + 3] * k + a * (1 - B[o + 3] * k); E[e] = Math.max(E[e], r); E[e + 1] = Math.max(E[e + 1], n); E[e + 2] = Math.max(E[e + 2], b); } }
    // a los puntos de la pantalla, con la punta clavada en un punto entero
    const e = u * d, f = R / e, cx = -x0, cy = -y0, hx = Math.ceil(cx / f / d), hy = Math.ceil(cy / f / d), gx = P[4] + P[2] / 2, gy = P[5] + P[3] / 2, gl = Math.hypot(gx, gy) || 1, /* (la punta cae en su punto pegada al lado hacia donde señala: así ese punto queda lleno de hierro y no con la mitad de aire) */ csx = (hx + 0.5 - (0.32 * gx) / gl) * d, csy = (hy + 0.5 - (0.32 * gy) / gl) * d, sw = Math.ceil(csx + (w - cx) / f), sh = Math.ceil(csy + (h - cy) / f), X = pesos(w, sw, f, cx, csx), Y = pesos(h, sh, f, cy, csy), b = achica(B, 5, w, h, sw, sh, X, Y), em = achica(E, 3, w, h, sw, sh, X, Y);
    for (const m of [...(q.motas ?? []), ...(q.estrella ? [[0.25, 0.25, -1, q.estrella] as [number, number, number, number]] : [])]) { const mx = csx + m[0] * e, my = csy + m[1] * e, s = m[2] < 0, r = s ? 7 * e : Math.max(0.62, m[2] * e), T = Math.min(255, Math.round(m[3] * 255)) * 3; for (let j = Math.max(0, Math.floor(my - r * 2)); j <= Math.min(sh - 1, my + r * 2); j++) for (let i = Math.max(0, Math.floor(mx - r * 2)); i <= Math.min(sw - 1, mx + r * 2); i++) { const dx = i + 0.5 - mx, dy = j + 0.5 - my; let v: number; if (s) { const an2 = Math.max(0.6, 0.34 * e), la = 2.5 * e * (0.55 + 0.45 * m[3]); v = Math.max(Math.exp(-Math.abs(dx) / la) * Math.exp(-((dy / an2) ** 2)), Math.exp(-Math.abs(dy) / la) * Math.exp(-((dx / an2) ** 2)), 0.8 * Math.exp(-(dx * dx + dy * dy) / (1.5 * e) ** 2)); } else v = Math.exp(-(dx * dx + dy * dy) / (r * r)); const V = Math.round(v * (T / 3)); if (V < 6) continue; const c0 = alza(C[V * 3]), c1 = alza(C[V * 3 + 1]), c2 = alza(C[V * 3 + 2]), a = Math.max(c0, c1, c2), o = (j * sw + i) * 5, p = (j * sw + i) * 3, k = 1 - a * 0.9; b[o] = Math.min(1, b[o] * k + c0); b[o + 1] = Math.min(1, b[o + 1] * k + c1); b[o + 2] = Math.min(1, b[o + 2] * k + c2); b[o + 3] = b[o + 3] * k + a * (1 - b[o + 3] * k); em[p] = Math.max(em[p], c0 * 0.6); em[p + 1] = Math.max(em[p + 1], c1 * 0.6); em[p + 2] = Math.max(em[p + 2], c2 * 0.6); } }
    // el resplandor de lo que arde, el canto oscuro y la sombra
    const br = borra(em, 3, sw, sh, 1.45 * e), so = new Float32Array(sw * sh), sx = Math.round(0.9 * e), sy = Math.round(1.5 * e); for (let j = sy; j < sh; j++) for (let i = sx; i < sw; i++) so[j * sw + i] = b[((j - sy) * sw + i - sx) * 5 + 4]; const sb = borra(so, 1, sw, sh, 1.1 * e), ro = Math.max(1, 0.95 * e), ri = Math.ceil(ro), D = new ImageData(sw, sh), O = D.data, ag = e < 1.7 ? 0.42 : 0.22, VE: number[] = []; for (let v = -ri; v <= ri; v++) for (let c = -ri; c <= ri; c++) { const k = Math.min(1, ro + 0.55 - Math.hypot(c, v)); if (k > 0) VE.push(c, v, k); }
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
      const o = j * sw + i, n = o * 5; let ca = 0; for (let v = 0; v < VE.length; v += 3) { const I = i + VE[v], J = j + VE[v + 1]; if (I < 0 || J < 0 || I >= sw || J >= sh) continue; const a = b[(J * sw + I) * 5 + 4] * VE[v + 2]; if (a > ca) ca = a; }
      let r = b[n], g = b[n + 1], z = b[n + 2], a = b[n + 3]; const fe = b[n + 4]; // (lo fino se afila: cada plancha contra lo que tiene al lado)
      if (fe > 0.55) { let mr = 0, mg = 0, mz = 0, mw = 0; for (const [c, v] of VEC) { const I = i + c, J = j + v; if (I < 0 || J < 0 || I >= sw || J >= sh) continue; const s = (J * sw + I) * 5, q2 = b[s + 4]; mr += b[s]; mg += b[s + 1]; mz += b[s + 2]; mw += q2; } if (mw > 1) { mr /= mw; mg /= mw; mz /= mw; const l = (r + g + z - (mr + mg + mz) * a) * ag / 3; r = Math.max(0, Math.min(a, r + l)); g = Math.max(0, Math.min(a, g + l)); z = Math.max(0, Math.min(a, z + l)); } }
      const p = o * 3, hr = Math.min(1, br[p] * 1.25), hg = Math.min(1, br[p + 1] * 1.25), hz = Math.min(1, br[p + 2] * 1.25), ha = Math.min(0.9, Math.max(hr, hg, hz)); let ab = Math.min(1, sb[o] * 0.42); const cn = Math.min(1, ca * 1.15) * 0.92; const te = Math.min(1, ha * 2.2); let fr = (0.0035 + 0.030 * te * Math.min(1, hr * 3)) * cn, fg = 0.002 * cn, fz = 0.002 * cn; ab = ab * (1 - cn) + cn; const kh = 1 - ha * (0.88 - 0.42 * cn); const kr = 1 - 0.55 * cn; fr = fr * kh + hr * kr; fg = fg * kh + hg * kr; fz = fz * kh + hz * kr; ab = Math.min(1, ab * kh + ha * (1 - ab * kh));
      const ka = 1 - a; r = Math.min(1, r + fr * ka + br[p] * 0.28 * a); g = Math.min(1, g + fg * ka + br[p + 1] * 0.28 * a); z = Math.min(1, z + fz * ka + br[p + 2] * 0.28 * a); a = a + ab * ka; if (a < 0.012) continue; const m = o * 4, iv = 4096 / Math.max(a, 1e-4); O[m] = SRGB[Math.min(4096, Math.round(r * iv))]; O[m + 1] = SRGB[Math.min(4096, Math.round(g * iv))]; O[m + 2] = SRGB[Math.min(4096, Math.round(z * iv))]; O[m + 3] = Math.min(255, Math.round(a * 255));
    }
    const c = document.createElement('canvas'); c.width = sw; c.height = sh; c.getContext('2d')!.putImageData(D, 0, 0); this.hechos++; this.ms += performance.now() - t0; return recorta(c, D, hx, hy, d);
  }
}
const VEC: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Le quita el aire de más, de a puntos CSS enteros (la punta sigue en un punto entero) y dejando dos arriba y a la izquierda para que baje al hacer clic. */
function recorta(c: HTMLCanvasElement, D: ImageData, hx: number, hy: number, d: number): Hecho {
  const w = c.width, h = c.height, p = D.data; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 5) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  const L = Math.max(0, Math.min(hx - 3, Math.floor(x0 / d))), T = Math.max(0, Math.min(hy - 3, Math.floor(y0 / d))), W = Math.min(Math.ceil(w / d), Math.ceil((x1 + 1) / d)) - L, H = Math.min(Math.ceil(h / d), Math.ceil((y1 + 1) / d)) - T, lx = Math.round(L * d), ty = Math.round(T * d), n = document.createElement('canvas'); n.width = Math.round(W * d); n.height = Math.round(H * d); n.getContext('2d')!.drawImage(c, -lx, -ty); return { c: n, w: n.width, h: n.height, hx: hx - L, hy: hy - T };
}
