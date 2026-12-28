// La cámara del mundo en 3D: la misma vista del juego (30° sobre el piso, en diagonal), pegada a puntos enteros del dibujo para que nada hierva al caminar.
import * as T from 'three';
import { A_CAMARA, PPC, PUNTOS_ALTO } from './medidas';
/** Del mundo a puntos del dibujo (los del juego: 16 por celda en diagonal, 8 hacia abajo). */
export const isoDe = (x: number, y: number, z: number): [number, number] => [(x - z) * 16, (x + z) * 8 - y * PUNTOS_ALTO];
export interface Encuadre { /** la esquina: a qué punto del mundo dibujado corresponde el centro de la imagen */ sx: number; sy: number; /** lo que falta para el sitio exacto (menos de medio punto): se corre la imagen entera */ rx: number; ry: number; pix: [number, number] }
/** Pone la cámara mirando a un sitio. `zoom` 1 es un punto por punto. */
export function encuadra(cam: T.OrthographicCamera, x: number, y: number, z: number, w: number, h: number, largo = 200): Encuadre {
  const [ix, iy] = isoDe(x, y, z), ex = w % 2 ? 0.5 : 0, ey = h % 2 ? 0.5 : 0, sx = Math.round(ix - ex) + ex, sy = Math.round(iy - ey) + ey, a = sx / 16, b = sy / 8, px = (a + b) / 2, pz = (b - a) / 2;
  cam.left = -w / 2 / PPC; cam.right = w / 2 / PPC; cam.top = h / 2 / PPC; cam.bottom = -h / 2 / PPC; cam.near = 0.5; cam.far = largo; cam.position.set(px, 0, pz).addScaledVector(A_CAMARA, largo * 0.5); cam.up.set(0, 1, 0); cam.lookAt(px, 0, pz); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  return { sx, sy, rx: ix - sx, ry: iy - sy, pix: [(((sx - w / 2) % 4) + 4) % 4, (((-(sy + h / 2)) % 4) + 4) % 4] };
}
