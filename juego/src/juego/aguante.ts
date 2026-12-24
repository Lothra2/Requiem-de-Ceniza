// Aguante (reglas de Diablo 2, 29 nov 2026). Correr gasta y caminar o estar quieto lo repone; con 0 el héroe camina hasta juntar
// un quinto. El máximo sube con la vitalidad y el nivel. En los pueblos no se gasta, y fuera de pelea (5 s sin pegar ni recibir)
// rinde el doble: es para que la carrera pese en la pelea y en la huida, no para frenar el andar por el mundo.
// No se guarda (al cargar sale lleno). `__aguanteViejo` lo apaga (correr sin gastar, como antes).
// `window.__aguanteSube(n, seg?)`: suma n puntos (lo pide la poción de aguante) y, con seg, no se gasta durante esos segundos.
import type { Juego, Heroe } from './mundo';

export const sinAguante = () => !!(globalThis as any).__aguanteViejo;
export const aguanteMax = (h: Heroe) => Math.round(70 + h.d.nivel * 1.2 + (h.c?.vit ?? h.d.vit) * 0.9);
const A = (h: Heroe) => h as any as { aguante?: number; agotado?: boolean; corrio?: boolean; sinGastoT?: number };
export function aguanteDe(h: Heroe): { v: number; max: number; agotado: boolean } {
  const max = aguanteMax(h), a = A(h); if (a.aguante === undefined || a.aguante > max) a.aguante = max;
  return { v: a.aguante, max, agotado: !!a.agotado };
}
/** ¿Puede correr este cuadro? Si se mueve corriendo, queda anotado para gastar. */
export function puedeCorrer(j: Juego, moviendo: boolean): boolean {
  if (sinAguante() || j.zona.tipo === 'pueblo') return true;
  const h = j.heroe, a = A(h); aguanteDe(h);
  if (a.agotado) return false;
  if (moviendo) a.corrio = true;
  return true;
}
let juegoVivo: Juego | null = null;
export function gastoAguante(j: Juego, dt: number) {
  juegoVivo = j;
  const h = j.heroe, a = A(h), { max } = aguanteDe(h);
  const corrio = !!a.corrio; a.corrio = false;
  if (sinAguante() || j.zona.tipo === 'pueblo') { a.aguante = max; a.agotado = false; return; }
  if ((a.sinGastoT ?? 0) > j.t) { a.aguante = Math.min(max, a.aguante! + 30 * dt); a.agotado = false; return; }
  if (corrio && h.acc === 'correr') {
    const pelea = j.t - h.tCombate < 5;
    a.aguante = Math.max(0, a.aguante! - (pelea ? 7 : 3.5) * dt);
    if (a.aguante <= 0) { a.agotado = true; j.numeros.push({ x: h.x, y: h.y, z: 66, txt: j.idi ? 'Winded' : 'Sin aliento', color: '#c8b070', t: 0, chico: true }); }
  } else {
    a.aguante = Math.min(max, a.aguante! + (h.acc === 'caminar' ? 9 : 16) * dt);
    if (a.agotado && a.aguante >= max * 0.2) a.agotado = false;
  }
}
if (typeof window !== 'undefined') (window as any).__aguanteSube = (n: number, seg?: number) => {
  const j = juegoVivo; if (!j) return false; const h = j.heroe, a = A(h), { max } = aguanteDe(h);
  a.aguante = Math.min(max, a.aguante! + Math.max(0, n || 0)); if (a.aguante > max * 0.2) a.agotado = false;
  if (seg && seg > 0) a.sinGastoT = Math.max(a.sinGastoT ?? 0, j.t + seg);
  return true;
};
