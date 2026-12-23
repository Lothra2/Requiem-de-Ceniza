// La orden del templario hecha de luz (23 dic 2026). El mazo, la espada, el escudo, el sello y la campana del templario eran recortes planos: contorno, un oro parejo y la cruz roja
// encima. A la escala del juego se leían como calcomanías. Acá las mismas cosas están talladas (el mazo con sus caras abiertas, la espada con sus dos bisas, el escudo combado con la
// cruz en relieve, el sello con su corona de letras) y pasan a calor con render/forma_luz.ts: la luz les cae de arriba a la izquierda y arden hacia donde vienen. Con ellas van el alba
// de verdad (el sol que asoma detrás del blanco con sus rayos y la raya de luz en el piso), el halo y el ojo de la sentencia. `__formasPlanas` vuelve a los recortes.
import { RAMPA_LUZ, pintaLuz } from './forma_luz';
export interface Spr { c: HTMLCanvasElement; ox: number; oy: number }
type Fn = (u: number, v: number) => number; type Vol = (u: number, v: number) => [number, number];
const lim = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
// material: 0 nada, 1 hondo, 2 cuerpo, 3 filo, 4 al blanco, 5 en sombra. `vol` es hacia dónde mira la cara en ese punto (a lo largo, a lo ancho)
const GIRA: Record<string, { R: number; f: Fn; vol?: Vol }> = {
  // la espada: la hoja de dos bisas con su canal, los gavilanes que se abren, el puño atado y el pomo de rueda
  espada: { R: 50, f: (u, v) => { const a = Math.abs(v);
    if (u >= 0 && u <= 47) { const hw = u < 36 ? 4.6 - u * 0.036 : 3.3 * Math.sqrt(Math.max(0, (47 - u) / 11)); if (a > hw) return 0; if (a < 0.8 && u > 1.5 && u < 27) return 5; return a > hw - 0.9 ? 3 : 2; }
    if (a <= 12.5 && u >= -4 && u < 2.4) { const c = -1.4 + (a / 12) ** 2 * 1.9, g = 1.35 + Math.max(0, a - 8.4) * 0.4; if (Math.abs(u - c) <= g) return a > 11 || u - c > g - 0.8 ? 3 : 2; }
    if (u >= -12.4 && u < -2.4) return a <= 1.7 ? ((Math.floor(-u * 0.75) % 2) ? 1 : 5) : 0;
    const d = Math.hypot(u + 15, v); return d <= 3.3 ? (d < 1.2 ? 4 : d > 2.3 ? 3 : 2) : 0; }, vol: (u, v) => (u > 1 ? [0, v > 0 ? 0.85 : -0.85] : [0, lim(v / 6, -0.7, 0.7)]) },
  // la saeta: una lanza con la cabeza en cruz
  saeta: { R: 24, f: (u, v) => { const a = Math.abs(v);
    if (u >= 9 && u <= 22) { const hw = u < 12 ? 1.2 + (u - 9) * 0.95 : (22 - u) * 0.4; if (a <= hw) return a < 0.6 ? 4 : a > hw - 0.8 ? 3 : 2; }
    if (u >= 5 && u <= 8.4 && a <= 5.6 + (u - 5) * 0.3) return a > 4.4 || u > 7.4 ? 3 : 2;
    if (u >= -18 && u < 9 && a <= 1) return u > -8 ? 3 : 2; return 0; } },
  // el mazo de guerra: el bloque con la cruz, los cuellos, las dos caras abiertas, la púa, el mango atado y su pomo
  martillo: { R: 28, f: (u, v) => { const a = Math.abs(v), du = u - 12;
    if (a <= 14.8) { const h = a < 5.4 ? 6.4 : a < 7.8 ? 4.5 : a < 13.2 ? 4.5 + (a - 7.8) * 0.86 : 9.1 - (a - 13.2) * 1.4;
      if (Math.abs(du) <= h) { if (a < 5.4) { if ((a < 1.15 && Math.abs(du) < 4.7) || (Math.abs(du - 1) < 1.15 && a < 3.7)) return 4; return Math.abs(du) > h - 1.1 || a > 4.5 ? 3 : 2; }
        if (a < 6.2 || (a > 9.6 && a < 10.4) || a > 13) return 3; return a > 10.4 && a < 11 ? 5 : 2; } }
    if (du > 6 && du < 12.5 && a < (12.5 - du) * 0.5) return du > 10 ? 3 : 2;
    if (u >= -20 && u < 6 && a <= 1.8) return (Math.floor(-u / 2.3 + 40) % 2) ? 1 : 5; if (u >= -24.5 && u < -20 && a <= 3 - Math.abs(u + 22.2) * 0.4) return 3; return 0; },
    vol: (u, v) => (u > 5 ? [lim((u - 12) / 8.5, -1, 1) * 0.9, 0] : [0, lim(v / 1.8, -1, 1) * 0.7]) },
};
const FRENTE: Record<string, { w: number; h: number; f: Fn; vol?: Vol }> = {
  // el escudo combado: el canto, la ranura, los clavos y la cruz de brazos que se abren, en relieve
  escudo: { w: 34, h: 43, f: (x, y) => { const a = Math.abs(x), W = y < 14 ? 15.6 : 15.6 * Math.sqrt(Math.max(0, 1 - ((y - 14) / 28) ** 1.7)), top = 2.6 * (1 - (a / 15.6) ** 2); if (a > W || y < top || y > 42) return 0;
    const b = Math.min(W - a, y - top, (42 - y) * 0.6); if (b < 1.7) return 3; if (b < 2.6) return 5; if ((Math.abs(a - 11.6) < 0.9 && Math.abs(y - 6) < 0.9) || (a < 0.9 && Math.abs(y - 36) < 0.9)) return 4;
    const br = 1.35 + Math.abs(y - 15.5) * 0.11, bh = 1.35 + a * 0.13; if ((a < br && y > 6.4 && y < 32) || (Math.abs(y - 15.5) < bh && a < 9.4)) return 4; if ((a < br + 0.9 && y > 6 && y < 33) || (Math.abs(y - 15.5) < bh + 0.9 && a < 10.2)) return 5; return 2; }, vol: (x, y) => [lim(x / 15, -1, 1) * 0.95, lim((y - 17) / 25, -1, 1) * 0.7] },
  // el sello de la orden, como una moneda: el canto, la corona de letras y la cruz
  sello: { w: 28, h: 28, f: (x, y) => { const dx = x, dy = y - 14, r = Math.hypot(dx, dy); if (r > 13.6) return 0; if (r > 11.9) return 3; if (r > 11) return 1; if (r > 7.9) { const an = ((Math.atan2(dy, dx) / 6.2832 + 1) % 1) * 14, i = Math.floor(an), fr = Math.abs(an - i - 0.5), n = (i * 37 + 11) % 7; return fr < 0.3 && (n & (r > 9.5 ? 1 : 2) || fr < 0.12) ? 4 : 5; }
    if (r > 7) return 3; const a = Math.abs(dx), b = Math.abs(dy); if (Math.min(a, b) < 0.9 + Math.max(a, b) * 0.2 && r < 6) return 4; return 2; }, vol: (x, y) => { const r = Math.hypot(x, y - 14) || 1; return r > 7 ? [x / r * 0.8, (y - 14) / r * 0.8] : [-x / 14, -(y - 14) / 14]; } },
  // la campana: la corona, el hombro, el cuerpo con sus frisos, el labio y la boca honda
  campana: { w: 48, h: 50, f: (x, y) => { const a = Math.abs(x); if (y < 0) return 0; if (y < 6.5) { const d = Math.hypot(x, y - 5); return d < 4.6 && d > 2.1 ? 3 : 0; }
    let w: number; if (y < 13) w = 6 + Math.sqrt(Math.max(0, 1 - ((13 - y) / 7) ** 2)) * 5.8; else if (y < 37) w = 11.8 + ((y - 13) / 24) ** 1.6 * 4.6; else if (y < 45) w = 16.4 + ((y - 37) / 8) ** 1.3 * 6; else if (y < 48) w = 22.4 - (y - 45) * 0.4; else return 0;
    if (a > w) return 0; if (y >= 45 && a < w - 2.4 && y > 45.4) return 1; if (y > 43.6) return 3; if (Math.abs(y - 16) < 0.7 || Math.abs(y - 18.4) < 0.5 || Math.abs(y - 36) < 0.7 || Math.abs(y - 40.6) < 0.7) return 3;
    const br = 1.1 + Math.abs(y - 26) * 0.13; if ((a < br && y > 20.6 && y < 33.6) || (Math.abs(y - 25.4) < 1.1 + a * 0.14 && a < 5.6)) return 4; return 2; }, vol: (x, y) => [lim(x / (y < 13 ? 12 : 13 + Math.max(0, y - 30) * 0.5), -1, 1), y < 12 ? -0.6 : y > 40 ? 0.35 : 0] },
  // la cruz del rezo, de brazos que se abren
  cruz: { w: 34, h: 48, f: (x, y) => { const a = Math.abs(x), dy = y - 16, bv = 2 + Math.max(0, Math.abs(dy) - 8) * 0.24, bh = 2 + Math.max(0, a - 7) * 0.3; const v = a <= bv && y > 1 && y < 46, h = Math.abs(dy) <= bh && a <= 14.5; if (!v && !h) return 0; const d = Math.hypot(x, dy); if (d < 2.4) return 4; return (v && !h && a > bv - 0.9) || (h && !v && Math.abs(dy) > bh - 0.9) || a > 13.6 || y < 2 || y > 45 ? 3 : 2; }, vol: (x, y) => [lim(x / 4, -1, 1) * 0.5, 0] },
  // el ojo de la sentencia: los párpados y el iris
  ojo: { w: 38, h: 22, f: (x, y) => { const a = Math.abs(x) / 17, dy = y - 11, p = 8 * Math.sqrt(Math.max(0, 1 - a * a)) * (1 - 0.25 * a); if (Math.abs(dy) > p) return 0; if (Math.abs(dy) > p - 1.4) return 3; const r = Math.hypot(x, dy); if (r < 1.7) return 1; if (r < 3) return 4; if (r < 5.6) return Math.abs(((Math.atan2(dy, x) * 2.6) % 1 + 1) % 1 - 0.5) > 0.2 ? 3 : 2; if (r < 6.6) return 1; return 5; } },
};
const guarda = new Map<string, Spr>();
const meter = (k: string, s: Spr) => { if (guarda.size > 520) guarda.clear(); guarda.set(k, s); return s; };
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** La cosa `nom` girada (32 rumbos). `fase` de 0 a 4: arde hacia (llx, lly) de pantalla (por omisión hacia atrás de su punta). El ancla es el origen de la forma. */
export function giraLuz(nom: string, ang: number, esc: number, rampa: string, fase = -1, ll: [number, number] | null = null, calor = 0.46): Spr {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.max(0.25, Math.round(esc * 5) / 5), an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), L = ll ?? [-ca, -sa], k = `${nom}|${st}|${ek}|${rampa}|${fase}|${ll ? Math.round(Math.atan2(L[1], L[0]) * 2.5) : ''}`; const g = guarda.get(k); if (g) return g;
  const F = GIRA[nom], M = 10, R0 = Math.ceil(F.R * ek) + M, W = R0 * 2, c = lienzo(W, W), mat = new Uint8Array(W * W), uv = (X: number, Y: number): [number, number] => { const dx = (X - R0 + 0.5) / ek, dy = (Y - R0 + 0.5) / ek; return [dx * ca + dy * sa, -dx * sa + dy * ca]; };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const [u, v] = uv(x, y); mat[y * W + x] = F.f(u, v); }
  pintaLuz(c.getContext('2d')!, mat, W, W, rampa, { aire: 6, calor, cuerpo: 0.97, llama: fase >= 0 ? L : undefined, fase: Math.max(0, fase) * 0.7, sombra: F.vol ? (X, Y) => { const [u, v] = uv(X, Y), [nu, nv] = F.vol!(u, v); return -((nu * ca - nv * sa) * 0.5 + (nu * sa + nv * ca) * 0.72); } : undefined });
  return meter(k, { c, ox: R0, oy: R0 });
}
/** La cosa `nom` de frente. `ancho` de 0,15 a 1 (gira como una moneda), `fase` de 0 a 4 si arde hacia arriba. El ancla es el medio de arriba. */
export function frenteLuz(nom: string, esc: number, rampa: string, ancho = 1, fase = -1, calor = 0.44): Spr {
  const ek = Math.max(0.25, Math.round(esc * 5) / 5), ak = Math.max(0.125, Math.round(ancho * 8) / 8), k = `f|${nom}|${ek}|${ak}|${rampa}|${fase}`; const g = guarda.get(k); if (g) return g;
  const F = FRENTE[nom], M = 9, W = Math.ceil(F.w * ek * ak) + M * 2, H = Math.ceil(F.h * ek) + M * 2, c = lienzo(W, H), mat = new Uint8Array(W * H), xy = (X: number, Y: number): [number, number] => [(X - W / 2 + 0.5) / ek / ak, (Y - M + 0.5) / ek];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = xy(x, y); mat[y * W + x] = F.f(u, v); }
  pintaLuz(c.getContext('2d')!, mat, W, H, rampa, { aire: 6, calor, cuerpo: nom === 'campana' ? 0.9 : 0.97, llama: fase >= 0 ? [0, -1] : undefined, fase: Math.max(0, fase) * 0.7, sombra: F.vol ? (X, Y) => { const [u, v] = xy(X, Y), [nx, ny] = F.vol!(u, v); return -(nx * 0.55 + ny * 0.6) + (nom === 'campana' ? Math.exp(-((nx + 0.5) ** 2) * 50) * 0.5 - 0.1 : 0); } : undefined });
  return meter(k, { c, ox: W / 2, oy: M });
}
/** Pega un dibujo con su ancla en (x, y), a punto entero. */
export function pegaLuz(ctx: CanvasRenderingContext2D, s: Spr, x: number, y: number, a: number) { if (a <= 0.03) return; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = a0; }
// ------------------------------------------------------------------ el alba
const calorA = (o: Uint32Array, i: number, h: number, x: number, y: number, R: Uint32Array, al = 1) => { if (h <= 0.05) return; const t = BAYER[(y & 3) * 4 + (x & 3)], f = h * 7 - 0.5 + (t - 0.5) * 0.7, q = Math.round(f); if (q <= 0 && h * 5 < t) return; o[i] = (((Math.round(255 * Math.min(1, 0.25 + h * 1.1) * al) & 255) << 24) | (R[lim(q, 0, 6)] & 0xffffff)) >>> 0; };
function solDe(esc: number, fase: number, rampa: string): Spr {
  const k = `sol|${esc}|${fase}|${rampa}`; const g = guarda.get(k); if (g) return g; const rs = 17 * esc, W = Math.ceil(rs * 9), c = lienzo(W, W), x2 = c.getContext('2d')!, im = x2.createImageData(W, W), o = new Uint32Array(im.data.buffer), R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro, m = W / 2, LAR = [1, 0.5, 0.74, 0.42];
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - m, dy = y + 0.5 - m, r = Math.hypot(dx, dy) / rs; if (r > 4.4) continue; let h: number; if (r < 1) h = 1.04 - 0.2 * r ** 3 - 0.16 * lim((dy / rs + 0.1), 0, 1); else { h = 0.72 * Math.exp(-(r - 1) * 2.3); const c0 = (Math.atan2(dy, dx) / 6.28319 + 1) * 28 + fase * (4 / 6), i = Math.floor(c0), a = Math.abs(c0 - i - 0.5) * 2, l = LAR[i & 3] * 3.2, v = (r - 1) / l; if (v < 1) { const an = (1 - v) * 0.72; if (a < an) h = Math.max(h, 0.8 * (1 - v) ** 0.8 * (1 - (a / an) ** 2 * 0.6)); } }
    calorA(o, y * W + x, h, x, y, R); }
  x2.putImageData(im, 0, 0); return meter(k, { c, ox: m, oy: m });
}
function rayaDe(esc: number, rampa: string): Spr {
  const k = `raya|${esc}|${rampa}`; const g = guarda.get(k); if (g) return g; const W = Math.ceil(210 * esc), H = Math.ceil(34 * esc), c = lienzo(W, H), x2 = c.getContext('2d')!, im = x2.createImageData(W, H), o = new Uint32Array(im.data.buffer), R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = Math.abs(x + 0.5 - W / 2) / esc, dy = Math.abs(y + 0.5 - H / 2) / esc, h = 0.95 * Math.exp(-((dx / 44) ** 1.4)) * Math.exp(-dy * 0.95) + 0.5 * Math.exp(-((dx / 58) ** 2) - (dy / 7.5) ** 2); calorA(o, y * W + x, h, x, y, R, 0.95); }
  x2.putImageData(im, 0, 0); return meter(k, { c, ox: W / 2, oy: H / 2 });
}
/** El alba detrás del blanco: (px, py) sus pies. La raya de luz corre por el piso, el sol asoma, sube y se va en su propia luz. */
export function albaDeLuz(ctx: CanvasRenderingContext2D, px: number, py: number, s: number, t: number, d: number, rampa = 'alba') {
  const e = Math.round(s * 5) / 5, sube = 1 - (1 - Math.min(1, t / 0.2)) ** 3, fin = lim((d - t) / (d * 0.42), 0, 1), raya = rayaDe(e, rampa), sol = solDe(e, Math.floor(t * 15) % 6, rampa), ab = Math.min(1, t / 0.09); ctx.save(); ctx.imageSmoothingEnabled = false; const a0 = ctx.globalAlpha;
  ctx.save(); ctx.beginPath(); ctx.rect(px - 260, py - 400, 520, 400 - 2); ctx.clip(); ctx.globalAlpha = a0 * fin; ctx.drawImage(sol.c, Math.round(px - sol.ox), Math.round(py + 12 * e - 40 * e * sube - sol.oy)); ctx.restore();
  ctx.globalAlpha = a0 * Math.min(1, fin * 1.3); const w = Math.round(raya.c.width * (0.3 + 0.7 * ab)); ctx.drawImage(raya.c, Math.round(px - w / 2), Math.round(py - 1 - raya.oy), w, raya.c.height); ctx.restore();
}
// ------------------------------------------------------------------ el halo
/** Un aro de luz de canto (el halo sobre la cabeza, los grilletes): `rx` y `ry` en puntos. Una llamarada corre por él. `mitad` 1 solo lo de adelante, -1 solo lo de atrás. */
export function haloDeLuz(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rampa: string, t: number, a: number, mitad = 0) {
  if (a <= 0.03) return; const f = Math.floor(t * 12) % 8, X = Math.round(rx), Y = Math.round(ry), k = `halo|${X}|${Y}|${rampa}|${f}`; let g = guarda.get(k); if (!g) { const W = X * 2 + 16, H = Y * 2 + 16, c = lienzo(W, H), x2 = c.getContext('2d')!, im = x2.createImageData(W, H), o = new Uint32Array(im.data.buffer), R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro;
    for (let q = 0; q < H; q++) for (let p = 0; p < W; p++) { const dx = (p + 0.5 - W / 2) / X, dy = (q + 0.5 - H / 2) / Y, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx), gx = Math.hypot(dx / X, dy / Y) / Math.max(0.001, r), d = Math.abs(r - 1) / Math.max(0.001, gx), corre = 0.5 + 0.5 * Math.cos(th - (f / 8) * 6.28319), h = (0.62 + 0.4 * corre + 0.12 * dy) * Math.exp(-((Math.max(0, d - 0.7) / 1.5) ** 1.2)); calorA(o, q * W + p, h, p, q, R); }
    x2.putImageData(im, 0, 0); g = meter(k, { c, ox: W / 2, oy: H / 2 }); }
  const px = Math.round(x - g.ox), py = Math.round(y - g.oy), h = g.c.height, m = h >> 1, a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, a); if (!mitad) ctx.drawImage(g.c, px, py); else if (mitad > 0) ctx.drawImage(g.c, 0, m, g.c.width, h - m, px, py + m, g.c.width, h - m); else ctx.drawImage(g.c, 0, 0, g.c.width, m, px, py, g.c.width, m); ctx.globalAlpha = a0;
}
(globalThis as any).__ordenLuz = { giraLuz, frenteLuz, albaDeLuz, haloDeLuz };
