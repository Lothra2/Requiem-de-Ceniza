// Un claro de la Selva de Yhuantl, para el taller (no está en el viaje ni en el juego): los tres árboles que mandan, los de media altura, el muro verde y sitio para pelear adentro. Se abre en el banco con `zona=a3_claro`.
// Es también la muestra de cómo se pide una selva: todo sale de `p.extra.selva` (selva3d.ts).
import type { DefZona } from '../../mundo/zona';
import { ZONAS } from '../../mundo/actos';
import { TEMAS, capasCon, type Tema3D } from '../temas3d';
import { Plano, type P2 } from './plano';
import { PLANOS } from './index';
import type { ObraSelva } from '../selva3d';

/** La luz de media mañana debajo de las copas: poca que venga de todos lados, y el sol en tajadas. La usa la Selva entera. */
export const LUZ_SELVA: Tema3D['amb'] = (A) => { A.lunaD.set(0.58, 0.74, -0.33).normalize(); /* (desde atrás y a la derecha: las hojas se ven encendidas y los haces cruzan la pantalla) */ A.lunaC.setRGB(2.9, 2.5, 1.68); A.cielo.setRGB(0.25, 0.38, 0.335); A.suelo.setRGB(0.1, 0.125, 0.08); A.relleno.setRGB(0.38, 0.48, 0.38); A.niebla.den = 0.0165; A.niebla.alto = 8; A.largoAire = 16; A.niebla.ruido = 0.45; A.niebla.luna = 0.3; A.niebla.c.setRGB(0.006, 0.014, 0.012); A.lluvia = 0; A.exp = 1.4; A.sat = 1.08; A.vin = 0.6; A.espejo = 0.5; A.bajo.set(-60, -90, 0); A.alcance = 110; };
export const TEMA: Tema3D = { forma: 'campo', capas: capasCon({ 0: 'hojarasca', 3: 'musgo_sombra', 4: 'losa_cripta' }), pisos: [[[0, 0.6], [3, 1.1, 1], [1, 1.05, 1]], [[1, 1], [2, 0.8, 1], [0, 0.55, 1]], [[3, 1], [0, 0.5, 1]], [[4, 1], [3, 0.75, 1]]], sube: 2.4, hondo: 2.6, deshace: 3, charcos: 0.8, libro: 'muelle', mojado: 0.62, lluvia: false, hierba: false, ventana: [84, 100], amb: LUZ_SELVA };
const HOJAS = 0, BARRO = 1, MUSGO = 2;
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_claro', '', semilla, { W: 84, H: 84 }), C: P2 = [42, 42];
  p.camara('C', 42, 42, 14, HOJAS).tunel([[52, 34], [62, 27], [74, 20]], 6, BARRO).tunel([[34, 54], [28, 64], [18, 74]], 6, BARRO).camara('L', 24, 40, 7, MUSGO).tunel([[30, 42], [24, 40]], 6, HOJAS); p.senda([[74, 20], [54, 34], [44, 44], [34, 54], [18, 74]], 3.4, BARRO); p.roer(1.2, 1);
  p.cuestas([[[24, 38], 1.5], [[36, 30], 0.9], [[74, 20], 0.7], [[18, 74], -0.5], [C, 0]] as [P2, number][]);
  for (const [x, y, w, h] of [[32, 34, 4, 4], [45, 27, 4, 4]]) p.rect(x, y, w, h, 5); for (let k = -1; k < 12; k++) p.rect(Math.round(21 + k * 0.81), Math.round(47.5 - k * 0.58), 2, 2, 5); // (el pie de los dos que mandan, y el caído atravesado)
  p.entrada('centro', [43, 44]); p.lugar('C', 12, ['El claro de la ceiba', 'The Ceiba Clearing']);
  p.extra.selva = { arboles: [{ que: 'ceiba', x: 34, y: 36, giro: 0.4, sem: 4 }, { que: 'matapalo', x: 47, y: 29, giro: 1.9, sem: 3 }, { que: 'caido', x: 21, y: 48, giro: 0.62, sem: 2, largo: 12.5 }, { que: 'yarumo', x: 57, y: 37, alto: 9.8, sem: 2 }, { que: 'helechon', x: 40.5, y: 28, alto: 4.4, sem: 3 }, { que: 'helechon', x: 55, y: 46, alto: 3.4, sem: 5 }, { que: 'arbolon', x: 60, y: 33, alto: 16, giro: 0.6, sem: 5 }, { que: 'arbolon', x: 59, y: 41, alto: 14.5, giro: 2.2, sem: 7 }], piedras: [[38.6, 38.4, 1.1], [31.4, 40.6, 0.9], [50.6, 31.8, 1], [37.2, 33, 1.3]], bloques: [[46.4, 33.4, 1.9, 0.42, 1.25, 0.5], [49.4, 32.9, 1.1, 0.5, 0.62, 0.62], [44.2, 34.9, 1.5, 0.5, 0.34, 0.5]], ralo: [{ x: 43, y: 43, r: 5 }], hongos: [[36.4, 41.6], [50.8, 36.4], [30.2, 50.4]], orquideas: [[46.2, 33.4, 1.24], [31.4, 40.6, 0.55], [37.2, 33, 0.8]], sogas: [30, 10], dosel: 1.2, soles: [[45, 43, 2.6], [37.5, 39.5, 1.2], [31.5, 38.4, 2.2], [44.8, 31.2, 2.8], [26, 46, 3.4], [54, 37, 1], [33, 55, 1]] } as ObraSelva;
  p.pelea([48, 40], [['arana_cueva', 3]], { r: 6 } as any); p.extra.fauna = undefined; return p;
}
/** La abre en el taller. */
export function abre(): void { const Z = ZONAS as any; if (Z.a3_claro) return; TEMAS.a3_claro = TEMA; PLANOS.a3_claro = plano; Z.a3_claro = { ...Z.a3_selva, id: 'a3_claro', nombre: ['El claro', 'The clearing'], salidas: [], jefe: undefined, extra: undefined }; }
