// Ponerle una postura a un cuerpo que no la trae, encima del movimiento que esté haciendo: Vesperio sentado en el borde de la escalera que no baja, y los hijos de la Madre dormidos de lado, con las rodillas en el pecho.
// Se le dicen los giros en el marco del cuerpo (cabeceo, giro, ladeo; su frente es +z), de la raíz para afuera. `pelvis` va al final, porque con ella gira el cuerpo entero.
import * as T from 'three';
import { METRO } from './medidas';
export type Giros = [string, number, number, number][];
export interface Postura { /** cuánto la tiene (0 a 1) */ k: number; /** a cuánto del piso le queda la cadera de pie, en celdas */ alto: number }
/** Arriba de un escalón, con las piernas colgando. */ export const SENTADO: Giros = [['spine_01', 0.16, 0, 0], ['spine_02', 0.12, 0, 0], ['neck_01', 0.12, 0, 0], ['Head', 0.14, 0, 0], ['thigh_l', -1.46, 0.16, 0], ['thigh_r', -1.38, -0.2, 0], ['calf_l', 1.4, 0, 0], ['calf_r', 1.22, 0, 0]];
/** De lado, hecho un ovillo. */ export const OVILLO: Giros = [['spine_01', 0.34, 0, 0], ['spine_02', 0.36, 0, 0], ['spine_03', 0.28, 0, 0], ['neck_01', 0.34, 0, 0], ['Head', 0.3, 0, 0], ['thigh_l', -1.5, 0.1, 0], ['thigh_r', -1.3, -0.1, 0], ['calf_l', 2.1, 0, 0], ['calf_r', 1.95, 0, 0], ['foot_l', 0.3, 0, 0], ['foot_r', 0.3, 0, 0], ['upperarm_l', -0.5, 0, 0.5], ['upperarm_r', -0.7, 0, -0.5], ['lowerarm_l', -1.5, 0.3, 0], ['lowerarm_r', -1.3, -0.3, 0], ['pelvis', 0, 0, 1.42]];
const Q = new T.Quaternion(), P = new T.Quaternion(), L0 = new T.Quaternion(), E0 = new T.Euler();
export function posa(c: any, G: Giros): Postura {
  if (c.pose3) return c.pose3; const md = c.md, antes = c.toca, s: Postura = (c.pose3 = { k: 0, alto: (md.huesos[md.ix.get('pelvis')]?.t[1] ?? 0.9) * METRO * (c.talla ?? 1) }), B = G.map(([b, x, y, z]) => ({ i: md.ix.get(b) as number | undefined, x, y, z })).filter((q) => q.i !== undefined);
  c.toca = (L: Float32Array, dt: number) => { antes?.(L, dt); if (s.k < 0.002) return; for (const q of B) { P.identity(); const cad: number[] = []; for (let p = md.huesos[q.i!].p; p >= 0; p = md.huesos[p].p) cad.push(p); for (let e = cad.length - 1; e >= 0; e--) { const o = cad[e] * 4; P.multiply(L0.set(L[o], L[o + 1], L[o + 2], L[o + 3])); } Q.setFromEuler(E0.set(q.x * s.k, q.y * s.k, q.z * s.k, 'YXZ')); const o = q.i! * 4, r = P.clone().invert().multiply(Q).multiply(P).multiply(L0.set(L[o], L[o + 1], L[o + 2], L[o + 3])); L[o] = r.x; L[o + 1] = r.y; L[o + 2] = r.z; L[o + 3] = r.w; } };
  return s;
}
