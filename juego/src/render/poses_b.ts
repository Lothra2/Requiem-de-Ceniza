// El peso de los poderes en el modo B (4 dic 2026): las poses nuevas de atacar y lanzar de los héroes (cargar con el peso atrás, soltar
// hacia el blanco en el cuadro del golpe, rematar y volver) viven en mov/b/poses_poder.json y van encima de las recetas del empaque
// (motor/assets.ts). El héroe con equipo propio ya se pinta en vivo con ellas; el de salida usa lo horneado, así que acá se repintan
// en segundo plano solo esas dos acciones, de a un rumbo por vez, empezando por hacia donde mira. Mientras falta un rumbo va lo
// horneado de siempre. `__posesViejas` lo de antes.
import type { Juego } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { pintarSueltoB } from '../motor/pintor';
import { cuerpoDe, equipoDibujo } from '../juego/heroe';

const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const hechos = new Map<string, Cuadro[]>();
const cola: string[] = [];
let ocupado = false, claseCola = '';
const fallos: Record<string, number> = {}; // (lo que el 3D no pudo pintar se vuelve a pedir, hasta tres veces)

function bombear(j: Juego) {
  if (ocupado || !cola.length) return;
  const k = cola.shift()!, [clase, acc, dir] = k.split('|'); if (hechos.has(k)) { bombear(j); return; }
  ocupado = true; const d = j.heroe.d;
  void pintarSueltoB(clase, cuerpoDe(d), equipoDibujo(d), 'poder|' + clase, acc, dir).then((fs) => { if (fs && fs.length) hechos.set(k, fs); else if ((fallos[k] = (fallos[k] ?? 0) + 1) < 3) cola.push(k); }).catch(() => { /* queda lo horneado */ }).finally(() => { ocupado = false; setTimeout(() => bombear(j), 30); });
}

/** Los cuadros nuevos de atacar o lanzar del héroe de salida en el B, o null (va lo horneado). */
export function posePoder(j: Juego, acc: string, dir: string): Cuadro[] | null {
  const G = globalThis as any;
  if (G.__posesViejas || G.__modoAnim !== 'b' || (acc !== 'atacar' && acc !== 'lanzar')) return null;
  const clase = j.heroe.d.clase, poses = G.__capaB?.poses?.[clase]; if (!poses?.[acc]) return null;
  if ((j as any).firma !== 'base') return null; // (con equipo propio lo pinta pintarConB con las mismas recetas)
  const k = clase + '|' + acc + '|' + dir, v = hechos.get(k); if (v) return v;
  if (claseCola !== clase) { claseCola = clase; cola.length = 0;
    // primero hacia donde mira, después los vecinos y el resto; lanzar y atacar intercalados
    const i0 = Math.max(0, D8.indexOf(dir)); for (let s = 0; s < 8; s++) { const dd = D8[(i0 + (s % 2 ? (s + 1) >> 1 : -(s >> 1)) + 8) % 8]; for (const a of ['lanzar', 'atacar']) if (poses[a]) cola.push(clase + '|' + a + '|' + dd); } }
  if (!cola.includes(k)) cola.unshift(k); else { cola.splice(cola.indexOf(k), 1); cola.unshift(k); }
  bombear(j);
  return null;
}
/** (pruebas) cuántos rumbos hay pintados y cuántos faltan. */
if (typeof window !== 'undefined') (window as any).__posesB = () => ({ hechos: [...hechos.keys()], cola: cola.length, ocupado });
if (typeof window !== 'undefined') (window as any).__posesCuadros = (k: string) => hechos.get(k);
