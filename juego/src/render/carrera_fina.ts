// La carrera con el doble de cuadros (rama movimiento, 4 dic 2026). Corriendo, el héroe del B tenía 24 cuadros por ciclo (12 del
// paso y 12 medios) y la animación cambiaba solo 17 a 18 veces por segundo: con el pie clavado el cuerpo saltaba unos 3,5 px de un
// cuadro al otro. Acá van dos juegos más por rumbo: a un cuarto y a tres cuartos del paso (entre el cuadro y su medio, y entre el
// medio y el que sigue). Con los cuatro intercalados el ciclo tiene 48 cuadros. Mientras falta un rumbo va la carrera de 24.
// De dónde salen (4 dic 2026, segunda vuelta: antes se pintaban en vivo al final de todo, unos 50 s por sesión, y no se guardaban):
//   - el héroe de salida (firma 'base'): horneados en el paquete del B (`<clase>/correr@<k>a` y `@<k>b`, hornear_b.cjs con
//     CORRER48=1): están desde el primer paso. `__carreraSinHorno` los ignora y los pinta como antes.
//   - el héroe con equipo o aspecto: pintados con el 3D y la misma receta, y guardados en su propia IndexedDB (`marca_carrera`, la
//     del pintor poda), por firma + __PINTOR__ + la versión del B, los últimos 3 equipos. Al empezar la sesión (apenas se sabe la
//     firma) se leen. `__carreraSinCache` no lee ni guarda.
//   - el rumbo hacia donde mira al pedir el equipo lo pinta el pintor del héroe (motor/pintor.ts) justo después del reposo, el
//     andar y la carrera de ese rumbo (por los ganchos `__recetaCarrera`, `__ponerCarrera`, `__carreraYa`); el resto, acá, cuando el
//     pintor terminó. `__carreraTarde` vuelve a pintarlo todo al final.
// `__correrCorto` vuelve a la carrera de 24.
import type { Juego } from '../juego/mundo';
import { manifiesto, cuadrosHeroeFinos, type Cuadro } from '../motor/assets';
import { motorB, armarSi, cuadroB } from '../motor/pintor_b';
import { progresoPintura } from '../motor/pintor';
import { cuerpoDe, equipoDibujo } from '../juego/heroe';

const G = globalThis as any;
const VER = 'p' + __PINTOR__;
export const correrCorto = () => !!G.__correrCorto || G.__modoAnim !== 'b';
/** Los juegos que se pintan: 'a' a un cuarto del paso, 'b' a tres cuartos. */
const PARTES = ['a', 'b'] as const;
/** Lo pintado o leído: `clase|firma§k§parte` (la firma lleva '|'; la clase va porque la firma 'base' es de todas). */
const hechos = new Map<string, Cuadro[]>();
const cola: string[] = [];
const fallos: Record<string, number> = {};
let fidCola = '', ocupado = false;
const recetas = new Map<string, Record<string, any>>();
/** Las medidas (para el informe): ms por cuadro pintado, lo leído de la IndexedDB y cuándo estuvo cada rumbo. */
const ms: number[] = [];
const med = { err: '', filas: 0, deIdb: 0, msIdb: 0, horneados: 0, pintados: 0, primero: -1, listos: {} as Record<string, number>, deDonde: {} as Record<string, string> };

const fidDe = (clase: string, firma: string) => clase + '|' + firma;
const grupoDe = (fid: string) => VER + '|' + (G.__capaB?.version ?? '') + '|' + fid;

/** Un punto de la receta entre el cuadro i y su medio (f 0,5: el cuarto; 1,5: los tres cuartos). */
function entre(a: any, b: any, f: number): any {
  if (typeof a[0] === 'string') return [a[0], a[1] + (b[1] - a[1]) * f];
  return [a[0].map((c: any, ci: number) => [c[0], c[1] + (b[0][ci][1] - c[1]) * f, c[2]]), a[1]];
}
function recetaDe(clase: string, parte: string): any | null {
  const k = clase + '|' + parte; let r: any = recetas.get(k);
  if (!r) {
    const rc = G.__capaB?.recetas?.[clase]?.correr; if (!rc?.medios) return null;
    const n = rc.n ?? 12, f = parte === 'a' ? 0.5 : 1.5;
    r = { ...rc, cuadros: Array.from({ length: n }, (_, i) => entre(rc.cuadros[i], rc.cuadros[n + i], f)), est: rc.est ? rc.est.slice(0, n) : undefined,
      sangre: rc.sangre ? rc.sangre.slice(0, n) : null, tensa: rc.tensa ? rc.tensa.slice(0, n) : null, medios: 0, n };
    recetas.set(k, r);
  }
  return r;
}

// ------------------------------------------------------------------ IndexedDB propia (la del pintor poda)
let dbP: Promise<IDBDatabase | null> | null = null, fallosDb = 0;
function db(): Promise<IDBDatabase | null> {
  if (G.__carreraSinCache) return Promise.resolve(null);
  // (con la página cargada, abrir la base puede tardar varios segundos: espera hasta 10 y, si no contestó, la próxima vez prueba de nuevo
  // en vez de quedarse sin base toda la sesión; en Safari dentro de un iframe puede no contestar nunca)
  return (dbP ??= new Promise<IDBDatabase | null>((ok) => {
    const t = setTimeout(() => ok(null), 10000);
    try { const r = indexedDB.open('marca_carrera', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => { clearTimeout(t); ok(r.result); }; r.onerror = () => { clearTimeout(t); ok(null); }; r.onblocked = () => { clearTimeout(t); ok(null); }; } catch { clearTimeout(t); ok(null); }
  }).then((d) => { if (!d && fallosDb++ < 3) dbP = null; return d; }));
}
/** Cuántos equipos se guardan (cada uno son 32 juegos de 12 cuadros con su relieve: unos 15 MB). */
const GUARDAR = 3;
let lector: CanvasRenderingContext2D | null = null;
function datos(im: CanvasImageSource | undefined | null, w: number, h: number): Uint8ClampedArray | undefined {
  if (!im) return undefined;
  if (!lector) lector = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const c = lector.canvas; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  try { lector.globalCompositeOperation = 'copy'; lector.drawImage(im, 0, 0, w, h, 0, 0, w, h); return new Uint8ClampedArray(lector.getImageData(0, 0, w, h).data); } catch { return undefined; }
}
const lienzo = (d: Uint8ClampedArray, w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(new ImageData(d as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0); return c; };
const aCrudo = (q: Cuadro) => ({ w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja, data: datos(q.img, q.w, q.h), rel: q.rel ? datos(q.rel, q.w, q.h) : undefined, alt: q.alt ? datos(q.alt, q.w, q.h) : undefined });
const deCrudo = (r: any): Cuadro => ({ img: lienzo(r.data, r.w, r.h), atlas: '', x: 0, y: 0, w: r.w, h: r.h, ax: r.ax, ay: r.ay, hoja: r.hoja, ...(r.rel && r.alt ? { rel: lienzo(r.rel, r.w, r.h), alt: lienzo(r.alt, r.w, r.h) } : {}) } as Cuadro);

const tocados = new Set<string>();
/** El grupo pasa a ser el más reciente; los que sobran de los últimos GUARDAR se borran. */
function tocar(d: IDBDatabase, grupo: string) {
  if (tocados.has(grupo)) return; tocados.add(grupo);
  try { const st = d.transaction('c', 'readwrite').objectStore('c'); const q = st.get('_orden');
    q.onsuccess = () => { const o = ((q.result as string[]) ?? []).filter((g) => g !== grupo); o.push(grupo);
      while (o.length > GUARDAR) { const g = o.shift()!; st.delete(IDBKeyRange.bound(g + '§', g + '§￿')); }
      st.put(o, '_orden'); }; } catch { /* nada */ }
}
async function guardar(fid: string, k: number, parte: string, fs: Cuadro[]) {
  const d = await db(); if (!d) return;
  const grupo = grupoDe(fid);
  try { const v = fs.map(aCrudo); if (v.some((x) => !x.data)) return; d.transaction('c', 'readwrite').objectStore('c').put(v, grupo + '§' + k + '§' + parte); tocar(d, grupo); } catch { /* sin espacio */ }
}
let cargando = '';
const cargados = new Set<string>();
/** Lee de la IndexedDB todo lo guardado de este equipo (el rumbo k primero, después de a anillos). */
async function cargar(j: Juego, fid: string, k: number) {
  if (cargados.has(fid)) return; cargados.add(fid); cargando = fid;
  const t0 = performance.now();
  try {
    const d = await db(); if (!d) return;
    const grupo = grupoDe(fid);
    const filas = await new Promise<[string, any][]>((ok) => {
      const tt = setTimeout(() => ok([]), 15000);
      try { const st = d.transaction('c').objectStore('c'), r = IDBKeyRange.bound(grupo + '§', grupo + '§￿'), qk = st.getAllKeys(r), qv = st.getAll(r);
        qv.onsuccess = () => { clearTimeout(tt); ok((qk.result as string[]).map((x, i) => [x, qv.result[i]])); }; qv.onerror = () => { clearTimeout(tt); ok([]); }; } catch { clearTimeout(tt); ok([]); }
    });
    med.filas = filas.length; if (!filas.length) return;
    tocar(d, grupo);
    const dist = (kk: number) => Math.min((kk - k + 16) % 16, (k - kk + 16) % 16);
    filas.sort((a, b) => dist(+a[0].split('§')[1]) - dist(+b[0].split('§')[1]));
    for (const [clave, v] of filas) {
      const [, ks, parte] = clave.slice(grupo.length).split('§'), c = fid + '§' + ks + '§' + parte;
      if (!Array.isArray(v) || hechos.has(c)) continue;
      try { hechos.set(c, v.map(deCrudo)); med.deIdb++; med.deDonde[ks + parte] = 'idb'; } catch (e) { med.err = String(e); }
      // (de a un juego por vez, para no trabar el cuadro)
      await new Promise((r) => setTimeout(r, 0));
      if ((j as any).firma === undefined) break;
    }
  } finally { med.msIdb = performance.now() - t0; if (cargando === fid) cargando = ''; bombear(j); }
}

// ------------------------------------------------------------------ el pintado en vivo (lo que no está guardado)
async function pintar(j: Juego, clave: string) {
  const [fid, ks, parte] = clave.split('§'), k = +ks, d = j.heroe.d, clase = d.clase, rc = recetaDe(clase, parte); if (!rc) return;
  const firma = fid.slice(clase.length + 1);
  const w = await motorB(); const fs: Cuadro[] = [];
  for (let i = 0; i < rc.n; i++) {
    await new Promise((r) => setTimeout(r, document.hidden ? 0 : 6));
    if ((j as any).firma !== firma || G.__correrCorto || hechos.has(clave)) return;
    const t0 = performance.now();
    armarSi(w, firma, clase, cuerpoDe(d), equipoDibujo(d));
    const q = cuadroB(w, rc, i, '@' + k + parte, k * 22.5, false);
    ms.push(performance.now() - t0);
    if (!q?.cv) throw new Error('sin cuadro');
    fs.push({ img: q.cv, atlas: '', x: 0, y: 0, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja ?? undefined, ...(q.rel && q.alt ? { rel: q.rel, alt: q.alt } : {}) } as Cuadro);
  }
  ponerHecho(fid, k, parte, fs, 'vivo');
}
function ponerHecho(fid: string, k: number, parte: string, fs: Cuadro[], de: string) {
  const c = fid + '§' + k + '§' + parte; if (hechos.has(c)) return;
  hechos.set(c, fs); med.pintados++; med.deDonde[k + parte] = de;
  void guardar(fid, k, parte, fs);
}
let espera: ReturnType<typeof setTimeout> | null = null;
function bombear(j: Juego) {
  if (ocupado || !cola.length || cargando || espera) return;
  // (después de lo de siempre: el pintor del héroe y las poses de los poderes primero; un solo reloj de espera: carrera48 pide en cada
  // cuadro y antes cada pedido dejaba otro reloj andando, miles mientras trabajaba el pintor)
  if (progresoPintura < 1 || G.__posesB?.().ocupado) { espera = setTimeout(() => { espera = null; bombear(j); }, 500); return; }
  const k = cola.shift()!; if (hechos.has(k) || !k.startsWith(fidDe(j.heroe.d.clase, (j as any).firma) + '§')) { bombear(j); return; }
  ocupado = true;
  void pintar(j, k).catch(() => { if ((fallos[k] = (fallos[k] ?? 0) + 1) < 3) cola.push(k); }).finally(() => { ocupado = false; setTimeout(() => bombear(j), 20); });
}
/** Pide los juegos del rumbo k (0..15) delante de la cola: ese primero, después sus vecinos y el resto de a anillos. */
function pedir(j: Juego, fid: string, k: number) {
  if (fidCola !== fid) {
    fidCola = fid; cola.length = 0;
    for (const c of [...hechos.keys()]) if (!c.startsWith(fid + '§')) hechos.delete(c);
    for (let s = 0; s < 16; s++) { const kk = (k + (s % 2 ? (s + 1) >> 1 : -(s >> 1)) + 16) % 16; for (const p of PARTES) cola.push(fid + '§' + kk + '§' + p); }
  }
  for (const p of [...PARTES].reverse()) { const c = fid + '§' + k + '§' + p; if (hechos.has(c)) continue; const i = cola.indexOf(c); if (i > 0) cola.splice(i, 1); if (i !== 0) cola.unshift(c); }
  bombear(j);
}

/** ¿El paquete del B trae la carrera de 48 horneada para el héroe de salida de esta clase? */
const horneada = (clase: string) => !G.__carreraSinHorno && !!(manifiesto() as any)?.h?.[clase + '/correr@0a'];

let vistoFid = '';
/** Cada cuadro (barato): al cambiar de héroe o de equipo, lee de la IndexedDB lo guardado de ese equipo. */
export function vigilarCarrera(j: Juego) {
  if (correrCorto()) return;
  const firma = (j as any).firma as string | undefined; if (!firma) return;
  const clase = j.heroe.d.clase; if (vistoFid.length && vistoFid === clase + '|' + firma) return;
  const fid = fidDe(clase, firma); vistoFid = fid;
  if (firma === 'base' && horneada(clase)) return;
  if (!G.__capaB?.recetas?.[clase]?.correr?.medios) return;
  const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
  void cargar(j, fid, Math.max(0, D8.indexOf(j.heroe.dir)) * 2);
}

const listas = new WeakMap<Cuadro[], { base: Cuadro[]; a: Cuadro[]; b: Cuadro[]; lista: Cuadro[] }>();
/** Corriendo en el rumbo k: la lista de 48 (el cuadro, el cuarto, el medio y los tres cuartos) si ya está; si no, null. */
export function carrera48(j: Juego, k: number, base: Cuadro[], med2: Cuadro[]): Cuadro[] | null {
  if (correrCorto()) return null;
  const firma = (j as any).firma as string | undefined, clase = j.heroe.d.clase; if (!firma || !G.__capaB?.recetas?.[clase]?.correr?.medios) return null;
  let a: Cuadro[] | null | undefined, b: Cuadro[] | null | undefined;
  if (firma === 'base' && horneada(clase)) {
    // (horneada en el paquete: solo hay que esperar a que baje el atlas)
    a = cuadrosHeroeFinos(clase, 'correr', k + 'a'); b = cuadrosHeroeFinos(clase, 'correr', k + 'b');
    if (!a || !b) return null;
    if (med.listos[k] === undefined) { med.listos[k] = performance.now(); med.deDonde[k + 'a'] = med.deDonde[k + 'b'] = 'horno'; med.horneados++; }
  } else {
    const fid = fidDe(clase, firma);
    a = hechos.get(fid + '§' + k + '§a'); b = hechos.get(fid + '§' + k + '§b');
    if (!a || !b) { if (vistoFid !== fid) vigilarCarrera(j); pedir(j, fid, k); return null; }
    if (med.listos[k] === undefined) med.listos[k] = performance.now();
  }
  if (a.length !== base.length || b.length !== base.length) return null;
  if (med.primero < 0) med.primero = performance.now();
  let it = listas.get(med2);
  if (!it || it.base !== base || it.a !== a || it.b !== b) { const lista: Cuadro[] = []; for (let i = 0; i < base.length; i++) lista.push(base[i], a[i], med2[i], b[i]); it = { base, a, b, lista }; listas.set(med2, it); }
  return it.lista;
}

// ------------------------------------------------------------------ ganchos para el pintor del héroe (motor/pintor.ts)
// (el rumbo hacia donde mira se pinta allá, apenas después del reposo, el andar y la carrera de ese rumbo)
if (typeof window !== 'undefined') {
  G.__recetaCarrera = (clase: string, parte: string) => (correrCorto() || G.__carreraTarde ? null : recetaDe(clase, parte));
  G.__carreraYa = (clase: string, firma: string, k: number, parte: string) => hechos.has(fidDe(clase, firma) + '§' + k + '§' + parte) || (firma === 'base' && horneada(clase));
  G.__ponerCarrera = (clase: string, firma: string, k: number, parte: string, fs: Cuadro[]) => { if (fs.length && fs.every((q) => q.w > 1)) ponerHecho(fidDe(clase, firma), k, parte, fs, 'pintor'); };
  // (pruebas) cuántos rumbos hay, de dónde salieron, la cola, cuándo estuvo cada rumbo y lo que tarda cada cuadro
  G.__carreraFina = () => ({ hechos: hechos.size, claves: [...hechos.keys()].map((c) => c.split('§').slice(1).join('§')), cola: cola.length, ocupado, cargando: !!cargando, cuadros: ms.length,
    msMedio: ms.length ? ms.reduce((x, y) => x + y, 0) / ms.length : 0, msTotal: ms.reduce((x, y) => x + y, 0), ...med, listos: { ...med.listos }, deDonde: { ...med.deDonde } });
  G.__olvidarCarrera = () => { hechos.clear(); cargados.clear(); vistoFid = ''; fidCola = ''; cola.length = 0; med.listos = {}; med.primero = -1; med.deDonde = {}; };
}

// ------------------------------------------------------------------ la corrida con equipo recién puesto (14 dic 2026, rama b3d-corrida)
// Rick en el iPhone (`?modo=b`): con equipo nuevo la corrida "brinca a tirones, como si le faltaran poses". Mientras el pintor del 3D
// pintaba el equipo (unos 170 s en la nube, más en el teléfono), la carrera iba con 12 cuadros por zancada: sus medios cuadros recién
// valían con la carrera entera en los 8 rumbos, y la de 48 llegaba casi un minuto y medio después de terminar todo. Ahora:
//   - el pintor del héroe pinta primero, corriendo, el rumbo hacia donde corre y sus dos vecinos enteros (la carrera, el medio cuadro, el
//     cuarto y los tres cuartos: 48 por zancada), antes que lo demás (`adelantarCorrida` en motor/pintor.ts, por `__corridaQuiere`);
//   - los medios de ese equipo valen apenas están, si van con la carrera del mismo rumbo y del mismo equipo (`finosB`, `claveDeListaB`);
//   - mientras falta algo, lo que falta se ARMA en un obrero con motor/intermedio.ts a partir de lo pintado: con la carrera sola, el
//     medio (24) y después el cuarto y los tres cuartos (48), los tres entre cada dos cuadros de verdad; con el medio de verdad, el cuarto
//     entre el cuadro y su medio y los tres cuartos entre el medio y el que sigue. Lo de verdad lo reemplaza apenas llega.
// Solo en el B y con equipo o aspecto (lo de salida va horneado). `__corridaVieja` vuelve a todo lo de antes.
import CorridaObrero from '../motor/corrida.worker.ts?worker&inline';
import { finosB, claveDeListaB, cuadrosFinos, cuadrosDeFirma, cuadrosVivos, deFirmaB } from '../motor/pintor';
import { viejo3 } from '../ui/movil3';
import type { CrudoI } from '../motor/intermedio';

export const corridaVieja = () => !!G.__corridaVieja || G.__modoAnim !== 'b';
const D8c = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
/** Lo que se ve corriendo (para las pruebas): real48, armado48, real24, armado24 o nada. */
const medC = { armados: 0, msArmar: 0, pedidos: 0, fallos: 0 };
let obrero: Worker | null = null, sigId = 1;
const enVuelo = new Map<number, (r: any) => void>();
interface Trabajo { id: number; a: CrudoI; b: CrudoI; S: number; R: number; fin: (q: Cuadro | null) => void }
const pendientes: Trabajo[] = [];
let corriendo = 0;
function obreroC(): Worker | null {
  if (obrero) return obrero;
  try { obrero = new CorridaObrero(); obrero.onmessage = (ev) => { const m = ev.data, f = enVuelo.get(m.id); enVuelo.delete(m.id); corriendo--; f?.(m); despachar(); };
    obrero.onerror = () => { for (const f of enVuelo.values()) f({ error: 'obrero' }); enVuelo.clear(); corriendo = 0; obrero = null; }; } catch { obrero = null; }
  return obrero;
}
function despachar() {
  const w = obreroC(); if (!w) return;
  // (de a dos en vuelo: el obrero no se queda esperando el próximo pedido)
  while (corriendo < 2 && pendientes.length) {
    const t = pendientes.shift()!; corriendo++;
    enVuelo.set(t.id, (m) => { if (m.error || !m.r) { medC.fallos++; t.fin(null); return; } medC.armados++; medC.msArmar += m.ms ?? 0; t.fin(deCrudoI(m.r)); });
    w.postMessage({ id: t.id, a: t.a, b: t.b, S: t.S, R: t.R });
  }
}
function deCrudoI(r: any): Cuadro {
  const q: any = { img: lienzo(r.data, r.w, r.h), atlas: '', x: 0, y: 0, w: r.w, h: r.h, ax: r.ax, ay: r.ay, hoja: r.hoja };
  if (r.rel && r.alt) { q.rel = lienzo(r.rel, r.w, r.h); q.alt = lienzo(r.alt, r.w, r.h); }
  return q as Cuadro;
}
/** Los puntos de un cuadro (del lienzo pintado o del atlas), con su relieve si lo trae como lienzo propio. */
const crudos = new WeakMap<Cuadro, CrudoI>();
function crudoDe(q: Cuadro, conRel: boolean): CrudoI | null {
  const ya = crudos.get(q); if (ya) return ya;
  if (!q.img || q.w < 2 || q.h < 2) return null;
  if (!lector) lector = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const c = lector.canvas; if (c.width < q.w || c.height < q.h) { c.width = Math.max(c.width, q.w); c.height = Math.max(c.height, q.h); }
  const leer = (im: CanvasImageSource, x: number, y: number) => { lector!.globalCompositeOperation = 'copy'; lector!.drawImage(im, x, y, q.w, q.h, 0, 0, q.w, q.h); return new Uint8ClampedArray(lector!.getImageData(0, 0, q.w, q.h).data); };
  try {
    const r: CrudoI = { w: q.w, h: q.h, ax: q.ax, ay: q.ay, data: leer(q.img, q.x, q.y), hoja: q.hoja as number[] | undefined };
    if (conRel && q.rel && q.alt && !q.atlas) { r.rel = leer(q.rel, 0, 0); r.alt = leer(q.alt, 0, 0); }
    crudos.set(q, r); return r;
  } catch { return null; }
}
/** (pruebas, t4400) de qué cuadro de verdad salió cada cuadro armado, y de qué juego es cualquier cuadro de la corrida */
const origenC = new WeakMap<object, Cuadro>();
G.__claveCorrida = (q: object): string | null => { const o = origenC.get(q), c = G.__claveDeCuadro?.(o ?? q); if (c) return c + (o ? '≈' : ''); for (const [k, fs] of hechos) if (fs.includes(q as Cuadro)) { const p = k.split('§'); return 'correr@' + p[1] + p[2]; } return o ? '≈' : null; };
/** Arma el cuadro entre A y B (S: 0 A, 1 B). La copia del crudo va al obrero (los de acá se quedan para el que sigue). */
function armar(A: Cuadro, B: Cuadro, S: number, R: number, conRel: boolean, adelante: boolean, fin: (q: Cuadro | null) => void) {
  const a = crudoDe(A, conRel), b = crudoDe(B, conRel); if (!a || !b) { fin(null); return; }
  const t: Trabajo = { id: sigId++, a, b, S, R, fin: (q) => { if (q) origenC.set(q, A); fin(q); } }; medC.pedidos++;
  if (adelante) pendientes.unshift(t); else pendientes.push(t);
  despachar();
}
interface Armado { med?: Cuadro[] | null; medDe?: Cuadro[] | null; a?: Cuadro[] | null; b?: Cuadro[] | null; pidiendo?: string; l24?: Cuadro[]; l48?: Cuadro[] }
const armados = new WeakMap<Cuadro[], Armado>();
/** Pide armar los n cuadros de una vez (la lista sale entera o nada). */
function pedirJuego(n: number, uno: (i: number, fin: (q: Cuadro | null) => void) => void, listo: (fs: Cuadro[] | null) => void) {
  const out: (Cuadro | null)[] = new Array(n).fill(null); let faltan = n, malo = false;
  for (let i = 0; i < n; i++) uno(i, (q) => { if (!q) malo = true; out[i] = q; if (--faltan === 0) listo(malo ? null : (out as Cuadro[])); });
}
/** La corrida armada para esta base (y su medio de verdad, si está): 48, 24 o null (va la base sola). */
function armadoDe(base: Cuadro[], med: Cuadro[] | null, ya = true): Cuadro[] | null {
  const n = base.length; if (n < 2) return null;
  let ar = armados.get(base); if (!ar) { ar = {}; armados.set(base, ar); }
  const conRel = !!(base[0].rel && base[0].alt);
  // (prioridad: lo que se está viendo ahora va delante de lo pedido antes)
  if (med) {
    if (ar.medDe !== med) { ar.medDe = med; ar.a = ar.b = undefined; ar.l48 = undefined; ar.pidiendo = undefined; }
    if (ar.a && ar.b) return (ar.l48 ??= base.flatMap((q, i) => [q, ar!.a![i], med[i], ar!.b![i]]));
    if (ar.pidiendo !== 'ab' && ar.a === undefined) { ar.pidiendo = 'ab'; const m0 = med;
      pedirJuego(n, (i, f) => armar(base[i], m0[i], 0.5, 3, conRel, ya, f), (fs) => { if (ar!.medDe === m0) ar!.a = fs; });
      pedirJuego(n, (i, f) => armar(m0[i], base[(i + 1) % n], 0.5, 3, conRel, ya, f), (fs) => { if (ar!.medDe === m0) ar!.b = fs; }); }
    return null;
  }
  // sin el medio de verdad: primero el medio armado (24), después el cuarto y los tres cuartos (48), todos entre dos cuadros de la base
  if (ar.med === undefined && ar.pidiendo === undefined) { ar.pidiendo = 'm';
    pedirJuego(n, (i, f) => armar(base[i], base[(i + 1) % n], 0.5, 4, conRel, ya, f), (fs) => { ar!.med = fs;
      if (!fs) return; ar!.pidiendo = 'q';
      pedirJuego(n, (i, f) => armar(base[i], base[(i + 1) % n], 0.25, 4, conRel, false, f), (fa) => { if (!ar!.medDe) ar!.a = fa; });
      pedirJuego(n, (i, f) => armar(base[i], base[(i + 1) % n], 0.75, 4, conRel, false, f), (fb) => { if (!ar!.medDe) ar!.b = fb; }); }); }
  if (ar.med && ar.a && ar.b) return (ar.l48 ??= base.flatMap((q, i) => [q, ar!.a![i], ar!.med![i], ar!.b![i]]));
  if (ar.med) return (ar.l24 ??= base.flatMap((q, i) => [q, ar!.med![i]]));
  return null;
}
const pares24 = new WeakMap<Cuadro[], { base: Cuadro[]; l: Cuadro[] }>();
/**
 * Corriendo en el rumbo k del B con equipo o aspecto: la lista más fina que haya (48 de verdad, 48 con lo que falta armado, 24 de
 * verdad o 24 armado), o null (va la base sola o lo de siempre). Lo llama `framesHeroe` (escena.ts) antes que lo de siempre.
 */
export function corridaB(j: Juego, k: number, base: Cuadro[]): Cuadro[] | null {
  if (corridaVieja() || correrCorto()) return null;
  const firma = (j as any).firma as string | undefined, clase = j.heroe.d.clase;
  if (!firma || firma === 'base' || !base.length || !G.__capaB?.recetas?.[clase]?.correr?.medios) return null;
  // (lo horneado del diseño con otra firma: heroe_veraz.ts lo cambia por lo de este equipo, armarlo sería tiempo perdido del obrero)
  if (base[0].atlas && !G.__pintorBMuerto) return null;
  // el medio de verdad: el de siempre (el equipo ya pintado entero) o el del equipo que se está pintando, si va con esta misma carrera
  let med = cuadrosFinos('correr', k + '~');
  if (!(med && med.length === base.length && !med[0].atlas === !base[0].atlas)) med = null;
  // (tanda 3, el equipo sin parpadeo: la carrera del equipo anterior, mientras se pinta el nuevo, no se empareja con los medios del nuevo;
  //  se arma solo con la suya. `__equipoParpadeoViejo` lo de antes)
  const ajenaB = !viejo3('__equipoParpadeoViejo') && progresoPintura < 1 && deFirmaB(base[0]) !== firma;
  if (ajenaB) med = null;
  if (!med && !ajenaB && claveDeListaB(base) === (k % 2 ? 'correr@' + k : 'correr/' + D8c[k / 2])) { const m = finosB('correr', k + '~'); if (m && m.length === base.length) med = m; }
  if (med) {
    vecinos(j, k);
    const l48 = carrera48(j, k, base, med); if (l48) { G.__corridaFuente = 'real48'; return l48; }
    const ar = armadoDe(base, med); if (ar) { G.__corridaFuente = 'armado48'; return ar; }
    let p = pares24.get(med); if (!p || p.base !== base) { p = { base, l: base.flatMap((q, i) => [q, med![i]]) }; pares24.set(med, p); }
    G.__corridaFuente = 'real24'; return p.l;
  }
  // (solo con la carrera entera de verdad: lo que el pintor va llenando todavía crece cuadro a cuadro)
  const nR = G.__capaB.recetas[clase].correr.n ?? 12; if (base.length !== nR) { G.__corridaFuente = 'parcial'; return null; }
  vecinos(j, k);
  const ar = armadoDe(base, null); if (ar) { G.__corridaFuente = ar.length >= base.length * 4 ? 'armado48' : 'armado24'; return ar; }
  G.__corridaFuente = 'base'; return null;
}
/** Los rumbos de al lado (45°) se arman de antemano, detrás de lo que se ve: al girar la palanca ya están. */
function vecinos(j: Juego, k: number) {
  const firma = (j as any).firma as string;
  for (const kk of [(k + 2) % 16, (k + 14) % 16]) {
    const b = kk % 2 ? finosB('correr', kk) : cuadrosDeFirma(firma, 'correr', D8c[kk / 2]) ?? cuadrosVivos('correr', D8c[kk / 2]);
    if (!b || !b.length || b.length !== base0Len(j)) continue;
    const m = claveDeListaB(b) === (kk % 2 ? 'correr@' + kk : 'correr/' + D8c[kk / 2]) ? finosB('correr', kk + '~') : null;
    if (m && m.length === b.length && carrera48(j, kk, b, m)) continue;
    armadoDe(b, m && m.length === b.length ? m : null, false);
  }
}
const base0Len = (j: Juego) => G.__capaB?.recetas?.[j.heroe.d.clase]?.correr?.n ?? 12;
/**
 * Después de `veraz` (heroe_veraz.ts): si lo que va a salir corriendo es la carrera sola (12) de un rumbo de este equipo (la del rumbo
 * pedido o la de al lado que veraz pone mientras se pinta), también va con sus medios y sus cuartos, de verdad o armados.
 */
export function corridaTrasVeraz(j: Juego, fs: Cuadro[]): Cuadro[] {
  if (corridaVieja() || correrCorto() || fs.length !== base0Len(j)) return fs;
  const c = claveDeListaB(fs); if (!c) return fs;
  const k = c.startsWith('correr@') ? +c.slice(7) : c.startsWith('correr/') ? D8c.indexOf(c.slice(7)) * 2 : -1;
  if (!(k >= 0) || Number.isNaN(k)) return fs;
  const l = corridaB(j, k, fs); if (l) { G.__medios = l.length >= fs.length * 4 ? 4 : true; return l; }
  return fs;
}
/** Hacia dónde quiere correr el héroe (0..15): el pintor del 3D pinta ese rumbo primero. */
export function anotarCorrida(k: number) { if (!corridaVieja()) G.__corridaQuiere = { k: ((k % 16) + 16) % 16, t: performance.now() }; }
if (typeof window !== 'undefined') G.__corridaArmada = () => ({ ...medC, msMedio: medC.armados ? medC.msArmar / medC.armados : 0, pendientes: pendientes.length, quiere: G.__corridaQuiere });

// (pruebas, t3020) La carrera de verdad del rumbo k al lado de la armada solo con la carrera y la armada con el medio de verdad: una lámina.
if (typeof window !== 'undefined') G.__corridaLab = async (k: number, desde = 0, cuantos = 16, esc = 3) => {
  const j = G.__juego(), firma = j.firma, clase = j.heroe.d.clase, fid = fidDe(clase, firma);
  const base = k % 2 ? finosB('correr', k) : cuadrosDeFirma(firma, 'correr', D8c[k / 2]) ?? cuadrosVivos('correr', D8c[k / 2]);
  const med = cuadrosFinos('correr', k + '~') ?? finosB('correr', k + '~'), a = hechos.get(fid + '§' + k + '§a'), b = hechos.get(fid + '§' + k + '§b');
  if (!base || !med || !a || !b) return null;
  const n = base.length, un = (A: Cuadro, B: Cuadro, S: number, R: number) => new Promise<Cuadro>((ok) => armar(A, B, S, R, false, true, (q) => ok(q!)));
  const real = base.flatMap((q, i) => [q, a[i], med[i], b[i]]), soloBase: Cuadro[] = [], conMed: Cuadro[] = [];
  for (let i = 0; i < n; i++) { const B = base[(i + 1) % n]; soloBase.push(base[i], await un(base[i], B, 0.25, 4), await un(base[i], B, 0.5, 4), await un(base[i], B, 0.75, 4)); conMed.push(base[i], await un(base[i], med[i], 0.5, 3), med[i], await un(med[i], B, 0.5, 3)); }
  const filas = [real, conMed, soloBase], W = Math.max(...real.map((q) => q.w)) + 8, H = Math.max(...real.map((q) => q.h)) + 8;
  const cv = document.createElement('canvas'); cv.width = W * cuantos * esc; cv.height = H * 3 * esc; const g = cv.getContext('2d')!; g.imageSmoothingEnabled = false;
  g.fillStyle = '#3a3630'; g.fillRect(0, 0, cv.width, cv.height);
  const AX = Math.max(...real.map((q) => q.ax)) + 4, AY = Math.max(...real.map((q) => q.ay)) + 4;
  filas.forEach((f, r) => { for (let c = 0; c < cuantos; c++) { const q = f[(desde + c) % f.length]; if (!q?.img) continue; g.drawImage(q.img, q.x, q.y, q.w, q.h, (c * W + AX - q.ax) * esc, (r * H + AY - q.ay) * esc, q.w * esc, q.h * esc); } });
  return cv.toDataURL('image/png');
};
