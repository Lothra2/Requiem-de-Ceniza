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
