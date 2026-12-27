// Los pedazos de Hjaldur (acto 4, la toma `a4_rompe`): cada uno sale del hueso donde estaba, con el golpe de la Brasa por detrás, y cae con su peso: pega con el punto que toca, gira, rebota poco y se
// queda como cae. Los modela herramientas/forja3d/pedazos4.py.
import { Cuerpo, cru, lar, mas, men, por, qeje, qmez, qmul, qrot, sua, uni, type Q, type V } from '../../motor/forja/cuerpo';
import type { ModeloF } from '../../motor/forja/modelo';
import type { Entrada, Salida } from '../../render/jefes3d/tipos';
interface Trozo { b: string; r: number; h: V[]; k?: string; i: number; x: V; q: Q; v: V; w: V; quieto: number; /** el que va por guion: de dónde sale, a dónde llega y cuándo */ g?: { x0: V; q0: Q; x1: V; q1: Q; eje: V; s: number; t: number } }
const mezn = (a: number, b: number, u: number) => a + (b - a) * u;
/** Los que se ven de cerca caen donde se les dice: x, y del mundo, a los cuántos segundos, y cómo quedan (tres grados: giro en el piso, cuánto miran para arriba y cuánto se ladean, o el giro entero x, y, z, w). */
export type Mandado = Record<string, readonly number[]>;
export class Trozos {
  c: Cuerpo; k = 2.05; s: Salida; T: Trozo[]; /** dónde está el trono (x del mundo) */ trono: number | null = null; /** los pasillos del piso donde no se queda nada (del mundo) */ libre: { a: number[]; b: number[]; r: number }[] = []; private suelto = false; private sem = 4177;
  constructor(m: ModeloF) { this.c = new Cuerpo(m.cab); this.T = ((m.cab as any).trozos as { b: string; r: number; h: V[]; k?: string }[]).map((t, i) => ({ ...t, i: i + 1, x: [0, 0, -90] as V, q: [0, 0, 0, 1] as Q, v: [0, 0, 0] as V, w: [0, 0, 0] as V, quieto: 0 })); this.s = { ab: { ld: [0, 0, 1], lc: [0, 0, 0], rd: [0, 0, 1], rc: [0, 0, 0], cielo: [0, 0, 0], piso: [0, 0, 0], recorte: 0, puntos: [], expo: 1 }, familias: [], llamas: [], luces: [], furia: 0, calor: 0, deshace: 0, centro: [0, 0, 1], radio: 3, cima: 3, sitio: {} }; this.esconde(); }
  semillas() { return new Float32Array(0); } reiniciar() { this.suelto = false; this.sem = 4177; this.esconde(); }
  private az() { return (this.sem = (this.sem * 16807) % 2147483647) / 2147483647; }
  private esconde() { for (const t of this.T) { t.x = [0, 0, -90]; this.c.extra[t.i] = [t.q, t.x, 0.0001]; } this.c.extra[0] = [[0, 0, 0, 1], [0, 0, 0]]; }
  /** Se parte: cada pedazo toma el lugar y el giro del hueso donde estaba. `de` es el cuerpo entero, `foco` de dónde empuja y `ade` hacia dónde (los dos en el espacio del cuerpo, metros del modelo). */
  parte(de: Cuerpo, foco: V, ade: V, manda: Mandado) {
    this.suelto = true; const R = () => this.az() - 0.5, k = this.k; for (const t of this.T) {
      const b = de.ix[t.b]!, q = de.q[b]!, x = mas(de.x[b]!, qrot(q, men(this.c.r[t.i]!, de.r[b]!))), o = men(x, foco), l = lar(o) || 0.1, chico = Math.min(1.7, 0.16 / t.r), F = (1.5 + 2.6 * this.az()) * chico ** 0.55 / (0.55 + l * 1.4), g = this.az() ** 1.3 * 4.2 * chico ** 0.35;
      t.x = x; t.q = [...q] as Q; t.quieto = 0; t.v = [(o[0] / l) * F + ade[0] * g + R() * 0.9, (o[1] / l) * F + ade[1] * g + R() * 0.9, (o[2] / l) * F * 0.8 + 0.5 + 1.5 * this.az()]; t.w = [R() * 13 * chico, R() * 13 * chico, R() * 13 * chico];
      if (!t.k && t.r < 0.055 && this.az() < 0.78) { const wx = mezn(-1.7, 1.85, this.az() ** 0.72), wy = 0.10 + (this.az() - 0.5) * (2.2 - wx + 0.35) * 0.98, z = x[2], T = (t.v[2] + Math.sqrt(t.v[2] ** 2 + 12.4 * z)) / 6.2, f = 0.86 / T; t.v[0] = (-wx / k - x[0]) * f; t.v[1] = (wy / k - x[1]) * f; } // (la lluvia de esquirlas: casi todas para acá)
      const m = t.k ? manda[t.k] : undefined; t.g = undefined; if (m) { const G = Math.PI / 180, l7 = Math.hypot(m[3]!, m[4]!, m[5]!, m[6] ?? 0), q1: Q = m.length > 6 ? [m[3]! / l7, m[4]! / l7, m[5]! / l7, m[6]! / l7] : qmul(qeje([0, 0, 1], (m[3]! - 90) * G), qmul(qeje([1, 0, 0], m[4]! * G), qeje([0, 1, 0], m[5]! * G))), z = -Math.min(...t.h.map((h) => qrot(q1, h)[2])); t.g = { x0: [...x] as V, q0: [...q] as Q, x1: [-m[0]! / k, m[1]! / k, z - 0.012], q1, eje: uni([R(), R(), R()]), s: m[2]!, t: 0 }; }
    }
    this.escribe(); // (el lugar de donde salen, para que el barrido del primer cuadro no venga de abajo del piso)
  }
  private escribe() { for (const t of this.T) this.c.extra[t.i] = [t.q, t.x, this.suelto ? 1 : 0.0001]; this.c.armar({ x: [0, 0, 0], q: [0, 0, 0, 1] }); this.c.escribir({ x: [0, 0, 0], k: this.k, espejo: true, g: 0 }); }
  /** El alto del piso ahí: el asiento del trono, o las tablas. */
  private piso(x: V) { if (this.trono === null) return 0; const wx = -x[0] * this.k - this.trono, wy = Math.abs(x[1] * this.k); return wx > -0.72 && wx < 0.62 && wy < 0.96 ? 1.115 / this.k : 0; }
  paso(e: Entrada): Salida {
    const dt = e.dt, tr = this.trono, libre = this.libre, n = Math.max(1, Math.ceil(dt / 0.007)), d = dt / n, k = this.k; if (this.suelto && dt > 0) for (const t of this.T) {
      if (t.g) { // por guion: vuela en arco, pega, da un brinco corto y se arrastra hasta quedar
        const g = t.g, a = (g.t += dt) / g.s, u = Math.min(1, a), po = Math.max(0, g.t - g.s), fr = 1 - Math.exp(-po * 5.5), dx = g.x1[0] - g.x0[0], dy = g.x1[1] - g.x0[1], z0 = g.x0[2], z1 = g.x1[2], vz = (z1 - z0 + 3.1 * g.s * g.s) / g.s, br = po > 0 && po < 0.24 ? 0.045 * Math.sin((po / 0.24) * Math.PI) : 0;
        t.x = [g.x0[0] + dx * (0.86 * u + 0.14 * fr), g.x0[1] + dy * (0.86 * u + 0.14 * fr), u < 1 ? z0 + vz * g.t - 3.1 * g.t * g.t : z1 + br]; const e = sua(0.35, 1, u) * 0.93 + 0.07 * fr; t.q = qmul(qeje(g.eje, (1 - e) * Math.min(1, u * 6) * 5.2), qmez(g.q0, g.q1, e)); continue;
      }
      if (t.quieto > 0.35) continue; for (let s = 0; s < n; s++) {
        t.v[2] -= 6.2 * d; for (let j = 0; j < 3; j++) t.x[j]! += t.v[j]! * d; const l = lar(t.w); if (l > 0.01) t.q = qmul(qeje(t.w, l * d), t.q);
        // el punto más hondo manda
        let ho = 0, P: V | null = null; const z0 = this.piso(t.x); for (const h of t.h) { const p = qrot(t.q, h), z = t.x[2] + p[2] - z0; if (z < ho) { ho = z; P = p; } }
        if (P && ho > -0.30) { t.x[2] -= ho * 0.75; const I = 0.5 * t.r * t.r, vc = mas(t.v, cru(t.w, P)), rn = cru(P, [0, 0, 1]), den = 1 + por(rn, rn) / I; if (vc[2] < 0) { const J = (-(1 + (vc[2] < -0.9 ? 0.22 : 0)) * vc[2]) / den; t.v[2] += J; t.w = mas(t.w, rn, J / I); const h: V = [vc[0], vc[1], 0], lh = lar(h); if (lh > 1e-4) { const ta: V = [h[0] / lh, h[1] / lh, 0], rt = cru(P, ta), dt_ = 1 + por(rt, rt) / I, f = Math.min(lh / dt_, 0.42 * J + 0.02); t.v = mas(t.v, ta, -f); t.w = mas(t.w, rt, -f / I); } } const fr = Math.exp(-d * 3.2); t.w = [t.w[0] * fr, t.w[1] * fr, t.w[2] * fr]; }
        else if (P) { t.x[2] = z0 + 0.3; }
        if (tr !== null && t.x[2] * k < 4.5 && -t.x[0] * k < tr - 0.42 && Math.abs(t.x[1] * k) < 1.1 && t.v[0] > 0) t.v[0] *= -0.25; // (el respaldo)
      }
      if (t.r > 0.03) for (const li of libre) { const dx = li.b[0]! - li.a[0]!, dy = li.b[1]! - li.a[1]!, wx = -t.x[0] * k, wy = t.x[1] * k, u = Math.min(1, Math.max(0, ((wx - li.a[0]!) * dx + (wy - li.a[1]!) * dy) / (dx * dx + dy * dy))), ox = wx - li.a[0]! - dx * u, oy = wy - li.a[1]! - dy * u, l = Math.hypot(ox, oy) || 1e-3, f = li.r + t.r * k * 0.6 - l; if (f > 0 && t.x[2] * k < 1.5) { const q = Math.min(f, dt * 4) / k; t.x[0] -= (ox / l) * q; t.x[1] += (oy / l) * q; } }
      t.quieto = lar(t.v) < 0.05 && lar(t.w) < 0.25 ? t.quieto + dt : 0;
    }
    this.escribe(); return this.s;
  }
}
