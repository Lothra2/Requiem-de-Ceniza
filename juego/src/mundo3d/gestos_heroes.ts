// Lo que suena y levanta el cuerpo de los héroes en sus propios movimientos: las rodillas, el cuerpo que cae, la ballesta contra el piso, el frasco que se le va rodando, el pisotón del que se para de un salto (1 ene 2027).
import type { Gestos3D } from './gestos3d';
import type { Actor, Suceso } from './actores';
import { NUBE } from './volumen';
type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), y = (...L: Hace[]): Hace => (g, s, a) => { for (const f of L) f(g, s, a); }, son = (id: string, vol: number, tono = 1, va = 0.06): Hace => (g, s) => g.son(id, s.x, s.z, vol, tono * rnd(1 - va, 1 + va));
/** El polvo que levanta lo que cae: sale de donde está ese hueso. */
const polvo = (h: string, r: number, n = 2): Hace => (g, _s, a) => { const p = a.c.hueso(h), al = g.M.altura(p.x, p.z); for (let i = 0; i < n; i++) g.M.poder.nubes.echa({ x: p.x + rnd(-r, r) * 0.6, y: al + 0.15, z: p.z + rnd(-r, r) * 0.6, r: r * rnd(0.5, 0.8), dur: rnd(0.5, 0.9), cl: NUBE.polvo, k: 0.45, crece: 0.9, vy: 0.5 }); };
export const DE_HEROES: Record<string, Hace> = {
  'alquimista guarda': son('cristal', 0.05, 1.5), 'alquimista acomoda': son('cristal', 0.035, 1.5), 'alquimista rodillas': y(son('golpe_hueso', 0.16, 0.55), son('objeto_cae', 0.26, 0.85), polvo('calf_l', 0.5)), 'alquimista golpe_piso': y(son('golpe_hueso', 0.18, 0.45), son('objeto_cae', 0.2, 0.9), polvo('pelvis', 0.7)),
  'alquimista cae': y(son('golpe_hueso', 0.15, 0.4), polvo('spine_03', 0.6)), 'alquimista rueda': son('cristal', 0.2, 1.25), 'alquimista arma': son('equipar', 0.14, 1.1),
  'monje rodillas': y(son('golpe_hueso', 0.14, 0.4), polvo('pelvis', 0.7)), 'monje cae': y(son('golpe_hueso', 0.18, 0.38), polvo('spine_03', 0.7)), 'monje pisa': y(son('golpe_hueso', 0.2, 0.45), polvo('foot_l', 0.6), polvo('foot_r', 0.6)),
};
