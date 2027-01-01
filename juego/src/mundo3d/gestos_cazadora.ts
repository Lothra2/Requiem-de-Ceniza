// Lo que salta y suena en los gestos de la cazadora (los momentos de `quieto_2` a `quieto_5`): la ceniza que suelta para leer el viento, la tierra de la huella entre los dedos y las dos notas con que llama a un halcón que no está. Lo junta gestos_de.ts.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { calidad } from './luz';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), KM = () => (calidad.movil ? 0.6 : 1);
/** Un pellizco que cae de los dedos: primero a plomo y después para donde sopla. */
const pellizco = (n: number, c: [number, number, number], dur: number, cae: number) => (g: Gestos3D, _s: Suceso, a: Actor) => { const p = a.c.hueso('dedo_r_2'), sx = Math.sin(a.giro), cz = Math.cos(a.giro); for (let i = 0; i < Math.ceil(n * KM()); i++) { const v = rnd(0.3, 1), t = rnd(0.75, 1.25); g.M.motas.echa({ x: p.x + rnd(-0.05, 0.05), y: p.y + rnd(-0.05, 0.02), z: p.z + rnd(-0.05, 0.05), vx: (-cz * 0.9 + sx * 0.15) * v * dur * 0.5, vy: rnd(-0.25, 0.1), vz: (sx * 0.9 + cz * 0.15) * v * dur * 0.5, dur: dur * rnd(0.7, 1.2), r: c[0] * t, g: c[1] * t, b: c[2] * t, ta: rnd(0.014, 0.026), gr: cae, roce: 1.6 }); } };
const nota = (tono: number) => (g: Gestos3D, s: Suceso) => g.son('ab_silbo', s.x, s.z, 0.12, tono);
export const GESTOS_CAZADORA: Record<string, (g: Gestos3D, s: Suceso, a: Actor) => void> = {
  'cazadora ceniza': pellizco(26, [0.34, 0.33, 0.33], 1.9, 0.9), 'cazadora polvo': pellizco(9, [0.24, 0.19, 0.14], 0.8, 3.2), 'cazadora toca': (g, s) => g.son('paso', s.x, s.z, 0.05, 1.5), 'cazadora silba_bajo': nota(1.55), 'cazadora silba_bajo_2': nota(1.28),
};
