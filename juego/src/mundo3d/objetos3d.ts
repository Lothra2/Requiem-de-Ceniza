// Lo que cambia en el mapa mientras se juega: el cofre que se abre cuadro a cuadro y suelta su luz de oro, la urna que se parte, el barril que revienta, el altar que se apaga, la piedra de viaje que despierta,
// lo que pone o quita una misión. La lógica cambia el objeto; acá se cambia su pieza.
import type { ObjZ } from '../mundo/zona';
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import type { Luz, Pintor } from './luz';
import { claveDe, type Puesta } from './piezas';
import { VA_SOLO } from './reglas';

const lin = (h: string): [number, number, number] => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)) as [number, number, number];
const BARRO = /jarr|vasij|urna|anfora|cantaro/, CUADROS = 8, POR_S = 25 / 3;
interface Reg { p: Puesta | null; v: string; vez: number }
export class Objetos3D {
  private de = new Map<ObjZ, Reg>(); private vez = 0; private prox = 0; private P: Pintor; private oro: { p: Puesta; t: number }[] = [];
  constructor(public M: Mundo3D, P: Pintor) { this.P = P; const suyos = new Set<ObjZ>(M.z.objetos); /* (los árboles, las rocas y los arcos los puso el taller: no están en la lista del mapa y nadie los quita) */ for (const p of M.pz.puestas) if (suyos.has(p.o)) this.de.set(p.o, { p, v: p.o.v, vez: 0 }); }
  /** Cambia la pieza de un objeto por la de ahora. */
  private cambia(o: ObjZ, r: Reg, clave = claveDe(o)) { const M = this.M, L = M.pz.libro.piezas; if (!L[clave]) { r.v = o.v; return; } if (r.p) this.quita(r.p); const v = o.v, c = clave.split('|')[1]; (o as any).v = c; const p = M.pz.agrega(o); (o as any).v = v; if (p) { p.k = clave; M.estado.anota(p); const m = (p as any).malla; this.P.lanzan.push({ o: m, m: M.pz.m, s: M.pz.s, gs: m.geometry.userData.sombra }); } r.p = p; r.v = v; }
  private quita(p: Puesta) { const m = (p as any).malla; this.M.pz.saca(p); if (m) { const L = this.P.lanzan, i = L.findIndex((l) => l.o === m); if (i >= 0) L.splice(i, 1); } }
  paso(dt: number, j: Juego, M: Mundo3D) {
    const z = M.z; this.prox -= dt; for (let i = this.oro.length - 1; i >= 0; i--) { const q = this.oro[i]; q.t += dt; if (Math.random() < dt * (q.t < 1.4 ? 46 : 5)) { const p = q.p, a = Math.random() * 6.283, v = 0.6 + Math.random() * (q.t < 0.7 ? 2.2 : 0.5); M.motas.echa({ x: p.x + (Math.random() - 0.5) * 1.1, y: p.y + 0.9, z: p.z + (Math.random() - 0.5) * 0.7, vx: Math.cos(a) * v, vy: (q.t < 0.7 ? 5.5 : 1.3) * (0.4 + Math.random() * 0.8), vz: Math.sin(a) * v, dur: 0.7 + Math.random() * 0.9, r: 5.6, g: 3.6, b: 0.9, ta: 0.024 + Math.random() * 0.014, gr: q.t < 0.7 ? 9 : -0.3, roce: 1, rebota: 0.4 }); } }
    // los cofres que se están abriendo van cuadro a cuadro
    for (const o of this.abren) { const r = this.de.get(o)!, d = (o.dato as any)?.abre as number | undefined; if (d === undefined || !o.v.startsWith('abriendo')) { this.abren.delete(o); this.cambia(o, r); continue; } const k = Math.floor((j.t - d) * POR_S), y = o.v.endsWith('_y') ? '_y' : ''; if (k >= CUADROS) { o.v = 'abierto' + y; this.abren.delete(o); this.cambia(o, r); continue; } if (k >= 1 && k !== (r as any).k) { (r as any).k = k; this.cambia(o, r, `${o.id}|abriendo${y}#${k}`); if (k === 2) { const p = r.p; if (p) { M.luz(p.x, p.y + 1.5, p.z, 9, [15, 9, 2.4], 1.6, 6); this.oro.push({ p, t: 0 }); } } } }
    if (this.prox > 0) return; this.prox = 0.09; const vez = ++this.vez; for (const o of z.objetos) { let r = this.de.get(o); if (!r) { if (VA_SOLO.test(o.id)) { this.de.set(o, { p: null, v: o.v, vez }); continue; } r = { p: null, v: o.v, vez }; this.de.set(o, r); this.cambia(o, r); continue; } r.vez = vez; if (r.v === o.v || (o as any).__roto || M.cofres?.tiene(o)) continue; /* (el cofre con su tapa: cofres3d.ts) */ if (o.v.startsWith('abriendo') && M.pz.libro.piezas[o.id + '|abriendo#2']) { r.v = o.v; this.abren.add(o); continue; } if (o.v === 'rota' && r.p) this.parte(j, r.p, 0.75); if (o.v === 'encendida' && r.p) { M.poder.onda(r.p.x, r.p.y + 1.5, r.p.z, 6, 4, 0.5); M.luz(r.p.x, r.p.y + 2, r.p.z, 13, [3, 8, 14], 1.6, 9); } this.cambia(o, r); }
    for (const [o, r] of this.de) if (r.vez !== vez && r.vez >= 0) { this.de.delete(o); if (r.p && !(o as any).__roto) { this.parte(j, r.p, 1); this.quita(r.p); } }
  }
  private abren = new Set<ObjZ>();
  /** Una vasija o un barril que se rompe de un golpe: sus pedazos salen hacia donde iba el arma. */
  private parte(j: Juego, p: Puesta, f: number) { const h = j.heroe, dx = p.x - h.x, dz = p.z - h.y, l = Math.hypot(dx, dz) || 1; if (l > 30) return; this.M.poder.astilla(p, BARRO.test(p.o.id) ? 'barro' : 'madera', (dx / l) * 2.4, (dz / l) * 2.4, 4.2 * f); }
  /** Lo que brilla sin llama: runas, el oro de un cofre abierto, el cristal de un altar. */
  luces(L: Luz[], x: number, z: number, alc: number) { const pz = this.M.pz, E = pz.estado.image.data!; for (const l of pz.luces) { if (E[l.n * 4 + 3] > 128 || Math.abs(l.x - x) + Math.abs(l.z - z) > alc * 1.5 || pz.focos.some((f) => f.n === l.n)) continue; const c = lin(l.color); L.push({ x: l.x, y: l.y + 0.5, z: l.z, r: Math.min(9, 2.5 + l.r * 2.2), c: [c[0] * 5, c[1] * 5, c[2] * 5], baile: 0.2, id: 3000 + l.n }); } }
}
