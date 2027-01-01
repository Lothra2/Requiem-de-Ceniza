// La Boca: la calavera del alto de una casa por donde sale el río de huesos de las Catacumbas. «La tallaron para que los muertos tuvieran por dónde entrar.» Está esculpida como una de verdad (esculpe3d.ts): la frente con sus dos lomas, las sienes hundidas,
// el ceño, las cuencas torcidas hacia afuera, los pómulos que vuelan hasta el oído, el hueco de la nariz con su espina, los dientes de arriba gastados de tanto dejar pasar, y la quijada, que se le cayó: quedan las dos ramas de pie y unos dientes que asoman del río.
// Mira hacia +z, el pie en 0, y por adentro se camina: entre -4,6 y 4,6 no hay nada más abajo que los dientes.
import { elip, esculpe, quita, une, vara } from './esculpe3d';
import type { Cantero, V3 } from './moldes3d';

/** Dónde están las cuencas, y su piso (ahí van las velas). */ export const CUENCA = { x: 2.62, y: 6.85, z: 1.3, piso: 5.72 };
const huevo = (x: number, y: number, z: number, a: number, b: number, c: number) => elip(x, y, z, 0, 0, 0, a, b, c);
/** Ruido suave en tres dimensiones, de -1 a 1. */
const grano = (x: number, y: number, z: number) => { const h = (a: number, b: number, c: number) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t: number) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), m = (a: number, b: number, t: number) => a + (b - a) * t; return m(m(m(h(i, j, k), h(i + 1, j, k), u), m(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), m(m(h(i, j, k + 1), h(i + 1, j, k + 1), u), m(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; };
const RAJA: V3[] = [[-0.9, 11.4, -2.4], [-1.5, 10.6, -0.2], [-0.95, 9.9, 0.9], [-1.75, 9.25, 1.5], [-1.45, 8.5, 1.9], [-2.1, 7.9, 1.9]], RAJA2: V3[] = [[-1.5, 10.6, -0.2], [-2.9, 10.2, -0.3], [-3.7, 9.5, 0]];
const diente = (i: number) => { const h = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1; return h; };

function forma(x0: number, y: number, z: number): number {
  const s = x0 < 0 ? -1 : 1, x = Math.abs(x0);
  // el casco: la bóveda, la frente con sus dos lomas, y la nuca que se pierde en la pared
  let d = huevo(x, y - 7.75, z + 3.1, 5.75, 3.95, 5.2); d = une(d, huevo(x - 1.35, y - 8.95, z + 0.75, 2.9, 2.05, 2.5), 1.6); d = quita(d, huevo(x - 6.75, y - 7.35, z + 0.2, 1.75, 2.3, 2.5), 1.3);
  // la cara: el maxilar, el ceño y los pómulos
  d = une(d, huevo(x, y - 5.15, z - 0.05, 2.75, 1.5, 2.05), 1.1); d = une(d, Math.min(vara(x, y, z, [0.35, 8.02, 1.62], [2.5, 8.5, 1.72], 0.58, 0.66), vara(x, y, z, [2.5, 8.5, 1.72], [4.75, 7.55, 0.55], 0.66, 0.6)), 0.55); d = une(d, Math.min(vara(x, y, z, [1.75, 5.15, 1.45], [4.35, 5.55, 0.95], 0.66, 0.84), vara(x, y, z, [4.35, 5.55, 0.95], [6.15, 6.2, -1.9], 0.72, 0.5)), 0.6); d = une(d, vara(x, y, z, [4.75, 7.5, 0.5], [4.5, 5.9, 0.95], 0.5, 0.6), 0.45); d = une(d, vara(x, y, z, [0, 7.7, 1.75], [0, 6.75, 2.3], 0.5, 0.36), 0.5);
  // lo que falta: las cuencas (caídas hacia afuera), la nariz y el hueco debajo del pómulo
  { const a = x - CUENCA.x, b = y - CUENCA.y + a * 0.16, q = Math.pow(Math.pow(Math.abs(a) / 1.62, 2.7) + Math.pow(Math.abs(b) / 1.2, 2.7), 1 / 2.7), c = z - CUENCA.z; d = quita(d, Math.max((q - 1) * 1.25, -c - 2.3 + 0.16 * (a * a + b * b)), 0.34); } d = quita(d, Math.min(huevo(x - 0.36, y - 5.72, z - 2.1, 0.47, 0.72, 1.5), huevo(x, y - 6.35, z - 2.2, 0.36, 0.62, 1.4)), 0.2); d = une(d, vara(x, y, z, [0, 5.05, 1.95], [0, 5.3, 2.5], 0.2, 0.08), 0.2); d = quita(d, huevo(x - 4.3, y - 4.05, z + 0.4, 1.5, 1.15, 2.2), 0.6);
  // por adentro: el paso, del ancho de la tierra, y el paladar
  d = quita(d, Math.max(Math.abs(x) - 4.5, y - 4.35 - 0.5 * Math.cos(Math.min(1, x / 4.5) * 1.5), -z - 9), 0.5);
  // los dientes de arriba: once sitios en arco, dos que faltan y uno partido. Anchos adelante, muelas a los lados
  { const R = 3.35, zc = -1.55, a = Math.atan2(x0, (z - zc) * 1.02), da = 0.262, i = Math.max(-5, Math.min(5, Math.round(a / da))), h = diente(i); if (i !== -2 && i !== 4) { const t = i * da, cx = Math.sin(t) * R, cz = zc + Math.cos(t) * R, co = Math.cos(t), si = Math.sin(t), u = (x0 - cx) * co - (z - cz) * si, w = (x0 - cx) * si + (z - cz) * co, la = (i === 3 ? 0.55 : 1.15 + 0.3 * h - 0.05 * Math.abs(i)) * 0.5, an = Math.abs(i) > 2 ? 0.42 : 0.36, c = y - (4.02 - la + 0.35), q = Math.hypot(Math.max(0, Math.abs(u) - an + 0.14), Math.max(0, Math.abs(c) - la + 0.06), Math.max(0, Math.abs(w) - 0.28 + 0.14)) - 0.15 - 0.03 * Math.cos(u * 9); d = une(d, q, 0.13); } }
  // la quijada: las dos ramas de pie, vencidas para afuera, y lo que asoma del río a cada lado
  { const a = vara(x, y, z, [5.75, 5.6, -2.3], [5.55, 2.6, -1.7], 0.5, 0.78), b = vara(x, y, z, [5.55, 2.6, -1.7], [5.25, 0.5, 0.4], 0.8, 0.95), c = vara(x, y, z, [5.25, 0.5, 0.4], [4.95, -0.2, s < 0 ? 2.9 : 2.1], 0.95, 0.7); d = Math.min(d, une(une(a, b, 0.5), c, 0.5)); for (let i = 0; i < 3; i++) { if (s > 0 && i === 2) continue; const zz = 0.5 + i * 0.85; d = Math.min(d, huevo(x - 5.0 + i * 0.06, y - 1.35 + 0.1 * i, z - zz, 0.34, 0.72 - 0.1 * diente(i + (s > 0 ? 20 : 30)), 0.36)); } }
  // los años: la costura del cráneo, las rajaduras y lo picado
  if (d > -0.5 && d < 0.6) { const co = Math.abs(z + 2.35 - 0.05 * x * x + 0.16 * Math.sin(x0 * 5.1) + 0.09 * Math.sin(x0 * 11.7)), ca = Math.abs(x0 + 0.1 * Math.sin(z * 6.3)); if (y > 8.2) d = Math.max(d, -(Math.max(0, z < -2.3 ? Math.min(co, ca) : co) - 0.055) - (d < -0.16 ? 9 : 0)); let r = 9; for (const L of [RAJA, RAJA2]) for (let i = 0; i + 1 < L.length; i++) r = Math.min(r, vara(x0, y, z, L[i], L[i + 1], L === RAJA ? 0.05 + 0.02 * i : 0.05)); d = Math.max(d, -r); d += 0.055 * grano(x0 * 0.9, y * 0.9, z * 0.9) + 0.035 * grano(x0 * 2.4 + 9, y * 2.4, z * 2.4) + 0.12 * Math.max(0, grano(x0 * 1.3 + 31, y * 1.3, z * 1.3) - 0.45); } return d;
}
/** La deja en el cantero. `caliza`: de qué piedra es. */
export function calaveraBoca(k: Cantero, caliza: V3, movil: boolean): void {
  const b0 = k.brilla; esculpe(k, forma, [-7.2, -0.9, -8.6, 7.2, 12.2, 3.3], movil ? 0.38 : 0.25, (x, y, z, _nx, ny) => {
    const g = 0.94 + 0.14 * grano(x * 0.6, y * 0.6 + 3, z * 0.6) + 0.09 * grano(x * 3, y * 3, z * 3), diente2 = y < 4.35 && y > 2.2 && Math.abs(x) < 3.9 && z > 0.3, mu = Math.max(0, ny) * 0.14 * (0.5 + 0.5 * grano(x * 0.8 + 7, y, z * 0.8)), a = Math.abs(x) - CUENCA.x, hondo = Math.hypot(a / 1.72, (y - CUENCA.y) / 1.32) < 1.02 && z < 1.3 ? Math.max(0, Math.min(1, (1.3 - z) / 2)) : 0, na = Math.abs(x) < 0.95 && y > 4.95 && y < 7 && z < 1.7 && z > 0 ? 0.72 : 0, lu = g * (1 - 0.82 * Math.max(hondo, na));
    k.ti = diente2 ? [212 * lu, 196 * lu, 164 * lu] : [caliza[0] * lu * (1 - mu), caliza[1] * lu * (1 - mu * 0.5), caliza[2] * lu * (1 - mu)]; /* (lo que alumbran por dentro las velas que alguien les dejó) */ k.brilla = hondo > 0 ? Math.max(0, 1 - Math.abs(y - CUENCA.piso - 0.5) / 1.5) * (1 - hondo * 0.6) * 9 : 0;
  }, { ao: 1.5 }); k.brilla = b0;
}
