// Las pantallas de carga (24 dic 2026, Rick: "y la barra de carga y eso, que esté AAA como todo lo que estás haciendo"). La barra es una hoja de hierro forjada con el mismo oficio que
// el nombre (hornear/nombre/barra.py): el metal fundido corre por su canal, la punta chispea y al llenarse toda la hoja se pone al blanco. Va con lienzo común (sin tarjeta), así sale
// igual en el arranque, en los viajes y en un aparato sin tarjeta. `__cargaVieja` vuelve a las de antes.
import { ctx, W, H } from '../nucleo/lienzo';
import { imagenNombre, datosBarra, nombreFijo } from './nombre_vivo';
import { textoGotico } from './texto_gotico';
import { IDI } from './comun';

const hs = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const sprites = new Map<string, HTMLCanvasElement>();
/** Los puntos de luz y de ceniza, hechos una vez. */
export function punto(k: string, n: number, f: (g: CanvasRenderingContext2D, n: number) => void): HTMLCanvasElement { let c = sprites.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d')!, n); sprites.set(k, c); } return c; }
const radial = (cs: [number, string][]) => (g: CanvasRenderingContext2D, n: number) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [p, c] of cs) r.addColorStop(p, c); g.fillStyle = r; g.fillRect(0, 0, n, n); };
export const LUZ = () => punto('luz', 128, radial([[0, 'rgba(255,190,110,1)'], [0.10, 'rgba(255,140,56,.72)'], [0.34, 'rgba(255,84,22,.24)'], [0.68, 'rgba(200,40,8,.06)'], [1, 'rgba(120,20,0,0)']]));
export const BRASA = () => punto('brasa', 24, radial([[0, 'rgba(255,248,220,1)'], [0.22, 'rgba(255,206,120,1)'], [0.45, 'rgba(255,120,40,.62)'], [1, 'rgba(255,60,10,0)']]));
export const COPO = () => punto('copo', 24, radial([[0, 'rgba(240,246,255,1)'], [0.35, 'rgba(226,236,250,.86)'], [1, 'rgba(210,226,246,0)']]));
export const ORO = () => punto('oro', 24, radial([[0, 'rgba(255,252,226,1)'], [0.3, 'rgba(255,226,140,.9)'], [1, 'rgba(255,180,60,0)']]));
export const CENIZA = (i: number) => punto('ceniza' + (i % 3), 16, (g) => { g.fillStyle = '#8d857d'; g.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283, r = 3.4 + (((i % 3) * 7 + k * 5) % 6) * 0.5; g.lineTo(8 + Math.cos(a) * r, 8 + Math.sin(a) * r * (0.55 + (i % 3) * 0.18)); } g.fill(); });
/** Ceniza que cae y brasas que suben, todo del reloj (nada suelto): `n` de cada una por pantalla. */
export function aireDeBrasa(t: number, n: number, a = 1) {
  ctx.save(); for (let i = 0; i < n; i++) { const v = 0.05 + 0.07 * hs(i + 5), f = t * v + hs(i), w = f - Math.floor(f), x = ((hs(i * 3 + 1) + Math.floor(f) * 0.37) % 1) * W * 1.1 - W * 0.02 - w * W * 0.07 + Math.sin(t * (0.5 + hs(i + 9)) + i) * 8, y = w * (H + 30) - 15, z = 1.6 + 3.0 * hs(i + 13) ** 2; ctx.globalAlpha = a * (0.10 + 0.34 * hs(i + 17)) * Math.min(1, w * 8, (1 - w) * 5); ctx.translate(x, y); ctx.rotate(t * (0.5 + hs(i)) + i); ctx.drawImage(CENIZA(i), -z, -z, z * 2, z * 2); ctx.rotate(-(t * (0.5 + hs(i)) + i)); ctx.translate(-x, -y); }
  ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n * 0.7; i++) { const v = 0.11 + 0.13 * hs(i + 31), f = t * v + hs(i + 41), w = f - Math.floor(f), x = ((hs(i * 5 + 2) + Math.floor(f) * 0.61) % 1) * W + Math.sin(t * (0.9 + hs(i + 3)) + i * 2) * 12 + w * 26, y = H + 8 - w * H * (0.55 + 0.5 * hs(i + 7)), z = (1.5 + 2.4 * hs(i + 23)) * (1 - 0.4 * w); ctx.globalAlpha = a * Math.min(1, w * 7) * (1 - w) * (0.7 + 0.3 * Math.sin(t * 17 + i * 7)); ctx.drawImage(BRASA(), x - z, y - z, z * 2, z * 2); }
  ctx.restore();
}

let lz: HTMLCanvasElement | null = null, kv = 0, tv = -1, lleno = -1;
/** La barra centrada en (cx, cy), de `ancho` puntos de punta a punta. `k` hasta dónde va; lo que se ve la sigue suave. False si las imágenes no llegaron. */
export function barraForja(cx: number, cy: number, ancho: number, k: number, t: number): boolean {
  const im = imagenNombre('barra.webp'), li = imagenNombre('barra_l.webp'), d = datosBarra(); if (!im || !li || !d) return false; k = Math.min(1, Math.max(0, k));
  const dt = tv < 0 || t < tv ? 0.016 : Math.min(0.2, t - tv); if (t - tv > 1.2 || t < tv || k < kv - 0.25) { kv = Math.min(kv, k) * (t - tv > 1.2 ? 0 : 1); lleno = -1; } tv = t; kv += (k - kv) * Math.min(1, dt * 7); if (k >= 1 && kv > 0.985) { kv = 1; if (lleno < 0) lleno = t; }
  const w = ancho / (d.hoja[1] - d.hoja[0]), h = (w * d.h) / d.w, x = cx - w / 2, y = cy - h * d.medio, c0 = d.canal[0] * w, c1 = d.canal[1] * w, xf = c0 + (c1 - c0) * kv, tr = ctx.getTransform(), res = Math.abs(tr.a) || 1, pw = Math.max(2, Math.ceil(w * res)), ph = Math.max(2, Math.ceil(h * res)), a0 = ctx.globalAlpha;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x, y, w, h);
  // lo fundido, recortado hasta la punta; encima corren ondas más claras
  if (!lz) lz = document.createElement('canvas'); if (lz.width !== pw || lz.height !== ph) { lz.width = pw; lz.height = ph; } const g = lz.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, pw, ph); g.imageSmoothingQuality = 'high'; g.drawImage(li, 0, 0, pw, ph);
  const Z = pw / w, my = h * d.medio * Z, al = h * d.alto * 0.5 * Z; g.save(); g.beginPath(); g.rect(c0 * Z, my - al, (c1 - c0) * Z, al * 2); g.clip(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = (t * 0.10 + i / 6) % 1, X = (c0 + (c1 - c0) * u) * Z, r = al * (5 + 4 * hs(i)); const q = g.createRadialGradient(X, my, 0, X, my, r); q.addColorStop(0, 'rgba(255,210,110,.42)'); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.fillRect(X - r, my - al, r * 2, al * 2); } g.restore();
  const bo = 26 * Z * (w / 900), m = g.createLinearGradient(xf * Z - bo, 0, xf * Z + bo * 0.35, 0); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,.92)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, pw, ph);
  ctx.globalCompositeOperation = 'lighter'; const la = 0.90 + 0.07 * Math.sin(t * 5.1) + 0.05 * Math.sin(t * 13.3); ctx.globalAlpha = a0 * la; ctx.drawImage(lz, x, y, w, h); const fl = lleno >= 0 ? Math.exp(-(t - lleno) * 2.6) : 0; if (fl > 0.02) { ctx.globalAlpha = a0 * fl; ctx.drawImage(lz, x, y, w, h); }
  // la punta: el resplandor y las chispas que escupe
  if (kv > 0.004 && kv < 0.999) { const X = x + xf, e = w / 900, R = 58 * e * (0.9 + 0.14 * Math.sin(t * 19) + 0.08 * Math.sin(t * 31)); ctx.globalAlpha = a0 * 0.95; ctx.drawImage(LUZ(), X - R, cy - R, R * 2, R * 2); ctx.globalAlpha = a0; ctx.drawImage(BRASA(), X - 9 * e, cy - 9 * e, 18 * e, 18 * e);
    for (let i = 0; i < 16; i++) { const du = 0.28 + 0.5 * hs(i + 3), f = t / du + hs(i + 7), cyc = Math.floor(f), u = f - cyc, h1 = hs(cyc * 7.3 + i * 13.1), h2 = hs(cyc * 3.1 + i * 5.7), an = -Math.PI * (0.12 + 0.70 * h1), v = (90 + 210 * h2) * e, s = u * du, px = X + Math.cos(an) * v * s, py = cy + Math.sin(an) * v * s + 260 * e * s * s, z = (1.5 + 1.8 * h2) * e * (1 - 0.6 * u); ctx.globalAlpha = a0 * (1 - u) * 0.95; ctx.drawImage(BRASA(), px - z * 1.6, py - z * 1.6, z * 3.2, z * 3.2); } }
  ctx.restore(); return true;
}

let fondoV: CanvasGradient | null = null, fW = 0, fH = 0;
/** El arranque del juego: el nombre que late en lo negro, la barra y lo que está haciendo. False si las imágenes todavía no bajaron (va la de siempre). */
export function cargaForja(k: number, msg: string, t: number): boolean {
  const idi = IDI ? 'en' : 'es', vertical = H > W; if (!imagenNombre(idi + '.webp') || !datosBarra()) { nombreFijo(idi, 0, 0, 1, 0); return false; }
  if (!fondoV || fW !== W || fH !== H) { fW = W; fH = H; fondoV = ctx.createRadialGradient(W / 2, H * 0.44, 0, W / 2, H * 0.44, Math.hypot(W, H) * 0.56); fondoV.addColorStop(0, '#1a0f0b'); fondoV.addColorStop(0.45, '#0b0706'); fondoV.addColorStop(1, '#020202'); }
  ctx.fillStyle = fondoV; ctx.fillRect(0, 0, W, H); aireDeBrasa(t, vertical ? 26 : 40, 0.9);
  const an = vertical ? W * 0.90 : Math.min(W * 0.66, H * 1.42); nombreFijo(idi, W / 2, H * (vertical ? 0.36 : 0.40), an, 1, t);
  const yb = H * (vertical ? 0.66 : 0.80), ab = vertical ? W * 0.86 : Math.min(W * 0.62, H * 1.2); barraForja(W / 2, yb, ab, k, t);
  if (msg) textoGotico(msg.toUpperCase(), W / 2, yb + Math.max(26, ab * 0.062), Math.max(11, Math.min(15, H * 0.026)), { alin: 'center', tono: 'ceniza', max: W - 30 });
  return true;
}
