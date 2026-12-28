// Esculpir con volúmenes: lo que no sale de cajas ni de tornos (la cara de un coloso, el cráneo de una bestia, el lomo del gusano). Se dice qué hay adentro con una cuenta (negativo adentro, en celdas) y sale una
// malla pareja con la sombra de sus propios pliegues, dentro del mismo banco del cantero (moldes3d.ts): se tiñe, se quema y se hiela como cualquier pieza.
import type { Cantero, V3 } from './moldes3d';

export type Campo = (x: number, y: number, z: number) => number;
/** Une dos cuerpos con la juntura blanda (`k`: cuánto, en celdas). */
export const une = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** Le saca `b` a `a`. */
export const quita = (a: number, b: number, k: number) => -une(-a, b, k);
export const elip = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt((a * a) / (rx * rx) + (b * b) / (ry * ry) + (c * c) / (rz * rz)); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; };
/** Una vara de a hasta b, con su radio en cada punta. */
export const vara = (x: number, y: number, z: number, a: V3, b: V3, r0: number, r1 = r0) => { const px = x - a[0], py = y - a[1], pz = z - a[2], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz || 1))); return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (r0 + (r1 - r0) * t); };
export const cubo = (x: number, y: number, z: number, cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, r = 0) => { const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r, c = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r; };

/**
 * La malla de un campo, sumada al cantero. `C`: la caja donde se busca; `h`: el paso de la grilla (0,2 a 0,35: con menos pesa, con más se pierde el gesto). `pinta` se llama por cara, con su centro y hacia dónde mira:
 * ahí se elige tinte, clase, aspereza. La sombra de los pliegues sale del propio campo.
 */
export function esculpe(k: Cantero, f: Campo, C: [number, number, number, number, number, number], h: number, pinta?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => void, op: { ao?: number; sombra?: boolean } = {}): void {
  const nx = Math.ceil((C[3] - C[0]) / h) + 1, ny = Math.ceil((C[4] - C[1]) / h) + 1, nz = Math.ceil((C[5] - C[2]) / h) + 1, sx = 1, sy = nx, sz = nx * ny, V = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P: number[] = [], N: number[] = [], A: number[] = [];
  for (let c = 0, o = 0; c < nz; c++) for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++, o++) V[o] = f(C[0] + a * h, C[1] + b * h, C[2] + c * h);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8), ra = op.ao ?? h * 3;
  for (let c = 0; c < nz - 1; c++) for (let b = 0; b < ny - 1; b++) for (let a = 0; a < nx - 1; a++) {
    const o = c * sz + b * sy + a; let n = 0; for (let q = 0; q < 8; q++) { v[q] = V[o + (q & 1 ? sx : 0) + (q & 2 ? sy : 0) + (q & 4 ? sz : 0)]; if (v[q] < 0) n++; } if (!n || n === 8) continue; let x = 0, y = 0, z = 0, m = 0; for (const [i, j] of E) { if (v[i] < 0 === v[j] < 0) continue; const t = v[i] / (v[i] - v[j]); x += (i & 1 ? 1 : 0) + ((j & 1 ? 1 : 0) - (i & 1 ? 1 : 0)) * t; y += (i & 2 ? 1 : 0) + ((j & 2 ? 1 : 0) - (i & 2 ? 1 : 0)) * t; z += (i & 4 ? 1 : 0) + ((j & 4 ? 1 : 0) - (i & 4 ? 1 : 0)) * t; m++; }
    const X = C[0] + (a + x / m) * h, Y = C[1] + (b + y / m) * h, Z = C[2] + (c + z / m) * h, e = h * 0.6; let gx = f(X + e, Y, Z) - f(X - e, Y, Z), gy = f(X, Y + e, Z) - f(X, Y - e, Z), gz = f(X, Y, Z + e) - f(X, Y, Z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; id[o] = P.length / 3; P.push(X, Y, Z); N.push(gx, gy, gz); const s1 = f(X + gx * ra * 0.4, Y + gy * ra * 0.4, Z + gz * ra * 0.4) / (ra * 0.4), s2 = f(X + gx * ra, Y + gy * ra, Z + gz * ra) / ra; A.push(Math.max(0.16, Math.min(1, 0.18 + 0.45 * Math.max(0, Math.min(1, s1)) + 0.45 * Math.max(0, Math.min(1, s2)))));
  }
  const q = (i: number): V3 => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], m = (i: number): V3 => [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], cara = (a: number, b: number, c: number, d: number) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const L = [a, b, c, d], cx = (P[a * 3] + P[b * 3] + P[c * 3] + P[d * 3]) / 4, cy = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1] + P[d * 3 + 1]) / 4, cz = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2] + P[d * 3 + 2]) / 4, nn = m(a); for (const i of [b, c, d]) { nn[0] += N[i * 3]; nn[1] += N[i * 3 + 1]; nn[2] += N[i * 3 + 2]; } const l = Math.hypot(...nn) || 1; pinta?.(cx, cy, cz, nn[0] / l, nn[1] / l, nn[2] / l); const e = k.esc, ax = Math.abs(nn[0]), ay = Math.abs(nn[1]), az = Math.abs(nn[2]); k.cara(L.map(q), L.map(m), L.map((i) => A[i]), L.map((i): [number, number] => ay > ax && ay > az ? [P[i * 3] * e, P[i * 3 + 2] * e] : ax > az ? [P[i * 3 + 2] * e, -P[i * 3 + 1] * e] : [P[i * 3] * e, -P[i * 3 + 1] * e]), op.sombra ?? k.sombra); };
  for (let c = 0; c < nz - 1; c++) for (let b = 0; b < ny - 1; b++) for (let a = 0; a < nx - 1; a++) { const o = c * sz + b * sy + a, d = V[o] < 0; if (b && c && d !== V[o + sx] < 0) cara(id[o - sy - sz], id[o - sz], id[o], id[o - sy]); if (a && c && d !== V[o + sy] < 0) cara(id[o - sx - sz], id[o - sz], id[o], id[o - sx]); if (a && b && d !== V[o + sz] < 0) cara(id[o - sx - sy], id[o - sy], id[o], id[o - sx]); }
}
