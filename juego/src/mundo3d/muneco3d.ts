// El muñeco del inventario en la página en 3D: el héroe del mundo, el mismo cuerpo con lo que lleva puesto AHORA, pintado de cerca y vivo (retrato3d.ts). Gira de a poco, respira, y se mira lo que le pones.
// Antes (28 dic 2026) eran hojas horneadas de la arcanista (`muneco.cjs`): no podían cambiarse de ropa. `__muneco3dHojas` las vuelve a usar; `__muneco3dViejo`, el pintor del juego de siempre.
import { RAIZ } from './escena3d';
import { Retrato3D } from './retrato3d';
import { modeloDe } from './actores';
import { heroe3d } from './heroes3d';
import { vestirHeroe } from './ropa3d';
import { calidad } from './luz';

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

/** El vivo: se arma una vez por héroe y por tarjeta, y solo se pinta con el inventario abierto (15 veces por segundo; 24 mientras gira). */
let R: Retrato3D | null = null, deR: unknown = null, quien = '', puesto = '', ult = 0, prueba = 0;
function vivo(clase: string): Retrato3D | null {
  const id = heroe3d(clase).clase, md = modeloDe(id), r = G.__pintor3d?.r; if (!md || !r) return null;
  if (!R || deR !== r || quien !== id || R.c.md !== md) { try { R?.tira(); } catch { /* era de otra tarjeta */ } R = null; deR = r; quien = id; puesto = ''; try { R = new Retrato3D(r, md, { ropa: true, nivel: calidad.movil ? 0 : 2 }); } catch (e) { console.warn('sin muñeco vivo', e); G.__muneco3dHojas = true; return null; } }
  const d = G.__juego?.()?.heroe?.d; if (d) { const L = d.equipo ?? {}; let k = String(d.traje3d ?? ''); for (const c of ['torso', 'cabeza', 'manos', 'pies', 'cinturon', 'arma', 'izq']) { const o = L[c]; k += '|' + (o ? o.uid + ':' + o.rareza + ':' + (o.identificado === false ? 0 : 1) : ''); } if (k !== puesto) { const era = puesto; puesto = k; try { R.viste(vestirHeroe(d, id)); } catch (e) { console.warn('sin vestir', e); } ult = 0; if (era && performance.now() - prueba > 6000) { prueba = performance.now(); R.hace('quieto_2'); } } }
  return R;
}
const GIRO = (dir: string) => Math.PI / 4 + ((FILA[dir] ?? 0) / 8) * Math.PI * 2;
G.__muneco3d = (clase: string, alto: number): Muneco3D | null => {
  if (!G.__acto3d || G.__muneco3dViejo) return null;
  const q = G.__muneco3dHojas ? null : vivo(clase);
  if (q) { let d = 1; while ((alto / d) / 100 > 3.7) d++; const a = alto / d, pie = Math.max(6, Math.round(a * 0.085)), K = Math.round(((a - pie - 3) / 93) * 20) / 20; q.tamano(K, Math.min(96 * K, 1200), a, pie);
    return { d, K, pinta: (c, px, py, dir) => { q.meta = GIRO(dir); const t = performance.now(), de = Math.abs(Math.atan2(Math.sin(q.meta - q.giro), Math.cos(q.meta - q.giro))) > 0.03 ? 41 : calidad.movil ? 95 : 64; if (t - ult > de) { const dt = Math.min(0.12, (t - ult) / 1000); ult = t; q.vive(dt); q.pinta(); } if (!q.listo) return false; c.drawImage(q.cv, px - q.ax, py - q.ay); return true; } }; }
  if (clase !== 'arcanista') return null; const { h, d } = elige(alto), im = pide(h.n);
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
export const precargaMuneco = () => { if (G.__muneco3dViejo) return; if (!G.__muneco3dHojas) { const c = G.__juego?.()?.heroe?.d?.clase, q = c ? vivo(c) : null; if (q) { q.tamano(1.6, 140, 180, 14); q.vive(0.05); q.pinta(); return; } } const DH = G.__munecoAlto as number | undefined; pide(elige(DH ?? (typeof innerHeight === 'number' ? (innerHeight * (globalThis.devicePixelRatio || 1) * 136) / 720 : 136)).h.n); };
