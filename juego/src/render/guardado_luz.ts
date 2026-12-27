// La luz de cada cuerpo, guardada mientras dura su cuadro (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// El filo encendido, el baño de color, el volumen y la sombra de cada cuerpo se arman en un lienzo aparte con su silueta. Se armaban de nuevo en cada cuadro de la pantalla (hasta seis lienzos por
// cuerpo, 45 en una pelea), aunque el dibujo del cuerpo cambia unas diez veces por segundo y la luz casi no se mueve de un cuadro al otro. Cada lienzo que se toca es una vuelta entera de la tarjeta.
// Ahora cada uno se guarda con el cuadro del que salió, de qué lado viene la luz y su color, y mientras nada de eso cambie se vuelve a pegar. `__luzSinGuardar` lo de antes.
import { conGuardaTinte, siSePierdeLaTarjeta, type Cuadro } from '../motor/assets';
import { lienzoTrabajo } from '../motor/lienzos';
import { memoriaJusta } from '../motor/memoria_tactil';

interface G { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; us: number; m: Map<number, G> | null; k: number }
// Los lienzos viven en cajones por tamaño (redondeado a 32 puntos) y no se tiran mientras haya lugar: el que hace falta se le quita al que lleva más rato sin verse. Crear un lienzo, o cambiarle el tamaño, es lo caro
// (la tarjeta le busca lugar): como mucho seis nuevos por cuadro, y si no alcanza, ese dibujo va una vez a la rueda de trabajo, como antes.
const porCuadro = new WeakMap<Cuadro, Map<number, G>>(), cajones = new Map<number, { l: G[]; mano: number }>(); let todos = 0, cuadro = 0, nuevos = 0;
export const cuentaGuardados = { pedidos: 0, hechos: 0, creados: 0, sueltos: 0 }; (globalThis as any).__guardados = cuentaGuardados;
/** Un lienzo de ese cajón que nadie haya mirado en los últimos `viejo` cuadros (la mano del reloj da una vuelta corta y sigue de donde quedó). */
function reusar(cj: { l: G[]; mano: number }, viejo: number, pasos: number): G | null {
  const n = cj.l.length; for (let i = Math.min(n, pasos); i > 0; i--) { if (++cj.mano >= n) cj.mano = 0; const g = cj.l[cj.mano]!; if (!g.m || cuadro - g.us > viejo || g.us > cuadro) return g; } return null;
}
/** Llegado al tope, uno que nadie miró en cuatro segundos se va para dejarle lugar a otra medida (los de los sitios de antes: en una partida larga los cajones se llenaban con medidas que ya nadie usaba y la luz volvía
 *  a armarse en cada cuadro). Si no hay ninguno, no se vuelve a buscar en medio segundo. */
let mano = 0, sinSitio = 0;
function hacerSitio(): boolean {
  if (cuadro < sinSitio && cuadro > sinSitio - 60) return false; const L = [...cajones.values()];
  for (let v = 0; v < L.length; v++) { if (++mano >= L.length) mano = 0; const cj = L[mano]!; for (let i = cj.l.length - 1; i >= 0; i--) { const g = cj.l[i]!; if (g.m && cuadro - g.us <= 240 && g.us <= cuadro) continue; if (g.m) g.m.delete(g.k); g.m = null; cj.l.splice(i, 1); cj.mano = 0; g.cv.width = g.cv.height = 0; todos--; return true; } }
  sinSitio = cuadro + 30; return false;
}
/** El dibujo que `pinta` arma a partir del cuadro `q`, con su clave (un entero). `pinta` recibe un lienzo del tamaño de `q` por lo menos, con lo que tuviera: empieza con 'copy'. Null si no se pudo. */
export function guardado(q: Cuadro, k: number, pinta: (c: CanvasRenderingContext2D) => boolean): HTMLCanvasElement | null {
  const G = globalThis as any, nc: number = G.__enCuadro || cuadro; if (nc !== cuadro) { cuadro = nc; nuevos = 0; }
  cuentaGuardados.pedidos++; let m = porCuadro.get(q), g: G | null | undefined = m?.get(k); if (g) { g.us = cuadro; return g.cv; }
  // (un dibujo que no es de lámina se pinta quizá una sola vez, como el héroe al vuelo: a la rueda, y se guarda recién si vuelve a aparecer)
  if (G.__guardadosPor) { const t = k >> 24, P = G.__guardadosPor[t] ??= { nuevoQ: 0, nuevaK: 0 }; if (m) P.nuevaK++; else P.nuevoQ++; }
  cuentaGuardados.hechos++; let suelto = !!G.__luzSinGuardar; if (!m) { porCuadro.set(q, (m = new Map())); if (!q.atlas) suelto = true; }
  if (!suelto) {
    const w = Math.max(32, (q.w + 31) & ~31), h = Math.max(32, (q.h + 31) & ~31), kc = w * 8192 + h, justa = memoriaJusta(); let cj = cajones.get(kc); if (!cj) cajones.set(kc, (cj = { l: [], mano: 0 }));
    g = reusar(cj, 90, 10) ?? (todos >= (justa ? 120 : 420) ? reusar(cj, 14, 24) : null);
    if (!g && nuevos < 6 && (todos < (justa ? 200 : 800) || hacerSitio())) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; g = { cv, c: cv.getContext('2d')!, us: 0, m: null, k: 0 }; cj.l.push(g); todos++; nuevos++; cuentaGuardados.creados++; }
    if (g) { if (g.m) g.m.delete(g.k); g.m = null; if (!pinta(g.c)) return null; g.m = m; g.k = k; g.us = cuadro; m.set(k, g); return g.cv; }
  }
  cuentaGuardados.sueltos++; const t = lienzoTrabajo(q.w, q.h); return pinta(t.c) ? t.cv : null;
}
conGuardaTinte(guardado);
siSePierdeLaTarjeta(() => { for (const cj of cajones.values()) for (const g of cj.l) if (g.m) { g.m.delete(g.k); g.m = null; } cajones.clear(); todos = 0; });
/** De qué lado viene la luz, en 32 rumbos (0 a 31). */
export const rumbo32 = (x: number, y: number) => (Math.round((Math.atan2(y, x) / (Math.PI * 2)) * 32) + 32) % 32;
/** Un color en 12 bits, para la clave. */
export const clave12 = (c: readonly number[]) => ((Math.round(c[0]! / 17) & 15) << 8) | ((Math.round(c[1]! / 17) & 15) << 4) | (Math.round(c[2]! / 17) & 15);
