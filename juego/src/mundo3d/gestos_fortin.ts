// Lo que suena y salta mientras la gente del Fortín hace lo suyo ("cuerpo momento", como en gestos_de.ts): el cazo de Sigrun contra la olla y el plato, las tablas de Vigdis, el martillo de Hakon y los cuatro platos, y el niño, que casi no suena.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { calidad } from './luz';
import { NUBE } from './volumen';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), M1 = 2.19, KM = () => (calidad.movil ? 0.5 : calidad.tope ? 1.6 : 1);
const son = (id: string, vol: number, tono = 1, va = 0.06): Hace => (g, s) => g.son(id, s.x, s.z, vol, tono * rnd(1 - va, 1 + va)), y = (...L: Hace[]): Hace => (g, s, a) => { for (const f of L) f(g, s, a); };
/** Un lugar dicho en metros desde los pies del que trabaja: a su izquierda, para arriba, para adelante. */
const desde = (a: Actor, iz: number, al: number, ad: number) => { const c = Math.cos(a.giro), n = Math.sin(a.giro); return { x: a.x + (iz * c + ad * n) * M1, y: a.y + al * M1, z: a.z + (ad * c - iz * n) * M1 }; };
const hueso = (a: Actor, h: string) => { const p = a.c.md.ix.has(h) ? a.c.hueso(h) : { x: a.x, y: a.y + 2, z: a.z }; return { x: p.x, y: p.y, z: p.z }; };
/** El hierro al rojo: las chispas saltan de donde pega el martillo, para el lado que mira el que golpea. */
const hierro: Hace = (g, _s, a) => { const p = desde(a, 0.045, 0.55, 0.745), M = g.M, sx = Math.sin(a.giro), cz = Math.cos(a.giro); for (let i = 0; i < Math.ceil(18 * KM()); i++) { const b = R() * 6.283, v = rnd(0.8, 3.6); M.motas.echa({ x: p.x, y: p.y, z: p.z, vx: Math.cos(b) * v * 0.8 + sx * 1.3, vy: rnd(0.5, 2.9), vz: Math.sin(b) * v * 0.8 + cz * 1.3, dur: rnd(0.25, 0.75), r: 7.5, g: 3.8, b: 1, ta: 0.022, gr: 15, roce: 0.4, rebota: 0.4 }); } M.luz(p.x, p.y + 0.4, p.z, 6, [6.4, 3.1, 0.9], 0.12); };
/** El vapor del caldo que cae en un plato frío, y las gotas del cazo. */
const caldo: Hace = (g, _s, a) => { if (!a.c.md.ix.has('cazo')) return; const p = hueso(a, 'cazo'), q = desde(a, -0.34, 0.50, 0.50), M = g.M; M.poder?.nubes.echa({ x: q.x, y: q.y + 0.1, z: q.z, r: 0.13, dur: 1.9, cl: NUBE.vapor, k: 0.55, crece: 2, vy: 0.75, vx: 0.1, vz: 0.05 } as any); for (let i = 0; i < Math.ceil(5 * KM()); i++) M.motas.echa({ x: q.x + rnd(-0.08, 0.08), y: p.y - 0.5, z: q.z + rnd(-0.08, 0.08), vx: rnd(-0.2, 0.2), vy: rnd(-0.8, 0), vz: rnd(-0.2, 0.2), dur: 0.35, r: 0.62, g: 0.44, b: 0.22, ta: 0.026, gr: 13, roce: 0.2, cl: 1, rebota: 0 }); };
/** Lo que prende el niño: una chispa fría que recién después es fuego. */
const chispita: Hace = (g, _s, a) => { const p = hueso(a, 'hand_r'), M = g.M; for (let i = 0; i < Math.ceil(7 * KM()); i++) M.motas.echa({ x: p.x, y: p.y + 0.1, z: p.z, vx: rnd(-0.5, 0.5), vy: rnd(0.3, 1.2), vz: rnd(-0.5, 0.5), dur: rnd(0.5, 1.1), r: 1.6, g: 2.6, b: 4.2, ta: 0.022, gr: 1.5, roce: 1.2 }); };
const cruje = (v: number, t: number): Hace => son('madera', v, t), plato = son('objeto_cae', 0.16, 1.7), yunque = y(hierro, son('golpe_metal', 0.42, 0.9)), cuenta = son('campanilla', 0.05, 1.9, 0.1);

export const GESTOS_FORTIN: Record<string, Hace> = {
  'sigrun hunde': son('chapoteo', 0.1, 1.5), 'sigrun hunde_2': son('chapoteo', 0.1, 1.35), 'sigrun vuelca': caldo, 'sigrun vuelca_2': caldo, 'sigrun toca': son('golpe_metal', 0.07, 2.1), 'sigrun toca_2': son('golpe_metal', 0.07, 1.95), 'sigrun saca': son('cambio_arma', 0.2, 1.5), 'sigrun cuenta': cuenta, 'sigrun cuenta_2': cuenta, 'sigrun cuenta_3': cuenta, 'sigrun cuenta_4': cuenta,
  'vigdis cruje': cruje(0.2, 0.72), 'vigdis palma': cruje(0.12, 1.1), 'vigdis alisa': son('paso', 0.06, 1.9), 'vigdis alisa_2': son('paso', 0.05, 2.1),
  'hakon golpe': yunque, 'hakon golpe_2': yunque, 'hakon golpe_3': yunque, 'hakon toca': son('golpe_metal', 0.24, 0.75), 'hakon cruje': son('golpe_hueso', 0.1, 1.5), 'hakon pone': plato,
  'nino_nieve prende': chispita, 'nino_nieve raya': son('paso', 0.05, 2),
};
