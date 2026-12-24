// Ahorro automático (rendimiento, 22 dic 2026). En el teléfono y el iPad, si el juego va trabado varios segundos seguidos (menos de unos
// 25 cuadros por segundo), baja de a un escalón lo cosmético de los enemigos, que es lo que más pesa en una pelea grande, y lo devuelve
// cuando el aparato vuelve a ir sobrado. El héroe, los jefes y los élites no pierden nada.
//   escalón 1: los enemigos comunes echan una sola sombra (la de la luz más fuerte) y reciben el filo de una sola luz
//   escalón 2: además los comunes van sin filo de luz ni realce
// No se guarda nada. En PC no actúa (`__ahorroAuto = true` lo enciende igual, para probar). `__ahorroFijo` lo apaga del todo y
// `__ahorroNivel = 0|1|2` fija el escalón (pruebas).
import { E } from './lienzo';

let nivel = 0, ema = 16.7, tMal = 0, tBien = 0, ult = 0, espera = 6000;
const W = window as any;

/** Una vez por cuadro, con el reloj del cuadro. `jugando`: solo cuenta dentro del juego (los menús y las cargas no). */
export function cuadroAhorro(ahora: number, jugando: boolean) {
  const dt = ahora - ult; ult = ahora;
  if (!jugando || !(E.tactil || W.__ahorroAuto) || W.__ahorroFijo) { if (nivel) nivel = 0; tMal = tBien = 0; ema = 16.7; return; }
  if (dt <= 0 || dt > 400) { tMal = tBien = 0; return; } // (pestaña en segundo plano, una carga: no es el ritmo del juego)
  ema = ema * 0.94 + dt * 0.06;
  if (ema > 40) { tMal += dt; tBien = 0; } else if (ema < 22) { tBien += dt; tMal = 0; } else { tMal = 0; tBien = 0; }
  if (tMal > 3000 && nivel < 2) { nivel++; tMal = 0; }
  // (subir de vuelta cuesta cada vez más: si al devolver lo cosmético vuelve a trabarse, no anda prendiendo y apagando)
  else if (tBien > espera && nivel > 0) { nivel--; tBien = 0; espera = Math.min(60000, espera * 2); }
}
/** Al cambiar de zona se empieza de nuevo (otra zona, otra carga). */
export function reiniciarAhorro() { nivel = 0; tMal = tBien = 0; ema = 16.7; espera = 6000; }
/** El escalón de ahorro de este cuadro (0 nada). */
export function ahorro(): number { const f = W.__ahorroNivel; return typeof f === 'number' ? f : nivel; }
/** El escalón para un cuerpo: el héroe, sus aliados, los élites y los jefes no ahorran. */
export function ahorroDe(e: { tipo?: string; calidad?: number; dueno?: unknown }): number {
  const n = ahorro();
  // (24 dic 2026, las aldeas vivas: en el teléfono la gente sin nombre va con una sola sombra y el filo de una sola luz, y los animales chicos sin filo; en el PC, solo los animales.
  //  Son catorce a dieciséis cuerpos más por pueblo. `__vecinosCaros` los pinta como a todos)
  if ((e as any).vecino && !W.__vecinosCaros) return Math.max(n, (e as any).a?.bicho ? (E.tactil ? 2 : 1) : E.tactil ? 1 : 0);
  if (!n) return 0;
  return e.tipo === 'monstruo' && !(e.calidad && e.calidad > 0) && !e.dueno ? n : 0;
}
W.__ahorro = () => ({ nivel, ema: +ema.toFixed(1), espera });
