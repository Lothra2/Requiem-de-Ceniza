// Las manos del que agarra (23 dic 2026). El zombi que te sujeta mostraba dos guantes de caricatura de tres puntos por punto. Es lo primero que se ve jugando. Ahora son dos brazos podridos
// de verdad: salen de los hombros del muerto con la manga rota, se doblan en el codo y las manos se cierran con los dedos clavados en el muslo y en la cintura del héroe.
// Van con volumen (cápsulas con su luz de arriba a la izquierda), llagas y hueso a la vista, y se tensan y tiemblan mientras sujetan. `__manosViejas` vuelve a los guantes.
const G = globalThis as any;
export const hayManos = () => !G.__manosViejas && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const hx = (s: string) => Uint32Array.from(s.split(' ').map((x) => ((255 << 24) | (parseInt(x.slice(4, 6), 16) << 16) | (parseInt(x.slice(2, 4), 16) << 8) | parseInt(x.slice(0, 2), 16)) >>> 0));
/** Seis tonos de lo hondo a la luz: carne, trapo y (lo mismo para todos) uña y llaga. */
const PIEL: Record<string, [Uint32Array, Uint32Array]> = {
  zombi: [hx('14140e 2c2e22 4c5240 6e7558 929876 b6b898'), hx('0e0b08 211b14 3a3024 554736 70604a 8c7a60')], momia: [hx('1c140c 3c2e1c 64502f 8e764a b49c6c d4c094'), hx('1a120a 34281a 5a4730 82694a a68c66 c6ae84')], ahogado: [hx('0a1416 1a3034 32535a 527a80 7aa0a2 a6c4c2'), hx('080e10 14241f 24403a 385c52 50786a 6e9686')],
};
const UNA = hx('120c08 2a1e14 4a3826 6a553a 8c7650 a8946c'), LLAGA = hx('140404 340a0a 5a1412 86261c a84030 c46850');
interface Cap { a: [number, number]; b: [number, number]; r0: number; r1: number; z: number; m: 0 | 1 | 2 }
const guarda = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
/** Un brazo del hombro (0, 0) a la muñeca (dx, dy) con su mano cerrada: los dedos muerden hacia `lado`. El ancla es la muñeca. */
function brazo(dx: number, dy: number, lado: number, tipo: string, sem: number, fase: number) {
  const X = Math.round(dx / 3) * 3, Y = Math.round(dy / 3) * 3, k = `${X}|${Y}|${lado}|${tipo}|${sem}|${fase}`; const g0 = guarda.get(k); if (g0) return g0; if (guarda.size > 160) guarda.clear();
  const l = Math.hypot(X, Y) || 1, nx = -Y / l, ny = X / l, cae = (ny > 0 ? 1 : -1) * Math.max(2, 7.5 - l * 0.07), cod: [number, number] = [X * 0.48 + nx * cae, Y * 0.48 + ny * cae], mu: [number, number] = [X, Y], caps: Cap[] = [];
  const vx = (X - cod[0]) / (Math.hypot(X - cod[0], Y - cod[1]) || 1), vy = (Y - cod[1]) / (Math.hypot(X - cod[0], Y - cod[1]) || 1);
  caps.push({ a: [0, 0], b: [cod[0] * 0.62, cod[1] * 0.62], r0: 5.4, r1: 4.6, z: 1.2, m: 1 }, { a: [0, 0], b: cod, r0: 4, r1: 3, z: 0, m: 0 }, { a: cod, b: mu, r0: 3.1, r1: 2.1, z: 0.4, m: 0 });
  const pa: [number, number] = [mu[0] + vx * 3.4, mu[1] + vy * 3.4]; caps.push({ a: mu, b: pa, r0: 2.5, r1: 3.1, z: 0.8, m: 0 });
  // los dedos: salen de los nudillos y se doblan, clavados; se aprietan con la fase
  for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 1.9, bx = pa[0] - vy * o + vx * 1.6, by = pa[1] + vx * o + vy * 1.6, ab = 0.5 + 0.16 * fase + i * 0.05, c1: [number, number] = [bx + vx * 3.6 + lado * 0.4, by + vy * 3.6 + ab], c2: [number, number] = [c1[0] + vx * 2.4 + lado * 1.1, c1[1] + vy * 1.4 + 2.2 + 0.4 * fase]; caps.push({ a: [bx, by], b: c1, r0: 1.35, r1: 1.15, z: 1.6, m: 0 }, { a: c1, b: c2, r0: 1.15, r1: 0.75, z: 1.5, m: 0 }, { a: c2, b: [c2[0] + lado * 0.5, c2[1] + 0.9], r0: 0.8, r1: 0.5, z: 2.2, m: 2 }); }
  caps.push({ a: [pa[0] - vy * 2.4, pa[1] + vx * 2.4], b: [pa[0] - vy * 3.4 + vx * 3, pa[1] + vx * 3.4 + vy * 3 + 1], r0: 1.4, r1: 0.9, z: 2, m: 0 });
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0; for (const c of caps) for (const p of [c.a, c.b]) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } x0 = Math.floor(x0) - 8; y0 = Math.floor(y0) - 8; const W = Math.ceil(x1) + 8 - x0, H = Math.ceil(y1) + 8 - y0;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!, im = g.createImageData(W, H), o = new Uint32Array(im.data.buffer), [CA, TR] = PIEL[tipo] ?? PIEL.zombi, lleno = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = x + x0 + 0.5, py = y + y0 + 0.5; let mejor = -9, luz = 0, mat = 0, su = 0;
    for (let i = 0; i < caps.length; i++) { const c = caps[i], ax = c.b[0] - c.a[0], ay = c.b[1] - c.a[1], q = Math.max(0, Math.min(1, ((px - c.a[0]) * ax + (py - c.a[1]) * ay) / (ax * ax + ay * ay || 1))), ex = px - c.a[0] - ax * q, ey = py - c.a[1] - ay * q; let r = c.r0 + (c.r1 - c.r0) * q; if (c.m === 1 && q > 0.8) r -= 3 * h2(Math.round(ex) + 40, sem + 3) * (q - 0.8) * 5; const d = Math.hypot(ex, ey); if (d >= r) continue; const h = c.z + Math.sqrt(r * r - d * d); if (h > mejor) { mejor = h; luz = -(ex / r) * 0.55 - (ey / r) * 0.75 + Math.sqrt(1 - (d / r) ** 2) * 0.35; mat = c.m; su = i * 7 + q * 9; } }
    if (mejor < -8) continue; const j = y * W + x, t = BAYER[(y & 3) * 4 + (x & 3)], n = h2(Math.floor(px / 2) + 90, Math.floor(py / 2) + sem * 7), ll = mat === 0 && h2(Math.floor(px / 3.4) + 50, Math.floor(py / 3.4) + sem * 5) > 0.91, R = mat === 1 ? TR : mat === 2 ? UNA : ll ? LLAGA : CA; lleno[j] = 1; o[j] = R[Math.max(0, Math.min(5, Math.floor(2.1 + luz * 2.7 + (n - 0.5) * 1.1 + (t - 0.5) * 0.7 + (Math.floor(su) % 3 === 0 && mat === 1 ? -0.6 : 0))))]; }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const j = y * W + x; if (!lleno[j] && (lleno[j - 1] || lleno[j + 1] || lleno[j - W] || lleno[j + W])) o[j] = 0xe6060506; }
  g.putImageData(im, 0, 0); const s = { c: cv, ox: Math.round(X - x0), oy: Math.round(Y - y0) }; guarda.set(k, s); return s;
}
/** Los dos brazos que sujetan. (hx, hy) los pies del héroe, (mx, my) los del que agarra, `esc` su tamaño, `k` cuánto llegaron (0 a 1), `suelta` cuánto se abrieron (0 a 1). */
export function brazosQueAgarran(c: CanvasRenderingContext2D, hx0: number, hy0: number, mx: number, my: number, esc: number, tipo: string, t: number, k: number, suelta: number) {
  const sx = Math.sign(mx - hx0) || 1, a0 = c.globalAlpha, tira = suelta ? 0 : Math.sin(t * 9) * 1.5, vib = suelta ? 0 : (Math.floor(t * 30) & 1), e = 1 - (1 - k) ** 2; c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = a0 * (1 - suelta) * Math.min(1, k * 2);
  for (const [i, dx, dy, hs, hh] of [[0, 9, -27, 3, 56], [1, 8, -49, -5, 60]] as const) { const x0 = mx - sx * (5 + hs), y0 = my - hh * esc, x1 = hx0 + sx * (dx + 1 + tira * 0.5 + suelta * 14), y1 = hy0 + dy - suelta * 5, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, s = brazo(x - x0, y - y0, -sx, tipo, i + 1, suelta ? 0 : 1 + vib); c.drawImage(s.c, Math.round(x) - s.ox, Math.round(y) - s.oy); }
  c.restore();
}
G.__manosB = { brazo };
