// El piso vivo, del lado del juego (23 dic 2026): arma lo que el pintor necesita de la zona, baja sus texturas, pide trozos al hilo del piso
// (suelo.worker.ts) y los copia. Un trozo son 256 x 256 puntos del mundo, a cualquier escala: en el teléfono el piso pasa de varios cientos de
// llamadas por cuadro a una docena, y los atlas de baldosas de antes (48 MB) ya no se cargan.
// `__sueloViejo` vuelve a las baldosas de antes. Si algo falla (sin hilos, sin texturas), también.
import type { Zona } from '../mundo/zona';
import { claveSuelo, datosDe } from './suelo_datos';
import { ctx, W, H } from '../nucleo/lienzo';
import { memoriaJusta } from '../motor/memoria_tactil';
import { lienzosRelieve, relieveEnLote, parLote } from './luz_gpu';
import { siSePierdeLaTarjeta, objetoMeta } from '../motor/assets';
import { N_TROZO as N, type DatosSuelo, type MetaSuelos } from './suelo_pintor';

const G = globalThis as any, RAIZ = './mov/extra/suelos/';
export const sueloNuevo = () => !G.__sueloViejo && !roto && typeof Worker !== 'undefined';
let roto = false, obrero: Worker | null = null, meta: MetaSuelos | null = null, pMeta: Promise<boolean> | null = null;
// ------------------------------------------------------------------ las texturas y los líquidos
async function pixeles(url: string): Promise<{ px: Uint8ClampedArray; w: number; h: number } | null> {
  const r = await fetch(url); if (!r.ok) return null; const b = await r.blob(); let im: ImageBitmap | HTMLImageElement;
  try { im = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' } as any); } catch { im = new Image(); const u = URL.createObjectURL(b); im.src = u; await im.decode(); URL.revokeObjectURL(u); }
  const w = im.width, h = im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true })!; c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, w, h).data; (im as ImageBitmap).close?.(); cv.width = cv.height = 0; return { px: d, w, h };
}
const enObrero = new Set<string>(), bajando = new Map<string, Promise<void>>();
function mandarTex(id: string): Promise<void> {
  if (enObrero.has(id)) return Promise.resolve(); let p = bajando.get(id); if (p) return p;
  p = (async () => { const q = await pixeles(RAIZ + id + '.webp'); if (!q) throw new Error('piso ' + id); enObrero.add(id); obrero!.postMessage({ t: 'tex', id, px: q.px }, [q.px.buffer]); })().finally(() => bajando.delete(id)); bajando.set(id, p); return p;
}
/** Cada líquido: sus cuadros ya armados de a 640 x 160 (así un trozo se llena con pocas copias). */
const LIQ: Record<string, { n: number; fps: number }> = { agua: { n: 16, fps: 8 }, pantano: { n: 16, fps: 6 }, lava: { n: 24, fps: 7 } };
const liquidos = new Map<string, HTMLCanvasElement[]>();
async function traerLiquido(q: string) {
  if (!q || !LIQ[q] || liquidos.has(q)) return; const im = new Image(); im.src = RAIZ + 'liq_' + q + '.webp'; await im.decode(); const l: HTMLCanvasElement[] = [];
  for (let k = 0; k < LIQ[q].n; k++) { const c = document.createElement('canvas'); c.width = 640; c.height = 160; const g = c.getContext('2d')!; for (let r = 0; r < 2; r++) for (let x = -1; x < 3; x++) g.drawImage(im, 0, k * 80, 320, 80, x * 320 + r * 160, r * 80, 320, 80); l.push(c); }
  liquidos.clear(); liquidos.set(q, l);
}

// ------------------------------------------------------------------ los trozos
export interface TrozoVivo { tx: number; ty: number; cv: HTMLCanvasElement | null; px: Uint32Array | null; alto: Uint8Array | null; rel: HTMLCanvasElement | null; alt: HTMLCanvasElement | null; bri: HTMLCanvasElement | null; /** El agua viva de abajo (se repinta varias veces por segundo) y su caja. */ agua: HTMLCanvasElement | null; liq: boolean; usado: number; conRel: boolean; /** lo que ya se le estampó encima (sangre) */ v: number }
const trozos = new Map<number, TrozoVivo>(), pool: HTMLCanvasElement[] = [], pedidos = new Map<number, number>();
let clave = '', lista = false, liquidoDe: DatosSuelo['liquido'] = '', conLava = false, cuadro = 0, relDe = false, preparando: { clave: string; p: Promise<boolean> } | null = null, msPintar: number[] = [];
const idT = (tx: number, ty: number) => (ty + 4096) * 8192 + (tx + 4096);
function lienzo(): HTMLCanvasElement { const c = pool.pop() ?? document.createElement('canvas'); if (c.width !== N) { c.width = N; c.height = N; } return c; }
const aguaFuera: number[] = [];
function soltar(t: TrozoVivo) { if (t.agua) aguaFuera.push(idT(t.tx, t.ty)); for (const c of [t.cv, t.rel, t.alt, t.bri, t.agua]) if (c) { if (pool.length < (memoriaJusta() ? 8 : 24)) pool.push(c); else c.width = c.height = 0; } t.cv = t.rel = t.alt = t.bri = t.agua = null; t.px = null; t.alto = null; }
export function vaciarSuelo() { for (const t of trozos.values()) soltar(t); trozos.clear(); pedidos.clear(); }
siSePierdeLaTarjeta(() => vaciarSuelo());
const aLienzo = (u: Uint32Array) => { const c = lienzo(); (c as any).__rv = ((c as any).__rv ?? 0) + 1; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(u.buffer as ArrayBuffer), N, N), 0, 0); return c; };
// ------------------------------------------------------------------ el agua viva
const vuelta: ArrayBuffer[] = [], anillos: number[] = []; let ultAgua = 0, volando = 0, msAgua = 0, nAgua = 0;
const ponerAgua = (t: TrozoVivo, q: { x0: number; y0: number; w: number; h: number; px: Uint32Array }) => { t.agua!.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(q.px.buffer as ArrayBuffer, 0, q.w * q.h * 4), q.w, q.h), q.x0, q.y0); vuelta.push(q.px.buffer as ArrayBuffer); };
/** El fogonazo de un relámpago (0 a 1), que también aclara el agua; lo pone la tormenta. */
export const cielo = { rayo: 0, lluvia: 0, /** 0 a 1: la lava que se enfría y se cierra (la película del acto 5). */ frio: 0 };
/** ¿Hay agua en ese punto del mundo (celdas)? */
export function aguaEn(x: number, y: number): boolean { if (conLava) return false; const X = Math.floor((x - y) * 16), Y = Math.floor((x + y) * 8), t = trozoEn(X, Y); return !!t?.agua && !!t.px && t.px[(Y - t.ty * N) * N + X - t.tx * N] === 0; }
/** ¿Hay lava en ese punto del mundo (celdas)? */
export function lavaEn(x: number, y: number): boolean { if (!conLava) return false; const X = Math.floor((x - y) * 16), Y = Math.floor((x + y) * 8), t = trozoEn(X, Y); return !!t?.agua && !!t.px && t.px[(Y - t.ty * N) * N + X - t.tx * N] === 0; }
/** Un anillo en el agua (un paso, algo que cae): celdas y fuerza (1 normal, 2 grande). Fuera del agua no hace nada. */
export function ondaEn(x: number, y: number, f = 1, tiempo = ultT) { if (!aguaEn(x, y)) return false; anillos.push((x - y) * 16, (x + y) * 8, tiempo, f); if (anillos.length > 160) anillos.splice(0, 40); return true; }
let ultT = 0, ultOX = 0, ultOY = 0;
/** ¿Hay agua en ese punto de la pantalla del mundo? (con la cámara del último cuadro) */
export function aguaPx(sx: number, sy: number): boolean { if (conLava) return false; const X = sx - ultOX, Y = sy - ultOY, tx = Math.floor(X / N), ty = Math.floor(Y / N), t = trozos.get(idT(tx, ty)); return !!t?.agua && !!t.px && t.px[(Y - ty * N) * N + X - tx * N] === 0; }
const enTrozos = (sx: number, sy: number, w: number, h: number, f: (t: TrozoVivo | undefined, cx: number, cy: number, w: number, h: number, dx: number, dy: number) => void) => { const X0 = sx - ultOX, Y0 = sy - ultOY; for (let ty = Math.floor(Y0 / N); ty * N < Y0 + h; ty++) for (let tx = Math.floor(X0 / N); tx * N < X0 + w; tx++) { const a = Math.max(X0, tx * N), b = Math.max(Y0, ty * N), c = Math.min(X0 + w, tx * N + N), d = Math.min(Y0 + h, ty * N + N); f(trozos.get(idT(tx, ty)), a - tx * N, b - ty * N, c - a, d - b, a - X0, b - Y0); } };
/** Borra de `c` (en 0, 0) lo que en ese rectángulo de la pantalla es tierra: queda solo lo que cae sobre el agua. Quien llama pone 'destination-out'. */
export function taparTierra(c: CanvasRenderingContext2D, sx: number, sy: number, w: number, h: number) { enTrozos(sx, sy, w, h, (t, a, b, ww, hh, dx, dy) => { if (t?.agua && t.cv) c.drawImage(t.cv, a, b, ww, hh, dx, dy, ww, hh); else c.fillRect(dx, dy, ww, hh); }); }
/** Vuelve a pintar el agua de ese rectángulo de la pantalla (encima de unos pies). */
export function pintarAguaEn(c: CanvasRenderingContext2D, sx: number, sy: number, w: number, h: number) { enTrozos(sx, sy, w, h, (t, a, b, ww, hh, dx, dy) => { if (t?.agua) c.drawImage(t.agua, a, b, ww, hh, sx + dx, sy + dy, ww, hh); }); }
/** Pide el cuadro siguiente del agua que se ve (uno a la vez: si el hilo está pintando piso, espera). */
function moverAgua(tiempo: number, tx0: number, ty0: number, tx1: number, ty1: number) {
  ultT = tiempo; if (aguaFuera.length) { obrero!.postMessage({ t: 'fuera', ids: aguaFuera.splice(0) }); }
  if (volando > 0 && cuadro - volando < 90) return; if (Math.abs(tiempo - ultAgua) < 1 / (memoriaJusta() ? 9 : 12)) return; const lista: [number, number][] = [];
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (trozos.get(idT(tx, ty))?.agua) lista.push([tx, ty]); if (!lista.length) return;
  for (let k = 0; k < anillos.length;) if (tiempo - anillos[k + 2] > 2 || tiempo < anillos[k + 2]) anillos.splice(k, 4); else k += 4;
  ultAgua = tiempo; volando = cuadro; const v = vuelta.splice(0); obrero!.postMessage({ t: 'agua', clave, lista, tiempo, lluvia: cielo.lluvia, rayo: cielo.rayo, frio: cielo.frio, anillos: anillos.length ? Float64Array.from(anillos) : null, vuelta: v }, v);
}
/** Lo que se le agrega a un trozo recién pintado (la sangre que ya había en la zona): lo pone sangre_suelo.ts. */
export const alPintar: { f: ((t: TrozoVivo) => void) | null } = { f: null };
function recibir(ev: MessageEvent) {
  const m = ev.data;
  if (m.t === 'suelta') { enObrero.delete(m.id); return; }

  if (m.t === 'error') { console.warn('piso vivo:', m.m); (G.__sueloErrores ??= []).push(m.m); return; }
  if (m.t === 'agua') { volando = 0; msAgua = m.ms; nAgua = m.l.length; for (const q of m.l) { const t = m.clave === clave ? trozos.get(idT(q.tx, q.ty)) : null; if (t?.agua) ponerAgua(t, q); else vuelta.push(q.px.buffer); } return; }
  if (m.t !== 'trozo' || m.clave !== clave) return; const id = idT(m.tx, m.ty); pedidos.delete(id); msPintar.push(m.ms); if (msPintar.length > 200) msPintar.shift();
  const v = trozos.get(id); if (v) soltar(v);
  const t: TrozoVivo = { tx: m.tx, ty: m.ty, cv: null, px: null, alto: null, rel: null, alt: null, bri: null, agua: null, liq: !!m.liq, usado: cuadro, conRel: m.rel, v: 0 };
  if (!m.vacio) { t.px = m.px; t.alto = m.alto; t.cv = aLienzo(m.px); if (m.rl) { t.rel = aLienzo(m.rl); t.alt = aLienzo(m.al); } if (m.bri) t.bri = aLienzo(m.bri); if (m.ag) { t.agua = lienzo(); t.agua.getContext('2d')!.clearRect(0, 0, N, N); ponerAgua(t, m.ag); } alPintar.f?.(t); }
  trozos.set(id, t);
}
/** Los fuegos quietos de la zona (los mismos que alumbran en luces.ts): x, y, alto, radio y fuerza; y su color, para el reflejo en el agua. */
function fuegosDe(z: Zona): [Float32Array, Uint8Array] {
  const f: number[] = [], c: number[] = []; for (const o of z.objetos) { const m = objetoMeta(o.id, o.v); if (!m?.luz || /rio_lava/.test(o.id)) continue; f.push(o.cx + 0.5, o.cy + 0.5, Math.max(20, m.luz[2] * 1.2), Math.min(260, m.luz[0] * 1.3), 1); const q = m.luz[1] as any, l = Array.isArray(q) ? q : (String(q ?? '').match(/\d+/g) ?? []).map(Number); c.push(l[0] ?? 255, l[1] ?? 150, l[2] ?? 60); } return [Float32Array.from(f), Uint8Array.from(c)];
}
async function arrancar(): Promise<boolean> {
  if (meta && obrero) return true;
  return (pMeta ??= (async () => {
    try { const r = await fetch(RAIZ + 'suelos.json'); if (!r.ok) throw new Error('sin suelos.json'); meta = await r.json(); obrero = new Worker(new URL('./suelo.worker.ts', import.meta.url), { type: 'module' }); obrero.onmessage = recibir; obrero.onerror = (e) => { console.warn('piso vivo, hilo:', e.message); roto = true; vaciarSuelo(); }; obrero.postMessage({ t: 'meta', meta }); return true; } catch (e) { console.warn('piso vivo:', e); roto = true; return false; }
  })());
}
/** Baja lo que la zona necesita y se la pasa al hilo. Se llama al entrar a la zona (debajo de la pantalla del viaje) y sola si hace falta. */
export function prepararSuelo(z: Zona): Promise<boolean> {
  if (!sueloNuevo()) return Promise.resolve(false); const k = claveSuelo(z); if (k === clave && lista) return Promise.resolve(true); if (preparando?.clave === k) return preparando.p;
  const p = (async () => {
    if (!(await arrancar()) || !meta) return false;
    try { const [fu, fc] = fuegosDe(z), d = datosDe(z, meta, fu, fc); await Promise.all([...d.tipos.filter((t) => !t.startsWith('~')).map(mandarTex), traerLiquido(d.viva && (d.liquido !== 'lava' || d.lavaViva) ? '' : d.liquido)]); if (preparando?.clave !== k) return false;
      vaciarSuelo(); clave = k; faltan = 99; liquidoDe = d.viva && (d.liquido !== 'lava' || d.lavaViva) ? '' : d.liquido; conLava = d.liquido === 'lava'; cielo.rayo = 0; cielo.frio = 0; cielo.lluvia = (z as any).lluvia && z.tipo !== 'mazmorra' ? 0.85 : 0; obrero!.postMessage({ t: 'zona', d }); lista = true; return true;
    } catch (e) { console.warn('piso vivo:', e); (G.__sueloErrores ??= []).push(String(e)); return false; }
  })(); preparando = { clave: k, p }; return p;
}
/** ¿Está pintado todo lo que se ve ahora? (la pantalla del viaje espera por esto) */
export const sueloListo = (z: Zona) => !sueloNuevo() || (lista && clave === claveSuelo(z) && faltan === 0 && cuadro > 0);
let faltan = 99;
/**
 * (24 dic 2026, las películas) El piso que se va a ver después, pintado mientras en la pantalla hay otra cosa (una pintura): baja sus texturas y le pide al hilo los trozos que ve esa cámara
 * (`ox` y `oy` como en `dibujarSuelo`, `w` y `h` lo que se ve del mundo). No dibuja nada. Devuelve true cuando ya está todo pintado (o si el piso vivo no va).
 */
export function adelantarSuelo(z: Zona, ox: number, oy: number, w: number, h: number): boolean {
  if (!sueloNuevo()) return true; if (!lista || clave !== claveSuelo(z)) { void prepararSuelo(z); return false; }
  const tx0 = Math.floor((-ox - 16) / N), tx1 = Math.floor((w + 16 - ox) / N), ty0 = Math.floor((-oy - 16) / N), ty1 = Math.floor((h + 16 - oy) / N), cx = (tx0 + tx1) / 2, cy = (ty0 + ty1) / 2, pide: [number, number, number][] = []; let nuevo = false;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const id = idT(tx, ty), t = trozos.get(id); if (t) { t.usado = cuadro; continue; } if (!pedidos.has(id)) nuevo = true; pide.push([tx, ty, Math.abs(tx - cx) + Math.abs(ty - cy)]); }
  if (nuevo) { pide.sort((a, b) => a[2] - b[2]); pedidos.clear(); for (const [tx, ty] of pide) pedidos.set(idT(tx, ty), cuadro); obrero!.postMessage({ t: 'pide', clave, rel: relDe, lista: pide.map((q) => [q[0], q[1]]) }); }
  return !pide.length;
}

/** Los trozos que se ven, en puntos enteros del aparato. Devuelve false si el piso nuevo no está (se pinta el de siempre). */
export function dibujarSuelo(z: Zona, tiempo: number, ox: number, oy: number): boolean {
  if (!sueloNuevo()) { if (trozos.size) vaciarSuelo(); return false; }
  if (!lista || clave !== claveSuelo(z)) { void prepararSuelo(z); return false; }
  const tr = ctx.getTransform(); if (tr.b || tr.c) return false; cuadro++;
  const OX = (ultOX = Math.round(ox)), OY = (ultOY = Math.round(oy)), tx0 = Math.floor(-OX / N), tx1 = Math.floor((W - 1e-6 - OX) / N), ty0 = Math.floor(-OY / N), ty1 = Math.floor((H - 1e-6 - OY) / N), rl = lienzosRelieve(ctx), lote = relieveEnLote(ctx), conRel = !!rl || lote;
  if (conRel !== relDe) { relDe = conRel; pedidos.clear(); }
  const sx = (X: number) => Math.round((X + OX) * tr.a + tr.e), sy = (Y: number) => Math.round((Y + OY) * tr.d + tr.f);
  // pedir: lo que se ve primero (del centro hacia afuera) y después el anillo de alrededor
  const pide: [number, number, number][] = []; let nf = 0; const cx = (tx0 + tx1) / 2, cy = (ty0 + ty1) / 2;
  for (let ty = ty0 - 1; ty <= ty1 + 1; ty++) for (let tx = tx0 - 1; tx <= tx1 + 1; tx++) { const id = idT(tx, ty), t = trozos.get(id), dentro = tx >= tx0 && tx <= tx1 && ty >= ty0 && ty <= ty1; if (t && (!conRel || t.conRel || !t.cv)) { if (dentro) t.usado = cuadro; continue; } if (dentro && !t) nf++; if (!pedidos.has(id) || cuadro - pedidos.get(id)! > 240) pide.push([tx, ty, (dentro ? 0 : 100) + Math.abs(tx - cx) + Math.abs(ty - cy)]); }
  faltan = nf;
  if (pide.length) { // (se manda la lista entera de lo que falta: el hilo deja lo que tenía en cola y sigue con esta)
    for (const [k] of pedidos) { const ty = Math.floor(k / 8192) - 4096, tx = (k % 8192) - 4096; if (tx >= tx0 - 1 && tx <= tx1 + 1 && ty >= ty0 - 1 && ty <= ty1 + 1 && !pide.some((q) => q[0] === tx && q[1] === ty)) pide.push([tx, ty, (tx >= tx0 && tx <= tx1 && ty >= ty0 && ty <= ty1 ? 0 : 100) + Math.abs(tx - cx) + Math.abs(ty - cy)]); }
    pide.sort((a, b) => a[2] - b[2]); pedidos.clear(); for (const [tx, ty] of pide) pedidos.set(idT(tx, ty), cuadro); obrero!.postMessage({ t: 'pide', clave, rel: conRel, lista: pide.map((q) => [q[0], q[1]]) });
  }
  moverAgua(tiempo, tx0, ty0, tx1, ty1);
  const suave = ctx.imageSmoothingEnabled; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (rl) for (const c of rl) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; }
  const lq = liquidoDe ? liquidos.get(liquidoDe) : null, im = lq ? lq[Math.floor(tiempo * LIQ[liquidoDe].fps) % lq.length] : null;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = trozos.get(idT(tx, ty)); if (!t || !t.cv) continue; const X = tx * N, Y = ty * N, x0 = sx(X), y0 = sy(Y), x1 = sx(X + N), y1 = sy(Y + N);
    if (t.liq && im) { // el líquido vivo por debajo (cada 160 de alto y 640 de ancho se repite)
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      for (let v = Math.floor(Y / 160); v * 160 < Y + N; v++) for (let u = Math.floor(X / 640); u * 640 < X + N; u++) { const a = sx(u * 640), b = sy(v * 160); ctx.drawImage(im, a, b, sx(u * 640 + 640) - a, sy(v * 160 + 160) - b); }
      ctx.restore();
    }
    if (t.agua) ctx.drawImage(t.agua, x0, y0, x1 - x0, y1 - y0);
    ctx.drawImage(t.cv, x0, y0, x1 - x0, y1 - y0);
    if (lote && t.rel) parLote(t.rel, t.alt!, N, N, x0, y0, x1 - x0, y1 - y0);
    else if (rl && t.rel) { rl[0].drawImage(t.rel, x0, y0, x1 - x0, y1 - y0); rl[1].drawImage(t.alt!, x0, y0, x1 - x0, y1 - y0); }
  }
  // (la película del acto 5: la tierra entera se enfría con la lava, también las grietas del basalto)
  if (conLava && cielo.frio > 0.01) { ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = Math.min(1, cielo.frio); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#8c8785'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (rl) for (const c of rl) c.restore(); ctx.restore(); ctx.imageSmoothingEnabled = suave;
  // tope de memoria: los que se ven, su anillo y unos pocos más
  const tope = (tx1 - tx0 + 3) * (ty1 - ty0 + 3) + (memoriaJusta() ? 6 : 24);
  if (trozos.size > tope) for (const [id, t] of [...trozos.entries()].sort((a, b) => a[1].usado - b[1].usado)) { if (trozos.size <= tope) break; if (cuadro - t.usado < 2 || (t.tx >= tx0 - 1 && t.tx <= tx1 + 1 && t.ty >= ty0 - 1 && t.ty <= ty1 + 1)) continue; soltar(t); trozos.delete(id); }
  return true;
}
/** El trozo que tiene ese punto del mundo (coordenadas del piso sin cámara), si está pintado. */
export const trozoEn = (X: number, Y: number): TrozoVivo | null => trozos.get(idT(Math.floor(X / N), Math.floor(Y / N))) ?? null;
export const trozosVivos = () => trozos.values();
/** El brillo medio de un piso (0 a 1) para el contorno del héroe y los monstruos (-1 si no se sabe). */
export const lumSuelo = (id: string): number => { const q = (meta as any)?.p?.[id === 'par_suelo' ? 'par_seco' : id]?.l; return q === undefined ? -1 : q; };
/** El color medio de un piso vivo (rojo, verde, azul, claridad y la claridad de su quinto más claro, de 0 a 1), para el contorno del héroe y de los monstruos. */
export const colorSuelo = (id: string): [number, number, number, number, number] | null => (sueloNuevo() && (meta as any)?.p?.[id === 'par_suelo' ? 'par_seco' : id]?.c) || null;
G.__suelo = () => ({ clave, lista, trozos: trozos.size, conLienzo: [...trozos.values()].filter((t) => t.cv).length, faltan, pedidos: pedidos.size, conAgua: [...trozos.values()].filter((t) => t.agua).length, msAgua, nAgua, roto, msMedio: msPintar.reduce((a, b) => a + b, 0) / Math.max(1, msPintar.length), msMax: Math.max(0, ...msPintar), errores: G.__sueloErrores ?? [] });
G.__aguaEn = aguaEn;
