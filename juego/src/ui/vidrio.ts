// El cielo que se rompe como un vidrio (24 dic 2026, el cierre del acto 6: "el cielo se rompió como un vidrio, y detrás del vidrio había escalones de oro"). Una telaraña de rajas
// de verdad (anillos y radios torcidos que comparten sus puntas, así no queda ni una rendija) parte la pintura en pedazos. Mientras aguanta, las rajas crecen y por ellas se escapa
// la luz de atrás; cuando revienta, cada pedazo se suelta con su trozo de cielo pintado, da vueltas y cae hacia el que mira. Lo que hay detrás es la lámina _f del cuadro. La máscara
// (R lo que ya se soltó, G la raja, B su resplandor) la lee el pincel grande (ui/cuadro_vivo.ts). Todo sale del tiempo: se puede saltar a cualquier segundo.
import { triangulo, cuadro as quad, soltarTodo, tela, type Pintura, type Sueltos, type Tela, type Rect } from './pintura_gl';

type V2 = [number, number]; type V3 = [number, number, number];
export interface Vidrio { x: number; y: number; /** Hasta dónde llegaron las rajas (en unidades del cuadro). */ raja: number; /** Segundos desde que reventó (menos de 0: todavía aguanta). */ rompe: number; /** Cuánta luz se escapa. */ luz: number; c?: V3; /** Cuánto queda mirando a otro lado cada pedazo (en unidades del cuadro; ui/vidrio3.ts). */ tuerce?: number }
interface Trozo { p: V2[]; c: V2; r: number; q: number; v: V3; e: V3; w: number }
const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, RA = [0, 24, 58, 104, 160, 226, 300, 380], J = 15;
/** La telaraña, una vez por centro: los nudos, los pedazos y los trazos de raja (con su medio corrido, para que ninguna sea recta). */
const hechas = new Map<string, { t: Trozo[]; l: { a: V2; m: V2; b: V2; r: number; g: number }[] }>();
function telarana(x: number, y: number) {
  const k = x + ',' + y, ya = hechas.get(k); if (ya) return ya; const N: V2[][] = [], jj = (j: number) => ((j % J) + J) % J;
  for (let i = 0; i < RA.length; i++) N.push(Array.from({ length: J }, (_, j) => { if (!i) return [x, y] as V2; const s = i * 31 + j * 7, a = (j + (h(s) - 0.5) * 0.62 + (i % 2 ? 0.22 : 0)) / J * Math.PI * 2, r = RA[i] * (1 + (h(s + 3) - 0.5) * 0.34); return [x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 0.92] as V2; }));
  const med = (a: V2, b: V2, s: number, f: number): V2 => { const u = 0.35 + 0.3 * h(s), d = (h(s + 1) - 0.5) * f, dx = b[0] - a[0], dy = b[1] - a[1]; return [a[0] + dx * u - dy * d, a[1] + dy * u + dx * d]; }, R = (i: number, j: number) => med(N[i][jj(j)], N[i + 1][jj(j)], i * 91 + jj(j) * 13 + 400, 0.20), A = (i: number, j: number) => med(N[i][jj(j)], N[i][jj(j + 1)], i * 57 + jj(j) * 17 + 800, 0.16);
  const t: Trozo[] = [], l: { a: V2; m: V2; b: V2; r: number; g: number }[] = [];
  for (let i = 0; i < RA.length - 1; i++) for (let j = 0; j < J; j++) {
    l.push({ a: N[i][j], m: R(i, j), b: N[i + 1][j], r: RA[i], g: 1.25 - i * 0.10 }); if (i) l.push({ a: N[i][j], m: A(i, j), b: N[i][jj(j + 1)], r: RA[i] + 14 + 20 * h(i * 5 + j), g: 0.62 + 0.3 * h(i + j * 3) });
    const s = i * 101 + j * 11, b = [N[i + 1][j], A(i + 1, j), N[i + 1][jj(j + 1)]], ps: V2[][] = []; const izq: V2[] = [N[i][j], R(i, j), N[i + 1][j]], der: V2[] = [N[i + 1][jj(j + 1)], R(i, j + 1), N[i][jj(j + 1)]];
    if (!i) ps.push([...izq, b[1], ...der.slice(0, 2)]); else if (h(s) < 0.5 && i > 1) { const m = A(i, j); ps.push([N[i][j], R(i, j), N[i + 1][j], b[1], m], [m, b[1], ...der]); l.push({ a: m, m: med(m, b[1], s + 5, 0.2), b: b[1], r: RA[i] + 26, g: 0.5 }); } else ps.push([...izq, b[1], ...der, A(i, j)]);
    ps.forEach((p, n) => { const c: V2 = [p.reduce((q, e) => q + e[0], 0) / p.length, p.reduce((q, e) => q + e[1], 0) / p.length], z = s + n * 1000, dx = c[0] - x, dy = c[1] - y, d = Math.hypot(dx, dy) || 1; t.push({ p, c, r: d, q: d / 380 * 0.85 + h(z + 2) * 0.75, v: [dx / d * (70 + 130 * h(z + 3)), dy / d * 60 - 30 * h(z + 4), 120 + 420 * h(z + 5) ** 2], e: [h(z + 6) - 0.5, h(z + 7) - 0.5, (h(z + 8) - 0.5) * 0.7], w: 1.6 + 4.6 * h(z + 9) }); });
  }
  for (let i = 0, n = l.length; i < n; i++) if (h(i * 3 + 7) < 0.62) { const e = l[i], u = h(i + 60), a: V2 = [e.m[0] + (e.b[0] - e.m[0]) * u * 0.6, e.m[1] + (e.b[1] - e.m[1]) * u * 0.6], an = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]) + (h(i + 90) < 0.5 ? -1 : 1) * (0.5 + 0.7 * h(i + 120)), z = 10 + 34 * h(i + 150) ** 1.6, b: V2 = [a[0] + Math.cos(an) * z, a[1] + Math.sin(an) * z]; l.push({ a, m: med(a, b, i + 900, 0.5), b, r: e.r + 22, g: 0.26 }); }
  const o = { t, l }; hechas.set(k, o); return o;
}
const trazo = (S: Sueltos, a: V2, b: V2, g: number, r: Rect, c: V3, al: number, suma: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * g / 2, ny = dx / m * g / 2, ex = dx / m * g * 0.3, ey = dy / m * g * 0.3; quad(S, [a[0] - ex + nx, a[1] - ey + ny, b[0] + ex + nx, b[1] + ey + ny, b[0] + ex - nx, b[1] + ey - ny, a[0] - ex - nx, a[1] - ey - ny], r, c, al, suma); };
let ms: Tela | null = null, de: Pintura | null = null;
/** Pinta la máscara de ahora (en las coordenadas del cuadro). `lleno` es un pedazo macizo del atlas y `luz` el redondo difuso. */
export function mascaraVidrio(P: Pintura, S: Sueltos, v: Vidrio, U: number, lleno: Rect, luz: Rect): Tela {
  if (de !== P) { ms = null; de = P; } const K = 1.2, w = Math.round(1000 * K), hh = Math.round(U * K), gl = P.gl, T = telarana(v.x, v.y); ms = tela(P, ms, w, hh); gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, w, hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const L: V2 = [lleno[0] + lleno[2] / 2, lleno[1] + lleno[3] / 2], uv = [L[0], L[1], L[0], L[1], L[0], L[1]]; // (y se da vuelta: la máscara se lee con el origen arriba)
  const F = (p: V2): V2 => [p[0] * K, hh - p[1] * K]; if (v.rompe >= 0) for (const t of T.t) if (v.rompe > t.q) { const c = F(t.c); for (let i = 0; i < t.p.length; i++) { const a = F(t.p[i]), b = F(t.p[(i + 1) % t.p.length]), g = 1.04; triangulo(S, [c[0], c[1], c[0] + (a[0] - c[0]) * g, c[1] + (a[1] - c[1]) * g, c[0] + (b[0] - c[0]) * g, c[1] + (b[1] - c[1]) * g], uv, [1, 0, 0], 1, 1); } }
  for (const s of T.l) { const u = Math.min(1, Math.max(0, (v.raja - s.r) / 46)); if (u <= 0) continue; const a = F(s.a), m = F(s.m), b = F(s.b), pa = (p: V2, q: V2, z: number): V2 => [p[0] + (q[0] - p[0]) * z, p[1] + (q[1] - p[1]) * z], g = Math.max(1, s.g * K * 0.78); const z1 = Math.min(1, u * 2), z2 = Math.max(0, u * 2 - 1); trazo(S, a, pa(a, m, z1), g, lleno, [0, 1, 0], 1, 1); trazo(S, a, pa(a, m, z1), g * 13, luz, [0, 0, 1], 0.42, 1); if (z2 > 0) { trazo(S, m, pa(m, b, z2), g, lleno, [0, 1, 0], 1, 1); trazo(S, m, pa(m, b, z2), g * 13, luz, [0, 0, 1], 0.42, 1); } }
  soltarTodo(P, S, ms); return ms;
}
/** Los pedazos que ya se soltaron, con su trozo de pintura (`pin`, U de alto) y el canto encendido. `X` lleva un punto del cuadro a la pantalla. */
export function volarVidrio(P: Pintura, S: Sueltos, destino: Tela, v: Vidrio, pin: WebGLTexture, U: number, X: (x: number, y: number) => V2, u: number, amb: V3, lleno: Rect) {
  if (v.rompe < 0) return; const T = telarana(v.x, v.y), D = 640, c = v.c ?? [1, 0.78, 0.40], cantos: [V2, V2, number][] = [], brillos: [number[], number][] = [], at = S.at, aw = S.aw, ah = S.ah, L = T.t.map((t) => { const g = v.rompe - t.q; return { t, g, z: t.v[2] * g }; }).filter((o) => o.g > 0 && o.g < 3.4 && o.z < D * 0.82).sort((a, b) => a.z - b.z);
  if (at) soltarTodo(P, S, destino); S.at = pin; S.aw = 1000; S.ah = U;
  for (const { t, g, z } of L) {
    const an = t.w * g, m = Math.hypot(...t.e) || 1, [kx, ky, kz] = t.e.map((e) => e / m), co = Math.cos(an), si = Math.sin(an), cx = t.c[0] + t.v[0] * g, cy = t.c[1] + t.v[1] * g + 150 * g * g, al = Math.min(1, (3.4 - g) * 1.6);
    const gi = (p: V2): V2 => { const x = p[0] - t.c[0], y = p[1] - t.c[1], d = (kx * x + ky * y) * (1 - co), qx = x * co + (-kz * y) * si + kx * d, qy = y * co + (kz * x) * si + ky * d, qz = (kx * y - ky * x) * si + kz * d, s = D / (D - z - qz); return X(v.x + (cx + qx - v.x) * s, v.y + (cy + qy - v.y) * s); };
    // (hacia dónde mira la cara: de frente se ve el cielo, de canto agarra la luz del oro)
    const nx = kx * kz * (1 - co) + ky * si, ny = ky * kz * (1 - co) - kx * si, nz = kz * kz * (1 - co) + co, br = Math.max(0, nx * 0.42 - ny * 0.50 + Math.abs(nz) * 0.62) ** 9 * v.luz, f = 0.34 + 0.66 * Math.abs(nz), col: V3 = [f * amb[0] * 1.15, f * amb[1] * 1.15, f * amb[2] * 1.15], q = t.p.map(gi), o = gi(t.c);
    for (let i = 0; i < q.length; i++) { const j = (i + 1) % q.length; triangulo(S, [o[0], o[1], q[i][0], q[i][1], q[j][0], q[j][1]], [t.c[0], t.c[1], t.p[i][0], t.p[i][1], t.p[j][0], t.p[j][1]], col, al, 0); if (br > 0.04) brillos.push([[o[0], o[1], q[i][0], q[i][1], q[j][0], q[j][1]], Math.min(0.85, br * 0.8) * al]); cantos.push([q[i], q[j], al * (0.30 + 0.9 * Math.abs(1 - Math.abs(nz))) * D / (D - z)]); }
  }
  soltarTodo(P, S, destino); S.at = at; S.aw = aw; S.ah = ah; { const m = [lleno[0] + lleno[2] / 2, lleno[1] + lleno[3] / 2], uv = [m[0], m[1], m[0], m[1], m[0], m[1]]; for (const [e, a] of brillos) triangulo(S, e, uv, c, a, 1); } for (const [a, b, k] of cantos) trazo(S, a, b, Math.max(1, 0.95 * u), lleno, c, Math.min(1, 0.62 * k * v.luz), 1); soltarTodo(P, S, destino);
}
