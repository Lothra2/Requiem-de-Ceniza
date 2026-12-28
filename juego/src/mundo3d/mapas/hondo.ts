// Lo más hondo del acto 1, dibujado a mano: los Osarios (una ciudad de huesos con sus barrios, partida por un río que se mueve) y el Pozo de la Brasa (un tiro redondo que baja en tres anillos hasta la que cayó).
// Lo que está tallado por código y lo que hace cada cosa vive en guion_hondo.ts; las paredes de huesos, en osario3d.ts.
import type { DefZona } from '../../mundo/zona';
import { AGUA, BORDE, MURO, PISO, Plano, VACIO, VANO, type P2 } from './plano';

const N = (es: string, en: string): [string, string] => [es, en];
/** A qué alto va cada mancha de piso (la última que se anota manda; lo que nadie anotó queda en 0). Las rampas las pone el plano. */
function alturas(p: Plano) { const L: [number, number, number, number, number, number][] = []; p.extra.altura = (x: number, y: number, rampa: boolean) => { if (rampa) return undefined; for (let k = L.length - 1; k >= 0; k--) { const [a, b, w, h, v, r] = L[k]; if (r ? Math.hypot(x + 0.5 - a, y + 0.5 - b) <= r : x >= a && y >= b && x < a + w && y < b + h) return v; } return 0; }; return { caja: (x: number, y: number, w: number, h: number, v: number) => void L.push([x, y, w, h, v, 0]), disco: (x: number, y: number, r: number, v: number) => void L.push([x, y, 0, 0, v, r]) }; }

/** Catacumbas: los Osarios. */
export function cata1(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'catacumba', '', semilla, { W: 180, H: 160 }), al = alturas(p), RIO = -2.2;
  // el barrio de los monjes: la bajada del claustro, su calle en ele con dos capillas de muertos, y la sala de los que enterraron vivos
  p.sala('E', 8, 60, 20, 22, 0).rect(12, 36, 7, 24, PISO, 0).rect(12, 36, 46, 7, PISO, 0).rect(34, 32, 6, 4, PISO, 0).rect(46, 32, 6, 4, PISO, 0).punto('M', 15, 47).punto('m', 40, 39); p.sala('V', 14, 6, 28, 20, 1).rect(24, 26, 6, 10, PISO, 1); al.caja(8, 0, 50, 83, 4);
  // la plaza, con la reja que da a la entrada y la escalera que baja al río
  p.sala('P', 40, 55, 51, 34, 3).rect(91, 55, 1, 34, BORDE, 3).grada(50, 43, 8, 12, 3).grada(28, 67, 12, 8, 3); al.caja(40, 55, 64, 46, 0); p.sala('N', 58, 6, 18, 18, 1).rect(64, 24, 6, 31, PISO, 1); al.caja(58, 0, 40, 55, 0);
  // el río de huesos: sale de la boca, pasa bajo el puente roto, da la vuelta en el remanso y se va por el canal al sumidero
  p.rect(92, 24, 12, 90, PISO, 2).rect(104, 24, 1, 89, BORDE, 0); al.caja(92, 24, 12, 90, RIO); p.punto('B', 98, 127).disco('B', 14, PISO, 2); al.disco(98, 127, 14.6, RIO); p.rect(110, 122, 44, 10, PISO, 2); al.caja(108, 122, 52, 10, RIO); p.punto('R', 98, 84).punto('r', 98, 40).punto('c', 130, 127);
  p.rect(91, 56, 1, 4, PISO, 3).rect(92, 56, 4, 4, PISO, 3).grada(92, 60, 4, 8, 3); al.caja(91, 56, 5, 4, 0); p.rect(104, 97, 1, 4, PISO, 3).rect(100, 97, 4, 4, PISO, 3).grada(100, 89, 4, 8, 3); al.caja(100, 97, 5, 4, 0);
  for (const [a, b, q] of [[91, 94, 92], [102, 101, 102]] as const) p.rect(a, 74, 3, 4, PISO, 3).rect(b, 73, 1, 6, BORDE, 3).rect(q, 73, 2, 1, BORDE, 3).rect(q, 78, 2, 1, BORDE, 3); al.caja(91, 73, 4, 6, 0); al.caja(101, 73, 4, 6, 0); p.punto('b', 103, 76).punto('a', 92, 76);
  // la boca: por adentro sube a lo que tenía guardado
  p.grada(95, 12, 6, 12, 2).sala('s', 92, 3, 12, 9, 4); al.caja(90, 0, 16, 12, 3);
  // la galería de los arqueros, del otro lado del vacío
  p.rect(82, 16, 9, 32, PISO, 0).rect(91, 16, 1, 32, BORDE, 0).punto('A', 86, 32).rect(76, 17, 6, 4, BORDE, 1); al.caja(82, 16, 10, 32, 1.6); al.caja(76, 17, 6, 4, 0.8);
  // la ribera de los carreteros, la cornisa, y el descanso con la piedra de viaje
  p.rect(105, 14, 9, 74, PISO, 0).rect(105, 60, 16, 41, PISO, 0).punto('Q', 113, 78).punto('g', 109, 36); p.rect(121, 60, 6, 6, PISO, 0).sala('T', 127, 54, 14, 13, 3);
  // el patio del Verdugo, dos escalones más abajo que todo, y su celda
  p.punto('J', 154, 28).disco('J', 22, PISO, 4).rect(114, 22, 12, 7, PISO, 0).grada(126, 22, 8, 7, 0); al.disco(154, 28, 22.8, -2); p.rect(155, 48, 6, 10, PISO, 0).sala('K', 150, 58, 24, 14, 1).grada(141, 60, 9, 6, 0); al.caja(150, 50, 24, 22, -2);
  // la capilla de las siete voces, la calle del canal y el sumidero
  p.rect(121, 88, 10, 7, PISO, 0).sala('C', 131, 78, 31, 26, 3).rect(138, 73, 11, 5, PISO, 3).rect(143, 104, 6, 9, PISO, 3); p.rect(113, 101, 6, 12, PISO, 0).rect(113, 113, 41, 8, PISO, 0).rect(113, 121, 41, 1, BORDE, 0).punto('L', 134, 117).punto('l', 116, 116);
  p.sala('H', 154, 109, 24, 37, 0).rect(154, 122, 6, 10, PISO, 2).rect(154, 121, 6, 1, BORDE, 0).rect(154, 132, 6, 1, BORDE, 0).punto('h', 166, 127).disco('h', 8, VANO); p.rect(146, 121, 4, 1, PISO, 0).rect(146, 122, 4, 3, PISO, 0).grada(138, 122, 8, 3, 0); al.caja(146, 121, 4, 4, 0);
  // los pobres, con su fosa, y la peste, que da al remanso
  p.rect(44, 89, 7, 12, PISO, 1).sala('O', 10, 101, 41, 42, 2).rect(18, 113, 22, 16, PISO, 2).grada(40, 118, 5, 6, 2).punto('o', 29, 121); al.caja(18, 113, 22, 16, -1.8); p.rect(51, 122, 8, 6, PISO, 1).sala('X', 59, 106, 19, 38, 4).rect(78, 124, 3, 6, PISO, 0).grada(81, 124, 5, 6, 0);
  p.salida('a1_abadia2', [8, 71], 'sube', [1, 0], 6).salida('a1_pozo', [166, 142], 'baja', [0, -1], 5);
  p.viaje('T'); p.jefe = { cx: 154, cy: 21, r: 20 }; p.extra.vano = { hondo: 9, negro: [6, 9] };
  void ([MURO, AGUA, VACIO] as number[]); void N; void ([] as P2[]); return p;
}
