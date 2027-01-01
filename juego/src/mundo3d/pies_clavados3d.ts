// El pie que apoya no resbala, en ningún movimiento (1 ene 2027, Rick: «no quiero que los personajes patinen»). Los golpes y los poderes se animaron con el cuerpo quieto y sus pies se corrían hasta medio metro por el piso. Acá, cuando un pie baja, se
// queda donde bajó hasta que el movimiento lo levante. Si el movimiento se lo lleva lejos sin levantarlo, no resbala: da un pasito. La rodilla se acomoda sola. Solo los héroes. `__piesSueltos` vuelve a lo de antes.
// La guardia pisa por su cuenta (guardia_cuerpo.ts): mientras manda ella, esto solo mira dónde está cada pie para recibir el golpe que sigue desde ahí.
import { METRO } from './medidas';
import type { Cuerpo } from './cuerpo';

type A = Float32Array;
interface Pie { a: number; b: number; c: number; bola: number; hijos: number[]; que: 'libre' | 'clavado' | 'paso'; x: number; z: number; /** lo que va corrido del movimiento (celdas) */ dx: number; dz: number; t: number; ax: number; az: number; listo: boolean }
const sua = (x: number) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export class Clavos {
  pies: Pie[]; /** la guardia manda: no toques, solo recuerda */ ajeno = false; private gi = 0;
  constructor(c: Cuerpo) { const md = c.md, ix = (n: string) => md.ix.get(n)!; this.pies = ['l', 'r'].map((l) => { const a = ix('thigh_' + l), b = ix('calf_' + l), q = ix('foot_' + l), de = new Set([q]), hijos: number[] = []; md.huesos.forEach((h, i) => { if (!de.has(i) && de.has(h.p)) { de.add(i); hijos.push(i); } }); return { a, b, c: q, bola: ix('ball_' + l), hijos, que: 'libre', x: 0, z: 0, dx: 0, dz: 0, t: 0, ax: 0, az: 0, listo: false }; }); }
  paso(c: Cuerpo, dt: number, piso: (x: number, z: number) => number) {
    const { gp } = c as { gp: A }, e = METRO * c.talla, gi = Math.atan2(Math.sin(c.giro - this.gi), Math.cos(c.giro - this.gi)); this.gi = c.giro; if (dt <= 0) return; const gira = Math.abs(gi) / dt;
    for (const p of this.pies) { const k = p.bola * 3, x = gp[k], z = gp[k + 2], h = (gp[k + 1] - piso(x, z)) / e, v = p.listo ? Math.hypot(x - p.ax, z - p.az) / dt : 99; p.ax = x; p.az = z; const salto = p.listo && v > 60; if (!p.listo || salto || this.ajeno || (globalThis as any).__piesSueltos) { p.listo = true; p.dx = p.dz = 0; p.x = x; p.z = z; p.que = h < 0.045 ? 'clavado' : 'libre'; continue; }
      const baja = h < (p.que === 'clavado' ? 0.062 : 0.042); let sube = 0;
      if (p.que === 'clavado') { const l = Math.hypot(p.x - x, p.z - z) / e; if (!baja) { p.que = 'libre'; p.t = 0; } else if (l > 0.15 || (gira > 6 && l > 0.07)) { p.que = 'paso'; p.t = 0; p.dx = p.x - x; p.dz = p.z - z; } else { p.dx = p.x - x; p.dz = p.z - z; } }
      if (p.que === 'paso') { const a = sua(p.t); p.t = Math.min(1, p.t + dt / 0.15); const b = sua(p.t), q = a < 1 ? (1 - b) / (1 - a) : 0; p.dx *= q; p.dz *= q; sube = 0.045 * Math.sin(Math.PI * p.t) * Math.min(1, (Math.hypot(p.x - x, p.z - z) / e) / 0.15); if (p.t >= 1) { p.dx = p.dz = 0; if (baja && v < 4) { p.que = 'clavado'; p.x = x; p.z = z; } else { p.que = 'libre'; p.t = 1; } } }
      else if (p.que === 'libre') { p.t += dt; const q = Math.exp(-dt * 16 * Math.min(1, p.t / 0.06)); /* (al soltarlo, lo que venía corrido se va yendo) */ p.dx *= q; p.dz *= q; if (baja && v < 2.6) { p.que = 'clavado'; p.x = x + p.dx; p.z = z + p.dz; } }
      if (Math.abs(p.dx) + Math.abs(p.dz) > 0.002 * e || sube > 0.001) this.lleva(c, p, p.dx, sube * e, p.dz);
    }
  }
  /** Corre el tobillo y dobla la pierna para que llegue. Si no llega, llega hasta donde puede. */
  private lleva(c: Cuerpo, p: Pie, dx: number, dy: number, dz: number) {
    const { gp, gq } = c as { gp: A; gq: A }, H = c.md.huesos, e = METRO * c.talla, a = p.a * 3, b = p.b * 3, q = p.c * 3, ax = gp[a], ay = gp[a + 1], az = gp[a + 2], bx = gp[b] - ax, by = gp[b + 1] - ay, bz = gp[b + 2] - az, l1 = Math.hypot(bx, by, bz), l2 = Math.hypot(gp[q] - gp[b], gp[q + 1] - gp[b + 1], gp[q + 2] - gp[b + 2]); let tx = gp[q] + dx - ax, ty = gp[q + 1] + dy - ay, tz = gp[q + 2] + dz - az, d = Math.hypot(tx, ty, tz) || 1e-3; /* (casi estirada, cede de a poco: si se la lleva de golpe al tope, la rodilla pega un tirón) */ const l0 = l1 + l2, da = Math.hypot(gp[q] - ax, gp[q + 1] - ay, gp[q + 2] - az), d1 = Math.max(0.965 * l0, Math.min(da, 0.998 * l0)), hol = Math.max(1e-4, 0.999 * l0 - d1); if (d > d1) { const dn = d1 + hol * (1 - Math.exp(-(d - d1) / hol)), k = dn / d; tx *= k; ty *= k; tz *= k; d = dn; }
    const ux = tx / d, uy = ty / d, uz = tz / d, pr = bx * ux + by * uy + bz * uz; let nx = bx - ux * pr, ny = by - uy * pr, nz = bz - uz * pr, ln = Math.hypot(nx, ny, nz); if (ln < l1 * 0.03) { nx = Math.sin(c.giro); ny = 0; nz = Math.cos(c.giro); ln = 1; } const co = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), hh = (l1 * Math.sqrt(1 - co * co)) / ln, kx = ux * l1 * co + nx * hh, ky = uy * l1 * co + ny * hh, kz = uz * l1 * co + nz * hh;
    giraH(gq, p.a, bx, by, bz, kx, ky, kz); const ox = gp[q], oy = gp[q + 1], oz = gp[q + 2]; giraH(gq, p.b, ox - gp[b], oy - gp[b + 1], oz - gp[b + 2], tx - kx, ty - ky, tz - kz); gp[b] = ax + kx; gp[b + 1] = ay + ky; gp[b + 2] = az + kz; gp[q] = ax + tx; gp[q + 1] = ay + ty; gp[q + 2] = az + tz; for (const h of p.hijos) { gp[h * 3] += gp[q] - ox; gp[h * 3 + 1] += gp[q + 1] - oy; gp[h * 3 + 2] += gp[q + 2] - oz; } void H; void e; /* (el pie conserva cómo iba acostado) */
  }
}
/** Le suma a un hueso el giro más corto de `a` a `b`. */
function giraH(gq: A, h: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number) { const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; const w = 1 + ax * bx + ay * by + az * bz; if (w < 1e-3) return; let qx = ay * bz - az * by, qy = az * bx - ax * bz, qz = ax * by - ay * bx, qw = w; const ln = 1 / Math.hypot(qx, qy, qz, qw); qx *= ln; qy *= ln; qz *= ln; qw *= ln; const g = h * 4, X = gq[g], Y = gq[g + 1], Z = gq[g + 2], W = gq[g + 3]; gq[g] = qw * X + qx * W + qy * Z - qz * Y; gq[g + 1] = qw * Y - qx * Z + qy * W + qz * X; gq[g + 2] = qw * Z + qx * Y - qy * X + qz * W; gq[g + 3] = qw * W - qx * X - qy * Y - qz * Z; }
