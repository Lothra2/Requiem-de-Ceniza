// Las telarañas grandes y los capullos, rehechos el 25 dic 2026 (antes: conos apilados con una reja de sogas en medio). Mismos nombres, variantes y huella: los usan la Guarida
// del Hambre, el Nido y la Selva. La roca es la de estratos de penas.ts y la seda, hilo por hilo, la de seda.ts.
import type { Arma, Pieza } from '../objeto';
import { MATERIALES } from '../materiales';
import { bulto, masa, ruido, type Comp, type Render, type V3 } from '../render';
import { G, calavera, costillar, huesoLargo } from '../kit_muerte';
import { macizoSuelto } from './roca_viva';
import { comba, escalar, largo, mz, type Hilo } from './seda';

const TAU = Math.PI * 2, M = MATERIALES;
M.sd_seda = { rampa: ['#191715', '#2b2825', '#413d38', '#59544d', '#736d64', '#8e877c', '#aaa295', '#c4bcae'], ruido: 0.18, escala: 0.7, patron: (p) => (ruido(p[0] * 0.35, p[1] * 0.35, p[2] * 0.9) - 0.5) * 0.3 };
M.sd_momia = { rampa: ['#120d0a', '#231a14', '#382a20', '#4f3d2f', '#665141', '#7e6755', '#96806c'], ruido: 0.35, escala: 0.6, patron: (p) => (ruido(p[0] * 0.9, p[1] * 0.9, p[2] * 0.4) - 0.5) * 0.35 };
/** Piezas, hilos, la luz que echa (en el tamaño final) y un retoque sobre lo ya pintado. */
export interface Tejido { ps: Pieza[]; hs: Hilo[]; luz?: { c: V3; r: number; color: string }; tras?: (r: Render) => void; /** con retoque, igual tiñe la pieza con su luz */ tinta?: boolean }
const az = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k, en = (a: Arma, x: number, y: number) => x + a.r() * (y - x);

/** Piedras sueltas al pie. */
function piedras(a: Arma, ps: Pieza[], n: number, rx: number, ry: number, y0: number) { for (let i = 0; i < n; i++) { const g = a.r() * TAU, x = Math.cos(g) * rx * en(a, 0.4, 1), y = y0 + Math.sin(g) * ry * en(a, 0.4, 1), r = en(a, 1.4, 3.4), pts: V3[] = []; for (let k = 0; k < 9; k++) { const t = a.r() * TAU, f = en(a, 0.65, 1); pts.push([x + Math.cos(t) * r * f, y + Math.sin(t) * r * f * 0.8, k % 3 ? en(a, 0, r * 0.7) : -0.4]); } ps.push(a.poliedro(pts, { mat: 'rv_cueva', tono: az(a, 0.08) })); } }
/** Pilar de roca viva (la misma de las paredes de la cueva, en chico): `dir` es el rumbo de la cara. Devuelve su orilla: el punto de piedra del lado `s` a cada alto (0 a 1). */
export function pilar(ps: Pieza[], sem: string, x: number, y: number, alto: number, k: number, dir: number, s: 1 | -1, sx = 0.8): { alto: number; en: (t: number) => V3; pts: V3[] } {
  const q = escalar(macizoSuelto(sem, alto / k, dir, false).filter((p) => p.mat !== 'rv_junta'), k, [x, y, 0], sx).filter((p) => { if (p.k !== 'conv' || p.resta) return true; let z0 = 1e9, w = 0; for (const u of p.pts) { z0 = Math.min(z0, u[2]); w = Math.max(w, largo(u, p.pts[0])); } return w > 7.5 || z0 < 6; }), pts: V3[] = []; ps.push(...q);
  // los cantos de cada losa, por dentro de su cara: ahí se pega la seda
  for (const p of q) if (p.k === 'conv' && !p.resta) { const c = p.pts.reduce((m, v) => [m[0] + v[0] / p.pts.length, m[1] + v[1] / p.pts.length, m[2] + v[2] / p.pts.length] as V3, [0, 0, 0] as V3); for (const v of p.pts) pts.push([v[0] + (c[0] - v[0]) * 0.12, v[1] + (c[1] - v[1]) * 0.12, v[2] + (c[2] - v[2]) * 0.12]); }
  const top = Math.max(...pts.map((v) => v[2])) * 0.96, F = 14, fila: V3[] = [];
  for (let i = 0; i <= F; i++) { const z = 1.5 + (i / F) * (top - 1.5); let b: V3 | null = null, m = -Infinity; for (const v of pts) { const d = Math.abs(v[2] - z); if (d > top / F * 1.3) continue; const w = v[0] * s + Math.min(6, v[1] - y) * 0.35 - d * 0.5; if (w > m) { m = w; b = v; } } fila.push(b ?? fila[i - 1] ?? [x, y, z]); }
  return { alto: top, pts, en: (t) => { const u = Math.max(0, Math.min(1, t)) * F, i = Math.min(F - 1, Math.floor(u)); return mz(fila[i], fila[i + 1], u - i); } };
}
/**
 * Paño de seda entre dos orillas (`I` y `Dd`, de abajo arriba): cables que cuelgan, hilos que los cruzan, el velo de cientos de hebras tenues que se junta en los rincones,
 * huecos rasgados con sus jirones y los tirantes al piso.
 */
export function pano(a: Arma, hs: Hilo[], I: (v: number) => V3, Dd: (v: number) => V3, o: { cables?: number; cruces?: number; velo?: number; huecos?: [number, number, number, number][]; panza?: number; tirantes?: number; lobulos?: [number, number, number, number][]; baja?: number } = {}) {
  const nc = o.cables ?? 9, panza = o.panza ?? 5, H = o.huecos ?? [], baja = o.baja ?? 9;
  const P = (u: number, v: number): V3 => { const m = mz(I(v), Dd(v), u), c = 4 * u * (1 - u); m[2] -= c * baja * (0.5 + v * 0.8); m[1] += c * panza * Math.sin(v * 2.6); return m; };
  const roto = (u: number, v: number, k = 1) => H.some(([hu, hv, ru, rv]) => ((u - hu) / (ru * k)) ** 2 + ((v - hv) / (rv * k)) ** 2 < 1);
  const linea = (u0: number, v0: number, u1: number, v1: number, al: number, l: number, n = 6, corta = true) => { let t: V3[] = []; const suelta = () => { if (t.length > 1) hs.push({ pts: t, a: al, l }); t = []; }; for (let i = 0; i <= n; i++) { const k = i / n, u = u0 + (u1 - u0) * k, v = v0 + (v1 - v0) * k; if (corta && roto(u, v)) { suelta(); continue; } t.push(P(u, v)); } suelta(); };
  // el velo: hebras cortas y tenues, casi todas a lo largo de los cables, que se juntan contra las orillas y abajo
  const L = o.lobulos ?? [[0.05, 0.6, 0.3, 0.42], [0.96, 0.5, 0.26, 0.4], [0.5, 0.2, 0.42, 0.24]];
  for (let i = 0, n = o.velo ?? 700; i < n; i++) { const [lu, lv, su, sv] = L[Math.floor(a.r() * L.length)], u = lu + (a.r() + a.r() + a.r() - 1.5) * su, v = lv + (a.r() + a.r() + a.r() - 1.5) * sv, g = az(a, 0.55) + (a.r() < 0.28 ? 1.4 : 0), l = en(a, 0.05, 0.17), u1 = u + Math.cos(g) * l, v1 = v + Math.sin(g) * l * 1.3; if (Math.min(u, u1) < 0 || Math.max(u, u1) > 1 || Math.min(v, v1) < 0.01 || Math.max(v, v1) > 1.02) continue; linea(u, v, u1, v1, en(a, 0.05, 0.13), en(a, 0.55, 0.95), 4); }
  // cables y lo que los cruza
  const cab: [number, number][] = []; for (let i = 0; i < nc; i++) { const v = 0.06 + (i + a.r() * 0.7) / nc * 0.95; cab.push([v, Math.max(0.03, Math.min(1.02, v + az(a, 0.16)))]); }
  const vc = (i: number, u: number) => cab[i][0] + (cab[i][1] - cab[i][0]) * u;
  for (let i = 0; i < (o.cruces ?? 46); i++) { const k = Math.floor(a.r() * (nc - 1)), u = a.r(), u1 = Math.max(0, Math.min(1, u + az(a, 0.1))); linea(u, vc(k, u), u1, vc(Math.min(nc - 1, k + 1 + (a.r() < 0.25 ? 1 : 0)), u1), en(a, 0.2, 0.42), en(a, 0.5, 0.85), 4); }
  cab.forEach(([v0, v1], i) => { const f = i === nc - 1 || a.r() < 0.4; linea(0, v0, 1, v1, f ? 0.72 : 0.55, f ? 0.74 : 0.66, 14); if (f) linea(0, v0 + 0.012, 1, v1 + 0.016, 0.3, 0.55, 12); });
  // jirones que cuelgan del borde de lo roto y de los cables bajos
  for (const [hu, hv, ru, rv] of H) for (let i = 0; i < 9; i++) { const g = Math.PI * (0.06 + a.r() * 0.88), u = hu + Math.cos(g) * ru, v = hv + Math.sin(g) * rv; if (u < 0 || u > 1 || v > 1) continue; const p = P(u, v), n = en(a, 3, 13); hs.push({ pts: [p, [p[0] + az(a, 0.8), p[1], p[2] - n * 0.6], [p[0] + az(a, 2), p[1], p[2] - n]], a: en(a, 0.35, 0.7), l: 0.75 }); }
  for (let i = 0; i < 10; i++) { const u = a.r(), k = Math.floor(a.r() * 4), v = vc(k, u); if (roto(u, v)) continue; const p = P(u, v), n = Math.min(p[2] - 0.5, en(a, 3, 12)); if (n < 2) continue; hs.push({ pts: [p, [p[0] + az(a, 1.5), p[1], p[2] - n]], a: en(a, 0.3, 0.55), l: 0.7 }); }
  // tirantes al piso, delante y detrás
  for (let i = 0; i < (o.tirantes ?? 7); i++) { const u = a.r(), p = P(u, vc(Math.floor(a.r() * Math.min(3, nc)), u)), d = (a.r() < 0.7 ? 1 : -1) * en(a, 5, 15); hs.push({ pts: comba(p, [p[0] + az(a, 6), p[1] + d, 0], 1), a: en(a, 0.4, 0.65), l: 0.8 }); }
  return { P, roto };
}
/** La rueda: rayos y espiral que se vence entre rayo y rayo, con sectores rotos. `ex` y `ey` son los ejes del plano. */
export function rueda(a: Arma, hs: Hilo[], c: V3, ex: V3, ey: V3, R: (g: number) => number, o: { rayos?: number; vueltas?: number; rota?: number } = {}) {
  const n = o.rayos ?? 21, nv = o.vueltas ?? 15, gs = Array.from({ length: n }, (_, i) => (i / n) * TAU + az(a, 0.05)), pt = (g: number, r: number): V3 => [c[0] + ex[0] * Math.cos(g) * r + ey[0] * Math.sin(g) * r, c[1] + ex[1] * Math.cos(g) * r + ey[1] * Math.sin(g) * r, c[2] + ex[2] * Math.cos(g) * r + ey[2] * Math.sin(g) * r];
  const mala = new Set<number>(), i0 = Math.floor(a.r() * n); for (let i = 0; i < Math.round(n * (o.rota ?? 0.2)); i++) mala.add((i0 + i) % n);
  for (let i = 0; i < n; i++) { const rr = R(gs[i]); if (mala.has(i) && a.r() < 0.6) { const q = pt(gs[i], rr), w = en(a, 5, 14); hs.push({ pts: [q, [q[0] + az(a, 2), q[1], Math.max(0, q[2] - w)]], a: 0.5, l: 0.8 }); continue; } hs.push({ pts: [pt(gs[i], 0.6), pt(gs[i], rr)], a: 0.5, l: 0.72 }); }
  for (let k = 0; k < nv; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; if ((mala.has(i) || mala.has(j)) && k > 3 && a.r() < 0.93) continue; if (a.r() < 0.045) continue;
    const f0 = 0.07 + ((k + i / n) / nv) * 0.88, f1 = 0.07 + ((k + (i + 1) / n) / nv) * 0.88, p = pt(gs[i], R(gs[i]) * f0), q = pt(gs[j], R(gs[j]) * f1), m = mz(p, q, 0.5), s = 0.06 + 0.05 * a.r(); for (let t = 0; t < 3; t++) m[t] += (c[t] - m[t]) * s; m[2] -= 0.35;
    hs.push({ pts: [p, m, q], a: en(a, 0.36, 0.56), l: en(a, 0.55, 0.85) });
  }
  for (let i = 0; i < 26; i++) { const g = a.r() * TAU, p = pt(g, a.r() * 3.2), q = pt(g + az(a, 1.6), a.r() * 3.2); hs.push({ pts: [p, q], a: 0.4, l: 0.9 }); }
}
/** Vendas de seda alrededor de un cuerpo: `r(t)` da el centro y los radios a cada alto (t de 0 arriba a 1 abajo). */
function vendar(a: Arma, hs: Hilo[], r: (t: number) => { c: V3; rx: number; ry: number }, L: number, dens = 1) {
  const n = Math.round(L * 1.5 * dens); for (let i = 0; i < n; i++) { const t0 = a.r(), inc = az(a, 0.16) + (a.r() < 0.5 ? 0.05 : -0.05), g0 = a.r() * TAU, ar = en(a, 1.6, 4), pts: V3[] = []; for (let k = 0; k <= 9; k++) { const g = g0 + (k / 9) * ar, t = Math.max(0, Math.min(1, t0 + inc * (k / 9 - 0.5))), q = r(t); pts.push([q.c[0] + Math.cos(g) * (q.rx + 0.5), q.c[1] + Math.sin(g) * (q.ry + 0.5), q.c[2]]); } const cl = a.r() < 0.62; hs.push({ pts, a: cl ? en(a, 0.4, 0.75) : en(a, 0.35, 0.6), l: cl ? en(a, 0.75, 1.05) : en(a, 0.12, 0.3), s: true }); }
}
/** Capullo colgado de `top`: una gota envuelta, con su cordón y los tirones que lo cruzan. */
export function capullo(a: Arma, ps: Pieza[], hs: Hilo[], top: V3, cuelga: number, L: number, r: number, desvio = 0) {
  const b: V3 = [top[0] + desvio, top[1] + desvio * 0.4, top[2] - cuelga], per = (t: number) => r * Math.min(1, 0.22 + Math.sin(Math.min(1, t * 1.02) ** 0.72 * Math.PI) * 0.86) * (1 + 0.05 * Math.sin(t * 11 + r * 9)), dx = desvio * 0.25, C = (t: number): V3 => [b[0] + dx * t, b[1] + dx * 0.4 * t, b[2] - t * L];
  const cs: Comp[] = []; for (let i = 0; i <= 9; i++) { const t = i / 9, q = per(t); cs.push(bulto(C(t), [q * (1 + az(a, 0.05)), q * 0.92, (L / 9) * 1.7], {})); }
  ps.push(masa(cs, { mat: 'sd_seda', suave: r * 0.45, tono: az(a, 0.05) })); vendar(a, hs, (t) => ({ c: C(t), rx: per(t), ry: per(t) * 0.92 }), L, r / 4);
  hs.push({ pts: [top, b], a: 0.7, l: 0.7 }); for (let i = 0; i < 5; i++) hs.push({ pts: [[top[0] + az(a, 5), top[1] + az(a, 2), top[2] + az(a, 1)], C(en(a, 0, 0.3))], a: 0.4, l: 0.75 }); for (let i = 0; i < 4; i++) { const p = C(0.98); hs.push({ pts: [p, [p[0] + az(a, 2), p[1], p[2] - en(a, 2, 9)]], a: 0.5, l: 0.7 }); }
  return C;
}
/** Las piezas de un capullo hecho de pie, acostadas en el marco `m`. */
const tumbar = (ps: Pieza[], m: G): Pieza[] => ps.map((p) => (p.k !== 'masa' ? p : masa(p.comps.map((q): Comp => (q.f === 'hueso' ? q : bulto(m.P(...q.c), q.r, { mat: q.mat, tono: q.tono, k: q.k, ejes: [m.D(q.ex), m.D(q.ey), m.D(q.ez)] }))), { mat: p.mat, tono: p.tono, suave: p.suave })));
/** Uno que todavía se reconoce: envuelto hasta el cuello, la cara seca con la boca abierta y un brazo que se zafó. `cabeza` abajo si cuelga de los pies. */
export function presa(a: Arma, ps: Pieza[], hs: Hilo[], o: V3, giro: number, incl: number, k = 1, cab = false, mano = 0) {
  const g0 = new G(a, ps).sub(o[0], o[1], o[2], giro, incl, 'y'), g = cab ? g0.sub(0, 0, 57 * k, 0, 180, 'y').esc(k) : g0.esc(k), cs: Comp[] = [];
  // pies juntos, rodillas, cadera, manos cruzadas sobre el vientre, hombros
  const S: [number, number, number, number][] = [[1, 2.4, 2.2, 0.6], [7, 2.7, 2.9, 0], [16, 3.4, 4.1, 0.7], [26, 4, 5.4, 0], [32, 4.4, 5, 0.6], [40, 4.6, 6.6, 0], [45, 3.6, 6.2, -0.2], [48, 2.2, 2.6, 0]];
  for (const [z, rx, ry, x] of S) cs.push(g.bu([x, 0, z], [rx, ry, 5.2])); g.masa(cs, { mat: 'sd_seda', suave: 2.4 });
  const en1 = (z: number) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < z) i++; const [z0, a0, b0, c0] = S[i], [z1, a1, b1, c1] = S[i + 1], t = Math.max(0, Math.min(1, (z - z0) / (z1 - z0))); return { rx: a0 + (a1 - a0) * t, ry: b0 + (b1 - b0) * t, x: c0 + (c1 - c0) * t }; };
  const loc: Hilo[] = []; vendar(a, loc, (t) => { const z = 48 - t * 47, q = en1(z); return { c: [q.x, 0, z], rx: q.rx + 0.3, ry: q.ry + 0.3 }; }, 48, 0.85); for (const h of loc) hs.push({ ...h, a: h.a * 0.8, l: h.l * 0.88, pts: h.pts.map((p) => g.P(...p)) });
  // la cara: piel seca sobre el hueso, cuencas hondas y la quijada caída
  const c = g.sub(0.4, 0, 48.6, 0, o.length > 3 ? 0 : 24, 'y').esc(1.12); c.masa([c.bu([0.2, 0, 5.2], [3.5, 3, 3.6]), c.bu([1.7, 0, 1.6], [2, 2, 2.4]), c.bu([1.7, 0, -1], [1.8, 1.7, 1.1]), c.bu([2.9, 1.7, 3.5], [0.9, 0.8, 0.8]), c.bu([2.9, -1.7, 3.5], [0.9, 0.8, 0.8]), c.bu([3.6, 0, 3.4], [0.8, 0.6, 1.1])], { mat: 'sd_momia', suave: 0.8 });
  for (const s of [-1, 1]) c.elip(3.3, s * 1.25, 4.6, 0.8, 0.85, 0.75, { mat: 'negro' }); c.elip(3.3, 0, 0.7, 1, 1, 1.7, { mat: 'negro' }); for (let i = 0; i < 7; i++) { const p = c.P(en(a, -3, 1), az(a, 2.9), en(a, 6, 8.5)), n = en(a, 5, 12); hs.push({ pts: [p, [p[0] + az(a, 2), p[1] + az(a, 1), p[2] - n * (cab ? 1 : 0.8)]], a: 0.55, l: 0.12 }); }
  // el brazo zafado
  const m = [g.hu([2, 6, 43], [7.5, 9.5, 36], 1.5, 1.2), g.hu([7.5, 9.5, 36], [14, 9 + mano * 0.5, 42 + mano], 1.25, 0.9), g.bu([15, 9 + mano * 0.6, 43 + mano * 1.2], [1.5, 1.2, 1.5])]; for (let i = 0; i < 4; i++) m.push(g.hu([15.4, 8 + i * 0.75 + mano * 0.6, 43.6 + mano * 1.2], [18.2 - Math.abs(i - 1.5) * 0.6 - mano * 0.4, 7 + i * 1.3 + mano * 0.7, 46.5 - i * 0.7 + mano * 0.7], 0.5, 0.3)); g.masa(m, { mat: 'sd_momia', suave: 0.7 });
  return g;
}

/** `cue_telarana` y `cue2_telarana`: la seda entre dos pilares de roca. */
export function telaCueva(v: string, a: Arma): Tejido {
  const ps: Pieza[] = [], hs: Hilo[] = [], b = v, ancha = b === 'esquina' || b === 'sabana' || b === 'capullos', X = ancha ? 33 : 27, hI = ancha ? en(a, 88, 100) : en(a, 76, 84), hD = ancha ? en(a, 66, 80) : en(a, 58, 66);
  const O1 = pilar(ps, 'tela_i' + b, -X, 2, hI, ancha ? 0.52 : 0.45, 1, 1), O2 = pilar(ps, 'tela_d' + b, X, 3, hD, ancha ? 0.5 : 0.43, 1, -1), I = O1.en, Dd = O2.en;
  if (b === 'esquina' || b === 'entre_rocas') {
    // la rueda, colgada de un marco de cables
    pano(a, hs, I, Dd, { cables: 5, cruces: 8, velo: 420, tirantes: 5, baja: 5, panza: 1, lobulos: [[0.02, 0.75, 0.2, 0.3], [0.99, 0.7, 0.18, 0.3], [0.03, 0.2, 0.18, 0.2]], huecos: [[0.5, 0.48, 0.38, 0.46]] });
    const c: V3 = [az(a, 3), 3.4, (O1.alto + O2.alto) * 0.27], Rr = Math.min(X - 9, c[2] - 3); rueda(a, hs, c, [1, 0, 0], [0, 0, 1], (g) => Rr * (1 + 0.16 * Math.abs(Math.sin(g * 1.5 + 0.6)) + (Math.sin(g) > 0.2 ? 0.2 : 0)), { rota: b === 'esquina' ? 0.24 : 0.12, rayos: ancha ? 23 : 19, vueltas: ancha ? 16 : 13 });
    for (let i = 0; i < 9; i++) { const g = (i / 9) * TAU + 0.2, p: V3 = [c[0] + Math.cos(g) * Rr * 1.1, 3.4, c[2] + Math.sin(g) * Rr * 1.15], q = Math.cos(g) < -0.2 ? I(p[2] / O1.alto + 0.1) : Math.cos(g) > 0.2 ? Dd(p[2] / O2.alto + 0.05) : ([p[0], 3, p[2] < c[2] ? 0 : p[2]] as V3); hs.push({ pts: [p, q], a: 0.6, l: 0.74 }); }
    for (let i = 0; i < 3; i++) { const g = a.r() * TAU, d = Rr * en(a, 0.25, 0.75), p: V3 = [c[0] + Math.cos(g) * d, 4, c[2] + Math.sin(g) * d]; ps.push(a.elipsoide(p[0], p[1], p[2] - 1.4, 1.3, 1.2, 2.2, { mat: 'sd_seda' })); }
  } else if (b === 'sabana') {
    const { P } = pano(a, hs, I, Dd, { cables: 11, cruces: 60, velo: 2200, tirantes: 10, baja: 11, panza: 8, huecos: [[0.63, 0.7, 0.13, 0.12], [0.3, 0.26, 0.1, 0.1]] });
    // lo que quedó prendido: una calavera y sus huesos
    const p = P(0.45, 0.45), g = new G(a, ps); calavera(g.sub(p[0], p[1] + 1, p[2] - 3, 62, 18, 'y'), 3.5); huesoLargo(g, P(0.55, 0.3), P(0.68, 0.36), 0.9); huesoLargo(g, P(0.2, 0.5), P(0.27, 0.36), 0.8); for (let i = 0; i < 16; i++) { const q0 = P(0.45 + az(a, 0.09), 0.45 + az(a, 0.1)), q1 = P(0.45 + az(a, 0.14), 0.45 + az(a, 0.14)); q0[1] += 4.8; q1[1] += 4.8; hs.push({ pts: comba(q0, q1, 0.6), a: 0.42, l: 0.8 }); }
  } else if (b === 'capullos') {
    const { P } = pano(a, hs, I, Dd, { cables: 8, cruces: 30, velo: 900, tirantes: 6, baja: 7, panza: 4, huecos: [[0.5, 0.28, 0.3, 0.26]] });
    for (const [u, w, L, r] of [[0.2, 0.86, 15, 3.6], [0.43, 0.9, 25, 5.4], [0.66, 0.84, 12, 3], [0.82, 0.88, 17, 4]] as const) { const p = P(u, w); capullo(a, ps, hs, [p[0], p[1] + 1.5, p[2]], en(a, 5, 12), L, r, az(a, 1.5)); }
  } else {
    // `con_presa`: uno que se quedó pegado, de pie, con la cara afuera
    pano(a, hs, I, Dd, { cables: 9, cruces: 44, velo: 1300, tirantes: 6, baja: 5, panza: 2, huecos: [] }); const g = presa(a, ps, hs, [1, 7, 6], 52, 5);
    for (let i = 0; i < 40; i++) { const t = a.r(), p = g.P(az(a, 3), az(a, 5), 4 + t * 44), q = (a.r() < 0.5 ? I : Dd)(0.05 + t * 0.8 + az(a, 0.2)); hs.push({ pts: comba(p, q, 1.2), a: en(a, 0.2, 0.55), l: en(a, 0.45, 0.75) }); }
  }
  // al pie: huesos, cascajo y la seda que bajó al piso
  const g = new G(a, ps); calavera(g.sub(en(a, -10, 4), en(a, 12, 15), 0, 40 + az(a, 40), 0), 3.4); huesoLargo(g, [8, 15, 1], [17, 11, 1.2], 0.95); huesoLargo(g, [-17, 12, 1], [-10, 17, 1], 0.85); piedras(a, ps, 9, X + 6, 9, 9);
  for (let i = 0; i < 90; i++) { const x = az(a, X), y = en(a, 2, 15), t = a.r() * TAU, n = en(a, 4, 12); hs.push({ pts: [[x, y, 0.2], [x + Math.cos(t) * n, y + Math.sin(t) * n * 0.5, 0.2]], a: en(a, 0.05, 0.14), l: 0.7 }); }
  return { ps, hs };
}
/** `cue2_capullos` (6 cuadros): `colgados` se mecen, en `suelo` algo late adentro de uno y el `humano` todavía mueve la mano. */
export function capullosCueva(v: string, f: number, a: Arma): Tejido {
  const ps: Pieza[] = [], hs: Hilo[] = [], g = new G(a, ps), on = (k: number) => Math.sin((f / 6) * TAU + k);
  if (v === 'colgados') {
    const O1 = pilar(ps, 'cap_i', -27, -7, 112, 0.46, 1, 1), O2 = pilar(ps, 'cap_d', 27, -13, 92, 0.34, 1, -1), { P } = pano(a, hs, (t) => O1.en(t), (t) => O2.en(t), { cables: 6, cruces: 16, velo: 520, tirantes: 5, baja: 8, panza: 4, huecos: [[0.5, 0.3, 0.42, 0.4]] });
    for (const [u, w, L, r, k] of [[0.16, 0.8, 17, 3.8, 0], [0.4, 0.93, 34, 6, 1.4], [0.66, 0.86, 13, 3.1, 2.6], [0.86, 0.9, 20, 4.4, 4]] as const) { const p = P(u, w); capullo(a, ps, hs, [p[0], p[1] + 2, p[2]], en(a, 5, 12), L, r, on(k) * 1.6); }
  } else if (v === 'humano') {
    const O = pilar(ps, 'cap_h', -9, -11, 86, 0.6, 1, 1), cara = O.pts.filter((p) => p[0] + p[1] > -22 && p[2] > 2); const mano = on(0) * 1.4, q = presa(a, ps, hs, [3, 3, 0], 48, -9, 1, false, mano);
    for (let i = 0, n = 0; i < 700 && n < 90; i++) { const t = a.r(), s = a.r() < 0.5 ? -1 : 1, p = q.P(az(a, 2.5), s * en(a, 1, 5), 3 + t * 46), w = cara[Math.floor(a.r() * cara.length)], d = largo(p, w); if (d > 34 || d < 7 || (w[0] - w[1] - (p[0] - p[1])) * -s < 3) continue; n++; hs.push({ pts: comba(p, [w[0] + 0.4, w[1] + 0.4, w[2]], 0.8), a: en(a, 0.24, 0.58), l: en(a, 0.5, 0.8) }); }
    for (let i = 0; i < 260; i++) { const w = cara[Math.floor(a.r() * cara.length)], u = cara[Math.floor(a.r() * cara.length)]; if (largo(w, u) > 16) continue; hs.push({ pts: [[w[0] + 0.6, w[1] + 0.6, w[2]], [u[0] + 0.6, u[1] + 0.6, u[2]]], a: en(a, 0.08, 0.24), l: 0.75 }); }
  } else {
    for (let i = 0; i < 6; i++) { const t = [3.5, 4.3, 5.2, 2.7, 0.9, 0.2][i] + az(a, 0.15), d = i > 3 ? 17 : en(a, 11, 17), L = en(a, 13, 22) + (i ? 0 : 6), r = en(a, 3, 4.6), late = i === 0 ? 1 + 0.09 * Math.max(0, on(0)) : 1, lo: Hilo[] = [], pz: Pieza[] = []; const tmp: Pieza[] = []; capullo(a, tmp, lo, [0, 0, L], 0, L, r * late, 0); const gi = a.r() * TAU, cx = Math.cos(t) * d - Math.cos(gi) * L * 0.5, cy = Math.sin(t) * d - Math.sin(gi) * L * 0.5, m = new G(a, pz).sub(cx, cy, r * 0.8, (gi * 180) / Math.PI, 84, 'y'); ps.push(...tumbar(tmp, m)); for (const h of lo.slice(0, -9)) hs.push({ ...h, pts: h.pts.map((p) => m.P(...p)) }); }
    presa(a, ps, hs, [21, -13, 5], -34, 80, 1, false, on(1));
    for (let i = 0; i < 160; i++) { const t = a.r() * TAU, d = en(a, 4, 25), n = en(a, 5, 13), u = a.r() * TAU, p: V3 = [Math.cos(t) * d, Math.sin(t) * d, a.r() < 0.3 ? en(a, 1, 6) : 0.2]; hs.push({ pts: [p, [p[0] + Math.cos(u) * n, p[1] + Math.sin(u) * n, 0.2]], a: en(a, 0.08, 0.34), l: 0.72 }); }
  }
  if (v !== 'humano') { calavera(g.sub(en(a, -6, 10), en(a, 15, 19), 0, 40 + az(a, 40), 0), 3.4); huesoLargo(g, [14, 15, 1], [21, 9, 1.2], 0.95); } else { huesoLargo(g, [-14, 13, 1], [-6, 17, 1], 0.9); costillar(g.sub(17, 6, 0, 70), 4); }
  piedras(a, ps, 9, 27, 11, 8); return { ps, hs };
}
/** `sel_capullo`: `colgado` de un arbolito vencido, `suelo` el montón y `roto` el que ya salió. */
export function capulloSelva(v: string, a: Arma, tronco: (g: G) => V3[]): Tejido {
  const ps: Pieza[] = [], hs: Hilo[] = [], g = new G(a, ps);
  if (v === 'colgado') {
    const t = tronco(g), en1 = (k: number) => { const u = Math.min(0.999, k) * (t.length - 1), i = Math.floor(u); return mz(t[i], t[i + 1], u - i); };
    for (const [k, L, r, n] of [[0.62, 17, 4, 8], [0.82, 30, 6, 7], [0.98, 14, 3.4, 9]] as const) { const p = en1(k); capullo(a, ps, hs, [p[0], p[1], p[2] - 1.5], n, L, r, az(a, 1)); }
    for (let i = 0; i < 210; i++) { const k = en(a, 0.4, 1), p = en1(k), q = en1(Math.min(1, Math.max(0.3, k + az(a, 0.3)))); hs.push({ pts: comba(p, [q[0] + az(a, 3), q[1] + az(a, 3), Math.max(1, q[2] - en(a, 2, 20))], 1.5), a: en(a, 0.05, 0.17), l: 0.8 }); }
    for (let i = 0; i < 9; i++) { const p = en1(en(a, 0.4, 1)); hs.push({ pts: comba(p, [p[0] + az(a, 14), p[1] + en(a, 2, 14), 0.3], 1), a: en(a, 0.35, 0.65), l: 0.78 }); }
  } else {
    const roto = v === 'roto'; if (roto) { // la cáscara abierta y lo que dejó adentro
      const S = g.sub(-2, -3, 0, 40, 14, 'y'); for (let i = 0; i < 11; i++) { const w = 0.95 + (i / 10) * 4.4, r = 9.5; S.poli([[Math.cos(w - 0.26) * r, Math.sin(w - 0.26) * r, 0], [Math.cos(w + 0.26) * r, Math.sin(w + 0.26) * r, 0], [Math.cos(w - 0.24) * r * 1.12, Math.sin(w - 0.24) * r * 1.12, 12], [Math.cos(w + 0.24) * r * 1.12, Math.sin(w + 0.24) * r * 1.12, 12], [Math.cos(w) * r * 0.62, Math.sin(w) * r * 0.62, 24 + az(a, 4) - (i < 2 || i > 8 ? 9 : 0)], [Math.cos(w) * (r - 1.6), Math.sin(w) * (r - 1.6), 0]], { mat: 'sd_seda', tono: az(a, 0.06) }); }
      S.elip(0, 0, 1, 8.5, 8.5, 3, { mat: 'hg_tinta', tono: 0.1 }); calavera(S.sub(3.4, 0.5, 2.6, 10, 10, 'y'), 3.8); costillar(S.sub(-1.5, 0, 4, 90, 0), 4); for (let i = 0; i < 120; i++) { const w = 0.8 + a.r() * 4.7, z = en(a, 1, 24), r = 9.5 * (z < 12 ? 1 + z * 0.01 : 1.12 - (z - 12) * 0.042) + 0.6, p = S.P(Math.cos(w) * r, Math.sin(w) * r, z), e = w + az(a, 0.7), q = S.P(Math.cos(e) * r, Math.sin(e) * r, z + az(a, 3)); hs.push({ pts: [p, q], a: en(a, 0.3, 0.6), l: en(a, 0.5, 1), s: true }); }
      for (let i = 0; i < 22; i++) { const w = 0.2 + az(a, 1), p = S.P(Math.cos(w) * 9.6, Math.sin(w) * 9.6, en(a, 6, 20)); hs.push({ pts: [p, [p[0] + az(a, 3), p[1] + az(a, 3), Math.max(0.2, p[2] - en(a, 4, 15))]], a: 0.6, l: 0.8 }); } for (let i = 0; i < 40; i++) { const t = 0.3 + az(a, 0.5), d = en(a, 9, 27), p: V3 = [Math.cos(t) * d, Math.sin(t) * d + 3, 0.2]; hs.push({ pts: [p, [p[0] + az(a, 4), p[1] + az(a, 2), 0.2]], a: 0.5, l: 0.1, c: [18, 22, 14] }); }
    } else { const t = capullosCueva('suelo', 0, a); ps.push(...t.ps); hs.push(...t.hs); }
    for (let i = 0; i < 110; i++) { const t = a.r() * TAU, d = en(a, 4, 24), n = en(a, 5, 13), u = a.r() * TAU, p: V3 = [Math.cos(t) * d, Math.sin(t) * d, 0.2]; hs.push({ pts: [p, [p[0] + Math.cos(u) * n, p[1] + Math.sin(u) * n, 0.2]], a: en(a, 0.06, 0.26), l: 0.72 }); }
  }
  return { ps, hs };
}
