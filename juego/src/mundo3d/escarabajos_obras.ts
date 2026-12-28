// Lo que hay en la Cueva de los Escarabajos, esculpido por código: las mudas de la reina (la misma bestia, cada vez más grande, siempre abierta por la espalda), los pilares que el viento dejó en pie, las pelotas que empujan con todo lo que
// juntaron adentro y los hormigueros de cera y arena de donde salen. Medidas en celdas (una persona mide 3,8).
import { ENSERES } from './enseres3d';
import { Cantero, type V3 } from './moldes3d';
import { elip, esculpe, quita, une, vara } from './esculpe3d';
import { calidad } from './luz';

type Caja = Parameters<(typeof ENSERES)[string]>[0];
type Molde = Cantero['m'];
const TAU = 6.283185, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); }, por = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k], mez = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const hz = (a: number, b: number, c: number) => { let h = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263 + Math.floor(c) * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** El grano: manchitas a la medida de un punto de pantalla y otras más anchas. Nada tallado queda liso. */
const grano = (x: number, y: number, z: number, e = 5.2) => 0.6 * hz(x * e, y * e, z * e) + 0.4 * hz(x * e * 0.4 + 9, y * e * 0.4, z * e * 0.4 + 3);

// ------------------------------------------------------------------ las mudas
const COLA: V3[] = [[0, 0.7, -2.5], [0, 0.85, -3.45], [0, 1.45, -4.25], [0, 2.4, -4.7], [0, 3.4, -4.45], [0, 4.1, -3.75]], RC = [0.5, 0.47, 0.43, 0.39, 0.35], AMBAR: V3 = [226, 186, 120], CANTO: V3 = [142, 96, 52], VERDIN: V3 = [178, 168, 104];
/** Cuánto se abrió la espalda en cada punto del lomo. */
const raja = (z: number) => 0.62 * ss(2.7, 1.5, z) * ss(-1.9, -0.2, z);
function fMuda(x: number, y: number, z: number): number {
  const a = Math.abs(x); let d = elip(a, y, z, 0, 0.75, 1.95, 1.32, 0.66, 1.2);
  if (z < 2.2 && z > -3.6) for (let i = 0; i < 7; i++) { const c = 0.95 - i * 0.55; if (Math.abs(z - c) > 0.9) continue; d = une(d, elip(a, y, z, 0, 0.74 - i * 0.01, c, 1.48 - ((i - 1.6) / 5) ** 2 * 0.62, 0.7 - i * 0.03, 0.4), 0.07); }
  if (z < -1.9) { for (let i = 0; i < 5; i++) d = Math.min(d, vara(a, y, z, COLA[i], COLA[i + 1], RC[i] * 0.72, RC[i])); d = Math.min(d, elip(a, y, z, 0, 4.4, -3.2, 0.42, 0.42, 0.58)); d = Math.min(d, vara(a, y, z, [0, 4.5, -2.8], [0, 3.8, -2.05], 0.2, 0.05)); }
  if (z > 1.6 && a > 0.4) { d = une(d, vara(a, y, z, [0.8, 0.7, 2.5], [2.05, 1.05, 3], 0.27, 0.31), 0.12); d = Math.min(d, vara(a, y, z, [2.05, 1.05, 3], [2.55, 0.85, 4.1], 0.27, 0.36)); d = Math.min(d, elip(a, y, z, 2.8, 0.8, 5.05, 0.68, 0.52, 1.05)); d = une(d, vara(a, y, z, [2.5, 0.8, 5.7], [2.3, 0.72, 7], 0.27, 0.07), 0.1); d = une(d, vara(a, y, z, [3.2, 0.8, 5.6], [2.75, 0.7, 7.05], 0.25, 0.06), 0.1); }
  const w = raja(z); if (w > 0.02) { d -= 0.13 * Math.exp(-(((a - w - 0.1) / 0.13) ** 2)) * ss(0.7, 1.1, y); d = quita(d, Math.max(a - w * ss(0.35, 1.25, y) - 0.03, 0.42 - y), 0.05); }
  return d;
}
let MU: Molde | null = null, MP: Molde | null = null;
/** La muda, parada en el piso. */
function muda(): Molde {
  if (MU) return MU; const k = new Cantero(77), h = calidad.movil ? 0.2 : 0.145; k.asp = 120; k.usa(9, AMBAR);
  esculpe(k, fMuda, [-3.7, -0.1, -5.3, 3.7, 5.1, 7.3], h, (x, y, z, nx, ny) => { const a = Math.abs(x), w = raja(z); if (w > 0.05 && a < w + 0.05 && y < 1.32 && (nx * x < 0.2 || y < 0.9)) { k.ti = [20, 13, 8]; k.pasa = 0; k.asp = 230; return; } const an = z < 2 && z > -3.2 ? Math.abs(((0.95 - z) / 0.55 + 0.5) % 1 - 0.5) * 2 : 0.5, n = Math.sin(x * 3.1 + z * 1.7) * 0.5 + Math.sin(z * 5.3 - y * 4 + x) * 0.5; k.asp = 130; k.pasa = 150; k.ti = por(mez(mez(AMBAR, CANTO, lim(0, 1, ss(0.62, 1, an) * 0.85 + ss(0.2, -0.6, ny) * 0.4)), VERDIN, lim(0, 0.6, 0.2 + n * 0.35)), 0.68 + 0.36 * grano(x, y, z)); if (w > 0.05 && a < w + 0.26) k.ti = mez(k.ti, [250, 224, 170], 0.65); if (hz(x * 3.1, 7, z * 3.1) > 0.965 && ny > 0.3) k.ti = [60, 40, 24]; }, { ao: 0.28 });
  // las patas, encogidas como quedan
  k.pasa = 110; k.asp = 120; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 1.75 - i * 0.85, f = (1.5 - i) * 0.5, A: V3 = [s * 1.1, 0.62, z], B: V3 = [s * (2.15 + (i % 2) * 0.2), 1.75 - i * 0.1, z + f * 0.7], C: V3 = [s * (3 + (i % 2) * 0.25), 0.8, z + f * 1.4], D: V3 = [s * (2.85 + (i % 2) * 0.3), 0.02, z + f * 1.9]; k.ti = por(CANTO, 1.25); k.tubo([A, B], [0.2, 0.17], 6); k.bola(B, 0.2, 6); k.ti = AMBAR; k.tubo([B, C], [0.15, 0.12], 5); k.ti = por(CANTO, 1.1); k.tubo([C, D], [0.1, 0.03], 5); } k.pasa = 0; return (MU = k.m);
}
/** La misma, prendida de la pared: el vientre contra la roca y la cabeza para arriba. */
function mudaParada(): Molde { if (MP) return MP; const m = muda(), p = m.p.slice(), n = m.n.slice(); for (let i = 0; i < p.length; i += 3) { p[i] = -m.p[i]; p[i + 1] = m.p[i + 2] + 5; p[i + 2] = m.p[i + 1]; n[i] = -m.n[i]; n[i + 1] = m.n[i + 2]; n[i + 2] = m.n[i + 1]; } return (MP = { ...m, p, n }); }

// ------------------------------------------------------------------ los pilares del ruedo
/** Un pilar de roca que quedó en pie: gastado por capas, con el remate roto. `roto`: lo que queda cuando cae. */
export function pilarRoca(sem: number, roto: boolean, H = 9): Molde {
  const k = new Cantero(sem * 3 + (roto ? 1 : 0)), a = sem * 0.7, h = calidad.movil ? 0.3 : 0.21; k.asp = 226; k.usa(2, [150, 142, 134]); const capa = (y: number) => { const s = y / 1.32 + a * 0.13, i = Math.floor(s), f = s - i, q = Math.abs(Math.sin(i * 12.9 + a)) * 0.34; return q * ss(0, 0.16, f) * ss(1, 0.72, f); };
  const f = (x: number, y: number, z: number) => { const r = Math.hypot(x, z), t = Math.atan2(z, x), R = 1.32 - 0.2 * ss(0, H, y) + capa(y) + 0.13 * Math.sin(t * 3 + y * 0.6 + a) + 0.07 * Math.sin(t * 7 - y * 1.4 + a) + 1.1 * Math.exp(-(y + 0.3) / 0.55), cima = (roto ? 1.3 : H) + 0.7 * Math.sin(x * 1.5 + a) + 0.45 * Math.sin(z * 2.3 - a * 2) + 0.25 * Math.sin(x * 4 + z * 3); return Math.max((r - R) * 0.82, (y - cima) * 0.72); };
  esculpe(k, f, [-2.9, -0.5, -2.9, 2.9, (roto ? 1.3 : H) + 1.5, 2.9], h, (_x, y, _z, _nx, ny) => { k.usa(2, por([152, 142, 132], (0.86 + 0.14 * Math.sin(y * 1.9 + a)) * (ny > 0.75 ? 1.16 : 1))); }, { ao: 0.7 });
  if (roto) for (let i = 0; i < 13; i++) { const t = k.R() * TAU, d = 1.6 + k.R() * 1.7, e = 0.24 + k.R() * 0.5; k.usa(2, por([150, 140, 130], 0.8 + k.R() * 0.35)); k.bola([Math.cos(t) * d, e * 0.35, Math.sin(t) * d], [e, e * 0.75, e * 0.9], 7, { deforma: (q) => 1 + Math.sin(q[0] * 5 + i) * 0.16 + Math.sin(q[2] * 7 + i * 2) * 0.1 }); }
  return k.m;
}

// ------------------------------------------------------------------ las pelotas
/** Una pelota de arena, huesos y lo que encontraron. */
export function pelota(k: Cantero, r: number, y = r * 0.94) {
  const a = k.R() * 9, f = (x: number, w: number, z: number) => { const d = Math.hypot(x, w - y, z), u = x / (d || 1), v = (w - y) / (d || 1), q = z / (d || 1); return d - r * (1 + 0.05 * Math.sin(u * 5 + a) * Math.sin(q * 6 - a) + 0.035 * Math.sin(v * 11 + u * 7) + 0.05 * (hz(u * 5 + 20, v * 5 + 20, q * 5 + 20) - 0.5)); };
  k.asp = 242; k.usa(7, [150, 136, 116]); esculpe(k, f, [-r * 1.2, y - r * 1.2, -r * 1.2, r * 1.2, y + r * 1.2, r * 1.2], calidad.movil ? 0.24 : 0.17, (x, w, z) => { k.usa(7, por(mez([164, 148, 124], [122, 108, 88], hz(x * 2.6, w * 2.6, z * 2.6)), 0.8 + 0.35 * grano(x, w, z))); }, { ao: 0.3 });
  for (let i = 0; i < 40; i++) { const t = k.R() * TAU, c = k.R() * 2 - 1, s = Math.sqrt(1 - c * c), n: V3 = [Math.cos(t) * s, c, Math.sin(t) * s], P = (q: number): V3 => [n[0] * q, y + n[1] * q, n[2] * q], e = k.R(); if (e < 0.42) { k.usa(7, por([158, 144, 122], 0.7 + k.R() * 0.5)); const b = 0.1 + k.R() * 0.16; k.bola(P(r), [b, b * 0.8, b], 5); } else if (e < 0.76) { const u: V3 = [n[2], (k.R() - 0.5) * 0.8, -n[0]], L = 0.24 + k.R() * 0.34, p = P(r * 1.03); k.hueso([p[0] - u[0] * L, p[1] - u[1] * L, p[2] - u[2] * L], [p[0] + u[0] * L, p[1] + u[1] * L, p[2] + u[2] * L], 0.055); } else if (e < 0.88) { k.usa(0, [62, 104, 58]); k.asp = 90; k.metal = 90; k.bola(P(r), [0.17, 0.1, 0.21], 6); k.metal = 0; k.asp = 242; } else { k.usa(0, [220, 172, 78]); k.asp = 80; k.metal = 200; k.torno(P(r)[0], P(r)[1], P(r)[2], [[0.01, 0], [0.12, 0.01], [0.12, 0.04], [0.01, 0.05]], 7); k.metal = 0; k.asp = 242; } }
  const g = k.R() * TAU; k.calavera([Math.cos(g) * r * 0.92, y + r * 0.34, Math.sin(g) * r * 0.92], 0.42, Math.PI / 2 - g); k.usa(9, [128, 92, 68]); const m = g + 2.1, q: V3 = [Math.cos(m) * r * 0.96, y + r * 0.1, Math.sin(m) * r * 0.96]; k.tubo([q, [q[0] * 1.24, q[1] + 0.3, q[2] * 1.24], [q[0] * 1.3, q[1] + 0.72, q[2] * 1.3]], [0.13, 0.1, 0.08], 6); for (let i = 0; i < 4; i++) k.tubo([[q[0] * 1.3, q[1] + 0.7, q[2] * 1.3], [q[0] * 1.32 + (i - 1.5) * 0.07, q[1] + 0.98, q[2] * 1.32]], [0.035, 0.022], 4);
}
/** El hormiguero: agujas de cera y arena, con bocas por donde entran y salen. */
function hormiguero(k: Cantero, r: number, al: number, piso: (u: number, d: number) => number) {
  const a = k.R() * 9, S: { x: number; z: number; r: number; h: number }[] = [{ x: 0, z: 0, r: r * 0.52, h: al * 2.1 }], B: V3[] = []; for (let i = 0; i < 6; i++) { const t = i * 1.05 + a, d = r * (0.42 + 0.2 * k.R()); S.push({ x: Math.cos(t) * d, z: Math.sin(t) * d, r: r * (0.24 + 0.16 * k.R()), h: al * (0.7 + 0.9 * k.R()) }); }
  for (const q of S) for (let i = 0; i < 3; i++) { const t = a + i * 2.1 + q.h * 3, y = q.h * (0.18 + i * 0.25), R = q.r * (1 - y / q.h * 0.8); B.push([q.x + Math.cos(t) * R, y, q.z + Math.sin(t) * R]); } B.push([r * 0.3, 0.2, r * 0.62], [r * 0.66, 0.22, r * 0.2]);
  const f = (x: number, y: number, z: number) => { let d = 9; for (const q of S) { const l = Math.hypot(x - q.x, z - q.z), t = Math.atan2(z - q.z, x - q.x), R = q.r * (1 - 0.82 * lim(0, 1, y / q.h)) * (1 + 0.16 * Math.sin(t * 5 + q.h * 4 + y * 0.8)) + 0.5 * q.r * Math.exp(-Math.max(0, y) / 0.35); d = une(d, Math.max((l - R) * 0.78, y - q.h), 0.16); } d += 0.05 * Math.sin(y * 9 + x * 2.2) ; for (const b of B) d = quita(d, Math.hypot(x - b[0], (y - b[1]) * 0.85, z - b[2]) - 0.17, 0.08); return d; };
  k.asp = 236; esculpe(k, f, [-r * 1.3, Math.min(-0.3, piso(0, 0) - 0.4), -r * 1.3, r * 1.3, al * 2.3, r * 1.3], calidad.movil ? 0.24 : 0.16, (x, y, z) => { let m = 9; for (const b of B) m = Math.min(m, Math.hypot(x - b[0], (y - b[1]) * 0.85, z - b[2])); if (m < 0.27) { k.usa(9, [26, 18, 12]); return; } k.usa(7, por(mez([176, 158, 132], [118, 104, 86], lim(0, 1, 0.4 + 0.45 * Math.sin(y * 5 + x * 1.3))), 0.78 + 0.4 * grano(x, y, z))); }, { ao: 0.35 });
}
/** Un caparazón de escarabajo gigante, vacío: los dos élitros sueltos, abiertos atrás, el escudo del cuello y el borde de la cabeza con sus dientes. Dado vuelta es un cuenco. `pila`: cuántos hay, metidos uno en otro y atados para la carga. */
function cascara(k: Cantero, r: number, vuelta: boolean, pila = 1) {
  const Y = r * 0.8, ab = vuelta ? 0.05 : 0.17, ca = Math.cos(ab), sa = Math.sin(ab), z0 = r * 0.5, g = 0.1 * r + 0.05;
  const elitro = (x: number, y: number, z: number) => { const a = Math.abs(x), w = z - z0, u = a * ca + w * sa, v = w * ca - a * sa; return Math.max(elip(u, y, v, 0, -0.04 * r, -r * 0.62, r * 0.84, r * 0.8, r * 1.02) - 0.018 * r * Math.cos(u / r * 26) * ss(0.12, 0.4, y / r), 0.035 * r - u); }, escudo = (x: number, y: number, z: number) => Math.max(elip(x, y, z, 0, -0.06 * r, r * 0.66, r * 0.74, r * 0.62, r * 0.5), z0 + 0.05 * r - z + 0.12 * x * x / r), testa = (x: number, y: number, z: number) => elip(x, y, z, 0, 0.02 * r, r * 1.12, r * 0.46, r * 0.2, r * 0.36) + 0.05 * r * Math.cos(x / r * 15) * ss(1.2, 1.42, z / r);
  const f = (x: number, y0: number, z: number) => { const y = vuelta ? Y - y0 : y0, d = Math.min(elitro(x, y, z), escudo(x, y, z), testa(x, y, z)); return Math.max(Math.max(d, -(d + g)), -y); }, h = calidad.movil ? 0.16 : 0.1;
  const uno = (yy: number, gi: number, dx: number, vt: boolean, paso = h) => { const c = Math.cos(gi), s = Math.sin(gi); k.usa(9, [70, 80, 52]); esculpe(k, (x, y, z) => f((x - dx) * c - z * s, y - yy, (x - dx) * s + z * c), [-r * 1.3 + dx, yy - 0.12, -r * 1.55, r * 1.3 + dx, yy + r * 1.05, r * 1.6], paso, (X, y1, Z, nx, ny0, nz) => { const x = (X - dx) * c - Z * s, z = (X - dx) * s + Z * c, y0 = y1 - yy, y = vt ? Y - y0 : y0, ny = vt ? -ny0 : ny0, NX = nx * c - nz * s, NZ = nx * s + nz * c, a = Math.abs(x) / r, af = NX * x + ny * (y + r * 0.1) + NZ * (z + r * 0.12) > 0, gr = 0.7 + 0.4 * grano(X, y1, Z), alto = ss(0.15, 0.7, y / r), canto = y / r < 0.12 || a < 0.07 && z < z0;
    k.ti = por(!af ? mez([150, 112, 70], [84, 58, 38], ss(0.5, 0.1, y / r)) : canto ? [126, 84, 44] : mez([32, 46, 36], mez([58, 92, 62], [122, 98, 54], ss(0.35, 0.95, a) * 0.7 + 0.3 * hz(x * 1.7, y * 1.7, z * 1.7)), alto), gr); k.metal = af ? 90 : 0; k.asp = af ? 88 : 200; }, { ao: 0.32 }); k.metal = 0; };
  if (pila < 2) { uno(0, 0, 0, vuelta); if (!vuelta) { k.usa(9, [52, 46, 34]); k.asp = 110; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = r * (0.52 - i * 0.55), f2 = (1 - i) * 0.5; k.tubo([[s * r * 0.7, r * 0.12, z], [s * r * 1.12, r * 0.26, z + f2 * r * 0.5], [s * r * 1.32, 0.03, z + f2 * r * 0.9]], [0.1 * r, 0.08 * r, 0.03 * r], 5); } } return; }
  for (let i = 0; i < pila; i++) uno(i * r * 0.3, (k.R() - 0.5) * 0.36, (k.R() - 0.5) * 0.14 * r, vuelta, i < pila - 1 ? h * 1.55 : h); k.usa(9, [150, 122, 82]); k.asp = 235; const H = (pila - 1) * r * 0.3 + (vuelta ? Y : 0.06 * r); for (const z of [-0.36, 0.2]) { const w = r * (z < 0 ? 0.93 : 0.86), L: V3[] = [[-w * 0.97, 0, z * r], [-w * 1.02, H * 0.55, z * r]]; if (vuelta) for (let i = 0; i <= 4; i++) L.push([w * (i / 2 - 1), H - Math.sin((i / 4) * 3.14) * 0.06 * r + 0.03, z * r]); else for (let i = 0; i <= 8; i++) { const t = 3.14159 * (1 - i / 8); L.push([Math.cos(t) * w, H + Math.sin(t) * r * 0.79, z * r]); } L.push([w * 1.02, H * 0.55, z * r], [w * 0.97, 0, z * r]); k.tubo(L, L.map(() => 0.05), 5); }
}

Object.assign(ENSERES, {
  /** La muda. `v`: 'suelo' o 'pared' (prendida de la roca de atrás); `talla`: cuánto había crecido. */
  esc_muda: (c: Caja) => { const t = c.op.gran ?? 1, gi = Math.atan2(c.op.mira?.[0] ?? 0, c.op.mira?.[1] ?? 1); if (c.op.v === 'pared') c.junta(mudaParada(), 0, c.op.sube ?? 0, 0, t, gi); else c.junta(muda(), 0, Math.min(c.piso(0, 0), 0) - 0.05, 0, t, gi); c.k.usa(9, [120, 88, 52]); c.k.bola([0, -0.6, 0], 0.2, 4); },
  esc_pelota: (c: Caja) => pelota(c.k, c.op.r ?? 1.1, (c.op.r ?? 1.1) * 0.86),
  esc_hormiguero: (c: Caja) => hormiguero(c.k, c.op.r ?? 2, c.op.al ?? 1.5, c.piso),
  esc_cascara: (c: Caja) => cascara(c.k, c.op.r ?? 1, !!c.op.vuelta, c.op.pila ?? 1),
});
