// Las bestias de luz (23 dic 2026). La mordida del lobo eran dos filas de triangulitos, el zarpazo tres rayas finas y el espíritu del roble un árbol de
// calcomanía. Ahora el lobo que muerde es una cabeza de lobo de llama que se cierra sobre el blanco, el oso ruge de frente con las fauces abiertas, las garras
// abren el aire en tajos gruesos que se afinan, y el roble tiene tronco con vetas, ramas, copa de hojas con su luz y una cara que mira.
// Se pinta cada pose una vez (render/forma_luz.ts) y después se copia. `__bestiasPlanas` vuelve a lo de antes.
import { conFormaLuz, dobleDeLuz, pintaLuz, RAMPA_LUZ } from './forma_luz';
import type { Spr } from './raices';
const G = globalThis as any;
export const hayBestias = () => conFormaLuz() && !G.__bestiasPlanas;
type P = [number, number];
const guarda = new Map<string, Spr>(); const deja = (k: string, s: Spr) => { if (guarda.size > 260) guarda.clear(); guarda.set(k, s); return s; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(X, Y) * (1 - a) + h2(X + 1, Y) * a) * (1 - b) + (h2(X, Y + 1) * (1 - a) + h2(X + 1, Y + 1) * a) * b; };
/** ¿Está (x, y) dentro del polígono? */
const en = (p: P[], x: number, y: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const gira = (p: P[], a: number, ox: number, oy: number): P[] => { const c = Math.cos(a), s = Math.sin(a); return p.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]); };
const lz = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ la cabeza del lobo, de perfil (mira a la derecha; el ancla es la bisagra de la boca)
const CAB: P[] = [[34, 1], [36, -3], [34, -6.5], [27, -9], [19, -11], [13, -16], [7, -21], [2, -23], [0, -36], [-8, -26], [-13, -25], [-23, -31], [-21, -21], [-33, -20], [-27, -11], [-40, -3], [-29, 1], [-35, 11], [-23, 9], [-22, 18], [-12, 11], [-7, 15], [-1, 7], [8, 4.5], [18, 3.4], [28, 3]];
const MAN: P[] = [[-5, 5], [8, 6], [20, 6], [29, 4], [32, 6.5], [28, 11], [18, 13], [10, 15], [4, 19], [1, 14], [-8, 16], [-8, 10]];
const DA: P[][] = [[[25.6, 2], [30, 2], [28.6, 13]], [[31, 2], [33.6, 1.6], [32.6, 6.5]], [[19.6, 3], [23.8, 3], [21.8, 8.4]], [[13.6, 3.4], [17.6, 3.4], [15.8, 8]], [[8, 4], [11.8, 4], [10, 7.8]]];
const DB: P[][] = [[[23.4, 6.4], [27.6, 5.6], [25.2, -5]], [[16.6, 6.4], [20.4, 6.4], [18.6, 1.4]], [[10.6, 6.4], [14.2, 6.4], [12.6, 2]]];
/** La cabeza de lobo de llama. `abre` de 0 a 1, `lado` 1 mira a la derecha, `rampa` de forma_luz. */
export function loboDeLuz(abre: number, lado: number, esc: number, rampa: string, fase: number): Spr {
  const ab = Math.round(Math.max(0, Math.min(1, abre)) * 4) / 4, f = ((Math.floor(fase) % 4) + 4) % 4, ek = Math.round(esc * 4) / 4, k = `L|${ab}|${lado}|${ek}|${rampa}|${f}`; const g0 = guarda.get(k); if (g0) return g0;
  const M = 12, ox = Math.ceil(42 * ek) + M, oy = Math.ceil(44 * ek) + M, W = ox + Math.ceil(42 * ek) + M, H = oy + Math.ceil((22 + 30 * ab) * ek) + M, mat = new Uint8Array(W * H), arr = -0.24 * ab, aba = 0.74 * ab, C = gira(CAB, arr, 0, 6), J = gira(MAN, aba, 0, 6), ta = DA.map((p) => gira(p, arr, 0, 6)), tb = DB.map((p) => gira(p, aba, 0, 6)), boca: P[] = [[-3, 5], ...gira([[8, 4.5], [18, 3.4], [30, 3]], arr, 0, 6), ...gira([[29, 5], [20, 7], [6, 8]], aba, 0, 6)], ojo = gira([[8.5, -13.5]], arr, 0, 6)[0], nar = gira([[33.6, -3.4]], arr, 0, 6)[0], ore = gira([[-1, -32], [-6.4, -25], [-1.6, -24]], arr, 0, 6), ca = Math.cos(arr + 0.34), sa = Math.sin(arr + 0.34);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = ((x + 0.5 - ox) / ek), v = (y + 0.5 - oy) / ek; let m = 0;
    if (ab > 0 && en(boca, u, v)) m = 1; const lar = u * 0.93 + v * 0.36, cru = v * 0.93 - u * 0.36, pelo = ruido(lar * 0.13 + 9, cru * 0.72 + 3) * 0.62 + ruido(lar * 0.26 + 2, cru * 1.25) * 0.38; // (mechones largos hacia atrás)
    if (en(J, u, v)) m = !en(J, u - 0.6, v - 2) ? 3 : !en(J, u + 0.6, v + 2.2) ? 5 : pelo < 0.4 ? 5 : 2; for (const t of tb) if (en(t, u, v)) m = 3;
    if (en(C, u, v)) { m = !en(C, u - 1, v - 2.2) ? 3 : !en(C, u + 0.4, v + 2.4) ? 5 : u > 12 ? 2 : pelo > 0.64 ? 3 : pelo < 0.38 ? 5 : 2; if (en(ore, u, v)) m = 1; const ex = (u - ojo[0]) * ca + (v - ojo[1]) * sa, ey = -(u - ojo[0]) * sa + (v - ojo[1]) * ca; if (Math.abs(ex) < 5.4 && ey < 0.4 && ey > -2.6 - 0.1 * ex) m = 1; if (Math.abs(ex) < 4.2 && Math.abs(ey - 0.9) < 1.5 - Math.abs(ex) * 0.22) m = 4; if (Math.hypot(u - nar[0], v - nar[1]) < 1.8) m = 1; if (u > 14 && u < 26 && Math.abs(v + 4.5 + (u - 14) * 0.12 + Math.sin(u * 1.1) * 0.6) < 0.55) m = 5; }
    for (const t of ta) if (en(t, u, v)) m = 3; mat[y * W + (lado > 0 ? x : W - 1 - x)] = m; }
  const c = lz(W, H); pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 7, calor: 0.42, llama: [-0.92 * lado, -0.4], fase: f * 0.8, sombra: (X, Y) => 0.35 - Y / H }); return deja(k, { c, ox: lado > 0 ? ox : W - 1 - ox, oy });
}
/** El mordisco entero en (x, y): la cabeza llega de atrás con las fauces abiertas, se cierra y se deshace hacia adelante. `u` de 0 a 1. */
export function mordisco(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, u: number, esc: number, rampa: string, t: number) {
  const lado = Math.cos(ang) >= 0 ? 1 : -1, lleva = u < 0.3 ? -1 + (u / 0.3) ** 2 : Math.min(1, (u - 0.3) / 0.7) * 0.35, abre = u < 0.2 ? 0.5 + u * 2.5 : u < 0.36 ? 1 - (u - 0.2) / 0.16 : 0, a = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.42), s = loboDeLuz(abre, lado, esc * (0.86 + 0.14 * Math.min(1, u / 0.3)), rampa, t * 14), a0 = ctx.globalAlpha, tb = u > 0.34 && u < 0.52 ? Math.round(Math.sin(t * 95) * 1.5) : 0;
  ctx.globalAlpha = a0 * a; ctx.drawImage(s.c, Math.round(x + lado * (lleva * 34 - 20) * esc * 0.8) - s.ox + tb, Math.round(y - 2 + Math.sin(ang) * lleva * 12) - s.oy); ctx.globalAlpha = a0;
}

// ------------------------------------------------------------------ el lobo que corre, de cuerpo entero
/** Un cuadro del galope (`fase` en vueltas, 0 a 1) mirando a la derecha. El ancla es el piso, bajo el pecho. Las patas se juntan y se estiran, el lomo se arquea, y la crin y la cola
 *  son llama que se queda atrás. */
export function loboCorre(fase: number, esc: number, rampa: string): Spr {
  const f = ((Math.floor(fase * 8) % 8) + 8) % 8, ek = Math.round(esc * 4) / 4, k = `G|${f}|${ek}|${rampa}`; const g0 = guarda.get(k); if (g0) return g0; const ph = (f / 8) * 6.28318, M = 12, ox = Math.ceil(46 * ek) + M, W = ox + Math.ceil(36 * ek) + M, oy = Math.ceil(44 * ek) + M, H = oy + M + 4, mat = new Uint8Array(W * H);
  const est = Math.cos(ph), salto = 3.2 * Math.max(0, Math.sin(ph)) + 1, arco = -2.6 * est, hip: P = [-17 - 1.5 * est, -21 - salto], cen: P = [-3, -23.5 - salto + arco], pec: P = [11 + 1.5 * est, -21 - salto], nuc: P = [20 + est, -29 - salto], cra: P = [24.5 + est, -31 - salto], hoc: P = [35 + est, -27.5 - salto], man: P = [32 + est, -23.6 - salto];
  // las patas: [arranque, ángulo del muslo, ángulo de la caña, largo], las de atrás se pintan más hondas
  const pata = (o: P, a: number, b: number, l: number): P[] => { const r: P = [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l]; return [o, r, [r[0] + Math.sin(b) * l * 0.95, r[1] + Math.cos(b) * l * 0.95], [r[0] + Math.sin(b) * l * 0.95 + 3, r[1] + Math.cos(b) * l * 0.95 + 0.6]]; };
  const del = 0.98 * est, tra = -1.02 * est, pd = [pata([pec[0] + 1, pec[1] + 4], del + 0.12, del - 0.5 + 0.55 * Math.max(0, -est), 10.5), pata([pec[0] - 1.5, pec[1] + 4], del - 0.3, del - 0.95 + 0.5 * Math.max(0, -est), 10.5)], pt = [pata([hip[0] + 1, hip[1] + 3], tra - 0.1, tra - 0.75 + 0.3 * Math.max(0, est), 11), pata([hip[0] + 3, hip[1] + 3], tra + 0.26, tra - 0.4 + 0.3 * Math.max(0, est), 11)];
  const seg = (x: number, y: number, a: P, b: P, ra: number, rb: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - (ra + (rb - ra) * t); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - ox) / ek, v = (y + 0.5 - oy) / ek; let m = 0; const pt1 = (q: P[], g: number) => Math.min(seg(u, v, q[0], q[1], 3.6 * g, 2.1 * g), seg(u, v, q[1], q[2], 2 * g, 1.15 * g), seg(u, v, q[2], q[3], 1.3 * g, 1 * g));
    if (pt1(pd[1], 0.95) < 0 || pt1(pt[1], 1) < 0) m = 5;
    const cola = seg(u, v, [hip[0] - 3, hip[1] - 1], [hip[0] - 15, hip[1] - 4 + 3 * Math.sin(ph + 1)], 2.8, 3.4); const pun = seg(u, v, [hip[0] - 15, hip[1] - 4 + 3 * Math.sin(ph + 1)], [hip[0] - 25, hip[1] - 1 + 5 * Math.sin(ph + 0.4)], 3.2, 0.6); if (cola < 0 || pun < 0) m = pun < 0 ? 5 : 2;
    const cue = Math.min(seg(u, v, hip, cen, 6.6, 5.4), seg(u, v, cen, pec, 5.6, 7.6)), cll = seg(u, v, pec, nuc, 7, 4.8), cab = Math.min(seg(u, v, cra, [28 + est, -30 - salto], 4.7, 3.6), seg(u, v, [28 + est, -30 - salto], hoc, 3, 1.5)), qui = seg(u, v, [25 + est, -26.4 - salto], man, 2, 0.9), d = Math.min(cue, cll, cab);
    if (qui < 0) m = 2; if (d < 0) { const pelo = ruido(u * 0.16 + 5, v * 0.7 + 2) * 0.6 + ruido(u * 0.34, v * 1.3) * 0.4, su = Math.max(0, Math.min(1, (u - 2) / 19)), q = su * su * (3 - 2 * su), bo = (pelo - 0.5) * 7, arr = v + bo < -24.4 - 6.4 * q - salto, aba = v + bo > -17.6 - 9 * q - salto; m = arr ? 3 : aba ? 5 : pelo > 0.66 ? 3 : pelo < 0.36 ? 5 : 2; } else if (u < 21 + est && u > 2 && cll < 3.2 && v < -22 - salto && ruido(u * 0.75 + v * 0.3, 7) > 0.42) m = 2; // (la crin erizada)
    if (pt1(pd[0], 1) < 0 || pt1(pt[0], 1.1) < 0) m = v < hip[1] + 6 ? 2 : u > 6 ? 3 : 2;
    for (const [bx, h] of [[cra[0] - 1.6, 8], [cra[0] - 4.8, 7]]) { const q = (cra[1] - 2.4 - v) / h; if (q > 0 && q < 1 && Math.abs(u - bx + q * 2.6) < 2.1 * (1 - q)) m = 3; }
    if (Math.hypot(u - 27.4 - est, v + 31.4 + salto) < 1.25) m = 4; if (Math.hypot(u - hoc[0] - 0.4, v - hoc[1] + 0.8) < 1) m = 1; if (u > 27 + est && u < 34 + est && v > -26.6 - salto && v < -25 - salto + (34 + est - u) * -0.1) m = Math.floor(u * 0.9) % 2 ? 3 : 1;
    mat[y * W + x] = m; }
  const c = lz(W, H); pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 6, calor: 0.46, llama: [-1, -0.12], fase: f * 0.9 }); return deja(k, { c, ox, oy });
}

// ------------------------------------------------------------------ la cabeza del oso, de frente
/** El oso que ruge. El ancla es el medio de la frente. */
export function osoDeLuz(abre: number, esc: number, rampa: string, fase: number): Spr {
  const ab = Math.round(Math.max(0, Math.min(1, abre)) * 4) / 4, f = ((Math.floor(fase) % 4) + 4) % 4, ek = Math.round(esc * 4) / 4, k = `O|${ab}|${ek}|${rampa}|${f}`; const g0 = guarda.get(k); if (g0) return g0;
  const M = 12, ox = Math.ceil(38 * ek) + M, oy = Math.ceil(36 * ek) + M, W = ox * 2, H = oy + Math.ceil((38 + 22 * ab) * ek) + M, mat = new Uint8Array(W * H), B = 9, cae = 19 * ab, tri = (a: number, v: number, x0: number, w: number, y0: number, l: number) => { const q = (v - y0) / l; return q >= 0 && q <= 1 && Math.abs(a - x0) < w * (1 - q); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - ox) / ek, v = (y + 0.5 - oy) / ek, a = Math.abs(u), an = Math.atan2(v + 6, a); let m = 0; const pua = 1 + 0.1 * Math.abs(Math.sin(an * 9.5)) * (v > -10 ? 1 : 0.25), d = Math.hypot(a / 27, (v + 4) / 24) / pua, baja = v > 10 ? Math.hypot(a / (15.5 + 1.6 * Math.sin(v * 1.7)), (v - 12 - cae * 0.62) / (15 + cae * 0.5)) : 9;
    if (Math.hypot(a - 20, v + 24) < 9) m = Math.hypot(a - 20, v + 23) < 4.6 ? 1 : u < 0 ? 3 : 2; if (d < 1 || baja < 1) { const an2 = Math.atan2(v + 2, u), rr = Math.hypot(u, v + 2), pelo = ruido(an2 * 8.5 + 30, rr * 0.13) * 0.62 + ruido(an2 * 15 + 60, rr * 0.24) * 0.38; m = d > 0.9 && v < 2 ? 3 : (baja < 1 && d >= 1 && baja > 0.82) || (d > 0.86 && v > 4) ? 5 : pelo > 0.66 ? 3 : pelo < 0.38 ? 5 : 2; }
    if (!m) continue; const hoc = Math.hypot(a / 12.5, (v - 4) / 9.5); if (hoc < 1) m = v < 1 && a < 9 ? 3 : 2; if (hoc < 1 && hoc > 0.88) m = 5; if (Math.abs(a - 2.5 - v * 0.05) < 0.6 && v > -16 && v < -6) m = 5;
    const ce = v - (-15.5 + a * -0.42 + 4.6); if (a > 3 && a < 18 && ce > -1.6 && ce < 1) m = 1; const oj = v - (-8.8 - (a - 10) * 0.3); if (a > 5.6 && a < 14.4 && Math.abs(oj) < 1.9 - Math.abs(a - 10) * 0.26) m = 4; if (Math.hypot(a / 6, (v + 2.4) / 3.8) < 1) m = a > 1.4 && a < 4.2 && v > -2.8 && v < -0.4 ? 5 : v < -4.4 ? 3 : 1; if (a < 0.7 && v > 1 && v < B) m = 1;
    if (ab > 0 && v > B - 1.5 + a * 0.12 && v < B + 4 + cae && a < 10.4 - Math.max(0, v - B - cae * 0.5) * 0.3) { m = 1; if (Math.hypot(a / 5.4, (v - B - cae * 0.9) / (cae * 0.42 + 0.1)) < 1) m = 5; if (tri(a, v, 7.4, 2.5, B - 1, 10.5) || tri(a, v, 1.3, 1.25, B - 1, 3.6) || tri(a, v, 3.9, 1.25, B - 1, 3.8)) m = 3; const w = B + 4 + cae - v; if (tri(a, -v, 6.4, 2.1, -(B + 4 + cae), 8.4) || (w < 2.8 && w > 0 && a < 4.4 && (a * 0.8) % 1 > 0.22)) m = 3; } else if (!ab && Math.abs(v - B - a * 0.18) < 0.8 && a < 10) m = 1;
    mat[y * W + x] = m; }
  const c = lz(W, H); pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 8, calor: 0.36, llama: [0, -1], fase: f * 0.8, sombra: (X, Y) => 0.3 - Y / H + (ox - X) / W * 0.6 }); return deja(k, { c, ox, oy });
}

// ------------------------------------------------------------------ el colmillo que vuela
/** Un colmillo de tumba en vuelo: curvo, con su raíz partida, y la llama del ánima que lo empuja. El centro como ancla. */
export function colmilloDeLuz(ang: number, esc: number, rampa: string, fase: number, lado = 1): Spr {
  const st = ((Math.round(ang / (Math.PI / 12)) % 24) + 24) % 24, f = ((Math.floor(fase) % 5) + 5) % 5, ek = Math.round(esc * 4) / 4, k = `C|${st}|${ek}|${rampa}|${f}|${lado}`; const g0 = guarda.get(k); if (g0) return g0; const an = (st * Math.PI) / 12, ca = Math.cos(an), sa = Math.sin(an), R = Math.ceil(17 * ek) + 9, W = R * 2, mat = new Uint8Array(W * W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = (x + 0.5 - R) / ek, dy = (y + 0.5 - R) / ek, a = dx * ca + dy * sa, b0 = (-dx * sa + dy * ca) * lado, v = (a + 11) / 25; if (v < 0 || v > 1) continue; const b = b0 - (v * v * 5.4 - 1.8), w = v < 0.24 ? 4.4 - Math.abs(Math.sin(v * 19)) * 1.2 : 4.5 * Math.pow(1 - (v - 0.24) / 0.76, 0.72); if (Math.abs(b) > w) continue; if (v < 0.13 && Math.abs(b) < 1.1) continue; const q = b / Math.max(0.6, w), luz = -(q * (-sa * lado)) * 0.6 - q * ca * lado; mat[y * W + x] = v > 0.9 ? 3 : Math.abs(v - 0.26) < 0.025 ? 5 : luz > 0.36 ? 3 : luz < -0.42 ? 5 : 2; }
  const c = lz(W, W); pintaLuz(c.getContext('2d')!, mat, W, W, rampa, { aire: 6, calor: 0.62, llama: [-ca, -sa], fase: f * 0.8 }); return deja(k, { c, ox: R, oy: R });
}
// ------------------------------------------------------------------ las garras
/** El zarpazo: `n` tajos gruesos y curvos que se abren de arriba abajo; `u` de 0 a 1 lo corre (abre en el primer quinto, queda abierto y se cierra). */
export function garraDeLuz(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, n: number, esc: number, u: number, rampa: string) {
  const et = u < 0.07 ? 0 : u < 0.15 ? 1 : u < 0.36 ? 2 : u < 0.62 ? 3 : 4, ek = Math.round(esc * 4) / 4, aq = Math.round(ang / 0.2) * 0.2, k = `G|${et}|${n}|${ek}|${aq.toFixed(1)}|${rampa}`; let s = guarda.get(k);
  if (!s) { const L = 34 * ek, M = 11, R = Math.ceil(L + 9 * n * ek * 0.5) + M, W = R * 2, mat = new Uint8Array(W * W), ca = Math.cos(aq), sa = Math.sin(aq), h1 = et === 0 ? 0.42 : et === 1 ? 0.8 : 1, h0 = et === 3 ? 0.1 : et === 4 ? 0.3 : 0;
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) { const dx = X + 0.5 - R, dy = Y + 0.5 - R, a = dx * ca + dy * sa, b = -dx * sa + dy * ca, v = (a / L + 1) / 2; if (v < h0 || v > h1) continue; const vv = (v - h0) / Math.max(0.05, h1 - h0); let m = 0; for (let i = 0; i < n && m !== 3; i++) { const q = i - (n - 1) / 2, lar = 1 - Math.abs(q) * 0.13, vq = (v - 0.5) / lar + 0.5; if (vq < 0 || vq > 1) continue; const c0 = q * 8.4 * ek + Math.sin(vq * Math.PI) * 6.5 * ek + Math.sin(vq * 21 + i * 2) * 0.35, w = (et < 2 ? 3.5 : et === 2 ? 3 : et === 3 ? 2.1 : 1.3) * ek * Math.pow(Math.sin(Math.min(1, Math.max(0, vv)) * Math.PI), 0.62) * (et < 2 ? 0.45 + 0.75 * vv : 1), d = Math.abs(b - c0); if (d < w) m = et < 2 ? (d < w * 0.5 ? 3 : 2) : d < w * 0.45 ? 1 : 3; } mat[Y * W + X] = m; }
    const c = lz(W, W); pintaLuz(c.getContext('2d')!, mat, W, W, rampa, { aire: et < 3 ? 6 : 4, calor: et < 2 ? 0.75 : 0.45 }); s = deja(k, { c, ox: R, oy: R }); }
  const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (u > 0.62 ? Math.max(0, 1 - (u - 0.62) / 0.38) : 1); ctx.drawImage(s.c, Math.round(x) - s.ox, Math.round(y) - s.oy); ctx.globalAlpha = a0;
}

// ------------------------------------------------------------------ el ciervo de la cacería
const ASTAS: [P[], number, number][] = [[[[4, -1], [12, -6], [21, -16], [24, -29], [19, -43]], 2.9, 0.8], [[[8, -3.5], [12, -15], [10, -24]], 2, 0.6], [[[18, -12], [30, -17], [37, -27]], 1.9, 0.6], [[[24, -26], [34, -33], [37, -43]], 1.7, 0.5], [[[23, -34], [14, -40], [10, -50]], 1.5, 0.5]];
/** La calavera de ciervo con su cornamenta, de llama fría o de oro, de frente. El ancla es la frente. */
export function ciervoDeLuz(esc: number, rampa: string, fase: number): Spr {
  const f = ((Math.floor(fase) % 5) + 5) % 5, ek = Math.round(esc * 4) / 4, k = `V|${ek}|${rampa}|${f}`; const g0 = guarda.get(k); if (g0) return g0; const M = 11, ox = Math.ceil(42 * ek) + M, oy = Math.ceil(54 * ek) + M, W = ox * 2, H = oy + Math.ceil(33 * ek) + M, mat = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - ox) / ek, v = (y + 0.5 - oy) / ek, a = Math.abs(u); let m = 0;
    for (const [pts, g0b, g1] of ASTAS) { const n = pts.length - 1; for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((a - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy))), d = Math.hypot(a - ax - dx * q, v - ay - dy * q), w = g0b + (g1 - g0b) * ((i + q) / n); if (d < w) m = Math.max(m, d > w - 0.7 && (u < 0 ? a > ax + dx * q : a < ax + dx * q) ? 3 : 2); } }
    const w = v < -4 ? 0 : v < 4 ? 6.2 + (v + 4) * 0.36 : v < 11 ? 9 - (v - 4) * 0.42 : v < 26 ? 6 - (v - 11) * 0.12 : v < 31 ? 4.2 * Math.sqrt(1 - ((v - 26) / 5) ** 2) : 0; if (a < w) { m = a > w - 1 ? 3 : 2; if (Math.hypot((a - 5.6) / 2.5, (v - 6 - (a - 5.6) * 0.3) / 2.2) < 1) m = Math.hypot(a - 5.4, v - 6.4) < 0.9 ? 4 : 1; else if (Math.hypot(a / 2.1, (v - 24) / 3.6) < 1) m = a < 0.5 ? 5 : 1; else if (a < 0.5 && v > 8 && v < 20) m = 5; else if (v > 27.6 && Math.floor(a * 0.9) % 2) m = 5; else if (a > 3 && Math.abs(v - 12 - (a - 3) * 0.5) < 0.6) m = 5; }
    mat[y * W + x] = m; }
  const c = lz(W, H); pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 7, calor: 0.5, llama: [0, -1], fase: f * 0.8, sombra: (X, Y) => 0.32 - (Y - oy + 20) / H * 0.7 + (ox - X) / W * 0.5 }); return deja(k, { c, ox, oy });
}

// ------------------------------------------------------------------ el roble espíritu
/** El roble del bosque, de luz: raíces que se agarran, tronco con vetas y cara, ramas y la copa en racimos de hojas. El ancla es el pie. */
export function robleDeLuz(fase: number, rampa = 'verde'): Spr {
  const f = ((Math.floor(fase) % 6) + 6) % 6, k = `R|${f}|${rampa}`; const g0 = guarda.get(k); if (g0) return g0; const W = 176, H = 190, ox = 88, oy = 180, im = new ImageData(W, H), o = new Uint32Array(im.data.buffer), R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.verde, I = new Float32Array(W * H).fill(-1), Al = new Float32Array(W * H);
  const palo = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, cur: number, s: number) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5), nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; for (let i = 0; i <= n; i++) { const v = i / n, b = Math.sin(v * Math.PI) * cur + Math.sin(v * 9 + s) * 1.1, cx = x0 + (x1 - x0) * v + (nx / l) * b, cy = y0 + (y1 - y0) * v + (ny / l) * b, w = w0 + (w1 - w0) * v; for (let q = -w; q <= w; q += 0.6) { const X = Math.round(cx + (nx / l) * q), Y = Math.round(cy + (ny / l) * q); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const e = q / Math.max(0.6, w), lado = (nx / l) * e, vt = ruido(e * 2.6 + s, v * n * 0.09 + s * 3); I[Y * W + X] = 2.5 - lado * 1.5 * Math.sign(1) + (vt - 0.5) * 1.8 - (Math.abs(vt - 0.5) < 0.05 ? 1.5 : 0) - Math.abs(e) ** 3 * 0.9; Al[Y * W + X] = 0.92; } } };
  // las raíces, el tronco y las ramas
  for (const [dx, dy, w] of [[-34, 2, 4], [-20, 7, 4.6], [30, 4, 4.2], [16, 8, 4.4], [-46, -3, 2.6], [44, -1, 2.6]]) palo(ox + dx * 0.12, oy - 16, ox + dx, oy + dy - 3, 8, w * 0.4, dx > 0 ? 5 : -5, dx * 0.7); palo(ox - 1, oy - 4, ox + 3, oy - 88, 15, 9, 3, 1);
  const ra: number[][] = [[2, -84, -38, -118, 6.5, 2.4, -7], [3, -86, 40, -120, 6.5, 2.4, 7], [2, -80, -14, -142, 6, 2, -4], [4, -82, 22, -146, 5.6, 2, 4], [0, -70, -52, -92, 4.6, 1.6, -9], [4, -72, 54, -94, 4.6, 1.6, 9], [-22, -108, -58, -124, 3, 1.2, 3], [24, -110, 60, -128, 3, 1.2, -3]]; for (const [a, b, c, d, w0, w1, cu] of ra) palo(ox + a, oy + b, ox + c, oy + d, w0, w1, cu, a + d);
  // la copa: racimos de atrás (hondos) y de adelante (con luz), cada hoja un punto o dos que titila
  const cop: number[][] = []; for (let i = 0; i < 34; i++) { const a = h2(i, 5) * 6.283, q = Math.sqrt(h2(i, 9)); cop.push([Math.cos(a) * q * 58, -124 + Math.sin(a) * q * 34 + (q > 0.8 ? 5 : 0), 12 + 8 * h2(i, 3), i < 15 ? 0 : 1]); } cop.sort((a, b) => a[3] - b[3] || a[1] - b[1]);
  for (const [cx, cy, r, del] of cop) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const X = ox + x, Y = oy + y; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const nx = (x - cx) / r, ny = (y - cy) / r, d = Math.hypot(nx, ny), n = ruido(X * 0.34, Y * 0.34), n2 = ruido(X * 0.8 + 7, Y * 0.8 + f * 0.9); if (d > 0.72 + 0.42 * n) continue; if (n2 < 0.2 && d > 0.45) continue; const l = (del ? 2.7 : 1.4) - nx * 1.1 - ny * 1.7 + (n2 - 0.5) * 2.6 + (n - 0.5) * 1.2; I[Y * W + X] = l; Al[Y * W + X] = del ? 0.86 : 0.7; }
  // la cara: los ojos rasgados y la boca honda, encendidos de adentro
  for (let y = -70; y < -28; y++) for (let x = -13; x <= 15; x++) { const X = ox + x + 1, Y = oy + y, a = Math.abs(x - 1), j = Y * W + X; if (I[j] < 0) continue; const oj = y + 58 - (a - 6) * -0.42; if (a > 2 && a < 10 && Math.abs(oj) < 2.6 - Math.abs(a - 6) * 0.42) I[j] = 6.4; else if (a > 1.4 && a < 11 && Math.abs(oj) < 4.6 - Math.abs(a - 6) * 0.5) I[j] = 0.7; const bo = Math.hypot(a / 6.4, (y + 39) / (8 + Math.sin(x * 1.7) * 1.4)); if (bo < 0.62) I[j] = 5.2 - bo * 3; else if (bo < 1) I[j] = 0.8; if (a < 1.8 && y > -55 && y < -46) I[j] += 1.2; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x, t = BAYER[(y & 3) * 4 + (x & 3)]; if (I[j] < 0) { let b = 0; for (let q = 1; q <= 3 && !b; q++) if (I[j - q] >= 0 || I[j + q] >= 0 || (y >= q && I[j - W * q] >= 0) || (y < H - q && I[j + W * q] >= 0)) b = q; if (b && 0.62 - b * 0.17 > t * 0.9) o[j] = ((90 << 24) | (R[2] & 0xffffff)) >>> 0; continue; } const c = R[Math.max(0, Math.min(6, Math.round(I[j] + (t - 0.5) * 0.8)))]; o[j] = ((Math.round(255 * Al[j]) << 24) | (c & 0xffffff)) >>> 0; }
  const c = lz(W, H); c.getContext('2d')!.putImageData(im, 0, 0); return deja(k, { c, ox, oy });
}
/** El roble que se mece: la copa se corre más que el tronco, a filas enteras. */
export function dibRoble(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, a: number, crece = 1, rampa = 'verde') {
  if (a <= 0.02) return; const s = robleDeLuz(t * 3, rampa), a0 = ctx.globalAlpha, H = s.c.height, X = Math.round(x) - s.ox, Y = Math.round(y) - s.oy, sale = Math.round((1 - crece) * H); ctx.globalAlpha = a0 * a; for (let yy = 0; yy < H - sale; yy += 4) { const v = Math.max(0, 1 - yy / 130), dx = Math.round(Math.sin(t * 1.25 + yy * 0.018) * 3.4 * v * v); ctx.drawImage(s.c, 0, yy, s.c.width, Math.min(4, H - sale - yy), X + dx, Y + yy + sale, s.c.width, Math.min(4, H - sale - yy)); } ctx.globalAlpha = a0;
}
// ------------------------------------------------------------------ el cuerpo que cambia
type Encendido = { q: any; im: any; b: number; r: string; t: number; d: ReturnType<typeof dobleDeLuz> };
let ulti: Encendido | null = null, viene: Encendido | null = null, tVisto = -9;
/**
 * El druida que se vuelve bestia (o al revés): encima del cuerpo ya pintado, el mismo cuerpo de luz del bosque. Antes del cambio la luz le trepa de los pies a la
 * cabeza (`k` de 0 a 1); después el cuerpo nuevo se enfría de abajo hacia arriba. El borde va comido, con sus chispas.
 */
export function cuerpoEnLuz(ctx: CanvasRenderingContext2D, q: any, px: number, py: number, esc: number, k: number, sale: boolean, t: number, rampa = 'verde'): boolean {
  if (!q?.img || !hayBestias()) return false; const bk = Math.floor(t * 16); if (Math.abs(t - tVisto) > 0.3) ulti = viene = null; tVisto = t;
  // (el que viene se pide mientras se sigue viendo el de antes: en un PC con tarjeta llega uno o dos cuadros después)
  const cambia = (e: Encendido | null) => !e || e.q !== q || e.im !== q.img || e.r !== rampa || (e.b !== bk && !q.atlas); if (cambia(ulti) && (!viene || (cambia(viene) && (!viene.d || viene.d.listo || t - viene.t > 0.25)))) viene = { q, im: q.img, b: bk, r: rampa, t, d: dobleDeLuz(q, rampa) };
  if (viene?.d?.listo) { ulti = viene; viene = null; } const d = ulti?.d; if (!d) return false;
  const W = d.c.width, H = d.c.height, x0 = px - d.ox * esc, y0 = py - d.oy * esc, lin = H * (1.06 - 1.18 * k), a0 = ctx.globalAlpha, paso = 3; ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let x = 0; x < W; x += paso) { const c = lin + (ruido(x * 0.13 + t * 7, 3) - 0.5) * 26 + (ruido(x * 0.5, t * 16) - 0.5) * 8, y = Math.max(0, Math.min(H, Math.round(c))), a = sale ? 0 : y, b = sale ? y : H; if (b - a < 1) continue; ctx.drawImage(d.c, x, a, Math.min(paso, W - x), b - a, x0 + x * esc, y0 + a * esc, Math.min(paso, W - x) * esc, (b - a) * esc); if (y > 2 && y < H - 2 && (x / paso) % 2 < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * 0.9; ctx.fillStyle = '#e8ffc8'; const v = (t * 3 + x * 0.37) % 1; ctx.fillRect(Math.round(x0 + x * esc), Math.round(y0 + y * esc - v * 14), 1, v < 0.5 ? 2 : 1); ctx.globalAlpha = a0; ctx.globalCompositeOperation = 'source-over'; } }
  ctx.restore(); return true;
}
G.__bestias = { loboCorre, cuerpoEnLuz, loboDeLuz, osoDeLuz, garraDeLuz, robleDeLuz, mordisco, dibRoble };
