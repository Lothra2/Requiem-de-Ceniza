// Las cosas chicas y sueltas de las peleas de jefe (27 dic 2026): el huevo de la Madre Ciénaga, el pegote de barro que escupe, la campana hundida, el ancla. Eran hechas de tiras y cuadritos de dos o tres
// tonos. Acá cada una es un bulto: una función dice qué alto tiene en cada punto y de qué está hecho, y de ahí salen la luz de arriba a la izquierda, el contraluz, el hueco oscuro y el brillo mojado.
// Se pinta una vez por estado, al grano del mundo y con nueve muestras por punto, y se guarda.
export interface Punto { /** alto hacia quien mira, en puntos (NaN: afuera) */ z: number; /** color de base, 0 a 1 */ c: [number, number, number]; /** brillo mojado (0 a 1) y qué tan chico es */ b?: number; f?: number; /** luz propia */ e?: [number, number, number] }
export interface Bulto { cv: HTMLCanvasElement; ox: number; oy: number }
const HORNO = new Map<string, Bulto>();
export const cl01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), sua = (a: number, b: number, v: number) => { const t = cl01((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mez = (a: number, b: number, k: number) => a + (b - a) * k;
export const mezc = (a: number[], b: number[], k: number): [number, number, number] => [mez(a[0]!, b[0]!, k), mez(a[1]!, b[1]!, k), mez(a[2]!, b[2]!, k)];
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Ruido suave de 0 a 1. */
export function ru2(x: number, y: number): number { const a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q); return (h2(a, b) * (1 - u) + h2(a + 1, b) * u) * (1 - v) + (h2(a, b + 1) * (1 - u) + h2(a + 1, b + 1) * u) * v; }
export const fb2 = (x: number, y: number) => ru2(x, y) * 0.55 + ru2(x * 2.1 + 5.3, y * 2.1 + 1.7) * 0.29 + ru2(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.16;
const L = [-0.52, -0.62, 0.59], R = [0.74, -0.30, 0.10];
/** Un bulto de `w` x `h` puntos con su pie en (ox, oy). `clave`: su nombre y su estado. */
export function bulto(clave: string, w: number, h: number, ox: number, oy: number, f: (x: number, y: number) => Punto | null, o: { filo?: [number, number, number]; canto?: boolean } = {}): Bulto {
  let B = HORNO.get(clave); if (B) return B; if (HORNO.size > 220) HORNO.clear(); const S = 3, W = w * S, H = h * S, Z = new Float32Array(W * H).fill(NaN), P: (Punto | null)[] = new Array(W * H).fill(null), filo = o.filo ?? [0.55, 0.62, 0.70];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = f((x + 0.5) / S - ox, (y + 0.5) / S - oy); if (q && !Number.isNaN(q.z)) { P[y * W + x] = q; Z[y * W + x] = q.z; } }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d')!, im = g.createImageData(w, h), D = im.data, al = new Float32Array(w * h);
  const z = (x: number, y: number, d: number) => { if (x < 0 || y < 0 || x >= W || y >= H) return d; const v = Z[y * W + x]!; return Number.isNaN(v) ? d : v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, v = 0, b = 0, n = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const X = x * S + i, Y = y * S + j, q = P[Y * W + X]; if (!q) continue; n++; const z0 = q.z, afu = z0 - 1.1, dx = (z(X + 1, Y, afu) - z(X - 1, Y, afu)) * S * 0.5, dy = (z(X, Y + 1, afu) - z(X, Y - 1, afu)) * S * 0.5, m = 1 / Math.hypot(dx, dy, 1), nx = -dx * m, ny = -dy * m, nz = m;
      let oc = 0; for (const [ax, ay] of [[-5, -5], [5, -5], [-7, 0], [7, 0], [0, -7], [0, 7], [5, 5], [-5, 5]] as const) oc += Math.max(0, Math.min(1, (z(X + ax, Y + ay, z0 - 3) - z0) * 0.35)); const ao = 1 - oc * 0.085;
      const di = Math.max(0, nx * L[0]! + ny * L[1]! + nz * L[2]!), re = Math.pow(Math.max(0, nx * R[0]! + ny * R[1]! + (1 - nz) * 0.8), 2), hx = L[0]!, hy = L[1]!, hz = L[2]! + 1, hm = 1 / Math.hypot(hx, hy, hz), es = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) * hm), q.f ?? 40) * (q.b ?? 0);
      const k = (0.20 + 0.12 * -ny + 1.02 * di) * ao, e = q.e ?? [0, 0, 0]; r += q.c[0] * k + filo[0] * re * 0.35 + es + e[0]; v += q.c[1] * k + filo[1] * re * 0.35 + es + e[1]; b += q.c[2] * k + filo[2] * re * 0.35 + es + e[2];
    }
    const i = y * w + x; al[i] = n / (S * S); if (n) { D[i * 4] = Math.min(255, Math.sqrt(Math.max(0, r / n)) * 255); D[i * 4 + 1] = Math.min(255, Math.sqrt(Math.max(0, v / n)) * 255); D[i * 4 + 2] = Math.min(255, Math.sqrt(Math.max(0, b / n)) * 255); D[i * 4 + 3] = Math.round(255 * sua(0.22, 0.62, al[i]!)); }
  }
  // (el canto oscuro de un punto por fuera, como todo lo del juego: se lee sobre cualquier piso)
  if (o.canto !== false) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (D[i * 4 + 3]! > 120) continue; let v = 0; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const X = x + ax, Y = y + ay; if (X >= 0 && Y >= 0 && X < w && Y < h) v = Math.max(v, al[Y * w + X]!); } if (v > 0.45) { D[i * 4] = 8; D[i * 4 + 1] = 5; D[i * 4 + 2] = 4; D[i * 4 + 3] = 205; } }
  g.putImageData(im, 0, 0); B = { cv, ox, oy }; HORNO.set(clave, B); return B;
}
export function pegaBulto(c: CanvasRenderingContext2D, B: Bulto, x: number, y: number, a = 1, espejo = false) { const a0 = c.globalAlpha, s = c.imageSmoothingEnabled; c.globalAlpha = a0 * a; c.imageSmoothingEnabled = false; if (espejo) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(-1, 1); c.drawImage(B.cv, -B.ox, -B.oy); c.restore(); } else c.drawImage(B.cv, Math.round(x) - B.ox, Math.round(y) - B.oy); c.globalAlpha = a0; c.imageSmoothingEnabled = s; }

/** Un pegote de barro en el aire: una masa que tiembla, mojada, con las gotas que se le van quedando atrás. (vx, vy): hacia dónde va, en puntos por segundo. */
export function pegote(c: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, vx: number, vy: number, oliva = 0) {
  const q = Math.floor(t * 14) % 8, R = Math.round(r), v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v, masa = (rr: number, s: number) => bulto(`pegote${rr}|${s}|${oliva}`, rr * 2 + 6, rr * 2 + 6, rr + 3, rr + 3, (px, py) => {
    const an = Math.atan2(py, px), l = Math.hypot(px, py), b = rr * (0.80 + 0.36 * (ru2(Math.cos(an) * 1.6 + s * 3.1, Math.sin(an) * 1.6 + s) - 0.35)); if (l > b) return null; const u = l / b, n = fb2(px * 0.32 + s, py * 0.32); return { z: Math.sqrt(1 - u * u) * rr * 0.9 + n * 1.6, c: mezc([0.055, 0.042, 0.016], oliva ? [0.15, 0.17, 0.05] : [0.24, 0.19, 0.06], n), b: 0.42, f: 26 };
  });
  for (let i = 5; i >= 1; i--) { const s = (i * 7 + q) % 8, d = i * (r * 0.85) + Math.sin(t * 9 + i) * 1.5, rr = Math.max(1, Math.round(r * (0.62 - i * 0.1))); pegaBulto(c, masa(rr, s), x - ux * d + Math.sin(i * 5.1) * r * 0.5, y - uy * d + i * i * 0.35, 1); }
  pegaBulto(c, masa(R, q), x, y);
}
/** Un huevo de barro: el saco mojado con sus venas, que se enciende por dentro a medida que le falta poco. `k` 0 a 1 lo que lleva, `lat` 0 a 1 el latido. Devuelve su alto. */
export function huevoBarro(c: CanvasRenderingContext2D, x: number, y: number, k: number, lat: number, sem: number): number {
  const q = Math.round(k * 8), l = Math.round(lat * 3), s = Math.floor(sem * 4), w = 13 + Math.round(q * 0.55) + (l >> 1), h = 17 + q + l, B = bulto(`huevo${q}|${l}|${s}`, w * 2 + 14, h * 2 + 12, w + 7, h * 2 + 4, (px, py) => {
    const cy = -h + 1, u0 = (py - cy) / h, an = Math.atan2(py - cy, px), pie = sua(0.55, 1, u0), bo = 1 + 0.10 * (ru2(Math.cos(an) * 2.2 + s * 7, Math.sin(an) * 2.2) - 0.5) + 0.16 * pie * (ru2(px * 0.35 + s, 3) - 0.2), u = Math.hypot(px / (w * (1 - 0.16 * Math.max(0, -u0)) * (1 + 0.12 * pie)), u0) / bo; if (u > 1) return null;
    const n = fb2(px * 0.20 + s * 5, py * 0.20), ve = Math.abs(fb2(px * 0.13 + s * 3 + 2, py * 0.13 + 4) - 0.5), vena = sua(0.045, 0.0, ve), cal = q / 8, piel = mezc([0.035, 0.036, 0.013], [0.17, 0.165, 0.055], n), luz = Math.max(0, 1 - Math.hypot(px / (w * 0.75), (py - cy - h * 0.1) / (h * 0.8))), f = 0.25 + 0.75 * (l / 3);
    return { z: Math.sqrt(1 - u * u) * w * 0.95 + n * 2.2 + vena * 1.6, c: mezc(piel, [0.20, 0.10, 0.035], cal * 0.6 + vena * 0.2), b: 0.55, f: 34, e: [(0.55 * cal * cal * luz + vena * (0.10 + 0.95 * cal)) * f, (0.10 * cal * luz + vena * mez(0.17, 0.16, cal)) * f, (0.012 + vena * 0.03) * f * cal] };
  }); pegaBulto(c, B, x, y + 4); return h * 2;
}
/** Una campana de bronce con verdín, de pie en el piso. `h` de alto, `lad` su ladeo (-1 a 1) y `rota` le abre la raja. */
export function campanaBronce(c: CanvasRenderingContext2D, x: number, y: number, h: number, lad: number, rota: boolean, a = 1) {
  const l = Math.round(lad * 6) / 6, W = h * 0.62, B = bulto(`campana${h}|${l}|${rota ? 1 : 0}`, Math.ceil(W * 2.6) + 16, Math.ceil(h * 1.4) + 14, Math.ceil(W * 1.3) + 8, Math.ceil(h * 1.24) + 4, (px0, py0) => {
    const px = px0 - l * -py0 * 0.22, u = (py0 + h) / h, n = fb2(px * 0.24 + 3, py0 * 0.24 + h), n2 = fb2(px * 0.09 + 8, py0 * 0.05); // u: 0 arriba, 1 en el labio
    if (u < 0) { const ay = py0 + h, asa = Math.abs(Math.hypot(px, ay + h * 0.09) - h * 0.075), g = h * 0.034; if (asa > g || ay > 0) { if (Math.abs(px) < h * 0.07 && ay > -h * 0.04) return { z: 4, c: [0.20, 0.12, 0.04], b: 0.3, f: 30 }; return null; } return { z: 5 + Math.sqrt(Math.max(0, g * g - asa * asa)), c: mezc([0.22, 0.13, 0.045], [0.07, 0.17, 0.13], n), b: 0.4, f: 30 }; }
    const w = u < 0.14 ? W * 0.44 * Math.sqrt(Math.max(0, u / 0.14)) : u > 0.86 ? W * (0.99 + (u - 0.86) * 0.7) : W * (0.44 + 0.17 * ((u - 0.14) / 0.72) + 0.38 * Math.pow((u - 0.14) / 0.72, 3)), prof = w * 0.30; // (el labio, visto un poco desde arriba)
    if (u > 1) { const v = (py0 - 0) / prof; if (Math.abs(px / w) > 1 || v > Math.sqrt(Math.max(0, 1 - (px / w) ** 2))) return null; } if (Math.abs(px) > w) return null;
    const uu = Math.min(1, u), nx = px / w, banda = sua(0.022, 0.008, Math.abs(uu - 0.90)) + sua(0.018, 0.006, Math.abs(uu - 0.83)) + sua(0.016, 0.005, Math.abs(uu - 0.24)), labio = sua(0.93, 0.98, uu), ver = sua(0.40, 0.62, n * 0.7 + n2 * 0.45 + (1 - uu) * 0.05), chorro = sua(0.62, 0.80, ru2(px * 0.42 + 4, py0 * 0.045 + 1)); let cc = mezc([0.22, 0.125, 0.042], [0.085, 0.26, 0.20], ver); cc = mezc(cc, [0.16, 0.42, 0.33], chorro * 0.55); cc = mezc(cc, [0.42, 0.27, 0.09], Math.min(1, banda + labio * 0.7) * (1 - ver * 0.55));
    let z = Math.sqrt(Math.max(0, 1 - nx * nx)) * w * 0.92 + banda * 1.1 + labio * 1.4 + n * 0.9 + (u > 1 ? -(py0 / prof) * w * 0.3 : 0); if (rota) { const rx = W * 0.20 + (ru2(py0 * 0.22, 7) - 0.5) * W * 0.34, dr = Math.abs(px - rx); if (uu > 0.34 && dr < 1.1 + uu * 1.2) { z -= 9; cc = [0.006, 0.010, 0.010]; } }
    return { z, c: cc, b: mez(0.55, 0.16, ver), f: 36 };
  }, { filo: [0.42, 0.78, 0.74] }); pegaBulto(c, B, x, y, a);
}
/** Un ancla de hierro comida por el mar, con la uña de abajo en (x, y). */
export function anclaHierro(c: CanvasRenderingContext2D, x: number, y: number, t = 0) {
  const g = Math.round(Math.sin(t * 2.3) * 2), B = bulto('ancla' + g, 60, 66, 30, 60, (px0, py0) => {
    const px = px0 - g * (py0 + 30) * 0.035, py = py0, n = fb2(px * 0.30 + 2, py * 0.30), cap = (ax: number, ay: number, bx: number, by: number, r0: number, r1: number) => { const vx = bx - ax, vy = by - ay, q = cl01(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)), r = mez(r0, r1, q), d = Math.hypot(px - ax - vx * q, py - ay - vy * q); return d < r ? Math.sqrt(r * r - d * d) : -1; };
    let z = cap(0, -5, 0, -46, 3.6, 2.6); z = Math.max(z, cap(-11, -42, 11, -42, 2.0, 2.0) + 0.6); for (const s of [-1, 1]) { const r = 17, cx = 0, cy = -20, an = Math.atan2(py - cy, (px - cx) * s), l = Math.hypot(px - cx, py - cy); if (an > 0.10 && an < Math.PI / 2 + 0.05) { const gr = mez(2.3, 4.0, sua(0.1, 1.5, an)), d = Math.abs(l - r); if (d < gr) z = Math.max(z, Math.sqrt(gr * gr - d * d)); } z = Math.max(z, cap(s * 16.5, -19, s * 20.5, -27, 3.4, 0.4), cap(s * 16.5, -19, s * 11.5, -24, 3.2, 0.5)); }
    const ar = Math.hypot(px, py + 51), da = Math.abs(ar - 5); if (da < 1.7) z = Math.max(z, Math.sqrt(1.7 * 1.7 - da * da) + 0.5); if (z < 0) return null; const ox = sua(0.42, 0.66, n), per = sua(0.70, 0.80, ru2(px * 0.75 + 9, py * 0.75)); return { z: z + n * 0.8 + per * 1.0, c: mezc(mezc([0.075, 0.095, 0.095], [0.20, 0.085, 0.030], ox), [0.42, 0.44, 0.38], per * 0.7), b: 0.34, f: 30 };
  }, { filo: [0.42, 0.78, 0.74] }); pegaBulto(c, B, x, y);
}
/** Un eslabón de cadena vieja en (x, y), con la cadena yendo hacia `an` (radianes de pantalla). `canto`: visto de lado (uno sí y uno no). */
export function eslabon(c: CanvasRenderingContext2D, x: number, y: number, an: number, canto: boolean, r = 5) {
  const q = ((Math.round((an / Math.PI) * 12) % 12) + 12) % 12, a = (q / 12) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), B = bulto(`eslabon${q}|${canto ? 1 : 0}|${r}`, r * 2 + 8, r * 2 + 8, r + 4, r + 4, (px, py) => {
    const u = px * ca + py * sa, v = -px * sa + py * ca, n = fb2(px * 0.5 + q, py * 0.5), g = r * 0.27, col = mezc([0.11, 0.125, 0.12], [0.24, 0.12, 0.05], sua(0.45, 0.7, n)); if (canto) { const d = Math.hypot(Math.max(0, Math.abs(u) - r * 0.78), v); return d < g * 1.15 ? { z: 3 + Math.sqrt(g * g * 1.33 - d * d), c: col, b: 0.35, f: 30 } : null; }
    const d = Math.abs(Math.hypot(Math.max(0, Math.abs(u) - r * 0.42), v) - r * 0.56); return d < g ? { z: 2 + Math.sqrt(g * g - d * d), c: col, b: 0.35, f: 30 } : null;
  }, { filo: [0.42, 0.78, 0.74] }); pegaBulto(c, B, x, y);
}
/** Una burbuja de aire: el vidrio del agua con su luz arriba y el canto que se enciende abajo. */
export function burbuja(c: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1) {
  const R = Math.max(1, Math.round(r)), B = bulto('burbuja' + R, R * 2 + 4, R * 2 + 4, R + 2, R + 2, (px, py) => { const l = Math.hypot(px, py) / (R + 0.2); if (l > 1) return null; const bo = Math.pow(l, 3); return { z: Math.sqrt(1 - l * l) * R, c: [0.03 + 0.05 * bo, 0.14 + 0.20 * bo, 0.17 + 0.22 * bo], b: 1.3, f: 22, e: [0.05 * bo, 0.30 * bo * (py > 0 ? 1 : 0.45), 0.32 * bo * (py > 0 ? 1 : 0.45)] }; }, { canto: R > 2, filo: [0.5, 0.95, 0.9] }); pegaBulto(c, B, x, y, a);
}
const OLA_W = 96, OLA_H = 56, OLAS: (HTMLCanvasElement | null)[] = new Array(12).fill(null);
/** La hoja de agua de la ola: una pared de mar que se levanta (vetas que suben, la luz que la atraviesa cerca de la cresta y la espuma que se deshace). Se repite a lo ancho; 12 cuadros. */
function hojaOla(i: number): HTMLCanvasElement {
  let cv = OLAS[i]; if (cv) return cv; cv = document.createElement('canvas'); cv.width = OLA_W; cv.height = OLA_H; const g = cv.getContext('2d')!, im = g.createImageData(OLA_W, OLA_H), D = im.data, f = i / 12, per = (x: number, y: number, k: number) => { const u = x / OLA_W, a = fb2(u * k + 3, y), b = fb2((u - 1) * k + 3, y); return mez(a, b, sua(0.72, 1, u)); };
  for (let y = 0; y < OLA_H; y++) for (let x = 0; x < OLA_W; x++) {
    const u = 1 - y / (OLA_H - 1), cre = 0.90 + 0.08 * Math.sin((x / OLA_W) * Math.PI * 4 + f * Math.PI * 2) + 0.05 * per(x, 9.1 + f, 9); if (u > cre) continue; const s = per(x + Math.sin(y * 0.12) * 3, y * 0.055 + f * 2.2, 14), ve = per(x, y * 0.028 + f * 1.1 + 20, 26), hi = u / cre;
    let col = mezc([0.010, 0.050, 0.060], [0.030, 0.20, 0.21], sua(0.05, 0.55, hi + (s - 0.5) * 0.35)); col = mezc(col, [0.16, 0.62, 0.56], sua(0.50, 0.92, hi) * (0.55 + 0.45 * ve)); col = mezc(col, [0.45, 0.88, 0.80], sua(0.56, 0.74, ve) * sua(0.15, 0.7, hi) * 0.55); const es = sua(0.80, 0.97, hi + (s - 0.45) * 0.42), pie = sua(0.14, 0.02, hi + (ve - 0.5) * 0.12); col = mezc(col, [0.92, 1.0, 0.97], Math.max(es, pie * 0.85)); const L2 = 0.82 + 0.36 * (per(x - 1.5, y * 0.055 + f * 2.2 - 0.05, 14) - s + 0.5), k = (y * OLA_W + x) * 4, al = hi > 0.93 ? sua(1.02, 0.93, hi + (s - 0.5) * 0.10) : 1;
    for (let q = 0; q < 3; q++) D[k + q] = Math.min(255, Math.sqrt(Math.max(0, col[q]! * L2)) * 255); D[k + 3] = Math.round(255 * al * (0.80 + 0.18 * hi));
  } g.putImageData(im, 0, 0); return (OLAS[i] = cv);
}
/** Una tira de la pared de agua: el pie en (x, y), `an` puntos de ancho y `alto` de alto; `s` es su lugar a lo largo (puntos) para que las vetas no se repitan. */
export function tiraOla(c: CanvasRenderingContext2D, x: number, y: number, an: number, alto: number, s: number, t: number, a: number) { const H = hojaOla(Math.floor(t * 12) % 12), sx = ((Math.round(s) % OLA_W) + OLA_W) % OLA_W, w = Math.min(an, OLA_W - sx), a0 = c.globalAlpha; c.globalAlpha = a0 * a; c.imageSmoothingEnabled = false; c.drawImage(H, sx, 0, w, OLA_H, Math.round(x), Math.round(y - alto), w, Math.round(alto) + 2); c.globalAlpha = a0; }
/** La sombra suelta del rey: su silueta negra con la corona de rayos, el manto deshecho y la mano que se estira, recortada en violeta. `ent` 0 a 1 lo que salió del piso. */
export function sombraRey(c: CanvasRenderingContext2D, x: number, y: number, ent: number, t: number, espejo: boolean) {
  const q = Math.floor(t * 9) % 8, B = bulto('sombraRey' + q, 74, 104, 34, 98, (px, py) => {
    const on = (k: number, f: number) => (fb2(px * k + q * 0.9, py * k - q * 0.7 + f) - 0.5), u = -py / 92, cab = Math.hypot(px - 1, (py + 74) * 0.82) - 8.2; let d = cab; // (distancia: negativa adentro)
    const an = Math.atan2(-(py + 72), px - 1), l = Math.hypot(px - 1, py + 72), rayo = 17.5 + 2.6 * Math.cos(an * 15); if (an > -0.25 && an < Math.PI + 0.25) d = Math.min(d, Math.max(l - rayo, 7 - l)); d = Math.min(d, Math.max(Math.abs(px - 0.5) - 3.4, Math.abs(py + 63) - 5));
    const w = u < 0.60 ? 15.5 - 9 * sua(0.0, 0.42, u) + 6.5 * sua(0.40, 0.60, u) : 13 * (1 - sua(0.60, 0.68, u)); if (u > -0.03 && u < 0.69) d = Math.min(d, Math.abs(px) - w - on(0.16, 3) * (10 - 9 * u) ); const vx = 30, vy = -10, h = cl01(((px - 9) * vx + (py + 50) * vy) / (vx * vx + vy * vy)); d = Math.min(d, Math.hypot(px - 9 - vx * h, py + 50 - vy * h + 5 * Math.sin(h * 3.14)) - mez(4.2, 1.7, h)); for (let i = 0; i < 4; i++) { const b = -0.9 + i * 0.45, ax = 39, ay = -60, ex = ax + Math.cos(b) * 9, ey = ay + Math.sin(b) * 9, hh = cl01(((px - ax) * (ex - ax) + (py - ay) * (ey - ay)) / 81); d = Math.min(d, Math.hypot(px - ax - (ex - ax) * hh, py - ay - (ey - ay) * hh) - mez(1.5, 0.5, hh)); }
    d += on(0.22, 0) * 3.4 * (1 - 0.5 * u); if (d > 0) return null; const bo = Math.exp(d * 0.75), pie = sua(0.16, 0.0, u), ojo = Math.hypot((Math.abs(px - 1.2) - 3.1) * 0.8, py + 74.5) < 1.15; return { z: Math.min(6, -d) * 0.6, c: [0.010, 0.006, 0.020], b: 0, f: 20, e: ojo ? [0.62, 0.85, 0.20] : [0.20 * bo + 0.03 * pie, 0.09 * bo, 0.52 * bo + 0.08 * pie] };
  }, { canto: false, filo: [0.3, 0.16, 0.6] }), H = Math.round(104 * ent); if (H < 3) return; const a0 = c.globalAlpha; c.imageSmoothingEnabled = false; c.globalAlpha = a0 * 0.94; if (espejo) { c.save(); c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(B.cv, 0, 0, 74, H, -34, Math.round(y) - H + 6, 74, H); c.restore(); } else c.drawImage(B.cv, 0, 0, 74, H, Math.round(x) - 34, Math.round(y) - H + 6, 74, H); c.globalAlpha = a0;
}
/** Un lucero de cuatro puntas (las estrellas del que quedó aturdido): alma blanca, puntas finas y su halo. */
export function lucero(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number) {
  const X = Math.round(x), Y = Math.round(y), a0 = c.globalAlpha, m = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.fillStyle = col; for (let i = 1; i <= r; i++) { const k = 1 - i / (r + 1); c.globalAlpha = a * (0.25 + 0.75 * k); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) c.fillRect(X + dx * i, Y + dy * i, 1, 1); if (i <= r * 0.45) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) c.fillRect(X + dx * i, Y + dy * i, 1, 1); }
  c.globalAlpha = a * 0.13; for (const q of [Math.round(r * 0.5), Math.round(r * 0.85)]) for (let yy = -q; yy <= q; yy++) { const w = Math.round(Math.sqrt(q * q - yy * yy)); c.fillRect(X - w, Y + yy, w * 2 + 1, 1); } c.globalAlpha = a; c.fillStyle = '#fffdf0'; c.fillRect(X, Y, 1, 1); c.fillRect(X - 1, Y, 3, 1); c.fillRect(X, Y - 1, 1, 3); c.globalAlpha = a0; c.globalCompositeOperation = m;
}
/** La copa de Aun-Saar: cáliz de oro con el cuenco de vidrio, la sangre hasta `lleno` (0 a 1) y ladeada `lad` (cuando bebe). Mide unos 26 puntos de alto con el pie en (x, y). */
export function calizOro(c: CanvasRenderingContext2D, x: number, y: number, lleno: number, lad: number, brilla: number, t: number) {
  const n = Math.round(cl01(lleno) * 14), l = Math.round(Math.max(-2, Math.min(2, lad)) * 4) / 4, H = 44, perfil = (v: number) => (v < 0.045 ? 17.5 : v < 0.45 ? 16.6 * Math.pow(Math.max(0, 1 - Math.pow((v - 0.03) / 0.44, 2.6)), 0.55) + 2.4 : v < 0.62 ? 2.4 + 3.6 * Math.exp(-Math.pow((v - 0.53) / 0.045, 2)) : v < 0.80 ? 2.5 : 2.5 + 11.5 * Math.pow((v - 0.80) / 0.20, 1.7));
  const B = bulto(`caliz${n}|${l}`, 60, 56, 30, 49, (px0, py) => {
    const v = (py + H) / H; if (v < -0.10 || v > 1.06) return null; const px = px0 - l * (1 - v) * 9; if (v < 0.03) { const e = Math.hypot(px / 17.5, (py + H * 0.985) / 3.4); if (e > 1) return null; if (e > 0.86) return { z: 6 + (py + H) * -0.4, c: [0.62, 0.40, 0.10], b: 1.1, f: 40 }; return n >= 13 ? { z: 1, c: [0.30, 0.012, 0.010], b: 0.9, f: 40, e: [0.10, 0.004, 0.002] } : { z: -3, c: [0.10, 0.045, 0.016], b: 0.2, f: 16 }; }
    const w = v <= 1 ? perfil(v) : 14, pie = v > 1 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 1) / 0.06, 2))) : 1; if (Math.abs(px) > w * pie) return null; const nx = px / w, z = Math.sqrt(Math.max(0, 1 - nx * nx)) * w, an = Math.asin(Math.max(-1, Math.min(1, nx))), gajo = Math.abs(((an * 3.2 + 8.5) % 1) - 0.5), banda = v < 0.075 || (v > 0.40 && v < 0.47), vid = v > 0.075 && v <= 0.40 && gajo > 0.085;
    if (vid) { const nivel = 1 - (v - 0.05) / 0.36 < n / 14, sup = Math.abs(1 - (v - 0.05) / 0.36 - n / 14) < 0.06; return { z: z * 0.92, c: nivel ? (sup ? [0.70, 0.07, 0.05] : [0.34, 0.014, 0.012]) : [0.075, 0.058, 0.040], b: 1.4, f: 34, e: nivel ? [sup ? 0.30 : 0.10, 0.008, 0.004] : [0.012, 0.009, 0.005] }; }
    const gr = fb2(px * 0.5 + 4, py * 0.5); return { z: z + (banda ? 1.3 : 0) + (v > 0.80 ? Math.cos(an * 8) * 0.7 : 0), c: mezc([0.66, 0.42, 0.11], [0.26, 0.13, 0.035], sua(0.55, 0.8, gr)), b: 1.0, f: 30 };
  }, { filo: [1.0, 0.86, 0.5] }), k = 26 / 44, s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.drawImage(B.cv, x - 30 * k, y - 49 * k, 60 * k, 56 * k); c.imageSmoothingEnabled = s0;
  if (lleno >= 1) { const a0 = c.globalAlpha; for (let i = 0; i < 2; i++) { const u = (t * 1.1 + i * 0.5) % 1; c.globalAlpha = a0 * Math.min(1, (1 - u) * 3); c.fillStyle = '#c81812'; c.fillRect(Math.round(x + (i ? -9 : 9.5) + lad * 4), Math.round(y - 24 + u * u * 20), 1, 2 + Math.round(u * 2)); } c.globalAlpha = a0; }
  if (brilla > 0) { const a0 = c.globalAlpha, m = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(x, y - 17, 1, x, y - 17, 22); q.addColorStop(0, `rgba(255,190,90,${0.42 * brilla * (0.8 + 0.2 * Math.sin(t * 6))})`); q.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = q; c.fillRect(x - 22, y - 39, 44, 44); c.globalCompositeOperation = m; c.globalAlpha = a0; }
}
