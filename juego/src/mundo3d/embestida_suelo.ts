// Lo que el mundo siente de la embestida del templario (2 ene 2027): la tierra que levanta cada pie, el pasto que se abre a su paso, lo chico que se rompe, los flacos de los costados que se corren, y al llegar el golpe del escudo: destello corto de hierro, el que recibe se dobla y vuela hacia donde él iba, la grieta,
// y al final el polvo, bajo. El surco lo abre el pie de adelante mientras frena. Con el taller de poderes_templario3d.ts (`__temple`). El daño y a quién le toca son de la lógica.
import { calidad } from './luz';
import { METRO } from './medidas';
import { DE } from './solidos';
import { pisa } from './cota_suena';
import { NUBE } from './volumen';
import type { Actor } from './actores';
import type { Juego, Monstruo } from '../juego/mundo';
import type { Embestida } from '../juego/embestida';
import type { GolpePoder } from './poderes_clase';
import type { Temple } from './poderes_templario3d';
import type { V3 } from './poderes_alquimista3d_b';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), KM = () => (calidad.movil ? 0.6 : 1), CHISPA: V3 = [6, 3.8, 1.6], HIERRO: V3 = [7.5, 7.2, 6.6];
type Taller = Omit<Temple, 'hiere' | 'empujados'> & Record<string, any>; const taller = () => G.__temple as Taller | undefined;
/** De qué está hecho lo que salta: arena en las Dunas, nieve donde hay nieve, y si no, tierra. */
const enArena = (t: Taller, x: number, z: number): boolean => !!(t.M as any).desierto?.enArena?.(x, z), deQue = (t: Taller, x: number, z: number): number => (enArena(t, x, z) ? DE.arena : (t.M as any).nieve ? DE.hielo : DE.tierra);
/** Un pie que cae con todo: la tierra (o el agua) salta para atrás, queda la marca, y el polvo sale bajo. */
export function pisa3d(a: Actor, em: Embestida, x: number, z: number, izq: boolean, j: Juego, ultima: boolean): void {
  const t = taller(); if (!t) return; const w = t.agua(x, z), y = w ?? t.alt(x, z), f = ultima ? 1.35 : 1, { ux, uy: uz } = em, k = KM(), la = izq ? 1 : -1; /* (salta para afuera del pie que pisa) */ if (G.__placasViejas) t.son('tp_paso', 'paso', x, z, 0.5 * f, rnd(0.9, 1.04)); else pisa(a, j, x, z, 1, 1.45 * f); /* (el mismo pie que al correr, con todo encima) */ if (w !== null) { t.P.salpica(x, w, z, 1.5 * f); return; }
  for (let i = 0; i < 2; i++) t.P.nubes.echa({ x: x - ux * rnd(0, 0.35), y: y + 0.12, z: z - uz * rnd(0, 0.35), r: rnd(0.24, 0.36) * f, dur: rnd(0.5, 0.8), cl: NUBE.polvo, k: 0.5, crece: 1.1, vx: -ux * rnd(0.8, 2.2) + uz * la * 0.9, vz: -uz * rnd(0.8, 2.2) - ux * la * 0.9, vy: 0.5 });
  t.P.sol.revienta(x, y + 0.05, z, Math.round(5 * k * f), deQue(t, x, z), 3.0 * f, 0.05, { dur: 3, vx: -ux * 2.6 + uz * la, vz: -uz * 2.6 - ux * la, alto: 0.1 }); if (!enArena(t, x, z)) t.graba('abolla', x, z, { r: 0.24, an: Math.atan2(uz, ux), dur: 9, f: 0.5, nace: 0.01 });
}
/** Mientras corre: lo chico que atraviesa se rompe, y a los flacos que tiene a los lados los corre el viento de su paso. */
export function pasa3d(a: Actor, em: Embestida, fx: Record<string, any>, j: Juego): void {
  const t = taller(); if (!t) return; const g = t.crece('carga'), { ux, uy: uz } = em; fx.r ??= 0; while (em.que === 'corre' && fx.r <= em.s) { const x = a.x + ux * (fx.r - em.s + 0.8), z = a.z + uz * (fx.r - em.s + 0.8), c0 = t.P.sol.re?.length ?? 0; fx.r += 0.75; if (!fx.so || em.s - fx.so > 1) { fx.so = em.s + 0.01; t.P.soplo(a.x, a.z, 2.4, 0.62); } /* (el pasto se abre en dos y vuelve) */ t.P.rompe(x, z, 0.95 + 0.25 * g, 6.5 + 2 * g); if ((t.P.sol.re?.length ?? 0) > c0 + 2) t.son('tp_rompe', 'golpe_madera', x, z, 0.66, rnd(0.92, 1.08)); }
  const ya = (fx.corridos ??= new Set<Monstruo>()) as Set<Monstruo>; if (em.que === 'corre') for (const m of j.monstruos) { if (m.muerto || m.dueno || m === em.obj || ya.has(m) || m.def.jefe || m.radio > 0.75) continue; const dx = m.x - a.x, dz = m.y - a.z, al = dx * ux + dz * uz, la = dx * uz - dz * ux; if (al < -0.4 || al > 1.2 || Math.abs(la) > 2.3 || Math.abs(la) < 0.3) continue; ya.add(m); (m as any).fe3 = { n: 'atras', t0: j.t, dur: 0.55, x: a.x, y: a.z }; }
}
/** Entra el escudo: un instante de hierro, y recién después el polvo, bajo y para adelante. */
export function impacto3d(a: Actor, em: Embestida, fx: Record<string, any>, j: Juego): void {
  const t = taller(); if (!t) return; engancha(t); const g = t.crece('carga'), { ux, uy: uz } = em, p = a.c.hueso('escudo'), y = t.alt(a.x, a.z), x = p.x + ux * 0.25, z = p.z + uz * 0.25; fx.hit = j.t; t.P.soplo(a.x + ux * 1.4, a.z + uz * 1.4, em.con ? 2.6 : 1.9, 0.5);
  if (em.con) { t.destello({ x, y: p.y, z } as any, 1.15 + 0.35 * g, 0.075, HIERRO, 1); t.P.luz(x, p.y + 0.3, z, 7, [20, 19, 17], 0.11, 0); t.P.chispas(x, p.y, z, 9 + 7 * g, 5.5, CHISPA, { dx: ux * 5, dz: uz * 5, dur: 0.3, ta: 0.02 }); t.son('tp_choca', 'golpe_metal', x, z, 0.78 + 0.14 * g, rnd(0.95, 1.03)); t.graba('grieta', a.x + ux * 1.25, a.z + uz * 1.25, { r: 0.85 + 0.6 * g, an: Math.atan2(uz, ux), dur: 16, f: 0.95, nace: 0.05 }); } else t.son('tp_choca', 'golpe_metal', x, z, 0.22, 0.72);
  t.luego(em.con ? 0.07 : 0.03, () => { for (let i = 0, n = Math.round((em.con ? 7 : 4) * KM()); i < n; i++) { const la = rnd(-1, 1), v = rnd(2.2, 4.4); t.P.nubes.echa({ x: a.x + ux * rnd(0.6, 1.5) + uz * la * 0.5, y: y + 0.14, z: a.z + uz * rnd(0.6, 1.5) - ux * la * 0.5, r: rnd(0.28, 0.46), dur: rnd(0.7, 1.1), cl: NUBE.polvo, k: 0.42, crece: 1.3, vx: ux * v + uz * la * 1.8, vz: uz * v - ux * la * 1.8, vy: 0.25 }); } });
}
/** Mientras patina: el pie de adelante abre un surco y la tierra se le junta adelante. */
export function surco3d(a: Actor, em: Embestida, fx: Record<string, any>, x: number, z: number, j: Juego): void {
  const t = taller(); if (!t) return; const { ux, uy: uz } = em; if (t.agua(x, z) !== null) { if (!fx.moja || j.t - fx.moja > 0.07) { fx.moja = j.t; t.P.salpica(x, t.agua(x, z)!, z, 0.9); } return; }
  const arena = enArena(t, x, z); if (!fx.surco) { fx.x0 = x; fx.z0 = z; fx.sp = 0; fx.surco = [arena ? null : t.graba('corte', x, z, { r: 0.1, an: Math.atan2(uz, ux), dur: 12, e: 0.10, f: 0.45, nace: 0.005, hondo: 0.9 })]; }
  const l = Math.hypot(x - fx.x0, z - fx.z0), s = fx.surco[0]; if (s) { s.x = (x + fx.x0) / 2; s.z = (z + fx.z0) / 2; s.sx = l / 2 + 0.16; }
  while (fx.sp < l) { fx.sp += 0.13; if (arena) (t.M as any).desierto.marca(x, z, Math.atan2(ux, uz), 0.17, 0.26, 0.9, 2); const y = t.alt(x, z), v = 1 + em.v * 0.35; for (const la of [-1, 1]) t.P.sol.revienta(x + ux * 0.12, y + 0.04, z + uz * 0.12, R() < 0.8 * KM() ? 1 : 0, deQue(t, x, z), 1.5, 0.055, { dur: 4, vx: ux * v + uz * la * 1.5, vz: uz * v - ux * la * 1.5, alto: 0.05 }); if (R() < 0.6) t.P.nubes.echa({ x, y: y + 0.1, z, r: rnd(0.16, 0.26), dur: rnd(0.45, 0.7), cl: NUBE.polvo, k: 0.42, crece: 1, vx: ux * v * 0.5 + rnd(-0.5, 0.5), vz: uz * v * 0.5 + rnd(-0.5, 0.5), vy: 0.3 }); }
}
// ---------------------------------------------------------------- el que recibe
interface Vuela { m: Monstruo; t: number; dur: number; alto: number; cayo: boolean }
const VUELAN: Vuela[] = []; let puesto: object | null = null;
function engancha(t: Taller): void { if (puesto === t) return; puesto = t; VUELAN.length = 0; t.ramas.push({ heroe: (dt: number) => { for (let i = VUELAN.length - 1; i >= 0; i--) { const v = VUELAN[i], A = t.M.actores.get(v.m) as any; v.t += dt; const u = lim(v.t / v.dur); if (A) A.sube3 = v.alto * 4 * u * (1 - u); if (u >= 1) { if (A) A.sube3 = 0; if (!v.cayo) { const y = t.alt(v.m.x, v.m.y), x = A?.x ?? v.m.x, z = A?.z ?? v.m.y; for (let q = 0; q < 3 * KM() + 1; q++) { const an = R() * 6.28; t.P.nubes.echa({ x: x + Math.cos(an) * 0.3, y: y + 0.12, z: z + Math.sin(an) * 0.3, r: rnd(0.2, 0.34), dur: 0.7, cl: NUBE.polvo, k: 0.42, crece: 1, vx: Math.cos(an) * 1.4, vz: Math.sin(an) * 1.4, vy: 0.2 }); } } VUELAN.splice(i, 1); } } }, limpia: () => { VUELAN.length = 0; } } as any); }
/** A cada uno que el escudo alcanza: se dobla sobre las tablas, despega y se va para donde él iba. Si atrás tiene una pared, se la lleva puesta (`vanContra`, del taller). */
export function choca3d(t0: Temple, g: GolpePoder, m: Monstruo, k: number): void {
  const t = t0 as unknown as Taller, j = t.j as Juego; engancha(t); const A = t.M.actores.get(m) as any, em = (j.heroe as any).salto?.em as Embestida | undefined, ux = em?.ux ?? g.ux, uz = em?.uy ?? g.uy, grande = m.def.jefe || m.radio > 0.75; t.hiere(m, { crit: g.crit, mata: g.mata, f: g.f, hueso: g.hueso, hondo: 0.25, son: 0.42, ux, uz });
  if (!g.mata) (m as any).fe3 = { n: 'dobla', t0: j.t, dur: grande ? 0.4 : 0.62, x: j.heroe.x, y: j.heroe.y }; if (A) { A.desE = { t: j.t, e: 0.045, d: grande ? 0.3 : 0.48 }; if (!grande) VUELAN.push({ m, t: -0.045, dur: 0.42 + 0.05 * k, alto: (0.34 + 0.12 * k) * METRO, cayo: false }); }
  t.empujados.push({ e: m, t: 0, ux, uz, x: m.x, z: m.y, f: 0.8 + 0.5 * k });
}
