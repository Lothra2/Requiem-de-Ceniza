// La gente del Refugio en 3D: cada quien tiene su puesto y su oficio (Brannoc martilla, Lys muele y venda, Odrán lee, Ysolde echa las cartas), algunos caminan, y cuando te acercas dejan lo suyo, te miran, te saludan una vez
// y te hablan con las manos. Dónde va cada uno lo dice el plano (`extra.gente`, `extra.vecinos`). La lógica del juego sigue siendo la dueña de tiendas, encargos y diálogos: acá solo se mueven los cuerpos.
import { nuevoNpc, sonarEn, type Ent, type Juego, type Npc } from '../juego/mundo';
import { cuerpoDe, modeloDe } from './actores';
import { fichaDe } from './fichas';
import type { Plano } from './mapas/plano';

export interface Puesto { x: number; y: number; /** hacia dónde da mientras hace lo suyo */ mira: [number, number]; /** los clips de su oficio, por turno, con cuántos segundos cada uno */ hace?: [string, number, number][]; /** va y viene por estos puntos (celdas) */ ruta?: [number, number, { /** lo que hace en esa parada, y hacia dónde */ clip?: string; mira?: [number, number]; /** pasa de largo */ sigue?: boolean }?][]; /** segundos que se queda en cada punto */ para?: [number, number]; /** no se da vuelta entero (está sentado) */ fijo?: boolean; /** qué variante de su cuerpo */ v?: number | string; /** otro cuerpo en su lugar (lo que quedó de él) */ cuerpo?: string; /** paso, en celdas por segundo */ paso?: number }
export interface Vecino extends Puesto { id: string; /** lo que se le oye al pasar cerca */ dice?: [string, string][] }
interface G3 { P: Puesto; modo: 'suyo' | 'mira' | 'habla' | 'anda'; giro: number; clip?: string; vel?: number; k: number; t: number; saluda: boolean; saludo: number; habla?: string; hablaT: number; ve: Ent | null; i: number; va: number; espera: number; dice?: [string, string][]; dijo: number }
const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), g3 = (e: Ent) => (e as any).g3 as G3 | undefined;
export const nace = (P: Puesto, dice?: [string, string][]): G3 => ({ P, modo: 'suyo', giro: Math.atan2(P.mira[0], P.mira[1]), k: 0, t: 0, saluda: false, saludo: -99, hablaT: 0, ve: null, i: 0, va: 1, espera: rnd(1, 5), dice, dijo: -99 });
const tiene = (n: Npc, c: string) => !!modeloDe(cuerpoDe(n.npc, n.npc))?.clips.has(c);
const planoDe = (j: Juego) => (j.zona as any).plano as Plano | undefined;
/** Quién es cada cuerpo, y con qué grupos. */
export function cuerpoGente(e: Ent): { id: string; op: any } { const n = e as Npc, id = g3(e)?.P?.cuerpo ?? n.npc, c = cuerpoDe(id, id), F = fichaDe(c), V = (Array.isArray(F.variantes) ? F.variantes : []) as any[], P = g3(e)?.P, v = typeof P?.v === 'string' ? V.find((q) => (q.n ?? q.nombre) === P.v) : V[(P?.v as number) ?? 0]; let g = 1; for (const q of (v?.grupos ?? []) as number[]) g |= 1 << q; return { id: c, op: { grupos: V.length ? g >>> 0 : undefined, tinte: [1, 1, 1], talla: (v?.talla ?? 1) * 1, capa: v?.capa, forma: v?.forma } }; }
/** Al llegar: cada uno a su puesto, y los vecinos sin nombre. Verdadero si esta tierra tiene su gente puesta a mano. */
G.__gente3d = (j: Juego): boolean => {
  const P = planoDe(j); if (!P || !G.__acto3d || !P.extra.gente) { (j as any).vecinos3d = []; /* (lo que iba diciendo un vecino se quedaba escrito en la tierra siguiente) */ return false; } const L = P.extra.gente as Record<string, Puesto>;
  for (const n of j.npcs) { const q = L[n.npc]; if (!q) { (n as any).g3 = nace({ x: n.x, y: n.y, mira: [1, 1] }); continue; } n.x = q.x; n.y = q.y; (n as any).g3 = nace(q); }
  (j as any).vecinos3d = [...((P.extra.vecinos ?? []) as Vecino[]), ...((G.__masVecinos3d?.(j, P) ?? []) as Vecino[])].filter((v) => fichaDe(v.id).id).map((v) => { const n = nuevoNpc(v.id, v.x, v.y, 's'); (n as any).vecino = true; (n as any).g3 = nace(v, v.dice); (n as any).charla = !!G.__hablaVecino3d?.(v.id); /* (se le puede hablar de cerca: norte_gente.ts) */ return n; }); return true;
};
export const vecinos3d = (j: Juego): Npc[] => ((j as any).vecinos3d as Npc[] | undefined)?.length && planoDe(j)?.extra.vecinos ? (j as any).vecinos3d : [];
G.__gente3dPaso = (j: Juego, dt: number): boolean => { if (!planoDe(j)?.extra.gente || !G.__acto3d) return false; for (const n of j.npcs) pasa(j, n, dt, false); for (const n of vecinos3d(j)) pasa(j, n, dt, true); return true; };
function pasa(j: Juego, n: Npc, dt: number, vecino: boolean) {
  const q = g3(n); if (!q) return; const h = j.heroe, dx = h.x - n.x, dy = h.y - n.y, d = Math.hypot(dx, dy), llama = (!vecino || (n as any).charla) && (h.hablar === n || n.hablando), P = q.P; n.t += dt; q.t += dt; q.ve = d < (vecino ? 6 : 9) ? (h as Ent) : null;
  if (G.__quietos3?.(j, n, q, dt, d)) return; // (de madrugada de verdad: guion_hora.ts)
  if (llama) { if (q.modo !== 'habla') { q.modo = 'habla'; q.hablaT = 0; q.habla = 'escuchar'; } if (n.hablando) { q.hablaT -= dt; if (q.hablaT <= 0) { const oye = q.habla === 'escuchar'; q.habla = oye ? (R() < 0.45 && tiene(n, 'hablar_2') ? 'hablar_2' : 'hablar') : 'escuchar'; q.hablaT = oye ? rnd(4, 7) : rnd(2, 3.4); } } if (!P.fijo) q.giro = Math.atan2(dx, dy); return; }
  if (q.modo === 'habla') { q.modo = 'mira'; q.t = 0; }
  if (!vecino && d < 4.4 && q.modo !== 'mira') { q.modo = 'mira'; q.t = 0; if (j.t - q.saludo > 45) { q.saludo = j.t; q.saluda = true; } } else if (q.modo === 'mira' && (d > 6.4 || (d > 4.8 && q.t > 5))) { q.modo = 'suyo'; q.t = 0; q.k = 0; q.clip = undefined; }
  if (vecino && q.dice && d < 5.5 && j.t - q.dijo > 38 && R() < dt * 0.6 && !vecinos3d(j).some((o) => o !== n && ((o as any).hablaHasta ?? 0) > j.t && Math.hypot(o.x - n.x, o.y - n.y) < 6)) { q.dijo = j.t; const t = q.dice[Math.floor(R() * q.dice.length)]; (n as any).habla = t[j.idi === 1 ? 1 : 0]; (n as any).hablaHasta = j.t + 4.2; } if ((n as any).hablaHasta && j.t > (n as any).hablaHasta) { (n as any).habla = undefined; (n as any).hablaHasta = 0; }
  if (q.modo === 'mira') { if (!P.fijo) q.giro = Math.atan2(dx, dy); return; }
  if (P.ruta?.length) { // va y viene; se para a mirar y sigue
    const L = [[P.x, P.y], ...P.ruta] as NonNullable<Puesto['ruta']>, a = L[q.i]; if (q.espera > 0) { q.espera -= dt; q.modo = 'suyo'; const alla = a[2]; if (alla?.clip) { q.clip = alla.clip; if (alla.mira) q.giro = Math.atan2(alla.mira[0], alla.mira[1]); } else if (P.hace && !q.clip) q.clip = P.hace[Math.floor(R() * P.hace.length)][0]; if (q.espera <= 0) { if (q.i + q.va < 0 || q.i + q.va >= L.length) q.va = -q.va; q.i += q.va; q.clip = undefined; } return; }
    const ex = a[0] - n.x, ey = a[1] - n.y, l = Math.hypot(ex, ey), v = (P.paso ?? 1.35) * dt; q.modo = 'anda'; if (l < 0.12) { q.espera = a[2]?.sigue ? 0.001 : rnd(P.para?.[0] ?? 2.5, P.para?.[1] ?? 7); if (!a[2]?.sigue) q.modo = 'suyo'; return; } if (Math.hypot(h.x - n.x - (ex / l) * 0.8, h.y - n.y - (ey / l) * 0.8) < 0.9) { q.modo = 'suyo'; return; } n.x += (ex / l) * Math.min(v, l); n.y += (ey / l) * Math.min(v, l); q.giro = Math.atan2(ex, ey); return;
  }
  q.giro = Math.atan2(P.mira[0], P.mira[1]); q.modo = 'suyo'; if (P.hace?.length) { q.espera -= dt; if (!q.clip || q.espera <= 0) { const e = P.hace[q.k++ % P.hace.length]; q.clip = e[0]; q.espera = rnd(e[1], e[2]); } }
}
void sonarEn;
