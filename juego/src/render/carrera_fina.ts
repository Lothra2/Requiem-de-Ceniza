// La carrera con el doble de cuadros (rama movimiento, 4 dic 2026). Corriendo, el héroe del B tenía 24 cuadros por ciclo (12 del
// paso y 12 medios) y la animación cambiaba solo 17 a 18 veces por segundo: con el pie clavado el cuerpo saltaba unos 3,5 px de un
// cuadro al otro. Acá se pintan en vivo, con el 3D y la misma receta, dos juegos más por rumbo: a un cuarto y a tres cuartos del
// paso (entre el cuadro y su medio, y entre el medio y el que sigue). Con los cuatro intercalados el ciclo tiene 48 cuadros.
// Va para cualquier héroe del B (el de salida y el que lleva equipo propio), de a un rumbo por vez, primero hacia donde corre y sus
// vecinos, y solo cuando el pintor de siempre terminó (lo que se ve primero sigue igual). Mientras falta un rumbo va la carrera de
// 24. Nada se guarda: se repinta al recargar. `__correrCorto` vuelve a la carrera de 24.
import type { Juego } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { motorB, armarSi, cuadroB } from '../motor/pintor_b';
import { progresoPintura } from '../motor/pintor';
import { cuerpoDe, equipoDibujo } from '../juego/heroe';

const G = globalThis as any;
export const correrCorto = () => !!G.__correrCorto || G.__modoAnim !== 'b';
/** Los juegos que se pintan: 'a' a un cuarto del paso, 'b' a tres cuartos. */
const PARTES = ['a', 'b'] as const;
const hechos = new Map<string, Cuadro[]>(); // firma§k§parte (la firma lleva '|')
const cola: string[] = [];
const fallos: Record<string, number> = {};
let firmaCola = '', ocupado = false;
const recetas = new Map<string, Record<string, any>>();
/** Las medidas del pintado (para el informe): ms por cuadro. */
const ms: number[] = [];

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

async function pintar(j: Juego, clave: string) {
  const [firma, ks, parte] = clave.split('§'), k = +ks, d = j.heroe.d, clase = d.clase, rc = recetaDe(clase, parte); if (!rc) return;
  const w = await motorB(); const fs: Cuadro[] = [];
  for (let i = 0; i < rc.n; i++) {
    await new Promise((r) => setTimeout(r, document.hidden ? 0 : 6));
    if ((j as any).firma !== firma || G.__correrCorto) return;
    const t0 = performance.now();
    armarSi(w, firma, clase, cuerpoDe(d), equipoDibujo(d));
    const q = cuadroB(w, rc, i, '@' + k + parte, k * 22.5, false);
    ms.push(performance.now() - t0);
    if (!q?.cv) throw new Error('sin cuadro');
    fs.push({ img: q.cv, atlas: '', x: 0, y: 0, w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja ?? undefined, ...(q.rel && q.alt ? { rel: q.rel, alt: q.alt } : {}) } as Cuadro);
  }
  hechos.set(clave, fs);
}
function bombear(j: Juego) {
  if (ocupado || !cola.length) return;
  // (después de lo de siempre: el pintor del héroe y las poses de los poderes primero)
  if (progresoPintura < 1 || G.__posesB?.().ocupado) { setTimeout(() => bombear(j), 500); return; }
  const k = cola.shift()!; if (hechos.has(k) || !k.startsWith((j as any).firma + '§')) { bombear(j); return; }
  ocupado = true;
  void pintar(j, k).catch(() => { if ((fallos[k] = (fallos[k] ?? 0) + 1) < 3) cola.push(k); }).finally(() => { ocupado = false; setTimeout(() => bombear(j), 20); });
}
/** Pide los juegos del rumbo k (0..15) delante de la cola: ese primero, después sus vecinos y el resto de a anillos. */
function pedir(j: Juego, firma: string, k: number) {
  if (firmaCola !== firma) {
    firmaCola = firma; cola.length = 0;
    for (const c of [...hechos.keys()]) if (!c.startsWith(firma + '§')) hechos.delete(c);
    for (let s = 0; s < 16; s++) { const kk = (k + (s % 2 ? (s + 1) >> 1 : -(s >> 1)) + 16) % 16; for (const p of PARTES) cola.push(firma + '§' + kk + '§' + p); }
  }
  for (const p of [...PARTES].reverse()) { const c = firma + '§' + k + '§' + p; if (hechos.has(c)) continue; const i = cola.indexOf(c); if (i > 0) cola.splice(i, 1); if (i !== 0) cola.unshift(c); }
  bombear(j);
}

const listas = new WeakMap<Cuadro[], { base: Cuadro[]; a: Cuadro[]; b: Cuadro[]; lista: Cuadro[] }>();
/** Corriendo en el rumbo k: la lista de 48 (el cuadro, el cuarto, el medio y los tres cuartos) si ya está pintada; si no, null. */
export function carrera48(j: Juego, k: number, base: Cuadro[], med: Cuadro[]): Cuadro[] | null {
  if (correrCorto()) return null;
  const firma = (j as any).firma as string | undefined; if (!firma || !G.__capaB?.recetas?.[j.heroe.d.clase]?.correr?.medios) return null;
  const a = hechos.get(firma + '§' + k + '§a'), b = hechos.get(firma + '§' + k + '§b');
  if (!a || !b) { pedir(j, firma, k); return null; }
  if (a.length !== base.length || b.length !== base.length) return null;
  let it = listas.get(med);
  if (!it || it.base !== base || it.a !== a || it.b !== b) { const lista: Cuadro[] = []; for (let i = 0; i < base.length; i++) lista.push(base[i], a[i], med[i], b[i]); it = { base, a, b, lista }; listas.set(med, it); }
  return it.lista;
}
// (pruebas) cuántos rumbos hay pintados, la cola y lo que tarda cada cuadro
if (typeof window !== 'undefined') (window as any).__carreraFina = () => ({ hechos: hechos.size, claves: [...hechos.keys()].map((c) => c.split('§').slice(1).join('§')), cola: cola.length, ocupado, cuadros: ms.length, msMedio: ms.length ? ms.reduce((x, y) => x + y, 0) / ms.length : 0, msTotal: ms.reduce((x, y) => x + y, 0) });
