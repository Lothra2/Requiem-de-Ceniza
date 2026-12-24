// Los sueños de «La piedra boca abajo» (24 dic 2026): al volver a la partida, uno por carga y en orden (juego/piedra.ts decide cuál; el quinto sale al
// terminar la misión del acto 5). Siempre lo mismo: estás adentro, mirando la madera. Aquí van el pulso, el texto en letra gótica y el sonido (nada
// nuevo: lo que ya hay, bajito y como a través de una tabla). Lo que se ve lo pinta suenos_pintor.ts en un lienzo chico que se pega a puntos enteros.
import { ctx, W, H, E } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { SUENOS } from '../mundo/piedra';
import { Sonido } from '../audio/sonido';
import { IDI, T } from './comun';
import { medirGotico, textoGotico } from './texto_gotico';
import { alistarSueno, pintarSueno, soltarPintor, CAIDA, CUBRE, GOLPES, GOTAS, LEVANTATES, MANO, PALADAS, PALMA, PARTE, PEDAZO, PRENDE, SUENA, TIRA, T_LADO, T_PECHO, ULTIMA_GOTA, type Lienzo } from './suenos_pintor';

/** Lo que dura: hasta que se apaga la última línea y un segundo más. */
export const duraSueno = (n: number) => { const l = SUENOS[n].lineas; return l[l.length - 1][1] + 1; };
type Suena = [t: number, f: () => void];
const cine = (id: string, vol: number, tono = 1) => () => Sonido.cine(id, { vol, tono }), ef = (id: string, vol: number, tono = 1, pan = 0) => () => Sonido.efecto(id, { vol, tono, pan }), pasos = (vol: number, pan: number) => () => Sonido.paso('tierra', { vol, tono: 0.72, pan, k: 0.6 });
const cada = (de: number, a: number, T0: number, f: () => void): Suena[] => { const l: Suena[] = []; for (let t = de; t < a; t += T0) l.push([t, f]); return l; };
const SONIDOS: Suena[][] = [
  [[0.1, cine('dron_marca', 0.35)], ...GOTAS.map((t, i): Suena => [t + 0.4, ef('s_gota', 0.5, 0.86 + (i % 3) * 0.06, 0.25 - (i % 4) * 0.15)]), [7.5, ef('s_trueno_lejos', 0.5, 0.85)], [ULTIMA_GOTA, ef('s_gota', 0.9, 0.7)], [ULTIMA_GOTA, cine('sub', 0.45)]],
  [...[1.0, 1.62, 2.26, 2.9, 3.55].map((t, i): Suena => [t, pasos(0.42 + i * 0.06, -0.6 + i * 0.2)]), [1.9, ef('s_cadena', 0.18, 1.3, -0.2)], [4.7, ef('s_madera', 0.3, 0.8, 0.3)], ...[5.1, 6.2, 7.3].map((t): Suena => [t, () => Sonido.susurro(0.2, 0.55)]), [MANO + 0.1, ef('s_madera', 0.5, 0.75)], [MANO + 0.25, ef('s_piedritas', 0.3, 1.1)], ...cada(10.5, 12.4, 1.1, cine('latido', 0.4)), [13.0, pasos(0.4, 0.4)], [13.5, pasos(0.3, 0.6)]],
  [...PALADAS.flatMap((t, i): Suena[] => [[t, cine('golpe', 0.4 - i * 0.05)], [t, cine('arena_cae', 0.7)], [t + 0.2, ef('s_piedritas', 0.45, 0.8, i ? 0.35 : -0.35)]]), [5.0, cine('zumbido', 0.4, 1.5)], [PEDAZO - 0.05, cine('brasa_vuela', 0.5)], [10.6, cine('sombra', 0.5)], [CAIDA, cine('golpe', 0.8)], [CAIDA, cine('sub', 0.8)], [CAIDA + 0.1, cine('arena_cae', 0.6)]],
  [[0.5, cine('coro_vesperio', 0.55)], ...cada(0.08, PRENDE - 0.8, T_LADO, cine('latido', 0.3)), ...LEVANTATES.flatMap((t): Suena[] => [[t, () => Sonido.susurro(0, 0.1)], [t, cine('sub', 0.4)], [t + 0.12, ef('s_madera', 0.55, 1.35)], [t + 0.2, ef('s_piedritas', 0.35, 1)]]), ...cada(PRENDE + 0.08, 14.2, T_PECHO, cine('latido', 0.75))],
  [...GOLPES.flatMap((t): Suena[] => [[t, cine('golpe', 0.55)], [t, ef('s_madera', 0.6, 0.9)], [t + 0.05, ef('s_piedritas', 0.4)]]), [PARTE, ef('puerta', 0.8, 0.8)], [PARTE, ef('hueso_cruje', 0.45, 0.6)], [PARTE, cine('golpe', 0.8)], [PARTE + 0.25, cine('canto_alba', 0.6)], [3.0, ef('s_cuervo', 0.3, 0.95, -0.4)], [SUENA, ef('golpe_metal', 0.3, 0.7, -0.3)], [TIRA, ef('s_rafaga', 0.5, 1.1)], [CUBRE, cine('sub', 0.3)], ...cada(8.83, 14, 1.75, cine('latido', 0.45)), [PALMA + 0.3, ef('s_respiro', 0.3)]],
];
/** Los golpes que se sienten en la caja: cuándo, cuánto y cuánto tardan en irse. */
const SACUDE: [number, number, number][][] = [[], [[MANO + 0.1, 0.7, 0.2]], [...PALADAS.map((t): [number, number, number] => [t, 1.5, 0.16]), [CAIDA, 3, 0.35]], LEVANTATES.map((t): [number, number, number] => [t, 1.1, 0.28]), [...GOLPES.map((t): [number, number, number] => [t, 1.8, 0.16]), [PARTE, 3.2, 0.3]]];
/** Lo que se oye de fondo, siempre detrás de la madera (el corte bajo). */
function fondo(n: number, t: number) {
  const l = n === 0 ? [{ k: 'sue', id: 'lluvia', v: 0.5, corte: 750 }, { k: 'sue2', id: 'lluvia_piedra', v: 0.3, corte: 1100 }] : n === 1 ? [{ k: 'sue', id: 'noche', v: 0.3, corte: 900 }, { k: 'sue2', id: 'viento', v: 0.25, corte: 500 }] : n === 2 ? [{ k: 'sue', id: 'viento', v: t < PALADAS[1] ? 0.4 : 0.2, corte: 520 }] : n === 3 ? [{ k: 'sue', id: 'abismo', v: 0.4, corte: 420 }] : [{ k: 'sue', id: 'viento', v: t < PARTE ? 0.2 : t < CUBRE ? 0.6 : 0.3, corte: t < PARTE ? 400 : t < CUBRE ? 6000 : 700 }];
  Sonido.fondo(l);
}

let L: (Lienzo & { cv: HTMLCanvasElement; id: ImageData }) | null = null, cual = -1, ant = 0, cuadro = -1, tFondo = -9, inicio = 0;
/** Dibuja el sueño `n` en el instante `t`. Devuelve true cuando terminó. */
export function dibujarSueno(n: number, t: number): boolean {
  const dur = duraSueno(n); if (cual !== n) { cual = n; ant = 0; cuadro = -1; tFondo = -9; inicio = performance.now(); alistarSueno(n); } if (t < ant) { ant = t; cuadro = -1; tFondo = -9; }
  // (lo que suena, al pasar por su hora: un salto de las pruebas no lo dispara todo junto)
  for (const [q, f] of SONIDOS[n]) if (q > ant && q <= t && t - q < 0.6) { f(); ((window as unknown as { __cineSonados?: string[] }).__cineSonados ??= []).push(`sueno${n + 1}@${q.toFixed(2)}`); }
  ant = t; if (t - tFondo > 0.2 && t < dur - 0.5) { tFondo = t; fondo(n, t); }
  const cv = ctx.canvas, s = Math.max(1, Math.round(Math.min(cv.height / 180, cv.width / 200))), M = 3, w = Math.ceil(cv.width / s) + M * 2, h = Math.ceil(cv.height / s) + M * 2;
  if (!L || L.w !== w || L.h !== h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const id = new ImageData(w, h); L = { w, h, px: id.data, cv: c, id }; cuadro = -1; }
  // (24 cuadros por segundo: es un sueño, y el teléfono respira)
  const f = Math.floor(t * 24); if (f !== cuadro) { cuadro = f; pintarSueno(n, t, L, f, Math.min(1, Math.max(0, t - 0.25) / 1.1, Math.max(0, dur - t) / 0.9), acc.destellos); L.cv.getContext('2d')!.putImageData(L.id, 0, 0); }
  // el pecho que sube y baja, y los golpes
  let dx = Math.sin(t * 0.61) * 0.5, dy = Math.sin(t * 1.42) * 1.15; for (const [q, a, d] of SACUDE[n]) if (t > q && t < q + d * 6) { const k = a * Math.exp(-(t - q) / d) * acc.temblor; dx += Math.sin(t * 71) * k * 0.6; dy += Math.cos(t * 83) * k; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.drawImage(L.cv, 0, 0, w, h, Math.round((Math.max(-M + 0.1, Math.min(M - 0.1, dx)) - M) * s), Math.round((Math.max(-M + 0.1, Math.min(M - 0.1, dy)) - M) * s), w * s, h * s); ctx.restore();
  // lo que se sueña, abajo y al medio como en las películas (ui/director.ts)
  for (const [t0, t1, es, en] of SUENOS[n].lineas) linea(IDI ? en : es, Math.min(1, Math.max(0, (t - t0) / 0.8), Math.max(0, (t1 - t) / 0.6)));
  { const u = (performance.now() - inicio) / 1000, k = Math.max(0, Math.min(1, (u - 3.4) / 1.4)); ctx.save(); ctx.globalAlpha = 0.7 - 0.45 * k; textoGotico(E.tactil ? T('Toca para saltar', 'Tap to skip') : T('Clic o Esc para saltar', 'Click or Esc to skip'), W - 16, H - 9, E.tactil ? 14 : 11, { alin: 'right', tono: 'ceniza' }); ctx.restore(); }
  (window as unknown as { __cineToma?: object }).__cineToma = { id: `sueno${n + 1}`, i: n, tl: t };
  return t >= dur;
}
function linea(s: string, k: number) {
  if (k <= 0 || !s) return; const max = W * 0.86; let tam = Math.max(E.tactil ? 18 : 17, Math.round(H / 29)), ren: string[] = [];
  const partir = () => { ren = []; let a = ''; for (const p of s.split(' ')) { const q = a ? a + ' ' + p : p; if (a && medirGotico(q, tam).w > max) { ren.push(a); a = p; } else a = q; } if (a) ren.push(a); }; partir(); while (ren.length > 2 && tam > 12) { tam--; partir(); }
  const lh = Math.round(tam * 1.25), y0 = Math.round(H - H * 0.075 - ((ren.length - 1) * lh) / 2 + tam * 0.1); ctx.save(); ctx.globalAlpha = k; ren.forEach((r, i) => textoGotico(r, W / 2, y0 + i * lh, tam, { alin: 'center', tono: [232, 222, 204], max, brillo: 0.06 })); ctx.restore();
}
/** Al terminar o saltarlo: calla y suelta lo suyo. */
export function soltarSueno(seg = 0.8) { cual = -1; L = null; soltarPintor(); Sonido.cineCortar(seg); Sonido.fondoFuera(seg); desperto = performance.now(); }
let desperto = 0;
/** Los ojos que se abren: el juego vuelve del negro en casi un segundo. */
export function velaDespertar(jugando: boolean) { if (!desperto) return; const k = 1 - (performance.now() - desperto) / 900; if (k <= 0 || !jugando) { desperto = 0; return; } ctx.save(); ctx.globalAlpha = k * k * (3 - 2 * k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
