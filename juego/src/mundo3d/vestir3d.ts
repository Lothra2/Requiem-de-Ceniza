// Lo que el mundo en 3D pone de más en una tierra, antes de armarla: piezas que hacen falta para el cuadro de la llegada y que en el mapa no estaban. Van a tantas casillas de la puerta por la que se entra,
// y solo donde hay lugar. No mueven nada de lo demás ni cierran el paso.
import type { ObjZ, Zona } from '../mundo/zona';

/** [pieza, variante, cuántas casillas de la entrada (x, y), si bloquea] */
const MAS: Record<string, { entrada: string; piezas: [string, string, number, number, boolean][] }> = {
  // la doliente velada y el santo que pide desde el barro: lo primero que se ve al salir del arco, con la catedral ardiendo atrás
  a1_paramo: { entrada: 'salida_a1_refugio', piezas: [['cem2_obelisco_velado', 'urna_velada', 13, 1, true], ['tie_estatua', 'paramo_a', 7, 6, false]] },
};
const hecha = new WeakSet<Zona>();
export function vestir3d(z: Zona): void {
  const M = z.id === 'a1_paramo' && !(globalThis as any).__campoViejo ? null : MAS[z.id]; /* (la llegada del Páramo ya está compuesta, guion_campo.ts) */ if (!M || hecha.has(z) || (globalThis as any).__sinVestir3d) return; hecha.add(z); const p = z.entradas[M.entrada]; if (!p) return;
  for (const [id, v, dx, dy, bloquea] of M.piezas) {
    const cx = Math.floor(p[0]) + dx, cy = Math.floor(p[1]) + dy; if (z.bloq[cy * z.W + cx]) continue; let paso = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!z.bloq[(cy + b) * z.W + cx + a]) paso++;
    if (paso < 6) continue; for (let i = z.objetos.length - 1; i >= 0; i--) { const o = z.objetos[i]; if (!o.bloquea && !o.tag && o.hw * o.hh <= 4 && Math.abs(o.cx - cx) <= 1 && Math.abs(o.cy - cy) <= 1) z.objetos.splice(i, 1); } // (lo suelto que quedaba debajo se va)
    z.objetos.push({ id, v, cx, cy, hw: 1, hh: 1, bloquea, capa: 'vestir3d' } as unknown as ObjZ); if (bloquea) z.bloq[cy * z.W + cx] = 1;
  }
}
