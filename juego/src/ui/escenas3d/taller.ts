// Las tomas 3D de las películas (27 dic 2026): bajan sus cuerpos y sus escenarios, se arman una vez y pintan cada cuadro con el motor de escenas (motor/forja/escena.ts). Cada toma vive en su archivo
// (ui/escenas3d/<toma>.ts) y devuelve su cuadro por tiempo. Si la tarjeta no puede, la toma cae en la de antes. `__tomas3dViejas` las apaga todas; `__toma3dVieja = '<id>'` una.
import { ctx, W, H, RES, E } from '../../nucleo/lienzo';
import { Cine3, type Cuadro3 } from '../../motor/forja/escena';
import type { CuerpoGL } from '../../motor/forja/tarjeta';
import { bajarModelo, soltarModelo, type ModeloF } from '../../motor/forja/modelo';
import type { Materia } from '../../motor/forja/materia';
import type { Entrada, Salida } from '../../render/jefes3d/tipos';
import type { Cuerpo } from '../../motor/forja/cuerpo';
import { conDestellos } from './comun';
const G = globalThis as any;
export interface Vivo { c: Cuerpo; k: number; paso(e: Entrada): Salida; semillas(n: number): Float32Array; reiniciar(): void }
/** Un cuerpo vivo de la escena: su `gl` y su manera de moverse. */
export interface EnEscena { A: Vivo; gl: CuerpoGL; S: Salida | null; e: Entrada }
/** Lo que una toma pide: de cada cosa, su archivo y su materia (y su `Viva` si se mueve). */
export type Trae = Record<string, { fj: string; de: () => Promise<{ MATERIA: Materia; Viva?: any; FICHA?: any }>; brasas?: number }>;
export interface Toma3 { id: string; trae: Trae; dur: number; /** segundos que corre antes de verse (que la tela y el fuego ya estén vivos) */ antes?: number; arma: (K: Taller3, d: any) => (t: number, dt: number) => Omit<Cuadro3, 'w' | 'h' | 'ss' | 't' | 'dt'> }
export const entrada = (o: Partial<Entrada> = {}): Entrada => ({ t: 0, dt: 0, x: 0, y: 0, g: 45, acc: 'quieto', u: 0, ta: 0, dur: 0, golpeEn: 0, fase: 0, vida: 1, at: null, trans: 0, vul: 0, rodillas: false, golpe: null, muerto: false, tm: 0, alto: 0, hx: null, hy: null, cine: true, ...o });
export class Taller3 {
  C: Cine3 | null = null; private M = new Map<string, { m: ModeloF; q: any }>(); private P = new Map<string, CuerpoGL>(); private F = new Map<string, { hace: ReturnType<Toma3['arma']>; t: number }>(); mal = ''; ms = 0;
  tactil = E.tactil; private pide = new Map<string, Promise<void>>();
  /** Baja y compila lo de estas tomas (en orden; no frena). */
  pedir(L: Toma3[]): Promise<void> { return (async () => { for (const q of L) { let p = this.pide.get(q.id); if (!p) this.pide.set(q.id, (p = this.preparar(q))); await p; } })(); }
  private async preparar(q: Toma3) {
    try { this.C ??= new Cine3(); await Promise.all(Object.entries(q.trae).map(async ([n, f]) => { if (this.M.has(n)) return; const [m, x] = await Promise.all([bajarModelo(f.fj), f.de()]); this.M.set(n, { m, q: { ...x, brasas: f.brasas } }); this.C!.materia(x.MATERIA); })); const t0 = performance.now(); while (!this.C.lista()) { if (!this.C.ok || performance.now() - t0 > 90000) throw new Error(G.__forjaMal ?? 'los pinceles no terminan'); await new Promise((r) => setTimeout(r, 40)); } } catch (e) { this.mal = String((e as Error)?.message ?? e).slice(0, 300); console.warn('toma3d', this.mal); }
  }
  lista(q: Toma3): boolean { return !this.mal && !!this.C?.ok && Object.keys(q.trae).every((n) => this.M.has(n)) && this.C.lista(); }
  /** Una pieza quieta (se comparte: se puede poner muchas veces con su lugar). */
  pieza(n: string): CuerpoGL { let p = this.P.get(n); if (!p) { const x = this.M.get(n); if (!x) throw new Error('falta ' + n); p = this.C!.subir(x.m, x.q.MATERIA); this.P.set(n, p); } return p; }
  modelo(n: string): ModeloF { return this.M.get(n)!.m; }
  vivo(n: string, e: Partial<Entrada> = {}): EnEscena { const x = this.M.get(n)!, A = new x.q.Viva(x.m) as Vivo, gl = this.C!.subir(x.m, x.q.MATERIA), b = x.q.brasas ?? x.q.FICHA?.brasas ?? 0; if (b) this.C!.semillas(gl, A.semillas(Math.round(b * (this.tactil ? 0.6 : 1)))); return { A, gl, S: null, e: entrada(e) }; }
  /** Mueve un cuerpo un paso y sube sus huesos. */
  mueve(v: EnEscena, t: number, dt: number, o: Partial<Entrada> = {}): Salida { Object.assign(v.e, o, { t, dt }); v.S = v.A.paso(v.e); this.C!.huesos(v.gl, v.A.c.H, v.A.c.A, t); return v.S; }
  /** Pinta la toma en el tiempo `tl` (segundos de la toma). Devuelve el lienzo, o null si no pudo. */
  pintar(q: Toma3, tl: number, w: number, h: number, ss: number, d?: any): HTMLCanvasElement | null {
    if (!this.lista(q)) return null; let f = this.F.get(q.id); const paso = 1 / 60; if (!f || tl < f.t - 1e-3) { f = { hace: q.arma(this, d), t: -(q.antes ?? 1.5) }; this.F.set(q.id, f); }
    let c: ReturnType<typeof f.hace> | null = null, dt = 0; if (tl - f.t > 0.25) while (tl - f.t > paso * 1.5) { f.t += paso; f.hace(f.t, paso); } // (al empezar o al saltar, corre lo que faltaba sin pintarlo)
    dt = Math.max(1e-4, tl - f.t); c = f.hace(tl, dt); f.t = tl; if (G.__toma3cam) c = G.__toma3cam(c, tl); if (!this.C!.cuadro({ ...c!, w, h, ss, t: tl + 100, dt })) return null; this.ms = this.C!.ms; return this.C!.lienzo;
  }
  cerrar() { this.C?.cerrar(); this.C = null; for (const x of this.M.values()) soltarModelo(x.m.cab.id); this.M.clear(); this.P.clear(); this.F.clear(); this.pide.clear(); this.mal = ''; }
}
export const TALLER = new Taller3();
/** El aparato que no llega: mientras se ve una toma se mide cuánto dura cada cuadro de verdad y, si la media pasa de 27 ms (menos de 37 por segundo), se pinta un escalón más chica, hasta la mitad. Queda así para las que
 *  siguen: en el teléfono es mejor una toma un poco más blanda que una a tirones. `__tomas3dEntero` lo apaga, `__tomas3dVigila` lo prende también en las pruebas. */
const RIT = { k: 1, ms: 16, n: 0, de: 0, id: '' };
function ritmo(q: Toma3) {
  const ya = performance.now(), d = ya - RIT.de; RIT.de = ya; if (RIT.id !== q.id || d > 250) { RIT.id = q.id; RIT.n = 0; RIT.ms = 16; return; } /* (recién empieza, o estuvo en pausa) */ if (G.__tomas3dEntero || !(G.__tomas3dVigila || (G.__gpu?.ok !== false && !G.__tomas3dSiempre)) || ++RIT.n < 8) return;
  RIT.ms += (d - RIT.ms) * 0.09; if (RIT.ms > 27 && RIT.k > 0.5) { RIT.k = Math.max(0.5, RIT.k * 0.82); RIT.ms = 17; RIT.n = -12; }
}
/** El tamaño en que se pinta: el alto de cine (hasta 1080 puntos en un PC, 700 en el teléfono). Una muestra por punto: los cuadros seguidos se juntan en el tiempo y eso afina los bordes. */
export function medida(): { w: number; h: number; ss: number; s: number } { const Wd = Math.round(W * RES), Hd = Math.round(H * RES), tope = (G.__tomas3dAlto ?? (E.tactil ? 700 : 1080)) * RIT.k, s = Math.max(1, Hd / tope); return { w: Math.ceil(Wd / s), h: Math.ceil(Hd / s), ss: G.__tomas3dSs ?? 1, s }; }
/** Pinta la toma en la pantalla del juego. False: no se pudo (que salga la de antes). */
export function pintarToma3(q: Toma3, tl: number, d?: any): boolean {
  if (G.__tomas3dViejas || G.__toma3dVieja === q.id) return false; ritmo(q); const m = medida(), I = TALLER.pintar(q, tl, m.w, m.h, m.ss, d); if (!I) return false; void conDestellos; ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = true; ctx.drawImage(I, 0, 0, m.w, m.h, 0, 0, W, H); ctx.restore(); return true;
}
G.__toma3 = () => ({ mal: TALLER.mal, ms: TALLER.ms, k: RIT.k });
