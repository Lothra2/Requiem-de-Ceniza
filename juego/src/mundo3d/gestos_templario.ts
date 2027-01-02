// Lo que suena y salta en los gestos del templario (1 ene 2027): las placas en cada pisada, la correa que aprieta, la punta que clava, el paño por la hoja y el aire que suelta cuando cree que nadie lo mira. Lo junta gestos_de.ts.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { NUBE } from './volumen';
import { cota, pisa } from './cota_suena';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const rnd = (a: number, b: number) => a + Math.random() * (b - a), son = (id: string, v: number, tono = 1): Hace => (g, s) => g.son(id, s.x, s.z, v, tono * rnd(0.95, 1.05));
/** La punta en el piso: el hierro contra la piedra, un polvo bajo y dos chispas. */
const clava = (f: number): Hace => (g, s, a) => { g.son('golpe_metal', s.x, s.z, 0.13 * f, rnd(0.78, 0.86)); const p = a.c.hueso('arma'), q = a.c.gq, i = a.c.md.ix.get('arma')! * 4, x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3], e = a.c.talla * 2.19 * 1.049, X = p.x + 2 * (x * y - z * w) * e, Z = p.z + 2 * (y * z + x * w) * e, Y = g.M.altura(X, Z); g.M.poder.nubes.echa({ x: X, y: Y + 0.1, z: Z, r: 0.18 * f, dur: 0.7, cl: NUBE.polvo, k: 0.35, crece: 0.8, vy: 0.3 }); for (let k = 0; k < 5 * f; k++) g.M.motas.echa({ x: X, y: Y + 0.05, z: Z, vx: rnd(-1.4, 1.4), vy: rnd(0.5, 1.9), vz: rnd(-1.4, 1.4), dur: rnd(0.15, 0.4), r: 6, g: 3.2, b: 0.9, ta: 0.018, gr: 12, roce: 0.4 }); };
/** El golpe que para: chispas de la cara del escudo, para afuera. */
const chispas: Hace = (g, _s, a) => { const p = a.c.hueso('escudo'), sx = Math.sin(a.giro), cz = Math.cos(a.giro); for (let k = 0; k < 11; k++) g.M.motas.echa({ x: p.x + sx * 0.12 + rnd(-0.25, 0.25), y: p.y + rnd(-0.3, 0.3), z: p.z + cz * 0.12 + rnd(-0.25, 0.25), vx: sx * rnd(0.6, 3) + rnd(-1.6, 1.6), vy: rnd(0.2, 2.6), vz: cz * rnd(0.6, 3) + rnd(-1.6, 1.6), dur: rnd(0.15, 0.45), r: 7, g: 3.9, b: 1.2, ta: 0.02, gr: 13, roce: 0.5 }); };
/** Lo de su armadura (cota_suena.ts); con `__placasViejas`, el golpe de lata de antes. */
const ar = (v: number, t: number, ...L: [Parameters<typeof cota>[1], number][]): Hace => (g, s) => { if ((globalThis as any).__placasViejas || !g.juego) { g.son('placas', s.x, s.z, v, t * rnd(0.95, 1.05)); return; } for (const [c, k] of L) cota(g.juego, c, s.x, s.z, k); };
export const GESTOS_TEMPLARIO: Record<string, Hace> = {
  /* (el peso termina de caer 0,08 s después de la pisada, y los hombros contestan a los 0,15: las notas de su cuerpo) */
  'templario placas': (g, s, a) => { if (!(globalThis as any).__placasViejas && g.juego) { pisa(a, g.juego, s.x, s.z, s.f); return; } const v = 0.1 + 0.16 * s.f, t = rnd(0.9, 1.1); setTimeout(() => { if (g.M.heroe) g.son('placas', s.x, s.z, v, t); }, 75); },
  'templario bloquea': chispas,
  'templario correa': ar(0.09, 1.5, ['cuero', 0.26]), 'templario correa_2': ar(0.11, 1.35, ['cuero', 0.3], ['lamina', 0.1]), 'templario clava': clava(1), 'templario clava_2': clava(0.7), 'templario limpia': son('tajo', 0.05, 1.7), 'templario limpia_2': son('tajo', 0.06, 1.55), 'templario pasa': son('tajo', 0.03, 1.9), 'templario pisa': ar(0.16, 0.95, ['pie_blando', 0.3], ['malla', 0.24]), 'templario pecho': ar(0.24, 0.85, ['lamina', 0.5], ['malla_corre', 0.16]), 'templario toma': ar(0.14, 1.1, ['cuero', 0.26], ['lamina', 0.22]), 'templario de_pie': ar(0.18, 0.9, ['para', 0.34]),
};
