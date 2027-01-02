// Las posturas de Thor cuando busca un tesoro (tesoro_thor.ts): se suman hueso por hueso al reposo, así respira y se le mueven las orejas mientras tanto. Aparte para que actores.ts no arrastre todo lo demás.
import type { Modelo } from './cuerpo';

const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export type Pose = { n: 'huele' | 'escarba'; t: number };
/** La postura encima del reposo: [giro, alza] por hueso (alza positiva sube lo de adelante, y a una pata la lleva adelante). actores.ts la pide cada cuadro. */
export function posaThor(md: Modelo, e: { pose3?: Pose }): Map<number, [number, number]> | null {
  const p = e.pose3; if (!p) return ((e as any).cuello3 as Map<number, [number, number]> | undefined) ?? null; /* (la cabeza en la rodilla del que se sentó: thor_rodilla.ts) */ const S = new Map<number, [number, number]>(), pon = (n: string, alza: number, giro = 0) => { const i = md.ix.get(n); if (i !== undefined) S.set(i, [giro, alza]); }, t = p.t, en = ss(0, 0.22, t);
  if (p.n === 'huele') { const q = Math.sin(t * 21) * 0.045 * en; pon('lomo_3', -0.1 * en); pon('lomo_4', -0.1 * en); pon('pata_dl_1', 0.2 * en); pon('pata_dr_1', 0.2 * en); pon('cuello_1', -0.42 * en + q); pon('cuello_2', -0.4 * en + q, Math.sin(t * 2.6) * 0.16 * en); pon('cabeza', -0.05 * en + q * 1.6, Math.sin(t * 2.6 + 0.5) * 0.12 * en); pon('cola_1', 0.35 * en, Math.sin(t * 9) * 0.22 * en); return S; }
  const f = t * 5.2; pon('lomo_2', -0.17 * en); pon('lomo_3', -0.17 * en); pon('lomo_4', -0.13 * en, Math.sin(f * 6.283) * 0.07 * en); pon('cuello_1', -0.2 * en); pon('cuello_2', -0.16 * en); pon('cabeza', 0.1 * en + Math.sin(f * 12.566) * 0.05 * en, Math.sin(f * 6.283) * 0.08); pon('cola_1', 0.6 * en, Math.sin(t * 13) * 0.4 * en); pon('cola_2', 0.12 * en, Math.sin(t * 13 - 0.6) * 0.3 * en);
  for (const [l, d] of [['l', 0], ['r', 0.5]] as const) { const u = (((f + d) % 1) + 1) % 1, va = u < 0.42 ? ss(0, 0.42, u) : 1 - ss(0.42, 1, u), sube = u < 0.42 ? Math.sin((u / 0.42) * Math.PI) : 0; pon(`pata_d${l}_1`, (0.47 + 0.1 * va) * en); pon(`pata_d${l}_2`, (-0.62 + 1.25 * va) * en); pon(`pata_d${l}_3`, (0.35 - 0.95 * sube + 0.3 * va) * en); pon(`pata_d${l}_4`, (-0.25 - 0.8 * sube) * en); }
  return S;
}
