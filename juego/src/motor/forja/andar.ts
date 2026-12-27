// Los pies de los que caminan (27 dic 2026). Rick: «no quiero que los personajes patinen, que si corren sean proporcional a sus zancadas». Cada pie queda clavado en el mundo mientras apoya y da
// el paso cuando el cuerpo se le fue; la zancada sale de lo que el cuerpo avanza de verdad, así que a ninguna velocidad patina. Sirve para dos pies o para cuatro patas.
import { cl, sua, type V } from './cuerpo';
export interface Pie { /** dónde está (z: levantado) */ x: V; /** hacia dónde apunta (radianes) */ g: number; /** cuánto cabecea el pie: + punta abajo (radianes) */ c: number; /** avance del paso en el aire, 0 a 1 (-1: clavado) */ u: number; de: V; dg: number; dur: number }
export class Andar {
  pies: Pie[] = []; /** los que acaban de apoyar en este cuadro (polvo, golpe) */ pisa: V[] = []; /** hacia qué lado carga el peso (-1 a 1, suave) */ carga = 0; /** cuánto se abren los pies (metros), para bajar la cadera */ abre = 0; vel: V = [0, 0, 0]; private ant: V | null = null;
  /** `base`: el lugar de cada pie en reposo (espacio del modelo: x a su izquierda, y negativo adelante, z el alto del tobillo). `paso`: metros entre un pie y el otro al andar. `alto`: cuánto levanta. `grupos`: los que pisan juntos (cuatro patas: [0, 1, 1, 0]). */
  constructor(public base: V[], public o: { paso: number; alto: number; grupos?: number[] }) {}
  reiniciar() { this.pies = []; this.ant = null; this.vel = [0, 0, 0]; }
  /** `x`, `g`: el lugar y el giro del cuerpo en el mismo espacio de la raíz de Cuerpo.armar. `aire`: no pisa (salta o vuela). */
  mover(dt: number, x: V, g: number, aire = 0) {
    const c = Math.cos(g), s = Math.sin(g), casa = (b: V): V => [x[0] + b[0] * c - b[1] * s, x[1] + b[0] * s + b[1] * c, b[2]], o = this.o, G = o.grupos ?? this.base.map((_, i) => i % 2); this.pisa.length = 0;
    if (!this.pies.length || !this.ant || Math.hypot(x[0] - this.ant[0], x[1] - this.ant[1]) > o.paso * 2.5) { this.pies = this.base.map((b) => ({ x: casa(b), g, c: 0, u: -1, de: casa(b), dg: 0, dur: 0.3 })); this.ant = [...x] as V; this.vel = [0, 0, 0]; return; }
    if (dt > 0) { const k = 1 - Math.exp(-dt * 14); for (let i = 0; i < 2; i++) this.vel[i]! += ((x[i]! - this.ant[i]!) / dt - this.vel[i]!) * k; } this.ant = [...x] as V; const sp = Math.hypot(this.vel[0], this.vel[1]), anda = sp > 0.12, dx = anda ? this.vel[0] / sp : 0, dy = anda ? this.vel[1] / sp : 0, dur = anda ? cl((0.8 * o.paso) / sp, 0.13, 0.5) : 0.30, lejos = anda ? o.paso * 0.6 : o.paso * 0.16;
    let gi = -1; this.pies.forEach((p, i) => { if (p.u >= 0) gi = G[i]!; });
    // ¿a quién le toca? al grupo que quedó más atrás
    if (gi < 0 && !aire) { let peor = 0, q = -1; this.pies.forEach((p, i) => { const h = casa(this.base[i]!), ax = h[0] - p.x[0], ay = h[1] - p.x[1], d = anda ? ax * dx + ay * dy + 0.5 * Math.abs(ax * dy - ay * dx) : Math.hypot(ax, ay) + Math.abs(Math.atan2(Math.sin(g - p.g), Math.cos(g - p.g))) * o.paso * 0.22; if (d > lejos && d > peor) { peor = d; q = G[i]!; } }); if (q >= 0) { gi = q; this.pies.forEach((p, i) => { if (G[i] === q) { p.u = 0; p.de = [...p.x] as V; p.dg = p.g; p.dur = dur; } }); } }
    let ab = 0, ca = 0; this.pies.forEach((p, i) => {
      const b = this.base[i]!, h = casa(b); if (aire) { const k = 1 - Math.exp(-dt * 10); p.u = -1; p.x[0] += (h[0] - p.x[0]) * k; p.x[1] += (h[1] - p.x[1]) * k; p.x[2] += (b[2] + aire - p.x[2]) * k; p.g = g; p.c += (0.5 - p.c) * k; }
      else if (p.u >= 0) { if (anda) p.dur = Math.min(p.dur, dur); p.u = Math.min(1, p.u + dt / p.dur); const u = p.u, e = sua(0, 1, u), fa = (1 - u) * p.dur, tx = h[0] + this.vel[0] * fa + dx * o.paso * 0.6, ty = h[1] + this.vel[1] * fa + dy * o.paso * 0.6; p.x[0] = p.de[0] + (tx - p.de[0]) * e; p.x[1] = p.de[1] + (ty - p.de[1]) * e; p.x[2] = b[2] + o.alto * (anda ? cl(0.55 + sp * 0.25, 0.55, 1.5) : 0.45) * Math.sin(Math.PI * Math.pow(u, 0.85)); p.g = p.dg + Math.atan2(Math.sin(g - p.dg), Math.cos(g - p.dg)) * e; p.c = (anda ? 1 : 0.4) * (0.65 * Math.sin(Math.PI * cl(u / 0.55)) * (1 - u) * 1.5 - 0.32 * Math.sin(Math.PI * cl((u - 0.5) / 0.5))); if (u >= 1) { p.u = -1; p.x[2] = b[2]; p.c = 0; this.pisa.push([...p.x] as V); } }
      else { p.x[2] += (b[2] - p.x[2]) * (1 - Math.exp(-dt * 18)); p.c *= Math.exp(-dt * 14); const atras = anda ? (h[0] - p.x[0]) * dx + (h[1] - p.x[1]) * dy : 0; if (atras > o.paso * 0.30) p.c = Math.max(p.c, cl((atras / o.paso - 0.30) * 1.1, 0, 0.55)); ca += Math.sign(b[0]) || 0; } ab = Math.max(ab, Math.hypot(h[0] - p.x[0], h[1] - p.x[1])); });
    const k = 1 - Math.exp(-dt * 9), n = this.pies.length / 2; this.carga += (cl(ca / n, -1, 1) - this.carga) * k; this.abre += (ab - this.abre) * k;
  }
}
