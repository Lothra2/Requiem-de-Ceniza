// Lo que asusta y lo que quedó. En el juego de siempre son dibujos planos que van encima de la pantalla (render/miedo.ts, ui/historia_ui.ts); acá tienen cuerpo: los tapa un muro, traen su luz y pisan el mismo suelo.
//   Los fantasmas esperan en su rincón, te dicen lo último que dijeron y repiten cómo se fueron: al del bosque lo sube la soga, al del camposanto se lo lleva lo que subía por el pozo, la hermana se deshace hacia la ventana.
//   Los sustos (juego/miedo.ts dice cuándo y dónde): ojos que te miran desde lo oscuro, uno que cruza donde no llega la luz, los que sacan medio cuerpo del piso y se vuelven a hundir, y el aliento con voces cerca de un jefe.
// `__espantos3dViejos`: los dibujos de antes.
import * as T from 'three';
import type { Ent, Juego } from '../juego/mundo';
import { fantasmas, type Fantasma } from '../juego/historia';
import { miedoDe } from '../juego/miedo';
import { MONSTRUOS } from '../datos/monstruos';
import type { Mundo3D } from './escena3d';
import { modeloDe, type Actor } from './actores';
import { calidad } from './luz';
import { NUBE } from './volumen';

type V3 = [number, number, number];
interface Ser { e: any; id: string; que: 'fantasma' | 'manos' | 'pasa'; f?: Fantasma; luz?: any; hizo?: boolean; niebla: number }
const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (v: number) => Math.max(0, Math.min(1, v)), ss = (a: number, b: number, v: number) => { const k = lim((v - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Cómo se va cada uno: lo sube la soga, se lo lleva lo de abajo, o se deshace hacia arriba. */
const SE_VA: Record<string, 'soga' | 'pozo' | 'canto'> = { f_bosque: 'soga', f_cementerio: 'pozo', f_abadia: 'canto' };
/** Los que pueden cruzar por lo oscuro: el primero que ya esté bajado en esa tierra. */
const PASAN = ['sin_rostro', 'penitente', 'cultista', 'monja_hueca', 'zombi', 'bandido', 'esqueleto'];
const OJOS: Record<string, V3> = { rojo: [6, 0.5, 0.18], ambar: [5.4, 2.3, 0.25], muchos: [4.6, 3.4, 0.8], enorme: [5.2, 0.34, 0.2] };
/** ¿Los espantos van en 3D en este cuadro? (lo preguntan los dibujos de antes para no salir encima) */
export const conEspantos = (j: Juego) => !!G.__m3?.M && G.__m3.M.z === j.zona && !G.__espantos3dViejos;
G.__espantos3d = conEspantos;

export class Espantos3D {
  private seres = new Map<unknown, Ser>(); private n = 0;
  constructor(public M: Mundo3D) {}
  private ser(k: unknown, id: string, que: Ser['que'], x: number, y: number, mas: any = {}): Ser {
    let s = this.seres.get(k); if (s) return s; const e = { id: 9300 + this.n++ * 17, tipo: 'monstruo', x, y, dir: 's', acc: 'quieto', t: 0, dur: 1, vida: 1, vidaMax: 1, muerto: false, calidad: 0, estado: 'deambular', objetivo: null, def: MONSTRUOS[id], alfaCine: 0, alto: 0, surgiendo: 0, ...mas };
    s = { e, id, que, niebla: 0 }; this.seres.set(k, s); return s;
  }
  /** Los cuerpos de este cuadro (la escena los pone y los saca, como a cualquiera). */
  gente(j: Juego): [Ent, string, any][] {
    if (G.__espantos3dViejos) return []; const L: [Ent, string, any][] = [], H = j.heroe, vivos = new Set<unknown>(), pon = (k: unknown, s: Ser, sombra = false) => { vivos.add(k); L.push([s.e, s.id, { tinte: [1, 1, 1], talla: 1, sinSombra: !sombra }]); };
    for (const f of fantasmas(j)) { if (f.estado === 'ido' || Math.abs(f.x - H.x) + Math.abs(f.y - H.y) > 44) continue; const s = this.ser(f, f.sprite, 'fantasma', f.x, f.y); s.f = f; s.e.dir = f.dir; s.e.apunta = f.estado === 'espera' ? undefined : [H.x, H.y]; pon(f, s); }
    const m = miedoDe(j); if (m) {
      if (m.manos) for (let i = 0; i < (m.manos.v === 'muchas' ? 3 : 1); i++) { const o = m.manos, k = o as any, q = (k.q3 ??= [{}, {}, {}])[i], a = i * 2.3 + o.x, r = i ? 1.7 : 0, s = this.ser(q, 'esqueleto', 'manos', o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, { surgeT: 1, surgiendo: 1, apunta: [H.x, H.y] }), t = o.t - i * 0.16, f = lim(t / 1.45); s.e.surgiendo = Math.max(0.02, 1 - 0.6 * Math.sin(Math.PI * Math.pow(f, 0.72))); s.e.alfaCine = t > 0 && f < 1 ? 1 : 0; pon(q, s, true); }
      if (m.sombra) { const o = m.sombra as any, id = (o.id3 ??= PASAN.find((q) => modeloDe(q)) ?? 'sin_rostro') as string, cruza = o.v !== 'asoma'; if (!o.p3) { const u = 6 + o.y * 5, a = -o.lado * (cruza ? 13 : 8.5); o.p3 = [H.x - u + a * 0.7071, H.y - u - a * 0.7071]; } const s = this.ser(o, id, 'pasa', o.p3[0], o.p3[1]), k = o.t * (cruza ? 9.5 : 0) * o.lado; s.e.x = o.p3[0] + k * 0.7071; s.e.y = o.p3[1] - k * 0.7071; s.e.acc = cruza ? 'correr' : 'quieto'; s.e.apunta = cruza ? undefined : [H.x, H.y]; s.e.alfaCine = 0.9 * ss(0, 0.25, o.t) * (1 - ss(1.9, 2.5, o.t)); pon(o, s); }
    }
    for (const [k, s] of this.seres) if (!vivos.has(k)) { if (s.luz) s.luz.dura = 0; this.seres.delete(k); }
    return L;
  }
  paso(dt: number, j: Juego) {
    if (G.__espantos3dViejos) return; const M = this.M, t = M.tiempo;
    for (const s of this.seres.values()) { const a = M.actores.get(s.e) as (Actor & { c: any }) | undefined; if (!a) continue; const B = a.c.u.uBano.value as T.Vector4; if (s.que === 'fantasma') this.fantasma(s, a, B, dt, t, j); else if (s.que === 'pasa') B.set(0.004, 0.005, 0.009, 0.93); else if (s.que === 'manos' && s.e.alfaCine > 0 && !s.hizo) { s.hizo = true; const y = M.altura(s.e.x, s.e.y); for (let i = 0; i < 14 * (calidad.movil ? 0.5 : 1); i++) { const w = R() * 6.283, v = rnd(1.5, 4); M.motas.echa({ x: s.e.x + Math.cos(w) * 0.5, y: y + 0.1, z: s.e.y + Math.sin(w) * 0.5, vx: Math.cos(w) * v * 0.5, vy: v, vz: Math.sin(w) * v * 0.5, dur: rnd(0.5, 1), r: 0.1, g: 0.08, b: 0.06, ta: rnd(0.04, 0.09), gr: 12, roce: 0.4, cl: 1 }); } for (let i = 0; i < 4; i++) M.poder.nubes.echa({ x: s.e.x + rnd(-0.5, 0.5), y: y + 0.3, z: s.e.y + rnd(-0.5, 0.5), r: rnd(0.4, 0.7), dur: 0.8, cl: NUBE.polvo, k: 0.7, crece: 1.2, vy: 0.8 }); } }
    const m = miedoDe(j); if (!m) return;
    // los ojos: dos puntos de luz a la altura de alguien, que parpadean
    for (const o of m.ojos) { const k = Math.min(1, o.t / 1.5) * (o.apaga ? Math.max(0, 1 - o.apaga / 0.5) : 1) * Math.min(1, (o.vida - o.t) / 2), y = M.altura(o.x, o.y); if (k < 0.05) continue; const n = o.v === 'muchos' ? 6 : 1, gr = o.v === 'enorme'; for (let i = 0; i < n; i++) { const q = o.x * 3.7 + i * 2.13, b = (t + q) % (3.1 + (i % 3) * 0.7); if (b < 0.13) continue; const r = i ? 0.7 + (i % 3) * 0.5 : 0, x = o.x + Math.cos(q * 5) * r, z = o.y + Math.sin(q * 5) * r, al = y + (gr ? 5 : o.v === 'ambar' ? 1.5 : 3.35) + (i ? (((q * 7) % 1) - 0.5) * 2.4 : 0) + Math.sin(t * 0.9 + q) * 0.03, se = gr ? 0.34 : 0.1, c = OJOS[o.v] ?? OJOS.rojo; for (const w of [-1, 1]) M.motas.echa({ x: x + w * se * 0.7071, y: al, z: z - w * se * 0.7071, dur: Math.max(0.03, dt * 1.15), r: c[0] * k, g: c[1] * k, b: c[2] * k, ta: gr ? 0.095 : 0.05, gr: 0, roce: 0 }); } }
    // el aliento con voces: jirones fríos que derivan
    for (const s of m.susurros) { const k = Math.min(1, s.t / 1.5, (6 - s.t) / 1.5), q = s as any; q.n3 = (q.n3 ?? 0) - dt; if (q.n3 > 0 || k < 0.05) continue; q.n3 = calidad.movil ? 0.3 : 0.16; M.poder.nubes.echa({ x: s.x + rnd(-0.5, 0.5), y: M.altura(s.x, s.y) + rnd(1, 3), z: s.y + rnd(-0.5, 0.5), r: rnd(0.45, 0.85), dur: 1.7, cl: NUBE.frio, k: 0.3 * k, crece: 0.7, vx: s.vx, vy: 0.25, vz: s.vy }); }
  }
  private fantasma(s: Ser, a: Actor & { c: any }, B: T.Vector4, dt: number, t: number, j: Juego) {
    const M = this.M, f = s.f!, e = s.e, y = M.altura(f.x, f.y), va = SE_VA[f.id] ?? 'canto', d = Math.hypot(j.heroe.x - f.x, j.heroe.y - f.y); let k = f.estado === 'espera' ? 0.3 + 0.07 * Math.sin(t * 2.3 + f.y) : 0.34 + 0.34 * ss(0, 0.8, f.estado === 'habla' ? f.t : 1); let al = 0;
    if (f.estado === 'muere') { const u = f.t; if (va === 'soga') { al = 2.5 * (1 - (1 - lim(u / 0.24)) ** 3) + 0.12 * Math.sin(u * 9) * (1 - lim(u / 1.6)); a.giro += Math.sin(u * 6.5) * 0.045; k *= 1 - ss(0.9, 2.1, u); } else if (va === 'pozo') { al = -7 * ss(0.22, 0.8, u) + 0.25 * Math.sin(lim(u / 0.22) * Math.PI); k *= 1 - ss(0.65, 1, u); } else { al = 0.9 * ss(0.2, 2.2, u); k *= 1 - ss(0.3, 2, u); }
      if (!s.hizo) { s.hizo = true; const g = M.guion; if (va === 'soga') g.suena('bo_corta', f.x, f.y, 0.8, 0.7); else if (va === 'pozo') { g.suena('golpe_susto', f.x, f.y, 0.9, 0.8); for (let i = 0; i < 9; i++) { const w = (i / 9) * 6.283; M.poder.nubes.echa({ x: f.x + Math.cos(w) * 0.8, y: y + 0.2, z: f.y + Math.sin(w) * 0.8, r: rnd(0.45, 0.75), t: -0.2 - R() * 0.2, dur: 1.1, cl: i % 3 ? NUBE.humo : NUBE.frio, k: 0.75, crece: 0.8, vx: Math.cos(w) * 1.4, vy: 0.5, vz: Math.sin(w) * 1.4 }); } } else g.suena('aparecida_pasa', f.x, f.y, 0.7, 1.2); }
      if (R() < dt * (calidad.movil ? 45 : 110) * (1 - lim(u / 2))) { const w = R() * 6.283, r = R() * 0.6; M.motas.echa({ x: f.x + Math.cos(w) * r, y: y + al + rnd(0.3, 3.6), z: f.y + Math.sin(w) * r, vx: rnd(-0.4, 0.4), vy: va === 'pozo' ? rnd(-3, 0) : rnd(0.8, 3), vz: rnd(-0.4, 0.4), dur: rnd(0.8, 1.8), r: 0.9, g: 1.6, b: 2.8, ta: rnd(0.018, 0.034), gr: -0.4, roce: 0.6 }); } }
    e.alfaCine = Math.max(0.02, k); e.alto = al * 16; B.set(0.5, 0.92, 1.55, 0.66);
    // su luz, fría y corta, y la ceniza pálida que sube de él
    { const l = (s.luz ??= M.luz(f.x, y + 2.4, f.y, 6, [0, 0, 0], 1e9, 0)); l.x = f.x; l.y = y + 2.4 + al; l.z = f.y; l.r = 6 + 2 * k; l.c0 = [0.55 * k, 1.15 * k, 2.3 * k]; l.vive = 0; }
    if (d > 26) return; if (R() < dt * 7) M.motas.echa({ x: f.x + rnd(-0.55, 0.55), y: y + rnd(0.1, 2.6), z: f.y + rnd(-0.55, 0.55), vx: rnd(-0.12, 0.12), vy: rnd(0.25, 0.8), vz: rnd(-0.12, 0.12), dur: rnd(1.2, 2.4), r: 0.5 * k, g: 0.95 * k, b: 1.7 * k, ta: rnd(0.016, 0.028), gr: 0, roce: 0.3 });
    s.niebla -= dt; if (s.niebla <= 0 && f.estado !== 'muere') { s.niebla = calidad.movil ? 0.6 : 0.32; M.poder.nubes.echa({ x: f.x + rnd(-0.7, 0.7), y: y + 0.25, z: f.y + rnd(-0.7, 0.7), r: rnd(0.5, 0.8), dur: 2, cl: NUBE.frio, k: 0.16, crece: 0.5, vx: rnd(-0.25, 0.25), vy: 0.06, vz: rnd(-0.25, 0.25) }); }
  }
}
