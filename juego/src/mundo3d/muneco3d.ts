// El muñeco del inventario en la página en 3D: la misma heroína del mundo, horneada de cerca en sus ocho giros (`B.muneco` en banco.ts, `juego/herramientas/acto3d/muneco.cjs`, y a webp sin pérdida). Tres tamaños, para que entre en el nicho
// a puntos enteros en cualquier pantalla: se baja solo el que toca. Antes la pintaba el pintor de siempre: tardaba unos segundos (se veía una silueta) y no era la misma. `__muneco3dViejo`: el de antes.
import { RAIZ } from './escena3d';

const G = globalThis as any;
/** La hoja de un tamaño: `K` puntos por punto del mundo, el cuadro (w × a), dónde van los pies, cuántos cuadros y cuánto dura el reposo. */
interface Hoja { n: string; K: number; w: number; a: number; ax: number; ay: number; arriba: number }
const HOJAS: Hoja[] = [{ n: 'c', K: 2.65, w: 186, a: 280, ax: 93, ay: 251, arriba: 239 }, { n: 'b', K: 2, w: 140, a: 212, ax: 70, ay: 190, arriba: 181 }, { n: 'a', K: 1.32, w: 92, a: 140, ax: 46, ay: 125, arriba: 119 }];
const FILA: Record<string, number> = { s: 0, se: 1, e: 2, ne: 3, n: 4, no: 5, o: 6, so: 7 }, N = 12, DURA = 2.1;
const imgs = new Map<string, HTMLImageElement>();
const pide = (n: string) => { let i = imgs.get(n); if (!i) { i = new Image(); i.decoding = 'async'; i.src = RAIZ + 'muneco/arcanista_' + n + '.webp'; i.onerror = () => { G.__muneco3dViejo = true; }; imgs.set(n, i); } return i; };
/** El tamaño que mejor llena un nicho de `alto` puntos del aparato, con cuántos puntos por punto. */
function elige(alto: number): { h: Hoja; d: number } { let m = { h: HOJAS[2], d: 1 }, v = 0; for (const h of HOJAS) for (let d = 1; d < 5; d++) { const pie = Math.max(6, Math.round((alto / d) * 0.085)); if ((h.arriba + pie) * d <= alto && h.K * d > v + 0.01) { v = h.K * d; m = { h, d }; } } return m; }
export interface Muneco3D { d: number; K: number; pinta(c: CanvasRenderingContext2D, px: number, py: number, dir: string, t: number): boolean }
G.__muneco3d = (clase: string, alto: number): Muneco3D | null => {
  if (!G.__acto3d || clase !== 'arcanista' || G.__muneco3dViejo) return null; const { h, d } = elige(alto), im = pide(h.n);
  return { d, K: h.K, pinta: (c, px, py, dir, t) => { if (!im.complete || !im.naturalWidth) return false; const i = Math.floor(((t % DURA) / DURA) * N) % N; c.drawImage(im, i * h.w, (FILA[dir] ?? 0) * h.a, h.w, h.a, px - h.ax, py - h.ay, h.w, h.a); return true; } };
};
/** Se trae antes de que abran la bolsa (escena3d.ts, con el mundo ya armado). */
export const precargaMuneco = () => { if (G.__muneco3dViejo) return; const DH = G.__munecoAlto as number | undefined; pide(elige(DH ?? (typeof innerHeight === 'number' ? (innerHeight * (globalThis.devicePixelRatio || 1) * 136) / 720 : 136)).h.n); };
