// Los sellos que arden en el piso (23 dic 2026). Las maldiciones, los sellos del bosque y los mandalas eran aros de línea pareja con un dibujito adentro:
// se leían como la base de una ficha. Este se quema en la tierra: el campo se arma en coordenadas del piso (así la perspectiva sale sola), con dos aros
// que respiran, una corona de runas de verdad, la estrella o la telaraña de cada uno, y todo pasa a calor: el trazo al blanco adentro, comido por el
// ruido, y alrededor la brasa. Va en dos capas (la quemadura y lo vivo) para que lata sin volver a pintarse, y se abre desde el centro.
// `__sellosPlanos` vuelve a los aros.
import { RAMPA_LUZ } from './forma_luz';
const G = globalThis as any;
export const hayPilaresDeSello = () => !G.__sellosPlanos && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(X, Y) * (1 - a) + h2(X + 1, Y) * a) * (1 - b) + (h2(X, Y + 1) * (1 - a) + h2(X + 1, Y + 1) * a) * b; };
/** Qué lleva adentro: `n` puntas unidas de a `salto`, `rayos` del centro, `espiral` brazos que giran, `tela` anillos quebrados, `ojo` en el medio. */
interface Dis { /** la cruz de brazos que se abren, llena de brasa */ cruz?: number; n?: number; salto?: number; n2?: number; salto2?: number; rayos?: number; espiral?: number; tela?: number; ojo?: number; runas?: number; giro?: number }
export const DISENO: Record<string, Dis> = {
  amplificar: { n: 5, salto: 2, giro: 0.31, ojo: 1, runas: 15 }, toque_putrido: { espiral: 5, ojo: 1, runas: 11 }, debilidad: { n: 7, salto: 2, runas: 14 }, terror: { rayos: 13, ojo: 1, tela: 1, runas: 17 }, sifon_vida: { n: 3, salto: 1, n2: 3, salto2: 1, ojo: 1, runas: 12 },
  huesos_vidrio: { rayos: 9, tela: 3, runas: 9 }, decrepitud: { rayos: 12, n: 12, salto: 5, runas: 12 }, condena_osario: { n: 9, salto: 4, ojo: 1, tela: 1, runas: 21 }, legion: { n: 7, salto: 3, ojo: 1, runas: 18 },
  hoja: { n: 6, salto: 2, espiral: 3, runas: 12 }, luna: { n: 8, salto: 3, ojo: 1, runas: 16 }, garra: { rayos: 6, espiral: 3, runas: 9 }, raiz: { espiral: 7, tela: 1, runas: 10 }, hongo: { n: 5, salto: 1, tela: 1, runas: 10 },
  remate: { n: 8, salto: 3, n2: 4, salto2: 1, runas: 8 }, eco: { n: 8, salto: 2, tela: 2, runas: 8 }, dios: { n: 8, salto: 3, rayos: 16, ojo: 1, runas: 24 }, asc: { n: 12, salto: 5, rayos: 12, ojo: 1, runas: 24 }, campana: { n: 6, salto: 2, tela: 2, runas: 12 },
  presa: { rayos: 8, ojo: 1, runas: 14 }, coto: { n: 8, salto: 3, runas: 16 }, savia: { espiral: 6, runas: 8 }, caza: { n: 4, salto: 1, rayos: 4, ojo: 1, runas: 12 },
  orden: { cruz: 1, runas: 18 }, juicio: { cruz: 1, n: 8, salto: 3, runas: 22 },
};
interface Par { base: HTMLCanvasElement; viva: HTMLCanvasElement; ox: number; oy: number; rx: number; ry: number }
const guarda = new Map<string, Par>();
function armar(id: string, r: number, rampa: string): Par {
  const k = `${id}|${r}|${rampa}`; const g0 = guarda.get(k); if (g0) return g0; if (guarda.size > 40) guarda.clear();
  const D = DISENO[id] ?? DISENO.legion, RX = r * 22.63, RY = r * 11.31, W = Math.ceil(RX * 2.16) + 6, H = Math.ceil(RY * 2.16) + 6, cx = W / 2, cy = H / 2, R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.violeta, sem = id.length * 7 + (id.charCodeAt(0) || 3), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, im = g.createImageData(W, H); return { c, g, im, o: new Uint32Array(im.data.buffer) }; }, B = mk(), V = mk();
  // las puntas de las estrellas, en el piso (radio 1)
  const seg: number[][] = []; const est = (n: number, s: number, q: number, g: number) => { for (let i = 0; i < n; i++) { const a = g + (i / n) * 6.28319, b = g + ((i + s) / n) * 6.28319; seg.push([Math.cos(a) * q, Math.sin(a) * q, Math.cos(b) * q, Math.sin(b) * q]); } };
  if (D.n) est(D.n, D.salto ?? 2, 0.77, D.giro ?? 0.4); if (D.n2) est(D.n2, D.salto2 ?? 1, 0.77, (D.giro ?? 0.4) + Math.PI / D.n2);
  const nr = D.runas ?? 12, menudo = r < 1.45, cae = 0.62 * Math.max(1, 2.1 / Math.max(0.6, r)), px1 = 1 / RX, fino = Math.max(0.0125, 1.05 * px1 * 1.1); // (grueso de la línea, en radios)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - cx) / RX, v = (y + 0.5 - cy) / RY, q = Math.sqrt(u * u + v * v); if (q > 1.08) continue; const th = Math.atan2(v, u), b = BAYER[(y & 3) * 4 + (x & 3)], gr = ruido(x * 0.16 + sem, y * 0.32), f2 = ruido(x * 0.05 + sem * 3, y * 0.1), wob = (ruido(Math.cos(th) * 3 + 9, Math.sin(th) * 3 + sem) - 0.5) * 0.03; let d = 9;
    d = Math.min(d, Math.abs(q - 0.965 - wob) - 0.006, Math.abs(q - 0.8 - wob * 0.6)); // los aros
    if (q > 0.825 && q < 0.94 && !menudo) { const c = ((th / 6.28319 + 1) % 1) * nr, i = Math.floor(c), a = (c - i - 0.5) * (6.28319 * 0.88 / nr) / 0.1, e = (q - 0.8825) / 0.1; if (Math.abs(a) < 0.62 && Math.abs(e) < 0.55) { const gx = Math.min(2, Math.floor(Math.abs(a) / 0.21)), gy = Math.max(0, Math.min(4, Math.floor((e + 0.55) / 0.22))), on = h2(i * 13 + gx * 3 + sem, gy * 7 + 1) > 0.46 || (gx === 0 && gy !== 2 && h2(i, sem) > 0.4); if (on) d = Math.min(d, 0.004); } }
    if (q < 0.8) { for (const [ax, ay, bx, by] of seg) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, k2 = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / l2)), e = Math.hypot(u - ax - dx * k2, v - ay - dy * k2); if (e < d) d = e; }
      if (D.rayos && q > 0.2) { const c = ((th / 6.28319 + 1 + f2 * 0.02) % 1) * D.rayos, e = Math.abs(c - Math.floor(c) - 0.5) * (6.28319 / D.rayos) * q; d = Math.min(d, e + (q > 0.7 ? 0 : 0.002)); }
      if (D.espiral && q > 0.12) { const c = (((th + Math.log(q + 0.05) * 2.1) / 6.28319 + 2) % 1) * D.espiral, e = Math.abs(c - Math.floor(c) - 0.5) * (6.28319 / D.espiral) * q * 0.5; d = Math.min(d, e); }
      if (D.tela && !menudo) for (let t = 1; t <= D.tela; t++) { const qa = 0.24 + (0.5 * t) / (D.tela + 0.4), nn = D.rayos ?? 7, c = ((th / 6.28319 + 1) % 1) * nn, i = Math.floor(c), fr = c - i, jag = (h2(i, t + sem) * (1 - fr) + h2((i + 1) % nn, t + sem) * fr - 0.5) * 0.12; d = Math.min(d, Math.abs(q - qa - jag - 0.03 * Math.sin(fr * Math.PI))); }
      if (D.ojo && !menudo) { d = Math.min(d, Math.abs(q - 0.2)); const e = Math.abs(v) + Math.abs(u) ** 1.7 * 5.4 - 0.115; if (q < 0.2) d = Math.min(d, Math.abs(e) * 0.7, Math.hypot(u, v) < 0.045 ? 0 : 9); } }
    // (la cruz: el canto encendido y adentro la brasa, más viva hacia el medio)
    let den = 0; if (D.cruz && q < 0.8) { const A = Math.max(Math.abs(u), Math.abs(v)), C = Math.min(Math.abs(u), Math.abs(v)), w = 0.055 + 0.2 * Math.max(0, A - 0.1) ** 1.25, fi = 0.7 - 0.07 * (C / Math.max(0.01, w)) ** 2 * -1; if (A < fi && C < w) { const e = Math.min(w - C, fi - A); den = 0.3 + 0.32 * Math.max(0, 1 - A * 1.25); d = Math.min(d, e); } else if (A < fi + 0.05) d = Math.min(d, Math.max(C - w, A - fi, 0) + 0.004); }
    const n2 = 0.5 + 0.75 * gr, l = d / fino, heat = Math.max(den * (0.6 + 0.7 * gr), (l < 1 ? 1 : Math.exp(-(l - 1) * cae)) * n2 * (0.75 + 0.5 * f2)), j = y * W + x;
    // la quemadura: la tierra negra, más honda junto al trazo, que se deshace hacia afuera
    const qm = (1.02 - q) * 5 - 1.4 * gr, os = Math.max(0, Math.min(0.62, 0.3 + 0.55 * Math.exp(-l * 0.16) - 0.12 * f2)) * Math.max(0, Math.min(1, qm)); const i1 = Math.round(heat * 3.4 + (b - 0.5) * 0.8); if (i1 >= 1 && q < 1.02) B.o[j] = ((235 << 24) | (R[Math.min(2, i1 - 1)] & 0xffffff)) >>> 0; else if (os > b * 0.5) B.o[j] = ((Math.round(os * 255) << 24) | 0x040608) >>> 0;
    // lo vivo
    const f = heat * 7 - 0.6 + (b - 0.5) * 0.7, i2 = Math.round(f); if (i2 >= 1 && heat > 0.14) V.o[j] = ((Math.round(255 * Math.min(1, 0.3 + heat * 0.95)) << 24) | (R[Math.min(6, i2)] & 0xffffff)) >>> 0; }
  B.g.putImageData(B.im, 0, 0); V.g.putImageData(V.im, 0, 0); const p = { base: B.c, viva: V.c, ox: cx, oy: cy, rx: RX, ry: RY }; guarda.set(k, p); return p;
}
/** Dibuja el sello con el centro en (px, py) de pantalla. `r` casillas, `t` segundos vivido, `d` lo que dura entero. */
export function selloVivo(ctx: CanvasRenderingContext2D, id: string, px: number, py: number, r: number, rampa: string, t: number, d: number, alfa = 1) {
  const s = armar(id, Math.max(0.5, Math.round(r * 4) / 4), rampa), u = t / d, abre = Math.min(1, t / 0.22), fin = Math.min(1, (d - t) / Math.min(0.7, d * 0.3)), x = Math.round(px - s.ox), y = Math.round(py - s.oy), a0 = ctx.globalAlpha; if (fin <= 0) return; ctx.save(); ctx.imageSmoothingEnabled = false;
  if (abre < 1) { ctx.beginPath(); const k = 1 - (1 - abre) ** 2; ctx.ellipse(Math.round(px), Math.round(py), s.rx * 1.06 * k, s.ry * 1.06 * k, 0, 0, 6.2832); ctx.clip(); }
  ctx.globalAlpha = a0 * alfa * Math.min(1, fin * 1.4); ctx.drawImage(s.base, x, y); const vida = u < 0.72 ? 1 : Math.max(0, 1 - (u - 0.72) / 0.22), lat = (0.74 + 0.26 * Math.sin(t * 5.2)) * vida * (t < 0.3 ? 1.25 : 1); if (lat > 0.04) { ctx.globalAlpha = Math.min(1, a0 * alfa * lat); ctx.drawImage(s.viva, x, y); }
  // el filo que corre: el borde de lo que se abre, encendido
  if (abre < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * alfa * (1 - abre) * 0.8; ctx.drawImage(s.viva, x, y); }
  ctx.restore();
}
G.__selloVivo = { selloVivo, DISENO };
