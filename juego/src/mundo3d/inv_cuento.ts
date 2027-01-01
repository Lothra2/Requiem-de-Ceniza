// El momento de contar del inventario (1 ene 2027): la primera vez que te pones algo con nombre propio, sale de la repisa una tabla de la misma losa con su línea de historia recién cavada, y la sangre la va llenando. Segundo y medio, no
// tapa la bolsa, no frena nada, y se puede ignorar: se vuelve sola a la piedra. Cada historia se cuenta una vez por héroe (`contado3d` en la partida, un campo opcional).
import type * as T from 'three';
import type { Objeto } from '../juego/objetos';
import type { DatosHeroe } from '../juego/heroe';
import { IDI } from '../ui/comun';
import { mideLetra, Vena } from './grabado3d';
import { Mesa } from './mesa3d';
import { lasca } from './mesa_planos';

const firma = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
/** ¿Tiene historia y todavía no se contó? Si es así queda anotada. */
export function tocaContar(d: DatosHeroe, o: Objeto): string | null { if (!o.lore || o.identificado === false || !/^(unico|legendario|conjunto)$/.test(o.rareza)) return null; const q = d as any, k = firma(o.lore[0]), L: string[] = (q.contado3d ??= []); if (L.includes(k)) return null; L.push(k); return o.lore[IDI] || o.lore[0]; }
/** En renglones parejos: el ancho más chico que entra en los mismos renglones (ninguno queda con una palabra sola). */
function parte(s: string, an: number, k: number, ta: 'grande' | 'menuda'): string[] { const P = s.split(' '), mi = (q: string) => mideLetra(q, k, ta).w, arma = (w: number) => { const L: string[] = []; let q = ''; for (const p of P) { const n = q ? q + ' ' + p : p; if (q && mi(n) > w) { L.push(q); q = p; } else q = n; } L.push(q); return L; }; let L = arma(an); const n = L.length; for (let w = an * 0.96; w > an * 0.3; w *= 0.96) { const M = arma(w); if (M.length > n) break; L = M; } return L; }
export class Cuento {
  private t = 0; private M: Mesa | null = null; private v: Vena | null = null; private c = document.createElement('canvas'); private pinto = 0; w = 0; h = 0; fuera = false; texto: string; L: string[];
  constructor(private r: T.WebGLRenderer, texto: string, private A: number, /** lo más ancho que puede ser, en puntos del panel */ an: number, private k: number, private ta: 'grande' | 'menuda', /** de qué lado le da la vela */ izq: boolean) {
    this.texto = texto; const L = (this.L = parte(texto, an - 34, k, ta)), al = (ta === 'grande' ? 11 : 7) * k, paso = Math.round(al + (ta === 'grande' ? 7 : 6) * Math.max(1, k * 0.9)), an2 = Math.max(...L.map((q) => mideLetra(q, k, ta).w)); this.w = Math.round(an2 + 34); this.h = Math.round(L.length * paso + 20); void this.hace(paso, al, izq);
  }
  private async hace(paso: number, al: number, izq: boolean) { const { w, h, r, k, ta } = this, /* (el borde mordido se mide en la piedra: en una tabla tan chica, a la escala de la losa se comía las letras) */ A = this.A * 0.40, p = lasca(w, h, A, [-60 * A, -60 * A, 1, 1], [7, 6, w - 7, h - 6], [izq ? w * 0.12 : w * 0.88, -46]); p.fuerza = [2.4, 0.7]; p.alcance = 420; const M = new Mesa(r, p); try { await M.calienta(); if (this.fuera) { M.tira(); return; } const g = M.gra; g.empieza(w, h); const n = this.L.length, y0 = Math.round((h - ((n - 1) * paso + al)) / 2), W = w; this.L.forEach((s, i) => { const m = mideLetra(s, k, ta).w, c = g.palabra({ s, x: Math.round((w - m) / 2), y: y0 + i * paso, k, id: 20, talla: ta }); g.corrido(20, -i * W, (n - i) * W, c[1] - 3, c[1] + c[3] + 4); }); g.termina(0, 0); M.zonas([[0, 0, w, h]]); this.v = new Vena(g, 20, 1.25); M.pone([]); await M.recorta(); this.c.width = w; this.c.height = h; M.paso(0.4); this.M = M; this.t = 0; } catch (e) { console.warn('sin cuento', e); M.tira(); this.fuera = true; } }
  /** Cuánto lleva afuera, de 0 a 1 (0: todavía no está o ya se fue). */
  get asoma() { const t = this.t; if (!this.M) return 0; const a = Math.min(1, t / 0.24), b = Math.max(0, (t - 4.1) / 0.26); return (1 - Math.pow(1 - a, 3)) * (1 - b * b); }
  /** Cuánto se llenó. */
  get lleno() { return this.v?.l ?? 0; }
  listo() { return !!this.M; }
  paso(dt: number) { if (!this.M || this.fuera) return; this.t += dt; const v = this.v!; v.quiere = this.t > 0.16; v.paso(dt); if (this.t > 4.36) this.tira(); }
  /** Lo dibuja con su borde de abajo en `y` (puntos del panel) saliendo de la repisa. `e`: puntos del lienzo por punto. */
  pinta(x: CanvasRenderingContext2D, X: number, Y: number, e: number) { const M = this.M, q = this.asoma; if (!M || q <= 0) return; const ya = performance.now(); if (ya - this.pinto > 30) { M.paso(Math.min(0.06, (ya - this.pinto) / 1000)); M.cuadro(0, false); const z = this.c.getContext('2d')!; z.clearRect(0, 0, this.w, this.h); M.copia(z, 0, 0, 1); this.pinto = ya; } const alto = Math.round(this.h * q); x.save(); x.imageSmoothingEnabled = false; x.globalAlpha = 0.55 * q; x.fillStyle = '#000'; x.fillRect(X - 3 * e, Y - (alto + 3) * e, (this.w + 6) * e, (alto + 3) * e); x.globalAlpha = 1; x.drawImage(this.c, 0, 0, this.w, alto, X, Y - alto * e, this.w * e, alto * e); x.restore(); }
  tira() { if (this.M) this.M.tira(); this.M = null; this.fuera = true; }
}
