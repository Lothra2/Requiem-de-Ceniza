// El muñeco del inventario en la página en 3D: la misma heroína del mundo, horneada de cerca en sus ocho giros (`B.muneco` en banco.ts: `muneco.cjs` y `empacar_muneco.py` en juego/herramientas/acto3d). Cuatro tamaños, para que entre en el nicho
// a puntos enteros en cualquier pantalla: se baja solo el que toca. Antes la pintaba el pintor de siempre: tardaba unos segundos (se veía una silueta) y no era la misma. `__muneco3dViejo`: el de antes.
import { RAIZ } from './escena3d';

const G = globalThis as any;
/** La hoja de un tamaño: `K` puntos por punto del mundo, el cuadro (w × a), dónde van los pies, cuántos cuadros y cuánto dura el reposo. */
interface Hoja { n: string; K: number; w: number; a: number; ax: number; ay: number; arriba: number; N: number }
const HOJAS: Hoja[] = [{ n: 'd', K: 3.4, w: 238, a: 360, ax: 119, ay: 323, arriba: 308, N: 8 }, { n: 'c', K: 2.65, w: 186, a: 280, ax: 93, ay: 251, arriba: 239, N: 12 }, { n: 'b', K: 2, w: 140, a: 212, ax: 70, ay: 190, arriba: 181, N: 12 }, { n: 'a', K: 1.32, w: 92, a: 140, ax: 46, ay: 125, arriba: 119, N: 12 }];
const FILA: Record<string, number> = { s: 0, se: 1, e: 2, ne: 3, n: 4, no: 5, o: 6, so: 7 }, DURA = 2.1;
const imgs = new Map<string, HTMLImageElement>();
const pide = (n: string) => { let i = imgs.get(n); if (!i) { i = new Image(); i.decoding = 'async'; i.src = RAIZ + 'muneco/arcanista_' + n + '.webp'; i.onerror = () => { G.__muneco3dViejo = true; }; imgs.set(n, i); } return i; };
/** El tamaño que mejor llena un nicho de `alto` puntos del aparato, con cuántos puntos por punto. */
function elige(alto: number): { h: Hoja; d: number } { let m = { h: HOJAS[3], d: 1 }, v = 0; for (const h of HOJAS) for (let d = 1; d < 5; d++) { const pie = Math.max(6, Math.round((alto / d) * 0.085)); if ((h.arriba + pie) * d <= alto && h.K * d > v + 0.01) { v = h.K * d; m = { h, d }; } } return m; }
export interface Muneco3D { d: number; K: number; pinta(c: CanvasRenderingContext2D, px: number, py: number, dir: string, t: number): boolean }
G.__muneco3d = (clase: string, alto: number): Muneco3D | null => {
  if (!G.__acto3d || clase !== 'arcanista' || G.__muneco3dViejo) return null; const { h, d } = elige(alto), im = pide(h.n);
  return { d, K: h.K, pinta: (c, px, py, dir, t) => { if (!im.complete || !im.naturalWidth) return false; const i = Math.floor(((t % DURA) / DURA) * h.N) % h.N; c.drawImage(im, i * h.w, (FILA[dir] ?? 0) * h.a, h.w, h.a, px - h.ax, py - h.ay, h.w, h.a); return true; } };
};
// ---- Thor, en su panel: el mismo del mundo, de tres cuartos, con la barda que lleve (una fila por barda, de 0 a 5; el jadeo dura 4 s)
const THOR: Hoja[] = [{ n: 'd', K: 3.6, w: 216, a: 188, ax: 108, ay: 159, arriba: 136, N: 8 }, { n: 'c', K: 2.7, w: 162, a: 140, ax: 81, ay: 118, arriba: 101, N: 12 }, { n: 'b', K: 2, w: 120, a: 104, ax: 60, ay: 88, arriba: 76, N: 12 }, { n: 'a', K: 1.3, w: 78, a: 68, ax: 39, ay: 58, arriba: 50, N: 12 }];
const pideThor = (n: string) => { const k = 'thor_' + n; let i = imgs.get(k); if (!i) { i = new Image(); i.decoding = 'async'; i.src = RAIZ + 'muneco/thor_' + n + '.webp'; i.onerror = () => { G.__thor3dViejo = true; }; imgs.set(k, i); } return i; };
/** Lo pinta con los pies en (X, Y), en puntos del aparato, en un nicho de `ancho` por `alto`. Falso si todavía no llegó. */
G.__thor3d = (c: CanvasRenderingContext2D, X: number, Y: number, ancho: number, alto: number, barda: number, t: number): boolean => {
  if (!G.__acto3d || G.__thor3dViejo) return false; let m = { h: THOR[3], d: 1 }, v = 0; for (const h of THOR) for (let d = 1; d < 5; d++) if ((h.arriba + 4) * d <= alto * 0.9 && h.w * 0.88 * d <= ancho && h.K * d > v + 0.01) { v = h.K * d; m = { h, d }; }
  const { h, d } = m, im = pideThor(h.n); if (!im.complete || !im.naturalWidth) return true; const i = Math.floor(((t % 4) / 4) * h.N) % h.N; c.imageSmoothingEnabled = false; c.drawImage(im, i * h.w, Math.max(0, Math.min(5, barda)) * h.a, h.w, h.a, Math.round(X) - h.ax * d, Math.round(Y) - h.ay * d, h.w * d, h.a * d); return true;
};
/** Se trae antes de que abran la bolsa (escena3d.ts, con el mundo ya armado). */
export const precargaMuneco = () => { if (G.__muneco3dViejo) return; const DH = G.__munecoAlto as number | undefined; pide(elige(DH ?? (typeof innerHeight === 'number' ? (innerHeight * (globalThis.devicePixelRatio || 1) * 136) / 720 : 136)).h.n); };
