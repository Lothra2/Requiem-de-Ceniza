// El tramo vivo de las armas de cabeza ancha en el modo B (4 dic 2026). El horneado del 3D guarda el tramo vivo (`hoja[5..8]`:
// lo que arde, se hiela o se gasta) como un trecho del eje del arma, del 72 % del largo a la punta. En la espada y el báculo eso
// es la hoja y el remate, pero en el hacha doble, la maza, el martillo y el mangual la cabeza es ancha y el eje pasa por el
// medio: el fuego, la escarcha, el desgaste y el filo encendido quedaban en una raya fina sobre el mango y las dos hojas del
// hacha seguían limpias aunque el arma estuviera rota. Acá, con la silueta del cuadro que se ve, el tramo pasa a cruzar la
// cabeza de canto a canto (perpendicular al mango, por el medio de lo que tenía), así lo cubre entero.
// Solo de lo que se ve: el cuadro horneado no cambia. `__tramoEje` vuelve a lo de antes.
import type { Cuadro } from '../motor/assets';
import { mascaraDe } from './electro';
import { anotarMeta, metaDe } from './partes_heroe';

const hechos = new WeakMap<Cuadro, Cuadro | null>();
const CABEZA = /hacha|maza|martillo|mangual/;

/** El cuadro con el tramo vivo cruzando la cabeza del arma (o el mismo cuadro si no hace falta o todavía no se pudo leer). */
export function tramoCabeza(q: Cuadro, tipoArma: string | undefined): Cuadro {
  if ((globalThis as any).__tramoEje || (globalThis as any).__modoAnim !== 'b' || !tipoArma || !CABEZA.test(tipoArma)) return q;
  const h = q.hoja; if (!h || h.length < 9) return q;
  const ya = hechos.get(q); if (ya !== undefined) return ya ?? q;
  const mk = mascaraDe(q); if (!mk) return q;
  // el medio del tramo de siempre y el rumbo del mango
  const mx = (h[5] + h[7]) / 2 + q.ax, my = (h[6] + h[8]) / 2 + q.ay;
  let dx = h[2] - h[0], dy = h[3] - h[1]; const l = Math.hypot(dx, dy); if (l < 2) { hechos.set(q, null); return q; }
  dx /= l; dy /= l; const nx = -dy, ny = dx;
  const opaco = (x: number, y: number) => { const X = Math.round(x), Y = Math.round(y); return X >= 0 && Y >= 0 && X < mk.w && Y < mk.h && mk.a[Y * mk.w + X] === 1; };
  if (!opaco(mx, my)) { hechos.set(q, null); return q; }
  // hasta dónde llega la cabeza a cada lado (lo opaco seguido desde el medio, a lo sumo 13 puntos por lado)
  const hasta = (s: number) => { let k = 0; while (k < 13 && opaco(mx + nx * s * (k + 1), my + ny * s * (k + 1))) k++; return k; };
  const a = hasta(-1), b = hasta(1), largoViejo = Math.hypot(h[7] - h[5], h[8] - h[6]);
  // si la cabeza no es más ancha que el tramo de siempre, queda como estaba (de canto o tapada)
  if (a + b < Math.max(3, largoViejo * 0.8)) { hechos.set(q, null); return q; }
  const nh = h.slice();
  nh[5] = mx - nx * a - q.ax; nh[6] = my - ny * a - q.ay; nh[7] = mx + nx * b - q.ax; nh[8] = my + ny * b - q.ay;
  // lo que se ve del tramo nuevo: cada sexto, si su punto cae sobre lo opaco del cuadro
  let ve = 0; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; if (opaco(nh[5] + q.ax + (nh[7] - nh[5]) * u, nh[6] + q.ay + (nh[8] - nh[6]) * u)) ve |= 1 << i; }
  nh[4] = ve || h[4];
  const r: Cuadro = { ...q, hoja: nh };
  const mt = metaDe(q); if (mt) anotarMeta(r, mt);
  hechos.set(q, r); return r;
}
