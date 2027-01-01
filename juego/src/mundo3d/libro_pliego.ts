// La hoja que se da vuelta (libro3d.ts): dos cantos de pergamino, el de arriba y el de abajo, hechos de tramos que no se estiran, cosidos al lomo, con peso, con aire que los frena y tiesos lo justo. El dedo tira de un punto de la hoja y lo demás lo
// sigue: se dobla, se atrasa, cae y se asienta. Se puede soltar o agarrar de nuevo a mitad de camino, y volver. Todo en puntos del panel: x desde el lomo (positivo a la derecha), z hacia el que lee. No toca la tarjeta ni el azar: se prueba sola.
export const NT = 16; const N1 = NT + 1, H = 1 / 240;
const cl = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), su = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
/** Cuánto se hunde la hoja quieta hacia la costura: `g` lo ancho de la caída, `p` lo honda. */
export const hunde = (x: number, g: number, p: number) => { const u = 1 - Math.abs(x) / g; return u > 0 ? -p * u * u : 0; };
/** La hoja quieta, del lomo al canto, en tramos iguales de papel. `u`: qué parte de la página (0 a 1) cae en cada punta de tramo. */
export interface Quieta { PW: number; g: number; p: number; L: number; x: Float32Array; z: Float32Array; u: Float32Array }
export function quieta(PW: number, g: number, p: number): Quieta {
  const M = 800, A = new Float64Array(M + 1); let px = 0, pz = hunde(0, g, p); for (let i = 1; i <= M; i++) { const x = (i / M) * PW, z = hunde(x, g, p); A[i] = A[i - 1] + Math.hypot(x - px, z - pz); px = x; pz = z; }
  const x = new Float32Array(N1), z = new Float32Array(N1), u = new Float32Array(N1); let k = 0; for (let i = 0; i <= NT; i++) { const s = (A[M] * i) / NT; while (k < M - 1 && A[k + 1] < s) k++; const f = A[k + 1] > A[k] ? (s - A[k]) / (A[k + 1] - A[k]) : 0; x[i] = ((k + cl(f)) / M) * PW; z[i] = hunde(x[i], g, p); u[i] = x[i] / PW; } return { PW, g, p, L: A[M] / NT, x, z, u };
}
export interface Dedo { /** qué punta de tramo agarra */ k: number; /** dónde la quiere, desde el lomo */ x: number; /** a qué altura de la hoja (0 arriba, 1 abajo) */ v: number }
/** Lo que pasó en este cuadro y hace ruido. */
export type Suceso = 'suelta' | 'cae' | 'asienta';
export class Pliego {
  x = [new Float32Array(N1), new Float32Array(N1)]; z = [new Float32Array(N1), new Float32Array(N1)]; private vx = [new Float32Array(N1), new Float32Array(N1)]; private vz = [new Float32Array(N1), new Float32Array(N1)]; private px = new Float32Array(N1); private pz = new Float32Array(N1);
  /** para dónde va: -1 a la izquierda (ya leída), 1 a la derecha */ lado: 1 | -1; dedo: Dedo | null = null; fin = false; /** cuánto hace que nadie la guía */ libre = 0; private guia: { t: number; T: number; a0: number; a1: number; v: number } | null = null; private sobra = 0; private asi: { t: number; x: Float32Array[]; z: Float32Array[] } | null = null; private sono = false; private peso: number; sucesos: Suceso[] = []; /** lo rápido que va el canto, en anchos de hoja por segundo */ brio = 0;
  /** `de`: de qué lado está apoyada ahora. */
  constructor(readonly Q: Quieta, readonly PH: number, readonly id: number, de: 1 | -1) { this.lado = de === 1 ? -1 : 1; this.peso = 11.2 * Q.PW; for (let c = 0; c < 2; c++) for (let i = 0; i <= NT; i++) { this.x[c][i] = Q.x[i] * de; this.z[c][i] = Q.z[i]; } }
  get canto() { return (this.x[0][NT] + this.x[1][NT]) / 2; } get alto() { return (this.z[0][NT] + this.z[1][NT]) / 2; }
  /** Por dónde va: 0 apoyada a la derecha, 1 apoyada a la izquierda. */
  get va() { return Math.atan2(Math.max(0.001, this.alto), this.canto) / Math.PI; }
  agarra(d: Dedo) { this.dedo = d; this.guia = null; this.asi = null; this.libre = 0; this.sono = false; }
  /** La mano la lleva sola hasta pasar lo más alto y la deja caer. `v`: de qué esquina la toma. `prisa`: 1 lo normal. */
  lleva(lado: 1 | -1, v = 0.72, prisa = 1) { this.lado = lado; this.dedo = null; this.asi = null; this.libre = 0; this.sono = false; const a0 = Math.atan2(Math.max(0, this.alto), this.canto), a1 = lado < 0 ? Math.PI * 0.76 : Math.PI * 0.24, q = Math.abs(a1 - a0) / Math.PI; if ((lado < 0 && a0 > a1) || (lado > 0 && a0 < a1)) { this.guia = null; return; } this.guia = { t: 0, T: (0.10 + 0.24 * q) / prisa, a0, a1, v }; }
  /** La suelta el dedo con esa velocidad (anchos por segundo): sigue o vuelve. */
  suelta(v: number): 1 | -1 { const d = this.dedo; this.dedo = null; const s = d ? (d.x + v * this.Q.PW * 0.16) / this.Q.x[d.k] : this.canto / this.Q.PW, antes = this.lado; const lado: 1 | -1 = antes < 0 ? (s < 0.36 ? -1 : 1) : s > -0.36 ? 1 : -1; this.sucesos.push('suelta'); this.lleva(lado, d?.v ?? 0.6, 1.12); return lado; }
  /** Avanza `dt` segundos, en pasitos siempre iguales (a 20 o a 120 cuadros por segundo cae lo mismo). */
  paso(dt: number) {
    const x0 = this.canto, z0 = this.alto; if (this.asi) { const a = this.asi, Q = this.Q, s = this.lado; a.t += dt; const e = su(a.t / 0.10); for (let c = 0; c < 2; c++) for (let i = 0; i <= NT; i++) { this.x[c][i] = a.x[c][i] + (Q.x[i] * s - a.x[c][i]) * e; this.z[c][i] = a.z[c][i] + (Q.z[i] - a.z[c][i]) * e; } this.brio = 0; if (a.t >= 0.10) this.fin = true; return; }
    this.sobra = Math.min(this.sobra + dt, 0.11); while (this.sobra >= H) { this.sobra -= H; this.un(); } this.brio = Math.hypot(this.canto - x0, this.alto - z0) / this.Q.PW / Math.max(dt, 1e-3);
    if (this.dedo || this.guia) return; this.libre += dt; let m = 0; const Q = this.Q, s = this.lado; for (let c = 0; c < 2; c++) for (let i = 2; i <= NT; i++) m = Math.max(m, Math.abs(this.z[c][i] - Q.z[i]), Math.abs(this.x[c][i] - Q.x[i] * s) * 0.5);
    if (!this.sono && this.alto < Q.PW * 0.06) { this.sono = true; this.sucesos.push('cae'); } if (m < Q.PW * 0.014 || this.libre > 0.62) { this.asi = { t: 0, x: this.x.map((a) => a.slice()), z: this.z.map((a) => a.slice()) }; this.sucesos.push('asienta'); }
  }
  private un() {
    const { Q, px, pz } = this, L = Q.L, g = this.peso, W = Q.PW, gu = this.guia, d = this.dedo; if (gu) { gu.t += H; if (gu.t >= gu.T) this.guia = null; }
    for (let c = 0; c < 2; c++) {
      const X = this.x[c], Z = this.z[c], vx = this.vx[c], vz = this.vz[c]; let k = -1, tx = 0, tz = 0, kf = 0;
      if (d) { /* el dedo manda en su esquina; la otra lo sigue un poco atrás */ const cerca = c ? d.v : 1 - d.v, R = Q.x[d.k] * 0.965; k = d.k; const q = Math.sqrt(Math.max(0, 1 - (d.x / R) ** 2)), at = (1 - cerca) * 0.15 * W * q * -this.lado; tx = cl(d.x + at, -R, R); tz = Math.sqrt(Math.max(0, R * R - tx * tx)) * (0.66 + 0.16 * cerca) + 1; kf = 0.10 + 0.45 * cerca; }
      else if (gu) { const cerca = c ? gu.v : 1 - gu.v, t = cl((gu.t - (1 - cerca) * 0.030) / gu.T), e = t * t * (3 - 2 * t) * 0.55 + t * 0.45, a = gu.a0 + (gu.a1 - gu.a0) * e, R = W * (0.955 - 0.05 * Math.sin(a)); k = NT; tx = R * Math.cos(a); tz = R * Math.sin(a) * 0.90; kf = 0.20 + 0.25 * cerca; }
      px[0] = 0; pz[0] = Q.z[0]; for (let i = 1; i <= NT; i++) { const j = Math.min(NT, i + 1); let nx = -(Z[j] - Z[i - 1]), nz = X[j] - X[i - 1]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; vz[i] -= g * H; /* el aire empuja de plano, no de canto */ const vn = vx[i] * nx + vz[i] * nz, q = 1 - Math.exp(-H * (3.0 + Math.abs(vn) / W * 2.6)); vx[i] -= vn * nx * q; vz[i] -= vn * nz * q; const r = 1 - 0.9 * H; vx[i] *= r; vz[i] *= r; px[i] = X[i] + vx[i] * H; pz[i] = Z[i] + vz[i] * H; }
      for (let it = 0; it < 12; it++) {
        for (let i = 1; i < NT; i++) { /* tiesa: cada punta busca quedar entre sus vecinas */ const ex = (px[i - 1] + px[i + 1]) / 2 - px[i], ez = (pz[i - 1] + pz[i + 1]) / 2 - pz[i], kb = i < 3 ? 0.05 : 0.17; px[i] += ex * kb; pz[i] += ez * kb; if (i > 1) { px[i - 1] -= ex * kb * 0.5; pz[i - 1] -= ez * kb * 0.5; } px[i + 1] -= ex * kb * 0.5; pz[i + 1] -= ez * kb * 0.5; }
        if (k > 0) { px[k] += (tx - px[k]) * kf; pz[k] += (tz - pz[k]) * kf; }
        for (let i = 0; i < NT; i++) { const dx = px[i + 1] - px[i], dz = pz[i + 1] - pz[i], l = Math.hypot(dx, dz) || 1, e = (l - L) / l; if (!i) { px[1] -= dx * e; pz[1] -= dz * e; } else { px[i] += dx * e * 0.5; pz[i] += dz * e * 0.5; px[i + 1] -= dx * e * 0.5; pz[i + 1] -= dz * e * 0.5; } }
        for (let i = 1; i <= NT; i++) { const s = hunde(px[i], Q.g, Q.p); if (pz[i] < s) pz[i] = s; }
      }
      for (let i = 1; i <= NT; i++) { vx[i] = (px[i] - X[i]) / H; vz[i] = (pz[i] - Z[i]) / H; if (pz[i] <= hunde(px[i], Q.g, Q.p) + 0.05) { vx[i] *= 0.82; if (vz[i] < 0) vz[i] = 0; } const v = Math.hypot(vx[i], vz[i]), to = W * 16; if (v > to) { vx[i] *= to / v; vz[i] *= to / v; } X[i] = px[i]; Z[i] = pz[i]; }
    }
    /* los dos cantos son la misma hoja: ninguno se va muy lejos del otro */ const li = this.PH * 0.24; for (let i = 1; i <= NT; i++) { const dx = this.x[1][i] - this.x[0][i], dz = this.z[1][i] - this.z[0][i], l = Math.hypot(dx, dz); if (l < 1e-3) continue; const e = 0.035 + (l > li ? 0.5 * (1 - li / l) : 0); for (const [A, D] of [[this.x, dx], [this.z, dz]] as const) { A[0][i] += D * e; A[1][i] -= D * e; } const ax = (this.vx[1][i] - this.vx[0][i]) * 0.05, az = (this.vz[1][i] - this.vz[0][i]) * 0.05; this.vx[0][i] += ax; this.vx[1][i] -= ax; this.vz[0][i] += az; this.vz[1][i] -= az; }
  }
}
/** La hoja en una malla fina (`NU` columnas por `NV` filas): lugar, hacia dónde mira y qué parte de la página es. */
export const NU = 40, NV = 6;
export function malla(p: Pliego, P: Float32Array, N: Float32Array, U: Float32Array, cx: number, y0: number, k0 = 0) {
  const Q = p.Q, X = [cx, cx], co = (A: Float32Array, t: number) => { const i = Math.min(NT - 1, Math.floor(t)), f = t - i, a = i ? A[i - 1] : 2 * A[0] - A[1], b = A[i], c = A[i + 1], d = i < NT - 1 ? A[i + 2] : 2 * A[NT] - A[NT - 1]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }, x = [new Float32Array(NU + 1), new Float32Array(NU + 1)], z = [new Float32Array(NU + 1), new Float32Array(NU + 1)]; void X;
  for (let c = 0; c < 2; c++) for (let i = 0; i <= NU; i++) { const t = (i / NU) * NT; x[c][i] = co(p.x[c], t); z[c][i] = co(p.z[c], t); }
  let k = k0; for (let j = 0; j <= NV; j++) { const v = j / NV, tx = x[1], bx = x[0]; for (let i = 0; i <= NU; i++, k++) { const a = Math.max(0, i - 1), b = Math.min(NU, i + 1), sx = (bx[b] - bx[a]) * (1 - v) + (tx[b] - tx[a]) * v, sz = (z[0][b] - z[0][a]) * (1 - v) + (z[1][b] - z[1][a]) * v, wx = tx[i] - bx[i], wy = p.PH, wz = z[1][i] - z[0][i], nx = 0 * wz - sz * wy, ny = sz * wx - sx * wz, nz = sx * wy, l = Math.hypot(nx, ny, nz) || 1; P[k * 3] = cx + bx[i] * (1 - v) + tx[i] * v; P[k * 3 + 1] = y0 + v * p.PH; P[k * 3 + 2] = z[0][i] * (1 - v) + z[1][i] * v; N[k * 3] = nx / l; N[k * 3 + 1] = ny / l; N[k * 3 + 2] = nz / l; U[k * 2] = co(Q.u, (i / NU) * NT); U[k * 2 + 1] = v; } }
  return k;
}
