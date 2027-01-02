// El petirrojo (petirrojo.c3d, del taller cuerpos/petirrojo.py): un petirrojo de verdad, a su medida, para verlo de muy cerca. Es el primero que se anima cuando el tambor se calla (cine_tomas3.ts), y sirve para cualquier tierra: se lo manda segundo a segundo desde una toma
// (`manda`), o vive solo donde esté posado (`vive`): mira a saltos, ladea la cabeza, se sacude, canta. `escarcha` de 0 a 1 lo cubre de hielo, y con 'helado' queda tieso, hecho una bola, con la cabeza hundida.
//   const p = await Petirrojo.trae(M); p.x = ...; p.y = donde apoya; p.manda(dt, 'picotea', t);   p.tira() al irse.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { pedirModelo } from './actores';
import type { Lanza, Pintor } from './luz';
import { TIPO } from './materia';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Lo que sabe hacer. `picotea` pica en 0,27 y 0,57; `salta` toca en 0,25; `aterriza` toca en 0,20 y `despega` suelta en 0,10; `helado` es un solo cuadro. */
export type HacePajaro = 'posado' | 'escucha' | 'picotea' | 'salta' | 'canta' | 'sacude' | 'volar' | 'despega' | 'aterriza' | 'helado';
export class Petirrojo {
  c: Cuerpo; x = 0; y = -80; z = 0; giro = 0; /** cuánto hielo tiene encima */ escarcha = 0; /** el párpado, de 0 a 1 */ parpado = 0; private L: Lanza; private gusto = 2; private miro = { t: 0, g: 0, a: 0, G: 0, A: 0 }; private cie = 9; private parp = 1.5;
  static async trae(M: Mundo3D, talla = 1): Promise<Petirrojo | null> { const md = await pedirModelo('petirrojo'); return md && !G.__sinPetirrojo ? new Petirrojo(M, md, talla) : null; }
  constructor(public M: Mundo3D, md: Modelo, talla = 1) {
    const c = (this.c = new Cuerpo(md, { tipo: TIPO.cuerpo, talla })); (c.u.uAla.value as T.Vector4).set(0, 0, 0, -1); (c.o as any).boundingSphere = c.esf; this.L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 1, 1), esf: c.esf }; M.escena.add(c.o); (G.__pintor3d as Pintor).lanzan.push(this.L); c.pon('posado', 0);
  }
  /** Un cuadro, mandado: qué hace y en qué segundo de eso. `mira`: la cabeza, de costado y para arriba, encima de lo que hace. */
  manda(dt: number, hace: HacePajaro, t: number, op: { mira?: [number, number]; inclina?: number; ladeo?: number } = {}) {
    const c = this.c; if (c.arriba?.c.n !== hace) c.pon(hace, 0); const u = c.arriba; u.t = u.c.bucle ? ((t % u.c.dur) + u.c.dur) % u.c.dur : lim(t, 0, u.c.dur - 1e-3); u.vel = 0; c.mira = op.mira ? { giro: op.mira[0], alza: op.mira[1], w: 1 } : null; c.inclina = op.inclina ?? 0; c.ladeo = op.ladeo ?? 0; this.arma(dt);
  }
  /** Un cuadro de estar: nadie lo manda. Con hielo encima no se mueve. */
  vive(dt: number) {
    const c = this.c, q = this.miro; if (this.escarcha > 0.6) { this.parpado = 0; this.manda(dt, 'helado', 0); return; } const n = c.arriba.c.n; c.arriba.vel = 1; if (n !== 'posado' && (c.acabo || n === 'helado')) c.pon('posado', 0.08, R() * 5); else if (n === 'posado' && (this.gusto -= dt) < 0) { this.gusto = rnd(2.5, 7); const k = R(); c.pon(k < 0.45 ? 'escucha' : k < 0.7 ? 'sacude' : k < 0.88 ? 'canta' : 'picotea', 0.05); }
    if ((q.t -= dt) < 0) { q.t = rnd(0.4, 2.2); q.G = rnd(-1, 1); q.A = rnd(-0.3, 0.35); } const k = 1 - Math.exp(-dt * 34); q.g += (q.G - q.g) * k; q.a += (q.A - q.a) * k; c.mira = n === 'posado' ? { giro: q.g, alza: q.a, w: 0.7 } : null; this.cie += dt; if ((this.parp -= dt) < 0) { this.parp = rnd(1.6, 5); this.cie = 0; } this.parpado = this.cie < 0.12 ? Math.sin((this.cie / 0.12) * Math.PI) : 0; this.arma(dt);
  }
  private arma(dt: number) { const c = this.c, u = c.u as any, f = this.escarcha; c.o.visible = this.y > -60; c.x = this.x; c.y = this.y; c.z = this.z; c.giro = this.giro; u.uGrupos.value = f > 0.25 ? 2 : 0; if (u.uEstados) u.uEstados.value.y = 0.60 * f; /* (con más, al sol es un pájaro de yeso: el pecho tiene que verse abajo del hielo) */ (u.uAla.value as T.Vector4).z = Math.max(this.parpado, f > 0.6 ? 0.62 : 0); c.paso(dt, { tela: false, t: null }); }
  /** Lo saca de la vista. */ guarda() { this.y = -80; this.c.o.visible = false; }
  tira() { this.c.o.parent?.remove(this.c.o); const L = (G.__pintor3d as Pintor | undefined)?.lanzan, i = L ? L.indexOf(this.L) : -1; if (i >= 0) L!.splice(i, 1); this.c.tira(); }
}
