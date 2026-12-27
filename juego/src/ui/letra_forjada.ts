// La letra gótica de los menús, forjada fina (23 dic 2026, Rick: "acomoda intro, menu, background para que le haga honor a tu revisión e historia AAA").
// Es la MISMA letra de letra_gotica.ts (las versales de 11 y 7 puntos que Rick aprobó), pero ya no se agranda en bloques: cada punto se parte en seis con la
// regla de los bordes (EPX, tres y después dos), los quiebres quedan filosos y las diagonales limpias, y encima va el metal: bisel con su luz de arriba a la
// izquierda, el golpe del martillo, el canto oscuro y la sombra que cae. Se arma por letra (se guarda por letra, tono, talla y tamaño) y se pega a puntos del aparato.
// `__letraBloque` vuelve a la de bloques. A un punto por punto no hay nada que afinar: sigue la de siempre.
import { rasterGotico, lienzoGotico, rampaGotica, versales, type TonoGotico, type TallaGotica, type RasterGotico } from './letra_gotica';
import { pegarPixel } from './fuego_pixel';
import { ctx } from '../nucleo/lienzo';

export const letraFina = () => !(window as any).__letraBloque;
/** Puntos finos por punto de la letra. */
export const FINO = 6;
/** Parte cada punto en n x n siguiendo los bordes (Scale3x y Scale2x): las diagonales salen rectas y las esquinas siguen siendo esquinas. */
function partir(m: Uint8Array, w: number, h: number, n: 2 | 3): Uint8Array {
  const W = w * n, o = new Uint8Array(W * h * n), en = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const E = en(x, y), A = en(x - 1, y - 1), B = en(x, y - 1), C = en(x + 1, y - 1), D = en(x - 1, y), F = en(x + 1, y), G = en(x - 1, y + 1), H = en(x, y + 1), I = en(x + 1, y + 1);
    let q: number[];
    if (n === 2) q = B !== H && D !== F ? [D === B ? D : E, B === F ? F : E, D === H ? D : E, H === F ? F : E] : [E, E, E, E];
    else q = B !== H && D !== F ? [D === B ? D : E, (D === B && E !== C) || (B === F && E !== A) ? B : E, B === F ? F : E, (D === B && E !== G) || (D === H && E !== A) ? D : E, E, (B === F && E !== I) || (H === F && E !== C) ? F : E, D === H ? D : E, (D === H && E !== I) || (H === F && E !== G) ? H : E, H === F ? F : E] : [E, E, E, E, E, E, E, E, E];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) o[(y * n + j) * W + x * n + i] = q[j * n + i];
  }
  return o;
}
const finas = new Map<string, { r: RasterGotico; m: Float32Array; W: number; H: number }>();
/** La letra (o el texto) a seis puntos por punto, con el borde apenas suavizado: 1 adentro, 0 afuera. */
function fina(s: string, talla: TallaGotica) {
  const k = talla + s; let f = finas.get(k); if (f) return f;
  const r = rasterGotico(s, talla), b = partir(partir(r.tinta, r.w, r.h, 3), r.w * 3, r.h * 3, 2), W = r.w * FINO, H = r.h * FINO, a = new Float32Array(W * H), t = new Float32Array(W * H);
  // (un 1-2-3-2-1 en cada eje: quita el escalón que deja partir en seis sin comerse las púas)
  const P = [1 / 9, 2 / 9, 3 / 9, 2 / 9, 1 / 9]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -2; i <= 2; i++) { const X = x + i; if (X >= 0 && X < W) v += b[y * W + X] * P[i + 2]; } t[y * W + x] = v; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -2; i <= 2; i++) { const Y = y + i; if (Y >= 0 && Y < H) v += t[Y * W + x] * P[i + 2]; } a[y * W + x] = v; }
  f = { r, m: a, W, H }; if (finas.size > 260) finas.delete(finas.keys().next().value!); finas.set(k, f); return f;
}
/** ¿Hay tinta en ese punto fino? (para el fuego del renglón, que usa celdas propias). */
export function tintaFina(s: string, talla: TallaGotica, celdasPorPunto: number): { r: RasterGotico; w: number; h: number; mk: Float32Array } {
  const f = fina(s, talla), w = Math.ceil(f.r.w * celdasPorPunto), h = Math.ceil(f.r.h * celdasPorPunto), mk = new Float32Array(w * h), k = FINO / celdasPorPunto;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, n = 0; for (let j = Math.floor(y * k); j < Math.max(Math.floor(y * k) + 1, Math.floor((y + 1) * k)); j++) for (let i = Math.floor(x * k); i < Math.max(Math.floor(x * k) + 1, Math.floor((x + 1) * k)); i++) if (i < f.W && j < f.H) { v += f.m[j * f.W + i]; n++; } mk[y * w + x] = n && v / n > 0.5 ? 1 : 0; }
  return { r: f.r, w, h, mk };
}
/** Distancia con signo al borde, en puntos finos (positiva adentro): dos barridos de chaflán a cada lado. */
function distancia(m: Float32Array, W: number, H: number): Float32Array {
  const lado = (dentro: boolean) => { const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) { const v = dentro ? m[i] : 1 - m[i]; d[i] = v >= 0.5 ? 1e6 : Math.max(0, 0); if (v >= 0.5) d[i] = v < 0.98 ? (v - 0.5) * 1.0 : 1e6; }
    const D1 = 1, D2 = 1.414; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = d[i]; if (x) v = Math.min(v, d[i - 1] + D1); if (y) v = Math.min(v, d[i - W] + D1); if (x && y) v = Math.min(v, d[i - W - 1] + D2); if (x < W - 1 && y) v = Math.min(v, d[i - W + 1] + D2); d[i] = v; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = d[i]; if (x < W - 1) v = Math.min(v, d[i + 1] + D1); if (y < H - 1) v = Math.min(v, d[i + W] + D1); if (x < W - 1 && y < H - 1) v = Math.min(v, d[i + W + 1] + D2); if (x && y < H - 1) v = Math.min(v, d[i + W - 1] + D2); d[i] = v; } return d; };
  const a = lado(true), b = lado(false), o = new Float32Array(W * H); for (let i = 0; i < o.length; i++) o[i] = m[i] >= 0.5 ? a[i] : -b[i]; return o;
}
const letras = new Map<string, HTMLCanvasElement>(), textos = new Map<string, { c: HTMLCanvasElement; r: RasterGotico }>();
const hs = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const ruido = (x: number, y: number) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = hs(ix, iy), b = hs(ix + 1, iy), c = hs(ix, iy + 1), d = hs(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const CAL = [[255, 240, 188], [255, 172, 74], [196, 62, 18]];
/** (`__letraLenta`) La de antes, punto por punto y de nuevo en cada tamaño. */
function letraLenta(ch: string, tono: TonoGotico, talla: TallaGotica, kp: number): HTMLCanvasElement {
  const k = `${ch}|${tono}|${talla}|${kp}`; let c = letras.get(k); if (c) return c;
  const f = fina(ch, talla), { W, H, m, r } = f, d = distancia(m, W, H), P = rampaGotica(tono), arde = tono === 'brasa', sem = ch.charCodeAt(0) * 3.7;
  const bis = FINO * (talla === 'grande' ? 0.62 : 0.5), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!, im = g.createImageData(W, H), o = im.data;
  const alt = (x: number, y: number) => { const v = x < 0 || y < 0 || x >= W || y >= H ? -9 : d[y * W + x]; const t = Math.max(0, Math.min(1, v / bis)); return Math.sin(t * Math.PI / 2); };
  const y0 = r.arriba * FINO, ya = r.alto * FINO, [cr, cg, cb, ca] = P.canto, gr = FINO * 0.86, sx = Math.round(FINO * 0.55), sy = Math.round(FINO * 0.95);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, j = i * 4, dd = d[i]; let R = 0, G = 0, B = 0, A = 0;
    // la sombra que cae y el canto oscuro
    { const xs = x - sx, ys = y - sy, ds = xs >= 0 && ys >= 0 ? d[ys * W + xs] : -99, so = Math.max(0, Math.min(1, 1 + ds / (FINO * 0.7))) * 0.62, ct = Math.max(0, Math.min(1, (dd + gr) / (gr * 0.42))) * ca; A = Math.max(so, ct); R = cr; G = cg; B = cb; }
    if (dd > -1) {
      const cob = Math.max(0, Math.min(1, dd + 0.5)), v = Math.max(0, Math.min(1, (y - y0) / ya)), nx = alt(x - 1, y) - alt(x + 1, y), ny = alt(x, y - 1) - alt(x, y + 1), n = Math.hypot(nx, ny, 0.42), lz = (nx * -0.52 + ny * -0.72 + 0.42 * 0.46) / n;
      // (encendida: al blanco arriba donde la lame la llama, naranja al medio y brasa honda en los pies)
      let q = arde ? [0, 1, 2].map((c2) => (v < 0.5 ? CAL[0][c2] + (CAL[1][c2] - CAL[0][c2]) * v * 2 : CAL[1][c2] + (CAL[2][c2] - CAL[1][c2]) * (v - 0.5) * 2)) : [0, 1, 2].map((c2) => P.arriba[c2] + (P.abajo[c2] - P.arriba[c2]) * Math.pow(v, 0.9));
      const u = Math.max(-1, Math.min(1, lz)); q = u > 0.2 ? q.map((c2, e) => c2 + (P.luz[e] - c2) * Math.min(1, (u - 0.2) * 1.05)) : q.map((c2, e) => c2 + (P.sombra[e] - c2) * Math.min(1, (0.2 - u) * 0.95));
      // el martillo y el desgaste: manchas anchas y picaduras; en lo que arde, vetas que van al blanco
      const mt = ruido(x / 5.2 + sem, y / 5.2), pi = ruido(x / 1.9 + sem * 2, y / 1.9); let kk = 0.90 + 0.20 * mt; if (pi > 0.80 && !arde) kk *= 0.78; if (arde) { const ve = 1 - Math.min(1, Math.abs(ruido(x / 7.5 + sem, y / 9 + 3) - 0.5) * 9); kk += ve * 0.22; }
      q = q.map((c2) => c2 * kk); R = R + (q[0] - R) * cob; G = G + (q[1] - G) * cob; B = B + (q[2] - B) * cob; A = Math.max(A, cob);
    }
    o[j] = Math.min(255, R); o[j + 1] = Math.min(255, G); o[j + 2] = Math.min(255, B); o[j + 3] = A * 255;
  }
  g.putImageData(im, 0, 0); c = document.createElement('canvas'); c.width = Math.round(r.w * kp); c.height = Math.round(r.h * kp); const q = c.getContext('2d')!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, c.width, c.height); cv.width = 1;
  if (letras.size > 700) letras.delete(letras.keys().next().value!); letras.set(k, c); return c;
}
// (27 dic 2026, Rick: «no es fluido ni en el PC») Cada letra se forjaba entera por tamaño: una cifra de daño más grande que las de antes, o el nombre de un jefe, eran decenas de milésimas en medio de la
// pelea. Ahora la letra se forja una vez por color (`base`, con la cuenta suelta en vez de listas por punto: el mismo resultado, punto por punto) y cada tamaño sale de achicarla.
const bases = new Map<string, HTMLCanvasElement>(), lejos = new Map<string, Float32Array>();
function base(ch: string, tono: TonoGotico, talla: TallaGotica): HTMLCanvasElement {
  const k = `${ch}|${tono}|${talla}`; let cv = bases.get(k); if (cv) return cv;
  const { W, H, m, r } = fina(ch, talla), kd = talla + ch; let d = lejos.get(kd); if (!d) { d = distancia(m, W, H); if (lejos.size > 160) lejos.delete(lejos.keys().next().value!); lejos.set(kd, d); }
  const P = rampaGotica(tono), arde = tono === 'brasa', sem = ch.charCodeAt(0) * 3.7, bis = FINO * (talla === 'grande' ? 0.62 : 0.5);
  cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!, im = g.createImageData(W, H), o = im.data;
  // la altura del bisel, con un borde de cero alrededor
  const AW = W + 2, al = new Float64Array(AW * (H + 2)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.max(0, Math.min(1, d[y * W + x] / bis)); al[(y + 1) * AW + x + 1] = Math.sin(t * Math.PI / 2); }
  // el ruido del martillo, con sus esquinas ya tiradas
  const red = (ox: number, px: number, oy: number, py: number) => { const x0 = Math.floor(ox), y0 = Math.floor(oy), nx = Math.floor((W - 1) / px + ox) - x0 + 2, ny = Math.floor((H - 1) / py + oy) - y0 + 2, t = new Float64Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) t[y * nx + x] = hs(x0 + x, y0 + y);
    return (x: number, y: number) => { const X = x / px + ox, Y = y / py + oy, ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), q = (iy - y0) * nx + ix - x0, a = t[q], b = t[q + 1], c = t[q + nx], e = t[q + nx + 1]; return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v; }; };
  const mar = red(sem, 5.2, 0, 5.2), pic = red(sem * 2, 1.9, 0, 1.9), vet = arde ? red(sem, 7.5, 3, 9) : null;
  const y0 = r.arriba * FINO, ya = r.alto * FINO, [cr, cg, cb, ca] = P.canto, gr = FINO * 0.86, sx = Math.round(FINO * 0.55), sy = Math.round(FINO * 0.95), L = P.luz, S = P.sombra, A0 = P.arriba, A1 = P.abajo, [C0, C1, C2] = CAL;
  for (let y = 0; y < H; y++) {
    const v = Math.max(0, Math.min(1, (y - y0) / ya)), pw = Math.pow(v, 0.9), m2 = v < 0.5;
    const b0 = arde ? (m2 ? C0[0] + (C1[0] - C0[0]) * v * 2 : C1[0] + (C2[0] - C1[0]) * (v - 0.5) * 2) : A0[0] + (A1[0] - A0[0]) * pw, b1 = arde ? (m2 ? C0[1] + (C1[1] - C0[1]) * v * 2 : C1[1] + (C2[1] - C1[1]) * (v - 0.5) * 2) : A0[1] + (A1[1] - A0[1]) * pw, b2 = arde ? (m2 ? C0[2] + (C1[2] - C0[2]) * v * 2 : C1[2] + (C2[2] - C1[2]) * (v - 0.5) * 2) : A0[2] + (A1[2] - A0[2]) * pw;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4, dd = d[i], xs = x - sx, ys = y - sy, ds = xs >= 0 && ys >= 0 ? d[ys * W + xs] : -99, so = Math.max(0, Math.min(1, 1 + ds / (FINO * 0.7))) * 0.62, ct = Math.max(0, Math.min(1, (dd + gr) / (gr * 0.42))) * ca; let A = Math.max(so, ct), R = cr, G = cg, B = cb;
      if (dd > -1) {
        const cob = Math.max(0, Math.min(1, dd + 0.5)), q = (y + 1) * AW + x + 1, nx = al[q - 1] - al[q + 1], ny = al[q - AW] - al[q + AW], n = Math.hypot(nx, ny, 0.42), lz = (nx * -0.52 + ny * -0.72 + 0.42 * 0.46) / n, u = Math.max(-1, Math.min(1, lz));
        let q0 = b0, q1 = b1, q2 = b2; if (u > 0.2) { const f = Math.min(1, (u - 0.2) * 1.05); q0 += (L[0] - q0) * f; q1 += (L[1] - q1) * f; q2 += (L[2] - q2) * f; } else { const f = Math.min(1, (0.2 - u) * 0.95); q0 += (S[0] - q0) * f; q1 += (S[1] - q1) * f; q2 += (S[2] - q2) * f; }
        // el martillo y el desgaste: manchas anchas y picaduras; en lo que arde, vetas que van al blanco
        let kk = 0.90 + 0.20 * mar(x, y); if (!arde) { if (pic(x, y) > 0.80) kk *= 0.78; } else kk += (1 - Math.min(1, Math.abs(vet!(x, y) - 0.5) * 9)) * 0.22;
        R = R + (q0 * kk - R) * cob; G = G + (q1 * kk - G) * cob; B = B + (q2 * kk - B) * cob; A = Math.max(A, cob);
      }
      o[j] = Math.min(255, R); o[j + 1] = Math.min(255, G); o[j + 2] = Math.min(255, B); o[j + 3] = A * 255;
    }
  }
  g.putImageData(im, 0, 0); if (bases.size > 420) bases.delete(bases.keys().next().value!); bases.set(k, cv); return cv;
}
/** Una letra forjada, a `kp` puntos del aparato por punto. */
function letra(ch: string, tono: TonoGotico, talla: TallaGotica, kp: number): HTMLCanvasElement {
  if ((window as any).__letraLenta) return letraLenta(ch, tono, talla, kp);
  const k = `${ch}|${tono}|${talla}|${kp}`; let c = letras.get(k); if (c) return c; const cv = base(ch, tono, talla), r = fina(ch, talla).r;
  c = document.createElement('canvas'); c.width = Math.round(r.w * kp); c.height = Math.round(r.h * kp); const q = c.getContext('2d')!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, c.width, c.height);
  if (letras.size > 700) letras.delete(letras.keys().next().value!); letras.set(k, c); return c;
}
// Lo que se sabe que va a salir (las cifras de daño de cada color, el nombre del jefe de la sala) se forja de a una letra por vez en los ratos libres.
const porForjar: { ch: string; tono: TonoGotico; talla: TallaGotica }[] = [], pedidas = new Set<string>();
export function encargarLetras(s: string, tono: TonoGotico, talla: TallaGotica) { if (!letraFina()) return; for (const ch of versales(s)) { if (/\s/.test(ch)) continue; const k = `${ch}|${tono}|${talla}`; if (pedidas.has(k) || bases.has(k)) continue; pedidas.add(k); porForjar.push({ ch, tono, talla }); } }
/** Forja una letra pendiente. Devuelve cuántas quedan. */
export function forjarUna(): number { const l = porForjar.shift(); if (l) { pedidas.delete(`${l.ch}|${l.tono}|${l.talla}`); try { base(l.ch, l.tono, l.talla); } catch { /* sin lienzo no hay letra */ } } return porForjar.length; }
/** El texto forjado, a puntos del aparato (mide lo mismo que el de bloques: r.w x r.h por `kp`). */
export function lienzoForjado(s: string, tono: TonoGotico, talla: TallaGotica, kp: number): { c: HTMLCanvasElement; r: RasterGotico } {
  const k = `${s}|${tono}|${talla}|${kp}`; let t = textos.get(k); if (t) return t;
  const r = rasterGotico(s, talla), c = document.createElement('canvas'); c.width = r.w * kp; c.height = r.h * kp; const g = c.getContext('2d')!, sep = talla === 'grande' ? 2 : 1, esp = talla === 'grande' ? 5 : 3; let x = 0; const cs = versales(s);
  for (let i = 0; i < cs.length; i++) { const ch = cs[i]; if (/\s/.test(ch)) { x += esp; continue; } const l = rasterGotico(ch, talla); g.drawImage(letra(ch, tono, talla, kp), x * kp, 0); x += l.w - 4 + sep; }
  t = { c, r }; if (textos.size > 220) textos.delete(textos.keys().next().value!); textos.set(k, t); return t;
}
const halos = new Map<string, HTMLCanvasElement>();
/** El resplandor de lo encendido: el texto achicado seis veces y teñido, que al agrandarse suave queda desenfocado (Safari no tiene `filter` en el lienzo). */
function halo(s: string, talla: TallaGotica, kp: number): HTMLCanvasElement {
  const k = `${s}|${talla}|${kp}`; let h = halos.get(k); if (h) return h; const b = lienzoForjado(s, 'brasa', talla, kp).c, m = 6 * kp, f = 1 / (2.2 * kp); h = document.createElement('canvas'); h.width = Math.ceil((b.width + m * 2) * f); h.height = Math.ceil((b.height + m * 2) * f); const g = h.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const [dx, dy, a] of [[0, 0, 1], [-1.6, 0, 0.5], [1.6, 0, 0.5], [0, -1.8, 0.6], [0, 1.4, 0.45], [-1.2, -1.4, 0.4], [1.2, -1.4, 0.4]]) { g.globalAlpha = a * 0.55; g.drawImage(b, (m + dx * kp) * f, (m + dy * kp) * f, b.width * f, b.height * f); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ff6418'; g.fillRect(0, 0, h.width, h.height); if (halos.size > 40) halos.delete(halos.keys().next().value!); halos.set(k, h); return h;
}
/** Pega un texto gótico con su esquina en (ox, oy): forjado si el punto da para afinar, o en bloques. */
export function pegarGotico(s: string, tono: TonoGotico, talla: TallaGotica, ox: number, oy: number, kp: number, alfa: number) {
  if (alfa <= 0.003) return;
  if (tono === 'brasa' && letraFina() && kp > 1) { const h = halo(s, talla, kp), T = ctx.getTransform(), b = lienzoForjado(s, tono, talla, kp).c, m = 6 * kp, t = performance.now() / 1000; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, alfa) * (0.50 + 0.07 * Math.sin(t * 6.7) + 0.05 * Math.sin(t * 15.3)); ctx.imageSmoothingEnabled = true; ctx.drawImage(h, ox - m / T.a, oy - m / T.a, (b.width + m * 2) / T.a, (b.height + m * 2) / T.a); ctx.restore(); }
  if (letraFina()) pegarPixel(lienzoForjado(s, tono, talla, kp).c, ox, oy, 1, alfa); else pegarPixel(lienzoGotico(s, tono, talla).c, ox, oy, kp, alfa);
}
