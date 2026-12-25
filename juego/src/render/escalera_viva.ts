// La luz de la Escalera al Trono (acto 7, 25 dic 2026): el haz que sube del pozo y la gloria que sale de la raja del cielo, detrás del trono. Horneadas eran un prisma liso y unos discos amarillos.
// Ahora son dos láminas de luz de pixel (tramadas en Bayer, a puntos enteros) que se funden una con otra despacio, con el polvo de oro que sube y el que cae del halo partido. El haz se pinta entre la pieza
// del medio y las losas que le pasan por delante (`mon_escalera_frente`); la gloria, detrás de la pieza del medio. Se arman de a poco (unos 2 ms por cuadro) para no trabar la llegada. `__escaleraQuieta` las apaga.
const G = globalThis as any;
/** En puntos del dibujo desde el pie de la pieza del medio (catalogo/escalera_trono.ts: el pozo a z 47, el pie de la isla a unos 530, el centro del halo a 740). */
const POZO = -104, PIE = -694, HALO = -951;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const h1 = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, sua = (t: number) => t * t * (3 - 2 * t);
const r1 = (x: number, s: number) => { const i = Math.floor(x), f = sua(x - i); return h1(i + s * 57) * (1 - f) + h1(i + 1 + s * 57) * f; };
const r2 = (x: number, y: number, s: number) => { const j = Math.floor(y), f = sua(y - j); return r1(x, s + j * 13.7) * (1 - f) + r1(x, s + (j + 1) * 13.7) * f; };
/** De la fuerza (0 a 1) al color: pardo de oro, oro, crema y blanco. */
const RAMPA = [[84, 48, 12], [150, 96, 26], [214, 154, 52], [248, 206, 104], [255, 236, 176], [255, 250, 232]];
type Lamina = { c: HTMLCanvasElement; listo: boolean; paso: (ms: number) => void };
function lamina(w: number, h: number, fuerza: (x: number, y: number) => number, niveles: number, oscura = false): Lamina {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!, img = g.createImageData(w, h), d = img.data; let y = 0;
  const L: Lamina = { c, listo: false, paso(ms) {
    const t0 = performance.now();
    while (y < h && performance.now() - t0 < ms) { for (let x = 0; x < w; x++) { const v = fuerza(x, y); if (v <= 0.004) continue; const q = Math.min(niveles, Math.floor(v * niveles + BAYER[(y & 3) * 4 + (x & 3)])) / niveles; if (q <= 0) continue; const i = (y * w + x) * 4; if (oscura) { d[i] = 16; d[i + 1] = 12; d[i + 2] = 9; d[i + 3] = q * 255; continue; } const p = q * (RAMPA.length - 1), k = Math.min(RAMPA.length - 2, Math.floor(p)), f = p - k; for (let e = 0; e < 3; e++) d[i + e] = RAMPA[k][e] + (RAMPA[k + 1][e] - RAMPA[k][e]) * f; d[i + 3] = Math.min(255, 22 + q * 240); } y++; }
    if (y >= h) { g.putImageData(img, 0, 0); L.listo = true; }
  } };
  return L;
}
const AW = 168, AH = POZO - PIE + 26, GW = 620, GH = 560;
/** El haz: el alma en el medio, hebras que no llegan parejas arriba y el borde que se deshace. */
const haz = (s: number) => lamina(AW, AH, (x, y) => {
  const q = 1 - y / AH, an = 58 - q * 22, u = (x + 0.5 - AW / 2) / an, l = Math.abs(u); if (l > 1.36) return 0; const hebra = r2(u * 5.2 + q * 0.7, q * 3.2, s) * 0.62 + r2(u * 13 - q * 0.5, q * 5, s + 3) * 0.38, alto = 0.66 + 0.34 * r1(u * 7 + 9, s + 8);
  const lado = Math.exp(-u * u * 3.4) * (0.34 + 0.9 * hebra), alma = Math.exp(-u * u * 34) * 0.62, sube = Math.max(0, Math.min(1, (alto - q) / 0.3)), nace = Math.min(1, (AH - y) / 26 + (1 - Math.min(1, l * l)) * 0.4 - 0.12); return Math.max(0, Math.min(1, (lado * 0.62 + alma) * sua(sube) * Math.max(0, nace) * (1 - q * 0.3)));
}, 9);
/** La gloria: los rayos que salen de la raja, cada uno con su largo. */
const gloria = (s: number) => { const NT = 4096, ra = new Float32Array(NT + 1), la = new Float32Array(NT + 1); for (let i = 0; i <= NT; i++) { const t = (i / NT) * 64, n = r1(t, s) * 0.5 + r1(t * 2.3 + 5, s + 2) * 0.32 + r1(t * 5.1, s + 4) * 0.18; ra[i] = Math.max(0, (n - 0.34) / 0.5); la[i] = 120 + 170 * r1(t * 0.9 + 3, s + 6); } return lamina(GW, GH, (x, y) => {
  const X = (x + 0.5 - GW / 2) / 1.08, Y = (y + 0.5 - GH / 2) * 1.06, r = Math.hypot(X, Y); if (r > 292) return 0; const i = Math.round((Math.atan2(Y, X) / (Math.PI * 2) + 0.5) * NT), ray = ra[i], largo = la[i];
  const nucleo = Math.exp(-((r / 74) ** 2)) * 0.95, velo = Math.max(0, 1 - r / 250) ** 1.7 * 0.36, rayos = ray * Math.max(0, 1 - r / largo) ** 0.9 * Math.min(1, r / 40) * 0.72; return Math.min(1, Math.max(0, nucleo + velo + rayos - 0.03));
}, 10); };
/** La raja: el rayo quebrado que quedó abierto en el cielo, con sus ramas. */
const RAJA: [number, number][] = [[-14, 214], [20, 150], [-16, 96], [14, 44], [-20, -14], [12, -72], [-10, -128], [24, -176], [6, -226]], RAMAS: [number, number, number, number][] = [[20, 150, 74, 112], [-16, 96, -78, 70], [-20, -14, -92, -46], [12, -72, 70, -104], [-10, -128, -58, -170], [14, 44, 66, 20]];
const seg = (x: number, y: number, a: number, b: number, c: number, d: number): [number, number] => { const vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy))); return [Math.hypot(x - a - vx * t, y - b - vy * t), t]; };
const raja = () => lamina(240, 480, (x, y) => { const X = x - 120, Y = y - 240; let v = 0; for (let i = 0; i < RAJA.length - 1; i++) { const [d, t] = seg(X, Y, RAJA[i][0], RAJA[i][1], RAJA[i + 1][0], RAJA[i + 1][1]), p = (i + t) / (RAJA.length - 1), w = 1.4 + 7.4 * Math.sin(p * Math.PI); v = Math.max(v, d < w ? 1 : Math.max(0, 1 - (d - w) / 11) ** 2 * 0.6); } for (const [a, b, c, d] of RAMAS) { const [q, t] = seg(X, Y, a, b, c, d), w = 2.4 * (1 - t); v = Math.max(v, q < w ? 0.95 - t * 0.4 : Math.max(0, 1 - (q - w) / 7) ** 2 * 0.4 * (1 - t)); } return v; }, 10);
/** La nube que queda alrededor de la raja: sin algo oscuro atrás, sobre un piso claro la luz no se lee. */
const nube = () => { const T = new Float32Array(20 * 22); for (let j = 0; j < 22; j++) for (let i = 0; i < 20; i++) T[j * 20 + i] = h1(i * 3.1 + j * 71.3); const N = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = sua(x - i), g = sua(y - j), k = j * 20 + i; return (T[k] * (1 - f) + T[k + 1] * f) * (1 - g) + (T[k + 20] * (1 - f) + T[k + 21] * f) * g; }; return lamina(740, 640, (x, y) => { const X = (x - 370) / 370, Y = (y - 320) / 320, r = Math.hypot(X, Y) + (N(x / 46, y / 34) - 0.5) * 0.36; return Math.max(0, Math.min(0.62, (1 - r) * 1.7)) * Math.min(1, (1 - Math.abs(X)) * 5) * Math.min(1, (1 - Math.abs(Y)) * 5); }, 8, true); };
let L: { haz: Lamina[]; gloria: Lamina[]; raja: Lamina; nube: Lamina } | null = null, desde = -1;
/** Arma lo que falte, un poco por cuadro. Devuelve si ya está todo. */
const falta = () => { L ??= { haz: [haz(1), haz(2)], gloria: [gloria(1), gloria(2)], raja: raja(), nube: nube() }; return [L.nube, L.raja, ...L.gloria, ...L.haz].find((q) => !q.listo); };
function lista(t: number): number {
  const F = falta(); if (F || !L) { F?.paso(2.2); return 0; }
  if (desde < 0 || t < desde) desde = t; return Math.min(1, (t - desde) / 1.2);
}
export const escaleraViva = () => !G.__escaleraQuieta;
/** Las arma enteras (unos 0,3 s, de a 8 ms) con la pantalla del viaje puesta: el que sale por la puerta de la Escalera ya está al pie, la cámara sube enseguida y el trono se veía sin su luz. */
export async function calentarEscalera(): Promise<void> { if (!escaleraViva()) return; for (let F = falta(); F; F = falta()) { F.paso(8); await new Promise((r) => setTimeout(r, 0)); } }
/** Va armando las láminas apenas se entra al Jardín: al llegar a la Escalera ya están. */
export const armarEscaleraViva = (t: number) => { if (escaleraViva() && desde < 0) lista(t); };
const pega = (ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, y: number, a: number) => { if (a > 0.01) { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y)); } };
/** La gloria, detrás de la pieza del medio (el trono y el halo quedan a contraluz). */
export function gloriaEscalera(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alfa = 1) {
  const k = lista(t) * alfa; if (k <= 0 || !L) return; const Y = y + HALO, p = 0.5 + 0.5 * Math.sin(t * 0.53), q = 0.93 + 0.07 * Math.sin(t * 7.1) * Math.sin(t * 2.3), op = ctx.globalCompositeOperation; ctx.save();
  pega(ctx, L.nube.c, x, Y - 320, 0.95 * k); ctx.globalCompositeOperation = 'lighter'; pega(ctx, L.gloria[0].c, x, Y - GH / 2, (0.45 + 0.5 * p) * k); pega(ctx, L.gloria[1].c, x, Y - GH / 2, (0.95 - 0.5 * p) * k); pega(ctx, L.raja.c, x + 4, Y - 240, 0.96 * q * k); ctx.restore(); ctx.globalCompositeOperation = op;
}
/** La misma gloria sobre la niebla negra del borde del mapa (ya con la silueta de la obra recortada): solo pinta donde hay niebla. */
export function gloriaEnNiebla(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alfa = 1) {
  const k = lista(t) * alfa; if (k <= 0 || !L) return; const Y = y + HALO, p = 0.5 + 0.5 * Math.sin(t * 0.53), q = 0.93 + 0.07 * Math.sin(t * 7.1) * Math.sin(t * 2.3); ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  pega(ctx, L.gloria[0].c, x, Y - GH / 2, (0.45 + 0.5 * p) * k); pega(ctx, L.gloria[1].c, x, Y - GH / 2, (0.95 - 0.5 * p) * k); pega(ctx, L.raja.c, x + 4, Y - 240, 0.96 * q * k); ctx.restore();
}
/** El haz, después de la pieza del medio y antes de las losas de adelante, con el polvo que sube y el que cae del halo partido. */
export function hazEscalera(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alfa = 1) {
  const k = lista(t) * alfa; if (k <= 0 || !L) return; const p = 0.5 + 0.5 * Math.sin(t * 0.7 + 1), top = y + PIE; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  pega(ctx, L.haz[0].c, x, top, (0.55 + 0.45 * p) * k); pega(ctx, L.haz[1].c, x, top, (1 - 0.45 * p) * k);
  for (let i = 0; i < 46; i++) { const v = 0.035 + h1(i) * 0.05, q = (t * v + h1(i + 70)) % 1, X = x + (h1(i + 140) - 0.5) * 92 * (1 - q * 0.42) + Math.sin(t * (0.6 + h1(i + 9)) + i) * 5, Y = y + POZO - 8 - q * (POZO - PIE - 40), a = Math.min(1, q * 9) * Math.min(1, (1 - q) * 4) * (0.45 + 0.55 * Math.abs(Math.sin(t * 2.4 + i * 1.7))), n = i % 5 ? 1 : 2; ctx.globalAlpha = a * k; ctx.fillStyle = i % 3 ? '#ffe6a4' : '#fffaf0'; ctx.fillRect(Math.round(X), Math.round(Y), n, n); }
  for (let i = 0; i < 22; i++) { const q = (t * (0.06 + h1(i + 30) * 0.05) + h1(i + 200)) % 1, X = x + 214 + (h1(i + 260) - 0.5) * 70 + Math.sin(t * 0.8 + i * 2) * 9, Y = y + HALO + 20 + q * 560, a = Math.min(1, q * 6) * (1 - q) * (0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i))); ctx.globalAlpha = a * k; ctx.fillStyle = i % 4 ? '#f0c060' : '#fff0c0'; ctx.fillRect(Math.round(X), Math.round(Y), i % 6 ? 1 : 2, i % 6 ? 1 : 2); }
  ctx.restore();
}
