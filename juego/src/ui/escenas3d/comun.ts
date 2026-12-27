// Lo que comparten las tomas 3D: curvas de cámara, golpes de luz y el encapuchado que hace de héroe.
import { acc } from '../../nucleo/accesible';
import { Cuerpo, Resorte, cl, mez, qang, qeje, qmul, sua, type V } from '../../motor/forja/cuerpo';
import { Andar } from '../../motor/forja/andar';
import type { ModeloF } from '../../motor/forja/modelo';
import type { Camara } from '../../motor/forja/escena';
import type { Entrada, Salida } from '../../render/jefes3d/tipos';
export { cl, mez, sua };
export const conDestellos = (k: number) => k * (acc.destellos ?? 1);
/** Un golpe que nace en `t0` y se apaga (k: qué tan rápido). */
export const golpe = (t: number, t0: number, k: number) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
/** Un valor por claves [segundo, valor], con entrada y salida suaves. */
export function cla(L: [number, number][], t: number): number { if (t <= L[0]![0]) return L[0]![1]; for (let i = 1; i < L.length; i++) if (t < L[i]![0]) { const a = L[i - 1]!, b = L[i]!; return mez(a[1], b[1], sua(a[0], b[0], t)); } return L[L.length - 1]![1]; }
type ClaveCam = { t: number; ojo: number[]; mira: number[]; fov?: number; foco?: number; abre?: number; rolo?: number; /** corte seco: no mezcla con la anterior */ corte?: boolean };
/** La cámara por claves, con la mano que la lleva (respira y tiembla apenas) y las sacudidas. */
export function camara(L: ClaveCam[], t: number, o: { mano?: number; sacude?: number } = {}): Camara {
  let a = L[0]!, b = L[0]!, u = 0; for (let i = 1; i < L.length; i++) { const q = L[i]!; if (t >= q.t) { a = b = q; u = 0; continue; } a = L[i - 1]!; b = q.corte ? a : q; u = q.corte ? 0 : sua(a.t, q.t, t); break; }
  const m = (x: number[], y: number[]) => x.map((v, i) => mez(v, y[i]!, u)), n = (f: keyof ClaveCam, d: number) => mez((a[f] as number) ?? d, (b[f] as number) ?? (a[f] as number) ?? d, u), k = (o.mano ?? 1) * 0.012, s = (o.sacude ?? 0) * (acc.temblor ?? 1), ojo = m(a.ojo, b.ojo), mira = m(a.mira, b.mira), l = Math.hypot(mira[0]! - ojo[0]!, mira[1]! - ojo[1]!, mira[2]! - ojo[2]!);
  const r = (f: number, p: number) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.17 + p * 1.7) * 0.4, q = (p: number) => Math.sin(t * 61 + p) * 0.6 + Math.sin(t * 87 + p * 2.3) * 0.4; ojo[0]! += r(0.9, 0) * k * 2; ojo[1]! += r(0.8, 2) * k * 2; ojo[2]! += r(1.1, 4) * k; mira[0]! += (r(0.7, 1) * k + q(0) * s * 0.02) * l * 0.35; mira[1]! += (r(0.75, 3) * k + q(2) * s * 0.02) * l * 0.35; mira[2]! += (r(0.95, 5) * k + q(4) * s * 0.03) * l * 0.35;
  return { ojo, mira, fov: n('fov', 34), foco: n('foco', l), abre: n('abre', 0.006), rolo: n('rolo', 0) + r(0.5, 7) * 0.25 * (o.mano ?? 1) + q(6) * s * 0.5 };
}
/** El encapuchado: respira, el manto pesa y el viento se lo mueve. Camina si `x`, `y` cambian (los pies no patinan). */
export class Encapuchado {
  c: Cuerpo; k = 1.03; s: Salida; viento: V = [0, 0, 0]; /** encima de algo que se mueve (una barca): cuánto se corrió. Los pies siguen plantados en eso. */ monta: V = [0, 0, 0]; /** cuánto se agacha (0 a 1), la cabeza (grados: baja, gira) y cuánto respira */ pose = { baja: 0, cab: [0, 0] as [number, number], respira: 1, torso: 0 }; private an: Andar; private gi: number | null = null; private ca = new Resorte();
  constructor(m: ModeloF) { this.c = new Cuerpo(m.cab); const p = this.c.r[this.c.ix.pie_i!]!; this.an = new Andar([[p[0], p[1], p[2]], [-p[0], p[1], p[2]]], { paso: 0.60, alto: 0.10 }); const t = this.c.tela('manto'); t.firme = 0.8; t.peso = 1; t.aire = 0.9; const h = this.c.tela('capucha'); h.firme = 1.8; h.aire = 0.5; this.s = { ab: { ld: [0, 0, 1], lc: [0, 0, 0], rd: [0, 0, 1], rc: [0, 0, 0], cielo: [0, 0, 0], piso: [0, 0, 0], recorte: 0, puntos: [], expo: 1 }, familias: [], llamas: [], luces: [], furia: 0, calor: 0, deshace: 0, centro: [0, 0, 1], radio: 1.3, cima: 1.9, sitio: {} }; }
  semillas() { return new Float32Array(0); } reiniciar() { this.c.primero = true; this.gi = null; this.an.reiniciar(); }
  paso(e: Entrada): Salida {
    const c = this.c, t = e.t, k = this.k, p = this.pose, g = Math.atan2(-Math.cos((e.g * Math.PI) / 180), -Math.sin((e.g * Math.PI) / 180)); if (this.gi === null) this.gi = g; else { let d = g - this.gi; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.gi += d * (1 - Math.exp(-e.dt * 5)); } const x: V = [-e.x / k, e.y / k, e.alto / k]; this.an.mover(e.dt, x, this.gi); const A = this.an, re = Math.sin(t * 1.7) * p.respira, baja = 0.02 + p.baja * 0.42 + A.abre * A.abre * 0.22;
    const L = c.loc, ix = c.ix, v = Math.hypot(A.vel[0], A.vel[1]), ba = Math.min(1, v); L[ix.lomo!] = qang(3 * ba + p.torso * 0.5 + p.baja * 16, -A.carga * 2.4, 0); L[ix.pecho!] = qang(2 * ba + p.torso * 0.5 + p.baja * 14 - re * 0.9, A.carga * 1.6, A.carga * 3 * ba); const ca = this.ca.paso([p.cab[0], p.cab[1], 0], e.dt, 1.3, 0.8); L[ix.cuello!] = qang(ca[0] * 0.4, 0, ca[1] * 0.4); L[ix.cabeza!] = qang(ca[0] * 0.6 + re * 0.5, Math.sin(t * 0.6) * 1.2, ca[1] * 0.6 + Math.sin(t * 0.43) * 1.6);
    c.armar({ x: [x[0], x[1], x[2] - baja], q: qeje([0, 0, 1], this.gi) }); c.x[ix.pelvis!]![2] -= 0; for (const [i, l] of (['i', 'd'] as const).entries()) { const q = A.pies[i]; if (!q) continue; c.miembro(ix['cadera_' + l]!, ix['rodilla_' + l]!, ix['pie_' + l]!, [q.x[0], q.x[1], x[2] + q.x[2]], [Math.sin(this.gi), -Math.cos(this.gi), 0], qmul(qeje([0, 0, 1], q.g), qang(q.c * 57.3, 0, 0))); }
    c.viento = [-this.viento[0], this.viento[1], this.viento[2]]; c.suelo = x[2] + 0.02; c.mover(e.dt, t, { viento: 1, rigor: 1 }); c.escribir({ x: this.monta, k, espejo: true, g: 0 }); this.s.centro = [e.x + this.monta[0], e.y + this.monta[1], e.alto + 1 + this.monta[2]]; return this.s;
  }
}
