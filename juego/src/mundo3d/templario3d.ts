// Lo del templario que un movimiento horneado no puede saber (1 ene 2027): en qué tajo de la cadena va, quién está por pegarle y dónde tiene que estar el escudo, de qué lado recibe el que recibe, y cómo suenan sus placas al andar.
// Sus movimientos: herramientas/acto3d/cuerpos/heroe_templario_{espada,vida,poderes}.py. Ganchos de una línea en actores.ts, guardia3d.ts, guardia_cuerpo.ts y armas3d.ts. `__cadenaVieja`, `__escudoQuieto` y `__sinLado` vuelven a lo de antes.
import * as T from 'three';
import type { Actor, Suceso } from './actores';
import type { Cuerpo, Modelo } from './cuerpo';
import type { Ent, Juego, Monstruo } from '../juego/mundo';
import { Armazon } from './armas3d_golpe';
import { aplasta } from './escudo_atras';

const G = globalThis as any, lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); }, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Con menos que esto por golpe (s) no le da para el golpe entero: la pareja corta, de muñeca y cadera. */ export const RAPIDO = 0.5;
/** Hacia qué lado se lleva cada golpe al que lo recibe: 1 a la izquierda de él, -1 a su derecha. */
const LADO: Record<string, number> = { atacar_1: 0.95, atacar_2: -0.95, atacar_3: 0, rapido_1: 0.9, rapido_2: -0.9, golpe_sagrado: 0.5, celo: 0.8, filo_alba: -1, corte_sello: -1, martillo: 1, golpe_escudo: 0.25 };
const CAD = new WeakMap<Actor, { i: number; hasta: number; rap: boolean }>(); let ultimo = { t: -9, hasta: -9, lado: 0 };
/** El embate pega con el escudo por delante y con la hoja detrás: tres tajos distintos que se encadenan, cada uno sale de donde el otro terminó. De arriba en diagonal, el que sube de abajo, y el revés parejo al piso. De qué movimiento sale cada uno, cuánto después de su golpe toca (s: así al tocar ya se le ve casi todo el arco), desde cuándo arranca y para qué lado se lo lleva. */
const EMBATE: [string, string, number, number, number][] = [['embate_1', 'atacar_1', 0.02, 0.26, 0.95], ['embate_2', 'atacar_2_sigue', 0.08, 0.28, -0.95], ['embate_3', 'filo_alba', 0.05, 0.20, -1]];
const VEZ = new WeakMap<Actor, { i: number; t: number }>();
function embateDe(a: Actor, ahora: number, dur: number): string | null { const M = a.c.md.clips as Map<string, any>, V = VEZ.get(a) ?? { i: -1, t: -9 }; V.i = ahora - V.t > 2.5 ? 0 : (V.i + 1) % 3; V.t = ahora + dur; VEZ.set(a, V); const [n, de, mas, an, lado] = EMBATE[G.__embateFijo ?? V.i], k = M.get(de); if (!k) return null; if (!M.has(n)) M.set(n, { ...k, n, ev: { golpe: k.ev.golpe + mas } }); (a as any).desde = Math.max(0, k.ev.golpe - an); ultimo = { t: ahora, hasta: ahora + dur + 0.1, lado }; return n; }
/** El tajo que sigue: la cadena arranca siempre por el primero, y el que viene pegado al anterior sale de donde el otro quedó (`_sigue`). */
export function cadenaDe(a: Actor, n: string, dur: number, seguido: boolean, ahora: number): string {
  if (n === 'golpe_escudo' && G.__fe && !G.__feTercera && !G.__feCalcomania && !G.__fePalida) { const q = embateDe(a, ahora, dur); if (q) return q; }
  if (/^atacar_\d/.test(n) && !G.__cadenaVieja) {
    const C = CAD.get(a) ?? { i: -1, hasta: -9, rap: false }, rap = dur < RAPIDO && a.c.md.clips.has('rapido_1'), sigue = (seguido || ahora - C.hasta < 0.09) && C.rap === rap && C.i >= 0; C.i = sigue ? (C.i + 1) % (rap ? 2 : 3) : 0; C.rap = rap; C.hasta = ahora + dur; CAD.set(a, C);
    n = rap ? `rapido_${C.i + 1}` : `atacar_${C.i + 1}${sigue ? '_sigue' : ''}`; if (!a.c.md.clips.has(n)) n = 'atacar_1';
  } else { const C = CAD.get(a); if (C) C.i = -1; }
  ultimo = { t: ahora, hasta: ahora + dur + 0.1, lado: LADO[n.replace('_sigue', '')] ?? 0 }; return n;
}
/** Al que recibe se le nota de qué lado vino: el empujón se tuerce para donde iba la hoja, y el pecho y la cabeza se le van con ella (solo se ve: la lógica no se entera). */
export function sesga(j: Juego, s0: unknown, a: Actor): void {
  const s = s0 as { dx: number; dy: number; t: number; k?: number; ses?: number; lado?: number } | null; if (!s || j.t - s.t > 0.5) return;
  if (s.ses !== s.t) { s.ses = s.t; s.lado = 0; if (G.__sinLado || (j.heroe as any)?.d?.clase !== 'templario' || j.t > ultimo.hasta) return; s.lado = ultimo.lado; const g = s.lado * 1.22, c = Math.cos(g), q = Math.sin(g), x = s.dx, z = s.dy; s.dx = x * c + z * q; s.dy = z * c - x * q; }
  const l = s.lado ?? 0, cu = a.c as any; if (!l) return; const mia = cu.mas && cu.mas === TUERCE.get(a), q = (j.t - s.t) / 0.34; if (q >= 1) { if (mia) { cu.mas = null; TUERCE.delete(a); } return; }
  const ix = a.c.md.ix, w = Math.sin(Math.PI * Math.pow(Math.max(0, q), 0.55)) * Math.min(1.3, s.k ?? 1), otra = cu.mas && !mia ? (cu.mas as Map<number, [number, number]>) : null, M = otra ? new Map(otra) : TUERCE.get(a) ?? new Map<number, [number, number]>(); /* (al que piensa le va encima de su propia postura) */ for (const [h, y, z] of [['spine_02', -0.26, 0], ['spine_03', -0.3, -0.06], ['Head', 0.14, -0.16]] as const) { const i = ix.get(h); if (i !== undefined) { const p = otra?.get(i); M.set(i, [y * l * w + (p?.[0] ?? 0), z * w + (p?.[1] ?? 0)]); } } if (M.size) { if (!otra) TUERCE.set(a, M); cu.mas = M; }
}
const TUERCE = new WeakMap<Actor, Map<number, [number, number]>>();
const AURA = new WeakMap<Actor, { id: string | undefined; va: string }>();
/** Al prender un aura la lógica no le pide nada al cuerpo: acá hace el gesto de esa aura, si está plantado. Si camina, pega o lo golpean se corta: no frena al que juega. Devuelve si lo está haciendo. */
export function prendeAura(a: Actor): boolean {
  const id = (a.e as any).d?.aura as string | undefined, c = a.c, libre = (a.e.acc as string) === 'quieto'; let A = AURA.get(a); if (!A) { AURA.set(a, { id, va: '' }); return false; }
  if (id !== A.id) { A.id = id; if (id && libre && c.md.clips.has(id) && !G.__auraMuda) { A.va = id; c.pon(id, 0.12); } } if (!A.va) return false; if (!libre || c.arriba.c.n !== A.va || c.arriba.t >= c.arriba.c.dur - 0.03) { A.va = ''; return false; } c.arriba.vel = 1.1; return true;
}
/** Quién está por pegarle: hacia dónde (radianes desde su frente, + a su izquierda) y cuánto apura (0 a 1). El escudo va para allá antes de que llegue. */
export interface Amago { g: number; w: number; x: number }
export function amaga(a: Actor, j: Juego): Amago | null {
  if (G.__escudoQuieto) return null; let w = 0, g = 0; for (const o of j.monstruos as Monstruo[]) { if (o.muerto || o.dueno || (o.acc !== 'atacar' && (o.acc as string) !== 'lanzar') || (o.objetivo && (o.objetivo as Ent) !== a.e)) continue; const dx = o.x - a.x, dz = o.y - a.z, d = Math.hypot(dx, dz); if (d > 9 || d < 0.05) continue; const en = o.golpeEn || (o.dur || 0.8) * 0.5, q = o.t < en ? sua((o.t + 0.05) / Math.max(0.12, en * 0.75)) : 1 - sua((o.t - en - 0.06) / 0.28), k = q * (d < 3.4 ? 1 : 0.6); if (k > w) { w = k; g = vuelta(Math.atan2(dx, dz) - a.giro); } }
  return w > 0.02 ? { g, w, x: 0 } : null;
}

/** El golpe que para con el escudo (la lógica no lo empuja): igual lo siente en el hombro, y saltan chispas de las tablas. */
/** Al que le entran con el escudo la lógica lo pasa de un lugar al otro en un cuadro: el cuerpo se arrastra hasta ahí y va frenando. */
export function desliza(a: Actor, e: Ent, j: Juego, dt: number, dx: number, dz: number, d: number): void { const q = a as any, s = (e as any).sacud; if (!G.__fe) return; if (d > 0.3 && d < 3 && e.tipo !== 'heroe' && s && j.t - s.t < 0.06) q.des = { x: -dx, z: -dz, t: 0 }; if (!q.des) return; q.des.t += dt; const u = q.des.t / 0.36, k = (1 - u) * (1 - u); if (u >= 1) { q.des = null; return; } a.x += q.des.x * k; a.z += q.des.z * k; }
export function bloquea(a: Actor, E: any, j: Juego, sale: Suceso[], am: Amago | null): void {
  const e = a.e as any, s = e.sacud; if (e.acc !== 'herido') { E.paro = 9; return; } const nuevo = e.t < (E.paro ?? 9); E.paro = e.t; if (!nuevo || (s && j.t - s.t < 0.12) || G.__escudoQuieto) return; const g = a.giro + (am ? lim(am.g, -1, 1.4) : 0); E.c.golpea(-Math.sin(g), -Math.cos(g), 0.75, a.giro); sale.push({ tipo: 'gesto', x: a.x, y: a.y, z: a.z, f: 1, a, ev: 'bloquea' });
}

// ---------------------------------------------------------------- la guardia: los brazos salen de sus propios golpes (la postura con que arranca `atacar_1`), así del paso al tajo no salta nada
interface Pose { L: T.Vector3; R: T.Vector3; cl: T.Vector3; cr: T.Vector3; ql: T.Quaternion; qr: T.Quaternion; qe: T.Quaternion; arma: T.Quaternion }
const POSES = new WeakMap<Modelo, { g: Pose; m: Pose; q: Pose; f: Pose }>(), qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), YY = new T.Vector3(0, 1, 0), XX = new T.Vector3(1, 0, 0);
function toma(md: Modelo, n: string, t: number): Pose {
  const k = md.clips.get(n) ?? md.clips.get('quieto')!, nh = md.huesos.length, f = Math.max(0, Math.min(k.cuadros - 1, Math.round((t / k.dur) * (k.cuadros - 1)))), lq = new Float32Array(nh * 4), re = new Float32Array(nh * 4), ix = (q: string) => md.ix.get(q)!, todos = md.huesos.map((_, i) => i); for (let i = 0; i < nh * 4; i++) lq[i] = k.q[f * nh * 4 + i] / 32767; md.huesos.forEach((h, i) => re.set(h.q, i * 4));
  const Z = new Armazon(md.huesos, lq, Float32Array.from(k.raiz.subarray(f * 3, f * 3 + 3))), R = new Armazon(md.huesos, re, new Float32Array(3)); Z.cadena(todos); R.cadena(todos); const ch = ix('spine_03'), inv = Z.Q[ch].clone().multiply(R.Q[ch].clone().invert()).invert(), rel = (q: string) => Z.P[ix(q)].clone().sub(Z.P[ch]).applyQuaternion(inv), gi = (q: string) => inv.clone().multiply(Z.Q[ix(q)]);
  const codo = (l: string) => rel('lowerarm_' + l).sub(rel('upperarm_' + l).add(rel('hand_' + l)).multiplyScalar(0.5)).normalize(); return { L: rel('hand_l'), R: rel('hand_r'), cl: codo('l'), cr: codo('r'), ql: gi('hand_l'), qr: gi('hand_r'), qe: Z.Q[ix('escudo')].clone(), arma: new T.Quaternion(lq[ix('arma') * 4], lq[ix('arma') * 4 + 1], lq[ix('arma') * 4 + 2], lq[ix('arma') * 4 + 3]) };
}
const mezcla = (a: Pose, b: Pose, t: number): Pose => ({ L: a.L.clone().lerp(b.L, t), R: a.R.clone().lerp(b.R, t), cl: a.cl.clone().lerp(b.cl, t), cr: a.cr.clone().lerp(b.cr, t), ql: a.ql.clone().slerp(b.ql, t), qr: a.qr.clone().slerp(b.qr, t), qe: a.qe.clone().slerp(b.qe, t), arma: a.arma.clone().slerp(b.arma, t) });
interface Vivo { g: number; w: number; dio: boolean; e: T.Vector3; /** cuánto hace que entró, y si venía con la hoja a su izquierda */ te: number; izq: boolean }
const VIVO = new WeakMap<object, Vivo>();
/** Los dos brazos en guardia. El escudo busca al que va a pegar, recibe con el hombro, resbala y devuelve. La espada espera por encima del hombro y es lo último que se mueve. `E`: el cuerpo en guardia (guardia_cuerpo.ts). */
export function hierro(E: any, dt: number, o: any, x: { k: number; m: number; t: number; ai: number; ge: number; rap: number }, pecho: T.Quaternion, P: T.Vector3): void {
  const c = E.c as Cuerpo, md = c.md, Z = E.Z as Armazon, I = E.I as Record<string, number>, es = (I.escudo ??= md.ix.get('escudo') ?? -1); let S = POSES.get(md); if (!S) POSES.set(md, (S = { g: toma(md, 'atacar_1', 0), m: toma(md, 'aura_fuerza', 0.1), q: toma(md, 'quieto', 0), f: toma(md, 'golpe_sagrado', 1.06) }));
  const k = x.k; let A = k > 0.999 ? mezcla(S.g, S.g, 0) : k > 0.5 ? mezcla(S.m, S.g, sua((k - 0.5) * 2)) : mezcla(S.q, S.m, sua(k * 2)), v = (w: number, f: number) => Math.sin(x.t * w + f), pa = x.m * Math.sin(E.fase * Math.PI * 4 - 0.9), re = (q: T.Vector3) => q.applyQuaternion(pecho).add(P), di = (q: T.Vector3) => q.clone().applyQuaternion(pecho); let V = VIVO.get(E); if (!V) VIVO.set(E, (V = { g: 0, w: 0, dio: false, e: new T.Vector3(), te: 9, izq: false }));
  // (el que terminó un tajo con la hoja a su izquierda la vuelve a subir por delante: por el camino corto le pasaba por la cabeza)
  { const te = E.tE as number; if (te < V.te) { const i = I.arma * 4, a = c.gq[i], b = c.gq[i + 1], z = c.gq[i + 2], w = c.gq[i + 3]; V.izq = 2 * (a * b - z * w) * Math.cos(c.giro) - 2 * (b * z + a * w) * Math.sin(c.giro) > 0.2; } V.te = te; if (V.izq && te < 0.44) A = mezcla(A, S.f, 1 - sua((te - 0.14) / 0.3)); }
  // la espada: respira con él, el paso la sacude tarde, y al frenar se le va un poco adelante
  const fr = o.freno >= 0 ? E.viene * Math.sin(Math.PI * lim(o.freno * 1.2) ** 0.75) : 0, pR = A.R; pR.y += x.ai * 0.007 + 0.011 * pa - 0.05 * fr; pR.x += 0.006 * v(0.9, 0.4) * k; pR.z += 0.005 * v(0.7, 2) * k + 0.05 * fr; re(pR); E.rR.a(pR, 11, 0.86, dt); qa.copy(pecho).multiply(A.qr); qb.setFromAxisAngle(XX, (0.030 * v(0.8, 1) + 0.045 * pa + 0.16 * fr) * k); E.brazo(1, pR, di(A.cr), qb.multiply(qa)); Z.pon(I.arma, A.arma);
  // el escudo: hacia dónde mira y cuánto lo apuran
  const am = o.amaga as Amago | null, q = am ? am.w * k : 0; if (am && q > 0.05) V.g += (lim(am.g, -0.75, 1.25) - V.g) * (1 - Math.exp(-dt * (V.w < 0.1 ? 60 : 16))); V.w += (q - V.w) * (1 - Math.exp(-dt * (q > V.w ? 15 : 7)));
  const ta = sua(E.tapa) * k, g = V.g * V.w * 0.8, pL = A.L; if (ta > 0.5 && !V.dio) { V.dio = true; E.rL.z.v -= 1.5 * Math.cos(V.g); E.rL.x.v -= 1.5 * Math.sin(V.g); } else if (ta < 0.2) V.dio = false;
  pL.y += x.ai * 0.005 + 0.007 * pa + 0.030 * V.w + 0.035 * ta; pL.z += 0.045 * V.w - 0.060 * ta + 0.05 * fr; pL.x += 0.005 * v(0.8, 2.2) * k; pL.applyQuaternion(pecho).applyAxisAngle(YY, g).add(P); let ma = 0;
  if (o.mano) { const f = o.mano.f, ab = o.mano.que === 'abre'; ma = Math.sin(Math.PI * lim(f) ** 0.85) ** 0.6; pL.lerp(V.e.set(E.mX, ab ? 0.5 + 0.42 * sua((f - 0.35) / 0.35) : 0.12, E.mZ), ma); }
  E.rL.a(pL, ma > 0.1 ? 16 : V.w > 0.15 ? 17 : 12, 0.62, dt); qa.setFromAxisAngle(YY, g).multiply(qb.copy(pecho).multiply(A.ql)); E.brazo(0, pL, ma > 0.05 ? new T.Vector3(0.9, -0.2, -0.3) : di(A.cl).applyAxisAngle(YY, g), qa);
  if (es < 0) return; const la = I.lowerarm_l, a = Z.P[la], b = Z.P[I.hand_l], Qe = qc.setFromAxisAngle(YY, g).multiply(A.qe); if (ta > 0.01 || V.w > 0.01) Qe.multiply(qb.setFromAxisAngle(XX, -0.24 * ta - 0.05 * V.w)); if (ma > 0.02) Qe.slerp(qb.setFromAxisAngle(YY, Math.PI / 2), ma * 0.9);
  Z.arma(es); const ca = V.e.set(0, 0, 1).applyQuaternion(Qe), pos = a.clone().lerp(b, 0.52).addScaledVector(ca, 0.1016), t = pos.sub(Z.P[es]).applyQuaternion(qa.copy(Z.Q[la]).invert()); Z.orienta(es, Qe); const cl = E.clip as any, pi = (cl.pistas ??= [{ hueso: es, t: new Float32Array(6) }])[0].t as Float32Array; for (let i = 0; i < 2; i++) { pi[i * 3] = t.x; pi[i * 3 + 1] = t.y; pi[i * 3 + 2] = t.z; }
}
/** Con un arma de dos manos el escudo va a la espalda, cruzado sobre la capa: le pone a su hueso el lugar, con el cuerpo ya armado (lo llama armas3d.ts). */
export function escudoAtras(c: Cuerpo, e: number): void {
  const md = c.md, i = md.ix.get('escudo'), s = md.ix.get('spine_03'); if (i === undefined || s === undefined) return; const P = c.gp, Q = c.gq, q = qa.set(Q[s * 4], Q[s * 4 + 1], Q[s * 4 + 2], Q[s * 4 + 3]); let R = DORSO.get(md); if (!R) { const re = new Float32Array(md.huesos.length * 4); md.huesos.forEach((h, n) => re.set(h.q, n * 4)); const Z = new Armazon(md.huesos, re, new Float32Array(3)); Z.cadena(md.huesos.map((_, n) => n)); const inv = Z.Q[s].clone().invert(); DORSO.set(md, (R = { p: new T.Vector3(0.02, 0.02, -0.285).applyQuaternion(inv), q: inv.multiply(new T.Quaternion().setFromAxisAngle(YY, Math.PI).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.24)).multiply(new T.Quaternion().setFromAxisAngle(XX, -0.18))) })); /* (por afuera de la capa, que abajo sale más: medido con `quieto`, `caminar` y los golpes) */ }
  const p = R.p.clone().applyQuaternion(q).multiplyScalar(e); P[i * 3] = P[s * 3] + p.x; P[i * 3 + 1] = P[s * 3 + 1] + p.y; P[i * 3 + 2] = P[s * 3 + 2] + p.z; q.multiply(R.q); Q[i * 4] = q.x; Q[i * 4 + 1] = q.y; Q[i * 4 + 2] = q.z; Q[i * 4 + 3] = q.w; aplasta(c, e, i);
}
/** Lo que lleva con una mano, el escudo en la otra: con eso pega con sus propios golpes. Todo lo demás pide las dos. */ export const DE_UNA = /^(espada|cimitarra|katana|estoque|hoz|hacha|maza|lucero|mangual|cetro|daga|varita)$/;
const DORSO = new WeakMap<Modelo, { p: T.Vector3; q: T.Quaternion }>();
/** Cada pisada suya es también un momento: el peso que cae y las placas que contestan (gestos_templario.ts). */
export function placas(a: Actor, sale: Suceso[], f: number): void { if (a.id === 'templario' && !G.__placasMudas) sale.push({ tipo: 'gesto', x: a.x, y: a.y, z: a.z, f, a, ev: 'placas' }); }
