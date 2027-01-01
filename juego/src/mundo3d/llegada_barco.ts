// La llegada a Yhuantl, sin un solo corte: la proa del barco de Oyá que parte el río antes de que salga el sol, el farol del palo que aparece en la niebla, ella en el timón, el pueblo entero que se abre con un golpe del tambor
// (lo que se oía lejos, desde el final del acto 2, era el río), y la vista que baja hasta el héroe y Thor en la cubierta: desde ahí ya se juega. Es el mismo Muelle que se juega, con su barco de verdad corrido río abajo: todo
// lo que va arriba se corre con él. Se ve una vez por héroe (`llegoYhuantl3d`, llegada.ts). Al terminar, ella suelta el timón y se va por el muelle hasta su sitio, a la vista de todos.
import * as T from 'three';
import type { Ent, Juego, Npc } from '../juego/mundo';
import { buscarCamino } from '../mundo/zona';
import { MUSICA_ACTO } from '../mundo/actos';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import { Entrada3D, mz, s5, ss } from './entrada3d';
import { Fogata3D } from './fogata3d';
import { A_CAMARA, PPC } from './medidas';
import { calidad, type Pintor } from './luz';
import { NUBE } from './volumen';
import { nace } from './gente3d';
import { altoTira, cel, NIVEL, pant, S2, tablaEn } from './muelle_forma';
import { mecido, PULSO, VAIVEN } from './muelle_obras';
import type { FarolP } from './muelle_lugares';
import type { AguaViva } from './agua3d';

type V3 = [number, number, number];
const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), ef = (id: string, o: any) => { try { Sonido.efecto(id as any, o); } catch { /* sin sonido */ } };
/** Cuánto río le falta al empezar (celdas), en qué segundo toca el muelle, y desde qué punto del latido arranca: así un golpe largo cae justo cuando se abre el pueblo. */
const LEJOS = 37, TOCA = 10.1, FASE = 2.35;
/** Dónde está el barco en cada momento: viene con la vela recogida y se va quedando sin envión. */
const va = (t: number) => -LEJOS * (1 - Math.min(1, t / TOCA)) ** 1.62;
/** Los encuadres: segundo, de dónde mira (a, b, alto), a qué, y el lente. Contado como si el barco ya estuviera amarrado: la cámara navega con él. */
const VISTAS: [number, V3, V3, number][] = [
  [0, [-66.8, 13.9, 1.3], [-57.4, 6.5, 1.55], 47], [1.6, [-65.2, 13, 1.7], [-57, 6.1, 2.2], 46], [2.9, [-68.6, 12.4, 7.2], [-61.6, 4.6, 8.9], 42], [4.5, [-75.6, 10.2, 7.9], [-79.5, 3.3, 7.45], 38], [5.9, [-79.4, 9.8, 8.3], [-79.4, 3.2, 7.6], 37],
  [6.95, [-90.5, -1, 13.2], [-52, -4, 6.4], 46], [8.6, [-75, -3.4, 16], [-16, -6, 3], 48], [9.9, [-71, -3, 17.5], [-12, -6, 2], 47], [13.3, [-74, 12, 24], [-60, 2, 3], 42],
];
/** Dónde va ella mientras navegan, y las cosas que dice (las tenía: datos/npcs.ts, su relato). */
const TIMON: [number, number] = [-79.5, 3.1], DICE: { a: number; b: number; t: [string, string] }[] = [
  { a: 4.7, b: 7.3, t: ['La selva era sagrada antes de ser selva.', 'The jungle was sacred before it was a jungle.'] },
  { a: 8, b: 12, t: ['Bajo las raíces hay escalones. Bajo los escalones hay una madre que no deja de parir.', 'Beneath the roots there are steps. Beneath the steps there is a mother who never stops giving birth.'] },
];
const C = (r: number, g: number, b: number) => new T.Color(r, g, b), HOR0 = C(0.115, 0.13, 0.185), HOR1 = C(0.4, 0.235, 0.155), CEN0 = C(0.022, 0.042, 0.085), CEN1 = C(0.1, 0.155, 0.23), SOL0 = C(1.05, 0.72, 0.62), SOL1 = C(2.7, 1.55, 0.86), BAJO = new T.Vector3(0.66, 0.135, -0.5).normalize();

export class LlegadaBarco extends Entrada3D {
  /** lo que se lee de ella (llegada.ts) */ frases = DICE;
  private quien: { e: Ent; x: number; y: number }[] = []; private oya: Npc | null; private g3: any; private F: [FarolP, number, number][]; private tablas: Mundo3D['tablas']; private agua: AguaViva | null; private vio = { dia: undefined as any, den: 0, alto: 0, luna: 0, abre: undefined as any, sol: C(0, 0, 0), exp: 1, vin: 0.55, de: new T.Vector3() }; private tS = 0; private hondo = 0; private luces: Luces; private an = 0; private fin = false; private beat = -1;
  constructor(M: Mundo3D, j: Juego) {
    super(M, null, j); this.hito = { sube: 9.5, fin: 13.3, nombre: [8.2, 9, 11.2, 12] }; const m3 = G.__muelle3; this.agua = m3.agua ?? null; this.F = (m3.F as FarolP[]).filter((q) => q.que === 'barco').map((q) => [q, q.x, q.z]);
    const th = j.monstruos.find((m) => (m as any).invocaId === 'thor'); if (th) { const [x, y] = cel(-60.6, 3.9); th.x = x; th.y = y; th.acc = 'quieto'; } this.oya = j.npcs.find((n) => n.npc === 'oya') ?? null; if (this.oya) { this.g3 = (this.oya as any).g3; (this.oya as any).g3 = undefined; const [x, y] = cel(...TIMON); this.oya.x = x; this.oya.y = y; }
    const suyos = [j.heroe as Ent, th as Ent | undefined, this.oya as Ent | null, ...(((j as any).vecinos3d ?? []) as Ent[]).filter((n) => { const [a, b] = pant(n.x, n.y); return tablaEn(a, b)?.q.que === 'barco'; })]; for (const e of suyos) if (e) this.quien.push({ e, x: e.x, y: e.y });
    const A = M.ambiente; this.vio = { dia: A.dia, den: A.niebla.den, alto: A.niebla.alto, luna: A.niebla.luna, abre: A.niebla.abre, sol: A.lunaC.clone(), exp: A.exp, vin: A.vin, de: A.lunaD.clone() }; A.niebla.abre = undefined;
    const T0 = (this.tablas = M.tablas); M.tablas = (x, z) => { const v = VAIVEN.barco.va; if (v < -0.01) { const [a, b] = pant(x, z), q = tablaEn(a - v, b); if (q && q.q.que === 'barco') return altoTira(q.q, q.e, NIVEL.alto) + mecido(q.q, a - v, b); } return T0 ? T0(x, z) : -99; };
    this.luces = new Luces(M, (m3.F as FarolP[]).filter((q) => q.e && q.que !== 'barco')); M.tiempo = Math.ceil(M.tiempo / PULSO.vuelta) * PULSO.vuelta + FASE; this.pon(0, 0);
  }
  /** El barco, los que van arriba y sus faroles, en su lugar del río. */
  private pon(t: number, dt: number) {
    const v = va(t), B = VAIVEN.barco, am = ss(TOCA - 0.1, TOCA + 0.42, t); B.va = v; B.gy += (-0.16 * this.hondo - B.gy) * Math.min(1, dt * 7); B.gr += (0.02 * Math.sin(t * 1.15) * (1 - ss(6, 11, t)) + 0.012 * this.hondo - B.gr) * Math.min(1, dt * 5); if (B.amarra !== am) { B.amarra = am; G.__muelle3.fl.pone(G.__muelle3.y); }
    for (const q of this.quien) { q.e.x = q.x + v * S2; q.e.y = q.y - v * S2; (q.e as any).camino = null; } for (const [q, x, z] of this.F) { q.x = x + v * S2; q.z = z - v * S2; }
  }
  override paso(dt: number, j: Juego) {
    const t = (this.t += dt), M = this.M, P = M.poder, salta = dt === 0 || t - this.tS > 0.6 || t < this.tS; this.tS = t; const suena = !salta && !(M as any).mudo, v = Math.max(0, (va(t) - va(t - 0.02)) / 0.02), bo = (a: number, b: number): [number, number] => cel(a + va(t), b), O = this.agua;
    // ------------------------------------------------------------------ el latido: lejos al principio, y cuando se abre la niebla ya es el pueblo entero el que late
    { const fa = M.tiempo % PULSO.vuelta; let k = 0; PULSO.t.forEach((w, i) => { const e = fa - w; if (e >= 0) k = Math.max(k, (PULSO.larga[i] ? 1 : 0.5) * Math.exp(-e * 3.4)); if (e >= 0 && e < 0.2 && this.beat !== i) { this.beat = i; const l = PULSO.larga[i], c = ss(0, 8, t); if (suena) { ef('jefe_tambor', { vol: mz(0.14, 0.62, c) * (l ? 1 : 0.62), tono: (l ? 0.72 : 1.7) * mz(0.82, 1, c), dist: mz(26, 9, c) }); if (!l && c > 0.5) ef('madera', { vol: 0.24 * c, tono: 1.3, dist: 12 }); } if (O) for (let n = 0; n < (calidad.movil ? 5 : 9); n++) { const [x, z] = bo(-54 + R() * 3, 4 + (n - 4) * 2.3); O.anillo(x, z, l ? 1.1 : 0.5); } } }); this.hondo = k * ss(0.5, 4, t); }
    this.pon(t, dt);
    // ------------------------------------------------------------------ la proa: dos lenguas de espuma que se abren, el agua que salta del tajamar y la estela
    if (O && v > 0.3) {
      const f = Math.min(1, v / 5), on = O.ondas; for (const s of [1, -1]) for (const [a, b, r, k] of [[-57.2, 0.6, 0.8, 0.46], [-59.2, 3.5, 1.1, 0.34], [-62.5, 4.9, 1.2, 0.18]] as const) { const [x, z] = bo(a, 4 + s * b), [x1, z1] = bo(a - v * dt, 4 + s * b); on.cuerpo(x1, z1, x, z, r, k * f); }
      if ((this.an -= dt) <= 0) { this.an = calidad.movil ? 0.08 : 0.04; for (const s of [1, -1, 1]) { const q = R() ** 1.4, [x, z] = bo(-57.4 - q * 6, 4 + s * (1 + 4.3 * Math.sqrt(q) + R() * 0.5)); on.tinta(x, z, 0.45 + R() * 0.6, -1 * f); } { const [x, z] = bo(-84.5, 4 + rnd(-2.6, 2.6)); on.tinta(x, z, 0.9, -0.45 * f); } }
      const n = dt * (calidad.movil ? 110 : 300) * f; for (let i = Math.floor(n + R()); i > 0; i--) { const s = R() < 0.72 ? 1 : -1, q = R() ** 1.7, [x, z] = bo(-57.2 - q * 4.6, 4 + s * (0.5 + 3.9 * Math.sqrt(q))), [ux, uz] = [S2 * (0.3 + 1.1 * s), S2 * (-0.3 + 1.1 * s)], e = rnd(0.6, 2.2); M.motas.echa({ x, y: 0.5, z, vx: ux * e + S2 * v * 0.55, vy: rnd(1.4, 5) * (1 - q * 0.55), vz: uz * e - S2 * v * 0.55, dur: rnd(0.35, 0.8), r: 0.5, g: 0.55, b: 0.6, ta: rnd(0.012, 0.032), gr: 11, roce: 0.4, rebota: 0, cl: 1 }); } /* (cl 1: agua. Las otras se ponen rojas al apagarse, que son brasas) */
      for (let i = Math.floor(dt * (calidad.movil ? 20 : 46) * f + R()); i > 0; i--) { const s = R() < 0.7 ? 1 : -1, q = R() ** 2, [x, z] = bo(-57.1 - q * 3.4, 4 + s * (0.25 + 3 * Math.sqrt(q))); P.nubes.echa({ x, y: 0.5 + R() * 0.3, z, r: rnd(0.16, 0.36), dur: rnd(0.35, 0.7), cl: NUBE.vapor, k: 0.85, crece: 1.1, vx: S2 * (v * 0.5 + s * 0.9), vy: rnd(0.7, 1.9) * (1 - q), vz: -S2 * (v * 0.5 - s * 0.9) }); } /* (el bigote: la espuma que levanta el tajamar) */
    }
    // ------------------------------------------------------------------ quién hace qué
    const H = M.heroe; if (H) { const du = (H.c.md.clips.get('quieto') as any)?.dur ?? 4; H.actua = t < this.hito.fin - 0.1 ? { clip: 'quieto', t: t % du, giro: Math.PI * 0.75 } : null; } j.heroe.dir = 'e' as any; j.heroe.acc = 'quieto'; M.varaLuz = 0.7;
    { const a = this.oya && M.actores.get(this.oya as Ent); if (a) { const habla = this.frases.some((q) => t > q.a + 0.1 && t < q.b - 0.5), q = habla ? 'hablar_2' : 'quieto', c = a.c.md.clips.get(q) ?? a.c.md.clips.get('quieto')!; a.actua = { clip: c.n ?? q, t: (t - (habla ? 4.7 : 0)) % c.dur, giro: Math.PI * 0.75 - (habla ? 0.25 : 0.05) }; } }
    { const th = this.quien[1]?.e, a = th && M.actores.get(th); if (a && th !== (this.oya as Ent)) { th!.dir = 'e' as any; th!.acc = 'quieto'; } }
    // ------------------------------------------------------------------ lo que suena
    if (!(M as any).mudo) this.una('calla', 0, () => { Sonido.musica(null as any); ef('rio', { vol: 0.5, tono: 0.8 }); }); for (const [q, w, id, o] of [['r1', 0.5, 'rio', { vol: 0.55, tono: 0.9 }], ['c1', 1.1, 'chapoteo', { vol: 0.4, tono: 0.6 }], ['m1', 2.1, 'madera', { vol: 0.34, tono: 0.5 }], ['r2', 2.8, 'rio', { vol: 0.42, tono: 0.7 }], ['m2', 3.7, 'madera', { vol: 0.24, tono: 0.7 }], ['r3', 5.6, 'rio', { vol: 0.34, tono: 0.85 }], ['m3', 6.5, 'madera', { vol: 0.3, tono: 0.45 }], ['r4', 8.3, 'rio', { vol: 0.34, tono: 0.7 }], ['so', TOCA - 0.35, 'cambio_arma', { vol: 0.3, tono: 0.6 }], ['to', TOCA, 'madera', { vol: 0.7, tono: 0.42 }], ['pl', TOCA + 0.42, 'madera', { vol: 0.85, tono: 0.34 }]] as [string, number, string, any][]) this.una(q, w, () => { if (suena) ef(id, o); }); /* (el que la salta no oye todo junto lo que no vio) */ this.una('musica', 7.5, () => { if (!(M as any).mudo) Sonido.musica(MUSICA_ACTO(3, 'pueblo') as any); });
    this.una('toca', TOCA, () => { if (salta) return; for (let i = 0; i < 16; i++) { const [x, z] = bo(rnd(-58, -54), rnd(0, 9)); O?.anillo(x, z, 0.9); } const [x, z] = bo(-54, 4); for (let i = 0; i < 24; i++) M.motas.echa({ x: x + rnd(-1, 1), y: 0.6, z: z + rnd(-2, 2), vx: rnd(-1.5, 1.5), vy: rnd(1.5, 4.5), vz: rnd(-1.5, 1.5), dur: 0.8, r: 0.6, g: 0.6, b: 0.6, ta: 0.03, gr: 11, roce: 0.4, rebota: 0, cl: 1 }); });
    this.luces.paso(t, this.hondo, 1 - this.S); M.vistaCine = t < this.hito.fin;
  }
  /** El amanecer de la toma, que al final es el del juego: empieza azul y se va encendiendo, y la niebla respira con cada golpe. */
  private aire(t: number, S: number) {
    const A = this.M.ambiente, V = this.vio, k = ss(1, 8.2, t), ab = ss(6.4, 8.3, t) * (1 - 0.4 * ss(10, 12.4, t)), f = ss(0.3, 0.96, S), q = (a: number, b: number) => mz(a, b, f); A.lunaC.copy(SOL0).lerp(SOL1, k).lerp(V.sol, f); A.lunaD.copy(BAJO).lerp(V.de, f).normalize(); /* (el sol sale sobre la selva, detrás del pueblo, y sube mientras baja la vista) */ A.exp = q(mz(1.3, 1.34, k), V.exp); A.vin = q(0.26, V.vin);
    A.niebla.den = q(mz(0.042, 0.0065, ab) * (1 - 0.35 * this.hondo * ss(5, 7.5, t)), V.den); A.niebla.alto = q(mz(3.6, 2.2, ab), V.alto); A.niebla.luna = q(mz(0.07, 0.05, k), V.luna);
    alba(A, V.dia, S, k);
  }
  /** La cámara: una sola curva por los encuadres, que navega con el barco, y al final la misma grúa de las otras llegadas. */
  override encuadra(cx: number, cy: number, w: number, h: number): T.PerspectiveCamera {
    if (Math.abs(cx - (this.x - this.z) * 16) > LEJOS * 11) cx += LEJOS * S2 * 32; /* (el centro de la vista del juego se calculó con él río abajo, al calentar el mundo: se lo trae a donde va a quedar) */
    const c = this.cam, t = this.t, V = VISTAS, L = this.hito; let i = 0; while (i + 2 < V.length && t >= V[i + 1][0]) i++; const A = V[i], B = V[i + 1], dt = B[0] - A[0], u = Math.min(1, (t - A[0]) / dt), ve = (k: number, f: (q: (typeof V)[number]) => number) => { const a = V[Math.max(0, k - 1)], b = V[Math.min(V.length - 1, k + 1)]; return k === 0 ? 0 : (f(b) - f(a)) / (b[0] - a[0]); }, he = (f: (q: (typeof V)[number]) => number) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * f(A) + (u3 - 2 * u2 + u) * dt * ve(i, f) + (-2 * u3 + 3 * u2) * f(B) + (u3 - u2) * dt * ve(i + 1, f); };
    const S = s5(L.sube, L.fin, t), tem = 1 - ss(0, 0.5, S), ma = va(t), pu = (k: 1 | 2): T.Vector3 => { const [x, z] = cel(he((q) => q[k][0]) + ma, he((q) => q[k][1])); return new T.Vector3(x, he((q) => q[k][2]), z); }, O = pu(1), Q = pu(2); let fov = he((q) => q[3]); O.y += (Math.sin(t * 0.9) * 0.05 - 0.1 * this.hondo) * tem; Q.y += Math.sin(t * 0.7 + 1) * 0.04 * tem; if (O.y < 1.05) O.y = 1.05;
    { /* en lo más angosto (un teléfono de pie, un iPad) el lente se abre para que entre lo mismo a lo ancho */ const as = w / h; if (as < 1.6) fov = Math.min(74, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (1.6 / as) ** 0.7) * 180) / Math.PI); }
    const d = O.clone().sub(Q); let D = d.length(), az = (Math.atan2(d.x, d.z) * 180) / Math.PI - 45, el = (Math.asin(d.y / D) * 180) / Math.PI; while (az < -180) az += 360; while (az > 180) az -= 360;
    if (S > 0) { const a = cx / 16, b = cy / 8, F = new T.Vector3((a + b) / 2, 0, (b - a) / 2), p0 = h / 2 / Math.tan((fov * Math.PI) / 360) / D, ppc = Math.exp(mz(Math.log(p0), Math.log(PPC), s5(0, 0.94, S))), f1 = Math.exp(mz(Math.log(fov), Math.log(0.55), ss(0.24, 1, S))); el = mz(el, 30, ss(0, 0.66, S)); az = mz(az, 0, ss(0, 0.94, S)); Q.lerp(F, ss(0, 1, S)); fov = f1; D = h / 2 / (ppc * Math.tan((fov * Math.PI) / 360)); }
    const ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180, di = new T.Vector3(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)); if (S >= 1) di.copy(A_CAMARA); c.fov = fov; c.aspect = w / h; c.near = Math.max(0.3, D - 170); c.far = D + 170 + 640 * (1 - ss(0, 0.6, S)); c.position.copy(Q).addScaledVector(di, D); c.up.set(0, 1, 0); c.lookAt(Q); c.updateProjectionMatrix(); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true);
    this.S = S; this.M.lejania = (1 - ss(0.16, 0.62, S)) * (1 - 0.22 * ss(7, 8.4, t)); /* (el aire se abre un punto para que se lea el pueblo entero) */ this.M.aireCine = mz(0.8, 1, S); this.M.fuegoCielo.set(-1, 0, 1, 0); this.aire(t, S); return c;
  }
  override tira() {
    if (this.fin) return; this.fin = true; const M = this.M, A = M.ambiente, V = this.vio, B = VAIVEN.barco; B.va = B.gy = B.gr = 0; B.amarra = 1; for (const q of this.quien) { q.e.x = q.x; q.e.y = q.y; } for (const [q, x, z] of this.F) { q.x = x; q.z = z; } M.tablas = this.tablas; G.__muelle3?.fl.pone(G.__muelle3.y);
    A.dia = V.dia; A.niebla.den = V.den; A.niebla.alto = V.alto; A.niebla.luna = V.luna; A.niebla.abre = V.abre; A.lunaC.copy(V.sol); A.lunaD.copy(V.de); A.exp = V.exp; A.vin = V.vin; this.luces.tira(); M.lejania = 0; M.aireCine = 1; super.tira();
    if (this.oya) { const a = M.actores.get(this.oya as Ent); if (a) a.actua = null; seVa(this.oya, this.g3); }
  }
}

/** El cielo del alba mientras la cámara está baja (`k`, de la hora azul a la del sol). Arriba, cuando ya no se ve, se apaga hacia el que refleja el agua del juego y se suelta: el cambio no se nota. */
function alba(A: any, antes: any, S: number, k: number) {
  if (S > 0.97) { A.dia = antes; return; } const D = (A.dia ??= { horizonte: C(0, 0, 0), cenit: C(0, 0, 0) }) as { horizonte: T.Color; cenit: T.Color }, g = ss(0.5, 0.94, S), N = A.niebla.c as T.Color; for (const [c, a, b] of [[D.horizonte, HOR0, HOR1], [D.cenit, CEN0, CEN1]] as const) { c.copy(a).lerp(b, k); c.setRGB(mz(c.r, N.r * 0.34, g), mz(c.g, N.g * 0.34, g), mz(c.b, N.b * 0.34, g)); }
}
/** Las demás veces que se abre la partida en el Muelle: la misma vuelta corta de los otros pueblos, de espaldas al tambor que late, con el cielo del alba. */
export class Alba3D extends Fogata3D {
  private antes: any; constructor(M: Mundo3D, j: Juego, fuego: [number, number]) { super(M, j, fuego); this.antes = M.ambiente.dia; }
  override encuadra(cx: number, cy: number, w: number, h: number): T.PerspectiveCamera { const c = super.encuadra(cx, cy, w, h); alba(this.M.ambiente, this.antes, this.S, 0.85); return c; }
  override fuego(o: T.Vector4) { o.set(-1, 0, 1, 0); return o; }
  override tira() { this.M.ambiente.dia = this.antes; super.tira(); }
}

// ------------------------------------------------------------------ ella baja del barco y se va a lo suyo: por donde se pisa, al paso suyo, y si le hablan se queda a contestar
function seVa(n: Npc, suyo: any) {
  const P = suyo?.P as { x: number; y: number } | undefined; if (!P) { (n as any).g3 = suyo; return; } let L: [number, number][] | null = null, i = 0, pide = 0.7, antes = G.__quietos3 as ((...q: any[]) => boolean) | undefined; const g = nace({ ...(suyo.P as any), mira: [1, -1], hace: undefined }); g.giro = Math.PI * 0.75; (n as any).g3 = g;
  const acaba = () => { if (G.__quietos3 === anda) G.__quietos3 = antes; (n as any).g3 = suyo; suyo.giro = g.giro; suyo.espera = 0; }, zona = (G.__juego?.() ?? G.__banco?.j)?.zona;
  const anda = (j: Juego, q: Npc, e: any, dt: number, d: number): boolean => {
    if (q !== n) return antes?.(j, q, e, dt, d) ?? false; if (j.zona !== zona) { acaba(); return false; } if (j.heroe.hablar === n || (n as any).hablando) return false; g.ve = d < 8 ? (j.heroe as Ent) : null; if ((pide -= dt) > 0) { g.modo = 'suyo'; return true; }
    if (!L) { L = (buscarCamino(j.zona, n.x, n.y, P.x, P.y, 20000) ?? []).map((c) => [c[0] + 0.5, c[1] + 0.5] as [number, number]); L.push([P.x, P.y]); i = 0; }
    let l = 3.15 * dt; g.modo = 'anda'; while (l > 0 && i < L.length) { const ex = L[i][0] - n.x, ey = L[i][1] - n.y, w = Math.hypot(ex, ey); if (w < 0.05) { i++; continue; } const m = Math.min(l, w); n.x += (ex / w) * m; n.y += (ey / w) * m; l -= m; { const gi = Math.atan2(ex, ey); let df = gi - g.giro; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI; g.giro += df * Math.min(1, dt * 7); } if (m >= w - 1e-6) i++; } if (i >= L.length) { n.x = P.x; n.y = P.y; acaba(); } return true;
  }; G.__quietos3 = anda;
}

// ------------------------------------------------------------------ las luces del pueblo de lejos: los faroles solo se prenden cerca del héroe. Acá van todos de un solo dibujo, con el halo que les hace la niebla, y bajan con cada latido
const V_LUZ = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uT, uK, uH; in vec3 position; in vec4 sitio; out vec2 vQ; out float vF; void main() { vec4 v = viewMatrix * vec4(sitio.xyz, 1.); float d = -v.z; v.z += min(1.4, d * .2); vec4 c = projectionMatrix * v; float r = max(1.3, d * .026) * (1. + .07 * sin(uT * 7. + sitio.w * 40.)); c.xy += position.xy * r * vec2(projectionMatrix[0][0], projectionMatrix[1][1]); vF = uK * (1. - uH * .5) * smoothstep(10., 22., d) * exp(-d * .009); vQ = position.xy; gl_Position = c; }`;
const F_LUZ = /* glsl */ `precision highp float; in vec2 vQ; in float vF; layout(location = 0) out vec4 o; void main() { float r = length(vQ); if (r > 1.) discard; float a = pow(1. - r, 2.4) * .5 + exp(-r * r * 60.) * 2.2; o = vec4(vec3(1., .5, .17) * a * vF, 0.); }`;
class Luces {
  private m: T.Mesh | null = null; private u = { uT: { value: 0 }, uK: { value: 0 }, uH: { value: 0 } }; private ex: any;
  constructor(private M: Mundo3D, F: FarolP[]) { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('sitio', new T.InstancedBufferAttribute(new Float32Array(F.flatMap((q) => [q.x, q.y, q.z, R()])), 4)); g.instanceCount = F.length; this.ex = { paso() { /* lo mueve la toma */ }, entra: (p: Pintor) => { this.m ??= new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_LUZ, fragmentShader: F_LUZ, uniforms: this.u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor })); this.m.frustumCulled = false; this.m.renderOrder = 2; if (this.m.parent !== p.humo) p.humo.add(this.m); }, tira: () => { if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); (this.m.material as T.Material).dispose(); this.m = null; } } }; M.extra.push(this.ex); if (G.__pintor3d) this.ex.entra(G.__pintor3d); }
  paso(t: number, h: number, k: number) { this.u.uT.value = t; this.u.uH.value = h; this.u.uK.value = ss(2.2, 8, t) * ss(0, 0.5, k) * 1.8; }
  tira() { const i = this.M.extra.indexOf(this.ex); if (i >= 0) this.M.extra.splice(i, 1); this.ex.tira(); }
}
