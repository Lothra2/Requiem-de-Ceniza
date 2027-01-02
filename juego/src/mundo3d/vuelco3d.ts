// El que recibe, vuela (1 ene 2027). Es el mismo muñeco de los que mueren (cuerpo.ts, `Muneco`) puesto en uno vivo: sale despedido, da la vuelta en el aire, cae de espaldas, se queda en el piso lo que le dure
// el aturdido y se para hasta calzar con lo que la lógica dice que está haciendo. También lo clava: el pecho se va de un tirón contra lo que tenga detrás y los brazos llegan después.
// La lógica no se entera: ni el daño, ni el sitio, ni a quién. Por eso dura poco, y si el otro ya está por pegar se levanta antes. Sirve para cualquier poder de cualquier clase.
import { Muneco, type Cuerpo } from './cuerpo';
import type { Actor } from './actores';
import type { Monstruo } from '../juego/mundo';
import type { Terreno } from './terreno';
import { fichaDe } from './fichas';

type V3 = [number, number, number];
const suave = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export interface ComoVuela {
  /** lo que da vuelta (radianes por segundo, la cabeza se va para donde lo empujan) */ giro?: number; /** lo que se queda en el piso si nadie lo aturdió (s) */ yace?: number; /** el cuadro quieto: cuánto se queda clavado en el contacto antes de salir (s) */ espera?: number;
  /** mientras espera, lo que le pega lo lleva puesto: dónde va su panza a los `t` segundos (`de`: dónde estaba), y cuánto se dobla alrededor (radianes) */ lleva?: (t: number, de: V3) => V3 | null; dobla?: number;
  /** clavado: a dónde llega el pecho, en cuánto llega y cuánto se queda */ clava?: { x: number; y: number; z: number; va: number; dur: number } | null;
  /** hasta dónde se lo deja ir (celdas): sale rápido y el aire lo frena, que después tiene que volver a donde lo tiene la lógica */ lejos?: number; /** ¿hay algo alto ahí? */ tapa?: (x: number, z: number) => boolean; alChocar?: (x: number, y: number, z: number) => void; alCaer?: (x: number, y: number, z: number, f: number) => void;
}
export class Vuelco extends Muneco {
  vt = 0; toco = -1; k = 0; private sube = 0.4; private choco = false; private solto = false; private pecho = 0; private de: V3; private ap: Float32Array; private aq: Float32Array; private rp: Float32Array; private rq: Float32Array; private ant: Float32Array; private v0: V3; private P0: Float32Array; private panza = 0; private puesto = false; private flojo = 0; private firme: [number, number][] = [];
  constructor(readonly A: Actor, readonly e: Monstruo, v: V3, readonly op: ComoVuela) {
    super(A.c, v[0], v[1], v[2], null); const N = A.c.md.nudos, H = A.c.md.huesos; this.pecho = Math.max(0, N.findIndex((q) => /^(spine_03|lomo_3)$/.test(H[q.h].n))); this.ap = new Float32Array(A.c.gp.length); this.aq = new Float32Array(A.c.gq.length); this.rp = new Float32Array(A.c.gp.length); this.rq = new Float32Array(A.c.gq.length); this.ant = new Float32Array(this.p.length);
    const o = this.pecho * 3; this.de = [this.p[o], this.p[o + 1], this.p[o + 2]]; this.v0 = v; this.P0 = this.p.slice(); this.panza = Math.max(0, N.findIndex((q) => /^(spine_01|spine_02|lomo_2)$/.test(H[q.h].n))); this.puesto = !!op.lleva && !!op.espera; if (this.puesto) this.da([0, 0, 0], 0); else this.da(v, op.giro ?? 0);
  }
  /** A cuánto está el pecho del piso. */ alto(): number { return this.p[this.pecho * 3 + 1] - this.A.y; }
  /** Le da una velocidad a todo el cuerpo, y la vuelta alrededor de su medio. */
  da(v: V3, giro: number) {
    const P = this.p, B = this.a, n = P.length / 3, d = 1 / 60, l = Math.hypot(v[0], v[2]) || 1, wx = (v[2] / l) * giro, wz = (-v[0] / l) * giro; let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++) { cx += P[i * 3] / n; cy += P[i * 3 + 1] / n; cz += P[i * 3 + 2] / n; }
    for (let i = 0; i < n; i++) { const o = i * 3, rx = P[o] - cx, ry = P[o + 1] - cy, rz = P[o + 2] - cz; B[o] = P[o] - (v[0] - wz * ry) * d; B[o + 1] = P[o + 1] - (v[1] + wz * rx - wx * rz) * d; B[o + 2] = P[o + 2] - (v[2] + wx * ry) * d; } this.toco = -1; this.k = 0; this.quieto = 0; this.t = 0; if (this.vt > 0) this.vt = 0.01;
  }
  /** Doblado sobre lo que le pega: la panza va con el golpe, y la cabeza, los brazos y las piernas se quedan atrás y se cierran encima. */
  private pliega(Q: V3, k: number) { const P = this.p, B = this.a, D = this.P0, o = this.panza * 3, l = Math.hypot(this.v0[0], this.v0[2]) || 1, ux = this.v0[0] / l, uz = this.v0[2] / l; for (let i = 0; i < P.length; i += 3) { const x = D[i] - D[o], y = D[i + 1] - D[o + 1], z = D[i + 2] - D[o + 2], s = x * ux + z * uz, h = Math.abs(y), a = (this.op.dobla ?? 0.9) * k * Math.min(1, h / 0.9) * (y < 0 ? 0.55 : 1), c = Math.cos(a), q = Math.sin(a), s2 = s * c - h * q; B[i] = P[i]; B[i + 1] = P[i + 1]; B[i + 2] = P[i + 2]; P[i] = Q[0] + x - ux * s + ux * s2; P[i + 1] = Q[1] + Math.sign(y) * (h * c + s * q); P[i + 2] = Q[2] + z - uz * s + uz * s2; } }
  override paso(dt: number, t: Terreno | null) {
    this.vt += dt; const e = this.e as any, P = this.p, B = this.a, op = this.op, n = P.length / 3, cl = op.clava;
    if (this.puesto) { const Q = !e.muerto && this.vt < op.espera! ? op.lleva!(this.vt, [this.P0[this.panza * 3], this.P0[this.panza * 3 + 1], this.P0[this.panza * 3 + 2]]) : null; if (Q) { this.pliega(Q, suave(0, 1, this.vt / op.espera!)); return; } /* lo suelta: sale doblado, y el tronco tarda un cuarto de segundo en volver a estar firme */ this.puesto = false; this.da(this.v0, op.giro ?? 0); this.vt = op.espera! + 1e-3; this.flojo = 0.24; this.U.forEach((q, i) => { if (q[3] > 0 && q[3] < 1) { this.firme.push([i, q[3]]); q[3] *= 0.1; } }); }
    if (this.flojo > 0 && (this.flojo -= dt) <= 0) for (const [i, w] of this.firme) this.U[i][3] = w;
    if (op.espera && this.vt < op.espera && !e.muerto) return; if (this.k > 0) { this.k = Math.min(1, this.k + dt / this.sube); if (this.k > 0.6) return; }
    if (op.lejos && !cl && !(this.k > 0)) { const o = this.pecho * 3, s = suave(op.lejos * 0.45, op.lejos, Math.hypot(P[o] - this.de[0], P[o + 2] - this.de[2])); if (s > 0) { const f = Math.exp(-dt * 26 * s); for (let i = 0; i < n; i++) for (const q of [i * 3, i * 3 + 2]) B[q] = P[q] - (P[q] - B[q]) * f; } }
    this.ant.set(P); super.paso(dt, t);
    if (cl && !(this.k > 0) && this.vt < cl.va + (e.muerto ? 4 : cl.dur)) { /* el pecho va de un tirón a su sitio y ahí se queda */ const u = Math.min(1, this.vt / cl.va), o = this.pecho * 3, q = [cl.x, cl.y, cl.z]; for (let i = 0; i < 3; i++) P[o + i] = B[o + i] = this.de[i] + (q[i] - this.de[i]) * u; if (u >= 1 && !this.choco) { this.choco = true; op.alChocar?.(cl.x, cl.y, cl.z); } }
    else if (cl && this.choco && !this.solto) { /* lo soltó: que caiga */ this.solto = true; this.quieto = 0; }
    else if (op.tapa) for (let i = 0; i < n; i++) { const o = i * 3; if (!op.tapa(P[o], P[o + 2]) || op.tapa(this.ant[o], this.ant[o + 2])) continue; if (!this.choco) { this.choco = true; op.alChocar?.(P[o], P[o + 1], P[o + 2]); } P[o] = this.ant[o]; P[o + 2] = this.ant[o + 2]; B[o] = P[o] + (P[o] - B[o]) * 0.15; B[o + 2] = P[o + 2] + (P[o + 2] - B[o + 2]) * 0.15; }
    const o = this.pecho * 3, al = t ? P[o + 1] - t.altura(P[o], P[o + 2]) : 0; if (this.toco < 0 && this.vt > 0.12 && al < 0.95 && !cl) { this.toco = this.vt; op.alCaer?.(P[o], P[o + 1] - al, P[o + 2], Math.min(1, Math.max(0, (B[o + 1] - P[o + 1]) * 60) / 9)); }
    if (this.k > 0 || e.muerto) return; /* ¿ya se puede parar? El que está por pegar, ya; el aturdido, cuando se le pase */
    const va = e.acc === 'atacar' && (e.golpeEn || 0.4) - e.t < 0.26, at = Math.max(0, e.aturdido ?? 0), ya = cl ? this.vt > cl.va + cl.dur : this.toco >= 0 && this.vt > this.toco + (op.yace ?? 0.12); if ((va && this.vt > 0.16) || (ya && at < 0.3) || this.vt > 3.2) { this.k = 1e-4; this.sube = va ? 0.17 : 0.4; }
  }
  /** Mientras se para: cada hueso va de donde cayó a donde lo lleva su movimiento, con su largo de siempre. */
  override manda(c: Cuerpo) {
    if (!(this.k > 0)) { super.manda(c); return; } const { ap, aq, rp, rq } = this, gp = c.gp, gq = c.gq, H = c.md.huesos; ap.set(gp); aq.set(gq); super.manda(c); rp.set(gp); rq.set(gq); const k = suave(0, 1, this.k);
    const des = (q: Float32Array, i: number, x: number, y: number, z: number, s: number): V3 => { const a = q[i] * s, b = q[i + 1] * s, g = q[i + 2] * s, w = q[i + 3], tx = 2 * (b * z - g * y), ty = 2 * (g * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - g * ty, y + w * ty + g * tx - a * tz, z + w * tz + a * ty - b * tx]; };
    for (let h = 0; h < H.length; h++) {
      const i = h * 4, v = h * 3, p = H[h].p; let s = 0; for (let q = 0; q < 4; q++) s += rq[i + q] * aq[i + q]; const g = s < 0 ? -1 : 1; let l = 0; for (let q = 0; q < 4; q++) { gq[i + q] = rq[i + q] * (1 - k) + aq[i + q] * g * k; l += gq[i + q] ** 2; } l = Math.sqrt(l) || 1; for (let q = 0; q < 4; q++) gq[i + q] /= l;
      if (p < 0) { for (let q = 0; q < 3; q++) gp[v + q] = rp[v + q] * (1 - k) + ap[v + q] * k; continue; }
      const a = des(aq, p * 4, ap[v] - ap[p * 3], ap[v + 1] - ap[p * 3 + 1], ap[v + 2] - ap[p * 3 + 2], -1), r = des(rq, p * 4, rp[v] - rp[p * 3], rp[v + 1] - rp[p * 3 + 1], rp[v + 2] - rp[p * 3 + 2], -1), d = des(gq, p * 4, r[0] * (1 - k) + a[0] * k, r[1] * (1 - k) + a[1] * k, r[2] * (1 - k) + a[2] * k, 1); for (let q = 0; q < 3; q++) gp[v + q] = gp[p * 3 + q] + d[q];
    }
  }
}
interface Arrastre { m: Monstruo; x: number; z: number; /** de dónde sale */ x0: number; z0: number; t: number; va: number; dx: number; dz: number }
export class Vuelcos {
  L: Vuelco[] = []; private R: Arrastre[] = [];
  /** Lo que pesa: 0 vuela, 1 (ogros, verdugos, gólems) se dobla y arrastra los pies, 2 (los jefes) acusa el golpe y no se mueve. */
  peso(A: Actor, m: Monstruo): 0 | 1 | 2 { const q = m as any; if (m.def.jefe || q.jefe3d) return 2; const al = A.c.md.alto * A.c.talla; return al > 2.28 || fichaDe(A.id).cortes === false || !(A.c.md.nudos.length > 6) ? 1 : 0; }
  /** ¿Se lo puede tirar? (ni el que sale de la tierra, ni el que está puesto en algo, ni los que se ven a través, ni el congelado) */
  private puede(A: Actor, m: Monstruo): boolean { const q = m as any; return A.visible !== false && A.c.visible !== false && !(q.surgiendo > 0) && !(q.posada3d && !q.posada3d.mia) && !q.cepo3d && !q.pasa && q.echado3d === undefined && !((A as any).espectro > 0) && !(q.congelado > 0) && (!m.muerto || !!A.c.muneco); }
  /** Lo lanza. Si ya iba por el aire, lo vuelve a agarrar. Devuelve si voló. */
  lanza(A: Actor, m: Monstruo, v: V3, op: ComoVuela): boolean {
    if (!this.puede(A, m)) return false; const u = A.c.muneco; if (u instanceof Vuelco && !op.clava && u.k <= 0 && !u.op.clava) { /* (que no lo suban hasta el cielo de a saltitos) */ const al = u.alto(); u.da([v[0], Math.min(v[1], Math.sqrt(42 * Math.max(0.1, 4.6 - al))), v[2]], op.giro ?? 0); return true; } const q = new Vuelco(A, m, v, op); A.c.muneco = q; this.L.push(q); if (this.L.length > 24) { const v = this.L.shift()!; if (v.A.c.muneco === v && !v.e.muerto) v.A.c.muneco = null; } return true;
  }
  /** El grande se va para atrás arrastrando los pies. Lo que se corrió lo recupera caminando. */
  arrastra(m: Monstruo, ux: number, uz: number, d: number, va = 0.2) { const q = m as any; if (q.posada3d && !q.posada3d.mia) return; const a = this.R.find((k) => k.m === m); if (a) { /* sigue desde donde iba */ const po = q.posada3d ?? [0, 0]; a.x0 = po[0]; a.z0 = po[1]; a.dx = ux * d; a.dz = uz * d; a.t = 0; a.va = va; return; } const po: any = [0, 0]; po.mia = true; q.posada3d = po; this.R.push({ m, x: m.x, z: m.y, x0: 0, z0: 0, t: 0, va, dx: ux * d, dz: uz * d }); }
  mueve(dt: number) {
    for (let i = this.L.length - 1; i >= 0; i--) { const v = this.L[i]; if (v.A.c.muneco !== v) { this.L.splice(i, 1); continue; } if (v.k >= 1) { v.A.c.muneco = null; this.L.splice(i, 1); } }
    for (let i = this.R.length - 1; i >= 0; i--) { const a = this.R[i], q = a.m as any, po = q.posada3d; a.t += dt; const an = Math.hypot(a.m.x - a.x, a.m.y - a.z); a.x = a.m.x; a.z = a.m.y; if (!po?.mia) { this.R.splice(i, 1); continue; } if (a.t < a.va + 0.05) { const u = 1 - (1 - Math.min(1, a.t / a.va)) ** 2; po[0] = a.x0 + (a.dx - a.x0) * u; po[1] = a.z0 + (a.dz - a.z0) * u; continue; } const l = Math.hypot(po[0], po[1]), me = a.t > 0.55 ? Math.min(l, (an < 0.5 ? an * 0.8 : 0) + dt * 0.45) : 0; if (l - me < 0.02 || a.m.muerto) { q.posada3d = undefined; this.R.splice(i, 1); continue; } po[0] *= (l - me) / l; po[1] *= (l - me) / l; }
  }
  limpia() { for (const v of this.L) if (v.A.c.muneco === v && !v.e.muerto) v.A.c.muneco = null; for (const a of this.R) if ((a.m as any).posada3d?.mia) (a.m as any).posada3d = undefined; this.L.length = 0; this.R.length = 0; }
}
