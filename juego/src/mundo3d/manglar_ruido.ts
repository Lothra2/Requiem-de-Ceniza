// El ruido de siempre, de 0 a 1, para tallar y para pintar la luz del Manglar (aparte, así la luz no carga con todo lo tallado).
const hz = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, mz = (a: number, b: number, t: number) => a + (b - a) * t;
export const ru = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return mz(mz(hz(i, j), hz(i + 1, j), u), mz(hz(i, j + 1), hz(i + 1, j + 1), u), v); };
