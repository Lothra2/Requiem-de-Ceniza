// Acto 2, el golpe final: en la cámara donde lo enterraron, Khamer-Ul se abre entero y llama a su mediodía. El golpe se lo apaga. Cae de rodillas sin soltar la lámpara, y levanta la cara mientras se le acaba el
// aceite. No la apaga acá: el cuadro que sigue (j2) empieza en este mismo plano, con la gema a la izquierda, la llama a la derecha y la luz por delante, y ahí se le va.
import { ejes, type Camara } from '../../motor/forja/escena';
import { MAT_FIGURA } from './materias';
import { camara, cla, conDestellos, Encapuchado, golpe, mez, sua } from './comun';
import { en, fuegos, lumbres, luzBrasero, ORO, sala, TRAE_SALA } from './rey_sala';
import type { Toma3 } from './taller';
/** El golpe, la rodilla en el piso, los tres cortes y el final (segundos). */
const MUERE = 3.0, RODILLA = MUERE + 1.85, B = 2.32, C = 3.72, D = 5.95, FIN = 8.4;
const uni3 = (v: number[]) => { const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1; return v.map((q) => q / l); };
export const CAMARA3: Toma3 = {
  id: 'a2_camara', dur: FIN, antes: 1.6,
  trae: { khamer: { fj: 'khamer', de: () => import('../../render/jefes3d/khamer'), brasas: 2600 }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, ...TRAE_SALA },
  arma(K) {
    const R = K.vivo('khamer', { x: 0, y: 0, g: 45, fase: 2 }), Z = K.vivo('khamer', { x: 0, y: 0, g: 45, fase: 1, libre: true, alto: -0.91 }), H = K.vivo('figura', { x: 0, y: 0, g: 237 }), h = H.A as unknown as Encapuchado, piezas = sala(K, { polvo: 0.22 }), pared = K.pieza('pared'), oj = K.modelo('khamer').cab.ojos as number[][], medio = [0, 0.03, (oj[0]![2]! + oj[1]![2]!) / 2 - 0.035] as [number, number, number];
    // de cerca (el último plano): de rodillas, con la lámpara delante del pecho, como en su retrato
    const z = Z.A as unknown as { aceite: number; posar(u: number): void }; let antes: Camara | undefined, cara: number[] | null = null, paso = false;
    return (t, dt) => {
      const mu = t > MUERE, cerca = t >= D, S1 = K.mueve(R, t + 100, dt, { at: mu ? null : { id: 'hora', fase: 'aviso', t: Math.max(0, t + 0.9), dur: 3.3 }, muerto: mu, entera: true, tm: Math.max(0, t - MUERE), hx: en(5, -0.6)[0], hy: en(5, -0.6)[1] }), fa = sua(6.3, 8.2, t), tem = fa * (0.5 + 0.5 * Math.sin(t * 19 + 3 * Math.sin(t * 7.3))), sol = S1.calor;
      // la lámpara se queda sin aceite en los últimos dos segundos: tiembla y baja a la mitad
      z.aceite = mez(1, 0.46, fa) - tem * 0.20; z.posar(sua(D + 0.2, 7.7, t)); const S2 = t > D - 1.7 ? K.mueve(Z, t + 100, dt) : S1, V = cerca ? S2 : S1;
      // el héroe aguanta la luz con el manto volado y se le va encima
      const av = sua(1.55, 2.6, t), hp = t < C ? en(mez(5.8, 3.0, av * av), mez(-1.55, -0.75, av)) : en(1.75, -1.85), gr = sua(-0.2, 1.4, t) * (1 - sua(MUERE, MUERE + 0.5, t)); if (t >= C && !paso) { paso = true; h.reiniciar(); } h.pose.cab = [t < C ? -10 : cla([[C, -8], [RODILLA, -2]], t), 0]; h.pose.torso = 6 * gr; h.pose.baja = 0.22 * gr * (1 - av); h.viento = [2.6 * gr * 0.7 + 0.1, 2.6 * gr * 0.7, 0.25 * gr]; K.mueve(H, t + 100, dt, { x: hp[0], y: hp[1], g: t < C ? 237 : 275 });
      const o = R.A.c.punto(R.A.c.ix.cabeza!, medio); cara = cara ? cara.map((q, i) => q + (o[i]! - q) * Math.min(1, dt * 7)) : [...o]; const de = (f: number, l: number, q: number) => { const p = en(f, l, 0); return [cara![0]! + p[0], cara![1]! + p[1], cara![2]! + q]; };
      const s = 0.9 * sua(0.4, 2.3, t) * (1 - sua(MUERE - 0.05, MUERE, t)) + 3.4 * golpe(t, MUERE, 3.0) + 2.2 * golpe(t, RODILLA, 4), giro = (a: number, r: number, zz: number) => { const q = (a * Math.PI) / 180; return en(0.25 + Math.cos(q) * r, Math.sin(q) * r, zz); }, cam = camara([
        { t: 0, ojo: en(8.6, -0.35, 1.05), mira: en(0.6, -0.10, 2.05), fov: 46, foco: 8.2, abre: 0.007, rolo: 1.5 }, { t: B - 0.01, ojo: en(7.4, -0.25, 0.92), mira: en(0.4, -0.10, 2.42), fov: 44, foco: 7.2, abre: 0.007, rolo: 0 },
        { t: B, corte: true, ojo: de(1.75, -0.75, 1.30), mira: de(0, 0.02, 0.04), fov: 32, foco: 2.15, abre: 0.009, rolo: -7 }, { t: C - 0.01, ojo: de(1.45, -0.60, 1.02), mira: de(0, 0.02, 0.0), fov: 29, foco: 1.75, abre: 0.009, rolo: 4 },
        { t: C, corte: true, ojo: en(5.8, 2.4, 0.62), mira: en(0.1, -0.30, 1.92), fov: 44, foco: 6.2, abre: 0.006, rolo: 1 }, { t: D - 0.01, ojo: en(5.0, 2.1, 0.48), mira: en(0.1, -0.26, 1.46), fov: 43, foco: 5.4, abre: 0.007, rolo: 0 },
        { t: D, corte: true, ojo: giro(-38, 3.1, 1.72), mira: en(0.20, 0.04, 2.20), fov: 30, foco: 2.95, abre: 0.010, rolo: -1 }, { t: FIN, ojo: giro(-31, 2.75, 1.86), mira: giro(59, 0.215, 1.72), fov: 12, foco: 2.45, abre: 0.013, rolo: 1.2 }], t, { sacude: s, mano: cerca ? 0.6 : 1 }), previa = antes ?? cam; antes = cam;
      const fl = conDestellos(golpe(t, MUERE, 5)), pol = mu ? cla([[MUERE, 1], [MUERE + 0.8, 0.45], [RODILLA, 0.9], [D, 0.25], [FIN, 0.10]], t) : 0, F = V.familias.map((q, i) => (i === 4 ? { ...q, k: pol, sube: -0.5, abre: 0.9, tam: cerca ? 0.45 : 0.9, luz: 1.0 + 0.8 * golpe(t, MUERE, 2.5), envion: 0.5 } : i === 2 ? { ...q, k: Math.max(q.k, 0.9 * golpe(t, RODILLA, 1.6)), abre: 0.10 + 1.6 * golpe(t, RODILLA, 2.5), color: t > RODILLA && t < RODILLA + 1.1 ? ORO : q.color } : q)), ar = mez(1, 0.62, sol), E = ejes(cam), izq = (r: number, u: number, f: number) => uni3([0, 1, 2].map((i) => -E.r[i]! * r + (i === 2 ? u : 0) - E.f[i]! * f));
      const ld = t < B ? uni3(en(-0.80, 0.10, 0.56)) : t < C ? izq(0.75, 0.45, 0.25) : cerca ? izq(0.62, 0.62, 0.50) : uni3(en(0.53, -0.60, 0.56)), kl = t < B ? 3.6 * sol : t < C ? 1.7 - 0.3 * sol : cerca ? 2.1 : 4.6, re = 0.9 + 1.6 * sol;
      // (el aire admite seis luces: las que mandan en cada plano)
      const Q = V.halos ?? [], fan = Q.slice(4), rayo = (a: number, k: number) => ({ p: V.ab.puntos[3]?.p ?? [0, 0, 3], c: [1.0, 0.70, 0.30] as [number, number, number], k: k * sol, r: 0.5, d: uni3([...en(0.42, Math.cos(a) * 0.9, Math.sin(a) * 0.9)]), ang: 0.075, largo: 7.5 }), LU = lumbres(t, ar), HA = (t < B ? [Q[1]!, ...fan.slice(0, 1), rayo(0.5 + 0.10 * t, 0.42), rayo(2.45 - 0.08 * t, 0.42), LU[2]!, LU[3]!] : t < C ? [Q[1]!, ...fan.slice(0, 1), { p: V.sitio.gema as number[], c: [1.0, 0.80, 0.45] as [number, number, number], k: 2.2 * fl, r: 2.6 }] : cerca ? [Q[1]!, LU[2]!, LU[1]!] : [Q[1]!, Q[0]!, ...LU]).slice(0, 6);
      return {
        cam, antes: previa, piezas: [{ c: cerca ? Z.gl : R.gl, furia: V.furia * (t < B ? 1 : 0.35), calor: V.calor, familias: F, sinSombra: true }, ...(cerca ? [] : [{ c: H.gl }]), ...piezas(ar).map((q) => (cerca ? { ...q, sinSombra: true, tinte: [0.001, 0.0015, 0.001, 0.66] } : t < B ? q : t >= C ? { ...q, tinte: [0.001, 0.0015, 0.001, q.c === pared ? 0.66 : 0.34] } : { ...q, sinSombra: true }))], llamas: [...V.llamas, ...fuegos(t, ar)],
        ab: { ld, lc: [1.0 * kl, 0.76 * kl, 0.45 * kl], rd: t < B ? uni3(en(0.70, -0.62, 0.34)) : uni3([0, 1, 2].map((i) => E.f[i]! * 0.6 + E.r[i]! * 0.6 + (i === 2 ? 0.35 : 0))), rc: t < B ? [0.34 * re, 0.24 * re, 0.125 * re] : [0.13, 0.34, 0.18], cielo: [0.016, 0.018, 0.018], piso: [0.022, 0.020, 0.012], recorte: 1.0, expo: 1.18 * (1 + conDestellos(1.3 * golpe(t, MUERE, 13))), puntos: [V.ab.puntos[0]!, t >= B && t < C ? { p: de(1.15, -0.95, 1.05) as [number, number, number], r: 4, c: [4.4, 3.1, 1.5], o: 0.4 } : V.ab.puntos[1]!, ...(sol > 0.03 ? [{ ...V.ab.puntos[3]!, r: 13, c: [9.0 * sol, 5.6 * sol, 1.9 * sol] }] : [V.ab.puntos[2]!]), luzBrasero(2, t, ar), luzBrasero(3, t, ar), t < B ? { p: en(2.7, 1.5, 2.7), r: 7, c: [9.5 * re, 6.6 * re, 3.2 * re], o: 0.4 } : luzBrasero(t < C ? 0 : 1, t, ar)] },
        centro: t < C ? en(1.5, 0, 2) : en(0, 0, 1.6), radio: t < C ? 9.5 : 5.5, sombras: K.tactil ? 1024 : 2048, cielo: { sol: [0, 0, 1], c: [0, 0, 0], k: 0, cenit: [0.0008, 0.0010, 0.0009], horizonte: [0.0012, 0.0014, 0.0011] },
        niebla: { c: [0.010, 0.013, 0.011], k: 0.026, alto: 7.5, humo: 0.90, viento: [0.12, 0.1, 0.05], sol: t < B ? 0.075 : 0.05, amb: 0.35, puntos: 0.45, hasta: 30, g: 0.45 }, halos: HA,
        aire: [{ n: K.tactil ? 900 : 2400, caja: 8, tam: 0.0044, v: [0.03, 0.02, -0.055], revuelve: 0.5, c: ORO, k: 1.0, puntos: 1, centella: 0.7, piso: 0.02 }],
        brillo: 0.10, umbral: 1.0, vineta: 0.78, pelicula: 0.04, satura: 1.16, contraste: 1.32, sombraTinte: [0.94, 1.03, 0.97], tinte: [1.02, 1.0, 0.96], obturador: 0.016, aberra: 0.0032,
      };
    };
  },
};
