// La sombra que Khamer-Ul vendió, de vuelta y suelta: en la última parte de su pelea sale del piso, se para con su misma forma y camina hacia ti despacio (juego/jefe_khamer.ts, el hijo `acecho`). Es un cuerpo de verdad, el mismo de él
// hecho hueco: ni oro ni lino, el canto que le humea violeta y dos monedas por ojos. Sale de un charco negro, se hunde en él cuando te alcanza, y va borrando la luz que pisa.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Hijo } from '../juego/jefes';
import { Viva } from '../render/jefes3d/khamer';
import { AM, type Entrada } from '../render/jefes3d/tipos';
import type * as T from 'three';
import type { Mundo3D } from './escena3d';
import type { Khamer3D } from './khamer3d';
import type { Molde3 } from './cuerpo_fj';
import { CuerpoKhamer } from './cuerpo_khamer';
import { calidad } from './luz';
import { PUNTOS_ALTO } from './medidas';
import { NUBE } from './volumen';
import { EST } from './avisos_khamer';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), TAU = Math.PI * 2, PM3 = 1 / AM, cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sua = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export class AcechoKhamer {
  c: CuerpoKhamer | null = null; A: Viva | null = null; private h: Hijo | null = null; private g = 0; private t = 0; private x = 0; private z = 0; private deja = 0; private debe = 0; private vent = 0;
  constructor(public M: Mundo3D, public kh: Khamer3D) {}
  viste(md: Molde3, ruido: T.Texture) { if (this.c) return; this.A = new Viva(md.m); this.c = new CuerpoKhamer(md, this.A.c.H, ruido, calidad.movil ? 2 : 1, PM3, { sombra: true }); this.c.o.visible = false; this.M.escena.add(this.c.o); }
  guarda() { if (this.c) this.c.o.visible = false; this.h = null; }
  /** Se dibuja una vez, debajo del piso, mientras carga: la tarjeta arma su programa antes de la pelea. */
  calienta(m: Monstruo) { const c = this.c; if (!c || this.h) return; c.o.visible = true; c.u.uDonde.value.x = this.M.altura(m.x, m.y) - 12; c.sube(m.x, 0, m.y, 40); }
  tira() { if (this.c) { this.M.escena.remove(this.c.o); this.c.tira(); this.c = null; } }
  paso(dt: number, j: Juego, m: Monstruo, e: Estado | null) {
    const c = this.c, A = this.A; if (!c || !A) return; const h = (!m.muerto && e?.hijos.find((q) => q.k === 'acecho')) || null; if (!h) { this.guarda(); this.traza(null); return; }
    if (h !== this.h) { this.h = h; A.reiniciar(); this.x = h.x; this.z = h.y; this.t = 0; this.g = (Math.atan2(j.heroe.y - h.y, j.heroe.x - h.x) * 180) / Math.PI; }
    const M = this.M, P = M.poder, H = j.heroe, dx = h.x - this.x, dz = h.y - this.z, v = Math.hypot(dx, dz) / Math.max(dt, 1e-3), y = M.altura(h.x, h.y), sale = sua(0.05, h.aviso, h.t), hu = h.hecho ? cl((h.dur - h.t) / 0.5) : 1, k = Math.min(sale, hu); this.x = h.x; this.z = h.y; this.t += dt;
    let d = (((Math.atan2(H.y - h.y, H.x - h.x) * 180) / Math.PI - this.g + 540) % 360) - 180; this.g += d * (1 - Math.exp(-dt * 5)); d = Math.hypot(H.x - h.x, H.y - h.y); const agarra = h.hecho || (d < 2.6 && h.t > h.aviso);
    const en: Entrada = { t: j.t + 40, dt: cl(dt, 0, 0.1), x: h.x * AM, y: h.y * AM, g: this.g, acc: v > 0.25 ? 'caminar' : 'quieto', u: 0, ta: this.t, dur: 0, golpeEn: 0, fase: 2, vida: 1, at: agarra ? { id: 'sombra', fase: h.hecho ? 'accion' : 'aviso', t: h.hecho ? 0.3 * (1 - hu) + 0.12 : 0.75, dur: h.hecho ? 0.3 : 1.2 } : null, trans: 0, vul: 0, rodillas: false, golpe: null, muerto: false, tm: 0, alto: 0, hx: H.x * AM, hy: H.y * AM }; const S = A.paso(en);
    // sale del piso entera, con un borrón en los pies: lo que todavía está debajo no se ve
    c.o.visible = true; c.u.uDonde.value.x = y - (1 - k) * 7.4; c.u.uCorta.value.set(y + 0.02, 1); c.u.uDes.value = h.hecho ? 0.55 * (1 - hu) : 0.32 * (1 - sua(0, h.aviso + 0.25, h.t)); c.sube(h.x, y + S.centro[2] * PM3 * k, h.y, 5.6);
    /* (si te tapa, se le abre un hueco: es lo más negro de la sala y va justo hacia ti) */ { const ax = (H.x - H.y - (h.x - h.y)) * 16, ay = (H.x + H.y - (h.x + h.y)) * 8, tapa = !H.muerto && ay < -2 && ay > -165 && Math.abs(ax) < 34; this.vent += ((tapa ? 1 : 0) - this.vent) * Math.min(1, dt * 7); c.u.uVent.value.set((H.x - H.y) * 16, (H.x + H.y) * 8 - M.altura(H.x, H.y) * PUNTOS_ALTO - 42, (H.x + H.y) * 0.61237 + M.altura(H.x, H.y) * 0.5, this.vent > 0.02 ? this.vent * 0.92 : 0); }
    const F = this.kh.suelta.piso; F?.disco(h.x, h.y, 1.5 + 0.5 * (1 - k), EST.asoma, 0.45 + 0.55 * k, 0, cl(h.t * 6) * (h.hecho ? 0.3 + 0.7 * hu : 1), 0.3); this.traza(h);
    // el humo negro que le cae de los hombros y se arrastra
    this.debe += dt * (calidad.movil ? 7 : 17); while (this.debe > 1) { this.debe--; const w = R() * TAU, r = rnd(0.2, 0.9); P.nubes.echa({ x: h.x + Math.cos(w) * r, y: y + rnd(0.1, 0.7) + R() * R() * 4 * k, z: h.y + Math.sin(w) * r, r: rnd(0.35, 0.6), dur: rnd(0.8, 1.4), cl: NUBE.humo, toma: 0.03, k: 0.42, crece: 0.9, vx: -dx * 8 + rnd(-0.3, 0.3), vy: rnd(-0.1, 0.5), vz: -dz * 8 + rnd(-0.3, 0.3) }); if (R() < 0.6) M.motas.echa({ x: h.x + Math.cos(w) * r, y: y + rnd(0.2, 5) * k, z: h.y + Math.sin(w) * r, vy: rnd(0.4, 1.4), vx: rnd(-0.3, 0.3), vz: rnd(-0.3, 0.3), dur: rnd(0.5, 1), r: 1.5, g: 0.9, b: 3.6, ta: rnd(0.014, 0.024), gr: -0.4, roce: 0.6 }); }
    if (h.hecho && this.deja !== h.dur) { this.deja = h.dur; for (let i = 0, n = calidad.movil ? 6 : 13; i < n; i++) { const w = (i / n) * TAU; P.nubes.echa({ x: h.x + Math.cos(w) * 0.5, y: y + 0.5, z: h.y + Math.sin(w) * 0.5, r: 0.7, dur: 0.8, cl: NUBE.humo, toma: 0.03, k: 0.8, crece: 1, vx: Math.cos(w) * 5.5, vy: 0.6, vz: Math.sin(w) * 5.5, lento: 3 }); } P.chispas(h.x, y + 1.6, h.y, 26, 5, [2.6, 1.5, 6], { dur: 0.6 }); P.onda(h.x, y + 0.6, h.y, 4, 3, 0.3); }
    this.kh.luz('acecho', [h.x + 0.8, y + 2.4, h.y + 0.8], 6, [0.62 * k, 0.4 * k, 1.5 * k], 0, 0.5);
  }
  /** La mancha que deja donde pisa: el piso tarda en volver a tener luz. */
  private pasos: { x: number; z: number; t: number }[] = []; private traza(h: Hijo | null) { const F = this.kh.suelta.piso, L = this.pasos, dt = this.kh.dr; if (h && !h.hecho && h.t > h.aviso) { const u = L[L.length - 1]; if (!u || Math.hypot(u.x - h.x, u.z - h.y) > 1.15) L.push({ x: h.x, z: h.y, t: 0 }); } for (const q of L) q.t += dt; while (L.length && (L[0].t > 2.4 || L.length > 5)) L.shift(); for (const q of L) F?.disco(q.x, q.z, 0.95, EST.asoma, 0.2, 0, 0.75 * (1 - q.t / 2.4), q.x); }
}
