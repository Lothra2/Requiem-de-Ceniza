// Lo que de pie no se oye (2 ene 2027). Al que se queda sentado un rato (catorce segundos) le llega algo del sitio que estaba ahí todo el tiempo, muy bajito. Uno por pueblo, nadie lo explica y no da nada. Si se para, se calla.
//   - **Refugio**: Lys cuenta nueve en voz alta y los catres son once. Desde el banco se oyen dos respiraciones de más, cada una a su paso, y al rato una sola.
//   - **Oasis**: alguien saca agua del pozo: la cadena, el balde que llega abajo, las gotas. No hay nadie.
//   - **Muelle**: debajo de las tablas contestan el tambor. Dos golpes, y esperan.
//   - **Fortín**: el banco cruje al lado de uno, como cuando alguien más se sienta. Un aire que se suelta, y de la montaña, lejos, la nana.
// Son tomas que ya estaban. Lo llama sentarse3d.ts en cada cuadro.
import { Sonido } from '../audio/sonido';
import { sonarEn, type Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import type { Asiento } from './sentarse3d';

const DESDE = 14, rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** [segundo desde que empieza, qué] y cada cuánto vuelve. */
type Voz = { cada: number; L: [number, (M: Mundo3D, j: Juego, s: Asiento, n: number) => void][] };
const de = (id: string, x: number, z: number, vol: number, tono: number) => (_M: Mundo3D, j: Juego) => sonarEn(j, id, x, z, vol * rnd(0.9, 1.1), tono * rnd(0.97, 1.03));
/** Al lado de uno, del lado libre del banco. */ const alLado = (s: Asiento, d: number): [number, number] => [s.x - Math.cos(s.giro) * d, s.z + Math.sin(s.giro) * d];
const punto = (M: Mundo3D, letra: string, x: number, z: number): [number, number] => { const q = (M.z as any).lugares?.find?.((l: any) => l.letra === letra); return q ? [q.cx ?? x, q.cy ?? z] : [x, z]; };
const VOCES: Record<string, Voz> = {
  a1_refugio: { cada: 11, L: [0, 1, 2, 3].flatMap((i): Voz['L'] => [[i * 2.9, (_M, j, s, n) => { if (n < 3) sonarEn(j, 's_respiro', s.x - 7, s.z - 5, 0.3, 0.78); }], [i * 2.1 + 0.8, (_M, j, s) => sonarEn(j, 's_respiro', s.x - 8, s.z - 3, 0.26, 1.06)]]) },
  a2_oasis: { cada: 27, L: [[0, (M, j, s) => { const [x, z] = punto(M, 'O', s.x - 8, s.z + 8); de('s_cadena', x, z, 0.3, 0.72)(M, j); }], [1.5, (M, j, s) => { const [x, z] = punto(M, 'O', s.x - 8, s.z + 8); de('s_cadena', x, z, 0.24, 0.66)(M, j); }], [3.4, (M, j, s) => { const [x, z] = punto(M, 'O', s.x - 8, s.z + 8); de('s_chapuzon', x, z, 0.22, 0.6)(M, j); }], ...[5.2, 6.5, 7.9, 9.8, 12.4].map((t): Voz['L'][0] => [t, (M, j, s) => { const [x, z] = punto(M, 'O', s.x - 8, s.z + 8); de('s_gota', x, z, 0.3, 0.7)(M, j); }])] },
  a3_muelle: { cada: 13, L: [[0, (M, j, s) => de('toc_ataud', s.x + 0.6, s.z + 0.6, 0.26, 0.62)(M, j)], [0.42, (M, j, s) => de('toc_ataud', s.x + 0.6, s.z + 0.6, 0.34, 0.58)(M, j)], [6.8, (M, j, s, n) => { if (n % 2) de('s_burbuja', s.x + 0.8, s.z + 0.8, 0.2, 0.7)(M, j); }]] },
  a4_fortin: { cada: 31, L: [[0, (_M, _j, s, n) => { if (!n) Sonido.efecto('s_madera', { vol: 0.2, tono: 0.84 }); void s; }], [1.9, (M, j, s) => { const [x, z] = alLado(s, 1.1); de('s_respiro', x, z, 0.26, 0.9)(M, j); }], [6.5, () => Sonido.efecto('jefe_nana', { vol: 0.1, tono: 0.8 })], [14, (M, j, s) => { const [x, z] = alLado(s, 1.1); de('s_respiro', x, z, 0.2, 0.86)(M, j); }]] },
};
let u = -1;
/** `t`: segundos que lleva sentado. */
export function oye(M: Mundo3D, j: Juego, s: Asiento, t: number, dt: number): void {
  const V = VOCES[M.z.id]; if (!V || (globalThis as any).__sinOyeSentado) return; if (t <= dt * 1.5) u = -1; const a = t - DESDE; if (a < 0) return; const n = Math.floor(a / V.cada), f = a - n * V.cada, f0 = u < 0 ? -1 : u - n * V.cada; u = a; for (const [q, hace] of V.L) if (f0 < q && f >= q) hace(M, j, s, n);
}
