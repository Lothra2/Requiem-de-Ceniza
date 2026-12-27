// La luz de cada cuerpo, guardada mientras dura su cuadro (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// El filo encendido, el baño de color, el volumen y la sombra de cada cuerpo se arman en un lienzo aparte con su silueta. Se armaban de nuevo en cada cuadro de la pantalla (hasta seis lienzos por
// cuerpo, 45 en una pelea), aunque el dibujo del cuerpo cambia unas diez veces por segundo y la luz casi no se mueve de un cuadro al otro. Cada lienzo que se toca es una vuelta entera de la tarjeta.
// Ahora cada uno se guarda con el cuadro del que salió, de qué lado viene la luz y su color, y mientras nada de eso cambie se vuelve a pegar. `__luzSinGuardar` lo de antes.
import { siSePierdeLaTarjeta, type Cuadro } from '../motor/assets';
import { lienzoTrabajo } from '../motor/lienzos';
import { memoriaJusta } from '../motor/memoria_tactil';

interface G { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; us: number; m: Map<number, G>; k: number }
const porCuadro = new WeakMap<Cuadro, Map<number, G>>(), vivos: G[] = [], bolsa: G[] = []; let ahora = 0;
export const cuentaGuardados = { pedidos: 0, hechos: 0, vivos: 0 }; (globalThis as any).__guardados = cuentaGuardados;
/** El dibujo que `pinta` arma a partir del cuadro `q`, con su clave (un entero). `pinta` recibe un lienzo del tamaño de `q` por lo menos, con lo que tuviera: empieza con 'copy'. Null si no se pudo. */
export function guardado(q: Cuadro, k: number, pinta: (c: CanvasRenderingContext2D) => boolean): HTMLCanvasElement | null {
  cuentaGuardados.pedidos++; let m = porCuadro.get(q), g = m?.get(k); if (g) { g.us = performance.now(); return g.cv; }
  // (un dibujo que no es de lámina se pinta quizá una sola vez, como el héroe al vuelo: a la rueda, y se guarda recién si vuelve a aparecer)
  if ((globalThis as any).__luzSinGuardar || !m && !q.atlas) { if (!m && !q.atlas) porCuadro.set(q, new Map()); const t = lienzoTrabajo(q.w, q.h); cuentaGuardados.hechos++; return pinta(t.c) ? t.cv : null; }
  if (!m) porCuadro.set(q, (m = new Map())); g = bolsa.pop(); if (!g) { const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; g = { cv, c: cv.getContext('2d')!, us: 0, m, k }; } else if (g.cv.width !== q.w || g.cv.height !== q.h) { g.cv.width = q.w; g.cv.height = q.h; }
  g.m = m; g.k = k; g.us = ahora = performance.now(); cuentaGuardados.hechos++; if (!pinta(g.c)) { bolsa.push(g); return null; } m.set(k, g); vivos.push(g); cuentaGuardados.vivos = vivos.length; if (vivos.length > (memoriaJusta() ? 220 : 900)) soltarViejos(); return g.cv;
}
function soltarViejos() { vivos.sort((a, b) => b.us - a.us); const n = Math.floor(vivos.length * 0.75); while (vivos.length > n) { const g = vivos.pop()!; if (ahora - g.us < 60) { vivos.push(g); break; } g.m.delete(g.k); if (bolsa.length < 60) bolsa.push(g); else g.cv.width = g.cv.height = 0; } }
siSePierdeLaTarjeta(() => { for (const g of vivos) g.m.delete(g.k); vivos.length = bolsa.length = 0; });
/** De qué lado viene la luz, en 32 rumbos (0 a 31). */
export const rumbo32 = (x: number, y: number) => (Math.round((Math.atan2(y, x) / (Math.PI * 2)) * 32) + 32) % 32;
/** Un color en 12 bits, para la clave. */
export const clave12 = (c: readonly number[]) => ((Math.round(c[0]! / 17) & 15) << 8) | ((Math.round(c[1]! / 17) & 15) << 4) | (Math.round(c[2]! / 17) & 15);
