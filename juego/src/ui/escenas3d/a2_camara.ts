// Acto 2, el golpe final: en la cámara donde lo enterraron, Khamer-Ul se abre entero y llama a su mediodía. El golpe se lo apaga. Cae de rodillas sin soltar la lámpara, y levanta la cara mientras se le acaba el
// aceite. No la apaga acá: el cuadro que sigue (j2) empieza en este mismo plano, con la gema a la izquierda, la llama a la derecha y la luz por delante, y ahí se le va.
import { ejes, type Camara } from '../../motor/forja/escena';
import { MAT_FIGURA } from './materias';
import { camara, cla, Encapuchado, golpe, mez, sua } from './comun';
import { en, fuegos, lumbres, luzBrasero, ORO, sala, TRAE_SALA } from './rey_sala';
import type { Toma3 } from './taller';
/** El golpe, la rodilla en el piso y los tres cortes (segundos). */
const MUERE = 3.0, RODILLA = MUERE + 1.85, B = 2.32, C = 3.72, D = 5.95;
export const CAMARA3: Toma3 = {
  id: 'a2_camara', dur: 8.4, antes: 1.6,
  trae: { khamer: { fj: 'khamer', de: () => import('../../render/jefes3d/khamer'), brasas: 2600 }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, ...TRAE_SALA },
  arma(K) {
    const R = K.vivo('khamer', { x: 0, y: 0, g: 45, fase: 2 }), H = K.vivo('figura', { x: 0, y: 0, g: 237 }), h = H.A as unknown as Encapuchado, rey = R.A as any, piezas = sala(K, { polvo: 0.22 }); let antes: Camara | undefined; const cara = [0, 0, 3.3];
    return (t, dt) => {
      const mu = t > MUERE, S = K.mueve(R, t + 100, dt, { at: mu ? null : { id: 'hora', fase: 'aviso', t: Math.max(0, t + 0.9), dur: 3.3 }, muerto: mu, entera: true, tm: Math.max(0, t - MUERE), hx: en(5, -0.6)[0], hy: en(5, -0.6)[1] }), sol = S.calor;
      // el héroe aguanta la luz con el manto volado y se le va encima
      const av = sua(1.55, 2.6, t), hp = t < C ? en(mez(5.9, 3.0, av * av), mez(-1.45, -0.7, av)) : en(3.05, 2.35), gr = sua(-0.2, 1.4, t) * (1 - sua(MUERE, MUERE + 0.5, t)); h.pose.cab = [t < C ? -10 : 6, 0]; h.pose.torso = 6 * gr; h.pose.baja = 0.22 * gr * (1 - av); h.viento = [2.6 * gr * 0.7 + 0.1, 2.6 * gr * 0.7, 0.25 * gr]; K.mueve(H, t + 100, dt, { x: hp[0], y: hp[1], g: t < C ? 237 : 262 });
      const ce = S.ab.puntos[1]!.p; for (let k = 0; k < 3; k++) cara[k]! += (ce[k]! - cara[k]!) * Math.min(1, dt * 6); const de = (f: number, l: number, z: number) => { const q = en(f, l, z); return [cara[0]! + q[0], cara[1]! + q[1], cara[2]! + z]; };
      const s = 0.9 * sua(0.4, 2.3, t) * (1 - sua(MUERE - 0.05, MUERE, t)) + 3.4 * golpe(t, MUERE, 3.0) + 2.0 * golpe(t, RODILLA, 4), cam = camara([
        { t: 0, ojo: en(8.7, -2.3, 0.70), mira: en(0.6, 0.12, 2.25), fov: 45, foco: 8.2, abre: 0.008, rolo: 1.5 }, { t: B - 0.01, ojo: en(7.5, -2.05, 0.78), mira: en(0.4, 0.05, 2.55), fov: 43, foco: 7.2, abre: 0.008, rolo: 0 },
        { t: B, corte: true, ojo: de(1.75, -0.95, -0.75), mira: de(-0.62, 0.0, 0.06), fov: 34, foco: 2.35, abre: 0.010, rolo: -5 }, { t: C - 0.01, ojo: de(1.35, -0.85, -0.55), mira: de(-0.62, 0.0, 0.0), fov: 31, foco: 2.0, abre: 0.010, rolo: 3 },
        { t: C, corte: true, ojo: en(5.6, -3.0, 0.62), mira: en(0.1, 0.55, 1.72), fov: 42, foco: 6.2, abre: 0.006, rolo: -1 }, { t: D - 0.01, ojo: en(5.1, -3.0, 0.50), mira: en(0.1, 0.45, 1.36), fov: 40, foco: 5.8, abre: 0.007, rolo: 0 },
        { t: D, corte: true, ojo: en(3.4, -2.6, 1.5), mira: en(0.1, 0.0, 1.8), fov: 26, foco: 4.0, abre: 0.010, rolo: 0 }], t, { sacude: s }), previa = antes ?? cam; antes = cam;
      // la lámpara se queda sin aceite en los últimos dos segundos: tiembla y baja a la mitad
      const fa = sua(6.3, 8.3, t), tem = fa * (0.5 + 0.5 * Math.sin(t * 19 + 3 * Math.sin(t * 7.3))) * 0.30; rey.aceite = mez(1, 0.52, fa) - tem * 0.6;
      const fl = golpe(t, MUERE, 5), pol = mu ? cla([[MUERE, 1], [MUERE + 0.8, 0.45], [RODILLA, 0.9], [D, 0.25], [8.4, 0.12]], t) : 0, F = S.familias.map((q, i) => (i === 4 ? { ...q, k: pol, sube: -0.5, abre: 0.9, tam: 0.5, envion: 0.5 } : i === 2 ? { ...q, k: Math.max(q.k, 0.9 * golpe(t, RODILLA, 1.6)), abre: 0.10 + 1.6 * golpe(t, RODILLA, 2.5), color: t > RODILLA && t < RODILLA + 1.1 ? ORO : q.color } : q)), ar = mez(1, 0.62, sol), E = ejes(cam), tras = t < C;
      const ld = t < B ? en(-0.80, 0.10, 0.60) : t < C ? en(0.30, -0.80, 0.52) : [0, 1, 2].map((i) => -E.r[i]! * 0.62 + (i === 2 ? 0.60 : 0) - E.f[i]! * 0.42), kl = t < B ? 3.4 * sol : t < C ? 0.62 + 0.5 * sol : 1.0; void tras;
      return {
        cam, antes: previa, piezas: [{ c: R.gl, furia: S.furia, calor: S.calor, familias: F, sinSombra: true }, { c: H.gl }, ...piezas(ar)], llamas: [...S.llamas, ...fuegos(t, ar)],
        ab: { ld: uni3(ld), lc: [1.0 * kl, 0.74 * kl, 0.42 * kl], rd: uni3([-E.f[0]! * -0.7 + E.r[0]! * 0.6, -E.f[1]! * -0.7 + E.r[1]! * 0.6, 0.35]), rc: [0.10, 0.22, 0.13], cielo: [0.016, 0.018, 0.018], piso: [0.022, 0.020, 0.012], recorte: 1.0, expo: 1.18, puntos: [S.ab.puntos[0]!, S.ab.puntos[1]!, ...(sol > 0.03 ? [{ ...S.ab.puntos[3]!, r: 13, c: [9.0 * sol, 5.6 * sol, 1.9 * sol] }] : [S.ab.puntos[2]!]), luzBrasero(2, t, ar), luzBrasero(3, t, ar), luzBrasero(t < C ? 0 : 1, t, ar)] },
        centro: t < C ? en(1.5, 0, 2) : en(0, 0, 1.6), radio: t < C ? 9.5 : 6.5, sombras: K.tactil ? 1024 : 2048, cielo: { sol: [0, 0, 1], c: [0, 0, 0], k: 0, cenit: [0.0008, 0.0010, 0.0009], horizonte: [0.0012, 0.0014, 0.0011] },
        niebla: { c: [0.013, 0.016, 0.013], k: 0.036, alto: 6.5, humo: 0.85, viento: [0.12, 0.1, 0.05], sol: 0.30, amb: 0.5, puntos: 0.6, hasta: 30, g: 0.45 }, halos: [...(S.halos ?? []).map((q, i) => ({ ...q, k: q.k * (i > 3 ? 0.8 : 1) })), ...lumbres(t, ar), { p: S.sitio.gema as number[], c: [1.0, 0.80, 0.45] as [number, number, number], k: 1.7 * fl, r: 2.6 }],
        aire: [{ n: K.tactil ? 700 : 1700, caja: 8, tam: 0.0042, v: [0.03, 0.02, -0.055], revuelve: 0.5, c: ORO, k: 0.55, puntos: 1, centella: 0.7, piso: 0.02 }],
        brillo: 0.10, umbral: 1.0, vineta: 0.78, pelicula: 0.04, satura: 1.14, contraste: 1.24, sombraTinte: [0.94, 1.03, 0.97], tinte: [1.02, 1.0, 0.96], obturador: 0.016, aberra: 0.0032,
      };
    };
  },
};
const uni3 = (v: number[]) => { const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1; return v.map((q) => q / l); };
