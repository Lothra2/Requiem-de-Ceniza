// La luz del Fortín vestido: la del norte (mapas/norte.ts) con la luna corrida. En gris venía de costado y por detrás, y todos los frentes quedaban en negro; acá entra de la izquierda y un poco de adelante, rasante, así que de cada tepe, cada tabla y cada trenza se ve el relieve y la sombra cae para el cerro.
import type { Ambiente } from './luz';
import { luzNorte } from './mapas/norte';

/** De un rumbo de la pantalla (a la derecha, hacia acá, para arriba) al del mapa. */
const rumbo = (A: Ambiente, a: number, b: number, h: number) => A.lunaD.set((a + b) * Math.SQRT1_2, h, (b - a) * Math.SQRT1_2).normalize();
export function luzFortin(A: Ambiente, hora = 0): void {
  luzNorte(A, hora); if ((globalThis as any).__fortinGris) return;
  if (hora === 2) { rumbo(A, -0.66, 0.5, 0.6); A.lunaC.setRGB(0.105, 0.155, 0.27); A.relleno.setRGB(0.062, 0.094, 0.14); }
  else { rumbo(A, -0.68, 0.52, 0.56); A.lunaC.setRGB(0.36, 0.49, 0.78); A.cielo.setRGB(0.098, 0.152, 0.266); A.relleno.setRGB(0.132, 0.176, 0.272); }
}
