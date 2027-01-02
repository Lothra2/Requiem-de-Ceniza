// Lo del berserker que lee la guardia (2 ene 2027): cómo lleva el hacha con las dos manos, hacia qué lado manda al que recibe cada golpe y con qué armas pega con su propia cadena. Suelto a propósito: solo trae three y la cinemática de los brazos. Lo leen guardia_cuerpo.ts, templario3d.ts y armas3d.ts, que son de los primeros en armarse:
// si trajera algo del mundo (embestida3d.ts, actores.ts) cerraría un círculo y la página no abre. Lo que sí necesita el mundo está en berserker3d.ts.
import * as T from 'three';
import { Armazon } from './armas3d_golpe';
import type { Cuerpo, Modelo } from './cuerpo';

const lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); };
/** Hacia qué lado se lleva cada golpe suyo al que lo recibe: 1 a la izquierda de él, -1 a su derecha, 0 derecho. */
export const LADO_OSO: Record<string, number> = { atacar_1: 0.85, atacar_2: 0, atacar_3: -1, rapido_1: 0.5, rapido_2: -0.6, tajo_salvaje: 0.7, doble_golpe: 0.8, hachazo_ancho: 1, ejecucion: 0, desgarro: -0.8, sangria: -0.75, torrente_sangre: 0.1 };
/** Las armas de mango largo: pega con su propia cadena. Con todo lo demás, los golpes de la familia sobre sus piernas. */ export const DE_MANGO = /^(gran_hacha|martillo)$/;

// ---------------------------------------------------------------- la guardia: las dos manos en el mango, cruzado por delante, y la barba encima. Los brazos salen de donde arranca `atacar_1`: del paso al golpe no salta nada
interface Pose { R: T.Vector3; cr: T.Vector3; cl: T.Vector3; qr: T.Quaternion; arma: T.Quaternion; /** lo que subió la mano por el mango (en el marco de la mano) */ t: T.Vector3; /** la izquierda, vista desde la derecha: van las dos agarradas de lo mismo */ L: T.Vector3; ql: T.Quaternion }
const POSES = new WeakMap<Modelo, { g: Pose; q: Pose }>(), qa = new T.Quaternion(), qb = new T.Quaternion(), XX = new T.Vector3(1, 0, 0), ZZ = new T.Vector3(0, 0, 1), YY = new T.Vector3(0, 1, 0);
function toma(md: Modelo, n: string): Pose {
  const k = md.clips.get(n) ?? md.clips.get('quieto')!, nh = md.huesos.length, lq = new Float32Array(nh * 4), re = new Float32Array(nh * 4), ix = (q: string) => md.ix.get(q)!, todos = md.huesos.map((_, i) => i); for (let i = 0; i < nh * 4; i++) lq[i] = k.q[i] / 32767; md.huesos.forEach((h, i) => re.set(h.q, i * 4)); const Z = new Armazon(md.huesos, lq, Float32Array.from(k.raiz.subarray(0, 3))), R = new Armazon(md.huesos, re, new Float32Array(3)); Z.cadena(todos); R.cadena(todos);
  const ch = ix('spine_03'), inv = Z.Q[ch].clone().multiply(R.Q[ch].clone().invert()).invert(), rel = (q: string) => Z.P[ix(q)].clone().sub(Z.P[ch]).applyQuaternion(inv), codo = (l: string) => rel('lowerarm_' + l).sub(rel('upperarm_' + l).add(rel('hand_' + l)).multiplyScalar(0.5)).normalize(), m = ix('hand_r'), iq = Z.Q[m].clone().invert(), ar = ix('arma'), p = k.pistas?.find((x) => x.hueso === ar)?.t;
  return { R: rel('hand_r'), cr: codo('r'), cl: codo('l'), qr: inv.clone().multiply(Z.Q[m]), arma: new T.Quaternion(lq[ar * 4], lq[ar * 4 + 1], lq[ar * 4 + 2], lq[ar * 4 + 3]), t: p ? new T.Vector3(p[0], p[1], p[2]) : new T.Vector3(), L: Z.P[ix('hand_l')].clone().sub(Z.P[m]).applyQuaternion(iq), ql: iq.clone().multiply(Z.Q[ix('hand_l')]) };
}
/** `E`: el cuerpo en guardia (guardia_cuerpo.ts). `x.k`: cuánto de la guardia va. Lo pesado llega tarde: el hacha se queda un tiempo atrás de los hombros y se acomoda. */
export function mango(E: any, dt: number, o: any, x: { k: number; m: number; t: number; ai: number }, pecho: T.Quaternion, P: T.Vector3): void {
  const c = E.c as Cuerpo, md = c.md, Z = E.Z as Armazon, I = E.I as Record<string, number>, es = (I.arma ??= md.ix.get('arma') ?? -1); let S = POSES.get(md); if (!S) POSES.set(md, (S = { g: toma(md, 'atacar_1'), q: toma(md, 'quieto') }));
  const k = sua(x.k), a = S.q, b = S.g, v = (w: number, f: number) => Math.sin(x.t * w + f), pa = x.m * Math.sin(E.fase * Math.PI * 4 - 1.1), co = x.m * Math.sin(E.fase * Math.PI * 2 - 0.9), fr = o.freno >= 0 ? E.viene * Math.sin(Math.PI * lim(o.freno * 1.2) ** 0.75) : 0;
  const pR = a.R.clone().lerp(b.R, k); pR.z += 0.10 * Math.sin(Math.PI * k); /* (del piso a la cintura lo trae por afuera de la pierna) */ pR.y += x.ai * 0.009 + 0.016 * pa - 0.05 * fr + 0.006 * v(0.6, 1); pR.x += 0.010 * v(0.55, 0.4) * k + 0.014 * co; pR.z += 0.007 * v(0.47, 2) * k + 0.06 * fr; pR.applyQuaternion(pecho).add(P); E.rR.a(pR, 8.5, 0.78, dt);
  const qr = a.qr.clone().slerp(b.qr, k); qa.copy(pecho).multiply(qb.setFromAxisAngle(ZZ, (0.030 * v(0.62, 0.3) + 0.050 * co) * k)).multiply(qb.setFromAxisAngle(XX, (0.030 * v(0.5, 1) + 0.055 * pa + 0.12 * fr) * k)).multiply(qb.setFromAxisAngle(YY, 0.035 * v(0.41, 2) * k)).multiply(qr); const cr = a.cr.clone().lerp(b.cr, k).applyQuaternion(pecho); E.brazo(1, pR, cr, qa); Z.pon(I.arma, qb.copy(a.arma).slerp(b.arma, k));
  // la izquierda: agarrada de lo mismo que la derecha. Al tomar algo del piso o abrir un cofre lo suelta
  const h = I.hand_r, Hr = Z.Q[h], pL = b.L.clone().applyQuaternion(Hr).add(Z.P[h]), ag = sua((x.k - 0.35) / 0.6); let ma = 0; const su = new T.Vector3(0.47 + 0.01 * v(0.7, 1), -0.43 + 0.008 * x.ai, 0.10 + 0.05 * co).applyQuaternion(pecho).add(P); if (o.mano) { const f = o.mano.f, ab = o.mano.que === 'abre'; ma = Math.sin(Math.PI * lim(f) ** 0.85) ** 0.6; su.lerp(new T.Vector3(E.mX, ab ? 0.5 + 0.42 * sua((f - 0.35) / 0.35) : 0.12, E.mZ), ma); }
  const w = ag * (1 - ma); su.lerp(pL, w); if (w < 0.98) E.rL.a(su, 13, 0.75, dt); else E.rL.pon(su); qb.copy(Hr).multiply(b.ql); E.brazo(0, su, (ma > 0.05 ? new T.Vector3(0.9, -0.2, -0.3) : b.cl.clone().applyQuaternion(pecho)), w > 0.02 ? qb : null);
  if (es >= 0) { const cl = E.clip as any, pi = (cl.pistas ??= [{ hueso: es, t: new Float32Array(6) }])[0].t as Float32Array, t = a.t.clone().lerp(b.t, k); for (let i = 0; i < 2; i++) { pi[i * 3] = t.x; pi[i * 3 + 1] = t.y; pi[i * 3 + 2] = t.z; } }
}
