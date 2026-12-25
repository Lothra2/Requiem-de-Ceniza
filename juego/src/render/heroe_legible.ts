// El héroe que se lee en la pelea (12 dic 2026, rama `movimiento`). Rick jugando el B en PC: con 6 a 9 enemigos encima el héroe se
// perdía en la pila y el "enemigo que tapa" (la caja entera del monstruo a 0,4) lo volvía una mancha. En Diablo 2 al héroe lo encuentras
// siempre de un vistazo. Cuatro cosas chicas, solo de lo que se ve, que crecen con lo apretado de la pelea (`necesidad`, 0 a 1):
//  - el enemigo que tapa casi no se aclara (0,78 en vez de 0,4) y lo que deja ver al héroe es su SILUETA: después de pintar ese
//    enemigo, el cuerpo del héroe se vuelve a pegar encima a media fuerza, recortado a la caja del enemigo (`fantasmaHeroe`);
//  - un canto de luz fría muy fino en el borde de arriba de la silueta (luna a contraluz), solo tapado o rodeado (`cantoHeroe`),
//    también sobre el fantasma (con los costados se leía como un contorno de interfaz);
//  - la antorcha del héroe un poco más en su propio cuerpo (una luz chica en el pecho, ver luces.ts y dibujarLuz);
//  - el aro de los pies apenas marcado en pelea (`aroHeroe`, debajo del cuerpo: lo de delante lo tapa).
// Nada se guarda. `__heroeLegibleViejo` vuelve a todo lo de antes (la caja a 0,4, sin canto, sin luz en el pecho, sin aro).
import type { Cuadro } from '../motor/assets';
import type { Juego } from '../juego/mundo';
import { cuadrosPiso, imagenViva } from '../motor/assets';
import { viejo4 } from '../ui/movil4';
import { lienzoTrabajo } from '../motor/lienzos';
import { colorSuelo } from './suelo_vivo';

export const legibleViejo = () => !!(window as any).__heroeLegibleViejo;
let nec = 0, tNec = 0, tapadoAhora = 0, tapadoAntes = 0;
let visto: { q: Cuadro; px: number; py: number; esc: number } | null = null;
/** (tanda 4) lo claro del piso bajo el héroe, suavizado (0 oscuro, 1 claro): el contorno pasa de claro a oscuro */
let claro = 0;
const lumPisos = new Map<string, number>();
const lumCv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
/** El brillo medio de un piso (0 a 1), una vez por piso: su primer cuadro achicado a un punto. */
function luzPiso(id: string): number {
  const ya = lumPisos.get(id); if (ya !== undefined) return ya;
  const cs = colorSuelo(id); if (cs) { lumPisos.set(id, cs[3]); return cs[3]; } // (el piso vivo trae su color: sus baldosas de antes no se cargan)
  const q = cuadrosPiso(id, 0)[0], im = q ? imagenViva(q) : null; if (!im || !lumCv) return 0;
  let v = 0; try { lumCv.width = lumCv.height = 1; const c = lumCv.getContext('2d', { willReadFrequently: true })!; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, 1, 1); c.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; v = d[3] ? (0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2]) / 255 : 0; } catch { v = 0; }
  lumPisos.set(id, v); return v;
}
(globalThis as any).__contornoClaro = () => claro;
(globalThis as any).__luzPiso = luzPiso;
/** Lo apretado de la pelea alrededor del héroe, suavizado (0 nada, 1 rodeado o tapado). */
export const necesidad = () => (legibleViejo() ? 0 : nec);
const costo = { ms: 0, cuadros: 0, rim: 0, fan: 0, msRim: 0, msFan: 0 };
/** (pruebas) lo que cuesta todo esto, en ms de JS por cuadro desde la última lectura. */
(window as any).__legible = () => { const n = Math.max(1, costo.cuadros), r = { nec, tapado: tapadoAntes, msCuadro: costo.ms / n, rim: costo.rim / n, fan: costo.fan / n, msRim: costo.msRim / n, msFan: costo.msFan / n }; for (const k in costo) (costo as any)[k] = 0; return r; };

/** Al empezar el cuadro: cuántos enemigos tiene encima y si alguno lo tapó en el cuadro anterior. */
export function medirNecesidad(j: Juego) {
  const t0 = performance.now(); costo.cuadros++;
  visto = null; tapadoAntes = tapadoAhora; tapadoAhora = 0;
  const ahora = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, ahora - tNec)); tNec = ahora;
  const h = j.heroe; let n = 0;
  if (!h.muerto && j.zona.tipo !== 'pueblo') for (const m of j.monstruos) { if (m.muerto || (m as any).dueno) continue; const d = Math.abs(m.x - h.x) + Math.abs(m.y - h.y); if (d < 3.4 && Math.hypot(m.x - h.x, m.y - h.y) < 2.6) n++; }
  const meta = h.muerto ? 0 : Math.max(Math.min(1, Math.max(0, (n - 1) / 4)), tapadoAntes);
  // entra rápido (0,2 s) y se va despacio (0,8 s): el canto no titila cuando un cuerpo entra y sale del corro
  nec += (meta - nec) * Math.min(1, dt / (meta > nec ? 0.2 : 0.8));
  // (tanda 4) lo claro del piso bajo el héroe: sobre la nieve, la arena o el mármol el filo claro no se veía (blanco sobre blanco); ahí va oscuro
  { const z = j.zona, bx = Math.floor(h.x / 5), by = Math.floor(h.y / 5), pz = z.pisos?.[by * z.tw + bx] as { id: string } | null | undefined, id = pz?.id;
    const lum = id ? luzPiso(id) * (1 - 0.5 * Math.max(0, Math.min(1, (z as any).oscuridad ?? 0))) : 0, meta2 = viejo4('__contornoClaroViejo') ? 0 : Math.max(0, Math.min(1, (lum - 0.3) / 0.08));
    claro += (meta2 - claro) * Math.min(1, dt / 0.5); }
  costo.ms += performance.now() - t0;
}

/** El enemigo que tapa al héroe: cuánto se aclara (1 nada). `dx` es la distancia en pantalla entre los dos. */
export function alfaTapa(dx: number): number {
  const f = Math.min(1, dx / 34) ** 2;
  if (legibleViejo()) return 0.4 + 0.6 * f;
  tapadoAhora = Math.max(tapadoAhora, 1 - f);
  return 0.78 + 0.22 * f;
}

/** El aro de los pies en pelea: una elipse fría de un punto, apenas (debajo del cuerpo). */
export function aroHeroe(ctx: CanvasRenderingContext2D, px: number, py: number, esc: number) {
  const k = necesidad(); if (k < 0.05) return;
  const t0 = performance.now();
  const rr = 13 * Math.max(0.8, esc);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(150,185,235,${0.38 * k})`; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(Math.round(px) + 0.5, Math.round(py) + 0.5, rr * 0.95, rr * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  costo.ms += performance.now() - t0;
}

/** El canto frío del héroe (el borde de arriba de la silueta), armado una vez por cuadro del sprite (se reusa mientras el cuadro
 * no cambia: el héroe cambia de cuadro unas 10 veces por segundo) y pegado sumado a la fuerza `a`. */
// (uno por cuadro del héroe, guardados: los ciclos de golpe y de reposo se repiten y así un canto recién armado no se vuelve a copiar
//  en cada cuadro. Como mucho 96, unos 5 MB)
// (25 dic 2026) el héroe al vuelo estrena dibujo en cada cuadro: guardar sus cantos no sirve de nada y eran dos o tres lienzos nuevos por cuadro. Se arman en ocho que dan la vuelta.
const pozo: { cv: HTMLCanvasElement; r: CanvasRenderingContext2D }[] = []; let ip = 0;
function dePozo(w: number, h: number) { let t = pozo[ip]; if (!t) { const cv = document.createElement('canvas'); cv.width = Math.max(160, w); cv.height = Math.max(200, h); pozo[ip] = t = { cv, r: cv.getContext('2d')! }; } ip = (ip + 1) % 8; if (t.cv.width < w || t.cv.height < h) { t.cv.width = Math.max(t.cv.width, w); t.cv.height = Math.max(t.cv.height, h); }
  t.r.globalCompositeOperation = 'source-over'; t.r.globalAlpha = 1; t.r.clearRect(0, 0, t.cv.width, t.cv.height); return t; }
const alVuelo = (q: Cuadro) => !!(q as any).vuelo && !(window as any).__cantosNuevos;
/** Lo último armado de cada clase (el canto, el contorno claro y el oscuro): con varios enemigos encima se pide el mismo varias veces por cuadro. */
const ultimo: Record<string, { q: Cuadro; s: number; cv: HTMLCanvasElement | null } | undefined> = {};
const rims = new Map<string, HTMLCanvasElement | null>(); const idsImg = new WeakMap<object, number>(); let nImg = 0;
function rimDe(q: Cuadro, s: number): HTMLCanvasElement | null {
  const im = q.img; if (!im) return null; const suelto = alVuelo(q);
  let ii = idsImg.get(im as object); if (ii === undefined) idsImg.set(im as object, ii = ++nImg);
  const clave = `${ii}|${q.x}|${q.y}|${q.w}|${q.h}|${s}`;
  if (suelto && ultimo.rim?.q === q && ultimo.rim.s === s) return ultimo.rim.cv;
  const ya = suelto ? undefined : rims.get(clave); if (ya !== undefined) { rims.delete(clave); rims.set(clave, ya); return ya; }
  const t0 = performance.now(); costo.rim++;
  // (de un solo lienzo: la silueta fría y le resta ella misma corrida hacia abajo; queda el canto que mira arriba. Los costados se
  //  probaron a 0,3 y costaban el doble sin que se notaran)
  const T = suelto ? dePozo(q.w, q.h) : null; let cv: HTMLCanvasElement | null = T?.cv ?? document.createElement('canvas'); if (!T) { cv.width = q.w; cv.height = q.h; } const r = T?.r ?? cv.getContext('2d')!;
  try { r.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); r.globalCompositeOperation = 'source-in'; r.fillStyle = 'rgb(150,190,255)'; r.fillRect(0, 0, q.w, q.h);
    r.globalCompositeOperation = 'destination-out'; r.drawImage(im, q.x, q.y, q.w, q.h, 0, s, q.w, q.h); r.globalCompositeOperation = 'source-over'; } catch { cv = null; }
  if (suelto) ultimo.rim = { q, s, cv }; else rims.set(clave, cv); if (rims.size > 96) rims.delete(rims.keys().next().value!);
  costo.msRim += performance.now() - t0;
  return cv;
}
function canto(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, a: number) {
  if (a < 0.02) return;
  const s = Math.max(1, Math.round(1 / Math.max(0.35, esc))), cv = rimDe(q, s); if (!cv) return;
  const su = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  ctx.drawImage(cv, 0, 0, q.w, q.h, px - q.ax * esc, py - q.ay * esc, q.w * esc, q.h * esc);
  ctx.restore(); ctx.imageSmoothingEnabled = su;
}

/**
 * (el teléfono en pelea, 19 dic 2026: el contorno de luz del héroe) El héroe no tenía canto propio y en el teléfono, de noche o entre árboles,
 * se perdía en la pelea. Ahora lleva siempre un filo claro de un punto del mundo POR FUERA de su silueta (no tapa ni un punto del pixel
 * art), frío y tenue, un poco más fuerte arriba (la luz viene de arriba) y más en pelea apretada. Se arma una vez por cuadro del sprite
 * (como el canto). Mientras dura el filo rojo del golpe (render/filo_golpe.ts) se aparta: los dos no se mezclan. `__contornoHeroeViejo`
 * lo apaga.
 */
const contornos = new Map<string, HTMLCanvasElement | null>();
function contornoDe(q: Cuadro, s: number, oscuro = false): HTMLCanvasElement | null {
  const im = q.img; if (!im) return null; const suelto = alVuelo(q), W = q.w + 2 * s, H = q.h + 2 * s;
  let ii = idsImg.get(im as object); if (ii === undefined) idsImg.set(im as object, ii = ++nImg);
  const clave = `${ii}|${q.x}|${q.y}|${q.w}|${q.h}|${s}|${oscuro ? 1 : 0}`;
  const cual = oscuro ? 'oscuro' : 'claro'; if (suelto && ultimo[cual]?.q === q && ultimo[cual]!.s === s) return ultimo[cual]!.cv;
  const ya = suelto ? undefined : contornos.get(clave); if (ya !== undefined) { contornos.delete(clave); contornos.set(clave, ya); return ya; }
  const t0 = performance.now(); costo.rim++;
  // el lienzo mide un punto más por lado: el cuadro crecido en ocho rumbos (en claro), menos el cuadro mismo; arriba se suma un poco más
  const T = suelto ? dePozo(W, H) : null; let cv: HTMLCanvasElement | null = T?.cv ?? document.createElement('canvas'); if (!T) { cv.width = W; cv.height = H; } const r = T?.r ?? cv.getContext('2d')!;
  try {
    r.imageSmoothingEnabled = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) r.drawImage(im, q.x, q.y, q.w, q.h, s + dx! * s, s + dy! * s, q.w, q.h);
    r.globalCompositeOperation = 'source-in'; r.fillStyle = oscuro ? 'rgb(14,11,18)' : 'rgb(214,226,246)'; r.fillRect(0, 0, W, H);
    // (lo de arriba más claro: el canto que mira al cielo; el oscuro, parejo)
    if (!oscuro) { r.globalCompositeOperation = 'source-atop'; const g = r.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,140,180,0.35)'); r.fillStyle = g; r.fillRect(0, 0, W, H); }
    r.globalCompositeOperation = 'destination-out'; r.drawImage(im, q.x, q.y, q.w, q.h, s, s, q.w, q.h); r.globalCompositeOperation = 'source-over';
  } catch { cv = null; }
  if (suelto) ultimo[cual] = { q, s, cv }; else contornos.set(clave, cv); if (contornos.size > 96) contornos.delete(contornos.keys().next().value!);
  costo.msRim += performance.now() - t0;
  return cv;
}
let golpeVivo = () => 0;
/** (heroe_vivo.ts le dice cuánto filo rojo del golpe queda: 0 nada, 1 recién pegado) */
export function fijarGolpeVivo(f: () => number) { golpeVivo = f; }
// (25 dic 2026) junto a un fuego el filo claro se sumaba a la luz del fuego y el héroe quedaba con un borde blanco de recorte de papel: ahí el filo pasa a oscuro, como
// sobre un piso claro (la silueta la dibuja la sombra, no más luz). Despacio, para que el latido del fuego no lo haga titilar. `__cuerpoLavado` lo de antes.
let luzS = 0, luzT = 0;
function luzQuieta(luz: number): number { const t = performance.now(), dt = Math.min(0.2, Math.max(0, (t - luzT) / 1000)); luzS = t - luzT > 1500 ? luz : luzS + (luz - luzS) * Math.min(1, dt * 4); luzT = t; return luzS; }
function contorno(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, luz = 0) {
  if ((window as any).__contornoHeroeViejo) return;
  const a = (typeof (window as any).__contornoAlfa === 'number' ? (window as any).__contornoAlfa : 0.4 + 0.25 * nec) * (1 - golpeVivo()); if (a < 0.02) return;
  const s = Math.max(1, Math.round(1 / Math.max(0.35, esc))), k = (window as any).__cuerpoLavado ? claro : Math.max(claro, Math.min(1, luzQuieta(luz) * 1.15));
  const su = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = false;
  // (tanda 4) sobre lo claro el filo es oscuro (a 0,8 de la fuerza del claro: un canto negro pesa más); entre los dos, se funden
  for (const [os, f] of [[false, 1 - k], [true, k * 0.8]] as [boolean, number][]) { if (f < 0.03) continue; const cv = contornoDe(q, s, os); if (!cv) continue;
    const W = q.w + 2 * s, H = q.h + 2 * s; ctx.globalAlpha = a * f; ctx.drawImage(cv, 0, 0, W, H, px - (q.ax + s) * esc, py - (q.ay + s) * esc, W * esc, H * esc); }
  ctx.restore(); ctx.imageSmoothingEnabled = su;
}

/** Después de pintar el cuerpo del héroe: anota dónde quedó (para el fantasma) y le pone el canto si hace falta. */
export function cantoHeroe(ctx: CanvasRenderingContext2D, q: Cuadro, px: number, py: number, esc: number, luz = 0) {
  if (legibleViejo()) return;
  visto = { q, px, py, esc }; (window as any).__heroeVisto = visto;
  const t0 = performance.now(); contorno(ctx, q, px, py, esc, luz); canto(ctx, q, px, py, esc, 0.5 * nec); costo.ms += performance.now() - t0;
}

/** Después de pintar un enemigo que tapa al héroe: el héroe asoma por su silueta (no por la caja), recortado al cuerpo del enemigo. */
export function fantasmaHeroe(ctx: CanvasRenderingContext2D, qm: Cuadro, mx: number, my: number, mesc: number, dx: number) {
  if (legibleViejo() || !visto) return;
  const g = 1 - Math.min(1, dx / 34) ** 2; if (g < 0.05) return;
  const { q, px, py, esc } = visto, t0 = performance.now(), im = q.img; if (!im) return;
  // (sin recorte de lienzo, que es caro: solo el pedazo del cuadro del héroe que cae dentro de la caja del enemigo, a puntos del sprite)
  const x0 = px - q.ax * esc, y0 = py - q.ay * esc;
  const ax = Math.max(0, Math.floor((mx - qm.ax * mesc - x0) / esc)), ay = Math.max(0, Math.floor((my - qm.ay * mesc - y0) / esc));
  const bx = Math.min(q.w, Math.ceil((mx + (qm.w - qm.ax) * mesc - x0) / esc)), by = Math.min(q.h, Math.ceil((my + (qm.h - qm.ay) * mesc - y0) / esc));
  if (bx <= ax || by <= ay) return;
  const w = bx - ax, h = by - ay, dX = x0 + ax * esc, dY = y0 + ay * esc;
  // (23 dic 2026) recortado de verdad al cuerpo del enemigo, en un lienzo chico: con la caja entera, lo que hubiera en el medio (el fuego de un grito, la luz de un cambio de forma)
  // quedaba tapado por un rectángulo de héroe. `__fantasmaCaja` lo de antes
  if (!(window as any).__fantasmaCaja && qm.img) { const T = lienzoTrabajo(w, h), t = T.c, s = Math.max(1, Math.round(1 / Math.max(0.35, esc))), a = (0.2 + 0.3 * nec) * (0.45 + 0.55 * g), cv = a >= 0.02 ? rimDe(q, s) : null, ke = mesc / esc;
    try { t.save(); t.imageSmoothingEnabled = false; t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, w, h); t.globalAlpha = 0.65 * (0.45 + 0.55 * g); t.drawImage(im, q.x + ax, q.y + ay, w, h, 0, 0, w, h); if (cv) { t.globalCompositeOperation = 'lighter'; t.globalAlpha = a; t.drawImage(cv, ax, ay, w, h, 0, 0, w, h); }
      t.globalCompositeOperation = 'destination-in'; t.globalAlpha = 1; t.drawImage(qm.img, qm.x, qm.y, qm.w, qm.h, Math.round((mx - qm.ax * mesc - x0) / esc - ax), Math.round((my - qm.ay * mesc - y0) / esc - ay), qm.w * ke, qm.h * ke); t.restore();
      const su1 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(T.cv, 0, 0, w, h, esc === 1 ? Math.round(dX) : dX, esc === 1 ? Math.round(dY) : dY, w * esc, h * esc); ctx.imageSmoothingEnabled = su1; costo.ms += performance.now() - t0; costo.fan++; costo.msFan += performance.now() - t0; return; } catch { t.restore(); } }
  const su = ctx.imageSmoothingEnabled, ga = ctx.globalAlpha, gc = ctx.globalCompositeOperation; ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.65 * (0.45 + 0.55 * g); try { ctx.drawImage(im, q.x + ax, q.y + ay, w, h, esc === 1 ? Math.round(dX) : dX, esc === 1 ? Math.round(dY) : dY, w * esc, h * esc); } catch { /* (cuadro soltado) */ }
  const s = Math.max(1, Math.round(1 / Math.max(0.35, esc))), a = (0.2 + 0.3 * nec) * (0.45 + 0.55 * g), cv = a >= 0.02 ? rimDe(q, s) : null;
  if (cv) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(cv, ax, ay, w, h, dX, dY, w * esc, h * esc); }
  ctx.globalAlpha = ga; ctx.globalCompositeOperation = gc; ctx.imageSmoothingEnabled = su;
  costo.ms += performance.now() - t0; costo.fan++; costo.msFan += performance.now() - t0;
}
