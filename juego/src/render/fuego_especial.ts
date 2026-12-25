// Fuegos de Doom que no son objetos (ESPECIALES de la Forja): el arma encantada, los cuerpos que arden (estado quemado),
// los cadáveres muertos por fuego, el suelo que sigue ardiendo después de un poder y el cuerpo de Ozmaren.
import { llamasListas, hogueraDe, ponerFx, sitioFx, elDePaleta, LUZ_FX, bolaEn, llamaDePie, pintaFx } from './llamas';
import { hojaArde, hojaFluida } from './hoja_viva';
import { kCometa } from './tamano_poder';
import * as D from '../../../src/engine/gotico/fuego_doom';
import { ESPECIALES } from '../../../src/engine/gotico/datos/fuegos_doom';
import { dibujar, type Cuadro } from '../motor/assets';
import { lecturaDe } from '../motor/lectura';
import { E } from '../nucleo/lienzo';
import { hexRgb } from './fuego_vivo';
import type { Juego, Ent } from '../juego/mundo';

interface Capa { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; img: ImageData }
const capa = (w: number, h: number): Capa => {
  const cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = Math.max(1, h);
  // (en memoria, no en la tarjeta: se reescribe entero cada cuadro con putImageData, que en un lienzo de la tarjeta es una
  // subida sincrónica por llamada; así es una copia y el pegado sube unos pocos puntos)
  const g = cv.getContext('2d', { willReadFrequently: true })!; return { cv, g, img: g.createImageData(cv.width, cv.height) };
};
/** Un fuego suelto con sus dos capas pintadas a escala 1. */
export interface Suelto { f: D.Fuego; celda: number; llama: Capa; humo: Capa | null; normal: boolean; visto: number; brasa: number; ox: number; oy: number; luz: [number, number, number] }
let cuadro = 0;
function suelto(o: D.OpcFuego, celda: number, ox = 0, oy = 0): Suelto {
  const f = D.crearFuego(o), pal = D.PALETAS[typeof o.paleta === 'string' ? o.paleta : 'infierno'], normal = pal.mezcla === 'normal';
  return { f, celda, llama: capa(f.w, f.h), humo: normal ? null : capa(f.w, f.h), normal, visto: cuadro, brasa: 0, ox, oy, luz: hexRgb(pal.luz) };
}
function avanzar(s: Suelto, dt: number) {
  if (s.visto < cuadro - 1) D.pasos(s.f, 10);
  s.visto = cuadro;
  D.paso(s.f, dt);
  const { f } = s;
  if (s.normal) { D.pintar(f, s.llama.img.data, f.w, f.h, 1, { capa: 'todo' }); s.llama.g.putImageData(s.llama.img, 0, 0); return; }
  D.pintar(f, s.llama.img.data, f.w, f.h, 1, { capa: 'llama' }); s.llama.g.putImageData(s.llama.img, 0, 0);
  D.pintar(f, s.humo!.img.data, f.w, f.h, 1, { capa: 'humo' }); s.humo!.g.putImageData(s.humo!.img, 0, 0);
}
/** Dibuja con la esquina de arriba a la izquierda en (x, y) y celdas de `celda * esc` px. */
function pintarEn(ctx: CanvasRenderingContext2D, s: Suelto, x: number, y: number, esc = 1, alfa = 1, tapa = false) {
  const w = s.f.w * s.celda * esc, h = s.f.h * s.celda * esc;
  ctx.save(); ctx.imageSmoothingEnabled = !tapa; ctx.globalAlpha = alfa;
  // (tapa: la llama con su alfa, sin sumarse: no pasa del color más caliente de la paleta, nunca lava a blanco lo que tiene detrás)
  if (s.normal || tapa) { if (tapa && s.humo) ctx.drawImage(s.humo.cv, x, y, w, h); ctx.drawImage(s.llama.cv, x, y, w, h); }
  else { ctx.drawImage(s.humo!.cv, x, y, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.llama.cv, x, y, w, h); }
  ctx.restore();
}
const nVal = (v: unknown, d: number) => (typeof v === 'number' ? v : d);

// ------------------------------------------------------------------ siluetas (quemado y cadáver)
const tmp = document.createElement('canvas'), tg = tmp.getContext('2d', { willReadFrequently: true })!;
/** Alfa del cuadro con margen, umbral 200 (la sombra del piso no arde). Devuelve la máscara y la esquina relativa al ancla. */
function silueta(q: Cuadro, esc: number, mx: number, my: number) {
  const w = Math.ceil(q.w * esc) + mx * 2, h = Math.ceil(q.h * esc) + my;
  // (25 dic 2026) en un PC con tarjeta cada enemigo que ardía paraba el juego a leer su cuadro varias veces por segundo: lo leído ya lo tiene el hilo (motor/lectura.ts). La sombra del piso es negra
  // pura y no cuenta: en la luz del cuerpo queda en 1.
  const L = lecturaDe(q); if (L === null) return null;
  if (L) { const a = new Uint8Array(w * h), x0 = q.x - L.x0, y0 = q.y - L.y0, dw = Math.floor(q.w * esc), dh = Math.min(h - my, Math.floor(q.h * esc));
    for (let y = 0; y < dh; y++) { const sy = y0 + Math.min(q.h - 1, Math.floor((y + 0.5) / esc)), f = sy * L.w, fl = (sy >> 1) * L.lw; for (let x = 0, o = (y + my) * w + mx; x < dw; x++, o++) { const sx = x0 + Math.min(q.w - 1, Math.floor((x + 0.5) / esc)), i = f + sx; if ((L.a[i >> 3]! >> (i & 7)) & 1 && L.l[fl + (sx >> 1)]! > 2) a[o] = 255; } }
    return { a, w, h, ox: -q.ax * esc - mx, oy: -q.ay * esc - my }; }
  if (tmp.width < w || tmp.height < h) { tmp.width = Math.max(tmp.width, w); tmp.height = Math.max(tmp.height, h); }
  tg.clearRect(0, 0, w, h);
  if (!dibujar(tg, q, mx + q.ax * esc, my + q.ay * esc, esc)) return null;
  const d = tg.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] >= 200 ? 255 : 0;
  return { a, w, h, ox: -q.ax * esc - mx, oy: -q.ay * esc - my };
}
(globalThis as any).__silueta = silueta; // (pruebas)
interface Cuerpo { s: Suelto; q: Cuadro | null; cambios: number; apagado: boolean; desde: number }
const cuerpos = new WeakMap<Ent, Cuerpo>();
let vivosCuerpo = 0;
function armarCuerpo(prev: Cuerpo | undefined, q: Cuadro, esc: number, esp: typeof ESPECIALES.quemado, paleta: D.NombrePaleta, semilla: number): Cuerpo | null {
  const [mx, my] = (esp.margen_px as [number, number]) ?? [10, 26];
  const sil = silueta(q, esc, mx, my); if (!sil) return prev ?? null;
  const fm = D.formaDesdeMascara(sil.a, sil.w, sil.h, esp.celda, { modo: 'salpicado', relleno: esp.relleno, escala255: true, semilla });
  // misma grilla: solo cambia dónde nace el fuego, la llama sigue sin cortarse
  if (prev && prev.s.f.w === fm.ancho && prev.s.f.h === fm.alto && fm.forma.tipo === 'mapa') { prev.s.f.fuente.set(fm.forma.fuente as Float32Array); prev.s.ox = sil.ox; prev.s.oy = sil.oy; prev.q = q; return prev; }
  const s = suelto({ ancho: fm.ancho, alto: fm.alto, forma: fm.forma, paleta, decay: D.decayPara(esp.altura, fm.alto), humo: esp.humo, turbulencia: esp.turbulencia, ruido: esp.ruido, hueco: paleta === 'animas' ? 0.5 : 0, brillo: nVal(esp.brillo, 1.5), pegada: nVal(esp.pegada, 0.5), semilla, margen: 0 }, esp.celda, sil.ox, sil.oy);
  return { s, q, cambios: 0, apagado: false, desde: prev?.desde ?? performance.now() / 1000 };
}

/**
 * Cuerpo que arde: el estado quemado sobre monstruos y el héroe, y el cadáver muerto por fuego (5 s, se apaga a los 3.5).
 * Se llama después de dibujar el sprite. Devuelve el pulso de luz (0 si no arde).
 */
export function cuerpoArde(ctx: CanvasRenderingContext2D, j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number, dt: number): number {
  const m = e as any;
  if (e.muerto && m.ardeCadaver === undefined) m.ardeCadaver = m.quema > 0 ? j.t : null;
  const cad = e.muerto && m.ardeCadaver != null;
  const esp = cad ? ESPECIALES.cadaver : ESPECIALES.quemado;
  let c = cuerpos.get(e);
  const arde = cad ? j.t - m.ardeCadaver < nVal(esp.dura_s, 5) : m.quema > 0;
  if (!arde && (!c || c.apagado && D.calorMedio(c.s.f).k <= 0.002)) { if (c) cuerpos.delete(e); return 0; }
  if (!c && (!arde || vivosCuerpo >= (E.tactil ? 6 : 12))) return 0;
  vivosCuerpo++;
  // la silueta se rehace cada 4 cuadros de animación
  if (!c || (c.q !== q && ++c.cambios % 4 === 0)) { const nc = armarCuerpo(c, q, esc, esp, 'infierno', (e.id ?? 1) * 7 + 3); if (!nc) return 0; c = nc; cuerpos.set(e, c); }
  else if (c.q !== q) c.q = q;
  if (!c.apagado && (!arde || (cad && j.t - m.ardeCadaver > nVal(esp.apaga_s, 3.5)))) { D.apagar(c.s.f); c.apagado = true; }
  avanzar(c.s, dt);
  // (23 dic 2026) el cuerpo en llamas: cuatro o cinco lenguas simuladas prendidas de los hombros, el pecho y la cadera, cada una con su fase;
  // el cadáver, bajas y a lo largo de lo tendido
  if (llamasListas()) { const W0 = Math.min(q.w * esc, 96), H0 = q.ay * esc, kv = c.apagado ? Math.min(1, D.calorMedio(c.s.f).k * 9) : 1, ide = (e.id ?? 0) as number; relojViva += dt / Math.max(1, vivosCuerpo); const t = relojViva + ide * 0.13;
    if (cad) for (let i = 0; i < 3; i++) llamaDePie(ctx, 'fuego', px + ((i + 0.5) / 3 - 0.5) * W0 * 0.6, py - (0.03 + 0.06 * (i % 2)) * H0, Math.max(8, W0 * 0.2 * (0.75 + 0.25 * i)), t, i * 5 + ide, kv, 0.95);
    else { // una llama grande que lo envuelve (sale por detrás: después se vuelve a pintar el cuerpo casi entero encima) y dos que le lamen el costado
      llamaDePie(ctx, 'fuego', px, py - H0 * 0.04, Math.max(18, W0 * 0.62), t, ide * 3, kv, 0.96); ctx.save(); ctx.globalAlpha *= 0.74; dibujar(ctx, q, px, py, esc); ctx.restore();
      for (let i = 0; i < 2; i++) { const la = (i ? 1 : -1) * ((ide & 1) ? 1 : -1); llamaDePie(ctx, 'fuego', px + la * W0 * (0.16 + 0.05 * i), py - H0 * (i ? 0.42 : 0.12), Math.max(8, W0 * (i ? 0.2 : 0.26)), t + i * 0.4, i * 7 + ide * 2, kv, 0.95); } } }
  else pintarEn(ctx, c.s, px + c.s.ox, py + c.s.oy, 1, nVal(esp.alfa, 0.85));
  // brasas que saltan del cuerpo
  c.s.brasa += esp.brasas * dt;
  while (c.s.brasa >= 1 && j.particulas.length < 650) {
    c.s.brasa--; const b = D.brasas(c.s.f, 1)[0]; if (!b) break;
    j.particulas.push({ x: e.x, y: e.y, z: -(c.s.oy + b.y * c.s.celda), vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: 20 + Math.random() * 30, t: 0, dur: 0.5 + Math.random() * 0.6, color: Math.random() < 0.5 ? '#ff7020' : '#ffd080', tam: 1.2, tipo: 'brasa' } as any);
  }
  return D.pulsoLuz(c.s.f, esp.luz.mueve).k;
}

// ------------------------------------------------------------------ arma viva que arde
// Una grilla de fuego por quien lleva el arma, fija alrededor de su ancla (152 x 152 px), que no se rehace nunca: en cada
// cuadro solo cambia dónde nace el calor (la hoja de ese cuadro, sin los tramos tapados por el cuerpo). Antes había una
// grilla por posición de la hoja y cada cuadro del golpe arrancaba en frío: el fuego se apagaba justo al pegar. Así la
// llama que ya subió sigue viva donde estaba la hoja y el vuelo deja su cola de fuego sola.
const GC = 2, GW = 76, GH = 76, GX = -76, GY = -128;
let cuadroArma = 0;
const hogueras = new WeakMap<object, Suelto>();
/** El pulso de la última hoguera dibujada (para la luz). */
export let pulsoArma = 1;
/**
 * Prende la hoja (coordenadas relativas al ancla `px, py`): `ve` es la máscara de tramos que se ven, `antes` la hoja del
 * cuadro anterior (para llenar lo barrido), `cabeza` un radio de fuente extra en la punta (el orbe), `act` 0..1 la fuerza.
 */
/**
 * Portadores cuya arma se mueve más rápido de lo que la llama alcanza a seguir (el gesto de la vigilia: la hoja da media
 * vuelta en un cuadro de 12 por segundo). Con esto la llama vieja se enfría de golpe y la nueva sube un paso más: antes
 * quedaba medio paso atrás de la hoja.
 */
const rapidos = new WeakSet<object>();
export function armaRapida(e: object, si: boolean) { if (si) rapidos.add(e); else rapidos.delete(e); }
export function armaArdeViva(ctx: CanvasRenderingContext2D, e: object, pal: D.NombrePaleta, h: [number, number, number, number], antes: [number, number, number, number] | null, ve: number, px: number, py: number, act: number, dt: number, cabeza = 0, alfa = 1) {
  if (hojaFluida()) { pulsoArma = hojaArde(ctx, e, pal === 'sombra' ? 'sombra' : 'fuego', h, antes, ve, px, py, act, dt, cabeza, alfa); return; } // (23 dic 2026, render/hoja_viva.ts)
  let s = hogueras.get(e);
  // (cambió de arma o de elemento: grilla nueva con su paleta)
  if (s && (s as any).pal !== pal) s = undefined;
  if (!s) {
    s = suelto({ ancho: GW, alto: GH, forma: { tipo: 'mapa', fuente: new Float32Array(GW * GH) }, paleta: pal, decay: D.decayPara(1, 8), humo: pal === 'sombra' ? 0.5 : 0.12, turbulencia: 0.5, ruido: 0.18, hueco: 0, brillo: 1.7, pegada: 0.88, semilla: 11, margen: 2 }, GC);
    (s as any).pal = pal; hogueras.set(e, s);
  }
  const f = s.f, fu = f.fuente; fu.fill(0);
  // más alta pegando
  { const dx = Math.abs(h[2] - h[0]), dy = Math.abs(h[3] - h[1]), parada = (window as any).__llamaFina ? 0 : dy / (dx + dy + 1e-6); f.decay = D.decayPara(1, 7 + 5 * act + (parada > 0.5 ? 3 * (parada - 0.5) / 0.5 : 0)); }
  // (la hoja parada, mirando al sur o pegando con el arma arriba, daba una base de una celda: el fuego subía pegado al filo y se
  // veía como palitos amarillos. Cuanto más parada, más ancha la base a los lados, con lenguas sueltas que cambian, para que
  // el fuego tenga cuerpo y suba en lenguas como con la hoja acostada. `__llamaFina` vuelve a lo de antes)
  const fina = !!(window as any).__llamaFina;
  const marca = (hx0: number, hy0: number, hx1: number, hy1: number, v: number) => {
    const dxh = Math.abs(hx1 - hx0), dyh = Math.abs(hy1 - hy0);
    const L = Math.max(dxh, dyh) / GC, n = Math.max(2, Math.ceil(L * 1.5));
    const parada = fina ? 0 : dyh / (dxh + dyh + 1e-6), ancho = parada > 0.72 ? 3 : parada > 0.5 ? 2 : parada > 0.32 ? 1 : 0;
    const t8 = (cuadroArma++ >> 2) * 7919;
    for (let i = 0; i <= n; i++) {
      const u = i / n; if (u < 0.12 || !((ve >> Math.min(5, Math.floor(u * 6))) & 1)) continue;
      const cx = Math.round((hx0 + (hx1 - hx0) * u - GX) / GC), cy = Math.round((hy0 + (hy1 - hy0) * u - GY) / GC);
      if (cx < 3 || cx >= GW - 3 || cy < 3 || cy >= GH - 1) continue;
      const k = cy * GW + cx; if (v > fu[k]) fu[k] = v;
      for (let d = 1; d <= ancho; d++) for (const sg of [-1, 1]) {
        const X = cx + sg * d; if (X < 3 || X >= GW - 3) continue;
        // lenguas sueltas: cada lado prende a ratos (cambia cada 4 cuadros), más seguido cerca del filo
        const hz = Math.sin((cy * 12.9898 + X * 78.233 + t8) * 0.0174533 * 57.3) * 43758.5453, r = hz - Math.floor(hz);
        if (r > 0.95 - 0.22 * d) continue;
        const vv = v * (d === 1 ? 0.9 : d === 2 ? 0.75 : 0.6), kk = cy * GW + X; if (vv > fu[kk]) fu[kk] = vv;
      }
    }
  };
  marca(h[0], h[1], h[2], h[3], 1);
  // lo barrido entre el cuadro anterior y este también prende (el arco del golpe queda en llamas)
  if (antes && Math.hypot(antes[2] - h[2], antes[3] - h[3]) > 3) for (const b of [0.5]) marca(antes[0] + (h[0] - antes[0]) * b, antes[1] + (h[1] - antes[1]) * b, antes[2] + (h[2] - antes[2]) * b, antes[3] + (h[3] - antes[3]) * b, 0.75);
  if (cabeza > 0 && ((ve >> 5) & 1)) { const cx = Math.round((h[2] - GX) / GC), cy = Math.round((h[3] - GY) / GC); for (let y = -cabeza; y <= cabeza; y++) for (let x = -cabeza; x <= cabeza; x++) { const X = cx + x, Y = cy + y; if (x * x + y * y <= cabeza * cabeza && X > 2 && X < GW - 3 && Y > 2 && Y < GH - 1) fu[Y * GW + X] = 1; } }
  if (rapidos.has(e)) { const c = f.calor; for (let i = 0; i < c.length; i++) if (fu[i] < 0.5) c[i] = (c[i] * 0.62) | 0; D.pasos(f, 1); }
  avanzar(s, dt);
  pintarEn(ctx, s, px + GX, py + GY, 1, alfa);
  pulsoArma = D.pulsoLuz(f, 0.3).k;
}

// ------------------------------------------------------------------ suelo que sigue ardiendo
interface Charco { s: Suelto; x: number; y: number; t: number; dura: number; apagado: boolean; rpx: number; tapa?: boolean }
const charcos: Charco[] = [];
const areasFuego = new Map<object, { x: number; y: number; radio: number; frio: boolean; pal?: D.NombrePaleta; tapa?: boolean }>();
const QUEDA_ARDIENDO = /crater_ardiente|muro_llamas|cerco_llamas|muro_infierno|suelo_ardiente|meteoro|llanto_animas/;
/** Cuando un poder de fuego termina, el piso sigue ardiendo unos segundos (un charco por área). */
export function seguirSuelo(j: Juego, dt: number) {
  cuadro++; vivosCuerpo = 0;
  const vistas = new Set<object>();
  for (const a of j.areas as any[]) {
    if (!a.efecto || !QUEDA_ARDIENDO.test(a.efecto) || a.radio < 0.8 || ((a.hab === 'sol_negro' || a.hab === 'muro_fuego') && (globalThis as any).__vivo3b?.(a.hab) && !(window as any).__solNegroViejo) || (globalThis as any).__vivo7?.(a.hab)) continue; // (`sinCharco`: el Sol negro de render/poderes3b deja su corona, no el charco)
    vistas.add(a); if (!areasFuego.has(a)) areasFuego.set(a, { x: a.x, y: a.y, radio: a.radio, frio: a.efecto === 'llanto_animas' });
    const d = areasFuego.get(a)!; d.pal = a.paletaFuego; d.tapa = !!a.tapaFuego; // (se leen en cada cuadro: quien los pone puede correr después)
  }
  // (`paletaFuego` y `tapaFuego` los pone en el área quien la dibuja, solo para el dibujo: el cráter del Sol negro arde en fuego negro y
  // los de la arcanista con su alfa, render/arcanista.ts)
  for (const [a, d] of areasFuego) if (!vistas.has(a)) { areasFuego.delete(a); prender(d.x, d.y, d.radio, d.frio, d.pal, undefined, d.tapa); }
  for (let i = charcos.length - 1; i >= 0; i--) {
    const c = charcos[i]; c.t += dt;
    if (!c.apagado && c.t > c.dura) { D.apagar(c.s.f); c.apagado = true; }
    if (c.apagado && c.t > c.dura + 1.5) charcos.splice(i, 1);
  }
}
/** Prende un charco de fuego en el piso (x, y en casillas). */
export function prender(x: number, y: number, radio: number, frio = false, paleta?: D.NombrePaleta, dura?: number, tapa = false) {
  // (23 dic 2026) el piso arde con llamas simuladas, cada una con su tamaño y su tiempo: las del medio más altas y las que más duran
  if (llamasListas()) { const el = paleta ? elDePaleta(paleta) : frio ? 'animas' : 'fuego', D0 = dura ?? nVal(ESPECIALES.suelo_ardiente.dura_s, 4), n = Math.min(E.tactil ? 9 : 16, Math.max(3, Math.round(radio * radio * 2.1 + 2)));
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + x, r = radio * 0.92 * Math.sqrt((i + 0.4) / n), k = 1 - r / radio, w = 10 + 17 * k * Math.min(1, radio / 1.6) + ((i * 7) % 5), [h, w0] = hogueraDe(w, i), q = sitioFx(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); if (q) ponerFx(h, el, q[0], q[1], { t: -0.04 * i * Math.random(), d: D0 * (0.55 + 0.5 * k + 0.15 * Math.random()), esc: Math.abs(w / w0 - 1) < 0.14 ? 1 : w / w0, luz: i % 4 ? 0 : 0.8, sem: i * 53 + Math.floor(x * 7) }); } return; }
  const esp = ESPECIALES.suelo_ardiente, c = esp.celda;
  if (charcos.length >= (E.tactil ? 4 : 8)) charcos.shift();
  const rpx = Math.min(80, radio * nVal(esp.radio_px_por_casilla, 16)), rc = rpx / c;
  const w = Math.ceil(2 * rc + 6), h = Math.ceil(rc + 14);
  const s = suelto({ ancho: w, alto: h, forma: { tipo: 'circulo', radio: rc, relleno: esp.relleno }, paleta: paleta ?? (frio ? 'animas' : 'infierno'), decay: D.decayPara(esp.altura, h), humo: esp.humo, turbulencia: esp.turbulencia, ruido: esp.ruido, hueco: frio ? 0.5 : 0, brillo: nVal(esp.brillo, 1.5), pegada: nVal(esp.pegada, 0.6), semilla: Math.floor(x * 31 + y * 17), margen: 0 }, c);
  charcos.push({ s, x, y, t: 0, dura: dura ?? nVal(esp.dura_s, 4), apagado: false, rpx, tapa });
}
/** Los charcos en pantalla (van debajo de los cuerpos: se llaman antes de ordenar por profundidad). */
export function dibujarSuelo(ctx: CanvasRenderingContext2D, aPant: (x: number, y: number) => [number, number], dt: number) {
  for (const c of charcos) {
    const [px, py] = aPant(c.x, c.y);
    avanzar(c.s, dt);
    const w = c.s.f.w * c.s.celda, h = c.s.f.h * c.s.celda;
    pintarEn(ctx, c.s, px - w / 2, py + c.rpx / 4 - h, 1, Math.min(1, (c.dura + 1.5 - c.t) / 1), c.tapa);
  }
}
/** El piso que sigue ardiendo, como piezas del orden de pintado: las llamas son altas y antes iban debajo de todo (las tapaba lo de atrás). */
export function itemsSuelo(ctx: CanvasRenderingContext2D, aPant: (x: number, y: number) => [number, number], dt: number): { prof: number; draw: () => void; ax: number; ay: number }[] {
  return [...itemsAnillos(ctx, aPant, dt), ...charcos.map((c) => ({ prof: c.x + c.y + 0.04, ax: c.x, ay: c.y, draw: () => { const [px, py] = aPant(c.x, c.y); avanzar(c.s, dt); const w = c.s.f.w * c.s.celda, h = c.s.f.h * c.s.celda; pintarEn(ctx, c.s, px - w / 2, py + c.rpx / 4 - h, 1, Math.min(1, (c.dura + 1.5 - c.t) / 1), c.tapa); } }))];
}
/** Luces de los charcos para luces.ts. */
export function lucesSuelo(aPant: (x: number, y: number) => [number, number]) {
  const esp = ESPECIALES.suelo_ardiente;
  return charcos.map((c, i) => { const [x, y] = aPant(c.x, c.y); return { id: 'charco' + i, x, y, h: esp.luz.altura, r: esp.luz.radio, c: c.s.luz, k: esp.luz.intensidad * D.pulsoLuz(c.s.f, esp.luz.mueve).k, sinSombra: !esp.luz.sombra }; });
}

// ------------------------------------------------------------------ Ozmaren
const FOCOS_OZ = ESPECIALES.ozmaren.focos as [number, number, number, number, number][];
const oz = new WeakMap<Ent, Suelto[]>();
export let pulsosOzmaren: number[] | null = null;
/** El cuerpo de Ozmaren arde en 8 grillas (cuernos, hombros, espalda, pecho y garras). Con furia se aviva en cada golpe. */
export function ozmarenArde(ctx: CanvasRenderingContext2D, m: Ent, q: Cuadro, px: number, py: number, esc: number, dt: number, furia: number) {
  const esp = ESPECIALES.ozmaren;
  let fs = oz.get(m);
  if (!fs) {
    fs = FOCOS_OZ.map(([, , gw, gh], i) => suelto({ ancho: gw, alto: gh, forma: { tipo: 'llama', ancho: 0.5 }, paleta: 'infierno', decay: D.decayPara(esp.altura, gh), humo: esp.humo, turbulencia: esp.turbulencia, ruido: esp.ruido, brillo: nVal(esp.brillo, 1.6), pegada: nVal(esp.pegada, 0.6), semilla: 50 + i, margen: 2 }, esp.celda));
    oz.set(m, fs);
  }
  const fur = esp.furia as { avivar: number; rafagas: number };
  const golpe = (m as any).acc === 'atacar' && (m as any).t < 0.05;
  const alto = q.ay * esc, ancho = q.w * esc;
  fs.forEach((s, i) => {
    if (furia > 0.5) { s.f.rafagas = fur.rafagas; if (golpe) D.avivar(s.f, fur.avivar, 0.4); }
    avanzar(s, dt);
    const [fx, fy] = FOCOS_OZ[i], w = s.f.w * s.celda * esc, h = s.f.h * s.celda * esc;
    if (llamasListas()) { relojViva += dt / 8; if (llamaDePie(ctx, 'fuego', px + fx * ancho, py - fy * alto + 4 * esc, w * (furia > 0.5 ? 0.95 : 0.72), relojViva, i * 7 + 1)) return; }
    pintarEn(ctx, s, px + fx * ancho - w / 2, py - fy * alto - h + 4 * esc, esc);
  });
  // cuernos y espalda mandan en sus luces
  pulsosOzmaren = [0, 1, 4].map((i) => D.pulsoLuz(fs![i].f, esp.luz.mueve).k);
}

// ------------------------------------------------------------------ proyectiles que arden (cometas)
/**
 * Los hechizos lanzados como cometas de fuego de Doom en vivo: un núcleo incandescente y una cola de llamas que se
 * estira hacia atrás del rumbo. Una simulación por paleta (la comparten todos los proyectiles de esa paleta, cada uno
 * la dibuja rotada y a su tamaño). `r` es el radio del núcleo en px, `cola` cuánto se estira la llama y `ancho` su
 * grosor; `encima` deja además el sprite de siempre (la flecha o el virote que lleva el fuego).
 */
interface Cometa { pal: D.NombrePaleta; r: number; cola: number; ancho: number; encima?: boolean }
const COMETAS: Record<string, Cometa> = {
  saeta_ignea: { pal: 'infierno', r: 4.5, cola: 1.5, ancho: 1.1 }, brasas_saltarinas: { pal: 'infierno', r: 3.2, cola: 1.1, ancho: 0.9 },
  bola_fuego: { pal: 'infierno', r: 12, cola: 3, ancho: 3 }, lanza_magma: { pal: 'infierno', r: 6, cola: 4, ancho: 1.5 },
  esquirla: { pal: 'corona_fria', r: 4, cola: 1.4, ancho: 1 }, carambano: { pal: 'corona_fria', r: 5.5, cola: 2.2, ancho: 1.3 }, orbe_glacial: { pal: 'corona_fria', r: 11, cola: 1.6, ancho: 2.6 },
  saeta_fe: { pal: 'sagrado', r: 4.5, cola: 1.8, ancho: 1.1 }, espadas_votivas: { pal: 'sagrado', r: 3, cola: 1.6, ancho: 0.9, encima: true }, lanza_espiritu: { pal: 'sagrado', r: 6, cola: 3.2, ancho: 1.4 }, mil_palmas: { pal: 'sagrado', r: 3.5, cola: 1.2, ancho: 1 },
  flecha_ignea: { pal: 'infierno', r: 2.5, cola: 1.4, ancho: 0.8, encima: true }, flecha_cometa: { pal: 'infierno', r: 5, cola: 3, ancho: 1.4, encima: true },
  virote_explosivo: { pal: 'infierno', r: 3.5, cola: 1.6, ancho: 1, encima: true }, virote_dragon: { pal: 'infierno', r: 6, cola: 3.2, ancho: 1.6, encima: true },
  flecha_helada: { pal: 'corona_fria', r: 2.5, cola: 1.4, ancho: 0.8, encima: true }, virote_escarcha: { pal: 'corona_fria', r: 3, cola: 1.5, ancho: 0.9, encima: true },
  zarzas: { pal: 'veneno', r: 4, cola: 1.5, ancho: 1.1 }, virote_veneno: { pal: 'veneno', r: 3, cola: 1.5, ancho: 0.9, encima: true },
};
/** Los proyectiles de fuego de los monstruos (sin habilidad). */
const COMETA_MONSTRUO: Cometa = { pal: 'infierno', r: 5, cola: 1.8, ancho: 1.3 };
const NUCLEO: Partial<Record<D.NombrePaleta, [string, string, string]>> = {
  infierno: ['#fff6d8', '#ffb43c', '#ff5a14'], corona_fria: ['#ffffff', '#b8dcff', '#4a8cf0'], sagrado: ['#ffffff', '#ffe9a8', '#e0a030'], veneno: ['#f4ffd0', '#a8e040', '#3c8a14'],
};
const colas = new Map<D.NombrePaleta, { s: Suelto; cuadro: number }>();
function colaDe(pal: D.NombrePaleta, dt: number): Suelto {
  let c = colas.get(pal);
  if (!c) { c = { s: suelto({ ancho: 18, alto: 40, forma: { tipo: 'llama', ancho: 0.62, afinar: 0.55 }, paleta: pal, altura: 0.9, humo: 0, turbulencia: 0.7, ruido: 0.25, tramo: 3, velocidadTramo: 3, brillo: 1.7, pegada: 0.6, semilla: 23, margen: 1, pps: 40 }, 1), cuadro: -1 }; colas.set(pal, c); }
  if (c.cuadro !== cuadro) { c.cuadro = cuadro; avanzar(c.s, dt); }
  return c.s;
}
/**
 * Dibuja el cometa de un proyectil en (px, py) de pantalla (el piso bajo el proyectil). Devuelve 'solo' si reemplaza
 * al sprite, 'encima' si el sprite de siempre va después, o null si este proyectil no arde.
 */
export function cometa(ctx: CanvasRenderingContext2D, p: { vx: number; vy: number; t: number; elem: string; deHeroe: boolean; efecto: string; hab?: { id: string } }, px: number, py: number, dt: number): 'solo' | 'encima' | null {
  const c = p.hab ? COMETAS[p.hab.id] : !p.deHeroe && p.elem === 'fuego' && !/flecha|virote/.test(p.efecto) ? COMETA_MONSTRUO : undefined;
  if (!c) return null;
  // (23 dic 2026) la bola simulada en su rumbo, con la estela que se rompe sola; en lo que lleva flecha o virote, más chica y detrás de la punta
  if (llamasListas()) { const el = elDePaleta(c.pal), kt = kCometa(p.hab?.id), nace = Math.min(1, 0.45 + p.t * 5), r = Math.max(4, c.r * kt * 1.05) * nace, l = LUZ_FX[el] ?? LUZ_FX.fuego, cy = py - 34 - ((p as any).z ?? 0) * 0; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R0 = r * 3.1, g = ctx.createRadialGradient(px, cy, 0, px, cy, R0); g.addColorStop(0, `rgba(${l},0.3)`); g.addColorStop(0.5, `rgba(${l},0.1)`); g.addColorStop(1, `rgba(${l},0)`); ctx.fillStyle = g; ctx.fillRect(px - R0, cy - R0, R0 * 2, R0 * 2); ctx.globalCompositeOperation = 'source-over'; const si = bolaEn(ctx, el, px, cy, p.vx, p.vy, r, p.t); ctx.restore(); if (si) return c.encima ? 'encima' : 'solo'; }
  const s = colaDe(c.pal, dt), nuc = NUCLEO[c.pal] ?? NUCLEO.infierno!;
  // rumbo en pantalla (isométrica 2:1) y el centro a la altura de la mano
  const svx = p.vx - p.vy, svy = (p.vx + p.vy) / 2, ang = Math.atan2(svy, svx), cy = py - 34;
  const kt = kCometa(p.hab?.id), nace = Math.min(1, p.t * 7), lat = 1 + 0.07 * Math.sin(p.t * 31), r = c.r * kt * nace * lat; // (kt: los poderes a su tamaño, render/tamano_poder.ts)
  ctx.save(); ctx.translate(px, cy);
  // halo: la bola alumbra el aire a su alrededor
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.4); halo.addColorStop(0, nuc[2] + '70'); halo.addColorStop(0.45, nuc[2] + '28'); halo.addColorStop(1, nuc[2] + '00');
  ctx.fillStyle = halo; ctx.fillRect(-r * 3.4, -r * 3.4, r * 6.8, r * 6.8);
  // la cola: la llama de Doom acostada, con el pie en el núcleo y la punta hacia atrás del rumbo
  ctx.save(); ctx.rotate(ang - Math.PI / 2); ctx.imageSmoothingEnabled = true;
  const w = s.f.w * c.ancho * kt * nace, h = s.f.h * c.cola * 0.55 * Math.sqrt(kt) * nace;
  ctx.drawImage(s.llama.cv, -w / 2, -h + r * 0.55, w, h);
  ctx.restore();
  // el núcleo: blanco caliente adentro, color afuera, un poco achatado hacia el rumbo
  ctx.rotate(ang); ctx.scale(1.18, 0.9);
  const g = ctx.createRadialGradient(r * 0.15, 0, 0, 0, 0, r); g.addColorStop(0, nuc[0]); g.addColorStop(0.42, nuc[1]); g.addColorStop(0.8, nuc[2] + 'c0'); g.addColorStop(1, nuc[2] + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return c.encima ? 'encima' : 'solo';
}

/**
 * Una llama viva de pie (la misma simulación compartida de los cometas, por paleta) con el pie en (x, y): para los
 * braseros de luz de los umbrales y cualquier fuego suelto que no sea un objeto del mapa.
 */
let relojViva = 0;
export function llamaViva(ctx: CanvasRenderingContext2D, pal: D.NombrePaleta, x: number, y: number, w: number, h: number, dt: number, alfa = 1) {
  if (llamasListas()) { relojViva += dt; if (llamaDePie(ctx, elDePaleta(pal), x, y, Math.max(8, Math.min(w, h * 0.55)), relojViva, Math.floor(x * 0.37 + y * 0.11) & 63, 1, alfa)) return; }
  const s = colaDe(pal, dt);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alfa;
  ctx.drawImage(s.llama.cv, x - w / 2, y - h, w, h);
  ctx.restore();
}
// ------------------------------------------------------------------ la bola de la Combustión
/**
 * Una bola de fuego de Doom que revienta en el aire: la fuente es un disco a la altura del pecho que crece en 0,12 s, se
 * alimenta hasta los 0,32 s y se apaga, así la llama sube y se deshace en humo. Una grilla por estallido (cuatro a la
 * vez como mucho, dos en táctil). `seg` son los segundos desde que reventó. Devuelve el pulso de su luz.
 */
const BW = 46, BH = 58, BCY = 42;
const bolas = new WeakMap<object, { s: Suelto; apagada: boolean; ultimo: number }>();
let bolasVivas = 0, cuadroBolas = -1;
export function bolaFuego(ctx: CanvasRenderingContext2D, clave: object, seg: number, px: number, py: number, esc: number, dt: number, tapa = false): number {
  // (23 dic 2026) el estallido simulado: la coliflor de fuego que hincha, sube, se enfría a rojo y se deshace en humo
  if (llamasListas()) { const w = 46 * esc, [n, z] = w > 68 ? ['estallido_x', 86] : w > 40 ? ['estallido_g1', 48] : w > 23 ? ['estallido_m1', 28] : ['estallido_c1', 15], e = w / (z as number); if (pintaFx(ctx, n as string, 'fuego', seg * 24, px, py + 2, { esc: Math.abs(e - 1) < 0.14 ? 1 : e })) return Math.max(0, 1 - seg / 0.9); }
  if (cuadroBolas !== cuadro) { cuadroBolas = cuadro; bolasVivas = 0; }
  let b = bolas.get(clave);
  if (!b) {
    if (bolasVivas >= (E.tactil ? 2 : 4) || seg > 1.6) return 0;
    const s = suelto({ ancho: BW, alto: BH, forma: { tipo: 'mapa', fuente: new Float32Array(BW * BH) }, paleta: 'infierno', decay: D.decayPara(0.7, BH), humo: 0.75, turbulencia: 0.85, ruido: 0.3, brillo: 1.9, pegada: 0.35, semilla: Math.floor(px * 7 + py * 13) & 1023, margen: 1, pps: 70 }, 2);
    b = { s, apagada: false, ultimo: -9 }; bolas.set(clave, b);
  }
  bolasVivas++;
  const f = b.s.f;
  if (seg < 0.24) {
    // el disco que crece: caliente parejo adentro, más flojo y roto en el borde
    const rx = 3 + 9 * Math.min(1, seg / 0.1), ry = rx * 0.8;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const d = ((x + 0.5 - BW / 2) / rx) ** 2 + ((y + 0.5 - BCY) / ry) ** 2; f.fuente[y * BW + x] = d < 1 ? 1 - 0.3 * d : 0; }
    // (de una vez: el autómata tarda en subir la llama y el estallido tiene que verse en el mismo cuadro)
    if (b.ultimo === -9) D.pasos(f, 10);
  } else if (!b.apagada) { b.apagada = true; D.apagar(f); }
  b.ultimo = cuadro;
  avanzar(b.s, dt);
  const w = BW * 2 * esc, h = BH * 2 * esc;
  pintarEn(ctx, b.s, Math.round(px - w / 2), Math.round(py - h + 8 * esc), esc, Math.max(0, Math.min(0.9, (1.5 - seg) / 0.7)), tapa);
  return D.pulsoLuz(f, 0.5).k;
}

/** Apaga de una vez todo el piso que arde (para las pruebas: cada poder de la auditoría empieza limpio). */
export function apagarSuelos() { charcos.length = 0; areasFuego.clear(); anillosF.length = 0; }

// ------------------------------------------------------------------ (13 dic, tercera vuelta) el cerco de fuego de Doom
// Un aro de fuego bajo sobre el piso (el Cerco de llamas, la corona del Sol negro): dos grillas, la mitad de atrás (va detrás de
// lo que está adentro) y la de adelante (va delante, pero queda más abajo en pantalla que los pies de lo de adentro). Celdas de
// 2 puntos, la llama con su alfa (sin sumar: no lava) y la fuente rota a tramos, así no hay dos lenguas iguales.
interface AnilloF { atras: Suelto; frente: Suelto; x: number; y: number; ox: number; oy: number; t: number; dura: number; apagado: boolean; radio: number }
const anillosF: AnilloF[] = [];
export function anilloFuego(x: number, y: number, radio: number, dura: number, paleta: D.NombrePaleta = 'infierno', altoPx = 16) {
  // (23 dic 2026) el cerco de llamas simuladas, cada una con su pie en el piso y su sitio en el orden
  if (llamasListas()) { const el = elDePaleta(paleta), n = Math.min(E.tactil ? 14 : 26, Math.max(6, Math.round(radio * 8.5))); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + x, w = altoPx * (0.62 + 0.3 * ((i * 5) % 3) / 2), [h, w0] = hogueraDe(w, i); ponerFx(h, el, x + Math.cos(a) * radio, y + Math.sin(a) * radio, { t: -0.012 * i, d: dura + 0.4 * Math.random(), esc: Math.abs(w / w0 - 1) < 0.16 ? 1 : w / w0, luz: i % 5 ? 0 : 0.7, sem: i * 29 }); } return; }
  if (anillosF.length >= (E.tactil ? 2 : 4)) anillosF.shift();
  const c = 2, rx = radio * 22.6, ry = radio * 11.3, hL = Math.ceil(altoPx / c), w = Math.ceil((2 * rx) / c) + 8, h = Math.ceil((2 * ry) / c) + hL + 8;
  const cx = w / 2, cy = h - 4 - ry / c, sem = Math.floor(x * 31 + y * 17);
  const mk = (lado: number) => { const fuente = new Float32Array(w * h), n = Math.round(rx * 1.6);
    for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, s = Math.sin(an); if ((s >= 0 ? 1 : -1) !== lado) continue;
      const gx = Math.round(cx + Math.cos(an) * (rx / c)), gy = Math.round(cy + s * (ry / c)); if (gx < 1 || gy < 1 || gx >= w - 1 || gy >= h - 1) continue;
      const v = 0.55 + 0.45 * Math.abs(Math.sin(i * 0.7 + sem)); fuente[gy * w + gx] = Math.max(fuente[gy * w + gx], v); fuente[gy * w + gx + 1] = Math.max(fuente[gy * w + gx + 1], v * 0.8); }
    return suelto({ ancho: w, alto: h, forma: { tipo: 'mapa', fuente }, paleta, decay: D.decayPara(hL / h, h), humo: 0.15, turbulencia: 0.55, ruido: 0.75, tramo: 3, brillo: 1.3, pegada: 0.7, semilla: sem + lado, margen: 0 }, c); };
  anillosF.push({ atras: mk(-1), frente: mk(1), x, y, ox: cx * c, oy: cy * c, t: 0, dura, apagado: false, radio });
}
function itemsAnillos(ctx: CanvasRenderingContext2D, aPant: (x: number, y: number) => [number, number], dt: number) {
  const out: { prof: number; draw: () => void; ax: number; ay: number }[] = [];
  for (let i = anillosF.length - 1; i >= 0; i--) { const a = anillosF[i]; a.t += dt; if (!a.apagado && a.t > a.dura) { D.apagar(a.atras.f); D.apagar(a.frente.f); a.apagado = true; } if (a.t > a.dura + 1.2) anillosF.splice(i, 1); }
  for (const a of anillosF) { const al = Math.min(1, (a.dura + 1.2 - a.t) / 1);
    for (const [s, prof] of [[a.atras, a.x + a.y - a.radio * 0.9], [a.frente, a.x + a.y + a.radio * 0.9]] as [Suelto, number][])
      out.push({ prof, ax: a.x, ay: a.y, draw: () => { const [px, py] = aPant(a.x, a.y); avanzar(s, dt); pintarEn(ctx, s, Math.round(px - a.ox), Math.round(py - a.oy), 1, al, true); } }); }
  return out;
}
(window as any).__apagarSuelos = apagarSuelos;
