// Lo que suena y salta mientras la gente del Fortín hace lo suyo ("cuerpo momento", como en gestos_de.ts): el cazo de Sigrun contra la olla y el plato, las tablas de Vigdis, el martillo de Hakon y los cuatro platos, y el niño, que casi no suena.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { calidad } from './luz';
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { RAIZ } from './escena3d';
import { PASO4 } from './fortin_oficios';
import OF_BANCO from './of_banco.json';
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

/** Lo de los que trabajan (juego/hornear/sonido/oficios3d.py): bajito, se oye al pasar y se pierde a los veinte pasos. Se pide la primera vez que alguno hace algo. */
let pedido = false; const of = (id: string, vol = 1, t = 1): Hace => (g, s) => { if (!pedido) { pedido = true; void sumaGrupo('of4', RAIZ + 'sonido/of.bin', OF_BANCO as unknown as Record<string, number[][]>).then(() => precalentar(Object.keys(OF_BANCO), 2)); } if (enBanco('of_' + id)) g.son('of_' + id, s.x, s.z, vol, t * rnd(0.95, 1.05)); };
/** Lo que salta: `n` pedacitos desde un lugar dicho en metros desde los pies, para un lado (a su izquierda, para arriba, para adelante). */
const salta = (n: number, iz: number, al: number, ad: number, v: [number, number, number], col: [number, number, number], ta = 0.02, dur = 0.7, gr = 13, rie = 0.5): Hace => (g, _s, a) => { const p = desde(a, iz, al, ad), c = Math.cos(a.giro), q = Math.sin(a.giro), M = g.M; for (let i = 0; i < Math.ceil(n * KM()); i++) { const x = v[0] + rnd(-1, 1) * rie, z = v[2] + rnd(-1, 1) * rie; M.motas.echa({ x: p.x + rnd(-0.05, 0.05), y: p.y, z: p.z + rnd(-0.05, 0.05), vx: x * c + z * q, vy: v[1] * rnd(0.5, 1.2), vz: z * c - x * q, dur: dur * rnd(0.6, 1.2), r: col[0], g: col[1], b: col[2], ta: ta * rnd(0.7, 1.4), gr, roce: 0.5, rebota: 0.15, cl: 1 }); } };
const HIELO: [number, number, number] = [0.86, 0.97, 1.08], AGUA: [number, number, number] = [0.34, 0.44, 0.5], SALT: [number, number, number] = [0.96, 0.97, 0.94];
/** La sierra: el hielo salta para atrás, hacia ella, y se junta al pie. */ const serrucha = y(of('raspa', 1), salta(9, 0, 0.63, 0.74, [0, 1.5, -0.9], HIELO, 0.026)), vuelve = of('vuelve', 1), hueso4 = y(of('hueso', 1), salta(3, -0.12, 0.62, 0.72, [0, 0.5, 0.7], AGUA, 0.018, 0.5));
/** La nieve que Una le sopla al plato. */ const sopla: Hace = (g, _s, a) => { const M = g.M; for (let k = 0; k < 2; k++) { const q = desde(a, 0, 1.17, 0.42 + k * 0.1); M.poder?.nubes.echa({ x: q.x, y: q.y, z: q.z, r: 0.1, dur: 1.1, cl: NUBE.vapor, k: 0.5, crece: 2.4, vy: 0.15, vx: Math.sin(a.giro) * 1.2, vz: Math.cos(a.giro) * 1.2 } as any); } };
const mira4: Hace = (g) => { PASO4.mira = g.M.tiempo; PASO4.veces++; }, nudo4: Hace = (g) => { PASO4.nudo = g.M.tiempo; }, tripa4 = of('tripa', 1), golpe4 = of('peine', 1), plato4 = son('objeto_cae', 0.14, 1.7);

export const GESTOS_FORTIN: Record<string, Hace> = {
  'halla raspa': serrucha, 'halla raspa_2': serrucha, 'halla raspa_3': serrucha, 'halla raspa_4': serrucha, 'halla raspa_5': serrucha, 'halla vuelve': vuelve, 'halla vuelve_2': vuelve, 'halla vuelve_3': vuelve, 'halla vuelve_4': vuelve, 'halla apoya': mira4, 'halla cruje': y(of('cruje', 1), of('traba', 0.8)), 'halla sube': y(of('traba', 0.9), of('traba', 0.5, 0.9)), 'halla plomo': cuenta, 'halla peine': son('hueso', 0.06, 1.8), 'halla pone': plato4,
  'una raspa_1': hueso4, 'una raspa_2': hueso4, 'una raspa_3': hueso4, 'una raspa_4': hueso4, 'una raspa_5': hueso4, 'una moja': y(of('moja', 1), salta(5, 0.36, 0.36, 0.4, [0, 1.3, 0], AGUA, 0.02, 0.5)), 'una moja_2': of('moja', 0.9), 'una chorrea': y(of('chorrea', 1), salta(8, 0.36, 0.5, 0.4, [0, 0.1, 0], AGUA, 0.02, 0.45, 13, 0.16)), 'una chorrea_2': y(of('chorrea', 0.8), salta(6, 0.34, 0.5, 0.4, [0, 0.1, 0], AGUA, 0.02, 0.45, 13, 0.16)), 'una sala': y(of('sal', 1), salta(12, 0.1, 1.06, 0.4, [0.1, -0.3, 0], SALT, 0.016, 0.6, 11, 0.3)), 'una sala_2': y(of('sal', 1), salta(12, 0.18, 1.06, 0.4, [0, -0.3, 0], SALT, 0.016, 0.6, 11, 0.3)), 'una pasa': tripa4, 'una seca': son('paso', 0.05, 1.9), 'una seca_2': son('paso', 0.04, 2.1), 'una toma': son('madera', 0.07, 1.9), 'una sopla': y(of('sopla', 1), sopla), 'una pone': plato4,
  'ketil soba': of('tripa', 0.45, 1.2), 'ketil soba_2': of('tripa', 0.4, 1.3), 'ketil corre': of('tripa', 0.55, 0.8), 'ketil toma': of('tripa', 0.7, 0.9), 'ketil cuelga_': tripa4, 'ketil pone': son('objeto_cae', 0.17, 1.35),
  'asa pasa': of('pasa', 1), 'asa pasa_2': of('pasa', 1), 'asa golpe': golpe4, 'asa golpe_2': golpe4, 'asa golpe_3': golpe4, 'asa golpe_4': golpe4, 'asa golpe_5': golpe4, 'asa golpe_6': golpe4, 'asa nudo': y(of('nudo', 1), nudo4), 'asa corta': of('corta', 1), 'asa alisa': son('paso', 0.05, 2),
  'sigrun hunde': son('chapoteo', 0.1, 1.5), 'sigrun hunde_2': son('chapoteo', 0.1, 1.35), 'sigrun vuelca': caldo, 'sigrun vuelca_2': caldo, 'sigrun toca': son('golpe_metal', 0.07, 2.1), 'sigrun toca_2': son('golpe_metal', 0.07, 1.95), 'sigrun saca': son('cambio_arma', 0.2, 1.5), 'sigrun cuenta': cuenta, 'sigrun cuenta_2': cuenta, 'sigrun cuenta_3': cuenta, 'sigrun cuenta_4': cuenta,
  'vigdis cruje': cruje(0.2, 0.72), 'vigdis palma': cruje(0.12, 1.1), 'vigdis alisa': son('paso', 0.06, 1.9), 'vigdis alisa_2': son('paso', 0.05, 2.1),
  'hakon golpe': yunque, 'hakon golpe_2': yunque, 'hakon golpe_3': yunque, 'hakon toca': son('golpe_metal', 0.24, 0.75), 'hakon cruje': son('golpe_hueso', 0.1, 1.5), 'hakon pone': plato,
  'nino_nieve prende': chispita, 'nino_nieve raya': son('paso', 0.05, 2),
};
