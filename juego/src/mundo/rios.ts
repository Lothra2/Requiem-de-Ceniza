// Los ríos de los mundos abiertos (23 dic 2026; sin DOM: lo usan la generación, el pintor del piso y las pruebas).
//
// Rick: "agua más natural". El arroyo del Páramo era una canaleta recta con ocho o diez puentes de piedra pegados uno al lado del otro: el camino corre un buen rato
// junto al agua y cada baldosa que lo tocaba ponía el suyo. Acá se podan (`podarPuentes`: uno, o dos si el tramo es largo, donde de verdad cruza el camino, sin
// dejar nada aislado) y se saca el cauce (`cauceDe`): el medio del río con sus esquinas redondeadas, sus vueltas y lo que se abre y se cierra (`vueltas`).
import type { ObjZ, Zona } from './zona';

const h2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Ruido suave de 0 a 1. */
export function ruidoRio(x: number, y: number, s: number): number { const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(ix, iy, s), b = h2(ix + 1, iy, s), c = h2(ix, iy + 1, s), d = h2(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; }

export const AGUA_RIO = /^(par_arroyo|inf2_rio_lava)$/, PUENTE_RIO = /^(par_puente|inf2_puente)$/;
export interface Cauce { /** El medio, en unidades del piso (16 por celda): u, v, u, v... de norte a sur. */ pts: Float32Array; /** Los puentes que lo cruzan. */ puentes: Float32Array; lava: boolean }
/** El cauce del río de la zona: sus baldosas en orden y las esquinas redondeadas. */
export function cauceDe(z: Zona): Cauce | null {
  const b = z.objetos.filter((o) => AGUA_RIO.test(o.id) || PUENTE_RIO.test(o.id)).map((o) => ({ x: Math.floor((o.cx + 0.5) / 5), y: Math.floor((o.cy + 0.5) / 5), p: PUENTE_RIO.test(o.id), l: o.id.startsWith('inf2_') })); if (b.length < 2) return null;
  const filas = new Map<number, { x: number; p: boolean }[]>(); for (const q of b) { let f = filas.get(q.y); if (!f) filas.set(q.y, (f = [])); if (!f.some((w) => w.x === q.x)) f.push(q); }
  const ys = [...filas.keys()].sort((a, c) => a - c); let P: [number, number][] = [], ux = -1, uy = -9; const pu: number[] = [];
  ys.forEach((y, i) => {
    let f = [...filas.get(y)!].sort((a, c) => a.x - c.x); if (ux >= 0 && Math.abs(f[f.length - 1].x - ux) < Math.abs(f[0].x - ux)) f = f.reverse();
    // (de una columna a otra con dos codos: la baldosa por la que entra es la de la fila de arriba)
    if (!i) P.push([f[0].x * 80 + 40, y * 80 - 8]); else if (y > uy + 1 && Math.abs(f[0].x - ux) > 0) P.push([ux * 80 + 40, (uy + 1) * 80], [f[0].x * 80 + 40, y * 80]);
    for (const q of f) { P.push([q.x * 80 + 40, y * 80 + 40]); if (q.p) pu.push(q.x * 80 + 40, y * 80 + 40); } ux = f[f.length - 1].x; uy = y;
  });
  P.push([ux * 80 + 40, uy * 80 + 88]);
  for (let k = 0; k < 3; k++) { const q: [number, number][] = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], c = P[i + 1]; q.push([a[0] * 0.75 + c[0] * 0.25, a[1] * 0.75 + c[1] * 0.25], [a[0] * 0.25 + c[0] * 0.75, a[1] * 0.25 + c[1] * 0.75]); } q.push(P[P.length - 1]); P = q; }
  return { pts: Float32Array.from(P.flat()), puentes: Float32Array.from(pu), lava: b[0].l };
}
/** Cuánto se corre el medio y qué medio ancho lleva a los `al` del nacimiento. `q`: 1 suelto, 0 junto a un puente (derecho y con su ancho justo). Nunca pasa de la baldosa. `an`: el medio ancho suelto. */
export function vueltas(al: number, q: number, S: number, an = 22): [number, number] {
  const me = Math.max(-14, Math.min(14, (Math.sin(al / 31 + S) * 0.55 + (ruidoRio(al / 62, 3, S + 91) - 0.5) * 2.2) * 11 + (ruidoRio(al / 19, 7, S + 92) - 0.5) * 5)) * q;
  return [me, Math.min(41 - Math.abs(me), 19 + (an - 19) * q + ((ruidoRio(al / 57, 11, S + 93) - 0.5) * 15 + (ruidoRio(al / 15, 13, S + 94) - 0.5) * 5) * q)];
}
/** Qué tan lejos de un puente está un punto (0 encima, 1 a unas seis celdas). */
export function sueltoDe(P: Float32Array, u: number, v: number): number { let q = 1; for (let p = 0; p + 1 < P.length; p += 2) q = Math.min(q, Math.max(0, (Math.hypot(P[p] - u, P[p + 1] - v) - 30) / 60)); return q; }
/** Un punto cada `paso` unidades a lo largo del río: el medio ya corrido (u, v), hacia dónde baja, el medio ancho y qué tan suelto. */
export function alLargo(C: Cauce, S: number, paso: number): { u: number; v: number; tx: number; ty: number; an: number; q: number; al: number }[] {
  const o: { u: number; v: number; tx: number; ty: number; an: number; q: number; al: number }[] = [], P = C.pts; let largo = 0, sig = paso * 0.5;
  for (let k = 0; k + 3 < P.length; k += 2) { const dx = P[k + 2] - P[k], dy = P[k + 3] - P[k + 1], len = Math.hypot(dx, dy); if (len < 0.01) continue; const tx = dx / len, ty = dy / len; while (sig < largo + len) { const e = sig - largo, q = sueltoDe(C.puentes, P[k], P[k + 1]), [me, an] = vueltas(sig, q, S, C.lava ? 27 : 22); o.push({ u: P[k] + tx * e - ty * me, v: P[k + 1] + ty * e + tx * me, tx, ty, an, q, al: sig }); sig += paso; } largo += len; }
  return o;
}

/**
 * De cada fila de puentes pegados queda el que está donde el camino llega por los dos lados (y otro lejos si el tramo es largo); los demás vuelven a ser río. Al final de la
 * generación y sin azar: lo de alrededor no se mueve. Un puente que al quitarlo deja algo sin camino se queda. `__puentesDeMas` lo de antes.
 */
export function podarPuentes(z: Zona, camino: RegExp, huella: (id: string, v: string) => [number, number], plano: (id: string) => boolean) {
  if ((globalThis as any).__puentesDeMas || !z.puentes?.length) return; const { W, H, tw } = z;
  const T = (o: ObjZ) => [Math.floor((o.cx + 0.5) / 5), Math.floor((o.cy + 0.5) / 5)] as const, pu = z.objetos.filter((o) => PUENTE_RIO.test(o.id)).map((o) => ({ o, x: T(o)[0], y: T(o)[1] })).sort((a, b) => a.x - b.x || a.y - b.y);
  const grupos: (typeof pu)[] = []; for (const p of pu) { const g = grupos[grupos.length - 1], u = g?.[g.length - 1]; if (u && u.x === p.x && p.y - u.y <= 1) g.push(p); else grupos.push([p]); }
  const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0]; if (!e0) return;
  const alcanza = (): Uint8Array => { const v = new Uint8Array(W * H), i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]), pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!v[j] && z.bloq[j] !== 1 && z.bloq[j] !== 2) { v[j] = 1; pila.push(j); } } } return v; };
  const quitados = new Set<ObjZ>();
  for (const g of grupos) {
    if (g.length < 2) continue;
    const nota = (p: (typeof g)[0], i: number) => { let n = -Math.abs(i - (g.length - 1) / 2) * 0.05; for (const l of [-1, 1]) for (const [dx, f] of [[1, 2], [2, 1]]) { const q = z.pisos[p.y * tw + p.x + l * dx]; if (q && camino.test(q.id)) n += f; } return n; };
    const n = g.map(nota), a = n.indexOf(Math.max(...n)), quedan = new Set([a]); if (g.length >= 7) { let m = -99, b = -1; n.forEach((v, i) => { if (Math.abs(i - a) < 4) return; const w = v + Math.min(6, Math.abs(i - a)) * 0.12; if (w > m) { m = w; b = i; } }); if (b >= 0) quedan.add(b); }
    g.forEach((p, i) => {
      if (quedan.has(i)) return; const x0 = p.x * 5, y0 = p.y * 5, en = (q: ObjZ) => q.cx >= x0 - 1 && q.cx <= x0 + 5 && q.cy >= y0 && q.cy <= y0 + 4;
      if (z.objetos.some((q) => q !== p.o && q.tag && q.cx >= x0 && q.cx <= x0 + 4 && en(q))) return; // (algo con lo que se interactúa: ese se queda)
      const antes = alcanza(), viejo = new Map<number, number>(), pon = (i2: number, v: number) => { if (!viejo.has(i2)) viejo.set(i2, z.bloq[i2]); z.bloq[i2] = v; };
      for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) if (z.bloq[y * W + x] !== 2) pon(y * W + x, 1);
      const des = alcanza(), sueltas: number[] = []; for (let k = 0; k < antes.length && sueltas.length < 20; k++) if (antes[k] && !des[k] && !viejo.has(k)) sueltas.push(k);
      // (un rincón de la orilla de pocas celdas, sin nada adentro, se cierra; si queda algo de verdad del otro lado, el puente se queda)
      const corta = sueltas.length > 14 || sueltas.some((k) => { const x = k % W, y = (k - x) / W; return z.objetos.some((q) => q.tag && Math.abs(q.cx - x) <= q.hw / 2 + 1 && Math.abs(q.cy - y) <= q.hh / 2 + 1) || z.spawns.some((q) => Math.hypot(q.cx - x, q.cy - y) < 2) || Object.values(z.entradas).some((q) => Math.hypot(q[0] - x, q[1] - y) < 4); }); if (!corta) for (const k of sueltas) pon(k, 1);
      if (corta) { for (const [k, v] of viejo) z.bloq[k] = v; return; }
      const lava = p.o.id === 'inf2_puente', h = h2(p.x, p.y, z.semilla | 0), id = lava ? 'inf2_rio_lava' : 'par_arroyo', v = lava ? (h < 0.6 ? 'recto_y' : h < 0.8 ? 'ancho_y' : 'meandro_y') : h < 0.5 ? 'recto_y' : h < 0.75 ? 'piedras_y' : 'juncal_y', [hw, hh] = huella(id, v);
      Object.assign(p.o, { id, v, cx: x0 + 2, cy: y0 + 2, hw, hh, bloquea: true }); quitados.add(p.o);
      z.puentes = z.puentes!.filter((q) => Math.floor(q.cx / 5) !== p.x || Math.floor(q.cy / 5) !== p.y);
      // lo suelto que quedaba tendido en el paso se lo lleva el agua, y nadie espera parado en ella
      z.objetos = z.objetos.filter((q) => q === p.o || q.tag || AGUA_RIO.test(q.id) || PUENTE_RIO.test(q.id) || !(q.cx >= x0 && q.cx <= x0 + 4 && en(q)) || (!plano(q.id) && q.hw * q.hh > 6));
      for (const s of z.spawns) if (s.cx >= x0 && s.cx < x0 + 5 && s.cy >= y0 && s.cy < y0 + 5) { let m = 1e9, bx = s.cx, by = s.cy; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const X = Math.round(s.cx) + x, Y = Math.round(s.cy) + y; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || !des[Y * W + X]) continue; const D = Math.hypot(x, y); if (D < m) { m = D; bx = X; by = Y; } } s.cx = bx; s.cy = by; }
    });
  }
  if (!z.puentes.length) delete z.puentes;
}
