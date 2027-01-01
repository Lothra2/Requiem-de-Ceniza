// Dónde va cada cosa en la charla (charla3d.ts), para cualquier pantalla. Un pedazo del altar atraviesa la parte de abajo: detrás, el que te habla, del pecho para arriba; en la repisa, la vela entre los dos; en el frente, lo que dice, cavado; y a la
// derecha, clavadas, las tiras con lo que contestas. Arriba de la repisa no hay piedra: ahí sigue el mundo. Todo en puntos del panel.
import * as T from 'three';
import { base, chorrea, cirio, type Aparato, type Plano } from './mesa_planos';
import type { R4, Seguro } from './inv_plano';
import { cl, Lamina, ru, ss } from './trato_lamina';

type V2 = [number, number];
export interface PlanoCharla extends Plano { ap: Aparato; f: number; /** el filo de la repisa */ piso: number; /** el medio del que habla, y cuánto ocupa su cuadro */ cx: number; busto: V2; K: number; /** a qué alto del cuadro van sus ojos */ fy: number; /** dónde va lo que dice: x0, x1, primera fila, última */ tx: R4; /** tamaño de la letra, y hasta cuánto se achica si no entra */ k: number; k0: number; nombre: V2; kn: number; equis: V2; /** las tiras: de x0 a x1, de y0 a y1, cuánto mide cada una y cuántas entran en una columna */ ti: R4; al: number; hueco: V4p; filasT: number; kt: number; /** de borde a borde (el teléfono) */ todo: boolean }
type V4p = [number, number, number, number];
const R = Math.round;
export function planoCharla(ap: Aparato, W: number, H: number, g: Seguro): PlanoCharla {
  const mo = ap === 'movil', pc = ap === 'pc', f = pc ? cl(H / 540, 0.72, 1.06) : mo ? H / 390 : H / 530, w = mo ? R(W) : R(Math.min(W - 16, (pc ? 620 : 690) * f)), hs = R((pc ? 176 : mo ? 186 : 204) * f), sube = R((pc ? 196 : mo ? 204 : 236) * f), h = Math.min(R(H), hs + sube), yL = h - hs, A = (pc ? 14 : mo ? 15 : 16) * f, p = base(5, w, h, A) as PlanoCharla, iz = mo ? Math.max(g.l * 0.9, 12 * f) : 20 * f, de = w - (mo ? Math.max(g.r * 0.9, 12 * f) : 20 * f), ab = mo ? Math.max(g.b * 0.6, 7 * f) : 12 * f;
  Object.assign(p, { ap, f, piso: yL, todo: mo, k: pc ? (f >= 0.9 ? 1.25 : 1) : mo ? 1.5 * f : 1.5 * f, k0: pc ? 1 : 1.25 * f, kn: pc ? (f >= 0.9 ? 1.5 : 1.25) : 1.5 * f, K: (pc ? 8.3 : mo ? 9.4 : 10.4) * f, fy: 0.43 });
  p.busto = [R((pc ? 236 : mo ? 268 : 290) * f), R(sube + 6 * f)]; p.cx = R(iz + (pc ? 98 : mo ? 116 : 126) * f); p.escalones = [[yL / A, (13 * f) / A, mo ? -3 : 0.3, mo ? 99 : w / A - 0.3]]; p.escalon = [0, 0, 1.45, 0]; p.raja = [(w * 0.56) / A, yL / A - 1, (w * 0.60) / A, h / A + 2]; p.ojo = [(w * 0.5) / A, (yL + hs * 0.25) / A]; p.lejos = 46; p.region = [-1.5, -1.5, w / A + 3, h / A + 3];
  const tw = (pc ? 212 : mo ? 318 : 250) * f, tx0 = R(de - tw), vx = R((p.cx + p.busto[0] * 0.5 + 4 * f) * 0.70 + (tx0 - 20 * f) * 0.30); cirio(p, [[vx, yL + 1, 0.84, pc ? 3.0 : 3.5, 1.0]]); chorrea(p, [[vx - 7 * f, yL + 1, yL + 15 * f, 0.22], [vx + 5 * f, yL + 1, yL + 9 * f, 0.17]]);
  p.luces = [0, [(w * 0.52) / A, (yL - 52 * f) / A, 13.5]]; p.fuerza = [1.62, 0.80]; p.salen = [3.1, 0]; p.sale = 3.1; p.alcance = 128; p.color = [3.0, 1.62, 0.76]; p.lunaD = [0.46, -0.52, 0.42]; p.lunaC = [0.20, 0.27, 0.40]; p.cielo = [0.090, 0.102, 0.134]; p.suelo = [0.060, 0.042, 0.036]; p.rellenoHc = [0.15, 0.13, 0.13]; p.vineta = [0.5, 0.5, 0.9, 0.7];
  p.heroe = { x: p.cx, y: 0, K: p.K, w: p.busto[0], h: p.busto[1], pie: 0 }; p.heroeZ = -2.4; p.heroeH = -99; p.mira = [3.4, 0.95];
  const y0 = yL + (pc ? 20 : 18) * f; p.nombre = [R(iz), R(y0 + 6 * p.kn)]; p.tx = [R(iz), R(tx0 - (pc ? 16 : 18) * f), R(y0 + 11 * p.kn + (pc ? 8 : 9) * f), R(h - ab)]; p.equis = [R(de - (pc ? 3 : 8) * f), R(yL + 6.5 * f)]; p.ti = [tx0, R(de), R(yL + (pc ? 18 : 16) * f), R(h - ab + (mo ? 2 : 0) * f)]; const css = g.css || 1; p.al = pc ? 21 * f : Math.max(30 * f, 44 / css - 3); p.filasT = Math.max(3, Math.floor((p.ti[3] - p.ti[2] + 3) / (p.al + 3))); p.kt = pc ? 1 : 1.25 * f; p.equis = mo ? [R(de - 14 * f), R(20 * f)] : p.equis;
  p.bandas = ([[p.tx[0] - 8 * f, yL + 15 * f, p.tx[1] + 6 * f, h - 2 * f]] as R4[]).map((b) => b.map((v) => v / A) as R4); return p;
}
/** El pedazo de altar: dónde hay piedra y dónde ya no, con el filo de arriba comido y, menos en el teléfono, las puntas rotas. */
export function piedraCharla(p: PlanoCharla): [T.DataTexture, T.DataTexture] {
  const L = new Lamina(p.w, p.h, p.A), { f, piso, w, todo } = p; L.cada([-L.o, -L.o, L.rw, L.rh], (i, X, Y) => { const ar = piso - 1 + (ru(X * 0.10 + 3, 1) - 0.5) * 2.0 * f + 7 * f * ss(0.80, 0.94, ru(X * 0.030 + 9, 2)) * ss(0.3, 0.8, ru(X * 0.13, 5)), l = todo ? 99 : X - (5 + 6 * ru(Y * 0.055, 7) + 3 * ru(Y * 0.19, 8) + 7 * ss(0.72, 0.9, ru(Y * 0.028, 3))) * f, d = todo ? 99 : w - X - (5 + 6 * ru(Y * 0.055, 17) + 3 * ru(Y * 0.19, 18) + 7 * ss(0.72, 0.9, ru(Y * 0.028, 13))) * f, e = Math.min(Y - ar, l, d); if (e < 0) { L.alto[i] = -6; L.que[i] = 9; L.crudo[i] = 0; return; } const u = cl(e / (7 * f)); L.alto[i] = -0.85 * (1 - u) * (1 - u); });
  return L.texturas();
}
/** Dónde va cada tira: en una columna si caben, si no de a dos. `largas`: cuáles piden el renglón entero. Devuelve x, y, ancho y alto. */
export function acomoda(p: PlanoCharla, L: { largo: number; alto: number }[]): R4[] {
  const [x0, x1, y0, y1] = p.ti, hu = 3, W = x1 - x0, n = L.length, una = L.reduce((s, q) => s + q.alto * p.al + hu, -hu) <= y1 - y0 + 1, O: R4[] = []; if (una || n < 3) { let y = y0; const k = Math.min(1, (y1 - y0 - hu * (n - 1)) / Math.max(1, L.reduce((s, q) => s + q.alto * p.al, 0))); for (const q of L) { const a = R(q.alto * p.al * k); O.push([x0, R(y), W, a]); y += a + hu; } return O; }
  const wM = Math.floor((W - hu) / 2); let fila = 0, col = 0; const F: [number, number, number][] = []; for (const q of L) { if (q.largo > wM) { if (col) { fila++; col = 0; } F.push([fila++, 0, W]); continue; } F.push([fila, col, wM]); if (col) { fila++; col = 0; } else col = 1; } const nF = fila + (col ? 1 : 0), a = Math.min(p.al * 1.25, (y1 - y0 - hu * (nF - 1)) / nF); if (col) F[F.length - 1][2] = W; F.forEach(([i, c, w]) => O.push([x0 + c * (wM + hu), R(y0 + i * (a + hu)), w, R(a)])); return O;
}
