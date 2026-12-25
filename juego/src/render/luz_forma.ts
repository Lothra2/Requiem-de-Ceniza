// La luz con forma, del lado del juego (23 dic 2026): cada fuego quieto pide una vez su lámpara al hilo de la luz (luz.worker.ts, luz_pintor.ts) y desde ahí se
// pega esa imagen en vez de la bola redonda, al mismo costo (dos copias por luz). La antorcha del héroe se arma de nuevo todo el tiempo en ese hilo: en
// cuanto llega una se pide la que sigue. Mientras no están, la bola de siempre. `__luzRedonda` vuelve a lo de antes (`__antorchaRedonda` solo la del héroe).
import type { Zona } from '../mundo/zona';
import ALTOS from '../mundo/altos_celda.json';
import { memoriaJusta } from '../motor/memoria_tactil';
import { claveSuelo, esMuro, esAlto } from './suelo_datos';
import type { DatosLuz } from './luz_pintor';
import { objetoMeta, imagenViva } from '../motor/assets';
import { PIEZA_MONUMENTO } from '../mundo/monumentos';

/** Lo que no es obra: roca, peñascos, monte, derrumbes, escombro. */
const ROCA = /roca|risco|penasco|macizo|derrumbe|escombro|cue_muro|barranco|acantilado|veta|carne|hielo|serac/;
const G = globalThis as any;
export interface LamparaViva { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number; usado: number; /** Lo alto que tiene delante y todavía no se le recortó (su lámina puede estar bajando). */ falta?: Zona['objetos'] }
const vivas = new Map<string, LamparaViva | 'pedida'>(); let clave = '', D: DatosLuz | null = null, n = 0; const ms: number[] = [], msA: number[] = [];
let hilo: Worker | null = null, roto = false;
function elHilo(): Worker | null {
  if (hilo || roto || typeof Worker === 'undefined') return hilo;
  try { hilo = new Worker(new URL('./luz.worker.ts', import.meta.url), { type: 'module' }); hilo.onmessage = recibir; hilo.onerror = (e) => { console.warn('hilo de la luz:', e.message); roto = true; hilo = null; }; } catch { roto = true; } return hilo;
}
// (25 dic 2026) Un monumento mira a la diagonal y no tiene caras a lo largo de los ejes: contado por casillas, la luz de su propia puerta dibujaba rectángulos verdes sobre la fachada y un cubo negro al lado de
// cada pilar. No entra como muro: la luz de adelante lo baña pareja (como antes de que la luz tuviera forma) y la de un fuego que está detrás se le recorta con su silueta (DELANTE). Sus pilares siguen dando
// sombra. `__monCajon` lo de antes.
/** El alto de lo que tapa en cada celda (altos_celda.json, sacado del relieve horneado de cada pieza: hornear/altos_celda.py). */
export function datosLuz(z: Zona): DatosLuz {
  const alt = new Uint8Array(z.W * z.H), cara = new Uint8Array(z.W * z.H), org = new Uint8Array(z.W * z.H), T = ALTOS as Record<string, string>; let tope = 0;
  for (const o of z.objetos) {
    const mon = !G.__monCajon && PIEZA_MONUMENTO.test(o.id), muro = !mon && esMuro(o.id); if (!muro && !esAlto(o.id)) continue; const viva = ROCA.test(o.id) ? 1 : 0; const q = T[`${o.id}|${o.v}`]; if (!q) continue; const hw = o.hw ?? 1, hh = o.hh ?? 1, x0 = Math.round(o.cx - (hw - 1) / 2), y0 = Math.round(o.cy - (hh - 1) / 2);
    for (let v = 0; v < hh; v++) for (let u = 0; u < hw; u++) { const x = x0 + u, y = y0 + v, a = parseInt(q[v * hw + u] ?? '0', 36) * 6; if (a < 18 || x < 0 || y < 0 || x >= z.W || y >= z.H) continue; const i = y * z.W + x; if (a > alt[i]) alt[i] = a; if (muro) { if (a > cara[i]) { cara[i] = a; org[i] = viva; } if (a > tope) tope = a; } }
  }
  return { W: z.W, H: z.H, alt, cara, org, tope };
}
export const datosLuzDe = (z: Zona): DatosLuz => { zonaLuz(z); return D!; };
function zonaLuz(z: Zona) {
  const k = claveSuelo(z); if (k === clave) return; clave = k; for (const v of vivas.values()) if (v !== 'pedida') v.cv.width = v.cv.height = 0; vivas.clear(); antorcha = null; pedida = 0; D = datosLuz(z); elHilo()?.postMessage({ t: 'zona', clave, d: D });
}
const ult = { t: 0, x: 1e9, y: 1e9, r: 0 };
let antorcha: LamparaViva | null = null, pedida = 0, libre: HTMLCanvasElement | null = null;
function recibir(ev: MessageEvent) {
  const m = ev.data;
  if (m.t === 'antorcha') {
    pedida = 0; if (m.nada || m.clave !== clave) return; msA.push(m.ms); if (msA.length > 60) msA.shift(); const cv = antorcha?.cv ?? libre ?? document.createElement('canvas'); if (cv.width !== m.w || cv.height !== m.h) { cv.width = m.w; cv.height = m.h; }
    cv.getContext('2d')!.putImageData(new ImageData(m.px, m.w, m.h), 0, 0); libre = cv; antorcha = { cv, x: m.x, y: m.y, w: m.w * 4, h: m.h * 2, usado: n }; return;
  }
  if (m.t !== 'lampara' || m.clave !== clave) return; ms.push(m.ms); if (ms.length > 60) ms.shift(); const cv = document.createElement('canvas'); cv.width = m.w; cv.height = m.h; cv.getContext('2d')!.putImageData(new ImageData(m.px, m.w, m.h), 0, 0); vivas.set(m.id, { cv, x: m.x, y: m.y, w: m.w * 2, h: m.h, usado: n });
  const tope = memoriaJusta() ? 30 : 120; if (vivas.size > tope) for (const [k, v] of [...vivas.entries()].filter((e) => e[1] !== 'pedida').sort((a, b) => (a[1] as LamparaViva).usado - (b[1] as LamparaViva).usado)) { if (vivas.size <= tope) break; if (n - (v as LamparaViva).usado < 60) break; (v as LamparaViva).cv.width = 0; vivas.delete(k); }
}
// (25 dic 2026) El pintor de la lámpara conoce las casas, las carpas y las torres por sus casillas y su alto en cada una, no por su dibujo: el alero, la cumbrera de más de 210 puntos y lo que
// sobresale de la planta caían como si fueran el piso de atrás, y el fuego que está del otro lado de la casa encendía un pedazo del techo con un escalón recto. Lo que tiene el fuego a su espalda (la
// esquina de adelante más allá del fuego en los dos ejes: de él solo se ven caras que no lo miran) se recorta de la lámpara con su silueta de verdad. Una vez por fuego. `__lamparaCaja` lo de antes.
const DELANTE = /casa_|_casa|torre|capilla|carpa|pabellon|tienda|molino|granero|cabana|choza|estatua|coloso|columna|pilar|obelisco|monolito|acto_hito|^mon_(sol|yhuantl|hrim|fragua|ysmeral|escalera)_/;
function loDeDelante(z: Zona, v: LamparaViva, lx: number, ly: number): Zona['objetos'] {
  const L: Zona['objetos'] = [];
  for (const o of z.objetos) {
    if (!DELANTE.test(o.id)) continue; const hw = (o.hw ?? 1) / 2, hh = (o.hh ?? 1) / 2, ox = o.cx + 0.5, oy = o.cy + 0.5;
    if (lx > ox + hw + 0.2 || ly > oy + hh + 0.2 || (lx > ox - hw && ly > oy - hh)) continue; // (el fuego le da de frente, o es suyo)
    const X = (ox - oy) * 16, Y = (ox + oy) * 8; if (X + 420 < v.x || X - 420 > v.x + v.w || Y + 60 < v.y || Y - 640 > v.y + v.h) continue; L.push(o);
  }
  return L;
}
function recortarLoDeDelante(v: LamparaViva) {
  v.falta = v.falta!.filter((o) => {
    const q = objetoMeta(o.id, o.v)?.f?.[0]; if (!q) return false; const X = Math.round((o.cx - o.cy) * 16) - q.ax - v.x, Y = Math.round((o.cx + o.cy + 1) * 8) - q.ay - v.y; if (X > v.w || X + q.w < 0 || Y > v.h || Y + q.h < 0) return false;
    const im = imagenViva(q); if (!im) return true; const g = v.cv.getContext('2d')!; g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.94; try { g.drawImage(im, q.x, q.y, q.w, q.h, X / 2, Y, q.w / 2, q.h); } catch { g.restore(); return true; } g.restore(); return false;
  });
}
/** La lámpara de esta luz si es de un fuego quieto y ya está armada. */
export function lamparaDe(z: Zona, l: { id?: string; h: number; c: [number, number, number]; fija?: [number, number]; rb?: number }): LamparaViva | null {
  if (!l.fija || !l.id || G.__luzRedonda || !elHilo()) return null; zonaLuz(z); const v = vivas.get(l.id); if (v && v !== 'pedida') { v.usado = n; const nueva = !v.falta; if (nueva) v.falta = G.__lamparaCaja ? [] : loDeDelante(z, v, l.fija[0], l.fija[1]); if (v.falta!.length && (nueva || (n & 7) === 0)) recortarLoDeDelante(v); return v; }
  if (!v) { vivas.set(l.id, 'pedida'); const c = l.c; hilo!.postMessage({ t: 'lampara', clave, id: l.id, x: l.fija[0], y: l.fija[1], h: l.h, r: l.rb ?? 160, c, calido: c[0] > c[2] + 60 && c[0] >= c[1] }); }
  return null;
}
/** La antorcha del héroe con forma: (cx, cy) su centro en puntos del mundo. Pide la que sigue y devuelve la última que llegó. */
export function antorchaDe(z: Zona, hx: number, hy: number, cx: number, cy: number, r: number): LamparaViva | null {
  if (G.__luzRedonda || G.__antorchaRedonda || r > 380 || !elHilo()) return null; zonaLuz(z); const t = performance.now();
  // (quieto no se vuelve a armar; andando, 30 veces por segundo como mucho: la luz es blanda y no se nota, el teléfono sí)
  if ((!pedida || t - pedida > 1000) && t - ult.t > 30 && (!antorcha || Math.abs(ult.x - cx) + Math.abs(ult.y - cy) > 1.5 || Math.abs(ult.r - r) > 7)) { pedida = t; ult.t = t; ult.x = cx; ult.y = cy; ult.r = r; hilo!.postMessage({ t: 'antorcha', clave, hx, hy, cx, cy, r: Math.round(r) }); }
  if (!antorcha || Math.hypot(antorcha.x + antorcha.w / 2 - cx, antorcha.y + antorcha.h / 2 - cy) > 90) return null; return antorcha;
}
export const cuadroLuz = () => { n++; };
const med = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
G.__lamparas = () => ({ clave, listas: [...vivas.values()].filter((v) => v !== 'pedida').length, pedidas: [...vivas.values()].filter((v) => v === 'pedida').length, ms: med(ms), max: Math.max(0, ...ms), antorcha: med(msA), roto, ids: [...vivas.keys()] });
