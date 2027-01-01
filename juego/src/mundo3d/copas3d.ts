// Lo que los árboles sienten: un golpe cerca los sacude (las ramas dan un tirón y las hojas tiemblan un rato, más tarde mientras más lejos), sueltan hojas, y el rayo que les cae les deja la cicatriz: primero arde, después queda negra.
// El viento, la copa que se abre y el fuego que encoge las hojas van en la tarjeta (crece_glsl.ts). Sirve para la Selva y para los muertos del acto 1.
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { calidad } from './luz';
import { Movil } from './guion3d';
import { Cantero } from './moldes3d';
import { abreCopas } from './crece_glsl';
import type { Pt, V3 } from './crece3d';
import type { Molde, Sitio } from './taller';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x));
/** El tronco de un árbol plantado, en el mundo. */
export function fusteDe(s: Sitio): Pt[] | null { const F = (s.m as any).fuste as Pt[] | undefined; if (!F) return null; const c = Math.cos(s.giro), e = Math.sin(s.giro), lx = (s as any).lx ?? 0, lz = (s as any).lz ?? 0; return F.map((q) => { const x = q.p[0] + lx * q.p[1], z = q.p[2] + lz * q.p[1]; return { p: [s.x + (x * c + z * e) * s.talla, s.y + q.p[1] * s.talla, s.z + (z * c - x * e) * s.talla] as V3, r: q.r * s.talla, f: q.f }; }); }

export class Copas3D {
  private sig = 0; private vio = new WeakSet<object>(); private marcas: { a: Movil; b: Movil; t: number; p: V3 }[] = []; private hojas = 0;
  constructor(public M: Mundo3D, public op: { /** medio ancho y alto de lo que se abre (puntos del dibujo) */ abre?: [number, number]; /** de qué color cae lo que se suelta, y cuánto */ cae?: { c: V3[]; n: number }; viento?: number } = {}) { const a = abreCopas.uAbre.value; a.x = op.abre?.[0] ?? 150; a.y = op.abre?.[1] ?? 96; a.w = op.viento ?? 1; for (const s of abreCopas.uSacude.value) s.set(0, 0, 0, 99); }
  /** Un golpe acá: `f` 1 es un martillazo al piso. */
  sacude(x: number, z: number, f: number) { const S = abreCopas.uSacude.value; let k = 0; S.forEach((s, i) => { if (s.w > S[k].w) k = i; }); S[k].set(x, z, lim(0.15, 1.5, f), 0); if (!this.op.cae || this.hojas > 0) return; this.hojas = 0.12; const C = this.op.cae, n = Math.round(C.n * f * (calidad.movil ? 0.4 : 1)), H = this.M.heroe; if (!H || Math.hypot(H.x - x, H.z - z) > 26) return; let junto = false; for (const s of this.M.arboles) if (Math.hypot(s.x - x, s.z - z) < 7) { junto = true; break; } if (!junto) return; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 6, c = C.c[Math.floor(R() * C.c.length)], X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; this.M.motas.echa({ x: X, y: this.M.t.altura(X, Z) + rnd(3, 8), z: Z, vx: rnd(-0.9, 0.9), vy: rnd(-0.3, 0.6), vz: rnd(-0.9, 0.9), dur: rnd(2.4, 4.6), r: c[0], g: c[1], b: c[2], ta: rnd(0.045, 0.085), gr: 1.5, roce: 1.5, rebota: 0 }); } }
  /** El rayo que le cayó a un árbol. */
  private raya(s: Sitio) {
    const F = fusteDe(s); if (!F || F.length < 3) return; for (const m of this.marcas) if (Math.hypot(m.p[0] - s.x, m.p[2] - s.z) < 0.5) { m.t = 0; return; } const yT = Math.min(F[F.length - 1].p[1], s.y + 8.5), L: V3[] = [], W: number[] = []; let a = Math.PI / 4 + rnd(-0.5, 0.5); for (let y = yT; y > s.y + 0.1; y -= rnd(0.28, 0.5)) { let k = 0; while (k < F.length - 2 && F[k + 1].p[1] < y) k++; const A = F[k], B = F[k + 1], t = lim(0, 1, (y - A.p[1]) / (B.p[1] - A.p[1] || 1)), r = (A.r + (B.r - A.r) * t) * 1.04 + 0.03, x = A.p[0] + (B.p[0] - A.p[0]) * t, z = A.p[2] + (B.p[2] - A.p[2]) * t; L.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); W.push(r); a = lim(Math.PI / 4 - 0.9, Math.PI / 4 + 0.9, a + rnd(-0.34, 0.34)); } if (L.length < 3) return;
    const tira = (w: number, c: V3, br: number): Molde => { const k = new Cantero(5); k.cl = 9; k.ti = c; k.brilla = br; k.asp = 220; k.sombra = false; for (let i = 0; i + 1 < L.length; i++) { const p = L[i], q = L[i + 1], n: V3 = [p[0] - s.x, 0, p[2] - s.z], l = Math.hypot(n[0], n[2]) || 1, u: V3 = [(-n[2] / l) * w, 0, (n[0] / l) * w], e = 1 - 0.6 * Math.abs(i / L.length - 0.5); k.cara([[p[0] - u[0] * e, p[1], p[2] - u[2] * e], [p[0] + u[0] * e, p[1], p[2] + u[2] * e], [q[0] + u[0] * e, q[1], q[2] + u[2] * e], [q[0] - u[0] * e, q[1], q[2] - u[2] * e]], [n[0] / l, 0, n[2] / l]); } return k.m; };
    const M = this.M, b = new Movil(M, tira(0.19, [16, 13, 12], 0)), br = new Movil(M, tira(0.07, [255, 170, 84], 190)); b.pon(0, 0, 0); br.pon(0.02, 0.02, 0.02); this.marcas.push({ a: b, b: br, t: 0, p: [s.x, s.y, s.z] }); if (this.marcas.length > 5) { const q = this.marcas.shift()!; q.a.tira(); q.b.tira(); } this.sacude(s.x, s.z, 1.5); for (let i = 0; i < 26; i++) { const p = L[Math.floor(R() * L.length)]; M.motas.echa({ x: p[0], y: p[1], z: p[2], vx: rnd(-2, 3.4), vy: rnd(0, 3), vz: rnd(-2, 3.4), dur: rnd(0.5, 1.4), r: 5, g: 2.4, b: 0.8, ta: 0.03, gr: 9 }); } M.luz?.(s.x + 0.9, s.y + 2.4, s.z + 0.9, 9, [7, 3, 0.9], 3.2, 0);
  }
  paso(dt: number, _j: Juego, M: Mundo3D) {
    abreCopas.uAbre.value.z = M.vistaCine || (M as any).gracia?.k > 0.35 || (globalThis as any).__sinAbrir3d ? 0 : 1; for (const s of abreCopas.uSacude.value) s.w = Math.min(99, s.w + dt); this.hojas -= dt; this.sig -= dt;
    for (const s of M.sucesos) if (s.tipo !== 'pisa' && s.tipo !== 'gesto' && this.sig <= 0) { this.sig = 0.1; this.sacude(s.x, s.z, s.tipo === 'rompe' ? 0.9 : s.tipo === 'cae' ? 0.5 : 0.34); } for (const o of M.poder.ondas) if (!this.vio.has(o)) { this.vio.add(o); this.sacude(o.x, o.z, o.f * 0.34); }
    for (const o of M.poder.rayos.L) { if (this.vio.has(o)) continue; this.vio.add(o); const a = typeof o.a === 'function' ? o.a() : o.a, b = typeof o.b === 'function' ? o.b() : o.b; if (a[1] - b[1] < 10) continue; /* (los que bajan del cielo) */ let mejor: Sitio | null = null, d0 = 1.9; for (const s of M.arboles) { if (Math.abs(s.x - b[0]) + Math.abs(s.z - b[2]) > 6) continue; const d = Math.hypot(s.x - b[0], s.z - b[2]) - (fusteDe(s)?.[2]?.r ?? 0.3); if (d < d0) { d0 = d; mejor = s; } } if (mejor) this.raya(mejor); }
    for (const q of this.marcas) { q.t += dt; q.b.o.visible = q.t < 7 && (q.t < 3.5 || Math.sin(q.t * 23) + Math.sin(q.t * 37) > (q.t - 3.5) * 0.6 - 0.9); }
  }
  tira() { for (const q of this.marcas) { q.a.tira(); q.b.tira(); } this.marcas = []; }
}
