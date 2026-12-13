// Las casillas de poder del HUD forjado (PC, táctil y la elección de poderes): el ícono de pixel art (iconos_hab.ts)
// pintado al tamaño exacto de la casilla, con su bisel de vidrio a pixel (luz arriba a la izquierda, sombra abajo a la
// derecha), y encima los estados: encima, apretado, la
// sombra que gira de la recarga con los segundos, el tinte azul si falta maná o rojo si falta furia, y un destello
// corto cuando el poder vuelve a estar listo.
import { ctx } from '../nucleo/lienzo';
import { Lienzo, PALETA as P } from '../../../src/engine/gotico/hud';
import { iconoPintado } from './iconos_hab';
import { cacheRaster, texto, TITULO } from './comun';
import { enOjiva, formaVitral } from './forja_taller';
import type { Habilidad } from '../datos/clases';

const iconos = new Map<string, HTMLCanvasElement>();
/** El ícono a pixel entero: s × s puntos, con su bisel de vidrio a pixel (el ícono ya viene pintado a ese tamaño). */
export function iconoPixel(hb: Habilidad, s: number, apagado = false): HTMLCanvasElement {
  const clave = `${hb.id ?? ''}~${hb.glifo}~${hb.elem}|${s}|${apagado ? 1 : 0}`;
  let cv = iconos.get(clave); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = s;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.imageSmoothingEnabled = false;
  c.drawImage(iconoPintado(hb, s, apagado, false, false, true), 0, 0, s, s);
  const im = c.getImageData(0, 0, s, s), d = im.data;
  // el bisel del vidrio: luz arriba y a la izquierda, sombra abajo y a la derecha, en los dos puntos del canto
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const e = Math.min(x, y, s - 1 - x, s - 1 - y); if (e > 1) continue;
    const i = (y * s + x) * 4, luz = x === e || y === e, k = e === 0 ? (luz ? (x === s - 1 || y === s - 1 ? 0.6 : 1.45) : 0.45) : luz ? 1.15 : 0.75;
    for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, d[i + q] * k + (k > 1.2 ? 18 : 0));
    d[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  iconos.set(clave, cv); if (iconos.size > 300) iconos.delete(iconos.keys().next().value!);
  return cv;
}

/** La sombra que gira (a pixel): cubre lo que falta de la recarga, desde arriba en el sentido del reloj, con un filo de latón. */
export function sombraGiro(s: number, paso: number, redondo = false): HTMLCanvasElement {
  return cacheRaster(`forja_giro_${s}_${paso}_${redondo ? 1 : 0}`, () => {
    const l = new Lienzo(s, s), hecho = paso / 48, c = s / 2;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const rx = x + 0.5 - c, ry = y + 0.5 - c, rr = Math.hypot(rx, ry);
      if (redondo && rr > c) continue;
      let a = Math.atan2(rx, -ry) / (Math.PI * 2); if (a < 0) a += 1;
      if (a >= hecho) l.px(x, y, [4, 3, 2], 0.7);
      const dA = Math.abs(a - hecho) * rr * Math.PI * 2;
      if (hecho > 0 && dA < 0.9 && rr > 1.5) l.px(x, y, P.laton[7], 0.9);
    }
    return l.r;
  });
}

// ------------------------------------------------------------------ el vitral (13 dic 2026, el HUD de la catedral)
// La casilla llena es una ventana en ojiva (el marco de piedra está tallado en el panel, forja_panel.ts): el ícono pasa a
// vidrio emplomado (plomo oscuro de un punto donde cambia el color y en el canto), alumbrado desde atrás con el color del
// poder; la recarga es una sombra que baja por el vidrio, la casilla lista se enciende entera y el poder del botón
// derecho lleva el plomo de oro. Todo a pixel entero, sin tramado, armado una vez por poder y tamaño.
const vidrios = new Map<string, { vid: HTMLCanvasElement; sangre: HTMLCanvasElement }>();
const piezas = new Map<string, HTMLCanvasElement>();
const enV = (s: number) => { const { a, rho, ys } = formaVitral(s), cx = s / 2; return (x: number, y: number) => x >= 0 && y >= 0 && x < s && y < s && enOjiva(x, y, cx, ys, a, rho, s); };
const rgbDe = (col: string): [number, number, number] => { const n = parseInt((col || '#a06030').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** El ícono hecho vidrio emplomado (recortado en la ojiva) y sus plomos en sangre (para la racha). */
function vidrioDe(hb: Habilidad, s: number, apagado: boolean) {
  const clave = `${hb.id ?? ''}~${hb.glifo}~${hb.elem}|${s}|${apagado ? 1 : 0}`; let v = vidrios.get(clave); if (v) return v;
  const src = iconoPixel(hb, s, apagado).getContext('2d')!.getImageData(0, 0, s, s).data, en = enV(s);
  const vid = document.createElement('canvas'), san = document.createElement('canvas'); vid.width = vid.height = san.width = san.height = s;
  const iv = vid.getContext('2d')!.createImageData(s, s), is = san.getContext('2d')!.createImageData(s, s), dv = iv.data, ds = is.data;
  const px = (x: number, y: number) => (y * s + x) * 4, dif = (i: number, j: number) => Math.abs(src[i] - src[j]) + Math.abs(src[i + 1] - src[j + 1]) + Math.abs(src[i + 2] - src[j + 2]);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    if (!en(x, y)) continue;
    const i = px(x, y);
    const canto = !en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1);
    const um = s < 32 ? 260 : 150, corte = (en(x + 1, y) && dif(i, px(x + 1, y)) > um) || (en(x, y + 1) && dif(i, px(x, y + 1)) > um);
    if (canto || corte) { dv[i] = 16; dv[i + 1] = 12; dv[i + 2] = 11; dv[i + 3] = 255; ds[i] = 150; ds[i + 1] = 14; ds[i + 2] = 10; ds[i + 3] = 255; continue; }
    // el vidrio: el color del ícono alumbrado desde atrás (más vivo abajo al medio, más hondo contra el plomo de arriba)
    const k = (apagado ? 0.7 : 0.9) + 0.3 * Math.max(0, 1 - Math.hypot((x + 0.5 - s / 2) / (s * 0.55), (y + 0.5 - s * 0.68) / (s * 0.6)));
    for (let q = 0; q < 3; q++) dv[i + q] = Math.min(255, Math.round(src[i + q] * k));
    dv[i + 3] = 255;
  }
  vid.getContext('2d')!.putImageData(iv, 0, 0); san.getContext('2d')!.putImageData(is, 0, 0);
  v = { vid, sangre: san }; vidrios.set(clave, v); if (vidrios.size > 120) vidrios.delete(vidrios.keys().next().value!);
  return v;
}
/** Una pieza de la ojiva de s puntos: 'masa' (toda la ventana en un color), 'oro' (el plomo de oro del canto) o la luz del poder. */
function pieza(s: number, que: 'masa' | 'oro' | string): HTMLCanvasElement {
  const clave = `${que}|${s}`; let cv = piezas.get(clave); if (cv) return cv;
  const en = enV(s); cv = document.createElement('canvas'); cv.width = cv.height = s;
  const im = cv.getContext('2d')!.createImageData(s, s), d = im.data, luz = que !== 'masa' && que !== 'oro' ? rgbDe(que) : null;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    if (!en(x, y)) continue;
    const i = (y * s + x) * 4, canto = !en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1);
    if (que === 'masa') { d[i + 3] = 255; continue; }
    if (que === 'oro') { if (canto) { d[i] = 255; d[i + 1] = 208; d[i + 2] = 96; d[i + 3] = 255; } else if (!en(x - 2, y) || !en(x + 2, y) || !en(x, y - 2)) { d[i] = 150; d[i + 1] = 104; d[i + 2] = 30; d[i + 3] = 200; } continue; }
    const k = Math.max(0, 1 - Math.hypot((x + 0.5 - s / 2) / (s * 0.6), (y + 0.5 - s * 0.7) / (s * 0.7)));
    if (k > 0 && !canto) { d[i] = luz![0]; d[i + 1] = luz![1]; d[i + 2] = luz![2]; d[i + 3] = Math.round((0.35 + 0.65 * Math.round(k * 3) / 3) * 255); }
  }
  cv.getContext('2d')!.putImageData(im, 0, 0); piezas.set(clave, cv); if (piezas.size > 80) piezas.delete(piezas.keys().next().value!);
  return cv;
}
/** Una pieza de la ojiva pintada de un color plano (para la sombra de la recarga y los tintes). */
function teñida(s: number, color: string): HTMLCanvasElement {
  const clave = `t${color}|${s}`; let cv = piezas.get(clave); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = s; const g = cv.getContext('2d')!;
  g.drawImage(pieza(s, 'masa'), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, s, s);
  piezas.set(clave, cv); return cv;
}
export interface Vitral { /** La luz que entra de atrás (0 a 1: baja con el jefe, 0 con el héroe muerto). */ luz: number; /** El héroe muerto: el vidrio se apaga (0 a 1). */ muerto?: number; /** La sangre de la racha por el plomo: cuánto bajó (0 a 1) y su fuerza. */ sangre?: [number, number] }
function casillaVitral(x: number, y: number, s: number, D: number, o: EstadoCasilla, v: Vitral) {
  const ap = o.apretado ? D : 0, rec = Math.max(0, o.recarga ?? 0), tot = Math.max(0.01, o.total ?? 1), S = s * D;
  const lista = !o.apagado && rec <= 0 && !o.faltaMana && !o.faltaFuria;
  const { vid, sangre } = vidrioDe(o.hb, s, !!o.apagado);
  ctx.drawImage(vid, x + ap, y + ap, S, S);
  // alumbrado desde atrás: lista, se enciende entera; si no, apenas
  const respira = 0.06 * Math.sin(performance.now() / 900 + x * 0.01);
  const kl = (lista ? 0.34 + respira : 0.08) * v.luz;
  if (kl > 0.01 && !o.apagado) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = kl; ctx.drawImage(pieza(s, (o.hb as any).color ?? '#a06030'), x + ap, y + ap, S, S); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (o.apretado) { ctx.globalAlpha = 0.3; ctx.drawImage(teñida(s, '#000'), x, y, S, S); ctx.globalAlpha = 1; }
  // la recarga: una sombra que baja por el vidrio (lo que falta, desde abajo), con su filo de latón
  if (rec > 0) { const hh = Math.max(1, Math.round((s * rec) / tot)), y0 = s - hh; ctx.globalAlpha = 0.72; ctx.drawImage(teñida(s, '#040302'), 0, y0, s, hh, x, y + y0 * D, S, hh * D); ctx.globalAlpha = 1;
    ctx.drawImage(teñida(s, '#c89a50'), 0, y0, s, 1, x, y + y0 * D, S, D); }
  else if (o.faltaFuria) { ctx.globalAlpha = 0.5; ctx.drawImage(teñida(s, '#780a06'), x, y, S, S); ctx.globalAlpha = 1; }
  else if (o.faltaMana) { ctx.globalAlpha = 0.52; ctx.drawImage(teñida(s, '#0a1678'), x, y, S, S); ctx.globalAlpha = 1; }
  if (o.encima && !o.apretado) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16; ctx.drawImage(teñida(s, '#ffecbe'), x, y, S, S); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // la racha: la sangre corre por el plomo, de arriba abajo
  if (v.sangre && v.sangre[1] > 0.02) { const hh = Math.max(1, Math.round(s * v.sangre[0])); ctx.globalAlpha = v.sangre[1]; ctx.drawImage(sangre, 0, 0, s, hh, x + ap, y + ap, S, hh * D); ctx.globalAlpha = 1; }
  if (v.muerto && v.muerto > 0.01) { ctx.globalAlpha = 0.7 * v.muerto; ctx.drawImage(teñida(s, '#030202'), x, y, S, S); ctx.globalAlpha = 1; }
  if (o.marcado) ctx.drawImage(pieza(s, 'oro'), x, y, S, S);
  // el destello al quedar listo: el vidrio relumbra entero
  if (o.id) {
    const ahora = performance.now();
    if (rec > 0) cargando.add(o.id); else if (cargando.delete(o.id)) listo.set(o.id, ahora);
    const e = (ahora - (listo.get(o.id) ?? -1e9)) / 450;
    if (e < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - e) * 0.6; ctx.drawImage(teñida(s, '#ffecbe'), x, y, S, S); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}
/** El vidrio redondo de un medallón del táctil: el ícono emplomado (exportado para hud_tactil.ts). */
export function vidrioRedondo(hb: Habilidad, s: number, apagado: boolean): HTMLCanvasElement {
  const clave = `r${(window as any).__plomoMedallon ? 1 : 0}~${hb.id ?? ''}~${hb.glifo}~${hb.elem}|${s}|${apagado ? 1 : 0}`; let cv = piezas.get(clave); if (cv) return cv;
  const src = iconoPixel(hb, s, apagado).getContext('2d')!.getImageData(0, 0, s, s).data, r = s / 2, w = Math.max(1, Math.round(s / 28));
  cv = document.createElement('canvas'); cv.width = cv.height = s; const im = cv.getContext('2d')!.createImageData(s, s), d = im.data;
  const dif = (i: number, j: number) => Math.abs(src[i] - src[j]) + Math.abs(src[i + 1] - src[j + 1]) + Math.abs(src[i + 2] - src[j + 2]);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const dd = Math.hypot(x + 0.5 - r, y + 0.5 - r); if (dd > r) continue;
    // (el plomo adentro del ícono en el medallón no quedó mejor que el de antes: oscurecía el dibujo; `__plomoMedallon` lo vuelve a poner)
    const um = (window as any).__plomoMedallon ? 150 : 1e9, i = (y * s + x) * 4, corte = (x + 1 < s && dif(i, i + 4) > um) || (y + 1 < s && dif(i, i + s * 4) > um);
    if (dd > r - w || corte) { d[i] = 16; d[i + 1] = 12; d[i + 2] = 11; d[i + 3] = 255; continue; }
    const k = 0.9 + 0.3 * Math.max(0, 1 - Math.hypot((x + 0.5 - r) / (s * 0.55), (y + 0.5 - s * 0.66) / (s * 0.6)));
    for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, Math.round(src[i + q] * k)); d[i + 3] = 255;
  }
  cv.getContext('2d')!.putImageData(im, 0, 0); piezas.set(clave, cv); return cv;
}

const listo = new Map<string, number>(), cargando = new Set<string>();
export interface EstadoCasilla { hb: Habilidad; apagado?: boolean; encima?: boolean; apretado?: boolean; recarga?: number; total?: number; faltaMana?: boolean; faltaFuria?: boolean; marcado?: boolean; id?: string; chico?: boolean; /** La casilla como vitral (el HUD de la catedral). */ vitral?: Vitral }
/**
 * Pinta la casilla en puntos del lienzo (x, y arriba a la izquierda) de s puntos de dibujo, cada uno de D puntos del
 * lienzo. tx(v): de puntos del lienzo a puntos lógicos (para el texto de los segundos).
 */
export function casillaPoderForjada(x: number, y: number, s: number, D: number, o: EstadoCasilla, aLog: (v: number) => number) {
  const ap = o.apretado ? D : 0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (o.vitral) { casillaVitral(x, y, s, D, o, o.vitral); ctx.restore(); segundos(x, y, s, D, o, aLog); return; }
  ctx.drawImage(iconoPixel(o.hb, s, !!o.apagado), x + ap, y + ap, s * D, s * D);
  if (o.apretado) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x, y, s * D, s * D); ctx.fillStyle = '#000'; ctx.fillRect(x, y, s * D, D); ctx.fillRect(x, y, D, s * D); }
  const rec = Math.max(0, o.recarga ?? 0), tot = Math.max(0.01, o.total ?? 1);
  if (rec > 0) ctx.drawImage(sombraGiro(s, Math.max(0, Math.min(47, Math.floor((1 - rec / tot) * 48)))), x, y, s * D, s * D);
  else if (o.faltaFuria) { ctx.fillStyle = 'rgba(120,10,6,0.5)'; ctx.fillRect(x, y, s * D, s * D); }
  else if (o.faltaMana) { ctx.fillStyle = 'rgba(10,22,120,0.52)'; ctx.fillRect(x, y, s * D, s * D); }
  if (o.marcado) { ctx.fillStyle = '#ffd060'; ctx.fillRect(x, y, s * D, D); ctx.fillRect(x, y + (s - 1) * D, s * D, D); ctx.fillRect(x, y, D, s * D); ctx.fillRect(x + (s - 1) * D, y, D, s * D); }
  if (o.encima && !o.apretado) { ctx.fillStyle = 'rgba(255,236,190,0.13)'; ctx.fillRect(x, y, s * D, s * D); ctx.fillStyle = 'rgba(255,240,200,0.75)'; ctx.fillRect(x, y, s * D, D); ctx.fillRect(x, y, D, s * D); }
  // el destello al quedar listo: un marco de luz que se abre y el vidrio que relumbra
  if (o.id) {
    const ahora = performance.now();
    if (rec > 0) cargando.add(o.id); else if (cargando.delete(o.id)) listo.set(o.id, ahora);
    const e = (ahora - (listo.get(o.id) ?? -1e9)) / 450;
    if (e < 1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,236,190,${(1 - e) * 0.45})`; ctx.fillRect(x, y, s * D, s * D);
      const m = Math.round(e * 6) * D, a = (1 - e) * 0.9;
      ctx.fillStyle = `rgba(255,220,140,${a})`;
      ctx.fillRect(x - m, y - m, s * D + 2 * m, D); ctx.fillRect(x - m, y + s * D + m - D, s * D + 2 * m, D); ctx.fillRect(x - m, y - m, D, s * D + 2 * m); ctx.fillRect(x + s * D + m - D, y - m, D, s * D + 2 * m);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  ctx.restore();
  segundos(x, y, s, D, o, aLog);
}
/** Los segundos que le faltan a la recarga, encima de la casilla. */
function segundos(x: number, y: number, s: number, D: number, o: EstadoCasilla, aLog: (v: number) => number) {
  const rec = Math.max(0, o.recarga ?? 0);
  if (rec > 0) {
    const seg = rec >= 9.5 ? String(Math.round(rec)) : rec.toFixed(1), cx = aLog(x + (s * D) / 2), cy = aLog(y + (s * D) / 2), tam = o.chico ? 10 : Math.max(12, Math.round(aLog(s * D) * 0.34));
    texto(seg, cx, cy + tam * 0.36, { alin: 'center', tam, color: '#f4e6c0', fuente: TITULO });
  }
}
