// El cielo que se rompe como un vidrio (la toma `cielo` de la película del acto 6). Todo se calcula punto por punto en un lienzo chico
// (un punto cada 2 del dibujo) y sale en rampas con trama de Bayer, como el resto del arte: nada de líneas de vector ni degradés.
//
//  - la bóveda: nubes de tormenta en perspectiva de techo (grandes arriba, apretadas hacia el horizonte), con la barriga oscura y el
//    canto de plata del lado de la luna, que se encienden por dentro con cada rayo;
//  - el vidrio: la bóveda está partida en pedazos de verdad (celdas rectas alrededor del golpe, alargadas hacia afuera, en la misma
//    perspectiva). Cada pedazo que ya se soltó del de al lado refleja su trozo de cielo corrido y con otra luz: por eso se lee vidrio
//    y no una telaraña dibujada encima. La luz de atrás se cuela por las rajas antes de reventar;
//  - lo de atrás: un túnel de nubes de oro que se hunde hacia la luz, el halo partido y la escalera de losas de mármol en caracol,
//    armada en 3D de verdad (cajas con su cara de arriba, sus cantos y su barriga), que se enciende de a un escalón;
//  - los pedazos que caen: cada uno con su trozo de cielo, girando sobre sí mismo, con el canto encendido por la luz de atrás y el
//    destello cuando se pone de cara, y el polvo de vidrio que los sigue;
//  - los haces que bajan del hueco hasta el mar.
//
// Sin DOM en el cálculo: el lab lo pinta con node (`juego/herramientas/t4610_cielo_lab.mts`). `__cieloViejo` vuelve al de antes.

const NOCHE = ['#020308', '#04060d', '#070b15', '#0b111f', '#10192b', '#172338', '#203047', '#2c3f58', '#3b516b', '#4e667f', '#667f95', '#849aac', '#a7b9c6', '#cddae2', '#f0f6f8'];
const ORO = ['#0c0406', '#190809', '#2a0e0a', '#40180b', '#5a250d', '#773610', '#964b14', '#b5651b', '#d08328', '#e5a33d', '#f3c05c', '#fbd884', '#ffebb2', '#fff7dc', '#ffffff'];
const MARMOL = ['#0e0708', '#1c0f0e', '#2e1a14', '#45291c', '#5f3c26', '#7d5434', '#9c7147', '#b98f60', '#d2ad7e', '#e7caa0', '#f6e4c4', '#fff6e4', '#ffffff'];
const rgb = (l: string[]) => { const o = new Uint8Array(l.length * 3); l.forEach((h, i) => { const n = parseInt(h.slice(1), 16); o[i * 3] = n >> 16; o[i * 3 + 1] = (n >> 8) & 255; o[i * 3 + 2] = n & 255; }); return o; };
const rN = rgb(NOCHE), rO = rgb(ORO), rM = rgb(MARMOL), nN = NOCHE.length - 1, nO = ORO.length - 1, nM = MARMOL.length - 1;
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16));
const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), mez = (a: number, b: number, t: number) => a + (b - a) * t, paso = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const dado = (s: number) => { let q = (s * 2654435761) >>> 0; return () => { q = (q + 0x6d2b79f5) >>> 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** Ruido de valor en mosaico (N x N, potencia de dos), y su suma en octavas. */
const NT = 256;
function mosaico(sem: number, oct: number, base: number): Float32Array {
  const r = dado(sem), o = new Float32Array(NT * NT); let amp = 1, tot = 0;
  for (let k = 0, f = base; k < oct && f <= NT / 2; k++, f *= 2) {
    const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r();
    const e = f / NT;
    for (let y = 0; y < NT; y++) { const fy = y * e, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % f) * f, b = ((y0 + 1) % f) * f; for (let x = 0; x < NT; x++) { const fx = x * e, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % f; o[y * NT + x] += amp * ((g[a + x0] * (1 - sx) + g[a + x1] * sx) * (1 - sy) + (g[b + x0] * (1 - sx) + g[b + x1] * sx) * sy); } }
    tot += amp; amp *= 0.5;
  }
  for (let i = 0; i < o.length; i++) o[i] /= tot; return o;
}
/** Bulto de coliflor en mosaico: bolas pegadas (la celda más cercana, redonda), en tres tamaños. Es lo que hace nube a la nube. */
function coliflor(sem: number, base: number): Float32Array {
  const r = dado(sem), o = new Float32Array(NT * NT); let amp = 1, tot = 0;
  for (let k = 0, f = base; k < 3; k++, f *= 2) {
    const px = new Float32Array(f * f), py = new Float32Array(f * f); for (let i = 0; i < f * f; i++) { px[i] = r(); py[i] = r(); }
    const e = f / NT;
    for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) {
      const fx = x * e, fy = y * e, x0 = Math.floor(fx), y0 = Math.floor(fy); let d = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = (x0 + i + f) % f, cy = (y0 + j + f) % f, q = cy * f + cx, dx = x0 + i + px[q] - fx, dy = y0 + j + py[q] - fy, dd = dx * dx + dy * dy; if (dd < d) d = dd; }
      o[y * NT + x] += amp * Math.sqrt(Math.max(0, 1 - d * 1.15));
    }
    tot += amp; amp *= 0.48;
  }
  for (let i = 0; i < o.length; i++) o[i] /= tot; return o;
}
const lee = (t: Float32Array, u: number, v: number) => { const x = Math.floor(u), y = Math.floor(v), fx = u - x, fy = v - y, a = (y & 255) << 8, b = ((y + 1) & 255) << 8, x0 = x & 255, x1 = (x + 1) & 255; return (t[a + x0] * (1 - fx) + t[a + x1] * fx) * (1 - fy) + (t[b + x0] * (1 - fx) + t[b + x1] * fx) * fy; };

interface Pedazo { x: number; y: number; r: number; ang: number; t0: number; cae: boolean; ox: number; oy: number; luz: number; gx: number; gy: number; x0: number; y0: number; x1: number; y1: number; vx: number; vy: number; w1: number; w2: number; f0: number; eje: number; mide: number; fin: number; mx: number; my: number }
const MX = 40, MY = 30;

export class CieloRoto {
  readonly W: number; readonly H: number; readonly HT: number;
  /** Lo que se ve, de W x HT: el cielo en las filas de arriba (hasta H, con su transparencia hacia abajo) y, por delante de todo lo demás, los pedazos que caen y los escalones que se asoman. */
  readonly px: Uint8ClampedArray; private p32: Uint32Array;
  /** Los haces, sobre toda la pantalla (alto HT): solo luz, para sumar. */
  readonly haz: Uint8ClampedArray[] = [];
  private cx: number; private cy: number; private luzX: number; private luzY: number; private k: number;
  private cielo!: Float32Array; private grueso!: Float32Array; private SW: number; private SH: number;
  private celda!: Uint16Array; private borde!: Float32Array; private tRaja!: Float32Array; private rad!: Float32Array;
  private ped: Pedazo[] = [];
  private lr!: Float32Array; private an!: Float32Array; private rl!: Float32Array;
  private escV!: Float32Array; private escT!: Float32Array; private escD!: Float32Array;
  private n1 = mosaico(7, 5, 4); private n2 = coliflor(11, 6); private n3 = mosaico(23, 4, 16);
  private polvo: { x: number; y: number; vx: number; vy: number; t0: number; f: number; oro: boolean }[] = [];
  /** Segundos (de la toma) en que revienta. */
  static readonly REVIENTA = 3.2;

  constructor(W: number, H: number, HT: number) {
    this.W = W; this.H = H; this.HT = HT; this.k = W / 569; this.cx = Math.round(W * 0.53); this.cy = Math.round(H * 0.56); this.luzX = this.cx + 10 * this.k; this.luzY = this.cy - 34 * this.k;
    this.px = new Uint8ClampedArray(W * HT * 4); this.p32 = new Uint32Array(this.px.buffer); this.SW = W + MX * 2; this.SH = H + MY * 2;
    this.armarCielo(); this.armarVidrio(); this.armarOro(); this.armarEscalera(); this.armarHaces();
  }
  /** El plano de la bóveda: el punto de pantalla a coordenadas del techo (u a lo ancho, v hacia el horizonte), en puntos del golpe. */
  private plano(x: number, y: number): [number, number, number] { const yh = this.H * 1.32, D = yh - this.cy, s = Math.max(0.12, (yh - y) / D); return [(x - this.cx) / s, (1 / s - 1) * (D / 0.62), s]; }

  private armarCielo() {
    const { SW, SH, k } = this, h = new Float32Array(SW * SH), L = (this.cielo = new Float32Array(SW * SH)), G = (this.grueso = new Float32Array(SW * SH)), e = 0.5 / k;
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const [u, v, s] = this.plano(x - MX, y - MY), U = u * e, V = v * e * 0.95, w = lee(this.n1, U * 0.5 + 31, V * 0.5 + 7) - 0.5, w2 = lee(this.n1, U * 0.5 + 131, V * 0.5 + 77) - 0.5;
      const m = lee(this.n1, U * 0.3 + w * 40, V * 0.36 + w2 * 40), c = lee(this.n2, U * 0.86 + w * 34, V * 1.0 + w2 * 34), f = lee(this.n2, U * 2.3 + 90 + w * 40, V * 2.6 + 40), g = lee(this.n2, U * 5.6 + 20, V * 6 + 140);
      // (bancos grandes con sus bultos de coliflor: lo fino se pierde hacia el horizonte)
      h[y * SW + x] = (m - 0.36) * 1.9 + (c * 0.8 + f * 0.42 * Math.min(1, s) + g * 0.16 * Math.min(1, s * 0.8)) * paso(0.3, 0.56, m) * 0.9;
    }
    // la luna, tapada, arriba a la izquierda: la claridad pasa por lo fino y enciende los cantos que la miran
    const lx = MX + this.W * 0.24, ly = MY - this.H * 0.06;
    for (let y = 2; y < SH - 2; y++) for (let x = 2; x < SW - 2; x++) {
      const i = y * SW + x, dx = h[i + 1] - h[i - 1], dy = h[i + SW] - h[i - SW], DX = h[i + 2] - h[i - 2], DY = h[i + 2 * SW] - h[i - 2 * SW], g = sat(h[i]), rx = lx - x, ry = ly - y, d = Math.hypot(rx, ry) + 1, cerca = Math.exp(-d / (230 * k));
      // (cada bulto tiene su lado de luna y su lado de sombra; el canto fino, el filo de plata)
      const cara = (-(DX * rx + DY * ry) / d) * 2.6, fino = (-(dx * rx + dy * ry) / d) * 7, luz = sat(0.5 + cara * 0.5), abierto = 1 - paso(0.05, 0.4, h[i]);
      G[i] = g; L[i] = 0.05 + 0.3 * luz * (0.55 + 0.75 * cerca) + sat(fino - 0.25) * (0.16 + 0.42 * cerca) * (1 - g * 0.4) + abierto * (0.05 + 0.5 * cerca) - paso(0.55, 1.1, h[i]) * 0.05;
    }
    for (let y = 0; y < SH; y++) { L[y * SW] = L[y * SW + 1] = L[y * SW + 2]; L[y * SW + SW - 1] = L[y * SW + SW - 2] = L[y * SW + SW - 3]; }
    for (let x = 0; x < SW; x++) { L[x] = L[SW + x] = L[2 * SW + x]; L[(SH - 1) * SW + x] = L[(SH - 2) * SW + x] = L[(SH - 3) * SW + x]; }
  }

  private armarVidrio() {
    const { W, H, k } = this, r = dado(41), C = (this.celda = new Uint16Array(W * H)), B = (this.borde = new Float32Array(W * H)), T = (this.tRaja = new Float32Array(W * H)), RR = (this.rad = new Float32Array(W * H));
    // como se rompe un vidrio golpeado en un punto: radios que corren de largo desde el golpe (se quiebran apenas y se bifurcan lejos) y,
    // entre radio y radio, tramos rectos que no coinciden con los del gajo de al lado: pedazos largos, en trapecio y en astilla
    const NR = 17, AN = [8, 21, 39, 62, 92, 128, 172, 228, 300, 396, 520, 690, 920], QU = [0, 26, 58, 104, 170, 262, 400, 640, 1200];
    const ra = Array.from({ length: NR }, (_, i) => { let a = ((i + (r() - 0.5) * 0.62) / NR) * Math.PI * 2; return QU.map((_q, j) => (j ? (a += (r() - 0.5) * (j < 3 ? 0.12 : 0.07)) : a)); });
    const enQ = (l: number[], R: number) => { let j = 0; while (j < QU.length - 2 && R > QU[j + 1]) j++; const t = sat((R - QU[j]) / (QU[j + 1] - QU[j])); return l[j] + (l[j + 1] - l[j]) * t; };
    // el radio de cada tramo en sus dos puntas (de su gajo solo), los que faltan (pedazos más largos) y la bifurcación
    const tramo = ra.map(() => AN.map((q) => (r() < 0.2 && q > 21 ? null : [q * (1 + (r() - 0.5) * 0.34), q * (1 + (r() - 0.5) * 0.34)]))), biRa = ra.map((_, i) => (r() < 0.55 ? 62 : 128) * (0.8 + r() * 0.5) + (i % 3 ? 0 : 30)), biEn = ra.map(() => 0.36 + r() * 0.28), diag = new Map<number, number>();
    const ids = new Map<number, number>(), sx: number[] = [], sy: number[] = [], nn: number[] = [], sr: number[] = [], x0: number[] = [], y0: number[] = [], x1: number[] = [], y1: number[] = [];
    const TAU = Math.PI * 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const [u, v, s] = this.plano(x, y), R = Math.hypot(u, v) / k; let an = Math.atan2(v, u); const i = y * W + x;
      // el gajo
      let g = -1, a0 = 0, a1 = 0;
      for (let q = 0; q < NR; q++) { const p = enQ(ra[q], R), n = q === NR - 1 ? enQ(ra[0], R) + TAU : enQ(ra[q + 1], R); let z = an; while (z < p) z += TAU; while (z >= p + TAU) z -= TAU; if (z < n) { g = q; a0 = p; a1 = n; an = z; break; } }
      if (g < 0) { g = 0; a0 = an - 0.1; a1 = an + 0.1; }
      const U = (a: number, q: number): [number, number] => [Math.cos(a) * q, Math.sin(a) * q], pu = u / k, pv = v / k;
      let dR = Math.min((an - a0) * R, (a1 - an) * R), sub = 0; const am = a0 + (a1 - a0) * biEn[g];
      if (R > biRa[g]) { const dm = Math.abs(an - am) * R; if (dm < dR) dR = dm; sub = an > am ? 1 : 0; }
      // el tramo: de qué lado de cada recta cae
      let an2 = 0, dA = 1e9;
      for (let q = 0; q < AN.length; q++) {
        const tr = tramo[g][q]; if (!tr) continue; const A = U(enQ(ra[g], tr[0]), tr[0]), Z = U(g === NR - 1 ? enQ(ra[0], tr[1]) + TAU : enQ(ra[g + 1], tr[1]), tr[1]), ex = Z[0] - A[0], ey = Z[1] - A[1], L = Math.hypot(ex, ey) || 1, c = ((pu - A[0]) * ey - (pv - A[1]) * ex) / L;
        const corr = sub && q > 4 ? (biEn[g] - 0.5) * AN[q] * 0.3 : 0, cc = c - corr; if (cc > 0) an2 = q + 1; if (Math.abs(cc) < dA) dA = Math.abs(cc);
      }
      // la astilla: algunos pedazos grandes se parten en diagonal
      let cl = g * 64 + an2 * 2 + sub, d = Math.min(dR, dA), rad = dR < dA; const dg = diag.get(cl) ?? (diag.set(cl, r() < 0.34 && an2 > 1 ? (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.6) : 0), diag.get(cl)!);
      if (dg) { const med = an2 ? (AN[an2 - 1] + (AN[an2] ?? AN[an2 - 1] * 1.3)) / 2 : 5, c0 = U((a0 + a1) / 2, med), an3 = (a0 + a1) / 2 + dg, c = (pu - c0[0]) * Math.sin(an3) - (pv - c0[1]) * Math.cos(an3); if (Math.abs(c) < d) { d = Math.abs(c); rad = false; } if (c > 0) cl += 4096; }
      let n = ids.get(cl); if (n === undefined) { n = ids.size; ids.set(cl, n); sx.push(0); sy.push(0); nn.push(0); sr.push(0); x0.push(1e9); y0.push(1e9); x1.push(-1e9); y1.push(-1e9); }
      C[i] = n; B[i] = d * s * k; RR[i] = R * k;
      T[i] = (R < 39 ? 0.55 + R * 0.004 : R < 128 ? 1.55 + (R - 39) * 0.003 : 2.35 + (R - 128) * 0.0011) + (rad ? 0 : 0.26);
      sx[n] += x; sy[n] += y; nn[n]++; sr[n] += R; if (x < x0[n]) x0[n] = x; if (x > x1[n]) x1[n] = x; if (y < y0[n]) y0[n] = y; if (y > y1[n]) y1[n] = y;
    }
    for (let i = 0; i < nn.length; i++) {
      const n = Math.max(1, nn[i]), px = sx[i] / n, py = sy[i] / n, kr = sr[i] / n, ang = Math.atan2(py - this.cy, px - this.cx), g = 26 / Math.max(14, Math.sqrt(n));
      const cae = nn[i] > 3 && (kr < 100 || (kr < 140 && r() < 0.7) || (kr < 185 && r() < 0.2)), f = 1 - Math.min(1, kr / 170);
      this.ped.push({ x: px, y: py, r: kr, ang, cae, t0: CieloRoto.REVIENTA + (kr < 40 ? r() * 0.06 : kr < 100 ? 0.05 + r() * 0.5 : 0.6 + r() * 2.6), ox: (r() - 0.5) * 30, oy: (r() - 0.5) * 22, luz: (r() - 0.5) * 0.2, gx: (r() - 0.5) * 0.012 * g, gy: (r() - 0.5) * 0.016 * g, x0: x0[i], y0: y0[i], x1: x1[i], y1: y1[i], vx: Math.cos(ang) * (18 + 60 * f) * (0.7 + r() * 0.6), vy: Math.sin(ang) * (12 + 34 * f) - 16 * f - r() * 8, w1: (r() - 0.5) * 3.4, w2: 2.0 + r() * 3.4, f0: r() * 0.5, eje: r() * 3.14, mide: Math.sqrt(n), fin: 0, mx: 0, my: 0 });
      // dónde y cuándo toca el agua (los de atrás, más arriba en la pantalla)
      const q = this.ped[this.ped.length - 1]; q.my = this.HT * (0.68 + 0.3 * r()); { const vy = q.vy * k, g2 = 59 * k, c = q.my - q.y; q.fin = (-vy + Math.sqrt(Math.max(0, vy * vy + 4 * g2 * c))) / (2 * g2); q.mx = q.x + q.vx * k * q.fin; }
    }
    for (let i = 0; i < 260; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 120 * k, t0 = CieloRoto.REVIENTA + r() * r() * 3.4; this.polvo.push({ x: this.cx + Math.cos(a) * q, y: this.cy + Math.sin(a) * q * 0.62, vx: Math.cos(a) * (8 + r() * 40), vy: Math.sin(a) * 16 - 10 - r() * 26, t0, f: r() * 6.28, oro: r() < 0.6 }); }
  }

  private armarOro() {
    const { W, H, k } = this; this.lr = new Float32Array(W * H); this.an = new Float32Array(W * H); this.rl = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x - this.luzX, dy = (y - this.luzY) * 1.35, d = Math.hypot(dx, dy) / k, i = y * W + x; this.rl[i] = d; this.lr[i] = Math.log(d + 6); this.an[i] = Math.atan2(dy, dx); }
  }

  /** La escalera, en 3D: losas en caracol alrededor de un eje, vistas desde abajo, que suben hacia la luz. Y el halo partido de arriba. */
  private armarEscalera() {
    const { W, HT: H, k } = this, V = (this.escV = new Float32Array(W * H).fill(-1)), T = (this.escT = new Float32Array(W * H)), D = (this.escD = new Float32Array(W * H)), Z = new Float32Array(W * H).fill(1e9), r = dado(77);
    // la cámara abajo, mirando hacia arriba y adelante; la escalera baja en ese desde la luz (allá lejos, en el punto de fuga) hasta
    // colgar sobre el mar: de cerca se le ve la huella, de lejos el canto y la barriga
    const pit = 0.55, cp = Math.cos(pit), sp = Math.sin(pit), F = 178 * k;
    const LUZ = [0, 106, 66], cam = (X: number, Y: number, z: number): [number, number, number] => { const zc = Y * cp + z * sp, yc = z * cp - Y * sp; return [X, yc, zc]; };
    const [, ly, lz] = cam(LUZ[0], LUZ[1], LUZ[2]), oy = this.luzY + (F * ly) / lz;
    const pr = (X: number, Y: number, z: number): [number, number, number] => { const [a, b, c] = cam(X, Y, z), q = Math.max(0.6, c); return [this.luzX + (F * a) / q, oy - (F * b) / q, q]; };
    const cuad = (p: number[][], valor: (u: number, v: number) => number, t: number) => {
      const s = p.map((q) => pr(q[0], q[1], q[2]));
      let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9; for (const q of s) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
      ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); bx = Math.min(W - 1, Math.ceil(bx)); by = Math.min(H - 1, Math.ceil(by));
      const tri = (A: number[], B: number[], C: number[], ua: number[], ub: number[], uc: number[]) => {
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-4) return;
        for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
          const X = x + 0.5, Y = y + 0.5, wa = ((B[1] - C[1]) * (X - C[0]) + (C[0] - B[0]) * (Y - C[1])) / den, wb = ((C[1] - A[1]) * (X - C[0]) + (A[0] - C[0]) * (Y - C[1])) / den, wc = 1 - wa - wb;
          if (wa < -0.001 || wb < -0.001 || wc < -0.001) continue;
          const iz = wa / A[2] + wb / B[2] + wc / C[2], z = 1 / iz, i = y * W + x; if (z >= Z[i]) continue;
          const u = ((wa * ua[0]) / A[2] + (wb * ub[0]) / B[2] + (wc * uc[0]) / C[2]) * z, v = ((wa * ua[1]) / A[2] + (wb * ub[1]) / B[2] + (wc * uc[1]) / C[2]) * z;
          Z[i] = z; V[i] = valor(u, v); T[i] = t; D[i] = z;
        }
      };
      tri(s[0], s[1], s[2], [0, 0], [1, 0], [1, 1]); tri(s[0], s[2], s[3], [0, 0], [1, 1], [0, 1]);
    };
    const N = 52, via = (u: number): [number, number, number] => [19 * Math.sin(u * 5.3 + 0.35) * (1 - u) ** 0.85, 37 + 64 * u, -1.5 + 63 * u];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), [X, Y, z] = via(u), [xa, ya] = via(u - 0.01), [xb, yb] = via(u + 0.01), l = Math.hypot(xb - xa, yb - ya) || 1, w = 6.4 - 2.6 * u, f = 0.86, al = 0.42, t = CieloRoto.REVIENTA + 0.55 + (1 - u) * 2.7 + r() * 0.1;
      const tx = (xb - xa) / l, ty = (yb - ya) / l, nx = ty, ny = -tx, sem = r() * 90, rota = i > 2 && r() < 0.2 ? 0.6 + r() * 0.2 : 1;
      const P = (o: number, d: number, h: number) => [X + nx * o * w + tx * d * f, Y + ny * o * w + ty * d * f, z + h * al];
      const veta = (p: number, q: number) => (lee(this.n3, p * 40 + sem * 7, q * 26 + sem * 3) - 0.5) * 0.34, bajo = 1 - paso(0, 0.9, u);
      // (la luz viene de arriba: la huella clara con su filete de oro, los cantos a media luz, la barriga honda con el rebote de abajo)
      const cara = (p: number, q: number) => (p < 0.05 || p > 0.95 || q < 0.12 || q > 0.88 ? 1.7 : 0.66 + veta(p, q) + 0.1 * Math.sin(p * 9 + sem) * 0.5);
      const o1 = rota < 1 ? -1 + 2 * rota : 1;
      cuad([P(-1, -1, 1), P(o1, -1, 1), P(o1, 1, 1), P(-1, 1, 1)], cara, t);
      cuad([P(-1, -1, -1), P(o1, -1, -1), P(o1, 1, -1), P(-1, 1, -1)], (p, q) => (p < 0.04 || p > 0.96 || q < 0.1 || q > 0.9 ? 0.62 : 0.17 + veta(p, q) * 0.6 + 0.06 * bajo), t);
      const canto = (b: number) => (p: number, q: number) => (q > 0.72 ? 1.25 : b + veta(p, q) * 0.7);
      cuad([P(-1, -1, -1), P(o1, -1, -1), P(o1, -1, 1), P(-1, -1, 1)], canto(0.34), t); cuad([P(-1, 1, -1), P(o1, 1, -1), P(o1, 1, 1), P(-1, 1, 1)], canto(0.42), t);
      cuad([P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1)], canto(0.5), t); cuad([P(o1, -1, -1), P(o1, 1, -1), P(o1, 1, 1), P(o1, -1, 1)], canto(0.27), t);
    }
    // el halo partido: un aro grueso alrededor de la luz, inclinado, con la raja en zigzag y las púas del resplandor
    for (let q = 0; q < 2600; q++) {
      const a = (q / 2600) * Math.PI * 2, raja = Math.abs(((a - 0.95 + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (raja < 0.1 + 0.05 * Math.sin(q * 0.7)) continue;
      for (let g = 0; g < 10; g++) { const rr = 24 + g * 0.42, X = LUZ[0] + Math.cos(a) * rr, Y = LUZ[1] - 2 - Math.sin(a) * rr * 0.8, z = LUZ[2] - 2 + Math.sin(a) * rr * 0.42, [x, y, d] = pr(X, Y, z), i = Math.round(y) * W + Math.round(x); if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1 || d > Z[i]) continue; Z[i] = d; V[i] = g < 2 ? 0.3 : g > 7 ? 0.12 : g === 4 || g === 5 ? 1 : 0.8; T[i] = CieloRoto.REVIENTA + 0.35; D[i] = -1; }
    }
  }

  /** Los haces que bajan del hueco hasta el mar, en dos texturas que se funden: abanico de rayos anchos y finos con aire adentro. */
  private armarHaces() {
    const { W, HT, k } = this;
    for (let q = 0; q < 2; q++) {
      const o = new Uint8ClampedArray(W * HT * 4), p = new Uint32Array(o.buffer), sx = this.luzX, sy = this.luzY - 60 * k;
      for (let y = 0; y < HT; y++) for (let x = 0; x < W; x++) {
        const dx = x - sx, dy = y - sy; if (dy < 8) continue;
        const a = dx / dy, d = Math.hypot(dx, dy) / k, ab = Math.exp(-((a * 0.8) ** 4)), b = lee(this.n1, a * 170 + 40 + q * 61, 12 + q * 30), f = lee(this.n1, a * 620 + 11 + q * 97, 90 + d * 0.02), aire = 0.7 + 0.7 * (lee(this.n1, x / k * 0.5 + q * 50, y / k * 0.32 - q * 20) - 0.4);
        const v = ab * (paso(0.42, 0.7, b) * 0.95 + paso(0.5, 0.8, f) * 0.5) * aire * paso(70, 135, d) * (1 - paso(230, 400, d)), i = y * W + x, n = Math.floor(v * 7 + BAYER[(y & 3) * 4 + (x & 3)] * 0.96);
        if (n > 0) { const c = Math.min(6, n) * 15; p[i] = (255 << 24) | (Math.round(c * 0.42) << 16) | (Math.round(c * 0.76) << 8) | Math.round(c); }
      }
      this.haz.push(o);
    }
  }

  /** Pinta el cielo en el segundo `t` de la toma. `rayo` (0 a 1): cuánto lo enciende por dentro un relámpago, en `rx` (0 a 1 a lo ancho). */
  pinta(t: number, rayo = 0, rx = 0.45) {
    const { W, H, SW, k, celda: C, borde: B, tRaja: T, cielo: L, grueso: G, ped: P, p32, rad: RR, lr, an, rl, escV, escT, escD } = this, REV = CieloRoto.REVIENTA;
    const n = P.length, act = new Float32Array(n), cayo = new Uint8Array(n), ox = new Int16Array(n), oy = new Int16Array(n), lz = new Float32Array(n);
    // cada pedazo se suelta del vecino cuando la raja le pasó por al lado: se corre un pelo y cambia de luz
    for (let i = 0; i < n; i++) { const q = P[i], t0 = q.r < 34 ? 0.75 : q.r < 118 ? 1.8 : 2.6 + (q.r - 118) * 0.0012, a = (act[i] = paso(0, 0.16, t - t0) * (q.r < 230 ? 1 : 0.55)); cayo[i] = q.cae && t > q.t0 ? 1 : 0; const tb = t > REV - 0.5 ? Math.sin(t * 46 + i * 3) * 0.6 * paso(REV - 0.5, REV, t) * (t < REV + 0.4 ? 1 : 0.2) : 0; ox[i] = Math.round(q.ox * a * k + tb); oy[i] = Math.round(q.oy * a * k + tb); lz[i] = q.luz * a; }
    const cuela = paso(1.7, REV, t) * 0.55 + (t > REV ? 0.45 : 0), abre = sat((t - REV) / 0.5), calma = 1 - 0.35 * paso(REV + 0.4, REV + 2.6, t), rxp = rx * W, lat = 0.94 + 0.06 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
    const dv = -t * 21, du = t * 9, CERCA = 60;
    for (let y = 0; y < H; y++) {
      const by = (y & 3) * 4, alfaB = 1 - paso(H * 0.8, H, y), af = Math.min(255, Math.round(alfaB * 255)); if (af <= 0) { p32.fill(0, y * W); break; }
      for (let x = 0; x < W; x++) {
        const i = y * W + x, c = C[i], b = BAYER[by + (x & 3)];
        let R: Uint8Array, idx: number;
        if (cayo[c] || (escV[i] >= 0 && escD[i] > 0 && escD[i] < CERCA && t > escT[i])) {
          // lo de atrás: el túnel de nubes de oro que se hunde hacia la luz
          const d = rl[i], ev = escV[i];
          const u = an[i] * 40.74 + lr[i] * 11, v = lr[i] * 62 + dv, w = lee(this.n1, u * 0.5 + du * 0.3, v * 0.5), nb = lee(this.n2, u + w * 30, v + w * 24), nd = lee(this.n2, u + w * 30 + 2, v + w * 24 + 3.2);
          const ray = lee(this.n1, an[i] * 163 + 9, t * 5), hondo = Math.exp(-d / 82), faro = Math.exp(-d / 21);
          let q = 0.05 + hondo * 0.78 + (nb - 0.5) * (0.5 - hondo * 0.1) + (nb - nd) * 2.6 * (0.3 + hondo) + paso(0.5, 0.8, ray) * 0.24 * Math.exp(-d / 110) + faro * 1.1;
          // el borde del hueco: la luz pega en el canto de los pedazos que quedaron
          R = rO;
          if (ev >= 0 && t > escT[i]) {
            const ap = paso(0, 0.5, t - escT[i]), z = escD[i];
            if (z < 0) q = ev < 0.5 ? q * (0.35 + ev) : ev * 1.12;
            else { const niebla = 1 - Math.exp(-Math.max(0, z - 40) / 62); let m = ev * (0.62 + 0.42 * niebla) + (1 - ap) * 0.9; if (niebla > 0.72 || ap < 0.4) q = mez(m, Math.min(1, q + 0.2), niebla * 0.8); else { m = mez(m, 0.95, niebla * 0.5); R = rM; idx = Math.floor(sat(m) * nM + b * 0.9); if (idx > nM) idx = nM; const o = idx * 3; p32[i] = (255 << 24) | (R[o + 2] << 16) | (R[o + 1] << 8) | R[o]; continue; } }
          }
          q = q * lat * calma + (1 - abre) * 0.9; idx = Math.floor(sat(q) * nO + b * 0.9); if (idx > nO) idx = nO;
        } else {
          const X = x + MX + ox[c], Y = y + MY + oy[c], j = Y * SW + X, q0 = P[c], a = act[c];
          let q = L[j] + lz[c] + a * ((x - q0.x) * q0.gx + (y - q0.y) * q0.gy);
          if (rayo > 0) { const dx = (x - rxp) / (170 * k), dy = (y - H * 0.5) / (110 * k), f = Math.exp(-dx * dx - dy * dy); q = q * (1 + rayo * 0.9) + rayo * f * (0.1 + 0.5 * paso(0.1, 0.75, L[j] * 2 + G[j] * 0.25)); }
          let oro = 0; const d = B[i], tr = t - T[i];
          if (tr > 0) {
            // la raja: el filo que destella a tramos, el labio oscuro del otro lado y la luz que se cuela
            const g = q0.r < 34 ? 1.25 : q0.r < 118 ? 0.95 : q0.r < 230 ? 0.72 : 0.5, vivo = lee(this.n3, x * 0.8 + 13, y * 0.8 + t * 1.5), nace = q0.r < 230 ? 1 - paso(0, 0.22, tr) : 0;
            if (d < g) q = Math.max(q, 0.34 + vivo * 0.62 * (q0.r < 230 ? 1 : 0.5) + nace); else if (d < g + 1.1) q *= 0.5;
            const cu = cuela * Math.exp(-RR[i] / (150 * k)) * (0.45 + vivo * 0.9); if (cu > 0.02) oro = cu * Math.exp(-d / (2.2 + 5 * cu)) * 1.35;
          }
          // con el hueco abierto, la luz de oro baña los pedazos de alrededor
          if (abre > 0) oro = Math.max(oro, abre * calma * Math.exp(-Math.max(0, RR[i] / k - 88) / 62) * (0.30 + 0.5 * sat(q * 1.7) + (d < 1.2 ? 0.45 : 0)));
          if (oro > 0.05 && oro + 0.03 > q * 0.75 * (0.7 + b * 0.6)) { R = rO; idx = Math.floor(sat(oro + q * 0.4) * nO + b * 0.9); if (idx > nO) idx = nO; }
          else { R = rN; idx = Math.floor(sat(q) * nN + b * 0.92); if (idx > nN) idx = nN; }
        }
        const o = idx * 3; p32[i] = (af << 24) | (R[o + 2] << 16) | (R[o + 1] << 8) | R[o];
      }
    }
    p32.fill(0, Math.floor(H * 0.999) * W);
    // los escalones que se asoman por debajo del cielo
    if (t > REV) for (let y = Math.floor(H * 0.8); y < this.HT; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = escD[i]; if (escV[i] < 0 || z <= 0 || z >= CERCA || t <= escT[i]) continue; const ap = paso(0, 0.5, t - escT[i]), nie = 1 - Math.exp(-Math.max(0, z - 40) / 62), m = mez(escV[i] * (0.62 + 0.42 * nie) + (1 - ap) * 0.9, 0.95, nie * 0.5), o = Math.min(nM, Math.floor(sat(m) * nM + BAYER[(y & 3) * 4 + (x & 3)] * 0.9)) * 3; p32[i] = (255 << 24) | (rM[o + 2] << 16) | (rM[o + 1] << 8) | rM[o]; }
    if (t > REV) { this.caen(t); this.polvillo(t); }
  }

  /** Los pedazos que caen, cada uno con su trozo de cielo: de atrás para adelante los más chicos primero. */
  private caen(t: number) {
    const { W, HT: H, SW, k, celda: C, borde: B, cielo: L, p32 } = this;
    for (let id = this.ped.length - 1; id >= 0; id--) {
      const q = this.ped[id]; if (!q.cae || t <= q.t0) continue; const u = t - q.t0; if (u > q.fin) continue;
      const fi = q.w2 * u, cf = Math.cos(fi), sq = Math.sign(cf || 1) * Math.max(0.1, Math.abs(cf)), g = q.w1 * u, esc = 1 + u * (q.r < 70 ? 0.34 : 0.1);
      const px = q.x + q.vx * k * u, py = q.y + q.vy * k * u + 0.5 * 118 * k * u * u; if (py - q.mide * 2 > H) continue;
      // giro en el plano y achatado sobre su eje: la matriz y su inversa
      const ce = Math.cos(q.eje), se = Math.sin(q.eje), cg = Math.cos(g), sg = Math.sin(g);
      const a = (ce * ce * sq + se * se) * esc, b = ce * se * (sq - 1) * esc, d = (se * se * sq + ce * ce) * esc, m00 = a * cg + b * sg, m01 = -a * sg + b * cg, m10 = b * cg + d * sg, m11 = -b * sg + d * cg, det = m00 * m11 - m01 * m10; if (Math.abs(det) < 1e-3) continue;
      const i00 = m11 / det, i01 = -m01 / det, i10 = -m10 / det, i11 = m00 / det; let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
      for (const [X, Y] of [[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]]) { const dx = X - q.x, dy = Y - q.y, xx = px + m00 * dx + m01 * dy, yy = py + m10 * dx + m11 * dy; ax = Math.min(ax, xx); bx = Math.max(bx, xx); ay = Math.min(ay, yy); by = Math.max(by, yy); }
      ax = Math.max(0, Math.floor(ax)); ay = Math.max(0, Math.floor(ay)); bx = Math.min(W - 1, Math.ceil(bx)); by = Math.min(H - 1, Math.ceil(by));
      const de = Math.max(0, Math.cos(fi * 2 - 0.7)) ** 14, cara = cf > 0 ? 0.05 : -0.05, lejos = paso(q.fin - 0.12, q.fin, u);
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py, X = Math.floor(q.x + i00 * dx + i01 * dy), Y = Math.floor(q.y + i10 * dx + i11 * dy); if (X < q.x0 || Y < q.y0 || X > q.x1 || Y > q.y1) continue;
        const j = Y * W + X; if (C[j] !== id) continue; const bb = BAYER[(y & 3) * 4 + (x & 3)]; if (lejos > 0 && bb < lejos) continue;
        const ed = B[j]; let v = L[(Y + MY) * SW + X + MX] * 1.25 + cara + q.luz + 0.05 + (X - q.x) * q.gx * 2 + (Y - q.y) * q.gy * 2, R = rN, n = nN;
        if (ed < 1.3) { const mira = ((x - px) * (this.luzX - px) + (y - py) * (this.luzY - py)) / ((Math.hypot(x - px, y - py) + 1) * (Math.hypot(this.luzX - px, this.luzY - py) + 1)); v = 0.3 + 0.75 * sat(mira + 0.25); if (mira > -0.15) { R = rO; n = nO; } }
        else if (de > 0.05) { const raya = Math.exp(-(((X - q.x) * ce + (Y - q.y) * se + (fi * 9) % 30 - 15) ** 2) / 60); v = Math.max(v, de * (0.55 + raya * 0.6)); R = rO; n = nO; if (v < 0.5) { R = rN; n = nN; } }
        const y0 = y * W + x, idx = Math.min(n, Math.floor(sat(v) * n + bb * 0.9)) * 3; p32[y0] = (255 << 24) | (R[idx + 2] << 16) | (R[idx + 1] << 8) | R[idx];
      }
    }
  }
  /** Los pedazos grandes que caen al mar: el segundo de la toma y el punto del lienzo donde tocan el agua. */
  golpes(n = 12): { t: number; x: number; y: number; m: number }[] { return this.ped.filter((q) => q.cae && q.mx > 0 && q.mx < this.W).sort((a, b) => b.mide - a.mide).slice(0, n).map((q) => ({ t: q.t0 + q.fin, x: q.mx, y: q.my, m: q.mide })).sort((a, b) => a.t - b.t); }
  private polvillo(t: number) {
    const { W, HT: H, k, p32 } = this;
    for (const q of this.polvo) {
      const u = t - q.t0; if (u <= 0 || u > 2.8) continue; const x = Math.round(q.x + q.vx * k * u * (1 - u * 0.12)), y = Math.round(q.y + q.vy * k * u + 26 * k * u * u); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
      const br = Math.sin(u * 13 + q.f), v = sat(0.5 + br * 0.5) * (1 - u / 2.8); if (v < 0.12) continue;
      const R = q.oro ? rO : rN, n = q.oro ? nO : nN, pon = (X: number, Y: number, w: number) => { const i = Y * W + X, af = p32[i] >>> 24, o = Math.min(n, Math.floor(w * n)) * 3; p32[i] = (Math.max(af, Math.round(w * 255)) << 24) | (R[o + 2] << 16) | (R[o + 1] << 8) | R[o]; };
      pon(x, y, 0.4 + v * 0.6); if (br > 0.93 && u < 2) { pon(x + 1, y, 0.7); pon(x - 1, y, 0.7); pon(x, y + 1, 0.7); pon(x, y - 1, 0.7); }
    }
  }
}
