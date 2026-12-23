// Raíces, corteza y hongos (23 dic 2026). Las del druida eran triángulos pardos con rayas parejas (se leían como zanahorias de ladrillo) y la raíz
// madre una manguera de cuadritos. Estas tienen madera: el tronco se recorre por su eje y cada punto sabe qué tan cerca del canto está, así la luz le
// da de la izquierda, la corteza corre a lo largo en vetas hondas, le crece musgo cerca del piso, saca espinas y, si es de magia, la savia le brilla por
// las grietas. Sirve para una púa, un arco que sale y vuelve a entrar o lo que se enrosca en unos pies. `__raicesViejas`, lo de antes.
const G = globalThis as any;
export const hayRaices = () => !G.__raicesViejas && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(X, Y) * (1 - a) + h2(X + 1, Y) * a) * (1 - b) + (h2(X, Y + 1) * (1 - a) + h2(X + 1, Y + 1) * a) * b; };
const hx = (s: string) => Uint32Array.from(s.split(' ').map((x) => ((255 << 24) | (parseInt(x.slice(4, 6), 16) << 16) | (parseInt(x.slice(2, 4), 16) << 8) | parseInt(x.slice(0, 2), 16)) >>> 0));
/** Madera (siete tonos de lo hondo a la luz), musgo y savia. */
const MADERA: Record<string, Uint32Array> = { corteza: hx('0b0705 1c120b 32221a 4c3627 6b4f38 8e6f50 b8977a'), negra: hx('050406 100c12 1e1822 302836 463c4e 62566a 84778c'), hueso: hx('120d0a 32281e 5c4d3c 8a7860 b4a286 d8caac f4ecd6'), huesoh: hx('0a0705 1e1711 382d22 564937 746550 928268 b0a084') };
const TIERRA = hx('120d08 281d13 43321f 63492e'), MUSGO = hx('0c1808 1c3410 34561c 52802a 7aac3e'), SAVIA = hx('1c4408 48901a 90dc3c dcffa0');
export interface Spr { c: HTMLCanvasElement; ox: number; oy: number }
const guarda = new Map<string, Spr>(); const deja = (k: string, s: Spr) => { if (guarda.size > 500) guarda.clear(); guarda.set(k, s); return s; };

/** Pinta un tronco que sigue los puntos `pts` (pantalla, sueltos) con el medio ancho `g(v)` (v de 0 a 1). `base` es el punto que queda como ancla. */
function tronco(pts: [number, number][], g: (v: number) => number, sem: number, mad: string, savia: number, musgo: number, espinas: number, base: [number, number]): Spr {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, gm = 0; const n = pts.length - 1; for (let i = 0; i <= n; i++) { const w = g(i / n); gm = Math.max(gm, w); x0 = Math.min(x0, pts[i][0] - w); x1 = Math.max(x1, pts[i][0] + w); y0 = Math.min(y0, pts[i][1] - w); y1 = Math.max(y1, pts[i][1] + w); }
  const M = 8; x0 = Math.floor(x0) - M; y0 = Math.floor(y0) - M; const W = Math.ceil(x1) + M - x0, H = Math.ceil(y1) + M - y0, N = W * H, S = new Float32Array(N).fill(-1), Q = new Float32Array(N), D = new Float32Array(N).fill(9), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer), R = MADERA[mad] ?? MADERA.corteza;
  let largo = 0; const acu = [0]; for (let i = 1; i <= n; i++) { largo += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acu.push(largo); }
  for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / l, ty = (by - ay) / l, m = Math.ceil(l * 1.6); for (let k = 0; k < m; k++) { const u = k / m, v = (i + u) / n, w = g(v); if (w < 0.35) continue; const X = ax + (bx - ax) * u, Y = ay + (by - ay) * u, s = (acu[i] + l * u); for (let q = -w; q <= w; q += 0.6) { const px = Math.round(X - ty * q - x0), py = Math.round(Y + tx * q - y0); if (px < 0 || py < 0 || px >= W || py >= H) continue; const j = py * W + px, d = Math.abs(q) / w; if (d < D[j]) { D[j] = d; S[j] = s; Q[j] = (-ty * q) / w * 0.86 + (tx * q) / w * 0.5; } } } }
  // las espinas: salen del canto hacia la punta
  const esp: [number, number, number, number][] = []; if (espinas > 0) for (let s = 7 + 4 * h2(sem, 1), k = 0; s < largo * 0.9; s += espinas * (0.7 + 0.6 * h2(sem, k + 5)), k++) { let i = 1; while (i < n && acu[i] < s) i++; const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / l, ty = (by - ay) / l, v = (i - 0.5) / n, w = g(v), e = k & 1 ? 1 : -1; if (w < 1) continue; const lx = Math.min(8, 3.4 + w * 0.7); esp.push([ax - ty * w * e * 0.8, ay + tx * w * e * 0.8, Math.atan2(tx * e * 0.8 + ty * 0.65, -ty * e * 0.8 + tx * 0.65), lx]); }
  for (const [ex, ey, a, l] of esp) for (let q = 0; q <= l; q += 0.5) { const X = Math.round(ex + Math.cos(a) * q - x0), Y = Math.round(ey + Math.sin(a) * q - y0), u = q / l; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const j = Y * W + X; if (S[j] >= 0) continue; o[j] = R[Math.min(6, 3 + Math.round(u * 3))]; if (u < 0.5 && !(S[j + 1] >= 0)) o[j + 1] = R[2]; for (const z of [j - 1, j + 1, j - W, j + W]) if (!o[z] && S[z] < 0) o[z] = R[0]; }
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const j = Y * W + X; if (S[j] < 0) { if ((X > 0 && S[j - 1] >= 0) || (X < W - 1 && S[j + 1] >= 0) || (Y > 0 && S[j - W] >= 0) || (Y < H - 1 && S[j + W] >= 0)) o[j] = R[0]; continue; }
    const t = BAYER[((Y + y0) & 3) * 4 + ((X + x0) & 3)], q = Q[j], s = S[j], v = s / Math.max(1, largo), veta = ruido(q * 2.6 + sem * 3.7, s * 0.085 + sem), fina = ruido(q * 6 + sem, s * 0.24), honda = Math.abs(veta - 0.5) < 0.07, luz = 2.9 - q * 1.9 + (veta - 0.5) * 1.6 + (fina - 0.5) * 1.3 - D[j] * D[j] * 0.8 - (honda ? 1.7 : 0);
    if (savia > 0 && honda && v < 0.9 && ruido(s * 0.06 + 9, sem) > 0.38) { o[j] = SAVIA[Math.max(0, Math.min(3, Math.round(savia * 3 * (1 - v * 0.8) + (t - 0.5) * 1.4)))]; continue; }
    if (musgo > 0 && q < 0.35 && ruido(s * 0.16 + sem * 5, q * 2 + 4) > 0.42 + v * 0.9 / musgo) { o[j] = MUSGO[Math.max(0, Math.min(4, Math.round(2.1 - q * 1.6 + (fina - 0.5) * 2 + (t - 0.5) * 0.9)))]; continue; }
    o[j] = R[Math.max(1, Math.min(6, Math.floor(luz + (t - 0.5) * 0.7 + 0.5)))]; }
  x.putImageData(im, 0, 0); return { c, ox: Math.round(base[0] - x0), oy: Math.round(base[1] - y0) };
}
/** Una raíz que sale del piso en punta: `alto` y `ancho` en puntos, `curva` de -1 a 1 (hacia dónde se dobla). El ancla es el pie. */
export function raizViva(alto: number, ancho: number, curva: number, sem: number, o: { mad?: string; savia?: number; musgo?: number; espinas?: number } = {}): Spr {
  const hq = Math.max(8, Math.round(alto / 5) * 5), wq = Math.max(1.5, Math.round(ancho * 2) / 2), cq = Math.round(curva * 3) / 3, sm = ((sem % 5) + 5) % 5, sv = o.savia ?? 0, k = `r|${hq}|${wq}|${cq}|${sm}|${o.mad ?? ''}|${sv}|${o.musgo ?? 0.8}|${o.espinas ?? 9}`; const g0 = guarda.get(k); if (g0) return g0;
  const pts: [number, number][] = [], n = Math.max(6, Math.round(hq / 5)), f1 = h2(sm, 3) * 6.28, am = Math.min(5, hq * 0.07); for (let i = 0; i <= n; i++) { const v = i / n; pts.push([cq * hq * 0.5 * v * v + Math.sin(v * 5.2 + f1) * am * v * (1 - v * 0.4), -hq * v * (1 - 0.12 * Math.abs(cq) * v)]); }
  return deja(k, tronco(pts, (v) => wq * Math.pow(1 - v, 0.72) * (v < 0.14 ? 1 + (0.14 - v) * 4 : 1) + 0.2, sm * 17 + hq, o.mad ?? 'corteza', sv, o.musgo ?? 0.8, o.espinas ?? 9, [0, 0]));
}
/** Un arco de raíz de (0, 0) a (dx, dy) de pantalla que se alza `H` puntos y se retuerce con `fase` (radianes). El ancla es el primer pie. */
export function raizArco(dx: number, dy: number, H: number, g: number, sem: number, fase: number, o: { mad?: string; savia?: number } = {}): Spr {
  const a = Math.round(dx / 3) * 3, b = Math.round(dy / 3) * 3, hq = Math.round(H / 4) * 4, fq = ((Math.round(fase / 0.785) % 8) + 8) % 8, sm = sem % 7, gq = Math.round(g * 2) / 2, k = `a|${a}|${b}|${hq}|${gq}|${sm}|${fq}|${o.mad ?? ''}|${o.savia ?? 0}`; const g0 = guarda.get(k); if (g0) return g0;
  const pts: [number, number][] = [], n = 18; for (let i = 0; i <= n; i++) { const v = i / n, s = Math.sin(v * Math.PI); pts.push([a * v + Math.sin(fq * 0.785 + v * 5.5) * 3.2 * s, b * v - s ** 0.8 * hq + Math.cos(fq * 0.785 + v * 4) * 1.6 * s]); }
  return deja(k, tronco(pts, (v) => gq * (0.72 + 0.34 * Math.sin(v * Math.PI) + 0.12 * Math.sin(v * 17 + sm)) + 0.3, sm * 31 + 5, o.mad ?? 'corteza', o.savia ?? 0, 0.9, 13, [0, 0]));
}
/** Una placa de corteza suelta (centro como ancla), en ocho giros. */
export function placaCorteza(v: number, giro: number): Spr {
  const vq = ((v % 4) + 4) % 4, gq = ((Math.round(giro / 0.785) % 8) + 8) % 8, k = `p|${vq}|${gq}`; const g0 = guarda.get(k); if (g0) return g0; const L = 7 + 2 * h2(vq, 4), an = gq * 0.785 + 0.3, pts: [number, number][] = []; for (let i = 0; i <= 5; i++) { const u = i / 5 - 0.5; pts.push([Math.cos(an) * u * L * 2, Math.sin(an) * u * L * 1.5]); }
  return deja(k, tronco(pts, (q) => 4.2 * Math.sqrt(Math.max(0, 1 - Math.abs(q - 0.5) ** 3 * 6)) + 0.6 * Math.sin(q * 14 + vq), vq * 9 + 2, 'corteza', 0, 1.2, 0, [0, 0]));
}
/** Un hongo del corro (el pie como ancla): el tallo pálido, el sombrero con sus manchas y las láminas de abajo que brillan. */
export function hongo(alto: number, v: number, brillo = 1): Spr {
  const hq = Math.max(6, Math.round(alto / 3) * 3), vq = ((v % 5) + 5) % 5, bq = Math.round(brillo * 2) / 2, k = `h|${hq}|${vq}|${bq}`; const g0 = guarda.get(k); if (g0) return g0; const R = hq * (0.5 + 0.16 * h2(vq, 2)), al = R * (0.72 + 0.2 * h2(vq, 5)), inc = (h2(vq, 7) - 0.5) * 0.3, W = Math.ceil(R * 2 + 12), H = hq + 8, cx = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer);
  const SOM = hx('0b070c 1f1320 382238 58364a 7c5460 a88288 d8c0b8'), TAL = hx('1a1610 3c3426 66593f 948461 c0b088 e4d8b4'), yc = 4 + al, tx = cx + inc * hq * 0.5;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const t = BAYER[(y & 3) * 4 + (X & 3)], dx = (X + 0.5 - tx) / R, dy = (y - yc) / al; const d = dx * dx + dy * dy; let col = 0;
    if (dy <= 0.02 && d <= 1) { const nz = Math.sqrt(Math.max(0, 1 - d)), l = 2.4 - dx * 1.7 - dy * 1.9 + nz * 0.6, m = ruido(X * 0.42 + vq * 7, y * 0.5) > 0.7; col = m ? hx('b4c888')[0] : SOM[Math.max(1, Math.min(6, Math.round(l + (t - 0.5) * 0.9)))]; if (d > 0.86) col = SOM[dx < 0 && dy < -0.3 ? 5 : 1]; }
    else if (dy > 0 && dy < 0.3 && dx * dx + (dy / 0.3) ** 2 <= 1) { col = (X & 1) ? SAVIA[Math.max(0, Math.min(3, Math.round(bq * 2.4 - Math.abs(dx) * 1.2)))] : SAVIA[Math.max(0, Math.round(bq * 1.2 - Math.abs(dx)))]; }
    else if (y > yc) { const u = (y - yc) / Math.max(1, H - 4 - yc), ex = tx + (cx - tx) * u, w = R * (0.2 + 0.12 * u * u), q = (X + 0.5 - ex) / w; if (u <= 1 && Math.abs(q) <= 1) col = TAL[Math.max(1, Math.min(5, Math.round(3.2 - q * 1.7 - (u < 0.2 ? 1.2 : 0) + (t - 0.5))))]; else if (u <= 1 && Math.abs(q) <= 1 + 1.1 / w) col = TAL[0]; }
    if (!col && d <= 1.16 && dy < 0.1 && d > 1) col = SOM[0]; if (col) o[y * W + X] = col; }
  x.putImageData(im, 0, 0); return deja(k, { c, ox: Math.round(cx), oy: H - 4 });
}
const PIEDRA = hx('0a0807 1b1612 302820 4c4136 6e6153 988a78 c6baa6');
/** Una laja de roca que salta del piso (el pie como ancla): quebrada arriba, tres caras, grietas y la tierra que levantó. */
export function lajaRoca(alto: number, ancho: number, inclina: number, sem: number): Spr {
  const hq = Math.max(8, Math.round(alto / 4) * 4), wq = Math.max(3, Math.round(ancho)), iq = Math.round(Math.max(-1, Math.min(1, inclina)) * 3) / 3, sm = ((sem % 6) + 6) % 6, k = `l|${hq}|${wq}|${iq}|${sm}`; const g0 = guarda.get(k); if (g0) return g0;
  const W = Math.ceil(wq * 2.6 + Math.abs(iq) * hq * 0.5) + 16, H = hq + 8, cx = Math.round(W / 2 - iq * hq * 0.2), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer), qb = 0.45 + 0.3 * h2(sm, 1), pun = (h2(sm, 2) - 0.5) * 0.9, a1 = -0.3 + 0.35 * h2(sm, 3), a2 = 0.35 + 0.3 * h2(sm, 4), yb = H - 4, F = new Int8Array(W * H).fill(-1);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const v = (yb - y) / hq; if (v < -0.02 || v > 1) continue; const eje = cx + iq * hq * 0.42 * v + pun * wq * Math.max(0, v - qb), hw = wq * (v < qb ? 1 - v * 0.22 : (1 - qb * 0.22) * (1 - ((v - qb) / (1 - qb)) ** 1.15)) * (0.88 + 0.3 * ruido(v * 5 + sm * 3, sm)), d = X + 0.5 - eje; if (Math.abs(d) > hw) continue; const q = d / Math.max(0.6, hw), t = BAYER[(y & 3) * 4 + (X & 3)], n = ruido(X * 0.32 + sm * 11, y * 0.22), n2 = ruido(X * 0.11 + 7, y * 0.13 + sm * 5), l1 = a1 + 0.2 * (v - 0.4), l2 = a2 - 0.25 * (v - 0.4); let s = q < l1 ? 4.5 : q < l2 ? 3.1 : 1.8; s += (n - 0.5) * 1.7 - (v < 0.16 ? (0.16 - v) * 9 : 0); if (Math.abs(n2 - 0.5) < 0.035) s -= 1.9; if (Math.abs(q - l1) * hw < 0.6) s += 1.1; if (hw - Math.abs(d) < 1 && q < 0) s += 0.9; F[y * W + X] = Math.max(1, Math.min(6, Math.round(s + (t - 0.5) * 0.8))); }
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const j = y * W + X; if (F[j] >= 0) { o[j] = PIEDRA[F[j]]; continue; } if ((X && F[j - 1] >= 0) || (X < W - 1 && F[j + 1] >= 0) || (y < H - 1 && F[j + W] >= 0)) o[j] = PIEDRA[0]; }
  for (let y = -4; y <= 3; y++) for (let X = 0; X < W; X++) { const dx = (X - cx) / (wq * 1.25 + 4), r = dx * dx + (y / 3.8) ** 2, n = ruido(X * 0.5 + sm * 4, y * 0.9 + 20); if (r > 0.75 + 0.5 * n - 0.2 || n < 0.2) continue; const j = (yb + y) * W + X; if (yb + y < 0 || yb + y >= H || (y < -1 && F[j] >= 0 && n < 0.6)) continue; o[j] = TIERRA[Math.max(0, Math.min(3, Math.round(n * 3.4 - (y > 0 ? 0.8 : 0))))]; }
  x.putImageData(im, 0, 0); return deja(k, { c, ox: cx, oy: yb });
}
G.__raices = { raizViva, raizArco, placaCorteza, hongo, lajaRoca };
