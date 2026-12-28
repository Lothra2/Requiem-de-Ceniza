// El banco de pruebas: la lógica del juego de verdad (la misma `actualizar`) con el mundo en 3D, sin HUD ni menús ni sonido, y el reloj en la mano. `banco.cjs` lo maneja por `window.__banco`.
import { separaGrupos } from './separa3d';
import { crearJuego, entrarZona, actualizar, usarHabilidad } from '../juego/mundo';
import * as MU from '../juego/mundo';
import { heroeActo1 } from './demo';
import { entrar3d, m3 } from './escena3d';
import { PUNTOS_ALTO } from './medidas';
import { Entrada3D } from './entrada3d';
import { RAIZ } from './escena3d';
const G = globalThis as any; G.__guardaLienzo = true; const q = new URLSearchParams(location.search);
const B: any = (G.__banco = { listo: false, err: '' }); if (q.has('movil')) G.__m3dMovil = true;
async function armar() { const j = crearJuego(heroeActo1(), 0); if (q.has('semilla')) { const f = G.__plano3d; G.__plano3d = (d: any) => f(d, +q.get('semilla')!); } /* (&semilla=7: la misma zona con otra roca) */ entrarZona(j, q.get('zona') ?? 'a1_paramo', q.get('entrada') ?? 'refugio'); await entrar3d(j.zona); separaGrupos(j); const M = m3.M!; Object.assign(B, { j, M, MU, usar: (id: string, dx: number, dy: number, ob: any = null) => { j.heroe.mana = 9999; j.heroe.recargas = {}; return usarHabilidad(j, id, j.heroe.x + dx, j.heroe.y + dy, ob); }, w: 640, h: 400, cx: 0, cy: 0, sigue: true, listo: true }); for (let i = 0; i < 3; i++) B.paso(33, 1, false); }
/** `ms` de juego en pasos de a lo sumo `p`; solo pinta el último (los demás corren sin tarjeta). */
B.paso = (ms: number, n = 1, pinta = true, p = 33) => { const j = B.j, M = B.M; for (let k = 0; k < n; k++) for (let t = ms; t > 0.5; t -= p) { const dt = Math.min(p, t) / 1000; B.cada?.(j, dt); actualizar(j, dt); const h = j.heroe, sx = (h.x - h.y) * 16 + B.cx, sy = (h.x + h.y) * 8 - M.altura(h.x, h.y) * PUNTOS_ALTO + B.cy - 30; M.mudo = !(pinta && k === n - 1 && t - p <= 0.5); const r = M.dibuja(j, dt, sx, sy, B.w, B.h); if (!M.mudo) { (r.img.getContext('webgl2') as WebGL2RenderingContext).finish(); B.img = r.img; } } };
/** Una hoja: hace `js`, y retrata en cada momento de `ms`. */
B.hoja = (o: { js?: string; ms: number[]; rec?: number[]; cols?: number; mag?: number }) => { if (o.js) B.sale = (0, eval)(o.js); const R = o.rec ?? [0, 0, B.w, B.h], k = o.mag ?? 1, c = document.createElement('canvas'), n = o.ms.length, cols = Math.min(n, o.cols ?? 4); c.width = R[2] * k * cols; c.height = R[3] * k * Math.ceil(n / cols); const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; let a = 0; o.ms.forEach((m, i) => { if (m > a) B.paso(m - a); else B.paso(1); a = m; x.drawImage(B.img, R[0], R[1], R[2], R[3], (i % cols) * R[2] * k, Math.floor(i / cols) * R[3] * k, R[2] * k, R[3] * k); }); return c.toDataURL('image/png'); };
/** La entrada: `B.peli(t)` corre hasta el segundo t y lo pinta (la lógica quieta). */
B.peli = async () => { const M = B.M, j = B.j; B.E = await Entrada3D.arma(M, j, RAIZ); return true; };
B.cuadro = (t: number, paso = 0.05) => { const M = B.M, j = B.j, E = B.E as Entrada3D, h = j.heroe, sx = (h.x - h.y) * 16, sy = (h.x + h.y) * 8 - M.altura(h.x, h.y) * PUNTOS_ALTO - 30; let r: any; do { const dt = Math.min(paso, Math.max(0.001, t - E.t)); M.mudo = E.t + dt < t - 1e-4; E.paso(dt, j); const c = E.acabo ? null : E.encuadra(sx, sy, B.w, B.h); r = M.dibuja(j, dt, sx, sy, B.w, B.h, false, c); } while (E.t < t - 1e-4); (r.img.getContext('webgl2') as WebGL2RenderingContext).finish(); B.img = r.img; };
B.tira = (ts: number[], cols = 3, mag = 1) => { const c = document.createElement('canvas'); c.width = B.w * mag * cols; c.height = B.h * mag * Math.ceil(ts.length / cols); const x = c.getContext('2d')!; x.imageSmoothingEnabled = false; ts.forEach((t, i) => { B.cuadro(t); x.drawImage(B.img, 0, 0, B.w, B.h, (i % cols) * B.w * mag, Math.floor(i / cols) * B.h * mag, B.w * mag, B.h * mag); }); return c.toDataURL('image/png'); };
armar().catch((e) => { B.err = String(e?.stack ?? e); console.error(e); });
