// Lo que hace la gente en la segunda mano de la película del acto 3 (cine_tomas3.ts): el banco que pesa y se baja entre dos, el que por fin encuentra la llave, el niño que sube la mano a buscar la de ella. Son gestos como los de noche_gestos.ts: una cuenta del tiempo que dice dónde va cada mano y cada pie.
import { MANOS, type Ctx } from './noche_gestos';
import { Z, type V3 } from './noche_rig';
import type { Postura } from './cine_gente3';

const { cad, to, ca, ho, mano, m1, pie, asta, mira, rodillas } = MANOS, sn = Math.sin, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), mz = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, v: number) => { const t = lim(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); }, ml = (a: V3, b: V3, t: number): V3 => [mz(a[0], b[0], t), mz(a[1], b[1], t), mz(a[2], b[2], t)];
const respira = (c: Ctx, hz: number, k: number) => { const b = sn(c.t * hz); c.p[6] += b * 0.022 * k; c.p[1] += b * 0.005 * k * c.s; c.p[12] += 0.04 * k * (0.5 + 0.5 * b); c.p[13] += 0.04 * k * (0.5 + 0.5 * b); };
const golpe = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : sn(((t - a) / d) * Math.PI));

// ------------------------------------------------------------------ el banco, entre dos
/** Apoya en 1,25; las llaves quedan encima en 2,75 (los mismos segundos de siempre: los sonidos no se corren). */
export const APOYA2 = 1.25, LLAVES2 = 2.75;
/** Por dónde va cada punta (celdas): `zg`, `zp`, cuánto le falta al del guardia y al del preso; `hg`, `hp`, a cuánto la llevan del piso. El guardia llega primero y se queda con el peso en los brazos hasta que el otro, con la cadena en los pies, da los dos pasos que le faltan. Y la bajan a la vez. */
export const puntas = (t: number) => { const ti = 0.010 * sn(t * 37) * (1 - ss(1.1, 1.25, t)); return { zg: 0.95 * (1 - ss(-0.55, 0.42, t)), zp: 0.95 * (1 - ss(-0.25, 0.80, t)), hg: (0.90 + ti) * (1 - ss(0.86, 1.21, t)), hp: (0.78 + ti * 1.6 + 0.05 * golpe(t, 0.36, 0.2)) * (1 - ss(0.90, APOYA2, t)) }; };
/** Un pie clavado en el mundo que cambia de sitio a pasos: [desde qué segundo, hasta cuál, dónde queda] (celdas, sobre el costado en que andan). */
const pisa = (c: Ctx, l: number, K: [number, number, number][], z0: number, lado: number, ab: number, giro: number) => { let z = K[0][2], y = 0, ta = 0; for (let i = 1; i < K.length; i++) { const [a, b, q] = K[i], k = lim(0, 1, (c.t - a) / (b - a)); z = mz(z, q, k * k * (3 - 2 * k)); y += 0.055 * sn(k * Math.PI); ta += 0.5 * sn(k * Math.PI); } const e = c.r.E * c.s; pie(c, l, ((z - z0) * lado) / e, ab, ta * 0.4, giro, y); };
/** Lo que les hace el peso: las rodillas dobladas, la cadera para atrás, los brazos tirantes. `E`, su punta (en su cuerpo); `su`, cuánto se enderezó ya. */
const pesa = (c: Ctx, E: V3, baja: number, su: number) => {
  const s = c.s, t = c.t, k = 1 - su, tr = sn(t * 31) * 0.006 * k * (1 - baja * 0.6); cad(c, -0.085 * k - 0.30 * baja + tr * 0.3, -0.075 * k - 0.11 * baja); to(c, 0.16 * k + 0.50 * baja + tr + 0.06 * su); ho(c, -0.05 * k, -0.05 * k);
  for (const l of [0, 1]) { const x = l ? -1 : 1, B: V3 = [x * 0.16 * s, E[1] - 0.035, E[2] + 0.035], A: V3 = [x * 0.27 * s, 0.86 * s, 0.09 * s]; mano(c, l, ml(B, A, su), [x * 0.05, mz(-0.42, -1, su), mz(0.9, 0.18, su)], [-x * su, 1 - su, -0.15 * (1 - su)], mz(0.95, 0.38, su), [x * 0.55, -0.35, -0.9]); }
};
/** El que llevaba las llaves. Llega primero, espera con el peso encima y mira si el otro puede. Después deja el aro en el banco, del lado de él. `cosa`: su punta; `mira2`: la cara del otro (en el mundo). */
export const bancoGuardia2 = (z: number, otra: () => V3 | null): Postura => (c) => {
  const t = c.t, s = c.s, E = c.cosa!, baja = ss(0.84, 1.21, t) * (1 - ss(1.34, 2.05, t)), su = ss(1.34, 2.05, t), sa = ss(2.12, 2.52, t) * (1 - ss(2.95, 3.6, t)), de = ss(2.42, LLAVES2, t); pesa(c, E, baja, su); pisa(c, 0, [[0, 0, 0.06], [-0.05, 0.20, -0.36]], z, -1, 0.10, 0.24); pisa(c, 1, [[0, 0, 0.74], [0.20, 0.44, 0.36]], z, -1, -0.10, -0.24); asta(c, [0, -90, 0], [0, 1, 0]); const o = otra(), O = o ? c.r.cuerpo(...o) : null;
  if (sa > 0.01) { c.p[6] += 0.34 * de * (1 - ss(2.95, 3.5, t)); mano(c, 0, ml([0.20 * s, 0.90 * s, 0.10 * s], ml([0.17 * s, 1.02 * s, 0.24 * s], [0.06 * s, E[1] + 0.12, E[2] + 0.16], de), sa), [-0.15, -0.55, 0.8], [0, -1, 0.1], mz(1, 0.08, ss(LLAVES2 - 0.06, LLAVES2 + 0.16, t)), [0.9, -0.3, -0.4]); }
  { const r = ss(1.5, 1.9, t) * (1 - ss(3.4, 4, t)); m1(c, 1, mz(-0.27, -0.17, r), mz(0.86, 1.00, r), mz(0.09, -0.10, r), [mz(0, 0.6, r), mz(-1, -0.4, r), mz(0.2, -0.5, r)], [1, 0, mz(0, 0.6, r)], 0.25, [-0.9, 0, -0.7]); if (t < 1.36) pesaMano(c, 1, E); } /* (al enderezarse se lleva la mano a los riñones) */
  ca(c, 0.20 * baja + 0.12); if (O) mira(c, O, Math.max(ss(0.16, 0.34, t) * (1 - ss(0.84, 1.0, t)), ss(1.75, 2.05, t) * (1 - ss(2.2, 2.4, t)), ss(2.95, 3.3, t)), 1.1); if (sa > 0.3) mira(c, [E[0], E[1], E[2] + 0.12], ss(2.25, 2.45, t) * (1 - ss(2.9, 3.15, t))); respira(c, t < 2.2 ? 7.5 : 3.2, 1 + 1.4 * (1 - ss(1.2, 3, t)));
};
const pesaMano = (c: Ctx, l: number, E: V3) => { const x = l ? -1 : 1, s = c.s; mano(c, l, [x * 0.16 * s, E[1] - 0.035, E[2] + 0.035], [x * 0.05, -0.42, 0.9], [0, 1, -0.15], 0.95, [x * 0.55, -0.35, -0.9]); };
/** El que estaba adentro. Le faltan dos pasos, los da con la cadena, avisa con la cabeza que ya, y baja su punta. Después se sacude las manos, ve las llaves, y lo mira a él. */
export const bancoPreso2 = (z: number, otra: () => V3 | null, llaves: V3): Postura => (c) => {
  const t = c.t, s = c.s, E = c.cosa!, baja = ss(0.88, APOYA2, t) * (1 - ss(1.48, 2.4, t)), su = ss(1.48, 2.4, t); pesa(c, E, baja, su); pisa(c, 1, [[0, 0, 0.46], [-0.05, 0.17, 0.06], [0.36, 0.56, -0.34]], z, 1, 0.08, -0.26); pisa(c, 0, [[0, 0, 1.14], [0.17, 0.36, 0.72], [0.56, 0.78, 0.34]], z, 1, -0.06, 0.26); const o = otra(), O = o ? c.r.cuerpo(...o) : null, K = c.r.cuerpo(...llaves), si = golpe(t, 0.70, 0.26) + golpe(t, 3.72, 0.42);
  { const r = ss(2.1, 2.45, t) * (1 - ss(3.0, 3.5, t)), v = sn(t * 9) * 0.02 * r, a = ss(3.05, 3.7, t); for (const l of [0, 1]) { const x = l ? -1 : 1; if (r > 0.01) m1(c, l, mz(x * 0.27, x * 0.07, r), mz(0.86, 1.02, r) + x * v, mz(0.09, 0.27, r), [-x * 0.5, 0.1, 0.9], [-x, x * 0.2, 0], mz(0.38, 0.25, r), [x * 0.9, -0.6, -0.3]); } if (a > 0.01) mano(c, 1, ml([-0.20 * s, 0.90 * s, 0.16 * s], [-0.10 * s, E[1] + 0.06, E[2] + 0.06], a), [0.1, -0.35, 1], [0, -1, 0.1], 0.12, [-0.9, -0.2, -0.5]); } /* (y apoya una mano en la punta, como quien se va a sentar) */
  c.p[6] += 0.20 * ss(3.05, 3.7, t); ca(c, 0.34 * (1 - ss(0.5, 0.66, t)) + 0.20 * baja + 0.16 * si); const ca0 = c.p[9]; if (O) mira(c, O, Math.max(ss(0.52, 0.68, t) * (1 - ss(0.92, 1.08, t)), ss(3.22, 3.5, t)), 1.1); mira(c, K, ss(2.5, 2.75, t) * (1 - ss(3.2, 3.45, t))); c.p[9] += 0.16 * si; void ca0; respira(c, t < 2.6 ? 8.2 : 4, 1.3 + 1.6 * (1 - ss(1.3, 3.2, t)));
};

// ------------------------------------------------------------------ lo que no llegó a hacer
/** El guardia, de rodillas: barre el piso con la mano, y esta vez la encuentra. Cierra los dedos en 1,15. `cosa`: el aro. */
export const ENCUENTRA = 1.15;
export const encuentraLlave = (otra: () => V3 | null): Postura => (c) => {
  const t = c.t, s = c.s, K = c.cosa!, va = ss(0.25, 0.95, t), ba = sn(t * 6.5) * (1 - va), o = otra(); rodillas(c); cad(c, -0.50, 0.05 + 0.05 * va); to(c, 1.02 - 0.06 * va, -0.10 * ba - 0.06 * va, 0.04 * ba); m1(c, 0, 0.26, 0.05, 0.44, [0.1, -0.2, 1], [0, -1, 0], 0.1, [0.9, 0.2, -0.3]); mano(c, 1, ml([(-0.24 + 0.12 * ba) * s, 0.06 * s, 0.46 * s], [K[0], Math.max(0.075, K[1] + 0.05), K[2] - 0.10], va), [0.05, -0.30, 1], [0, -1, 0.05], mz(0.05, 0.9, ss(ENCUENTRA - 0.15, ENCUENTRA + 0.1, t)), [-0.9, 0.3, -0.3]); ca(c, -0.20 + 0.10 * ba); mira(c, K, 0.9, 1); if (o) mira(c, c.r.cuerpo(...o), ss(ENCUENTRA, ENCUENTRA + 0.3, t), 1.25); asta(c, [-0.52 * s, 0.035 * s, 0.10 * s], [0.16, 0, 1]); respira(c, 5, 1.2);
};
/** El niño al lado de la puerta: mira cómo se cierra, y sube la mano a buscar la de ella. `cosa`: la mano de ella. Los segundos son los de `cierra` (cine_farolera.py): la agarra en 3,7. */
export const buscaMano = (cara: V3): Postura => (c) => {
  const t = c.t, s = c.s, H = c.cosa!, a = ss(2.35, 3.1, t), b = ss(3.1, 3.72, t); pie(c, 0, 0.085, 0.05, 0, 0.18); pie(c, 1, -0.085, -0.04, 0, -0.15); cad(c, -0.01 + 0.012 * sn(t * 2.4), 0.02 * b); to(c, 0.02, -0.16 * a, 0); mano(c, 0, ml([0.20 * s, 0.86 * s, 0.10 * s], ml([0.15 * s, 0.98 * s, 0.34 * s], [H[0], H[1] - 0.045, H[2] - 0.02], b), a), [-0.10, mz(-0.9, mz(0.55, 0.9, b), a), mz(0.2, 0.75, a)], [mz(-1, -0.5, a), mz(0, 0.3, a), mz(0, -0.4, a)], mz(0.35, mz(0.05, 0.75, ss(3.62, 3.78, t)), a), [0.6, -0.9, -0.2]); m1(c, 1, -0.20, 0.84, 0.08, [0, -1, 0.15], [1, 0, 0], 0.7); mira(c, c.r.cuerpo(...cara), 0.35 + 0.65 * ss(1.7, 2.2, t), 1.1); respira(c, 2.4, 1.2);
};
void Z;
