// Lo que comparten las tierras de Hrimgard: sus pinturas y la luz según la hora (notas/acto4_3d.md, «Luz y color»). Va suelto para que cualquiera lo pida sin traerse el mapa de prueba.
import * as T from 'three';
import { capasCon } from '../temas3d';
import type { Ambiente } from '../luz';

export const CAPAS_NORTE = capasCon({ 0: 'nieve', 1: 'nieve_sucia', 2: 'pizarra', 3: 'turba_helada', 4: 'lajas_vel', 5: 'hielo', 7: 'roca_pizarra', 9: 'turba_muro', 10: 'tablas_negras', 11: 'hielo_cortado', 12: 'piedra_seca', 13: 'cuero_foca', 14: 'tablas_negras' });
/** La luz del norte, según la hora (notas/acto4_3d.md, «Luz y color»): la nieve devuelve casi todo lo que le llega, así que acá el ojo se cierra y lo que dibuja es la sombra azul. */
export function luzNorte(A: Ambiente, hora = 0): void {
  (A.devuelve ??= new T.Color()).setRGB(...((hora === 1 ? [0.78, 0.62, 0.57] : hora === 2 ? [0.3, 0.35, 0.455] : [0.96, 0.94, 1.1]) as [number, number, number])); A.lluvia = 0; A.barranco = 1.1; A.vin = 0.42; A.negro = 0.008; A.sat = 1.08; A.niebla.den = 0.016; A.niebla.alto = 2.2; A.niebla.ruido = 0.9;
  if (hora === 1) { A.lunaD.set(-0.74, 0.30, 0.36).normalize(); A.lunaC.setRGB(1.62, 0.86, 0.44); A.cielo.setRGB(0.15, 0.225, 0.40); A.suelo.setRGB(0.10, 0.12, 0.18); A.relleno.setRGB(0.13, 0.17, 0.28); A.niebla.luna = 0.24; A.niebla.c.setRGB(0.10, 0.11, 0.17); A.exp = 1.02; A.somb.setRGB(-0.006, 0.0, 0.022); A.altas.setRGB(0.03, 0.01, -0.02); }
  else if (hora === 2) { A.lunaD.set(-0.5, 0.74, 0.46).normalize(); A.lunaC.setRGB(0.085, 0.125, 0.225); A.cielo.setRGB(0.034, 0.058, 0.098); A.suelo.setRGB(0.026, 0.042, 0.062); A.relleno.setRGB(0.055, 0.085, 0.125); A.niebla.luna = 0.1; A.niebla.c.setRGB(0.03, 0.06, 0.08); A.exp = 1.3; A.aurora = 0.66; A.somb.setRGB(-0.006, 0.004, 0.018); A.altas.setRGB(-0.004, 0.012, 0.006); }
  else { A.lunaD.set(-0.62, 0.62, 0.42).normalize(); A.lunaC.setRGB(0.31, 0.45, 0.76); A.cielo.setRGB(0.105, 0.165, 0.29); A.suelo.setRGB(0.07, 0.092, 0.14); A.relleno.setRGB(0.115, 0.155, 0.245); A.niebla.luna = 0.12; A.niebla.c.setRGB(0.055, 0.085, 0.135); A.exp = 1.0; A.somb.setRGB(-0.004, 0.0, 0.018); A.altas.setRGB(0.012, 0.006, -0.004); }
}
