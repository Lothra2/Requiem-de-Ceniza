// Lo que suena y salta en los gestos del berserker (2 ene 2027): el hierro que raspa el piso antes de subir, el que se clava y el tirón que lo arranca, el mango contra el pecho, el resoplido. Lo junta gestos_de.ts. En qué momento cae cada uno lo dicen sus movimientos (`ev`, en heroe_berserker_*.py) y la tabla de «El berserker» en notas/acto1_3d_heroes.md.
// Nada de lata: es madera, cuero mojado y un solo hierro. Todo va bajo, que se repite toda la partida.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { NUBE } from './volumen';
import { DE } from './solidos';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const rnd = (a: number, b: number) => a + Math.random() * (b - a), son = (id: string, v: number, tono = 1): Hace => (g, s) => g.son(id, s.x, s.z, v, tono * rnd(0.94, 1.06)), varios = (...L: Hace[]): Hace => (g, s, a) => L.forEach((f) => f(g, s, a));
/** Dónde está el hierro ahora, en el piso. */
function hierro(g: Gestos3D, a: Actor): [number, number, number] { const p = a.c.hueso('arma'), q = a.c.gq, i = a.c.md.ix.get('arma')! * 4, x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3], e = a.c.talla * 2.19 * 0.8, X = p.x + 2 * (x * y - z * w) * e, Z = p.z + 2 * (y * z + x * w) * e; return [X, g.M.altura(X, Z), Z]; }
/** El hierro entra en la tierra: el golpe sordo, tres terrones para adelante y el polvo bajo. `f`: con cuánto. */
const clava = (f: number): Hace => (g, _s, a) => { const [x, y, z] = hierro(g, a), P = g.M.poder; g.son('golpe_metal', x, z, 0.10 * f, rnd(0.56, 0.64)); g.son('tierra', x, z, 0.20 * f, rnd(0.72, 0.84)); P.sol.revienta(x, y + 0.08, z, Math.round(4 * f), DE.tierra, 2.1 * f, 0.055, { dur: 4 }); P.nubes.echa({ x, y: y + 0.1, z, r: 0.28 * f, dur: 0.7, cl: NUBE.polvo, k: 0.45, crece: 0.8, vy: 0.35 }); };
/** El hierro rozando el piso: un chirrido corto y dos chispas que van para atrás. */
const raspa: Hace = (g, _s, a) => { const [x, y, z] = hierro(g, a), sx = Math.sin(a.giro), cz = Math.cos(a.giro); g.son('golpe_metal', x, z, 0.045, rnd(1.5, 1.8)); g.son('tierra', x, z, 0.09, rnd(1.1, 1.3)); for (let k = 0; k < 5; k++) g.M.motas.echa({ x, y: y + 0.05, z, vx: -sx * rnd(0.6, 2.2) + rnd(-0.6, 0.6), vy: rnd(0.3, 1.5), vz: -cz * rnd(0.6, 2.2) + rnd(-0.6, 0.6), dur: rnd(0.12, 0.3), r: 5, g: 2.7, b: 0.8, ta: 0.016, gr: 14, roce: 0.3, cl: 1, rebota: 0.2 }); };
const mano = son('agarre', 0.07, 0.8), cuero = son('golpe_hueso', 0.10, 0.5), aire = (v: number, t: number) => son('jadeo', v, t), peso = (v: number) => varios(son('paso', v, 0.62), son('tierra', v * 0.5, 0.7));
export const GESTOS_BERSERKER: Record<string, Hace> = Object.fromEntries(Object.entries({
  raspa, clava: clava(1), arranca: varios(clava(0.6), aire(0.10, 0.62)), recibe: mano, toma: mano, suelta: () => {}, guarda: varios(mano, cuero), levanta: varios(mano, raspa), apoya: clava(0.35), planta: clava(0.7), deja: son('golpe_carne', 0.05, 1.3), boga_2: () => {},
  filo: son('tajo', 0.025, 2.1), mella: son('tajo', 0.03, 1.8), mella_2: son('tajo', 0.025, 1.95), mella_3: son('tajo', 0.025, 1.85), aprieta: son('agarre', 0.05, 0.6), llena: aire(0.08, 0.5), resopla: aire(0.16, 0.55), sacude: varios(son('paso', 0.10, 1.7), cuero), suspira: aire(0.07, 0.6),
  golpea: cuero, golpea_2: cuero, para: varios(son('golpe_metal', 0.16, 0.7), cuero), empuja: aire(0.10, 0.7), pisa: peso(0.24), sube: aire(0.08, 0.6), rodilla: peso(0.16), rodilla_2: peso(0.22), sienta: peso(0.34), cae: peso(0.40), pie: peso(0.18), choca: varios(cuero, aire(0.12, 0.7)), desgarra: son('desgarro', 0.20, 0.85), chasca: son('tajo', 0.10, 1.3), tira: aire(0.10, 0.62), tira_2: aire(0.12, 0.6), pecho: cuero, enciende: clava(1.5),
}).map(([k, v]) => ['berserker ' + k, v]));
