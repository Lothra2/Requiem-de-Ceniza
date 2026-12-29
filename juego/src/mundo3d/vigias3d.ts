// Los que vigilan el campo: los espantapájaros clavados en el pasto. Se mecen con la ráfaga, y cuando nadie los mira (o en lo que dura un relámpago) la cabeza de saco se vuelve hacia ti. Lo que explota cerca los arranca, y arden como lo que son: paja.
import type { Juego } from '../juego/mundo';
import { sonarEn } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import { pedirModelo } from './actores';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { calidad, type Lanza, type Luz, type Pintor } from './luz';
import { TIPO } from './materia';
import { DE } from './solidos';
import { NUBE } from './volumen';
import { grupoDe } from './muertos3d';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), KM = () => (calidad.movil ? 0.5 : 1);
const az = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ESPANTO = /^(hor_empalado|campo_espantapajaros)$/;
interface Espanto { c: Cuerpo; L: Lanza; o: ObjZ; x: number; y: number; z: number; giro: number; /** cuánto se fue de lo derecho, a qué velocidad y hacia dónde */ a: number; va: number; dx: number; dz: number; cae: boolean; /** la cabeza: cuánto se volvió y cuánto la alzó */ mg: number; al: number; /** le quedan segundos ardiendo, y cuánto se quemó */ arde: number; q: number; sac: number; vistos: WeakSet<object>; humo: number }
export class Vigias3D {
  espantos: Espanto[] = []; private lz: Lanza[] = []; private P: Pintor | null = null; private fuera = false; private j: Juego | null = null;
  listo: Promise<void>; constructor(public M: Mundo3D) { this.listo = this.arma(); }
  private async arma() { const L = this.M.z.objetos.filter((o) => ESPANTO.test(o.id)); if (L.length) { const md = await pedirModelo('espantapajaros'); if (md && !this.fuera) for (const o of L) this.planta(o, md); } this.entra(this.P); }
  planta(o: ObjZ, md: Modelo) {
    const M = this.M, s = Math.round(o.cx * 97 + o.cy * 57), { g, talla } = grupoDe('espantapajaros', /roto|uno/.test(o.v) || az(s, 1) < 0.2 ? 'roto' : 'entero', 0), c = new Cuerpo(md, { tipo: TIPO.cuerpo, grupos: g, talla: talla * (0.97 + az(s, 2) * 0.08) }); c.o.geometry = vestida(md, 0, g); (c.o as any).boundingSphere = c.esf;
    const L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 1, g), esf: c.esf } as any as Lanza; M.escena.add(c.o); this.lz.push(L); const x = o.cx + 0.5, z = o.cy + 0.5, y = M.altura(x, z) - 0.06, mira = (o.dato as any)?.mira as [number, number] | undefined, giro = mira ? Math.atan2(mira[0] - x, mira[1] - z) + (az(s, 3) - 0.5) * 0.2 : Math.PI / 4 + (az(s, 3) - 0.5) * 1.5; c.x = x; c.y = y; c.z = z; c.giro = giro; c.pon('quieto', 0, az(s, 4) * 6, 0.9 + az(s, 5) * 0.2); c.paso(0.016, { tela: true, viento: [0, 0] });
    this.espantos.push({ c, L, o, x, y, z, giro, a: (az(s, 6) - 0.5) * 0.1, va: 0, dx: 1, dz: 0, cae: false, mg: 0, al: 0, arde: 0, q: 0, sac: 3 + az(s, 7) * 14, vistos: new WeakSet(), humo: 0 });
  }
  entra(p: Pintor | null) { if (!p) return; this.P = p; for (const l of this.lz) if (!p.lanzan.includes(l)) p.lanzan.push(l); }
  private son(id: string, x: number, z: number, vol: number, tono = 1) { const j = this.j; if (!j || Math.hypot(x - j.heroe.x, z - j.heroe.y) > 20) return; try { sonarEn(j, id, x, z, vol, tono); } catch { /* sin sonido */ } }
  private paja(q: Espanto, n: number, f: number, dx = 0, dz = 0) { for (let i = 0, N = Math.ceil(n * KM()); i < N; i++) { const k = rnd(0.75, 1.15); this.M.motas.echa({ x: q.x + rnd(-0.5, 0.5), y: q.y + rnd(1.4, 4), z: q.z + rnd(-0.5, 0.5), vx: rnd(-1, 1) * f + dx * f, vy: rnd(0.2, 1.1) * f, vz: rnd(-1, 1) * f + dz * f, dur: rnd(1.2, 2.6), r: 0.46 * k, g: 0.36 * k, b: 0.17 * k, ta: 0.034, gr: 5, roce: 1.6, cl: 1, rebota: 0.1 }); } }
  paso(dt: number, j: Juego, M: Mundo3D) {
    this.j = j; const H = j.heroe, vi = M.vientoAhora, so = M.poder.soplos, ray = M.destello, ll = M.llamas;
    for (const q of this.espantos) {
      const lx = H.x - q.x, lz = H.y - q.z, d = Math.hypot(lx, lz), c = q.c, ve = d < (M.vistaCine ? 60 : 32); c.o.visible = ve; if (!ve) continue;
      // lo que explota cerca lo sacude o lo arranca de cuajo
      for (const s of so) if (!q.vistos.has(s) && s.t < 0.25) { const ex = q.x - s.x, ez = q.z - s.z, l = Math.hypot(ex, ez), r = s.r * 1.1 + 0.5; if (l > r) continue; q.vistos.add(s); const f = 1 - l / r; if (!q.cae) { q.dx = l > 0.1 ? ex / l : 0.7; q.dz = l > 0.1 ? ez / l : 0.7; q.a = Math.abs(q.a); q.va += 1.2 + f * 3.4; if (f * s.r > 0.9) { q.cae = true; M.poder.sol.revienta(q.x, q.y + 0.3, q.z, Math.round(5 * KM() + 2), DE.madera, 3.4, 0.07, { dur: 14 }); this.son('s_madera', q.x, q.z, 0.6, 0.86); } } else q.va += f * 0.8; this.paja(q, 10 + f * 26, 2.4 + f * 2.6, q.dx * 0.7, q.dz * 0.7); }
      if (q.cae) { const tope = 1.47 - Math.atan2(M.altura(q.x + q.dx * 3, q.z + q.dz * 3) - q.y, 3); q.va += (7 * Math.sin(Math.max(0.06, q.a)) - 0.35 * q.va) * dt; q.a += q.va * dt; if (q.a > tope) { q.a = tope; if (q.va > 1) { M.poder.nubes.echa({ x: q.x + q.dx * 2.4, y: M.altura(q.x + q.dx * 2.4, q.z + q.dz * 2.4) + 0.2, z: q.z + q.dz * 2.4, r: 0.7, dur: 0.9, cl: NUBE.polvo, k: 0.6, crece: 0.9, vy: 0.5 }); this.paja(q, 8, 1.6); this.son('s_madera', q.x, q.z, 0.42, 0.62); q.va *= -0.22; } else q.va = 0; } }
      else { q.va += (-64 * q.a - 3.2 * q.va + ((vi[0] * q.dx + vi[1] * q.dz) * 0.5 * Math.sin(M.tiempo * 1.3 + q.x)) * 0.4) * dt; q.a += q.va * dt; }
      { const s0 = Math.sin(c.giro), c0 = Math.cos(c.giro); c.inclina = (q.dx * s0 + q.dz * c0) * q.a; c.ladeo = -(q.dx * c0 - q.dz * s0) * q.a; }
      // la cabeza: se vuelve cuando no lo miras, o de golpe con el relámpago
      if (!q.cae && q.q < 0.3 && d < 11 && !M.vistaCine) { const h = M.heroe, teMira = h ? (-Math.sin(h.giro) * lx - Math.cos(h.giro) * lz) / (d || 1) > 0.3 : false; let g = Math.atan2(lx, lz) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); g = Math.max(-1.3, Math.min(1.3, g)); if (ray > 0.35) { q.mg += (g - q.mg) * Math.min(1, dt * 16); q.al += (1 - q.al) * Math.min(1, dt * 16); } else if (!teMira) { q.mg += Math.max(-dt * 0.5, Math.min(dt * 0.5, g - q.mg)); q.al = Math.min(1, q.al + dt * 0.45); } } else q.al = Math.max(0, q.al - dt * 0.4);
      c.mira = Math.abs(q.mg) > 0.01 || q.al > 0.01 ? { giro: q.mg / 0.48, alza: (q.al * 0.5) / 0.48, w: 1 } : null;
      if ((q.sac -= dt) < 0 && !q.cae) { q.sac = rnd(9, 26); if (c.md.clips.has('sacudon')) { c.pon('sacudon', 0.1); this.son('s_hojas', q.x, q.z, 0.16, 0.8); } } else if (c.arriba.c.n === 'sacudon' && c.arriba.t > c.arriba.c.dur - 0.12) c.pon('quieto', 0.3, R() * 6);
      // prende con el fuego del pasto o con lo que le tiren, y queda el palo negro
      if (q.arde <= 0 && q.q < 0.2 && (M.estado.fuegoEn(q.x, q.z) > 0.2 || M.estado.fuegoEn(q.x + 0.5, q.z + 0.3) > 0.2 || M.estado.fuegoEn(q.x - 0.4, q.z - 0.4) > 0.2)) { q.arde = 11; this.son('fuego_lanzar', q.x, q.z, 0.34, 0.78); }
      if (q.arde > 0) { q.arde -= dt; q.q = Math.min(1, q.q + dt / 6.5); const f = Math.min(1, (11 - q.arde) * 0.9) * Math.min(1, q.arde / 3); for (const [i, h] of ['cabeza', 'cruz', 'tela_s0_2', 'tela_s3_2', 'tela_s6_1', 'pelvis', 'cuelga_mano_l_1'].entries()) { if (!c.md.ix.has(h)) continue; const p = c.hueso(h); ll.pon(p.x, p.y - 0.25, p.z, (0.32 + (i % 3) * 0.1) * f + 0.05, (i * 0.31 + q.x) % 1, 0, 1); } if (R() < dt * 16) { const p = c.hueso(R() < 0.5 ? 'cabeza' : 'cruz'); M.motas.echa({ x: p.x, y: p.y, z: p.z, vx: vi[0] * 1.2 + rnd(-0.5, 0.5), vy: rnd(1.4, 3.6), vz: vi[1] * 1.2 + rnd(-0.5, 0.5), dur: rnd(0.8, 2), r: 5, g: 1.7, b: 0.35, ta: 0.025, gr: -0.7, roce: 0.6 }); } if (!q.cae && q.arde < 3.4) { q.cae = true; q.va = 0.5; const g = R() * 6.283; q.dx = Math.cos(g); q.dz = Math.sin(g); } if (R() < dt * 2) M.estado.quema(q.x, q.z, 0.5, 0.5); }
      c.u.uEstados.value.set(q.q, 0, 0, 0); c.paso(dt, { vx: 0, vz: 0, viento: [vi[0] * 2.2, vi[1] * 2.2], tela: d < (calidad.movil ? 14 : 24), t: null });
    }
  }
  luces(L: Luz[]) { for (const q of this.espantos) if (q.arde > 0 && q.c.o.visible) { const k = Math.min(1, (11 - q.arde) * 0.9) * Math.min(1, q.arde / 3); L.push({ x: q.x + q.dx * Math.sin(q.a) * 2.4, y: q.y + Math.cos(q.a) * 3 + 0.8, z: q.z + q.dz * Math.sin(q.a) * 2.4, r: 13, c: [11 * k, 4.2 * k, 0.9 * k], sombra: 6 * k, baile: 1.4, id: 820 + Math.round(q.x) }); } }
  tira() { this.fuera = true; for (const l of this.lz) this.M.escena.remove(l.o); for (const q of this.espantos) q.c.tira(); if (this.P) this.P.lanzan = this.P.lanzan.filter((l) => !this.lz.includes(l)); }
}
