// La misma garra en las otras tierras (25 dic 2026): el árbol nevado de los Picos y el Glaciar, el calcinado de las Llanuras y el Río, y el de oro muerto del Jardín. Los de antes
// eran tubos lisos con un plato de nieve debajo, y los ahorcados, monigotes de plastilina. La nieve se posa punto por punto donde la madera mira arriba.
import type { Arma, Pieza } from '../objeto';
import { MATERIALES } from '../materiales';
import { KZ, ruido, type Comp, type Render, type V3 } from '../render';
import { G, cuervo, huesos, raiz } from '../kit_muerte';
import { propio, soga, venas } from './arboles_muertos';
import { garra, type Garra } from './arbol_garra';
import { comba, mz, type Hilo } from './seda';
import type { Tejido } from './telaranas';

const TAU = Math.PI * 2, M = MATERIALES, az = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k, en = (a: Arma, x: number, y: number) => x + a.r() * (y - x);
const veta = (k = 1) => (p: V3) => (ruido(p[0] * 0.75, p[1] * 0.75, p[2] * 0.05) - 0.5) * 0.55 * k - (ruido(p[0] * 2.2, p[1] * 2.2, p[2] * 0.3) > 0.66 ? 0.16 * k : 0);
Object.assign(M, {
  at_helada: { rampa: ['#08090b', '#121418', '#1e2126', '#2c3036', '#3c4148', '#4f555d', '#656c75'], ruido: 0.4, escala: 0.35, patron: veta() },
  at_oro: { rampa: ['#120a04', '#261608', '#42290e', '#644217', '#885e22', '#ad7f34', '#d0a552', '#f0d38a'], ruido: 0.3, escala: 0.4, brillo: 0.75, patron: veta(0.75) },
  at_fruto: { rampa: ['#4a1204', '#8a2c08', '#cc5a14', '#f49a34', '#ffd888', '#fff4d0'], ruido: 0.3, escala: 0.5, emite: true },
  at_piel_fria: { rampa: ['#141a21', '#25303a', '#3a4855', '#526371', '#6c7f8d', '#8a9da9', '#adbdc6'], ruido: 0.25, escala: 0.6 },
  at_trapo: { rampa: ['#0b0a0a', '#171514', '#25221f', '#35302b', '#473f38', '#5b5147'], ruido: 0.4, escala: 0.7, patron: (p: V3) => (ruido(p[0] * 0.8, p[1] * 0.8, p[2] * 0.12) - 0.5) * 0.5 },
  at_quemado: { rampa: ['#0a0504', '#170b08', '#28130d', '#3c1d14', '#522b1e', '#6b3d2b'], ruido: 0.5, escala: 0.6, brillo: 0.25, patron: (p: V3) => (ruido(p[0] * 0.8, p[1] * 0.8, p[2] * 0.4) - 0.5) * 0.5 },
});

/** La nieve que se quedó: lo que mira arriba, más gruesa donde no la barrió el viento, y uno o dos puntos de alto sobre el canto de cada rama. */
export function nevada(r: Render, o: { desde?: number; cantidad?: number; piso?: number; /** no vuelve a pintar lo que ya es nieve */ respeta?: boolean } = {}) {
  const W = r.img.w, H = r.img.h, D = r.img.data, A = r.alt!.data, N = r.rel!.data, [ax, ay] = r.ancla, um = o.desde ?? 0.5, q = o.cantidad ?? 1, R: [number, number, number][] = [[62, 76, 96], [94, 111, 134], [131, 150, 172], [170, 188, 206], [206, 219, 230], [232, 240, 246]], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pone = (x: number, y: number, l: number, z: number) => { const b = (y * W + x) * 4, t = Math.max(0, Math.min(4.99, l * 5 + (B[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 0.7)), c = R[Math.floor(t)]; D[b] = c[0]; D[b + 1] = c[1]; D[b + 2] = c[2]; D[b + 3] = 255; N[b] = N[b + 1] = 158; N[b + 2] = 242; N[b + 3] = 255; const v = Math.max(0, Math.min(255.9, z)); A[b] = Math.floor(v); A[b + 1] = Math.floor((v % 1) * 255); A[b + 2] = 0; A[b + 3] = 255; };
  const cop: [number, number, number, number][] = [];
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
    const b = (y * W + x) * 4; if (D[b + 3] !== 255 || A[b + 3] !== 255 || N[b + 3] !== 255) continue; const z = A[b] + A[b + 1] / 255; if (z < (o.piso ?? 1.5) || (o.respeta && (D[b + 2] > D[b] + 9 && D[b + 1] > 66 || D[b] + D[b + 1] + D[b + 2] < 34))) continue;
    const nz = N[b + 2] / 127.5 - 1, nx = N[b] / 127.5 - 1, sx = x - ax, s2 = 2 * (y - ay + KZ * z), X = (s2 + sx) / 2, Y = (s2 - sx) / 2, k = ruido(X * 0.16, Y * 0.16, z * 0.12) * 0.75 + ruido(X * 0.7, Y * 0.7, z * 0.7) * 0.25, u = um + (0.5 - k) * 0.95 * (2 - q); if (nz < u) continue;
    const l = 0.42 + nz * 0.42 + nx * 0.14 + (k - 0.5) * 0.3; pone(x, y, l, z); const c = ((y - 1) * W + x) * 4; if ((D[c + 3] < 255 || A[c + 3] === 255 && A[c] + 4 < z) && k > 0.47) cop.push([x, y - 1, Math.min(1, l + 0.16), z + 0.8]);
  }
  for (const [x, y, l, z] of cop) { pone(x, y, l, z); if (y > 0 && hashx(x, y) > 0.55) { const c = ((y - 1) * W + x) * 4; if (D[c + 3] < 255) pone(x, y - 1, l, z + 0.8); } }
}
const hashx = (x: number, y: number) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
/** Uno colgado del cuello desde `p`: la cabeza vencida, los brazos sueltos, los pies en punta y lo que queda de la ropa en jirones. */
export function colgado(a: Arma, ps: Pieza[], hs: Hilo[], p: V3, cuerda: number, giro: number, piel: string, trapo: string, col: [number, number, number], k = 1) {
  const n: V3 = [p[0], p[1], p[2] - cuerda], g = new G(a, ps).sub(n[0], n[1], n[2], giro).esc(k), s = a.r() < 0.5 ? -1 : 1; soga(hs, [[p[0], p[1], p[2] + 1.5], [n[0], n[1], n[2] + 1]]);
  g.masa([g.bu([2.2, s * 1.5, 3], [3.3, 2.8, 3.6]), g.bu([4.2, s * 2, 0.8], [1.8, 1.8, 1.8]), g.hu([0, 0, -3], [0.9, s * 0.7, 1.4], 1.7, 1.4)], { mat: piel, suave: 1 }); for (const e of [-1, 1]) g.elip(5, s * 1.9 + e * 1.15, 2.9, 0.7, 0.8, 0.75, { mat: 'negro' }); g.elip(5.7, s * 2.1, -0.2, 0.7, 0.9, 1.1, { mat: 'negro' });
  const m: Comp[] = [g.bu([0, 0, -6], [3.3, 6, 3.4]), g.bu([0.2, 0, -13], [3.2, 4.7, 6]), g.bu([0, 0, -21], [3.2, 4.6, 3.6])]; for (const e of [-1, 1]) m.push(g.hu([0, e * 2.3, -22], [1.3, e * 2.7, -34], 2.5, 1.8), g.hu([1.3, e * 2.7, -34], [0.2, e * 2.2, -45], 1.7, 1.1), g.hu([0.2, e * 2.2, -45], [2, e * 2.2, -50.5], 1.2, 0.6), g.hu([0, e * 5.8, -5], [0.8, e * 7.2, -15], 1.8, 1.4), g.hu([0.8, e * 7.2, -15], [2.2, e * 6.5, -24], 1.3, 0.95), g.bu([2.6, e * 6.4, -26.4], [1.1, 0.9, 2])); g.masa(m, { mat: piel, suave: 1.6 });
  g.masa([g.bu([-0.2, 0, -7], [3.8, 5.7, 3.6]), g.bu([0, 0, -14], [3.8, 5.3, 6]), g.bu([0, 0, -23], [4, 5.3, 5]), g.hu([0.2, 2.6, -25], [1.1, 3, -33], 3, 2.6), g.hu([0.2, -2.6, -25], [1, -2.8, -31], 3, 2.5)], { mat: trapo, suave: 1.5 });
  for (let i = 0; i < 46; i++) { const w = a.r() * TAU, z = a.r() < 0.6 ? en(a, -34, -27) : en(a, -26, -6), q = g.P(Math.cos(w) * 3.6, Math.sin(w) * 5.2, z), l = en(a, 3, 11), c = en(a, 0.6, 1.3); hs.push({ pts: [q, [q[0] + az(a, 1.4), q[1] + az(a, 1), q[2] - l]], a: en(a, 0.55, 0.95), l: 0.4, c: [col[0] * c, col[1] * c, col[2] * c] }); }
  return g;
}
/** El brazo donde mejor se ve lo que cuelga: el que más se aleja del tronco en pantalla y no queda detrás. */
export const brazoVisto = (t: Garra, alto = 0) => [...t.brazos].filter((x) => x.br[3][0] + x.br[3][1] > -34 && x.br[3][2] > alto).sort((p, q) => Math.abs(q.br[3][0] - q.br[3][1]) - Math.abs(p.br[3][0] - p.br[3][1]))[0] ?? t.brazos[0];
/** Astillas del corte de un tronco partido. */
function astillas(a: Arma, g: G, t: Garra, mat: string, n = 7) { const c = t.tronco[7], z = c[2]; for (let i = 0; i < n; i++) { const w = a.r() * TAU, r = 5 * Math.sqrt(a.r()); g.poli([[c[0] + Math.cos(w) * r - 1.3, c[1] + Math.sin(w) * r, z * 0.85], [c[0] + Math.cos(w) * r + 1.3, c[1] + Math.sin(w) * r, z * 0.85], [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r + 1.4, z * 0.85], [c[0] + Math.cos(w) * r * 1.2, c[1] + Math.sin(w) * r * 1.2, z + en(a, 4, 15)]], { mat }); } }
/** Carámbanos de hilo grueso en los dedos y los brazos. */
function carambanos(a: Arma, hs: Hilo[], t: Garra, n: number) { for (let i = 0; i < n; i++) { const b = t.brazos[Math.floor(a.r() * t.brazos.length)], d = a.r() < 0.55 ? b.br : b.dedos[Math.floor(a.r() * b.dedos.length)], k = Math.floor(a.r() * (d.length - 1)), p = mz(d[k], d[k + 1], a.r()), l = en(a, 3, 12), q: V3 = [p[0] + 0.4, p[1] + 0.4, p[2] - b.r * 0.5]; hs.push({ pts: [q, [q[0], q[1], q[2] - l * 0.6]], a: 0.85, l: 1, c: [122, 158, 184], w: 2 }, { pts: [[q[0], q[1], q[2] - l * 0.6], [q[0], q[1], q[2] - l]], a: 0.9, l: 1, c: [188, 216, 230] }); } }

/** `nie2_arbol_muerto` */
export function arbolNieve(v: string): Tejido {
  const a = propio(v === 'ahorcado' ? 'nieve4' : 'nieve', v), { ps, g } = raiz(a), hs: Hilo[] = [], mat = 'at_helada', tocon = v === 'tocon', t = tocon ? garra(g, 62, 11, { tor: 0.4, brazos: 1, partido: true, L: 0.9, fino: 0.6, mat }) : garra(g, v === 'alto' ? 158 : v === 'ahorcado' ? 150 : 132, v === 'retorcido' ? 9 : 8, { tor: v === 'retorcido' ? 1.7 : 0.9, brazos: v === 'alto' ? 5 : 4, inclina: v === 'retorcido' ? 0.45 : 0, abre: v === 'ahorcado' ? 0.4 : 0.15, L: v === 'ahorcado' ? 1.15 : 1.05, mat });
  if (tocon) { astillas(a, g, t, mat); const c = g.sub(17, 6, 7, -30, 84, 'y'); garra(c, 104, 6.5, { tor: 0.5, brazos: 3, sinRaices: true, mat }); }
  if (v === 'ahorcado') { const b = brazoVisto(t, 72), p = b.br[3]; colgado(a, ps, hs, [p[0], p[1], p[2] - b.r * 0.3], Math.max(8, p[2] - 64), 40 + az(a, 24), 'at_piel_fria', 'at_trapo', [60, 58, 58]); }
  if (v === 'cuervos') { const T = [...t.puntas].sort((p, q) => q[0] + q[1] - p[0] - p[1]); for (let i = 0; i < 4 && i * 2 < T.length; i++) { const p = T[i * 2]; cuervo(g.sub(p[0], p[1], p[2] + 0.2, a.r() * 360), i % 2 ? 'grazna' : 'posado', i * 2, 8, 0.95); } }
  carambanos(a, hs, t, tocon ? 6 : 26); return { ps, hs, tras: (r) => nevada(r, { cantidad: 1.1 }) };
}
/** `inf2_arbol` */
export function arbolInfierno(v: string): Tejido {
  const a = propio('infierno', v), { ps, g } = raiz(a), hs: Hilo[] = [], mat = 'am_carbon', part = v === 'partido', vivo = part || v === 'brasas', t = part ? garra(g, 104, 12, { tor: 0.6, brazos: 1, partido: true, L: 0.95, fino: 0.6, mat }) : garra(g, v === 'ahorcados' ? 156 : 140, 8.6, { tor: v === 'retorcido' ? 1.8 : 0.9, brazos: v === 'ahorcados' ? 5 : 4, inclina: v === 'retorcido' ? 0.5 : 0.05, abre: v === 'ahorcados' ? 0.45 : 0.12, L: 1.1, mat });
  if (part) { astillas(a, g, t, mat, 9); const c = g.sub(18, 4, 8, -24, 83, 'y'); garra(c, 112, 7, { tor: 0.6, brazos: 3, sinRaices: true, mat }); }
  if (v === 'ahorcados') { const O = [...t.brazos].filter((b) => b.br[3][0] + b.br[3][1] > -40 && b.br[3][2] > 70).sort((p, q) => Math.abs(q.br[3][0] - q.br[3][1]) - Math.abs(p.br[3][0] - p.br[3][1])).slice(0, 3); O.forEach((b, i) => { const p = b.br[i === 2 ? 2 : 3]; colgado(a, ps, hs, [p[0], p[1], p[2] - b.r * 0.3], Math.max(7, p[2] - 62 - i * 3), 20 + i * 38, 'at_quemado', 'am_carbon', [34, 26, 22], 0.96); }); }
  for (let i = 0; i < 200; i++) { const w = a.r() * TAU, d = 26 * Math.sqrt(a.r()), n = en(a, 1.5, 5), u = a.r() * TAU, p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.2], c = 30 + a.r() * 40; hs.push({ pts: [p, [p[0] + Math.cos(u) * n, p[1] + Math.sin(u) * n, 0.2]], a: en(a, 0.1, 0.36) * (1 - d / 31), l: 0.5, c: [c, c * 0.93, c * 0.88] }); }
  for (let i = 0; i < (vivo ? 40 : 14); i++) { const w = a.r() * TAU, d = en(a, 7, 25), p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.5]; hs.push({ pts: [p, [p[0] + az(a, 1.6), p[1], 0.5]], a: en(a, 0.5, 0.95), l: 1, c: a.r() < 0.4 ? [250, 156, 60] : [176, 48, 16], brasa: true }); }
  if (v === 'ahorcados') huesos(g, 6, 14, 10, 12, 12, 0.9, 5);
  return { ps, hs, luz: vivo ? { c: [2, 2, 22], r: 60, color: '#d0441c' } : undefined, tras: (r) => venas(r, 0.5, part ? 74 : v === 'brasas' ? 112 : 26, part ? 1.5 : v === 'brasas' ? 1.25 : 0.8) };
}
/** `cel_arbol_oro`: oro viejo con la sangre seca en las vetas; los frutos todavía alumbran. */
export function arbolOro(v: string): Tejido {
  const a = propio('oro', v), { ps, g } = raiz(a), hs: Hilo[] = [], mat = 'at_oro', caido = v === 'caido'; let t: Garra;
  if (caido) { garra(g, 30, 9.5, { tor: 0.3, brazos: 0, partido: true, mat }); const c = g.sub(12, -4, 9, -30, 82, 'y'); t = garra(c, 146, 8.4, { tor: 0.7, brazos: 4, L: 1.05, dedos: 1, sinRaices: true, mat }); }
  else t = garra(g, v === 'alto' ? 176 : 146, v === 'torcido' ? 9.4 : 8.6, { tor: v === 'torcido' ? 1.8 : 0.8, brazos: v === 'alto' ? 5 : 5, inclina: v === 'torcido' ? 0.42 : 0, abre: 0.12, L: 1.05, dedos: 1, mat });
  // las hojas que quedan: láminas de oro al borde de caer, y las que ya están en el piso
  const hoja = (p: V3, w: number) => { const u = a.r() * TAU, d = en(a, 1.2, 2.4), c = en(a, 0.75, 1.25), k: [number, number, number] = a.r() < 0.2 ? [244, 214, 140] : [178 * c, 128 * c, 48 * c]; hs.push({ pts: [p, [p[0] + Math.cos(u) * d, p[1] + Math.sin(u) * d, p[2] - w * d * 0.8]], a: 0.95, l: 1, c: [Math.min(255, k[0]), Math.min(255, k[1]), Math.min(255, k[2])], w: a.r() < 0.4 ? 2 : 1 }); };
  if (!caido) for (const b of t.brazos) for (const d of b.dedos) for (let i = 0; i < 6; i++) { const k = Math.floor(a.r() * (d.length - 1)), p = mz(d[k], d[k + 1], a.r()); hoja([p[0] + az(a, 1), p[1] + az(a, 1), p[2] + az(a, 1)], 1); }
  for (let i = 0; i < 90; i++) { const w = a.r() * TAU, d = 34 * Math.sqrt(a.r()); hoja([Math.cos(w) * d + (caido ? -18 : 0), Math.sin(w) * d * 0.9 + (caido ? 10 : 0), 0.4], 0); }
  if (v === 'con_frutos') { const T = [...t.puntas].filter((p) => p[2] > 40); for (let i = 0; i < 13 && T.length; i++) { const p = T[Math.floor(a.r() * T.length)], l = en(a, 5, 13), q: V3 = [p[0] + az(a, 1), p[1] + az(a, 1), p[2] - l]; hs.push({ pts: [p, q], a: 0.8, l: 0.5, c: [120, 84, 34] }); g.masa([g.bu([q[0], q[1], q[2] - 2.2], [1.9, 1.9, 2.5]), g.bu([q[0], q[1], q[2] - 0.4], [1, 1, 1.3])], { mat: 'at_fruto', suave: 0.8 }); hs.push({ pts: [[q[0], q[1], q[2] - 4.6], [q[0], q[1], q[2] - 4.6 - en(a, 1.5, 5)]], a: 0.8, l: 1, c: [226, 96, 24], brasa: true }); } }
  return { ps, hs, luz: v === 'con_frutos' ? { c: [0, 0, 84], r: 84, color: '#f0a040' } : undefined, tras: (r) => sangreVetas(r) };
}
/** Hilos de sangre seca que bajan por las vetas del oro. */
function sangreVetas(r: Render) {
  const W = r.img.w, H = r.img.h, D = r.img.data, A = r.alt!.data, N = r.rel!.data, [ax, ay] = r.ancla;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = (y * W + x) * 4; if (D[b + 3] !== 255 || A[b + 3] !== 255 || N[b + 3] !== 255) continue; const z = A[b] + A[b + 1] / 255; if (z < 1) continue; const sx = x - ax, s2 = 2 * (y - ay + KZ * z), X = (s2 + sx) / 2, Y = (s2 - sx) / 2, n = Math.abs(ruido(X * 0.3 + 7, Y * 0.3, z * 0.05 + 2) - 0.5), w = 0.028 * Math.max(0, (ruido(X * 0.05, Y * 0.05, z * 0.03 + 4) - 0.42) * 3.4); if (n > w) continue; const k = 0.8 * (1 - n / w * 0.4); D[b] += (74 - D[b]) * k; D[b + 1] += (10 - D[b + 1]) * k; D[b + 2] += (10 - D[b + 2]) * k; }
}
void comba;
