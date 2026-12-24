// La sangre en los muros (23 dic 2026): el golpe que tira sangre contra una pared la mancha. Se busca hacia dónde iba la salpicadura; si a menos de dos
// celdas y media hay una cara que se ve (las que miran a +x o a +y), ahí queda el estallido con sus gotas y los chorros que bajan despacio. Cada mancha se
// pinta una vez en su propio lienzo chico, recortada a la pared (ancho y alto de verdad, altos_celda.json), y va en el orden del mundo pegada a su muro.
import type { Zona } from '../mundo/zona';
import { datosLuzDe } from './luz_forma';
import { claveSuelo } from './suelo_datos';

const G = globalThis as any, AN = 64, AL = 92;
interface MM { X: number; Y: number; prof: number; cv: HTMLCanvasElement; t: number; baja: number; cx: number; cy: number }
let de = ''; const porZona = new Map<string, MM[]>(); let lista: MM[] = [];
const azar = (s: number) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const RAMPA = [['#1a0203', '#33050a', '#4c0709', '#6d0d0c', '#96201a'], ['#08080c', '#131219', '#1f1d28', '#302c3a', '#4c465a'], ['#0b1203', '#172406', '#263a0b', '#3a5711', '#5b8420']].map((l) => l.map((q) => [parseInt(q.slice(1, 3), 16), parseInt(q.slice(3, 5), 16), parseInt(q.slice(5, 7), 16)]));
function zonaDe(z: Zona) { const k = claveSuelo(z); if (k === de) return; de = k; lista = porZona.get(k) ?? []; porZona.set(k, lista); while (porZona.size > 2) porZona.delete(porZona.keys().next().value!); }
/** Una salpicadura que salió de (x, y) hacia `ang` con fuerza `q`: si da en una pared, la mancha. */
export function mancharMuro(z: Zona, x: number, y: number, ang: number, q: number, pal: number, t: number, sem: number) {
  if (G.__muroLimpio) return; zonaDe(z); const D = datosLuzDe(z), c = Math.cos(ang), s = Math.sin(ang); let ax = x, ay = y;
  for (let d = 0.15; d < 2.6; d += 0.12) {
    const px = x + c * d, py = y + s * d, cx = Math.floor(px), cy = Math.floor(py); if (cx < 0 || cy < 0 || cx >= D.W || cy >= D.H) return; const A = D.cara[cy * D.W + cx];
    if (!A || D.org[cy * D.W + cx]) { if (A) return; ax = px; ay = py; continue; }
    // por qué cara entró: la que mira a +x (se venía de más x) o a +y
    const porX = Math.floor(ax) > cx, porY = Math.floor(ay) > cy; if (!porX && !porY) return; const cara = porX && (!porY || ax - cx > ay - cy) ? 1 : 2;
    const largo = cara === 1 ? ay : ax, u = largo; pintar(D, cx, cy, cara, u, Math.min(A - 14, 20 + 26 * q + 10 * Math.max(0, 1.2 - d)), q * (1.15 - d * 0.28), pal, t, sem); return;
  }
}
function pintar(D: ReturnType<typeof datosLuzDe>, cx: number, cy: number, cara: number, u: number, alto: number, q: number, pal: number, t: number, sem: number) {
  const r = azar(sem * 131 + cx * 7 + cy * 3), cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; const g = cv.getContext('2d')!, im = g.createImageData(AN, AL), px = im.data, R = RAMPA[pal] ?? RAMPA[0], e = new Float32Array(AN * AL), PIE = AL - 26;
  // (a: puntos a lo largo de la pared; b: alto sobre el piso; el dibujo va inclinado como la cara)
  const pend = cara === 2 ? 0.5 : -0.5, sig = cara === 2 ? 1 : -1;
  const mete = (a0: number, b0: number, ra: number, rb: number, k: number) => { for (let j = Math.floor(-rb - 1); j <= rb + 1; j++) for (let i = Math.floor(-ra - 1); i <= ra + 1; i++) { const d = Math.hypot(i / ra, j / rb); if (d > 1) continue; const a = Math.round(a0 + i), x = AN / 2 + a, y = Math.round(PIE - (b0 + j) + a * pend); if (x < 0 || y < 0 || x >= AN || y >= AL) continue; const o = y * AN + x; e[o] = Math.max(e[o], (1 - d * d) * k + 0.25 * k); } };
  const S = Math.max(0.35, Math.min(1.5, q)); mete(0, alto, 4 + 5 * S, 3.5 + 4 * S, 1);
  for (let i = 0; i < 10 + S * 16; i++) { const an = r() * 6.283, d = (5 + r() * 19) * S, f = 1 - d / (26 * S), ra = 0.8 + r() * 2.4 * f; mete(Math.cos(an) * d, alto + Math.sin(an) * d * 0.85 + 2, ra, ra * (0.8 + r() * 0.5), 0.55 + 0.4 * f); }
  let baja = 0; for (let i = 0; i < 2 + S * 4; i++) { const a = (r() - 0.5) * 15 * S, L = 8 + r() * 30 * S, w = r() < 0.4 ? 1.4 : 0.9; for (let k = 0; k < L; k += 0.8) if (alto - k > 0.5) mete(a + Math.sin(k * 0.3 + i) * 0.5, alto - 2 - k, w * (1 - 0.35 * k / L), 1, 0.85 - 0.4 * k / L); mete(a, Math.max(1, alto - 2 - L), w + 0.6, 1.4, 1); baja = Math.max(baja, L); }
  for (let y = 0; y < AL; y++) for (let x = 0; x < AN; x++) {
    const o = y * AN + x; let v = e[o]; if (v < 0.12) continue; const a = x - AN / 2, b = PIE - y + a * pend, w = u + (sig * a) / 16, qx = cara === 1 ? cx : Math.floor(w), qy = cara === 1 ? Math.floor(w) : cy; if (b < 0 || qx < 0 || qy < 0 || qx >= D.W || qy >= D.H) continue; const A = D.cara[qy * D.W + qx]; if (!A || b > A - 7) continue;
    // la cara tapada por otra pared delante no se mancha
    const fx = cara === 1 ? cx + 1 : qx, fy = cara === 1 ? qy : cy + 1; if (fx < D.W && fy < D.H && D.cara[fy * D.W + fx] > b) continue;
    v = Math.min(1, v); const lz = (e[o + 1] ?? 0) - (e[o - 1] ?? 0) + ((e[o + AN] ?? 0) - (e[o - AN] ?? 0)) * 1.3, tn = Math.max(0, Math.min(3.99, (0.62 - v * 0.38 + lz * 0.30 + (r() - 0.5) * 0.10) * 4)), i0 = tn | 0, f = tn - i0, A0 = R[i0], B0 = R[Math.min(4, i0 + 1)], p = o * 4; for (let c = 0; c < 3; c++) px[p + c] = A0[c] + (B0[c] - A0[c]) * f; px[p + 3] = Math.min(238, 90 + v * 190);
  }
  g.putImageData(im, 0, 0); const wx = cara === 1 ? cx + 1 : u, wy = cara === 1 ? u : cy + 1; lista.push({ X: Math.round((wx - wy) * 16), Y: Math.round((wx + wy) * 8), prof: cx + cy + (cara === 1 ? 0 : 0) + 0.4, cv, t, baja, cx, cy }); if (lista.length > 40) lista.splice(0, lista.length - 40);
}
/** Las manchas de los muros en el orden del mundo (los chorros bajan en unos 3 segundos). */
export function manchasMuro(z: Zona, t: number, ox: number, oy: number, W: number, H: number, ctx: CanvasRenderingContext2D, items: { prof: number; draw: () => void }[]) {
  zonaDe(z); const OX = Math.round(ox), OY = Math.round(oy), PIE = AL - 26;
  for (const m of lista) { const x = m.X + OX - AN / 2, y = m.Y + OY - PIE; if (x > W || y > H || x + AN < 0 || y + AL < 0) continue; const k = Math.min(1, 0.30 + 0.70 * Math.pow(Math.min(1, Math.max(0, t - m.t) / 3.2), 0.6)), h = Math.ceil(AL * k); items.push({ prof: m.prof, draw: () => ctx.drawImage(m.cv, 0, 0, AN, h, x, y, AN, h) }); }
}
