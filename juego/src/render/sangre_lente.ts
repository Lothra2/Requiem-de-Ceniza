// La sangre que salta a la cámara (23 dic 2026): en un golpe brutal de cerca, cuatro o cinco gotas de verdad se estrellan contra el borde de la pantalla, con su
// estallido, su brillo y un chorro que baja y se adelgaza. Antes eran cuadros rojos sueltos. Cada gota se pinta una sola vez por variante. `__lenteViejo` lo de antes.
const L = 72, cache = new Map<string, HTMLCanvasElement>();
const azar = (s: number) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function gota(v: number, color: string): HTMLCanvasElement {
  const k = v + color; let cv = cache.get(k); if (cv) return cv; cv = document.createElement('canvas'); cv.width = cv.height = L; cache.set(k, cv); const g = cv.getContext('2d')!, r = azar(v * 77 + 3), e = new Float32Array(L * L), C = L / 2;
  const mete = (x0: number, y0: number, ra: number, rb: number, an: number, q: number) => { const c = Math.cos(an), s = Math.sin(an), R = Math.max(ra, rb) + 1; for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(L - 1, y0 + R); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x <= Math.min(L - 1, x0 + R); x++) { const dx = x - x0, dy = y - y0, a = (dx * c + dy * s) / ra, b = (-dx * s + dy * c) / rb, d = a * a + b * b; if (d < 1) e[y * L + x] = Math.min(1.5, e[y * L + x] + (1 - d) * q); } };
  const R0 = 6 + r() * 5; mete(C, C, R0 * 1.05, R0, r() * 3, 1.5); for (let i = 0; i < 6; i++) { const a = r() * 6.283; mete(C + Math.cos(a) * R0 * 0.7, C + Math.sin(a) * R0 * 0.7, R0 * (0.3 + r() * 0.35), R0 * (0.3 + r() * 0.3), a, 0.9); }
  const rumbo = r() * 6.283; for (let i = 0; i < 15; i++) { const a = rumbo + (r() - 0.5) * 3.6, d = R0 * (1.2 + r() * 1.9), w = (1 - d / (R0 * 3.6)) * 2.6 + 0.6; mete(C + Math.cos(a) * d, C + Math.sin(a) * d, w * (1.2 + r() * 1.6), w, a, 0.8); }
  const n = parseInt(color.slice(1), 16), B = [(n >> 16) & 255, (n >> 8) & 255, n & 255], im = g.createImageData(L, L), p = im.data;
  for (let y = 1; y < L - 1; y++) for (let x = 1; x < L - 1; x++) { const o = y * L + x, v0 = e[o]; if (v0 < 0.1) continue; const gx = e[o + 1] - e[o - 1], gy = e[o + L] - e[o - L], lz = (gx * 0.6 + gy * 0.8), bri = lz > 0.42 && v0 < 0.8 ? 1 : 0, t = Math.max(0.12, Math.min(1.35, 0.55 + lz * 0.9 - Math.min(1, v0) * 0.18)); for (let c = 0; c < 3; c++) p[o * 4 + c] = Math.min(255, B[c] * t + bri * 95); p[o * 4 + 3] = Math.min(235, 60 + v0 * 260); }
  g.putImageData(im, 0, 0); return cv;
}
/** Las gotas en los bordes: `k` de 0 a 1 lo que lleva, `sem` y `n` las de siempre (mundo.ts). */
export function dibujarLente(ctx: CanvasRenderingContext2D, W: number, H: number, k: number, sem: number, n: number, color: string) {
  const h = (i: number) => { const q = Math.sin(sem + i * 91.7) * 43758.5; return q - Math.floor(q); }, m = Math.min(5, 2 + (n >> 1)), ap = Math.min(1, (1 - k) * 1.5) * 0.86; ctx.save(); const s = Math.max(1, Math.round(H / 420));
  for (let i = 0; i < m; i++) {
    const lado = i % 4 === 3 ? 2 : i % 2, z = (0.8 + h(i + 3) * 0.7) * s, x = Math.round(lado === 0 ? 8 + h(i + 40) * W * 0.12 : lado === 1 ? W - 8 - h(i + 40) * W * 0.12 : W * (0.2 + 0.6 * h(i))), y = Math.round(lado === 2 ? 6 + h(i + 9) * 18 : H * (0.10 + 0.52 * h(i))), cv = gota((sem * 13 + i * 5 | 0) % 9, color), baja = Math.round((1 - Math.pow(1 - Math.min(1, k * 1.5), 2)) * (16 + h(i + 6) * 54) * s), a = ap * (0.75 + 0.25 * h(i + 2)), w = Math.max(1, Math.round((1.4 + h(i + 8)) * s));
    ctx.globalAlpha = a * 0.55; ctx.fillStyle = color; for (let q = 0; q < baja; q += 2) { const f = q / Math.max(1, baja); ctx.fillRect(x + Math.round(Math.sin(q * 0.11 + i) * 0.9), y + q, f > 0.15 && f < 0.75 ? Math.max(1, w - 1) : w, 2); }
    ctx.globalAlpha = a; const t = Math.round(L * z); ctx.drawImage(cv, x - (t >> 1), y - (t >> 1), t, t); if (baja > 6) { const q = Math.round(9 * s); ctx.drawImage(cv, L / 2 - 7, L / 2 - 7, 14, 14, x - (q >> 1), y + baja - (q >> 1), q, Math.round(q * 1.3)); }
  }
  ctx.restore();
}
