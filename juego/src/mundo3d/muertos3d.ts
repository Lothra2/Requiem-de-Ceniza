// Los que ya no se mueven: los ahorcados que se mecen en sus ramas (con peso, con viento, y que reciben los golpes de lo que explota cerca) y los muertos que ya estaban en el campo cuando uno llegó, tendidos sobre su propio pedazo de tierra.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import { pedirModelo } from './actores';
import { fichaDe } from './fichas';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { calidad, type Lanza, type Pintor } from './luz';
import { TIPO } from './materia';

const az = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
interface Colgado { c: Cuerpo; L: Lanza; x: number; y: number; z: number; giro: number; /** cuánto se fue de la plomada, en los dos ejes, y a qué velocidad */ a: [number, number]; v: [number, number]; largo: number; quema: number }
/** Qué cuerpo le toca a cada muerto del mapa y en qué postura quedó (el leñador y la pastora se alternan, la de los cuervos es ella). */
const MUERTO: Record<string, { v: string[]; p: string[] }> = { campesino: { v: ['campesino', 'campesina'], p: ['tendido', 'boca_abajo', 'de_lado'] }, con_cuervos: { v: ['campesina'], p: ['tendido'] }, soldado: { v: ['soldado'], p: ['tendido', 'de_lado', 'boca_abajo'] }, flechado: { v: ['flechado'], p: ['boca_abajo'] }, esqueleto: { v: ['seco'], p: ['tendido'] }, boca_abajo: { v: ['seco'], p: ['boca_abajo'] }, de_rodillas: { v: ['seco'], p: ['sentado'] }, sentado: { v: ['seco'], p: ['sentado'] } };
export function grupoDe(id: string, n: string | null, s: number): { g: number; talla: number } { const V = fichaDe(id).variantes as any[] | undefined; if (!V?.length) return { g: 0xffffffff, talla: 1 }; let v = n ? V.find((q) => q.n === n) : null; if (!v) { let r = s * V.reduce((a, q) => a + (q.peso ?? 1), 0); v = V[V.length - 1]; for (const q of V) if ((r -= q.peso ?? 1) <= 0) { v = q; break; } } let g = 1; for (const q of v.grupos as number[]) g |= 1 << q; return { g: g >>> 0, talla: v.talla ?? 1 }; }
export class Muertos3D {
  colgados: Colgado[] = []; tendidos: { c: Cuerpo; L: Lanza; o: ObjZ }[] = []; private lz: Lanza[] = [];
  listo: Promise<void>; constructor(public M: Mundo3D) { this.listo = this.arma(); }
  private pone(md: Modelo, g: number, talla: number, lod = 0): { c: Cuerpo; L: Lanza } { const c = new Cuerpo(md, { tipo: TIPO.cuerpo, grupos: g, talla }); c.o.geometry = vestida(md, lod, g); (c.o as any).boundingSphere = c.esf; const L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 1, g), esf: c.esf } as any as Lanza; this.M.escena.add(c.o); this.lz.push(L); return { c, L }; }
  private async arma() {
    const M = this.M, z = M.z; if (M.colgar.length) { const md = await pedirModelo('colgado'); if (md && !this.fuera) M.colgar.forEach((p, i) => { const s = Math.round(p.x * 31 + p.z * 17), V = (fichaDe('colgado').variantes ?? []) as any[], n = V.length ? V[(i + (z.semilla % V.length)) % V.length].n : null, { g, talla } = grupoDe('colgado', n, az(s, 1)), { c, L } = this.pone(md, g, talla * (0.95 + az(s, 2) * 0.1), M.colgar.length > 14 ? 1 : 0); const k = md.clips.get('mecer')!; c.pon('mecer', 0, az(s, 3) * k.dur, 0.85 + az(s, 4) * 0.3); c.x = p.x; c.y = p.y; c.z = p.z; const giro = Math.PI / 4 + (az(s, 5) - 0.5) * 2.4; c.giro = giro; c.paso(0.016, { tela: true, viento: [0, 0] }); this.colgados.push({ c, L, x: p.x, y: p.y, z: p.z, giro, a: [0, 0], v: [0, 0], largo: 3.25 * 2.19 * talla, quema: 0 }); }); }
    const L = z.objetos.filter((o) => /^(par_cadaver|sed_cuerpo_seco)$/.test(o.id)); if (L.length) { const md = await pedirModelo('cadaver'); if (md && !this.fuera) L.forEach((o) => this.tiende(o, md)); }
    this.entra(this.P);
  }
  private tiende(o: ObjZ, md: Modelo) {
    const M = this.M, s = Math.round(o.cx * 131 + o.cy * 71), q = MUERTO[o.v] ?? MUERTO.campesino, v = q.v[Math.floor(az(s, 1) * q.v.length)], F = fichaDe('cadaver'), { g, talla } = grupoDe('cadaver', v, 0), pose = q.p[Math.floor(az(s, 4) * q.p.length)];
    const { c, L } = this.pone(md, g, talla * (0.96 + az(s, 2) * 0.08)), x = o.cx + 0.5, w = o.cy + 0.5, gi = (c.giro = az(s, 3) * 6.283), sg = Math.sin(gi), cg = Math.cos(gi), r = 1.3, al = (dx: number, dz: number) => M.altura(x + dx, w + dz);
    c.x = x; c.z = w; c.y = al(0, 0); c.cuesta = Math.atan2(al(sg * r, cg * r) - al(-sg * r, -cg * r), 2 * r); c.cuestaL = Math.atan2(al(cg * r, -sg * r) - al(-cg * r, sg * r), 2 * r); // (se acuesta en la pendiente de su pedazo de tierra)
    c.pon(md.clips.has(pose) ? pose : 'tendido', 0); c.paso(0.016, { tela: false, t: null }); const seca = ((F.sinSangre ?? []) as string[]).includes(v); c.u.uEstados.value.set(0, 0, 0, seca ? 0 : 0.35); if (!seca) M.estado.sangra(x, w, 0.75 + az(s, 6) * 0.4, 0.5); this.tendidos.push({ c, L, o });
  }
  private P: Pintor | null = null; private fuera = false;
  entra(p: Pintor | null) { if (!p) return; this.P = p; for (const l of this.lz) if (!p.lanzan.includes(l)) p.lanzan.push(l); }
  paso(dt: number, j: Juego, M: Mundo3D) {
    const H = j.heroe, vi = M.vientoAhora, so = M.poder.soplos;
    for (const q of this.colgados) { const d = Math.abs(q.x - H.x) + Math.abs(q.z - H.y), cerca = d < (M.vistaCine ? 60 : 30); q.c.o.visible = cerca; if (!cerca) continue;
      // el péndulo: vuelve a la plomada despacio (es largo y pesado), el viento lo lleva y lo que explota lo empuja
      const w2 = 21 / q.largo; for (let e = 0; e < 2; e++) { const emp = (e ? vi[1] : vi[0]) * 0.1 * (1 + 0.5 * Math.sin(M.tiempo * 0.9 + q.x)); q.v[e] += (-w2 * q.a[e] - q.v[e] * 0.32 + emp * 0.35) * dt; } for (const s of so) if (s.t < 0.06) { const dx = q.x - s.x, dz = q.z - s.z, l = Math.hypot(dx, dz) || 1, f = Math.max(0, 1 - l / (s.r * 1.6)); q.v[0] += (dx / l) * f * 1.5; q.v[1] += (dz / l) * f * 1.5; } for (let e = 0; e < 2; e++) q.a[e] = Math.max(-1.2, Math.min(1.2, q.a[e] + q.v[e] * dt));
      const c = q.c, s0 = Math.sin(c.giro), c0 = Math.cos(c.giro); c.giro = q.giro + Math.sin(M.tiempo * 0.21 + q.z) * 0.22; /* los pies van hacia (a0, a1): inclina los lleva atrás o adelante, ladeo a los lados */ c.inclina = -(q.a[0] * s0 + q.a[1] * c0); c.ladeo = q.a[0] * c0 - q.a[1] * s0; c.paso(dt, { vx: 0, vz: 0, viento: [vi[0] * 2, vi[1] * 2], tela: d < (calidad.movil ? 16 : 26), t: null }); }
    for (const q of this.tendidos) q.c.o.visible = Math.abs(q.c.x - H.x) + Math.abs(q.c.z - H.y) < (M.vistaCine ? 60 : 34);
  }
  tira() { this.fuera = true; for (const l of this.lz) this.M.escena.remove(l.o); for (const q of [...this.colgados, ...this.tendidos]) q.c.tira(); if (this.P) this.P.lanzan = this.P.lanzan.filter((l) => !this.lz.includes(l)); }
}
void T;
