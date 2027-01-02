// El aire de una pelea en 3D (3 ene 2027). Alguien que no sabe nada del juego miró doce cuadros y dijo: «los personajes se enciman y se vuelven una mancha». Medido con `sim.mjs AIRE=1`: en uno de cada cinco golpes el enemigo más cercano
// estaba a menos de un paso, y a veces adentro del héroe (el salto caía encima, o él se les metía andando, y nada los separaba). En pixel no se notaba porque cada uno es un recorte. En 3D son cuerpos.
// El que quedó encima da un paso atrás de verdad, con la cara hacia el héroe y los pies pisando (`retroceder`, o su paso al revés), y si puede no se queda justo entre el héroe y la cámara. El salto cae al lado y no encima.
// Nadie gana ni pierde alcance: al terminar el paso sigue a tiro de los dos. Solo en 3D. `__sinAire3d`, lo de antes.
import type { Heroe, Juego, Monstruo } from './mundo';
import { lineaPasable, pasable } from '../mundo/zona';

const G = globalThis as any;
/** Entre las orillas de los dos cuerpos (celdas): cuándo está encima y hasta dónde se aparta. Y a cuánto va (celdas por segundo) y lo más que tarda (s). */
const ENCIMA = 0.62, LIBRE = 0.82, VA = 2.4, TOPE = 0.9; /** Hacia dónde queda la cámara: el que se para ahí tapa al héroe. */ const CAMARA = Math.PI / 4;
export const conAire = (): boolean => !!G.__acto3d && !G.__sinAire3d;
/** Cuánto más lejos se pega en 3D (celdas), el héroe y los enemigos por igual: un cuerpo con su arma mide más que un recorte, y a paso y medio estaban hombro con hombro. */
export const masLejos = (): number => (conAire() ? (G.__masLejos ?? 0.27) : 0);
/** A cuánto del que elige cae el que salta (celdas, de centro a centro). */
export const quedaAlSaltar = (h: Heroe, m: Monstruo): number => m.radio + h.radio + 0.72;
/** El salto que iba a caer encima de alguien cae al lado, del lado de donde viene. */
export function caeAlLado(j: Juego, h: Heroe, x: number, y: number): [number, number] {
  let o: Monstruo | null = null, bd = 9; for (const m of j.monstruos) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y) - m.radio - h.radio; if (d < bd) { bd = d; o = m; } }
  if (!o || bd >= ENCIMA) return [x, y]; const r = quedaAlSaltar(h, o); let a = Math.atan2(y - o.y, x - o.x); if (Math.hypot(x - o.x, y - o.y) < 0.25) a = Math.atan2(h.y - o.y, h.x - o.x);
  for (const k of [0, 0.6, -0.6, 1.2, -1.2]) { const X = o.x + Math.cos(a + k) * r, Y = o.y + Math.sin(a + k) * r; if (pasable(j.zona, X, Y)) return [X, Y]; } return [x, y];
}
/** ¿Está ocupado en otra cosa? El que pega, el que embiste, el que cae, el que no puede moverse y los jefes no dan el paso. */
const ocupado = (m: Monstruo): boolean => { const q = m as any; return m.muerto || !!m.dueno || !!q.oculto || !!m.def.jefe || m.def.ia === 'jefe' || m.estado !== 'perseguir' || !!q.man || q.surgiendo > 0 || m.congelado > 0 || m.aturdido > 0 || !!q.preso || m.acc === 'atacar' || m.acc === 'lanzar' || m.def.vel < 0.5; };
/** El que está metido adentro del héroe primero se aparta y después pega (lo pregunta `pelear`, en mundo.ts). Si no tiene para dónde, pega desde ahí. */
export const muyEncima = (j: Juego, m: Monstruo, d: number): boolean => conAire() && d < m.radio + j.heroe.radio + 0.38 && ((m as any).aireN ?? -9) <= j.t && !ocupado(m);
/** Para qué lado sale: derecho para atrás cuesta menos, quedarse delante de la cámara cuesta más, y donde hay otro o un muro no se puede. */
function rumbo(j: Juego, h: Heroe, m: Monstruo, r: number): number | null {
  let a = Math.atan2(m.y - h.y, m.x - h.x), mejor: number | null = null, mc = 99; if (Math.hypot(m.x - h.x, m.y - h.y) < 0.15) a = CAMARA + Math.PI + (m.id % 5) * 0.5 - 1;
  for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const b = a + k, x = h.x + Math.cos(b) * r, y = h.y + Math.sin(b) * r, f = Math.cos(b - CAMARA); let c = Math.abs(k) * 0.8 + (f > 0 ? f * f * 1.3 : 0) + (m.id % 2 ? k : -k) * 0.02; if (c >= mc) continue; if (!lineaPasable(j.zona, m.x, m.y, x, y)) continue; for (const o of j.monstruos) if (o !== m && !o.muerto && !o.dueno && Math.hypot(o.x - x, o.y - y) < (o.radio + m.radio) * 1.35) { c += 1.2; break; } if (c < mc) { mc = c; mejor = b; } } return mejor;
}
/** Dos que quedaron hombro con hombro se abren: el que espera da un par de pasos de costado alrededor del héroe, para el lado que se aleja del otro. */
function seAbre(j: Juego, h: Heroe, m: Monstruo, dx: number, dy: number, d: number, dt: number): void {
  const q = m as any; if (m.acc !== 'quieto') { q.abre3 = 0; return; }
  /* nadie que esté esperando se queda entre el héroe y la cámara: lo tapa. Se corre para un lado hasta dejarlo ver */
  let an = Math.atan2(dy, dx) - CAMARA; if (an > Math.PI) an -= 2 * Math.PI; else if (an < -Math.PI) an += 2 * Math.PI; const tapa = Math.abs(an) < (q.abre3 > 0 && q.abreC ? 0.95 : 0.74);
  if (q.abre3 > 0 && q.abreC && !tapa) { q.abre3 = 0; q.abreC = false; q.abreN = j.t + 0.25; return; }
  if (!(q.abre3 > 0) && tapa && (q.abreN ?? -9) <= j.t) { q.abreC = true; q.abreS = (Math.abs(an) < 0.12 ? (m.id % 2 ? 1 : -1) : Math.sign(an)) * (q.abreL ? -1 : 1); q.abre3 = 1.1; }
  if (!(q.abre3 > 0)) { if ((q.abreN ?? -9) > j.t) return; q.abreC = false; let o: Monstruo | null = null; for (const e of j.monstruos) if (e !== m && !e.muerto && !e.dueno && (e.id < m.id || e.acc === 'atacar' || e.acc === 'lanzar') && Math.hypot(e.x - m.x, e.y - m.y) < (e.radio + m.radio) * 1.5) { o = e; break; } if (!o) { q.abreN = j.t + 0.12; return; } q.abreS = dx * (o.y - h.y) - dy * (o.x - h.x) > 0 ? -1 : 1; q.abre3 = 0.6; }
  q.abre3 -= dt; const a = Math.atan2(dy, dx) + (q.abreS * 1.8 * (m.frio > 0 ? 0.6 : 1) * dt) / d, x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; let va = pasable(j.zona, x, y); if (va) for (const e of j.monstruos) if (e !== m && !e.muerto && !e.dueno) { const k = Math.hypot(e.x - x, e.y - y); if (k < (e.radio + m.radio) * 1.05 && k < Math.hypot(e.x - m.x, e.y - m.y)) { va = false; break; } }
  if (!va) { q.abre3 = 0; q.abreN = j.t + 0.6; if (q.abreC) q.abreL = !q.abreL; return; } m.x = x; m.y = y; m.camino = null; m.acc = 'caminar'; if (q.abre3 <= 0) q.abreN = j.t + 0.25;
}
/** Después del turno de todos: el que quedó encima del héroe se aparta caminando. */
export function daAire(j: Juego, dt: number): void {
  const h = j.heroe; if (!conAire() || h.muerto || h.salto || j.zona.tipo === 'pueblo') return;
  for (const m of j.monstruos) { const dx = m.x - h.x, dy = m.y - h.y; if (dx > 3 || dx < -3 || dy > 3 || dy < -3) continue; const q = m as any; if (ocupado(m)) { q.aire3 = 0; continue; }
    const c = m.radio + h.radio, d = Math.hypot(dx, dy); if (!(q.aire3 > 0)) { if (d >= c + ENCIMA || (q.aireN ?? -9) > j.t) { if (d >= c + ENCIMA && d < c + 1.3) seAbre(j, h, m, dx, dy, d, dt); continue; } const a = rumbo(j, h, m, c + LIBRE + 0.05); if (a === null) { q.aireN = j.t + 0.4; continue; } q.aire3 = TOPE; q.aireA = a; }
    q.aire3 -= dt; const X = h.x + Math.cos(q.aireA) * (c + LIBRE + 0.05), Y = h.y + Math.sin(q.aireA) * (c + LIBRE + 0.05), ex = X - m.x, ey = Y - m.y, L = Math.hypot(ex, ey); if (d >= c + LIBRE || L < 0.08 || q.aire3 <= 0) { q.aire3 = 0; q.aireN = j.t + 0.35; continue; }
    const s = Math.min(L, Math.max(VA, m.vel * 0.7) * (m.frio > 0 ? 0.6 : 1) * dt), x = m.x + (ex / L) * s, y = m.y + (ey / L) * s; if (!pasable(j.zona, x, y)) { q.aire3 = 0; q.aireN = j.t + 0.4; continue; } m.x = x; m.y = y; m.camino = null; if (m.acc !== 'herido') m.acc = 'caminar'; /* (al que le están pegando lo lleva el golpe) */
  }
}
