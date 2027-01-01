// La llegada al páramo, sin un solo corte: a la altura de los ojos, bajo la tormenta, con Santa Oria ardiendo al otro lado del valle. Un rayo parte la aguja, el arco se abre, ella sale, prende la vara de un golpe
// contra el piso, y la cámara sube hasta la vista de siempre: desde ahí ya se juega. Es el mismo mundo del juego, no una película aparte.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { Catedral3D } from './catedral3d';
import { NUBE } from './volumen';
import { A_CAMARA, PPC, METRO } from './medidas';

/** Los momentos (segundos). */
export const HITO = { rayo: 2.7, portal: 4.1, sale: 4.5, prende: 8.5, sube: 8.75, fin: 12 } as const;
export const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, s5 = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); }, mz = (a: number, b: number, k: number) => a + (b - a) * k;
/** Un encuadre: a qué mira (hacia el fondo, a la derecha, arriba, medido desde ella), desde dónde (rumbo respecto del juego y alto, en grados; a cuántas celdas), el lente, y cuánto baja el horizonte en el cuadro. */
export interface Toma { t: number; f: number; d: number; a: number; az: number; el: number; D: number; fov: number; baja: number }
const TOMAS: Toma[] = [
  { t: 0, f: 6, d: 3.2, a: 2.2, az: -3, el: 0.4, D: 27, fov: 47, baja: 0.2 },
  { t: 4.4, f: 3, d: 1.2, a: 2.3, az: -1.5, el: 0.8, D: 21.5, fov: 44, baja: 0.17 },
  { t: 8.5, f: 0.4, d: 0.6, a: 2.5, az: 0, el: 2.2, D: 14.5, fov: 41, baja: 0.13 },
];
export class Entrada3D {
  /** los encuadres, cuándo sube la cámara, cuándo se juega y entre qué segundos va el nombre del lugar */ tomas: Toma[] = TOMAS; hito: { sube: number; fin: number; nombre: [number, number, number, number] } = { sube: HITO.sube, fin: HITO.fin, nombre: [1.7, 2.5, 4.1, 4.9] };
  t = 0; cam = new T.PerspectiveCamera(45, 16 / 9, 0.25, 900); protected cat: Catedral3D | null; protected x: number; protected z: number; protected y: number; protected hizo = new Set<string>(); /** lo que suena, para quien tenga el sonido */ suena: ((q: 'trueno' | 'rayo' | 'portal' | 'paso' | 'prende' | 'aguja', f: number) => void) | null = null; private portal: any; private giro = Math.PI / 4;
  protected constructor(public M: Mundo3D, cat: Catedral3D | null, j: Juego) { this.cat = cat; this.x = j.heroe.x; this.z = j.heroe.y; this.y = M.altura(this.x, this.z); if (!cat) return; M.escena.add(cat.o); cat.prende(M.poder.nubes); for (let i = 0; i < 90; i++) { cat.paso(0.1, M.poder.nubes); M.poder.nubes.mueve(0.1, 1.2, 0.6); } this.portal = M.portales.L.filter((p) => !p.obj).sort((a, b) => Math.hypot(a.x - this.x, a.z - this.z) - Math.hypot(b.x - this.x, b.z - this.z))[0] ?? null; for (const p of M.portales.L) if (!p.obj) p.manda = 0.02; const th = j.monstruos.find((m) => (m as any).invocaId === 'thor'); if (th) { const v = this.en(-0.5, -2.9, 0); th.x = v.x; th.y = v.z; th.dir = 's' as any; th.acc = 'quieto'; } this.despeja(); }
  protected quitados: number[] = [];
  /** Los árboles que se cruzan delante de la catedral se corren mientras dura la toma: a los lados la enmarcan, en medio la tapaban. Solo los lejanos, los que nadie ve al terminar la subida. */
  private despeja() {
    const M = this.M, g = this.cat!, ang = (p: { x: number; z: number }, c: T.Vector3) => Math.atan2(p.x - c.x, p.z - c.z), dif = (a: number, b: number) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }; const lista: any[] = [];
    for (const q of TOMAS) { this.t = q.t; const c = this.encuadra(0, 0, 640, 360).position.clone(), m = ang(g.punto(0, 0, 24), c); let a0 = 0, a1 = 0; for (const x of [-17, 17]) for (const z of [0, 58]) { const d = dif(ang(g.punto(x, 0, z), c), m); a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
      for (const s of M.arboles) { if (s.n === undefined || this.quitados.includes(s.n)) continue; const l = Math.hypot(s.x - c.x, s.z - c.z), d = dif(ang(s, c), m), r = (s.m.alto * s.talla * 0.36) / Math.max(1, l), h = Math.hypot(s.x - this.x, s.z - this.z); if (d + r < a0 || d - r > a1) continue; if (h < 27) { lista.push([q.t, Math.round(h), Math.round(s.x), Math.round(s.z)]); continue; } this.quitados.push(s.n); } }
    this.t = 0; for (const n of this.quitados) M.pz.pon(n, 3, 1); (globalThis as any).__despeja = { quitados: this.quitados.length, cerca: lista };
  }
  static async arma(M: Mundo3D, j: Juego, raiz: string): Promise<Entrada3D> { const h = j.heroe, x = h.x, z = h.y, y = M.altura(x, z), T0 = 262, S = 58; const cat = await Catedral3D.trae(raiz + 'catedral.bin', x - 0.7071 * T0 + 0.7071 * S, y + 13, z - 0.7071 * T0 - 0.7071 * S); h.dir = 's' as any; return new Entrada3D(M, cat, j); }
  get acabo() { return this.t >= this.hito.fin; }
  protected una(q: string, t: number, f: () => void) { if (this.t >= t && !this.hizo.has(q)) { this.hizo.add(q); f(); } }
  /** De "hacia el fondo, a la derecha, arriba" al mundo. */
  protected en(f: number, d: number, a: number, o = new T.Vector3()) { return o.set(this.x - 0.7071 * f + 0.7071 * d, this.y + a, this.z - 0.7071 * f - 0.7071 * d); }
  paso(dt: number, j: Juego) {
    this.t += dt; const M = this.M, t = this.t, P = M.poder, cat = this.cat!; j.heroe.x = this.x; j.heroe.y = this.z; j.heroe.dir = 's' as any; j.heroe.acc = 'quieto'; cat.paso(dt, P.nubes);
    const H = M.heroe; if (H) { H.actua = t < HITO.sale + 5 ? { clip: 'entrada', t: t - HITO.sale, giro: this.giro } : null; H.visible = t >= HITO.sale - 0.05; const k = t < HITO.prende ? 0 : ss(HITO.prende, HITO.prende + 0.3, t); H.c.m.uniforms.uPrende.value = k; M.varaLuz = Math.max(/^(cazadora|templario)$/.test(j.heroe.d.clase) ? 0.55 * ss(HITO.sale, HITO.sale + 0.7, t) : 0 /* (ella ya trae la brasa en el cuerno de la cadera, y a él la lámpara de la vigilia no se le apaga nunca) */, k * (1 + 0.7 * Math.exp(-(t - HITO.prende) * 4))); }
    if (this.portal) this.portal.manda = t < HITO.portal ? 0.02 : Math.max(0.02, 1 - (1 - Math.min(1, (t - HITO.portal) / 0.7)) ** 3 * Math.cos(Math.min(1, (t - HITO.portal) / 0.7) * 7));
    this.una('lejos', 0.9, () => { M.relampago(0.45); this.suena?.('trueno', 0.5); });
    this.una('rayo', HITO.rayo, () => { const a = cat.punto(0, 70, 46), b: [number, number, number] = [a.x, a.y, a.z]; for (const [k, an] of [[1, 4.2], [0.6, 2.2]] as const) P.rayos.echa({ a: [a.x + 26 * k, a.y + 150, a.z - 18], b, dur: 0.55 * k, c: [5, 7, 15], ancho: an * 15, q: 0.1, ramas: 7, hz: 13 }); M.relampago(1); M.rayoDe(-0.62, 0.5, -0.6); cat.golpe(); for (let i = 0; i < 9; i++) { const q = cat.punto((Math.random() - 0.5) * 9, 44 + Math.random() * 14, 46 + (Math.random() - 0.5) * 9); P.nubes.echa({ x: q.x, y: q.y, z: q.z, r: 8 + Math.random() * 7, dur: 1.5 + Math.random() * 0.9, t: -Math.random() * 0.25, cl: NUBE.fuego, k: 1.1, crece: 0.7, vy: 5 }); } for (let i = 0; i < 130; i++) { const q = cat.punto(0, 50, 46), a2 = Math.random() * 6.283, v = 10 + Math.random() * 26; M.motas.echa({ x: q.x, y: q.y + Math.random() * 8, z: q.z, vx: Math.cos(a2) * v, vy: 10 + Math.random() * 30, vz: Math.sin(a2) * v, dur: 1.2 + Math.random() * 2, r: 7, g: 2.6, b: 0.6, ta: 0.32 + Math.random() * 0.3, gr: 16, roce: 0.5, rebota: 0 }); } this.suena?.('rayo', 1); });
    this.una('aguja', HITO.rayo + 2.5, () => { for (let i = 0; i < 6; i++) { const q = cat.punto(8 + i * 3, 38, 46 + (Math.random() - 0.5) * 8); P.nubes.echa({ x: q.x, y: q.y, z: q.z, r: 9 + Math.random() * 6, dur: 2, t: -i * 0.05, cl: NUBE.fuego, k: 1, crece: 0.8, vy: 6 }); } this.suena?.('aguja', 1); });
    this.una('portal', HITO.portal, () => { const p = this.portal; if (p) { M.luz(p.x + 0.8, p.y + 2.6, p.z + 0.8, 17, [p.c[0] * 11 + 0.5, p.c[1] * 11 + 0.5, p.c[2] * 11 + 0.5], 1.1, 14); P.onda(p.x, p.y + 2.5, p.z, 7, 4, 0.5); P.soplo(p.x, p.z, 6, 0.8); M.cuervos.espantaTodos(p.x, p.z, 18, 2.2); M.cuervos.bandada(p.x - 5, p.z - 1, 7, 2.3); /* (salen de atrás del arco y cruzan el cielo encendido) */ P.chispas(p.x + 0.3, p.y + 2.4, p.z + 0.3, 46, 5, [p.c[0] * 8 + 1, p.c[1] * 8 + 0.6, p.c[2] * 8 + 0.3], { dx: 2, dz: 2, dur: 1.4 }); } this.suena?.('portal', 1); });
    for (const [i, q] of [0.35, 1, 1.65, 2.35].entries()) this.una('paso' + i, HITO.sale + q, () => { this.suena?.('paso', 1); const f = 4.1 - (i + 0.6) * 1.05, v = this.en(f, i % 2 ? 0.2 : -0.2, 0.06); P.chispas(v.x, M.altura(v.x, v.z) + 0.05, v.z, 5, 1.8, [0.16, 0.2, 0.24], { dur: 0.35, ta: 0.022 }); });
    this.una('prende', HITO.prende, () => { const a = H?.luces[0], v = a ? H!.c.hueso(a.h) : this.en(0, 0.5, 4), x = this.x + 0.5, z = this.z + 0.2; M.luz(v.x, v.y + 0.3, v.z, 24, [8, 6.2, 4.2], 0.8, 20); P.onda(x, this.y + 0.3, z, 10, 6, 0.6); P.soplo(x, z, 8, 0.8); P.chispas(v.x, v.y, v.z, 70, 4.4, [7, 4.6, 1.8], { dur: 1.3, gr: 5 }); P.chispas(x, this.y + 0.1, z, 26, 5, [5, 3, 1.2], { dur: 0.7 }); this.suena?.('prende', 1); });
    this.una('lejos2', HITO.sube + 0.9, () => { M.relampago(0.8); this.suena?.('trueno', 0.8); });
    M.vistaCine = this.t < HITO.fin;
  }
  /** Dónde está la cámara ahora. `cx`, `cy`: el centro de la vista del juego (sus puntos), a donde llega. */
  encuadra(cx: number, cy: number, w: number, h: number): T.PerspectiveCamera {
    const c = this.cam, t = this.t, TOMAS = this.tomas, HITO = this.hito; let i = 0; while (i + 1 < TOMAS.length && t >= TOMAS[i + 1].t) i++; const A = TOMAS[i], B = TOMAS[Math.min(TOMAS.length - 1, i + 1)], k = A === B ? 1 : ss(A.t, B.t, t), q = (n: keyof Toma) => mz(A[n], B[n], k); const tem = 1 - ss(HITO.sube, HITO.sube + 1.4, t), v = (f: number, s: number) => Math.sin(t * f + s) * tem;
    let Q = this.en(q('f'), q('d') + v(0.7, 1) * 0.05, q('a') + v(0.9, 2) * 0.03), az = q('az') + v(0.5, 0) * 0.25, el = q('el') + v(0.63, 4) * 0.12, fov = q('fov'), D = q('D'), baja = q('baja'); const S = s5(HITO.sube, HITO.fin, t);
    if (S > 0) { // sube: el lente se cierra mientras se aleja, y ella no cambia de tamaño
      const a = cx / 16, b = cy / 8, F = new T.Vector3((a + b) / 2, 0, (b - a) / 2), ppc0 = h / 2 / Math.tan((fov * Math.PI) / 360) / D, ppc = Math.exp(mz(Math.log(ppc0), Math.log(PPC), s5(0, 0.92, S))), f1 = Math.exp(mz(Math.log(fov), Math.log(0.55), ss(0.26, 1, S))); el = mz(el, 30, ss(0, 0.62, S)); az = mz(az, 0, S); baja *= 1 - ss(0, 0.55, S); /* (el centro de la vista del juego está en el plano 0: se llega por la misma línea) */ const e = (F.x + F.z) * 0.5; void e; Q = Q.lerp(F, ss(0, 1, S)); fov = f1; D = h / 2 / (ppc * Math.tan((fov * Math.PI) / 360)); }
    const ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180, dir = new T.Vector3(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)); if (S >= 1) dir.copy(A_CAMARA); c.fov = fov; c.aspect = w / h; c.near = Math.max(0.3, D - 170); c.far = D + 170 + 640 * (1 - ss(0, 0.6, S)); c.position.copy(Q).addScaledVector(dir, D); { const g = this.M.t.altura(c.position.x, c.position.z) + 0.55; if (S < 0.3 && c.position.y < g) c.position.y = g; } c.up.set(0, 1, 0); c.lookAt(Q); c.updateProjectionMatrix(); c.projectionMatrix.elements[9] = 2 * baja; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true); this.S = S; this.M.lejania = 1 - ss(0.16, 0.62, S); this.M.aireCine = mz(0.5, 1, S); this.fuego(this.M.fuegoCielo); return c;
  }
  S = 0;
  /** Cuánto tapa el negro (0 a 1) y el letrero del lugar. */
  get negro() { return 1 - ss(0.15, 1.5, this.t); }
  get letrero() { return ss(1.1, 2, this.t) * (1 - ss(3.6, 4.3, this.t)); }
  /** Hacia dónde está el incendio, para el cielo. */
  fuego(o: T.Vector4) { const p = this.cat!.punto(0, 40, 20); o.set(p.x - this.cam.position.x, 0, p.z - this.cam.position.z, 1 * (1 - this.S)); return o; }
  tira() { const M = this.M; for (const n of this.quitados) M.pz.pon(n, 3, 0); this.quitados.length = 0; if (this.cat) { M.escena.remove(this.cat.o); this.cat.tira(M.poder.nubes); } for (const p of M.portales.L) p.manda = undefined; M.vistaCine = false; M.varaLuz = 1; const H = M.heroe; if (H) { H.actua = null; H.visible = true; H.c.m.uniforms.uPrende.value = 1; } void METRO; }
}
