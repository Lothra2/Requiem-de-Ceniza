// Lo que vuela en las películas de los actos 2, 3 y 4 (24 dic 2026) y no estaba en ui/cuadro_vivo.ts: el agua que salta del cuero de un tambor, el humo de una llama que se acaba de
// apagar, el rescoldo que sube a una boca, los relámpagos del cielo y los copos que cruzan pegados al lente. Como todo en los cuadros vivos, sale del tiempo: nada se integra.
import { suelto } from './pintura_gl';
import { h1, fr, sua, mez, type Pincel, type Pinta, type V2, type V3 } from './cuadro_vivo';

/** Una raya con su cola hacia atrás del rumbo. `suma` 1 es luz, 0 tapa. */
const raya = (q: Pinta, x: number, y: number, vx: number, vy: number, g: number, l: number, c: V3, a: number, suma = 1) => { const m = Math.hypot(vx, vy) || 1; suelto(q.S, x - vx / m * l / 2, y - vy / m * l / 2, l + g, g, q.r('brasa'), c, a, suma, Math.atan2(vy, vx)); };
/** Una mota que tapa (humo, polvo) o que suma (luz). */
const mota = (q: Pinta, p: V2, r: number, c: V3, a: number, suma = 0.15) => suelto(q.S, p[0], p[1], r * 2 * q.u, r * 2 * q.u, q.r('luz'), c, a, suma);

/** Un golpe en un tambor: el agua (o el polvo) que había en el cuero salta en gotas, se abre un anillo y cae. (x, y) es el medio del cuero y rx, ry su óvalo. */
export const salta = (k: Pincel, t0: number, x: number, y: number, rx: number, ry: number, n: number, f: number, o: { b?: number; c?: V3; nube?: V3; g?: number; a?: number; sem?: number; cae?: number } = {}) => k.dibuja((q) => {
  const g = q.t - t0, D = 1.25; if (g < 0 || g > D) return; const s = (o.sem ?? 0) + Math.round(t0 * 100), b = o.b ?? 0.25, c = o.c ?? [0.80, 0.92, 0.84], a0 = o.a ?? 1, ca = o.cae ?? 210, z = o.g ?? 1; if (q.tactil) n = Math.ceil(n * 0.6);
  // el anillo que corre por el cuero y se sale por el borde
  if (g < 0.42) { const u = g / 0.42, r = 0.25 + 0.95 * Math.sqrt(u); for (let i = 0; i < 30; i++) { const an = (i / 30) * 6.2832 + h1(i + s) * 0.2, p = q.X(x + Math.cos(an) * rx * r, y + Math.sin(an) * ry * r - 1.2, b); raya(q, p[0], p[1], -Math.sin(an) * rx, Math.cos(an) * ry, 0.9 * z * q.u, 3.2 * z * q.u, c, a0 * 0.50 * (1 - u) * (0.5 + 0.5 * h1(i + s + 7))); } }
  // la bruma fina que se levanta
  for (let i = 0; i < 7; i++) { const an = h1(i + s + 11) * 6.2832, u = g / D, p = q.X(x + Math.cos(an) * rx * (0.3 + 0.6 * u), y - 3 - (6 + 16 * h1(i + s + 13)) * Math.sqrt(u) * z, b); mota(q, p, (4 + 9 * u) * z, o.nube ?? [0.42, 0.52, 0.46], a0 * 0.16 * (1 - u) * Math.min(1, g * 14), 0.3); }
  for (let i = 0; i < n; i++) {
    const an = h1(i + s + 20) * 6.2832, ra = Math.sqrt(h1(i + s + 60)), v = f * (0.35 + 0.95 * h1(i + s + 100) ** 1.5), vx = Math.cos(an) * ra * f * 0.20 + (h1(i + s + 140) - 0.5) * f * 0.12, zz = v * g - 0.5 * ca * g * g, y0 = y + Math.sin(an) * ry * ra; if (zz < -ry * 1.6 - 14) continue; const vy = -(v - ca * g), p = q.X(x + Math.cos(an) * rx * ra + vx * g, y0 - zz, b), l = Math.min(9, Math.abs(vy) * 0.045);
    raya(q, p[0], p[1], vx, vy, (0.55 + 0.7 * h1(i + s + 180)) * z * q.u, l * z * q.u, c, a0 * (0.55 + 0.45 * h1(i + s + 220)) * Math.min(1, (D - g) * 4), 0.85);
  }
});
/** El hilo de humo de una llama que se apagó en `t0`. */
export const humito = (k: Pincel, t0: number, x: number, y: number, o: { b?: number; alto?: number; r?: number; a?: number; dura?: number; c?: V3; viento?: number } = {}) => k.dibuja((q) => {
  const g = q.t - t0, D = o.dura ?? 3.4; if (g < 0 || g > D) return; const al = o.alto ?? 60, r = o.r ?? 5; for (let i = 0; i < 10; i++) { const u = fr(g * 0.42 + i / 10), nace = g - u / 0.42; if (nace < 0) continue; const p = q.X(x + Math.sin(u * 6.5 + i * 1.3 + g) * r * 1.1 * u + (o.viento ?? 0) * u * u, y - u * al, o.b ?? 0.25); mota(q, p, r * (0.45 + 1.7 * u), o.c ?? [0.34, 0.36, 0.36], (o.a ?? 0.22) * (1 - u) * Math.min(1, u * 9) * (1 - nace / D)); }
});
/** Ceniza, brasas y piedras que el cielo se traga: suben desde el suelo cada vez más rápido y se juntan en (x, y). */
export const traga = (k: Pincel, x: number, y: number, n: number, o: { y0?: number; ancho?: number; a?: number; sem?: number; b?: number; piedra?: number; gira?: number; dura?: number; g?: number } = {}) => k.dibuja((q) => {
  const s = o.sem ?? 0, y0 = o.y0 ?? 560, an = o.ancho ?? 900; if (q.tactil) n = Math.ceil(n * 0.6);
  for (let i = 0; i < n; i++) {
    const D = (o.dura ?? 4.2) * (0.6 + 0.8 * h1(i + s)), N = (q.t + h1(i + s + 40) * 9) / D, u = fr(N), f = Math.floor(N), w = u ** 2.2, px = 500 + (h1(i * 3 + f * 7.3 + s) - 0.5) * an, py = y0 + (h1(i * 5 + f * 3.1 + s) - 0.5) * 120, gi = (o.gira ?? 1) * Math.sin(u * 3.1416) * 90 * (h1(i + s + 80) - 0.5) * 2, b = mez(o.b ?? 0.55, 0.05, w);
    const P = (v: number): V2 => { const e = v ** 2.2; return [mez(px, x, e) + Math.sin(v * 5 + i) * 12 * (1 - e) + gi * Math.sin(v * 3.1416), mez(py, y, e)]; }, A = P(u), B = P(Math.max(0, u - 0.02)), p = q.X(A[0], A[1], b), p1 = q.X(B[0], B[1], b), vx = p[0] - p1[0], vy = p[1] - p1[1], l = Math.min(26 * q.u, Math.hypot(vx, vy) * 1.4), al = Math.min(1, u * 7) * (1 - sua(0.86, 1, u)) * (o.a ?? 1), e = (0.6 + 1.3 * h1(i + s + 120)) * (o.g ?? 1) * (1 - 0.55 * w);
    if (h1(i + s + 160) < (o.piedra ?? 0.4)) suelto(q.S, p[0], p[1], e * 3.4 * q.u, e * (1.5 + 1.5 * Math.abs(Math.sin(q.t * 3 + i))) * q.u, q.r('copo'), [0.035, 0.026, 0.024], al * 0.95, 0, q.t * (1 + h1(i)) * 2 + i); else raya(q, p[0], p[1], vx, vy, e * 1.2 * q.u, l, u < 0.5 ? [1.15, 0.50, 0.15] : [1.25, 0.72, 0.28], al * 0.9);
  }
});
/** Un relámpago del cielo a la tierra que nace en `t0`: quebrado, con sus ramas, y late dos veces antes de irse. */
export const relampago = (k: Pincel, t0: number, a: V2, b: V2, o: { c?: V3; g?: number; b?: number; sem?: number; ramas?: number; quiebre?: number } = {}) => k.dibuja((q) => {
  const g = q.t - t0; if (g < 0 || g > 0.42) return; const lu = Math.max(Math.exp(-g * 16), 0.85 * Math.exp(-Math.abs(g - 0.16) * 26), 0.4 * Math.exp(-Math.abs(g - 0.29) * 30)); if (lu < 0.02) return; const s = o.sem ?? Math.round(t0 * 97), c = o.c ?? [1, 0.62, 0.40], h = o.b ?? 0.05;
  const traza = (p: V2, z: V2, n: number, am: number, e: number, m: number) => { let ant = p; for (let i = 1; i <= n; i++) { const u = i / n, d = Math.sin(u * 3.1416) ** 0.5, dx = z[0] - p[0], dy = z[1] - p[1], L = Math.hypot(dx, dy) || 1, k1 = (h1(i * 7 + s + m) - 0.5) * am * d, s1: V2 = [p[0] + dx * u - dy / L * k1, p[1] + dy * u + dx / L * k1], A = q.X(ant[0], ant[1], h), B = q.X(s1[0], s1[1], h), l = Math.hypot(B[0] - A[0], B[1] - A[1]), an = Math.atan2(B[1] - A[1], B[0] - A[0]), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; suelto(q.S, mx, my, l * 1.35, e * 9 * q.u, q.r('luz'), c, lu * 0.30, 1, an); suelto(q.S, mx, my, l * 1.22, e * 1.5 * q.u, q.r('brasa'), [1.1, 1, 0.92], lu, 1, an); if (m === 0 && h1(i + s + 300) < (o.ramas ?? 0.3) && i < n - 1) { const w = h1(i + s + 400) - 0.5; traza(s1, [s1[0] + dx * 0.22 + w * L * 0.55, s1[1] + dy * 0.20 + Math.abs(w) * 30], 5, am * 0.5, e * 0.55, i * 31); } ant = s1; } };
  traza(a, b, 15, o.quiebre ?? 46, o.g ?? 1, 0);
});
/** Copos (o ceniza) gordos y borrosos que cruzan pegados al lente. */
export const copos = (k: Pincel, n: number, o: { vx?: number; vy?: number; c?: V3; a?: number; g?: number; sem?: number; suma?: number } = {}) => k.dibuja((q) => {
  const s = o.sem ?? 500, vx = o.vx ?? -120, vy = o.vy ?? 90, c = o.c ?? [0.70, 0.80, 0.94]; if (q.tactil) n = Math.ceil(n * 0.7);
  for (let i = 0; i < n; i++) { const b = 0.6 + h1(i + s) * 0.9, W = q.w + 200 * q.u, H = q.h + 200 * q.u, x = fr(h1(i + s + 30) + q.t * vx * b * q.u / W + 40) * W - 100 * q.u, y = fr(h1(i + s + 60) + q.t * vy * b * q.u / H + 40) * H - 100 * q.u, r = (5 + 9 * h1(i + s + 90)) * (o.g ?? 1) * b * q.u; suelto(q.S, x + Math.sin(q.t * 1.3 + i) * 14 * q.u, y, r * 2, r * 2, q.r('luz'), c, (0.10 + 0.13 * h1(i + s + 120)) * (o.a ?? 1), o.suma ?? 0.5); }
});
/** Luciérnagas: puntos tibios o verdes que derivan y laten cada uno a su ritmo. `viva(i)` 0 a 1 las apaga de a una. */
export const luciernagas = (k: Pincel, x: number, y: number, rx: number, ry: number, n: number, c: V3, o: { a?: number; b?: number; g?: number; sem?: number } = {}) => k.dibuja((q) => {
  const s = o.sem ?? 0; if (q.tactil) n = Math.ceil(n * 0.7); for (let i = 0; i < n; i++) { const e = h1(i + s), px = x + (h1(i + s + 9) - 0.5) * 2 * rx + Math.sin(q.t * (0.23 + e * 0.3) + i * 2.1) * 22 + Math.sin(q.t * 0.9 + i) * 5, py = y + (h1(i + s + 19) - 0.5) * 2 * ry + Math.cos(q.t * (0.31 + e * 0.2) + i) * 11, la = Math.max(0, Math.sin(q.t * (0.7 + e * 0.8) + i * 2.7)) ** 3, p = q.X(px, py, o.b ?? 0.3), g = (o.g ?? 1) * (0.8 + e * 0.8); mota(q, p, 5.5 * g, c, la * 0.42 * (o.a ?? 1), 1); suelto(q.S, p[0], p[1], 2.1 * g * q.u, 2.1 * g * q.u, q.r('brasa'), [c[0] * 0.5 + 0.6, c[1] * 0.5 + 0.6, c[2] * 0.5 + 0.4], la * (o.a ?? 1), 1); }
});
/** El hielo que se raja: rayas quebradas que salen de (x, y) en `t0`, corren hasta su largo y se quedan hasta que `va` (0 a 1) las borra. */
export const rajas = (k: Pincel, t0: number, x: number, y: number, n: number, largo: number, o: { b?: number; a?: number; sem?: number; g?: number; va?: number; c?: V3; abre?: number; rumbo?: number } = {}) => k.dibuja((q) => {
  const g = q.t - t0; if (g < 0 || (o.va ?? 0) >= 1) return; const s = o.sem ?? Math.round(t0 * 53), b = o.b ?? 0.36, cr = 1 - Math.exp(-g * 11), a = (o.a ?? 0.8) * (1 - (o.va ?? 0)), c = o.c ?? [0.78, 0.92, 1];
  const linea = (x0: number, y0: number, an: number, l: number, e: number, m: number, nivel: number) => { const N = 9; let px = x0, py = y0, d = an; for (let i = 0; i < N; i++) { const u = (i + 1) / N; if (u * l > cr * largo * 1.3) break; d += (h1(i * 5 + m + s) - 0.5) * 0.95; d += (an - d) * 0.35; const pa = (l / N) * (0.6 + 0.8 * h1(i + m * 3 + s)), nx = px + Math.cos(d) * pa, ny = py + Math.sin(d) * pa * 0.9, A = q.X(px, py, b), B = q.X(nx, ny, b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), r = Math.atan2(B[1] - A[1], B[0] - A[0]), w = e * (1 - 0.75 * u), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; suelto(q.S, mx + q.u * 0.7, my + q.u * 0.9, L * 1.25, w * 2.2 * q.u, q.r('brasa'), [0.02, 0.035, 0.06], a * 0.65, 0, r); suelto(q.S, mx, my, L * 1.25, w * q.u, q.r('brasa'), c, a * (0.75 + 0.6 * Math.exp(-g * 5)), 0.55, r); if (nivel < 2 && h1(i * 7 + m + s + 90) < 0.42) linea(nx, ny, d + (h1(i + m + s + 200) < 0.5 ? -1 : 1) * (0.5 + 0.5 * h1(i + m + s + 300)), l * 0.42 * (1 - u * 0.5), e * 0.6, m * 7 + i * 13 + 5, nivel + 1); px = nx; py = ny; } };
  for (let i = 0; i < n; i++) linea(x, y, (o.rumbo ?? 0) + ((i + 0.5 * h1(i + s + 400)) / n - 0.5) * (o.abre ?? 6.2832), largo * (0.55 + 0.6 * h1(i + s + 500)), o.g ?? 1.3, i * 41 + 3, 0);
});
/** Los pedazos de hielo que se sueltan y caen dando vueltas. */
export const esquirlas = (k: Pincel, t0: number, x: number, y: number, rx: number, ry: number, n: number, o: { b?: number; sem?: number; a?: number; g?: number; c?: V3; sale?: number; dura?: number } = {}) => k.dibuja((q) => {
  const s = o.sem ?? Math.round(t0 * 31), D = o.dura ?? 2.2; if (q.t < t0 || q.t > t0 + D + (o.sale ?? 1.2)) return; if (q.tactil) n = Math.ceil(n * 0.6);
  for (let i = 0; i < n; i++) { const g = q.t - t0 - h1(i + s) * (o.sale ?? 1.2); if (g < 0 || g > D) continue; const px = x + (h1(i + s + 20) - 0.5) * 2 * rx + (h1(i + s + 40) - 0.5) * 60 * g, py = y + (h1(i + s + 60) - 0.5) * 2 * ry + 26 * g + 130 * g * g, b = (o.b ?? 0.4) + 0.4 * h1(i + s + 80), p = q.X(px, py, b), e = (1.4 + 3.6 * h1(i + s + 100) ** 2) * (o.g ?? 1) * q.u, gi = q.t * (2 + 5 * h1(i + s + 120)) + i, br = Math.abs(Math.sin(gi * 1.3)), c = o.c ?? [0.55, 0.76, 0.95]; suelto(q.S, p[0], p[1], e * 2.6, e * (0.35 + 1.1 * br), q.r('brasa'), [c[0] * (0.35 + 0.8 * br), c[1] * (0.35 + 0.8 * br), c[2] * (0.35 + 0.8 * br)], (o.a ?? 0.85) * Math.min(1, g * 9) * Math.min(1, (D - g) * 2), 0.25, gi); }
});
