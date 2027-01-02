// El golpe de gracia (29 dic 2026, idea para probar ya; Rick: «haz los dos»). Cuando cae un jefe o un élite, o un crítico remata al último de la pelea: el golpe se clava, el cuerpo sale, y el tiempo se frena medio segundo
// mientras la cámara se mete en la pelea. La cámara del juego es un lente larguísimo muy lejos (como en la llegada, entrada3d.ts): aquí se acerca y se abre sin un solo corte, y vuelve por donde vino. Baja y de costado
// si nada se le cruza (muros, rocas, árboles); si algo la taparía, solo se acerca. Con Temblor en 0 la cámara no se mueve. Los jefes con su propia muerte (la Abadesa, Khamer-Ul) no pasan por aquí. `__sinGracia` lo apaga.
import * as T from 'three';
import { Sonido } from '../audio/sonido';
import type { Golpe, Juego, Monstruo } from '../juego/mundo';
import { acc } from '../nucleo/accesible';
import type { Mundo3D } from './escena3d';
import { calidad } from './luz';
import { PPC } from './medidas';
import { DE } from './solidos';

const G = globalThis as any, R = Math.random, ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mz = (a: number, b: number, k: number) => a + (b - a) * k;
export class Gracia3D {
  /** lo que le falta al mundo para soltarse: el hierro del berserker que entra hondo lo clava unas centésimas */ clavo = 0; /** segundos de verdad desde el golpe (-1: nada) */ t = -1; /** cuánto está metida la cámara (0 a 1) */ k = 0; private fin = 0; private hold = 0; private ult = -99; private P = new T.Vector3(); private az = 0; private el = 30; private zoom = 1.6; private fov = 24; private cam = new T.PerspectiveCamera(); private Q = new T.Vector3(); private D = new T.Vector3(); /** cuántas van (las pruebas) */ n = 0; /** solo la cámara, sin frenar nada (un cofre noble que se abre) */ suave = false; private hx = 0; private hy = 0;
  constructor(public M: Mundo3D) {}
  entra() { G.__gracia3 = (j: Juego, m: Monstruo, g?: Golpe) => { try { this.pide(j, m, g); } catch (e) { console.warn('gracia', e); this.t = -1; this.k = 0; } }; this.M.lente = (cx, cy, w, h) => this.lente(cx, cy, w, h); }
  private pide(j: Juego, m: Monstruo, g?: Golpe) {
    const h = j.heroe, x = m as any, d = Math.hypot(m.x - h.x, m.y - h.y), ya = performance.now() / 1000, pasa = ya - this.ult; if (G.__sinGracia || (this.t >= 0 && !this.suave) || h.muerto || m.dueno || x.durCaida || d > 13) return; if (this.suave) { this.suave = false; this.t = -1; }
    const jefe = !!m.def.jefe || m.calidad >= 3 || !!x.jefeZona, solo = !j.monstruos.some((o) => o !== m && !o.muerto && !o.dueno && Math.hypot(o.x - h.x, o.y - h.y) < 9); let va = jefe; if (!va && m.calidad >= 1) va = pasa > (m.calidad >= 2 ? 5 : 11); if (!va && (g as any)?.fueCrit) va = solo ? pasa > 8 : pasa > 20 && R() < 0.35; if (!va && !G.__graciaSiempre) return;
    this.ult = ya; this.t = 0; this.k = 0; this.n++; this.hold = jefe ? 1.2 : 0.74; this.fin = this.hold + 0.4; const e = m.escala ?? 1, y = this.M.altura(m.x, m.y), l = d || 1, dx = (m.x - (g?.fuente?.x ?? h.x)) / l, dz = (m.y - (g?.fuente?.y ?? h.y)) / l, w = d < 7 ? 0.64 : 0.9; this.P.set(mz(h.x, m.x, w), y + 1.7 * Math.min(1.8, e), mz(h.y, m.y, w)); this.zoom = Math.max(1.3, Math.min(2, (d < 7 ? 2.05 - d * 0.09 : 1.8) / Math.max(1, e * 0.72)));
    // por dónde mirar: del lado en que los dos quedan de perfil, bajo, si nada se cruza
    const an = Math.atan2(m.x - h.x, m.y - h.y), lado = Math.abs(Math.sin(an - (63 * Math.PI) / 180)) > Math.abs(Math.sin(an - (27 * Math.PI) / 180)) ? 1 : -1; this.az = 0; this.el = 30; this.fov = 8; for (const [a, b, f] of [[lado * 20, 15, 28], [-lado * 20, 15, 28], [lado * 14, 21, 22], [-lado * 14, 21, 22]]) if (this.libre(a, b, f)) { this.az = a; this.el = b; this.fov = f; break; }
    // el golpe: la onda, la luz de atrás y la sangre que sale hacia donde iba
    const M = this.M, P = M.poder, hueso = m.def.sonido === 'hueso', s = 1 / Math.SQRT2, cy = y + 2 * Math.min(1.6, e); P.onda(m.x, cy, m.y, 6, 5, 0.3); M.luz(m.x - s * 2.6 + dx, cy + 0.8, m.y - s * 2.6 + dz, 7, hueso ? [5.4, 5, 4] : [6.4, 3.4, 2.5], 0.42, 5); P.gotas(m.x, cy, m.y, (jefe ? 120 : 78) * (hueso ? 0.4 : 1), 8.5, dx, dz, hueso); P.chispas(m.x - dx * 0.4, cy, m.y - dz * 0.4, 26, 7, [9, 6.4, 3.4], { dx, dz, dur: 0.5 });
    if (!hueso) { M.estado.sangra(m.x + dx * 1.2, m.y + dz * 1.2, 0.9 * Math.min(1.7, e), 1, dx * 3.4, dz * 3.4); P.sol.revienta(m.x, cy - 0.3, m.y, calidad.movil ? 4 : 8, DE.carne, 5.5, 0.1, { vx: dx * 4, vz: dz * 4, dur: 14, alto: 1 }); } P.sol.revienta(m.x, cy - 0.2, m.y, hueso ? (calidad.movil ? 7 : 14) : 3, DE.hueso, 6, 0.06, { vx: dx * 4, vz: dz * 4, dur: 14, alto: 1.2, largo: 3 });
    Sonido.gracia(this.hold, jefe);
  }
  /** La cámara se arrima a mirar algo un momento, sin frenar el juego. Si el héroe camina, se devuelve. */
  mira(j: Juego, x: number, y: number, z: number, zoom: number, dur: number) { if (this.t >= 0 || G.__sinGracia || G.__sinArrimo) return; this.t = 0; this.k = 0; this.lento = 0; this.suave = true; this.hold = dur; this.fin = dur + 0.7; this.P.set(x, y, z); this.zoom = zoom; this.hx = j.heroe.x; this.hy = j.heroe.y; this.az = 0; this.el = 30; this.fov = 6; for (const [a, b, f] of [[-11, 24, 16], [11, 24, 16], [0, 27, 12]]) if (this.libre(a, b, f)) { this.az = a; this.el = b; this.fov = f; break; } }
  /** cuánto tarda en llegar (segundos) cuando va despacio */ private lento = 0;
  /** Uno se sentó: la cámara baja despacio y se queda ahí hasta `baja()` (sentarse3d.ts). Verdadero si se movió. */
  posa(j: Juego, x: number, y: number, z: number, zoom: number, llega: number): boolean { if (this.t >= 0) return false; this.mira(j, x, y, z, zoom, 1e5); if (this.t < 0) return false; this.lento = llega; return true; }
  /** Se paró: vuelve por donde vino. */
  baja(): void { if (!this.suave || !this.lento || this.t < 0) return; this.hold = Math.min(this.hold, this.t); this.fin = this.hold + 0.8; }
  /** El punto del piso que se ve ahí mientras la cámara está arrimada (puntos del mundo visible, `w` x `h`): con ella más cerca, un toque no cae donde caía. Nada si está en su sitio. */
  pisoEn(sx: number, sy: number, w: number, h: number): [number, number] | null { if (this.t < 0 || !this.suave || this.k < 0.02 || !this.puesta) return null; const c = this.cam, o = this.Q0.set((sx / w) * 2 - 1, 1 - (sy / h) * 2, -1).unproject(c), d = this.D0.copy(o).sub(c.position).normalize(); if (d.y > -0.05) return null; let y = this.P.y - 2, x = 0, z = 0; for (let i = 0; i < 5; i++) { const t = (y - c.position.y) / d.y; x = c.position.x + d.x * t; z = c.position.z + d.z * t; y = this.M.altura(x, z); } return [x, z]; }
  private Q0 = new T.Vector3(); private D0 = new T.Vector3(); private puesta = false;
  /** El mundo se frena y la cámara se arrima, sin golpe ni sangre: algo se quedó a mitad de camino porque lo miraste (estudia3d.ts). `hold`: segundos de verdad. */
  frena(x: number, y: number, z: number, zoom: number, hold: number) { if (G.__sinGracia || (this.t >= 0 && !this.suave)) return; this.t = 0; this.k = 0; this.suave = false; this.n++; this.hold = hold; this.fin = hold + 0.5; this.P.set(x, y, z); this.zoom = zoom; this.az = 0; this.el = 30; this.fov = 8; for (const [a, b, f] of [[-15, 20, 24], [15, 20, 24], [0, 25, 16]]) if (this.libre(a, b, f)) { this.az = a; this.el = b; this.fov = f; break; } }
  /** ¿Se ve la pelea desde ahí? Se camina del cuerpo hacia la cámara: un muro, una roca o un árbol en el medio la taparía. */
  private libre(az: number, el: number, fov: number): boolean {
    const M = this.M, z = M.z, ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180, X = Math.sin(ra) * Math.cos(re), Y = Math.sin(re), Z = Math.cos(ra) * Math.cos(re), D = 170 / (PPC * this.zoom * Math.tan((fov * Math.PI) / 360));
    for (let s = 1.2; s < D; s += 0.45) { const x = this.P.x + X * s, y = this.P.y + Y * s, w = this.P.z + Z * s, g = M.altura(x, w); if (y < g + 0.6) return false; if (y - g < 7 && x > 0 && w > 0 && x < z.W && w < z.H && z.bloq[Math.floor(w) * z.W + Math.floor(x)] === 1) return false; if (s > 26) break; }
    for (const t of M.arboles) { const dx = t.x - this.P.x, dz = t.z - this.P.z, s = dx * X + dz * Z; if (s < 0.5 || s > D + 2) continue; const l = Math.hypot(dx - X * s, dz - Z * s); if (l < 2.6 * t.talla && this.P.y + Y * s < t.y + t.m.alto * t.talla) return false; } return true;
  }
  /** Cuánto corre el mundo en este cuadro (`dt` es el de verdad): se clava, sale, se frena y vuelve. */
  ritmo(dt: number): number {
    if (this.t < 0) { if (this.clavo > 0) { this.clavo -= dt; return 0.1; } return 1; } this.t += dt; const t = this.t, H = this.hold; if (t >= this.fin) { this.t = -1; this.k = 0; this.suave = false; return 1; } if (this.suave) { this.k = ss(0, this.lento || 0.6, t) * (1 - ss(H, this.fin, t)); return 1; } this.k = ss(0, 0.17, t) * (1 - ss(H, this.fin, t)); return t < 0.055 ? 0.04 : t < 0.2 ? 0.9 : t < H ? 0.27 : 0.27 + 0.73 * ss(H, this.fin - 0.05, t);
  }
  /** La cámara de este cuadro, o nada si no hay golpe. `cx`, `cy`: el centro de la vista del juego. */
  private lente(cx: number, cy: number, w: number, h: number): T.PerspectiveCamera | null {
    const k = this.k; this.puesta = false; if (this.t < 0 || k < 0.004 || acc.temblor <= 0) return null; const a = cx / 16, b = cy / 8, u = Math.min(1, this.t / this.fin), c = this.cam, ppc = Math.exp(mz(Math.log(PPC), Math.log(PPC * this.zoom * (1 + 0.1 * u)), k)), fov = Math.exp(mz(Math.log(0.55), Math.log(this.fov), k)), el = mz(30, this.el, k), az = mz(0, this.az * (0.8 + 0.5 * u), k); this.Q.set((a + b) / 2, 0, (b - a) / 2).lerp(this.P, k);
    const D = h / 2 / (ppc * Math.tan((fov * Math.PI) / 360)), ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180; this.D.set(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)); c.fov = fov; c.aspect = w / h; c.near = Math.max(0.3, D - 170); c.far = D + 170; c.position.copy(this.Q).addScaledVector(this.D, D); if (this.t < 0.3 && !this.suave) { const s = (1 - this.t / 0.3) * 0.09 * acc.temblor * k; c.position.x += (R() - 0.5) * s; c.position.y += (R() - 0.5) * s; } c.up.set(0, 1, 0); c.lookAt(this.Q); c.updateProjectionMatrix(); c.updateMatrixWorld(true); this.puesta = true; return c;
  }
  /** Las franjas negras de cine (solo en el golpe). */ get franjas() { return this.suave ? 0 : this.k; }
  paso(_dt: number, j: Juego) { if (this.t < 0) return; const a = this.M.ambiente; if (this.suave) { if (this.t < this.hold && Math.hypot(j.heroe.x - this.hx, j.heroe.y - this.hy) > 0.7) { this.hold = this.t; this.fin = this.t + 0.5; } a.vin = mz(a.vin, Math.max(a.vin, 0.4), this.k); return; } a.sat *= 1 - 0.42 * this.k; a.vin = mz(a.vin, Math.max(a.vin, 0.62), this.k); }
  tira() { if (G.__gracia3) G.__gracia3 = undefined; this.t = -1; this.k = 0; }
}
