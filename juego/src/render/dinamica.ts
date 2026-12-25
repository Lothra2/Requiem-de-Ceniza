// La dinámica del golpe (1 dic 2026, rama `dinamica-golpe`, Rick: que los cuerpos se sientan premium, con Diablo 2 como vara).
// Solo lo que se ve (salvo el trastabillar del crítico, en `danar`): no cambia tiempos de golpe, movimiento ni la partida. Dos cosas:
//
// - **Puentes entre acciones** (`puente`, `__sinPuentes`): al pararse, el cuadro de caminar a media zancada saltaba de golpe al
//   reposo, y al arrancar, el reposo saltaba a la zancada que tocara por lo recorrido. Ahora, con cuadros horneados de verdad
//   (nada mezclado, el grano de pixel tal cual): al pararse el paso termina, a lo sumo un cuarto de ciclo hacia adelante, hasta
//   la pose de caminar más parecida al reposo (de 1 a 3 cuadros de 45 ms); al arrancar, el ciclo de caminar empieza en la pose
//   más parecida al reposo que se veía (se corre de fase, el pie sigue clavado porque el corrimiento es de cuadros enteros). Las
//   poses se comparan una vez por par (silueta y luz, alineadas por el ancla). De caminar a pegar, a lo sumo dos cuadros del paso
//   y hasta un tercio del tiempo al impacto (el impacto sale a la misma hora), y al volver al reposo el ciclo del reposo empieza
//   en la pose más parecida a lo último. Recibir un golpe y morir salen al toque, como antes. (Se probó fundir las dos poses punto a punto con el dado de `motor/intermedio.ts`:
//   sin seguir el movimiento se leía como estática de televisor, se descartó.)
// - **Reacción según de dónde viene el golpe** (`reaccion`, `__golpeParejo`): el cuerpo se echa hacia atrás lejos del golpe (las
//   filas se corren a puntos enteros, más arriba más, los pies quedan plantados), el golpe pesado lo empuja un poco más y lo
//   sostiene antes de volver (`__empujeViejo` el empujón de antes, en escena.ts), y el crítico lo hace trastabillar: se va, vuelve
//   pasado del medio y se asienta. Los jefes apenas (un punto, sin trastabillar) y el héroe a la mitad.
import type { Cuadro } from '../motor/assets';
import { relDe, imgDe } from '../motor/assets';
import { relieveActivo } from './luz_gpu';
import { lecturaDe, cuerpoDe, luzPuntos } from '../motor/lectura';
import { anotarMeta, metaDe } from './partes_heroe';

const W = () => window as any;
export const puentesVivos = () => !W().__sinPuentes;
export const reaccionViva = () => !W().__golpeParejo;

// ------------------------------------------------------------------ las fuentes de un cuadro (color, relieve y alto)
type Fuente = { im: CanvasImageSource; x: number; y: number } | null;
const fuentes = (q: Cuadro): [Fuente, Fuente, Fuente] | null => {
  if (!imgDe(q)) return null;
  // (el relieve solo con la luz avanzada: con la clásica no se pide, así no baja nada de más)
  const av = relieveActivo(), rn = q.rel ?? (q.atlas && av ? relDe(q.atlas + '_n') : null), rh = q.alt ?? (q.atlas && av ? relDe(q.atlas + '_h') : null);
  const r = rn ? { im: rn, x: q.rel ? 0 : q.x, y: q.rel ? 0 : q.y } : null, a = rh ? { im: rh, x: q.alt ? 0 : q.x, y: q.alt ? 0 : q.y } : null;
  return [{ im: q.img!, x: q.x, y: q.y }, r, a];
};
const idCuadro = new WeakMap<Cuadro, number>();
let nId = 1;
const idDe = (q: Cuadro) => { let v = idCuadro.get(q); if (!v) { v = nId++; idCuadro.set(q, v); } return v; };

// ------------------------------------------------------------------ cuánto se parecen dos cuadros
/** Lo que se lee de un cuadro una vez: alfa y luz por punto (para comparar poses). */
interface Huella { w: number; h: number; ax: number; ay: number; a: Uint8Array; l: Uint8Array }
const huellas = new WeakMap<Cuadro, Huella | null>();
/** Lo que cuestan las lecturas (pruebas). */
export const medidasLectura = { n: 0, ms: 0, max: 0 };
let lector: CanvasRenderingContext2D | null = null, tic = 0, lecturas = 0, tJuego = 0, ticJ = -1;
function huella(q: Cuadro): Huella | null {
  if (huellas.has(q)) return huellas.get(q)!;
  if (!imgDe(q) || q.w < 2 || q.h < 2) return null;
  // (en un PC con tarjeta el atlas ya lo leyó un hilo aparte, motor/lectura.ts: pedírselo a la tarjeta paraba el juego a esperarla)
  { const L = lecturaDe(q); if (L === null) return null; if (L) { const r = { w: q.w, h: q.h, ax: q.ax, ay: q.ay, a: cuerpoDe(L, q), l: luzPuntos(L, q) }; huellas.set(q, r); return r; } }
  // leer puntos le pide a la tarjeta que los devuelva: como mucho 4 cuadros nuevos por cuadro de pantalla (es una vez por cuadro: lo que no se pudo leer se
  // lee en el próximo cambio, y mientras tanto ese cambio va sin puente)
  // (con el reloj de las pruebas quieto, performance.now no avanza: también cuenta el reloj del juego)
  const ahora = performance.now(); if (ahora - tic > 8 || tJuego !== ticJ) { tic = ahora; ticJ = tJuego; lecturas = 0; }
  if (lecturas >= 4) return null; lecturas++;
  const c = lectorListo().canvas; if (c.width < q.w || c.height < q.h) { c.width = Math.max(c.width, q.w); c.height = Math.max(c.height, q.h); }
  let d: Uint8ClampedArray; const t0 = performance.now();
  try { const L = lector!; L.globalCompositeOperation = 'copy'; L.drawImage(q.img!, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); d = L.getImageData(0, 0, q.w, q.h).data; } catch { huellas.set(q, null); return null; }
  const n = q.w * q.h, a = new Uint8Array(n), l = new Uint8Array(n);
  for (let k = 0; k < n; k++) { a[k] = d[k * 4 + 3] > 96 ? 1 : 0; l[k] = (d[k * 4] * 3 + d[k * 4 + 1] * 5 + d[k * 4 + 2] * 2) / 10; }
  const r = { w: q.w, h: q.h, ax: q.ax, ay: q.ay, a, l }; huellas.set(q, r);
  const ms = performance.now() - t0; medidasLectura.n++; medidasLectura.ms += ms; medidasLectura.max = Math.max(medidasLectura.max, ms);
  return r;
}
/** El lienzo de lectura, armado una vez y leído una vez de entrada (la primera lectura de un lienzo cuesta decenas de ms). */
function lectorListo(): CanvasRenderingContext2D {
  if (!lector) { lector = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; lector.canvas.width = 128; lector.canvas.height = 160; try { lector.getImageData(0, 0, 1, 1); } catch { /* nada */ } }
  return lector;
}
if (typeof document !== 'undefined') setTimeout(() => { try { lectorListo(); } catch { /* nada */ } }, 1500);
/** Distancia entre dos poses, alineadas por el ancla: los puntos donde solo una tiene figura cuentan entero, donde las dos, la
 * diferencia de luz. Sobre la figura de las dos (0 iguales). */
const distancias = new WeakMap<Cuadro, Map<Cuadro, number>>();
export function distanciaPose(A: Cuadro, B: Cuadro): number | null {
  let m = distancias.get(A); const ya = m?.get(B); if (ya !== undefined) return ya;
  const a = huella(A), b = huella(B); if (!a || !b) return null;
  const x0 = Math.min(-a.ax, -b.ax), x1 = Math.max(a.w - a.ax, b.w - b.ax), y0 = Math.min(-a.ay, -b.ay), y1 = Math.max(a.h - a.ay, b.h - b.ay);
  let dif = 0, area = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const xa = x + a.ax, ya2 = y + a.ay, xb = x + b.ax, yb = y + b.ay;
    const ia = xa >= 0 && xa < a.w && ya2 >= 0 && ya2 < a.h ? ya2 * a.w + xa : -1, ib = xb >= 0 && xb < b.w && yb >= 0 && yb < b.h ? yb * b.w + xb : -1;
    const fa = ia >= 0 ? a.a[ia] : 0, fb = ib >= 0 ? b.a[ib] : 0;
    if (!fa && !fb) continue; area++;
    if (fa !== fb) dif += 1; else dif += Math.min(1, Math.abs(a.l[ia] - b.l[ib]) / 90);
  }
  const v = area ? dif / area : 0;
  if (!m) { m = new Map(); distancias.set(A, m); } m.set(B, v); return v;
}

// ------------------------------------------------------------------ los puentes: el paso que termina y el que arranca en fase
const ANDA = new Set(['caminar', 'correr']);
const GOLPEA = new Set(['atacar', 'lanzar', 'especial']);
/** Lo que vuelve al reposo y se puentea (morir, el gesto y lo que surge tienen lo suyo). */
const VUELVE = new Set(['atacar', 'lanzar', 'especial', 'herido']);
interface Estado { acc: string; dir: string; fs: Cuadro[] | null; i: number; q: Cuadro | null;
  /** el paso que termina: los cuadros de caminar que faltan hasta la pose más parecida a lo que sigue, desde cuándo y hasta */
  fin: { fs: Cuadro[]; idx: number[]; t0: number; de: string; hastaT: number } | null;
  /** cuántos cuadros se corre el ciclo de caminar (arranque en fase) o el del reposo (vuelta en fase), y sobre qué lista */
  fase: number; faseFs: Cuadro[] | null; pendienteQ: boolean; tQ: number }
const estados = new WeakMap<object, Estado>();
/** Cuánto dura cada cuadro del paso que termina (s): más rápido que caminar, es asentarse. */
export const PASO_FIN_S = 0.045;
export const medidasPuente = { fines: 0, arranques: 0, vueltas: 0, vistos: 0, porTipo: {} as Record<string, number> };
const cuenta = (t: string) => { medidasPuente.vistos++; medidasPuente.porTipo[t] = (medidasPuente.porTipo[t] ?? 0) + 1; };
/** El índice de `fs` más parecido a `q` (null si todavía no se pueden leer). */
function masParecido(fs: Cuadro[], q: Cuadro, parcial = false, natural = -1): number | null {
  let mejor = -1, dm = 9;
  for (let k = 0; k < fs.length; k++) { const d = distanciaPose(fs[k], q); if (d === null) { if (parcial) continue; return null; } if (d < dm) { dm = d; mejor = k; } }
  // (con lo que se pudo leer: si el cuadro que tocaba no se leyó, solo vale un cambio claro, a menos de 0,25)
  if (parcial && natural >= 0 && mejor >= 0 && mejor !== natural) { const dn = distanciaPose(fs[natural], q); if (dn === null ? dm > 0.25 : dn <= dm + 0.02) return natural; }
  return mejor >= 0 ? mejor : null;
}
/** Los cuadros de caminar que faltan (a lo sumo un cuarto de ciclo hacia adelante, nunca para atrás: el pie no vuelve) hasta la
 * pose más parecida a `meta`; a lo sumo 3 cuadros de puente (con 24 por ciclo se saltea alguno). Vacío si ya está ahí. */
function pasoQueFalta(fw: Cuadro[], desde: number, meta: Cuadro): number[] {
  const nw = fw.length, hasta = Math.max(1, Math.floor(nw / 4)), d0 = distanciaPose(fw[desde], meta);
  if (d0 === null) return [];
  let mejor = 0, dm = d0;
  for (let k = 1; k <= hasta; k++) { const d = distanciaPose(fw[(desde + k) % nw], meta); if (d !== null && d < dm - 0.02) { dm = d; mejor = k; } }
  const pasos = Math.min(3, mejor), idx: number[] = [];
  for (let k = 1; k <= pasos; k++) idx.push((desde + Math.round((k * mejor) / pasos)) % nw);
  return idx;
}

/**
 * El cuadro que se ve, con su puente. `fs` e `i` son los de la acción de ahora (lo que eligió escena.ts). Devuelve los cuadros y
 * el índice que hay que ver: al pararse o al ir de caminar a pegar, los de caminar que faltan para asentar el paso; al arrancar,
 * el ciclo de caminar corrido en fase; al volver al reposo, el ciclo del reposo corrido para empezar en la pose más parecida.
 * `t` y `golpeEn` son los de la acción (al pegar el puente se corta mucho antes del impacto).
 */
export function puente(e: object, acc: string, dir: string, fs: Cuadro[], i: number, ahora: number, muerto: boolean, t = 0, golpeEn = 0): { fs: Cuadro[]; i: number; tipo?: string; de?: string } {
  tJuego = ahora;
  if (!puentesVivos() || muerto || !fs.length) { estados.delete(e); return { fs, i }; }
  let s = estados.get(e);
  if (!s) { s = { acc, dir, fs, i, q: fs[i] ?? null, fin: null, fase: 0, faseFs: null, pendienteQ: false, tQ: -9 }; estados.set(e, s); return { fs, i }; }
  const n = fs.length;
  if (acc !== s.acc || dir !== s.dir) {
    s.fin = null; s.pendienteQ = false;
    const fw = s.fs, mismo = dir === s.dir;
    // de caminar a quieto o a pegar (mismo rumbo): el paso termina hasta la pose de caminar más parecida a lo que sigue
    if (ANDA.has(s.acc) && (acc === 'quieto' || GOLPEA.has(acc)) && mismo && fw && fw.length >= 4) {
      const idx = pasoQueFalta(fw, s.i, fs[GOLPEA.has(acc) ? 0 : i] ?? fs[0]);
      // (al pegar, a lo sumo hasta un tercio del tiempo al impacto y nunca más de dos cuadros: el golpe no se atrasa)
      const hastaT = GOLPEA.has(acc) ? Math.min(2 * PASO_FIN_S, golpeEn * 0.33) : 9;
      if (GOLPEA.has(acc) && idx.length > 2) idx.splice(0, idx.length - 2);
      if (idx.length && hastaT > 0.02) { s.fin = { fs: fw, idx, t0: ahora, de: s.acc, hastaT }; medidasPuente.fines++; }
    }
    // arranca (quieto a caminar o correr): el ciclo empieza en la pose más parecida al reposo que se veía
    if (s.acc === 'quieto' && ANDA.has(acc) && s.q && vecino(dir, s.dir) && n >= 4) {
      const k = masParecido(fs, s.q, true, i); s.fase = k !== null ? ((k - i) % n + n) % n : 0; s.faseFs = null; if (s.fase) medidasPuente.arranques++;
    } else if (acc === 'quieto' && (VUELVE.has(s.acc) || ANDA.has(s.acc)) && mismo && n >= 2) {
      // vuelve al reposo: el ciclo del reposo empieza en la pose más parecida a lo último que se vio (después del paso que termina)
      s.fase = 0; s.faseFs = fs; s.pendienteQ = true; s.tQ = ahora;
    } else if (!(ANDA.has(acc) && ANDA.has(s.acc))) { s.fase = 0; s.faseFs = null; }
    s.acc = acc; s.dir = dir;
  }
  let fsV = fs, iV = i, tipo = '';
  if (s.fin) {
    const k = Math.floor((ahora - s.fin.t0) / PASO_FIN_S), golpea = GOLPEA.has(acc);
    if ((acc !== 'quieto' && !golpea) || k >= s.fin.idx.length || k < 0 || (golpea && (t >= s.fin.hastaT || ahora - s.fin.t0 >= s.fin.hastaT))) s.fin = null;
    else { fsV = s.fin.fs; iV = s.fin.idx[k]; tipo = 'fin'; }
  }
  // (se decide en el primer cuadro del reposo: si no se pudo leer, nada, correr la fase a mitad del reposo sería un salto)
  if (!s.fin && s.pendienteQ && acc === 'quieto' && s.q && fs === s.faseFs) {
    const k = masParecido(fs, s.q, true, i); if (k !== null) { s.fase = ((k - i) % n + n) % n; if (s.fase) medidasPuente.vueltas++; } s.pendienteQ = false;
  }
  if (!s.fin && s.fase && (ANDA.has(acc) ? !s.faseFs : fs === s.faseFs)) { iV = (i + s.fase) % n; tipo = ANDA.has(acc) ? 'fase' : 'vuelta'; }
  if (tipo) cuenta(tipo);
  // (de a poco, mientras no cambia nada: deja leídas las poses de lo que se está viendo, así el próximo cambio ya las tiene. Una por
  // cuerpo y por cuadro, dentro del tope de lecturas)
  if (!tipo && lecturas < 4) for (const f of fs) if (!huellas.has(f)) { huella(f); break; }
  const de = tipo === 'fin' ? s.fin!.de : undefined;
  // lo que se vio (para el próximo cambio)
  if (!s.fin) { s.fs = fs; s.i = iV; s.q = fs[iV] ?? null; } else s.q = fsV[iV] ?? s.q;
  return { fs: fsV, i: iV, tipo, de };
}
const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const vecino = (a: string, b: string) => { const i = D8.indexOf(a), k = D8.indexOf(b); if (i < 0 || k < 0) return a === b; const d = Math.abs(i - k) % 8; return Math.min(d, 8 - d) <= 1; };

// ------------------------------------------------------------------ la reacción al golpe
export interface Sacud { dx: number; dy: number; t: number; k?: number; lanz?: number; f?: number; crit?: boolean }
export type Peso = 'comun' | 'elite' | 'jefe' | 'heroe';
/** Cuánto dura la reacción (s): el pesado más, el crítico trastabilla más. */
export const durReaccion = (s: Sacud) => (s.crit ? 0.46 : (s.f ?? 0) > 0.18 ? 0.34 : 0.24);
/** La inclinación de ahora (de -1 a 1, en el rumbo del golpe): sale rápido, se sostiene en el pesado y vuelve; el crítico pasa
 * del medio hacia el otro lado y se asienta (trastabilla). */
export function curvaReaccion(s: Sacud, ed: number): number {
  const D = durReaccion(s); if (ed < 0 || ed >= D) return 0;
  const u = ed / D;
  if (s.crit) { // se va (0,1), vuelve pasándose (hasta 0,55) y se asienta con un rebote chico
    if (u < 0.12) return Math.sin((u / 0.12) * Math.PI / 2);
    return Math.cos(((u - 0.12) / 0.88) * Math.PI * 2.0) * (1 - (u - 0.12) / 0.88) ** 1.3;
  }
  if (u < 0.15) return Math.sin((u / 0.15) * Math.PI / 2);
  const sost = (s.f ?? 0) > 0.18 ? 0.35 : 0.15;
  if (u < sost) return 1;
  return (1 - (u - sost) / (1 - sost)) ** 2;
}
/** Puntos del cuadro que se echa hacia atrás lo de arriba, por peso. */
function inclinacion(s: Sacud, peso: Peso, h: number): number {
  const f = Math.min(1, s.f ?? 0.1);
  if (peso === 'jefe') return f > 0.04 || s.crit ? 1 : 0;
  // (proporcional al alto: un zombi de 70 puntos se echa 2 a 4; un gigante algo más; el héroe a la mitad)
  let p = (2.4 + 9 * f + (s.crit ? 1.5 : 0)) * Math.max(0.8, Math.min(1.5, h / 70));
  if (peso === 'elite') p *= 0.75; if (peso === 'heroe') p *= 0.55;
  return Math.min(peso === 'heroe' ? 3 : 6, p);
}
const inclinados = new Map<string, Cuadro>();
/** El cuadro echado hacia atrás `n` puntos arriba (con signo, en x de pantalla), los pies plantados. Las filas se corren a
 * puntos enteros por franjas (cada franja entera, como `respirar`): el grano no se toca. Y lo de arriba baja `baja` puntos (el
 * golpe que viene de frente o de atrás en pantalla encoge, no inclina). */
export function inclinar(q: Cuadro, n: number, baja: number): Cuadro | null {
  if (!n && !baja) return q;
  const clave = `${idDe(q)}|${n}|${baja}`; const ya = inclinados.get(clave); if (ya) return ya;
  const f = fuentes(q); if (!f) return null;
  const m = Math.abs(n), ex = m;
  // la franja de los pies (lo de abajo del 22 % del alto sobre el ancla) no se mueve; de ahí para arriba, franjas que se corren
  // de a un punto (la de más arriba n), cada una entera. El encogido baja lo de arriba un punto sobre la cadera
  const pie = Math.max(1, Math.round(q.ay * 0.78));
  const hace = (s: Fuente): HTMLCanvasElement | undefined => {
    if (!s) return undefined;
    const c = document.createElement('canvas'); c.width = q.w + 2 * ex; c.height = q.h; const x = c.getContext('2d')!;
    x.drawImage(s.im, s.x, s.y + pie, q.w, q.h - pie, ex, pie, q.w, q.h - pie);
    const bandas = Math.max(1, m);
    for (let k = 0; k < bandas; k++) {
      const y0 = Math.round((pie * k) / bandas), y1 = Math.round((pie * (k + 1)) / bandas); if (y1 <= y0) continue;
      const dx = Math.sign(n) * (m - k);
      x.drawImage(s.im, s.x, s.y + y0, q.w, y1 - y0, ex + dx, y0 + baja, q.w, y1 - y0);
    }
    return c;
  };
  const img = hace(f[0]); if (!img) return null;
  const r: Cuadro = { img, atlas: '', x: 0, y: 0, w: q.w + 2 * ex, h: q.h, ax: q.ax + ex, ay: q.ay, hoja: q.hoja, rel: hace(f[1]), alt: hace(f[2]) };
  (r as any).base = (q as any).base ?? q; // (su luz media es la del cuadro derecho: no hace falta leerlo otra vez)
  // (con la luz avanzada, sin el relieve listo no se inclina: la pieza saldría plana un instante)
  if (!r.rel || !r.alt) { r.rel = undefined; r.alt = undefined; if (q.rel || (q.atlas && relieveActivo())) return null; }
  const mt = metaDe(q); if (mt) anotarMeta(r, mt);
  if (inclinados.size > 160) { const k0 = inclinados.keys().next().value; if (k0 !== undefined) inclinados.delete(k0); }
  inclinados.set(clave, r);
  return r;
}
export const medidasReaccion = { vistas: 0, ultima: null as null | { n: number; baja: number; u: number } };
/** El cuadro con la reacción al golpe, si toca. `ahora` en el reloj del juego (j.t). */
export function reaccion(sac: Sacud | undefined, q: Cuadro, ahora: number, peso: Peso, muerto: boolean): Cuadro {
  if (!sac || muerto || !reaccionViva() || sac.lanz) return q;
  const ed = ahora - sac.t, c = curvaReaccion(sac, ed); if (!c) return q;
  // el rumbo del golpe en pantalla (x de pantalla e y de pantalla, iso)
  const sx = (sac.dx - sac.dy) * 0.71, sy = (sac.dx + sac.dy) * 0.355, l = Math.hypot(sx, sy) || 1;
  const P = inclinacion(sac, peso, q.ay);
  // de costado inclina; de frente o de atrás en pantalla, lo de arriba encoge un punto (se dobla con el golpe)
  const n = Math.round(P * c * (sx / l)), baja = Math.abs(sy / l) > 0.6 && peso !== 'jefe' && Math.abs(c) > 0.35 ? 1 : 0;
  if (!n && !baja) return q;
  const r = inclinar(q, n, baja); if (!r) return q;
  medidasReaccion.vistas++; medidasReaccion.ultima = { n, baja, u: ed };
  return r;
}
/** El empujón del cuerpo entero (puntos de pantalla en el rumbo del golpe): el pesado empuja más y lo sostiene. */
export function empujon(sac: Sacud, ahora: number, peso: Peso): number {
  if ((sac as any).susto) return 0; // (movimiento vivo: el sobresalto del que despierta solo inclina, no empuja el cuerpo)
  const ed = ahora - sac.t, D = (sac.f ?? 0) > 0.18 || sac.crit ? 0.3 : 0.2; if (ed < 0 || ed >= D) return 0;
  const u = ed / D, pesado = (sac.f ?? 0) > 0.18 || !!sac.crit;
  const base = peso === 'jefe' ? 1.5 : peso === 'elite' ? 3 : peso === 'heroe' ? 3.5 : pesado ? 8 : 4.5;
  const cur = u < 0.18 ? Math.sin((u / 0.18) * Math.PI / 2) : pesado && u < 0.4 ? 1 : (1 - (u - (pesado ? 0.4 : 0.18)) / (1 - (pesado ? 0.4 : 0.18))) ** 2;
  return base * cur * Math.min(1.6, sac.k ?? 1);
}

// (pruebas: lo que se contó)
if (typeof window !== 'undefined') (window as any).__dinamica = { medidasPuente, medidasReaccion, medidasLectura, distanciaPose, huella };
