// Los fuegos del mapa, vivos de verdad (24 dic 2026). Rick: "donde hay fuego recuerda que tenemos código de fuego, hay uno en las aldeas que está como chimbo y esto en
// páramos de Velmora algo así". Había tres fuegos distintos en el mapa: doce en lazo (todos los del mismo tamaño ardían igual), la llama horneada quieta en los demás, y unas
// manchas redondas encima de las piezas que nadie había medido. Ahora hay uno solo:
//  · cada pieza con fuego (datos/lumbre_focos.ts, medida en su geometría) se dibuja con su gemela `lu_<pieza>`: la leña o el cuenco con su carbón, sin llama;
//  · encima arde un fluido de verdad por cada foco (hoguera.ts), del ancho de su leña, metido entre lo de atrás y lo de adelante (`lu_<pieza>_d`: los leños, los barrotes, la olla);
//  · las brasas laten, saltan chispas que suben torcidas (y a veces la leña truena y suelta un puñado), sube humo, la olla echa vapor, y la luz del piso y de la gente titila con el
//    calor de ESA llama;
//  · el viento la dobla por ráfagas, y también quien le pasa corriendo al lado.
// Los fuegos chicos se reparten unas pocas simulaciones: cada uno la ve con su atraso y a veces de espejo, así dos antorchas vecinas nunca hacen lo mismo a la vez.
// `__fuegosViejos` vuelve a todo lo de antes. `__lumbre` es el estado para las pruebas.
import { puntosDe, leeEnHilo } from '../motor/lectura';
import { Hoguera, pintaVela, ruidoF } from './hoguera';
import { LUMBRE as FOCOS, type Lumbre as LumbreFija } from '../datos/lumbre_focos';
import { FUEGOS_DOOM } from '../../../src/engine/gotico/datos/fuegos_doom';
import { CALOR_MAX, PALETAS, type NombrePaleta } from '../../../src/engine/gotico/fuego_doom';
import { elDePaleta, tonosFx, type ElFx } from './llamas';
import { objetoMeta, caraDe, dibujar, imgDe, relDe, type Cuadro } from '../motor/assets';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { kitApagado } from '../juego/jefes';
import { sonarEn, type Juego } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';

const G = globalThis as any, R = Math.random, lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
export const lumbreViva = () => !G.__fuegosViejos;
/** La pieza tiene su fuego nuevo (y su gemela ya está en el manifiesto). `auto`: la que ya estaba bien pintada y solo le faltaba arder (los quemados): va con su dibujo, sea la cara que
 *  sea, y cuántas llamas chicas le nacen de sus brasas más grandes. `fuerza`: cuánta luz echa. */
/** `suya`: va con su propio dibujo (no hacía falta sacarle nada) y las llamas de `f`. */
type Lumbre = LumbreFija & { auto?: number; fuerza?: number; suya?: boolean };
const LUMBRE: Record<string, Lumbre> = { ...FOCOS, 'hor_pila_cadaveres|quemada': { s: '', p: 'fuego', f: [], auto: 4, g: 0.7, h: 1 }, 'inf2_cuerpos|calcinado': { s: '', p: 'fuego', f: [], auto: 2, g: 0.35 },
  // la mecha del barril de aceite, que chispea; y el brasero de huesos apagado, que alumbraba sin una brasa
  'com_barril_explosivo|entero': { s: '', p: 'vela', f: [4, -27, 0, 4, 1], g: 0.15, suya: true, fuerza: 0.55 }, 'cri_brasero_huesos|apagado': { s: '', p: 'fuego', f: [], suya: true },
  // los calderos sobre sus brasas (el de las brujas y los del infierno): la lumbre los lame y lo de adentro echa vapor
  'com_santuario_caldero|activo': { s: '', p: 'fuego', f: [-13, -1, 6, 11, 1, -4, 6, 8, 13, 1, 4, 3, 5, 9, 1], v: [0, -24], g: 0.4, suya: true },
  'inf2_caldero|lava': { s: '', p: 'fuego', f: [-15, -1, 6, 11, 1, -5, 7, 8, 13, 1, 4, 4, 5, 9, 1], v: [0, -29], g: 0.5, suya: true }, 'inf2_caldero|sangre': { s: '', p: 'fuego', f: [-15, -1, 6, 11, 1, -5, 7, 8, 13, 1, 4, 4, 5, 9, 1], v: [0, -29], g: 0.4, suya: true }, 'inf2_caldero|restos': { s: '', p: 'fuego', f: [-15, -1, 6, 10, 1, -5, 7, 7, 11, 1], g: 0.3, suya: true },
  // los faroles de vidrio que alumbraban sin nada adentro, las velas de la charca negra, la espada al rojo del yunque, el alma que arde en su jaula y la caravana recién quemada
  'for2_brasero|farol': { s: '', p: 'vela', f: [0, -61, 0, 6, 1], suya: true }, 'hie2_brasero|farol': { s: '', p: 'azul', f: [14, -35, 0, 6, 1], suya: true }, 'mon_ys_brasero|encendido': { s: '', p: 'verde', f: [14, -37, 8, 16, 1], g: 0.2, suya: true },
  'a2_charca_negra|velas': { s: '', p: 'vela', f: [-16, -17, 0, 6, 1, 15, -17, 0, 5, 1, -32, -5, 0, 5, 1, 31, -3, 0, 6, 1, -16, 9, 0, 5, 1, 15, 12, 0, 6, 1], suya: true, fuerza: 0.6 }, 'camp_yunque_g|con_espada': { s: '', p: 'fuego', f: [], suya: true, fuerza: 0.5 },
  'inf_jaula_alma|colgante': { s: '', p: 'fuego', f: [], auto: 2, g: 0.5 }, 'inf_jaula_alma|en_piso': { s: '', p: 'fuego', f: [], auto: 2, g: 0.5 }, 'par_caravana|quemada': { s: '', p: 'fuego', f: [-40, -13, 6, 11, 1, -30, -14, 5, 8, 1, 1, -15, 7, 13, 1], g: 0.45, h: 1, suya: true } };
for (const [k, fuerza] of Object.entries({ 'camp_fragua|encendida': 0.5, 'casa_herreria|encendida': 0.6, 'for_forja|activa': 0.6, 'inf_forja|activa': 0.7 })) if (LUMBRE[k]) LUMBRE[k] = { ...LUMBRE[k], fuerza }; // (la boca de la fragua alumbra lo de enfrente, no su propio techo)
for (const k of ['par_rescoldos|humo', 'des2_fogata|apagada', 'sel2_fogata_tribal|apagada', 'par_fogata_bandidos|apagada', 'camp_fogata|apagada']) if (LUMBRE[k]) LUMBRE[k] = { ...LUMBRE[k], h: 1 }; // (las que todavía humean)
const clave = (o: { id: string; v: string }) => o.id + '|' + o.v;
export const lumbreDe = (o: { id: string; v: string }): Lumbre | null => LUMBRE[clave(o)] ?? null;
export const conLumbre = (o: { id: string; v: string }) => { const d = LUMBRE[clave(o)]; return !!d && (!!d.auto || !!d.suya || !!objetoMeta(d.s, o.v)); };
/** Lo que hay que tener cargado para esa pieza: su gemela en vez del dibujo con la llama pegada. */
export const claveAtlas = (o: { id: string; v: string }) => { const d = lumbreViva() ? LUMBRE[clave(o)] : null; return d && !d.auto && !d.suya && objetoMeta(d.s, o.v) ? d.s + '|' + o.v : clave(o); };

// ------------------------------------------------------------------ las simulaciones
interface Sim { H: Hoguera; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; im: ImageData; px: Uint32Array; n: number; i: number; acc: number; hz: number; cal: Float32Array; uso: number; visto: number; clase: string; propia: boolean; x: number; y: number; vela: boolean; T: Uint32Array }
interface Llama { x: number; y: number; w: number; h: number; capa: number; s: Sim; atraso: number; espejo: boolean; vela: boolean }
interface Chispa { x: number; y: number; vx: number; vy: number; t: number; d: number; f: number; tam: number }
interface Humo { x: number; y: number; t: number; d: number; v: number; k: number; vap: boolean; /** por dónde se tuerce */ s: number; /** de qué edad a qué edad de la hoja va */ e0: number; e1: number }
export interface FuegoVivo {
  lumbre: true; o: ObjZ; d: Lumbre; el: ElFx; paleta: NombrePaleta; luz: [number, number, number];
  s: { sprite: string; clase: string; boca: [number, number]; celda: number; humo: number; brasas: number; forma: { tipo: string }; luz: { dx: number; altura: number; radio: number; intensidad: number; mueve: number; sombra: boolean } };
  f: { w: number; h: number; calor: Float32Array; area: number; medio: number; nivel: number };
  ll: Llama[]; ch: Chispa[]; hu: Humo[]; tCh: number; tHu: number; tVa?: number; tPop: number; visto: number; nace: number; /** cuándo le echaron leña */ lena: number; brasa: Brasas | null | undefined; sem: number; k: number; alto: number; cerca: boolean; /** su luz sola, y cuánto baja por tener otros fuegos al lado */ int0: number; apr: number;
}
const sims = new Map<string, Sim[]>(); let todas: Sim[] = [];
const vivos = new Map<ObjZ, FuegoVivo>(), activos = new Map<ObjZ, FuegoVivo[]>();
let jAhora: Juego | null = null, zona: unknown = null, zonaId = '', nObj = 0, cuadro = 0, tLista = 0, lista: { o: ObjZ; v: string; d: Lumbre; b?: [number, number, number] }[] = [], tiempo = 0, hx0 = 0, hy0 = 0, fuerte = 1, frioZ: NombrePaleta | null = null;
export const statsLumbre = { fuegos: 0, llamas: 0, sims: 0, pasos: 0, ms: 0, msDibujo: 0, ultDibujo: 0 };

const ANCHOS = [3, 4, 5, 6, 7, 8, 10, 12, 14, 17, 20, 24, 28, 33, 39], ALTOS = [4, 5, 6, 7, 9, 11, 13, 16, 19, 23, 28, 34, 41, 50, 60, 70];
const cerca = (L: number[], v: number) => { let m = L[0]; for (const q of L) if (Math.abs(q - v) < Math.abs(m - v)) m = q; return m; };
/** Un lienzo para guardar algo ya hecho y pintarlo muchas veces: vive en la tarjeta. */
const lienzoT = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { cv, g: cv.getContext('2d')! }; };
/** (25 dic) Lo que se está leyendo en el hilo aparte (motor/lectura.ts): en un PC con tarjeta, leer aquí cada fuego nuevo paraba el juego un instante al caminar. */
const porLeer = new Map<string, Cuadro>();
const lienzo = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true })!; return { cv, g }; };
function nuevaSim(clase: string, w: number, h: number, el: ElFx, propia: boolean): Sim {
  const vela = w <= 3, H = new Hoguera({ ancho: vela ? 2.6 : w, alto: h, boca: vela ? 0.3 : 0.42, sem: R() * 900 }), n = vela ? 44 : h < 17 ? 30 : h < 30 ? 16 : 6, { cv, g } = lienzo(H.w * n, H.h), im = g.createImageData(H.w, H.h);
  const s: Sim = { H, cv, g, im, px: new Uint32Array(im.data.buffer), n, i: 0, acc: R() * 0.06, hz: vela ? 15 : h >= 28 ? (E.tactil ? 20 : 24) : E.tactil ? 18 : 22, vela, cal: new Float32Array(n), uso: 0, visto: cuadro, clase, propia, x: 0, y: 0, T: null as unknown as Uint32Array };
  s.T = tonosFx(el); if (!vela) for (let k = 0; k < 14; k++) H.paso(1 / 20); else H.medio = 1; for (let k = 0; k < n; k++) avanza(s, 1 / s.hz); return s;
}
function avanza(s: Sim, p: number) { const H = s.H; if (s.vela) { H.t += p; H.calor = pintaVela(s.px, H.w, H.h, Math.round(H.cx), Math.round(H.cy), H.alto, H.t, H.sem, H.viento, s.T); } else { H.paso(p); H.pinta(s.px, s.T); } s.i = (s.i + 1) % s.n; s.g.putImageData(s.im, s.i * H.w, 0); s.cal[s.i] = H.calor; }
/** La simulación que le toca a una llama: una propia mientras haya sitio, o la de otra igual con su atraso. */
function simDe(w0: number, h0: number, el: ElFx, x: number, y: number): { s: Sim; atraso: number; espejo: boolean } {
  const w = w0 <= 3 ? 3 : cerca(ANCHOS, w0), h = cerca(ALTOS, h0), k = w + 'x' + h + el; let L = sims.get(k); if (!L) sims.set(k, (L = [])); const grande = h >= 26, tope = w <= 3 ? 2 : grande ? (E.tactil ? 3 : 5) : E.tactil ? 2 : 4, maxT = E.tactil ? 26 : 54;
  if (L.length < tope && (todas.length < maxT || !L.length)) { const s = nuevaSim(k, w, h, el, false); L.push(s); todas.push(s); s.uso = 1; s.x = x; s.y = y; return { s, atraso: 0, espejo: R() < 0.5 }; }
  const s = L.reduce((a, b) => (b.uso < a.uso ? b : a)); s.uso++; const paso = Math.max(1, Math.floor(s.n * 0.38)); return { s, atraso: (paso * (s.uso - 1) + Math.floor(R() * 2)) % s.n, espejo: !!(s.uso & 1) !== (s.uso % 3 === 0) };
}
const soltar = (f: FuegoVivo) => { for (const l of f.ll) l.s.uso--; };

// ------------------------------------------------------------------ las brasas: los puntos encendidos del dibujo, en tres grupos que laten cada uno a su aire
interface Brasas { g: HTMLCanvasElement[]; w: number; h: number; ax: number; ay: number; /** los sitios con más brasa, del más grande al más chico (x, y desde el ancla) */ sitios: [number, number, number][] }
const brasasDe = new Map<string, Brasas | null>();
function leeBrasas(k: string, q: Cuadro, fr: Cuadro | null): Brasas | null | undefined {
  const r = brasasDe.get(k); if (r !== undefined) return r; const im = imgDe(q), fi = fr ? imgDe(fr) : null; if (!im || (fr && !fi)) return undefined;
  const junta = (g: CanvasRenderingContext2D) => { g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); if (fr && fi) g.drawImage(fi, fr.x, fr.y, fr.w, fr.h, Math.round(q.ax) - Math.round(fr.ax), Math.round(q.ay) - Math.round(fr.ay), fr.w, fr.h); };
  let leido: Uint8ClampedArray | undefined; if (leeEnHilo()) { let c = porLeer.get(k); if (!c) { const t = lienzoT(q.w, q.h); junta(t.g); c = { ...q, img: t.cv, x: 0, y: 0 } as Cuadro; if (porLeer.size > 60) porLeer.clear(); porLeer.set(k, c); } const P = puntosDe(c, true); if (P === null) return undefined; porLeer.delete(k); leido = P; }
  const { cv, g } = lienzo(q.w, q.h); if (!leido) junta(g);
  const d = leido ?? g.getImageData(0, 0, q.w, q.h).data, S = [0, 1, 2].map(() => g.createImageData(q.w, q.h)), CEL = new Map<number, [number, number, number]>(); let n = 0;
  for (let y = 0, i = 0; y < q.h; y++) for (let x = 0; x < q.w; x++, i += 4) { if (d[i + 3] < 200) continue; const a = d[i], b = d[i + 1], c = d[i + 2], M = Math.max(a, b, c), m = Math.min(a, b, c); if (M < 150 || (M - m) / M < 0.5) continue; const z = ruidoF(x * 0.34 + 7, y * 0.5 + 3) * 2.99, D = S[Math.floor(z)].data; D[i] = a; D[i + 1] = b * 0.85; D[i + 2] = c * 0.7; D[i + 3] = 255; n++; const ck = (y >> 3) * 256 + Math.floor(x / 9), ce = CEL.get(ck); if (ce) { ce[0] += x; ce[1] = Math.max(ce[1], y); ce[2]++; } else CEL.set(ck, [x, y, 1]); }
  cv.width = cv.height = 0; if (n < 4) { brasasDe.set(k, null); return null; }
  const L = S.map((s) => { const e = lienzo(q.w, q.h); e.g.putImageData(s, 0, 0); return e.cv; }), out = { g: L, w: q.w, h: q.h, ax: Math.round(q.ax), ay: Math.round(q.ay), sitios: [...CEL.values()].filter((c) => c[2] > 5).sort((a, b) => b[2] - a[2]).map(([x, y, m]) => [Math.round(x / m) - Math.round(q.ax), y - Math.round(q.ay), m] as [number, number, number]) }; brasasDe.set(k, out); return out;
}

// ------------------------------------------------------------------ el humo: bocanadas de pixel que se abren y se rompen
const hojasHumo = new Map<string, HTMLCanvasElement>(), HN = 9, HL = 46; let hojaVapor: HTMLCanvasElement | null = null; const VL = 34; export const HUMO_PASOS = HN, HUMO_LADO = HL;
/**
 * La hoja del humo: 9 edades (nace angosto, se abre, se deshace) por 2 caras. Un gris frío a escalones con la luz arriba y la panza oscura, para que se lea igual sobre la tierra negra, la piedra y la nieve, y por
 * debajo, mientras está cerca, alumbrado por su propio fuego (`luz`). El de antes era un gris de carbón a media fuerza, cinco bolitas sueltas que sobre lo oscuro no se veían.
 */
export function humoCv(luz: [number, number, number] = [255, 150, 60]): HTMLCanvasElement {
  const L = luz.map((v) => Math.round(v / 32) * 32), clave = L.join(), ya = hojasHumo.get(clave); if (ya) return ya; const { cv, g } = lienzo(HL * HN, HL * 2), im = g.createImageData(HL * HN, HL * 2), d = im.data;
  for (let q = 0; q < 2; q++) for (let k = 0; k < HN; k++) { const u = k / (HN - 1), r = 4.2 + 15.5 * Math.pow(u, 0.85), e = 0.9 / Math.sqrt(r); for (let y = 0; y < HL; y++) for (let x = 0; x < HL; x++) {
    const dx = (x - HL / 2 + 0.5) / r, dy = (y - HL / 2 + 0.5) / (r * 0.86), n = ruidoF(x * e * 0.72 + q * 31 + k * 0.35, y * e * 0.72 + q * 17 - k * 0.5) * 0.62 + ruidoF(x * e * 1.7 + q * 9, y * e * 1.7 + k) * 0.38, v = 1 - dx * dx - dy * dy + (n - 0.55) * 1.75 - u * 0.36; if (v <= 0.06) continue;
    const c = Math.round((46 + lim(0.5 - dy * 0.5 - dx * 0.22 + (n - 0.5) * 0.95, 0, 1) * 92) / 9) * 9, m = Math.min(1, lim(dy * 0.8 + 0.34 + (n - 0.5) * 0.5, 0, 1) * Math.pow(1 - u, 1.7) * 1.2), i = ((q * HL + y) * HL * HN + k * HL + x) * 4;
    for (let a = 0; a < 3; a++) { const f0 = c * [0.95, 0.95, 1.03][a], f1 = L[a] * 0.34 + c * (0.28 + (L[a] / 255) * 0.5); d[i + a] = f0 + (f1 - f0) * m; } d[i + 3] = [58, 120, 176][v > 0.7 ? 2 : v > 0.36 ? 1 : 0] * (1 - u * 0.42); } }
  g.putImageData(im, 0, 0); hojasHumo.set(clave, cv); return cv;
}
/** El vapor de la olla: blanco tibio, a medias. */
function vaporCv(): HTMLCanvasElement {
  if (hojaVapor) return hojaVapor; const { cv, g } = lienzo(VL * HN, VL * 2), im = g.createImageData(VL * HN, VL * 2), d = im.data;
  for (let q = 0; q < 2; q++) for (let k = 0; k < HN; k++) { const r = 3.4 + k * 1.45, u = k / (HN - 1); for (let y = 0; y < VL; y++) for (let x = 0; x < VL; x++) { const dx = (x - VL / 2 + 0.5) / r, dy = (y - VL / 2 + 0.5) / (r * 0.86), n = ruidoF(x * 0.21 + q * 31 + 62 + k * 0.35, y * 0.21 + q * 17 + 34 - k * 0.5) * 0.65 + ruidoF(x * 0.5 + q * 9 + 18, y * 0.5 + k) * 0.35, v = 1 - dx * dx - dy * dy + (n - 0.55) * 1.5 - u * 0.42; if (v <= 0.08) continue;
    const i = ((q * VL + y) * VL * HN + k * VL + x) * 4, c = 150 + lim(0.52 - dy * 0.34 + (n - 0.5) * 0.5, 0, 1) * 70; d[i] = c; d[i + 1] = c * 0.97; d[i + 2] = c * 0.92; d[i + 3] = [70, 125, 175][v > 0.62 ? 2 : v > 0.32 ? 1 : 0] * (1 - u * 0.45); } }
  g.putImageData(im, 0, 0); return (hojaVapor = cv);
}
const halos = new Map<string, HTMLCanvasElement>();
function halo(c: [number, number, number]): HTMLCanvasElement { const k = c.join(); let h = halos.get(k); if (h) return h; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!, q = g.createRadialGradient(32, 32, 0, 32, 32, 32), s = c.join(','); q.addColorStop(0, `rgba(${s},0.55)`); q.addColorStop(0.28, `rgba(${s},0.24)`); q.addColorStop(0.62, `rgba(${s},0.07)`); q.addColorStop(1, `rgba(${s},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); halos.set(k, cv); return (h = cv); }

// ------------------------------------------------------------------ cada fuego
const hex = (h: string): [number, number, number] => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const PAL_EL: Record<string, NombrePaleta> = { fuego: 'infierno', vela: 'vela', azul: 'animas', verde: 'veneno', blanco: 'sagrado', celeste: 'corona_fria', violeta: 'sombra', rojo: 'sangre', gas: 'gas' };
// (lo de «La piedra boca abajo», juego/piedra.ts, arde tibio en todas partes: lo prendió una persona)
function crear(o: ObjZ, d: Lumbre): FuegoVivo {
  const viejo = FUEGOS_DOOM[clave(o)]?.[0], meta = objetoMeta(o.id, o.v), propia = PAL_EL[d.p] ?? 'infierno', arde = d.f.length > 0 || !!d.auto, pal: NombrePaleta = arde && frioZ && !(o as { tibio?: boolean }).tibio && o.capa !== 'huella' && !/^mon_es(calera)?_/.test(o.id) && /* (la Escalera y sus estelas arden en oro también en la zona fría: el tinte frío de las brasas les volvía turquesa el oro) */ (d.p === 'fuego' || d.p === 'vela') ? frioZ : propia, el = elDePaleta(pal), l = meta?.luz || null, F = d.f;
  const ll: Llama[] = []; let alto = 0, bx = 0, by = 0, bp = 0; for (let i = 0; i < F.length; i += 5) { const [x, y, w, h, c] = [F[i], F[i + 1], F[i + 2], F[i + 3], F[i + 4]], vela = w === 0, s = simDe(vela ? 3 : w, h, vela && el === 'fuego' ? 'vela' : el, o.cx, o.cy); ll.push({ x, y, w: vela ? 3 : w, h, capa: c, ...s, vela }); alto = Math.max(alto, h - y); const p = (vela ? 1 : w) * h; bx += x * p; by += (y - h * 0.4) * p; bp += p; }
  const luz = viejo?.luz ?? { color: '', dx: Math.round(bx / Math.max(1, bp)), altura: Math.max(20, l ? l[2] * 1.2 : 30), radio: l ? Math.min(260, l[0] * 1.3) : 120, intensidad: 0.9, sombra: d.p !== 'vela' };
  const lc: any = l ? l[1] : null, col: [number, number, number] = pal !== propia ? hex(PALETAS[pal].luz) : viejo ? hex(viejo.luz.color) : Array.isArray(lc) ? [lc[0], lc[1], lc[2]] : typeof lc === 'string' && lc[0] === '#' ? hex(lc) : typeof lc === 'string' && lc.includes(',') ? (lc.split(',').map(Number) as [number, number, number]) : hex(PALETAS[pal].luz);
  const boca: [number, number] = bp ? [Math.round(bx / bp), Math.round(by / bp)] : [0, -8];
  return { lumbre: true, o, d, el, paleta: pal, luz: col, s: { sprite: d.s, clase: d.p === 'vela' ? 'vela' : 'fogata', boca, celda: 1, humo: 0, brasas: 0, forma: { tipo: 'lumbre' }, luz: { dx: luz.dx ?? 0, altura: luz.altura, radio: luz.radio, intensidad: luz.intensidad * (d.fuerza ?? 1), mueve: 1, sombra: luz.sombra !== false && d.p !== 'vela' } },
    f: { w: 1, h: 1, calor: new Float32Array([CALOR_MAX * 0.5]), area: 2, medio: 0.5, nivel: 1 }, ll, ch: [], hu: [], tCh: R() * 0.6, tHu: R(), tPop: 2 + R() * 6, visto: cuadro, nace: tiempo, lena: -99, brasa: undefined, sem: R() * 100, k: 1, alto, cerca: false, int0: luz.intensidad * (d.fuerza ?? 1), apr: -1 };
}
/** Hasta dónde llegan los fuegos de una pieza desde su pie: el de más a la izquierda, el de más a la derecha y el más alto. */
function bordeFuegos(d: Lumbre): [number, number, number] { let x0 = 0, x1 = 0, y0 = 0; for (let i = 0; i < d.f.length; i += 5) { x0 = Math.min(x0, d.f[i]); x1 = Math.max(x1, d.f[i]); y0 = Math.min(y0, d.f[i + 1]); } return [x0, x1, y0]; }
/** Una vez por cuadro, antes de juntar las luces: qué fuegos se ven, sus simulaciones y lo que sueltan. */
export function prepararLumbre(j: Juego, dt: number, aPant: (x: number, y: number) => [number, number], W: number, H: number, frio: NombrePaleta | null): void {
  const t0 = performance.now(); statsLumbre.ultDibujo = statsLumbre.msDibujo; statsLumbre.msDibujo = 0; const z = j.zona, h = j.heroe; jAhora = j; cuadro++; tiempo += dt; dt = Math.min(dt, 0.1);
  if (z !== zona) { zona = z; zonaId = z.id; vivos.clear(); sims.clear(); for (const s of todas) s.cv.width = s.cv.height = 0; todas = []; tLista = 0; nObj = -1; frioZ = frio; fuerte = z.tipo === 'mazmorra' ? 0.12 : z.lluvia ? 1.7 : 1; hx0 = h.x; hy0 = h.y; }
  if (z.objetos.length !== nObj || tiempo > tLista) { nObj = z.objetos.length; tLista = tiempo + 1.5; lista = []; for (const o of z.objetos) { const d = LUMBRE[clave(o)]; if (d) lista.push({ o, v: o.v, d }); } }
  activos.clear(); let nLl = 0, nF = 0; const vx = dt > 0 ? (h.x - hx0) / dt : 0, vy = dt > 0 ? (h.y - hy0) / dt : 0, corre = Math.hypot(vx, vy); hx0 = h.x; hy0 = h.y;
  for (const q of lista) {
    const o = q.o; if (o.v !== q.v) { q.v = o.v; q.d = LUMBRE[clave(o)]; q.b = undefined; } const d = q.d; if (!d) continue; const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); { const b = (q.b ??= bordeFuegos(d)); if (px + b[1] < -90 || px + b[0] > W + 90 || py < -30 || py + b[2] > H + 150) continue; } // (25 dic: con el pie de la pieza, los fuegos de lo alto de un monumento se helaban cuando la cámara subía a mirar la cima)
    if ((o as any).alfaCine === 0 || kitApagado(j, o)) continue; if (!d.auto && !d.suya && !objetoMeta(d.s, o.v)) continue;
    let f = vivos.get(o); if (f && f.d !== d) { soltar(f); vivos.delete(o); f = undefined; } if (!f) { f = crear(o, d); vivos.set(o, f); } if (f.visto < cuadro - 1) { f.ch.length = 0; f.hu.length = 0; } f.visto = cuadro; nF++;
    const dx = o.cx + 0.5 - h.x, dy = o.cy + 0.5 - h.y, dh = Math.hypot(dx, dy); f.cerca = dh < 9;
    // el calor de sus llamas (con su atraso) mueve la luz
    let c = 0, m = 0; for (const l of f.ll) { const s = l.s; s.visto = cuadro; const p = l.w * l.h; c += s.cal[(s.i - l.atraso + s.n * 2) % s.n] * p; m += (s.H.medio || 1) * p; nLl++; if (dh < 2.1 && corre > 1.2 && l.h > 8 && l.atraso === 0) s.H.soplo += ((vx - vy) * 9 * (1 - dh / 2.6) - s.H.soplo) * Math.min(1, dt * 7); }
    f.k += (lim(m ? 1 + (c / m - 1) * 0.8 : 1, 0.62, 1.3) - f.k) * Math.min(1, dt * 16); const sube = Math.min(1, (tiempo - f.nace) * 2.5 + (tiempo < 3 ? 1 : 0.3)); f.f.calor[0] = f.k * sube * 0.5 * CALOR_MAX;
    // la leña recién echada: la ahoga un instante, y después la llama crece y tarda en volver a lo suyo
    { const le = tiempo - f.lena; if (le < 6 && dt > 0) for (const l of f.ll) if (l.h > 8) l.s.H.aviva(dt * (le < 0.4 ? -3 : 5.4 * Math.min(1, (le - 0.4) * 2) * (1 - (le - 0.4) / 5.6))); }
    if (dt > 0) sueltos(f, dt, z.lluvia ? 1 : 0); activos.set(o, [f]);
  }
  // muchos fuegos juntos no suman todos: cada uno baja según lo que ya alumbran los de al lado (en el Bastión, entre la hoguera, los candelabros y el brasero, la gente salía
  // lavada de naranja, sin sombra ni color propio)
  if (activos.size > 1) for (const [o, [f]] of activos) { if (f.apr >= 0 && ((cuadro + o.cx) & 7) !== 0) continue; let q = 0; for (const [p, [g]] of activos) { if (p === o) continue; const d = Math.hypot(p.cx - o.cx, p.cy - o.cy); if (d < 9) q += g.int0 * Math.min(1.4, g.s.luz.radio / 170) * (1 - d / 9); } const m = 1 / (1 + 0.62 * q); f.apr = f.apr < 0 ? m : f.apr + (m - f.apr) * 0.25; f.s.luz.intensidad = f.int0 * f.apr; }
  // las simulaciones: cada una a su paso, repartidas entre los cuadros (nunca todas en el mismo)
  const raf = 0.55 + 0.45 * Math.sin(tiempo * 0.5) + 0.25 * Math.sin(tiempo * 1.7 + 1); let pasos = 0; const tope = dt > 0.03 ? 99 : E.tactil ? 7 : 16; for (let k = 0; k < todas.length; k++) { const s = todas[(k + cuadro) % todas.length]; if (s.visto !== cuadro) continue; s.acc += dt; if (s.acc < 1 / s.hz || pasos >= tope) continue; const p = Math.min(s.acc, 0.07); s.acc = Math.min(0.03, s.acc - 1 / s.hz); s.H.viento = fuerte * raf * s.H.alto * 0.16 * (0.7 + 0.6 * ruidoF(tiempo * 0.7, s.H.sem)); avanza(s, p); pasos++; }
  // lo que quedó lejos se suelta
  if ((cuadro & 127) === 0) { for (const [o, f] of vivos) if (f.visto < cuadro - 300) { soltar(f); vivos.delete(o); } todas = todas.filter((s) => { if (s.uso > 0) return true; const L = sims.get(s.clase); if (L) L.splice(L.indexOf(s), 1); s.cv.width = s.cv.height = 0; return false; }); }
  statsLumbre.fuegos = nF; statsLumbre.llamas = nLl; statsLumbre.sims = todas.length; statsLumbre.pasos = pasos; statsLumbre.ms = performance.now() - t0;
}
/** Alguien le echa leña: truena, suelta un puñado de chispas y crece un rato (la gente de los pueblos, juego/aldea.ts). */
G.__avivarFuego = (o: ObjZ) => { const f = activos.get(o)?.[0]; if (!f) return false; f.lena = tiempo; for (let i = 0; i < (E.tactil ? 9 : 16); i++) chispa(f, 1); if (f.ll.length) for (let i = 0; i < 3; i++) f.hu.push({ x: f.ll[0].x + (R() - 0.5) * 8, y: f.ll[0].y - 6 - i * 4, t: 0, d: 3 + R(), v: 30 + R() * 8, k: i & 1, vap: false, s: R() * 6, e0: 0.12, e1: 1 }); return true; };
/** La fogata recién apagada: un hilo de humo del medio de la ceniza. */
const FRIA = { x: 0, y: -4, w: 7, h: 3 };
/** Las chispas, el humo y el vapor de un fuego (en puntos desde su ancla). */
function sueltos(f: FuegoVivo, dt: number, lluvia: number) {
  const d = f.d, L = f.ll, g = f.ll.length ? d.g ?? 0 : 0, vi = fuerte * (0.55 + 0.45 * Math.sin(tiempo * 0.5)) * 9; if (g > 0) {
    f.tCh -= dt; if (f.tCh <= 0) { f.tCh = (0.16 + R() * 0.7) / (0.35 + g); chispa(f, 0); } f.tPop -= dt; if (f.tPop <= 0) { f.tPop = 3 + R() * 9; const l = L[Math.floor(R() * L.length)]; if (l.atraso === 0) l.s.H.aviva(0.7 + R() * 0.6); if (jAhora && f.cerca && l.h > 14 && f !== menuF) sonarEn(jAhora, 's_madera', f.o.cx + 0.5, f.o.cy + 0.5, 0.05 + R() * 0.05, 1.5 + R() * 0.7); /* (la leña que truena, con su puñado de chispas) */ for (let i = 0, n = 3 + Math.floor(R() * (3 + g * 3)); i < n; i++) chispa(f, 1); }
  }
  for (let i = f.ch.length - 1; i >= 0; i--) { const c = f.ch[i]; c.t += dt; if (c.t > c.d) { f.ch.splice(i, 1); continue; } const u = c.t / c.d; c.vx += (Math.sin(c.t * 9 + c.f) * 46 + (vi - c.vx) * 1.6) * dt; c.vy += (-46 * (1 - u) - c.vy) * dt * 1.5; c.x += c.vx * dt; c.y += c.vy * dt; }
  if (d.v && L.length) { f.tVa = (f.tVa ?? 0) - dt; if (f.tVa <= 0) { f.tVa = 0.5 + R() * 0.35 + (E.tactil ? 0.18 : 0); f.hu.push({ x: d.v[0] + (R() - 0.5) * 7, y: d.v[1], t: 0, d: 1.5 + R() * 0.8, v: 15 + R() * 7, k: Math.floor(R() * 2), vap: true, s: R() * 6, e0: 0, e1: 1 }); } }
  // (la columna: bocanadas seguidas, que nacen de la punta de la llama; un fuego ancho las echa más gruesas y por todo su ancho, y la brasa apagada apenas un hilo)
  if (d.h) { f.tHu -= dt; if (f.tHu <= 0) { const vivo = L.length > 0, l = vivo ? L[Math.floor(R() * L.length)] : FRIA; f.tHu = (vivo ? 0.17 + R() * 0.13 : 0.3 + R() * 0.2) + (E.tactil ? 0.09 : 0); if (f.hu.length < (vivo ? (E.tactil ? 13 : 20) : 9)) f.hu.push({ x: l.x + (R() - 0.5) * l.w * 0.45, y: l.y - l.h * (0.72 + R() * 0.3), t: 0, d: 2.9 + R() * 1.3 + lluvia * 0.4, v: 27 + R() * 7, k: Math.floor(R() * 2), vap: false, s: R() * 6, e0: vivo ? lim((l.w - 14) / 70, 0, 0.3) : 0, e1: vivo ? 1 : 0.6 }); } }
  for (let i = f.hu.length - 1; i >= 0; i--) { const q = f.hu[i]; q.t += dt; if (q.t > q.d) { f.hu.splice(i, 1); continue; } const u = q.t / q.d; if (q.vap) { q.y -= q.v * dt * (1 - 0.35 * u); q.x += (vi * (0.3 + q.t * 0.3) + Math.sin(q.t * 2.1 + q.s) * 4) * dt; } else { q.y -= q.v * dt * (1 - 0.5 * u); q.x += (vi * (0.15 + u * 1.3) + Math.sin(q.t * 1.9 + tiempo * 0.7 + q.s * 0.35) * (3 + 9 * u)) * dt; } }
}
function chispa(f: FuegoVivo, golpe: number) { if (!f.ll.length || f.ch.length > (E.tactil ? 10 : 20)) return; const l = f.ll[Math.floor(R() * f.ll.length)], a = golpe ? (R() - 0.5) * 2.4 : 0; f.ch.push({ x: l.x + (R() - 0.5) * l.w * 0.8, y: l.y - (golpe ? 2 : l.h * (0.2 + R() * 0.5)), vx: golpe ? Math.sin(a) * (30 + R() * 46) : (R() - 0.5) * 22, vy: golpe ? -(34 + R() * 60) : -(26 + R() * 34), t: 0, d: golpe ? 0.4 + R() * 0.6 : 0.7 + R() * 1.1, f: R() * 6, tam: R() < 0.3 ? 2 : 1 }); }

// ------------------------------------------------------------------ el dibujo
/** El dibujo que se ve debajo: la gemela sin llama, o el suyo con la cara que le tocó. */
const baseDe = (f: FuegoVivo): Cuadro | undefined => { if (!f.d.auto && !f.d.suya) return objetoMeta(f.d.s, f.o.v)?.f[0]; const m = objetoMeta(f.o.id, f.o.v); return m ? (m.caras ? caraDe(m, f.o, zonaId, 0) : m.f[0]) : undefined; };
/** Los quemados: las llamas chicas nacen donde más brasa tienen, separadas. */
function prende(f: FuegoVivo, b: Brasas, n: number) { const L: [number, number, number][] = []; for (const q of b.sitios) { if (L.length >= n) break; if (L.every((p) => Math.abs(p[0] - q[0]) > 13 || Math.abs(p[1] - q[1]) > 11)) L.push(q); } for (const [x, y, m] of L) { const w = m > 22 ? 8 : 6, h = m > 22 ? 16 : 11; f.ll.push({ x, y, w, h, capa: 1, ...simDe(w, h, f.el, f.o.cx, f.o.cy), vela: false }); f.alto = Math.max(f.alto, h - y); } if (L.length) f.s.boca = [Math.round(L.reduce((s, q) => s + q[0], 0) / L.length), Math.round(L.reduce((s, q) => s + q[1], 0) / L.length) - 6]; }
const frias = new Map<string, Cuadro>(), /** (el relieve de la copia: el pedazo del de su atlas, cuando baja) */ conRelieve = (o: Cuadro, q: Cuadro): Cuadro => { if (o === q || o.rel) return o; const n = relDe(q.atlas + '_n'), h = relDe(q.atlas + '_h'); if (n && h) { const c = (im: CanvasImageSource) => { const e = leeEnHilo() ? lienzoT(q.w, q.h) : lienzo(q.w, q.h); e.g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); return e.cv; }; o.rel = c(n); o.alt = c(h); } return o; };
/** En las tierras frías el fuego es de ánimas: cambia de color lo encendido (la brasa, la punta de la leña, el vidrio del farol) y la madera, la carne y el hierro quedan como son. */
export function brasaAnimas(q: Cuadro): Cuadro {
  const k = `${q.atlas},${q.x},${q.y}`, r = frias.get(k); if (r) return conRelieve(r, q); const im = imgDe(q); if (!im) return q; const P = puntosDe(q, true); if (P === null) return q; const { cv, g } = P ? lienzoT(q.w, q.h) : lienzo(q.w, q.h); if (!P) g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); const I = P ? new ImageData(P as any, q.w, q.h) : g.getImageData(0, 0, q.w, q.h), d = I.data, T = tonosFx('animas'); let n = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const a = d[i], b = d[i + 1], c = d[i + 2], s = (a - Math.min(b, c)) / Math.max(1, a); if (a < 90 || a < b || c > b * 0.62 || !(s > 0.8 || (a > 235 && s > 0.4))) continue; const t = T[Math.max(1, Math.min(8, Math.floor((0.3 * a + 0.59 * b + 0.11 * c) / 28)))]; d[i] = t & 255; d[i + 1] = (t >> 8) & 255; d[i + 2] = (t >> 16) & 255; n++; }
  let o = q; if (n) { g.putImageData(I, 0, 0); o = { ...q, img: cv, atlas: 'animas:' + k, x: 0, y: 0 } as Cuadro; } if (frias.size > 90) frias.clear(); frias.set(k, o); return conRelieve(o, q);
}
export const lumbreEn = (o: ObjZ) => activos.get(o);
const tonoCh = new Map<ElFx, string[]>(); const tonosCh = (el: ElFx) => { let t = tonoCh.get(el); if (!t) { t = [...tonosFx(el)].map((c) => `rgb(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255})`); tonoCh.set(el, t); } return t; };
/** Un fuego entero sobre su gemela ya pintada (ancla en px, py): lo de atrás, la llama, lo de adelante, las lenguas de afuera, las brasas, las chispas y el humo. `fria`: tiñe lo de adelante donde el fuego es de ánimas. */
export function dibujarLumbre(ctx: CanvasRenderingContext2D, f: FuegoVivo, px: number, py: number, alfa: number, fria: (q: Cuadro) => Cuadro): void {
  const t0 = performance.now(), X = Math.round(px), Y = Math.round(py), a0 = ctx.globalAlpha, d = f.d, base = baseDe(f); if (base && !imgDe(base)) return; /* (su dibujo todavía no bajó: la llama sola quedaba flotando en el aire) */ const fr = d.d ? objetoMeta(d.s + '_d', f.o.v)?.f[0] ?? null : null; let nCh = 0;
  const llama = (l: Llama) => { const s = l.s, w = s.H.w, h = s.H.h, i = (s.i - l.atraso + s.n * 2) % s.n, x = X + l.x - Math.round(s.H.cx), y = Y + l.y - Math.round(s.H.cy); if (l.espejo) { ctx.save(); ctx.translate(X + l.x + Math.round(s.H.cx) + 1, y); ctx.scale(-1, 1); ctx.drawImage(s.cv, i * w, 0, w, h, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(s.cv, i * w, 0, w, h, x, y, w, h); };
  if (alfa < 1) ctx.globalAlpha = a0 * alfa; for (const l of f.ll) if (l.capa === 1) llama(l); if (fr) { dibujar(ctx, fria(fr), px, py); } for (const l of f.ll) if (l.capa === 2) llama(l);
  // las chispas (de blanco a rojo, y se apagan)
  if (f.ch.length) { const T = tonosCh(f.el); for (const c of f.ch) { const u = c.t / c.d, k = Math.round(8 - u * 6.4); if (u > 0.75 && (cuadro + (c.f * 7 | 0)) % 3 === 0) continue; ctx.fillStyle = T[Math.max(1, k)]; const s = c.tam > 1 && u < 0.5 ? 2 : 1; ctx.fillRect(X + Math.round(c.x), Y + Math.round(c.y), s, s); nCh++; } }
  if (f.hu.length) { const cv = f.hu.some((q) => !q.vap) ? humoCv(f.luz) : null; for (const q of f.hu) { const u = q.t / q.d; if (q.vap) { ctx.globalAlpha = a0 * alfa * 0.34 * Math.min(1, u * 5) * (1 - u * 0.72); ctx.drawImage(vaporCv(), Math.min(HN - 1, Math.floor(u * HN)) * VL, q.k * VL, VL, VL, X + Math.round(q.x) - (VL >> 1), Y + Math.round(q.y) - (VL >> 1), VL, VL); continue; }
    const k = Math.min(HN - 1, Math.floor((q.e0 + (q.e1 - q.e0) * Math.pow(u, 0.8)) * HN)); ctx.globalAlpha = a0 * alfa * 0.74 * Math.min(1, u * 7 + 0.1) * Math.pow(1 - u, 0.9); ctx.drawImage(cv!, k * HL, q.k * HL, HL, HL, X + Math.round(q.x) - (HL >> 1), Y + Math.round(q.y) - (HL >> 1), HL, HL); } ctx.globalAlpha = a0 * alfa; }
  // lo que suma luz, junto al final: las brasas que laten y el resplandor
  const noche = nochePfx(); ctx.globalCompositeOperation = 'lighter';
  if (f.brasa === undefined && base) { const b = leeBrasas(d.auto || d.suya ? `${base.atlas},${base.x},${base.y}` : d.s + '|' + f.o.v, base, fr); if (b !== undefined) { f.brasa = b; if (b && d.auto) prende(f, b, d.auto); if (!b && !f.ll.length) f.int0 = f.s.luz.intensidad = 0; /* (una fogata apagada, sin una brasa: no alumbra. Traía la luz de cuando ardía) */ } } if (f.brasa) { const b = f.brasa; for (let g = 0; g < 3; g++) { const p = 0.5 + 0.5 * Math.sin(tiempo * (1.3 + g * 0.45) + f.sem + g * 2.1), q = ruidoF(tiempo * 1.9 + g * 13, f.sem); ctx.globalAlpha = a0 * alfa * lim(0.08 + 0.3 * p * q + 0.16 * (f.k - 0.8), 0.02, 0.5); ctx.drawImage(b.g[g], X - b.ax, Y - b.ay); } }
  if (f.ll.length) { const [bx, by] = f.s.boca, nV = f.d.p === 'vela' ? f.ll.length : 0, r = Math.round(nV ? Math.min(44, 15 + nV * 2) : 16 + f.alto * 0.42 + Math.sqrt(f.ll[0].w) * 5); ctx.globalAlpha = a0 * alfa * (0.1 + 0.2 * noche) * (nV > 8 ? 8 / nV + 0.15 : 1) * f.k * f.k; ctx.drawImage(halo(f.luz), X + bx - r, Y + by - r, r * 2, r * 2); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0; statsLumbre.msDibujo += performance.now() - t0;
}
// ------------------------------------------------------------------ la fogata de los menús
let menuF: FuegoVivo | null = null; const MENU = { id: 'camp_fogata', v: 'grande', cx: 0, cy: 0, hw: 2, hh: 2, bloquea: false } as unknown as ObjZ;
/** La fogata de elegir la clase y de la vigilia: la misma leña y la misma llama del mundo, sin zona, a `esc` puntos por punto. false si su dibujo todavía no bajó (va la de antes). */
export function fogataMenu(ctx: CanvasRenderingContext2D, x: number, y: number, esc: number, dt: number, aviva = 1): boolean {
  if (!lumbreViva() || !conLumbre(MENU)) return false; const d = lumbreDe(MENU)!, base = objetoMeta(d.s, MENU.v)?.f[0]; if (!base || !imgDe(base)) return false; dt = Math.min(0.1, dt);
  if (!menuF || menuF.ll.some((l) => !todas.includes(l.s))) { const fr = frioZ; frioZ = null; menuF = crear(MENU, d); frioZ = fr; } const f = menuF; cuadro++; tiempo += dt; f.visto = cuadro; let c = 0, m = 0;
  for (const l of f.ll) { const s = l.s, p = l.w * l.h; if (s.visto !== cuadro) { s.visto = cuadro; s.acc += dt; if (s.acc >= 1 / s.hz) { const q = Math.min(s.acc, 0.07); s.acc = Math.min(0.03, s.acc - 1 / s.hz); s.H.viento = s.H.alto * 0.1 * Math.sin(tiempo * 0.6) * ruidoF(tiempo * 0.7, s.H.sem); if (aviva > 1.02) s.H.aviva((aviva - 1) * q * 7); avanza(s, q); } } c += s.cal[(s.i - l.atraso + s.n * 2) % s.n] * p; m += (s.H.medio || 1) * p; }
  f.k += (lim(m ? 1 + (c / m - 1) * 0.8 : 1, 0.62, 1.3) - f.k) * Math.min(1, dt * 16); sueltos(f, dt, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(esc, esc); dibujar(ctx, base, 0, 0); dibujarLumbre(ctx, f, 0, 0, 1, (q) => q); ctx.restore(); return true;
}
G.__lumbre = { stats: statsLumbre, vivos: () => [...activos.keys()].map((o) => { const f = activos.get(o)![0]; return { id: clave(o), cx: o.cx, cy: o.cy, el: f.el, llamas: f.ll.map((l) => [l.x, l.y, l.w, l.h, l.capa, l.atraso, l.espejo]), k: +f.k.toFixed(2), chispas: f.ch.length, humo: f.hu.length, brasa: f.brasa ? 1 : f.brasa === null ? 0 : -1 }; }), sims: () => todas.map((s) => ({ c: s.clase, uso: s.uso, calor: +s.H.calor.toFixed(2) })), avivar: (k = 1) => { for (const s of todas) s.H.aviva(k); } };
