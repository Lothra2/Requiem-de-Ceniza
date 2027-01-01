// Lo que se ve de los enemigos que piensan (juego/mente3d.ts dice qué hace cada uno y cuándo): los gestos, hueso por hueso y encima del reposo que ya tienen (se agacha a leer la huella, señala con el brazo, se tapa la cara del
// fuego, patea el brasero, abre los brazos para cerrarte el paso), la brasa que sueltan tus huellas cuando alguien las lee, y el brasero que cae con su lengua de fuego. Nada cambia la lógica.
import * as T from 'three';
import type { Juego, Ent } from '../juego/mundo';
import { huellasVistas, type Gesto3 } from '../juego/mente3d';
import type { ObjZ } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import type { Cuerpo } from './cuerpo';
import type { Pintor, Lanza } from './luz';
import { calidad } from './luz';
import { METRO } from './medidas';
import { NUBE } from './volumen';
import { fichaDe } from './fichas';

type V3 = [number, number, number]; const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mez = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Lo que lleva puesto cada cuerpo de su gesto: por hueso, y va a él de a poco (si se corta a la mitad no salta). */
interface Suelto { m: Map<number, [number, number]>; b: Map<number, [number, number, number, number]>; h: number }
const S = new WeakMap<object, Suelto>();
/** A dónde va cada hueso: `g` lo gira ([alza, giro] encima de su clip), `a` lleva un brazo a un rumbo (`d` el de arriba, `d2` el antebrazo), `baja` lo agacha con los pies en su sitio. Los rumbos van en el cuerpo: [su izquierda, arriba, adelante]. */
interface Pone { g(h: string, alza: number, giro?: number): void; a(l: 'l' | 'r', d: V3, d2?: V3, w?: number): void; baja(a: number): void; /** hacia dónde queda el blanco del gesto, en el cuerpo */ d: V3; bestia: boolean; id: number }
const HUMANO: Record<string, (p: Pone, t: number, dur: number) => void> = {
  // de rodillas sobre la huella: la toca, se mira los dedos, levanta la cabeza hacia donde vas
  huella(p, t, dur) { const c = Math.min(1, t * 4), alza = ss(dur * 0.45, dur * 0.6, t), ve = ss(dur * 0.74, dur * 0.88, t); p.baja(1.02 * c); p.g('spine_01', -0.2); p.g('spine_02', -0.34 + ve * 0.2); p.g('spine_03', -0.26 + ve * 0.14); p.g('neck_01', -0.18 + ve * 0.3); p.g('Head', -0.24 + ve * 0.42, Math.sin(t * 1.9) * 0.16 * (1 - ve)); p.a('r', mez([-0.12, -0.86, 0.5], [-0.1, -0.35, 0.94], alza), mez([0, -0.8, 0.6], [0.2, 0.62, 0.72], alza)); p.a('l', [0.22, -0.72, 0.62], [0.1, -0.3, 0.9]); },
  huele(p, t) { const q = Math.sin(t * 19) * 0.05, l = Math.sin(t * 2.3); p.baja(0.88); p.g('spine_01', -0.3); p.g('spine_02', -0.42, l * 0.12); p.g('spine_03', -0.3, l * 0.14); p.g('neck_01', -0.12 + q, l * 0.2); p.g('Head', 0.02 + q * 1.6, l * 0.26); p.a('l', [0.3, -0.86, 0.42], [0.12, -0.9, 0.4]); p.a('r', [-0.3, -0.86, 0.42], [-0.12, -0.9, 0.4]); },
  // escucha: la cabeza se le va de lado a golpes, con la mano levantada
  oye(p, t) { const k = Math.sin(Math.floor(t * 1.6 + p.id) * 2.3); p.baja(0.24); p.g('spine_02', -0.1, k * 0.12); p.g('spine_03', -0.08, k * 0.16); p.g('neck_01', 0, k * 0.4); p.g('Head', 0.1, k * 0.55); p.a('r', [-0.72, -0.3, 0.62], [0.1, 0.86, 0.5], 0.85); },
  mira(p, t) { const k = Math.sin(t * 2.1 + p.id * 1.7); p.baja(0.12); p.g('spine_02', -0.05, k * 0.16); p.g('spine_03', -0.05, k * 0.2); p.g('neck_01', 0, k * 0.3); p.g('Head', 0.05, k * 0.5); },
  senala(p, t) { const k = ss(0.02, 0.2, t); p.baja(0.2); p.g('spine_02', -0.1, -0.1); p.g('spine_03', -0.08, -0.14); p.g('Head', 0.06); p.a('r', mez([-0.5, 0.4, 0.6], [p.d[0], p.d[1] + 0.06, p.d[2]], k), mez([-0.2, 0.7, 0.7], p.d, k)); p.a('l', [0.5, -0.8, -0.16], [0.24, -0.72, 0.5], 0.6); },
  // le muestra el pecho, brazos abiertos: queda abierto a tu golpe
  crece(p, t) { const k = ss(0.05, 0.3, t), v = Math.sin(t * 17) * 0.03; p.g('spine_02', 0.16 * k, v); p.g('spine_03', 0.2 * k, v); p.g('neck_01', 0.12 * k); p.g('Head', 0.12 * k); p.a('l', [0.88, -0.2 + 0.24 * k, 0.26], [0.72, 0.5 * k, 0.5]); p.a('r', [-0.88, -0.2 + 0.24 * k, 0.26], [-0.72, 0.5 * k, 0.5]); p.baja(0.18 * k); },
  grita(p) { p.g('spine_03', 0.08); p.g('Head', 0.1); },
  // detrás de su escudo (o de lo que tenga): bajo, el brazo adelante, el arma lista atrás
  tapa(p, t) { const v = Math.sin(t * 2.2 + p.id) * 0.02; p.baja(0.52); p.g('spine_02', -0.14 + v, 0.1); p.g('spine_03', -0.12 + v, 0.12); p.g('Head', 0.16, -0.12); p.a('l', [0.3, -0.12, 0.95], [-0.42, 0.42, 0.8]); p.a('r', [-0.72, -0.42, -0.42], [-0.3, 0.3, 0.9], 0.8); },
  agacha(p, t) { const v = Math.sin(t * 2.6 + p.id) * 0.025; p.baja(0.78); p.g('spine_01', -0.12); p.g('spine_02', -0.2 + v); p.g('spine_03', -0.16 + v); p.g('neck_01', 0.14); p.g('Head', 0.2); p.a('l', [0.42, -0.62, 0.62], [-0.3, 0.1, 0.92], 0.6); },
  // en la esquina: pegado a la pared, el arma arriba, y asoma apenas la cabeza
  esquina(p, t) { const v = Math.sin(t * 2.4 + p.id) * 0.03, a = ss(0.4, 0.7, (t * 0.21 + p.id * 0.37) % 1) * (1 - ss(0.8, 0.95, (t * 0.21 + p.id * 0.37) % 1)); p.baja(0.66); p.g('spine_01', -0.12); p.g('spine_02', -0.16 + v, a * 0.12); p.g('spine_03', -0.12 + v, a * 0.16); p.g('Head', 0.12, a * 0.3); p.a('r', [-0.78, 0.18, -0.2], [-0.2, 0.92, 0.2]); p.a('l', [0.3, -0.5, 0.72], [-0.2, 0.3, 0.9], 0.8); },
  // levanta la rodilla, estira la pierna y empuja
  patea(p, t) { const s = ss(0, 0.3, t) * (1 - ss(0.66, 0.92, t)), e = ss(0.34, 0.5, t); p.g('thigh_r', (0.95 + e * 0.38) * s); p.g('calf_r', (-1.55 + e * 1.5) * s); p.g('foot_r', (0.5 - e * 0.1) * s); p.g('spine_01', 0.1 * s); p.g('spine_02', (0.2 - e * 0.05) * s); p.g('spine_03', 0.12 * s, -0.14 * e * s); p.g('Head', -0.2 * s); p.a('l', [0.86, -0.18, 0.2], [0.6, 0.2, 0.7], s); p.a('r', [-0.86, -0.24, -0.2], [-0.7, 0.2, 0.3], s); },
  // «ábranse»: los dos brazos van del pecho hacia afuera, dos veces
  abre(p, t) { const u = (t * 2.3) % 1, k = ss(0.1, 0.6, t > 0.8 ? 1 : u); p.baja(0.2); p.g('spine_03', 0.06); p.g('Head', 0.1); p.a('l', mez([0.12, 0.02, 0.98], [0.97, 0.06, 0.14], k), mez([-0.3, 0.12, 0.92], [0.98, 0.1, 0.1], k)); p.a('r', mez([-0.12, 0.02, 0.98], [-0.97, 0.06, 0.14], k), mez([0.3, 0.12, 0.92], [-0.98, 0.1, 0.1], k)); },
  alto_ahi(p, t) { const v = Math.sin(t * 2.4) * 0.02; p.baja(0.5); p.g('spine_02', -0.12 + v); p.g('spine_03', -0.1 + v); p.g('Head', 0.14); p.a('r', [-0.62, 0.62, 0.3], [-0.12, 0.98, 0.1]); p.a('l', [0.4, -0.5, 0.72], [-0.1, 0.2, 0.94], 0.8); },
  ahora(p, t) { const k = ss(0.06, 0.2, t); p.baja(0.3); p.g('spine_02', -0.22 * k); p.g('spine_03', -0.18 * k); p.a('r', mez([-0.3, 0.9, 0.1], [-0.1, 0.02, 0.99], k)); },
  // el fuego: un brazo delante de la cara, el cuerpo echado atrás
  cara(p, t) { const v = Math.sin(t * 9 + p.id) * 0.03; p.baja(0.26); p.g('spine_01', 0.08); p.g('spine_02', 0.14 + v, -0.16); p.g('spine_03', 0.12 + v, -0.2); p.g('neck_01', -0.12, -0.24); p.g('Head', -0.2, -0.4); p.a('l', [0.3, 0.5, 0.82], [-0.86, 0.42, 0.24]); p.a('r', [-0.42, -0.1, 0.9], [-0.1, 0.6, 0.8], 0.75); },
  // en medio del paso, con los brazos abiertos
  cierra(p, t) { const v = Math.sin(t * 1.7 + p.id) * 0.06; p.baja(0.38); p.g('spine_02', -0.14, v); p.g('spine_03', -0.1, v); p.g('Head', 0.1, -v); p.a('l', [0.9, -0.24 + v, 0.34], [0.72, -0.02 + v, 0.66]); p.a('r', [-0.9, -0.24 - v, 0.34], [-0.72, -0.02 - v, 0.66]); },
  // se frena en seco, mira el piso y le cierra el paso al que viene detrás
  borde(p, t) { const k = ss(0, 0.16, t); p.baja(0.24 * k); p.g('spine_02', 0.1 * k); p.g('neck_01', -0.3 * k); p.g('Head', -0.34 * k); p.a('l', [0.9, -0.12, 0.36], [0.9, 0, 0.42], k); },
  // los del templario (`fe3`, también aturdido). La campanada le entra: cae de rodillas y se tapa los oídos
  tane(p, t, dur) { const k = ss(0, 0.13, t) * (1 - ss(dur * 0.7, dur, t)), v = Math.sin(t * 34 + p.id) * 0.06 * (1 - ss(0.1, 0.8, t)); p.baja(1.1 * k); p.g('spine_01', -0.16 * k); p.g('spine_02', (-0.28 + v) * k); p.g('spine_03', (-0.24 + v) * k); p.g('neck_01', -0.16 * k); p.g('Head', (-0.3 + v) * k, v * 2); p.a('l', [0.7, 0.28, 0.55], [-0.86, 0.38, -0.2], k); p.a('r', [-0.7, 0.28, 0.55], [0.86, 0.38, -0.2], k); },
  // el escudo le entra por la cintura: se dobla sobre el golpe, los brazos se le van para adelante, y se va
  dobla(p, t, dur) { const k = ss(0, 0.05, t) * (1 - ss(dur * 0.55, dur, t)), e = ss(0.12, 0.36, t); p.baja((0.3 + 0.5 * e) * k); p.g('spine_01', -0.34 * k); p.g('spine_02', (-0.46 + 0.2 * e) * k); p.g('spine_03', (-0.36 + 0.14 * e) * k); p.g('neck_01', -0.3 * k); p.g('Head', (-0.42 + 0.26 * e) * k); p.a('l', [0.36, -0.08, 0.93], [0.16, -0.24, 0.95], k * (1 - 0.6 * e)); p.a('r', [-0.36, -0.08, 0.93], [-0.16, -0.24, 0.95], k * (1 - 0.6 * e)); },
  // le cae una sombra encima: mira para arriba, levanta los brazos, y se encoge cuando ya está ahí
  ve_venir(p, t, dur) { const a = ss(0.06, 0.28, t), c = ss(dur * 0.5, dur * 0.88, t), v = Math.sin(t * 25 + p.id) * 0.03 * c; p.baja((0.16 + 0.62 * c) * a); p.g('spine_02', (0.18 - 0.38 * c + v) * a); p.g('spine_03', (0.22 - 0.32 * c) * a); p.g('neck_01', 0.3 * a); p.g('Head', (0.44 - 0.1 * c) * a, v); p.a('r', [-0.42, 0.7, 0.58], [0.34, 0.86, 0.38], 0.25 * a + 0.75 * c); p.a('l', [0.42, 0.7, 0.58], [-0.34, 0.86, 0.38], 0.55 * a + 0.45 * c); },
}; HUMANO.alto = HUMANO.senala;
const BESTIA: Record<string, (p: Pone, t: number, dur: number) => void> = {
  huele(p, t) { const q = Math.sin(t * 21) * 0.045, l = Math.sin(t * 2.4); p.g('lomo_3', -0.1); p.g('lomo_4', -0.1); p.g('pata_dl_1', 0.2); p.g('pata_dr_1', 0.2); p.g('cuello_1', -0.44 + q); p.g('cuello_2', -0.4 + q, l * 0.2); p.g('cabeza', -0.05 + q * 1.6, l * 0.16); p.g('cola_1', 0.3, Math.sin(t * 6) * 0.12); },
  mira(p, t) { const k = Math.sin(t * 2.3 + p.id * 1.7); p.g('cuello_1', 0.16, k * 0.28); p.g('cuello_2', 0.1, k * 0.34); p.g('cabeza', 0.02, k * 0.3); },
  senala(p, t) { const k = ss(0, 0.2, t); p.g('lomo_4', 0.1 * k); p.g('cuello_1', 0.3 * k); p.g('cuello_2', 0.24 * k); p.g('cabeza', 0.16 * k); p.g('pata_dr_1', 0.55 * k); p.g('pata_dr_2', -0.8 * k); p.g('cola_1', 0.4 * k); },
  crece(p) { p.g('lomo_4', 0.1); p.g('cuello_1', 0.22); p.g('cuello_2', 0.16); p.g('cola_1', 0.5); },
  // las patas de adelante bajas, el lomo erizado, los dientes hacia ti
  cierra(p, t) { const v = Math.sin(t * 2.2 + p.id) * 0.05; p.g('lomo_3', -0.12); p.g('lomo_4', -0.12); p.g('pata_dl_1', 0.24); p.g('pata_dr_1', 0.24); p.g('cuello_1', -0.16, v); p.g('cuello_2', -0.02, v); p.g('cabeza', 0.24, -v); p.g('quijada', -0.3); p.g('cola_1', -0.3); },
  cara(p, t) { const v = Math.sin(t * 8) * 0.05; p.g('lomo_4', 0.12); p.g('cuello_1', 0.12, 0.34 + v); p.g('cuello_2', -0.1, 0.42); p.g('cabeza', -0.16, 0.3); p.g('cola_1', -0.5); },
  tane(p, t, dur) { const k = ss(0, 0.13, t) * (1 - ss(dur * 0.7, dur, t)), v = Math.sin(t * 34 + p.id) * 0.07 * (1 - ss(0.1, 0.8, t)); p.g('lomo_3', -0.16 * k); p.g('lomo_4', -0.2 * k); for (const l of ['pata_dl_', 'pata_dr_']) { p.g(l + '1', 0.55 * k); p.g(l + '2', -1 * k); } p.g('cuello_1', (-0.5 + v) * k, v * 2); p.g('cuello_2', (-0.34 + v) * k, v * 3); p.g('cabeza', -0.2 * k, v * 3); p.g('cola_1', -0.7 * k); },
  dobla(p, t, dur) { const k = ss(0, 0.05, t) * (1 - ss(dur * 0.55, dur, t)); p.g('lomo_2', 0.2 * k); p.g('lomo_4', -0.26 * k); p.g('cuello_1', -0.5 * k, 0.5 * k); p.g('cabeza', -0.3 * k, 0.5 * k); p.g('pata_dl_1', 0.5 * k); p.g('pata_dr_1', 0.5 * k); },
  ve_venir(p, t, dur) { const a = ss(0.06, 0.28, t), c = ss(dur * 0.5, dur * 0.88, t); p.g('cuello_1', (0.5 - 0.5 * c) * a); p.g('cuello_2', 0.34 * a); p.g('cabeza', 0.4 * a); p.g('lomo_4', -0.24 * c); p.g('pata_dl_1', 0.45 * c); p.g('pata_dr_1', 0.45 * c); p.g('pata_dl_2', -0.8 * c); p.g('pata_dr_2', -0.8 * c); p.g('cola_1', -0.6 * c); },
}; BESTIA.huella = BESTIA.oye = BESTIA.huele; BESTIA.esquina = BESTIA.agacha = BESTIA.tapa = BESTIA.borde = BESTIA.cierra; BESTIA.abre = BESTIA.alto = BESTIA.alto_ahi = BESTIA.ahora = BESTIA.senala;
const TOPE = new Set(['patea', 'ahora', 'grita', 'tane', 'dobla']);
/** Los gestos encima del clip. actores.ts lo llama en cada cuadro por cada enemigo que se ve; sin gesto y ya de vuelta en el suyo, no cuesta nada. */
export function posaMente(c: Cuerpo, e: Ent, j: Juego, dt: number, giro: number): void {
  const q = e as any, g = (q.fe3 && j.t < q.fe3.t0 + q.fe3.dur ? q.fe3 : q.gesto3) as Gesto3 | undefined, mir = q.mira?.fase === 'mira'; let s = S.get(e); if (!g && !mir) { if (!s) return; } const t = g ? j.t - g.t0 : (q.mira?.t ?? 0), md = c.md, ix = md.ix, bestia = !ix.has('Head'), F = g || mir ? (bestia ? BESTIA : HUMANO)[g ? g.n : 'mira'] : undefined, va = !!F && (!g || t <= g.dur) && !e.muerto && (!(e.aturdido > 0) || g === q.fe3);
  if (!s) { if (!va) return; S.set(e, (s = { m: new Map(), b: new Map(), h: 0 })); } const k = 1 - Math.exp(-dt * (g && TOPE.has(g.n) ? 26 : 12)), M = new Map<number, [number, number]>(), B = new Map<number, [number, number, number, number]>(); let ag = 0;
  if (va) { const sg = Math.sin(giro), cg = Math.cos(giro), fx = (g?.x ?? e.x + sg) - e.x, fz = (g?.y ?? e.y + cg) - e.y, l = Math.hypot(fx, fz) || 1; F!({ g: (h, a, gi = 0) => { const i = ix.get(h); if (i !== undefined) M.set(i, [gi, a]); }, a: (la, d, d2 = d, w = 1) => { const i = ix.get('upperarm_' + la), i2 = ix.get('lowerarm_' + la); if (i !== undefined) B.set(i, [d[0], d[1], d[2], w]); if (i2 !== undefined) B.set(i2, [d2[0], d2[1], d2[2], w]); }, baja: (a) => { ag = a * ((fichaDe(md.id) as any).agacha ?? 1); /* (el que ya anda agachado dobla menos: `agacha` en su ficha) */ }, d: [(fx * cg - fz * sg) / l, 0, (fx * sg + fz * cg) / l], bestia, id: e.id % 17 }, t, g?.dur ?? 3); if (ag) for (const la of ['l', 'r']) for (const [h, a] of [['thigh_', ag], ['calf_', -2 * ag], ['foot_', ag]] as const) { const i = ix.get(h + la); if (i !== undefined) { const v = M.get(i); M.set(i, [v?.[0] ?? 0, (v?.[1] ?? 0) + a]); } } }
  let vivo = va; for (const i of M.keys()) if (!s.m.has(i)) s.m.set(i, [0, 0]); for (const [i, v] of s.m) { const o = M.get(i); v[0] += ((o?.[0] ?? 0) - v[0]) * k; v[1] += ((o?.[1] ?? 0) - v[1]) * k; if (Math.abs(v[0]) + Math.abs(v[1]) > 0.004) vivo = true; }
  for (const [i, v] of B) if (!s.b.has(i)) s.b.set(i, [v[0], v[1], v[2], 0]); for (const [i, v] of s.b) { const o = B.get(i); if (o) { v[0] += (o[0] - v[0]) * k; v[1] += (o[1] - v[1]) * k; v[2] += (o[2] - v[2]) * k; } v[3] += ((o?.[3] ?? 0) - v[3]) * k; if (v[3] > 0.01) vivo = true; }
  // cuánto baja la cadera cuando se doblan las rodillas
  { const ca = ix.get('calf_l'), pi = ix.get('foot_l'), H = md.huesos, L = (i?: number) => (i === undefined ? 0 : Math.hypot(H[i].t[0], H[i].t[1], H[i].t[2])), a = (s.m.get(ix.get('thigh_l') ?? -1)?.[1] ?? 0); s.h = (L(ca) + L(pi)) * METRO * c.talla * (1 - Math.cos(Math.max(0, a))); }
  if (!vivo) { S.delete(e); c.mas = null; c.brazo = null; c.hunde = 0; return; } c.mas = s.m; c.brazo = s.b; c.hunde = s.h;
}
/** El clip que va debajo del gesto (nada si no está en uno). */
export function clipMente(e: Ent, tiene: (n: string) => boolean, t: number): string { const q = e as any, g = q.gesto3 as Gesto3 | undefined; if (!g) return q.mira?.fase === 'mira' ? 'quieto' : ''; if (t > g.t0 + g.dur) return ''; if ((g.n === 'crece' || g.n === 'grita') && tiene('alerta')) return 'alerta'; if (g.n === 'tapa' && tiene('bloquear')) return 'bloquear'; return 'quieto'; }
/** El que corre a avisar, el que se quiebra: a la carrera de quien huye. */
export const huyeMente = (e: Ent) => { const q = (e as any).mente3; return !!q && q.f === 1 && (q.q === 'avisa' || q.q === 'corre'); };

// ------------------------------------------------------------------ las huellas y el brasero
interface Caido { o: ObjZ; malla: T.Mesh | null; L: Lanza | null; a: number; va: number; listo: boolean; luz: boolean }
export class Mente3D {
  private caidos: Caido[] = []; private P: Pintor | null = null; private sig = 0; private pe = new WeakSet<object>(); private q = new T.Quaternion(); private eje = new T.Vector3(); private m1 = new T.Matrix4(); private m2 = new T.Matrix4();
  constructor(public M: Mundo3D) {}
  entra(p: Pintor) { this.P = p; for (const c of this.caidos) if (c.L && !p.lanzan.includes(c.L)) p.lanzan.push(c.L); }
  paso(dt: number, j: Juego, M: Mundo3D) {
    // tu Marca suelta brasa en cada paso: se aviva donde uno la está leyendo (y si sangrabas, ahí está la gota)
    this.sig -= dt; if (this.sig <= 0) { this.sig = calidad.movil ? 0.16 : 0.09; const L = huellasVistas(j); if (L.length) { const p = L[Math.floor(R() * L.length)], y = M.altura(p.x, p.y); M.motas.echa({ x: p.x + rnd(-0.16, 0.16), y: y + 0.06, z: p.y + rnd(-0.16, 0.16), vx: rnd(-0.15, 0.15), vy: rnd(0.35, 0.95), vz: rnd(-0.15, 0.15), dur: rnd(0.6, 1.3), r: 6.4, g: 2, b: 0.38, ta: 0.026, gr: -0.5, roce: 1.3 }); if (p.s && !this.pe.has(p)) { this.pe.add(p); M.estado.sangra(p.x, p.y, 0.13, 0.8); } } }
    const L = (M.z as any).lenguas3 as ObjZ[] | undefined; if (L) for (const o of L) if (!this.caidos.some((c) => c.o === o)) this.tumba(o, j); const ll = M.llamas;
    for (const c of this.caidos) { const v = (c.o as any).volcado3 as { t: number; ux: number; uy: number; celdas: [number, number][] }, t = j.t - v.t; if (!c.listo) { c.va += (9 * Math.sin(Math.max(0.12, c.a)) - c.va * 0.6) * dt * 1.6; c.a += c.va * dt; if (c.a > 1.5) { c.a = 1.5; if (c.va > 1) c.va *= -0.26; else { c.va = 0; c.listo = true; } } this.pon(c, v); }
      if (t < 0 || t > 6.4) continue; const k = Math.min(1, t * 5) * Math.min(1, (6.4 - t) / 1.6); if (k <= 0) continue; v.celdas.forEach(([x, y], i) => { if (t < i * 0.035) return; const q = M.altura(x, y), h = (Math.sin(i * 12.9 + c.o.cx) * 0.5 + 0.5), vi = 0.9 + 0.12 * Math.sin(j.t * (5 + h * 4) + i * 2.1), cae = 1 - i / (v.celdas.length * 1.7); /* (altas donde cayeron las brasas, bajas en la punta: el aceite corrido) */ if (h > 0.2) ll.pon(x + Math.sin(i * 7.1) * 0.3, q - 0.05, y + Math.cos(i * 5.3) * 0.3, (0.36 + 0.4 * h) * cae * k * vi + 0.04, (h * 7.3 + i * 0.37) % 1, 0, 1); ll.pon(x + Math.cos(i * 4.7) * 0.42, q - 0.03, y + Math.sin(i * 8.3) * 0.42, (0.13 + 0.12 * (1 - h)) * k * vi + 0.03, (i * 0.61 + h) % 1, 3, 1); if (R() < dt * 1.6) M.motas.echa({ x, y: q + 0.4, z: y, vx: rnd(-0.4, 0.4), vy: rnd(1, 2.4), vz: rnd(-0.4, 0.4), dur: rnd(0.5, 1.1), r: 7, g: 2.6, b: 0.5, ta: 0.024, gr: -0.6, roce: 1 }); if (R() < dt * 0.5) M.poder.nubes.echa({ x, y: q + 0.7, z: y, r: 0.3, dur: 1.4, cl: NUBE.humo, k: 0.3, crece: 1.6, vy: 1.3 }); }); }
  }
  /** Quita el que estaba de pie y pone el mismo, suelto, a que caiga hacia donde lo empujaron. */
  private tumba(o: ObjZ, j: Juego) {
    const M = this.M, pz = M.pz, pu = pz.puestas.find((q) => q.o === o), v = (o as any).volcado3 as { t: number; ux: number; uy: number; celdas: [number, number][] }, c: Caido = { o, malla: null, L: null, a: 0, va: 1.2, listo: false, luz: false }; this.caidos.push(c); const viejo = j.t - v.t > 7; if (viejo) { c.a = 1.5; c.listo = true; }
    if (pu) { const ge = pz.suelta1(pu.k); pz.pon(pu.n, 3, 1); if (ge) { c.malla = new T.Mesh(ge, pz.m); c.malla.matrixAutoUpdate = false; c.malla.userData.lanza = true; M.escena.add(c.malla); c.L = { o: c.malla, m: pz.m, s: pz.s, gs: ge.userData.sombra } as any; if (this.P && c.L) this.P.lanzan.push(c.L); } } this.pon(c, v);
    if (!viejo) { for (const [x, y] of v.celdas) M.estado.quema(x, y, 0.75, 0.8); { const x = o.cx + 0.5 + v.ux * 0.9, z = o.cy + 0.5 + v.uy * 0.9; for (let i = 0; i < (calidad.movil ? 16 : 34); i++) { const a = Math.atan2(v.uy, v.ux) + rnd(-0.6, 0.6), f = rnd(1.4, 5.4); M.motas.echa({ x, y: M.altura(x, z) + rnd(0.3, 0.9), z, vx: Math.cos(a) * f, vy: rnd(0.4, 2.6), vz: Math.sin(a) * f, dur: rnd(0.7, 2), r: 9, g: 3.2, b: 0.5, ta: rnd(0.025, 0.05), gr: 13, roce: 0.6, rebota: 0.35 }); } } /* (las brasas que ruedan) */ const [x, y] = v.celdas[Math.floor(v.celdas.length / 2)] ?? [o.cx + 0.5, o.cy + 0.5]; M.luz(x, M.altura(x, y) + 1.1, y, 10, [8.6, 3.1, 0.7], 6.6, 0); }
  }
  private pon(c: Caido, v: { ux: number; uy: number }) { if (!c.malla) return; const x = c.o.cx + 0.5, z = c.o.cy + 0.5, y = this.M.altura(x, z), r = 0.34; this.q.setFromAxisAngle(this.eje.set(v.uy, 0, -v.ux), c.a); this.m1.makeRotationFromQuaternion(this.q); this.m2.makeTranslation(-v.ux * r, 0, -v.uy * r); this.m1.multiply(this.m2); this.m1.premultiply(this.m2.makeTranslation(x + v.ux * r, y + 0.02, z + v.uy * r)); c.malla.matrix.copy(this.m1); c.malla.matrixWorld.copy(this.m1); c.malla.matrixWorldNeedsUpdate = false; }
  tira() { for (const c of this.caidos) if (c.malla) { this.M.escena.remove(c.malla); c.malla.geometry.dispose(); if (this.P && c.L) { const i = this.P.lanzan.indexOf(c.L); if (i >= 0) this.P.lanzan.splice(i, 1); } } }
}
