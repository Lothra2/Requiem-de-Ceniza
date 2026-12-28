// La fluidez del mundo en 3D: arranca con todo y, si el aparato no llega, baja de a un escalón lo que menos se nota (cuántos pasos da la luz en el aire, cuántas sombras se rehacen por cuadro, cuán tupida es la hierba). Mide lo que de verdad tarda cada cuadro. Si bajar no sirve de nada (un teléfono en ahorro de batería va a 30 pase lo que pase) vuelve a poner todo y no insiste.
import { calidad } from './luz';
import { ajustar } from '../nucleo/lienzo';

interface Nivel { luces: number; conSombra: number; aire: number; turnos: number; cadaLuna: number; hierba: number; /** con rebote, reflejos y sombras blandas (potencia3d.ts) */ tope?: boolean; /** cuántos puntos puede tener el lienzo del juego (teléfono) */ lienzo?: number }
const TOPE: Nivel = { luces: 40, conSombra: 8, aire: 20, turnos: 3, cadaLuna: 1, hierba: 1.7, tope: true }, PC: Nivel[] = [{ luces: 24, conSombra: 4, aire: 12, turnos: 2, cadaLuna: 1, hierba: 1 }, { luces: 20, conSombra: 4, aire: 8, turnos: 1, cadaLuna: 2, hierba: 0.85 }, { luces: 14, conSombra: 3, aire: 6, turnos: 1, cadaLuna: 3, hierba: 0.65 }, { luces: 12, conSombra: 2, aire: 4, turnos: 1, cadaLuna: 4, hierba: 0.5 }],
  MOVIL: Nivel[] = [{ luces: 12, conSombra: 2, aire: 7, turnos: 1, cadaLuna: 2, hierba: 1 }, { luces: 10, conSombra: 2, aire: 5, turnos: 1, cadaLuna: 3, hierba: 0.8 }, { luces: 8, conSombra: 1, aire: 4, turnos: 1, cadaLuna: 4, hierba: 0.6, lienzo: 1.7e6 }, { luces: 7, conSombra: 1, aire: 3, turnos: 1, cadaLuna: 4, hierba: 0.5, lienzo: 1.7e6 }];
const CON_TOPE = [TOPE, ...PC];
const G = globalThis as any, CLAVE = 'marca.fluidez3d', META = 19.6, N = 100;
export class Fluidez3D {
  nivel = 0; private ant = 0; private l: number[] = []; private antes: number[] = []; private quieto = false; private espera = 0; /** lo último que se midió (ms por cuadro) */ ms = 0;
  constructor(private aplica: (n: Nivel) => void) { try { const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null'); if (g && g.m === calidad.movil && !!g.p === calidad.puede && Number.isInteger(g.n)) this.nivel = Math.max(0, Math.min(this.tabla.length - 1, g.n - (g.n > 1 ? 1 : 0))); } catch { /* sin memoria */ } const f = G.__fluidezFija; if (Number.isInteger(f)) { this.nivel = Math.max(0, Math.min(this.tabla.length - 1, f)); this.quieto = true; } this.pon(this.nivel); G.__fluidez3d = this; }
  private get tabla() { return calidad.movil ? MOVIL : calidad.puede ? CON_TOPE : PC; }
  private pon(n: number) { this.nivel = n; const q = this.tabla[n]; Object.assign(calidad, { luces: q.luces, conSombra: q.conSombra, aire: q.aire, turnos: q.turnos, cadaLuna: q.cadaLuna, tope: !!q.tope }); if (calidad.movil && G.__m3dLienzo !== q.lienzo) { G.__m3dLienzo = q.lienzo; try { ajustar(); } catch { /* todavía sin lienzo */ } } this.aplica(q); this.l.length = 0; this.espera = 30; }
  private guarda() { try { localStorage.setItem(CLAVE, JSON.stringify({ n: this.nivel, m: calidad.movil, p: calidad.puede })); } catch { /* sin memoria */ } }
  /** Una vez por cuadro de verdad. */
  cuadro(t = performance.now()) {
    const d = t - this.ant; this.ant = t; if (this.quieto || d <= 0) return; if (d > 220 || document.hidden) { this.espera = 20; return; } if (this.espera > 0) { this.espera--; return; } this.l.push(d); if (this.l.length < N) return;
    const o = this.l.slice().sort((a, b) => a - b), m = o[Math.floor(N * 0.6)]; this.ms = m; this.l.length = 0; const T = this.tabla;
    if (m <= META) { if (this.antes.length) { this.antes.length = 0; this.guarda(); } return; }
    // no llega: un escalón menos, y se vuelve a medir
    this.antes[this.nivel] = m; if (this.nivel < T.length - 1) { this.pon(this.nivel + 1); return; }
    // ya no hay más que bajar: ¿sirvió de algo? si no, se vuelve a lo mejor que se vio
    const b = this.antes.findIndex((q) => q !== undefined && q <= m * 1.12); this.quieto = true; if (b >= 0 && b < this.nivel) this.pon(b); this.guarda();
  }
}
export type { Nivel };
