// Los hongos que comen muertos (25 dic 2026): antes, sombreros morados y rojos de cuento. Ahora el tronco podrido con sus repisas que gotean, el matacandil que se deshace en tinta,
// el diente que sangra (existe, y sangra) y en las cuevas las medusas de luz: campanas negras con las láminas encendidas y los hilos que cuelgan. Mismos nombres, variantes y huella.
import { type Arma } from '../objeto';
import { hash3, KZ, ruido, type Comp, type Render, type V3 } from '../render';
import { G, calavera, costillar, huesoLargo, huesos, matas, musgo, raiz } from '../kit_muerte';
import { propio } from './arboles_muertos';
import { garra } from './arbol_garra';
import { comba, mz, type Hilo } from './seda';
import type { Tejido } from './telaranas';

const TAU = Math.PI * 2, az = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k, en = (a: Arma, x: number, y: number) => x + a.r() * (y - x);
type C3 = [number, number, number];
const TINTA: C3 = [14, 11, 15], MICELIO: C3 = [176, 166, 142];
/** Una repisa de hongo pegada al tronco: abanico de lóbulos en capas (pardo quemado, tierra, ocre gris y el canto de hueso), los poros abajo y la baba negra que gotea del canto. */
function repisa(a: Arma, g: G, hs: Hilo[], p: V3, w: number, R: number, gotea: number) {
  const k = g.sub(p[0], p[1], p[2], (w * 180) / Math.PI, -10 + az(a, 8), 'y'), e = R * 0.17 + 0.5, n = Math.max(5, Math.round(R * 0.9)), lob = Array.from({ length: n }, (_, i) => ({ t: ((i + 0.5) / n - 0.5) * 3.3 + az(a, 0.1), r: en(a, 0.84, 1.1), z: az(a, e * 0.35) }));
  const capa = (f: number, z: number, h: number, mat: string, tono = 0) => k.masa([k.bu([R * 0.12, 0, z], [R * 0.62 * f, R * 0.74 * f, h]), ...lob.map((l) => k.bu([R * 0.1 + Math.cos(l.t) * R * 0.72 * l.r * f, Math.sin(l.t) * R * 0.8 * l.r * f, z + l.z], [R * 0.33 * f, (R * 2.2 * f) / n + 0.5, h], { giro: (l.t * 180) / Math.PI }))], { mat, suave: 1.1, tono });
  capa(1, 0, e * 0.72, 'hg_canto', -0.06 + az(a, 0.05)); capa(0.93, -e * 0.55, e * 0.8, 'hg_poros'); capa(0.9, e * 0.3, e * 0.75, 'hg_ocre', 0.02); capa(0.74, e * 0.58, e * 0.75, 'hg_centro', 0.16); capa(0.58, e * 0.85, e * 0.78, 'hg_ocre', -0.16); capa(0.4, e * 1.15, e * 0.85, 'hg_centro', -0.02);
  for (let i = 0, m = Math.round(R * gotea * 0.62); i < m; i++) { const l = lob[Math.floor(a.r() * n)], q = k.P(R * 0.1 + Math.cos(l.t) * R * 1.0 * l.r, Math.sin(l.t) * R * 1.06 * l.r, -e * 0.5), c = en(a, 2, 10) * (a.r() < 0.25 ? 1.8 : 1); hs.push({ pts: [q, [q[0], q[1], Math.max(0.2, q[2] - c)]], a: en(a, 0.7, 1), l: 0.1, c: TINTA, w: a.r() < 0.22 ? 2 : 1 }); }
}
/** `arb_arbol_hongo`: un tronco partido que se come entero una escalera de repisas. */
export function arbolHongo(v: string): Tejido {
  const a = propio('hongos', v), { ps, g } = raiz(a), hs: Hilo[] = [], K = v === 'joven' ? 0.62 : v === 'viejo' ? 1.18 : 1, t = garra(g, 118 * K, 12.5 * K, { tor: 0.7, brazos: v === 'viejo' ? 2 : 1, partido: true, L: 1.05, fino: 0.55, inclina: v === 'viejo' ? 0.22 : 0.1, mat: 'am_podrida' }), n = v === 'joven' ? 6 : v === 'viejo' ? 14 : 11, top = t.tronco[7][2];
  const en1 = (z: number) => { const k = Math.max(0, Math.min(0.999, z / top)) * 7, i = Math.floor(k); return { c: mz(t.tronco[i], t.tronco[i + 1], k - i), r: t.radio(z / top) }; };
  // suben en espiral por la cara que se ve; abajo las grandes
  for (let i = 0; i < n; i++) { const f = i / n, z = (0.1 + f * 0.92) * top + az(a, 2), { c, r } = en1(z), w = 0.8 + Math.sin(i * 2.4 + a.r()) * 1.25, R = (15 - f * 7.5) * K * en(a, 0.75, 1.12); repisa(a, g, hs, [c[0] + Math.cos(w) * r * 0.72, c[1] + Math.sin(w) * r * 0.72, z], w, R, 0.9); if (a.r() < 0.5) repisa(a, g, hs, [c[0] + Math.cos(w + 0.5) * r * 0.75, c[1] + Math.sin(w + 0.5) * r * 0.75, z - R * 0.55], w + 0.5, R * 0.55, 0.5); }
  // el micelio que cuelga y el que ya agarró el piso
  for (let i = 0; i < 46 * K; i++) { const z = en(a, 0.3, 1) * top, { c, r } = en1(z), w = 0.8 + az(a, 1.7), p: V3 = [c[0] + Math.cos(w) * (r + 0.6), c[1] + Math.sin(w) * (r + 0.6), z], l = en(a, 4, 18); hs.push({ pts: [p, [p[0] + az(a, 1), p[1] + az(a, 1), Math.max(0, z - l)]], a: en(a, 0.2, 0.55), l: 0.6, c: MICELIO }); }
  for (let i = 0; i < 150 * K; i++) { const w = a.r() * TAU, d = en(a, 8, 30) * K, u = w + az(a, 0.7), l = en(a, 3, 11), p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.2]; hs.push({ pts: [p, [p[0] + Math.cos(u) * l, p[1] + Math.sin(u) * l, 0.2]], a: en(a, 0.1, 0.34), l: 0.6, c: MICELIO }); }
  // lo que abonó: el cráneo que ya es del tronco y los chicos que salieron de él
  if (v !== 'joven') { const s = g.sub(19 * K, 14 * K, 0, 34); calavera(s, 4.2); for (let i = 0; i < 5; i++) matacandil(a, s.sub(-3 + az(a, 5), -4 + az(a, 6), 0), hs, en(a, 8, 15), en(a, 1.9, 2.9), az(a, 0.25), 'hg_palido', 0.6); huesoLargo(g, [25 * K, 4, 1], [31 * K, 11, 1.1], 1); }
  musgo(g.sub(0, 0, 0, 40), 5, -7, 7, 11 * K, 1, 16, 'abo_musgo'); matas(g, 5, 19 * K, 16 * K); return { ps, hs };
}
/** El matacandil: pie alto, campana desflecada que se derrite en tinta desde el borde. `der` cuánto se deshizo. */
function matacandil(a: Arma, g: G, hs: Hilo[], h: number, R: number, lad: number, mat: string, der: number) {
  const H = h * 0.62, tr: V3[] = []; for (let i = 0; i <= 5; i++) { const t = i / 5; tr.push([lad * h * t * t, lad * h * 0.35 * t, h * t]); } const cs: Comp[] = []; for (let i = 1; i <= 5; i++) cs.push(g.hu(tr[i - 1], tr[i], R * (0.36 - i * 0.02), R * (0.34 - i * 0.02))); cs.push(g.bu([0, 0, R * 0.2], [R * 0.6, R * 0.6, R * 0.5])); g.masa(cs, { mat, suave: 1, tono: -0.06 }); { const p = tr[2]; g.masa([g.bu(p, [R * 0.55, R * 0.55, R * 0.16])], { mat, tono: 0.04 }); }
  // la campana: angosta arriba, abierta abajo, con las escamas y el borde rajado
  const c = tr[5], zb = c[2] - H * 0.5, bell: Comp[] = []; for (let i = 0; i <= 6; i++) { const t = i / 6, r = R * (0.24 + 0.86 * Math.pow(t, 0.62)); bell.push(g.bu([c[0] - lad * H * t * 0.5, c[1], c[2] + H * 0.5 - t * H], [r, r, H * 0.14])); } g.masa(bell, { mat, suave: R * 0.35 });
  g.masa([g.bu([c[0] - lad * H * 0.5, c[1], zb - H * 0.02], [R * 1.12, R * 1.12, H * 0.09 * (1 + der)])], { mat: 'hg_tinta' });
  for (let i = 0, n = Math.max(5, Math.round(R * 1.3)); i < n; i++) { const w = (i / n) * TAU + az(a, 0.25), l = H * en(a, 0.12, 0.6) * der, p: V3 = [c[0] - lad * H * 0.5 + Math.cos(w) * R * 1.04, c[1] + Math.sin(w) * R * 1.04, zb]; g.masa([g.hu([p[0], p[1], p[2] + H * 0.12], [p[0], p[1], Math.max(0.3, p[2] - l)], R * 0.11 + 0.25, 0.3)], { mat: 'hg_tinta' }); const q = g.P(p[0], p[1], Math.max(0.3, p[2] - l)); if (a.r() < 0.6) hs.push({ pts: [q, [q[0], q[1], Math.max(0.2, q[2] - en(a, 2, 9) * der)]], a: 0.9, l: 0.1, c: TINTA }); }
  // escamas levantadas
  for (let i = 0, n = Math.round(R * 2.4); i < n; i++) { const w = 0.75 + az(a, 1.7), t = en(a, 0.12, 0.85), r = R * (0.24 + 0.86 * Math.pow(t, 0.62)) + 0.4, p = g.P(c[0] - lad * H * t * 0.5 + Math.cos(w) * r, c[1] + Math.sin(w) * r, c[2] + H * 0.5 - t * H); hs.push({ pts: [p, [p[0] + Math.cos(w) * 1.2, p[1] + Math.sin(w) * 1.2, p[2] - en(a, 1, 2.6)]], a: 0.7, l: 0.5, c: a.r() < 0.5 ? [86, 72, 54] : [214, 202, 176] }); }
  // el charco que deja
  if (der > 0.7) for (let i = 0; i < R * 9; i++) { const w = a.r() * TAU, d = R * 1.5 * Math.sqrt(a.r()), p = g.P(Math.cos(w) * d, Math.sin(w) * d, 0.15); hs.push({ pts: [p, [p[0] + az(a, 3), p[1] + az(a, 1.5), 0.15]], a: 0.55, l: 0.1, c: TINTA }); }
}
/** `arb_hongo_gigante`: `palido` el corro de matacandiles, `pardo` las repisas que se comen un muerto, `rojo` el diente que sangra. */
export function hongoGigante(v: string): Tejido {
  const a = propio('gigante', v), { ps, g } = raiz(a), hs: Hilo[] = [];
  if (v === 'palido') { for (const [x, y, h, R, l, d] of [[-7, -7, 60, 9.5, 0.1, 1.1], [9, -10, 44, 7.6, -0.14, 0.9], [-14, 7, 36, 6.6, 0.18, 1.2], [5, 7, 27, 5.6, 0.08, 0.7], [15, 5, 19, 4.4, -0.2, 0.9], [-3, 15, 13, 3.2, 0.2, 0.6], [18, -4, 12, 3, 0.15, 0.6]] as const) matacandil(a, g.sub(x, y, 0, az(a, 40)), hs, h, R, l, 'hg_palido', d); huesos(g, 4, 12, 8, 8, 14, 0.9, 4); }
  else if (v === 'pardo') { // el que se sentó a descansar
    const s = g.sub(-4, -4, 0, 46); s.masa([s.hu([-4, 0, 6], [-1, 0, 22], 6, 7), s.bu([0.5, 0, 26], [5.5, 9, 4]), s.hu([0, 5, 5], [15, 7, 11], 3.4, 2.6), s.hu([15, 7, 11], [22, 7, 2], 2.4, 1.8), s.hu([0, -5, 5], [14, -7, 10], 3.4, 2.5), s.hu([14, -7, 10], [23, -9, 2], 2.4, 1.8), s.hu([0, 9, 25], [7, 11, 14], 2.2, 1.7), s.hu([7, 11, 14], [14, 7, 12], 1.6, 1.2)], { mat: 'am_podrida', suave: 2.4, tono: 0.06 }); calavera(s.sub(2.6, -1.5, 29, -14, 16, 'y'), 4.6, 'mu_hueso', true, 0.1); costillar(s.sub(4.5, 0, 17, 0, 78, 'y'), 4);
    for (const [x, y, z, w, R] of [[1, 8, 24, 1.1, 8.4], [-1, -9, 21, -0.9, 7.6], [4, 5, 11, 0.9, 6.2], [-3, 0, 30, 2.8, 6], [11, -7, 9, -0.7, 5.6], [13, 8, 9, 0.9, 5], [-2, 9, 15, 1.5, 5.4], [20, -8, 4, 0.2, 3.6]] as const) repisa(a, s, hs, [x, y, z], w, R, 0.8);
    for (let i = 0; i < 90; i++) { const p = s.P(en(a, -4, 16), az(a, 9), en(a, 3, 27)), u = a.r() * TAU, l = en(a, 6, 20); hs.push({ pts: comba(p, [p[0] + Math.cos(u) * l, p[1] + Math.sin(u) * l, Math.max(0.2, p[2] - en(a, 5, 26))], 1.5), a: en(a, 0.12, 0.42), l: 0.6, c: MICELIO }); }
  } else { // almohadas de carne pálida con la sangre que les brota
    const L: [number, number, number][] = [[-6, -6, 15], [9, -7, 11], [-11, 8, 10], [5, 7, 9], [16, 5, 6], [-2, 17, 5]]; for (const [x, y, R] of L) { const h = R * 0.62, cs: Comp[] = [g.bu([x, y, h * 0.7], [R, R * 0.94, h])]; for (let i = 0; i < 9; i++) { const w = a.r() * TAU, d = R * en(a, 0.45, 0.95); cs.push(g.bu([x + Math.cos(w) * d, y + Math.sin(w) * d * 0.94, h * en(a, 0.5, 1.15)], [R * en(a, 0.22, 0.4), R * en(a, 0.22, 0.4), R * en(a, 0.16, 0.32)])); } g.masa(cs, { mat: 'hg_carne', suave: 1.8, tono: az(a, 0.05) });
      for (let i = 0; i < R * 1.7; i++) { const w = a.r() * TAU, d = R * 0.92 * Math.sqrt(a.r()), X = x + Math.cos(w) * d, Y = y + Math.sin(w) * d * 0.94, z = h * 0.7 + h * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) + R * 0.06, r = 0.6 + 1.5 * a.r() ** 2; g.esf(X, Y, z, r, { mat: 'hg_gota' }); if (a.r() < 0.45 && Math.cos(w) + Math.sin(w) > 0) { const p = g.P(X + 0.8, Y + 0.8, z); hs.push({ pts: [p, [p[0] + Math.cos(w) * R * 0.35, p[1] + Math.sin(w) * R * 0.35, Math.max(0.2, z - h * 0.8)]], a: 0.8, l: 0.4, c: [112, 14, 16] }); } } }
    for (let i = 0; i < 190; i++) { const w = a.r() * TAU, d = en(a, 9, 27), p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.15]; hs.push({ pts: [p, [p[0] + az(a, 5), p[1] + az(a, 3), 0.15]], a: en(a, 0.2, 0.6), l: 0.3, c: [58 + az(a, 18), 8, 10] }); } calavera(g.sub(19, 13, 0, 24), 3.8); huesoLargo(g, [-19, 14, 1], [-11, 20, 1], 1);
  }
  matas(g, 5, 22, 18); musgo(g.sub(0, 0, 0, 30), 4, -14, 14, 12, 0.5, 2, 'abo_musgo'); return { ps, hs };
}
/** `arb_hongos`: `palidos` matacandiles chicos, `pardos` campanitas de tumba, `rojos` los dedos del diablo (salen de un huevo, y la mugre negra que llevan huele a muerto). */
export function corroHongos(v: string): Tejido {
  const a = propio('corro', v), { ps, g } = raiz(a), hs: Hilo[] = [];
  if (v === 'palidos') for (const [x, y, h, R, l, d] of [[-4, -4, 21, 4, 0.12, 1.1], [5, -3, 15, 3.2, -0.2, 0.8], [-6, 5, 12, 2.7, 0.25, 1], [3, 5, 9, 2.2, 0.1, 0.6], [9, 4, 6, 1.7, -0.3, 0.6]] as const) matacandil(a, g.sub(x, y, 0, az(a, 40)), hs, h, R, l, 'hg_palido', d);
  else if (v === 'pardos') for (let i = 0; i < 13; i++) { const w = a.r() * TAU, d = 9 * Math.sqrt(a.r()), x = Math.cos(w) * d, y = Math.sin(w) * d * 0.9, h = en(a, 6, 15), R = en(a, 1.4, 2.9), l = az(a, 0.35), top: V3 = [x + l * h * 0.5, y + az(a, 1.5), h]; g.masa([g.hu([x, y, 0], [x + l * h * 0.1, y, h * 0.55], 0.75, 0.65), g.hu([x + l * h * 0.1, y, h * 0.55], top, 0.65, 0.6)], { mat: 'am_podrida', suave: 0.4, tono: 0.12 }); g.masa([g.bu([top[0], top[1], h + R * 0.5], [R * 0.45, R * 0.45, R * 0.5]), g.bu([top[0], top[1], h + R * 0.12], [R * 0.85, R * 0.85, R * 0.5]), g.bu([top[0], top[1], h - R * 0.22], [R * 1.05, R * 1.02, R * 0.3])], { mat: i % 3 ? 'hg_ocre' : 'hg_centro', suave: 0.9, tono: 0.08 + az(a, 0.08) }); for (let k = 0; k < 5; k++) { const u = 0.8 + az(a, 1.5), p = g.P(top[0] + Math.cos(u) * R, top[1] + Math.sin(u) * R, h - R * 0.4); hs.push({ pts: [p, [p[0], p[1], p[2] - en(a, 0.8, 2.8)]], a: 0.7, l: 0.6, c: MICELIO }); } }
  else for (const [x, y, n, H] of [[-3, -3, 5, 17], [6, 4, 4, 11], [-7, 7, 3, 8]] as const) {
    g.masa([g.bu([x, y, 0.8], [3.2, 3, 2.2]), g.bu([x + 1.6, y + 1.3, 1.8], [1.6, 1.4, 1.3]), g.bu([x - 1.5, y + 1.5, 1.7], [1.4, 1.5, 1.2])], { mat: 'hg_carne', suave: 0.8 });
    for (let i = 0; i < n; i++) { const w = (i / n) * TAU + 0.5 + az(a, 0.25), pts: V3[] = []; for (let k = 0; k <= 6; k++) { const t = k / 6, r = H * (0.06 + 0.62 * Math.sin(t * 2.5) * 0.62), z = H * (t * 1.12 - 0.42 * t * t); pts.push([x + Math.cos(w + t * 0.5) * r, y + Math.sin(w + t * 0.5) * r, 1.6 + z]); } const cs: Comp[] = []; for (let k = 1; k <= 6; k++) cs.push(g.hu(pts[k - 1], pts[k], 1.35 * (1 - (k - 1) * 0.12), 1.35 * (1 - k * 0.12))); g.masa(cs, { mat: 'hg_dedo', suave: 0.4 }); for (let k = 0; k < 9; k++) { const t = en(a, 0.35, 1) * 5.99, j = Math.floor(t), p = mz(pts[j], pts[j + 1], t - j), q = g.P(p[0] + az(a, 0.8) + 0.6, p[1] + az(a, 0.8) + 0.6, p[2] + 0.6); hs.push({ pts: [q, [q[0] + az(a, 1.2), q[1], q[2] - en(a, 0.3, 1.6)]], a: 0.95, l: 0.1, c: TINTA, w: a.r() < 0.4 ? 2 : 1 }); } }
  }
  for (let i = 0; i < 46; i++) { const w = a.r() * TAU, d = en(a, 3, 13), u = w + az(a, 0.8), l = en(a, 2, 6), p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.2]; hs.push({ pts: [p, [p[0] + Math.cos(u) * l, p[1] + Math.sin(u) * l, 0.2]], a: en(a, 0.1, 0.32), l: 0.6, c: MICELIO }); }
  matas(g, 3, 10, 9); return { ps, hs };
}
const LUZ: Record<string, { c: C3; h: C3; hex: string }> = { azul: { c: [92, 178, 244], h: [214, 240, 255], hex: '#5aaef0' }, verde: { c: [84, 214, 140], h: [212, 255, 226], hex: '#5ad88e' }, ambar: { c: [240, 172, 74], h: [255, 236, 190], hex: '#f0b050' } };
/** `cue2_hongo_gigante` (6 cuadros): medusas de cueva. Campanas de noche, las láminas encendidas por debajo y los hilos de luz que se mecen. */
const GRANDES: number[][] = [[-6, -8, 78, 15, 0.1], [12, -5, 56, 11, -0.16], [-15, 7, 44, 9.5, 0.2], [5, 9, 30, 7, 0.12], [18, 8, 20, 5, -0.2], [-6, 18, 14, 3.6, 0.25]];
export const hongoCueva = (v: string, f: number): Tejido => medusas(v, f, propio('medusa', v), GRANDES, 128);
/** `cue2_hongos_luz`: la misma familia recién nacida, una alfombra de medusas chicas sobre alguien. */
export function alfombraLuz(v: string): Tejido {
  const a = propio('alfombra', v), L: number[][] = []; for (let i = 0; i < 90 && L.length < 17; i++) { const w = a.r() * TAU, d = 21 * Math.sqrt(a.r()), x = Math.cos(w) * d, y = Math.sin(w) * d * 0.9, R = 2 + 3.6 * a.r() ** 1.6; if (L.some((q) => Math.hypot(q[0] - x, q[1] - y) < (q[3] + R) * 0.95)) continue; L.push([x, y, R * en(a, 2.4, 4.6), R, az(a, 0.3)]); }
  const t = medusas(v, 1, a, L, 92, true), s = new G(a, t.ps); costillar(s.sub(3, -3, 0, 24), 5); huesoLargo(s, [14, 5, 1], [21, -1, 1], 0.95); return t;
}
function medusas(v: string, f: number, a: Arma, LISTA: number[][], alcance: number, chicas = false): Tejido {
  const { ps, g } = raiz(a), hs: Hilo[] = [], L = LUZ[v] ?? LUZ.azul, ph = (f / 6) * TAU, casc: { c: V3; R: number }[] = [];
  for (const [i, [x, y, h, R, l]] of LISTA.entries()) {
    const m = Math.sin(ph + i * 1.7) * 0.012 * h, tr: V3[] = []; for (let k = 0; k <= 6; k++) { const t = k / 6; tr.push([x + l * h * t * t * 0.55 + m * t * t, y + Math.sin(t * 3 + i) * h * 0.035, h * t]); } const cs: Comp[] = []; for (let k = 1; k <= 6; k++) cs.push(g.hu(tr[k - 1], tr[k], R * (0.17 - k * 0.012) + 0.35, R * (0.16 - k * 0.012) + 0.3)); cs.push(g.bu([x, y, 0.5], [R * 0.36, R * 0.36, R * 0.2])); g.masa(cs, { mat: 'hg_tallo', suave: 1 });
    // el sombrero: una campana baja con el pezón arriba y el ruedo vencido, y debajo la boca de láminas
    const c = tr[6], b: Comp[] = [g.bu([c[0], c[1], c[2] + R * 0.5], [R * 0.24, R * 0.24, R * 0.3])]; for (let k = 0; k <= 9; k++) { const t = k / 9, r = R * (0.3 + 0.7 * Math.pow(t, 0.62)); b.push(g.bu([c[0], c[1], c[2] + R * (0.36 - t * 0.6)], [r, r * 0.97, R * 0.2])); } g.masa(b, { mat: 'hg_noche', suave: R * 0.3 }); casc.push({ c: g.P(c[0], c[1], c[2] - R * 0.36), R });
    const zb = c[2] - R * 0.4; for (let k = 0, n = Math.round(R * 5.4); k < n; k++) { const w = (k / n) * TAU, r0 = R * 0.12, r1 = R * 0.95, q = 0.55 + 0.45 * Math.sin(k * 2.1 + ph); hs.push({ pts: [g.P(c[0] + Math.cos(w) * r0, c[1] + Math.sin(w) * r0, zb - R * 0.02), g.P(c[0] + Math.cos(w) * r1, c[1] + Math.sin(w) * r1, zb)], a: 0.55 + 0.3 * q, l: 1, c: k % 3 ? L.c : L.h, brasa: true }); }
    // el ruedo que prende y los hilos que cuelgan
    for (let k = 0, n = Math.round(R * 3.2); k < n; k++) { const w = (k / n) * TAU, p = g.P(c[0] + Math.cos(w) * R * 1.0, c[1] + Math.sin(w) * R * 0.97, zb + R * 0.02); hs.push({ pts: [p, [p[0], p[1], p[2] - 0.6]], a: 0.8, l: 1, c: k % 4 ? L.c : L.h, brasa: true }); }
    for (let k = 0, n = Math.round(R * 1.5); k < n; k++) { const w = a.r() * TAU, l1 = Math.min(zb - 2, R * en(a, 0.7, 2.3)), p = g.P(c[0] + Math.cos(w) * R * en(a, 0.55, 0.98), c[1] + Math.sin(w) * R * en(a, 0.55, 0.96), zb), s = Math.sin(ph + w * 2 + i) * 1.6, pts: V3[] = []; if (l1 < 2) continue; for (let e = 0; e <= 4; e++) { const t = e / 4; pts.push([p[0] + s * t * t + Math.sin(t * 5 + w) * 0.5, p[1] - s * t * t * 0.6, p[2] - l1 * t]); } const al = en(a, 0.35, 0.75); hs.push({ pts: pts.slice(0, 3), a: al, l: 1, c: L.c, brasa: true }, { pts: pts.slice(2), a: al * 0.55, l: 1, c: L.c, brasa: true }); if (a.r() < 0.4) { const e = pts[4]; hs.push({ pts: [e, [e[0], e[1], e[2] - 0.7]], a: 0.95, l: 1, c: L.h, brasa: true }); } }
    // motas de luz en el lomo
    for (let k = 0; k < R * 0.9; k++) { const w = 0.8 + az(a, 1.5), t = en(a, 0.25, 0.95), r = R * (0.34 + 0.66 * Math.pow(t, 0.7)) + 0.5, p = g.P(c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r, c[2] + R * (0.34 - t * 0.62) + 0.6); hs.push({ pts: [p, [p[0] + 0.5, p[1], p[2]]], a: 0.35 + 0.5 * Math.max(0, Math.sin(ph + k * 2.3)), l: 1, c: L.c, brasa: true }); }
  }
  // esporas que caen y se apagan
  for (let i = 0; i < (chicas ? 9 : 26); i++) { const q = casc[i % casc.length], w = a.r() * TAU, d = q.R * en(a, 0.2, 1.5), t = (a.r() + f / 6) % 1, z = q.c[2] * (1 - t), p: V3 = [q.c[0] + Math.cos(w) * d + Math.sin(t * 6 + i) * 2, q.c[1] + Math.sin(w) * d, z]; if (z < 1) continue; hs.push({ pts: [p, [p[0] + 0.3, p[1], p[2]]], a: 0.85 * Math.sin(t * Math.PI), l: 1, c: a.r() < 0.4 ? L.h : L.c, brasa: true }); }
  const s = g.sub(chicas ? -13 : 14, chicas ? 13 : 17, 0, 30); calavera(s, 3.6); musgo(g.sub(0, 0, 0, 30), 5, -16, 16, 12, 0.5, 3, 'abo_musgo');
  return { ps, hs, luz: { c: [-2, 0, chicas ? 10 : 52], r: alcance, color: L.hex }, tras: (r) => alumbrado(r, casc, L.c) };
}
/** La luz de las láminas sobre lo que tienen debajo: los tallos, el piso de al lado y el canto de los sombreros vecinos. */
function alumbrado(r: Render, F: { c: V3; R: number }[], col: C3) {
  const W = r.img.w, H = r.img.h, D = r.img.data, A = r.alt!.data, N = r.rel!.data, [ax, ay] = r.ancla;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = (y * W + x) * 4; if (D[b + 3] !== 255 || A[b + 3] !== 255 || N[b + 3] === 128) continue; const z = A[b] + A[b + 1] / 255, sx = x - ax, s2 = 2 * (y - ay + KZ * z), X = (s2 + sx) / 2, Y = (s2 - sx) / 2, nx = N[b] / 127.5 - 1, ny = N[b + 1] / 127.5 - 1, nz = N[b + 2] / 127.5 - 1; let e = 0;
    for (const { c, R } of F) { const dx = c[0] - X, dy = c[1] - Y, dz = c[2] - z, d = Math.hypot(dx, dy, dz) || 1; if (dz < -R * 0.2) continue; e += Math.max(0, (dx * nx + dy * ny + dz * nz) / d + 0.25) / (1 + (d / (R * 1.5)) ** 2) * 1.05; }
    if (e < 0.02) continue; e = Math.min(1.15, e) * (0.85 + 0.3 * hash3(x, y, 3)); for (let i = 0; i < 3; i++) D[b + i] = Math.min(255, D[b + i] * (1 + e * 0.35) + (255 - D[b + i]) * (col[i] / 255) * e * 0.34);
  }
}
void ruido;
