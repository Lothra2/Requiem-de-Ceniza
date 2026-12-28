// La Panacea Negra, la definitiva de los tragos de Lavit: lo que se bebió no le cabe adentro y le sale por los pies. Raíces de icor que se abren por el piso y matan la hierba por donde pasan, espinas negras que revientan
// la tierra, y el latido que corre por adentro de todas. Donde hay pared no siguen: lo dice la casa del derrame (Casas en poderes_alquimista3d_b.ts). `__panaceaVieja3d`: la brumita de antes.
import { calidad } from './luz';
import type { Casa, Casas, Trazos } from './poderes_alquimista3d_b';
import { DE, type Solidos } from './solidos';
import type { Estado } from './estado';

const R = Math.random, TAU = Math.PI * 2, rnd = (a: number, b: number) => a + R() * (b - a);
/** Lo que corre la punta, en celdas por segundo. */ export const CORRE = 7;
/** Por dónde va el latido: `a` a cuántas celdas del pie está, `d` la distancia de este pedazo. */
const late = (d: number, a: number) => (a < 0 ? 0 : Math.exp(-Math.pow((d - a) * 2.3, 2)));

interface Rama { p: number[]; /** a cuánto del pie nace */ de: number; an: number; /** hasta dónde ya mató la hierba */ mata: number }
export class Raices {
  private L: Rama[] = []; t = 0; private seca = 0; private S = calidad.movil ? 0.36 : 0.26;
  /** `k`: 1 la de cuando bebe, 0,35 la que echa donde se para. `queda`: los segundos que vive si nadie la suelta. */
  constructor(public x: number, public z: number, private k: number, private queda: number, private alt: (x: number, z: number) => number, private casas: Casas, private casa: Casa, private E: Estado, private sol: Solidos) {
    const n = Math.round((calidad.movil ? 7 : 10) * (k < 1 ? 0.6 : 1)), a0 = R() * TAU; for (let i = 0; i < n; i++) { const a = a0 + ((i + rnd(-0.28, 0.28)) / n) * TAU; this.crece(x + Math.cos(a) * 0.2, z + Math.sin(a) * 0.2, a, rnd(2.3, 3.9) * k, 0.2, rnd(4.4, 6) * (0.5 + 0.5 * k), 0); }
  }
  private crece(X: number, Z: number, a: number, largo: number, de: number, an: number, hijo: number) {
    const p = [X, this.alt(X, Z) + 0.05, Z], S = this.S; let d = 0, gi = rnd(-0.2, 0.2);
    while (d < largo) {
      gi = gi * 0.6 + rnd(-0.32, 0.32); a += gi; const nx = X + Math.cos(a) * S, nz = Z + Math.sin(a) * S; if (this.casas.hasta(this.casa, nx, nz) > 5 || Math.abs(this.alt(nx, nz) - this.alt(X, Z)) > 0.6) break; X = nx; Z = nz; d += S; p.push(X, this.alt(X, Z) + 0.05, Z);
      if (hijo < 2 && d > S * 1.5 && R() < (hijo ? 0.13 : 0.3)) this.crece(X, Z, a + (R() < 0.5 ? -1 : 1) * rnd(0.55, 1.05), (largo - d) * rnd(0.4, 0.7), de + d, an * 0.62, hijo + 1);
    }
    if (p.length >= 6) this.L.push({ p, de, an, mata: 0 });
  }
  /** Que se seque ya. */ suelta() { this.queda = Math.min(this.queda, this.t); }
  /** La corona de espinas: rompen la tierra alrededor de él, inclinadas hacia afuera (las del lado de la cámara, más bajas: no lo tapan). */
  corona(n: number) { for (let i = 0; i < n; i++) { const a = ((i + rnd(-0.3, 0.3)) / n) * TAU, d = rnd(0.95, 1.55), x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d; if (this.casas.hasta(this.casa, x, z) > 3) continue; const cerca = Math.max(0, Math.cos(a) + Math.sin(a)) / 1.414; this.espina(x, z, a, rnd(1.1, 2.1) * (1 - 0.5 * cerca), rnd(0.4, 0.8), d / CORRE); } }
  private espina(x: number, z: number, a: number, h: number, inc: number, espera: number) { this.sol.cristal(x, this.alt(x, z), z, h * rnd(0.1, 0.14) + 0.03, h, Math.max(0.6, this.queda - this.t) + rnd(-0.5, 0.4), { ix: Math.cos(a) * inc + rnd(-0.15, 0.15), iz: Math.sin(a) * inc + rnd(-0.15, 0.15), espera, nace: 0.09, cl: DE.icor }); }
  /** Un cuadro. `a` y `b`: los dos golpes del latido, en celdas desde el pie. Devuelve si sigue. */
  lleva(dt: number, tz: Trazos, a: number, b: number): boolean {
    this.t += dt; if (this.t > this.queda) this.seca += dt / 1.4; if (this.seca >= 1) return false; const S = this.S, va = this.t * CORRE, vida = 1 - this.seca * this.seca;
    for (const q of this.L) {
      const n = q.p.length / 3, hasta = Math.min(n - 1, (va - q.de) / S), P = q.p; if (hasta <= 0) continue; const quieta = Math.max(0, va - q.de - (n - 1) * S);
      while (q.mata < hasta) { const o = q.mata * 3, i = q.mata++; this.E.marchita(P[o], P[o + 2], q.an * 0.05 + rnd(0.18, 0.34), 1); if (this.k === 1 && i > 2 && R() < (calidad.movil ? 0.1 : 0.12)) this.espina(P[o], P[o + 2], Math.atan2(P[o + 2] - this.z, P[o] - this.x), rnd(0.3, 0.7), rnd(0.4, 0.9), 0); }
      for (let i = 0; i < hasta; i++) {
        const o = i * 3, f = Math.min(1, hasta - i), D = q.de + i * S, w = q.an * (1 - 0.7 * (i / (n - 1))) * vida, w1 = q.an * (1 - 0.7 * ((i + f) / (n - 1))) * vida, x0 = P[o], y0 = P[o + 1], z0 = P[o + 2], x1 = x0 + (P[o + 3] - x0) * f, y1 = y0 + (P[o + 4] - y0) * f, z1 = z0 + (P[o + 5] - z0) * f; tz.pon(x0, y0, z0, x1, y1, z1, w, w1, 0.006, 0.01, 0.005, -1);
        const g = Math.min(1, late(D, a) + 0.7 * late(D, b) + Math.exp(-(hasta - i) * S * 1.5 - quieta * 0.7)) * vida; if (g > 0.08) tz.pon(x0, y0 + 0.02, z0, x1, y1 + 0.02, z1, w * 0.42, w1 * 0.42, 0.3 * g, 2.1 * g, 0.16 * g, Math.min(1, 0.35 + g));
      }
    }
    return true;
  }
}
