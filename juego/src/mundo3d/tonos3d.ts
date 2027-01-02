// La ropa de cada uno, hecha al vuelo: el mismo cuerpo con otros colores, prenda por prenda. Un tinte encima de todo deja a la persona de un solo color entero, «como fichas de parchís»; acá la piel, el pelo y la escarcha se quedan como están, y cambia nada más lo tejido: lo de arriba, lo de abajo y lo de la cabeza, cada cosa de su lana.
// Sale de la malla que ya está en la memoria (una tabla de colores por variante, 20 KB) y se suelta con el cuerpo. Las formas, los huesos y los movimientos se comparten, como en `deCapa` (cuerpo.ts).
//   `tono3d` en un monstruo (siluetas3d.ts): cuál de las `ROPAS` lleva.   `DE_LEJOS`: a quién, desde la cámara del juego, se le juntan los colores en dos o tres manchas y se le aclara la cara; de cerca, en la charla, no le cambia nada.   `__mismoTono4`, antes de cargar: sin nada de esto.
import * as T from 'three';
import type { Modelo } from './cuerpo';

type C3 = [number, number, number];
/** Lanas de Hrimgard: nueces, liquen, corteza, azul de pastel, la oveja parda y la blanca. Ninguna es roja. [arriba, abajo, cabeza] */
const ROPAS: [C3, C3, C3][] = [[[0.60, 0.44, 0.25], [0.27, 0.31, 0.22], [0.70, 0.64, 0.52]], [[0.30, 0.40, 0.56], [0.42, 0.32, 0.24], [0.62, 0.62, 0.62]], [[0.68, 0.62, 0.52], [0.23, 0.26, 0.35], [0.50, 0.35, 0.24]], [[0.40, 0.31, 0.35], [0.50, 0.47, 0.42], [0.62, 0.48, 0.24]], [[0.38, 0.45, 0.27], [0.60, 0.54, 0.43], [0.28, 0.36, 0.48]], [[0.45, 0.43, 0.41], [0.34, 0.25, 0.19], [0.36, 0.44, 0.50]]];
const DE_LEJOS: Record<string, { ropa: [C3, C3, C3]; junta: number; cara: number }> = { marinero: { ropa: [[0.70, 0.665, 0.60], [0.13, 0.44, 0.45], [0.90, 0.60, 0.20]], junta: 0.86, cara: 1.42 } };
const ABAJO = /thigh|calf|foot|ball|pelvis|falda/i, CABEZA = /head|neck|quijada|parpado|pelo|gorro/i, ss = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

function pinta(md: Modelo, clave: string, f: (c: C3, asp: number, metal: number, pasa: number, zona: 0 | 1 | 2) => C3): Modelo {
  const K = ((md as any).tonos3d ??= new Map<string, Modelo>()) as Map<string, Modelo>, h = K.get(clave); if (h) return h; const g0 = md.lods[0], de = g0.getAttribute('color') as T.BufferAttribute, ma = g0.getAttribute('mat') as T.BufferAttribute, si = g0.getAttribute('skinIndex') as T.BufferAttribute, sw = g0.getAttribute('skinWeight') as T.BufferAttribute; if (!de || !ma || !si || !sw) return md;
  const nom: string[] = []; md.ix.forEach((i: number, n: string) => { nom[i] = n; }); const n = de.count, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const q = sw.getComponent(i, k); if (q > w) { w = q; b = si.getComponent(i, k); } } const hu = nom[b] ?? '', q = f([de.getX(i), de.getY(i), de.getZ(i)], ma.getX(i), ma.getY(i), ma.getZ(i), ABAJO.test(hu) ? 1 : CABEZA.test(hu) ? 2 : 0); for (let e = 0; e < 3; e++) a[i * 4 + e] = Math.round(255 * Math.max(0, Math.min(1, q[e]))); a[i * 4 + 3] = Math.round(de.getW(i) * 255); }
  const col = new T.BufferAttribute(a, 4, true), V = ((md as any).vest ??= new Map<string, T.BufferGeometry>()) as Map<string, T.BufferGeometry>, lods = md.lods.map((g, l) => { const u = new T.BufferGeometry(); for (const k in g.attributes) u.setAttribute(k, k === 'color' ? col : g.attributes[k]); u.setIndex(g.index); u.boundingSphere = g.boundingSphere; V.set(`tono${clave}:${l}`, u); return u; });
  const vest = new Map<string, T.BufferGeometry>(), pon = vest.set.bind(vest); vest.set = (k, g) => { V.set(`tono${clave}|${k}`, g); pon(k, g); return vest; }; const r = { ...md, lods, vest, tonos3d: undefined } as unknown as Modelo; K.set(clave, r); return r;
}
const LU = (c: C3) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
/** El cuerpo con su ropa. `tono`: cuál, para los de un grupo. */
export function conTono(md: Modelo, id: string, tono?: number): Modelo {
  if ((globalThis as any).__mismoTono4) return md;
  if (tono !== undefined) { const R = ROPAS[tono % ROPAS.length]; return pinta(md, 'r' + (tono % ROPAS.length), (c, asp, metal, _p, z) => { if (asp < 0.80 || metal > 0.1) return c; const l = LU(c), k = 0.88 * (1 - ss(0.60, 0.80, l)), u = Math.min(1.9, 0.30 + l / 0.52); return c.map((v, e) => v * (1 - k) + R[z][e] * u * k) as C3; }); }
  const L = DE_LEJOS[id]; if (!L) return md;
  return pinta(md, 'lejos', (c, asp, metal, pasa, z) => { if (asp < 0.75 && pasa > 0.12 && metal < 0.04) { const g = L.cara; return c.map((v) => Math.min(0.92, v * g + 0.05)) as C3; } if (asp < 0.80 || metal > 0.1) return c; const u = 0.80 + 0.36 * (LU(c) / 0.5 - 0.6); return c.map((v, e) => v * (1 - L.junta) + L.ropa[z][e] * u * L.junta) as C3; });
}
