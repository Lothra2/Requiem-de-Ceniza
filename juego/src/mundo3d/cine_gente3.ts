// La gente de la película del acto 3 (cierre_acto3.ts): los de esa noche, la mañana en que por fin amanece. Son sus mismos cuerpos (cuerpo_agua.ts, noche_rig.ts), pero ya no los manda el reloj de la noche: los manda la toma. Cada uno hace una cosa chica, la que quedó a
// medias, y se escribe como los gestos de noche_gestos.ts: una cuenta del tiempo que dice dónde va cada mano. Al que nadie le quitó lo suyo lo encuentra el sol todavía de agua, en lo mismo de todas las noches, y lo seca.
import * as T from 'three';
import { pedirModelo } from './actores';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { agua, pintada, Rastro, suyos, type Suyos } from './cuerpo_agua';
import type { Mundo3D } from './escena3d';
import { Noche, type Quien } from './hundida_noche';
import { calidad, type Lanza, type Pintor } from './luz';
import { METRO } from './medidas';
import { gesto, Marcha, MANOS, type Ctx } from './noche_gestos';
import { parado, Rig, Z, type V3 } from './noche_rig';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), ss = (a: number, b: number, v: number) => { const t = lim(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); }, mz = (a: number, b: number, t: number) => a + (b - a) * t, R = Math.random, sn = Math.sin, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const { cad, to, ca, ho, mano, m1, agarra, pie, asta, mazo, mira, cl, respira, rodillas, su } = MANOS, ARR: V3 = [0, 1, 0], NO: V3 = [0, -90, 0], ml = (a: V3, b: V3, t: number): V3 => [mz(a[0], b[0], t), mz(a[1], b[1], t), mz(a[2], b[2], t)];
export type Postura = (c: Ctx) => void;
/** Cuánto mide cada uno (la misma cuenta de noche_gente.ts). */ const TALLA: Record<string, number> = { nino: 1.02, nina: 1.04, guardia: 1.04, tamborilero: 1.06, sacerdote: 1.04, ladron: 1 };

/** Uno: quién, dónde, hacia dónde mira, qué hace. `color` 1 es él; 0, el agua de siempre. `seca`: de 0 a 1, cuánto se lo llevó el sol. */
export class Figura {
  md: Modelo | null = null; rig: Rig | null = null; can: Cuerpo | null = null; s: Suyos; ag: T.Mesh | null = null; pi: T.Mesh | null = null; L: Lanza | null = null; m = new Marcha(); private b = new Float32Array(Z.n); o = new Float32Array(Z.n); x = 0; y = 0; z = 0; giro = 0; color = 1; seca = 0; llama = 1; ve = false; private sombra = false; private ga = 0; /** las llaves, en la mano */ sinLlaves = true; /** (de lejos, en el teléfono, su sombra no se ve y se paga igual) */ conSombra = true; private cola = [0, 0, 0, 0];
  /** cuánto mide (sin nada, lo de siempre) */ talla = 0; /** el sol que lo vuelve agua: cuánto va (0 de carne, 1 de agua; menos que 0, lo que diga `color`) y de dónde viene */ va = -1; sol: V3 = [0.6, 0, 0.8]; /** de arriba abajo mide esto (celdas) */ alto = 4;
  /** `cuerpo` que empieza con `cine_`: uno de plano cerca (cine_farolera.py), con su movimiento hecho en el taller; `grupos`, cuál de los que trae */ constructor(public M: Mundo3D, public q: string, public i: number, private cuerpo = 'noche_' + q, private grupos = 0) { this.s = suyos(null, i * 1.37 + 0.4); this.pide = pedirModelo(cuerpo).then((m) => { this.md = m; }); }
  pide: Promise<void>;
  viste(P: Pintor) {
    const md = this.md; if (!md || this.pi) return; const ta = this.talla || (TALLA[this.q] ?? 1), perro = this.q === 'perro', propio = this.cuerpo.startsWith('cine_'), gr = this.q === 'hija' ? 1 : this.grupos || 0xffffffff; if (perro || propio) { this.can = new Cuerpo(md, { talla: ta }); this.s.boneTexture.value = this.can.u.boneTexture.value; } else { this.rig = new Rig(md, ta); this.s.boneTexture.value = this.rig.bt; parado(this.rig, this.o); }
    const g = vestida(md, propio ? 2 : calidad.movil ? 1 : 0, gr), q = pintada(this.s); this.ag = agua(g, this.s, P); this.pi = new T.Mesh(g, q.m); this.pi.frustumCulled = false; this.pi.matrixAutoUpdate = false; this.L = { o: this.pi, m: q.m, s: q.s, gs: vestida(md, 1, gr) } as any as Lanza; this.ag.visible = this.pi.visible = false; this.M.escena.add(this.pi); P.humo.add(this.ag);
  }
  /** Lo saca del cuadro. */ quita(P: Pintor) { this.ve = false; if (this.ag) this.ag.visible = false; if (this.pi) this.pi.visible = false; if (this.sombra && this.L) { const i = P.lanzan.indexOf(this.L); if (i >= 0) P.lanzan.splice(i, 1); this.sombra = false; } this.m.para(); }
  /** Un cuadro: la postura `f` en el segundo `t` de la toma. `v`: a cuánto anda (celdas por segundo), con los pies plantados. */
  pon(P: Pintor, dt: number, t: number, x: number, y: number, z: number, giro: number, f: Postura | null, op: { v?: number; otro?: (q: Quien) => Rig | null; cosa?: V3 | null; clip?: string; /** en qué segundo de ese movimiento */ seg?: number } = {}) {
    this.viste(P); if (!this.pi || !this.ag) return; if (!this.ve) { this.giro = giro; this.ga = 0; } this.ve = true; this.x = x; this.y = y; this.z = z; this.giro += vuelta(giro - this.giro) * (1 - Math.exp(-dt * 9)); const S = this.s, va = this.va, seco = va < 0 ? this.color > 0.5 : va < 1, mojo = va < 0 ? !seco : va > 0;
    if (this.can) { const c = this.can; c.x = x; c.y = y; c.z = z; c.giro = this.giro; if (op.seg !== undefined && op.clip) { if (c.arriba?.c.n !== op.clip) c.pon(op.clip, 0); c.arriba.t = op.seg; c.arriba.vel = 0; } else c.pon(op.clip ?? 'sentado', 0.2); c.paso(dt, { tela: op.seg !== undefined }); } else {
      const r = this.rig!; r.x = x; r.y = y; r.z = z; r.giro = this.giro; r.sinLlaves = this.sinLlaves; parado(r, this.b); const c: Ctx = { p: this.b, r, s: r.s, t, tn: t, q: this.q as Quien, n: N0, v: op.v ?? 0, dt, otro: op.otro ?? (() => null), cosa: op.cosa ? r.cuerpo(...op.cosa) : null, agua: -9, pisa: () => { /* seco */ } };
      if ((op.v ?? 0) > 0.05) this.m.va(c); else this.m.para(); f?.(c); this.o.set(this.b); const E = this.cola, h = Math.min(dt, 0.033), g2 = this.o[6] + this.o[9]; E[2] += (-E[0] * 90 - E[2] * 7 - lim(-3, 3, (g2 - this.ga) / Math.max(dt, 1e-3)) * 7 + sn(t * 2.1 + this.i) * 1.2) * h; E[3] += (-E[1] * 90 - E[3] * 7 + sn(t * 1.6 + this.i * 2) * 1.2) * h; E[0] = lim(-0.5, 0.5, E[0] + E[2] * h); E[1] = lim(-0.5, 0.5, E[1] + E[3] * h); this.ga = g2; r.cola = [E[0], E[1]]; r.arma(this.o);
    }
    const alto = (this.alto = (this.md!.alto + 0.1) * METRO * (this.talla || (TALLA[this.q] ?? 1))), pe = this.can && this.q !== 'perro' ? this.can.hueso('spine_03', V0) : null, c2 = this.rig ? this.rig.mundo(this.rig.en('spine_03', 0, 0.03, 0.03)) : pe ? ([pe.x, pe.y, pe.z] as V3) : ([x, y + 1, z] as V3); if (va > 0 && va < 1) { /* el borde de tinta entra por donde da el sol y le cruza el cuerpo */ const D = this.sol; S.uTinta.value.set(x - D[0] * 5, y + alto * 0.45, z - D[2] * 5, mz(6.5, 3.9, va)); S.uTintaM.value.x = 1; } else { S.uTinta.value.set(0, y, 0, seco ? 1000 : -1); S.uTintaM.value.x = 0; } S.uRio.value.set(-99, 1 - this.seca, y, alto); S.uSuyo.value.y = 0; S.uSuyo.value.w = 1; S.uLlama.value.set(c2[0], c2[1], c2[2], mojo ? this.llama * (va < 0 ? 1 : ss(0.5, 1, va)) * (1 - ss(0, 0.7, this.seca)) : 0);
    this.ag.visible = mojo && this.seca < 0.99; if (va >= 0 && this.ag.renderOrder !== 9995) { this.ag.renderOrder = 9995; const q = this.ag.material as T.Material; q.transparent = true; q.blending = T.NoBlending; } /* (el agua no deja hondura escrita: el desenfoque la tomaba por la pared de atrás y la hacía una mancha lechosa) */ this.pi.visible = seco; { const E = (this.pi.material as T.RawShaderMaterial).uniforms; if (E.uEstados) E.uEstados.value.z = 0; (this.pi.material as T.RawShaderMaterial).uniformsNeedUpdate = true; } if (seco && this.conSombra && !this.sombra && this.L) { P.lanzan.push(this.L); this.sombra = true; } else if ((!seco || !this.conSombra) && this.sombra && this.L) { const i = P.lanzan.indexOf(this.L); if (i >= 0) P.lanzan.splice(i, 1); this.sombra = false; }
  }
  tira(P: Pintor | null) { if (P) this.quita(P); for (const o of [this.ag, this.pi]) { o?.parent?.remove(o); (o?.material as T.Material | undefined)?.dispose(); } this.rig?.bt.dispose(); this.can?.tira(); this.can = null; this.rig = null; this.ag = this.pi = null; }
}
/** (los gestos de siempre le preguntan la hora a una noche: esta no corre) */ const V0 = new T.Vector3(), N0 = { P: { llave: 99, C: { nina: { P: [] } } }, Z: { nina: { llega: 0 } }, todos: false, tn: 0 } as unknown as Noche;
export { Rastro };

// ------------------------------------------------------------------ las cosas chicas
const abajo = (c: Ctx, l: number) => m1(c, l, l ? -0.27 : 0.27, 0.88, 0.12, [0, -1, 0.2], [l ? 1 : -1, 0, 0], 0.4);
/** La de siempre, por su nombre (`golpea`, `busca`, `toca`): para el que nadie soltó. */ export const sigue = (id: string): Postura => (c) => gesto(c, id);
/** La farolera tapa la llama con la mano para no soplarle en la cara a nadie, y la apaga. `cosa`: la llama. Sopla en 1,5. */
export const SOPLA = 1.5;
export const apagaFarol: Postura = (c) => {
  const t = c.t, L = c.cosa!, ac = ss(-0.6, 0.7, t), ba = ss(2.3, 3.3, t), k = ac * (1 - ba), in_ = ss(0.9, 1.35, t) * (1 - ss(1.42, 1.52, t)), so = ss(1.42, 1.56, t) * (1 - ss(1.9, 2.3, t)), P: V3 = [-0.34 * c.s, 1.04 * c.s, 0.10 * c.s]; to(c, 0.04 + 0.13 * k + 0.07 * so - 0.10 * in_, 0.10 * k); cad(c, 0, 0.03 * k); pie(c, 0, 0.11, 0.10); pie(c, 1, -0.11, -0.08); ho(c, 0.06 * k + 0.12 * in_, 0.02 + 0.12 * in_); mira(c, L, k, 1); ca(c, c.p[9] - 0.10 * in_ + 0.10 * so, c.p[10] + 0.35 * ba, c.p[11]); asta(c, P, [-0.03, 1, 0.03]); agarra(c, 1, P, ARR, [-0.15, -0.3, -1], [-0.6, -0.8, -0.3]);
  const A: V3 = [0.27 * c.s, 0.88 * c.s, 0.12 * c.s], B = su(L, [0.10, -0.06, 0.09]); mano(c, 0, ml(A, B, k), k > 0.5 ? [-0.45, 0.85, 0.1] : [0, mz(-1, 0.4, k * 2), 0.3], [-0.55, 0, -0.85], mz(0.35, 0.28, k), [0.8, -0.7, -0.1]); respira(c);
};
/** La mujer cierra la puerta que la tuvo del lado de afuera todas las noches: tira del canto, encaja en `CIERRA`, y le deja la palma encima. `cosa`: el canto de la hoja. */
export const CIERRA = 1.6;
export const cierraPuerta: Postura = (c) => {
  const t = c.t, E = c.cosa!, s = c.s; c.p[Z.at + 1] = -90; const ag = 1 - ss(CIERRA + 0.1, CIERRA + 0.5, t), pa = ss(CIERRA + 0.25, CIERRA + 0.75, t) * (1 - ss(2.95, 3.4, t)), d = lim(0, 0.5, E[2] - 0.52 * s); to(c, 0.10 + 0.42 * d * ag + 0.05 * pa, -0.24 * ag); cad(c, -0.03 * ag, 0.20 * d * ag + 0.06 * pa); pie(c, 0, 0.12, 0.16 + 0.1 * d); pie(c, 1, -0.12, -0.14); const A: V3 = [-0.27 * s, 0.88 * s, 0.12 * s]; const B: V3 = [-0.34 * s, 1.44 * s, 0.53 * s], q = Math.max(ag, pa), P = ml(B, [E[0], Math.min(E[1], 1.22 * s), E[2] + 0.02], ag / Math.max(0.001, ag + pa)), w = pa / Math.max(0.001, ag + pa); mano(c, 1, ml(A, P, q), [mz(0.2, -0.05, w) * q, mz(-1, mz(0.35, 1, w), q), mz(0.1, mz(0.9, 0.1, w), q)], [mz(0.9, 0, w), 0, mz(0.2, 1, w)], mz(0.35, mz(0.8, 0.02, w), q), [-0.8, -0.6, -0.2]); abajo(c, 0); ca(c, 0.10 * ag + 0.22 * pa, -0.2 * ag + 0.05 * pa, 0.1 * pa); respira(c);
};
/** El niño mira cómo se cierra, y después para donde se fue el agua. */ export const esperaNino: Postura = (c) => { m1(c, 1, -0.05, 1.14, 0.20, [0.9, 0.2, 0.3], [0, 0, -1], 0.9, [-0.9, -0.5, 0.2]); abajo(c, 0); if (c.cosa) mira(c, c.cosa, 1 - ss(1.9, 2.6, c.t), 1.1); respira(c, 1.5); };
/** El que toca deja los palos sobre el cuero, uno y después el otro, y las manos encima, para que no suene más. `cosa`: el medio del cuero. */
export const DEJA: [number, number] = [0.95, 1.5];
export const dejaPalos: Postura = (c) => {
  const t = c.t, K = c.cosa!, s = c.s, a0 = ss(0.1, DEJA[0], t), a1 = ss(0.5, DEJA[1], t), h = ss(1.9, 2.6, t); pie(c, 0, 0.17, 0.06, 0, 0.3); pie(c, 1, -0.17, -0.04, 0, -0.3); to(c, 0.06 + 0.16 * a1); ca(c, 0.20 * a1 + 0.14 * h, 0.55 * ss(2.5, 3.2, t), 0.06 * h);
  for (const l of [0, 1]) { const x = l ? -1 : 1, a = l ? a1 : a0, su2 = l ? DEJA[1] : DEJA[0], de = ss(su2, su2 + 0.3, t), P: V3 = ml([x * 0.34 * s, 1.16 * s, 0.34 * s], [K[0] + x * 0.20, K[1] + 0.10, K[2] - 0.16], a); mazo(c, l, [-x * 0.35, 0.05 + 0.3 * (1 - a), 1]); const q = ml(P, [K[0] + x * 0.24, K[1] + 0.065, K[2] - 0.10], h); mano(c, l, [q[0], q[1] + 0.05 * sn(Math.PI * de) * s * (1 - h), q[2]], [-x * 0.15, -0.12 * (1 - h), 1], [-x * (1 - a), -a, 0], mz(1, 0.06, de), [x * 0.9, -0.3, -0.5]); } respira(c, 1.2);
};
/** La niña apoya la oreja en el costado del tambor: no suena. Después lo busca a él con los ojos. */
export const escucha: Postura = (c) => { const t = c.t, s = c.s, q = ss(0, 0.9, t), d = ss(2.9, 3.5, t); to(c, 0.05, 0.06, -0.15 * q); ca(c, 0.04 - 0.30 * d, 0.10 * q + 0.35 * d, -0.26 * q * (1 - d)); cad(c, -0.02, 0, 0.05 * q); mano(c, 0, ml([0.27 * s, 0.88 * s, 0.1 * s], [0.30 * s, 1.42 * s, 0.24 * s], q), [0, 1, 0.15], [1, 0, 0], 0.05, [0.5, -0.9, 0.2]); m1(c, 1, -0.10, 1.02, 0.30, [0.7, -0.5, 0.5], [0, -0.3, -1], 0.35, [-0.9, -0.5, -0.2]); respira(c, 1.2); };
/** El guardia y el preso, uno de cada punta del mismo banco. `cosa`: su punta. Apoyan en `APOYA`; el guardia le deja las llaves en `LLAVES`. */
export const APOYA = 1.25, LLAVES = 2.75;
const carga = (c: Ctx) => { const E = c.cosa!, s = c.s, t = c.t, su_ = ss(APOYA + 0.1, APOYA + 0.9, t), baja = ss(0, APOYA, t); cad(c, -0.34 * baja * (1 - su_) - 0.02, -0.08 * baja * (1 - su_)); to(c, mz(0.10, 0.62 * baja, 1 - su_)); pie(c, 0, 0.17, 0.05, 0, 0.25); pie(c, 1, -0.17, -0.05, 0, -0.25); for (const l of [0, 1]) { const x = l ? -1 : 1, B: V3 = [x * 0.17 * s, E[1] - 0.03, E[2] + 0.02]; mano(c, l, ml(B, [x * 0.27 * s, 0.88 * s, 0.10 * s], su_), [0, mz(-0.2, -1, su_), mz(1, 0.2, su_)], [-x * su_, 1 - su_, 0], mz(0.9, 0.35, su_), [x * 0.7, -0.5, -0.6]); } return su_; };
export const bancoGuardia: Postura = (c) => { const q = carga(c), t = c.t, s = c.s, E = c.cosa!, sa = ss(2.0, 2.5, t) * (1 - ss(3.1, 3.7, t)), de = ss(2.35, LLAVES, t); asta(c, NO, ARR); if (sa > 0.01) { to(c, 0.10 + 0.40 * de * (1 - ss(3.0, 3.6, t))); mano(c, 0, ml([0.27 * s, 0.88 * s, 0.10 * s], ml([0.16 * s, 1.06 * s, 0.34 * s], [0.10 * s, E[1] + 0.13, E[2] + 0.18], de), sa), [-0.2, -0.5, 0.8], [0, -1, 0.1], mz(1, 0.1, ss(LLAVES - 0.05, LLAVES + 0.15, t)), [0.9, -0.3, -0.4]); } ca(c, 0.10 * q + 0.25 * sa, 0, 0); respira(c); };
export const bancoPreso: Postura = (c) => { const q = carga(c), t = c.t, E = c.cosa!; if (q > 0.5) { const w = ss(2.3, 2.8, t); mira(c, [E[0], E[1], E[2] + 1.6], w * (1 - ss(3.1, 3.5, t))); ca(c, c.p[9], c.p[10]); } respira(c, 1.6); };
/** Los que miran para donde se fue el agua: cada uno parado a su manera. */
const M_: Record<string, Postura> = {
  mujer(c) { c.p[Z.at + 1] = -90; m1(c, 0, 0.04, 1.06, 0.24, [-0.9, 0.2, 0.2], [0, 0, -1], 0.5, [0.9, -0.5, 0]); m1(c, 1, -0.30, 0.90, 0.16, [-0.2, -1, 0.1], [1, 0, 0], 0.4); ca(c, -0.04, 0.05 * sn(c.t * 0.7)); respira(c); },
  sacerdote(c) { m1(c, 0, 0.03, 1.10, 0.27, [-1, 0.1, 0.1], [0, 0, -1], 0.5, [1, -0.5, 0]); m1(c, 1, -0.03, 1.12, 0.24, [1, 0.1, 0.1], [0, 0, -1], 0.5, [-1, -0.5, 0]); to(c, 0.06); ca(c, -0.05); respira(c); },
  ladron(c) { m1(c, 0, 0.30, 0.86, 0.10, [0, -1, 0.1], [-1, 0, 0], 0.5); m1(c, 1, 0.16, 1.16, 0.26, [0.9, 0.2, 0.2], [0, 0, -1], 0.4, [-0.8, -0.6, 0.1]); cad(c, -0.02, 0, 0.05); c.p[5] = 0.05; ca(c, -0.02, -0.1); respira(c); },
  guardia(c) { abajo(c, 0); abajo(c, 1); asta(c, NO, ARR); ca(c, -0.05); respira(c); },
  preso(c) { pie(c, 0, 0.17, 0.05, 0, 0.3); pie(c, 1, -0.17, -0.03, 0, -0.3); abajo(c, 0); abajo(c, 1); ca(c, -0.10, 0.06 * sn(c.t * 0.5)); respira(c, 1.5); },
};
export const miran = (q: string): Postura => M_[q] ?? sigue('mira');

/** Uno de los que la Madre no terminó de parir. Nunca había visto el cielo. `c.v` negativo no anda: acá `c.agua` no importa, y lo que mira lo dice el tiempo: con la cabeza baja hasta 0, después para arriba, y si cae algo (`nieve`) pone las manos. */
export const cria = (n: number, nieve: boolean): Postura => (c) => { const t = c.t, k = ss(0, 1.1, t), m = nieve ? ss(0.9 + n * 0.13, 2.4 + n * 0.13, t) : 0; cad(c, -0.05, 0, 0.02 * sn(t * 0.6 + n)); pie(c, 0, 0.13, 0.05, 0, 0.2); pie(c, 1, -0.12, -0.05, 0, -0.2); to(c, mz(0.34, 0.04, k), 0.12 * sn(n * 2.3)); ca(c, mz(0.42, -0.42, k), 0.22 * sn(n * 1.7), 0.08 * sn(n * 3.1)); for (const l of [0, 1]) { const x = l ? -1 : 1, q = m * (l && n % 3 === 1 ? 0.15 : 1); m1(c, l, x * mz(0.24, 0.16, q), mz(0.84, 1.20 + 0.03 * sn(t * 1.1 + n), q), mz(0.16, 0.42, q), [0, mz(-1, 0.2, q), mz(0.3, 1, q)], [-x * (1 - q), q, -0.1 * q], mz(0.45, 0.2, q), [x * 0.8, -0.8, -0.2]); } respira(c, 1.8); };

// ------------------------------------------------------------------ los vivos
/** La hija de una de las del Muelle, en la proa. Sopla y ve su propio aliento; le cae algo blanco en la palma; pregunta. `cosa`: lo que cae. Los segundos son los de la toma. */
export const PALMA = 5.4, PREGUNTA = 6.5;
export const hija: Postura = (c) => {
  const t = c.t, s = c.s, al = ss(3.6, 5.0, t), ve = ss(PALMA, PALMA + 0.5, t), pr = ss(PREGUNTA - 0.5, PREGUNTA, t) * (1 - ss(8.4, 8.9, t)), su_ = ss(9.3, 9.7, t) * (1 - ss(11.2, 12, t)), ab = 1 - ss(2.9, 3.6, t); to(c, 0.20 * ab - 0.05 * al, 0); ca(c, 0.26 * ab - 0.34 * al * (1 - ve) + 0.16 * ve * (1 - pr), 0.05 * sn(t * 0.9) * ab + 0.95 * pr + 0.8 * su_, 0); cad(c, -0.02 - 0.03 * ab, 0.02); pie(c, 0, 0.09, 0.08); pie(c, 1, -0.09, -0.06);
  const B: V3 = [-0.33 * s, mz(1.36, 1.24, ve) * s, 0.36 * s]; mano(c, 1, ml([-0.16 * s, 0.94 * s, 0.34 * s], B, al), [-0.35 * al, 0.15, 1], [0, mz(-1, 1, al), -0.05], mz(0.3, 0.10, al), [-0.9, -0.7, -0.1]); m1(c, 0, mz(0.18, 0.16, al), mz(0.94, 0.98, al), 0.32, [-0.2, -0.1, 1], [0, -1, 0], 0.4, [0.9, -0.6, -0.1]); respira(c, 1.4);
};
void rodillas; void cl; void R; void G;
