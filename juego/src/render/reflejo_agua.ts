// El agua devuelve al que está parado en ella (23 dic 2026): su reflejo cabeza abajo, corrido por la ola y cortado justo donde hay agua (los agujeros del piso vivo son la
// máscara), y los pies hundidos, con su línea clara alrededor. Solo si hay agua debajo o adelante de los pies: lo demás no cuesta nada. `__sinReflejoAgua` lo quita.
import { imgDe, type Cuadro } from '../motor/assets';
import { E } from '../nucleo/lienzo';
import { aguaPx, taparTierra, pintarAguaEn } from './suelo_vivo';

const G = globalThis as any; let cv: HTMLCanvasElement | null = null, c: CanvasRenderingContext2D; let hechos = 0; export const nuevoCuadroReflejos = () => { hechos = 0; };
const ENTERO = [[0, 10], [0, 20], [0, 30], [0, 40], [-7, 24], [7, 24]];
/** El reflejo del cuerpo `q` parado en (px, py) de la pantalla del mundo. Antes de pintar el cuerpo. Devuelve si el agua lo mostró de cuerpo entero (no apenas los pies, en la orilla). */
export function reflejoAgua(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, t: number, alza = 0): boolean {
  if (G.__sinReflejoAgua || hechos >= (E.tactil ? 5 : 12)) return false; const X = Math.round(px), Y = Math.round(py), al = Math.min(E.tactil ? 48 : 64, Math.floor(q.ay * esc)); if (al < 6) return false;
  let hay = false; for (const [dx, dy] of [[0, 2], [-7, 6], [7, 6], [0, 12], [-9, 20], [9, 20], [0, 30], [0, 42]]) if (dy < al + 6 && aguaPx(X + dx, Y + dy + alza)) { hay = true; break; } if (!hay) return false;
  const im = imgDe(q); if (!im) return false; const w = Math.ceil(q.w * esc) + 8, ax = Math.round(q.ax * esc) + 4; if (w > 400) return false; hechos++;
  if (!cv) { cv = document.createElement('canvas'); c = cv.getContext('2d')!; } if (cv.width < w || cv.height < al) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, al); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
  // de a dos filas: cada una corrida por la ola, más cuanto más lejos de los pies
  const s = 2 / esc; try { for (let y = 0; y < al; y += 2) { const sy = q.y + q.ay - (y + 2) / esc; if (sy < q.y) break; c.globalAlpha = 0.62 * (1 - (y / al) ** 1.4); c.drawImage(im, q.x, sy, q.w, s, 4 + Math.round(Math.sin(t * 2.6 + (Y + y) * 0.55) * (0.6 + y * 0.035) + Math.sin(t * 1.7 + (Y + y) * 0.21) * 0.8), y, w - 8, 2); } } catch { return false; }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,26,32,0.38)'; c.fillRect(0, 0, w, al); c.globalCompositeOperation = 'destination-out'; taparTierra(c, X - ax, Y + alza, w, al); c.globalCompositeOperation = 'source-over';
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, al, X - ax, Y + alza, w, al); ctx.imageSmoothingEnabled = sm; return ENTERO.every(([dx, dy]) => aguaPx(X + dx, Y + dy + alza));
}
/** («La piedra boca abajo», 24 dic 2026) El agua no muestra al héroe: solo la brasa que lleva en el pecho, encendida, a la altura justa. No la lleva nadie. Late, la
 *  ola la corre y debajo le queda su estela, como la de cualquier luz sobre el agua. */
export function brasaEnAgua(ctx: CanvasRenderingContext2D, px: number, py: number, esc: number, t: number): boolean {
  if (G.__sinReflejoAgua) return false; const X = Math.round(px), Y = Math.round(py), pe = Math.round(41 * esc), R = 17, w = R * 2 + 1, h = R * 2 + 15; let hay = false; for (const [dx, dy] of [[0, 0], [-5, 0], [5, 0], [0, 6], [0, -6], [0, 14]]) if (aguaPx(X + dx, Y + pe + dy)) { hay = true; break; } if (!hay) return false;
  const u = t % 1.2, la = Math.exp(-(((u - 0.1) / 0.08) ** 2)) + 0.7 * Math.exp(-(((u - 0.36) / 0.1) ** 2)), k = 0.5 + 0.5 * la, ola = (y: number) => Math.round(Math.sin(t * 2.6 + (Y + pe + y) * 0.55) * 1.3 + Math.sin(t * 1.7 + (Y + pe + y) * 0.21) * 0.8);
  if (!cv) { cv = document.createElement('canvas'); c = cv.getContext('2d')!; } if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height);
  // el resplandor, en cuatro escalones tramados; el carbón vivo; y la estela en rayitas que tiemblan
  const BA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], ra = 9 + 6 * la, CO = ['rgba(120,14,8,0.5)', 'rgba(168,26,12,0.62)', 'rgba(214,48,20,0.74)', 'rgba(246,88,38,0.86)'];
  for (let y = -R; y <= R; y++) { const o = ola(y >> 1 << 1); for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y * 1.15) / ra; if (d >= 1) continue; const v = (1 - d) ** 1.6 * k * 4.4 + (BA[((Y + pe + y) & 3) * 4 + ((X + x) & 3)] / 16 - 0.5) * 0.9; if (v < 0.5) continue; c.fillStyle = CO[Math.min(3, Math.floor(v - 0.5))]; c.fillRect(R + x + o, R + y, 1, 1); } }
  for (let y = 8; y < R + 13; y += 3) { const o = ola(y), n = 1 + ((Math.sin(t * 5 + y * 1.7) + 1) * 1.4 | 0), a = (1 - (y - 8) / (R + 8)) * k; if (a <= 0.05) continue; c.fillStyle = `rgba(230,62,26,${(a * 0.7).toFixed(2)})`; c.fillRect(R + o - n, R + y, n * 2 + 1, 1); }
  { const o = ola(0); c.fillStyle = '#ff7a30'; c.fillRect(R - 2 + o, R - 1, 5, 3); c.fillRect(R - 1 + o, R - 2, 3, 5); c.fillStyle = la > 0.35 ? '#fff0c8' : '#ffc880'; c.fillRect(R - 1 + o, R - 1, 3, 2); }
  c.globalCompositeOperation = 'destination-out'; taparTierra(c, X - R, Y + pe - R, w, h); c.globalCompositeOperation = 'source-over';
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, h, X - R, Y + pe - R, w, h); ctx.imageSmoothingEnabled = sm; return true;
}
/** Los pies en el agua: después del cuerpo, el agua de ese pedazo vuelve a pasar por encima de la punta de los pies. */
export function piesEnAgua(ctx: CanvasRenderingContext2D, px: number, py: number, ancho: number) {
  if (G.__sinReflejoAgua) return; const X = Math.round(px), Y = Math.round(py); if (!aguaPx(X, Y) && !aguaPx(X - 3, Y) && !aguaPx(X + 3, Y)) return; const w = Math.round(ancho), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.5; pintarAguaEn(ctx, X - w, Y - 3, w * 2, 2); ctx.globalAlpha = 0.85; pintarAguaEn(ctx, X - w, Y - 1, w * 2, 6); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
