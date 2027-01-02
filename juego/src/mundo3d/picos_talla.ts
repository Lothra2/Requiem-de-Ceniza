// Con qué está hecha la montaña de los jarls: la pizarra que se parte en láminas, todas caídas para el mismo lado como las hojas de un libro tirado, la nieve que se junta arriba y al reparo, el hielo viejo de las grietas y el colmillo que cuelga.
// Todo se escribe en celdas de pantalla [a la derecha, hacia arriba, hacia acá] (`monte()`), que es como están las medidas de picos_forma.ts. El grano fino lo pone la tarjeta (picos_glsl.ts) con estos mismos ejes: si cambia `S`, cambia `PZ`.
import { calidad } from './luz';
import { marco, nor, type V3 } from './moldes3d';
import { C, Obrero, por, ru } from './fortin_talla';
import { cel, CX, CY, lim, mz, S2, ss } from './picos_forma';

export const TAU = Math.PI * 2;
/** El clivaje (mira a la izquierda y arriba: agarra el sol), el largo de la lámina (viene hacia acá) y para dónde sube. */
export const S: V3 = [-0.8, 0.48, 0.36], L: V3 = [0.41, 0, 0.912], U: V3 = [0.438, 0.877, -0.197];
const SH = Math.hypot(S[0], S[2]); /** hacia dónde se apilan, a nivel */ export const AP: [number, number] = [S[0] / SH, S[2] / SH];
/** La nieve del piso, con su mismo blanco (nieve_glsl.ts): lo que se pone encima no se recorta. */
export const NEVE: V3 = [186, 199, 216];

export class Picador extends Obrero {
  monte() { this.F = marco(CX, 0, CY, S2, S2); return this; }
  roca(v = 1) { return this.de(C.roca, por([128, 128, 128], v), 200); }
  /** Un punto de una lámina: desde `o`, tanto a lo largo, tanto para arriba, tanto hacia afuera. */
  static de(o: V3, t: number, u: number, w: number): V3 { return [o[0] + L[0] * t + U[0] * u + S[0] * w, o[1] + L[1] * t + U[1] * u + S[1] * w, o[2] + L[2] * t + U[2] * u + S[2] * w]; }
  /** Un pedazo de lámina: la cara que agarra el sol, el canto roto que mira para acá y el lomo donde se queda la nieve, con los filos matados (un filo vivo es de juguete). De `t0` a `t1` a lo largo, de `u0` a `u1` para arriba, `e` de grueso hacia atrás. `se`: cuánto más alto es el lomo del lado de acá. `af`: cuánto se afina arriba. `pela`: cuántas hojas se le están despegando de la cara. */
  losa(o: V3, t0: number, t1: number, u0: number, u1: number, e: number, q: { se?: number; af?: number; v?: number; pie?: number; som?: boolean; pela?: number } = {}) {
    const D = Picador.de, R = this.R, se = q.se ?? 0, af = q.af ?? 0, c = this.mo ? 0 : Math.min(0.13, e * 0.3, (u1 - u0) * 0.2), pi = q.pie ?? 0.62, v = q.v ?? 1, H = u1 - u0, um = mz(u0, u1, 0.34 + R() * 0.3), tm = t1 - af * (0.25 + R() * 0.35), t2 = Math.max(t0 + 0.06, t1 - af), ua = u1, ub = u1 + se, k = pi + (1 - pi) * 0.6, som = this.sombra && q.som !== false, nT: V3 = nor([L[0] + S[0] * 0.05, 0.05 + af / H, L[2]]), nU = nor([U[0] - L[0] * se * 0.5, U[1], U[2] - L[2] * se * 0.3]); this.roca(v); this.corre = [0, 0];
    /* la cara, en dos paños: arriba se quiebra un poco para adentro */ const w1 = -Math.min(0.2, e * 0.25) * R(); this.cara([D(o, t0, u0, 0), D(o, t1 - c, u0, 0), D(o, tm - c, um, 0), D(o, t0, um, 0)], S, [pi, pi, k, k], undefined, som); this.cara([D(o, t0, um, 0), D(o, tm - c, um, 0), D(o, t2 - c, ub - c, w1), D(o, t0, ua - c, w1)], nor([S[0] + U[0] * 0.12, S[1] + 0.1, S[2]]), [k, k, 1, 1], undefined, som);
    this.sin(() => { /* el canto de acá */ this.cara([D(o, t1, u0, -c), D(o, t1, u0, -e), D(o, tm, um, -e), D(o, tm, um, -c)], nT, [pi * 0.8, pi * 0.7, k * 0.9, k]); this.cara([D(o, tm, um, -c), D(o, tm, um, -e), D(o, t2, ub - c, -e), D(o, t2, ub - c, w1 - c)], nT, [k, k * 0.9, 1, 1]); /* el lomo */ this.cara([D(o, t0, ua, w1 - c), D(o, t2 - c, ub, w1 - c), D(o, t2 - c, ub, -e), D(o, t0, ua, -e)], nU);
      if (!c) return; const nb = nor([S[0] + nT[0], S[1], S[2] + nT[2]]), nv = nor([S[0] + nU[0], S[1] + nU[1], S[2] + nU[2]]); this.cara([D(o, t1 - c, u0, 0), D(o, t1, u0, -c), D(o, tm, um, -c), D(o, tm - c, um, 0)], nb, [pi, pi, k, k]); this.cara([D(o, tm - c, um, 0), D(o, tm, um, -c), D(o, t2, ub - c, w1 - c), D(o, t2 - c, ub - c, w1)], nb, [k, k, 1, 1]); this.cara([D(o, t0, ua - c, w1), D(o, t2 - c, ub - c, w1), D(o, t2 - c, ub, w1 - c), D(o, t0, ua, w1 - c)], nv); this.cara([D(o, t2 - c, ub - c, w1), D(o, t2, ub - c, w1 - c), D(o, t2 - c, ub, w1 - c)], nor([S[0] + nU[0] + nT[0], S[1] + nU[1], S[2] + nU[2] + nT[2]])); });
    /* las hojas que se despegan: delgadas, con el borde de abajo mordido */ const n = this.mo ? 0 : q.pela ?? (H > 1.6 ? (R() < 0.6 ? 1 : 2) : 0); for (let i = 0; i < n; i++) { const ta = mz(t0, t1, R() * 0.5), tb = Math.min(t1 - c * 0.6 - af * 0.3, ta + (t1 - t0) * (0.3 + R() * 0.5)), ua2 = mz(u0, u1, 0.12 + R() * 0.45), ub2 = Math.min(u1 - 0.1, ua2 + H * (0.25 + R() * 0.4)), g = 0.05 + R() * 0.1, mu = (R() - 0.5) * 0.5 * (ub2 - ua2); if (tb - ta < 0.25) continue; this.roca(v * (0.92 + R() * 0.2)); this.sin(() => { const A = D(o, ta, ua2 + mu, g), B = D(o, tb, ua2 - mu * 0.4, g), Cc = D(o, tb - 0.1, ub2, g), E = D(o, ta + 0.08, ub2 + mu * 0.5, g), A1 = D(o, ta - 0.03, ua2 + mu - 0.05, 0), B1 = D(o, tb + 0.05, ua2 - mu * 0.4 - 0.05, 0), C1 = D(o, tb - 0.05, ub2 + 0.06, 0), E1 = D(o, ta + 0.05, ub2 + mu * 0.5 + 0.06, 0); this.cara([A, B, Cc, E], S); this.cara([E, Cc, C1, E1], nU); this.cara([B, B1, C1, Cc], nT); this.cara([A1, B1, B, A], [-U[0], -U[1], -U[2]], 0.5); }); }
    return this;
  }
  /** Un colmillo de hielo: gordo arriba, con su panza, que se ve por dentro. */
  colmillo(p: V3, l: number, r: number) { const R = this.R, n = this.mo ? 3 : 5, d = (R() - 0.5) * 0.1 * l; this.de(C.color, por([150, 190, 210], 0.9 + R() * 0.2), 24, { pasa: 215, brilla: 3 }); return this.sin(() => this.tubo(this.mo ? [[p[0], p[1] + 0.1, p[2]], [p[0] + d, p[1] - l, p[2]]] : [[p[0], p[1] + 0.12, p[2]], [p[0] + d * 0.2, p[1] - l * 0.22, p[2] + r * 0.2], [p[0] + d * 0.6, p[1] - l * 0.6, p[2] + r * 0.1], [p[0] + d, p[1] - l, p[2]]], this.mo ? [r, 0.008] : [r * 1.15, r * 0.82, r * 0.44, 0.008], n)); }
  /** Una hilera de colmillos por una línea: en manojos, nunca parejos. */
  colmillos(A: V3, B: V3, n: number, l: number) { const R = this.R, s = R() * 90, N = this.mo ? Math.ceil(n * 0.55) : n; for (let i = 0; i < N; i++) { const t = (i + R()) / N, g = ru(t * n * 0.45 + s, 3); if (g < 0.36) continue; const e = l * (g - 0.2) * (0.5 + R() * 1.1); this.colmillo([mz(A[0], B[0], t), mz(A[1], B[1], t), mz(A[2], B[2], t) + (R() - 0.5) * 0.14], e, 0.05 + e * 0.055); } return this; }
  /** Un manto de nieve sobre la montaña: `f` da su altura y cuánto queda (menos de 0, nada) en cada punto de la pantalla. Del mismo blanco que el piso, con el borde comido. */
  nevero(a0: number, a1: number, b0: number, b1: number, f: (a: number, b: number) => [number, number], paso = 0.6) {
    const p = paso * (this.mo ? 1.6 : 1), nu = Math.max(2, Math.ceil((a1 - a0) / p)), nv = Math.max(2, Math.ceil((b1 - b0) / p)), ea = (a1 - a0) / nu / 2, eb = (b1 - b0) / nv / 2; this.de(C.color, NEVE, 226, { pasa: 100 }); return this.sin(() => this.lona(nu, nv, (u, v) => { const a = mz(a0, a1, u), b = mz(b1, b0, v), [y, q] = f(a, b); return { p: [a, y + Math.min(0, q) * 0.5, b], c: por(NEVE, 0.94 + 0.12 * ru(a * 0.9, b * 0.9)) }; }, { som: 0, hacia: [0, 1, 0.1], falta: (u, v) => { const a = mz(a0, a1, u), b = mz(b1, b0, v); return Math.max(f(a - ea, b - eb)[1], f(a + ea, b + eb)[1], f(a - ea, b + eb)[1], f(a + ea, b - eb)[1]) <= 0; } }));
  }
  /** La nieve que se monta contra algo a lo largo de una línea: `P(u)` el pie de la pared y hacia dónde sale, `al` cuánto sube. */
  ventisca(n: number, P: (u: number) => { p: V3; d: [number, number]; al: number; sale: number }, sem = 1) { const k = Math.max(2, Math.ceil(n * (this.mo ? 0.6 : 1))); this.de(C.color, NEVE, 226, { pasa: 100 }); return this.sin(() => this.lona(k, this.mo ? 3 : 4, (u, v) => { const q = P(u), g = lim(0, 1.2, 0.3 + ru(u * n * 0.4 + sem, sem) * 1.1) * Math.min(1, Math.min(u, 1 - u) * n * 0.6), y = q.al * g * (1 - v) ** 1.6, e = q.sale * v * (0.6 + 0.5 * g); return { p: [q.p[0] + q.d[0] * e, q.p[1] + y - 0.03 - 0.05 * v, q.p[2] + q.d[1] * e], c: por(NEVE, 0.95 + 0.1 * ru(u * n * 0.7, v * 3 + sem)) }; }, { som: 0, hacia: [0, 1, 0.4] })); }
}
/** Alguien trabajando parado en (a, b) de esta montaña, con x hacia la derecha de la pantalla y z hacia acá, girado `g` (el `en` del Fortín mide desde otro centro). */
export const en = <K extends Picador>(k: K, a: number, b: number, y: number, g = 0): K => { const [x, z] = cel(a, b), c = Math.cos(g), s = Math.sin(g); k.en(marco(x, y, z, (c - s) * S2, (c + s) * S2)); return k; };
/** Ruido de una sola medida, de -1 a 1. */ export const on = (x: number, s = 0) => ru(x, s) * 2 - 1;
export { ss };
export const MO = () => calidad.movil;
