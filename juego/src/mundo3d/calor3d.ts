// El verbo del acto 4: quedarte. Llevas una brasa adentro, y en el norte todo está helado. Si te quedas quieto, la nieve se abre a tu alrededor; y si al lado hay algo que se puede calentar (`Tibio`), la escarcha se le va, se suelta lo trabado y queda
// tibio para siempre. Cuesta un poco de vida mientras dura (nunca por debajo de tres cuartos, y vuelve sola). No sale en ningún cartel: se aprende con el petirrojo de la puerta del Fortín (notas/acto4_3d.md, «El verbo del acto»).
// Cada tierra anota lo suyo: `M.calor.pon({ id, x, z, hecho })` desde su guion, o en el plano `p.mec('tibio', [x, y], { id, dato: { r, tarda, pieza: true, llama: 'otroMec' } })`. `__sinCalor` lo apaga.
import type { Juego } from '../juego/mundo';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import type { Cosa, Guion3D } from './guion3d';
import { calidad } from './luz';
import type { Mec } from './mapas/plano';
import { HACE } from './registro3d';
import { NUBE } from './volumen';

const G = globalThis as any, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), R = Math.random, rnd = (a: number, b: number) => a + (b - a) * R();
export interface Tibio {
  id: string; x: number; z: number; /** a cuántas celdas hay que quedarse */ r?: number; /** segundos que tarda */ tarda?: number; /** a qué altura está lo que se calienta (de ahí sale el vapor) */ alto?: number; /** las piezas del mapa que llevan la escarcha (se buscan solas a 1,2 celdas si se pide `pieza`) */ piezas?: number[]; pieza?: boolean;
  /** se olvida al salir (por defecto queda en la partida) */ suelto?: boolean; /** mientras se calienta, de 0 a 1 */ mientras?: (k: number, dt: number, j: Juego) => void; /** terminó. `ya`: venía tibio de otra visita, así que sin ruido */ hecho?: (j: Juego, ya: boolean) => void; /** ¿se puede ahora? */ si?: (j: Juego) => boolean; /** cuánto lleva */ k?: number; listo?: boolean;
}
export class Calor3D {
  L: Tibio[] = []; /** segundos que lleva quieto */ quieto = 0; /** cuánto calor está dando ahora (0 a 1) */ k = 0; /** lo que está calentando */ que: Tibio | null = null; private late = 0; private gota = 0; private visto = false; private px = 0; private pz0 = 0; private piso = 0;
  constructor(public M: Mundo3D) {}
  private marcas(j: Juego) { return ((j.heroe.d as any).visto3d ??= []) as string[]; }
  pon(t: Tibio): Tibio { this.L.push(t); if (t.pieza) { t.piezas = []; for (const p of this.M.pz.puestas) if (Math.hypot(p.x - t.x, p.z - t.z) < 1.2 && p.k !== 'm3_movil') t.piezas.push(p.n); } this.escarcha(t, 1); this.visto = false; return t; }
  private escarcha(t: Tibio, v: number) { const E = this.M.estado as any; for (const n of t.piezas ?? []) { if (E?.objH) E.objH[n] = v; this.M.pz.pon(n, 1, v); this.M.pz.pon(n, 3, (1 - v) * 0.4); /* (el cuarto dato, por debajo de la mitad: tibio, no se le posa la nieve; nieve_glsl.ts) */ } }
  /** Lo que ya calentó en otra visita. */
  private recuerda(j: Juego) { this.visto = true; const V = this.marcas(j); for (const t of this.L) if (!t.listo && !t.suelto && V.includes('tibio:' + t.id) && !G.__otraVez) { t.listo = true; t.k = 1; this.escarcha(t, 0); t.hecho?.(j, true); } }
  /** Un latido: la luz de la brasa por entre la ropa, dos golpes. */
  private latido(x: number, y: number, z: number, k: number) { const M = this.M; M.luz(x, y, z, 5.2, [3.4 * k, 1.25 * k, 0.32 * k], 0.42); setTimeout(() => { if (this.k > 0.02) M.luz(x, y, z, 4.4, [2.2 * k, 0.8 * k, 0.2 * k], 0.7); }, 210); Sonido.efecto('libro_latido', { vol: 0.34 * k, tono: 1 }); }
  paso(dt: number, j: Juego) {
    if (G.__sinCalor) return; const M = this.M, H = j.heroe; if (!this.visto) this.recuerda(j); const a = M.heroe; if (!a || H.vida <= 0) return; const q = Math.hypot(H.x - this.px, H.y - this.pz0) < 0.02 && (H.acc === 'quieto' || H.acc === undefined) && !H.camino?.length && !H.hablar; /* (con el ratón, `destino` se queda puesto al llegar: lo que dice si camina es el camino que le falta) */ this.px = H.x; this.pz0 = H.y;
    this.quieto = q ? this.quieto + dt : 0; let t: Tibio | null = null, m = 9; if (this.quieto > 0.5) for (const o of this.L) { if (o.listo) continue; const d = Math.hypot(o.x - H.x, o.z - H.y); if (d < (o.r ?? 2) && d < m && (!o.si || o.si(j))) { m = d; t = o; } } this.que = t;
    const quiere = t ? 1 : this.quieto > 2.4 ? 0.55 : 0; this.k += lim(-dt * 1.6, dt * 0.55, quiere - this.k); if (this.k < 0.01) { this.late = 0; return; } const k = this.k, y = M.altura(H.x, H.y);
    // la nieve se abre alrededor de uno, despacio y dispareja
    this.piso -= dt; if (this.piso <= 0 && M.nieve && M.nieve.hay(H.x, H.y) > 0.2) { this.piso = 0.5; const r = 0.5 + 1.15 * k * lim(0, 1, (this.quieto - 0.8) / 4); (M.estado as any).marchita(H.x + rnd(-0.12, 0.12), H.y + rnd(-0.12, 0.12), r, lim(0.1, 0.72, this.quieto * 0.12)); }
    if (!t) return; t.k = lim(0, 1, (t.k ?? 0) + (dt * k) / (t.tarda ?? 3)); this.escarcha(t, 1 - t.k); t.mientras?.(t.k, dt, j); if (H.vida > H.vidaMax * 0.75) H.vida = Math.max(H.vidaMax * 0.75, H.vida - H.vidaMax * 0.05 * dt * k);
    this.late -= dt; if (this.late <= 0) { this.late = 1.12 - 0.3 * t.k; this.latido(H.x + Math.sin(a.giro) * 0.3, y + 2.3, H.y + Math.cos(a.giro) * 0.3, 0.45 + 0.55 * k); }
    this.gota -= dt; if (this.gota <= 0) { this.gota = calidad.movil ? 0.3 : 0.16; const h = M.altura(t.x, t.z) + (t.alto ?? 0.9), A = rnd(0, 6.28), d = rnd(0.05, 0.5); M.motas.echa({ x: t.x + Math.cos(A) * d, y: h * 1 + rnd(-0.3, 0.2), z: t.z + Math.sin(A) * d, vx: 0, vy: 0, vz: 0, dur: rnd(0.4, 0.8), r: 0.5, g: 0.62, b: 0.7, ta: 0.018, gr: 8, roce: 0, rebota: 0.2 }); if (R() < 0.35) M.poder?.nubes.echa({ x: t.x + rnd(-0.3, 0.3), y: h, z: t.z + rnd(-0.3, 0.3), r: rnd(0.16, 0.26), dur: rnd(1.2, 1.9), cl: NUBE.vapor, k: 0.5, crece: 2, vy: 0.45, vx: 0, vz: 0 } as any); if (R() < 0.2) Sonido.efecto('s_gota', { vol: 0.16, tono: rnd(0.9, 1.3) }); }
    if (t.k >= 1) { t.listo = true; if (!t.suelto) { const V = this.marcas(j); if (!V.includes('tibio:' + t.id)) V.push('tibio:' + t.id); } M.luz(t.x, M.altura(t.x, t.z) + (t.alto ?? 0.9), t.z, 6, [3, 1.5, 0.5], 1.6); t.hecho?.(j, false); this.que = null; }
  }
  tira() { this.L.length = 0; }
}
/** Lo mismo desde el plano, para lo simple: una pieza con escarcha que al calentarse abre otra cosa (`dato.llama`: el id de otro mecanismo) o dice algo (`dato.texto`). */
HACE.tibio = ((g: Guion3D, m: Mec): Cosa => { let puesto = false; const d = m.dato ?? {}; return { m, paso(_dt: number, j: Juego) { if (puesto) return; puesto = true; const M = g.M as Mundo3D; M.calor?.pon({ id: m.id, x: m.cx + 0.5, z: m.cy + 0.5, r: d.r, tarda: d.tarda, alto: d.alto, pieza: d.pieza ?? true, hecho: (jj, ya) => { m.e = 1; if (d.llama) (g as any).cosas.find((c: Cosa) => c.m.id === d.llama)?.activa?.(jj); if (d.texto && !ya) (jj as any).avisar?.(d.texto); } }); void j; } } as Cosa; }) as any;
