// Las bocas de los hornos en los muros de la Fragua de Ozmaren (24 dic 2026): eran un cuadro naranja liso pegado a la plancha. Adentro arde ahora el mismo fuego de las fogatas
// (render/hoguera.ts), recortado a la boca, con el fondo de ladrillo al rojo, su resplandor en el piso y las chispas que saltan afuera. El muro se pinta por tiras y no se toca:
// esto va encima, un pelo después de la tira de la boca. `__fuegosViejos` vuelve al cuadro liso.
import { Hoguera, ruidoF } from './hoguera';
import { tonosFx } from './llamas';
import { lumbreViva } from './lumbre_viva';
import { objetoMeta, imgDe } from '../motor/assets';
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';

interface Boca { x: number; y: number; w: number; h: number; masc: HTMLCanvasElement; fondo: HTMLCanvasElement }
interface Fuego { H: Hoguera; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; im: ImageData; px: Uint32Array; acc: number; ch: { x: number; y: number; vx: number; vy: number; t: number; d: number }[] }
const lienzo = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { cv, g: cv.getContext('2d', { willReadFrequently: true })! }; };
const bocas = new Map<string, Boca | null>(); let fuegos: Fuego[] = [], tapa: { cv: HTMLCanvasElement; g: CanvasRenderingContext2D } | null = null, halo: HTMLCanvasElement | null = null, t0 = 0, tz: unknown = null, lista: { cx: number; cy: number; v: string }[] = [], nObj = -1;
/** La boca, medida una vez en el dibujo: lo liso y encendido de la plancha (sin la escoria caída al pie). undefined mientras no bajó. */
function bocaDe(v: string): Boca | null | undefined {
  const r = bocas.get(v); if (r !== undefined) return r; const q = objetoMeta('a5_muro_fragua', v)?.f?.[0], im = q && imgDe(q); if (!q || !im) return undefined;
  const { cv, g } = lienzo(q.w, q.h); g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); const D = g.getImageData(0, 0, q.w, q.h).data, pie = q.ay - 6; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const es = (i: number) => D[i + 3] > 200 && D[i] > 215 && D[i + 1] > 125 && D[i + 2] < 150 && D[i] - D[i + 2] > 80;
  for (let y = 0; y < pie; y++) for (let x = 0; x < q.w; x++) if (es((y * q.w + x) * 4)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  cv.width = 0; if (x1 - x0 < 6 || y1 - y0 < 8) { bocas.set(v, null); return null; } const w = x1 - x0 + 1, h = y1 - y0 + 1, m = lienzo(w, h), f = lienzo(w, h), M = m.g.createImageData(w, h), F = f.g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!es(((y + y0) * q.w + x + x0) * 4)) continue; M.data[i + 3] = 255; const sesgo = y - (x - w / 2) * (v.endsWith('_y') ? -0.42 : 0.42), junta = Math.round(sesgo) % 5 === 0 || (x + (Math.floor(sesgo / 5) & 1) * 3) % 6 === 0, u = Math.max(0, Math.min(1, sesgo / h)), n = ruidoF(x * 0.5, y * 0.5), k = (0.16 + 0.62 * u * u + n * 0.16) * (junta ? 0.55 : 1); F.data[i] = 255 * Math.min(1, k * 1.5); F.data[i + 1] = 255 * k * k * 0.72; F.data[i + 2] = 255 * k * k * k * 0.3; F.data[i + 3] = 255; }
  m.g.putImageData(M, 0, 0); f.g.putImageData(F, 0, 0); const b = { x: x0 - Math.round(q.ax), y: y0 - Math.round(q.ay), w, h, masc: m.cv, fondo: f.cv }; bocas.set(v, b); return b;
}
function encender() { for (let i = 0; i < (E.tactil ? 2 : 3); i++) { const H = new Hoguera({ ancho: 15, alto: 23, boca: 0.4, sem: 40 + i * 137 }), { cv, g } = lienzo(H.w, H.h), im = g.createImageData(H.w, H.h); for (let k = 0; k < 24; k++) H.paso(0.05); fuegos.push({ H, cv, g, im, px: new Uint32Array(im.data.buffer), acc: i * 0.017, ch: [] }); } }
/** Las bocas a la vista, cada una con el número de su tira del muro. */
export function itemsHornos(ctx: CanvasRenderingContext2D, j: Juego, aPant: (x: number, y: number) => [number, number], W: number, H: number): { prof: number; draw: () => void }[] {
  const z = j.zona; if (z !== tz || z.objetos.length !== nObj) { tz = z; nObj = z.objetos.length; lista = z.objetos.filter((o) => o.id === 'a5_muro_fragua' && o.v?.startsWith('horno')).map((o) => ({ cx: o.cx, cy: o.cy, v: o.v })); if (!lista.length) fuegos = []; }
  if (!lista.length || !lumbreViva()) return []; const L: { prof: number; draw: () => void }[] = [], ahora = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, ahora - t0)); t0 = ahora; let hay = false;
  for (const o of lista) { const b = bocaDe(o.v); if (!b) continue; const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); if (px + b.x > W + 60 || px + b.x + b.w < -60 || py + b.y > H + 60 || py + b.y + b.h < -60) continue; if (!hay) { hay = true; if (!fuegos.length) encender(); for (const f of fuegos) { f.acc += dt; if (f.acc >= 1 / 20) { f.H.paso(Math.min(f.acc, 0.07)); f.acc = Math.min(0.03, f.acc - 0.05); f.H.pinta(f.px, tonosFx('fuego')); f.g.putImageData(f.im, 0, 0); } } }
    const s = (o.cx * 7 + o.cy * 13) | 0, f = fuegos[Math.abs(s) % fuegos.length], X = Math.round(px) + b.x, Y = Math.round(py) + b.y, k = Math.max(0.75, Math.min(1.25, f.H.calor / Math.max(0.05, f.H.medio)));
    // (la boca cae en la celda del medio del muro: su número es el de esa tira más un pelo)
    L.push({ prof: o.cx + o.cy + 1.02, draw: () => {
      if (!tapa) tapa = lienzo(40, 48); const g = tapa.g; g.globalCompositeOperation = 'copy'; g.drawImage(b.fondo, 0, 0); g.globalCompositeOperation = 'source-over'; const fx = Math.round(b.w / 2 - f.H.cx), fy = Math.round(b.h - 3 - f.H.cy); if (s & 1) { g.save(); g.translate(b.w, 0); g.scale(-1, 1); g.drawImage(f.cv, fx, fy); g.restore(); } else g.drawImage(f.cv, fx, fy); g.globalCompositeOperation = 'destination-in'; g.drawImage(b.masc, 0, 0); g.globalCompositeOperation = 'source-over';
      ctx.drawImage(tapa.cv, 0, 0, b.w, b.h, X, Y, b.w, b.h);
      if (!halo) { const c = lienzo(64, 64), q = c.g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,140,50,0.5)'); q.addColorStop(0.35, 'rgba(255,110,30,0.2)'); q.addColorStop(1, 'rgba(255,90,20,0)'); c.g.fillStyle = q; c.g.fillRect(0, 0, 64, 64); halo = c.cv; }
      const a0 = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * 0.5 * k * k; ctx.drawImage(halo, X + b.w / 2 - 42, Y + b.h / 2 - 34, 84, 74); ctx.globalAlpha = a0 * 0.4 * k; ctx.drawImage(halo, X + b.w / 2 - 58, Y + b.h - 6, 100, 42); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0;
    } });
  }
  return L;
}
