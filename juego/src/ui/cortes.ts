// Los cortes de cine entre dos tomas (ui/director.ts, `corte`): en vez de ir siempre a negro, la toma nueva se funde con la anterior, la quema (un canto de brasa que se la come
// a pixel) o la quiebra como un vidrio (los pedazos se sueltan, giran y caen, y atrás aparece la que sigue). La toma anterior es su último cuadro, copiado al cambiar.
import { ctx, RES } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';

let foto: HTMLCanvasElement | null = null, vale = false, alto = 0, tmp: HTMLCanvasElement | null = null, mas: HTMLCanvasElement | null = null, can: HTMLCanvasElement | null = null, ruido: Float32Array | null = null, vid: Pedazo[] | null = null;
export const hayCorte = () => vale;
export const soltarCorte = () => { vale = false; vid = null; };
/** Copia lo que se ve (sin las franjas ni el texto: solo lo de en medio). */
export function capturarCorte(franja: number) {
  const c = ctx.canvas, y = Math.round(franja * RES), h = c.height - 2 * y; if (h < 8) return; foto ??= document.createElement('canvas'); if (foto.width !== c.width || foto.height !== h) { foto.width = c.width; foto.height = h; }
  const g = foto.getContext('2d')!; g.globalCompositeOperation = 'copy'; g.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h); alto = franja; vale = true; vid = null;
}
const NX = 192, NY = 84;
/** Cuándo se quema cada celda: manchas grandes que nacen en varios sitios, con el canto mordido. */
function armarRuido(): Float32Array {
  if (ruido) return ruido; const r = new Float32Array(NX * NY), h = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const suave = (x: number, y: number) => { const ix = Math.floor(x), iy = Math.floor(y), a = x - ix, b = y - iy, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v; };
  let mi = 9, ma = -9; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const v = suave(x / 46, y / 34) * 0.62 + suave(x / 17 + 9, y / 15 + 4) * 0.24 + suave(x / 6, y / 6 + 7) * 0.10 + h(x, y) * 0.04; r[y * NX + x] = v; mi = Math.min(mi, v); ma = Math.max(ma, v); } for (let i = 0; i < r.length; i++) r[i] = (r[i] - mi) / (ma - mi); return (ruido = r);
}
interface Pedazo { p: [number, number][]; cx: number; cy: number; vx: number; vy: number; g: number; t0: number; e: number }
/** El vidrio: rayos quebrados desde el golpe y anillos que los cortan. */
function armarVidrio(): Pedazo[] {
  if (vid) return vid; const w = foto!.width, h = foto!.height, cx = w * 0.52, cy = h * 0.40, n = 15, an = [0, 0.05, 0.13, 0.25, 0.42, 0.68, 1.25], R = Math.hypot(w, h) * 0.72, a = (i: number) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
  const P = an.map((r, k) => Array.from({ length: n }, (_, i) => { const g = ((i + (k > 0 ? (a(k * 37 + i) - 0.5) * 0.62 : 0)) / n) * Math.PI * 2, q = r * R * (k > 0 && k < an.length - 1 ? 0.84 + a(k * 53 + i * 7) * 0.32 : 1); return [cx + Math.cos(g) * q, cy + Math.sin(g) * q * 0.92] as [number, number]; })), out: Pedazo[] = [];
  const mete = (p: [number, number][], k: number) => { const mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length, i = out.length, d = Math.hypot(mx - cx, my - cy) || 1; out.push({ p, cx: mx, cy: my, vx: ((mx - cx) / d) * (0.10 + a(i) * 0.20) * w, vy: (((my - cy) / d) * 0.16 - 0.10 - a(i + 50) * 0.12) * h, g: (a(i + 90) - 0.5) * 3.4, t0: 0.16 + k * 0.045 + a(i + 130) * 0.16, e: a(i + 170) }); };
  for (let k = 0; k < an.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (k === 0) mete([P[0][0], P[1][i], P[1][j]], 0); else if (a(k * 11 + i * 3) < 0.55) { mete([P[k][i], P[k + 1][i], P[k + 1][j]], k); mete([P[k][i], P[k + 1][j], P[k][j]], k); } else mete([P[k][i], P[k + 1][i], P[k + 1][j], P[k][j]], k); }
  return (vid = out);
}
/** Pinta lo que queda de la toma anterior encima de la nueva (`k` de 0 a 1, `t` en segundos). */
export function dibujarCorte(como: 'funde' | 'quema' | 'vidrio', k: number, t: number) {
  if (!vale || !foto || k >= 1) { if (k >= 1) soltarCorte(); return; } const Y = Math.round(alto * RES); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (como === 'funde') { ctx.globalAlpha = 1 - k * k * (3 - 2 * k); ctx.drawImage(foto, 0, Y); }
  else if (como === 'quema') {
    const r = armarRuido(), w = foto.width, h = foto.height; mas ??= Object.assign(document.createElement('canvas'), { width: NX, height: NY }); can ??= Object.assign(document.createElement('canvas'), { width: NX, height: NY }); const gm = mas.getContext('2d')!, gc = can.getContext('2d')!, a = gm.createImageData(NX, NY), b = gc.createImageData(NX, NY), q = k * 1.16 - 0.06;
    for (let i = 0; i < r.length; i++) { const d = r[i] - q, j = i * 4; a.data[j + 3] = d > 0 ? 255 : 0; if (d > -0.012 && d < 0.075) { const u = d < 0 ? 0 : d / 0.075, f = 0.75 + 0.25 * Math.sin(i * 1.7 + t * 23); b.data[j] = 255 * f; b.data[j + 1] = (u < 0.18 ? 226 : u < 0.4 ? 132 : u < 0.7 ? 52 : 14) * f; b.data[j + 2] = (u < 0.18 ? 150 : u < 0.4 ? 32 : 8) * f; b.data[j + 3] = 255 * (1 - u) ** 0.7; } }
    gm.putImageData(a, 0, 0); gc.putImageData(b, 0, 0); tmp ??= document.createElement('canvas'); if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; } const g = tmp.getContext('2d')!; g.globalCompositeOperation = 'copy'; g.drawImage(foto, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = false; g.drawImage(mas, 0, 0, w, h);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, Y); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(can, 0, Y, w, h); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.5; ctx.drawImage(can, 0, Y, w, h);
  } else {
    // primero las grietas (el golpe), y después cada pedazo se suelta a su hora, gira y cae
    const L = armarVidrio(), w = foto.width, h = foto.height; ctx.beginPath(); ctx.rect(0, Y, w, h); ctx.clip(); ctx.translate(0, Y); ctx.lineJoin = 'round';
    for (const p of L) { const u = Math.max(0, (k - p.t0) / (1 - p.t0)), g = u * u, dx = p.vx * u * 1.25, dy = p.vy * u + h * 1.55 * g, z = 1 + u * (0.10 + p.e * 0.35), gi = p.g * u, can1 = Math.cos(u * (2 + p.e * 5)), al = 1 - Math.max(0, (u - 0.78) / 0.22); if (al <= 0) continue;
      ctx.save(); ctx.translate(p.cx + dx, p.cy + dy); ctx.rotate(gi); ctx.scale(z * (u > 0 ? 0.35 + 0.65 * Math.abs(can1) : 1), z); ctx.translate(-p.cx, -p.cy); ctx.beginPath(); p.p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.globalAlpha = al; ctx.save(); ctx.clip(); ctx.drawImage(foto, 0, 0); if (u > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * (0.10 + 0.42 * Math.max(0, can1) ** 8) * (acc.destellos ?? 1); ctx.fillStyle = '#ffe2a0'; ctx.fillRect(p.cx - w, p.cy - h, w * 2, h * 2); } ctx.restore();
      ctx.globalAlpha = al * Math.min(1, k * 14) * (u > 0 ? 0.9 : 0.75); ctx.lineWidth = Math.max(1, RES * (u > 0 ? 1.1 : 0.8)); ctx.strokeStyle = u > 0 ? '#ffd890' : '#fff2cc'; ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
