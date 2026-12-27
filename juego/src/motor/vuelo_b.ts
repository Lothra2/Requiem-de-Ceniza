// El héroe al vuelo (23 dic 2026). Rick: "que el modo de caminar, lanzar poderes, atacar, correr sea de un juego AAA", y antes "va como de
// lado", "personaje negro", "la corrida cortada". Todo eso salía de lo mismo: el héroe con equipo del modo B eran unos 2.000 cuadros
// pintados de antemano, 3 o 4 minutos en el teléfono, y mientras tanto se veía otra cosa (otro rumbo, otro equipo, otra acción).
// Ahora cada cuadro se pinta en el momento en que hace falta: la página del 3D (mov/b3d/pintar_b.html, `__vuelo`) arma el pixel art en la
// tarjeta, punto por punto igual que lo horneado (t4500), y la CPU solo mueve los huesos. Con eso el cuerpo gira en 32 rumbos, una acción
// se funde en la otra con el cuerpo de verdad, se echa al doblar y al arrancar, y el equipo nuevo se ve al instante.
// Este archivo pinta y guarda (lo último que se vio, con tope); qué pintar lo decide render/heroe_vuelo.ts. Si la tarjeta no puede, o el
// aparato resulta lento, queda el pintor de siempre (motor/pintor.ts). `__sinVuelo` lo apaga.
import { motorB, armarSi, soltarMotorB } from './pintor_b';
import { memoriaJusta } from './memoria_tactil';
import { relieveActivo } from '../render/luz_gpu';
import { conGolpes, clipsDe } from './golpes_b';
import { conAndares } from './andares_b';
import { manifiesto, type Cuadro } from './assets';
import { leeEnHilo, leerImagen } from './lectura';

const G = globalThis as any;
export interface PoseV { acc: string; f: number; de?: { p: PoseV; w: number } }
/** `viva`: la luz del arma viva sobre el cuerpo (elemento y escalón de 0 a 8, ver render/arma_viva.ts). */
export interface PedidoV { p: PoseV; g: number; banca?: number; inclina?: number; mira?: number; pecho?: number; viva?: { el: string; n: number } | null; fis?: FisV; fija?: boolean; suc?: { clave: string; datos: any } | null }
/** (24 dic) Lo que mueve la tela y el pelo: el tiempo que pasó, a qué velocidad va el cuerpo y el viento (metros por segundo, en los ejes del 3D), la vuelta del aleteo. `fija` en el pedido: ya se acomodó y el ciclo se repite, así que ese cuadro se guarda. */
export interface FisV { dt: number; ux: number; uz: number; wx: number; wz: number; ola: number; nuevo?: boolean; salta?: boolean }

let w: any = null, firmaV = '', claseV = '', cuerpoV: any = null, equipoV: any = null, recetas: Record<string, any> | null = null;
/** 'no' (apagado o no pudo), 'pidiendo', 'listo' */
let estado: 'no' | 'pidiendo' | 'listo' = 'no', roto = '';
export const medidasVuelo = { pintados: 0, guardados: 0, ms: 0, peor: 0, media: 0, crudos: 0, vistos: 0, armados: 0, msArmar: 0, borrados: 0, relevos: 0, sueltos: 0 };
G.__medidasVuelo = medidasVuelo;
export const vueloPuede = () => G.__modoAnim === 'b' && !G.__sinVuelo && !roto && !G.__pintorBMuerto;
/** ¿Se pinta al vuelo este equipo? */
export const vueloDe = (firma: string | undefined) => estado === 'listo' && !!firma && firma === firmaV && !roto && !G.__sinVuelo;
export const vueloActivo = () => estado === 'listo' && !roto && !G.__sinVuelo;
export const recetaV = (acc: string) => recetas?.[acc] ?? null;
export const claseVuelo = () => claseV;
let armaV: string | undefined;
/** El arma que lleva el cuerpo armado y todas sus recetas (para elegir el golpe). */
export const armaVuelo = () => armaV;
export const recetasV = () => recetas;
/** (24 dic) Cuántos nodos de tela o pelo con peso lleva el cuerpo armado (0: nada que cuelgue). */
let nodosV = 0;
export const telaVuelo = () => (estado === 'listo' && !G.__telaTiesa && !telaLenta ? nodosV : 0);
// (si con la tela cada cuadro cuesta demasiado en este aparato, vuelve a la de antes: los cuadros se repiten y se guardan)
let telaLenta = false, lentos = 0;
const msTela = () => (G.__telaMs as number) ?? (memoriaJusta() ? 8.5 : 13);

/** Deja lista la página con este cuerpo y equipo. Devuelve false si no se puede (y entonces pinta el de siempre). */
export async function pedirVuelo(clase: string, cuerpo: any, equipo: any, firma: string): Promise<boolean> {
  if (!vueloPuede()) return false;
  const R = G.__capaB?.recetas?.[clase]; if (!R) return false;
  if (estado === 'listo' && firma === firmaV && clase === claseV) return true;
  if (estado !== 'listo') estado = 'pidiendo';
  let pag: any; try { pag = await motorB(); } catch { estado = 'no'; return false; }
  if (typeof pag.__vuelo !== 'function') { romper('la página del 3D no trae el vuelo'); return false; }
  w = pag; const t0 = performance.now();
  try { armarSi(w, 'vuelo|' + clase + '|' + firma, clase, cuerpo, equipo); } catch (e) { romper('no arma: ' + String((e as any)?.message ?? e).slice(0, 80)); return false; }
  medidasVuelo.armados++; medidasVuelo.msArmar = Math.round(performance.now() - t0);
  try { w.__clipsListos?.(clipsDe(clase)); } catch { /* sin espejo: el golpe de siempre */ }
  armaV = equipo?.arma?.golpe ?? equipo?.arma?.tipo; const an = conAndares(R, clase, w); recetas = conGolpes(an.R, clase, armaV, G.__capaB.recetas); medirPasos(clase, an.pasos); variar = (acc, r) => { const k = an.variante(acc, r); if (k !== acc && !recetas![k]) { recetas![k] = an.R[k]; medirPasos(clase, an.pasos); } return k; }; claseV = clase; cuerpoV = cuerpo; equipoV = equipo; const antes = firmaV; firmaV = firma;
  // el primer cuadro (compila los sombreadores): si sale vacío o negro, este aparato no puede
  try { const q = pintarV({ p: { acc: 'quieto', f: 0 }, g: 45 }); if (!q) throw new Error(roto || 'no pintó');
    const cv = q.img as HTMLCanvasElement, d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data; let n = 0, luz = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; luz += d[i] + d[i + 1] + d[i + 2]; }
    if (!G.__vueloCiego && (n < 150 || luz / n < 12)) throw new Error('salió ' + (n < 150 ? 'vacío' : 'negro')); } catch (e) { firmaV = antes; romper(String((e as any)?.message ?? e).slice(0, 120)); return false; }
  try { nodosV = w.__telaNodos?.() ?? 0; } catch { nodosV = 0; }
  medidasVuelo.peor = 0; estado = 'listo'; return true;
}
/** (24 dic, el andar de cada clase) La zancada y dónde pisa cada pie, medidos con este cuerpo: van en las tablas del manifiesto de donde los leen el paso, los pies clavados y las huellas. */
const deAntes: Record<string, any> = {};
function medirPasos(clase: string, pasos: Record<string, { z: number; pies: any }>) { const m = manifiesto() as any; if (!m?.zb?.[clase] || !m?.pies?.[clase]) return; const a = (deAntes[clase] ??= { zb: { ...m.zb[clase] }, pies: { ...m.pies[clase] } }); m.zb[clase] = { ...a.zb }; m.pies[clase] = { ...a.pies }; for (const [k, v] of Object.entries(pasos)) { m.zb[clase][k] = v.z; m.pies[clase][k] = v.pies; } G.__pasosV = { clase, antes: a.zb, ahora: m.zb[clase], ver: (G.__pasosV?.ver ?? 0) + 1 }; }
let variar: ((acc: string, r: number) => string) | null = null;
/** (24 dic) El paso de la velocidad que lleva: con botas ligeras la zancada es más larga, con frío o frenado son pasitos. `r`: cuántas veces la velocidad de la clase. Se arma la primera vez que hace falta. */
export function pasoV(acc: string, r: number): string { if (!variar || !w || estado !== 'listo' || roto || (acc !== 'correr' && acc !== 'caminar') || !(r > 0.05) || G.__pasoUnico) return acc; if (Math.abs(Math.log(r)) < 0.09) return acc;
  try { armarSi(w, 'vuelo|' + claseV + '|' + firmaV, claseV, cuerpoV, equipoV); return variar(acc, r); } catch { return acc; } }
function romper(por: string) { roto = por; estado = 'no'; if (claseV) medirPasos(claseV, {}); G.__vueloRoto = por; try { console.warn('vuelo: ' + por); } catch { /* nada */ } olvidar(); }

// ------------------------------------------------------------------ lo guardado
interface Guardado { q: Cuadro; uso: number; crudo: boolean }
const guardados = new Map<string, Guardado>(), pendientes: { id: number; q: Cuadro; clave: string; t: number }[] = [], tumba: { cv: HTMLCanvasElement; t: number }[] = [];
const tope = () => (G.__topeVuelo as number) ?? (memoriaJusta() ? 460 : 1100);
/** Los lienzos se sueltan a mano (Safari tarda en juntar la basura y tiene un tope), unos segundos después de la última vez que se vieron. */
function soltar(q: Cuadro) { if (q === ultimoQ) ultimoQ = null; const t = performance.now(); for (const c of [q.img, q.rel, q.alt]) if (c instanceof HTMLCanvasElement) tumba.push({ cv: c, t }); medidasVuelo.borrados++; }
function olvidar() { for (const x of guardados.values()) soltar(x.q); guardados.clear(); pendientes.length = 0; }
function guardar(clave: string, q: Cuadro, crudo: boolean) {
  guardados.set(clave, { q, uso: performance.now(), crudo });
  if (guardados.size <= tope()) return;
  // (el Map guarda el orden de llegada y `cuadroV` reinserta lo que se usa: lo primero es lo que hace más que no se ve)
  for (const [k, x] of guardados) { if (guardados.size <= tope() * 0.92) break; if (performance.now() - x.uso < 4000) break; guardados.delete(k); soltar(x.q); }
}
const claveP = (p: PoseV): string => p.acc + ':' + Math.round(p.f * 16) + (p.de ? '<' + Math.round(p.de.w * 50) + ':' + claveP(p.de.p) + '>' : '');
export const claveV = (v: PedidoV) => firmaV + '|' + claseV + '|' + claveP(v.p) + '|' + Math.round(v.g * 100) + '|' + (v.banca || 0) + ',' + (v.inclina || 0) + ',' + (v.mira || 0) + ',' + (v.pecho || 0) + (v.viva?.n ? '|' + v.viva.el + v.viva.n : '') + (v.fija ? '|T' : '') + (v.suc ? '|S' + v.suc.clave : '');
/** Cómo alumbra cada elemento al que lleva el arma: su color, hasta dónde llega (unidades del juego) y cuánto oscurece lo que toca (la sombra). */
export const LUZ_VIVA: Record<string, { c: number[]; r: number; s: number }> = { fuego: { c: [255, 116, 30], r: 34, s: 0.1 }, frio: { c: [92, 178, 255], r: 32, s: 0.08 }, rayo: { c: [158, 146, 255], r: 38, s: 0.05 }, veneno: { c: [96, 214, 44], r: 30, s: 0.12 }, sombra: { c: [132, 40, 214], r: 32, s: 0.42 }, luz: { c: [255, 216, 132], r: 38, s: 0 }, sangre: { c: [214, 22, 20], r: 30, s: 0.2 } };
/** (26 dic 2026) El metal del arma viva, de lo hondo a lo claro: la hoja es de hielo, de brasa, de sangre... con su propio volumen. Antes era metal gris con una raya de luz encima y a la escala
 *  del juego se leía como un tubo encendido. `__hojaSinTinte` lo de antes. */
const METAL_VIVO: Record<string, { h: [number[], number[], number[]]; k: number }> = { fuego: { h: [[58, 12, 6], [214, 78, 16], [255, 232, 158]], k: 0.72 }, frio: { h: [[16, 44, 98], [74, 148, 220], [238, 251, 255]], k: 0.86 }, rayo: { h: [[26, 18, 92], [96, 84, 226], [240, 238, 255]], k: 0.74 }, veneno: { h: [[12, 38, 10], [62, 138, 32], [216, 250, 136]], k: 0.76 },
  sombra: { h: [[8, 4, 16], [50, 18, 86], [184, 116, 246]], k: 0.84 }, luz: { h: [[96, 58, 10], [228, 170, 60], [255, 251, 226]], k: 0.74 }, sangre: { h: [[34, 4, 8], [146, 18, 22], [255, 158, 132]], k: 0.78 } };
const vivaDe = (v: PedidoV) => { const l = v.viva?.n ? LUZ_VIVA[v.viva.el] : null; const m = l && !G.__hojaSinTinte ? METAL_VIVO[v.viva!.el] : null; return l ? { c: l.c, r: l.r, s: l.s, k: v.viva!.n / 6, h: m?.h, hk: m?.k } : null; };

const aRc = (p: PoseV): any => { const rc = recetas![p.acc] ?? recetas!.quieto; return { rc, f: p.f, de: p.de ? { ...aRc(p.de.p), w: p.de.w } : undefined }; };
let relevar = 0;
function pintarV(v: PedidoV): Cuadro | null {
  if (!w || !recetas) return null;
  // (la página es una sola: si otro la usó con otro cuerpo, el muerto o la vigilia, se vuelve a armar este)
  try { armarSi(w, 'vuelo|' + claseV + '|' + firmaV, claseV, cuerpoV, equipoV); } catch { return null; }
  const t0 = performance.now(), x = aRc(v.p), rel = relieveActivo() && !memoriaJusta() && !G.__bSinRelieve;
  let r: any; try { r = w.__vuelo({ ...x, grados: v.g, banca: v.banca || 0, inclina: v.inclina || 0, mira: v.mira || 0, pecho: v.pecho || 0, relieve: rel, viva: vivaDe(v), fis: v.fis, suc: v.suc?.datos }); } catch (e) { if (perdido()) { void revivir(); return null; } romper('falló: ' + String((e as any)?.message ?? e).slice(0, 100)); return null; }
  if (perdido()) { void revivir(); return null; }
  if (!r) { romper('la tarjeta no puede (' + (w.__vueloMs?.().por || 'WebGL') + ')'); return null; }
  const T = r.T, [x0, y0, x1, y1] = r.caja as number[], cw = x1 - x0, ch = y1 - y0, gl = w.__vueloLienzo() as HTMLCanvasElement;
  const copia = (dx: number) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d')!.drawImage(gl, dx + x0, y0, cw, ch, 0, 0, cw, ch); (c as any).__fijo = true; return c; }; // (`__fijo`: nadie lo vuelve a pintar, así que en la tarjeta sube una sola vez)
  const q: Cuadro = { img: copia(0), atlas: '', x: 0, y: 0, w: cw, h: ch, ax: r.ax - x0, ay: r.ay - y0, hoja: Array.from(r.hoja as number[]) };
  if (rel) { q.rel = copia(T); q.alt = copia(T * 2); }
  const X = q as any; X.vuelo = true; X.manos = r.manos ? { r: Array.from(r.manos.r), l: Array.from(r.manos.l) } : undefined; X.caja0 = [x0, y0]; if (q.hoja && q.hoja.length > 4) q.hoja[4] = veAnt; if (q.hoja && q.hoja.length >= 14) q.hoja[13] = veAnt2; // (la segunda garra)
  const ms = performance.now() - t0; medidasVuelo.pintados++; medidasVuelo.ms += ms; medidasVuelo.peor = Math.max(medidasVuelo.peor, ms); medidasVuelo.media = medidasVuelo.media ? medidasVuelo.media * 0.94 + ms * 0.06 : ms;
  // (¿este aparato da? con más de 26 ms por cuadro sostenido, el pintor de siempre)
  if (medidasVuelo.pintados > 60 && medidasVuelo.media > (G.__vueloLento ?? 26)) relevar++; else relevar = 0;
  if (v.fis && medidasVuelo.sueltos > 90) { if (medidasVuelo.media > msTela()) lentos++; else lentos = Math.max(0, lentos - 1); if (lentos > 120 && !telaLenta) { telaLenta = true; G.__telaLenta = Math.round(medidasVuelo.media * 10) / 10; } }
  if (relevar > 40 && !G.__vueloIgual_) { romper('lento: ' + Math.round(medidasVuelo.media) + ' ms por cuadro'); G.__pintarOtraVez?.(); }
  return q;
}
let veAnt = 63, veAnt2 = 63;
// (el teléfono puede quitarle la tarjeta a la página del 3D, o la página soltarse: se vuelve a abrir sola y, mientras, se ve lo guardado)
let reviviendo = false, vueltas = 0, ultimoQ: Cuadro | null = null;
function perdido(): boolean { try { return !w || !w.document || !!w.__vueloPerdido?.(); } catch { return true; } }
async function revivir() {
  if (reviviendo) return; reviviendo = true; vueltas++; pendientes.length = 0; if (vueltas > 5) { romper('la tarjeta se pierde seguido'); reviviendo = false; G.__pintarOtraVez?.(); return; }
  try { soltarMotorB(); const pag = await motorB(); w = pag; armarSi(w, 'vuelo|' + claseV + '|' + firmaV, claseV, cuerpoV, equipoV); } catch (e) { romper('no volvió: ' + String((e as any)?.message ?? e).slice(0, 80)); G.__pintarOtraVez?.(); }
  reviviendo = false;
}
G.__vueloUsa = () => estado === 'listo' && !roto;
G.__vueloRevivir = revivir;
/** Lo que se pidió de vuelta a la tarjeta y ya llegó: el recorte exacto, qué tramo del arma se ve y la silueta (para no leer lienzos). */
/** Llegó la tabla de un cuadro guardado: queda recortado a su silueta exacta. */
function llegaTabla(q: Cuadro, clave: string, d: Uint8Array) { const g = guardados.get(clave); if (!g || g.q !== q) return; const q2 = recortar(q, d); if (!q2) return; g.q = q2; g.crudo = false; soltar(q); medidasVuelo.relevos++; }
// (25 dic 2026) En un PC con tarjeta la tabla del cuadro (qué punto es cuerpo y cuál es arma) la lee un hilo aparte, motor/lectura.ts. `getBufferSubData` paraba el juego hasta que la
// tarjeta vaciaba TODA su cola, aunque el aviso ya hubiera llegado, una vez por cuadro: con la tarjeta simulada eran dos tercios del tiempo. La de la tela viva se pide de a una (mientras,
// vale la silueta del cuadro anterior, `siluetaCerca`). `__lecturaVieja` lo de antes.
let enHilo = 0, tPedida = 0;
function porHilo(q: Cuadro, clave: string): boolean {
  if (!leeEnHilo() || typeof w?.__vueloTabla !== 'function') return false; const t = performance.now();
  if (!clave && (enHilo > 0 && t - tPedida < 1500 || t - tPedida < 75)) return true;
  let P: Promise<ImageBitmap> | null = null; try { P = w.__vueloTabla(); } catch { P = null; } if (!P) return false;
  if (!clave) { enHilo++; tPedida = t; }
  leerImagen(P, (d) => { if (!clave) enHilo = Math.max(0, enHilo - 1); if (!d) return; if (clave) llegaTabla(q, clave, d as any); else tomarSilueta(q, d as any); });
  return true;
}
export function revisarVuelo() {
  const t = performance.now();
  // (27 dic 2026: de a seis por cuadro. Después de un rato quieto se juntaban cientos y soltarlos todos de una vez era un tirón de 15 milésimas)
  for (let k = 0; k < 6 && tumba.length && t - tumba[0].t > 2500; k++) tumba.shift()!.cv.width = 0;
  if (!w || !pendientes.length || reviviendo) return;
  for (let k = 0; k < pendientes.length; k++) {
    const p = pendientes[k]; let d: Uint8Array | null | undefined; try { d = w.__vueloLeer(p.id); } catch { d = undefined; }
    if (d === null) { if (t - p.t > 1500) { pendientes.splice(k--, 1); } continue; }
    pendientes.splice(k--, 1); if (!p.clave) { if (d) tomarSilueta(p.q, d); continue; } if (d) llegaTabla(p.q, p.clave, d);
  }
}
// (la tela viva: cada cuadro es único y no se guarda, pero la suciedad, la escarcha o los rayos sobre el cuerpo necesitan su silueta. Se pide de vuelta
// igual, y mientras la de este cuadro no llega se usa la del anterior corrida a sus pies: `siluetaCerca`)
const sueltos = new WeakSet<Cuadro>(); let ultSil: { w: number; h: number; a: Uint8Array; ax: number; ay: number } | null = null;
function pedirSilueta(q: Cuadro) { if (porHilo(q, '')) return; let id = -1; try { id = w.__vueloPedir(); } catch { id = -1; } if (id >= 0) pendientes.push({ id, q, clave: '', t: performance.now() }); }
function tomarSilueta(q: Cuadro, d: Uint8Array) {
  const T = Math.round(Math.sqrt(d.length / 4)), [cx, cy] = (q as any).caja0 as number[], W = q.w, H = q.h, a = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { let j = ((y + cy) * T + cx) * 4 + 3; for (let x = 0, o = y * W; x < W; x++, j += 4, o++) if (d[j]) a[o] = 1; }
  ultSil = { w: W, h: H, a, ax: q.ax, ay: q.ay }; siluetas.set(q, { w: W, h: H, a }); tramoVe(q, d, T);
}
/** Qué tramos del arma se ven, del mismo cuadro o del anterior (casi no cambia de uno al otro). */
function tramoVe(q: Cuadro, d: Uint8Array, T: number) { const h = q.hoja as number[] | undefined; if (!h || h.length < 9) return; const [cx, cy] = (q as any).caja0 as number[], ax = q.ax + cx, ay = q.ay + cy; h[4] = veAnt = seVen(d, T, ax, ay, h[5], h[6], h[7], h[8]); if (h.length >= 14) h[13] = veAnt2 = seVen(d, T, ax, ay, h[9], h[10], h[11], h[12]); }
/** De los seis tramos de una hoja que va de (x0, y0) a (x1, y1), cuáles se ven (un bit cada uno): el mismo criterio de `componer` en pintar_b.html. */
function seVen(d: Uint8Array, T: number, ax: number, ay: number, x0: number, y0: number, x1: number, y1: number): number { const en = (x: number, y: number) => x >= 0 && y >= 0 && x < T && y < T; let ve = 0;
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, X = Math.round(ax + x0 + (x1 - x0) * u), Y = Math.round(ay + y0 + (y1 - y0) * u); let si = false; for (let dy = -1; dy <= 1 && !si; dy++) for (let dx = -1; dx <= 1; dx++) if (en(X + dx, Y + dy)) { const j = ((Y + dy) * T + X + dx) * 4; if (d[j + 3] && (d[j + 1] & 1)) { si = true; break; } } if (si || !en(X, Y) || !d[(Y * T + X) * 4 + 3]) ve |= 1 << i; } return ve; }
/** La silueta de este cuadro, o la del anterior puesta en su sitio (los pies en el mismo punto). */
export function siluetaCerca(q: Cuadro): { w: number; h: number; a: Uint8Array } | null {
  const ya = siluetas.get(q); if (ya) return ya; if (!ultSil || !sueltos.has(q)) return null; const u = ultSil, dx = Math.round(u.ax - q.ax), dy = Math.round(u.ay - q.ay), a = new Uint8Array(q.w * q.h);
  for (let y = 0; y < q.h; y++) { const y2 = y + dy; if (y2 < 0 || y2 >= u.h) continue; const x0 = Math.max(0, -dx), x1 = Math.min(q.w, u.w - dx); if (x1 > x0) a.set(u.a.subarray(y2 * u.w + x0 + dx, y2 * u.w + x1 + dx), y * q.w + x0); }
  return { w: q.w, h: q.h, a };
}
/** La silueta de un cuadro pintado al vuelo: { w, h, a } con 1 donde hay cuerpo (render/electro.ts la usa sin leer el lienzo). */
export const siluetas = new WeakMap<object, { w: number; h: number; a: Uint8Array }>();
function recortar(q: Cuadro, d: Uint8Array): Cuadro | null {
  const T = Math.round(Math.sqrt(d.length / 4)), [cx, cy] = (q as any).caja0 as number[]; let x0 = T, y0 = T, x1 = -1, y1 = -1;
  for (let y = 0, j = 3; y < T; y++) for (let x = 0; x < T; x++, j += 4) if (d[j]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(T - 1, x1 + 1); y1 = Math.min(T - 1, y1 + 1);
  if (x0 < cx || y0 < cy || x1 >= cx + q.w || y1 >= cy + q.h) (G.__vueloCajas ??= []).push([x0 - cx, y0 - cy, cx + q.w - 1 - x1, cy + q.h - 1 - y1]); // (pruebas: la caja calculada con los huesos se quedó corta)
  x0 = Math.max(x0, cx); y0 = Math.max(y0, cy); x1 = Math.min(x1, cx + q.w - 1); y1 = Math.min(y1, cy + q.h - 1); const W = x1 - x0 + 1, H = y1 - y0 + 1; if (W < 2 || H < 2) return null;
  const copia = (im: any) => { if (!im) return undefined; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d')!.drawImage(im, x0 - cx, y0 - cy, W, H, 0, 0, W, H); return c; };
  const ax = q.ax + cx, ay = q.ay + cy, hoja = q.hoja ? q.hoja.slice() : undefined;
  if (hoja && hoja.length >= 9) hoja[4] = veAnt = seVen(d, T, ax, ay, hoja[5], hoja[6], hoja[7], hoja[8]); if (hoja && hoja.length >= 14) hoja[13] = veAnt2 = seVen(d, T, ax, ay, hoja[9], hoja[10], hoja[11], hoja[12]);
  const q2: Cuadro = { ...q, img: copia(q.img)!, w: W, h: H, ax: ax - x0, ay: ay - y0, hoja, rel: copia(q.rel), alt: copia(q.alt) }; const X = q2 as any; X.caja0 = [x0, y0]; X.exacto = true;
  const a = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const xx = x + x0, yy = y + y0, j = (yy * T + xx) * 4 + 3; a[y * W + x] = d[j] || (xx > 0 && d[j - 4]) || (xx < T - 1 && d[j + 4]) || (yy > 0 && d[j - T * 4]) || (yy < T - 1 && d[j + T * 4]) ? 1 : 0; }
  siluetas.set(q2, { w: W, h: H, a }); return q2;
}

/** El cuadro pedido: el guardado, o pintado ya. `suelto`: no se va a repetir (una transición): no se pide de vuelta. */
export function cuadroV(v: PedidoV, suelto = false, soloSiEsta = false): Cuadro | null {
  if (!vueloActivo()) return null;
  if (v.fis && !v.fija) { if (soloSiEsta) return null; if (reviviendo) return ultimoQ; const q = pintarV(v); if (!q) return reviviendo ? ultimoQ : null; medidasVuelo.vistos++; medidasVuelo.sueltos++; if (ultimoQ && sueltos.has(ultimoQ)) soltar(ultimoQ); sueltos.add(q); ultimoQ = q; pedirSilueta(q); return q; }
  const clave = claveV(v), g = guardados.get(clave);
  if (g) { g.uso = performance.now(); guardados.delete(clave); guardados.set(clave, g); medidasVuelo.guardados++; if (g.crudo) medidasVuelo.crudos++; medidasVuelo.vistos++; return g.q; }
  if (soloSiEsta) return null;
  if (reviviendo) return ultimoQ;
  const q = pintarV(v); if (!q) return reviviendo ? ultimoQ : null; medidasVuelo.vistos++; ultimoQ = q;
  if (!suelto && porHilo(q, clave)) { guardar(clave, q, true); medidasVuelo.crudos++; return q; }
  let id = -1; if (!suelto) try { id = w.__vueloPedir(); } catch { id = -1; }
  guardar(clave, q, id >= 0); if (id >= 0) { pendientes.push({ id, q, clave, t: performance.now() }); medidasVuelo.crudos++; }
  return q;
}
/** Pinta uno que se va a necesitar enseguida (si no está). Devuelve true si pintó. */
export function adelantarV(v: PedidoV): boolean {
  if (!vueloActivo() || reviviendo) return false; const clave = claveV(v); if (guardados.has(clave)) return false;
  const q = pintarV(v); if (!q) return false; if (porHilo(q, clave)) { guardar(clave, q, true); return true; } let id = -1; try { id = w.__vueloPedir(); } catch { id = -1; } guardar(clave, q, id >= 0); if (id >= 0) pendientes.push({ id, q, clave, t: performance.now() }); return true;
}
export const tieneV = (v: PedidoV) => guardados.has(claveV(v));

// ------------------------------------------------------------------ para lo que todavía pide listas (el inventario, la vigilia, las películas)
export const RUMBO_V: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
const listas = new Map<string, Cuadro[]>();
/** Una lista de cuadros que se pinta sola: cada uno, cuando alguien lo mira. */
export function listaV(acc: string, dir: string): Cuadro[] | null {
  if (!vueloActivo() || !recetas?.[acc] || !(dir in RUMBO_V)) return null;
  const k = firmaV + '|' + claseV + '|' + acc + '|' + dir; const ya = listas.get(k); if (ya) return ya;
  const rc = recetas[acc], n = rc.n ?? rc.cuadros.length, paso = rc.medios ? 2 : 1, l: Cuadro[] = new Array(n);
  for (let i = 0; i < n; i++) Object.defineProperty(l, i, { enumerable: true, configurable: true, get: () => cuadroV({ p: { acc, f: i * paso }, g: RUMBO_V[dir] }) ?? VACIO });
  if (listas.size > 160) listas.clear(); listas.set(k, l); return l;
}
const VACIO = { img: null, atlas: '', x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0 } as Cuadro;
G.__vueloEstado = () => ({ estado, roto, firma: firmaV, clase: claseV, enCache: guardados.size, pendientes: pendientes.length, tumba: tumba.length, ...medidasVuelo, media: +medidasVuelo.media.toFixed(1), peor: +medidasVuelo.peor.toFixed(1) });
G.__vueloOlvidar = olvidar;
