// El giro del héroe corriendo o caminando, solo lo que se ve (rama movimiento, 11 dic 2026, "Movimiento vivo", entrega 3).
// La marcha real (mundo.ts, `marchaHeroe`) gira de a 22,5° cada 20 ms y el dibujo la seguía cuadro a cuadro; y cuando el rumbo real
// quedaba a más de 34° del `dir` de la lógica (que gira de a 45°) el dibujo caía al rumbo de 8: saltos de 45° o más de un cuadro al
// otro (t3103, doblar corriendo 2,85 veces un cambio de cuadro). Ahora el rumbo dibujado en 16 va hacia el que toca de a uno, con
// al menos `PASO_S` en cada uno y por el lado más corto. El control, la marcha y la fase de la carrera no cambian.
// `__giroSaltaViejo` vuelve a lo de antes.
const PASO_S = 0.032;
let est: { k: number; t: number; tVisto: number } | null = null;
let kQuieto = -1, tQuieto = -9;
/** Hacia dónde se ve el héroe quieto o pegando (en 16): de ahí arranca el giro al echar a andar. */
export function anotarQuieto(k16: number, t: number) { kQuieto = k16; tQuieto = t; }
export const giroSaltaViejo = () => !!(globalThis as any).__giroSaltaViejo || !!(globalThis as any).__movVivoViejo;
/**
 * El rumbo en 16 que se dibuja este cuadro, dado el que toca (`meta`). `vale(k)`: si ese rumbo tiene cuadros (los impares pueden faltar
 * mientras se pinta el paso fino); si no, se dibuja el par de al lado hacia donde va.
 */
export function rumboDibujado(meta: number, t: number, vale: (k: number) => boolean): number {
  const N = 16;
  if (!est || t - est.tVisto > 0.3 || t < est.tVisto) est = { k: kQuieto >= 0 && t - tQuieto < 0.6 ? kQuieto : meta, t, tVisto: t };
  est.tVisto = t;
  let dif = ((meta - est.k) % N + N + N / 2) % N - N / 2;
  // (media vuelta justa: para el lado que ya venía girando, o a la derecha)
  if (dif === -N / 2) dif = N / 2;
  if (t - est.t > 2 * PASO_S) est.t = t - PASO_S; // (sin ponerse al día de golpe después de un rato quieto en el mismo rumbo)
  // (13 dic, Rick: "camina hacia otro lado" al dar vuelta la palanca: con un giro grande el dibujo se quedaba 0,2 s atrás de la marcha.
  //  Si le faltan 3 rumbos o más alcanza al doble de rápido. `__pivoteViejo` lo de antes)
  const ps = () => (Math.abs(dif) >= 3 && !(globalThis as any).__pivoteViejo ? PASO_S / 2 : PASO_S);
  while (dif !== 0 && t - est.t >= ps()) { est.t += ps(); est.k = (est.k + Math.sign(dif) + N) % N; dif -= Math.sign(dif); }
  let k = est.k;
  if (!vale(k)) { const s = dif !== 0 ? Math.sign(dif) : 1; k = (k + s + N) % N; if (!vale(k)) k = (est.k - s + N) % N; }
  return k;
}
