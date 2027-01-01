// Momentos sueltos de los movimientos de un cuerpo, de cerca y desde donde se pida: así se hace la lámina de cada uno (1 ene 2027).
//   clips <sal.png> <columnas> <ancho> <alto> <puntos por metro> <héroe[:arma base]> <clip@momentos@rumbo@alza[@alto del centro[@corrido]]> ...
//   Los momentos, separados por coma: segundos (.31), cientos del clip (50%) o un evento con lo que se le suma (golpe-.10). El rumbo es de dónde se la mira: 0 de frente, 90 su izquierda. `EJES=1` marca los huesos del arco.
import { heroe, mundo, plano, Lamina, guarda } from './lab'; import * as T from 'three';
const [, , sal, cols, w, h, esc, quien, ...P] = process.argv, H: Lamina[] = [], [id, base] = quien.split(':');
for (const q of P) { const [cl, mo, ru = '40', al = '18', y = '0.92', x = '0'] = q.split('@'), { a, e } = heroe(id, 0, 0, base || undefined), j = mundo(e), k = a.c.md.clips.get(cl), E1 = 2.19 * a.c.talla; if (!k) { console.log('no hay', cl); continue; }
  const de = (s: string) => { if (s.endsWith('%')) return (+s.slice(0, -1) / 100) * k.dur; const m = /^([a-z_]+\d?)([+-][.\d]+)?$/.exec(s); return m ? (k.ev[m[1]] ?? 0) + +(m[2] ?? 0) : +s; };
  for (const s of mo.split(',')) { const t = de(s); a.actua = { clip: cl, t: Math.max(0, t - 1 / 30), giro: 0 }; a.paso(1 / 30, j, plano, [0, 0], true, []); a.actua.t = t; a.paso(1 / 30, j, plano, [0, 0], true, []); a.malla(0); const L = new Lamina(+w, +h, +esc / E1, Lamina.vista(+ru, +al)), o = new T.Vector3(a.c.gp[0] * 0.5 + +x * E1, +y * E1, a.c.gp[2] * 0.5); L.piso(o, E1 / 2); L.actor(a, o);
    if (process.env.EJES) for (const [n, c] of [['arco', [1, 1, 0]], ['cuerda', [1, 0, 0]], ['flecha', [0, 1, 1]]] as [string, [number, number, number]][]) { const i = a.c.md.ix.get(n)! * 3; L.punto(a.c.gp[i], a.c.gp[i + 1], a.c.gp[i + 2], o, c, 2); } H.push(L); } }
guarda(sal, H, +cols);
