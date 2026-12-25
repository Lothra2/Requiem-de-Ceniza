// Las formas hechas de luz o de fuego (23 dic 2026). Los poderes que muestran una figura (el puño, la palma, el dragón, la campana, el espíritu, el
// martillo sagrado...) la pintaban como un recorte: contorno negro, un color plano y un filo. Se leía como un sello pegado encima. Acá la misma figura
// se pasa a calor: la distancia al borde da un cuerpo que arde por dentro y se apaga en el canto, los surcos se hunden, los filos y el emblema
// quedan al blanco, y alrededor le crece un aire tramado de su color (pixel, no degradé). Con `llama`, el calor se deshilacha hacia atrás: la figura
// está hecha de fuego. Se arma una vez por figura, rumbo, tamaño y fase, y se pega. `__formasPlanas` vuelve al recorte.
import { puntosLuego } from '../motor/lectura';
import type { Cuadro } from '../motor/assets';

const G = globalThis as any;
export const conFormaLuz = () => !G.__formasPlanas && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const hx = (s: string) => s.split(' ').map((x) => ((255 << 24) | (parseInt(x.slice(4, 6), 16) << 16) | (parseInt(x.slice(2, 4), 16) << 8) | parseInt(x.slice(0, 2), 16)) >>> 0);
/** Siete tonos: del aire más hondo al alma. */
export const RAMPA_LUZ: Record<string, Uint32Array> = {
  oro: Uint32Array.from(hx('2a1604 64400a a86c14 dc9c2c f8cc5c ffeaa2 fffcec')), fuego: Uint32Array.from(hx('2c0804 701404 b8340a ec6a14 ffa630 ffde78 fffae0')),
  azul: Uint32Array.from(hx('060c34 14247c 2a48c8 4c7cf4 88b4ff cce4ff ffffff')), violeta: Uint32Array.from(hx('16082e 3a1676 6628b8 9450ec c08cff e8ccff ffffff')),
  jade: Uint32Array.from(hx('04160c 0e3c22 1f7040 3ca464 78d494 c0f4cc f8fff8')), hielo: Uint32Array.from(hx('0a1a2c 1c3e5e 3a6e98 68a4cc a2d2ec dcf2fc ffffff')),
  viento: Uint32Array.from(hx('10181e 2a3c48 4c6676 7c9cac b0cad6 dcecf2 ffffff')), espectro: Uint32Array.from(hx('0a1034 1e2c78 3c54bc 6484e8 9cb6ff d4e0ff ffffff')),
  sangre: Uint32Array.from(hx('1c0204 4c080a 8c1410 cc2c1c f05c40 ffa890 fff0e8')), sombra: Uint32Array.from(hx('0a0412 22103a 422068 6c3aa0 9c66d0 cca4f0 f6ecff')),
  chi: Uint32Array.from(hx('1e1208 54381a 9c7440 d4aa6c f2d8a4 fff2d6 ffffff')), bronce: Uint32Array.from(hx('1a0a04 4a220a 86481a c67e34 eab868 ffe2a6 fffaea')),
  acero: Uint32Array.from(hx('0c1220 28344a 55647e 8a9ab6 bccae0 e8f0fa ffffff')), alba: Uint32Array.from(hx('1e0716 5c142e b63446 f26c48 ffac6a ffdfb4 fffcf2')),
  animas: Uint32Array.from(hx('04161a 0c3e44 1e747a 44b0ac 8ce0d4 d0fcf0 ffffff')), hueso: Uint32Array.from(hx('100c0a 342a22 645444 98866c c8b896 ece2c8 fffcf0')), verde: Uint32Array.from(hx('061204 163a0c 2c701a 54a82c 90dc54 d0ff98 fafff0')),
};
const ruido = (x: number, y: number, s: number) => { const h = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }; const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; };
export interface OpLuz { /** hasta dónde llega el aire de afuera (puntos) */ aire?: number; /** el calor del cuerpo: 0 hondo, 1 al blanco */ calor?: number; /** deshilacha hacia (dx, dy) de pantalla: la figura es de llama */ llama?: [number, number]; fase?: number; /** cuánto tapa el cuerpo (0 a 1) */ cuerpo?: number; /** volumen: cuánto suma o resta la luz en cada punto (-1 a 1) */ sombra?: (X: number, Y: number) => number }
/**
 * Pinta en `x` la figura `mat` (0 nada, 1 hueco oscuro, 2 cuerpo, 3 filo, 4 emblema, 5 cuerpo en sombra), W x H, con la rampa dada.
 */
export function pintaLuz(x: CanvasRenderingContext2D, mat: Uint8Array, W: number, H: number, rampa: string, o: OpLuz = {}) {
  const R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro, aire = o.aire ?? 5, N = W * H, BIG = 1e3, dentro = new Float32Array(N), fuera = new Float32Array(N), ll = o.llama, fase = o.fase ?? 0;
  for (let i = 0; i < N; i++) { dentro[i] = mat[i] ? BIG : 0; fuera[i] = mat[i] ? 0 : BIG; }
  // distancias (dos pasadas de chaflán)
  const pasa = (d: Float32Array) => { for (let y = 0; y < H; y++) for (let k = y * W, X = 0; X < W; X++, k++) { let v = d[k]; if (X) v = Math.min(v, d[k - 1] + 1); if (y) { v = Math.min(v, d[k - W] + 1); if (X) v = Math.min(v, d[k - W - 1] + 1.41); if (X < W - 1) v = Math.min(v, d[k - W + 1] + 1.41); } d[k] = v; }
    for (let y = H - 1; y >= 0; y--) for (let X = W - 1, k = y * W + X; X >= 0; X--, k--) { let v = d[k]; if (X < W - 1) v = Math.min(v, d[k + 1] + 1); if (y < H - 1) { v = Math.min(v, d[k + W] + 1); if (X < W - 1) v = Math.min(v, d[k + W + 1] + 1.41); if (X) v = Math.min(v, d[k + W - 1] + 1.41); } d[k] = v; } };
  pasa(dentro); pasa(fuera);
  let gordo = 1; for (let i = 0; i < N; i++) if (dentro[i] > gordo) gordo = dentro[i]; gordo = Math.min(7, gordo);
  const im = x.createImageData(W, H), out = new Uint32Array(im.data.buffer), base = 0.27 + 0.36 * (o.calor ?? 0.5), cuerpo = o.cuerpo ?? 1;
  const mir = (X: number, Y: number, t: Float32Array) => { const a = Math.max(0, Math.min(W - 1, Math.round(X))), b = Math.max(0, Math.min(H - 1, Math.round(Y))); return t[b * W + a]; };
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const k = y * W + X; let m = mat[k], din = dentro[k], dfu = fuera[k], cola = 0;
    if (ll) { // de llama: se mira un poco adelante (la figura tira lenguas hacia atrás), con el borde comido por el ruido que corre
      const n = ruido(X * 0.22 - ll[0] * fase * 3.1, y * 0.22 - ll[1] * fase * 3.1, 7) * 0.65 + ruido(X * 0.5 - ll[0] * fase * 6, y * 0.5 - ll[1] * fase * 6, 11) * 0.35; if (!m) { for (let q = 1; q <= 5; q++) { const l = q * 2.3 * (0.35 + 1.3 * n), X1 = X - ll[0] * l, Y1 = y - ll[1] * l, d1 = mir(X1, Y1, dentro); if (d1 > 0.9) { cola = Math.max(cola, (0.62 - q * 0.1) * (0.55 + 0.75 * n)); break; } } } else if (din < 1.7 && n < 0.34 && m !== 3 && m !== 4) { m = 0; dfu = 1; } }
    let h: number, a = 1;
    if (m) { h = base + 0.3 * Math.min(1, din / gordo) + (o.sombra ? o.sombra(X, y) * 0.42 : 0); if (m === 1) h = 0.1; else if (m === 3) h += 0.26; else if (m === 4) h = 1.02; else if (m === 5) h -= 0.2; if (din < 1.5 && m !== 3 && m !== 4) h -= 0.12; h += (ruido(X * 0.35, y * 0.35 - fase * 2, 3) - 0.5) * 0.12; a = cuerpo; }
    else { h = Math.max(cola, 0.36 * (1 - dfu / (aire + 0.5))); if (h <= 0.02) continue; a = cola > 0.05 ? Math.min(1, 0.4 + cola) : 0.85; }
    const t = BAYER[(y & 3) * 4 + (X & 3)], f = h * 7 - 0.5, i0 = Math.floor(f), fr = f - i0, i = fr > 0.68 ? i0 + 1 : fr < 0.32 ? i0 : fr - 0.5 + (t - 0.5) * 0.36 > 0 ? i0 + 1 : i0;
    if (!m && i <= 0 && h * 4.6 < t * 1.05) continue; const c = R[Math.max(0, Math.min(6, i))]; out[k] = (((Math.round(255 * a * (m ? 1 : Math.min(1, 0.35 + h * 1.5))) & 255) << 24) | (c & 0xffffff)) >>> 0; }
  x.putImageData(im, 0, 0);
}
// ------------------------------------------------------------------ el pilar de luz
const pilares = new Map<string, HTMLCanvasElement>();
/** Un haz que baja con el pie en (x, y): `w` medio ancho en puntos, `alto` cuánto se ve, `t` para que sus hebras corran, `a` de 0 a 1. Con su charco en el piso. */
export function pilarDeLuz(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, alto: number, t: number, rampa: string, a: number) {
  if (a <= 0.03 || alto < 4) return; const wq = Math.max(2, Math.round(w)), fase = Math.floor(t * 14) % 6, k = `${rampa}|${wq}|${fase}`, H = 250, W = wq * 8 + 8, pie = Math.ceil(wq * 1.9) + 2; let c = pilares.get(k);
  if (!c) { if (pilares.size > 90) pilares.clear(); c = document.createElement('canvas'); c.width = W; c.height = H + pie; const g = c.getContext('2d')!, im = g.createImageData(W, H + pie), o = new Uint32Array(im.data.buffer), R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro;
    for (let yy = 0; yy < H + pie; yy++) for (let X = 0; X < W; X++) { const dx = X - W / 2 + 0.5, v = (H - yy) / H; let h = 0; if (yy <= H) { const hebra = 0.72 + 0.42 * ruido(X * 0.55, yy * 0.025 - fase * 0.5, 5), b = Math.exp(-((dx / (wq * (1 + 0.12 * v))) ** 2) * 1.1); h = b * hebra * (1 - 0.45 * v) * (v > 0.75 ? (1 - v) / 0.25 : 1); }
      const ex = dx / (wq * 3.6), ey = (yy - H) / (wq * 1.8), e = Math.sqrt(ex * ex + ey * ey); if (e < 1) h = Math.max(h, 0.78 * (1 - e) ** 1.2 * (0.8 + 0.3 * ruido(X * 0.3, yy * 0.6 + fase, 9))); if (h < 0.05) continue;
      const tr = BAYER[(yy & 3) * 4 + (X & 3)], f = h * 7 - 0.4 + (tr - 0.5) * 0.5, i = Math.round(f); if (i <= 0 && h * 6 < tr) continue; o[yy * W + X] = (((Math.round(255 * Math.min(0.94, 0.2 + h * 1.05)) & 255) << 24) | (R[Math.max(0, Math.min(6, i))] & 0xffffff)) >>> 0; }
    g.putImageData(im, 0, 0); pilares.set(k, c); }
  const al = Math.min(H, Math.round(alto)), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a); ctx.drawImage(c, 0, H - al, W, al + pie, Math.round(x - W / 2), Math.round(y - al), W, al + pie); ctx.globalAlpha = a0;
}
// ------------------------------------------------------------------ el doble de luz de un cuerpo
/**
 * El mismo cuadro que se ve (el héroe, un muerto) hecho de luz: su relieve pasa a calor y el canto queda encendido. (25 dic 2026) En un PC con tarjeta leer el cuadro paraba el juego (el rastro de la
 * Embestida, cada mejora y cada cambio de forma leían de 16 a 18 veces por segundo): los puntos los trae el hilo de lectura y el lienzo, que se devuelve vacío, queda pintado uno o dos cuadros después (`listo`).
 */
export interface DobleLuz { c: HTMLCanvasElement; ox: number; oy: number; listo: boolean }
export function dobleDeLuz(q: { img?: any; x: number; y: number; w: number; h: number; ax: number; ay: number } | null | undefined, rampa: string): DobleLuz | null {
  if (!q || !q.img || q.w < 2) return null; try { const M = 7, W = q.w + M * 2, H = q.h + M * 2, c = document.createElement('canvas'); c.width = W; c.height = H; const r: DobleLuz = { c, ox: q.ax + M, oy: q.ay + M, listo: false };
    // (`s`: los puntos, de `an` de ancho, con el cuadro corrido `mg` puntos)
    const pinta = (g: CanvasRenderingContext2D, s: Uint8ClampedArray, an: number, mg: number) => { const mat = new Uint8Array(W * H), lum = new Float32Array(W * H); let lo = 255, hi = 0;
      for (let y = 0; y < q.h; y++) for (let x = 0, i = (y + M) * W + M, k = ((y + mg) * an + mg) * 4; x < q.w; x++, i++, k += 4) if (s[k + 3] > 90) { mat[i] = 2; const l = s[k] * 0.35 + s[k + 1] * 0.5 + s[k + 2] * 0.15; lum[i] = l; if (l > hi) hi = l; if (l < lo) lo = l; }
      const d = Math.max(20, hi - lo) * 0.8; for (let i = 0; i < lum.length; i++) if (mat[i]) { const v = (lum[i] - lo) / d; mat[i] = v > 0.78 ? 3 : v < 0.2 ? 5 : v < 0.07 ? 1 : 2; } pintaLuz(g, mat, W, H, rampa, { aire: 6, calor: 0.45, cuerpo: 0.86 }); r.listo = true; };
    const P = puntosLuego(q as Cuadro, (d) => { if (d) pinta(c.getContext('2d')!, d, q.w, 0); }); if (P === false) return null; if (P) return r;
    const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(q.img, q.x, q.y, q.w, q.h, M, M, q.w, q.h); const s = g.getImageData(0, 0, W, H).data; g.clearRect(0, 0, W, H); pinta(g, s, W, M); return r; } catch { return null; }
}
// ------------------------------------------------------------------ glifos y calaveras de llama
const chicos = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
/** Un dibujo de letras (como los de las maldiciones: '.' nada, 1 hondo, 2 cuerpo, 3 filo, 4 brillo, 5 sombra) crecido sin escalones y pasado a llama que sube. */
export function glifoDeLuz(id: string, g: string[], esc: number, rampa: string, fase: number): { c: HTMLCanvasElement; ox: number; oy: number } {
  const f = ((Math.floor(fase) % 6) + 6) % 6, k = `g|${id}|${esc}|${rampa}|${f}`; let s = chicos.get(k); if (s) return s; if (chicos.size > 400) chicos.clear(); const gw = Math.max(...g.map((r) => r.length)), gh = g.length, M = 9, W = Math.ceil(gw * esc) + M * 2, H = Math.ceil(gh * esc) + M * 2 + 4, mat = new Uint8Array(W * H), val = (x: number, y: number) => { const c = g[y]?.[x]; return c && c !== '.' ? +c : 0; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - M) / esc - 0.5, v = (y + 0.5 - M - 4) / esc - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), a = u - x0, b = v - y0, lleno = (q: number) => (q ? 1 : 0), o = (lleno(val(x0, y0)) * (1 - a) + lleno(val(x0 + 1, y0)) * a) * (1 - b) + (lleno(val(x0, y0 + 1)) * (1 - a) + lleno(val(x0 + 1, y0 + 1)) * a) * b; if (o < 0.5) continue; const hon = (q: number) => (q === 1 ? 1 : 0), d = (hon(val(x0, y0)) * (1 - a) + hon(val(x0 + 1, y0)) * a) * (1 - b) + (hon(val(x0, y0 + 1)) * (1 - a) + hon(val(x0 + 1, y0 + 1)) * a) * b, n = val(Math.round(u), Math.round(v)); mat[y * W + x] = d > 0.5 ? 1 : n > 1 ? n : 2; }
  const c = document.createElement('canvas'); c.width = W; c.height = H; pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 6, calor: 0.45, llama: [0, -1], fase: f * 0.7 }); s = { c, ox: W / 2, oy: H - M }; chicos.set(k, s); return s;
}
/** La calavera que grita, de llama: mira a la cámara con la mandíbula abierta y arde hacia (-dx, -dy), de donde viene. Centro como ancla. */
export function calaveraDeLuz(dx: number, dy: number, esc: number, rampa: string, fase: number, abre = 1): { c: HTMLCanvasElement; ox: number; oy: number } {
  const st = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 6)) % 12) + 12) % 12, f = ((Math.floor(fase) % 5) + 5) % 5, ek = Math.round(esc * 4) / 4, ab = Math.round(abre * 2) / 2, k = `c|${st}|${ek}|${rampa}|${f}|${ab}`; let s = chicos.get(k); if (s) return s; if (chicos.size > 400) chicos.clear(); const an = (st * Math.PI) / 6, ca = Math.cos(an), sa = Math.sin(an), R0 = Math.ceil(17 * ek) + 9, W = R0 * 2, mat = new Uint8Array(W * W), lad = ca * 1.7, inc = ca * 0.22;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u0 = (x + 0.5 - R0) / ek, v0 = (y + 0.5 - R0) / ek, u = u0 + v0 * inc, v = v0, a = Math.abs(u), us = u - lad; let m = 0; const boca = 5.2, cae = 3.4 * ab;
    if ((u / 8.2) ** 2 + ((v + 3.4) / 7.6) ** 2 <= 1) m = 2; else if (a < 5.9 - Math.max(0, v - 1) * 0.35 && v > 0 && v < boca) m = 2; else if (a < 4.6 - Math.max(0, v - boca - cae - 1) * 0.5 && v > boca + cae - 0.4 && v < boca + cae + 3.3) m = 2; else if (a > 3.3 && a < 4.7 && v >= boca && v <= boca + cae) m = 5;
    if (m) { if (((us - 3.1) / 2.3) ** 2 + ((v + 1.7) / 2.6) ** 2 < 1 || ((us + 3.1) / 2.3) ** 2 + ((v + 1.7) / 2.6) ** 2 < 1) m = Math.hypot(Math.abs(us) - 3, v + 1.3) < 0.75 ? 4 : 1; else if (v > 0.9 && v < 3.6 && Math.abs(us) < 0.35 + (v - 0.9) * 0.42) m = 1; else if (v > 3.9 && v < boca && a < 4) m = Math.floor((us + 8) * 0.8) % 2 ? 3 : 5; else if (v > boca + cae - 0.4 && v < boca + cae + 1 && a < 3.6) m = Math.floor((us + 8.6) * 0.8) % 2 ? 3 : 1; else if (v < -7.6 || (Math.abs(us) > 5.4 && v < 0.4 && v > -3)) m = u < 0 ? 3 : 5; else if (v > -5 && v < -4.2 && Math.abs(us) > 1 && Math.abs(us) < 5) m = 3; }
    else if (a <= 3.3 && v >= boca && v <= boca + cae) m = 1; mat[y * W + x] = m; }
  const c = document.createElement('canvas'); c.width = c.height = W; pintaLuz(c.getContext('2d')!, mat, W, W, rampa, { aire: 6, calor: 0.4, llama: [-ca, -sa], fase: f * 0.7 }); s = { c, ox: R0, oy: R0 }; chicos.set(k, s); return s;
}
// ------------------------------------------------------------------ el hacha del verdugo
/** El hacha que cae del cielo (Ejecución), hecha de fuego: `ang` hacia dónde sale el mango en la pantalla, `lado` a qué lado del mango queda la hoja (1 o -1). El ancla, el medio
 *  del filo. `llama` hacia dónde deshilacha (de donde viene). */
export function hachaDeLuz(ang: number, lado: 1 | -1, esc: number, rampa: string, fase: number, llama: [number, number] | null = null): { c: HTMLCanvasElement; ox: number; oy: number } {
  const st = ((Math.round(ang / (Math.PI / 18)) % 36) + 36) % 36, f = ((Math.floor(fase) % 5) + 5) % 5, ek = Math.round(esc * 4) / 4, k = `h|${st}|${lado}|${ek}|${rampa}|${f}|${llama ? Math.round(Math.atan2(llama[1], llama[0]) * 2) : 'q'}`; let s = chicos.get(k); if (s) return s; if (chicos.size > 400) chicos.clear();
  const an = (st * Math.PI) / 18, ca = Math.cos(an), sa = Math.sin(an), nx = -sa * lado, ny = ca * lado, R0 = Math.ceil(60 * ek) + 8, W = R0 * 2, mat = new Uint8Array(W * W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - R0) / ek, v = (y + 0.5 - R0) / ek, a = u * ca + v * sa, b = u * nx + v * ny; let m = 0; // (a lo largo del mango, b hacia el filo)
    if (a > -8 && a < 52 && Math.abs(b) < 1.7 + (a > 44 ? 0.7 : 0) + 0.35 * Math.sin(a * 0.5)) m = a > 26 && a < 42 && Math.floor(a / 2.6) % 2 ? 5 : b * lado < 0 ? 3 : 2; if (Math.hypot(a - 53, b) < 3.2) m = 4; // (el mango con su cuero y el pomo)
    if (Math.abs(a) < 5 && Math.abs(b) < 3.6) m = 2;
    if (b > 1.5 && b < 25) { const q = (b - 1.5) / 20, hh = (3.6 + 16.5 * q ** 1.45) * (a > 0 ? 1.22 : 1), bf = 22.5 - (a / (a > 0 ? 24 : 19)) ** 2 * 7.5; if (Math.abs(a) < hh && b < bf) { m = b > bf - 2.6 ? 3 : 2; if (b > bf - 4.4 && m === 2) m = 5; const e = Math.hypot(a - 1, b - 10); if (e < 1.3) m = 4; else if (e < 3.4) m = 1; else if (Math.abs(Math.abs(a - 1) - (b - 8) * 0.55) < 0.6 && b > 13.4 && b < bf - 5) m = 1; } }
    if (b < -2 && b > -15 && Math.abs(a) < 4 * (1 + b / 15)) m = b < -9 ? 3 : 2; // (la púa de atrás)
    mat[y * W + x] = m; }
  const c = document.createElement('canvas'); c.width = c.height = W; pintaLuz(c.getContext('2d')!, mat, W, W, rampa, { aire: 7, calor: 0.42, llama: llama ?? undefined, fase: f * 0.7, sombra: (X, Y) => ((X - R0) * -0.5 + (Y - R0) * -0.7) / R0 }); s = { c, ox: Math.round(R0 + nx * 21 * ek), oy: Math.round(R0 + ny * 21 * ek) }; chicos.set(k, s); return s;
}
// ------------------------------------------------------------------ la luna
const lunas = new Map<number, HTMLCanvasElement>();
/** La luna llena (centro en x, y): sus mares y cráteres en plata, el borde que se apaga, el aire que la rodea y un hilo de nube que le pasa. */
export function lunaDeLuz(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, a: number) {
  if (a <= 0.03) return; const rq = Math.max(6, Math.round(r)), M = Math.round(rq * 0.9), W = (rq + M) * 2; let c = lunas.get(rq);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d')!, im = g.createImageData(W, W), o = new Uint32Array(im.data.buffer), P = Uint32Array.from(hx('0e1420 26324a 465a7c 7088ae a2b8d4 d2e0ee fbfdff')); const cr = Array.from({ length: 11 }, (_, i) => { const an = i * 2.4, q = Math.sqrt((i + 0.6) / 11) * 0.86; return [Math.cos(an) * q, Math.sin(an) * q, 0.07 + 0.12 * ((i * 7) % 5) / 5]; });
    for (let yy = 0; yy < W; yy++) for (let X = 0; X < W; X++) { const u = (X + 0.5 - W / 2) / rq, v = (yy + 0.5 - W / 2) / rq, d = Math.sqrt(u * u + v * v), b = BAYER[(yy & 3) * 4 + (X & 3)]; let h: number, al = 255; if (d <= 1) { const z = Math.sqrt(1 - d * d), mar = ruido(u * 2.1 + 5, v * 2.1 + 3, 4) * 0.65 + ruido(u * 5 + 2, v * 5, 8) * 0.35; h = 0.52 + 0.4 * (z * 0.55 - u * 0.42 - v * 0.42) - (mar > 0.52 ? (mar - 0.52) * 1.5 : 0); for (const [cu, cv, cr0] of cr) { const e = Math.hypot(u - cu, v - cv) / cr0; if (e < 1) h -= 0.14 * (1 - e) * (u - cu + v - cv < 0 ? 1.5 : 0.2); else if (e < 1.35) h += 0.1; } } else { const q = 1 - (d - 1) / 0.86; if (q <= 0) continue; h = 0.34 * q * q; if (h * 5 < b * 0.9) continue; al = 70 + 150 * h; }
      const i = Math.max(d <= 1 ? 1 : 0, Math.min(6, Math.round(h * 7 - 0.5 + (b - 0.5) * 0.6))); o[yy * W + X] = ((Math.round(al) << 24) | (P[i] & 0xffffff)) >>> 0; }
    g.putImageData(im, 0, 0); lunas.set(rq, c); }
  const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a); ctx.drawImage(c, Math.round(x - W / 2), Math.round(y - W / 2)); ctx.fillStyle = '#0c1018'; for (let k = 0; k < 3; k++) { const yy = Math.round(y + (k - 0.6) * rq * 0.5), dx = Math.round(((t * 9 + k * 40) % (rq * 3)) - rq * 1.5); ctx.globalAlpha = a0 * a * 0.45; ctx.fillRect(Math.round(x + dx - rq * 0.7), yy, Math.round(rq * 1.4), 2); ctx.globalAlpha = a0 * a * 0.3; ctx.fillRect(Math.round(x + dx - rq * 1.1), yy + 2, Math.round(rq * 1.9), 1); } ctx.globalAlpha = a0;
}
G.__formaLuz = { hachaDeLuz, lunaDeLuz, glifoDeLuz, calaveraDeLuz, pintaLuz, RAMPA_LUZ, pilarDeLuz, dobleDeLuz };
