// El hielo que queda en el piso (23 dic 2026): la escarcha que crece en helechos y las púas de cristal. Cada clase tenía la suya (una mancha celeste
// lisa con crucecitas y triángulos de tres rayas): ahora las cuatro que congelan (arcanista, monje, druida y alquimista) usan estas. La escarcha es un
// velo tramado con estrellas de seis brazos que se ramifican, tendidas en el piso, y crece desde el centro. Las púas son prismas con tres caras
// (la de la luz, la del medio y la de sombra), la arista que brilla y el corazón más claro. Se arman una vez y se pegan. `__hieloViejo`, lo de antes.
import { E } from '../nucleo/lienzo';
import { sitioFx } from '../mundo/tapa';
import { leerIndices } from '../motor/lectura';
const G = globalThis as any;
export const hayHielo = () => !G.__hieloViejo && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(X, Y) * (1 - a) + h2(X + 1, Y) * a) * (1 - b) + (h2(X, Y + 1) * (1 - a) + h2(X + 1, Y + 1) * a) * b; };
const C = (r: number, g: number, b: number, a: number) => ((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0;
interface Spr { c: HTMLCanvasElement; ox: number; oy: number; /** puntos de dibujo por punto del juego */ den?: number }
const guarda = new Map<string, Spr>(); const deja = (k: string, s: Spr) => { if (guarda.size > 420) guarda.clear(); guarda.set(k, s); return s; };

function escarchaImg(r: number, sem: number, etapa: number): Spr {
  const k = `e|${r}|${sem}|${etapa}`; const g = guarda.get(k); if (g) return g; const RX = r * 22.6, RY = r * 11.3, W = Math.ceil(RX * 2.2) + 8, H = Math.ceil(RY * 2.2) + 8, cx = W / 2, cy = H / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer), f = new Float32Array(W * H);
  // las estrellas: seis brazos con sus ramas a sesenta grados, tendidas en el piso (el alto a la mitad)
  let s = sem * 7919 + 13; const R = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }; const pon = (X: number, Y: number, v: number) => { const i = Math.round(X), j = Math.round(Y); if (i < 0 || j < 0 || i >= W || j >= H) return; const q = j * W + i; if (f[q] < v) f[q] = v; };
  const raya = (X: number, Y: number, a: number, l: number, v0: number, v1: number) => { const ca = Math.cos(a), sa = Math.sin(a) * 0.5; for (let q = 0; q <= l; q += 0.7) pon(X + ca * q, Y + sa * q, v0 + (v1 - v0) * (q / l)); };
  const n = Math.max(2, Math.round(1.6 + r * r * 2.6 + r * 1.2)); for (let i = 0; i < n; i++) { const an = R() * 6.283, d = i ? Math.sqrt(R()) * 0.86 : 0, X = cx + Math.cos(an) * d * RX, Y = cy + Math.sin(an) * d * RY, l = Math.min(r * 17 + 2, (i ? 6 + R() * 10 : 12 + 4 * Math.min(3, r)) * (1 - d * 0.35)), a0 = R() * 1.047;
    for (let b = 0; b < 6; b++) { const a = a0 + b * 1.0472, lb = l * (0.7 + 0.4 * R()); raya(X, Y, a, lb, 1, 0.5); for (let q = 3; q < lb - 1; q += 3) { const lr = Math.min(lb - q, 1.5 + (lb - q) * 0.55) * (0.6 + 0.5 * R()); for (const e of [-1.047, 1.047]) raya(X + Math.cos(a) * q, Y + Math.sin(a) * q * 0.5, a + e, lr, 0.72, 0.34); } } }
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const dx = (X - cx) / RX, dy = (y - cy) / RY, d = Math.sqrt(dx * dx + dy * dy); if (d > 1.1) continue; const nn = ruido(X * 0.09 + sem * 3, y * 0.18), b = 1 - d - 0.3 * nn + 0.08; if (b <= 0 || d > etapa * (0.75 + 0.45 * nn)) continue; const t = BAYER[(y & 3) * 4 + (X & 3)], v = f[y * W + X] * Math.min(1, b * 5);
    if (v > 0.9) o[y * W + X] = C(240, 251, 255, 0.95); else if (v > 0.62) o[y * W + X] = C(186, 224, 244, 0.85); else if (v > 0.4) o[y * W + X] = C(132, 184, 216, 0.72); else if (v > 0.2) o[y * W + X] = C(96, 146, 184, 0.55); else { const p = Math.min(1, b * 2.4) * (0.55 + 0.7 * ruido(X * 0.23 + 40, y * 0.46 + sem)); if (p > t * 0.95) o[y * W + X] = p > 0.7 + t * 0.3 ? C(120, 170, 204, 0.42) : C(74, 118, 158, 0.38); } }
  x.putImageData(im, 0, 0); return deja(k, { c, ox: Math.round(cx), oy: Math.round(cy) });
}
/** La escarcha horneada (27 dic 2026, hornear/fuego3d/escarcha.py): helechos de hielo con relieve sobre una lámina de borde comido, que crecen desde el medio. La de puntos con crucecitas, al
 *  lado de un jefe esculpido, se veía de otro juego (`__hieloPunteado`). Tres planos en gris, uno debajo del otro: cuándo nace cada punto, su luz y cuánto tapa. Tres variantes de 3 casillas. */
const EW = 272, EH = 136, TONOS_ESC = [[14, 42, 80], [52, 104, 156], [112, 170, 216], [188, 224, 246], [248, 253, 255]]; let hojaEsc: { d: Uint8Array; w: number; h: number } | null | undefined;
function pedirEsc() { if (hojaEsc !== undefined) return hojaEsc; hojaEsc = null; const url = './mov/fx/v_escarcha.webp', pag = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const q = g.getImageData(0, 0, im.width, im.height).data, d = new Uint8Array(im.width * im.height); for (let i = 0, k = 0; i < d.length; i++, k += 4) d[i] = q[k]; hojaEsc = { d, w: im.width, h: im.height }; }; im.src = url; }; if (E.tactil || !leerIndices(url, (r) => { if (r) hojaEsc = r; else pag(); })) pag(); return hojaEsc; }
function escarchaFina(v: number, e: number): Spr | null {
  const H = pedirEsc(); if (!H) return null; const k = `z|${v}|${e}`; const g0 = guarda.get(k); if (g0) return g0; const c = document.createElement('canvas'); c.width = EW; c.height = EH; const x = c.getContext('2d')!, im = x.createImageData(EW, EH), o = new Uint32Array(im.data.buffer), t = new Uint32Array(256), u = e * 196, N = H.w * EH; // (nace llega a 1,3 en 255)
  for (let i = 0; i < 256; i++) { const q = (i / 255) * 4, a = Math.min(3, Math.floor(q)), f = q - a, m = (h: number) => Math.round(TONOS_ESC[a][h] * (1 - f) + TONOS_ESC[a + 1][h] * f); t[i] = (m(2) << 16) | (m(1) << 8) | m(0); }
  for (let y = 0, i = 0; y < EH; y++) for (let X = 0, q = y * H.w + v * EW; X < EW; X++, i++, q++) { const a = H.d[q + 2 * N] * Math.max(0, Math.min(1, (u - H.d[q]) / 16)); if (a > 4) o[i] = ((Math.round(a) << 24) | t[H.d[q + N]]) >>> 0; }
  x.putImageData(im, 0, 0); return deja(k, { c, ox: EW / 4, oy: EH / 4, den: 2 });
}
/** La escarcha del piso con el centro en (px, py) de pantalla: `r` casillas, `t` segundos desde que nació, `a` de 0 a 1. */
export function escarchaPiso(ctx: CanvasRenderingContext2D, px: number, py: number, r: number, t: number, a: number, sem: number) {
  if (a <= 0.03 || r < 0.12) return; const rq = Math.max(0.25, Math.round(r * 4) / 4), e = t < 0.05 ? 0.35 : t < 0.11 ? 0.6 : t < 0.19 ? 0.85 : 1.6, fi = G.__hieloPunteado ? null : escarchaFina(((sem % 3) + 3) % 3, Math.min(1.5, Math.ceil((0.22 + t * 5.4) * 8) / 8)), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a);
  if (fi) { const m0 = ctx.imageSmoothingEnabled, z = r / 3; ctx.imageSmoothingEnabled = true; ctx.drawImage(fi.c, Math.round(px) - fi.ox * z, Math.round(py) - fi.oy * z, fi.ox * 2 * z, fi.oy * 2 * z); ctx.imageSmoothingEnabled = m0; } else { const s = escarchaImg(rq, ((sem % (rq > 3 ? 3 : 9)) + 9) % 9, e); ctx.drawImage(s.c, Math.round(px - s.ox), Math.round(py - s.oy)); } ctx.globalAlpha = a0;
  // los destellos: un punto que se enciende y se apaga, cada uno a su hora
  if (a > 0.4) { const n = Math.min(9, Math.round(2 + rq * 3)); ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const q = Math.sin(t * 5 + i * 2.4 + sem); if (q < 0.86) continue; const an = h2(i, sem) * 6.283, d = Math.sqrt(h2(sem, i)) * rq * 0.8, X = Math.round(px + Math.cos(an) * d * 22.6), Y = Math.round(py + Math.sin(an) * d * 11.3); ctx.globalAlpha = a0 * a; ctx.fillRect(X, Y, 1, 1); if (q > 0.95) { ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); } } ctx.globalAlpha = a0; }
}

function puaImg(h: number, inc: number, v: number): Spr {
  const k = `p|${h}|${inc}|${v}`; const g = guarda.get(k); if (g) return g; const w = Math.max(1.6, h * (0.13 + 0.05 * h2(v, 3))), W = Math.ceil(w * 2 + Math.abs(inc) * h) + 6, H = h + 5, cx = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer), pi = 0.28 + 0.2 * h2(v, 9), a1 = -0.35 + 0.3 * h2(v, 1), a2 = 0.3 + 0.25 * h2(v, 2);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const yy = y - 2; const u = yy / h, eje = cx + inc * h * (1 - u) - inc * h * 0.5, m = u < 0 ? 0 : u < pi ? u / pi : 1 - (u - pi) * 0.12, hw = w * m, d = X - eje; if (u < -0.01 || u > 1.03) continue; const t = BAYER[(y & 3) * 4 + (X & 3)];
    if (Math.abs(d) <= hw) { const q = d / Math.max(0.6, hw), fondo = Math.max(0, (u - 0.72) / 0.3); let r = 0, gg = 0, b = 0; const ar = Math.abs(q - a1) * hw < 0.6 || (u < pi && Math.abs(q - a2) * hw < 0.5);
      if (ar) { r = 236; gg = 250; b = 255; } else if (q < a1) { const cl = u < 0.5 - 0.2 * t; r = cl ? 206 : 168; gg = cl ? 236 : 212; b = cl ? 250 : 238; } else if (q < a2) { const cl = ((yy + Math.round(d) * 2) % 11 + 11) % 11 < 2; r = cl ? 176 : 104; gg = cl ? 216 : 164; b = cl ? 240 : 208; } else { r = 48; gg = 96; b = 146; if (q > 0.8) { r = 82; gg = 134; b = 180; } }
      const s = 1 - 0.45 * fondo; o[y * W + X] = C(Math.round(r * s), Math.round(gg * s), Math.round(b * s + 14 * fondo), 0.94 - 0.35 * Math.max(0, fondo - t * 0.5)); }
    else if (Math.abs(d) <= hw + 1.05 && u > 0.02) o[y * W + X] = d > 0 ? C(14, 34, 56, 0.85) : C(30, 62, 92, 0.6); }
  x.putImageData(im, 0, 0); return deja(k, { c, ox: Math.round(cx - inc * h * 0.5), oy: H - 3 });
}
/** Las púas trazadas rayo por rayo (27 dic 2026, hornear/fuego3d/puas.py): ocho matas de cristal en una hoja de color, a dos puntos por punto. `__puasPlanas`, las de tres caras. */
let hojaPuas: HTMLImageElement | null = null; const PW = 64, PH = 100, PIE = 88, ALTO = 80;
function pedirPuas(): HTMLImageElement | null { if (!hojaPuas) { hojaPuas = new Image(); hojaPuas.decoding = 'async'; hojaPuas.src = './mov/fx/v_puas.webp'; } return hojaPuas.complete && hojaPuas.naturalWidth ? hojaPuas : null; }
/** Baja las dos hojas del hielo antes de que hagan falta (llamas.ts, con las del fuego). */
export const calentarHielo = () => { if (!G.__hieloPunteado) pedirEsc(); if (!G.__puasPlanas) pedirPuas(); };
/** Una púa de cristal con el pie en (x, y) de pantalla. `h` su alto entero, `crece` de 0 a 1 (sale del piso), `inc` cuánto se echa (-0,5 a 0,5). */
export function puaHielo(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, inc: number, sem: number, a = 1, crece = 1) {
  const hp = G.__puasPlanas ? null : pedirPuas(), v0 = Math.max(0, Math.min(1, crece));
  if (hp) { if (v0 * h < 2 || a <= 0.03) return; const a1 = ctx.globalAlpha, m0 = ctx.imageSmoothingEnabled, z = h / ALTO, n = ((sem % 8) + 8) % 8, sube = PIE * (1 - v0), sh = PH - sube; ctx.save(); ctx.globalAlpha = a1 * Math.min(1, a); ctx.imageSmoothingEnabled = true; ctx.translate(Math.round(x), Math.round(y)); ctx.transform(1, 0, -inc * 0.85, 1, 0, 0); // (se echa hacia un lado desde el pie, y al nacer sale del piso)
    ctx.drawImage(hp, n * PW, 0, PW, sh, -PW / 2 * z, -PIE * v0 * z, PW * z, sh * z); ctx.restore(); ctx.globalAlpha = a1; ctx.imageSmoothingEnabled = m0; return; }
  const hq = Math.max(5, Math.round(h / 2) * 2), s = puaImg(hq, Math.round(inc * 8) / 8, ((sem % 6) + 6) % 6), v = Math.max(0, Math.min(1, crece)); const al = Math.round(hq * v); if (al < 2 || a <= 0.03) return; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a);
  ctx.drawImage(s.c, 0, 0, s.c.width, al + 2, Math.round(x - s.ox), Math.round(y - al), s.c.width, al + 2); ctx.globalAlpha = a0;
}

// ------------------------------------------------------------------ la corona de púas (la nova): brota en anillos desde el centro hacia afuera
interface Pua { x: number; y: number; h: number; inc: number; sem: number; t: number; d: number; sale: number }
const puas: Pua[] = []; ((globalThis as any).__limpiadores ??= []).push(() => { puas.length = 0; });
/** Anillos de púas que brotan de a uno hasta `radio` casillas. `quedan`, los segundos de más que se quedan antes de hundirse; `dentro`, desde qué parte del radio. */
export function novaHielo(x: number, y: number, radio: number, o: { t?: number; quedan?: number; alto?: number; dentro?: number; paso?: number } = {}): boolean {
  if (!hayHielo()) return false; const tac = E.tactil, m = Math.max(1, Math.round(radio / 0.62)), al = o.alto ?? Math.min(34, 15 + radio * 4.5); for (let j = 0; j < m; j++) { const q = (j + 0.75) / m; if (q < (o.dentro ?? 0)) continue; const r = q * radio, n = Math.max(3, Math.round((3 + r * 5.2) * (tac ? 0.6 : 1))), a0 = Math.random() * 6.28;
    for (let i = 0; i < n; i++) { if (puas.length >= (tac ? 90 : 190)) return true; const an = a0 + (i / n) * 6.283 + (Math.random() - 0.5) * 0.35, rr = r + (Math.random() - 0.5) * 0.3, ca = Math.cos(an), sa = Math.sin(an), sq = sitioFx(x, y, x + ca * rr, y + sa * rr); if (!sq) continue; puas.push({ x: sq[0], y: sq[1], h: al * (0.5 + 0.55 * q) * (0.65 + 0.6 * Math.random()), inc: Math.max(-0.45, Math.min(0.45, (ca - sa) * 0.32 + (Math.random() - 0.5) * 0.12)), sem: Math.floor(Math.random() * 97), t: (o.t ?? 0) - r * (o.paso ?? 0.055) - Math.random() * 0.03, d: 0.5 + (o.quedan ?? 0) + Math.random() * 0.22, sale: 0.06 + Math.random() * 0.03 }); } } return true;
}
export function moverHielo(dt: number) { for (let i = puas.length - 1; i >= 0; i--) { const p = puas[i]; p.t += dt; if (p.t >= p.d) puas.splice(i, 1); } }
export function itemsHielo(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax: number; ay: number }[] {
  return puas.filter((p) => p.t >= 0).map((p) => ({ prof: p.x + p.y + 0.06, ax: p.x, ay: p.y, draw: () => { const [X, Y] = aP(p.x, p.y), q = p.d - p.t, c = p.t < p.sale ? p.t / p.sale : 1; puaHielo(ctx, X, Y, p.h, p.inc, p.sem, q < 0.16 ? q / 0.16 : 1, q < 0.2 ? 0.35 + 0.65 * (q / 0.2) : c); } }));
}
G.__hieloPiso = { escarchaPiso, puaHielo, novaHielo, puas };
