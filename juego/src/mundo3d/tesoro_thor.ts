// Thor busca tesoros (29 dic 2026; Rick: «haz Thor…»). Paseando sin pelear, a Thor le llega un olor: baja la nariz, levanta la cabeza, te ladra y sale corriendo. No te deja atrás: si te quedas lejos se para, se da vuelta y te vuelve a ladrar.
// Al llegar anda con la nariz al piso, escarba con las dos manos (la tierra le sale por detrás) y del hoyo salta el oro, y a veces algo mejor. Si aparece un enemigo lo deja para después, y si no lo sigues se devuelve. El primero de la
// sesión llega pronto, los demás cada tres a cinco minutos de andar (parado no cuenta). En la partida solo entra `thor.tesoros`, cuántos lleva. `__sinOlfato` lo quita. mundo.ts lo llama cuando Thor no pelea (`__thor3`).
import { sumaGrupo } from '../audio/banco';
import { crearObjeto, sirveA } from '../juego/objetos';
import { dirDe, msg, soltar, sonarEn, thorDe, type Juego, type Monstruo } from '../juego/mundo';
import { buscarCamino } from '../mundo/zona';
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { Movil } from './guion3d';
import { calidad, type Pintor } from './luz';
import { Cantero, type V3 } from './moldes3d';
import { VA_SOLO } from './reglas';
import { DE } from './solidos';
import { NUBE } from './volumen';
import BANCO from './thor_banco.json';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Donde el piso se deja escarbar: los campos, el bosque, el camposanto, las cuevas, las minas y la arena. En losas y mármol no. */
const BLANDO = /paramo|bosque|cementerio|guarida|pastor|mina|dunas|ruinas|oasis_muerto|escarabajos/, ARENA = /^a2_/;

/** El hoyo: el fondo oscuro, el borde levantado y el montón que le queda atrás. */
function hoyo(arena: boolean): Cantero {
  const k = new Cantero(8901), c: V3 = arena ? [176, 138, 90] : [84, 62, 44], os: V3 = arena ? [74, 50, 30] : [26, 18, 13], S = 15; k.usa(0, os); k.asp = 235; const A = (i: number, r: number, y: number): V3 => [Math.cos((i / S) * 6.2832) * r * (1 + 0.13 * Math.sin(i * 2.7)), y, Math.sin((i / S) * 6.2832) * r * (1 + 0.13 * Math.cos(i * 1.9))];
  for (let i = 0; i < S; i++) k.cara([[0, 0.035, 0], A(i, 0.52, 0.05), A(i + 1, 0.52, 0.05)], [0, 1, 0]);
  const F: [number, number, number][] = [[0.52, 0.05, 0.8], [0.66, 0.2, 1], [0.9, 0.17, 0.95], [1.22, -0.03, 0.8]]; for (let q = 0; q < 3; q++) for (let i = 0; i < S; i++) { const [r0, y0, t0] = F[q], [r1, y1] = F[q + 1], b = (n: number) => 0.8 + 0.42 * Math.abs(Math.sin(n * 3.7)); k.usa(0, [c[0] * t0, c[1] * t0, c[2] * t0]); k.asp = 240; k.cara([A(i, r0, y0 * b(i)), A(i, r1, y1 * b(i)), A(i + 1, r1, y1 * b((i + 1) % S)), A(i + 1, r0, y0 * b((i + 1) % S))]); }
  for (let i = 0; i < 16; i++) { const a = k.R() * 6.283, r = 0.75 + k.R() * 0.8, l = 0.07 + k.R() * 0.12, t = 0.7 + k.R() * 0.4; k.usa(0, [c[0] * t, c[1] * t, c[2] * t]); k.caja(Math.cos(a) * r - l, 0, Math.sin(a) * r - l, Math.cos(a) * r + l, l * 1.3, Math.sin(a) * r + l, { b: l * 0.35 }); } return k;
}
/** Cuánto se camina (el camino viene en tramos rectos, no celda por celda). */
const largo = (m: { x: number; y: number }, c: [number, number][]) => { let x = m.x, y = m.y, l = 0; for (const q of c) { l += Math.hypot(q[0] - x, q[1] - y); x = q[0]; y = q[1]; } return l; };
export class TesoroThor {
  e: 'nada' | 'huele' | 'avisa' | 'guia' | 'espera' | 'rastrea' | 'escarba' | 'contento' = 'nada'; t = 0; X = 0; Z = 0; private ruta: [number, number][] = []; private i = 0; private pelea = 0; private lad = 0; private golpe = 0; private hx = 0; private hz = 0; private esperas = 0; private hoyo: Movil | null = null; private k = 0; private n = 0; private pago = false; private fx = 0; private fz = 1; private vale: boolean;
  constructor(public M: Mundo3D, raiz: string) { const z = M.z; this.vale = !G.__sinOlfato && z.tipo !== 'pueblo' && BLANDO.test(z.id); if (!this.vale) return; void sumaGrupo('thor3', raiz + 'sonido/thor.bin', BANCO as Record<string, number[][]>); this.hoyo = new Movil(M, hoyo(ARENA.test(z.id)).m); this.hoyo.o.visible = false; G.__thor3 = (j: Juego, m: Monstruo, dt: number) => { try { return j.zona === this.M.z && this.anda(j, m, dt); } catch (e) { console.warn('thor3', e); this.suelta(m); return false; } }; G.__tesoro3 = this; }
  entra(p: Pintor | null) { if (p && this.hoyo && !p.lanzan.includes(this.hoyo.L)) p.lanzan.push(this.hoyo.L); }
  tira() { this.hoyo?.tira(); this.hoyo = null; if (G.__tesoro3 === this) { G.__tesoro3 = null; G.__thor3 = undefined; } }
  private suelta(m: Monstruo | null) { this.e = 'nada'; this.t = 0; this.pelea = 0; if (m) { const v = m as any; v.pose3 = v.clip3 = null; v.huele3 = false; } }
  private pon(e: TesoroThor['e'], m: Monstruo) { this.e = e; this.t = 0; const v = m as any; v.pose3 = v.clip3 = null; v.huele3 = false; }
  private ladra(j: Juego, m: Monstruo, vol = 1) { sonarEn(j, 'thor3_ladra', m.x, m.y, vol, rnd(0.96, 1.05)); j.numeros.push({ x: m.x, y: m.y, z: 58, txt: j.idi ? 'Woof!' : '¡Guau!', color: '#ffe2a8', t: 0, grande: true }); }
  /** Va por la ruta, que ya viene por donde se pisa. Verdadero si llegó al final. */
  private corre(m: Monstruo, dt: number, v: number): boolean { const q = m as any, x0 = m.x, y0 = m.y; q.vAct = (q.vAct ?? 0) + (v - (q.vAct ?? 0)) * Math.min(1, dt / 0.25); let d = q.vAct * dt; while (d > 0 && this.i < this.ruta.length) { const p = this.ruta[this.i], l = Math.hypot(p[0] - m.x, p[1] - m.y); if (l <= d) { m.x = p[0]; m.y = p[1]; d -= l; this.i++; } else { m.x += ((p[0] - m.x) / l) * d; m.y += ((p[1] - m.y) / l) * d; d = 0; } } if (Math.hypot(m.x - x0, m.y - y0) > 1e-4) m.dir = dirDe(m.x - x0, m.y - y0); m.acc = (q.vAct > 3 ? 'correr' : 'caminar') as any; return this.i >= this.ruta.length; }
  private mira(m: Monstruo, x: number, y: number) { m.dir = dirDe(x - m.x, y - m.y); }
  private libre(x: number, z: number, r: number) { const q = this.M.z; for (let b = Math.floor(z - r); b <= Math.floor(z + r); b++) for (let a = Math.floor(x - r); a <= Math.floor(x + r); a++) if (a < 2 || b < 2 || a >= q.W - 2 || b >= q.H - 2 || q.bloq[b * q.W + a] !== 0) return false; return true; }
  /** Un sitio donde pueda haber algo: cerca, que se llegue caminando, sin nadie durmiendo encima ni una puerta al lado. */
  private busca(j: Juego, m: Monstruo): boolean {
    const h = j.heroe, z = this.M.z; for (let i = 0; i < 70; i++) { const a = R() * 6.283, r = rnd(10, 18), X = Math.floor(h.x + Math.cos(a) * r) + 0.5, Z = Math.floor(h.y + Math.sin(a) * r) + 0.5; if (!this.libre(X, Z, 1.6)) continue; /* a la vista: nada delante, hacia la cámara */ { let tapa = false; for (let k = 2; k < 7 && !tapa; k++) tapa = z.bloq[Math.floor(Z + k) * z.W + Math.floor(X + k)] !== 0 || z.bloq[Math.floor(Z + k) * z.W + Math.floor(X + k - 1)] !== 0 || z.bloq[Math.floor(Z + k - 1) * z.W + Math.floor(X + k)] !== 0; if (tapa) continue; } if (z.salidas.some((s) => Math.hypot(s.cx - X, s.cy - Z) < 6) || z.objetos.some((o) => { if (!o.tag && VA_SOLO.test(o.id)) return false; const a = o.cx + 0.5 - X, b = o.cy + 0.5 - Z; return Math.hypot(a, b) < 3 + Math.max(o.hw, o.hh) * 0.35 || (a > 0 && b > 0 && a < 6.5 && b < 6.5 && Math.abs(a - b) < 2.2); }) || j.monstruos.some((o) => !o.muerto && !o.dueno && Math.hypot(o.x - X, o.y - Z) < 7)) continue;
      const c = buscarCamino(z, m.x, m.y, X, Z, 5000), u = c && c[c.length - 1], l = c ? largo(m, c) : 0; if (!c || !u || l < 8 || l > 36 || Math.hypot(u[0] - X, u[1] - Z) > 1.6) continue; this.X = X; this.Z = Z; this.ruta = c; this.i = 0; return true; } return false;
  }
  paso(dt: number, j: Juego) {
    if (!this.vale || j.zona !== this.M.z) return; const h = j.heroe, S = ((j as any).olfato3 ??= { prox: 26, n: 0 }) as { prox: number; n: number }, m = thorDe(j); if (this.hoyo?.o.visible && this.e === 'nada' && Math.hypot(h.x - this.X, h.y - this.Z) > 34) this.hoyo.o.visible = false; if (!m || h.muerto) { if (this.e !== 'nada') this.suelta(m); return; }
    const mal = !!(j as any).sinCosto || j.monstruos.some((o) => !o.muerto && !o.dueno && o.estado === 'perseguir' && Math.hypot(o.x - h.x, o.y - h.y) < 14); if (mal) { if (this.pelea <= 0 && this.e !== 'nada') { const e = this.e; this.pon(e === 'contento' ? 'nada' : 'guia', m); } this.pelea = 3; } else if (this.pelea > 0) { this.pelea -= dt; if (this.pelea <= 0 && this.e === 'guia') { const c = buscarCamino(this.M.z, m.x, m.y, this.X, this.Z, 5000); if (!c || largo(m, c) > 46) this.suelta(m); else { this.ruta = c; this.i = 0; } } }
    if (this.e === 'nada') { const a = Math.hypot(h.x - this.hx, h.y - this.hz); this.hx = h.x; this.hz = h.y; if (this.pelea <= 0 && a > dt * 0.8) S.prox -= dt; if (S.prox <= 0 && this.pelea <= 0 && Math.hypot(m.x - h.x, m.y - h.y) < 6) { if (this.busca(j, m)) { this.pon('huele', m); this.pago = false; this.esperas = 0; this.k = 0; if (this.hoyo) this.hoyo.o.visible = false; sonarEn(j, 'thor3_olfatea', m.x, m.y, 1); if ((h.d.thor?.tesoros ?? 0) < 2) msg(j, ['Thor levanta la nariz. Algo huele a enterrado. Síguelo.', 'Thor lifts his nose. Something smells buried. Follow him.'], '#ffe2a8'); } else S.prox = 4; } }
  }
  /** mundo.ts, cuando Thor no tiene con quién pelear: verdadero si aquí se decidió lo que hace. */
  anda(j: Juego, m: Monstruo, dt: number): boolean {
    if (this.e === 'nada' || this.pelea > 0) return false; const h = j.heroe, v = m as any, M = this.M, dh = Math.hypot(h.x - m.x, h.y - m.y), S = (j as any).olfato3, dF = Math.hypot(this.X - m.x, this.Z - m.y); this.t += dt; const quieto = () => { m.acc = 'quieto'; v.vAct = 0; v.sigue = false; };
    switch (this.e) {
      case 'huele': quieto(); v.pose3 = { n: 'huele', t: this.t }; if (this.t > 1.5) { this.pon('avisa', m); this.mira(m, h.x, h.y); v.clip3 = 'ladrar'; this.ladra(j, m); } return true;
      case 'avisa': quieto(); if (this.t > 0.95) this.pon('guia', m); return true;
      case 'guia': {
        if (dh > 8.4) { this.pon('espera', m); this.lad = 0; return true; } if (dF < 4.2) { this.pon('rastrea', m); sonarEn(j, 'thor3_olfatea', m.x, m.y, 0.8); return true; }
        this.corre(m, dt, dh > 5.5 ? 4.4 : 5.9); if (this.t > 16) this.suelta(m); return true;
      }
      case 'espera': quieto(); this.mira(m, h.x, h.y); if ((this.lad -= dt) <= 0) { this.lad = 3; v.clip3 = 'ladrar'; this.esperas++; this.ladra(j, m, 0.9); } else if (this.lad < 2.05) v.clip3 = null; if (dh < 5.2) this.pon('guia', m); else if (this.esperas > 6 || dh > 30) { this.suelta(m); S.prox = 80; } return true;
      case 'rastrea': v.huele3 = true; if (this.corre(m, dt, 1.75) || dF < 1.2 || this.t > 6) { this.pon('escarba', m); this.golpe = 0; this.n = 0; { const y = M.altura(this.X, this.Z); if (dh < 9) M.gracia?.mira(j, this.X, y + 0.9, this.Z, 1.75, 5.2); M.luz(this.X + 1.3, y + 3, this.Z + 1.3, 5.5, [2.6, 2.2, 1.7], 5.6); } const l = dF || 1; this.fx = (this.X - m.x) / l; this.fz = (this.Z - m.y) / l; this.mira(m, this.X, this.Z); } return true;
      case 'escarba': {
        quieto(); v.pose3 = { n: 'escarba', t: this.t }; const D = 3.1, u = Math.min(1, this.t / D), KM = calidad.movil ? 0.6 : 1, y = M.altura(this.X, this.Z), are = ARENA.test(M.z.id); this.k = 0.22 + 0.78 * ss(0, 1, u); this.pinta();
        if ((this.golpe -= dt) <= 0) { this.golpe = 0.19; if (this.n++ % 5 === 0) this.siega(0.5 + this.k * 1.0); sonarEn(j, 'thor3_escarba', this.X, this.Z, 0.9, rnd(0.9, 1.12)); M.poder.sol.revienta(this.X - this.fx * 0.2, y + 0.12, this.Z - this.fz * 0.2, Math.max(1, Math.round(3 * KM)), are ? DE.arena : DE.tierra, 1.6, 0.055, { vx: -this.fx * rnd(1.6, 3.4), vz: -this.fz * rnd(1.6, 3.4), dur: 7 }); if (R() < 0.45) M.poder.nubes.echa({ x: this.X - this.fx * 0.6, y: y + 0.25, z: this.Z - this.fz * 0.6, r: 0.5, dur: 0.9, cl: NUBE.polvo, k: 0.5, crece: 0.9, vy: 0.5 }); }
        if (this.t > D) { this.pon('contento', m); this.paga(j, m); } return true;
      }
      case 'contento': quieto(); this.mira(m, h.x, h.y); v.clip3 = this.t < 0.9 ? 'ladrar' : 'contento'; if (this.t > 3.4) this.suelta(m); return true;
    }
    return false;
  }
  /** El pasto de encima vuela con las primeras manotadas (como debajo de los cofres). */
  private siega(r: number) { const h = this.M.hierba; if (!h) return; for (const q of h.mallas) { const at = q.geometry.getAttribute('sitio') as T.BufferAttribute | undefined, a = at?.array as Float32Array | undefined, e = q.geometry.boundingSphere; if (!at || !a?.length || (e && Math.hypot(e.center.x - this.X, e.center.z - this.Z) > e.radius + 3)) continue; let toca = false; for (let i = 0; i < a.length; i += 4) { const d = Math.hypot(a[i] - this.X, a[i + 2] - this.Z); if (d < r && a[i + 3] > 0) { a[i + 3] = 0; toca = true; } } if (toca) at.needsUpdate = true; } }
  private s = new T.Vector3(); private pinta() { const q = this.hoyo; if (!q) return; q.o.visible = true; q.pon(this.X, this.M.altura(this.X, this.Z) + 0.01, this.Z, this.X * 1.7); q.o.matrix.scale(this.s.set(this.k, 0.4 + 0.6 * this.k, this.k)); q.o.matrixWorld.copy(q.o.matrix); }
  /** Lo que había: oro que salta del hoyo, y según la suerte algo para tu clase. De vez en cuando es solo un hueso, y es suyo. */
  private paga(j: Juego, m: Monstruo) {
    if (this.pago) return; this.pago = true; const h = j.heroe, M = this.M, t = (h.d.thor ??= {}) as { tesoros?: number }, n = t.tesoros ?? 0, S = (j as any).olfato3, nv = Math.max(M.z.nivel ?? 1, h.d.nivel), y = M.altura(this.X, this.Z); t.tesoros = n + 1; S.n++; S.prox = rnd(170, 290); this.ladra(j, m);
    if (n > 1 && R() < 0.16) { M.poder.sol.revienta(this.X, y + 0.3, this.Z, 2, DE.hueso, 3.4, 0.16, { dur: 20 }); msg(j, ['Un hueso. Thor lo mira como si fuera oro. Es suyo.', 'A bone. Thor looks at it as if it were gold. It is his.'], '#ffe2a8'); soltar(j, this.X, this.Z, [{ oro: Math.round(8 + nv * 2) }]); return; }
    const L: any[] = Array.from({ length: 3 }, () => ({ oro: Math.round((10 + nv * 3.4) * rnd(0.8, 1.5)) })), q = R(), rz = n === 0 ? 'raro' : q < 0.03 ? 'unico' : q < 0.24 ? 'raro' : q < 0.62 ? 'magico' : null; if (rz) { const ob = crearObjeto(nv, rz as any, sirveA(h.d.clase)); if (ob) L.push({ obj: ob }); } soltar(j, this.X, this.Z, L);
    M.luz(this.X, y + 1.1, this.Z, 6, [7, 4.6, 1.8], 0.9, 5); M.poder.chispas(this.X, y + 0.4, this.Z, 26, 4.2, [7, 4.4, 1.4], { sube: 3, dur: 0.9 }); if (n < 2) msg(j, ['Thor desenterró algo. Te mira esperando que le digas que es buen perro.', 'Thor dug something up. He looks at you, waiting to be told he is a good dog.'], '#ffe2a8');
  }
}
