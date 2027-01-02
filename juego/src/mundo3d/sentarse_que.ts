// Lo que de sentarse tienen que saber los demás, aparte para no cerrar un círculo (sentarse3d.ts lleva a guardia3d.ts, y ese a armas3d.ts).
/** Los movimientos de sentarse: en ellos manda lo que dice el movimiento, no la postura de cada arma. */
export const SIENTA = /^(sentarse|sentado|pararse|arrima|trono)/;
/** El escudo de los que no lo llevan cosido, apoyado al lado mientras uno está sentado: dónde, cómo y cuánto (lo pone sentarse3d.ts en el cuerpo, lo lee `cubre` en armas3d.ts). */
export interface Apoyo3 { w: number; p: [number, number, number]; q: [number, number, number, number] }
