// El teléfono en pelea (revisión de Fable, tanda 1, 19 dic 2026). La revisión jugó en el teléfono acostado (844 x 390) y vio la pelea
// pegada a la fila de botones de arriba: los pies del héroe al 38 % del alto, lo que viene del norte se veía cuando ya estaba encima y los
// números de daño quedaban bajo los botones. Acá vive lo que decide el teléfono en pelea; el dibujo está en hud_tactil.ts:
//  - el encuadre: el héroe con los pies cerca del medio del alto (`altoHudTactil`, lo usa main.ts con fijarAltoHud);
//  - cuándo hay pelea (`pasoPelea`, suavizado: entra en 0,25 s y se va 2,5 s después de lo último) y cuándo hay un jefe despierto;
//  - la fila de arriba que se recoge en un solo botón en pelea y se abre con un toque unos segundos (`filaAbierta`, `abrirFila`).
// Solo en el teléfono (táctil y con el lado corto de menos de 500 puntos): el PC y el iPad no cambian. Nada se guarda.
// `__movilPeleaViejo` vuelve a todo lo de antes; `__encuadreViejo` solo al encuadre, `__filaRecogidaVieja` solo a la fila y la misión.
import type { Juego } from '../juego/mundo';
import { hudPintado } from './hud_piezas';

const G = globalThis as any;
/** ¿Es un teléfono? Táctil de verdad (puntero grueso) y el lado corto de menos de 500 puntos. */
export const esTelefono = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 500;
export const movilViejo = () => !!G.__movilPeleaViejo;
const activo = () => esTelefono() && !movilViejo();
/** (23 dic 2026) Con el HUD pintado el iPad también recoge la fila de arriba en pelea y con un jefe: su barra chocaba con los botones. */
export const recogeAca = () => (esTelefono() || (hudPintado() && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) && !movilViejo();

/**
 * Lo que el encuadre del teléfono da por tapado abajo (en puntos lógicos). 96 es el de siempre: con él los pies del héroe quedaban al
 * 40 % del alto. Con -8 quedan al 51 %: arriba de la cabeza se ven unas cinco casillas en vez de tres y la fila de abajo (el cinturón,
 * los orbes) sigue sin tapar al héroe.
 */
export function altoHudTactil(): number {
  if (!activo() || G.__encuadreViejo) return 96;
  return typeof G.__altoHudMovil === 'number' ? G.__altoHudMovil : -8;
}

const st = { pelea: 0, jefe: 0, t: -1, hasta: -99, jefeHasta: -99, abierta: -99 };
const ahora = () => performance.now() / 1000;
/** ¿Hay un jefe despierto con el héroe cerca? (lo mismo que abre la vista del jefe en main.ts) */
export function jefeDespierto(j: Juego): boolean {
  const jf = j.jefe, h = j.heroe;
  return !!jf && !jf.muerto && !h.muerto && Math.hypot(jf.x - h.x, jf.y - h.y) < 22 && j.monstruos.includes(jf);
}
/** Una vez por cuadro (desde el HUD táctil): mide si hay pelea y suaviza. */
export function pasoPelea(j: Juego) {
  const t = ahora(), dt = st.t < 0 ? 0 : Math.min(0.1, Math.max(0, t - st.t)); st.t = t;
  const h = j.heroe; let cerca = false;
  if (!h.muerto && j.zona.tipo !== 'pueblo') {
    if (j.t - (h.tCombate ?? -99) < 3) cerca = true;
    else for (const m of j.monstruos) { if (m.muerto || (m as any).dueno || m.tipo !== 'monstruo' || m.estado !== 'perseguir') continue; if (Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 16 && Math.hypot(m.x - h.x, m.y - h.y) < 11) { cerca = true; break; } }
  }
  const jefe = jefeDespierto(j);
  if (cerca || jefe) st.hasta = t + 2.5;
  if (jefe) st.jefeHasta = t + 1.5;
  const meta = t < st.hasta ? 1 : 0, metaJ = t < st.jefeHasta ? 1 : 0;
  st.pelea += (meta - st.pelea) * Math.min(1, dt / (meta > st.pelea ? 0.25 : 0.45));
  st.jefe += (metaJ - st.jefe) * Math.min(1, dt / (metaJ > st.jefe ? 0.25 : 0.45));
  if (Math.abs(st.pelea - meta) < 0.01) st.pelea = meta; if (Math.abs(st.jefe - metaJ) < 0.01) st.jefe = metaJ;
}
/** Cuánta pelea hay (0 a 1, suavizado) en el teléfono; 0 fuera de él. */
export const kPelea = () => (recogeAca() && !G.__filaRecogidaVieja ? (typeof G.__peleaFija === 'number' ? G.__peleaFija : st.pelea) : 0);
/** Cuánto modo jefe hay (0 a 1) en el teléfono; 0 fuera de él. */
export const kJefe = () => (recogeAca() ? (typeof G.__jefeFijo === 'number' ? G.__jefeFijo : st.jefe) : 0);
/** La fila recogida se abrió con un toque: queda abierta 6 s (o hasta que se toque otra vez el botón). */
export const filaAbierta = () => ahora() < st.abierta;
export function abrirFila(on = true) { st.abierta = on ? ahora() + 6 : -99; }
/** (pruebas) */
G.__movilPelea = () => ({ telefono: esTelefono(), pelea: +kPelea().toFixed(2), jefe: +kJefe().toFixed(2), abierta: filaAbierta(), alto: altoHudTactil() });
