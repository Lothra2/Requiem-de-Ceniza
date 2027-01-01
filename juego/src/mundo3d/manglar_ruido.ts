// El ruido de siempre, de 0 a 1, para tallar y para pintar la luz del Manglar (aparte, así la luz no carga con todo lo tallado).
const hz = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, mz = (a: number, b: number, t: number) => a + (b - a) * t;
export const ru = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return mz(mz(hz(i, j), hz(i + 1, j), u), mz(hz(i, j + 1), hz(i + 1, j + 1), u), v); };
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** El agua que queda entre la turba: charcas, y los hilos que las juntan (0 seco, 1 agua). Una sola cuenta para el piso, lo que le crece en la orilla y el reflejo de las luciérnagas. */
export const charcoEn = (x: number, z: number) => { const n = ru(x * 0.155 + 5, z * 0.155) * 0.7 + ru(x * 0.39, z * 0.39 + 9) * 0.3, h = Math.abs(ru(x * 0.083 + 31, z * 0.083) * 0.72 + ru(x * 0.24 + 7, z * 0.24) * 0.28 - 0.5); return Math.max(ss(0.55, 0.66, n), 0.92 * ss(0.042, 0.014, h)); };
