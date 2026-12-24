// Pinta en vivo (con Web Workers) los cuadros del héroe cuando cambia el equipo, y los guarda en IndexedDB.
import { cuadrosHeroeFinos, hayFinosHorneados, type Cuadro } from './assets';
/*sin huella*/ /* (24 dic 2026: el obrero va en su propio archivo y se baja cuando hace falta. La línea de abajo queda de comentario para que la huella no cambie y nadie se repinte)
import Obrero from './pintor.worker.ts?worker&inline';
*/ import Obrero from './pintor.worker.ts?worker'; /*sin huella*/
import { accionesClase } from '../juego/anim';
import { ordenarTrabajos } from './pintor_orden'; /*sin huella*/
import { motorB, armarSi, cuadroB, RUMBO_B } from './pintor_b'; /*sin huella*/
import { memoriaJusta } from './memoria_tactil'; /*sin huella*/
import { ordenarPuerta, puertaPendiente } from './puerta_rapida'; /*sin huella*/
import { pedirVuelo, vueloActivo, vueloPuede, listaV } from './vuelo_b'; /*sin huella*/

/** Sin datos de la clase: los cuadros de siempre. Cada clase trae los suyos (ver juego/anim.ts). */
const ACCS_BASE: [string, number][] = [['quieto', 4], ['caminar', 8], ['correr', 8], ['atacar', 8], ['lanzar', 8], ['herido', 4], ['morir', 8]];
/** Versión de la caché de cuadros pintados: sube cuando cambian las animaciones de la Forja. */
// Versión del caché de cuadros pintados (IndexedDB): la huella del código que pinta (ver vite.config.ts). Cambia sola
// cuando cambia cómo se pinta el cuerpo o el equipo, y el héroe guardado se vuelve a pintar con lo nuevo.
const VER = 'p' + __PINTOR__;
/**
 * El paso fino: caminar y correr en 16 rumbos (lo normal son 8). El héroe se mueve en cualquier ángulo; con 8 rumbos el
 * cuerpo iba hasta 30° cruzado respecto de sus pies y parecía patinar. Solo se pintan los 8 rumbos intermedios (los otros
 * 8 son los de siempre), después de todo lo demás y con menos obreros, y se guardan junto al resto.
 */
export const FINO_RUMBOS = 16;
const finos = new Map<string, Cuadro[]>();
let firmaFinos = '', claseFina = '';
/** Los cuadros finos de caminar o correr para el rumbo k (0..15, de a 22.5°, 0 = 'se'), si ya están pintados para el héroe que se ve. */
export const cuadrosFinos = (acc: string, k: number | string): Cuadro[] | null => {
  // con el equipo de salida el paso fino viene horneado en los archivos del juego: está desde el primer paso
  if (firmaActual === 'base' && !vivos && claseFina) { const h = cuadrosHeroeFinos(claseFina, acc, k); if (h) return h; }
  // (B, 4 dic) mientras se pinta el equipo nuevo, con esa acción ya entera del equipo nuevo sus medios cuadros también valen (el del rumbo /*sin huella*/
  // hacia donde mira se pinta temprano, con su carrera de 48); `__finosTarde` lo de antes, recién al terminar todo /*sin huella*/
  if (!(globalThis as any).__finosTarde && firmaFinos !== firmaVivos && firmaFinos === firmaActual && accListas.has(acc)) return finos.get(acc + '@' + k) ?? null; /*sin huella*/
  // (B, 14 dic, la corrida con equipo recién puesto: el rumbo fino impar de la carrera vale apenas está pintado, como los ocho de siempre; /*sin huella*/
  // los medios '~' no: se emparejan con su base en render/carrera_fina.ts, que mira que sean del mismo equipo. `__corridaVieja` lo de antes) /*sin huella*/
  if (corridaNueva() && acc === 'correr' && typeof k === 'number' && k % 2 === 1 && firmaFinos === firmaActual && firmaActual !== 'base' && nuevosVivos) { const f = finos.get(acc + '@' + k); if (f && f.length) return f; } /*sin huella*/
  return firmaFinos === firmaVivos ? finos.get(acc + '@' + k) ?? null : null;
};
const DIRS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const corridaNueva = () => (globalThis as any).__modoAnim === 'b' && !(globalThis as any).__corridaVieja; /*sin huella*/
/** (B, la corrida) los finos del equipo que se está pintando aunque su acción no esté entera (render/carrera_fina.ts mira con qué base van) */ /*sin huella*/
export const finosB = (acc: string, k: number | string): Cuadro[] | null => (firmaFinos === firmaActual && firmaActual !== 'base' ? finos.get(acc + '@' + k) ?? null : null); /*sin huella*/
/** (B) de qué firma es cada cuadro pintado por el 3D y qué juego es cada lista (`correr/se`, `correr@3`...), para no emparejar equipos ni rumbos */ /*sin huella*/
const firmaCuadroB = new WeakMap<object, string>(), claveListaB = new WeakMap<object, string>(); /*sin huella*/
export const deFirmaB = (q: object | undefined | null) => (q ? firmaCuadroB.get(q) : undefined); /*sin huella*/
(globalThis as any).__claveDeCuadro = (q: object) => { for (const M of [nuevosVivos, vivos, finos]) if (M) for (const [k, fs] of M) if (fs.includes(q as Cuadro)) return k; return null; }; /*sin huella*/ // (pruebas: t4400)
export const claveDeListaB = (fs: object | undefined | null) => (fs ? claveListaB.get(fs) : undefined); /*sin huella*/
let vivos: Map<string, Cuadro[]> | null = null;
/** Lo nuevo que ya está listo: cada animación se cambia cuando está pintada en las 8 direcciones (antes se mezclaban). */
let nuevosVivos: Map<string, Cuadro[]> | null = null;
const accListas = new Set<string>();
let firmaActual = 'base';
let trabajo = 0;
/** (al vuelo, motor/vuelo_b.ts) lo pintado del equipo es una lista que se pinta sola cuando alguien la mira */ /*sin huella*/
class MapaVuelo extends Map<string, Cuadro[]> { get(k: string) { const [a, d] = k.split('/'); return vueloActivo() ? listaV(a, d) ?? undefined : undefined; } has(k: string) { return !!this.get(k); } } /*sin huella*/
const mapaVuelo = new MapaVuelo(); /*sin huella*/
let obreros: Worker[] = [];
export let progresoPintura = 1;
/** Momento del último cambio visible (para el destello sobre el héroe). */
export let cambioVisible = -10;

/** Los cuadros pintados solo si son de esta firma (para no mostrar el héroe anterior mientras se pinta el nuevo). */
export const cuadrosDeFirma = (firma: string, acc: string, dir: string) => (firma === firmaVivos ? cuadrosVivos(acc, dir) : nuevosVivos && firma === firmaActual ? nuevosVivos.get(acc + '/' + dir) ?? null : null);
let firmaVivos = '';
export const firmaVivosAhora = () => firmaVivos; /*sin huella*/
/** (tanda 3, el equipo sin parpadeo, render/equipo_estable.ts) lo del equipo anterior entero y la firma que se pinta */ /*sin huella*/
export const viejosVivos = (acc: string, dir: string) => (firmaVivos !== firmaActual && vivos ? vivos.get(acc + '/' + dir) ?? null : null); /*sin huella*/
export const firmaActualAhora = () => firmaActual; /*sin huella*/
export const vivosLista = (acc: string, dir: string) => (vivos ? vivos.get(acc + '/' + dir) ?? null : null); /*sin huella*/
export const pintandoAhora = () => progresoPintura < 1; /*sin huella*/
/** (B) lo que va pintado de cada rumbo, aunque falten cuadros: render/heroe_veraz.ts lo muestra antes que otro rumbo */ /*sin huella*/
const parcialesB = new Map<string, Cuadro[]>(); /*sin huella*/
export const parcialB = (firma: string, acc: string, dir: string) => (firma === firmaActual ? parcialesB.get(acc + '/' + dir) ?? null : null); /*sin huella*/
export const cuadrosVivos = (acc: string, dir: string) => (accListas.has(acc) ? nuevosVivos?.get(acc + '/' + dir) : null) ?? vivos?.get(acc + '/' + dir) ?? (vivos ? null : nuevosVivos?.get(acc + '/' + dir)) ?? null;

const lienzoDe = (data: any, w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), w, h), 0, 0); return c; };
function aCuadro(f: any): Cuadro {
  if (f && f.img) return f; /*sin huella*/ // (teléfono: lo leído en trozos ya viene hecho lienzo, ver `expandir`)
  // (con la luz por GPU cada cuadro pintado trae también su relieve y su alto)
  return { img: lienzoDe(f.data, f.w, f.h), atlas: '', x: 0, y: 0, w: f.w, h: f.h, ax: f.ax, ay: f.ay, hoja: f.hoja, rel: f.rel ? lienzoDe(f.rel, f.w, f.h) : undefined, alt: f.alt ? lienzoDe(f.alt, f.w, f.h) : undefined };
}

// ---------------- IndexedDB (si no hay, se pinta igual)
// (con tiempo límite: dentro de un iframe en Safari de iPad la base puede no contestar nunca, ni éxito ni error, y el
// pintor se quedaba esperando para siempre: el equipo nuevo jamás se veía en el héroe)
let dbMuerta = false;
function db(): Promise<IDBDatabase | null> {
  if (dbMuerta) return Promise.resolve(null);
  return new Promise((ok) => {
    const t = setTimeout(() => { dbMuerta = true; ok(null); }, 1200);
    const fin = (v: IDBDatabase | null) => { clearTimeout(t); if (!v) dbMuerta = true; ok(v); };
    try { const r = indexedDB.open('marca_ceniza', 1); r.onupgradeneeded = () => r.result.createObjectStore('sprites'); r.onsuccess = () => fin(r.result); r.onerror = () => fin(null); r.onblocked = () => fin(null); } catch { fin(null); }
  });
}
async function leer(k: string): Promise<any | null> {
  const d = await db(); if (!d) return null;
  return new Promise((ok) => { const tt = setTimeout(() => ok(null), 1500); const fin = (v: any) => { clearTimeout(tt); ok(v); }; try { const t = d.transaction('sprites').objectStore('sprites').get(k); t.onsuccess = () => fin(t.result ?? null); t.onerror = () => fin(null); } catch { fin(null); } });
}
async function escribir(k: string, v: any) {
  const d = await db(); if (!d) return;
  try {
    const st = d.transaction('sprites', 'readwrite').objectStore('sprites');
    st.put(v, k);
    // guardar solo los últimos 6
    const ks = st.getAllKeys(); ks.onsuccess = () => { const ret = k.startsWith('R|'), all = (ks.result as string[]).filter((x) => x.startsWith('R|') === ret && !x.includes('§')); if (all.length > 3) for (const x of all.slice(0, all.length - 3)) if (x !== k) { st.delete(x); st.delete(IDBKeyRange.bound(x + '§', x + '§\uffff')); } }; /*sin huella*/ // (los trozos del teléfono van con su clave)
  } catch { /* sin espacio */ }
}

/** (teléfono, 5 dic 2026, motor/memoria_tactil.ts) En el B el héroe pintado son unos 2.000 cuadros con su relieve (unos 140 MB): guardarlo de una */ /*sin huella*/
// pedía tenerlo todo copiado en la pila mientras se pintaba y clonarlo entero cada 12 juegos. En el teléfono cada juego se guarda en su /*sin huella*/
// propio registro (`clave§acc/dir`) apenas se pinta, y la clave lleva solo la lista; al leer se arma de a un juego. En el PC como siempre. /*sin huella*/
const enTrozos = () => memoriaJusta() && (globalThis as any).__modoAnim === 'b'; /*sin huella*/
async function escribirTrozo(k: string, sub: string, v: any) { const d = await db(); if (!d) return; try { d.transaction('sprites', 'readwrite').objectStore('sprites').put(v, k + '§' + sub); } catch { /* sin espacio */ } } /*sin huella*/
/** Lo leído: si viene en trozos, cada juego leído y hecho lienzo de a uno (lo crudo se suelta enseguida). */ /*sin huella*/
async function expandir(k: string, c: any): Promise<any> { if (!c || !Array.isArray(c.__trozos)) return c; const d = await db(); if (!d) return null; /*sin huella*/
  const quiero = new Set<string>(c.__trozos), o: Record<string, any[]> = {}; /*sin huella*/
  const ok = await new Promise<boolean>((fin) => { const tt = setTimeout(() => fin(false), 20000); /*sin huella*/
    try { const r = d.transaction('sprites').objectStore('sprites').openCursor(IDBKeyRange.bound(k + '§', k + '§\uffff')); /*sin huella*/
      r.onsuccess = () => { const cu = r.result; if (!cu) { clearTimeout(tt); fin(true); return; } const sub = String(cu.key).slice(k.length + 1); /*sin huella*/
        if (quiero.has(sub) && Array.isArray(cu.value)) try { o[sub] = cu.value.map(aCuadro); } catch { /* nada */ } cu.continue(); }; /*sin huella*/
      r.onerror = () => { clearTimeout(tt); fin(false); }; } catch { clearTimeout(tt); fin(false); } }); /*sin huella*/
  return ok && [...quiero].every((q) => o[q]) ? o : null; } /*sin huella*/
const recordar = (clase: string, clave: string) => { try { localStorage.setItem('pintor.ultima|' + clase, clave); } catch { /* sin almacenamiento */ } };
const ultima = (clase: string) => { try { return localStorage.getItem('pintor.ultima|' + clase); } catch { return null; } };

/** Pide los cuadros para este cuerpo y equipo. firma 'base' = usar lo horneado. */
export async function pintarHeroe(clase: string, cuerpo: any, equipo: any, firma: string, dirPref = 's') {
  // (el equipo de salida es 'base' para todas las clases: ahí manda la clase, que el paso fino sí es distinto)
  if (firma === firmaActual && (firma !== 'base' || claseFina === clase)) return;
  firmaActual = firma; claseFina = clase;
  const yo = ++trabajo;
  // (4 dic) lo que iba pintado del equipo anterior no es de esta firma: cuadrosDeFirma lo daba como del nuevo mientras arrancaba /*sin huella*/
  if (!(globalThis as any).__nuevosViejos) { nuevosVivos = null; accListas.clear(); parcialesB.clear(); } /*sin huella*/
  for (const o of obreros) o.terminate();
  ((globalThis as any).__fasesB ??= []).push(['inicio', Math.round(performance.now())]); /*sin huella*/
  obreros = [];
  finos.clear(); firmaFinos = '';
  // (23 dic 2026, el héroe al vuelo: cada cuadro se pinta en el momento, con el equipo que sea; `__sinVuelo` sigue con el pintor de abajo) /*sin huella*/
  if (vueloPuede()) { /*sin huella*/
    if (firma === 'base') { vivos = null; firmaVivos = 'base'; } progresoPintura = 0.02; /*sin huella*/
    const va = await pedirVuelo(clase, cuerpo, equipo, firma); if (yo !== trabajo) return; progresoPintura = 1; /*sin huella*/
    if (va) { vivos = mapaVuelo; firmaVivos = firma; nuevosVivos = null; accListas.clear(); parcialesB.clear(); cambioVisible = performance.now() / 1000; /*sin huella*/
      (globalThis as any).__pintarOtraVez = () => { vivos = null; firmaVivos = ''; firmaActual = '?'; void pintarHeroe(clase, cuerpo, equipo, firma, dirPref); }; return; } /*sin huella*/
  } /*sin huella*/
  // (con el equipo de salida se usa lo horneado, pero el paso fino se pinta igual: un héroe nuevo tampoco patina)
  if (firma === 'base') { vivos = null; firmaVivos = 'base'; nuevosVivos = null; accListas.clear(); progresoPintura = 1; cambioVisible = performance.now() / 1000; }
  const ACCS = accionesClase(clase).length ? accionesClase(clase) : ACCS_BASE;
  const clave = VER + '|' + clase + '|' + firma;
  const cache = await expandir(clave, await leer(clave)); /*sin huella*/
  ((globalThis as any).__fasesB ??= []).push(['leido', Math.round(performance.now())]); /*sin huella*/
  if (yo !== trabajo) return;
  const aMapa = (c: Record<string, any[]>) => { const m = new Map<string, Cuadro[]>(); for (const [k, fs] of Object.entries(c)) if (!k.includes('@')) m.set(k, fs.map(aCuadro)); return m; };
  const base12 = Object.fromEntries(ACCS) as Record<string, number>;
  const ponerFinos = (c: Record<string, any[]>) => { let n = 0; for (const [k, fs] of Object.entries(c)) if (k.includes('@')) { finos.set(k, fs.map(aCuadro)); n++; } if (n) firmaFinos = firma; return n; };
  /** Pinta el paso fino (o lo que falte de él) y lo agrega a lo guardado. */
  const afinar = async (crudos: Record<string, any[]>) => {
    const tr: { acc: string; k: number; medio?: boolean }[] = [];
    for (const acc of ['correr', 'caminar']) if (base12[acc]) for (let k = 1; k < FINO_RUMBOS; k += 2) if (!crudos[acc + '@' + k]) tr.push({ acc, k });
    // los medios cuadros: entre cada dos cuadros del paso va uno más, en los 16 rumbos. Con 12 por ciclo el cuerpo avanzaba
    // a saltos de 6 píxeles y se veía de autómata; con 24 el paso corre seguido. Van al final: son lo último en pintarse.
    for (const acc of ['correr', 'caminar']) if (base12[acc]) for (let k = 0; k < FINO_RUMBOS; k++) if (!crudos[acc + '@' + k + '~']) tr.push({ acc, k, medio: true });
    if (!tr.length) return;
    firmaFinos = firma;
    let sig2 = 0, hechos2 = 0;
    await new Promise<void>((fin) => {
      // (con 2 obreros el paso fino tardaba lo mismo que todo el resto: el héroe caminaba en 8 rumbos casi un minuto más)
      for (let i = 0; i < Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)); i++) {
        let w: Worker; try { w = new Obrero(); w.postMessage({ tipo: 'modoAnim', modo: (globalThis as any).__modoAnim ?? 'actual' }); } catch { fin(); return; }
        obreros.push(w);
        const dar = () => { if (sig2 < tr.length) { const t = tr[sig2++]; w.postMessage({ id: yo, cuerpo, equipo, acc: t.acc, dir: 'r' + (t.k * 360) / FINO_RUMBOS, cuadros: base12[t.acc], base: base12[t.acc], desfase: t.medio ? 0.5 : 0, calidad: 1, clave: t.acc + '@' + t.k + (t.medio ? '~' : '') }); } else w.terminate(); };
        w.onmessage = (ev) => { const m = ev.data; if (m.id !== yo) return; if (!m.error) { finos.set(m.clave, m.out.map(aCuadro)); crudos[m.clave] = m.out; (window as any).__finos = finos.size; }
          // se guarda de a poco: en el teléfono el paso fino tarda minutos y, si se cerraba el juego antes del final, se
          // perdía entero y la próxima vez arrancaba de cero (el héroe se quedaba en 8 rumbos para siempre)
          if (!m.error && yo === trabajo && hechos2 % 4 === 3) escribir(clave, crudos);
          if (++hechos2 >= tr.length) fin(); dar(); };
        w.onerror = () => { if (++hechos2 >= tr.length) fin(); dar(); };
        dar();
      }
    });
    if (yo !== trabajo) return;
    escribir(clave, crudos);
  };
  // (prueba de movimiento, modo B: el héroe es el modelo horneado; nada se pinta en vivo con el motor, ni los rumbos finos)
  if (firma === 'base') { if (hayFinosHorneados(clase) || (globalThis as { __modoAnim?: string }).__modoAnim === 'b') return; if (cache) ponerFinos(cache); void afinar(cache ?? {}); return; }
  // (23 dic 2026, video de Rick en el iPhone: "va como de lado") lo guardado puede estar a medias: se va guardando mientras se pinta y si el /*sin huella*/
  // juego se cerraba antes de terminar (unos minutos en el teléfono) la vez siguiente se tomaba por completo y lo que faltaba no se pintaba /*sin huella*/
  // nunca más: sin la carrera de un rumbo se veía la del rumbo de al lado. Ahora se retoma donde quedó. `__cacheParcialVieja` lo de antes /*sin huella*/
  if (cache && (globalThis as any).__modoAnim === 'b' && !(globalThis as any).__cacheParcialVieja) { const falta = faltanB(clase, cache); (globalThis as any).__retomaB = falta; /*sin huella*/
    if (falta > 0) { if (!vivos && !puertaDe(cache)) { const ult = ultima(clase); const c2 = ult && ult !== clave && ult.startsWith(VER + '|') ? await expandir(ult, await leer(ult)) : null; if (yo !== trabajo) return; if (c2) { vivos = aMapa(c2); firmaVivos = ult!.slice((VER + '|' + clase + '|').length); } } /*sin huella*/
      previoB = cache; await pintarConB(yo, clase, cuerpo, equipo, firma, clave, dirPref); return; } } /*sin huella*/
  if (cache) { vivos = aMapa(cache); firmaVivos = firma; nuevosVivos = null; accListas.clear(); progresoPintura = 1; cambioVisible = performance.now() / 1000; recordar(clase, clave); ponerFinos(cache); void afinar(cache); return; }
  // sin nada pintado todavía (partida recién abierta): mostrar el último héroe completo de esta clase en vez del horneado
  if (!vivos) { const ult = ultima(clase); const c2 = ult && ult.startsWith(VER + '|') ? await expandir(ult, await leer(ult)) : null; if (yo !== trabajo) return; if (c2) { vivos = aMapa(c2); firmaVivos = ult!.slice((VER + '|' + clase + '|').length); } } /*sin huella*/
  // si el equipo cambia varias veces seguidas, esperar a que se quede quieto antes de pintar
  if ((globalThis as any).__modoAnim === 'b' && !(globalThis as any).__esperaBLarga) await new Promise((r) => setTimeout(r, 150)); else /*sin huella*/
  await new Promise((r) => setTimeout(r, 350));
  ((globalThis as any).__fasesB ??= []).push(['espera', Math.round(performance.now())]); /*sin huella*/
  if (yo !== trabajo) return;
  // (prueba de movimiento, modo B: el modelo 3D con su equipo y su aspecto, motor/pintor_b.ts)
  if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b') { await pintarConB(yo, clase, cuerpo, equipo, firma, clave, dirPref); return; }
  // prioridad: quieto y caminar hacia donde mira, después quieto, caminar y correr en todas, al final el resto
  const trabajos: { acc: string; dir: string; n: number }[] = [];
  const N_ = Object.fromEntries(ACCS) as Record<string, number>;
  const poner = (acc: string, dir: string) => { if (!trabajos.some((t) => t.acc === acc && t.dir === dir)) trabajos.push({ acc, dir, n: N_[acc] }); };
  poner('quieto', dirPref); poner('caminar', dirPref); poner('correr', dirPref); poner('atacar', dirPref);
  for (const acc of ['quieto', 'caminar', 'correr']) for (const dir of DIRS) poner(acc, dir);
  for (const [acc] of ACCS) for (const dir of DIRS) poner(acc, dir);
  ordenarTrabajos(trabajos, dirPref, firma); /*sin huella*/
  const nuevos = new Map<string, Cuadro[]>();
  nuevosVivos = nuevos; accListas.clear();
  const faltan: Record<string, number> = {}; for (const t of trabajos) faltan[t.acc] = (faltan[t.acc] ?? 0) + 1;
  const crudos: Record<string, any[]> = {};
  let hechos = 0, sig = 0;
  progresoPintura = 0;
  const N = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
  await new Promise<void>((fin) => {
    for (let i = 0; i < N; i++) {
      let w: Worker;
      try { w = new Obrero(); w.postMessage({ tipo: 'modoAnim', modo: (globalThis as any).__modoAnim ?? 'actual' }); } catch { fin(); return; }
      obreros.push(w);
      const dar = () => { if (sig < trabajos.length) { const t = trabajos[sig++]; w.postMessage({ id: yo, cuerpo, equipo, acc: t.acc, dir: t.dir, cuadros: t.n, calidad: 1 }); } else { w.terminate(); } };
      w.onmessage = (ev) => {
        const m = ev.data;
        if (m.id !== yo) return;
        if (!m.error) { nuevos.set(m.acc + '/' + m.dir, m.out.map(aCuadro)); crudos[m.acc + '/' + m.dir] = m.out; }
        if (--faltan[m.acc] <= 0) { accListas.add(m.acc); if (m.acc === 'quieto') cambioVisible = performance.now() / 1000; }
        hechos++; progresoPintura = hechos / trabajos.length;
        if (hechos >= trabajos.length) fin();
        dar();
      };
      w.onerror = () => { hechos++; if (hechos >= trabajos.length) fin(); dar(); };
      dar();
    }
  });
  if (yo !== trabajo) return;
  if (nuevos.size) { vivos = nuevos; firmaVivos = firma; nuevosVivos = null; accListas.clear(); escribir(clave, crudos); recordar(clase, clave); }
  progresoPintura = 1;
  if (nuevos.size) void afinar(crudos);
}

/**
 * Modo B: pinta al héroe con el modelo 3D (la misma receta con que se horneó, pero con su equipo y su aspecto), cuadro por
 * cuadro con respiro, en el orden en que se ve: quieto, caminar y correr hacia donde mira, después en todos los rumbos, el resto,
 * el de cerca del inventario y la vigilia, y al final los rumbos finos. Mientras tanto se ve el diseño horneado.
 */
let ultimoB = 0;
/** Pone primero el trabajo del B que se ve ahora: lo que se ve ahora del héroe (render/heroe_veraz.ts, `vistaHeroe`) antes que el orden fijo; `__ordenBFijo` lo de antes. */ /*sin huella*/
function adelantarB<T extends { acc: string; dir: string; clave: string }>(tr: T[], ti: number) { /*sin huella*/
  const v = (globalThis as any).__vistaHeroeB, D = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']; /*sin huella*/
  if (!v || (globalThis as any).__ordenBFijo) return; /*sin huella*/
  let mejor = ti, pm = 0; /*sin huella*/
  for (let i = ti; i < tr.length; i++) { const t = tr[i]; if (t.clave.includes('@') || !D.includes(t.dir) || (t.acc !== v.acc && t.acc !== 'quieto')) continue; /*sin huella*/
    const a = Math.min((D.indexOf(t.dir) - D.indexOf(v.dir) + 8) % 8, (D.indexOf(v.dir) - D.indexOf(t.dir) + 8) % 8); if (a > 1) continue; /*sin huella*/
    const pr = -1000 + a * 100 + (t.acc === v.acc ? 0 : 1); if (pr < pm) { pm = pr; mejor = i; } } /*sin huella*/
  if (mejor !== ti) { const [x] = tr.splice(mejor, 1); tr.splice(ti, 0, x); } /*sin huella*/
} /*sin huella*/
/** (B, 14 dic, Rick en el iPhone: con equipo recién puesto la corrida "brinca a tirones, como si le faltaran poses") corriendo, el rumbo /*sin huella*/
// hacia donde corre (y sus dos vecinos de 22,5°) va primero entero: su carrera, el medio cuadro y el cuarto y los tres cuartos del paso /*sin huella*/
// (48 por zancada), antes que las demás acciones y rumbos. `__corridaQuiere` lo anota render/carrera_fina.ts; `__corridaVieja` lo de antes. /*sin huella*/
function adelantarCorrida(tr: { acc: string; dir: string; g: number; medio?: boolean; clave: string }[], ti: number, R: Record<string, any>, clase: string, firma: string) { /*sin huella*/
  const G = globalThis as any, q = G.__corridaQuiere as { k: number; t: number } | undefined; /*sin huella*/
  if (!corridaNueva() || !q || performance.now() - q.t > 1500 || !R.correr?.medios || !G.__recetaCarrera) return; /*sin huella*/
  const D = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'], hecho = new Set(tr.slice(0, ti).map((t) => t.clave)); /*sin huella*/
  for (const k of [q.k, (q.k + 1) % 16, (q.k + 15) % 16]) for (const c of [k % 2 ? 'correr@' + k : 'correr/' + D[k / 2], 'correr@' + k + '~', 'carrera@' + k + 'a', 'carrera@' + k + 'b']) { /*sin huella*/
    if (hecho.has(c)) continue; /*sin huella*/
    const car = c.startsWith('carrera@'), kk = car ? +c.slice(8, -1) : 0, parte = c.slice(-1); /*sin huella*/
    if (car && G.__carreraYa?.(clase, firma, kk, parte)) continue; /*sin huella*/
    const i = tr.findIndex((t, ii) => ii >= ti && t.clave === c); /*sin huella*/
    if (i === ti) return; /*sin huella*/
    if (i > ti) { const [x] = tr.splice(i, 1); tr.splice(ti, 0, x); return; } /*sin huella*/
    if (!car) continue; /*sin huella*/
    const rc = G.__recetaCarrera(clase, parte); if (!rc) continue; /*sin huella*/
    Object.defineProperty(R, c, { value: rc, enumerable: false, configurable: true, writable: true }); tr.splice(ti, 0, { acc: c, dir: '@' + kk + parte, g: kk * 22.5, clave: c }); return; /*sin huella*/
  } /*sin huella*/
} /*sin huella*/
/** Lo ya pintado de este equipo que quedó guardado a medias (lo retoma `pintarConB`). */ /*sin huella*/
let previoB: Record<string, any[]> | null = null; /*sin huella*/
/** Los juegos de cuadros que tiene un héroe entero en el B (las mismas claves que arma `pintarConB`). */ /*sin huella*/
function clavesB(clase: string): string[] { const R = (globalThis as any).__capaB?.recetas?.[clase] as Record<string, any> | undefined; if (!R) return []; const l: string[] = []; /*sin huella*/
  for (const acc of Object.keys(R)) if (!acc.startsWith('muneco') && !acc.startsWith('carrera@')) for (const d of DIRS) l.push(acc + '/' + d); /*sin huella*/
  for (const acc of ['correr', 'caminar']) if (R[acc]?.medios) { for (let k = 1; k < FINO_RUMBOS; k += 2) l.push(acc + '@' + k); for (let k = 0; k < FINO_RUMBOS; k++) l.push(acc + '@' + k + '~'); } return l; } /*sin huella*/
const faltanB = (clase: string, c: Record<string, any[]>) => clavesB(clase).filter((k) => !c[k]?.length).length; /*sin huella*/
/** ¿Lo guardado tiene lo que más se ve (el reposo y el andar en los ocho rumbos)? */ /*sin huella*/
const puertaDe = (c: Record<string, any[]>) => ['quieto', 'caminar'].every((a) => DIRS.every((d) => c[a + '/' + d]?.length)); /*sin huella*/
async function pintarConB(yo: number, clase: string, cuerpo: any, equipo: any, firma: string, clave: string, dirPref: string) {
  const R = (globalThis as any).__capaB?.recetas?.[clase] as Record<string, any> | undefined; if (!R) return;
  let w: any; try { w = await motorB(); } catch { if (yo === trabajo) progresoPintura = 1; return; } /*sin huella*/ // (sin el 3D se queda lo horneado, sin «Forjando» para siempre)
  if (yo !== trabajo) return;
  ((globalThis as any).__fasesB ??= []).push(['motor', Math.round(performance.now())]); /*sin huella*/
  armarSi(w, firma, clase, cuerpo, equipo);
  ((globalThis as any).__fasesB ??= []).push(['armado', Math.round(performance.now())]); /*sin huella*/
  const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'], tr: { acc: string; dir: string; g: number; medio?: boolean; clave: string }[] = [];
  const poner = (acc: string, dir: string, g?: number, medio = false, k?: string) => { const c = k ?? acc + '/' + dir; if (R[acc] && !tr.some((t) => t.clave === c)) tr.push({ acc, dir, g: g ?? RUMBO_B[dir], medio, clave: c }); };
  for (const acc of ['quieto', 'caminar', 'correr', 'atacar']) poner(acc, dirPref);
  // (la carrera de 48 hacia donde mira, 4 dic: justo después del reposo, el andar y la carrera de ese rumbo van su medio cuadro y el cuarto /*sin huella*/
  // y los tres cuartos del paso, render/carrera_fina.ts; antes salía casi un minuto después de terminar todo. `__carreraTarde` lo de antes) /*sin huella*/
  { const GB = globalThis as any, kp = Math.round((RUMBO_B[dirPref] ?? 0) / 22.5), ia = tr.findIndex((t) => t.clave === 'atacar/' + dirPref), extra: typeof tr = []; /*sin huella*/
    if (!GB.__carreraTarde && R.correr?.medios && GB.__recetaCarrera) { extra.push({ acc: 'correr', dir: '@' + kp + '~', g: kp * 22.5, medio: true, clave: 'correr@' + kp + '~' }); /*sin huella*/
      for (const parte of ['a', 'b']) { const rc = GB.__recetaCarrera(clase, parte), ac = 'carrera@' + kp + parte; if (!rc || GB.__carreraYa?.(clase, firma, kp, parte)) continue; /*sin huella*/
        Object.defineProperty(R, ac, { value: rc, enumerable: false, configurable: true, writable: true }); extra.push({ acc: ac, dir: '@' + kp + parte, g: kp * 22.5, clave: ac }); } /*sin huella*/
      tr.splice(ia < 0 ? tr.length : ia, 0, ...extra); } } /*sin huella*/
  // (el de cerca del inventario va temprano: con el equipo nuevo se abre la bolsa enseguida, y el horneado de salida mentía; __munecoAlFinal lo de antes)
  if (!(globalThis as any).__munecoAlFinal) for (const acc of ['muneco14', 'muneco21']) { poner(acc, dirPref); poner(acc, 'so'); }
  for (const acc of ['quieto', 'caminar', 'correr']) for (const d of D8) poner(acc, d);
  for (const acc of Object.keys(R)) if (!acc.startsWith('muneco')) for (const d of D8) poner(acc, d);
  for (const acc of ['muneco14', 'muneco21']) for (const d of D8) poner(acc, d);
  for (const d of ['so', 's']) poner('muneco26', d);
  for (const acc of ['correr', 'caminar']) if (R[acc]?.medios) { for (let k = 1; k < FINO_RUMBOS; k += 2) poner(acc, '@' + k, k * 22.5, false, acc + '@' + k); for (let k = 0; k < FINO_RUMBOS; k++) poner(acc, '@' + k + '~', k * 22.5, true, acc + '@' + k + '~'); }
  ordenarPuerta(tr, dirPref); /*sin huella*/
  const nuevos = new Map<string, Cuadro[]>(); nuevosVivos = nuevos; accListas.clear(); firmaFinos = firma;
  const faltan: Record<string, number> = {}; for (const t of tr) if (!t.clave.includes('@')) faltan[t.acc] = (faltan[t.acc] ?? 0) + 1;
  const crudos: Record<string, any[]> = {};
  progresoPintura = 0;
  parcialesB.clear(); /*sin huella*/
  if (previoB) { const pv = previoB; previoB = null; /*sin huella*/
    for (const [c, v] of Object.entries(pv)) { if (!Array.isArray(v) || !v.length) continue; const fs = v.map(aCuadro); for (const q of fs) firmaCuadroB.set(q, firma); claveListaB.set(fs, c); crudos[c] = enTrozos() ? null as any : v; /*sin huella*/
      if (c.includes('@')) { finos.set(c, fs); continue; } nuevos.set(c, fs); const a = c.split('/')[0]; if (faltan[a] && --faltan[a] <= 0) accListas.add(a); } /*sin huella*/
    for (let i = tr.length - 1; i >= 0; i--) if (tr[i].clave in crudos) tr.splice(i, 1); } /*sin huella*/
  for (let ti = 0; ti < tr.length; ti++) {
    if (!puertaPendiente(tr, ti)) { /*sin huella*/
    adelantarB(tr, ti); /*sin huella*/
    adelantarCorrida(tr, ti, R, clase, firma); /*sin huella*/
    } /*sin huella*/
    const t = tr[ti], rc = R[t.acc], n = rc.n ?? rc.cuadros.length, fs: Cuadro[] = [], cr: any[] = [];
    for (let i = 0; i < n; i++) {
      if (yo !== trabajo) return;
      // (un cuadro por vez y un respiro: el juego sigue andando mientras se pinta)
      // (el respiro se ajusta: si el cuadro salió rápido, apenas cede el turno; si tardó, deja respirar al juego)
      // (rendimiento, 23 dic 2026: en plena pelea el pintor se queda con menos de la mitad del tiempo; antes pintaba casi sin parar y la pelea iba a tirones. `__pintorSinPelea` lo de antes)
      await new Promise((r) => setTimeout(r, document.hidden ? 0 : !(globalThis as any).__pintorSinPelea && performance.now() - ((globalThis as any).__peleaT ?? -1e9) < 1500 ? Math.max(24, ultimoB * 1.5) : ultimoB > 40 ? 10 : 3)); /*sin huella*/
      if (yo !== trabajo) return;
      (globalThis as any).__pintandoB = performance.now(); /*sin huella*/ // (teléfono: mientras pinta, la página del 3D no se suelta, motor/pintor_b.ts)
      let q0: any = null; try { armarSi(w, firma, clase, cuerpo, equipo); } catch { /* nada */ } if (!(globalThis as any).__pintorBMuerto && memoriaJusta()) try { q0 = cuadroB(w, rc, i, t.dir, t.g, t.medio); } catch (e) { if (/se soltó/.test(String(e))) try { w = await motorB(); armarSi(w, firma, clase, cuerpo, equipo); q0 = cuadroB(w, rc, i, t.dir, t.g, t.medio); } catch { q0 = null; } } /*sin huella*/
      const t0b = performance.now(); let q; if (q0) q = q0; else try { armarSi(w, firma, clase, cuerpo, equipo); q = cuadroB(w, rc, i, t.dir, t.g, t.medio); } catch { q = null; } ultimoB = performance.now() - t0b; /*sin huella*/
      (globalThis as any).__msBLog?.push([t.clave, i, Math.round(ultimoB), Math.round(performance.now())]); /*sin huella*/
      if (!q?.cv && fs.length && !(globalThis as any).__vacioViejo) { fs.push(fs[fs.length - 1]); continue; } /*sin huella*/ // (18 dic: el cuadro que el 3D no pudo pintar repite el anterior, no un vacío que deja al héroe invisible)
      if (!q?.cv) { const c1 = document.createElement('canvas'); if (memoriaJusta()) c1.width = c1.height = 1; fs.push({ img: c1, atlas: '', x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0 } as Cuadro); continue; } /*sin huella*/ // (teléfono: el vacío de 1 x 1, no de 300 x 150)
      fs.push({ img: q.cv, atlas: '', x: 0, y: 0, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja ?? undefined } as Cuadro);
      if (i === 0) parcialesB.set(t.clave, fs); /*sin huella*/
      try { cr.push({ data: q.cv.getContext('2d')!.getImageData(0, 0, q.w, q.h).data.buffer, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja }); } catch { /* sin crudo: no se guarda */ }
      if (q.rel && q.alt) { Object.assign(fs[fs.length - 1], { rel: q.rel, alt: q.alt }); const c0 = cr[cr.length - 1]; if (c0 && c0.w === q.w) try { c0.rel = q.rel.getContext('2d')!.getImageData(0, 0, q.w, q.h).data.buffer; c0.alt = q.alt.getContext('2d')!.getImageData(0, 0, q.w, q.h).data.buffer; } catch { /* nada */ } } /*sin huella*/ // (relieve del B: la luz avanzada)
    }
    for (const q of fs) firmaCuadroB.set(q, firma); claveListaB.set(fs, t.clave); /*sin huella*/
    if (t.acc.startsWith('carrera@')) { (globalThis as any).__ponerCarrera?.(clase, firma, +t.acc.slice(8, -1), t.acc.slice(-1), fs); progresoPintura = (ti + 1) / tr.length; continue; } /*sin huella*/
    if (enTrozos()) { void escribirTrozo(clave, t.clave, cr); crudos[t.clave] = null as any; } else /*sin huella*/
    crudos[t.clave] = cr;
    if (t.clave.includes('@')) { finos.set(t.clave, fs); (window as any).__finos = finos.size; }
    else { nuevos.set(t.clave, fs); if (--faltan[t.acc] <= 0) { accListas.add(t.acc); if (t.acc === 'quieto') cambioVisible = performance.now() / 1000; } }
    progresoPintura = (ti + 1) / tr.length;
    // en cuanto las acciones de siempre están todas, el héroe pasa a lo nuevo (y se guarda de a poco)
    if (ti % 12 === 11) escribir(clave, enTrozos() ? { __trozos: Object.keys(crudos) } : crudos); /*sin huella*/
  }
  if (yo !== trabajo) return;
  vivos = nuevos; firmaVivos = firma; nuevosVivos = null; accListas.clear(); progresoPintura = 1;
  escribir(clave, enTrozos() ? { __trozos: Object.keys(crudos) } : crudos); recordar(clase, clave); /*sin huella*/
}

/**
 * Modo B: unos cuadros sueltos de una acción horneada con receta (el cuerpo caído con su equipo), con el pintor del 3D. Se turna
 * la página con el héroe (cada uno arma lo suyo antes de pintar). `indices` elige cuadros (por omisión todos).
 */
export async function pintarSueltoB(clase: string, cuerpo: any, equipo: any, clave: string, acc: string, dir: string, indices?: number[]): Promise<Cuadro[] | null> {
  const rc = (globalThis as any).__capaB?.recetas?.[clase]?.[acc]; if (!rc) return null;
  let w: any; try { w = await motorB(); } catch { return null; }
  const n = rc.n ?? rc.cuadros.length, l = indices ?? Array.from({ length: n }, (_, i) => i), out: Cuadro[] = [];
  for (const i0 of l) {
    const i = Math.max(0, Math.min(n - 1, i0 < 0 ? n + i0 : i0));
    await new Promise((r) => setTimeout(r, 12));
    let q; try { armarSi(w, 'suelto|' + clave, clase, cuerpo, equipo); q = cuadroB(w, rc, i, dir, RUMBO_B[dir]); } catch { q = null; }
    if (q?.cv) out.push({ img: q.cv, atlas: '', x: 0, y: 0, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja ?? undefined } as Cuadro);
    if (q?.cv && q.rel && q.alt) Object.assign(out[out.length - 1], { rel: q.rel, alt: q.alt }); /*sin huella*/
  }
  return out.length ? out : null;
}

// ------------------------------------------------------------------ el retrato de los menús
/**
 * Modo B de la prueba: el héroe del menú con su equipo de verdad, pintado por el 3D (cuatro cuadros del reposo grande,
 * `muneco26`). Con el equipo del diseño va lo horneado. null mientras se pinta.
 */
const retratosB = new Map<string, Cuadro[] | 'pintando'>();
export function retratoB(clase: string, cuerpo: any, equipo: any, firma: string): Cuadro[] | null {
  const ya = retratosB.get(firma);
  if (ya) return ya === 'pintando' ? null : ya;
  retratosB.set(firma, 'pintando');
  void pintarSueltoB(clase, cuerpo, equipo, firma, 'muneco26', 'so', [0, 2, 4, 6]).then((fs) => { if (fs?.length) retratosB.set(firma, fs); else retratosB.delete(firma); });
  return null;
}
/** Cuánto más grande que el sprite del juego se pinta el retrato. */
export const RETRATO_K = 2.6;
const retratos = new Map<string, Cuadro[] | 'pintando'>();
/**
 * El héroe en grande para los menús (la portada y «Tus héroes»), con el equipo que lleva: cuatro cuadros de su reposo
 * pintados a tamaño de retrato. Devuelve null mientras se pinta (quien llama muestra el sprite chico entretanto).
 */
export function retratoVivo(clase: string, cuerpo: any, equipo: any, firma: string): Cuadro[] | null {
  const clave = 'R|' + VER + '|' + clase + '|' + firma, ya = retratos.get(clave);
  if (ya) return ya === 'pintando' ? null : ya;
  retratos.set(clave, 'pintando');
  void (async () => {
    const cache = await leer(clave);
    if (cache?.length) { retratos.set(clave, cache.map(aCuadro)); return; }
    const n = (accionesClase(clase).find((a) => a[0] === 'quieto') ?? ['quieto', 4])[1], fs = [0, 1, 2, 3].map((i) => (i * n) / 4), out: any[] = new Array(4);
    let hechos = 0;
    await new Promise<void>((fin) => {
      const N = Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 4) - 2));
      for (let w0 = 0; w0 < N; w0++) {
        let w: Worker; try { w = new Obrero(); w.postMessage({ tipo: 'modoAnim', modo: (globalThis as any).__modoAnim ?? 'actual' }); } catch { fin(); return; }
        let sig = w0;
        const dar = () => { if (sig < 4) { w.postMessage({ id: clave, cuerpo, equipo, acc: 'quieto', dir: 'so', retrato: RETRATO_K, fs: [fs[sig]], clave: String(sig), calidad: 1 }); sig += N; } else w.terminate(); };
        w.onmessage = (ev) => { const m = ev.data; if (!m.error && m.out?.[0]) out[+m.clave] = m.out[0]; if (++hechos >= 4) fin(); dar(); };
        w.onerror = () => { if (++hechos >= 4) fin(); dar(); };
        dar();
      }
    });
    const buenos = out.filter(Boolean);
    if (buenos.length) { retratos.set(clave, buenos.map(aCuadro)); (window as any).__retratos = ((window as any).__retratos ?? 0) + 1; escribir(clave, buenos); } else retratos.delete(clave);
  })();
  return null;
}

// ------------------------------------------------------------------ cuadros sueltos (héroe vivo, 29 nov 2026)
/**
 * Pinta una acción del héroe en un rumbo, aparte del pintor de siempre (que no se entera): el gesto del reposo y la muerte
 * con intermedios (render/heroe_vivo.ts). Un obrero propio, que se cierra al terminar. `base`: los cuadros que la acción
 * tiene en el motor (si se piden más, salen los intermedios). Nada se guarda en IndexedDB: se repintan al recargar.
 */
export function pintarSuelto(cuerpo: any, equipo: any, acc: string, dir: string, cuadros: number, base?: number, fs?: number[]): Promise<Cuadro[] | null> {
  return new Promise((ok) => {
    let w: Worker; try { w = new Obrero(); w.postMessage({ tipo: 'modoAnim', modo: (globalThis as any).__modoAnim ?? 'actual' }); } catch { ok(null); return; }
    const fin = (v: Cuadro[] | null) => { try { w.terminate(); } catch { /* nada */ } ok(v); };
    w.onmessage = (ev) => { const m = ev.data; fin(m.error ? null : m.out.map(aCuadro)); };
    w.onerror = () => fin(null);
    // (`fs`: solo esos cuadros del motor, a escala del juego: el último de morir del cuerpo caído, render/cadaver_vivo.ts)
    w.postMessage({ id: -7, cuerpo, equipo, acc, dir, cuadros, base, calidad: 1, gestoSutil: !!(window as any).__gestoSutil, ...(fs ? { muneco: 1, fs } : {}) });
  });
}
