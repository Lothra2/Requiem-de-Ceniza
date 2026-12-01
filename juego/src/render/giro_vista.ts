// El giro que se ve de los monstruos, los invocados y Thor (rama dinamica-giro, 1 dic 2026).
//
// La lógica (juego/mundo.ts) cambia `e.dir` de golpe cuando el monstruo empieza a pegar o cuando el camino dobla: en
// pantalla se veía darse vuelta 90° o 180° de un cuadro al otro. Esto es solo del dibujo: el rumbo que se ve sigue al de la
// lógica pasando por los rumbos de en medio (de a 22,5°, en 16), a PASO segundos cada uno, y nunca frena ni desvía el camino.
// Caminando y corriendo los 16 están horneados (grupo f); en las demás acciones hay 8, y el rumbo impar que toca de paso se
// dibuja con el par de al lado hacia donde gira. `__giroSeco` vuelve al rumbo de la lógica tal cual.

const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
/** Segundos por cada 22,5° (180° en 0,24 s). Pegando o lanzando, más rápido: el golpe no espera. */
export const PASO_GIRO = 0.03, PASO_GIRO_GOLPE = 0.018;
interface Giro { k: number; t: number; a: number; lado: number }
const giros = new WeakMap<object, Giro>();

/** El rumbo en 16 (0 = 'se', de a 22,5° hacia 's') de un rumbo en 8. */
export const k16De = (dir: string) => Math.max(0, D8.indexOf(dir)) * 2;
/** Lo que falta girar de k a obj, con signo (-8..7). */
const falta = (k: number, obj: number) => ((obj - k + 24) % 16) - 8;

/**
 * El rumbo que se ve (0..15) para el que quiere mirar a `obj`, en el reloj del juego. El primero que se ve, el que vuelve
 * después de un rato sin dibujarse y el muerto (no gira en el piso) van directo o se quedan.
 */
export function rumboVisto(e: object, obj: number, tiempo: number, golpe: boolean, muerto: boolean): number {
  if ((globalThis as any).__giroSeco) return obj;
  let g = giros.get(e);
  if (!g || tiempo - g.t > 0.3 || tiempo < g.t) { g = { k: obj, t: tiempo, a: 0, lado: 1 }; giros.set(e, g); return obj; }
  const dt = tiempo - g.t; g.t = tiempo;
  if (muerto) { g.a = 0; return g.k; }
  let d = falta(g.k, obj);
  if (!d) { g.a = 0; return g.k; }
  // media vuelta justa: sigue para el lado que ya venía girando (no tiembla entre los dos)
  if (d === -8) d = g.lado > 0 ? 8 : -8;
  g.lado = Math.sign(d);
  const paso = golpe ? PASO_GIRO_GOLPE : PASO_GIRO;
  g.a += dt;
  // (como mucho dos rumbos por cuadro: un cuadro largo no se come el giro entero)
  const n = Math.min(Math.abs(d), 2, Math.floor(g.a / paso));
  if (n > 0) { g.k = (g.k + g.lado * n + 16) % 16; g.a -= n * paso; }
  g.a = Math.min(g.a, paso);
  // (lo que sobra no se junta: quieto en el rumbo bueno no guarda giro para el próximo)
  if (g.k === obj) g.a = 0;
  return g.k;
}
/** El rumbo en 8 con que se dibuja un rumbo impar (de paso): el vecino hacia donde gira. */
export function parVisto(e: object, k: number): string {
  if (k % 2 === 0) return D8[k / 2];
  const g = giros.get(e), lado = g ? g.lado : 1;
  return D8[(((k + lado) % 16 + 16) % 16) / 2];
}
