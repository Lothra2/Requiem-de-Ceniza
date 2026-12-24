// Los sueños de «La piedra boca abajo», el pintor (24 dic 2026; sin DOM: también corre en el laboratorio). Se ve desde adentro del ataúd, mirando
// hacia arriba: la tapa a un codo de la cara, sus tablas con veta, nudos y clavos, los costados que se cierran hacia los pies, y una rendija larga
// entre dos tablas por donde entra lo de afuera. La caja se talla UNA vez por tamaño (relieve, color y sitio de cada punto) y cada cuadro la
// alumbra lo que haya del otro lado: la luz raspa la veta, atraviesa el polvo y cae en el costado con la sombra de los travesaños. Todo en un
// lienzo chico (unos 320 x 180), a una paleta corta con trama Bayer y grano. Medidas en codos: la tapa está a 1 de los ojos.

export interface Lienzo { w: number; h: number; px: Uint8ClampedArray }

// ------------------------------------------------------------------ cuentas
const az = (i: number, j: number, s: number) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 16), 2246822519); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const li = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sv = (t: number) => t * t * (3 - 2 * t), paso = (a: number, b: number, v: number) => sv(li((v - a) / (b - a))), me = (a: number, b: number, k: number) => a + (b - a) * k;
function rn(x: number, y: number, s: number): number { const i = Math.floor(x), j = Math.floor(y), u = sv(x - i), v = sv(y - j), a = az(i, j, s), b = az(i + 1, j, s), c = az(i, j + 1, s), d = az(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }

// ------------------------------------------------------------------ la caja
/** El ataúd de siempre: angosto en la cabeza, ancho en los hombros y cerrándose hacia los pies (a la derecha). */
const CABEZA = -1.74, HOMBROS = -1.0, ANCHO = 0.8;
const medio = (X: number) => (X < HOMBROS ? me(0.42, ANCHO, li((X - CABEZA) / (HOMBROS - CABEZA))) : me(ANCHO, 0.4, li((X - HOMBROS) / 4.2)));
/** Los dos travesaños que atan las tablas por dentro, y los diez clavos largos de la orilla. */
const TRAV = [-0.74, 1.34], TR = 0.085;
const CLAVOS: [number, number][] = [-1.3, -0.28, 0.42, 1.02, 1.92].flatMap((x) => [[x, -(medio(x) - 0.055)], [x + 0.06, medio(x + 0.06) - 0.055]] as [number, number][]);
/** La rendija entre las dos tablas del medio: por dónde va y cuánto se abre (la mitad). */
const N = 512, X0 = -2, X1 = 3, IX = (X: number) => li(Math.round(((X - X0) / (X1 - X0)) * (N - 1)), 0, N - 1), XI = (i: number) => X0 + (i / (N - 1)) * (X1 - X0);
const S = new Float32Array(N), AB = new Float32Array(N);
for (let i = 0; i < N; i++) { const X = XI(i); S[i] = -0.155 + (rn(X * 1.5, 3, 11) - 0.5) * 0.05 + (rn(X * 8, 1, 12) - 0.5) * 0.012; AB[i] = 0.031 * paso(-1.5, -1.0, X) * (1 - paso(1.2, 2.05, X)) * li(0.18 + 1.25 * rn(X * 3.1, 5, 13), 0, 1.05) * (0.78 + 0.44 * rn(X * 34, 6, 14)); if (AB[i] < 0.0035) AB[i] = 0; }

/** La veta de una tabla: `u` a lo largo, `v` a lo ancho. Deja el relieve en VH, el tono en VT y lo rojizo (nudos, óxido) en VR. */
let VH = 0, VT = 0, VR = 0;
function veta(u: number, v: number, s: number) {
  let F = v * 19 + (rn(u * 0.6, v * 1.2, s) - 0.5) * 6 + (rn(u * 2.1, v * 4, s + 1) - 0.5) * 1.5, nudo = 0;
  for (let k = 0; k < 2; k++) {
    const ku = -1.5 + az(k, 1, s) * 4, kv = 0.07 + az(k, 2, s) * 0.18, r = 0.03 + az(k, 3, s) * 0.03, du = (u - ku) * 0.42, dv = v - kv, d = Math.sqrt(du * du + dv * dv);
    F += Math.sign(dv) * 1.7 * Math.exp(-(d * d) / (r * r * 9)); const q = 1 - paso(r * 1.1, r * 2.2, d); if (q > 0) { F = me(F, d * 44, q); nudo = Math.max(nudo, 1 - paso(r * 0.5, r * 1.3, d)); }
  }
  const f = F - Math.floor(F), l = Math.pow(1 - Math.abs(2 * f - 1), 2.4), fibra = rn(u * 7, v * 105, s + 5) - 0.5, g = rn(u * 0.9, v * 27, s + 8), raja = g > 0.83 ? (g - 0.83) / 0.17 : 0;
  VH = 0.62 * l + 0.55 * fibra + 0.6 * (rn(u * 1.4, v * 9, s + 7) - 0.5) - raja * 1.3 - nudo * 0.25; VT = 0.64 + 0.16 * (az(3, 9, s) - 0.5) - 0.3 * l + 0.2 * fibra + 0.18 * (rn(u * 0.8, v * 3, s + 9) - 0.5) - nudo * 0.3 - raja * 0.45; VR = nudo * 0.7;
}
/** Lo que se sabe de cada punto del lienzo. Tipo: 0 tapa, 1 costado, 2 rendija. */
interface Caja { w: number; h: number; cx: number; cy: number; f: number; tipo: Uint8Array; ar: Float32Array; ag: Float32Array; ab: Float32Array; nx: Float32Array; ny: Float32Array; gx: Float32Array; gy: Float32Array; X: Float32Array; Y: Float32Array; Z: Float32Array; ix: Uint16Array; ka: Float32Array; kb: Float32Array; kc: Float32Array; ao: Float32Array; vi: Float32Array; tabla: Uint8Array; /** Los puntos de la rendija y su alto en ella (-1 a 1). */ ren: Int32Array; rv: Float32Array;
  R: Float32Array; G: Float32Array; B: Float32Array; m: Uint8Array; /** El polvo, a un punto de cada tres. */ qw: number; qh: number; qd: Float32Array; q: Float32Array; fijo: Map<string, Float32Array> }
let caja: Caja | null = null;
const GIRO = -0.022, CAE = 0.075;
/** De un punto del lienzo a la mirada, y de un sitio de la caja al lienzo. */
function mirada(C: { cx: number; cy: number; f: number }, x: number, y: number): [number, number, number] { const a = (x - C.cx) / C.f, b = (y - C.cy) / C.f, sx = a * Math.cos(GIRO) - b * Math.sin(GIRO), sy = a * Math.sin(GIRO) + b * Math.cos(GIRO); return [sx * Math.cos(CAE) + Math.sin(CAE), sy, Math.cos(CAE) - sx * Math.sin(CAE)]; }
function alLienzo(C: { cx: number; cy: number; f: number }, X: number, Y: number, Z: number): [number, number] { const dx = X * Math.cos(CAE) - Z * Math.sin(CAE), dz = X * Math.sin(CAE) + Z * Math.cos(CAE), sx = dx / dz, sy = Y / dz, a = sx * Math.cos(GIRO) + sy * Math.sin(GIRO), b = -sx * Math.sin(GIRO) + sy * Math.cos(GIRO); return [C.cx + a * C.f, C.cy + b * C.f]; }

function tallar(w: number, h: number): Caja {
  const n = w * h, F = () => new Float32Array(n), qw = Math.ceil(w / 3) + 1, qh = Math.ceil(h / 3) + 1;
  const C: Caja = { w, h, cx: w * 0.47, cy: h * 0.5, f: Math.min(h * 0.43, w * 0.3), tipo: new Uint8Array(n), ar: F(), ag: F(), ab: F(), nx: F(), ny: F(), gx: F(), gy: F(), X: F(), Y: F(), Z: F(), ix: new Uint16Array(n), ka: F(), kb: F(), kc: F(), ao: F(), vi: F(), tabla: new Uint8Array(n), ren: new Int32Array(0), rv: new Float32Array(0), R: F(), G: F(), B: F(), m: new Uint8Array(n), qw, qh, qd: new Float32Array(qw * qh), q: new Float32Array(qw * qh * 3), fijo: new Map() };
  const H = F(), RO = F();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, [dx, dy, dz] = mirada(C, x + 0.5, y + 0.5); let t = 1 / dz, X = dx * t, Y = dy * t, Z = 1, tipo = 0, ao = 1; const dentro = (a: number, b: number) => a > CABEZA && Math.abs(b) < medio(a);
    if (!dentro(X, Y)) { let a = 0, b = t; for (let k = 0; k < 18; k++) { const c = (a + b) / 2; if (dentro(dx * c, dy * c)) a = c; else b = c; } t = a; X = dx * t; Y = dy * t; Z = dz * t; tipo = 1; }
    let tono = 0, rojo = 0, alto = 0; const ix = IX(X);
    if (tipo === 0) {
      const tv = TRAV.findIndex((q) => Math.abs(X - q) < TR), s0 = S[ix], bs = [-1, -0.47, s0, 0.165, 0.49, 1]; let k = 0; while (k < 4 && Y > bs[k + 1]) k++;
      if (tv >= 0) { veta(Y * 1.1 + 1, X - TRAV[tv] + 0.2, 70 + tv); const e = TR - Math.abs(X - TRAV[tv]); alto = VH * 0.8 + 1.6 * paso(0, 0.03, e); tono = VT * 0.92 + 0.05; rojo = VR; C.tabla[i] = 9; }
      else {
        const d = Math.abs(Y - s0) - AB[ix]; if (d < 0) tipo = 2;
        veta(X, Y - bs[k] + (k === 0 ? 0.2 : 0), 20 + k * 11); alto = VH; tono = VT; rojo = VR; C.tabla[i] = k;
        // la junta con la tabla de al lado, y el canto comido de la rendija
        for (const q of [bs[1], bs[3], bs[4]]) { const j = Math.abs(Y - q); if (j < 0.022) { const m = 1 - paso(0.004, 0.022, j); alto -= m * 1.5; tono -= m * 0.45; } }
        if (tipo === 0 && d < 0.05) { alto -= (1 - d / 0.05) * 0.9 * (0.4 + rn(X * 26, Y * 9, 31)); }
        for (const q of TRAV) { const j = Math.abs(X - q) - TR; if (j < 0.07) ao *= 0.45 + 0.55 * paso(0, 0.07, j); }
      }
      const orilla = medio(X) - Math.abs(Y); ao *= 0.25 + 0.75 * paso(0, 0.17, orilla); if (X < CABEZA + 0.2) ao *= 0.35 + 0.65 * paso(0, 0.2, X - CABEZA);
      const hierro = (a: number, b: number, r: number) => { const q = Math.hypot(X - a, Y - b); if (q < r) { alto += 2.4 * (1 - q / r); tono = 0.34; rojo = 0.15; } else if (q < r * 4.5) { const m = 1 - q / (r * 4.5); tono -= m * 0.34 * (0.5 + rn(X * 30, Y * 30, 41)); rojo = Math.max(rojo, m * 0.9); } };
      for (const [a, b] of CLAVOS) hierro(a, b, 0.017); if (tv >= 0) for (const b of [-0.6, -0.33, 0.02, 0.33, 0.62]) if (Math.abs(b) < medio(X) - 0.08) hierro(TRAV[tv] + (b > 0 ? 0.03 : -0.03), b, 0.016);
      // la distancia a la rendija: cuánto la raspa la luz que se cuela
      if (tipo === 0) { const d = Math.max(0, Math.abs(Y - s0) - AB[ix]), tapaT = tv >= 0 ? 0.32 : 1; C.ka[i] = tapaT / (1 + (d / 0.03) ** 2); C.kb[i] = tapaT / (1 + (d / 0.13) ** 2); C.kc[i] = 1 / (1 + (d / 0.5) ** 2); }
      C.gx[i] = 0; C.gy[i] = Math.sign(s0 - Y);
    } else {
      const lado = X <= CABEZA + 0.012 ? 0 : Y > 0 ? 1 : -1, u = lado ? X : Y; let k = 0; const bs = [0, 0.33, 0.66, 1]; while (k < 2 && Z > bs[k + 1]) k++;
      veta(u * 0.9 + 0.7, (Z - bs[k]) * 0.9, 110 + k * 13 + (lado + 1) * 5); alto = VH; tono = VT * 0.95; rojo = VR; for (const q of [0.33, 0.66]) { const j = Math.abs(Z - q); if (j < 0.03) { const m = 1 - paso(0.006, 0.03, j); alto -= m * 1.5; tono -= m * 0.5; } }
      ao = 0.3 + 0.7 * paso(0, 0.16, 1 - Z); const p = (medio(X + 0.01) - medio(X - 0.01)) / 0.02, L = Math.hypot(p, 1); C.gx[i] = lado === 0 ? 1 : p / L; C.gy[i] = lado === 0 ? 0 : -lado / L; C.tabla[i] = lado === 0 ? 20 : lado > 0 ? 22 : 21;
    }
    C.tipo[i] = tipo; C.X[i] = X; C.Y[i] = Y; C.Z[i] = Z; C.ix[i] = ix; C.ao[i] = ao; H[i] = alto; tono = li(tono, 0.06, 0.95); RO[i] = rojo; C.ar[i] = tono * tono * (1 + rojo * 0.25); C.ag[i] = tono * tono * (0.76 - rojo * 0.3); C.ab[i] = tono * tono * (0.55 - rojo * 0.3);
    const ex = (x / w - 0.5) * 2, ey = (y / h - 0.5) * 2; C.vi[i] = (1 - 0.42 * paso(0.55, 1.25, Math.hypot(ex * 0.8, ey * 0.75))) * (1 - 0.72 * paso(0.78, 1.0, y / h));
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = H[y * w + Math.max(0, x - 1)], b = H[y * w + Math.min(w - 1, x + 1)], c = H[Math.max(0, y - 1) * w + x], d = H[Math.min(h - 1, y + 1) * w + x]; C.nx[i] = li((a - b) * 0.55, -1.2, 1.2); C.ny[i] = li((c - d) * 0.55, -1.2, 1.2); }
  // (la luz de la rendija entra casi al ras de la tapa: lo que se alza hacia ella se enciende y lo de atrás queda en sombra)
  for (let i = 0; i < n; i++) if (C.tipo[i] === 0) { const k = li(0.5 + C.ny[i] * C.gy[i] * 1.5 + C.nx[i] * 0.12, 0.04, 1.7); C.ka[i] *= 0.6 + k * 0.5; C.kb[i] *= k; C.kc[i] *= 0.5 + k * 0.5; }
  const ren: number[] = []; for (let i = 0; i < n; i++) if (C.tipo[i] === 2) ren.push(i); C.ren = Int32Array.from(ren); C.rv = Float32Array.from(ren.map((i) => li((C.Y[i] - S[C.ix[i]]) / AB[C.ix[i]], -1, 1)));
  for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++) { const a = Math.min(w - 1, x * 3), b = Math.min(h - 1, y * 3), i = b * w + a; C.qd[y * qw + x] = C.Z[i] / mirada(C, a + 0.5, b + 0.5)[2]; }
  return C;
}

// ------------------------------------------------------------------ la luz que entra
/** Lo que se ve por la rendija en cada tramo (E), lo mismo corrido (EB cerca, EC lejos) y lo que pasa por ella hacia adentro (P). */
const E = new Float32Array(N * 3), EB = new Float32Array(N * 3), EC = new Float32Array(N * 3), P = new Float32Array(N * 3), AC = new Float32Array(N * 3 + 3);
function correr(de: Float32Array, a: Float32Array, r: number) { AC[0] = AC[1] = AC[2] = 0; for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) AC[(i + 1) * 3 + c] = AC[i * 3 + c] + de[i * 3 + c]; for (let i = 0; i < N; i++) { const p = Math.max(0, i - r), q = Math.min(N, i + r + 1); for (let c = 0; c < 3; c++) a[i * 3 + c] = (AC[q * 3 + c] - AC[p * 3 + c]) / (r * 2 + 1); } }
/** Lo que alumbra desde afuera: un punto (codos) o un rumbo (z = 0), y cuánto se difumina. */
interface Foco { x: number; y: number; z: number; pen: number; aire: number; pared: number }
let cX = 0, cV = 0;
/** Por dónde cruza la tapa el rayo que va del foco a (x, y, z): deja el tramo en cX y cuánto pasa en cV. */
function cruza(o: Foco, x: number, y: number, z: number) {
  let X: number, Y: number; if (o.z > 1) { const k = (1 - z) / (o.z - z); X = x + (o.x - x) * k; Y = y + (o.y - y) * k; } else { X = x + (1 - z) * o.x; Y = y + (1 - z) * o.y; }
  const i = ((X - X0) / (X1 - X0)) * (N - 1); cX = i < 0 ? 0 : i > N - 1 ? N - 1 : i | 0; const a = AB[cX]; if (a < 0.002) { cV = 0; return; } const v = (a + o.pen - Math.abs(Y - S[cX])) / (2 * o.pen); cV = v <= 0 ? 0 : v >= 1 ? 1 : v;
  for (const q of TRAV) { const d = Math.abs(X - q) - TR; if (d < 0.02) cV *= li(d / 0.04 + 0.5); }
}
/** El aire con polvo: cuánto de la luz que entra se ve en el camino de cada mirada. */
function aire(C: Caja, o: Foco) {
  const { qw, qh, q, qd } = C, M = 7; q.fill(0); if (o.aire <= 0) return;
  for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++) {
    const [dx, dy, dz] = mirada(C, x * 3 + 0.5, y * 3 + 0.5), j = y * qw + x, T = qd[j], ja = az(x, y, 77); let r = 0, g = 0, b = 0;
    for (let k = 0; k < M; k++) { const t = (T * (k + ja)) / M; cruza(o, dx * t, dy * t, dz * t); if (cV > 0) { const l = cV * (0.35 + 0.65 * dz * t); r += P[cX * 3] * l; g += P[cX * 3 + 1] * l; b += P[cX * 3 + 2] * l; } }
    const k = (o.aire * T) / M; q[j * 3] = r * k; q[j * 3 + 1] = g * k; q[j * 3 + 2] = b * k;
  }
  // (emparejado con los vecinos: si no, el azar de cada mirada se ve como sal)
  for (const p of [3, qw * 3]) for (let v = 0; v < 2; v++) for (let j = p; j < q.length - p; j++) q[j] = q[j] * 0.5 + (q[j - p] + q[j + p]) * 0.25;
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5), BAF = Float32Array.from(BAY);
/** Alumbra la caja entera con lo que hay en las tablas E y P. `amb` lo que se ve sin luz, `f` cuánto alumbra la rendija de cerca, de medio y de lejos. */
function alumbrar(C: Caja, o: Foco, amb: [number, number, number], f: [number, number, number]) {
  correr(P, EB, 6); correr(P, EC, 44); aire(C, o); const { w, h, R, G, B, tipo, ix, ar, ag, ab, ka, kb, kc, ao, gx, gy, nx, ny, X, Y, Z, q, qw, qh } = C;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, t = tipo[i]; let r: number, g: number, b: number;
    if (t === 2) { // (lo de afuera, y arriba el grueso de la tabla de atrás, que la luz enciende de lleno)
      const j = ix[i] * 3, v = (Y[i] - S[ix[i]]) / AB[ix[i]]; { const so = 0.62 + 0.38 * li((1 - v) * 1.1); r = E[j] * so; g = E[j + 1] * so; b = E[j + 2] * so; } if (v < -1 + 0.012 / AB[ix[i]]) { r = P[j] * ar[i] * 0.9; g = P[j + 1] * ag[i] * 0.9; b = P[j + 2] * ab[i] * 0.9; } }
    else {
      const a = ao[i]; r = amb[0] * a; g = amb[1] * a; b = amb[2] * a;
      if (t === 0) { const j = ix[i] * 3, p = ka[i] * f[0], q2 = kb[i] * f[1] * a, c = kc[i] * f[2] * a; r += EB[j] * p + EB[j] * q2 + EC[j] * c; g += EB[j + 1] * p + EB[j + 1] * q2 + EC[j + 1] * c; b += EB[j + 2] * p + EB[j + 2] * q2 + EC[j + 2] * c; }
      else {
        // el costado: la rendija dibujada ahí por el foco, con la sombra de los travesaños
        cruza(o, X[i], Y[i], Z[i]); const rel = li(0.62 + (nx[i] * 0.4 - ny[i] * 0.9) * 0.9, 0.08, 1.7); if (cV > 0) { const k = cV * o.pared * rel * (0.55 + 0.45 * a); r += P[cX * 3] * k; g += P[cX * 3 + 1] * k; b += P[cX * 3 + 2] * k; }
        const j = ix[i] * 3, c = f[2] * 0.55 * a * (0.4 + 0.6 * Math.abs(gy[i])) * rel * (0.35 + 0.65 * Z[i]) * (gy[i] * Y[i] < 0 ? 1 : 0.6) / (1 + ((Math.abs(Y[i] - S[ix[i]]) + 1 - Z[i]) / 0.8) ** 2); r += EC[j] * c; g += EC[j + 1] * c; b += EC[j + 2] * c;
      }
      r *= ar[i]; g *= ag[i]; b *= ab[i];
    }
    if (o.aire > 0) { const d = BAF[(y & 3) * 4 + (x & 3)], e = BAF[((x + 2) & 3) * 4 + (y & 3)], a = li(Math.round(x / 3 + d * 0.95), 0, qw - 1), c = li(Math.round(y / 3 + e * 0.95), 0, qh - 1), j = (c * qw + a) * 3; r += q[j]; g += q[j + 1]; b += q[j + 2]; }
    R[i] = r; G[i] = g; B[i] = b;
  }
  void gx;
}
/** Un fuego adentro o al costado de la caja: cuánto alumbra cada punto (se calcula una vez por sitio). */
function fuego(C: Caja, id: string, x: number, y: number, z: number, caida: number): Float32Array {
  let m = C.fijo.get(id); if (m) return m; m = new Float32Array(C.w * C.h); C.fijo.set(id, m);
  for (let i = 0; i < m.length; i++) { const dx = x - C.X[i], dy = y - C.Y[i], dz = z - C.Z[i], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4, ez = C.tipo[i] === 1 ? 0 : -1, n = ((C.tipo[i] === 1 ? C.gx[i] * dx + C.gy[i] * dy : 0) + ez * dz + (C.nx[i] * dx + C.ny[i] * (C.tipo[i] === 1 ? dz : dy)) * 1.5) / d; m[i] = (li(n, 0, 1.6) * C.ao[i]) / (1 + (d / caida) ** 2); }
  return m;
}
function sumarFuego(C: Caja, m: Float32Array, r: number, g: number, b: number) { const { R, G, B, ar, ag, ab } = C; for (let i = 0; i < m.length; i++) { const k = m[i]; if (k > 0.002) { R[i] += k * r * ar[i]; G[i] += k * g * ag[i]; B[i] += k * b * ab[i]; } } }

// ------------------------------------------------------------------ lo suelto
function punto(C: Caja, x: number, y: number, r: number, g: number, b: number, k = 1) { const a = Math.floor(x), c = Math.floor(y); if (a < 0 || c < 0 || a >= C.w || c >= C.h) return; const i = c * C.w + a; C.R[i] += r * k; C.G[i] += g * k; C.B[i] += b * k; }
function tapar(C: Caja, x: number, y: number, r: number, g: number, b: number, k: number) { const a = Math.floor(x), c = Math.floor(y); if (a < 0 || c < 0 || a >= C.w || c >= C.h) return; const i = c * C.w + a; C.R[i] = me(C.R[i], r, k); C.G[i] = me(C.G[i], g, k); C.B[i] = me(C.B[i], b, k); }
/** El polvo que flota y se enciende al cruzar la luz. `tiembla` lo sacude. */
function polvo(C: Caja, o: Foco, t: number, n: number, k: number, tiembla = 0) {
  for (let p = 0; p < n; p++) {
    const v = 0.2 + az(p, 4, 51) * 0.8, X = -1.3 + az(p, 1, 51) * 3 + Math.sin(t * 0.21 * v + p) * 0.16, Y = -0.62 + az(p, 2, 51) * 1.1 + Math.sin(t * 0.33 * v + p * 2.1) * 0.07 + tiembla * (az(p, Math.floor(t * 24), 53) - 0.5) * 0.09, Z = 0.35 + (((az(p, 3, 51) - t * 0.012 * v) % 1) + 1) % 1 * 0.62;
    cruza(o, X, Y, Z); if (cV < 0.05) continue; const [x, y] = alLienzo(C, X, Y, Z), l = cV * k * (0.5 + 0.5 * Math.sin(t * (1 + v) + p * 5)); punto(C, x, y, P[cX * 3] * l, P[cX * 3 + 1] * l, P[cX * 3 + 2] * l); if (Z < 0.55) punto(C, x + 1, y, P[cX * 3] * l * 0.5, P[cX * 3 + 1] * l * 0.5, P[cX * 3 + 2] * l * 0.5);
  }
}
/** Una gota colgada o cayendo: el canto oscuro, la luz de la rendija vuelta del revés adentro y su brillo. */
function gota(C: Caja, x: number, y: number, r: number, col: [number, number, number], k: number) {
  if (r < 0.9) { punto(C, x, y, col[0] * k, col[1] * k, col[2] * k); return; }
  const a = Math.ceil(r); for (let j = -a; j <= a; j++) for (let i = -a; i <= a; i++) { const u = i / r, v = j / r, d = u * u + v * v; if (d > 1.02) continue; const fina = Math.exp(-(((v - 0.34 + u * u * 0.4) * Math.max(3, r * 0.55)) ** 2)), canto = paso(0.55, 1, d), br = Math.exp(-((u + 0.42) ** 2 + (v + 0.5) ** 2) * 26); const l = 0.05 + fina * 0.95 * (1 - canto) + br * 1.6; tapar(C, x + i, y + j, col[0] * l * k, col[1] * l * k, col[2] * l * k, 0.92); }
}
/** Tierra y astillas que caen de la rendija hacia la cara: `t` segundos desde que se soltaron. */
function lluviaTierra(C: Caja, s: number, t: number, n: number, x0: number, x1: number, col: [number, number, number], vel = 1) {
  if (t < 0 || t > 2.2) return;
  for (let p = 0; p < n; p++) {
    const d = az(p, 1, s) * 0.5, u = t - d; if (u < 0) continue; const X = me(x0, x1, az(p, 2, s)), Z = 1 - (1.1 + az(p, 3, s) * 1.4) * vel * u * u - u * 0.25; if (Z < 0.13) continue; const Y = S[IX(X)] + (az(p, 4, s) - 0.5) * 0.05 + (az(p, 5, s) - 0.5) * 0.16 * u;
    const [x, y] = alLienzo(C, X + (az(p, 6, s) - 0.5) * 0.2 * u, Y, Z), g = az(p, 7, s), r = (0.0045 + g * g * 0.011) / Z * C.f, l = (0.5 + 0.8 * az(p, 8, s)) * (0.5 + 0.5 * Z);
    if (r < 1) { tapar(C, x, y, col[0] * l, col[1] * l, col[2] * l, 0.9); continue; }
    // (un terrón: el canto roto y la luz de la rendija solo en lo que mira hacia ella)
    const R2 = Math.ceil(r * 1.3), gi = az(p, 9, s) * 9 + t * 2; for (let j = -R2; j <= R2; j++) for (let i = -R2; i <= R2; i++) { const an = Math.atan2(j, i) + gi, bo = r * (0.62 + 0.6 * rn(an * 1.3 + 9, p, 99)); const d = Math.sqrt(i * i + j * j); if (d > bo) continue; const c = l * (j > 0 ? 0.95 : 0.3) * (0.35 + 0.65 * rn(x * 0.2 + i * 0.7, y * 0.2 + j * 0.7 + p, 98)); tapar(C, x + i, y + j, col[0] * c, col[1] * c, col[2] * c, 1); }
  }
}
/** Una franja de luz roja que late en una junta del costado de arriba (dos golpes y silencio). */
export const latido = (t: number, T = 1.45) => { const u = ((t % T) + T) % T; return Math.exp(-(((u - 0.08) / 0.07) ** 2)) + 0.7 * Math.exp(-(((u - 0.36) / 0.09) ** 2)); };

// ------------------------------------------------------------------ a la paleta
const PAL = ('050508 09090d 0e0d12 131217 19171c 201d22 28242a 322d31 3d373a 4a4345 59514f 6b625d 7f766f 958d86 aea7a0 c9c4bd e4e1da 323a45 47525e 606d7a 7e8b97 a1adb7 c2ccd3 ' + // piedra y polvo
  '0c0806 140d09 1d130d 281a11 342316 422d1c 523923 64472c 785737 8e6a45 a68057 c0996d d8b68a ' + // madera
  '0a0e18 101726 172136 202e49 2c3d5c 3b4f71 4f6687 68809f 869cb6 a8bacd ccd8e2 ' + // noche y luna
  '1c0d05 2e1507 43200a 5b2d0e 763d13 93501a b06823 cb8431 e2a348 f2c26c fadd9a fff2cc ' + // farol
  '180405 2a0607 400909 5a0d0b 78140e 981e12 b82e19 d44524 ea6638 f78f5c ffbd8e ' + // brasa
  '2a2530 3d3340 554350 725662 926c72 b38680 cfa38f e6c2a4 f5dfc2 7a4429 9c5a34 b8703c d08a4e e8a868 f4c48c').split(' ').map((c) => [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]);
let LUT: Uint8Array | null = null; const NL = 32;
function tablaColor(): Uint8Array {
  if (LUT) return LUT; const L = new Uint8Array(NL ** 3), p = PAL.map((c) => c.map((v) => Math.sqrt(v / 255)));
  for (let r = 0; r < NL; r++) for (let g = 0; g < NL; g++) for (let b = 0; b < NL; b++) { const a = r / (NL - 1), c = g / (NL - 1), d = b / (NL - 1); let m = 0, md = 9; for (let k = 0; k < p.length; k++) { const q = p[k], x = a - q[0], y = c - q[1], z = d - q[2], e = x * x * 1.15 + y * y * 1.7 + z * z * 0.85 + ((x - y) ** 2 + (y - z) ** 2) * 0.9; if (e < md) { md = e; m = k; } } L[(r * NL + g) * NL + b] = m; }
  return (LUT = L);
}
const GR = new Float32Array(8192); for (let i = 0; i < GR.length; i++) GR[i] = az(i, 7, 91) + az(i, 9, 92) - 1;
/** De noche el ojo pierde el color: cuánto (0 a 1) y hacia qué tinte. */
interface Tinte { ds: number; r: number; g: number; b: number }
/** De luz a paleta: raíz (lo oscuro pide más escalones), trama y grano que se mueve. `k` baja todo (fundidos). */
function revelar(C: Caja, px: Uint8ClampedArray, cuadro: number, k: number, T: Tinte, grano = 0.03) {
  const L = tablaColor(), { w, h, R, G, B, vi } = C, off = (cuadro * 1637) & 8191;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const v = vi[i] * k, d = BAF[(y & 3) * 4 + (x & 3)] * 0.05 + GR[(i * 5 + off + ((i >> 9) * 911)) & 8191] * grano, lu = (R[i] * 0.35 + G[i] * 0.5 + B[i] * 0.15) * T.ds, e = 1 - T.ds; let r = Math.sqrt((R[i] * e + lu * T.r) * v) + d, g = Math.sqrt((G[i] * e + lu * T.g) * v) + d, b = Math.sqrt((B[i] * e + lu * T.b) * v) + d;
    // (lo muy encendido se dobla en vez de cortarse)
    if (r > 0.86) r = 0.86 + (r - 0.86) * 0.45; if (g > 0.86) g = 0.86 + (g - 0.86) * 0.45; if (b > 0.86) b = 0.86 + (b - 0.86) * 0.45;
    const ri = r <= 0 ? 0 : r >= 1 ? NL - 1 : (r * (NL - 1) + 0.5) | 0, gi = g <= 0 ? 0 : g >= 1 ? NL - 1 : (g * (NL - 1) + 0.5) | 0, bi = b <= 0 ? 0 : b >= 1 ? NL - 1 : (b * (NL - 1) + 0.5) | 0, c = PAL[L[(ri * NL + gi) * NL + bi]], o = i * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
  }
}

// ------------------------------------------------------------------ los sueños
/** Cuánto se permiten los destellos (Opciones, Destellos suaves). */
let destella = 1;
const abre = (i: number) => (AB[i] > 0.002 ? 1 : 0);
const pon = (i: number, r: number, g: number, b: number) => { E[i * 3] = r; E[i * 3 + 1] = g; E[i * 3 + 2] = b; };
/** 1. La madera: llueve. El hilo gris de la luna y las gotas, una detrás de otra, hasta la que cae en el ojo. */
export const GOTAS = Array.from({ length: 10 }, (_, k) => 1.1 + k * 1.16);
export const ULTIMA_GOTA = 13.15;
function madera(C: Caja, t: number) {
  const rel = destella * (Math.max(0, 1 - Math.abs(t - 6.95) / 0.09) + 0.6 * Math.max(0, 1 - Math.abs(t - 7.2) / 0.16));
  for (let i = 0; i < N; i++) { const X = XI(i), n = 0.3 + 1.1 * rn(X * 0.85 - t * 0.2, t * 0.06, 41), k = abre(i) * (0.16 + n * 0.74 + rel * 1.6), p = abre(i) * (n + rel * 2.6) * 1.55; pon(i, 0.8 * k, 0.9 * k, k); P[i * 3] = 0.8 * p; P[i * 3 + 1] = 0.9 * p; P[i * 3 + 2] = p; }
  const o: Foco = { x: 0.16, y: 1.75, z: 0, pen: 0.075, aire: 0.8, pared: 1.5 }; alumbrar(C, o, [0.02, 0.023, 0.032], [0.35, 1.15, 0.5]);
  // el agua que pasa del otro lado de la rendija, y la tabla mojada junto a ella: brillos que bajan despacio
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const i = y * C.w + x; if (C.tipo[i] === 2) { const m = az(x + y, y * 3 + Math.floor(t * 15), 43); if (m > 0.93) punto(C, x, y, 0.3, 0.34, 0.38); else if (m < 0.2) { C.R[i] *= 0.8; C.G[i] *= 0.8; C.B[i] *= 0.8; } } if (C.tipo[i] !== 0 || C.kb[i] < 0.22) continue; const m = rn(C.X[i] * 13, C.Y[i] * 30 - t * 0.16, 61); if (m > 0.8) { const k = (m - 0.8) * 5 * C.kb[i] * EB[C.ix[i] * 3 + 2]; C.R[i] += k * 0.55; C.G[i] += k * 0.66; C.B[i] += k * 0.8; } }
  polvo(C, o, t, 46, 1.5);
  const luz: [number, number, number] = [0.72, 0.82, 0.98];
  GOTAS.forEach((tk, k) => {
    const X = [0.34, 0.02, 0.7, -0.3, 0.5, 0.16, 0.92, -0.12, 0.6, 0.26][k], u = t - tk, i = IX(X), Yb = S[i] + AB[i]; if (u < 0 && u > -0.95) { const g = paso(-0.95, -0.05, u), [x, y] = alLienzo(C, X, Yb + 0.006 + g * 0.012, 1 - g * 0.02); gota(C, x, y + g, 0.6 + g * 1.5, luz, 0.5 + g * 0.6); }
    if (u >= 0 && u < 0.5) { const Z = 1 - 4.6 * u * u; if (Z > 0.12) { const [x, y] = alLienzo(C, X, Yb + 0.02, Z), [xa, ya] = alLienzo(C, X, Yb + 0.02, Math.min(1, Z + 0.09 + u * 0.12)); for (let q = 1; q < 7; q++) punto(C, me(x, xa, q / 7), me(y, ya, q / 7), 0.3 * (1 - q / 7), 0.36 * (1 - q / 7), 0.46 * (1 - q / 7)); gota(C, x, y, Math.max(1.4, (0.019 / Z) * C.f), luz, 1.15); } }
  });
  { const u = t - (ULTIMA_GOTA - 0.5), X = 0.07, i = IX(X), Yb = S[i] + AB[i]; if (u > -1.2 && u < 0) { const g = paso(-1.2, 0, u), [x, y] = alLienzo(C, X, Yb + 0.01 + g * 0.02, 1); gota(C, x, y + g, 0.8 + g * 2.2, luz, 0.6 + g * 0.5); } if (u >= 0 && u < 0.5) { const Z = Math.max(0.012, 1 - 3.95 * u * u), [x0, y0] = alLienzo(C, X, Yb + 0.03, 1), r = Math.min(C.w, (0.03 / Z) * C.f); gota(C, me(x0, C.w * 0.5, u * 1.2), me(y0, C.h * 0.5, u * 1.2), r, luz, 1); } }
  return t > ULTIMA_GOTA - 0.01 ? 0 : 1;
}

/** 2. El farol: un hombre lo trae colgado y se mece; su sombra cruza la rendija. Al llegar a tu nombre se queda quieto y apoya la mano en la tapa. */
export const MANO = 9.35;
function farol(C: Caja, t: number) {
  const anda = paso(0.3, 3.6, t), am = (0.35 + 0.65 * anda) * (1 - 0.9 * paso(8.0, 9.6, t)), va = paso(12.95, 14, t), lx = me(-2.3, 0.3, anda) + 0.27 * Math.sin(t * 1.85) * am + va * 1.9, fl = (0.9 + 0.16 * rn(t * 6, 1, 5) + 0.05 * Math.sin(t * 27)) * (1 - va * 0.55);
  const o: Foco = { x: lx, y: 0.52 + 0.06 * Math.cos(t * 1.85) * am, z: 1.34, pen: 0.035, aire: 0.55, pared: 2.2 };
  // (el cuerpo: pasa por delante de la luz al llegar, y después se inclina sobre la tapa al rezar)
  const cx = me(-2.9, 1.02, paso(0.6, 4.4, t)) + va * 1.6, reza = paso(4.4, 5.4, t) * (1 - paso(8.4, 9, t)), rx = 0.62 + 0.16 * Math.sin(t * 1.3), dedo = (k: number) => paso(MANO + k * 0.13, MANO + 0.2 + k * 0.13, t) * (1 - paso(12.55 + k * 0.05, 12.8 + k * 0.05, t));
  for (let i = 0; i < N; i++) {
    const X = XI(i), d = (X - lx) / 0.46, cae = 1 / (1 + d * d), so = (1 - 0.97 * (1 - paso(0.2, 0.34, Math.abs(X - cx)))) * (1 - 0.8 * reza * (1 - paso(0.08, 0.26, Math.abs(X - rx))));
    let p = abre(i) * cae * so * fl * 3.1, r = p, g = p * 0.66, b = p * 0.27, er = p * 0.55 + abre(i) * so * Math.exp(-(((X - lx) / 0.075) ** 2)) * 2.2, eg = er * 0.68, eb = er * 0.32;
    // los cuatro dedos: tapan, y la carne deja pasar un poco de rojo en el canto
    for (let k = 0; k < 4; k++) { const q = dedo(k); if (q <= 0) continue; const j = Math.abs(X - (0.04 + k * 0.142)) / (0.05 - Math.abs(k - 1.4) * 0.004), m = q * (1 - paso(0.82, 1.08, j)), c = q * Math.max(0, 1 - Math.abs(j - 0.92) * 5) * fl * abre(i); r *= 1 - m; g *= 1 - m; b *= 1 - m; er = er * (1 - m) + c * 0.62; eg = eg * (1 - m) + c * 0.1; eb = eb * (1 - m) + c * 0.03; }
    pon(i, er, eg, eb); P[i * 3] = r; P[i * 3 + 1] = g; P[i * 3 + 2] = b;
  }
  alumbrar(C, o, [0.012, 0.012, 0.018], [0.4, 0.85, 0.4]); polvo(C, o, t, 60, 1.1);
  lluviaTierra(C, 5, t - MANO - 0.12, 26, 0.0, 0.52, [0.3, 0.17, 0.08], 0.9);
}

/** 3. La tierra: dos paladas y una más; en lo que queda abierto pasa la estrella roja y se le cae un pedazo. */
export const PALADAS = [1.45, 3.2, 4.35], PEDAZO = 9.3, CAIDA = 12.75;
function tierra(C: Caja, t: number) {
  const [a, b, c] = PALADAS.map((q) => paso(q, q + 0.2, t)), iz = me(-3, 0, a) + 0.19 * c, de = me(4, 0.86, b) - 0.22 * c, cayo = paso(CAIDA, CAIDA + 0.1, t);
  const xs = me(0.15, 0.68, (t - 5.1) / 5.3), pasa = t > 5 && t < 10.7 ? paso(5, 5.5, t) * (1 - paso(10.1, 10.7, t)) : 0, fz = destella * (Math.exp(-(((t - PEDAZO) / 0.1) ** 2)) + 0.45 * Math.exp(-(((t - PEDAZO - 0.24) / 0.14) ** 2))), cae = li((t - PEDAZO) / (CAIDA - PEDAZO)), g = t > PEDAZO ? 0.16 + 6 * cae ** 4 : 0, xf = me(0.44, 0.4, cae);
  // (lo tapado: el borde de la tierra, con sus terrones)
  const abierto = (X: number, v: number) => { const bo = 0.07 * (rn(X * 24, v * 1.5 + 5, 71) - 0.5) + 0.02 * v; return paso(iz - 0.012, iz + 0.018, X + bo) * (1 - paso(de - 0.018, de + 0.012, X + bo)) * (1 - cayo); };
  const o: Foco = { x: t < PEDAZO ? (xs - 0.4) * 2.2 : me(0.15, -0.5, cae), y: t < 5 ? 1.7 : me(1.7, 1.15, cae), z: 0, pen: 0.05, aire: 0.75, pared: 1.5 };
  for (let i = 0; i < N; i++) { const X = XI(i), ab = abre(i) * abierto(X, 0), cl = 0.55 + 0.9 * rn(X * 1.1 + 4, t * 0.03, 44), pr = ab * (Math.exp(-(((X - xs) / 0.13) ** 2)) * 1.9 * pasa + g * 1.5 + fz * 5.5), n = ab * cl * (1 - 0.55 * pasa) * (1 - 0.7 * cae); P[i * 3] = n * 0.86 + pr; P[i * 3 + 1] = n * 1.0 + pr * 0.13; P[i * 3 + 2] = n * 1.24 + pr * 0.06; }
  alumbrar(C, o, [0.012, 0.014, 0.02], [0.35, 1.05, 0.45]);
  for (let k = 0; k < C.ren.length; k++) {
    const i = C.ren[k], v = C.rv[k], X = C.X[i], j = C.ix[i], ab = abierto(X, v), n = 0.55 + 0.7 * rn(X * 1.1 + 4, t * 0.03, 44), h = az(i, 5, 74), es = h > 0.965 ? (h - 0.95) * 13 * (0.7 + 0.3 * Math.sin(t * (3 + h * 5) + i)) : 0, dy = v * AB[j];
    const e1 = pasa * (Math.exp(-(((X - xs) / 0.013) ** 2) - (dy / 0.012) ** 2) * 3.4 + (X < xs ? Math.exp(-(xs - X) / 0.07 - (dy / 0.007) ** 2) * 0.9 : 0)), r2 = 0.01 + 0.14 * cae ** 3, e2 = t > PEDAZO ? Math.exp(-((X - xf) ** 2 + (dy * 1.4) ** 2) / (r2 * r2)) * (0.8 + g * 1.3) : 0, ro = e1 + e2 + fz * 2.2 + pasa * 0.16 * Math.exp(-(((X - xs) / 0.1) ** 2));
    // la tierra que tapa: terrones pardos, alguno con la luz del borde
    const te = 0.018 + 0.05 * rn(X * 46, v * 2.4 + 3, 73) ** 2 + 0.05 * Math.exp(-Math.min(Math.abs(X - iz), Math.abs(X - de)) / 0.05);
    C.R[i] = ab * (n * 0.1 + es + ro) + (1 - ab) * te * 1.15; C.G[i] = ab * (n * 0.14 + es + ro * 0.17 + e1 * 0.25) + (1 - ab) * te * 0.85; C.B[i] = ab * (n * 0.25 + es * 1.1 + ro * 0.07 + e1 * 0.12) + (1 - ab) * te * 0.65;
  }
  polvo(C, o, t, 60, 1.4);
  PALADAS.forEach((q, k) => lluviaTierra(C, 11 + k, t - q, k === 2 ? 40 : 80, k === 0 ? -0.7 : 0.1, k === 0 ? 0.5 : 1.2, k === 2 ? [0.3, 0.3, 0.34] : [0.36, 0.38, 0.44], 1));
  // al lado cayó algo: la caja tiembla, llueve tierra y por la junta del costado queda un rescoldo
  if (t > CAIDA) { lluviaTierra(C, 17, t - CAIDA, 90, -1.1, 1.3, [0.34, 0.1, 0.05], 0.8); const l = juntas(C, 0.62), k = (1.4 * Math.exp(-(t - CAIDA) / 0.35) + 0.35) * paso(CAIDA, CAIDA + 0.05, t); sumarFuego(C, fuego(C, 'lado', 0.62, -0.66, 0.93, 0.34), 5.5 * k, 0.9 * k, 0.35 * k); encender(C, l, 1.5 * k, 0.24 * k, 0.08 * k); }
}
/** Las juntas del costado de arriba por donde se cuela lo rojo, más fuerte alrededor de `x`. */
function juntas(C: Caja, x: number): Float32Array {
  let m = C.fijo.get('juntas'); if (m) return m; m = new Float32Array(C.w * C.h); C.fijo.set('juntas', m);
  for (let i = 0; i < m.length; i++) if (C.tabla[i] === 21) { const z = C.Z[i], X = C.X[i], d = Math.min(Math.abs(z - 0.66), Math.abs(z - 0.33), (1 - z) * 0.8), an = 0.007 + 0.011 * rn(X * 9, z * 3, 81); m[i] = (1 - paso(an, an + 0.012, d)) * Math.exp(-(((X - x) / 0.5) ** 2)) * paso(0.25, 0.7, rn(X * 5, 2, 82) + 0.25); }
  return m;
}
function encender(C: Caja, m: Float32Array, r: number, g: number, b: number) { for (let i = 0; i < m.length; i++) if (m[i] > 0.003) { C.R[i] += m[i] * r; C.G[i] += m[i] * g; C.B[i] += m[i] * b; } }

/** 4. Al lado: casi negro. Lo rojo late en la junta del costado, alguien canta, y con cada «levántate» salta el polvo y la madera amanece arañada.
 *  Al final el latido se apaga allá y empieza acá abajo, en el pecho. */
export const LEVANTATES = [5.45, 6.95], PRENDE = 9.7, T_LADO = 1.55, T_PECHO = 1.3;
/** Cuatro uñas de una vez: dónde empiezan, el largo y hacia dónde tiran. */
const UNAS: [number, number, number, number, number][] = [[LEVANTATES[0] + 0.05, 0.16, 0.06, 0.46, -0.1], [LEVANTATES[1] + 0.05, 0.52, 0.24, 0.5, -0.12], [LEVANTATES[1] + 0.42, 0.02, 0.27, 0.4, -0.12]];
function rasgunos(C: Caja, t: number, luz: (i: number) => number) {
  for (const [t0, x0, y0, la, su] of UNAS) for (let u = 0; u < 4; u++) {
    const q = paso(t0 + u * 0.03, t0 + 0.26 + u * 0.03, t); if (q <= 0) continue; const n = Math.ceil(la * C.f * 2.6), k1 = 0.8 + 0.2 * az(u, 2, 95); let ant = -1;
    for (let k = 0; k <= n * q * k1; k++) { const v = k / n, X = x0 + v * la + u * 0.014, Y = y0 + u * 0.038 + v * su - 0.05 * v * v + (rn(v * 5, u, 96) - 0.5) * 0.02, [x, y] = alLienzo(C, X, Y, 1), a = Math.floor(x), c = Math.floor(y); if (a < 1 || c < 1 || a >= C.w - 1 || c >= C.h - 2) continue; const i = c * C.w + a; if (i === ant) continue; ant = i;
      const f = Math.min(1, v * 7) * Math.min(1, (k1 - v) * 5), l = luz(i) * 0.85 + 0.0025; C.R[i] = me(C.R[i], l, f); C.G[i] = me(C.G[i], l * 0.2, f); C.B[i] = me(C.B[i], l * 0.1, f); const j = i + C.w; C.R[j] *= 1 - 0.7 * f; C.G[j] *= 1 - 0.7 * f; C.B[j] *= 1 - 0.7 * f; }
  }
}
/** El polvo que solo se ve cuando lo rojo lo toca. */
function polvoRojo(C: Caja, t: number, n: number, x: number, y: number, z: number, k: number, salto: number) {
  if (k <= 0.01) return; for (let p = 0; p < n; p++) { const v = 0.2 + az(p, 4, 57) * 0.8, f = salto * (0.4 + az(p, 6, 57)), X = -0.7 + az(p, 1, 57) * 2.3 + Math.sin(t * 0.2 * v + p) * 0.1 + f * 0.05 * Math.sin(t * 62 + p * 3), Y = -0.6 + az(p, 2, 57) * 1.15 + f * 0.05 * Math.cos(t * 55 + p), Z = 0.5 + az(p, 3, 57) * 0.47 - f * 0.1, d2 = (X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2, [a, b] = alLienzo(C, X, Y, Z), l = (k * (0.6 + 0.4 * Math.sin(t * v * 2 + p) + salto * 1.4)) / (1 + d2 / 0.09); punto(C, a, b, l, l * 0.17, l * 0.07); }
}
function alLado(C: Caja, t: number) {
  E.fill(0); P.fill(0); alumbrar(C, vacio, [0.006, 0.005, 0.007], [0, 0, 0]); const salto = LEVANTATES.reduce((a, q) => a + (t > q ? Math.exp(-(t - q) / 0.3) : 0), 0), sale = paso(0.2, 1.6, t), p1 = sale * (0.3 + latido(t, T_LADO) * 0.85 + salto * 0.9) * (1 - 0.92 * paso(PRENDE - 1, PRENDE - 0.1, t));
  const l = juntas(C, 0.62); sumarFuego(C, fuego(C, 'lado', 0.62, -0.66, 0.93, 0.34), 4.6 * p1, 0.72 * p1, 0.28 * p1); encender(C, l, 1.7 * p1, 0.24 * p1, 0.07 * p1); polvoRojo(C, t, 90, 0.62, -0.62, 0.9, 0.5 * p1, salto);
  const p2 = t > PRENDE ? latido(t - PRENDE, T_PECHO) * me(0.5, 1.15, paso(PRENDE, 13, t)) + 0.16 * paso(PRENDE, PRENDE + 1.5, t) : 0; if (p2 > 0.005) { sumarFuego(C, fuego(C, 'pecho', 0.5, 0.2, 0.3, 0.62), 2.6 * p2, 0.46 * p2, 0.2 * p2); polvoRojo(C, t, 60, 0.5, 0.2, 0.45, 0.6 * p2, 0); }
  const m1 = fuego(C, 'lado', 0.62, -0.66, 0.93, 0.34), m2 = fuego(C, 'pecho', 0.5, 0.2, 0.3, 0.62); rasgunos(C, t, (i) => m1[i] * 4.6 * p1 + m2[i] * 2.6 * p2);
}

const vacio: Foco = { x: 0, y: 0, z: 0, pen: 0.03, aire: 0, pared: 0 };
/** Rellena un contorno (x, y seguidos, en puntos del lienzo) en la máscara. */
function contorno(C: Caja, ps: number[], id: number) {
  const n = ps.length / 2; let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, ps[i * 2 + 1]); y1 = Math.max(y1, ps[i * 2 + 1]); }
  const xs: number[] = []; for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(C.h - 1, Math.ceil(y1)); y++) { xs.length = 0; const v = y + 0.5; for (let i = 0, j = n - 1; i < n; j = i++) { const a = ps[i * 2 + 1], b = ps[j * 2 + 1]; if (a > v !== b > v) xs.push(ps[i * 2] + ((v - a) / (b - a)) * (ps[j * 2] - ps[i * 2])); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(C.w, Math.round(xs[k + 1])); x++) C.m[y * C.w + x] = id; }
}
/** 5. La tapa: dos golpes, las tablas revientan hacia afuera y entra el amanecer. El viejo suelta la pala, se quita el manto y el manto lo tapa todo. */
export const GOLPES = [0.5, 1.15], PARTE = 1.75, SUELTA = 3.3, SUENA = 3.95, QUITA = 5.0, TIRA = 6.55, CUBRE = 7.75;
/** Cuándo se abre cada punto de la tapa (las puntas astilladas que quedan junto a los travesaños no se abren nunca). */
function roturas(C: Caja): Float32Array {
  let m = C.fijo.get('roturas'); if (m) return m; m = new Float32Array(C.w * C.h).fill(99); C.fijo.set('roturas', m);
  for (let i = 0; i < m.length; i++) {
    if (C.tipo[i] === 1 || C.tabla[i] === 9) continue; const k = C.tabla[i], X = C.X[i], Y = C.Y[i], as = (s: number) => 0.34 * rn(Y * 44, k, s) ** 2.2 + 0.1 * rn(Y * 120, k, s + 1), iz = [-0.42, -0.6, -0.5, -0.62, -0.3][k] + as(97), de = [1.02, 1.2, 1.24, 1.12, 0.96][k] - as(103);
    if (X > iz && X < de && Math.abs(Y) < medio(X) - 0.035 - 0.05 * rn(X * 9, k, 107)) m[i] = PARTE + Math.abs(X - 0.36) * 0.16 + Math.abs(k - 2) * 0.05 + 0.05 * rn(X * 12, Y * 20, 109);
  }
  return m;
}
/** Lo que se ve por el hueco cuando no hay nadie (una vez): el cielo que aclara, azul de noche arriba y rosado y oro abajo, y el borde de la fosa. */
function cieloAlba(C: Caja): Float32Array {
  let m = C.fijo.get('alba'); if (m) return m; const { w, h } = C, ab = roturas(C); m = new Float32Array(w * h * 3); C.fijo.set('alba', m);
  for (let i = 0; i < ab.length; i++) {
    if (ab[i] > 90) continue; const x = i % w, y = (i / w) | 0, u = (x - C.cx) / C.f, v = (y - C.cy) / C.f, a = li((v + 0.72) / 1.36), so = Math.exp(-((u - 0.7) ** 2 * 1.5 + (v - 0.62) ** 2 * 2.6));
    let r = me(0.045, 0.6, a * a) + so * 0.8, g = me(0.065, 0.34, a * a * a + a * 0.12) + so * 0.46, b = me(0.125, 0.25, a) + so * 0.2;
    // nubes largas: la panza oscura y el canto de abajo encendido
    const nu = (q: number) => rn(u * 1.1 + q * 0.6, q * 6.2, 121) * 0.62 + rn(u * 3.4 + 9, q * 15, 122) * 0.38, n = paso(0.47, 0.66, nu(v)), n2 = paso(0.47, 0.66, nu(v + 0.045)), ca = Math.max(0, n - n2); r = r * (1 - 0.42 * n) + ca * (0.1 + 0.55 * a); g = g * (1 - 0.46 * n) + ca * (0.05 + 0.3 * a); b = b * (1 - 0.3 * n) + ca * (0.05 + 0.1 * a);
    // la tierra de la orilla, con raíces y pasto contra el cielo
    const bx = (u - 0.38) / 0.93, by = (v + 0.02) / (v > 0 ? 0.6 : 0.7), lado = Math.abs(by) > Math.abs(bx), bd = Math.max(Math.abs(bx), Math.abs(by)) + 0.12 * (rn(u * 9, v * 9, 131) - 0.5) + (lado ? 0.2 * rn(u * 52, 1, 132) ** 4 : 0.08 * rn(3, v * 34, 133) ** 2);
    if (bd > 0.92) { const c = paso(0.92, 0.95, bd), l = 0.01 + 0.035 * rn(u * 26, v * 26, 134) * rn(u * 9, v * 9, 135) * 2 + 0.2 * (1 - paso(0.92, 0.96, bd)) * a; r = me(r, l * 1.2, c); g = me(g, l * 0.8, c); b = me(b, l * 0.58, c); }
    m[i * 3] = r; m[i * 3 + 1] = g; m[i * 3 + 2] = b;
  }
  return m;
}
/** El canto de las tablas rotas: cuánto se enciende cada punto (más el que da la cara al sol) y desde cuándo. */
function cantoRoto(C: Caja): Float32Array {
  let m = C.fijo.get('canto'); if (m) return m; const { w, h } = C, ab = roturas(C); m = new Float32Array(w * h * 2); C.fijo.set('canto', m);
  for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) {
    const i = y * w + x; if (C.tipo[i] === 1 || ab[i] < 90) continue; let d = 99, dx = 0, dy = 0, t0 = 99; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const j = i + b * w + a; if (ab[j] > 90) continue; const q = Math.hypot(a, b); if (q < d) { d = q; dx = a; dy = b; } if (ab[j] < t0) t0 = ab[j]; }
    if (d > 5.5) continue; const l = Math.max(0, (dx * 0.55 + dy * 0.83) / d); m[i * 2] = (0.14 + 0.95 * l) * Math.exp(-(d - 1) / (0.7 + 1.3 * l)) * (0.35 + 1.3 * C.ar[i] + 0.5 * rn(x * 0.4, y * 0.9, 111)); m[i * 2 + 1] = t0;
  }
  return m;
}
/** El viejo parado al borde, visto desde abajo: los pies grandes y la cabeza lejos. (x, y) en su propia altura, desde los pies. */
function delViejo(C: Caja, t: number) { const s = C.f * 1.36, X = C.cx + C.f * 0.5, Y = C.cy + C.f * 0.72, me2 = Math.sin(t * 1.5) * 0.005; return (ps: number[]) => ps.map((_, i) => (i & 1 ? Y - ps[i] * s * (1.05 - 0.09 * ps[i]) : X + (ps[i] + me2 * ps[i + 1]) * s * (1.24 - 0.44 * ps[i + 1]))); }
const MANTO = [0, 0.815, 0.05, 0.835, 0.11, 0.83, 0.18, 0.805, 0.245, 0.74, 0.275, 0.62, 0.295, 0.42, 0.33, 0.18, 0.35, 0.0, 0.18, 0.03, 0.02, -0.01, -0.16, 0.035, -0.33, 0.0, -0.31, 0.2, -0.28, 0.44, -0.255, 0.62, -0.23, 0.74, -0.17, 0.805, -0.1, 0.83, -0.05, 0.835];
/** El mismo paño ya en alto, agarrado de las dos puntas (los mismos puntos, en el mismo orden). */
const ALZADO = [-0.34, 0.9, -0.26, 0.87, -0.18, 0.86, -0.12, 0.87, -0.085, 0.8, -0.07, 0.68, -0.06, 0.55, -0.035, 0.42, 0.0, 0.3, -0.16, 0.24, -0.3, 0.31, -0.46, 0.22, -0.67, 0.28, -0.64, 0.42, -0.67, 0.58, -0.635, 0.74, -0.65, 0.88, -0.62, 1.0, -0.52, 0.955, -0.42, 0.92];
const CUERPO = [0, 0.83, 0.06, 0.825, 0.135, 0.785, 0.17, 0.68, 0.155, 0.47, 0.18, 0.2, 0.19, 0, -0.19, 0, -0.175, 0.2, -0.15, 0.47, -0.165, 0.68, -0.13, 0.785, -0.06, 0.825];
const MELENA = [0, 0.99, 0.05, 0.975, 0.08, 0.93, 0.094, 0.86, 0.118, 0.775, 0.112, 0.7, 0.085, 0.715, 0.055, 0.8, -0.055, 0.8, -0.08, 0.71, -0.11, 0.695, -0.114, 0.77, -0.092, 0.86, -0.078, 0.93, -0.048, 0.975];
const CARA = [0, 0.955, 0.034, 0.94, 0.046, 0.895, 0.04, 0.85, -0.04, 0.85, -0.046, 0.895, -0.034, 0.94];
const BARBA = [-0.043, 0.875, -0.014, 0.862, 0.014, 0.862, 0.043, 0.875, 0.056, 0.8, 0.044, 0.7, 0.022, 0.61, 0.004, 0.565, -0.016, 0.6, -0.04, 0.69, -0.056, 0.8];
const pala = (x: number, y: number, a: number) => { const c = Math.cos(a), s = Math.sin(a), g = (ps: number[]) => ps.map((_, i) => (i & 1 ? y + ps[i - 1] * s + ps[i] * c : x + ps[i] * c - ps[i + 1] * s)); return [g([-0.009, 0.16, 0.009, 0.16, 0.008, 0.9, -0.008, 0.9]), g([-0.045, 0.9, 0.045, 0.9, 0.05, 0.925, 0.035, 0.955, -0.035, 0.955, -0.05, 0.925]), g([-0.062, 0.19, 0.062, 0.19, 0.06, 0.05, 0.03, -0.01, 0, -0.03, -0.03, -0.01, -0.06, 0.05])]; };
/** Lo de adentro alumbrado por el hueco (una vez): los costados de lleno y la tapa con lo que rebota de abajo. */
function cajaAbierta(C: Caja): Float32Array {
  let m = C.fijo.get('abierta'); if (m) return m; const c1 = fuego(C, 'cielo', 0.36, 0.05, 1.3, 0.75), c2 = fuego(C, 'rebote', 0.36, 0.1, 0.1, 0.8); m = new Float32Array(c1.length * 3); C.fijo.set('abierta', m);
  for (let i = 0; i < c1.length; i++) { const k = C.tipo[i] === 1 ? c1[i] * 1.1 : c2[i] * 0.42, a = 0.012 * C.ao[i]; m[i * 3] = (a + k * 1.05) * C.ar[i]; m[i * 3 + 1] = (a + k * 0.88) * C.ag[i]; m[i * 3 + 2] = (a + k * 0.9) * C.ab[i]; }
  return m;
}
function hoyo(C: Caja): Float32Array { let m = C.fijo.get('hoyo'); if (!m) { const ab = roturas(C), l: number[] = []; for (let i = 0; i < ab.length; i++) if (ab[i] < 90) l.push(i); C.fijo.set('hoyo', (m = Float32Array.from(l))); } return m; }
function tapa(C: Caja, t: number) {
  const ab = roturas(C), { R, G, B, w, m } = C, abierta = t > PARTE, ex = abierta ? 1.45 + 4.2 * destella * Math.exp(-(t - PARTE) / 0.34) : 0, tela = paso(TIRA, CUBRE, t), latir = (k: number) => { const co = latido(t, T_PECHO) * k; if (co > 0.01) sumarFuego(C, fuego(C, 'pecho', 0.5, 0.2, 0.3, 0.62), 2 * co, 0.36 * co, 0.16 * co); };
  if (tela >= 1) { bajoElManto(C, t); return; }
  if (!abierta) { // por la rendija ya se cuela lo pálido, más con cada golpe
    const pre = 0.12 + 0.8 * GOLPES.reduce((a, q) => a + (t > q ? 0.28 + 0.9 * Math.exp(-(t - q) / 0.25) : 0), 0); for (let i = 0; i < N; i++) { const k = abre(i) * pre * (0.7 + 0.6 * rn(XI(i) * 3, 1, 45)); pon(i, k, k * 0.8, k * 0.68); P[i * 3] = k * 1.6; P[i * 3 + 1] = k * 1.26; P[i * 3 + 2] = k * 1.05; }
    alumbrar(C, { x: 0.1, y: 1.6, z: 0, pen: 0.06, aire: 0.6, pared: 1.3 }, [0.012, 0.011, 0.014], [0.6, 1, 0.5]); latir(0.8); GOLPES.forEach((q, k) => lluviaTierra(C, 31 + k, t - q, 50, -0.6, 1.2, [0.42, 0.34, 0.28], 1)); return;
  }
  const lz = ex * 0.72 * (1 - tela * 0.9), ba = cajaAbierta(C), can = cantoRoto(C), alba = cieloAlba(C), hy2 = hoyo(C);
  for (let i = 0, j = 0; i < R.length; i++, j += 3) { R[i] = ba[j] * lz; G[i] = ba[j + 1] * lz; B[i] = ba[j + 2] * lz; const q = can[i * 2]; if (q > 0.01 && t > can[i * 2 + 1]) { const l = q * lz * 0.5; R[i] += l; G[i] += l * 0.64; B[i] += l * 0.42; } }
  latir(Math.max(0, 0.6 - (t - PARTE)));
  // el viejo, a contraluz. Máscara: 1 paño, 2 canas, 3 pala, 4 cara, 5 el manto que se quita
  m.fill(0); const D = delViejo(C, t), alza = paso(QUITA + 0.2, TIRA - 0.3, t), cae = t > SUELTA ? Math.min(1.45, 2.9 * (t - SUELTA) ** 2) : 0;
  const brazo = (x0: number, y0: number, x1: number, y1: number, g0: number, g1: number) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return D([x0 + nx * g0, y0 + ny * g0, x1 + nx * g1, y1 + ny * g1, x1 - nx * g1, y1 - ny * g1, x0 - nx * g0, y0 - ny * g0]); };
  for (const q of pala(-0.4 - cae * 0.05, 0.02 - cae * 0.02, 0.05 + cae)) contorno(C, D(q), 3);
  const canas = () => { contorno(C, D(MELENA), 2); contorno(C, D(CARA), 4); contorno(C, D(BARBA), 2); }, sube = paso(QUITA - 0.5, QUITA + 0.2, t);
  if (alza <= 0) { contorno(C, D(MANTO), 1); const su = paso(SUELTA + 0.1, SUELTA + 1.1, t), hx = me(me(-0.41, -0.33, su), -0.1, sube), hy = me(me(0.6, 0.4, su), 0.76, sube), cox = me(-0.24, -0.33, sube), coy = me(0.6, 0.56, sube); contorno(C, brazo(-0.21, 0.7, me(hx, cox, sube), me(hy, coy, sube), 0.066, 0.04), 1); if (sube > 0) contorno(C, brazo(cox, coy, hx, hy, 0.042, 0.026), 1); contorno(C, brazo(hx, hy, hx - 0.012, hy + me(0.05, -0.05, su), 0.026, 0.02), 1); canas(); }
  else { contorno(C, D(CUERPO), 1); const hx = me(-0.16, -0.61, alza), hy = me(0.72, 0.985, alza), gx = me(0.02, -0.1, alza), gy = me(0.76, 0.85, alza); contorno(C, brazo(-0.12, 0.75, hx, hy, 0.052, 0.024), 1); canas(); contorno(C, brazo(0.14, 0.73, gx, gy, 0.05, 0.026), 1); }
  // (la cara en sombra: frente, las cuencas hundidas y la nariz que apenas se adivina)
  const [fx, fy, , f2] = D([0, 0.905, 0, 0.955]), fr = Math.max(2, fy - f2), piel = (x: number, y: number) => { const u = (x + 0.5 - fx) / fr, v = (y + 0.5 - fy) / fr, ojo = Math.exp(-(((Math.abs(u) - 0.42) / 0.24) ** 2) - ((v + 0.05) / 0.2) ** 2), na = Math.exp(-((u / 0.14) ** 2) - ((v - 0.2) / 0.34) ** 2); return li(0.05 + 0.035 * na - 0.045 * ojo + (v < -0.4 ? 0.02 : 0), 0.004, 1); };
  for (let z = 0; z < hy2.length; z++) {
    const i = hy2[z]; if (t < ab[i]) continue; const q = m[i]; let r = alba[i * 3], g = alba[i * 3 + 1], b = alba[i * 3 + 2];
    if (q) { // el sol le dibuja el lado derecho y le enciende las canas
      const vac = (d: number) => { const j = i + d; return j >= 0 && j < m.length && m[j] === 0; }, pelo = q === 2, l = ((vac(1) ? 1 : vac(2) ? 0.45 : 0) + (vac(1 - w) ? 0.4 : 0) + (vac(-w) ? 0.25 : 0) + (pelo && (vac(-1) || vac(3)) ? 0.4 : 0)) * (pelo ? 1.15 : 1), x = i % w, y = (i / w) | 0, pl = q === 4 ? piel(x, y) : 0.012 + 0.03 * rn(x * (pelo ? 0.9 : 0.23) + y * 0.03, y * (pelo ? 0.12 : 0.05), 141); r = pl * 1.15 + (pelo ? 0.075 + pl : 0) + l * 0.55; g = pl * 0.95 + (pelo ? 0.07 + pl : 0) + l * 0.34; b = pl * 1.05 + (pelo ? 0.08 + pl : 0) + l * 0.19; }
    R[i] = r * ex; G[i] = g * ex; B[i] = b * ex;
  }
  // el aliento del viejo en el frío
  for (const q of [2.5, 4.35]) { const u = t - q; if (u < 0 || u > 1.5) continue; const [x0, y0] = D([-0.01, 0.85]), k = paso(0, 0.3, u) * (1 - paso(0.4, 1.5, u)) * 0.17, r0 = 3 + u * 9, X = x0 - u * 11, Y = y0 + u * 3; for (let y = -Math.ceil(r0); y <= r0; y++) for (let x = -Math.ceil(r0 * 1.5); x <= r0 * 1.5; x++) { const d = (x / 1.5) ** 2 + y * y; if (d > r0 * r0) continue; const l = k * (1 - d / (r0 * r0)) * (0.3 + 0.9 * rn((x + u * 14) * 0.3, y * 0.3 + u * 3, 151)); punto(C, X + x, Y + y, l, l * 0.8, l * 0.74); } }
  lluviaTierra(C, 41, t - PARTE, 130, -0.7, 1.4, [0.6, 0.42, 0.32], 1.1); lluviaTierra(C, 43, t - PARTE - 0.1, 60, -0.7, 1.4, [0.8, 0.55, 0.36], 1.5);
  if (alza > 0) pano(C, t, D, alza, tela, ex, ab);
}
/** El manto en el aire: del hombro a las manos, y de las manos hacia acá hasta que no queda nada. Mientras lo tiene él, se ve por el hueco; después ya
 *  cayó adentro. Los pliegues cuelgan de donde lo agarra, y el sol de atrás pasa por lo delgado y le enciende la orilla de la derecha y de abajo. */
function pano(C: Caja, t: number, D: (p: number[]) => number[], alza: number, tela: number, ex: number, ab: Float32Array) {
  const { R, G, B, w, m } = C, a = D(MANTO), b = D(ALZADO), n = a.length / 2, k = tela * tela, ps: number[] = [], cx = (b[18] + b[34]) / 2, cy = (b[1] + b[25]) / 2; const antes = alza < 0.4 ? m.slice() : null; m.fill(0);
  for (let i = 0; i < n; i++) { const on = Math.sin(t * 6 + i * 1.9) * 2.4 * alza, x = me(a[i * 2], b[i * 2], alza) + on * 0.5, y = me(a[i * 2 + 1], b[i * 2 + 1], alza) + on, an = Math.atan2(b[i * 2 + 1] - cy, b[i * 2] - cx), R0 = C.w * 0.95; ps.push(me(x, C.w * 0.5 + Math.cos(an) * R0 * (1 + 0.05 * Math.sin(i * 2.3 + t * 5)), k), me(y, C.h * 0.5 + Math.sin(an) * R0 * (0.85 + 0.07 * Math.sin(i * 1.7 + t * 6)), k)); }
  // (la orilla en curva: cada tramo en cuatro, por los vecinos)
  const cu: number[] = []; for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const f = q / 4, g = (o: number, d: number) => ps[((i + o + n) % n) * 2 + d], h = (d: number) => { const p0 = g(-1, d), p1 = g(0, d), p2 = g(1, d), p3 = g(2, d); return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }; cu.push(h(0), h(1)); }
  contorno(C, cu, 5); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, ps[i * 2]); x1 = Math.max(x1, ps[i * 2]); y0 = Math.min(y0, ps[i * 2 + 1]); y1 = Math.max(y1, ps[i * 2 + 1]); }
  const L = Math.max(1, x1 - x0), A = Math.max(1, y1 - y0), adentro = tela > 0.06, pli = me(17, 9, tela);
  for (let i = 0; i < m.length; i++) {
    if (!m[i] || (!adentro && t < ab[i])) continue; if (antes && (antes[i] === 2 || antes[i] === 4)) continue; // (el pelo y la barba por delante hasta que se lo saca)
    const x = i % w, y = (i / w) | 0, u = (x - x0) / L, v = (y - y0) / A, on = 0.9 * Math.sin(v * 3.1 + t * 1.6) * v, s1 = Math.sin(u * pli + on + 1.3 * Math.sin(u * 5.1 + 2)), s2 = Math.sin(u * pli * 2.3 + on * 1.7 + v * 2 + 1), h = 0.62 * s1 + 0.38 * s2, f = li(0.5 + 0.5 * h) ** 1.6 * (0.35 + 0.65 * Math.min(1, v * 2.2)), pasa = (0.6 + 0.4 * u) * (0.35 + 0.65 * v);
    const de = !m[i + 1] ? 1 : !m[i + 2] ? 0.5 : !m[i + 3] ? 0.22 : 0, ba = !m[i + w] ? 0.8 : !m[i + 2 * w] ? 0.35 : 0, iz = !m[i - 1] ? 0.1 : 0, ar = !m[i - w] ? 0.25 : 0, or = Math.max(de, ba, iz, ar) * (0.5 + 0.5 * f), l = (0.016 + (0.13 + 0.12 * alza) * f * pasa) * (1 - 0.6 * tela) * ex, c = or * 0.5 * (1 - 0.55 * tela) * ex * 0.7;
    R[i] = l * 1.25 + c; G[i] = l * 0.72 + c * 0.6; B[i] = l * 0.56 + c * 0.34;
  }
}
/** Debajo del manto (una vez): la trama, los pliegues pegados a la cara y el día que pasa. Y la mano del viejo, que se apoya encima. */
function telaFija(C: Caja): { l: Float32Array; c: Float32Array; m: Float32Array } {
  let l = C.fijo.get('tela'); if (l) return { l, c: C.fijo.get('telaC')!, m: C.fijo.get('telaM')! }; const { w, h } = C, n = w * h; l = new Float32Array(n); const c = new Float32Array(n), m = new Float32Array(n); C.fijo.set('tela', l); C.fijo.set('telaC', c); C.fijo.set('telaM', m);
  // la palma y los dedos: tramos con su grueso, girados
  const g = -0.42, px = 0.42, py = -0.16, K = 1.32, tr = [[-0.02, 0.1, 0.02, -0.02, 0.098], [0.02, 0.02, 0.04, -0.05, 0.095], [-0.075, -0.1, -0.12, -0.34, 0.032], [-0.02, -0.12, -0.03, -0.4, 0.034], [0.042, -0.115, 0.062, -0.37, 0.033], [0.1, -0.08, 0.148, -0.28, 0.029], [-0.09, 0.05, -0.215, -0.1, 0.036]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, u = (x - C.cx) / C.f, v = (y - C.cy) / C.f;
    // los pliegues cuelgan en diagonal de la frente hacia el pecho: el lomo, su sombra a un lado y el valle por donde pasa el día
    const q = u * 0.86 - v * 0.62 + 0.16 * Math.sin(v * 1.9 + u * 0.7 + 1) + 0.2 * (rn(u * 0.9 + 3, v * 0.8, 171) - 0.5), an = q * 6.4 + 1.5 * Math.sin(q * 2.3 + 0.8) + 0.5 * Math.sin(v * 2.6), se = Math.sin(an), co = Math.cos(an), am = 0.35 + 0.65 * rn(q * 2.1, v * 0.9 + u * 0.3, 172), fi = Math.sin(an * 2.7 + v * 3.2 + 2 * rn(u * 1.3, v * 1.3, 176)), hilo = ((x ^ y) & 1 ? 1.1 : 0.9) * (0.88 + 0.24 * az(x >> 1, y, 175)) * (0.94 + 0.12 * az(x, y >> 1, 177));
    const lomo = Math.exp(-(((se - 1) / 0.32) ** 2)) * am, luz = 0.09 + 0.91 * Math.exp(-((u - 0.4) ** 2 * 0.6 + (v + 0.2) ** 2 * 1.25));
    l[i] = luz * (0.56 + 0.34 * co * am - 0.12 * se * am + 0.1 * fi * am) * (1 - 0.55 * lomo) * hilo; c[i] = Math.exp(-((u - 0.5) ** 2 * 1.5 + (v - 0.85) ** 2 * 2.4)) * (1 - 0.4 * lomo) * hilo;
    const X = ((u - px) * Math.cos(g) - (v - py) * Math.sin(g)) / K, Y = ((u - px) * Math.sin(g) + (v - py) * Math.cos(g)) / K; let d = 9; for (const [ax, ay, bx, by, r] of tr) { const ex = bx - ax, ey = by - ay, k = li(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(X - ax - ex * k, Y - ay - ey * k) - r); } m[i] = 1 - paso(-0.02, 0.04, d);
  }
  return { l, c, m };
}
export const PALMA = 9.7;
function bajoElManto(C: Caja, t: number) {
  const { R, G, B, w, h } = C, F = telaFija(C), as = Math.exp(-(t - CUBRE) / 0.4), res = 0.5 + 0.5 * Math.sin((t - CUBRE) * 1.35), co = latido(t, 1.75) * 0.11, dia = 0.34 * me(0.35, 1, paso(CUBRE, CUBRE + 1.4, t)) * (0.84 + 0.16 * res), ap = paso(PALMA, PALMA + 0.9, t), le = Math.round((1 - ap) * -14), ma = 0.8 * ap;
  for (let y = 0; y < h; y++) { const oy = Math.round(as * 5 * Math.sin(y * 0.05 + t * 9)); for (let x = 0; x < w; x++) {
    const i = y * w + x, sx = li(x + Math.round(as * 7 * Math.sin(y * 0.09 + t * 11)), 0, w - 1), sy = li(y + oy, 0, h - 1), j = sy * w + sx, my = li(y - le, 0, h - 1) * w + x, l = 0.012 + F.l[j] * dia * (1 - ma * F.m[my]), c = co * F.c[j]; R[i] = l * 1.2 + c; G[i] = l * 0.7 + c * 0.17; B[i] = l * 0.47 + c * 0.07;
  } }
}

/** Lo que cada sueño talla una sola vez. Se hace de a poco, un paso por cuadro, mientras todo está en negro: así no hay un tirón cuando revienta la tapa. */
let falta: ((C: Caja) => void)[] = [];
export function alistarSueno(n: number) { falta = [() => { tablaColor(); }, ...(n === 2 || n === 3 ? [(C: Caja) => { fuego(C, 'lado', 0.62, -0.66, 0.93, 0.34); }, (C: Caja) => { juntas(C, 0.62); }] : []), ...(n >= 3 ? [(C: Caja) => { fuego(C, 'pecho', 0.5, 0.2, 0.3, 0.62); }] : []), ...(n === 4 ? [(C: Caja) => { roturas(C); hoyo(C); }, (C: Caja) => { cieloAlba(C); }, (C: Caja) => { cantoRoto(C); }, (C: Caja) => { cajaAbierta(C); }, (C: Caja) => { telaFija(C); }] : [])]; }
/** Pinta el sueño `n` (0 a 4) en el instante `t` (segundos). `k` baja todo (los fundidos del principio y del final), `flash` los destellos (Opciones). */
export function pintarSueno(n: number, t: number, L: Lienzo, cuadro: number, k = 1, flash = 1) {
  if (!caja || caja.w !== L.w || caja.h !== L.h) { caja = tallar(L.w, L.h); if (k <= 0) { L.px.fill(0); for (let i = 3; i < L.px.length; i += 4) L.px[i] = 255; return; } } const C = caja, plano: Tinte = { ds: 0, r: 1, g: 1, b: 1 }; destella = flash;
  if (falta.length) { falta.shift()!(C); if (t > 0.6) while (falta.length) falta.shift()!(C); if (k <= 0) { L.px.fill(0); for (let i = 3; i < L.px.length; i += 4) L.px[i] = 255; return; } }
  let q = 1, T: Tinte = { ds: 0.66, r: 0.84, g: 0.97, b: 1.14 };
  if (n === 0) q = madera(C, t); else if (n === 1) { farol(C, t); T = plano; } else if (n === 2) { tierra(C, t); T = { ...T, ds: 0.35 * (1 - paso(5, 6, t)) }; } else if (n === 3) { alLado(C, t); T = plano; } else { tapa(C, t); T = plano; }
  revelar(C, L.px, cuadro, k * q, T);
}
/** Suelta la caja tallada (unos megas): el sueño que viene la vuelve a tallar. */
export function soltarPintor() { caja = null; falta = []; }
