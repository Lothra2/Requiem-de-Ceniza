// El agua que cierra y abre caminos, para cualquier tierra. `Asoma` es la del Pozo de los Nombres: baja una vez y las celdas se abren de la más alta a la más honda. `Crecida` sube y baja las veces que haga falta: abre solo lo que
// quedó seco y se alcanza caminando, así que nunca deja un pedazo suelto, y dice a dónde llevar a quien se quedó donde ya no se puede estar.
import type { ObjZ, Zona } from '../mundo/zona';

/** Las celdas que tapan las piezas que estorban. */
export function estorban(objetos: ObjZ[], W: number): Map<number, number> { const base = new Map<number, number>(); for (const q of objetos) { const x0 = Math.round(q.cx - (q.hw - 1) / 2), y0 = Math.round(q.cy - (q.hh - 1) / 2); for (let b = y0; b < y0 + q.hh; b++) for (let c = x0; c < x0 + q.hw; c++) if (q.bloquea) base.set(b * W + c, 1); } return base; }

/** Un agua que solo baja. `alto`: a qué altura está el piso de cada celda. `moja`: cuánta agua encima se puede pisar. */
export class Asoma {
  /** [celda, altura], de la más alta a la más honda */ C: [number, number][]; /** cuántas ya se abrieron */ n = 0; private base: Map<number, number>;
  constructor(private z: Zona, celdas: number[], alto: (i: number) => number, objetos: ObjZ[], private moja = 0.32) { this.C = celdas.map((i) => [i, alto(i)] as [number, number]).sort((p, q) => q[1] - p[1]); this.base = estorban(objetos, z.W); }
  abre(y: number) { while (this.n < this.C.length && this.C[this.n][1] > y - this.moja) { this.z.bloq[this.C[this.n][0]] = this.base.get(this.C[this.n][0]) ?? 0; this.n++; } }
}

/** Un agua que sube y baja. Las celdas de `celdas` las abre y las cierra ella; las demás no se tocan. */
export class Crecida {
  private base: Uint8Array; private mia: Uint8Array; private v: Uint8Array; private Q: Int32Array;
  constructor(private z: Zona, private celdas: number[], private op: { /** altura del piso de una celda con el agua en `y` (lo que flota sube con ella) */ alto: (i: number, y: number) => number; /** desde dónde se camina: la entrada, y lo que tiene su propia forma de llegar (una isla con canoa) */ desde: number[]; /** cuánta agua encima se puede pisar */ moja: number; /** el escalón más alto que se sube */ escalon?: number; objetos: ObjZ[] }) {
    const N = z.W * z.H, e = estorban(op.objetos, z.W); this.base = new Uint8Array(N); this.mia = new Uint8Array(N); this.v = new Uint8Array(N); this.Q = new Int32Array(N); for (let i = 0; i < N; i++) this.base[i] = z.bloq[i]; for (const i of celdas) { this.mia[i] = 1; this.base[i] = e.get(i) ?? 0; }
  }
  /** Lo que se alcanza caminando con el agua en `y`: 1 por celda. (El mismo arreglo se reusa: copiarlo si se guarda.) */
  alcanza(y: number, v = this.v): Uint8Array {
    const { W, H } = this.z, { alto, moja, escalon = 0.8 } = this.op, Q = this.Q; v.fill(0); let n = 0; const mete = (i: number, h0: number) => { if (v[i] || (this.base[i] !== 0 && this.base[i] !== 3)) return; const h = alto(i, y); if (this.mia[i] && h <= y - moja) return; if (h0 > -90 && Math.abs(h - h0) > escalon) return; v[i] = 1; Q[n++] = i; }; for (const i of this.op.desde) mete(i, -99);
    for (let k = 0; k < n; k++) { const i = Q[k], x = i % W, r = (i / W) | 0, h = alto(i, y); if (x) mete(i - 1, h); if (x < W - 1) mete(i + 1, h); if (r) mete(i - W, h); if (r < H - 1) mete(i + W, h); } return v;
  }
  /** Deja pisar lo que toca con el agua en `y`. */
  pone(y: number) { const v = this.alcanza(y); for (const i of this.celdas) this.z.bloq[i] = v[i] ? this.base[i] : 4; }
  /** La celda firme más cercana a un punto, con el agua ya en `y` (con lugar para el cuerpo alrededor). */
  firme(x: number, z: number, y: number): [number, number] | null { const v = this.alcanza(y), { W, H } = this.z; let me: [number, number] | null = null, md = 1e9; for (let b = 1; b < H - 1; b++) for (let a = 1; a < W - 1; a++) { const i = b * W + a, d = Math.hypot(a + 0.5 - x, b + 0.5 - z); if (d >= md || !v[i] || !v[i - 1] || !v[i + 1] || !v[i - W] || !v[i + W]) continue; md = d; me = [a + 0.5, b + 0.5]; } return me; }
}
