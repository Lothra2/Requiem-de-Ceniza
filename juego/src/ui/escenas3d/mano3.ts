// La mano del héroe con la Brasa (mano.fj, diez veces su tamaño): dobla cada nudillo, tiembla, y dice por dónde le tapan los dedos la luz a la Brasa.
import { Cuerpo, mez, qang, qeje, qmul, type V } from '../../motor/forja/cuerpo';
import type { ModeloF } from '../../motor/forja/modelo';
import type { Entrada, Salida } from '../../render/jefes3d/tipos';
const DEDO = ['pulgar', 'indice', 'medio', 'anular', 'menique'], G = Math.PI / 180, ABRE = [8, 14, 10], PUNO = [80, 96, 56], PA = [-10, -8, -4], PP = [30.2, 10.5, 29.5];
export class Mano3 {
  c: Cuerpo; k = 1; s: Salida; /** cuánto se cerró cada dedo (índice, medio, anular, meñique) y el pulgar, de 0 a 1 */ dedos = [0.2, 0.2, 0.2, 0.2]; pulgar = 0.1; /** la muñeca (grados: dobla, ladea, gira) */ muneca: V = [0, 0, 0]; tiembla = 0;
  /** la Brasa: dónde está, cuánto giró y su tamaño */ br: V = [0.66, 0.02, 0.44]; gira = 0; tam = 1; /** la sangre del brazo: late */ pulso = 0; private E: V[]; private R: number[]; private P: V[]; private ra: number[][];
  constructor(m: ModeloF) { this.c = new Cuerpo(m.cab); this.E = m.cab.ejes; this.R = m.cab.rep; this.P = m.cab.puntas; this.ra = m.cab.radios; this.s = { ab: { ld: [0, 0, 1], lc: [0, 0, 0], rd: [0, 0, 1], rc: [0, 0, 0], cielo: [0, 0, 0], piso: [0, 0, 0], recorte: 0, puntos: [], expo: 1 }, familias: [], llamas: [], luces: [], furia: 0, calor: 0, deshace: 0, centro: [0, 0, 0], radio: 3, cima: 1, sitio: {} }; }
  semillas(n: number) { const S = new Float32Array(n * 4); void S; return new Float32Array(0); } reiniciar() { this.c.primero = true; }
  paso(e: Entrada): Salida {
    const c = this.c, L = c.loc, ix = c.ix, t = e.t, te = (i: number, k: number) => this.tiembla * (Math.sin(t * 47 + i * 2.1 + k) * 1.3 + Math.sin(t * 71 + i * 4.7) * 0.8) + Math.sin(t * 1.3 + i * 1.1) * 0.7;
    for (let i = 1; i < 5; i++) for (let k = 0; k < 3; k++) L[ix[DEDO[i] + '' + k]!] = qeje(this.E[i]!, (mez(ABRE[k]!, PUNO[k]!, this.dedos[i - 1]!) - this.R[k]! + te(i, k)) * G);
    const p = this.pulgar; /* (cómo cruza el pulgar por encima del puño salió de una cuenta: que la yema caiga sobre el índice y el medio sin meterse) */ for (let k = 0; k < 3; k++) { let q = qeje(this.E[0]!, (mez(PA[k]!, PP[k]!, p) + te(0, k)) * G); if (!k) q = qmul(qeje([1, 0, 0], 22.9 * p * G), qmul(qeje([0, 0, 1], 19.6 * p * G), qmul(qeje([0, 1, 0], 17.7 * p * G), q))); L[ix['pulgar' + k]!] = q; }
    L[ix.palma!] = qang(this.muneca[0] + Math.sin(t * 0.9) * 0.6, this.muneca[1], this.muneca[2]); c.armar({ x: [0, 0, 0.012 * Math.sin(t * 1.1)], q: [0, 0, 0, 1] }); const b = ix.brasa!, qb = qmul(qeje([0.3, 0.2, 0.93], this.gira), qeje([1, 0, 0], this.gira * 0.4)); c.x[b] = [...this.br] as V; c.q[b] = qb; c.extra[b] = [qb, [...this.br] as V, Math.max(0.001, this.tam)]; c.escribir({ x: [0, 0, 0], k: 1, espejo: false, g: 0 }); return this.s;
  }
  /** Los dedos y la palma como cápsulas (lo que le tapa la luz a la Brasa). */
  capsulas() { const c = this.c, w = (n: string) => c.x[c.ix[n]!]!, L: { a: number[]; b: number[]; r: number }[] = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) L.push({ a: w(DEDO[i] + '' + k), b: k < 2 ? w(DEDO[i] + '' + (k + 1)) : c.punto(c.ix[DEDO[i] + '2']!, this.P[i]!), r: this.ra[i]![k]! * 1.06 }); const m = c.x[c.ix.palma!]!; for (let i = 1; i < 5; i++) L.push({ a: [m[0], m[1] + (2.5 - i) * 0.085, m[2] - 0.05], b: [w(DEDO[i] + '0')[0], w(DEDO[i] + '0')[1], w(DEDO[i] + '0')[2] - 0.05], r: 0.125 }); return L; }
}
