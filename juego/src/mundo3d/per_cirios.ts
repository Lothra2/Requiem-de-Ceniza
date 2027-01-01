// Los cuatro cirios del personaje: fuerza, destreza, vitalidad y energía. Su altura es tu número. Lo de abajo es cera tuya, de hueso. Lo que te da el equipo es cera prestada, azul, derramada encima de la tuya. Cada vez que sumas un punto el cirio
// crece ese tanto y le baja un chorro nuevo. Acá está la cera (un torno que se hace de nuevo cuando cambia) y cuánto alto le toca a cada número. La luz, la llama y la sombra son las de la mesa (mesa3d.ts).
import type { Cirio } from './altar3d';
import type { DatosHeroe } from '../juego/heroe';

export const ATR = ['fue', 'des', 'vit', 'ene'] as const; export type Atr = (typeof ATR)[number];
type V3 = [number, number, number];
/** De qué color es la luz de cada uno (contra la de siempre) y cuánto tira a fría su llama: la fuerza es brasa honda, la destreza oro limpio, la vitalidad sangre tibia y la energía arde pálida, como la Marca cuando presta. */
export const TINTE: V3[] = [[1.16, 0.84, 0.58], [1.0, 1.02, 0.86], [1.16, 0.86, 0.80], [0.72, 1.28, 4.50]], FRIO = [0, 0, 0, 0.86];
/** Cuánto del alto le toca a un número: derecho al principio y cada vez más apretado, sin pasarse nunca. Con 20 puntos, un sexto. Con 100, la mitad. Con 300, cuatro quintos. */
export const alto01 = (n: number) => { const v = Math.max(0, n); return Math.min(1, (1.25 * v) / (v + 140)); };
interface Gota { a: number; w: number; /** hasta dónde baja, y hasta dónde bajó */ L: number; l: number; t: number }
const azar = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const gira = (a: number, b: number) => { const e = Math.abs(a - b) % 6.2832; return e > 3.1416 ? 6.2832 - e : e; };

/** Un cirio vivo: lo que se ve va detrás de lo que es, con su resorte. Todo en unidades de la losa. */
export class Vela {
  /** el alto de la cera tuya y el alto entero: lo que se ve, y a dónde va */ y = 0; h = 0; Y = 0; H = 0; private vy = 0; private vh = 0; G: Gota[] = []; private D: Gota[] = []; private caida: { a: number; w: number; L: number }[] = []; private gira0 = 0; private hecha: { k: string; p: number[]; n: number[]; c: number[]; i: number[]; fl: number } | null = null; sucio = true;
  constructor(readonly i: number, readonly r: number, private max: number) { const R = azar(901 + i * 733), nd = 8; this.gira0 = R() * 6; for (let k = 0; k < nd; k++) { const q = R(), L = 0.5 + 5.2 * q * q * q + 0.9 * R(); this.D.push({ a: ((k + R() * 0.75) / nd) * 6.2832 + 0.3, w: 0.15 + R() * 0.17, L, l: L, t: r * (0.09 + R() * 0.15) }); } for (let k = 0; k < 7; k++) { const q = R(); this.caida.push({ a: ((k + R() * 0.8) / 7) * 6.2832, w: 0.17 + 0.16 * R(), L: 0.25 + 2.1 * q * q }); } }
  /** A dónde va: el número tuyo y el entero. */
  pide(mio: number, todo: number, ya = false) { const m = this.max, pie = 0.75, Y = pie + (m - pie) * alto01(Math.min(mio, todo)), H = pie + (m - pie) * alto01(todo); if (Math.abs(Y - this.Y) > 1e-4 || Math.abs(H - this.H) > 1e-4) { this.Y = Y; this.H = H; } if (ya) { this.y = Y; this.h = H; this.vy = this.vh = 0; this.sucio = true; } }
  /** Un punto más: un envión hacia arriba (se pasa un poco y se asienta) y un chorro de cera que baja. */
  empuja(k = 1) { this.vh += 5.5 * k; this.vy += 5.5 * k; if (this.G.length > 7) this.D.push(this.G.shift()!); if (this.D.length > 15) this.D.splice(0, this.D.length - 15); const R = Math.random; /* (del lado que se ve: hacia la cámara) */ this.G.push({ a: 1.5708 + (R() - 0.5) * 2.5, w: 0.19 + 0.12 * R(), L: Math.min(this.H * 0.86, 1.5 + R() * 5.2), l: 0.05, t: this.r * (0.20 + 0.12 * R()) }); }
  /** Falso: está quieto. */
  paso(dt: number): boolean { const d = Math.min(dt, 0.04); let m = false; const re = (x: number, v: number, X: number): [number, number] => { v += ((X - x) * 210 - v * 17) * d; return [x + v * d, v]; }; if (Math.abs(this.H - this.h) > 0.006 || Math.abs(this.vh) > 0.05 || Math.abs(this.Y - this.y) > 0.006 || Math.abs(this.vy) > 0.05) { for (let k = 0; k < 2; k++) { [this.h, this.vh] = re(this.h, this.vh, this.H); [this.y, this.vy] = re(this.y, this.vy, this.Y); } m = true; } else if (this.h !== this.H || this.y !== this.Y) { this.h = this.H; this.y = this.Y; this.vh = this.vy = 0; m = true; } for (const g of this.G) if (g.l < g.L - 0.01) { g.l += Math.max(0.35, (g.L - g.l) * 3.4) * d; if (g.l > g.L) g.l = g.L; m = true; } if (m) this.sucio = true; return m; }
  get quieta() { return this.h === this.H && this.y === this.Y && this.G.every((g) => g.l >= g.L - 0.01); }
  /** La cera, en un torno: treinta gajos y una fila cada dos puntos y medio. Se guarda mientras no cambie. */
  haz(q: Cirio, S: { p: number[]; n: number[]; c: number[]; i: number[] }, base: number) {
    const H = Math.max(0.5, this.h), yb = Math.min(H, this.y), k = `${H.toFixed(3)}|${yb.toFixed(3)}|${this.G.map((g) => g.l.toFixed(2)).join()}`; q.h = H; let m = this.hecha; if (!m || m.k !== k) m = this.hecha = this.torno(k, q.r, H, yb); this.sucio = false; const o = S.p.length / 3; for (let i = 0; i < m.p.length; i += 3) S.p.push(q.x + m.p[i], base + m.p[i + 1], q.z + m.p[i + 2]); for (const v of m.n) S.n.push(v); for (const v of m.c) S.c.push(v); for (const v of m.i) S.i.push(o + v); q.y = base + m.fl;
  }
  private torno(k: string, r: number, H: number, yb: number) {
    const N = 32, prest = H - yb, hay = prest > 0.03, kp = Math.min(1, prest / 1.1), T0 = [...this.D, ...this.G], f1 = this.gira0, f2 = this.gira0 * 1.7 + 2, ys = [0, 0.03, 0.07, 0.13, 0.22], nf = Math.max(10, Math.round((H - 0.22) / 0.19)), F = ys.length + nf + 5, R: number[] = [], Y: number[] = [], C: number[] = [];
    for (let j = 0; j < F; j++) for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832, top = H - r * 0.16 * (0.5 + 0.5 * Math.sin(a * 2 + f1)) - r * 0.10 * (0.5 + 0.5 * Math.sin(a * 3 + f2)); let y: number, rr = r, ti = 0;
      if (j < ys.length + nf) { y = j < ys.length ? ys[j] : 0.22 + ((top - 0.22) * (j - ys.length + 1)) / nf; rr = r * (1 + 0.06 * Math.exp(-y / 3) + 0.022 * Math.sin(a * 3 + y * 0.9 + f2) + 0.014 * Math.sin(y * 2.7 + f1)); const baja = top - y; for (const d of T0) { const e = gira(a, d.a) / d.w; if (e > 2.4) continue; const g = Math.exp(-e * e), l = Math.min(d.l, H * 0.93), den = Math.max(0, Math.min(1, (l - baja) / 0.10 + 0.5)); rr += d.t * g * den * (0.55 + 0.45 * Math.min(1, baja / 0.6)) + d.t * 0.75 * g * Math.exp(-(((baja - l + 0.12) / 0.15) ** 2)); }
        if (hay) { /* la prestada: una capa apenas más gorda que baja en lenguas sobre la tuya */ let L = 0.10; for (const d of this.caida) { const e = gira(a, d.a) / d.w; if (e < 2) L = Math.max(L, Math.min(d.L * kp, yb * 0.72) * Math.exp(-(e ** 4) * 0.9)); } const u = (y - (yb - L)) / 0.10; ti = Math.max(0, Math.min(1, u + 0.5)); rr += r * 0.075 * ti + r * 0.07 * Math.exp(-((u - 0.4) ** 2) * 0.8) * (y < yb + 0.2 ? 1 : 0); }
        rr += r * (0.50 + 0.24 * Math.sin(a * 2 + f1) + 0.20 * Math.sin(a * 5 + f2)) * Math.exp(-y / 0.10) + r * 0.12 * Math.exp(-y / 0.5); }
      else { const c = j - ys.length - nf, K = [0.91, 0.80, 0.60, 0.30, 0][c]; rr = r * K; y = (K > 0.5 ? top : H * 1 - r * 0.24) + [0.015, -0.03, -0.10, -0.03, -0.03][c]; ti = hay ? 1 : 0; }
      R.push(rr); Y.push(y); C.push(Math.exp(-Math.max(0, H - y) / 0.72), ti * 0.4);
    }
    const p: number[] = [], n: number[] = [], id: number[] = [], P = (j: number, i: number): V3 => { const s = j * N + ((i + N) % N), a = (((i + N) % N) / N) * 6.2832; return [Math.cos(a) * R[s], Y[s], Math.sin(a) * R[s]]; };
    for (let j = 0; j < F; j++) for (let i = 0; i < N; i++) { const a = P(j, i), b = P(Math.min(F - 1, j + 1), i), c = P(Math.max(0, j - 1), i), d = P(j, i + 1), e = P(j, i - 1), ux = b[0] - c[0], uy = b[1] - c[1], uz = b[2] - c[2], vx = d[0] - e[0], vy = d[1] - e[1], vz = d[2] - e[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const th = (i / N) * 6.2832, tapa = j >= F - 5; if (!tapa && nx * Math.cos(th) + nz * Math.sin(th) < -0.15) { nx = -nx; ny = -ny; nz = -nz; } if (tapa) { nx *= 0.3; nz *= 0.3; ny = 1; } p.push(...a); n.push(nx, ny, nz); if (j < F - 1) { const s = j * N + i, t = j * N + ((i + 1) % N); id.push(s, s + N, t, t, s + N, t + N); } }
    { const o = p.length / 3, y0 = H - 0.34, y1 = H + 0.20; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; p.push(Math.cos(a) * 0.05 + j * 0.04, j ? y1 : y0, Math.sin(a) * 0.05); n.push(Math.cos(a), 0, Math.sin(a)); C.push(1, 1); } for (let i = 0; i < 6; i++) { const a = o + i, b = o + ((i + 1) % 6); id.push(a, a + 6, b, b, a + 6, b + 6); } return { k, p, n, c: C, i: id, fl: y1 - 0.14 }; }
  }
}
/** Lo que mide cada uno: lo tuyo y lo de ahora (con el equipo, las pasivas y lo que dure). */
export const numerosDe = (d: DatosHeroe, c: Record<Atr, number>) => ATR.map((k) => ({ k, mio: d[k] as number, todo: c[k] as number }));
/** Cuánto alumbra cada uno: el más alto manda siempre, y los otros según lo que les falta para alcanzarlo. */
export const fuerzas = (L: { todo: number }[]) => { const M = Math.max(1, ...L.map((q) => alto01(q.todo))); return L.map((q) => { const u = alto01(q.todo) / M; return 0.13 + 0.87 * Math.pow(u, 2.5); }); };
