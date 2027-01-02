// Un pedazo de Hrimgard para el taller (no está en el viaje ni en el juego): nieve honda, el camino pisado, pizarra que asoma, una poza helada, el farallón, fuegos y rastros de antes. Se abre en el banco con `zona=a4_prueba`, y es la muestra de cómo se pide una tierra nevada
// (`nieve` en el tema, `extra.rastros` en el plano; nieve3d.ts). `__horaN` (antes de abrir): 0 la hora azul, 1 el último sol rasante, 2 la noche con aurora.
import type { DefZona } from '../../mundo/zona';
import { ZONAS } from '../../mundo/actos';
import { TEMAS, type Tema3D } from '../temas3d';
import { PISA } from '../rastro3d';
import type { Caminata } from '../nieve3d';
import { CAPAS_NORTE, luzNorte } from './norte';
import { Plano, type P2 } from './plano';
import { PLANOS } from './index';

export { CAPAS_NORTE, luzNorte };
export const TEMA: Tema3D = { forma: 'campo', capas: CAPAS_NORTE, pisos: [[[0, 1]], [[1, 1], [0, 0.72, 1]], [[2, 1], [0, 0.86, 1]], [[3, 1], [0, 0.8, 1]], [[4, 1], [0, 0.55, 1]], [[5, 1.3]]], sube: 6.5, hondo: 11, deshace: 2.6, charcos: 0, libro: 'monte', mojado: 0.08, lluvia: false, hierba: false, nieve: { capas: [0], bajo: 2, hielo: [5], viento: 24, placas: 0.30, corre: 0.5, cae: 0.5, posa: 0.95, desde: 0.46, pega: 0.6, destella: 0.6, adentro: 1 }, amb: (A) => luzNorte(A, (globalThis as any).__horaN ?? 0) };
const NIEVE = 0, CAMINO = 1, PIZARRA = 2, TURBA = 3, LAJAS = 4, HIELO = 5;
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a4_prueba', '', semilla, { W: 110, H: 100 }); p.camara('C', 48, 52, 20, NIEVE, { an: 1.25 }).camara('N', 70, 30, 14, PIZARRA).tunel([[56, 42], [64, 36]], 13, NIEVE).camara('H', 32, 70, 11, NIEVE).tunel([[40, 62], [34, 68]], 12, NIEVE).camara('E', 86, 54, 12, TURBA).tunel([[64, 52], [78, 54]], 12, NIEVE);
  p.disco([32, 70], 7.4, 1, HIELO); p.disco([75, 27], 5, 1, LAJAS); p.circulos.length = 0; p.senda([[14, 60], [30, 56], [46, 54], [60, 52], [80, 54], [96, 52]], 3.0, CAMINO); p.senda([[52, 50], [60, 40], [70, 31]], 2.4, CAMINO); p.roer(1.4, 1);
  p.cuestas([[[48, 52], 0], [[40, 44], 0.9], [[32, 70], -1.1], [[70, 30], 3.2], [[62, 38], 1.7], [[86, 54], -0.8], [[56, 62], -0.7]] as [P2, number][]); p.entrada('centro', [50, 54]); p.lugar('C', 12, ['El pedazo de prueba', 'The test patch']);
  p.pon('camp_fogata', 'grande', [57, 47]); p.pon('par_farol', 'encendido', [72, 34]); p.pon('camp_carreta_g', 'cubierta', [41, 42]); p.pon('camp_lena_g', 'pila', [61, 45]); p.pon('cem2_cruz_madera', 'torcida', [66, 50]); p.pon('par_santuario', 'cruz', [80, 48]); p.pon('camp_empalizada', 'x', [46, 38]); p.pon('camp_sacos_g', 'pila', [38, 47]);
  const R: Caminata[] = [{ por: [[18, 46], [30, 43], [41, 46], [50, 44], [58, 41], [64, 36], [69, 32]], semilla: 3, paso: 0.95, hondo: 0.9 }, { por: [[18, 47], [30, 44.2], [40, 47.2], [46, 47]], semilla: 5, paso: 0.9, borracho: 0.16 }, { por: [[40, 62], [46, 57], [52, 56.6], [60, 58], [66, 57]], forma: PISA.pie, an: 0.07, la: 0.13, paso: 0.46, abre: 0.08, hondo: 0.24, semilla: 9 }, { por: [[60, 62], [54, 60], [47, 61], [40, 58], [34, 52]], forma: PISA.pata, an: 0.14, la: 0.16, paso: 0.62, abre: 0.10, semilla: 11, hondo: 0.7 }]; p.extra.rastros = R; p.pelea([62, 56], [['bandido', 3]], { r: 5, hace: 'fuego' } as any); p.mec('tibio', [66, 50], { id: 'prueba_cruz', dato: { r: 2.4, tarda: 3, alto: 1.2 } }); p.extra.fauna = undefined; return p;
}
/** La abre en el taller. */
export function abre(): void { const Z = ZONAS as any; if (Z.a4_prueba) return; TEMAS.a4_prueba = TEMA; PLANOS.a4_prueba = plano; Z.a4_prueba = { ...Z.a4_picos, id: 'a4_prueba', nombre: ['Un pedazo de Hrimgard', 'A piece of Hrimgard'], salidas: [], jefe: undefined, extra: undefined }; }
