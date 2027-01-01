// El Halcón de la ceniza junto al fuego donde se elige (elige3d.ts, 1 ene 2027): posado en la rama que ella clavó, mira a quien uno mira, se acomoda las plumas, a Thor lo mira para abajo, y cuando la eligen a ella sale antes que nadie.
// Es el mismo cuerpo de halcon_vivo.ts, pero acá no hay pelea ni lógica: solo estar. `__sinHalconHogar` lo quita.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { pedirModelo } from './actores';
import { TIPO } from './materia';
import { Sonido } from '../audio/sonido';
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { pintorDe } from './poderes_alquimista3d_b';
import BANCO from './caza_c_banco.json';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), va = (x: number, a: number, k: number, dt: number) => x + (a - x) * (1 - Math.exp(-k * dt)), giroA = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const V = new T.Vector3();
export class HalconHogar {
  c: Cuerpo; private L: any; private e: 'posado' | 'sale' | 'vuela' = 'posado'; private t = 0; private x: number; private y: number; private z: number; private giro: number; private vy = 0; private sp = 0; private gusto = 3; private parp = 1.5; private cie = 9; private bajo = 0; private antes = 0; private clip = ''; private miro = { t: 0, G: 0, A: 0, g: 0, a: 0, quien: 0 };
  static async trae(M: Mundo3D, raiz: string, x: number, y: number, z: number, giro: number) { if ((globalThis as any).__sinHalconHogar) return null; const md = await pedirModelo('halcon'); if (!md) return null; void sumaGrupo('caza_c', raiz + 'sonido/caza_c.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(['hc_grito', 'hc_kek', 'hc_ala', 'hc_sacude', 'hc_cascabel'], 2)); return new HalconHogar(M, md, x, y, z, giro); }
  constructor(private M: Mundo3D, md: Modelo, private px: number, private py: number, private pz: number, private pg: number) {
    this.c = new Cuerpo(md, { tipo: TIPO.cuerpo, talla: 1.06, tinte: [0.56, 0.55, 0.57] /* (al lado del fuego la ceniza clara quedaba blanca) */ }); this.x = px; this.y = py; this.z = pz; this.giro = pg; (this.c.o as any).boundingSphere = this.c.esf; this.L = { o: this.c.o, m: this.c.m, s: this.c.s, gs: vestida(md, 1, 1), esf: this.c.esf }; const ip = md.ix.get('parpado')!; this.c.toca = (L) => { this.bajo = lim((2 * Math.asin(lim(L[ip * 4], -1, 1)) * 57.3) / 70); }; M.escena.add(this.c.o); pintorDe().lanzan.push(this.L); this.c.pon('posado', 0, R() * 4); (this.c.u.uAla.value as T.Vector4).set(0.38, 0, 0, 0);
  }
  private son(id: string, vol: number, tono = 1) { if (enBanco(id)) try { Sonido.efecto(id, { vol, tono: tono * rnd(0.96, 1.05), pan: -0.35 }); } catch { /* sin sonido */ } }
  private ceniza(n: number, f: number) { for (let i = 0; i < n; i++) { const g = rnd(0.05, 0.16), br = R() < 0.3; this.M.motas.echa({ x: this.x + rnd(-0.3, 0.3), y: this.y + rnd(0.1, 0.9), z: this.z + rnd(-0.3, 0.3), vx: rnd(-1, 1) * f, vy: rnd(-0.1, 0.9) * f, vz: rnd(-1, 1) * f, dur: rnd(0.9, 2.2), r: br ? 5 : g, g: br ? 1.6 : g, b: br ? 0.3 : g, ta: br ? 0.022 : rnd(0.02, 0.045), gr: br ? 0.5 : 0.7, roce: 2.2, cl: br ? 0 : 1, rebota: 0 }); } }
  /** `mira`: los ojos de quien mira la pantalla o el que se está mirando. `thor`: dónde está echado. `sale`: segundos desde que la eligieron a ella (-1, no). `hacia`: para dónde se va. */
  paso(dt: number, mira: T.Vector3, thor: { x: number; y: number } | null, sale: number, hacia: number) {
    const c = this.c, q = this.miro, U = c.u.uAla.value as T.Vector4; this.t += dt; let n = c.arriba.c.n;
    if (this.e !== 'posado' && sale < 0) { this.e = 'posado'; this.x = this.px; this.y = this.py; this.z = this.pz; this.giro = this.pg; c.ladeo = c.inclina = 0; c.o.visible = true; c.pon('posado', 0); n = 'posado'; }
    if (this.e === 'posado') {
      if ((q.t -= dt) <= 0) { q.t = rnd(0.4, 2.4); q.quien = sale >= 0 ? 0 : R() < 0.6 ? 0 : thor && R() < 0.4 ? 1 : 2; const a = q.quien === 1 ? V.set(thor!.x, this.M.altura(thor!.x, thor!.y) + 1, thor!.y) : q.quien === 2 ? V.set(this.x + rnd(-6, 6), this.y + rnd(-2, 1), this.z + rnd(-6, 6)) : V.copy(mira), d = Math.max(0.6, Math.hypot(a.x - this.x, a.z - this.z)); q.G = lim(giroA(this.giro, Math.atan2(a.x - this.x, a.z - this.z)), -1.8, 1.8); q.A = lim(Math.atan2(a.y - this.y - 1, d), -0.9, 0.4); }
      if (sale < 0 && n === 'posado' && (this.gusto -= dt) <= 0) { const k = R(); if (thor && k < 0.34) { q.G = lim(giroA(this.giro, Math.atan2(thor.x - this.x, thor.y - this.z)), -1.9, 1.9); q.A = -0.35; q.t = 1.5; c.pon('desprecio', 0.1); } else if (k < 0.9) c.pon('acicala', 0.2); else { c.pon('chilla', 0.1); this.son('hc_kek', 0.3); } this.gusto = rnd(6, 13); } else if (n !== 'posado' && c.acabo) c.pon('posado', 0.15, R() * 4);
      // la oye colgarse el arco y ya sabe: abre las alas y se va por delante
      if (sale > 0.9) { this.e = 'sale'; this.t = 0; this.vy = 0; this.sp = 0; c.pon('despega', 0.06, 0, 1.1); this.son('hc_cascabel', 0.5); this.son('hc_ala', 0.5); }
    } else {
      const k = this.t; if (this.e === 'sale' && k > 0.24) { this.e = 'vuela'; this.vy = 3.4; this.ceniza(12, 1); this.son('hc_grito', 0.55); }
      this.giro += giroA(this.giro, hacia) * (1 - Math.exp(-dt * (this.e === 'sale' ? 7 : 3))); if (this.e === 'vuela') { if (c.acabo && n === 'despega') c.pon('volar', 0.05, 0, 1.15); this.sp = 2.2 + Math.min(1.2, k - 0.24) * 5; this.vy = va(this.vy, 0.9, 2.4, dt); this.x += Math.sin(this.giro) * this.sp * dt; this.z += Math.cos(this.giro) * this.sp * dt; this.y += this.vy * dt; c.ladeo = va(c.ladeo, lim(giroA(this.giro, hacia) * 0.9, -0.7, 0.7), 8, dt); c.inclina = va(c.inclina, lim(-Math.atan2(this.vy, Math.max(this.sp, 2)) * 0.8, -0.7, 0.7), 8, dt); if (R() < dt * 16) this.ceniza(1, 0.5); if (k > 3.5) c.o.visible = false; }
    }
    q.g = va(q.g, q.G, 16, dt); q.a = va(q.a, q.A, 16, dt); const w = this.e !== 'posado' ? 0 : n === 'posado' ? 1 : n === 'desprecio' ? (c.arriba.t < 1.4 ? 0.9 : 0) : 0; c.mira = w ? { giro: q.g, alza: q.a, w } : null;
    this.cie += dt; if ((this.parp -= dt) <= 0) { this.parp = rnd(1.8, 6.5); this.cie = 0; } U.z = Math.max(this.cie < 0.16 ? Math.sin((this.cie / 0.16) * Math.PI) : 0, this.bajo); U.x = va(U.x, this.e === 'posado' ? 0.38 : 0.62, 5, dt);
    c.x = this.x; c.y = this.y; c.z = this.z; c.giro = this.giro; const vi = this.M.vientoAhora; c.paso(dt, { vx: this.e === 'vuela' ? Math.sin(this.giro) * this.sp : 0, vz: this.e === 'vuela' ? Math.cos(this.giro) * this.sp : 0, viento: [vi[0] * 0.5, vi[1] * 0.5], tela: true, t: null });
    // cuando se sacude suelta ceniza, y suena
    const b = c.arriba.t, s = c.arriba.c.ev?.sacude; n = c.arriba.c.n; if (s !== undefined && n === this.clip && this.antes < s && b >= s) { this.ceniza(9, 0.9); this.son('hc_sacude', 0.3); } this.clip = n; this.antes = b;
    if (this.e === 'posado' && R() < dt * 1.3) this.ceniza(1, 0.25);
  }
  tira() { this.c.o.parent?.remove(this.c.o); const L = pintorDe()?.lanzan, i = L ? L.indexOf(this.L) : -1; if (i >= 0) L.splice(i, 1); this.c.tira(); }
}
