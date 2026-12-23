// El HUD pintado (23 dic 2026, Rick: "revisa el HUD para mejorarlo... que no tape la pantalla, tiene que ser estético y alineado al juego", "que la vida y maná
// también tengan más vida"). Es el concepto que él eligió (el rosetón en ruinas, la gárgola y el monje de la vela), pero con la pintura de verdad en vez de piedra
// tallada por código: las piezas salen recortadas de los dos conceptos (hornear/hud_pintado/recortar.py) y acá se arman a la medida de cada pantalla.
//   PC: los orbes en las esquinas con su aro de hierro, la gárgola encima de la sangre y el monje detrás del maná (su vela ES el maná), y en el medio una consola
//   baja y angosta: el dintel con la experiencia encendida en su filete de oro, dos ventanas ojivales para los poderes del ratón, diez marcos de hierro para los
//   atajos, cuatro frascos en su cuna y el rosetón de la Marca con el nivel. Sin puentes ni torres: tapa menos que el de antes.
//   Los orbes son líquido vivo (orbe_gl.ts). Cada casilla lleva la luz de su elemento: el color dice qué es.
// `__hudPintadoViejo` vuelve al Rosetón tallado. Sin las piezas (o en la barra Forjada y la Clásica) no se usa.
import { ctx, E, RES, fijarAltoHud, hudRoseton } from '../nucleo/lienzo';
import { T, TT, dentro, tooltip, envolver, rasterACanvas } from './comun';
import { ui, alternar, casillaPoder, casillaAtajo, casillaCinturon, fichasBarra, pistaRoseton, botonesTactilesBarra, cambiarAgresivo, COLOR_POCION, type PanelId } from './juego_ui';
import { hud } from './hud_rects';
import { habilidadDe, costoMana, usarPocion, type Juego } from '../juego/mundo';
import { cant, nivelHab, tiposCinturon, xpPara } from '../juego/heroe';
import type { Habilidad } from '../datos/clases';
import { casillaPoderForjada, type EstadoCasilla } from './forja_habilidad';
import { pulsoHud, type Pulso } from './forja_viva';
import { ayudaReliquia } from './forja_reliquia';
import { alternarRegistro, registroAbierto } from './registro';
import { malesOrbe, fraccionAguante } from './reglas_ui';
import { lienzoForjado } from './letra_forjada';
import { anchoGotico } from './letra_gotica';
import { reliquiaPintada } from './reliquia_pintada';
import { pintarOrbes, moverLiquido, liquidoNuevo, type Liquido } from './orbe_gl';
import { orbeVivo } from './forja_orbe';
import { teclaAtajo } from './forja_panel';
import { letrero } from './hud_forja';

const G = window as any, RAIZ = './mov/extra/hud/', cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
interface Pz { x: number; y: number; w: number; h: number; ancla?: [number, number]; r?: number; vano?: [number, number, number, number]; ojos?: [number, number][] }
/** (con llave hasta que estén el PC, el iPad y el teléfono: `__hudPintado` lo prende para las pruebas) */
const HECHO = false;
let im: HTMLImageElement | null = null, medio: HTMLCanvasElement | null = null, M: Record<string, Pz> | null = null, pidio = false, falla = false;
/** Pide las piezas (al arrancar el juego: 320 KB). */
export function pedirHudPintado() {
  if (pidio || G.__hudPintadoViejo) return; pidio = true; const i = new Image(); i.decoding = 'async'; i.onerror = () => { falla = true; }; i.src = RAIZ + 'hud.webp';
  Promise.all([i.decode(), fetch(RAIZ + 'hud.json').then((r) => { if (!r.ok) throw new Error('sin mapa'); return r.json(); })]).then(([, m]) => { im = i; M = m; }).catch(() => { falla = true; });
}
export const hudPintado = (): boolean => { if (!hudRoseton() || G.__hudPintadoViejo || falla || !(HECHO || G.__hudPintado)) return false; if (!im) { pedirHudPintado(); return false; } return true; };

// ------------------------------------------------------------------ pegar piezas
export type C2 = CanvasRenderingContext2D;
/** De dónde se lee: por debajo de la mitad, de la lámina ya achicada (achicar de un tirón deja dientes). */
function fuente(e: number): [CanvasImageSource, number] {
  if (e > 0.62) return [im!, 1]; if (!medio) { medio = document.createElement('canvas'); medio.width = im!.naturalWidth >> 1; medio.height = im!.naturalHeight >> 1; const g = medio.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im!, 0, 0, medio.width, medio.height); } return [medio, 0.5];
}
const suave = (g: C2) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
export const medida = (id: string) => M![id];
/** Un pedazo (sx, sy, sw, sh) de una pieza en (x, y, w, h). */
export function tramo(g: C2, id: string, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number) { const p = M![id], [f, k] = fuente(Math.min(w / sw, h / sh)); g.drawImage(f, (p.x + sx) * k, (p.y + sy) * k, sw * k, sh * k, x, y, w, h); }
/** Una pieza entera con su ancla en (x, y), a escala e. */
export function pz(g: C2, id: string, x: number, y: number, e: number, a = 1) { const p = M![id], [ax, ay] = p.ancla ?? [0, 0]; if (a < 1) g.globalAlpha = a; tramo(g, id, 0, 0, p.w, p.h, x - ax * e, y - ay * e, p.w * e, p.h * e); if (a < 1) g.globalAlpha = 1; }
/** Una pieza estirada sin deformar los cantos: `b` puntos de borde en la pieza, a escala e. */
export function nueve(g: C2, id: string, x: number, y: number, w: number, h: number, b: number, e: number) {
  const p = M![id], q = b * e, xs = [[0, b, x, q], [b, p.w - 2 * b, x + q, w - 2 * q], [p.w - b, b, x + w - q, q]], ys = [[0, b, y, q], [b, p.h - 2 * b, y + q, h - 2 * q], [p.h - b, b, y + h - q, q]];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { if (i === 1 && j === 1) continue; const [sx, sw, dx, dw] = xs[i], [sy, sh, dy, dh] = ys[j]; tramo(g, id, sx, sy, sw, sh, dx, dy, dw, dh); }
}
export function lienzo(w: number, h: number): [HTMLCanvasElement, C2] { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d')!; suave(g); return [c, g]; }
/** La silueta de lo pintado en negro difuso, por debajo: despega el HUD del mundo sin ponerle una caja. */
export function sombraDe(c: HTMLCanvasElement, dif: number, a: number, dy = 0): HTMLCanvasElement {
  const [s, g] = lienzo(c.width, c.height), k = 0.25, [m, q] = lienzo(c.width * k, c.height * k); q.drawImage(c, 0, 0, m.width, m.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, m.width, m.height);
  const n = 14, r = dif * k; g.globalAlpha = 1; for (let i = 0; i < n; i++) { const an = i * 2.4, rr = r * Math.sqrt((i + 0.5) / n); g.globalAlpha = 1 - Math.pow(1 - a, 1 / (n * 0.45)); g.drawImage(m, Math.cos(an) * rr / k, dy + Math.sin(an) * rr / k, c.width, c.height); }
  g.globalAlpha = 1; g.drawImage(c, 0, 0); return s;
}
/** El color de cada elemento (la luz de la casilla). */
const ELEM: Record<string, string> = { fuego: '255,96,24', frio: '90,170,255', rayo: '150,170,255', veneno: '110,220,50', sombra: '150,80,255', luz: '255,214,110', sagrado: '255,214,110', sangre: '230,24,30', fisico: '214,160,96', hueso: '220,210,180', tierra: '190,140,80' };
export const colorDe = (hb: Habilidad) => ELEM[hb.elem as string] ?? '214,160,96';

// ------------------------------------------------------------------ los orbes: el líquido y lo que lo empuja
const liq: Record<'v' | 'm', Liquido> = { v: liquidoNuevo(), m: liquidoNuevo() }; let antJ: Juego | null = null, posA: [number, number, number] | null = null, vel: [number, number] = [0, 0], recA: Record<string, number> = {}, bebA = -9;
const cuadros: Record<string, { c: HTMLCanvasElement; k: string }> = {};
/** Mueve los dos líquidos con lo que hace el héroe y los deja pintados en el lienzo de la tarjeta. Devuelve cómo pegar cada uno. */
export function orbesVivos(j: Juego, P: Pulso, R: number, t: number): (lado: 'v' | 'm', cx: number, cy: number) => void {
  const h = j.heroe as any; if (antJ !== j) { antJ = j; posA = null; liq.v = liquidoNuevo(P.kV); liq.m = liquidoNuevo(P.kM); recA = {}; }
  // hacia dónde va en la pantalla (casillas isométricas): eso lo inclina
  if (posA && t > posA[2]) { const dt = Math.max(0.008, t - posA[2]), dx = h.x - posA[0], dy = h.y - posA[1], salto = Math.hypot(dx, dy) > 2; const vx = salto ? 0 : (dx - dy) / dt, vy = salto ? 0 : (dx + dy) / dt, q = Math.min(1, dt * 12); vel = [vel[0] + (vx - vel[0]) * q, vel[1] + (vy - vel[1]) * q]; } posA = [h.x, h.y, t];
  let lanzo = 0; for (const id in h.recargas) { const v = h.recargas[id]; if (v > (recA[id] ?? 0) + 0.05) lanzo = 0.75; recA[id] = v; } if (h.accion === 'lanzar' && liq.m.rem < 0.3) lanzo = Math.max(lanzo, 0.45);
  let traV = 0, traM = 0; if (P.bebio && h.bebio && h.bebio.t !== bebA) { bebA = h.bebio.t; if (P.bebio.tipo !== 'mana') traV = 1; if (P.bebio.tipo !== 'vida') traM = 1; }
  const anda = Math.hypot(vel[0], vel[1]) > 1.2, vx = cl(vel[0], -9, 9);
  moverLiquido(liq.v, { k: P.kV, vx, vy: vel[1], anda, remolino: traV, ven: h.veneno > 0 ? 1 : 0, frio: cl(Math.max((h.frio ?? 0) / 2.5, h.congelado > 0 ? 1 : 0)), fue: P.arde }, t);
  moverLiquido(liq.m, { k: P.kM, vx, vy: vel[1], anda, remolino: Math.max(traM, lanzo), seco: P.kM < 0.08 ? 1 : 0 }, t); G.__liquidos = liq;
  const rg = Math.max(8, Math.round(R)), o = pintarOrbes(rg, [{ m: 0, L: liq.v, lat: P.lat }, { m: 1, L: liq.m, lat: P.subio * 0.4 }], t);
  return (lado, cx, cy) => {
    const i = lado === 'v' ? 0 : 1;
    if (o) { ctx.drawImage(o.cv, i * o.lado, 0, o.lado, o.lado, Math.round(cx - o.lado / 2), Math.round(cy - o.lado / 2), o.lado, o.lado); return; }
    // (sin tarjeta: el orbe de cuadros de siempre, a dos puntos por punto)
    const D = Math.max(1, Math.round(rg / 46)), r2 = Math.round(rg / D), f = Math.floor(t * 8) % 16, q = Math.round((lado === 'v' ? P.kV : P.kM) * 2 * r2), tipo = lado === 'm' ? 'mana' : h.veneno > 0 ? 'veneno' : h.frio > 0 ? 'helado' : 'vida', k = `${tipo}${r2}|${q}|${f}`;
    let u = cuadros[lado]; if (!u || u.k !== k) u = cuadros[lado] = { c: rasterACanvas(orbeVivo(tipo as 'vida', q / (2 * r2), f, r2)), k }; const w = u.c.width * D; const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(u.c, Math.round(cx - w / 2), Math.round(cy - w / 2), w, w); ctx.imageSmoothingEnabled = s;
  };
}
/** Un resplandor redondo sumado. */
export function brillo(x: number, y: number, r: number, rgb: string, a: number) { if (a <= 0.004) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.36})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
const cifras = new Map<string, HTMLCanvasElement>();
/** Las cifras del nivel, forjadas, centradas en (x, y), de `alto` puntos del aparato. */
export function cifraForjada(s: string, x: number, y: number, alto: number, tono: 'oro' | 'hueso' | 'brasa' | 'hierro' = 'oro') {
  const kp = Math.max(0.4, alto / 11), k = `${s}|${tono}|${kp.toFixed(2)}`; let c = cifras.get(k); if (!c) { c = lienzoForjado(s, tono as any, 'grande', kp).c; if (cifras.size > 60) cifras.clear(); cifras.set(k, c); } ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2));
}

/** Una cifra o una tecla sobre su plaquita oscura (se lee encima de cualquier ícono). */
export function placaCifra(s: string, x: number, y: number, alto: number, tono: 'oro' | 'hueso' | 'brasa' | 'hierro' = 'hueso', izq = false) {
  const w = anchoForjado(s, alto), h = alto * 1.1, X = izq ? x + Math.max(0, w / 2 - alto * 0.35) : x, r = h * 0.62, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.86)'); g.addColorStop(0.62, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(X, y); ctx.scale(w / 2 + r, h / 2 + r * 0.8); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); cifraForjada(s, X, y, alto, tono);
}
/** Lo que mide un texto forjado de `alto` puntos. */
export const anchoForjado = (s: string, alto: number) => anchoGotico(s, 'grande') * Math.max(0.4, alto / 11);

// ------------------------------------------------------------------ los frascos
const tenidos = new Map<string, HTMLCanvasElement>();
/** El frasco en su cuna con el líquido de su color y a la altura de lo que queda (n de 4). */
export function frascoPintado(col: string | null, n: number, e: number): HTMLCanvasElement {
  const k = `${col}|${n}|${e.toFixed(3)}`; let c = tenidos.get(k); if (c) return c; const p = M!.frasco, l = M!.liquido, [cv, g] = lienzo(p.w * e, p.h * e); tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e);
  if (col && n > 0) {
    const [ax, ay] = p.ancla!, [lx, ly] = l.ancla!, w = l.w * e, h = l.h * e, rr = 66 * 0.62 * e, X = ax * e, Y = ay * e, sup = Y + rr * (0.95 - 1.42 * Math.min(1, n / 4)), [q2, u2] = lienzo(p.w * e, p.h * e);
    // la esfera de líquido: su color hondo al canto, encendido al medio, y la lámina de arriba
    u2.save(); u2.beginPath(); u2.arc(X, Y, rr * 0.985, 0, Math.PI * 2); u2.clip(); u2.beginPath(); u2.rect(0, sup, p.w * e, p.h * e); u2.clip(); const gr = u2.createRadialGradient(X, Y + rr * 0.25, rr * 0.05, X, Y, rr); gr.addColorStop(0, aclara(col, 0.42)); gr.addColorStop(0.42, col); gr.addColorStop(1, oscurece(col, 0.72)); u2.fillStyle = gr; u2.fillRect(0, 0, p.w * e, p.h * e); u2.globalCompositeOperation = 'overlay'; u2.globalAlpha = 0.85; u2.drawImage(...pedazo('liquido', X - lx * e, Y - ly * e + (sup - (Y - rr * 0.36)), w, h * 1.5)); u2.restore();
    const an = Math.sqrt(Math.max(0, rr * rr - (sup - Y) * (sup - Y))) * 0.97; if (an > 1) { u2.fillStyle = aclara(col, 0.24); u2.beginPath(); u2.ellipse(X, sup, an, Math.max(1, an * 0.16), 0, 0, Math.PI * 2); u2.fill(); u2.strokeStyle = aclara(col, 0.62); u2.lineWidth = Math.max(0.8, e * 2); u2.beginPath(); u2.ellipse(X, sup, an, Math.max(1, an * 0.16), 0, 0, Math.PI); u2.stroke(); }
    g.globalAlpha = 0.94; g.drawImage(q2, 0, 0); g.globalAlpha = 1;
    // el vidrio por delante: el brillo de la pintura vuelve encima, y la cuna
    g.save(); g.beginPath(); g.arc(X, Y, rr, 0, Math.PI * 2); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.75; tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e); g.restore(); g.save(); g.beginPath(); g.rect(0, Y + rr * 0.9, p.w * e, p.h * e); g.clip(); tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e); g.restore();
  }
  if (tenidos.size > 80) tenidos.clear(); tenidos.set(k, cv); return cv;
}
const pedazo = (id: string, x: number, y: number, w: number, h: number): [CanvasImageSource, number, number, number, number, number, number, number, number] => { const p = M![id]; return [im!, p.x, p.y, p.w, p.h, x, y, w, h]; };
const num = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }, aclara = (c: string, k: number) => `rgb(${num(c).map((v) => Math.round(v + (255 - v) * k)).join(',')})`, oscurece = (c: string, k: number) => `rgb(${num(c).map((v) => Math.round(v * (1 - k))).join(',')})`;

// ------------------------------------------------------------------ los signos de las placas, grabados en latón
const SIGNO: Record<string, (g: C2, s: number) => void> = {
  pers: (g, s) => { g.beginPath(); g.arc(0, -s * 0.42, s * 0.34, 0, 7); g.fill(); g.beginPath(); g.moveTo(-s * 0.78, s * 0.86); g.quadraticCurveTo(-s * 0.7, s * 0.02, 0, s * 0.02); g.quadraticCurveTo(s * 0.7, s * 0.02, s * 0.78, s * 0.86); g.fill(); },
  inv: (g, s) => { g.beginPath(); g.moveTo(-s * 0.72, -s * 0.18); g.lineTo(s * 0.72, -s * 0.18); g.lineTo(s * 0.84, s * 0.86); g.lineTo(-s * 0.84, s * 0.86); g.closePath(); g.fill(); g.lineWidth = s * 0.2; g.beginPath(); g.arc(0, -s * 0.22, s * 0.42, Math.PI, 0); g.stroke(); },
  habs: (g, s) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 4 === 0 ? s : i % 2 === 0 ? s * 0.62 : s * 0.24; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  mapa: (g, s) => { g.beginPath(); g.moveTo(-s * 0.9, -s * 0.5); g.lineTo(-s * 0.3, -s * 0.78); g.lineTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.9, -s * 0.78); g.lineTo(s * 0.9, s * 0.52); g.lineTo(s * 0.3, s * 0.8); g.lineTo(-s * 0.3, s * 0.52); g.lineTo(-s * 0.9, s * 0.8); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(-s * 0.3, -s * 0.7); g.lineTo(-s * 0.3, s * 0.52); g.moveTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.3, s * 0.74); g.stroke(); g.globalCompositeOperation = 'source-over'; },
  menu: (g, s) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const [q, r] of [[-0.25, 0.66], [-0.15, 0.98], [0.15, 0.98], [0.25, 0.66]]) g.lineTo(Math.cos(a + q) * s * r, Math.sin(a + q) * s * r); } g.closePath(); g.moveTo(s * 0.30, 0); g.arc(0, 0, s * 0.30, 0, Math.PI * 2, true); g.fill('evenodd'); },
  escudo: (g, s) => { g.beginPath(); g.moveTo(0, -s * 0.92); g.quadraticCurveTo(s * 0.5, -s * 0.62, s * 0.76, -s * 0.66); g.quadraticCurveTo(s * 0.82, s * 0.36, 0, s * 0.94); g.quadraticCurveTo(-s * 0.82, s * 0.36, -s * 0.76, -s * 0.66); g.quadraticCurveTo(-s * 0.5, -s * 0.62, 0, -s * 0.92); g.fill(); },
  espada: (g, s) => { g.save(); g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -s * 1.08); g.lineTo(s * 0.15, -s * 0.84); g.lineTo(s * 0.13, s * 0.3); g.lineTo(s * 0.44, s * 0.3); g.lineTo(s * 0.44, s * 0.46); g.lineTo(s * 0.12, s * 0.46); g.lineTo(s * 0.12, s * 0.92); g.lineTo(-s * 0.12, s * 0.92); g.lineTo(-s * 0.12, s * 0.46); g.lineTo(-s * 0.44, s * 0.46); g.lineTo(-s * 0.44, s * 0.3); g.lineTo(-s * 0.13, s * 0.3); g.lineTo(-s * 0.15, -s * 0.84); g.closePath(); g.fill(); g.restore(); },
  correr: (g, s) => { g.lineWidth = s * 0.26; g.lineJoin = 'miter'; for (const d of [-0.5, 0.28]) { g.beginPath(); g.moveTo(s * (d - 0.2), -s * 0.66); g.lineTo(s * (d + 0.42), 0); g.lineTo(s * (d - 0.2), s * 0.66); g.stroke(); } },
  caminar: (g, s) => { g.lineWidth = s * 0.26; g.beginPath(); g.moveTo(-s * 0.28, -s * 0.66); g.lineTo(s * 0.34, 0); g.lineTo(-s * 0.28, s * 0.66); g.stroke(); },
  registro: (g, s) => { g.beginPath(); g.rect(-s * 0.66, -s * 0.82, s * 1.32, s * 1.64); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.14; for (const y of [-0.42, -0.08, 0.26]) { g.beginPath(); g.moveTo(-s * 0.4, s * y); g.lineTo(s * (y > 0.2 ? 0.12 : 0.4), s * y); g.stroke(); } g.globalCompositeOperation = 'source-over'; },
  libro: (g, s) => { g.beginPath(); g.moveTo(0, -s * 0.56); g.quadraticCurveTo(-s * 0.46, -s * 0.9, -s * 0.96, -s * 0.66); g.lineTo(-s * 0.96, s * 0.62); g.quadraticCurveTo(-s * 0.46, s * 0.4, 0, s * 0.74); g.quadraticCurveTo(s * 0.46, s * 0.4, s * 0.96, s * 0.62); g.lineTo(s * 0.96, -s * 0.66); g.quadraticCurveTo(s * 0.46, -s * 0.9, 0, -s * 0.56); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(0, s * 0.7); g.stroke(); g.globalCompositeOperation = 'source-over'; },
  mas: (g, s) => { for (const d of [-0.62, 0, 0.62]) { g.beginPath(); g.arc(s * d, 0, s * 0.19, 0, 7); g.fill(); } },
};
const signos = new Map<string, HTMLCanvasElement>();
/** Un signo de latón con su filo de luz arriba y su sombra, de radio s. `tono`: apagado (hierro), latón o encendido. */
export function signo(id: string, s: number, tono: 0 | 1 | 2 = 1): HTMLCanvasElement {
  const k = `${id}|${s.toFixed(1)}|${tono}`; let c = signos.get(k); if (c) return c; const w = Math.ceil(s * 2.5), [m, g] = lienzo(w, w); g.translate(w / 2, w / 2); g.fillStyle = g.strokeStyle = '#fff'; (SIGNO[id] ?? SIGNO.menu)(g, s);
  const tin = (a: string, b: string): HTMLCanvasElement => { const [t, u] = lienzo(w, w), gr = u.createLinearGradient(0, w * 0.1, 0, w * 0.9); gr.addColorStop(0, a); gr.addColorStop(1, b); u.drawImage(m, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = gr; u.fillRect(0, 0, w, w); return t; }, P = [['#8b8a88', '#4c4b4c', '#c2c2c2'], ['#d9b369', '#7c5524', '#ffeab4'], ['#ffdf94', '#d07a28', '#fffbe0']][tono], q = Math.max(0.6, s * 0.09);
  const [o, u] = lienzo(w, w); u.globalAlpha = 0.8; u.drawImage(tin('#000', '#000'), q * 1.3, q * 1.6); u.globalAlpha = 1; u.drawImage(tin('#120b05', '#120b05'), q, q); u.drawImage(tin(P[2], P[2]), -q * 0.7, -q * 0.7); u.drawImage(tin(P[0], P[1]), 0, 0); signos.set(k, o); if (signos.size > 120) signos.delete(signos.keys().next().value!); return o;
}

// ------------------------------------------------------------------ la geometría de PC (en puntos del aparato)
interface Caja { x: number; y: number; w: number; h: number }
interface GeoPC { clave: string; k: number; W: number; H: number; R: number; V: [number, number]; Mn: [number, number]; x0: number; x1: number; yT: number; hC: number; pod: Caja[]; ven: Caja[]; ata: Caja[]; fr: Caja[]; pla: { id: string; c: Caja }[]; ros: [number, number, number, number]; rec: Caja; xp: Caja; eC: number; tapa: number }
function geoPC(W: number, H: number): GeoPC | null {
  const k = Math.min(Math.max(0.68, H / 1080), W / 1720); if (k < 0.5) return null; const u = (v: number) => Math.round(v * k), hC = u(84), yT = H - hC, S = u(54), gS = u(3), lW = u(66), lH = u(104), fW = u(48), fH = u(64), gG = u(9), pW = u(33), pH = u(27), cen = u(150);
  const tot = 2 * (2 * pW + u(4) + gG + lW + gG + 5 * S + 4 * gS + gG + 2 * fW + gG) + cen; let x = Math.round((W - tot) / 2); const x0 = x, yS = yT + u(23), pod: Caja[] = [], ven: Caja[] = [], ata: Caja[] = [], fr: Caja[] = [], pla: GeoPC['pla'] = [];
  const placas = (ids: string[]) => { ids.forEach((id, i) => pla.push({ id, c: { x: x + (i % 2) * (pW + u(4)), y: yT + u(22) + (i >> 1) * (pH + u(3)), w: pW, h: pH } })); x += 2 * pW + u(4); }, V0 = M!.ventana.vano!;
  const ventana = () => { const v: Caja = { x, y: H - u(3) - lH, w: lW, h: lH }, e = lW / M!.ventana.w, ey = lH / M!.ventana.h; ven.push(v); const w = (V0[2] - V0[0]) * e; pod.push({ x: Math.round(x + V0[0] * e), y: Math.round(v.y + V0[3] * ey - w), w: Math.round(w), h: Math.round(w) }); x += lW; };
  const fila = () => { for (let i = 0; i < 5; i++) { ata.push({ x, y: yS, w: S, h: S }); x += S + (i < 4 ? gS : 0); } }, frascos = () => { for (let i = 0; i < 2; i++) { fr.push({ x, y: H - u(4) - fH, w: fW, h: fH }); x += fW; } };
  placas(['pers', 'inv', 'habs', 'mapa']); x += gG; ventana(); x += gG; fila(); x += gG; frascos(); x += gG; const cx = x + cen / 2; x += cen + gG; frascos(); x += gG; fila(); x += gG; ventana(); x += gG; placas(['agresivo', 'correr', 'registro', 'menu']);
  const R = u(75), eC = R / 112.5, V: [number, number] = [u(122), H - u(110)], Mn: [number, number] = [W - u(122), H - u(110)], rR = u(53);
  return { clave: `${W}x${H}`, k, W, H, R, V, Mn, x0: x0 - u(12), x1: x + u(12), yT, hC, pod, ven, ata, fr, pla, ros: [cx, yT - u(8), rR, rR * 113.5 / 150], rec: { x: cx - cen / 2 + u(4), y: H - u(36), w: cen - u(8), h: u(30) }, xp: { x: x0 + u(14), y: yT + u(8), w: x - x0 - u(28), h: Math.max(3, u(6)) }, eC, tapa: 0 };
}
interface Arm { g: GeoPC; izq: HTMLCanvasElement; izqX: number; izqY: number; mon: HTMLCanvasElement; mon0: HTMLCanvasElement; monX: number; monY: number; der: HTMLCanvasElement; derX: number; derY: number; con: HTMLCanvasElement; conX: number; conY: number; oro: HTMLCanvasElement; ojos: [number, number][]; vela: [number, number]; eG: number; mask: Uint8Array; mw: number; mh: number; my: number }
let arm: Arm | null = null;
function armar(W: number, H: number): Arm | null {
  if (arm && arm.g.clave === `${W}x${H}`) return arm; const g = geoPC(W, H); if (!g) { arm = null; return null; } const t0 = performance.now(), k = g.k, u = (v: number) => Math.round(v * k), eC = g.eC;
  // ---- la casa de la sangre: el aro con su piedra y la gárgola encaramada (sus garras sobre el hierro)
  const eG = 0.36 * k, gp = M!.gargola, alto = u(330), iw = u(300), [izq0, qi] = lienzo(iw, alto), oy = H - alto; pz(qi, 'casaV', g.V[0], g.V[1] - oy, eC); const gx = g.V[0] - u(4), gy = g.V[1] - oy - g.R - u(15); pz(qi, 'gargola', gx, gy, eG); pieOscuro(qi, iw, alto, u(46));
  const ojos = (gp.ojos ?? []).map(([a, b]) => [gx + (a - gp.ancla![0]) * eG, gy + (b - gp.ancla![1]) * eG + oy] as [number, number]);
  // ---- la casa del maná: el monje va detrás del orbe, el aro delante
  const [der0, qd] = lienzo(iw, alto); pz(qd, 'casaM', iw - (W - g.Mn[0]), g.Mn[1] - oy, eC); pieOscuro(qd, iw, alto, u(46));
  const eM = 0.37 * k, mx = iw - (W - g.Mn[0]) - u(15), my = g.Mn[1] - oy - g.R - u(39), hazM = (id: string) => { const [c, q] = lienzo(iw, alto); pz(q, id, mx, my, eM); return c; }, mon = sombraDe(hazM('monje'), u(12), 0.6, u(2)), mon0 = hazM('monje0');
  // ---- la consola
  const rT = g.ros[1] - g.ros[2] - u(6), cy0 = Math.min(rT, g.ven[0].y - u(10)), cw = g.x1 - g.x0 + u(24), ch = H - cy0, X0 = g.x0 - u(12), [con0, q] = lienzo(cw, ch), X = (v: number) => v - X0, Y = (v: number) => v - cy0;
  { // el muro, con la luz arriba y perdiéndose hacia el piso
    q.save(); q.beginPath(); q.rect(X(g.x0), Y(g.yT + u(6)), g.x1 - g.x0, g.hC); q.clip(); const p = M!.muro, e = 0.62 * k, w = p.w * e, h = p.h * e; for (let y = Y(g.yT); y < ch; y += h) for (let x = X(g.x0) - ((Math.floor(y) * 7) % Math.floor(w)); x < cw; x += w) tramo(q, 'muro', 0, 0, p.w, p.h, x, y, w + 1, h + 1);
    const gr = q.createLinearGradient(0, Y(g.yT), 0, ch); gr.addColorStop(0, 'rgba(0,0,0,.72)'); gr.addColorStop(0.3, 'rgba(0,0,0,.30)'); gr.addColorStop(0.75, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,.86)'); q.fillStyle = gr; q.fillRect(0, Y(g.yT), cw, g.hC); q.restore(); }
  // los herrajes entre un grupo y otro
  for (const [a, b] of [[g.pla[3].c.x + g.pla[3].c.w, g.ven[0].x], [g.ven[0].x + g.ven[0].w, g.ata[0].x], [g.ata[4].x + g.ata[4].w, g.fr[0].x], [g.fr[3].x + g.fr[3].w, g.ata[5].x], [g.ata[9].x + g.ata[9].w, g.ven[1].x], [g.ven[1].x + g.ven[1].w, g.pla[4].c.x]]) { const p = M!.herraje, e = 0.27 * k; tramo(q, 'herraje', 0, 0, p.w, p.h, X((a + b) / 2) - p.w * e / 2, Y(g.yT + u(20)), p.w * e, p.h * e); }
  // el dintel: los dos remates, el trenzado de rombos repetido y el filete de oro
  const D = M!.dintel, eD = u(20) / D.h, hD = u(20), dy = Y(g.yT), rem = 100 * eD, dx0 = X(g.x0), dx1 = X(g.x1), pinta = (z: C2) => { const m0 = 176, mw = 170; for (let x = dx0 + rem, i = 0; x < dx1 - rem; i++) { const w = Math.min(mw * eD, dx1 - rem - x); tramo(z, 'dintel', m0, 0, w / eD, D.h, x, dy, w + 0.5, hD); x += w; } tramo(z, 'dintel', 0, 0, 100, D.h, dx0, dy, rem, hD); tramo(z, 'dintel', D.w - 100, 0, 100, D.h, dx1 - rem, dy, rem, hD); };
  pinta(q); { const gr = q.createLinearGradient(0, dy + hD, 0, dy + hD + u(9)); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(dx0, dy + hD, dx1 - dx0, u(9)); }
  // los pináculos de las puntas y el pretil del pie
  { const p = M!.pinaculo, e = 0.36 * k; for (const x of [dx0 + u(3), dx1 - u(3)]) pz(q, 'pinaculo', x, dy + u(6), e); const b = M!.pretil, eb = 0.42 * k; for (let x = dx0; x < dx1; x += b.w * eb) { const w = Math.min(b.w * eb, dx1 - x); tramo(q, 'pretil', 0, 0, w / eb, b.h, x, ch - u(7), w, b.h * eb); } void p; }
  // las ventanas de los poderes, los marcos de los atajos y las placas
  const vaciar = (c: Caja, b: number) => { q.clearRect(X(c.x) + b, Y(c.y) + b, c.w - 2 * b, c.h - 2 * b); };
  g.ven.forEach((v) => { const p = M!.ventana, e = v.w / p.w, ey = v.h / p.h, V = p.vano!; q.save(); q.beginPath(); ojiva(q, X(v.x) + V[0] * e, Y(v.y) + V[1] * ey, (V[2] - V[0]) * e, (V[3] - V[1]) * ey); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.fill(); q.restore(); tramo(q, 'ventana', 0, 0, p.w, p.h, X(v.x), Y(v.y), v.w, v.h); });
  g.ata.forEach((c) => { const b = Math.round(38 * 0.185 * k) - 1; vaciar(c, b); nueve(q, 'marco', X(c.x), Y(c.y), c.w, c.h, 40, 0.185 * k); });
  g.pla.forEach(({ c }) => { q.fillStyle = 'rgba(8,8,10,.62)'; q.fillRect(X(c.x) + 2, Y(c.y) + 2, c.w - 4, c.h - 4); nueve(q, 'marco', X(c.x), Y(c.y), c.w, c.h, 40, 0.105 * k); });
  // el nicho de la reliquia y el rosetón
  { const c = g.rec; q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(X(c.x), Y(c.y), c.w, c.h); }
  q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.arc(X(g.ros[0]), Y(g.ros[1]), g.ros[3], 0, 7); q.fill(); q.restore(); pz(q, 'ros', X(g.ros[0]), Y(g.ros[1]), g.ros[2] / 150);
  // el oro fundido de la experiencia: solo lo grabado (los dos filetes y los rombos) se enciende, con su halo de brasa sobre la piedra
  const anD = Math.ceil((dx1 - dx0) / eD), [li, ql] = lienzo(anD, D.h); { let x = 0; tramo(ql, 'dintel', 0, 0, 100, D.h, 0, 0, 100, D.h); for (x = 100; x < anD - 100; x += 170) tramo(ql, 'dintel', 176, 0, Math.min(170, anD - 100 - x), D.h, x, 0, Math.min(170, anD - 100 - x), D.h); tramo(ql, 'dintel', D.w - 100, 0, 100, D.h, anD - 100, 0, 100, D.h);
    const im2 = ql.getImageData(0, 0, li.width, li.height), z = im2.data; for (let y2 = 0; y2 < li.height; y2++) for (let x2 = 0; x2 < li.width; x2++) { const i = (y2 * li.width + x2) * 4, r = z[i], b2 = z[i + 2], lu = (r + z[i + 1] + b2) / 3, m = cl((r - b2 - 16) / 40) * cl((lu - 34) / 60) * (y2 > 3 && y2 < 45 ? 1 : 0); z[i] = 255; z[i + 1] = 120 + 112 * m; z[i + 2] = 34 + 120 * m * m; z[i + 3] = 255 * Math.pow(m, 0.7); } ql.putImageData(im2, 0, 0); }
  const [oro, qo] = lienzo(cw, u(40)); { const [ch1, c1] = lienzo(cw / 5, 8), y1 = u(10); c1.drawImage(li, dx0 / 5, 2, (dx1 - dx0) / 5, 4); qo.globalAlpha = 0.5; for (const [ox, oy2] of [[0, 0], [-2, 0], [2, 0], [0, -3], [0, 3]]) qo.drawImage(ch1, ox * k, y1 - hD * 0.5 + oy2 * k, cw, hD * 2); qo.globalAlpha = 1; qo.globalCompositeOperation = 'source-in'; qo.fillStyle = 'rgba(255,92,20,.62)'; qo.fillRect(0, 0, cw, u(40)); qo.globalCompositeOperation = 'source-over'; for (let i = 0; i < 2; i++) qo.drawImage(li, dx0, y1, dx1 - dx0, hD); }
  const con = sombraDe(con0, u(14), 0.72, u(2)), izq = sombraDe(izq0, u(16), 0.72, u(2)), der = sombraDe(der0, u(16), 0.72, u(2));
  // dónde hay HUD (para no caminar): lo opaco de las tres piezas, a cuatro puntos por celda
  const mw = Math.ceil(W / 4), mh = Math.ceil(alto / 4), [mc, qm] = lienzo(mw, mh); qm.drawImage(izq0, 0, 0, iw / 4, mh); qm.drawImage(der0, (W - iw) / 4, 0, iw / 4, mh); qm.drawImage(con0, X0 / 4, (cy0 - oy) / 4, cw / 4, ch / 4); const d = qm.getImageData(0, 0, mw, mh).data, mask = new Uint8Array(mw * mh); let n = 0; for (let i = 0; i < mask.length; i++) { mask[i] = d[i * 4 + 3] > 150 ? 1 : 0; n += mask[i]; } void mc;
  // (dentro de los orbes también)
  for (const [ox, oyy] of [g.V, g.Mn]) for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (Math.hypot(x * 4 - ox, y * 4 + oy - oyy) < g.R && !mask[y * mw + x]) { mask[y * mw + x] = 1; n++; }
  g.tapa = (n * 16) / (W * H); G.__hudPintadoTapa = +(g.tapa * 100).toFixed(2); G.__hudPintadoMs = Math.round(performance.now() - t0);
  arm = { g, izq, izqX: 0, izqY: oy, mon, mon0, monX: W - iw, monY: oy, der, derX: W - iw, derY: oy, con, conX: X0, conY: cy0, oro, ojos, vela: [W - iw + mx, oy + my - u(9)], eG, mask, mw, mh, my: oy }; return arm;
}
function pieOscuro(q: C2, w: number, h: number, a: number) { q.save(); q.globalCompositeOperation = 'source-atop'; const g = q.createLinearGradient(0, h - a, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); q.fillStyle = g; q.fillRect(0, h - a, w, a); q.restore(); }
function ojiva(q: C2, x: number, y: number, w: number, h: number) { const a = Math.min(h * 0.55, w * 0.62); q.moveTo(x, y + h); q.lineTo(x, y + a); q.quadraticCurveTo(x + w * 0.12, y + a * 0.34, x + w / 2, y); q.quadraticCurveTo(x + w * 0.88, y + a * 0.34, x + w, y + a); q.lineTo(x + w, y + h); q.closePath(); }

const PLACA: Record<string, { panel?: PanelId | 'mapa'; lado?: 'izq' | 'der'; es: string; en: string; tecla: string }> = {
  pers: { panel: 'pers', lado: 'izq', es: 'Personaje', en: 'Character', tecla: 'C' }, inv: { panel: 'inv', lado: 'der', es: 'Inventario', en: 'Inventory', tecla: 'I' }, habs: { panel: 'habs', lado: 'der', es: 'Habilidades', en: 'Skills', tecla: 'T' }, mapa: { panel: 'mapa', es: 'Mapa', en: 'Map', tecla: 'Tab' },
  menu: { panel: 'menu', lado: 'izq', es: 'Menú', en: 'Menu', tecla: 'Esc' }, agresivo: { es: 'Agresivo', en: 'Aggressive', tecla: 'Z' }, correr: { es: 'Corriendo', en: 'Running', tecla: 'R' }, registro: { es: 'Registro', en: 'Log', tecla: 'H' },
};
const rectos: Record<string, [number, number, number, number]> = {};
let brasas: { x: number; y: number; vx: number; vy: number; t: number; v: number; s: number }[] = [], tBr = 0, xpVista = -1;

/** El HUD de PC. false: la pantalla no da el ancho (va la barra de siempre). */
export function dibujarHudPintado(j: Juego, t: number): boolean {
  for (const q of ['agresivo', 'golpe', 'poder', 'barra', 'casaVida', 'casaMana', 'forjaMsg']) delete hud[q];
  const W = ctx.canvas.width, H = ctx.canvas.height, A = armar(W, H); if (!A) { fijarAltoHud(96); return false; }
  const g = A.g, k = g.k, u = (v: number) => Math.round(v * k), L = (v: number) => v / RES, rect = (c: Caja): [number, number, number, number] => [L(c.x), L(c.y), L(c.w), L(c.h)], h = j.heroe, d = h.d, P = pulsoHud(j, t), viva = 1 - P.muerto;
  G.__hudForja = () => ({ ...rectos }); fijarAltoHud(Math.round(L(g.hC + u(14))));
  const mx = E.x * RES, my = E.y * RES, en = (c: Caja) => mx >= c.x && mx < c.x + c.w && my >= c.y && my < c.y + c.h;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); suave(ctx);
  // ---- la sangre: el orbe, el aro y la gárgola
  const pega = orbesVivos(j, P, g.R + u(3), t); pega('v', g.V[0], g.V[1]); ctx.drawImage(A.izq, A.izqX, A.izqY);
  if (P.lat > 0.01) { brillo(g.V[0], g.V[1], g.R * 2.1, '255,28,16', 0.42 * P.lat); }
  if (viva > 0.05) for (const [ox, oy] of A.ojos) { const a = (0.5 + 0.16 * Math.sin(t * 2.3) + P.lat * 0.6 + P.jefe * 0.25) * viva; brillo(ox, oy, u(11), '255,72,20', a * 0.8); ctx.fillStyle = `rgba(255,${Math.round(150 + 70 * P.lat)},70,${cl(a + 0.2)})`; ctx.beginPath(); ctx.arc(ox, oy, Math.max(0.9, 1.5 * k), 0, 7); ctx.fill(); }
  malesOrbe(j, g.V[0], g.V[1], g.R / 2, 2, t);
  // ---- el maná: el monje detrás; su vela se achica y se apaga con él
  { const m = cl((P.kM - 0.03) / 0.25) * viva, par = 0.90 + 0.06 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 23.7); ctx.drawImage(A.mon, A.monX, A.monY); if (m < 0.995) { ctx.globalAlpha = 1 - m; ctx.drawImage(A.mon0, A.monX, A.monY); ctx.globalAlpha = 1; } if (m > 0.02) brillo(A.vela[0], A.vela[1], u(48) * (0.7 + 0.3 * m), '255,150,60', 0.42 * m * par); }
  pega('m', g.Mn[0], g.Mn[1]); ctx.drawImage(A.der, A.derX, A.derY);
  if (P.subio > 0) for (const c of [g.V, g.Mn]) brillo(c[0], c[1], g.R * 2, '255,190,90', 0.35 * P.subio);
  ctx.restore();
  // los números al pasar por encima
  for (const [c, id] of [[g.V, 'vida'], [g.Mn, 'mana']] as [[number, number], string][]) { const r = rect({ x: c[0] - g.R, y: c[1] - g.R, w: g.R * 2, h: g.R * 2 }); rectos[id === 'vida' ? 'orbeVida' : 'orbeMana'] = r; if (!ui.mano && Math.hypot(mx - c[0], my - c[1]) < g.R) { ui.sobreUI = true; letrero(id === 'vida' ? `${T('Vida', 'Life')}: ${Math.ceil(h.vida)} / ${h.vidaMax}` : `${T('Maná', 'Mana')}: ${Math.floor(h.mana)} / ${h.c.manaMax}`, r[0] + r[2] / 2, r[1] - 10, Math.max(1, Math.round(RES * 1.15)), id === 'vida' ? '#ffb0a0' : '#b8c8ff'); } }
  hud.casaVida = [0, L(A.izqY), L(u(230)), L(H - A.izqY)]; hud.casaMana = [L(W - u(230)), L(A.derY), L(u(230)), L(H - A.derY)]; hud.barra = [L(g.x0), L(g.yT), L(g.x1 - g.x0), L(g.hC)]; rectos.panel = hud.barra; hud.forjaMsg = [L(u(18)), L(A.izqY + u(8)), 10, 10];

  // ---- los poderes: primero lo de adentro, después la consola con sus marcos encima
  const casilla = (hb: Habilidad, c: Caja, extra: Partial<EstadoCasilla> = {}) => {
    const n = hb.id === 'ataque' ? 1 : nivelHab(d, hb.id, h.c), enc = !ui.mano && en(c), rec = h.recargas[hb.id] ?? 0, falta = hb.id !== 'ataque' && h.mana < costoMana(j, hb), furia = !!(hb as any).furia && h.furia < (hb as any).furia;
    casillaPoderForjada(c.x, c.y, c.w, 1, { hb, apagado: n <= 0, encima: enc, apretado: enc && E.izq, recarga: rec, total: hb.recarga ?? 1, faltaMana: falta, faltaFuria: furia, id: hb.id + '@' + c.x, ...extra }, (v) => v / RES); return n > 0 && rec <= 0 && !falta && !furia ? 1 : 0.25;
  };
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#070607'; for (const v of g.ven) { const V0 = M!.ventana.vano!, ex = v.w / M!.ventana.w, ey = v.h / M!.ventana.h; ctx.beginPath(); ojiva(ctx, v.x + V0[0] * ex - 1, v.y + V0[1] * ey - 1, (V0[2] - V0[0]) * ex + 2, (V0[3] - V0[1]) * ey + 2); ctx.fill(); } for (const c of g.ata) ctx.fillRect(c.x + u(4), c.y + u(4), c.w - u(8), c.h - u(8)); ctx.restore();
  const izqDer: ['izq' | 'der', number][] = [['izq', 0], ['der', 1]], luzV: [string, number][] = [];
  for (const [lado, i] of izqDer) { const hb = habilidadDe(d[lado]); luzV.push([colorDe(hb), casilla(hb, g.pod[i])]); }
  while (d.atajos.length < 10) d.atajos.push(null); const b0 = Math.round(38 * 0.185 * k), eligiendo = ui.der === 'elegirHab', adentro = (c: Caja): Caja => ({ x: c.x + b0, y: c.y + b0, w: c.w - 2 * b0, h: c.h - 2 * b0 }), luzA: ([string, number] | null)[] = [];
  g.ata.forEach((c, i) => { const id = d.atajos[i]; if (id) { const hb = habilidadDe(id); luzA.push([colorDe(hb), casilla(hb, adentro(c), { chico: true })]); } else luzA.push(null); });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); suave(ctx);
  // el vitral de la punta de cada ventana, del color de su poder
  g.ven.forEach((v, i) => { const [col, a] = luzV[i], y1 = g.pod[i].y, gr = ctx.createLinearGradient(0, v.y, 0, y1); gr.addColorStop(0, `rgba(${col},${0.20 + 0.25 * a})`); gr.addColorStop(1, `rgba(${col},${0.42 + 0.5 * a})`); const V0 = M!.ventana.vano!, ex = v.w / M!.ventana.w, ey = v.h / M!.ventana.h; ctx.save(); ctx.beginPath(); ojiva(ctx, v.x + V0[0] * ex - 1, v.y + V0[1] * ey - 1, (V0[2] - V0[0]) * ex + 2, (V0[3] - V0[1]) * ey); ctx.clip(); ctx.fillStyle = gr; ctx.fillRect(v.x, v.y, v.w, y1 - v.y); ctx.strokeStyle = 'rgba(10,8,8,.85)'; ctx.lineWidth = Math.max(1, 1.4 * k); const cx = v.x + v.w / 2, r = v.w * 0.36; ctx.beginPath(); ctx.moveTo(cx, v.y); ctx.lineTo(cx, y1); for (const s of [-1, 1]) { ctx.moveTo(cx, y1 - u(30)); ctx.quadraticCurveTo(cx + s * r * 0.4, y1 - u(12), cx + s * r, y1 - u(10)); } ctx.moveTo(v.x, y1 - 0.5); ctx.lineTo(v.x + v.w, y1 - 0.5); ctx.stroke(); ctx.restore(); });
  // ---- el vidrio de la Marca: la brasa del héroe
  { const [cx, cy, , rv] = g.ros; ctx.fillStyle = '#0a0504'; ctx.beginPath(); ctx.arc(cx, cy, rv + 1, 0, 7); ctx.fill(); pz(ctx, 'rosV', cx, cy, rv / 113.5, cl(0.62 + 0.38 * P.brasa)); brillo(cx, cy, rv * 1.05, '255,90,26', 0.14 + 0.42 * P.brasa); }
  ctx.drawImage(A.con, A.conX, A.conY);
  // la luz de cada elemento sobre el hierro de su marco
  g.ata.forEach((c, i) => { const q = luzA[i]; if (!q) return; const [col, a] = q; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${col},${0.16 + 0.46 * a})`; ctx.lineWidth = Math.max(1, 1.5 * k); const z = b0 - 0.75; ctx.strokeRect(c.x + z, c.y + z, c.w - 2 * z, c.h - 2 * z); ctx.globalCompositeOperation = 'source-over'; if (d.atajos[i] === d.der) { ctx.strokeStyle = '#ffd877'; ctx.lineWidth = Math.max(1, 1.6 * k); ctx.strokeRect(c.x + 1.5, c.y + 1.5, c.w - 3, c.h - 3); } });
  g.ata.forEach((c, i) => { if (d.atajos[i]) return; const enc = !ui.mano && en(c), a = enc ? 0.55 : eligiendo ? 0.3 + 0.2 * Math.sin(t * 5) : 0; if (a > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,190,90,${a * 0.35})`; ctx.fillRect(c.x + b0, c.y + b0, c.w - 2 * b0, c.h - 2 * b0); ctx.globalCompositeOperation = 'source-over'; } });
  // ---- la experiencia: el oro del dintel se enciende hasta donde va
  { const f = d.nivel >= 100 ? 1 : P.kxp; if (xpVista < 0 || Math.abs(f - xpVista) > 0.5) xpVista = f; xpVista += (f - xpVista) * Math.min(1, P.dt * 3); const x = g.xp.x + g.xp.w * xpVista, hD = u(20), [cx, cy, rr] = g.ros;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, rr * 0.985, 0, Math.PI * 2, true); ctx.clip('evenodd'); ctx.save(); ctx.beginPath(); ctx.rect(g.x0 - u(8), g.yT - u(12), x - g.x0 + u(8), hD + u(24)); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.80 + 0.12 * Math.sin(t * 1.7); ctx.drawImage(A.oro, A.conX, g.yT - u(10));
    // una ola de calor recorre el metal
    { const w = g.x1 - g.x0, o = g.x0 + (((t * 0.11) % 1.4) - 0.2) * w, q = ctx.createLinearGradient(o - u(90), 0, o + u(90), 0); q.addColorStop(0, 'rgba(255,190,110,0)'); q.addColorStop(0.5, 'rgba(255,190,110,.30)'); q.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = q; ctx.fillRect(o - u(90), g.yT + u(5), u(180), u(10)); } ctx.restore();
    if (xpVista < 0.999) { brillo(x, g.yT + hD / 2, u(20), '255,150,50', 0.9 + 0.1 * Math.sin(t * 6)); ctx.fillStyle = 'rgba(255,244,214,.95)'; ctx.fillRect(Math.round(x) - 1, g.yT + u(5), Math.max(1, u(2)), u(10)); }
    if (P.subio > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,170,70,${0.6 * P.subio})`; ctx.fillRect(g.x0, g.yT + u(3), g.x1 - g.x0, u(14)); } ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
  // ---- el nivel en su centro
  { const [cx, cy, , rv] = g.ros, r = rv * 0.43, gr = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); gr.addColorStop(0, '#2c2220'); gr.addColorStop(1, '#0b0807'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#0a0706'; ctx.lineWidth = u(4); ctx.stroke(); ctx.strokeStyle = '#8f8a86'; ctx.lineWidth = Math.max(1, u(2)); ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.95, Math.PI * 1.75); ctx.stroke(); ctx.strokeStyle = '#4b4745'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.75, Math.PI * 2.95); ctx.stroke(); if (P.subio > 0) brillo(cx, cy, rv * 1.8, '255,200,110', 0.9 * P.subio); cifraForjada(String(d.nivel), cx, cy, (d.nivel > 99 ? 13 : 18) * k); }
  // ---- los frascos
  const tipos = tiposCinturon(d); g.fr.forEach((c, i) => { const o = d.cinturon[i], n = o ? Math.min(4, cant(o)) : 0, col = COLOR_POCION[(o?.pocion ?? tipos[i]) as keyof typeof COLOR_POCION], e = c.w / M!.frasco.w, enc = !ui.mano && en(c), f = frascoPintado(n ? col : null, n, e); if (!n) ctx.globalAlpha = 0.72; ctx.drawImage(f, c.x, c.y + c.h - f.height + (enc && E.izq ? 1 : 0)); ctx.globalAlpha = 1; if (n) { const [r, q, b] = num(col); brillo(c.x + c.w / 2, c.y + c.h * 0.55, c.w * 0.5, `${r},${q},${b}`, 0.16 + 0.04 * Math.sin(t * 2 + i) + (enc ? 0.18 : 0)); } if (P.bebio && (h as any).bebioCol === i) brillo(c.x + c.w / 2, c.y + c.h * 0.5, c.w * 0.9, '255,240,210', 0.85 * (1 - P.bebio.k)); if (n) placaCifra(String(n), c.x + c.w - u(9), c.y + c.h - u(10), 12 * k, 'oro'); });
  // ---- las placas del menú
  const ag = !!(d as any).agresivo; for (const { id, c } of g.pla) { const def = PLACA[id], enc = !ui.mano && en(c), ab = id === 'registro' ? registroAbierto() : id !== 'agresivo' && id !== 'correr' && (def.panel === 'mapa' ? ui.mapa : ui.izq === def.panel || ui.der === def.panel), sg = id === 'agresivo' ? (ag ? 'espada' : 'escudo') : id === 'correr' ? (h.correr ? 'correr' : 'caminar') : id, s = signo(sg, c.h * 0.29, enc || ab ? 2 : id === 'correr' && !h.correr ? 0 : 1), px = enc && E.izq ? 1 : 0;
    if (enc || ab) brillo(c.x + c.w / 2, c.y + c.h / 2, c.w * 0.6, '255,170,70', 0.35); if (id === 'agresivo' && ag) brillo(c.x + c.w / 2, c.y + c.h / 2, c.w * 0.6, '255,50,20', 0.42); ctx.drawImage(s, Math.round(c.x + c.w / 2 - s.width / 2) + px, Math.round(c.y + c.h / 2 - s.height / 2) + px);
    if (id === 'correr') { const { k: q, agotado } = fraccionAguante(j); if (q < 0.999 || agotado) { const w = c.w - u(8); ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillRect(c.x + u(4), c.y + c.h - u(7), w, u(3)); ctx.fillStyle = agotado ? (Math.floor(t * 6) % 2 ? '#e04a24' : '#7a2010') : q < 0.25 ? '#d07a30' : '#e0bc5c'; ctx.fillRect(c.x + u(4), c.y + c.h - u(7), Math.round(w * q), u(3)); } }
    if ((id === 'pers' && d.puntosAtrib > 0) || (id === 'habs' && d.puntosHab > 0)) { const q = 0.6 + 0.4 * Math.sin(t * 5); brillo(c.x + c.w - u(5), c.y + u(5), u(12), '255,190,70', q); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(c.x + c.w - u(5), c.y + u(5), Math.max(1.5, 2.6 * k), 0, 7); ctx.fill(); }
    rectos['btn_' + id] = rect(c); if (id === 'agresivo') hud.agresivo = rect(c); if (id === 'correr') rectos.correr = rect(c); }
  // ---- las teclas, chicas, en la esquina del marco
  g.ata.forEach((c, i) => placaCifra(teclaAtajo(i), c.x + u(11), c.y + c.h - u(9), 9.5 * k, d.atajos[i] ? 'hueso' : 'hierro', true)); g.fr.forEach((c, i) => placaCifra(String(i + 1), c.x + u(8), c.y + c.h - u(9), 9.5 * k, 'hueso', true));
  // ---- la reliquia de la clase
  { const c = g.rec; reliquiaPintada(j, c.x, c.y, c.w, c.h, t); }
  // ---- las brasas de la Marca y la ceniza del jefe
  { const [cx, cy, r] = g.ros; tBr += P.dt * (1.2 + 5 * P.brasa * viva + 14 * P.subio + 6 * P.jefe); while (tBr > 1) { tBr--; if (brasas.length < 60) { const a = Math.random() * 6.283; brasas.push({ x: cx + Math.cos(a) * r * 0.7 * Math.random(), y: cy + Math.sin(a) * r * 0.5, vx: (Math.random() - 0.5) * 14 * k, vy: -(16 + Math.random() * 30) * k, t: 0, v: 0.8 + Math.random() * 1.3, s: (0.8 + Math.random() * 1.2) * k }); } } ctx.globalCompositeOperation = 'lighter'; brasas = brasas.filter((b) => { b.t += P.dt; b.x += (b.vx + Math.sin(b.t * 5 + b.v * 9) * 9 * k) * P.dt; b.y += b.vy * P.dt; const q = b.t / b.v; if (q >= 1) return false; ctx.fillStyle = `rgba(255,${Math.round(190 - 130 * q)},${Math.round(90 - 80 * q)},${(1 - q) * 0.9})`; ctx.fillRect(b.x, b.y, Math.max(1, b.s), Math.max(1, b.s)); return true; }); ctx.globalCompositeOperation = 'source-over'; }
  // ---- con el héroe caído el HUD se apaga, y la Marca no
  if (P.muerto > 0.01) { ctx.save(); ctx.globalAlpha = 0.62 * P.muerto; for (const [c, x, y] of [[A.izq, A.izqX, A.izqY], [A.der, A.derX, A.derY], [A.con, A.conX, A.conY]] as [HTMLCanvasElement, number, number][]) ctx.drawImage(negro(c), x, y); ctx.restore(); const [cx, cy, , rv] = g.ros; pz(ctx, 'rosV', cx, cy, rv / 113.5, P.muerto * (0.7 + 0.2 * Math.sin(t * 2))); brillo(cx, cy, rv * 1.5, '255,80,24', 0.5 * P.muerto); cifraForjada(String(d.nivel), cx, cy, 18 * k); }
  ctx.restore();

  // ---- lo que se toca
  g.pod.forEach((c, i) => { const r = rect(c), l = i ? 'der' : 'izq'; rectos[i ? 'habDer' : 'habIzq'] = r; casillaPoder(j, l, r[0], r[1], r[2], r[3]); });
  g.ata.forEach((c, i) => { const r = rect(c); rectos['rap' + i] = r; casillaAtajo(j, i, r[0], r[1], r[2], r[3]); });
  { const r = rect(g.rec); rectos.recurso = r; if (dentro(r[0], r[1], r[2], r[3])) { ui.sobreUI = true; const ay = ayudaReliquia(d.clase, E.tactil); if (ay && !ui.mano) tooltip(envolver(TT(ay), 260, 13).map((s) => [s, '#e0d0a0'] as [string, string]), r[0] + r[2] / 2, r[1] - 4); } }
  g.fr.forEach((c, i) => { const r = rect(c), o = d.cinturon[i]; rectos['poc' + i] = r; if (E.tactil && E.clicIzq && !ui.mano && o && dentro(r[0], r[1], r[2], r[3])) { E.clicIzq = false; usarPocion(j, i); ui.sobreUI = true; } casillaCinturon(j, i, r[0], r[1], r[2], r[3]); });
  { const r: [number, number, number, number] = [L(g.xp.x), L(g.yT), L(g.xp.w), L(u(20))]; rectos.xp = r; if (dentro(r[0], r[1], r[2], r[3]) && Math.abs(mx - g.ros[0]) > g.ros[2]) letrero(`${T('Experiencia', 'Experience')}: ${d.xp.toLocaleString('es')} / ${xpPara(d.nivel + 1).toLocaleString('es')}`, E.x, r[1] - 10, Math.max(1, Math.round(RES * 1.15))); }
  pistaRoseton(d, L(g.ros[0]), L(g.ros[1]), L(g.ros[3]));
  for (const { id, c } of g.pla) if (!ui.mano && en(c)) { ui.sobreUI = true; const def = PLACA[id], r = rect(c); letrero(id === 'agresivo' ? (ag ? T('Agresivo (Z): ataca solo lo que entra en su alcance', 'Aggressive (Z): attacks whatever comes in reach') : T('Pasivo (Z): no ataca sin tu orden', 'Passive (Z): does not attack without your order')) : id === 'correr' ? (h.correr ? T('Corriendo (R)', 'Running (R)') : T('Caminando (R)', 'Walking (R)')) : `${TT([def.es, def.en])} (${def.tecla})`, r[0] + r[2] / 2, r[1] - 8, Math.max(1, Math.round(RES * 1.15)));
    if (E.clicIzq) { E.clicIzq = false; if (id === 'agresivo') cambiarAgresivo(j); else if (id === 'correr') h.correr = !h.correr; else if (id === 'registro') alternarRegistro(); else if (def.panel === 'mapa') ui.mapa = !ui.mapa; else alternar(def.panel as PanelId, def.lado!); } }
  botonesTactilesBarra(j, L(W - u(60)), L(A.derY) - 20); fichasBarra(L(g.yT));
  { const ax = Math.floor(mx / 4), ay = Math.floor((my - A.my) / 4); if (ax >= 0 && ay >= 0 && ax < A.mw && ay < A.mh && A.mask[ay * A.mw + ax]) ui.sobreUI = true; }
  G.__hudPulso = P; return true;
}
const negros = new Map<HTMLCanvasElement, HTMLCanvasElement>();
export function negro(c: HTMLCanvasElement): HTMLCanvasElement { let n = negros.get(c); if (n) return n; const [q, g] = lienzo(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, q.width, q.height); if (negros.size > 6) negros.clear(); negros.set(c, q); return q; }
