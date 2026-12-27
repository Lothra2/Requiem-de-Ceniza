// El pintor nuevo de Aun-Saar en la pelea (27 dic 2026): el cuerpo esculpido (herramientas/forja3d/aunsaar.py) con la materia de jefes3d/aunsaar.ts, movido por el mismo aun_vivo.ts de siempre.
// Atiende con la misma puerta que el de antes (motor/vivo3d.ts, `pintar`), así aun_escena.ts no cambia: arma al dios de los escombros, tira sus halos, baja el dedo y lo hace pedazos igual.
// El lienzo sale en tres: el cuerpo, lo que suma luz y su sombra en el piso. Las cosas sueltas (la corona que rueda, la mano gigante, las losas) van en sus propias hojas chicas.
// `__aunViejo` vuelve al cuerpo de antes (el del 24 de diciembre) y `__aunHorneado` al horneado.
import { vistaJuego, OJO_JUEGO, type CuerpoGL, type Llama, type Tarjeta } from '../motor/forja/tarjeta';
import { bajarModelo, type ModeloF } from '../motor/forja/modelo';
import type { DibV, ModeloV } from '../motor/vivo3d';
import { MATERIA, FICHA, metaAun, modeloDe, aHuesos, huesosNucleo, ambienteAun, fuegosAun, semillasAun, type MetaAun } from './jefes3d/aunsaar';
import { PM, AM } from './jefes3d/tipos';
import type { AunVivo } from './aun_vivo';
import { muestras3, ritmoNuevo } from './ritmo3';
const G = globalThis as any; let tactil = false; // (lo dice jefe3d.ts al prepararse: este archivo no mira el lienzo del juego, así el laboratorio y las películas lo pueden traer solos)
interface Suelta { g: CuerpoGL; H: Float32Array; meta: MetaAun }
export interface OpcAun { /** quién es (para el tronco, el fuego y sus lugares) y dónde está (casillas) */ vivo?: AunVivo; x?: number; y?: number; dt?: number; corto?: boolean; tinte?: number[]; [k: string]: unknown }
export class PintorAun3 {
  readonly nuevo = true; ms = 0; private H: Float32Array; private A: Float32Array;
  constructor(private T: Tarjeta, private g: CuerpoGL, private meta: MetaAun, private sueltas: Record<string, Suelta>) { const n = g.m.cab.huesos.length; this.H = new Float32Array(n * 12); this.A = new Float32Array(n * 12); }
  get lienzo() { return this.T.lienzo; }
  /** a qué alto del lienzo empieza lo último pintado (lo suelto queda alineado abajo) */ get alto0() { return this.T.alto0; }
  get vive() { return this.T.ok; }
  pintar(T: number, ox: number, oy: number, dibs: DibV[], t: number, o: OpcAun = {}): boolean {
    const Q = this.T, d0 = dibs[0]; if (!Q.ok || !d0) return false; if (d0.malla !== 'cuerpo') return this.suelta(T, ox, oy, d0, t);
    const X = (o.x ?? 0) * AM, Y = (o.y ?? 0) * AM, V = o.vivo, dt = Math.max(0, Math.min(0.1, o.dt ?? 1 / 60)); this.A.set(this.H); aHuesos(this.meta, dibs, this.H, X, Y); if (V) huesosNucleo(this.meta, V, this.H, X, Y); if (o.corto) this.A.set(this.H);
    Q.huesos(this.g, this.H, this.A, t, !!o.corto); const a = ambienteAun(V, X, Y), S = muestras3(tactil);
    const ok = Q.jefe({ w: T, h: T, ss: S, vp: vistaJuego(T, T, PM, ox, oy, [X, Y, 0]), ojo: OJO_JUEGO, orto: true, centro: [X, Y, 2.7], radio: 3.9, cuerpo: this.g, huesos: this.H, antes: this.A, ab: a.ab, t, dt, obturador: G.__sinDesenfoque ? 0 : 0.014, furia: a.furia, calor: a.calor, familias: a.familias, halos: a.halos, canto: a.canto, llamas: V ? fuegosAun(this.meta, V, X, Y, t) : ([] as Llama[]), tinte: o.tinte, px: 1, pm: PM * 2.36, nitido: 0.35, brillo: 0.13 }); this.ms = Q.ms; return ok;
  }
  /** Una cosa aparte del cuerpo: sin sombra propia ni partículas (se pinta en sus hojas, siempre del mismo tamaño para no rehacerlas). */
  private suelta(T: number, ox: number, oy: number, d: DibV, t: number): boolean {
    const s = this.sueltas[d.malla]; if (!s) return false; aHuesos(s.meta, [d], s.H, 0, 0); this.T.huesos(s.g, s.H, s.H, t, false); const L = 208, dx = (L - T) >> 1; void dx;
    return this.T.jefe({ aparte: true, w: L, h: L, ss: 2, vp: vistaJuego(L, L, PM, ox, oy + (L - T), [0, 0, 0]), ojo: OJO_JUEGO, orto: true, centro: [0, 0, 0.6], radio: 2, cuerpo: s.g, huesos: s.H, antes: s.H, ab: { ld: [-0.66, 0.16, 0.73], lc: [0.66, 0.64, 0.64], rd: [0.58, -0.76, 0.28], rc: [0.95, 0.50, 0.16], cielo: [0.040, 0.038, 0.050], piso: [0.036, 0.020, 0.010], recorte: 1.5, expo: 1, puntos: [] }, canto: [1.0, 0.90, 0.62, 0.55], t, dt: 0, obturador: 0, furia: d.malla === 'corona' ? 1 : 0.30, calor: 0.4, sombra: false, piso: false, pm: PM * 2.36, nitido: 0.55, brillo: d.malla === 'corona' ? 0.12 : 0.045 });
  }
  soltar() { this.T.borrar(this.g); for (const s of Object.values(this.sueltas)) this.T.borrar(s.g); this.T.soltarHojas(); }
}
let P: { P: PintorAun3; M: ModeloV } | null = null, pide: Promise<void> | null = null, mal = '';
const HUESOS_DE: Record<string, string> = { corona: 'corona', mano: 'mano', losa: 'losa' };
/** El dios nuevo, si ya bajó y compiló (la primera vez lo pide). null: todavía no. `mal`: este aparato no puede, queda el de antes. */
export function aunNuevo(): { P: PintorAun3; M: ModeloV } | null { if (P && !P.P.vive) { P = null; mal = 'tarjeta'; } if (P || mal || G.__aunViejo) return P; void prepararAun3(); return null; }
export const aunNuevoMal = () => mal || (G.__aunViejo ? 'viejo' : '');
export function prepararAun3(): Promise<void> {
  return (pide ??= (async () => {
    try {
      ritmoNuevo(); const J = await import('./jefe3d'); tactil = J.pideTactil(); if (G.__gpu?.ok === false && !tactil && !G.__jefes3dSiempre) throw new Error('sin tarjeta'); const T = J.tarjetaPelea(); if (!T.ok) throw new Error('tarjeta'); T.materia(MATERIA); const L = await Promise.all(['aunsaar', 'aun_corona', 'aun_mano', 'aun_losa'].map((n) => bajarModelo(n))), t0 = performance.now(); while (!T.lista()) { if (!T.ok) throw new Error(G.__forjaMal ?? 'pinceles'); if (performance.now() - t0 > 180000) throw new Error('tarda'); await new Promise((r) => setTimeout(r, 30)); }
      const m = L[0]!, meta = metaAun(m), g = T.subir(m, MATERIA); g.poca = true; T.semillas(g, semillasAun(meta, tactil ? FICHA.brasas >> 1 : FICHA.brasas)); const su: Record<string, Suelta> = {};
      (['corona', 'mano', 'losa'] as const).forEach((n, i) => { const q = L[i + 1]!, h = q.cab.huesos.map((x) => x.n); const gg = T.subir(q as ModeloF, MATERIA); gg.poca = true; su[n] = { g: gg, H: new Float32Array(h.length * 12), meta: { ...meta, huesos: { [HUESOS_DE[n]!]: h }, base: n === 'mano' ? { mano0: 0 } : { [n]: 0 } } }; });
      const M = modeloDe(meta); M.mallas.losa ??= { i0: 0, ni: 0, nv: 0, huesos: ['l0', 'l1', 'l2'] }; P = { P: new PintorAun3(T, g, meta, su), M };
    } catch (e) { mal = String((e as Error).message ?? e).slice(0, 200); console.warn('aun-saar 3d', mal); }
  })());
}
export function soltarAun3() { if (!P) return; P.P.soltar(); P = null; pide = null; }
G.__aun3 = () => ({ listo: !!P, mal, ms: P?.P.ms });
