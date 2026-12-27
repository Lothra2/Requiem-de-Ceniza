// Acto 2, después de él: del rey quedó un montón de polvo de oro, y su sombra. La brasa levanta vuelo y se va por la nave; la sombra abre los ojos y se arrastra detrás, sola, le pasa los dedos por las botas al
// héroe, sube por la pared del fondo, calza un instante en el hueco que le habían dejado sin tallar (ahí debería haber estado siempre) y se va igual, detrás de la brasa.
// La sombra es de verdad: el cuerpo de Khamer-Ul no se pinta y solo entra en el mapa de sombra (`soloSombra`).
import type { Camara } from '../../motor/forja/escena';
import { lugar } from '../../motor/forja/escena';
import { Cuerpo, qeje, qmul, type V } from '../../motor/forja/cuerpo';
import type { Materia } from '../../motor/forja/materia';
import type { ModeloF } from '../../motor/forja/modelo';
import type { Entrada, Salida } from '../../render/jefes3d/tipos';
import { camara, cla, Encapuchado, golpe, mez, sua } from './comun';
import { en, fuegos, luzBrasero, MAT_CONTRA, MAT_REY, ORO, sala, TRAE_SALA, type Punto, type T3 } from './rey_sala';
import type { Toma3 } from './taller';
const MAT_BRASA: Materia = { id: 'rey_brasa', hace: 'vec4 a = ru(R * 9.0), b = ru(R * 31.0); float h = 0.42 + 0.75 * sm(0.34, 0.0, a.a) + 0.30 * sm(0.45, 0.70, b.r); s.c = vec3(0.020, 0.012, 0.008); s.a = 0.9; s.h = (b.r - 0.5) * 0.003; s.e = brasa(h * (0.86 + 0.16 * sin(uT * 9.0 + a.g * 20.0)) * uCalor) * 2.0;' };
/** La brasa que vuela: un solo hueso, con su estela. */
class BrasaViva {
  c: Cuerpo; k = 1; s: Salida; private g = 0;
  constructor(m: ModeloF) { this.c = new Cuerpo(m.cab); this.s = { ab: { ld: [0, 0, 1], lc: [0, 0, 0], rd: [0, 0, 1], rc: [0, 0, 0], cielo: [0, 0, 0], piso: [0, 0, 0], recorte: 0, puntos: [], expo: 1 }, familias: [{ vida: [0.35, 1.5], sube: 0.10, abre: 0.16, revuelve: 0.55, tam: 0.85, estira: 0.8, luz: 1.5, k: 1, envion: 0.22, calor: 1.0 }, { vida: [0.8, 2.6], sube: -0.12, abre: 0.30, revuelve: 0.8, tam: 0.5, estira: 0.3, luz: 1.0, k: 0.8, envion: 0.10, calor: 0.8 }], llamas: [], luces: [], furia: 0, calor: 1, deshace: 0, centro: [0, 0, 0], radio: 0.3, cima: 0.2, sitio: {} }; }
  semillas(n: number) { const D = new Float32Array(n * 8), R = Math.random; for (let i = 0; i < n; i++) D.set([(R() - 0.5) * 0.12, (R() - 0.5) * 0.12, (R() - 0.5) * 0.10, 0, R() * 97, i % 3 ? 0 : 1, R(), R()], i * 8); return D; }
  reiniciar() { this.c.primero = true; }
  paso(e: Entrada): Salida { this.g += e.dt; this.c.armar({ x: [e.x, e.y, e.alto], q: qmul(qeje([0.3, 0.2, 0.93], this.g * 1.7), qeje([1, 0, 0], this.g * 0.9)) }); this.c.escribir({ x: [0, 0, 0], k: this.k, espejo: false, g: 0 }); return this.s; }
}
const uni3 = (v: number[]) => { const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1; return v.map((q) => q / l); }, deReyes = () => Promise.resolve({ MATERIA: MAT_REY });
/** Los cortes: el piso desde arriba, las botas, la pared. */
const B = 3.0, C = 5.2, FIN = 8.0, MURO = -13.62;
export const SOMBRA3: Toma3 = {
  id: 'a2_sombra', dur: FIN, antes: 1.6,
  trae: { khamer: { fj: 'khamer', de: () => import('../../render/jefes3d/khamer') }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_CONTRA, Viva: Encapuchado }) }, brasa: { fj: 'set_rey_brasa', de: () => Promise.resolve({ MATERIA: MAT_BRASA, Viva: BrasaViva }), brasas: 900 }, monton: { fj: 'set_rey_monton', de: deReyes }, ...TRAE_SALA },
  arma(K) {
    const R = K.vivo('khamer', { x: 0, y: 0, g: 225, libre: true }), rey = R.A as unknown as { k: number; trepar(u: number, q?: number): void; c: Cuerpo; reiniciar(): void }, H = K.vivo('figura', { x: 0, y: 0, g: 45 }), h = H.A as unknown as Encapuchado, Br = K.vivo('brasa', {}), piezas = sala(K, { polvo: 0.58 }), monton = { c: K.pieza('monton'), M: lugar(...en(0.1, 0, 0), 20), calor: 1 }, ojo = K.pieza('brasa'), piso = K.pieza('piso'), ojos = K.modelo('khamer').cab.ojos as V[], k0 = rey.k;
    let antes: Camara | undefined, corte = 0, base: number[] = [0.4, 0.1], man = [0, 0];
    return (t, dt) => {
      const S = t < B ? 1 : t < C ? 2 : 3; if (S !== corte) { corte = S; rey.reiniciar(); h.reiniciar(); }
      // la luz: baja y desde atrás de quien mira, así la silueta sale entera en el piso (y en la pared, derecha)
      const ld = uni3(S === 1 ? en(0.86, -0.16, 0.56) : S === 2 ? en(0.90, 0.10, 0.42) : en(0.99, -0.06, 0.10));
      // la brasa: late sobre el polvo, sale volando, cruza por las botas y dobla al fondo
      const br = S === 1 ? (() => { const u = Math.max(0, t - 0.50), a = 1.5 * u + 2.0 * u * u; return en(0.35 - a, 0.15 + 0.55 * Math.sin(u * 2.2), 0.55 + 0.08 * Math.sin(t * 5) + 0.40 * sua(0.3, 1.4, t) + 0.22 * Math.sin(u * 3.1)); })() : S === 2 ? (() => { const u = (t - B) / 0.95; return en(-2.0 - 4.6 * u, 1.95 - 1.9 * u + 0.5 * u * u, 0.62 + 0.16 * Math.sin(u * 5)); })() : (() => { const w = (t - C) / (FIN - C); return en(-11.6 - 0.9 * Math.sin(w * 3), -1.7 + 0.5 * w + 4.7 * sua(C + 0.30, C + 1.30, t) + 3.6 * sua(C + 1.75, FIN + 0.5, t), 1.5 + 2.6 * sua(C, C + 1.8, t) - 0.9 * sua(C + 1.6, FIN, t)); })();
      const late = 0.80 + 0.14 * Math.sin(t * 7.1) + 0.10 * Math.sin(t * 17.3), vi = S === 1 ? sua(-0.4, 0.6, t) : 1, Sb = K.mueve(Br, t + 100, dt, { x: br[0], y: br[1], alto: br[2] });
      // ella: a tirones. En el piso avanza cuando tira; en las botas mandan los dedos; en la pared sube, calza en el hueco y se arranca
      const fase = t * 0.95 + 0.1, ci = fase - Math.floor(fase), u = ci < 0.40 ? 1 - sua(0, 0.40, ci) : sua(0.40, 1, ci), av = Math.floor(fase) + sua(0.42, 1, ci), qu = S === 3 ? sua(C + 0.5, C + 1.15, t) * (1 - sua(C + 1.75, C + 2.1, t)) : 0; rey.trepar(S === 1 && t < 0.8 ? mez(0.5, u, sua(0.3, 0.8, t)) : u, S === 1 ? 1 - sua(0.35, 0.9, t) : qu); rey.k = S === 3 ? 3.05 : k0;
      let alto = 0; if (S === 1) base = [0.45 - 1.55 * Math.max(0, av - 0.55) - 0.25 * sua(0.3, 0.8, t), 0.05 + 0.10 * Math.sin(t * 1.3)]; else if (S === 2) { const m = cla([[B, -2.2], [B + 0.50, -2.9], [B + 0.90, -3.75], [B + 1.15, -3.85], [B + 1.65, -4.55], [C, -5.3]], t), l = cla([[B, 1.85], [B + 0.9, 1.66], [B + 1.65, 1.36], [C, 1.30]], t); base = [m - man[0]!, l - man[1]!]; } else { const sa = sua(C + 1.75, FIN, t); base = [-9.2, 2.05 - 4.42 * 0.0606 + 5.6 * sa * sa - 0.30 * (1 - sua(C, C + 1.1, t))]; alto = mez(-5.4, 0.95 + 4.42 * 0.1015, sua(C - 0.5, C + 1.12, t)) + 0.35 * sa; }
      const X = en(base[0]!, base[1]!), S0 = K.mueve(R, t + 100, dt, { x: X[0], y: X[1], alto, g: S === 1 ? 225 : 45 }); { const q = S0.sitio.mano_i!, z = q[2]! / ld[2]!; const px = q[0]! - ld[0]! * z, py = q[1]! - ld[1]! * z; man = [(px + py) * Math.SQRT1_2 - base[0]!, (px - py) * Math.SQRT1_2 - base[1]!]; }
      // sus ojos: dos brasas donde caería la luz de los agujeros de la máscara
      const abre = (S === 3 ? 1 - sua(FIN - 0.35, FIN, t) : 1) * (Math.abs(t - 0.42) < 0.07 || Math.abs(t - (C + 1.35)) < 0.07 ? 0.05 : 1), OJ = ojos.map((o) => { const q = rey.c.punto(rey.c.ix.cabeza!, [o[0], o[1] - 0.05, o[2]]); let z = q[2] / ld[2]!; const f = (q[0] + q[1]) * Math.SQRT1_2, zf = (f - MURO) / ((ld[0]! + ld[1]!) * Math.SQRT1_2), m = zf < z; if (m) z = zf; return { m, p: [q[0] - ld[0]! * z, q[1] - ld[1]! * z, q[2] - ld[2]! * z + (m ? 0 : 0.012)] }; });
      // el héroe la ve venir y recoge el pie cuando le pasa por las botas
      const toc = S === 2 ? sua(B + 1.15, B + 1.55, t) : 0, hp = S === 1 ? en(-6.6, 2.15) : S === 2 ? en(-4.55 - 0.30 * toc, 1.15 + 0.10 * toc) : en(-7.4, -0.15); h.pose.cab = [S === 1 ? 10 : S === 2 ? 26 : -10, S === 3 ? -34 * sua(C + 1.8, FIN - 0.2, t) : 0]; h.pose.torso = S === 2 ? 5 : 0; h.viento = S === 2 ? [0.7, 0.4, 0] : [0.2, 0.1, 0]; K.mueve(H, t + 100, dt, { x: hp[0], y: hp[1], g: S < 3 ? 45 : 225 });
      const cam = camara([
        { t: 0, ojo: en(4.4, -2.1, 3.3), mira: en(-1.6, 0.0, 0.1), fov: 42, foco: 6.6, abre: 0.006, rolo: -2 }, { t: B - 0.01, ojo: en(2.8, -2.3, 3.9), mira: en(-4.4, 0.35, 0.1), fov: 42, foco: 7.4, abre: 0.006, rolo: 1 },
        { t: B, corte: true, ojo: en(-2.45, 3.05, 1.42), mira: en(-3.95, 1.22, 0.06), fov: 40, foco: 2.6, abre: 0.009, rolo: 2 }, { t: C - 0.01, ojo: en(-2.70, 2.85, 1.18), mira: en(-4.35, 1.18, 0.14), fov: 38, foco: 2.55, abre: 0.009, rolo: -1 },
        { t: C, corte: true, ojo: en(-1.9, 0.75, 1.35), mira: en(-13.6, 0.55, 3.35), fov: 46, foco: 11.5, abre: 0.007, rolo: 0 }, { t: FIN, ojo: en(-3.0, 0.70, 1.55), mira: en(-13.6, 0.80, 3.75), fov: 46, foco: 10.4, abre: 0.007, rolo: 0 }], t, { mano: 1, sacude: 0.25 * golpe(t, 0.5, 3) }), previa = antes ?? cam; antes = cam;
      const kl = S === 1 ? 2.3 : S === 2 ? 2.7 : mez(1.9, 0.85, sua(C + 1.9, FIN, t)), ar = S === 3 ? 0.35 : S === 1 ? 0.30 : 0.42, fu = 5.2 * late * vi, tu = S === 3 ? [0, 1] : [2, 3];
      const PU: Punto[] = [{ p: br, r: S === 1 ? 4.6 : 7.5, c: [fu * 1.0, fu * 0.40, fu * 0.085], o: 0.5 }, luzBrasero(tu[0]!, t, ar), luzBrasero(tu[1]!, t, ar), ...OJ.map((o): Punto => ({ p: [o.p[0]! + ld[0]! * 0.12, o.p[1]! + ld[1]! * 0.12, o.p[2]! + 0.10], r: 0.8, c: [0.05 * abre, 0.016 * abre, 0.003 * abre], o: 0.5 }))];
      return {
        cam, antes: previa, piezas: [{ c: R.gl, soloSombra: true }, { c: Br.gl, calor: late * vi * 1.15, familias: Sb.familias.map((q, i) => ({ ...q, k: q.k * vi * (S === 1 && t < 0.5 && i === 0 ? 0.4 : 1) })), sinSombra: true }, { c: H.gl, furia: S === 2 ? 0.88 : 1, calor: S === 3 ? 0.55 : S === 2 ? 0.30 : 0.40 }, monton, ...OJ.map((o) => ({ c: ojo, M: o.m ? lugar(o.p[0]!, o.p[1]!, o.p[2]!, 45, [0.05, 1.9 * abre + 0.01, 0.95 * abre + 0.01]) : lugar(o.p[0]!, o.p[1]!, o.p[2]!, 45, S === 1 ? [3.2 * abre + 0.01, 1.15, 0.05] : [0.50, 1.05 * abre + 0.01, 0.05]), calor: abre * (S === 2 ? 0.95 : 1.7), sinSombra: true })), ...piezas(ar).map((q) => (S === 1 && q.M && (q.M[3]! + q.M[7]!) * Math.SQRT1_2 > 0.5 ? { ...q, sinSombra: true } : S === 2 && q.c === piso ? { ...q, calor: 0 } : q))], llamas: [...fuegos(t, ar)],
        ab: { ld, lc: [1.0 * kl, 0.72 * kl, 0.42 * kl], rd: uni3(en(-0.6, 0.6, 0.4)), rc: [0.05, 0.12, 0.07], cielo: [0.010, 0.011, 0.012], piso: [0.012, 0.010, 0.006], recorte: 0.9, expo: 1.15, puntos: PU },
        centro: S === 1 ? en(-2.2, 0, 1.2) : S === 2 ? en(-3.4, 1.0, 1.2) : en(-10.6, 0.8, 3.4), radio: S === 1 ? 9.5 : S === 2 ? 5.5 : 8.5, sombras: K.tactil ? 1024 : 2048, cielo: { sol: [0, 0, 1], c: [0, 0, 0], k: 0, cenit: [0.0006, 0.0008, 0.0008], horizonte: [0.0010, 0.0011, 0.0009] },
        niebla: { c: [0.010, 0.011, 0.010], k: 0.022, alto: 6.5, humo: 0.9, viento: [-0.4, -0.4, 0.05], sol: 0.06, amb: 0.35, puntos: 0.7, hasta: 26, g: 0.4 }, halos: [{ p: br, c: [1.0, 0.40, 0.08], k: 0.55 * late * vi, r: 1.5 }, { p: br, c: [1.0, 0.62, 0.22], k: 0.9 * late * vi, r: 0.32 }, ...OJ.map((o) => ({ p: o.p, c: [1.0, 0.34, 0.06] as T3, k: (S === 2 ? 0.20 : 0.42) * abre, r: 0.42 }))],
        aire: [{ n: K.tactil ? 900 : 2400, caja: 7, tam: 0.0042, v: [-0.10, -0.10, -0.045], revuelve: 0.5, c: ORO, k: 1.0, puntos: 1, centella: 0.7, piso: 0.02 }],
        brillo: 0.11, umbral: 1.0, vineta: 0.80, pelicula: 0.04, satura: 1.12, contraste: 1.30, sombraTinte: [0.96, 1.0, 1.03], tinte: [1.02, 1.0, 0.96], obturador: 0.016, aberra: 0.0032,
      };
    };
  },
};
