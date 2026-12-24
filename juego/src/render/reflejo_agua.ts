// El agua devuelve al que está parado en ella (23 dic 2026): su reflejo cabeza abajo, corrido por la ola y cortado justo donde hay agua (los agujeros del piso vivo son la
// máscara), y los pies hundidos, con su línea clara alrededor. Solo si hay agua debajo o adelante de los pies: lo demás no cuesta nada. `__sinReflejoAgua` lo quita.
import { imgDe, type Cuadro } from '../motor/assets';
import { E } from '../nucleo/lienzo';
import { aguaPx, taparTierra, pintarAguaEn } from './suelo_vivo';

const G = globalThis as any; let cv: HTMLCanvasElement | null = null, c: CanvasRenderingContext2D; let hechos = 0; export const nuevoCuadroReflejos = () => { hechos = 0; };
/** El reflejo del cuerpo `q` parado en (px, py) de la pantalla del mundo. Antes de pintar el cuerpo. */
export function reflejoAgua(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, t: number, alza = 0) {
  if (G.__sinReflejoAgua || hechos >= (E.tactil ? 5 : 12)) return; const X = Math.round(px), Y = Math.round(py), al = Math.min(E.tactil ? 48 : 64, Math.floor(q.ay * esc)); if (al < 6) return;
  let hay = false; for (const [dx, dy] of [[0, 2], [-7, 6], [7, 6], [0, 12], [-9, 20], [9, 20], [0, 30], [0, 42]]) if (dy < al + 6 && aguaPx(X + dx, Y + dy + alza)) { hay = true; break; } if (!hay) return;
  const im = imgDe(q); if (!im) return; const w = Math.ceil(q.w * esc) + 8, ax = Math.round(q.ax * esc) + 4; if (w > 400) return; hechos++;
  if (!cv) { cv = document.createElement('canvas'); c = cv.getContext('2d')!; } if (cv.width < w || cv.height < al) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, al); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
  // de a dos filas: cada una corrida por la ola, más cuanto más lejos de los pies
  const s = 2 / esc; try { for (let y = 0; y < al; y += 2) { const sy = q.y + q.ay - (y + 2) / esc; if (sy < q.y) break; c.globalAlpha = 0.62 * (1 - (y / al) ** 1.4); c.drawImage(im, q.x, sy, q.w, s, 4 + Math.round(Math.sin(t * 2.6 + (Y + y) * 0.55) * (0.6 + y * 0.035) + Math.sin(t * 1.7 + (Y + y) * 0.21) * 0.8), y, w - 8, 2); } } catch { return; }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,26,32,0.38)'; c.fillRect(0, 0, w, al); c.globalCompositeOperation = 'destination-out'; taparTierra(c, X - ax, Y + alza, w, al); c.globalCompositeOperation = 'source-over';
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, al, X - ax, Y + alza, w, al); ctx.imageSmoothingEnabled = sm;
}
/** Los pies en el agua: después del cuerpo, el agua de ese pedazo vuelve a pasar por encima de la punta de los pies. */
export function piesEnAgua(ctx: CanvasRenderingContext2D, px: number, py: number, ancho: number) {
  if (G.__sinReflejoAgua) return; const X = Math.round(px), Y = Math.round(py); if (!aguaPx(X, Y) && !aguaPx(X - 3, Y) && !aguaPx(X + 3, Y)) return; const w = Math.round(ancho), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.5; pintarAguaEn(ctx, X - w, Y - 3, w * 2, 2); ctx.globalAlpha = 0.85; pintarAguaEn(ctx, X - w, Y - 1, w * 2, 6); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
