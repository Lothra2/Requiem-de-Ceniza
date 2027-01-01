// Piezas comunes de la interfaz: texto, marcos de piedra y latón, botones, íconos de objetos y tooltips.
import { marcoForjado, placaTitulo } from '../../../src/engine/gotico/hud';
import { ctx, E, W as LW, H as LH, ESCALA } from '../nucleo/lienzo';
import { textoGotico, gotica } from './texto_gotico';
import type { TonoGotico } from './letra_gotica';
import { objetoMeta, dibujar } from '../motor/assets';
import { baseDe, colorObj, textoStat, type Objeto } from '../juego/objetos';
import { reqNivel, FILAS_CINTO, PILA_CINTURON } from '../juego/heroe';
import { CONJUNTOS } from '../datos/objetos_datos';
import { afinidadDe, EFECTO_LEGENDARIO } from '../datos/arsenal';
import { nombreClaseDe } from '../datos/clases';
import type { Raster } from '../../../src/engine/core/raster';
import { dibujarSello } from './forja_menu';
import { iconoObjeto3D, iconoDeLoot, iconoDeArma, cacheIconos3D } from '../../../src/engine/gotico/iconos3d';
import { aLoot, arma3dDe } from './loot';
import { iconoArma3D, cacheArmas3D } from '../../../src/engine/gotico/hud';
import ObreroIconos from './iconos.worker.ts?worker';
import { iconoD2, lineasD2 } from './objetos_d2_ui';
import { deslizar, marcoDesliz, sinScroll } from './ficha_scroll';
import { lineasTactil, viejo3, unaVez } from './movil3';
import { pintarObjeto, precalentarOleo, tieneOleo } from './oleo_objetos';

export let IDI: 0 | 1 = 0;
export const fijarIdioma = (i: 0 | 1) => { IDI = i; };
export const T = (es: string, en: string) => (IDI ? en : es);
export const TT = (p: [string, string]) => p[IDI];

export const FUENTE = 'Alegreya, Georgia, "Times New Roman", serif';
export const TITULO = '"Cinzel", Alegreya, Georgia, serif';
export function texto(s: string, x: number, y: number, o: { color?: string; tam?: number; alin?: CanvasTextAlign; fuente?: string; sombra?: boolean; negrita?: boolean; max?: number } = {}) {
  ctx.font = `${o.negrita ? 'bold ' : ''}${o.tam ?? 13}px ${o.fuente ?? FUENTE}`;
  ctx.textAlign = o.alin ?? 'left'; ctx.textBaseline = 'alphabetic';
  if (o.sombra !== false) { ctx.fillStyle = '#000'; ctx.fillText(s, x + 1, y + 1, o.max); }
  ctx.fillStyle = o.color ?? '#d8c8a0'; ctx.fillText(s, x, y, o.max);
  ctx.textAlign = 'left';
}
export const ancho = (s: string, tam = 13, fuente = FUENTE) => { ctx.font = `${tam}px ${fuente}`; return ctx.measureText(s).width; };
/** Corta en renglones midiendo con la misma letra con que se va a dibujar (con otra, el renglón se salía del marco). */
export function envolver(s: string, max: number, tam = 13, fuente = FUENTE): string[] {
  const out: string[] = []; let linea = '';
  for (const p of s.split(' ')) { const t = linea ? linea + ' ' + p : p; if (ancho(t, tam, fuente) > max && linea) { out.push(linea); linea = p; } else linea = t; }
  if (linea) out.push(linea);
  return out;
}

/** Marco de piedra oscura con filete de hierro y latón. */
/**
 * El marco de un panel: el de hierro forjado del motor (piedra oscura, borde de hierro con remaches y esquineros), el
 * mismo del inventario. Antes era una caja plana con una línea dorada y el HUD hablaba dos idiomas. Lo muy chico (un
 * cartel de dos renglones) sigue con la caja simple: el marco de hierro no entra.
 */
let marcoTitulado = '';
export function marco(x: number, y: number, w: number, h: number, alfa = 0.94) {
  ctx.save();
  if (w >= 150 && h >= 110) {
    const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cacheRaster(`marco_${Math.round(w)}_${Math.round(h)}`, () => marcoForjado(w, h)), Math.round(x), Math.round(y));
    ctx.imageSmoothingEnabled = su; ctx.restore(); marcoTitulado = `${Math.round(w)}_${Math.round(h)}`; return;
  }
  ctx.globalAlpha = alfa;
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#16120f'); g.addColorStop(1, '#0b0908');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.strokeStyle = '#4a3f33'; ctx.lineWidth = 1; ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
  ctx.strokeStyle = '#7a6236'; ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
  ctx.restore();
}
/** El título del panel: la placa de hierro con filete de latón y remaches, con el nombre grabado en la letra del HUD. */
export function titulo(s: string, x: number, y: number, w: number) {
  void marcoTitulado;
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  const c = cacheRaster(`placa_${s}_${Math.round(w)}`, () => placaTitulo(s, Math.round(w)));
  ctx.drawImage(c, Math.round(x + (w - c.width) / 2), Math.round(y + 4));
  ctx.imageSmoothingEnabled = su;
}
export const dentro = (x: number, y: number, w: number, h: number) => E.x >= x && E.y >= y && E.x < x + w && E.y < y + h;
/**
 * Lo que mide en puntos CSS cada objetivo de toque de los menús en este cuadro (`__toquesMenu`, lo mira t1102 en el
 * teléfono: cada uno debe medir 44 o más). Lo vacía quien dibuja la pantalla.
 */
export function anotarToque(id: string, w: number, h: number) { ((window as any).__toquesMenu ??= {})[id] = [Math.round(w * ESCALA * 10) / 10, Math.round(h * ESCALA * 10) / 10]; }
/** Los puntos lógicos que miden 44 puntos de pantalla (el dedo). */
export const DEDO = () => 44 / Math.max(0.1, ESCALA);
/**
 * (30 nov 2026) 44 puntos CSS en las unidades de lo que se dibuja ahora (con la transformación del panel: los paneles se
 * achican en las pantallas bajas y DEDO medía 44 antes de achicarse, 34 a 35 de verdad en el teléfono). `__dedoViejo` usa DEDO.
 */
export function dedoLocal(): number {
  if ((window as any).__dedoViejo) return DEDO();
  try { const m = ctx.getTransform(), cr = ctx.canvas.getBoundingClientRect(), k = Math.hypot(m.a, m.b) * (cr.width / ctx.canvas.width); return k > 0 ? 44 / k : DEDO(); } catch { return DEDO(); }
}
/**
 * Botón: devuelve true si se hizo clic. En táctil, los de los menús (`gotico`) miden para el dedo al menos 44 puntos de pantalla por lado aunque la placa
 * se vea más chica (crece parejo alrededor). Con `gotico` el rótulo va en la letra gótica de pixel (tono `tono`, el
 * encendido de brasa con el puntero encima).
 */
export function boton(s: string, x: number, y: number, w: number, h: number, o: { activo?: boolean; tam?: number; color?: string; gotico?: boolean; tono?: TonoGotico; id?: string } = {}): boolean {
  // una placa grabada de esquinas cortadas: hierro oscuro, filo de oro viejo y, con el puntero encima, la brasa que la enciende
  let hx = x, hy = y, hw = w, hh = h;
  if (E.tactil && o.gotico) { const m = dedoLocal(); if (hw < m) { hx -= (m - hw) / 2; hw = m; } if (hh < m) { hy -= (m - hh) / 2; hh = m; } }
  anotarToque(o.id ?? s, hw, hh);
  // (las pruebas del táctil: dónde quedó de verdad en la pantalla, con la transformación del panel, en puntos CSS)
  if ((window as any).__medirBotones) try {
    const m = ctx.getTransform(), cr = ctx.canvas.getBoundingClientRect(), kx = cr.width / ctx.canvas.width, ky = cr.height / ctx.canvas.height;
    const a = m.transformPoint({ x: hx, y: hy }), b = m.transformPoint({ x: hx + hw, y: hy + hh });
    ((window as any).__botonesVistos ??= {})[o.id ?? s] = { r: [cr.left + a.x * kx, cr.top + a.y * ky, (b.x - a.x) * kx, (b.y - a.y) * ky], t: performance.now(), activo: o.activo !== false };
  } catch { /* nada */ }
  { // (pruebas: dónde quedó cada botón, en puntos del lienzo; las pruebas lo pasan a la página con el tamaño del lienzo)
    const m = ctx.getTransform(); ((window as any).__botonPos ??= {})[o.id ?? s] = [m.a * hx + m.c * hy + m.e, m.b * hx + m.d * hy + m.f, m.a * hw, m.d * hh]; }
  const encima = dentro(hx, hy, hw, hh) && o.activo !== false, c = Math.min(7, h * 0.22);
  // (menús forjados, 3 dic 2026: los botones con la letra gótica son sellos de hierro tallados; con el puntero encima la
  // brasa los calienta. `__menusViejos` vuelve a la placa plana de antes)
  if (o.gotico && gotica() && !(window as any).__menusViejos && w >= 24 && h >= 18) {
    const sel = o.tono === 'oro' || o.tono === 'brasa';
    dibujarSello(x, y, w, h, { levantado: o.activo !== false || sel, brasa: sel ? 1 : 0, enc: encima, alfa: o.activo === false ? 0.6 : 1 });
    textoGotico(s, x + w / 2, y + h / 2, o.tam ?? 14, { alin: 'center', medio: true, max: w - (w > 90 ? 30 : 10), tono: o.activo === false ? 'ceniza' : sel ? 'hueso' : o.tono === 'ceniza' ? 'hueso' : o.tono ?? 'hueso', encendido: encima && !sel ? 1 : 0 });
    return encima && E.clicIzq;
  }
  const placa = () => { ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h - c); ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath(); };
  ctx.save();
  if (encima) { ctx.shadowColor = 'rgba(255,130,40,0.55)'; ctx.shadowBlur = 14; }
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, encima ? '#4a3220' : '#2a211a'); g.addColorStop(0.5, encima ? '#2e1e12' : '#1a1410'); g.addColorStop(1, encima ? '#1c120a' : '#0e0b08');
  ctx.fillStyle = g; placa(); ctx.fill(); ctx.shadowBlur = 0;
  // luz de arriba y sombra de abajo (el bisel), y el filo
  ctx.fillStyle = 'rgba(255,220,160,0.07)'; ctx.fillRect(x + c, y + 1, w - c * 2, Math.max(1, h * 0.36));
  ctx.lineWidth = 1; ctx.strokeStyle = '#000'; placa(); ctx.stroke();
  const fg = ctx.createLinearGradient(x, y, x + w, y); const oro = o.activo === false ? '90,80,60' : encima ? '240,190,100' : '150,118,66';
  fg.addColorStop(0, `rgba(${oro},0.25)`); fg.addColorStop(0.5, `rgba(${oro},1)`); fg.addColorStop(1, `rgba(${oro},0.25)`);
  ctx.strokeStyle = fg; ctx.beginPath(); ctx.moveTo(x + c + 1, y + 1.5); ctx.lineTo(x + w - c - 1, y + 1.5); ctx.moveTo(x + c + 1, y + h - 1.5); ctx.lineTo(x + w - c - 1, y + h - 1.5); ctx.stroke();
  // los rombos de los costados
  const rb = (rx: number) => { const ry = y + h / 2, q = encima ? 3.5 : 2.5; ctx.fillStyle = encima ? '#ffb050' : `rgb(${oro})`; ctx.beginPath(); ctx.moveTo(rx, ry - q); ctx.lineTo(rx + q, ry); ctx.lineTo(rx, ry + q); ctx.lineTo(rx - q, ry); ctx.closePath(); ctx.fill(); };
  if (w > 90) { rb(x + 9); rb(x + w - 9); }
  ctx.restore();
  if (o.gotico && gotica()) textoGotico(s, x + w / 2, y + h / 2, o.tam ?? 14, { alin: 'center', medio: true, max: w - (w > 90 ? 30 : 10), tono: o.activo === false ? 'ceniza' : o.tono ?? 'hueso', encendido: encima ? 1 : 0 });
  else texto(s, x + w / 2, y + h / 2 + (o.tam ?? 14) * 0.35, { tam: o.tam ?? 14, alin: 'center', color: o.activo === false ? '#6a6050' : o.color ?? (encima ? '#fff0c0' : '#d8c8a0'), fuente: TITULO });
  return encima && E.clicIzq;
}

// ------------------------------------------------------------------ raster del motor a canvas
const cacheR = new Map<string, HTMLCanvasElement>();
export function rasterACanvas(r: Raster): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = r.w; c.height = r.h;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.data), r.w, r.h), 0, 0);
  return c;
}
export function cacheRaster(k: string, f: () => Raster): HTMLCanvasElement {
  let c = cacheR.get(k);
  if (!c) { c = rasterACanvas(f()); cacheR.set(k, c); if (cacheR.size > 400) cacheR.delete(cacheR.keys().next().value!); }
  return c;
}

// ------------------------------------------------------------------ íconos
const ENC: Record<string, string> = { fuego: '_fuego', frio: '_hielo', rayo: '_rayo', veneno: '_veneno', sombra: '_sombra', luz: '_sagrado', sangre: '_sangre' };
const GEMA_COLOR: Record<string, string> = { rubi: '#d02030', zafiro: '#2050d0', topacio: '#e0b020', esmeralda: '#20b040', amatista: '#9030c0', diamante: '#e8f0ff', calavera: '#d8d0c0' };
/** Dibuja el ícono de un objeto dentro de la caja (x, y, w, h). */
// íconos 3D de la Forja: tardan unos 200 ms cada uno, así que se pinta uno por vez y se guardan
const iconos3d = new Map<string, HTMLCanvasElement>();
let ultimoIcono = 0;
// (rendimiento, 23 dic 2026) Los íconos se pintan en un obrero (ui/iconos.worker.ts): el juego no se para. De a uno, lo que se está
// mirando primero. Mientras llega, la casilla muestra el dibujo plano de siempre. Si el obrero no arranca o falla con uno, ese se pinta
// acá como antes. `__iconosSinHilo` vuelve a pintar todo en el hilo del juego.
let obreroI: Worker | null | undefined, enviadoI = '';
const colaI: { k: string; d?: any; w?: number; h?: number; panel?: { idioma: string; o: any } }[] = [], pedidosI = new Set<string>(), sinHiloI = new Set<string>();
export const estadoIconos = { hilo: 0, aca: 0, fallas: 0, paneles: 0 };
// (el panel del inventario lo arma el motor de una vez, con sus íconos: el obrero pinta antes los que falten; ver `calentarPanel`)
const calientesI = new Set<string>(), panelesI = new Map<string, string[]>(); let panelFallo = false, nPanel = 0;
function despacharI() {
  if (enviadoI || !colaI.length || !obreroI) return;
  const q = colaI.shift()!;
  try { obreroI.postMessage(q); enviadoI = q.k; } catch { pedidosI.delete(q.k); sinHiloI.add(q.k); estadoIconos.fallas++; despacharI(); }
}
/** Pide el ícono al obrero (urgente: al frente de la cola). false: no hay obrero para este, píntese acá. */
function pedirIcono(k: string, d: any, w: number, h: number, urgente: boolean): boolean {
  if ((window as any).__iconosSinHilo || sinHiloI.has(k)) return false;
  if (obreroI === undefined) {
    try {
      obreroI = new ObreroIconos();
      obreroI.onmessage = (ev: MessageEvent) => {
        const m = ev.data as { k: string; w?: number; h?: number; data?: Uint8ClampedArray; error?: string; iconos?: [string, Raster][]; armas?: [string, Raster][] };
        pedidosI.delete(m.k); if (enviadoI === m.k) enviadoI = '';
        if (m.k.startsWith('panel#')) { const P = panelesI.get(m.k); panelesI.delete(m.k); if (m.iconos && P) { for (const [k, r] of m.iconos) if (!cacheIconos3D.has(k)) cacheIconos3D.set(k, r); for (const [k, r] of m.armas ?? []) if (!cacheArmas3D.has(k)) cacheArmas3D.set(k, r); for (const u of P) calientesI.add(u); if (calientesI.size > 4000) calientesI.clear(); estadoIconos.paneles++; } else { panelFallo = true; estadoIconos.fallas++; (estadoIconos as any).error = m.error ?? 'sin panel'; } despacharI(); return; }
        if (m.data && m.w && m.h) { iconos3d.set(m.k, rasterACanvas({ w: m.w, h: m.h, data: m.data } as Raster)); if (iconos3d.size > 300) iconos3d.delete(iconos3d.keys().next().value!); estadoIconos.hilo++; }
        else { sinHiloI.add(m.k); estadoIconos.fallas++; }
        despacharI();
      };
      obreroI.onerror = () => { obreroI = null; for (const q of colaI) pedidosI.delete(q.k); colaI.length = 0; if (enviadoI) { pedidosI.delete(enviadoI); enviadoI = ''; } estadoIconos.fallas++; };
    } catch { obreroI = null; }
  }
  if (!obreroI || !k) return false;
  if (pedidosI.has(k)) { if (urgente) { const i = colaI.findIndex((q) => q.k === k); if (i > 0) colaI.unshift(colaI.splice(i, 1)[0]); } return true; }
  pedidosI.add(k); if (urgente) colaI.unshift({ k, d, w, h }); else colaI.push({ k, d, w, h });
  despacharI(); return true;
}
/** ¿Ya están pintados los íconos de estos objetos (por su clave: uid y lo que le cambia el dibujo)? Sin obrero, siempre sí. */
export function panelCaliente(claves: string[]): boolean { return !!(window as any).__iconosSinHilo || panelFallo || obreroI === null || claves.every((u) => calientesI.has(u)); }
/** Manda al obrero el panel del inventario para que pinte los íconos que falten. false: no hay obrero (ármese acá como antes). */
export function calentarPanel(idioma: string, o: any, claves: string[]): boolean {
  if ((window as any).__iconosSinHilo || panelFallo) return false;
  if (obreroI === undefined) pedirIcono('', null, 0, 0, false); // (arranca el obrero)
  if (!obreroI) return false;
  if (panelesI.size) return true; // (uno a la vez: el que sigue se pide cuando este vuelva)
  const k = 'panel#' + ++nPanel; panelesI.set(k, claves);
  try { structuredClone(o); } catch { panelesI.delete(k); panelFallo = true; return false; }
  colaI.unshift({ k, panel: { idioma, o } }); despacharI(); return true;
}
(window as any).__iconos = () => ({ ...estadoIconos, cola: colaI.length, listos: iconos3d.size });
function desc3DDe(o: Objeto): any {
  const b = baseDe(o);
  if (b?.ranura === 'arma') { const a = arma3dDe(o); return a ? (iconoDeArma(a) ?? { arma: a }) : null; }
  try { return iconoDeLoot(aLoot(o)); } catch { return null; }
}
/** (24 dic 2026) la descripción de cada objeto se guarda mientras no le cambie el dibujo: con la bolsa pintada encima se pide en cada cuadro. */
const descs = new WeakMap<Objeto, { s: string; d: any }>();
export function desc3D(o: Objeto): any {
  const s = `${o.base}|${o.rareza}|${o.nombre?.[0] ?? ''}|${o.identificado === false ? 0 : 1}|${o.engarces?.length ?? 0}|${o.vivo ?? ''}|${o.nivel ?? 0}|${o.tam ?? ''}`, q = descs.get(o); if (q && q.s === s) return q.d;
  const d = desc3DDe(o); descs.set(o, { s, d }); return d;
}
(window as any).__iconoDesc = desc3D;
function icono3D(o: Objeto, x: number, y: number, w: number, h: number): boolean {
  const d = desc3D(o); if (!d) return false;
  if (pintarObjeto(d, x, y, w, h)) return true; // (24 dic 2026) el pintado al óleo: ui/oleo_objetos.ts
  const k = JSON.stringify(d) + '|' + Math.round(w) + '|' + Math.round(h);
  let c = iconos3d.get(k);
  if (!c) {
    if (pedirIcono(k, d, Math.round(w), Math.round(h), true)) return false;
    const ahora = performance.now();
    if (ahora - ultimoIcono < 60) return false;
    estadoIconos.aca++;
    try { c = rasterACanvas(d.arma ? iconoArma3D(d.arma, Math.round(w), Math.round(h)) : iconoObjeto3D(d, Math.round(w), Math.round(h))); } catch { c = undefined; }
    ultimoIcono = performance.now();
    if (!c) return false;
    iconos3d.set(k, c); if (iconos3d.size > 300) iconos3d.delete(iconos3d.keys().next().value!);
  }
  // las armas largas son finas (astas de 1 o 2 px): un contorno claro suave las hace legibles sobre la celda oscura
  if (d.arma || o.tipo === 'equipo' && baseDe(o)?.ranura === 'arma') { ctx.save(); ctx.shadowColor = 'rgba(255,225,170,0.75)'; ctx.shadowBlur = 3; ctx.drawImage(c, Math.round(x + (w - c.width) / 2), Math.round(y + (h - c.height) / 2)); ctx.shadowBlur = 0; ctx.globalAlpha = 0.6; ctx.drawImage(c, Math.round(x + (w - c.width) / 2), Math.round(y + (h - c.height) / 2)); ctx.restore(); return true; }
  ctx.drawImage(c, Math.round(x + (w - c.width) / 2), Math.round(y + (h - c.height) / 2));
  return true;
}
// (pruebas: el ícono ya guardado de un objeto a un tamaño, y el mismo pintado acá sin guardar, para comparar el del obrero punto por punto)
(window as any).__iconoGuardado = (o: Objeto, w: number, h: number) => { const d = desc3D(o); return d ? iconos3d.get(JSON.stringify(d) + '|' + Math.round(w) + '|' + Math.round(h)) : undefined; };
(window as any).__iconoAca = (o: Objeto, w: number, h: number) => { const d = desc3D(o); return d ? rasterACanvas(d.arma ? iconoArma3D(d.arma, Math.round(w), Math.round(h)) : iconoObjeto3D(d, Math.round(w), Math.round(h))) : undefined; };
/**
 * (30 nov 2026) Precalentar los íconos 3D: lo que el héroe lleva (bolsa, equipo, cinturón, el otro juego de armas) y lo nuevo
 * de la curandera (llaves, pergaminos y tomo de identificar, pociones especiales, frascos) se pintan antes de que hagan falta,
 * de a uno cada `PASO_PRE` ms y solo cuando main.ts dice que hay calma (en el pueblo o con un panel abierto: uno puede tardar 140 ms), así
 * la primera vez que se abre la tienda o se toma algo con la mano ya está. `__iconosFrios` lo apaga (lo de antes).
 */
const colaPre: { d: any; k: string; w: number; h: number }[] = [], pedidosPre = new Set<string>();
let ultimoPre = 0;
const PASO_PRE = 90;
export const estadoPrecalentar = { hechos: 0, ms: 0, max: 0 };
/** Pone en la cola los íconos de estos objetos a los tamaños dados (por omisión, el de la rejilla: w x h casillas de 29). */
export function precalentarIconos(objs: (Objeto | null | undefined)[], tam?: (o: Objeto) => [number, number][]) {
  if ((window as any).__iconosFrios) return;
  for (const o of objs) {
    if (!o || o.tipo === 'thor') continue;
    let d: any; try { d = desc3D(o); } catch { d = null; } if (!d) continue;
    if (tieneOleo(d)) { precalentarOleo(d); continue; } // (el pintado no pasa por el motor: solo hay que bajarlo)
    for (const [w, h] of tam ? tam(o) : [[o.w * 29 - 1, o.h * 29 - 1] as [number, number]]) {
      const k = JSON.stringify(d) + '|' + Math.round(w) + '|' + Math.round(h);
      if (iconos3d.has(k) || pedidosPre.has(k)) continue;
      if (pedirIcono(k, d, Math.round(w), Math.round(h), false)) continue; // (al obrero: no hace falta esperar la calma)
      pedidosPre.add(k); colaPre.push({ d, k, w: Math.round(w), h: Math.round(h) });
    }
  }
}
/** Un paso de la cola (lo llama main.ts cada cuadro con `calma`): pinta a lo sumo uno. */
export function pasoPrecalentar(calma: boolean) {
  if (!colaPre.length || !calma || (window as any).__iconosFrios) return;
  const ahora = performance.now(); if (ahora - ultimoPre < PASO_PRE || ahora - ultimoIcono < 60) return;
  const q = colaPre.shift()!; pedidosPre.delete(q.k);
  if (iconos3d.has(q.k)) return;
  let c: HTMLCanvasElement | undefined;
  try { c = rasterACanvas(q.d.arma ? iconoArma3D(q.d.arma, q.w, q.h) : iconoObjeto3D(q.d, q.w, q.h)); } catch { c = undefined; }
  const fin = performance.now(); ultimoPre = fin;
  estadoPrecalentar.hechos++; estadoPrecalentar.ms += fin - ahora; estadoPrecalentar.max = Math.max(estadoPrecalentar.max, fin - ahora);
  if (c) { iconos3d.set(q.k, c); if (iconos3d.size > 300) iconos3d.delete(iconos3d.keys().next().value!); }
}
(window as any).__precalentar = { estado: estadoPrecalentar, cola: () => colaPre.length, listo: (o: Objeto, w?: number, h?: number) => { const d = desc3D(o); if (!d) return null; return iconos3d.has(JSON.stringify(d) + '|' + Math.round(w ?? o.w * 29 - 1) + '|' + Math.round(h ?? o.h * 29 - 1)); } };
/** Ícono horneado de la Forja para el equipo de Thor (collar animado, barda fija). */
export function iconoThor(o: Objeto, x: number, y: number, w: number, h: number, t = 0): boolean {
  const oleo = { pieza: 'propio', variante: o.base === 'thor_collar' ? 'thor_collar' : 'thor_barda' }, pintado = tieneOleo(oleo), m = pintado ? null : objetoMeta(o.base === 'thor_collar' ? 'thor_icono_collar' : 'thor_icono_barda', 'icono'); if (!pintado && (!m || !m.f.length)) return false;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (o.tramo === 5 || o.rareza === 'legendario') { ctx.globalAlpha = 0.35 + Math.sin(t * 3) * 0.1; ctx.fillStyle = '#ffb040'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = 1; }
  let ok = pintado && pintarObjeto(oleo, x, y, w, h); // (24 dic 2026) pintados al óleo como los demás
  if (m) { const q = m.f[Math.floor((t * 25) / (m.t ?? 3)) % m.f.length]!, k = Math.min((w - 4) / q.w, (h - 4) / q.h, 2); ok = dibujar(ctx, q, x + w / 2 - (q.w / 2 - q.ax) * k, y + h / 2 - (q.h / 2 - q.ay) * k, k); }
  if (o.tramo) { ctx.font = `bold 9px ${TITULO}`; ctx.fillStyle = '#ffd890'; ctx.textAlign = 'right'; ctx.fillText(['', 'I', 'II', 'III', 'IV', 'V'][o.tramo], x + w - 3, y + h - 3); }
  ctx.restore(); return ok;
}
export function icono(o: Objeto, x: number, y: number, w: number, h: number, t = 0) {
  if ((globalThis as any).__cosa3d?.(ctx, o, x, y, w, h)) return; // (la página en 3D: la cosa de verdad, mundo3d/cosas3d.ts)
  if (o.tipo === 'thor' && iconoThor(o, x, y, w, h, t)) return;
  if (iconoD2(o, x, y, w, h, t)) return;
  if (icono3D(o, x, y, w, h)) return;
  const b = baseDe(o);
  const cx = x + w / 2, cy = y + h / 2;
  ctx.save();
  if (o.tipo === 'pocion') {
    const col = o.pocion === 'vida' ? '#c01818' : o.pocion === 'mana' ? '#2040c0' : '#8020a0';
    const r = 5 + (o.tam ?? 0) * 0.6;
    ctx.fillStyle = '#8a8070'; ctx.fillRect(cx - 2, cy - r - 6, 4, 5); ctx.fillStyle = '#5a3a20'; ctx.fillRect(cx - 2, cy - r - 8, 4, 2);
    ctx.fillStyle = 'rgba(200,220,230,0.35)'; ctx.beginPath(); ctx.arc(cx, cy + 1, r + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy + 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(cx - r / 2, cy - 1, 2, 2);
    ctx.restore(); return;
  }
  if (o.tipo === 'gema') {
    const k = Object.keys(GEMA_COLOR).find((g) => o.base.startsWith(g)) ?? 'rubi';
    if (k === 'calavera') { ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.arc(cx, cy - 1, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(cx - 4, cy + 3, 8, 4); ctx.fillStyle = '#000'; ctx.fillRect(cx - 4, cy - 2, 3, 3); ctx.fillRect(cx + 1, cy - 2, 3, 3); ctx.restore(); return; }
    ctx.fillStyle = GEMA_COLOR[k]; ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx + 7, cy - 2); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx - 7, cy - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx + 3, cy - 2); ctx.lineTo(cx - 3, cy - 2); ctx.closePath(); ctx.fill();
    ctx.restore(); return;
  }
  if (o.tipo === 'runa') {
    ctx.fillStyle = '#4a4440'; ctx.beginPath(); ctx.ellipse(cx, cy, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffa040'; ctx.lineWidth = 1.5; const s = o.base.length; ctx.beginPath(); ctx.moveTo(cx - 3, cy - 6); ctx.lineTo(cx + (s % 3) * 2, cy); ctx.lineTo(cx - 3, cy + 6); ctx.moveTo(cx + 3, cy - 5); ctx.lineTo(cx + 3, cy + 5); ctx.stroke();
    ctx.restore(); return;
  }
  if (o.tipo === 'pergamino') {
    ctx.fillStyle = '#c8b890'; ctx.fillRect(cx - 7, cy - 5, 14, 10); ctx.fillStyle = '#8a7a5a'; ctx.fillRect(cx - 8, cy - 6, 2, 12); ctx.fillRect(cx + 6, cy - 6, 2, 12);
    ctx.fillStyle = '#4060c0'; ctx.fillRect(cx - 3, cy - 2, 6, 4); ctx.restore(); return;
  }
  // armas: el arma del arsenal del motor, flotando
  if (b?.arma && b.arma !== 'puno') {
    const meta = objetoMeta(`arma_${b.arma}${o.vivo ? ENC[o.vivo] ?? '' : ''}`, 'flota') ?? objetoMeta(`arma_${b.arma}`, 'flota');
    if (meta && meta.f.length) {
      const q = meta.f[o.vivo ? Math.floor(t * 12) % meta.f.length : 0];
      const k = Math.min((w - 2) / q.w, (h - 2) / q.h, 2.2);
      ctx.imageSmoothingEnabled = false;
      dibujar(ctx, q, cx - (q.w / 2 - q.ax) * k, cy - (q.h / 2 - q.ay) * k, k);
      ctx.restore(); return;
    }
  }
  // armaduras y joyas: dibujadas según el tipo y el material de la pieza
  const fam = b?.familia ?? '';
  const vis = JSON.stringify(b?.visual ?? {});
  const oro = /oro/.test(vis), osc = /oscura|negro|negra/.test(vis), hueso = /hueso/.test(vis);
  const metal = /placa|hierro|acero|bronce|malla|oro/.test(vis);
  const tela = /tela|vestido|tunica|capucha|turbante/.test(vis) && !metal;
  const tono = oro ? ['#5a3a10', '#c8962e', '#ffe8a0'] : hueso ? ['#4a4232', '#b0a585', '#efe6cc'] : osc ? ['#121318', '#3c4048', '#8c939c'] : metal ? ['#2a2e34', '#7c8590', '#dfe6ee'] : tela ? (/roja/.test(vis) ? ['#2a0808', '#7a1e1a', '#c05040'] : /azul/.test(vis) ? ['#0a1028', '#283b64', '#6a86c0'] : /verde/.test(vis) ? ['#0a1a0a', '#2a462c', '#6a9a60'] : /morada/.test(vis) ? ['#1a0a24', '#482b5c', '#9070b0'] : ['#1a1510', '#5a4a38', '#a89880']) : ['#1e120a', '#6e472a', '#b08a60'];
  const grad = () => { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, tono[2]); g.addColorStop(0.45, tono[1]); g.addColorStop(1, tono[0]); return g; };
  ctx.lineJoin = 'round'; ctx.lineWidth = 1.2; ctx.strokeStyle = '#050403';
  const forma = (path: () => void, brillo = true) => { ctx.beginPath(); path(); ctx.fillStyle = grad(); ctx.fill(); ctx.stroke(); if (brillo && (metal || oro)) { ctx.save(); ctx.clip(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w * 0.3, h); ctx.restore(); } };
  const remaches = (pts: [number, number][]) => { if (!metal) return; for (const [a, c] of pts) { ctx.fillStyle = tono[2]; ctx.fillRect(a - 1, c - 1, 2, 2); } };
  const costura = (x0: number, y0: number, x1: number, y1: number) => { if (metal) return; ctx.save(); ctx.setLineDash([2, 2]); ctx.strokeStyle = tono[2]; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); };
  const W2 = w * 0.5, H2 = h * 0.5;
  if (b?.ranura === 'torso') {
    forma(() => { ctx.moveTo(cx - W2 * 0.82, cy - H2 * 0.62); ctx.quadraticCurveTo(cx - W2 * 0.4, cy - H2 * 0.86, cx - W2 * 0.26, cy - H2 * 0.82); ctx.quadraticCurveTo(cx, cy - H2 * 0.55, cx + W2 * 0.26, cy - H2 * 0.82); ctx.quadraticCurveTo(cx + W2 * 0.4, cy - H2 * 0.86, cx + W2 * 0.82, cy - H2 * 0.62); ctx.lineTo(cx + W2 * 0.86, cy - H2 * 0.1); ctx.lineTo(cx + W2 * 0.56, cy - H2 * 0.14); ctx.lineTo(cx + W2 * 0.6, cy + H2 * 0.84); ctx.lineTo(cx - W2 * 0.6, cy + H2 * 0.84); ctx.lineTo(cx - W2 * 0.56, cy - H2 * 0.14); ctx.lineTo(cx - W2 * 0.86, cy - H2 * 0.1); ctx.closePath(); });
    if (/malla/.test(vis)) { ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = '#000'; for (let k = -h; k < h; k += 4) { ctx.beginPath(); ctx.moveTo(cx - W2 * 0.5, cy + k * 0.3); ctx.lineTo(cx + W2 * 0.5, cy + k * 0.3 + 2); ctx.stroke(); } ctx.restore(); }
    if (/placas/.test(vis)) { ctx.strokeStyle = tono[0]; for (const k of [0.1, 0.35, 0.6]) { ctx.beginPath(); ctx.moveTo(cx - W2 * 0.55, cy + H2 * k); ctx.quadraticCurveTo(cx, cy + H2 * (k + 0.12), cx + W2 * 0.55, cy + H2 * k); ctx.stroke(); } remaches([[cx - W2 * 0.5, cy - H2 * 0.4], [cx + W2 * 0.5, cy - H2 * 0.4]]); }
    costura(cx, cy - H2 * 0.6, cx, cy + H2 * 0.8);
    ctx.fillStyle = tono[0]; ctx.fillRect(cx - W2 * 0.6, cy + H2 * 0.32, W2 * 1.2, 3);
  } else if (b?.ranura === 'cabeza') {
    const tipo = (b.visual as any).cabeza?.tipo ?? 'casco';
    if (tipo === 'capucha' || tipo === 'turbante') forma(() => { ctx.moveTo(cx - W2 * 0.7, cy + H2 * 0.7); ctx.quadraticCurveTo(cx - W2 * 0.9, cy - H2 * 0.6, cx, cy - H2 * 0.8); ctx.quadraticCurveTo(cx + W2 * 0.9, cy - H2 * 0.6, cx + W2 * 0.7, cy + H2 * 0.7); ctx.lineTo(cx + W2 * 0.35, cy + H2 * 0.3); ctx.quadraticCurveTo(cx, cy - H2 * 0.3, cx - W2 * 0.35, cy + H2 * 0.3); ctx.closePath(); }, false);
    else if (tipo === 'corona' || tipo === 'diadema' || tipo === 'aro') { forma(() => { ctx.moveTo(cx - W2 * 0.75, cy + H2 * 0.3); for (let k = 0; k <= 4; k++) { const xx = cx - W2 * 0.75 + (k * W2 * 1.5) / 4; ctx.lineTo(xx, cy - H2 * (k % 2 ? 0.1 : 0.6)); } ctx.lineTo(cx + W2 * 0.75, cy + H2 * 0.3); ctx.closePath(); }); ctx.fillStyle = '#c03040'; ctx.fillRect(cx - 2, cy - 2, 4, 4); }
    else if (tipo === 'cuernos') { forma(() => { ctx.arc(cx, cy + H2 * 0.2, W2 * 0.6, Math.PI, 0); ctx.lineTo(cx + W2 * 0.6, cy + H2 * 0.5); ctx.lineTo(cx - W2 * 0.6, cy + H2 * 0.5); ctx.closePath(); }); ctx.fillStyle = '#d8ccb0'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sg * W2 * 0.5, cy - H2 * 0.1); ctx.quadraticCurveTo(cx + sg * W2 * 1.0, cy - H2 * 0.3, cx + sg * W2 * 0.8, cy - H2 * 0.9); ctx.lineTo(cx + sg * W2 * 0.4, cy - H2 * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    else { forma(() => { ctx.moveTo(cx - W2 * 0.68, cy + H2 * 0.6); ctx.lineTo(cx - W2 * 0.7, cy - H2 * 0.05); ctx.quadraticCurveTo(cx - W2 * 0.66, cy - H2 * 0.8, cx, cy - H2 * 0.82); ctx.quadraticCurveTo(cx + W2 * 0.66, cy - H2 * 0.8, cx + W2 * 0.7, cy - H2 * 0.05); ctx.lineTo(cx + W2 * 0.68, cy + H2 * 0.6); ctx.closePath(); }); if (tipo === 'yelmo' || tipo === 'gran_yelmo' || tipo === 'mascara') { ctx.fillStyle = '#000'; ctx.fillRect(cx - W2 * 0.5, cy - H2 * 0.08, W2, 3); ctx.fillRect(cx - 1, cy - H2 * 0.08, 2, H2 * 0.5); } else { ctx.strokeStyle = tono[0]; ctx.beginPath(); ctx.moveTo(cx, cy - H2 * 0.8); ctx.lineTo(cx, cy + H2 * 0.2); ctx.stroke(); } remaches([[cx - W2 * 0.55, cy + H2 * 0.4], [cx + W2 * 0.55, cy + H2 * 0.4]]); }
  } else if (b?.ranura === 'izq' && fam === 'orbe') { const g = ctx.createRadialGradient(cx - 4, cy - 4, 1, cx, cy, W2 * 0.7); g.addColorStop(0, '#f0e0ff'); g.addColorStop(0.4, '#8050d0'); g.addColorStop(1, '#180830'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, W2 * 0.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (b?.ranura === 'izq' && fam === 'libro') { forma(() => ctx.rect(cx - W2 * 0.6, cy - H2 * 0.75, W2 * 1.2, H2 * 1.5), false); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(cx + W2 * 0.45, cy - H2 * 0.7, 3, H2 * 1.4); ctx.strokeStyle = '#c0a040'; ctx.strokeRect(cx - W2 * 0.35, cy - H2 * 0.35, W2 * 0.7, H2 * 0.5); }
  else if (b?.ranura === 'izq') {
    const t2 = (b.visual as any).izq?.tipo ?? 'escudo_redondo';
    if (t2 === 'escudo_redondo' || t2 === 'rodela') forma(() => ctx.ellipse(cx, cy, W2 * 0.82, H2 * 0.82, 0, 0, Math.PI * 2));
    else if (t2 === 'escudo_torre') forma(() => ctx.rect(cx - W2 * 0.7, cy - H2 * 0.85, W2 * 1.4, H2 * 1.7));
    else forma(() => { ctx.moveTo(cx - W2 * 0.8, cy - H2 * 0.8); ctx.lineTo(cx + W2 * 0.8, cy - H2 * 0.8); ctx.lineTo(cx + W2 * 0.7, cy + H2 * 0.1); ctx.quadraticCurveTo(cx + W2 * 0.4, cy + H2 * 0.7, cx, cy + H2 * 0.9); ctx.quadraticCurveTo(cx - W2 * 0.4, cy + H2 * 0.7, cx - W2 * 0.7, cy + H2 * 0.1); ctx.closePath(); });
    if (t2 === 'escudo_calavera') { ctx.fillStyle = '#e0d8c0'; ctx.beginPath(); ctx.arc(cx, cy - 2, W2 * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#000'; ctx.fillRect(cx - 5, cy - 4, 3, 3); ctx.fillRect(cx + 2, cy - 4, 3, 3); }
    else { ctx.fillStyle = tono[2]; ctx.beginPath(); ctx.arc(cx, cy - 2, W2 * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    remaches([[cx - W2 * 0.6, cy - H2 * 0.6], [cx + W2 * 0.6, cy - H2 * 0.6], [cx, cy + H2 * 0.6]]);
  } else if (b?.ranura === 'manos') {
    for (const sg of [-1, 1]) forma(() => { const ox = cx + sg * W2 * 0.42; ctx.moveTo(ox - W2 * 0.3, cy + H2 * 0.8); ctx.lineTo(ox - W2 * 0.32, cy - H2 * 0.1); ctx.lineTo(ox - W2 * 0.36, cy - H2 * 0.75); ctx.lineTo(ox - W2 * 0.14, cy - H2 * 0.82); ctx.lineTo(ox + W2 * 0.08, cy - H2 * 0.8); ctx.lineTo(ox + W2 * 0.3, cy - H2 * 0.6); ctx.lineTo(ox + W2 * 0.4, cy - H2 * 0.15); ctx.lineTo(ox + W2 * 0.3, cy + H2 * 0.8); ctx.closePath(); });
    ctx.fillStyle = tono[0]; ctx.fillRect(cx - W2 * 0.8, cy + H2 * 0.4, W2 * 1.6, 2);
  } else if (b?.ranura === 'pies') {
    for (const sg of [-1, 1]) forma(() => { const ox = cx + sg * W2 * 0.42; ctx.moveTo(ox - W2 * 0.25, cy - H2 * 0.85); ctx.lineTo(ox + W2 * 0.2, cy - H2 * 0.85); ctx.lineTo(ox + W2 * 0.22, cy + H2 * 0.35); ctx.lineTo(ox + W2 * 0.48, cy + H2 * 0.55); ctx.lineTo(ox + W2 * 0.48, cy + H2 * 0.82); ctx.lineTo(ox - W2 * 0.28, cy + H2 * 0.82); ctx.closePath(); });
    ctx.fillStyle = tono[0]; ctx.fillRect(cx - W2 * 0.9, cy + H2 * 0.7, W2 * 1.9, 2);
  } else if (b?.ranura === 'cinturon') { forma(() => ctx.rect(x + 2, cy - 5, w - 4, 10), false); const hb = /oro/.test(vis) ? '#e0b040' : '#a0a8b0'; ctx.strokeStyle = hb; ctx.lineWidth = 2; ctx.strokeRect(cx - 5, cy - 6, 10, 12); ctx.lineWidth = 1; for (let k = x + 6; k < x + w - 6; k += 6) { ctx.fillStyle = tono[2]; ctx.fillRect(k, cy - 1, 1, 2); } }
  else if (b?.ranura === 'anillo') { ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 6, 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#d0a040'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = o.rareza === 'normal' ? '#c03030' : colorObj(o); ctx.beginPath(); ctx.arc(cx, cy - 4, 3, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke(); }
  else if (b?.ranura === 'amuleto') { ctx.strokeStyle = '#a08040'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 7, cy - 9); ctx.quadraticCurveTo(cx, cy, cx + 7, cy - 9); ctx.stroke(); ctx.fillStyle = '#d0a040'; ctx.beginPath(); ctx.moveTo(cx, cy - 2); ctx.lineTo(cx + 6, cy + 4); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 6, cy + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = o.rareza === 'normal' ? '#3060c0' : colorObj(o); ctx.fillRect(cx - 2, cy + 2, 4, 4); }
  else forma(() => ctx.rect(cx - 6, cy - 6, 12, 12));
  ctx.restore();
}

// ------------------------------------------------------------------ tooltip de objeto
export function lineasObjeto(o: Objeto, h?: { nivel: number; fue: number; des: number; clase: string; conjuntos?: Record<string, number>; genero?: 'h' | 'm' }): [string, string][] {
  // (objetos de Diablo 2) lo no identificado y lo nuevo tienen su ficha
  { const d2 = lineasD2(o, h); if (d2) return d2; }
  const b = baseDe(o);
  const out: [string, string][] = [];
  out.push([TT(o.nombre), colorObj(o)]);
  if (o.rareza === 'raro' || o.rareza === 'unico' || o.rareza === 'legendario' || o.rareza === 'conjunto') if (b) out.push([TT(b.nombre), colorObj(o)]);
  if (o.rareza === 'legendario') out.push([T('Legendario', 'Legendary'), '#ff8a20']);
  if (o.vivo) out.push([T(`Arma viva: ${({ fuego: 'arde', frio: 'congela', rayo: 'chispea', veneno: 'supura', sombra: 'devora la luz', luz: 'resplandece', sangre: 'sangra', fisico: '' } as any)[o.vivo]}`, `Living weapon: ${({ fuego: 'burns', frio: 'freezes', rayo: 'sparks', veneno: 'festers', sombra: 'eats the light', luz: 'shines', sangre: 'bleeds', fisico: '' } as any)[o.vivo]}`), '#ffb060']);
  if (o.tipo === 'pocion') out.push([T('Clic derecho o 1-4 para beber', 'Right click or 1-4 to drink'), '#a0a0a0']);
  if (o.tipo === 'gema' || o.tipo === 'runa') out.push([T('Se engarza en un objeto con huecos', 'Can be socketed into an item'), '#a0a0a0']);
  if (o.base === 'pergamino_olvido' || o.base === 'cirio_abad') out.push([o.base === 'cirio_abad' ? T('Clic derecho: lo enciendes y reinicias tus habilidades y atributos', 'Right click: light it to reset your skills and attributes') : T('Clic derecho: reinicia tus habilidades y atributos', 'Right click: resets your skills and attributes'), '#c8a060']);
  else if (o.tipo === 'pergamino') out.push([T('Clic derecho: abre un portal al campamento', 'Right click: opens a portal to camp'), '#a0a0a0']);
  if (o.tipo === 'thor') {
    out.push([T('Equipo de Thor', 'Thor\'s gear'), '#9ec8ff']);
    if (o.tramo) out.push([T(`Armadura de tramo ${o.tramo}: más vida y menos daño recibido`, `Tier ${o.tramo} armor: more life and less damage taken`), '#e8e0d0']);
    const NOM: Record<string, [string, string]> = { thor_dano: ['% de daño de Thor', '% Thor damage'], thor_vida: ['% de vida de Thor', '% Thor life'], thor_vel: ['% de velocidad de Thor', '% Thor speed'] };
    for (const [k, v] of o.stats) if (NOM[k]) out.push([`+${v}${T(NOM[k][0], NOM[k][1])}`, '#8080ff']);
    out.push([T('Clic derecho: se lo pones a Thor', 'Right click: put it on Thor'), '#a0a0a0']);
    return out;
  }
  if (o.dano) out.push([`${b?.dosManos ? T('Daño a dos manos', 'Two-hand damage') : T('Daño', 'Damage')}: ${o.dano[0]} ${T('a', 'to')} ${o.dano[1]}`, '#e8e0d0']);
  // velocidad del arma: la base resta velocidad de ataque (0 normal, más es más lenta)
  if (o.dano && b) { const v = (b as any).vel ?? 0; out.push([`${T('Velocidad', 'Speed')}: ${v <= -20 ? T('muy rápida', 'very fast') : v < 0 ? T('rápida', 'fast') : v === 0 ? T('normal', 'normal') : v <= 10 ? T('lenta', 'slow') : T('muy lenta', 'very slow')}`, '#e8e0d0']); }
  // afinidad con la clase del que mira
  if (h && b?.ranura === 'arma') {
    const af = afinidadDe(b, h.clase), cn = TT(nombreClaseDe({ clase: h.clase, aspecto: h.genero ? { genero: h.genero } : null }));
    if (af === 'afin') out.push([T(`Afinidad: ${cn} (+15 % daño, +10 % velocidad)`, `Affinity: ${cn} (+15% damage, +10% speed)`), '#60e060']);
    else if (af === 'torpe') out.push([T(`Torpe en manos de ${cn} (−15 % daño)`, `Clumsy for a ${cn} (−15% damage)`), '#ff6050']);
  }
  if (o.efecto) { const ef = Object.values(EFECTO_LEGENDARIO).find((e) => e.id === o.efecto); if (ef) out.push([TT(ef.texto), '#ffb050']); }
  if (o.def) out.push([`${T('Defensa', 'Defense')}: ${o.def}`, '#e8e0d0']);
  if (b?.bloqueo) out.push([`${T('Bloqueo', 'Block')}: ${b.bloqueo}%`, '#e8e0d0']);
  // (sexta pasada) el cinto dice cuántas filas da al cinturón
  if (b?.ranura === 'cinturon' && (globalThis as any).__cinturonPorCinto) { const f = Math.min(PILA_CINTURON, FILAS_CINTO[b.id] ?? 3); out.push([T(`Cinturón: ${f} filas de pociones`, `Belt: ${f} rows of potions`), '#e8e0d0']); }
  if (o.durabMax > 0 && !o.stats.some((s) => s[0] === 'durabilidad_infinita')) out.push([`${T('Durabilidad', 'Durability')}: ${Math.ceil(o.durab)} ${T('de', 'of')} ${o.durabMax}`, o.durab <= 0 ? '#ff4040' : '#e8e0d0']);
  if (b) {
    const rn = Math.max(b.req.nivel ?? 1, reqNivel(o));
    if (b.clase) out.push([`(${T('Solo', 'Only')} ${b.clase})`, h && h.clase !== b.clase ? '#ff4040' : '#e8e0d0']);
    if (b.req.fue) out.push([`${T('Fuerza necesaria', 'Required Strength')}: ${b.req.fue}`, h && h.fue < b.req.fue ? '#ff4040' : '#e8e0d0']);
    if (b.req.des) out.push([`${T('Destreza necesaria', 'Required Dexterity')}: ${b.req.des}`, h && h.des < b.req.des ? '#ff4040' : '#e8e0d0']);
    if (rn > 1) out.push([T(`Requiere nivel ${rn}`, `Requires level ${rn}`), h && h.nivel < rn ? '#ff4040' : '#e8e0d0']);
  }
  const agrup = new Map<string, number>();
  for (const [s, v] of o.stats) agrup.set(s, (agrup.get(s) ?? 0) + v);
  for (const [s, v] of agrup) if (s !== 'dano_min' && s !== 'dano_max' || true) out.push([textoStat(s, v, IDI), '#7c94ff']);
  if (o.huecos) out.push([`${T('Huecos', 'Sockets')} (${o.engarces.length}/${o.huecos})`, '#a0a0a0']);
  // conjunto: su nombre y sus bonos (en verde los que ya da)
  const cj = o.conjunto ? CONJUNTOS.find((c) => c.id === o.conjunto) : undefined;
  if (cj) {
    const n = h?.conjuntos?.[cj.id] ?? 0;
    out.push([`${TT(cj.nombre)} (${n}/${cj.piezas.length})`, '#40d040']);
    for (const bn of cj.bonos) out.push([`${bn.piezas} ${T('piezas', 'pieces')}: ${bn.stats.map((st) => textoStat(st.stat, st.max, IDI)).join(', ')}`, n >= bn.piezas ? '#40d040' : '#707070']);
  }
  if (o.lore) for (const l of envolver(TT(o.lore), 260, 12)) out.push([l, '#b09060']);
  return out;
}
export function tooltip(lineas: [string, string][], x: number, y: number, extra?: [string, string][], op: { pie?: [string, string][]; clave?: string } = {}) {
  // (tanda 3: en el táctil, lo que habla del teclado dice el gesto o no sale; cada propiedad una sola vez)
  lineas = unaVez(lineasTactil(lineas, E.tactil)); if (extra) extra = lineasTactil(extra, E.tactil);
  const pie = lineasTactil(op.pie ?? [], E.tactil);
  // (6 dic 2026) lo de siempre mientras entra en la pantalla; si no, la comparación al lado, el pie fijo abajo y el resto se
  // desliza con la rueda (`tooltipLargo`). `__fichaSinScroll` lo deja crecer como antes.
  const conPie = pie.length ? [...lineas, ...pie] : lineas;
  const todas = extra ? [...conPie, ['', '#000'] as [string, string], ...extra] : conPie;
  if (!sinScroll() && todas.length * 16 + 12 > LH - 8) { tooltipLargo(lineas, x, y, extra, pie, op.clave ?? (lineas[0]?.[0] ?? '')); return; }
  let w = 0; for (const [s] of todas) w = Math.max(w, ancho(s, 13));
  w += 24; const h = todas.length * 16 + 12;
  let tx = x - w / 2, ty = y - h - 10;
  if (ty < 4) ty = y + 30;
  tx = Math.max(4, Math.min(LW - w - 4, tx)); ty = Math.max(4, Math.min(LH - h - 4, ty));
  // la ficha: fondo de piedra oscura, canto negro, filete de latón y cuatro remaches, el mismo lenguaje de los paneles
  tx = Math.round(tx); ty = Math.round(ty);
  (window as any).__tooltipGeo = { x: tx, y: ty, w, h, largo: false, t: performance.now() };
  fondoTooltip(tx, ty, w, h);
  todas.forEach(([s, c], i) => texto(s, tx + w / 2, ty + 20 + i * 16, { color: c, alin: 'center', tam: 13 }));
}
function fondoTooltip(tx: number, ty: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(10,8,7,0.95)'; ctx.fillRect(tx, ty, w, h);
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(tx - 0.5, ty - 0.5, w + 1, h + 1);
  ctx.strokeStyle = '#3a3630'; ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, h - 1);
  ctx.strokeStyle = '#7a6236'; ctx.strokeRect(tx + 2.5, ty + 2.5, w - 5, h - 5);
  ctx.fillStyle = '#c8a860'; for (const [qx, qy] of [[tx + 2, ty + 2], [tx + w - 4, ty + 2], [tx + 2, ty + h - 4], [tx + w - 4, ty + h - 4]]) ctx.fillRect(qx, qy, 2, 2);
}
/**
 * El tooltip que no entra (un legendario con todos sus afijos, huecos, conjunto y la comparación): la comparación va en una
 * segunda columna al lado si hay ancho, el pie (lo que hace el clic) queda fijo abajo, y lo demás se desliza con la rueda
 * del ratón (con el puntero sobre el objeto), con su barra y el velo en los cantos cortados. Va al costado del objeto.
 */
function tooltipLargo(lineas: [string, string][], x: number, y: number, extra: [string, string][] | undefined, pie: [string, string][], clave: string) {
  const anchoDe = (l: [string, string][]) => { let w = 0; for (const [s] of l) w = Math.max(w, ancho(s, 13)); return w; };
  const wA = anchoDe(lineas), wB = extra ? anchoDe(extra) : 0, wP = anchoDe(pie), BARRA = 12;
  const dos = !!extra && wA + wB + 36 + 24 + BARRA <= LW - 8;
  const cols: { l: [string, string][]; w: number }[] = dos ? [{ l: lineas, w: wA }, { l: extra!, w: wB }] : [{ l: extra ? [...lineas, ['', '#000'], ...extra] : lineas, w: Math.max(wA, wB) }];
  const filas = Math.max(...cols.map((c) => c.l.length)), alto = filas * 16 + 4;
  const ayuda: [string, string] = [E.tactil && !viejo3('__pistasTecladoViejas') ? T('Desliza para ver más', 'Swipe to see more') : T('Rueda del ratón: ver más', 'Mouse wheel: see more'), '#7a6a50'];
  const pieT = [...pie];
  const maxH = LH - 8, pieH0 = pieT.length * 16;
  const corta = alto + 12 + pieH0 + (pieH0 ? 8 : 0) > maxH;
  if (corta) pieT.push(ayuda);
  const pieH = pieT.length * 16 + (pieT.length ? 8 : 0);
  const vh = Math.min(alto, maxH - 12 - pieH);
  const textoW = dos ? wA + 36 + wB : cols[0].w;
  const w = Math.min(LW - 8, Math.max(textoW + 24 + (corta ? BARRA : 0), Math.max(wP, ancho(ayuda[0], 11)) + 24));
  const h = vh + 12 + pieH;
  // al costado del objeto (encima o debajo lo taparía entero)
  let tx = x - 34 - w; if (tx < 4) tx = x + 34 + w <= LW - 4 ? x + 34 : Math.max(4, Math.min(LW - w - 4, x - w / 2));
  const ty = Math.round(Math.max(4, Math.min(LH - h - 4, y - h / 2))); tx = Math.round(tx);
  fondoTooltip(tx, ty, w, h);
  (window as any).__tooltipGeo = { x: tx, y: ty, w, h, largo: true, dos, corta, pieY: ty + 6 + vh + 4, t: performance.now() };
  const vista: [number, number, number, number] = [tx + 6, ty + 6, w - 12 - (corta ? BARRA : 0), vh];
  const sy = deslizar('tooltip', clave, vista, alto, { rueda: true, siempreRueda: true, paso: 48 });
  ctx.save(); ctx.beginPath(); ctx.rect(vista[0], vista[1], vista[2], vista[3]); ctx.clip();
  let cx0 = tx + 12 + (w - 24 - (corta ? BARRA : 0) - textoW) / 2;
  cols.forEach((c, k) => {
    const cx = cx0 + c.w / 2;
    c.l.forEach(([s, col], i) => { const yy = ty + 20 + i * 16 - sy; if (yy > vista[1] - 4 && yy < vista[1] + vh + 16) texto(s, cx, yy, { color: col, alin: 'center', tam: 13, max: c.w + 4 }); });
    if (dos && k === 0) { ctx.fillStyle = '#3a3024'; ctx.fillRect(Math.round(cx0 + c.w + 18), vista[1] + 4, 1, Math.max(vh, Math.min(alto, vh)) - 8); }
    cx0 += c.w + 36;
  });
  ctx.restore();
  marcoDesliz(vista, alto, sy, [10, 8, 7], { bx: tx + w - 4 - BARRA + 3 });
  if (pieT.length) {
    const py = ty + 6 + vh + 4;
    ctx.fillStyle = '#3a3024'; ctx.fillRect(tx + 10, py, w - 20, 1);
    pieT.forEach(([s, c], i) => texto(s, tx + w / 2, py + 16 + i * 16, { color: c, alin: 'center', tam: s === ayuda[0] ? 11 : 13, max: w - 16 }));
  }
}
