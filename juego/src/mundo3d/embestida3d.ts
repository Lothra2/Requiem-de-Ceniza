// El cuerpo de la embestida del templario (2 ene 2027, Rick: «en uno de sus ataques parece deslizarse sin sentido», «nada que patine»). La lógica dice por dónde va (juego/embestida.ts); acá cada pie tiene su sitio en el PISO y de ahí no se mueve hasta que el cuerpo lo deja atrás.
// La fase la manda lo que avanzó, no el reloj: las pisadas se reparten de atrás para adelante desde donde tiene que caer la última (el pie del escudo, plantado cuando entran las tablas), con una zancada cada celda y media o dos. Los hombros, la cadera, el escudo y la capa salen de `carga_corre` y `carga`
// (marcha_templario.ts) y las piernas se arman encima. Lo que arma lo deja en un movimiento de dos cuadros (`embestida`), como la guardia. Al terminar sigue el final de `carga`: la patinada y la vuelta a la guardia.
// Metros en el marco del héroe (+x su izquierda, +z adelante); los pies, en celdas del mundo. `__cargaVieja`, la de antes.
import * as T from 'three';
import { Armazon } from './armas3d_golpe';
import { METRO } from './medidas';
import type { Actor, Suceso } from './actores';
import type { Clip, Modelo } from './cuerpo';
import type { Juego } from '../juego/mundo';
import { esEmbestida, type Embestida } from '../juego/embestida';
import { mete } from './marcha_templario';
import { impacto3d, pasa3d, pisa3d, surco3d } from './embestida_suelo';
import { vive } from './cota_suena';

const lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); }, GR = Math.PI / 180, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), EY = new T.Vector3(0, 1, 0);
/** Un pie. En el piso: `p`, a qué altura del recorrido está su bola (celdas desde la salida), y su lugar en el mundo. En el aire: de dónde salió y a dónde va. */
export interface Pie { x: number; z: number; /** hacia dónde apunta */ r: number; p: number; /** qué tan a su izquierda (celdas) */ lat: number; aire: boolean; /** dónde iba el cuerpo al despegar, y qué tan adelante de él estaba el pie */ s0: number; z0: number; r0: number; lat0: number; /** qué pisada es (0, la de la salida) */ i: number; /** cuánto levanta (m) y cuánto despega el talón (grados) */ y: number; tal: number; /** lo que no llega la pierna (m) */ falta?: number }
interface Va { s: object; pies: [Pie, Pie]; /** cuántas pisadas da, cuántas ya cayeron y cuál pie sale primero (0 el izquierdo) */ n: number; van: number; primero: 0 | 1; /** dónde cayó la última: su altura en el recorrido, y dónde iba el cuerpo */ pu: number; sA: number; /** lo que corre en total hasta que entra el escudo */ R: number; fase: number; giro: number; que: string; tq: number; fin: number; /** al entrar el escudo: dónde quedó cada pie, en celdas desde el cuerpo */ quedo: [number, number][]; fx: Record<string, any> }
interface Molde { lq: Float32Array; raiz: Float32Array; es: Float32Array }
interface Cuerpo0 { Z: Armazon; lq: Float32Array; raiz: Float32Array; clip: Clip; A: Molde; B: Molde; rep: T.Quaternion[]; tob: number; bola: T.Vector3; yaw: number; I: Record<string, number>; n: number; /** dónde quedan los pies al entrar el escudo: [x, z, hacia dónde] en metros y grados */ fin: [number, number, number][] }
const DE = new WeakMap<Modelo, Cuerpo0>(), VA = new WeakMap<Actor, Va>(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(), G = globalThis as any;

/** De quién: el movimiento entero, el de correr y el hueso que lleva corrido. */ const QUE = (md: Modelo): [string, string, string] => (md.id === 'berserker' ? ['torrente_sangre', 'torrente_corre', 'arma'] : ['carga', 'carga_corre', 'escudo']);
export function lee(md: Modelo, n: string, t: number, o: Molde): void {
  const c = md.clips.get(n)!, nh = md.huesos.length, k = c.cuadros - 1; let f = (t / c.dur) * k; if (c.bucle) f = ((f % k) + k) % k; else f = lim(f, 0, k); const a = Math.min(k, Math.floor(f)), b = Math.min(k, a + 1), e = f - a, Q = c.q, L = o.lq; for (let i = 0; i < nh * 4; i += 4) { const p = a * nh * 4 + i, q = b * nh * 4 + i, s = Q[p] * Q[q] + Q[p + 1] * Q[q + 1] + Q[p + 2] * Q[q + 2] + Q[p + 3] * Q[q + 3] < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { const v = Q[p + j] + (Q[q + j] * s - Q[p + j]) * e; L[i + j] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) L[i + j] *= l; }
  for (let j = 0; j < 3; j++) o.raiz[j] = c.raiz[a * 3 + j] + (c.raiz[b * 3 + j] - c.raiz[a * 3 + j]) * e; const pi = c.pistas?.[0]?.t; for (let j = 0; j < 3; j++) o.es[j] = pi ? pi[a * 3 + j] + (pi[b * 3 + j] - pi[a * 3 + j]) * e : 0;
}
/** `A` se va a `B`: w de 0 a 1. */
export function junta(A: Molde, B: Molde, w: number): void { if (w <= 0) return; const L = A.lq, M = B.lq; for (let i = 0; i < L.length; i += 4) { const s = L[i] * M[i] + L[i + 1] * M[i + 1] + L[i + 2] * M[i + 2] + L[i + 3] * M[i + 3] < 0 ? -w : w; let l = 0; for (let j = 0; j < 4; j++) { const v = L[i + j] * (1 - w) + M[i + j] * s; L[i + j] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) L[i + j] *= l; } for (let j = 0; j < 3; j++) { A.raiz[j] += (B.raiz[j] - A.raiz[j]) * w; A.es[j] += (B.es[j] - A.es[j]) * w; } }
export function cuerpoDe(md: Modelo): Cuerpo0 | null { const [NB, NC, NH] = QUE(md);
  let C = DE.get(md); if (C) return C; const k = md.clips.get(NB); if (!k || k.ev.queda === undefined || !md.clips.has(NC)) return null; const nh = md.huesos.length, nuevo = (): Molde => ({ lq: new Float32Array(nh * 4), raiz: new Float32Array(3), es: new Float32Array(3) }), A = nuevo(), B = nuevo(), I: Record<string, number> = {}; for (const h of ['pelvis', NH, 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']) I[h] = md.ix.get(h) ?? -1;
  const re = new Float32Array(nh * 4); md.huesos.forEach((h, i) => re.set(h.q, i * 4)); const R = new Armazon(md.huesos, re, new Float32Array(3)), todos = md.huesos.map((_, i) => i); R.cadena(todos); const a = R.P[I.foot_l].clone(), b = R.P[I.ball_l].clone().sub(a), Z = new Armazon(md.huesos, A.lq, A.raiz);
  const clip: Clip = { n: 'embestida', dur: 1, fps: 1, cuadros: 2, bucle: false, ev: {}, zancada: 0, raiz: new Float32Array(6), q: new Int16Array(nh * 8), pistas: [{ hueso: I[NH], t: new Float32Array(6) }] }; md.clips.set('embestida', clip); C = { Z, lq: A.lq, raiz: A.raiz, clip, A, B, rep: todos.map((i) => R.Q[i].clone()), tob: a.y, bola: b, yaw: Math.atan2(b.x, b.z), I, n: nh, fin: [] };
  lee(md, NB, k.ev.cae, A); Z.cadena(todos); for (const l of ['l', 'r']) { const f = Z.P[I['foot_' + l]], o = Z.P[I['ball_' + l]]; C.fin.push([o.x, o.z, Math.atan2(o.x - f.x, o.z - f.z) / GR]); } DE.set(md, C); return C;
}
/** La curva de un pie en el aire, en el marco del cuerpo: de dónde despegó (0) a dónde va a tocar (1). Sale y llega con la velocidad del piso (`d`): por eso no raspa. */
const AIRE: [number, number, number, number][] = [[0, 0, 0, 52], [0.13, -0.13, 0.10, 66], [0.36, 0.13, 0.235, 74], [0.62, 0.80, 0.165, 24], [0.85, 1.12, 0.075, -6], [1, 1, 0, -5]];
function curva(q: number, j: 1 | 2 | 3, d: number): number { let i = 0; while (i < AIRE.length - 2 && q > AIRE[i + 1][0]) i++; const m = (n: number): number => (n === 0 || n === AIRE.length - 1 ? (j === 1 ? -d : 0) : (AIRE[n + 1][j] - AIRE[n - 1][j]) / (AIRE[n + 1][0] - AIRE[n - 1][0])), a = AIRE[i], b = AIRE[i + 1], h = b[0] - a[0], t = lim((q - a[0]) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * b[j] + (t3 - t2) * h * m(i + 1); }

/** Lo que corre (celdas) entre que un pie cae y que queda debajo de él, y de ahí a que lo levanta; a los lados, cuánto se abren. */ const ANTES = 0.40, DESPUES = 0.46, ANCHO = 0.215, LARGA = 1.72;
/** Los movimientos nuevos entran en su cuerpo apenas aparece, y lo que le quedó mirando de una embestida se suelta cuando hace otra cosa. */
const YA = new WeakSet<Modelo>();
export function alDia(a: Actor, j: Juego): void { vive(a, j); const md = a.c.md; if (!YA.has(md)) { YA.add(md); mete(md, (n) => !(/^carga/.test(n) ? G.__cargaVieja : G.__carreraVieja)); } const e = a.e as any; if (e.mira3 && e.acc !== 'quieto' && !e.salto) { e.mira3 = false; e.apunta = undefined; } }

/** Arma las piernas encima del cuerpo que haya en `C.A`, con cada bola donde dice su pie. `we`: -1 mientras corre; al frenar, de 0 a 1, cuánto va de donde cayó (`quedo`) a como patina en su propio movimiento. */
export function piernas(a: Actor, C: Cuerpo0, P: [Pie, Pie], we: number, quedo: [number, number][]): void {
  const I = C.I, Z = C.Z, e = METRO * a.c.talla, sg = Math.sin(a.giro), cg = Math.cos(a.giro); Z.lq = C.A.lq; Z.raiz = C.A.raiz; Z.arma(I.pelvis);
  ['l', 'r'].forEach((l, n) => {
    const f = P[n], sx = n ? -1 : 1, th = I['thigh_' + l], ca = I['calf_' + l], fo = I['foot_' + l], ba = I['ball_' + l]; if (we >= 0) { Z.arma(th); Z.arma(ca); Z.arma(fo); Z.arma(ba); const b = Z.P[ba], X = b.x * e, W = b.z * e; f.x = a.x + quedo[n][0] * (1 - we) + (cg * X + sg * W) * we; f.z = a.z + quedo[n][1] * (1 - we) + (cg * W - sg * X) * we; f.y *= 1 - we; if (we >= 1) return; }
    const dx = (f.x - a.x) / e, dz = (f.z - a.z) / e, mx = cg * dx - sg * dz, mz = sg * dx + cg * dz, ps = vuelta(f.r - a.giro), tal = f.tal * GR, Y = new T.Quaternion().setFromAxisAngle(EY, ps - C.yaw * sx), q = q1.setFromAxisAngle(v0.set(Math.cos(ps), 0, -Math.sin(ps)), tal).multiply(Y), meta = new T.Vector3(mx, C.tob + C.bola.y + f.y + (tal < 0 ? 0.10 * Math.sin(-tal) : 0), mz).sub(v1.set(C.bola.x * sx, C.bola.y, C.bola.z).applyQuaternion(q)), Qp = q.clone().multiply(C.rep[fo]), inv = (h: number) => C.rep[h].clone().invert();
    Z.orienta(th, q2.setFromAxisAngle(EY, ps * 0.7 + sx * 0.05).multiply(C.rep[th])); Z.arma(th); Z.pon(ca, inv(th).multiply(C.rep[ca])); Z.arma(ca); Z.arma(fo); Z.alcanza(th, ca, fo, meta, new T.Vector3(Math.sin(ps * 0.8) + 0.10 * sx, 0.10, Math.cos(ps * 0.8))); Z.orienta(fo, Qp);
    /* (los dedos se quedan en el piso cuando sube el talón) */ const suyo = inv(fo).multiply(C.rep[ba]); if (tal > 0) { Z.orienta(ba, Qp.clone().multiply(suyo).slerp(Y.multiply(C.rep[ba]), lim(1 - f.y / 0.06) * 0.9)); } else Z.pon(ba, suyo); f.falta = Math.hypot(Z.P[fo].x - meta.x, Z.P[fo].y - meta.y, Z.P[fo].z - meta.z);
  });
}
export function escribe(C: Cuerpo0): Clip { const K = C.clip, nh4 = C.n * 4, L = C.A.lq, t = K.pistas![0].t!; for (let i = 0; i < nh4; i++) K.q[i] = K.q[i + nh4] = Math.round(L[i] * 32767); for (let i = 0; i < 3; i++) { K.raiz[i] = K.raiz[i + 3] = C.A.raiz[i]; t[i] = t[i + 3] = C.A.es[i]; } return K; }
/** Dónde está un pie ahora mismo, leído de sus huesos. */
export function deHueso(a: Actor, C: Cuerpo0, l: 'l' | 'r'): Pie { const g = a.c.gp, f = C.I['foot_' + l] * 3, b = C.I['ball_' + l] * 3; return { x: g[b], z: g[b + 2], r: Math.atan2(g[b] - g[f], g[b + 2] - g[f + 2]), p: 0, lat: 0, aire: false, s0: 0, z0: 0, r0: 0, lat0: 0, i: 0, y: Math.max(0, (g[b + 1] - a.c.y) / (METRO * a.c.talla) - C.tob - C.bola.y), tal: 0 }; }

interface Agacha { t: number; pies: [Pie, Pie]; en: [number, number, number][]; g0: number }
const AG = new WeakMap<Actor, Agacha>();
/** Antes de salir se agacha: los dos pies quedan clavados donde estaban aunque el cuerpo gire hacia donde va a embestir (hasta 55 grados; más que eso, giran con él). Devuelve si lo está haciendo. */
export function agacha(a: Actor, dt: number): boolean {
  const h = a.e as any, c = a.c, md = c.md; if (h.acc !== 'atacar' || h.salto || h.t >= h.golpeEn || h.muerto || !esEmbestida(h.habActual, h.d?.clase)) { AG.delete(a); return false; } const C = cuerpoDe(md); if (!C) return false; let S = AG.get(a);
  if (!S || h.t < S.t) { const P: [Pie, Pie] = [deHueso(a, C, 'l'), deHueso(a, C, 'r')]; S = { t: 0, pies: P, en: P.map((f) => [f.x - a.x, f.z - a.z, f.r] as [number, number, number]), g0: a.giro }; AG.set(a, S); md.clips.set('embestida', C.clip); c.pon('embestida', 0.07); } S.t = h.t;
  const va = Math.atan2(h.tx - h.x, h.ty - h.y), SA = md.clips.get(QUE(md)[0])!.ev.golpe, g = S.g0 + vuelta(va - S.g0) * sua(h.t / Math.max(0.05, h.golpeEn * 0.92)), d = vuelta(g - S.g0), de = d - lim(d, -0.96, 0.96), co = Math.cos(de), si = Math.sin(de); a.giro = g; S.pies.forEach((f, i) => { const [x, z, r] = S!.en[i]; f.x = a.x + x * co + z * si; f.z = a.z + z * co - x * si; f.r = r + de; f.y *= Math.exp(-dt * 40); });
  lee(md, QUE(md)[0], SA * lim(h.t / Math.max(0.03, h.golpeEn)), C.A); piernas(a, C, S.pies, -1, []); escribe(C); if (c.arriba.c !== C.clip) c.pon('embestida', 0.07); c.arriba.vel = 0; c.arriba.t = 0.5; (a as any).cola = ''; return true;
}

/** La embestida, cuadro por cuadro. Devuelve si la está llevando. */
export function embiste(a: Actor, sa: { em?: Embestida } & object, dt: number, j: Juego, sale: Suceso[]): boolean {
  const em = sa.em, c = a.c, md = c.md; if (!em) return false; const C = cuerpoDe(md); if (!C) return false;
  const [NB, NC] = QUE(md), e = METRO * c.talla, k = md.clips.get(NB)!, SA = k.ev.golpe, GO = k.ev.cae, { ux, uy: uz } = em, nx = uz, nz = -ux, va = Math.atan2(ux, uz), corre = em.que === 'corre'; let V = VA.get(a);
  if (!V || V.s !== sa) { /* sale: los pies están donde los dejó agacharse. La última pisada es la del pie del escudo, y cae justo cuando entran las tablas: de ahí para atrás se reparten las demás */
    const ag = AG.get(a), pie = (l: 'l' | 'r', s: number): Pie => { const f = ag ? { ...ag.pies[s > 0 ? 0 : 1] } : deHueso(a, C, l), dx = f.x - a.x, dz = f.z - a.z, lat = dx * nx + dz * nz; return { ...f, y: 0, p: em.s + lim(dx * ux + dz * uz, -0.95, 0.75), lat: lim(lat * s, 0.06, 0.7) * s }; }; AG.delete(a);
    V = { s: sa, pies: [pie('l', 1), pie('r', -1)], n: 1, van: 0, primero: 0, pu: 0, sA: em.s, R: Math.max(0, em.falta - em.patina) + em.s, fase: 0, giro: a.giro, que: 'corre', tq: 0, fin: GO, quedo: [], fx: {} }; VA.set(a, V); md.clips.set('embestida', C.clip); let mejor = 99; const fin = V.R + C.fin[0][1] * e;
    for (let n = 1; n <= 9; n++) { const p = (n % 2 ? 0 : 1) as 0 | 1, queda = V.pies[p ? 0 : 1].p, S = (fin - queda) / n, co = Math.abs(Math.log(Math.max(0.05, S) / LARGA)) + (V.pies[p].p > queda + 0.3 ? 0.08 : 0); if (co < mejor) { mejor = co; V.n = n; V.primero = p; V.pu = queda; } }
  }
  V.giro += vuelta(va - V.giro) * (1 - Math.exp(-dt * 32)); a.giro = V.giro; (a.e as any).apunta = [a.x + ux * 9, a.z + uz * 9]; (a.e as any).mira3 = true;
  const P = V.pies, s = em.s, falta = corre ? Math.max(0, em.falta - em.patina) : 0, sc = s + falta, fin = sc + C.fin[0][1] * e, de = (i: number) => P[(V!.primero + i - 1) % 2], lado = (f: Pie, i: number) => (f === P[0] ? 1 : -1) * (i === V!.n ? Math.abs(C.fin[f === P[0] ? 0 : 1][0]) * e : ANCHO), dir = (f: Pie) => va + (f === P[0] ? 6 : -2) * GR;
  const larga = () => Math.max(0.2, (fin - V!.pu) / Math.max(1, V!.n - V!.van)), cae = (f: Pie, p: number) => { f.aire = false; f.p = p; f.lat = lado(f, f.i); f.x = a.x + ux * (p - s) + nx * f.lat; f.z = a.z + uz * (p - s) + nz * f.lat; f.r = dir(f); f.y = 0; V!.van = f.i; V!.pu = p; V!.sA = s; pisa3d(a, em, f.x, f.z, f === P[0], j, f.i === V!.n); sale.push({ tipo: 'pisa', x: f.x, y: a.y, z: f.z, f: 1, a }); };
  const entra = V.que === 'corre' && !corre; V.tq = V.que === em.que ? V.tq + dt : 0; V.que = em.que;
  if (corre) {
    for (let vez = 0; vez < 4 && V.van < V.n; vez++) {
      const S = larga(); for (const i of [V.van + 1, V.van + 2]) { const f = de(i); if (i <= V.n && !f.aire && f.i < i && (i === 1 || s >= f.p + Math.min(0.90, DESPUES * S))) { f.aire = true; f.i = i; f.s0 = s; f.z0 = f.p - s; f.r0 = f.r; f.lat0 = f.lat; } }
      const f = de(V.van + 1), p = V.pu + S; if (!f.aire || s < (f.i === V.n ? sc - 1e-3 : Math.max(f.s0 + 0.05, p - Math.min(0.78, ANTES * S)))) break; if (f.i === V.n) break; /* (la última cae con el escudo) */ cae(f, p);
    }
    const S = larga(), A = Math.min(0.78, ANTES * S), B = Math.min(0.90, DESPUES * S), toca = (i: number, s0: number) => (i === V!.n ? sc : Math.max(s0 + 0.05, V!.pu + (i - V!.van) * S - A));
    for (const f of P) {
      if (!f.aire) { const u = lim((s - f.p + A) / (A + B)), q = u < 0.15 ? (f.i ? -5 * (1 - u / 0.15) : 0) : 52 * Math.pow(sua((u - 0.42) / 0.58), 1.2); f.tal += (q - f.tal) * (1 - Math.exp(-dt * 45)); f.y = 0; continue; }
      const p = V.pu + (f.i - V.van) * S, sl = toca(f.i, f.s0), D = Math.max(0.05, sl - f.s0), q = lim((s - f.s0) / D), z1 = p - sl, l = Math.max(0.3, z1 - f.z0), z = f.z0 + (z1 - f.z0) * curva(q, 1, D / l), alto = lim(D / 1.9, 0.4, 1); f.lat = f.lat0 + (lado(f, f.i) - f.lat0) * sua(q); f.x = a.x + ux * z + nx * f.lat; f.z = a.z + uz * z + nz * f.lat; f.r = f.r0 + vuelta(dir(f) - f.r0) * sua(q * 1.4); f.y = Math.max(0, curva(q, 2, 0)) * alto; f.tal += (curva(q, 3, 0) * (q < 0.6 ? alto : 1) - f.tal) * (1 - Math.exp(-dt * 60));
    }
    // en qué parte del ciclo van los hombros: el pie izquierdo cae en la mitad y el derecho en cero
    { const i = Math.min(V.van + 1, V.n), f = de(i), u = lim((s - V.sA) / Math.max(0.05, toca(i, f.aire ? f.s0 : s) - V.sA)); V.fase = (f === P[0] ? 0 : 0.5) + 0.5 * (V.van ? u : 0.3 + 0.7 * u); }
    // el cuerpo: sale de agachado, corre, y antes de llegar ya está entrando el hombro. Si es un paso nada más, es un solo envión
    if (V.R < 1.5) lee(md, NB, SA + (GO - SA) * lim(s / Math.max(0.05, sc)), C.A); else { lee(md, NC, V.fase * md.clips.get(NC)!.dur, C.A); const we = 1 - sua(s / 0.9), ll = lim(1 - falta / 1.15), wl = sua(ll); if (we > 0) { lee(md, NB, SA + 0.03 * lim(s / 0.5), C.B); junta(C.A, C.B, we); } if (wl > 0) { lee(md, NB, GO - 0.09 * (1 - ll), C.B); junta(C.A, C.B, wl); } }
  } else { /* entró el escudo: el pie que venía cae, y los dos van con él, patinando */
    if (entra) { const f = de(V.n); f.i = V.n; cae(f, fin); V.quedo = P.map((q) => [q.x - a.x, q.z - a.z] as [number, number]); impacto3d(a, em, V.fx, j); } const Q = k.ev.queda; V.fin = em.que === 'toca' ? GO + Math.min(0.02, V.tq) : GO + 0.02 + (Q - GO - 0.02) * lim(em.t / Math.max(0.05, em.tf)); lee(md, NB, V.fin, C.A);
  }
  // ---- las piernas, encima de ese cuerpo
  const we = corre || md.id === 'berserker' ? -1 : sua((V.tq + (em.que === 'frena' && em.con ? 0.045 : 0)) / 0.12); piernas(a, C, P, we, V.quedo);
  if (em.que === 'frena') surco3d(a, em, V.fx, P[0].x, P[0].z, j); pasa3d(a, em, V.fx, j);
  // ---- y queda en el movimiento de dos cuadros
  const K = escribe(C);
  if (c.arriba.c !== K) c.pon('embestida', 0); /* (sin mezcla: sale de la misma postura en que se agachó, y mezclarlo con ella arrastraba los pies) */ c.arriba.vel = 0; c.arriba.t = 0.5; (a as any).cola = 'embestida'; G.__embVivo = { s, sc, van: V.van, n: V.n, S: larga(), R: V.R, fase: V.fase, que: em.que, pies: P.map((f) => [f.x, f.z, f.aire ? 1 : 0, f.y, f.falta ?? 0]) }; return true;
}
/** Ya frenó: lo que sigue es el final de `carga` (asentarse y volver a la guardia), desde donde quedó. Si ya hace otra cosa, nada. */
export function termina(a: Actor): string { const V = VA.get(a); if (!V) return ''; VA.delete(a); if (a.c.arriba.c.n !== 'embestida') return ''; const NB = QUE(a.c.md)[0]; a.c.pon(NB, 0.06, V.fin); return NB; }
