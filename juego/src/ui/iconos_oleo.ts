// Las imágenes de los poderes, pintadas (24 dic 2026, Rick: "que las imágenes de los objetos y poderes quiero también queden AAA"). Los 240 poderes tienen su
// cuadro al óleo de 192 puntos, hecho sobre la composición de siempre (ui/iconos_recetas.ts) con un pintor libre (hornear/iconos): una hoja por clase en
// mov/extra/iconos, y solo baja la del héroe que se está viendo. ui/iconos_hab.ts lo achica al tamaño exacto en que se ve, con el mismo marco, el
// mismo gris de lo que no se aprendió y el mismo redondo del táctil. Lo que no tiene cuadro (el golpe con el arma, agresivo y calmo) y la marca de agua del
// árbol siguen con el dibujo de siempre, y también mientras la hoja baja. `__iconosPixel` vuelve a los de antes.
import type { Habilidad } from '../datos/clases';
import { ACTO3D } from '../prueba';

const G = globalThis as any, RAIZ = './mov/extra/iconos/';
interface Indice { lado: number; col: number; hojas: Record<string, { f: string; ids: string[] }> }
let indice: Indice | null | undefined, pide = false; const donde = new Map<string, { clase: string; i: number }>(), hojas = new Map<string, ImageBitmap | HTMLImageElement | 'baja'>();
function pedirIndice() {
  if (pide) return; pide = true;
  fetch(RAIZ + 'poderes.json').then((r) => (r.ok ? r.json() : null)).then((x: Indice | null) => { indice = x; if (x) for (const [clase, h] of Object.entries(x.hojas)) h.ids.forEach((id, i) => donde.set(id, { clase, i })); }).catch(() => { indice = null; });
}
function hoja(clase: string): ImageBitmap | HTMLImageElement | null {
  const h = hojas.get(clase); if (h) return h === 'baja' ? null : h; hojas.set(clase, 'baja');
  const im = new Image(); im.onload = () => { if (typeof createImageBitmap === 'function') createImageBitmap(im).then((b) => hojas.set(clase, b), () => hojas.set(clase, im)); else hojas.set(clase, im); }; im.onerror = () => { setTimeout(() => hojas.delete(clase), 8000); }; im.src = RAIZ + indice!.hojas[clase]!.f; return null;
}
export interface Oleo { im: CanvasImageSource; x: number; y: number; l: number }
/** (El acto 1 en 3D) Lo que no tenía cuadro y ahora sí: el golpe de la arcanista es la cabeza de la vara que lleva en la mano (herramientas/acto3d/icono_vara.py). */
/* (1 ene 2027: y el de la cazadora su arco, icono_arco.py, el del templario su espada delante del escudo de la orden, icono_espada.py, y el del berserker la gran hacha con que empieza, que es su misma foto de la bolsa, cosas3d.ts. Es lo que se ve mientras llega la foto de lo que lleva en la mano) */
const PROPIOS: Record<string, string> = { 'ataque arcanista': 'golpe_arcanista.webp', 'ataque cazadora': 'golpe_cazadora.webp', 'ataque templario': 'golpe_templario.webp', 'ataque berserker': 'golpe_berserker.webp' }, propios = new Map<string, HTMLImageElement | 'baja'>();
const quienPega = () => (G.__juego?.()?.heroe?.d?.clase ?? '') as string;
/** (1 ene 2027) El botón del golpe es el arma que llevas puesta: la misma foto de la bolsa (mundo3d/cosas3d.ts) sobre el humo tibio de los otros cuadros. Rick y Lavit tenían ahí la vara de la arcanista. Cambia sola al cambiar de arma. `__golpeViejo` la quita. */
const GOLPES = new Map<string, Oleo & { k: string }>();
function enMano(): (Oleo & { k: string }) | null {
  const o = ACTO3D && !G.__golpeViejo ? G.__juego?.()?.heroe?.d?.equipo?.arma : null, C = G.__cosas3d; if (!o || !C) return null; const f = C.formaDe(o); if (!f) return null; const k = `mano|${f.k}|${o.forja ? 'forja' : o.rareza}`, ya = GOLPES.get(k); if (ya) return ya;
  const L = 192, m = 9, q = C.fotoCosa(o, L - 2 * m, L - 2 * m) as (HTMLCanvasElement & { som: HTMLCanvasElement; pad: number }) | null; if (!q) return null; const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d')!; x.fillStyle = '#070404'; x.fillRect(0, 0, L, L);
  const bra = (cx: number, cy: number, r: number, a: number, col: string) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.36})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, L, L); };
  bra(88, 104, 112, 0.5, '150,62,22'); let s = 7; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 26; i++) { const a = az() * 6.283, r = 18 + az() * 62; bra(92 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.9, 12 + az() * 26, 0.05 + az() * 0.1, az() < 0.7 ? '176,80,30' : '92,40,26'); } // (el humo de icono_vara.py, tibio y siempre el mismo)
  x.drawImage(q.som, m - q.pad, m - q.pad); x.drawImage(q, m, m); const v = { im: c, x: 0, y: 0, l: L, k }; GOLPES.set(k, v); if (GOLPES.size > 12) GOLPES.delete(GOLPES.keys().next().value!); return v;
}
/** De quién es el cuadro de un poder que cada uno tiene a su manera (para la clave de los íconos guardados). */ export const oleoDeQuien = (id?: string) => { if (id === 'ataque') { const v = enMano(); if (v) return v.k; } const k = id + ' ' + quienPega(); return id && PROPIOS[k] ? k : id ?? ''; };
function propio(id: string): Oleo | null {
  if (id === 'ataque') { const v = enMano(); if (v) return v; } const k = id + ' ' + quienPega(), f = PROPIOS[k]; if (!f) return null; const h = propios.get(k); if (h) return h === 'baja' ? null : { im: h, x: 0, y: 0, l: 192 };
  propios.set(k, 'baja'); const im = new Image(); im.onload = () => propios.set(k, im); im.onerror = () => { setTimeout(() => propios.delete(k), 8000); }; im.src = (import.meta.env.DEV ? '/acto1/iconos/' : new URL('../acto1/datos/iconos/', document.baseURI).href) + f; return null;
}
/** El cuadro de un poder, si ya bajó (si no, lo pide). */
export function oleoDe(hb: Habilidad): Oleo | null {
  if (!hb.id || G.__iconosPixel || G.__modoAnim !== 'b' || typeof Image === 'undefined') return null;
  if (ACTO3D) { const p = propio(hb.id); if (p) return p; }
  if (!indice) { if (indice === undefined) pedirIndice(); return null; }
  const d = donde.get(hb.id); if (!d) return null; const im = hoja(d.clase); if (!im) return null; const l = indice.lado; return { im, x: (d.i % indice.col) * l, y: Math.floor(d.i / indice.col) * l, l };
}
/** Pide de una la hoja de una clase (al entrar con un héroe, así el primer panel ya sale pintado). */
export function pedirOleos(clase: string) { if (!indice) { if (indice === undefined) pedirIndice(); setTimeout(() => { if (indice?.hojas[clase]) hoja(clase); }, 1500); } else if (indice.hojas[clase]) hoja(clase); }

/** El cuadro a T x T puntos: achicado por mitades (así no pierde ni baila nada), con un pelo de filo para que en chico se lea. */
export function pintarOleo(o: Oleo, T: number): Uint8ClampedArray {
  let w = o.l, cv = document.createElement('canvas'); cv.width = cv.height = w; let c = cv.getContext('2d', { willReadFrequently: true })!; c.drawImage(o.im, o.x, o.y, o.l, o.l, 0, 0, w, w);
  while (w / 2 >= T) { const n = document.createElement('canvas'); n.width = n.height = w / 2; const q = n.getContext('2d', { willReadFrequently: true })!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, w, w, 0, 0, w / 2, w / 2); cv = n; c = q; w /= 2; }
  if (w !== T) { const n = document.createElement('canvas'); n.width = n.height = T; const q = n.getContext('2d', { willReadFrequently: true })!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, w, w, 0, 0, T, T); c = q; }
  const d = c.getImageData(0, 0, T, T).data, s = new Uint8ClampedArray(d.length), k = T <= 30 ? 0.62 : T <= 56 ? 0.45 : T <= 110 ? 0.28 : 0.14;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = (y * T + x) * 4, a = ((y ? y - 1 : y) * T + x) * 4, b = ((y < T - 1 ? y + 1 : y) * T + x) * 4, e = (y * T + (x ? x - 1 : x)) * 4, f = (y * T + (x < T - 1 ? x + 1 : x)) * 4; for (let q = 0; q < 3; q++) { const v = d[i + q]!; s[i + q] = v + (v - (d[a + q]! + d[b + q]! + d[e + q]! + d[f + q]!) / 4) * k; } s[i + 3] = 255; }
  return s;
}
