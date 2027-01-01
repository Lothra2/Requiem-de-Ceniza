// El cantero con las mañas de la gente de Yhuantl: hojas, sogas, amarras y la talla. Va aparte, con lo justo, porque de él heredan la Selva, el Muelle y la Ciudad Hundida: cuando vivía en selva_obras.ts se cerraba un círculo y, según qué archivo cargara primero, la tierra no armaba (circulos.py los caza).
import { Cantero, CL, nor, type V3 } from './moldes3d';
import { mz } from './selva_forma';

export const TAU = Math.PI * 2, S2 = Math.SQRT1_2;
/** De qué color es cada cosa de ellos (128: la pintura tal cual). Madera mojada, soga de fibra, hueso, cal, jade y barro. */
export const TI = { madera: [122, 104, 84], vieja: [92, 82, 70], oscura: [62, 52, 43], corteza: [150, 132, 108], palo: [134, 112, 86], soga: [148, 126, 88], sogaV: [92, 80, 60], hueso: [206, 192, 160], cal: [216, 206, 180], jade: [66, 108, 94], cuero: [136, 124, 106], palma: [138, 124, 84], palmaV: [104, 106, 62], piedra: [112, 116, 106], barro: [112, 74, 54], negro: [20, 17, 15], sangre: [92, 20, 16], hierro: [66, 66, 70] } as Record<string, V3>;
/** El cantero con las mañas de ellos: hojas, sogas, amarras y la talla. */
export class Tallista extends Cantero {
  /** Una hoja: dos mitades dobladas por el nervio. `cae`: cuánto se vence la punta. */
  hoja(p: V3, v: V3, l: number, w: number, ti: V3, cae = 0.25, pasa = 120) { const [cl, t0, as, pa] = [this.cl, this.ti, this.asp, this.pasa], d = nor(v), s = nor([d[2], 0, -d[0]]); this.cl = 10; this.ti = ti; this.asp = 110; this.pasa = pasa; this.corre = [0, 0]; const q = (t: number, k: number): V3 => [p[0] + d[0] * l * t + s[0] * w * k, p[1] + d[1] * l * t - cae * l * t * t + (k ? w * 0.22 : 0), p[2] + d[2] * l * t + s[2] * w * k]; for (const e of [1, -1]) { this.cara([q(0, 0), q(0.5, e * 0.5), q(1, 0), q(0.5, 0)], [s[0] * -e * 0.4, 1, s[2] * -e * 0.4], [0.7, 1, 1, 0.85], [[0, 0], [e, 0.5], [0, 1], [0, 0.5]]); } this.cl = cl; this.ti = t0; this.asp = as; this.pasa = pa; return this; }
  /** Una soga que cuelga entre dos puntos. */ soga(p: V3, q: V3, cae: number, r = 0.05, n = 6, ti: V3 = TI.soga) { this.usa(CL.paja, ti); return this.tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mz(p[0], q[0], t), mz(p[1], q[1], t) - cae * 4 * t * (1 - t), mz(p[2], q[2], t)] as V3; }), r, 4); }
  /** Vueltas de soga alrededor de un palo que sube. */ amarra(c: V3, r: number, n = 3, ti: V3 = TI.soga) { this.usa(CL.paja, ti); for (let i = 0; i < n; i++) this.torno(c[0], c[1] + i * 0.11, c[2], [[r, 0], [r + 0.05, 0.05], [r, 0.1]], 8); return this; }
  /** Un pedazo de la talla de ellos sobre una cara derecha: `f` el friso (0 agua, 1 dientes, 2 ojos, 3 manos, 4 trenza, 5 raíces, 6 y 7 la piel de piedra), `z` puntos por celda. */
  friso(x0: number, y0: number, x1: number, y1: number, d: number, f: number, ti: V3, z = 20, u0 = 0) { this.usa(CL.teja, ti); this.corre = [0, 0]; const v = f * 64, al = (y1 - y0) * z; this.cara([[x0, y0, d], [x1, y0, d], [x1, y1, d], [x0, y1, d]], [0, 0, 1], 1, [[u0, v + al], [u0 + (x1 - x0) * z, v + al], [u0 + (x1 - x0) * z, v], [u0, v]]); return this; }
}
