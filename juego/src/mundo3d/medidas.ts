// Las medidas del mundo en 3D (ver FORMATO.md). Una unidad es una celda del juego.
import * as T from 'three';
export const METRO = 2.19;
/** Puntos del dibujo por celda a lo largo del plano de la pantalla (16 por eje del piso, en diagonal). */
export const PPC = 16 * Math.SQRT2;
/** Hacia la cámara desde el piso: 30° de alto, en diagonal. */
export const A_CAMARA = new T.Vector3(1, Math.SQRT2 * Math.tan(Math.PI / 6), 1).normalize();
export const DERECHA = new T.Vector3(1, 0, -1).normalize();
export const ARRIBA = new T.Vector3().crossVectors(A_CAMARA, DERECHA).normalize();
/** Cuánto sube en pantalla una celda de alto. */
export const PUNTOS_ALTO = PPC * Math.cos(Math.PI / 6);
export const G = globalThis as any;
