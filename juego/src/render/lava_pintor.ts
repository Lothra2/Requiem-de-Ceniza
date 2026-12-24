// La lava viva, el pintor (24 dic 2026; sin DOM: corre en el hilo del piso con el agua, agua_pintor.ts, y en las pruebas sin navegador).
//
// El Río de Lava eran tramos horneados puestos en fila, una cinta naranja pareja con bordes de galleta, y las charcas, galletas sueltas. Ahora cada punto se calcula unas nueve
// veces por segundo, por el mismo camino que el agua (el cauce con sus vueltas, las orillas cortadas, solo lo que se ve):
//  - la COSTRA: placas negras de roca recién enfriada, cada una de su tamaño, que bajan por el cauce, se parten y se vuelven a soldar;
//  - entre placa y placa, lo INCANDESCENTE: más ancho donde está más caliente (el medio de la corriente y unas manchas que viajan), con sus hebras;
//  - cada placa tiene GRUESO: el canto que mira para acá se ve, y el de atrás se enciende con lo que tiene detrás;
//  - contra la orilla la corriente roza y queda una línea viva; las BURBUJAS se hinchan, revientan y salpican.
import type { GrupoAgua } from './agua_pintor';

const h2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Ruido que se repite cada 256, con cuántas manchas entran a lo largo y a lo ancho. De 0 a 255. */
function tabla(oct: [number, number, number][], s: number): Uint8Array {
  const t = new Float32Array(65536); let mn = 9, mx = -9;
  for (const [cx, cy, p] of oct) for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const X = (x * cx) / 256, Y = (y * cy) / 256, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(ix % cx, iy % cy, s + cx), b = h2((ix + 1) % cx, iy % cy, s + cx), c = h2(ix % cx, (iy + 1) % cy, s + cx), d = h2((ix + 1) % cx, (iy + 1) % cy, s + cx); t[y * 256 + x] += p * (a + (b - a) * u + (c - a + (a - b - c + d) * u) * v); }
  for (const v of t) { if (v < mn) mn = v; if (v > mx) mx = v; } const o = new Uint8Array(65536); for (let i = 0; i < 65536; i++) o[i] = Math.round(((t[i] - mn) / (mx - mn)) * 255); return o;
}
let COSTRA: Uint16Array | null = null, CALOR: Uint8Array | null = null, HEBRA: Uint8Array | null = null;
function preparar() {
  if (COSTRA) return;
  CALOR = tabla([[2, 3, 0.55], [5, 7, 0.45]], 61); HEBRA = tabla([[5, 34, 0.55], [13, 80, 0.45]], 67);
  // la costra: celdas de Voronoi (cada una un centro corrido al azar). Se guarda qué tan lejos queda cada punto de la rajadura más cercana (0 en ella) y el tono de su placa.
  // Unas rajaduras están abiertas y otras soldadas (apenas un hilo): así las placas salen de muchos tamaños y no como un panal
  const C = 14, P = 256 / C, px = new Float32Array(C * C), py = new Float32Array(C * C), wx = tabla([[9, 9, 0.6], [23, 23, 0.4]], 71), wy = tabla([[9, 9, 0.6], [23, 23, 0.4]], 73), gr = tabla([[40, 40, 0.5], [90, 90, 0.5]], 79), so = tabla([[18, 26, 0.6], [44, 60, 0.4]], 83);
  for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { px[j * C + i] = (i + 0.08 + h2(i, j, 5) * 0.84) * P; py[j * C + i] = (j + 0.08 + h2(i, j, 7) * 0.84) * P; }
  COSTRA = new Uint16Array(65536);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const o = y * 256 + x, X = x + (wx[o] - 128) * 0.045, Y = y + (wy[o] - 128) * 0.045, ci = Math.floor(X / P), cj = Math.floor(Y / P); let m = 1e9, k = 0, ax = 0, ay = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = (((ci + a) % C) + C) % C, j = (((cj + b) % C) + C) % C, qx = px[j * C + i] + (ci + a - i) * P, qy = py[j * C + i] + (cj + b - j) * P, d = (qx - X) ** 2 + (qy - Y) ** 2; if (d < m) { m = d; k = j * C + i; ax = qx; ay = qy; } }
    let e = 1e9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = (((ci + a) % C) + C) % C, j = (((cj + b) % C) + C) % C, n = j * C + i; const qx = px[n] + (ci + a - i) * P, qy = py[n] + (cj + b - j) * P, dx = qx - ax, dy = qy - ay, L = Math.hypot(dx, dy); if (L < 0.01) continue; const s = (((ax + qx) / 2 - X) * dx + ((ay + qy) / 2 - Y) * dy) / L, f = h2(Math.min(k, n), Math.max(k, n), 11); e = Math.min(e, f < 0.40 ? s + 2.1 : s); }
    // el tono: cada placa el suyo, lo rugoso, los pliegues de cuerda y el labio levantado contra la rajadura
    const cu = Math.sin((so[o] / 255) * 26 + h2(k, 3, 13) * 6) * 15, t = 112 + (h2(k, 1, 17) - 0.5) * 84 + (gr[o] - 128) * 0.42 + cu + (e < 1.7 ? 38 : 0);
    COSTRA[o] = Math.max(0, Math.min(255, Math.round(e * 27))) | (Math.max(0, Math.min(255, Math.round(t))) << 8);
  }
}
const BAY = Int8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
/** De qué es cada punto del trozo (0 nada, 1 placa, 2 al rojo, 3 el canto de una placa). */
const QUE = new Uint8Array(65536), D0 = new Int32Array(256), D1 = new Int32Array(256);

/** Cuánto se enfrió (0 a 1): la costra se cierra y lo que brillaba queda en un rojo oscuro. */
export const lavaFria = { k: 0 };
/** Pinta los puntos de lava de un grupo en el segundo `t` (en `out`, de w x h desde x0, y0). `P`: los 64 tonos, de la placa negra al blanco. */
export function pintarLava(g: GrupoAgua, P: Uint32Array, x0: number, y0: number, w: number, h: number, t: number, out: Uint32Array, semilla: number) {
  preparar(); const { est, n, idx, dep, c1, c2, luz } = g, C = COSTRA!, H = CALOR!, V = HEBRA!, rio = est === 0; QUE.fill(0, 0, w * h);
  // la corriente roza en las orillas y corre en el medio. Si las placas se corrieran distinto para siempre terminarían en hilachas: van dos copias que se estiran un rato y se turnan
  // (lo que se ve es una placa que se parte y otra que se suelda)
  const cic = 5.6, f = t / cic, p0 = f - Math.floor(f), p1 = f + 0.5 - Math.floor(f + 0.5), W0 = Math.round((1 - Math.abs(2 * p0 - 1)) * 256), W1 = 256 - W0, base = rio ? -t * 12.5 : -t * 1.7, vs = rio ? 6.4 : 1.6;
  for (let d = 0; d < 256; d++) { const s = (d / 255 - 0.4) * vs; D0[d] = Math.floor(base - s * (p0 - 0.5) * cic); D1[d] = Math.floor(base - s * (p1 - 0.5) * cic); }
  const salto = rio ? 0 : 23 << 8, ch = Math.floor(rio ? -t * 7.5 : -t * 2.2), hv = Math.floor(rio ? -t * 21 : -t * 4), pul = Math.sin(t * 0.83) * 7 + Math.sin(t * 2.1) * 3, FR = lavaFria.k, viva = 1 - FR;
  for (let i = 0; i < n; i++) {
    const at = idx[i], d = dep[i], p = c1[i], e = c2[i], x = at & 255, y = at >> 8, o = (y - y0) * w + x - x0, b = p & 65280;
    const v0 = C[((p + D0[d]) & 255) | b], v1 = C[((p + D1[d]) & 255) | ((b + salto) & 65280)], c = ((v0 & 255) * W0 + (v1 & 255) * W1) >> 8, ra = H[((e + ch) & 255) | (e & 65280)];
    const cal = (rio ? 48 : 92) + d * 0.33 + (ra - 128) * 1.05 + pul - FR * 230, by = BAY[((y & 3) << 2) | (x & 3)] * 0.075, arr = y > y0 ? QUE[o - w] : 0; let th = 12 + cal * 0.52, q: number, que: number; if (th < 8 * viva) th = 8 * viva;
    if (d < 34) th += (34 - d) * 1.8 * viva; // (contra la orilla la costra se rompe y queda la línea viva)
    if (c < th) {
      const k = (th - c) / th; que = 2; q = 36 + k * 23 + (cal - 110) * 0.05 + (V[((p + hv) & 255) | b] - 128) * 0.10 * k - FR * 16; if (d < 16) q -= (16 - d) * 0.5;
      if (arr === 1) { que = 3; q = 13 + k * 6; } else if (arr === 3 && q > 40) q = 40;
    } else {
      const to = ((v0 >> 8) * W0 + (v1 >> 8) * W1) >> 8, r = 1 - (c - th) / 34; que = 1; q = 1 + to * 0.072; if (r > 0) q += r * r * (5 + cal * 0.05); if (arr === 2) q += 6;
    }
    QUE[o] = que; let s = (q + by) | 0; s = s < 0 ? 0 : s > 63 ? 63 : s; const k = P[s], L = luz[i];
    if (L >= 250) { out[o] = k; continue; }
    // (la sombra del borde del mundo apaga todo, la de un muro casi no toca lo que está al rojo)
    const z = que === 2 ? Math.min(1, 0.35 + L / 250) * Math.min(1, L / 90) : L / 250; out[o] = (0xff000000 | (Math.round(((k >> 16) & 255) * z) << 16) | (Math.round(((k >> 8) & 255) * z) << 8) | Math.round((k & 255) * z)) >>> 0;
  }
  // las burbujas: cada una nace en su sitio de una grilla, se hincha, revienta y salpica (no se guarda nada: sale del reloj)
  if (FR > 0.3) return; const B = 38, BY = 24, pon = (X: number, Y: number, s: number) => { X -= x0; Y -= y0; if (X < 0 || Y < 0 || X >= w || Y >= h) return; const o = Y * w + X; if (QUE[o]) out[o] = P[s < 0 ? 0 : s > 63 ? 63 : s | 0]; };
  for (let gy = Math.floor(y0 / BY); gy * BY < y0 + h; gy++) for (let gx = Math.floor(x0 / B); gx * B < x0 + w; gx++) {
    const id = gy * 71 + gx + Math.floor(semilla * 13), cn = 2.6 + h2(id, 1, 3) * 3.4, vz = t / cn + h2(id, 2, 3), nn = Math.floor(vz), e = (vz - nn) * cn; if (e > 1.25 || h2(id, nn, 5) > 0.62) continue;
    const X = Math.floor(gx * B + h2(id, nn, 7) * B), Y = Math.floor(gy * BY + h2(id, nn, 9) * BY), ox = X - x0, oy = Y - y0; if (ox < 8 || oy < 7 || ox >= w - 8 || oy >= h - 5) continue; const o = oy * w + ox; if (QUE[o] !== 2 || !QUE[o - 7] || !QUE[o + 7] || !QUE[o - w * 6] || !QUE[o + w * 4]) continue;
    const R = 2.4 + h2(id, nn, 11) * 3.2;
    if (e < 0.85) { const r = 1 + (R - 1) * Math.pow(e / 0.85, 0.6), rr = Math.ceil(r); for (let v = -rr; v <= rr * 0.6; v++) for (let u = -rr; u <= rr; u++) { const D = (u / r) ** 2 + (v / (v < 0 ? r * 0.95 : r * 0.55)) ** 2; if (D > 1) continue; const l = (-u * 0.55 - v * 0.85) / r; pon(X + u, Y + v, D > 0.72 ? (v > 0 ? 24 : 36) : 43 + l * 15); } pon(X - Math.round(r * 0.35), Y - Math.round(r * 0.45), 63); }
    else { const a = (e - 0.85) / 0.4, r = R + a * 7, m = Math.ceil(r * 5); for (let k = 0; k < m; k++) { const an = (k / m) * Math.PI * 2; pon(Math.round(X + Math.cos(an) * r), Math.round(Y + Math.sin(an) * r * 0.5), 60 - a * 26); } for (let k = 0; k < 5; k++) { const an = h2(id + k, nn, 13) * Math.PI * 2, vv = 9 + h2(id + k, nn, 17) * 9; pon(Math.round(X + Math.cos(an) * vv * a), Math.round(Y - R - Math.sin(a * Math.PI) * vv * 0.9 + Math.sin(an) * 3 * a), 63 - a * 18); } }
  }
}
