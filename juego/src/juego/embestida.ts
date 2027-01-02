// La embestida del templario en 3D (2 ene 2027, Rick jugando en el teléfono: «en uno de sus ataques parece deslizarse sin sentido»). La lógica lo pasaba de un punto al otro en 0,3 s, fuera cual fuera la distancia, y ahí adentro no cabe un paso.
// Ahora se agacha una décima (`h.golpeEn`, en mundo.ts), corre a unas 9 celdas por segundo detrás del que eligió, entra con el escudo cuando las tablas lo tocan y patina medio paso hasta quedar donde quedaba antes. El daño, el alcance y a quién le toca son los mismos: se cuentan desde donde va a quedar parado.
// Solo cuentas, sin dibujo: la llama mundo.ts y mundo3d/embestida3d.ts le pone los pies. Solo en 3D y solo él. `__cargaVieja`, la de antes.
import type { Juego, Monstruo } from './mundo';
import { pasable } from '../mundo/zona';

/** Lo que dura agacharse (s), a cuánto corre (celdas por segundo), lo más que puede durar (s), cuánto avanza sin nadie adelante y a cuánto queda del que embiste (celdas). */
export const AGACHA = 0.12, CORRE = 9.4, TOPE = 1.0, AL_AIRE = 5, QUEDA = 0.8; /** Hasta dónde llega corriendo detrás de alguien: lo mismo que antes de un salto (celdas). */ const LLEGA = 10 - QUEDA;
export interface Embestida { que: 'corre' | 'toca' | 'frena'; /** cuánto lleva en eso (s) */ t: number; /** lo que avanzó y lo que le falta (celdas) */ s: number; falta: number; /** lo que patina al final */ patina: number; ux: number; uy: number; /** celdas por segundo: ahora, y lo más que va a correr */ v: number; tope: number; /** al empezar a frenar: cuánto faltaba y cuánto tarda */ f0: number; tf: number; obj: Monstruo | null; /** le entró a alguien */ con: boolean }
interface Salto { x0: number; y0: number; x1: number; y1: number; t: number; T: number; em?: Embestida }
const G = globalThis as any;
/** ¿Esta carga es la suya, la de 3D? */
export const esEmbestida = (id: string, clase: string): boolean => ((id === 'carga' && clase === 'templario' && !!G.__templeSuena?.has(id)) || (id === 'torrente_sangre' && clase === 'berserker' && !!G.__oso3d)) && !G.__cargaVieja;
/** Sin nadie a quien pegarle: unas cinco celdas hacia donde apunta (o hasta donde apuntó, si es más lejos), y si en el camino hay una pared, hasta la pared. */
export function alAire(j: Juego, x: number, y: number, a: number, dd: number): number { const L = Math.max(AL_AIRE, dd), c = Math.cos(a), s = Math.sin(a); for (let d = 0.3; d <= L + 0.01; d += 0.2) if (!pasable(j.zona, x + c * d, y + s * d)) return Math.max(0, d - 0.5); return L; }
/** Arranca: `s` ya dice de dónde a dónde. */
export function prepara(s: Salto, obj: Monstruo | null): void {
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy), patina = Math.min((s as any).hab?.id === 'torrente_sangre' ? 0.3 : 0.9, L * 0.45); /* (el berserker no patina: clava el pie y el cuerpo le pasa por encima) */
  s.em = { que: 'corre', t: 0, s: 0, falta: L, patina, ux: L > 1e-3 ? dx / L : 0, uy: L > 1e-3 ? dy / L : 0, v: 0, tope: Math.max(CORRE, (L - patina) / (TOPE - 0.32)), f0: 0, tf: 0, obj: obj && !obj.muerto ? obj : null, con: false }; s.T = (L - patina) / s.em.tope + 0.3;
}
/** Un paso de la lógica. Mueve al héroe y dice si en este cuadro entra el escudo (`pega`) y si ya terminó. */
export function corre(j: Juego, h: { x: number; y: number }, s: Salto, dt: number): { pega: boolean; fin: boolean } {
  const e = s.em!, o = e.obj; e.t += dt; let pega = false;
  // el que eligió camina: él va detrás, derecho, hasta tenerlo encima
  if (o && !o.muerto && e.que === 'corre') { const dx = o.x - h.x, dy = o.y - h.y, d = Math.hypot(dx, dy), r = Math.max(0, Math.min(d - QUEDA, LLEGA - e.s)); if (d > 0.2) { const x = h.x + (dx / d) * r, y = h.y + (dy / d) * r; if (pasable(j.zona, x, y)) { s.x1 = x; s.y1 = y; } } }
  const mide = () => { const dx = s.x1 - h.x, dy = s.y1 - h.y; e.falta = Math.hypot(dx, dy); if (e.falta > 0.06 && e.que !== 'frena') { e.ux = dx / e.falta; e.uy = dy / e.falta; } }, anda = (d: number) => { d = Math.min(d, e.falta); if (d <= 0) return; h.x += e.ux * d; h.y += e.uy * d; e.s += d; e.falta -= d; }; mide();
  if (e.que === 'corre') {
    e.v = Math.min(e.tope, e.v + 150 * dt); const r = Math.max(0, e.falta - e.patina), d = Math.min(e.v * dt, (r * dt) / Math.max(dt, 0.08 - e.t + dt)); anda(Math.min(r, d)); if (e.falta - e.patina > 1e-3 || e.t < 0.07) return { pega, fin: false };
    pega = true; e.con = j.monstruos.some((m) => !m.muerto && !m.dueno && Math.hypot(m.x - s.x1, m.y - s.y1) <= 2.4 + m.radio); e.que = e.con ? 'toca' : 'frena'; e.t = 0; e.f0 = e.falta; e.tf = e.con ? 0.3 : Math.max(0.17, (2 * e.falta) / e.tope); return { pega, fin: false };
  }
  if (e.que === 'toca') { /* un instante los dos quietos, con el escudo adentro */ e.v = 0; if (e.t >= 0.045) { e.que = 'frena'; e.t = 0; e.f0 = e.falta; } return { pega, fin: false }; }
  const u = Math.min(1, e.t / e.tf), q = e.f0 * (1 - (1 - u) * (1 - u)), ya = e.f0 - e.falta; e.v = (2 * e.f0 * (1 - u)) / e.tf; anda(q - ya); return { pega, fin: u >= 1 };
}
