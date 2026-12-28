// La Mina de Velmora: las Galerías y el Pozo Profundo. Lo tallado (cuadros de madera, vías, puentes, faroles, la veta) lo arma guion_mina.ts con lo que se deja anotado en `extra.mina`.
import type { DefZona } from '../../mundo/zona';
import type { Cuadro, ObraMina, Via } from '../guion_mina';
import { Plano, PISO, VANO, type P2 } from './plano';

// ------------------------------------------------------------------ la madera y el hierro van donde quedó la roca: todo se mide sobre la forma ya mordida
const obra = (p: Plano): ObraMina => (p.extra.mina ??= { cuadros: [], forros: [], vias: [], vetas: [], ruedas: [], faroles: [] });
/** Una línea de puntos, suave y pareja (cada `paso` celdas). */
function suave(L: P2[], paso = 0.5): P2[] { const o: P2[] = [], n = L.length, P = (i: number) => L[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], l = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.round(l / paso)); for (let k = 0; k < m; k++) { const t = k / m, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(L[n - 1]); return o; }
const rumbo = (L: P2[], i: number): P2 => { const a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** A cuántas celdas de (x, y) se acaba el piso hacia allá. */
const hasta = (p: Plano, x: number, y: number, nx: number, ny: number, tope = 9) => { for (let d = 0; d < tope; d += 0.25) { const X = x + nx * d, Y = y + ny * d; if (p.es(X, Y) !== PISO && !p.tabla[p.i(X, Y)]) return d; } return tope; };
/** Corre una línea al medio de la galería por donde pasa (en las cámaras la deja como está). */
function alMedio(p: Plano, L0: P2[]): P2[] { const L = suave(L0, 0.75), Q = L.map((q, i): P2 => { const [tx, ty] = rumbo(L, i), a = hasta(p, q[0], q[1], -ty, tx), b = hasta(p, q[0], q[1], ty, -tx); if (a + b > 11 || a + b < 2) return q; const k = (a - b) / 2; return [q[0] - ty * k, q[1] + tx * k]; }); const S = Q.map((_, i): P2 => { let x = 0, y = 0, c = 0; for (let e = -6; e <= 6; e++) { const w = Q[i + e]; if (!w) continue; const g = 7 - Math.abs(e); x += w[0] * g; y += w[1] * g; c += g; } return i === 0 || i === Q.length - 1 ? Q[i] : [x / c, y / c]; }); return suave(S, 0.5); }
/** Tiende una vía por una línea de puntos, con su cama de grava. */
function tiende(p: Plano, L: P2[], op: Partial<Via> = {}): Via { const M = alMedio(p, L), v: Via = { L: M, ...op }; obra(p).vias.push(v); const G = M.filter((_, i) => i % 2 === 0); for (const q of G) for (let y = Math.floor(q[1] - 2); y <= q[1] + 2; y++) for (let x = Math.floor(q[0] - 2); x <= q[0] + 2; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) < 1.9) p.mat[p.i(x, y)] = 1; return v; }
/** Apuntala una galería: un cuadro cada tantas celdas, de pared a pared, y un farol en uno de cada dos (`farol`: cuáles llevan). */
function apuntala(p: Plano, L0: P2[], op: { cada?: number; desde?: number; farol?: (i: number) => boolean; malo?: number; tope?: number } = {}) { const L = suave(L0, 0.5), cada = op.cada ?? 9, out: Cuadro[] = []; let s = op.desde ?? 4, d = 0, n = 0; for (let i = 1; i < L.length; i++) { d += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (d < s) continue; s = d + cada * (0.86 + p.R() * 0.28); const [tx, ty] = rumbo(L, i), [x, y] = L[i], a = hasta(p, x, y, -ty, tx), b = hasta(p, x, y, ty, -tx), an = a + b; if (an < 4 || an > (op.tope ?? 10.5)) { s = d + 2; continue; } const k = (a - b) / 2, cx = x - ty * k, cy = y + tx * k; if (obra(p).cuadros.some((q) => Math.hypot(q.x - cx, q.z - cy) < 5)) continue; const r = p.R(), q: Cuadro = { x: cx, z: cy, tx, tz: ty, a: an / 2, b: an / 2, v: r < (op.malo ?? 0.14) ? 'roto' : r < 0.34 ? 'torcido' : 'sano', farol: op.farol ? op.farol(n) : n % 2 === 0 }; obra(p).cuadros.push(q); out.push(q); n++; } return out; }
/** Forra la pared de atrás de una galería o de una cámara, a lo largo de una línea: postes y tablas contra la piedra. */
function forra(p: Plano, L0: P2[], op: { cada?: number; alto?: number; faroles?: number[]; ruina?: number; tope?: number } = {}) { const L = suave(L0, 0.5), cada = op.cada ?? 3.3, P: P2[] = [], N: P2[] = []; let s = 0, d = 0; for (let i = 0; i < L.length; i++) { if (i) d += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (d < s) continue; s = d + cada; const [tx, ty] = rumbo(L, i); let nx = -ty, ny = tx; if (nx + ny > 0) { nx = -nx; ny = -ny; } const a = hasta(p, L[i][0], L[i][1], nx, ny, op.tope ?? 12); if (a >= (op.tope ?? 12)) { if (P.length > 1) obra(p).forros.push({ L: P.splice(0), N: N.splice(0), alto: op.alto, faroles: op.faroles, ruina: op.ruina }); P.length = N.length = 0; continue; } P.push([L[i][0] + nx * (a - 0.1), L[i][1] + ny * (a - 0.1)]); N.push([-nx, -ny]); } if (P.length > 1) obra(p).forros.push({ L: P, N, alto: op.alto, faroles: op.faroles, ruina: op.ruina }); }
/** ¿Está lejos de toda vía? (lo que se riega no cae sobre los rieles) */
const sinVia = (p: Plano, x: number, y: number, r = 2.2) => !obra(p).vias.some((v) => v.L.some((q, i) => i % 3 === 0 && Math.hypot(q[0] - x, q[1] - y) < r));

/**
 * Las Galerías. Un tajo larguísimo parte la mina en dos: de este lado y arriba, donde vivían; del otro lado y abajo, donde cavaban. Adentro del tajo hay una veta que respira, y se la ve desde casi cualquier parte. La vía
 * da la vuelta entera y siempre lleva a algún lado: del patio al comedor, por la cornisa hasta el puente, a la capilla, a la jaula que baja al pozo y de vuelta por el sur. Dos cosas se abren desde adentro: el tapón del
 * patio, que revienta el carro cuando se le suelta el freno, y la pasarela de la isla.
 */
export function mina1(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'mina', '', semilla, { W: 185, H: 165 }), O = obra(p);
  // ---- arriba: la entrada, el patio, donde dormían y donde comían
  p.tunel([[6, 92], [18, 92]], 6.5, 0).punto('S', 7, 92).camara('P', 32, 92, 12, 0);
  p.tunel(['P', [31, 74], [30, 62]], 7, 0).camara('F', 20, 56, 8, 0).tunel([[30, 62], [33, 48], [44, 40]], 7, 0).camara('D', 62, 34, 15, 2, { an: 1.2, al: 0.86 }).tunel([[34, 48], [28, 36], [24, 30]], 5, 0).camara('B', 22, 22, 10, 2);
  p.tunel([[76, 34], [92, 40], [102, 50]], 7, 0).camara('C', 108, 50, 11, 0).tunel([[112, 46], [130, 34], [142, 26], [152, 23]], 7.5, 0).camara('G', 160, 22, 12, 0);
  p.tunel([[74, 28], [86, 19], [96, 16]], 4.5, 0).camara('v', 101, 15, 8, 0); // (la veta de plata, detrás del derrumbe)
  p.tunel([[38, 93], [54, 92], [66, 87]], 7, 0).camara('M', 70, 86, 9, 0); // el mirador
  p.tunel([[71, 82], [70, 70], [78, 62], [92, 58], [102, 53]], 5.4, 3); // la galería vieja: el camino corto y sin vía
  // ---- abajo: la capilla, la jaula, la tolva, la bomba
  p.camara('q', 142, 62, 8, 0).tunel([[144, 64], [152, 68], [160, 78]], 7, 0).camara('K', 164, 82, 11, 2).tunel([[161, 86], [158, 100], [155, 112]], 7, 0).camara('J', 154, 124, 17, 0);
  p.tunel([[146, 128], [130, 138], [116, 131]], 7.5, 0).camara('T', 112, 128, 13, 0).tunel([[106, 133], [92, 142], [78, 146], [58, 145]], 8, 0).camara('W', 50, 142, 14, 0).tunel([[42, 138], [32, 126], [31, 116], [32, 98]], 7, 0);
  p.tunel([[80, 144], [80, 134]], 5, 0).camara('Q', 81, 128, 8, 3); // la cuadra
  p.tunel([[108, 120], [105, 106]], 6, 0).camara('b', 104, 104, 11, 0); // el banco de abajo, a la orilla del tajo
  p.tunel([[48, 148], [40, 157], [24, 154]], 5.6, 0).camara('x', 21, 154, 7, 0); // el nicho del aguador
  // ---- el tajo
  p.tunel([[60, 116], [74, 102], [84, 94], [98, 82], [112, 72], [128, 56], [142, 44], [156, 36]], 13, 0, VANO); p.hueco(84, 95, 12, 11).hueco(116, 68, 10, 9); p.camara('I', 85, 95, 5.4, 0);
  p.roer(1.5); p.extra.vano = { hondo: 11, negro: [5.5, 11] }; p.extra.agujas = 0.1;
  const punta = (a: P2, b: P2, que: number): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < l; d += 0.25) { const x = a[0] + ((b[0] - a[0]) * d) / l, y = a[1] + ((b[1] - a[1]) * d) / l; if (p.es(x, y) === que) return [x, y]; } return b; };
  { const a = punta([118, 38], [146, 66], VANO), b = punta([146, 66], [118, 38], VANO); p.puente(a, b, 5.4, { cae: 0.3, patas: 11 }); } // el puente grande, por donde pasaban los carros
  { const a = punta([100, 110], [86, 96], VANO), b = punta([86, 96], [100, 110], VANO); p.puente(a, b, 3.4, { cae: 0.55, falta: 0.12, patas: 11 }); } // de la isla al banco de abajo
  p.cuestas([[[7, 92], 0.8], ['P', 0.4], [[31, 72], 1], ['F', 1.8], [[33, 48], 2.4], ['D', 3], ['B', 3.4], [[92, 40], 3.6], ['C', 3.6], [[130, 34], 4], ['G', 4.4], ['v', 3.8], [[54, 92], 1.4], ['M', 2.2], ['I', 1], [[142, 62], 1.2], [[152, 68], 0.8], ['K', 0.6], [[156, 104], -0.6], ['J', -1.8], [[130, 138], -0.6], ['T', 1.2], [[92, 142], 0.6], [[78, 146], -0.2], [[64, 146], -1.2], ['W', -2.4], [[32, 126], -1.4], [[31, 114], -0.6], ['b', -0.4], [[106, 112], 0.4], ['x', -2.6], ['Q', -0.6], [[70, 70], 2.6], [[92, 58], 3.2]]);
  // ---- las vías
  tiende(p, [[16, 92], [28, 92], [32, 84], [31, 74], [30, 62], [34, 48], [46, 40], [60, 38], [80, 35], [92, 40], [100, 47], [110, 46], [120, 40], [132, 52], [143, 63], [152, 68], [160, 76], [160, 92], [156, 104], [148, 118], [138, 131], [130, 138], [122, 134], [112, 130]], { tope: 'ini' });
  tiende(p, [[120, 40], [130, 34], [142, 26], [156, 22]], { tope: 'fin' }); tiende(p, [[112, 130], [104, 134], [92, 142], [78, 146], [64, 146], [50, 143], [38, 136], [32, 126], [31, 116], [32, 104], [32, 94]]);
  // ---- la madera
  apuntala(p, [[10, 92], [20, 92]], { cada: 7, desde: 3 }); apuntala(p, [[32, 82], [31, 74], [30, 62], [33, 48], [44, 40]]); apuntala(p, [[78, 34], [92, 40], [100, 48]]); apuntala(p, [[116, 44], [130, 34], [142, 26], [150, 23]]); apuntala(p, [[42, 94], [54, 92], [62, 88]]); apuntala(p, [[144, 64], [152, 68], [158, 74]]); apuntala(p, [[161, 90], [156, 104], [154, 110]]); apuntala(p, [[142, 129], [130, 138], [120, 133]]); apuntala(p, [[104, 134], [92, 142], [78, 146], [62, 146]], { malo: 0.3 }); apuntala(p, [[38, 136], [32, 126], [31, 116], [32, 106]]);
  O.vetas.push({ L: suave([[60, 116], [74, 102], [84, 94], [98, 82], [112, 72], [128, 56], [142, 44], [156, 36]], 1), an: 13 }); O.ruedas.push({ x: 62.5, z: 33.5, alto: 6.4 });
  p.salida('a1_bosque', 'S', 'cueva', [1, 0], 7).salida('a1_mina2', 'J', 'camino', [0, 1], 7);
  p.viaje('K'); p.mec('obra_mina', 'S', { id: 'obra' });
  return p;
}
export function mina2(def: DefZona, semilla: number): Plano { const p = new Plano(def, 'mina', '', semilla, { W: 160, H: 155 }); p.camara('S', 20, 70, 10, 0); p.salida('a1_mina1', 'S', 'cueva', [1, 0], 3); return p; }
