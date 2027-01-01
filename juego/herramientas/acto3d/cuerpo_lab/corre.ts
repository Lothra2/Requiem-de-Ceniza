import { heroe, mundo, monstruo, plano, Lamina } from './lab'; import * as T from 'three';
import { guardiaDe } from '../../../src/mundo3d/guardia3d';
export interface Paso { vx: number; vz: number; acc?: string; dur?: number; golpeEn?: number; hab?: string; golpe?: [number, number, number] }
/** Corre al héroe de verdad: `orden(t)` lo que pide la palanca (celdas por segundo), `quien(t)` dónde están los enemigos respecto de donde empezó. Llama a `ve` en cada cuadro. */
export function corre(id: string, seg: number, orden: (t: number, e: any) => Paso, quien: (t: number, e: any) => [number, number, string?][], ve: (q: { t: number; i: number; a: any; e: any; j: any; E: any }) => void, op: { fps?: number; base?: string | null; giro?: number; antes?: number } = {}) {
  const fps = op.fps ?? 60, dt = 1 / fps, { a, e, r } = heroe(id, 0, 0, op.base), j = mundo(e), M: any[] = quien(0, e).map((p) => monstruo(p[0], p[1], { estado: p[2] ?? 'perseguir' })); j.monstruos = M; void r; if (op.giro !== undefined) a.giro = op.giro; let u = '';
  for (let i = 0; i < seg * fps; i++) { const t = i * dt - (op.antes ?? 0), o = orden(t, e); j.t += dt; quien(t, e).forEach((p, k) => { if (!M[k]) M[k] = monstruo(p[0], p[1]); M[k].x = p[0]; M[k].y = p[1]; M[k].estado = p[2] ?? 'perseguir'; }); e.x += o.vx * dt; e.y += o.vz * dt; const acc = o.acc ?? (Math.hypot(o.vx, o.vz) > 0.01 ? (Math.hypot(o.vx, o.vz) > 4.4 ? 'correr' : 'caminar') : 'quieto'); if (acc !== u || (o.dur && e.t >= e.dur)) { e.t = 0; u = acc; if (o.dur) { e.dur = o.dur; e.golpeEn = o.golpeEn ?? o.dur * 0.45; } } else e.t += dt; e.acc = acc; if (o.golpe && e.t === 0) e.sacud = { dx: o.golpe[0], dy: o.golpe[1], t: j.t, k: o.golpe[2] }; (e as any).habActual = o.hab ?? 'ataque'; a.paso(dt, j, plano, [0, 0], true, sucesos); ve({ t, i, a, e, j, E: guardiaDe(a) }); }
  return a;
}
export const sucesos: any[] = [];
export const DIRS = (g: number, v: number): [number, number] => [Math.sin(g) * v, Math.cos(g) * v];
export function toma(a: any, w = 112, h = 168, esc = 36, cam?: any, alto = 2.05) { const L = new Lamina(w, h, esc, cam), o = new T.Vector3(a.x, alto, a.z); L.piso(o); L.actor(a, o); return L; }
