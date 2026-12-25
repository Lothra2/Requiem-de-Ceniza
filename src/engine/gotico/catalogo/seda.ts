// Hilos finos sobre las piezas (25 dic 2026). El motor pinta sólidos con una muestra por punto: una telaraña hecha de palos salía como una reja de sogas. Aquí la pieza
// (roca, árbol, cuerpo) se pinta como siempre y encima van los hilos de a un punto, cada uno con su comba, su transparencia y su alto: lo que queda detrás de la piedra
// no se ve, cientos de hebras casi transparentes hacen el velo, y la luz avanzada los encuentra en su sitio (la normal y el alto también se escriben).
import type { Pieza } from '../objeto';
import { hash3, hueso, KZ, masa, medirEscena, pintarEscena, ruido, type Comp, type Render, type V3 } from '../render';

/** `a` cuánto tapa (0 a 1), `l` qué tan claro (0 a 1), `s` el hilo sigue el volumen de lo que pisa (vendas de un capullo), `w` de a dos puntos. */
export interface Hilo { pts: V3[]; a: number; l: number; s?: boolean; w?: number; c?: [number, number, number]; brasa?: boolean }
export const mz = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
export const largo = (p: V3, q: V3) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
/** Un hilo que cuelga entre dos puntos. */
export function comba(p: V3, q: V3, c: number, n = 0): V3[] { const k = n || Math.max(2, Math.ceil(largo(p, q) / 6)), out: V3[] = []; for (let i = 0; i <= k; i++) { const t = i / k, m = mz(p, q, t); m[2] -= 4 * t * (1 - t) * c; out.push(m); } return out; }

const SEDA: [number, number, number][] = ['#1d1b19', '#34312d', '#504c45', '#6d685f', '#8c867a', '#aca597', '#cac3b4', '#e6e0d2'].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const tono = (R: [number, number, number][], t: number): [number, number, number] => { const x = Math.max(0, Math.min(0.999, t)) * (R.length - 1), k = Math.floor(x), f = Math.round((x - k) * 3) / 3; return [0, 1, 2].map((i) => R[k][i] + (R[k + 1][i] - R[k][i]) * f) as [number, number, number]; };

/** Pinta la pieza y encima sus hilos. */
export function conHilos(piezas: Pieza[], hilos: Hilo[], o: { rampa?: [number, number, number][]; luz?: { c: V3; r: number; color: string } } = {}): Render {
  const m = medirEscena({ piezas })!, R = o.rampa ?? SEDA; let { x0, y0, x1, y1 } = m;
  for (const h of hilos) for (const p of h.pts) { const x = p[0] - p[1], y = (p[0] + p[1]) / 2 - p[2] * KZ; x0 = Math.min(x0, x - 1); y0 = Math.min(y0, y - 1); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  const W = Math.ceil(x1 - x0) + 4, H = Math.ceil(y1 - y0) + 4, ax = Math.floor(-x0) + 2, ay = Math.floor(-y0) + 2, G = globalThis as any, antes = G.__relieve;
  G.__relieve = true; const r = pintarEscena({ piezas, resplandor: o.luz }, {}, { w: W, h: H, ax, ay }); G.__relieve = antes;
  const D = r.img.data, A = r.alt!.data, N = r.rel!.data, cov = new Float32Array(W * H), luz = new Float32Array(W * H), alto = new Float32Array(W * H), sigue = new Uint8Array(W * H), col = new Map<number, [number, number, number]>(), arde = new Uint8Array(W * H);
  hilos.forEach((h, nh) => {
    let ux = -1, uy = -1, paso = 0; const f0 = hash3(nh, 7, 3) * 50;
    for (let i = 1; i < h.pts.length; i++) {
      const p = h.pts[i - 1], q = h.pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) / 2 - (q[2] - p[2]) * KZ)) * 1.4));
      for (let k = 0; k <= n; k++) {
        const e = mz(p, q, k / n), x = Math.round(e[0] - e[1] + ax - 0.5), y = Math.round((e[0] + e[1]) / 2 - e[2] * KZ + ay - 0.5); if (x === ux && y === uy) continue; ux = x; uy = y; paso++;
        // la seda no brilla pareja: junta polvo a tramos y prende en otros
        const br = ruido(paso * 0.11 + f0, nh * 0.37, 2), al = h.a * (0.72 + br * 0.5), l = h.l * (0.7 + br * 0.55) + (hash3(nh, paso, 5) > 0.965 && h.a > 0.4 ? 0.3 : 0);
        for (let w = 0; w < (h.w ?? 1); w++) {
          const X = x + w; if (X < 0 || y < 0 || X >= W || y >= H || e[2] < -0.3) continue; const j = y * W + X, b = j * 4, solido = D[b + 3] === 255 && A[b + 3] === 255;
          if (solido && e[2] < A[b] + A[b + 1] / 255 - 0.9) continue;
          const c = Math.min(1, al) * (1 - cov[j]); luz[j] = cov[j] + c > 0 ? (luz[j] * cov[j] + l * c) / (cov[j] + c) : l; cov[j] += c; alto[j] = Math.max(alto[j], e[2]); if (h.s) sigue[j] = 1; if (h.c) col.set(j, h.c); if (h.brasa) arde[j] = 1;
        }
      }
    }
  });
  for (let j = 0; j < W * H; j++) {
    const c = cov[j]; if (c < 0.02) continue; const b = j * 4, aB = D[b + 3] / 255, lb = (0.2126 * D[b] + 0.7152 * D[b + 1] + 0.0722 * D[b + 2]) / 255;
    let l = luz[j]; if (sigue[j] && aB === 1) l *= 0.3 + lb * 1.75; const t = col.get(j) ?? tono(R, l), oa = c + aB * (1 - c);
    for (let i = 0; i < 3; i++) D[b + i] = (t[i] * c + D[b + i] * aB * (1 - c)) / oa; D[b + 3] = Math.round(oa * 255);
    if (arde[j]) { N[b + 3] = 128; if (!A[b + 3]) { A[b + 3] = 255; N[b] = N[b + 1] = 190; N[b + 2] = 220; } continue; }
    if (sigue[j] || c < 0.5 || aB === 1) continue; N[b] = 185; N[b + 1] = 185; N[b + 2] = 226; N[b + 3] = 255; const z = Math.max(0, Math.min(255.9, alto[j])); A[b] = Math.floor(z); A[b + 1] = Math.floor((z % 1) * 255); A[b + 2] = 0; A[b + 3] = 255;
  }
  return G.__relieve ? r : { img: r.img, ancla: r.ancla };
}
/** La misma pieza a lo largo de y. */
export const girar90 = (hs: Hilo[]): Hilo[] => hs.map((h) => ({ ...h, pts: h.pts.map((p): V3 => [-p[1], p[0], p[2]]) }));
/** Las mismas piezas más chicas o más grandes y en otro sitio (objeto.ts agranda al registrar; aquí hace falta antes, para medir los hilos contra ellas). */
export function escalar(ps: Pieza[], s: number, o: V3 = [0, 0, 0], sx = 1): Pieza[] {
  const P = (v: V3): V3 => [v[0] * s * sx + o[0], v[1] * s + o[1], v[2] * s + o[2]], E = (v: V3): V3 => [v[0] * s, v[1] * s, v[2] * s];
  return ps.map((p): Pieza => {
    if (p.k === 'conv') { const pts = p.pts.map(P); return { ...p, planos: p.planos.map(([n, d]) => { const m: V3 = [n[0] / sx, n[1], n[2]], l = Math.hypot(...m), u: V3 = [m[0] / l, m[1] / l, m[2] / l]; return [u, (d * s) / l + u[0] * o[0] + u[1] * o[1] + u[2] * o[2]] as [V3, number]; }), pts }; }
    if (p.k === 'cono') return { ...p, o: P(p.o), h: p.h * s, r0: p.r0 * s, r1: p.r1 * s };
    if (p.k === 'elip') return { ...p, c: P(p.c), r: E(p.r) };
    const comps = p.comps.map((q): Comp => (q.f === 'hueso' ? hueso(P(q.a), P(q.b), q.r0 * s, q.r1 * s, { mat: q.mat, tono: q.tono, k: q.k === undefined ? undefined : q.k * s }) : { ...q, c: P(q.c), sc: P(q.sc), sr: q.sr * s, r: E(q.r), k: q.k === undefined ? undefined : q.k * s }));
    return masa(comps, { mat: p.mat, tono: p.tono, suave: p.suave * s });
  });
}
