// Por dónde se sube del puerto al patio. El que llega no lo sabe, y derecho, enfrente de la puerta, hay un callejón que termina en una pared. Así que se ve: un candil de hielo al lado de cada puerta de la calle (un bloque de los que corta Halla, ahuecado, con aceite de
// foca adentro), siempre en el piso y siempre uno a la vista del otro, hasta la cuesta y por la cuesta hasta la sala; las huellas de todos los que pasan van para ese lado; y en el callejón, ni una luz ni una pisada.
// No son las lámparas de los palos: esas son de alguien (fortin_puestos.ts) y se cuentan. Estas están en el piso y son del camino. `__sinCandiles` (antes de cargar) las quita.
import { cel, lim, mz, pant, suelo, type P2 } from './fortin_forma';
import { C, en, Obrero, ru, TAU } from './fortin_talla';
import type { Cosa, Guion3D } from './guion3d';
import type { Luz } from './luz';
import { calidad } from './luz';
import type { Mec, Plano } from './mapas/plano';
import type { V3 } from './moldes3d';
import type { Caminata } from './nieve3d';
import { HACE } from './registro3d';
import { sumarMoldes } from './taller';

const G = globalThis as any;
/** Dónde está cada uno, en orden, de la puerta a la sala. Los de la calle van contra las casas: pegados al muro del puerto, el muro los tapa. */
export const CANDILES: P2[] = [[6.6, 46.2], [16.4, 46.2], [25.4, 46.4], [34.6, 46.3], [43.4, 46.8], [47.5, 42.2], [53.3, 36.8], [47.7, 31], [44.4, 23.4], [35, 18.4], [25, 17.8], [15, 17.8], [9.4, 12.2]]; /* (el último, al pie de la sala y no encima del baúl: el que tocaba la luz abría el baúl) */
/** Los pies de los que subieron: del portón a la cuesta y de la cuesta al patio. Nadie dobla hacia el callejón. */
export function huellasCamino(): Caminata[] {
  const T: P2[] = [[-4, 56.6], [-2.6, 52.8], [4.4, 50.2], [16, 49.5], [30, 49.3], [41.4, 49], [47.4, 45.8], [50.4, 41], [51, 35.6], [49.8, 30], [45.6, 25], [36.4, 20.4], [24, 17], [12, 15.6]];
  return Array.from({ length: 11 }, (_, i): Caminata => { const o = (i - 5) * 0.52 + 0.3 * Math.sin(i * 2.7); return { por: T.map(([a, b], k) => { const q = T[Math.min(T.length - 1, k + 1)], p = T[Math.max(0, k - 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = o * (k < 1 ? 0.75 : 1) + 0.24 * Math.sin(k * 1.9 + i); return cel(a - (dy / l) * w, b + (dx / l) * w); }), semilla: 70 + i, paso: 0.86 + (i % 4) * 0.06, hondo: 0.5 + (i % 3) * 0.14, an: 0.17 + (i % 3) * 0.02, la: 0.32 + (i % 3) * 0.03 }; });
}
export function ponCamino(p: Plano) { if (G.__sinCandiles) return; anota(); const [x, y] = cel(...CANDILES[0]); p.mec('fo_camino', [Math.floor(x), Math.floor(y)], { id: 'camino' }); (p.extra.rastros as Caminata[]).push(...huellasCamino()); }

/** Un candil: la pared de hielo, ámbar donde la llama la enciende y azul en la orilla, la boca con su hueco, y la nieve que se le junta al pie. */
function candil(k: Obrero, a: number, b: number, i: number) {
  en(k, a, b, suelo(a, b).h, i * 0.7); const R = 0.43, H = 0.86, N = k.n(20, 12), on = (x: number, s: number) => ru(x + i * 7, s) * 2 - 1, caja = (t: number) => { const a = Math.abs(Math.cos(t * TAU + 0.785)), b = Math.abs(Math.sin(t * TAU + 0.785)); return 1 / Math.pow(a ** 7 + b ** 7, 1 / 7); }, P = (t: number, y: number, e = 1): V3 => { const r = R * e * caja(t) * (1 - 0.10 * (y / H)) * (1 + 0.035 * on(Math.round(t * 8) * 1.3, 2)); return [Math.cos(t * TAU) * r, y + 0.1, Math.sin(t * TAU) * r]; };
  /* en qué se apoya: una laja, y alrededor el hoyo que le hizo el calor, con su orilla de hielo y su sombra */ k.de(C.losa, [150, 150, 156], 190); k.caja(-0.66, -0.16, -0.58, 0.64, 0.11, 0.6, { b: 0.07 }); k.sombraDe(-R, 0, -R, R, H, R); k.nieve(0.96); k.sin(() => k.lona(k.n(18, 11), 4, (u, v) => { const w = u * TAU, a = mz(0.74, 1.42, v), y = 0.20 * Math.sin(Math.min(1, v * 1.5) * 3.14 * 0.62 + 0.2) * (1 - v) * 1.9 - 0.06 * v; return { p: [Math.cos(w) * a * (1 + 0.10 * on(u * 7, 8)), y * (0.75 + 0.5 * ru(u * 5 + i, 9)), Math.sin(w) * a * 0.92 * (1 + 0.10 * on(u * 7, 8))], ao: v < 0.3 ? 0.62 : 1, c: v < 0.3 ? [206, 190, 176] as V3 : undefined }; }, { som: 0 }));
  k.de(C.color, [220, 168, 104], 34, { pasa: 235, brilla: 3 }); k.lona(N, k.n(4, 3), (u, v) => { const y = H * (1 - v) * (1 + 0.04 * on(Math.round(u * 8), 4)), h = y / H, es = lim(0, 1, (caja(u) - 1) * 3.2), f = Math.exp(-(((h - 0.56) / 0.34) ** 2)) * (1 - 0.72 * es); return { p: P(u, y), c: [104 + 146 * f, 142 + 52 * f, 176 - 66 * f] as V3, ao: (0.55 + 0.45 * lim(0, 1, h * 3.2)) * (0.85 + 0.15 * f) }; }, { som: 2, hacia: [0, 0.2, 1] });
  k.de(C.color, [228, 206, 176], 60, { pasa: 220 }); k.sin(() => k.tubo(Array.from({ length: N + 1 }, (_, j) => { const q = P(j / N, H, 0.93); return [q[0], q[1] + 0.02 * on(j * 2, 6), q[2]] as V3; }), 0.07, k.n(5, 3))); k.de(C.color, [96, 46, 20], 200); k.sin(() => { for (let j = 0; j < N; j++) { const p = P(j / N, H - 0.06, 0.8), q = P((j + 1) / N, H - 0.06, 0.8); k.cara([[0, H - 0.2, 0], q, p], [0, 1, 0], [0.5, 1, 1]); } });
  k.nieve(); k.sin(() => { for (let j = 0; j < 5; j++) { const t = (j + k.R() * 0.5) / 5, p = P(t, 0, 1.16); k.bola([p[0], 0.02, p[2]], [0.24, 0.1, 0.2], k.n(7, 4)); } });
}
function camino(g: Guion3D, m: Mec): Cosa {
  if (G.__sinVista3d) return { m } as Cosa; const M = g.M, L = CANDILES.map((q, i) => { const [x, z] = cel(...q); return { x, z, y: M.altura(x, z), f: (i * 0.37) % 1 }; }), S = CANDILES.map((q, i) => { const k = new Obrero(2600 + i); candil(k, q[0], q[1], i); return { m: k.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'fo_candil', en: [L[i].x, L[i].z] as [number, number] }; }) as any[]; sumarMoldes(M.pz, S); for (const s of S) M.pz.pon(s.n, 3, 0.4);
  const gancho = (G.__candiles4 = { L, cel, pant }); M.extra?.push({ paso() { /* nada */ }, tira() { if (G.__candiles4 === gancho) G.__candiles4 = undefined; } } as any); /* (para las pruebas: hrimgard.cjs) */
  /** Alrededor de dónde se prenden: del héroe, o de donde esté la vista cuando se va de paseo. */ const foco = (x: number, z: number): P2 => { const Q = G.__camCine; return Q?.mio ? [Q.x, Q.y] : [x, z]; }, cerca = (o: P2, q: { x: number; z: number }, r: number) => Math.abs(q.x - o[0]) + Math.abs(q.z - o[1]) < r;
  return { m, paso(_dt: number, j: any) { const o = foco(j.heroe.x, j.heroe.y); for (const q of L) if (cerca(o, q, 52)) M.llamas.pon(q.x, q.y + 1.02, q.z, 0.34, q.f, 3, 1); },
    luces(T: Luz[], hx: number, hz: number) { const o = foco(hx, hz); L.forEach((q, i) => { if (Math.hypot(q.x - o[0], q.z - o[1]) < (calidad.movil ? 20 : 25)) T.push({ x: q.x, y: q.y + 1.3, z: q.z, r: 7.2, c: [4.9, 2.5, 0.9], sombra: 0, baile: 0.5, id: 3420 + i } as Luz); }); } } as Cosa;
}
function anota() { if (!HACE.fo_camino) HACE.fo_camino = camino; }
