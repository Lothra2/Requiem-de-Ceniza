// Acto 4, el Fortín. Si Vigdis vive (`FORTIN3`): cruza la nieve por sus propias huellas con una pajuela encendida, prende el farol del poste y vuelve adentro. Si se entregó (`TUMBA3`): la casa está
// a oscuras, y el calor que le robaron llega volando, prende el farol al pasar y se le mete a la tierra. La nieve de encima se derrite: la tumba sigue tibia.
import type { Halo, Llama } from '../../motor/forja/tarjeta';
import { lugar, type Pieza3 } from '../../motor/forja/escena';
import { MAT_PATIO, MAT_SET, MAT_TUMULO, MAT_VIGDIS } from './materias';
import { camara, Encapuchado, golpe, mez, sua } from './comun';
import type { Taller3, Toma3 } from './taller';
type P3 = [number, number, number];
const set = () => Promise.resolve({ MATERIA: MAT_SET }), POSTE = [-1.95, -6.05] as const, TUM = [-3.75, -6.55] as const, GP = 25, R = Math.PI / 180;
/** Donde cuelga el farol, y su llama. */
const FA: P3 = [POSTE[0] + 0.50 * Math.cos(GP * R), POSTE[1] + 0.50 * Math.sin(GP * R), 2.245], LLA: P3 = [FA[0], FA[1], FA[2] - 0.355];
/** La senda de la puerta al farol (la misma curva con que se pisó la nieve en casa_vigdis.py). */
const senda = (u: number): [number, number] => { const a = 1 - u, x1 = POSTE[0] + 0.62, y1 = POSTE[1] + 0.30; return [a * a * 0.02 + 2 * a * u * 0.35 + u * u * x1, a * a * -3.15 + 2 * a * u * -5.1 + u * u * y1]; };
const LARGO = 3.62, PINOS = [[5.6, 2.2, 10, 1.05], [7.8, -1.6, 70, 1.2], [4.6, 6.8, 140, 1.3], [-4.8, 3.9, 200, 1.15], [-7.2, 0.4, 260, 1.25], [-6.0, 7.6, 320, 1.4], [0.8, 8.6, 40, 1.35], [-10.4, -3.6, 110, 1.2], [10.6, 3.4, 180, 1.4], [-9.8, 6.2, 80, 1.5], [9.4, 9.0, 230, 1.55], [-1.8, 13.0, 300, 1.6], [5.4, 14.0, 20, 1.7], [-13.5, 2.0, 160, 1.5], [13.8, -2.4, 250, 1.45], [-14.5, 9.5, 60, 1.75], [14.0, 11.0, 330, 1.8], [-7.6, 14.5, 100, 1.7], [-12.4, -8.4, 220, 1.3], [12.2, -7.6, 15, 1.25], [0.5, 18, 190, 1.9], [-19, 5, 130, 1.8], [19, 6, 290, 1.9], [-9.0, -12.5, 45, 1.15], [-6.4, -9.6, 75, 0.95], [-8.2, -7.4, 210, 1.1], [-11.5, -11.6, 130, 1.3]] as const;
const trae = { vigdis: { fj: 'figura', de: async () => ({ MATERIA: MAT_VIGDIS, Viva: Encapuchado }) }, casa: { fj: 'set_v4_casa', de: set }, puerta: { fj: 'set_v4_puerta', de: set }, patio: { fj: 'set_v4_patio', de: async () => ({ MATERIA: MAT_PATIO }) }, pino: { fj: 'set_v4_pino', de: set }, tumulo: { fj: 'set_v4_tumulo', de: async () => ({ MATERIA: MAT_TUMULO }) }, poste: { fj: 'set_v4_poste', de: set }, farol: { fj: 'set_farol', de: set }, pajuela: { fj: 'set_v4_pajuela', de: set } };
/** La noche: una luna detrás de la casa, frío por todos lados y la nevada con sus copos alumbrados por el farol. */
const noche = (t: number, tac: boolean) => ({
  sol: [0.52, 0.70, 0.40], cielo: { sol: [0.52, 0.70, 0.40], c: [0.42, 0.58, 1.0], k: 0.17, polvo: 1.6, cenit: [0.0016, 0.0026, 0.0060], horizonte: [0.012, 0.019, 0.036], disco: 0, estrellas: 0.25, nubes: { cubre: 0.60, densa: 0.6, base: 900, alto: 700, viento: [1, 0.3, 0], luz: [0.55, 0.70, 1.0] } },
  niebla: { c: [0.024, 0.036, 0.062], k: 0.042, alto: 5.0, base: 0, humo: 0.75, viento: [-1.5, -0.5, 0], sol: 0.42, amb: 0.8, puntos: 0.55, hasta: 60, g: 0.62 },
  aire: [{ n: tac ? 1500 : 3600, caja: 15, tam: 0.0125, v: [-1.55, -0.60, -1.15], revuelve: 0.38, c: [0.72, 0.84, 1.0], k: 1.9, puntos: 0.9 }, { n: tac ? 160 : 380, caja: 3.6, tam: 0.0062, v: [-1.3, -0.45, -0.95], revuelve: 0.22, c: [0.74, 0.85, 1.0], k: 0.85, puntos: 0.9 }],
  viento: [-1.1 - 0.5 * Math.sin(t * 0.7), -0.4, 0.05] as P3,
});
const base = { brillo: 0.10, vineta: 0.80, pelicula: 0.04, satura: 1.12, contraste: 1.24, sombraTinte: [0.95, 0.99, 1.07], tinte: [1.03, 1.0, 0.95], obturador: 0.014, aberra: 0.003 };
/** El farol, colgado y mecido por el viento: su lugar, su llama y su luz (`k`: cuánto está prendido). */
const colgado = (t: number, k: number) => { const m = 7 * Math.sin(t * 1.7) + 3 * Math.sin(t * 2.9 + 1), n = 4 * Math.sin(t * 1.3 + 0.6), la = 0.355, p: P3 = [FA[0] + la * Math.sin(n * R), FA[1] - la * Math.sin(m * R), FA[2] - la * Math.cos(m * R)], f = k * (0.92 + 0.06 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 15.7)); return { M: lugar(FA[0], FA[1], FA[2], 30, 1, m, n), p, f }; };
const llama = (p: P3, f: number, s: number, a = 0.020, h = 0.095): Llama => ({ p, a: a * (0.5 + 0.5 * Math.min(1, f)), h: h * Math.min(1.15, 0.25 + f * 0.85), s, lx: -0.010, lz: 0, luz: 1.5 * Math.min(1, f) });
/** Lo que está quieto. */
const quieto = (K: Taller3): Pieza3[] => { const pi = K.pieza('pino'); pi.poca = true; return [{ c: K.pieza('poste'), M: lugar(POSTE[0], POSTE[1], 0.02, GP) }, ...PINOS.map(([x, y, g, k]) => ({ c: pi, M: lugar(x, y, -0.1 + 0.02 * Math.hypot(x, y), g, k), furia: 0.6 }))]; };

export const FORTIN3: Toma3 = {
  id: 'a4_fortin', dur: 8.6, antes: 1.2, trae,
  arma(K) {
    const V = K.vivo('vigdis', { x: 0, y: -3.2, g: -90, alto: 0.02 }), v = V.A as unknown as Encapuchado, casa = K.pieza('casa'), pue = K.pieza('puerta'), far = K.pieza('farol'), paj = K.pieza('pajuela'), Q = quieto(K); v.k = 0.95; let antes: ReturnType<typeof camara> | undefined, giro = -90;
    const A = 3.05, B = 5.75;
    return (t, dt) => {
      const N = noche(t, K.tactil), vuelve = t >= B - 0.35, s = vuelve ? 1 - Math.min(1, (0.36 + 0.93 * Math.max(0, t - (B - 0.35))) / LARGO * 1.0) : Math.min(1, (0.62 + 0.96 * Math.max(0, t + 0.15)) / LARGO), [x, y] = senda(Math.max(0.02, s)), [x2, y2] = senda(Math.max(0, Math.min(1, s + (vuelve ? -0.02 : 0.02)))), pren = t > A && t < B - 0.35;
      const meta = pren ? Math.atan2(FA[1] - y, FA[0] - x) / R : Math.hypot(x2 - x, y2 - y) > 1e-4 ? Math.atan2(y2 - y, x2 - x) / R : giro; giro = meta; const entra = sua(B + 1.55, B + 2.25, t); // (ya cruzó el umbral)
      v.viento = N.viento; v.pose.cab = [pren ? -14 : 12 + 5 * Math.sin(t * 1.1), 0]; v.pose.torso = pren ? -2 : 7; K.mueve(V, t + 20, dt, { x: x + 0.02 * entra, y: y + 1.05 * entra, g: giro });
      // la pajuela: contra el pecho mientras camina, y arriba, adentro del farol, cuando lo prende
      const su = sua(A + 0.10, A + 0.85, t) * (1 - sua(A + 1.45, A + 2.1, t)), ux = Math.cos(giro * R), uy = Math.sin(giro * R), pe: P3 = [x + ux * 0.30, y + uy * 0.30, 1.13], pl: P3 = [LLA[0] - ux * 0.02, LLA[1] - uy * 0.02, LLA[2] - 0.01], pu: P3 = [mez(pe[0] + ux * 0.08, pl[0], su), mez(pe[1] + uy * 0.08, pl[1], su), mez(pe[2] + 0.10, pl[2], su)], viva = vuelve ? 0 : 1 - sua(A + 1.55, A + 1.85, t), ci = Math.atan2(pu[2] - pe[2] + 0.06 - 0.12 * su, Math.hypot(pu[0] - pe[0], pu[1] - pe[1])) / R;
      const k = t < A + 1.0 ? 0 : (0.35 + 0.65 * sua(A + 1.0, A + 2.0, t)) * (1 + 0.8 * golpe(t, A + 1.0, 4)), F = colgado(t, k), fp = viva * (0.9 + 0.1 * Math.sin(t * 13)), ab = vuelve ? 1 - sua(B + 2.05, B + 2.75, t) : 1 - sua(0.1, 0.9, t), ve = 0.9 + 0.06 * Math.sin(t * 6.1), an = mez(2, 74, ab);
      const cam = camara([{ t: 0, ojo: [3.55, -13.7, 1.15], mira: [-0.35, -3.6, 1.85], fov: 38, foco: 9.5, abre: 0.006, rolo: 0.6 }, { t: A - 0.01, ojo: [2.75, -13.0, 1.35], mira: [-0.55, -4.2, 1.72], fov: 36, foco: 8.0, abre: 0.006, rolo: 0 },
        { t: A, corte: true, ojo: [0.02, -5.62, 1.62], mira: [-1.42, -5.74, 1.83], fov: 41, foco: 1.50, abre: 0.012, rolo: -1 }, { t: B - 0.01, ojo: [-0.10, -5.70, 1.66], mira: [-1.45, -5.77, 1.86], fov: 38, foco: 1.40, abre: 0.012, rolo: 0.5 },
        { t: B, corte: true, ojo: [-2.30, -7.42, 1.62], mira: [-0.72, -4.2, 1.72], fov: 38, foco: 1.75, abre: 0.013, rolo: 0.8 }, { t: 8.6, ojo: [-2.42, -7.72, 1.68], mira: [-0.80, -4.4, 1.76], fov: 36, foco: 2.05, abre: 0.013, rolo: 0 }], t, { mano: 0.8 }), previa = antes ?? cam; antes = cam;
      const ll: Llama[] = []; if (fp > 0.05) ll.push(llama([pu[0], pu[1], pu[2] + 0.005], fp, 0.3, 0.012, 0.055)); if (F.f > 0.05) ll.push(llama(F.p, F.f, 0.7)); // (la lumbre de la mano y la del farol)
      const puntos = [{ p: F.f > 0.05 && t > A + 1.0 ? F.p : pu, r: 8.5, c: (F.f > 0.05 && t > A + 1.0 ? [3.3 * F.f, 1.48 * F.f, 0.46 * F.f] : [1.5 * fp, 0.64 * fp, 0.19 * fp]) as P3, o: 0.35 }, { p: [1.42, -3.55, 1.35] as P3, r: 7.0, c: [2.7 * ve, 1.05 * ve, 0.28 * ve] as P3, o: 0.4 }, { p: [0.05, -2.75, 1.15] as P3, r: 7.5, c: [4.2 * ab * ve, 1.65 * ab * ve, 0.44 * ab * ve] as P3, o: 0.35 }, ...(F.f > 0.05 && t > A + 1.0 && fp > 0.05 ? [{ p: pu, r: 3, c: [0.7 * fp, 0.3 * fp, 0.09 * fp] as P3, o: 0.35 }] : [])];
      const pasa = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - (B + 0.35)) / 1.9))) ** 1.5, w = (t - (B + 0.35)) / 1.9; if (pasa > 0.01) puntos.push({ p: [mez(9, -13, w), mez(-15, 3, w), 8.5], r: 26, c: [46 * pasa, 9.0 * pasa, 3.4 * pasa], o: 0.5 }); // (la Brasa que pasa alto, hacia la Herida)
      const halos: Halo[] = [{ p: F.p, c: [1, 0.46, 0.14], k: 0.80 * F.f, r: 1.9 }, { p: pu, c: [1, 0.44, 0.13], k: 0.35 * fp, r: 0.8 }, { p: [1.42, -3.0, 1.30], c: [1, 0.42, 0.11], k: 0.34 * ve, r: 1.3 }, { p: [0.05, -2.95, 1.1], c: [1, 0.42, 0.11], k: 0.55 * ab * ve, r: 1.9 }];
      return {
        cam, antes: previa, piezas: [{ c: V.gl }, { c: K.pieza('patio'), M: lugar(0, 0, 0) }, { c: casa, M: lugar(0, 0, 0), calor: 1, furia: 0.3 }, { c: pue, M: lugar(-0.505, -2.77, 0.07, an) }, { c: K.pieza('tumulo'), M: lugar(40, 40, -9) }, { c: far, M: F.M }, ...(viva > 0.05 ? [{ c: paj, M: lugar(pe[0], pe[1], pe[2] - 0.06 + 0.12 * su, giro, [Math.max(0.35, Math.hypot(pu[0] - pe[0], pu[1] - pe[1], pu[2] - pe[2]) / 0.46), 1, 1], 0, -ci) }] : []), ...Q], llamas: ll, aire: N.aire,
        ab: { ld: N.sol, lc: [0.44, 0.60, 1.02], rd: [-0.72, -0.55, 0.42], rc: [0.060, 0.080, 0.125], cielo: [0.020, 0.029, 0.050], piso: [0.014, 0.019, 0.031], recorte: 1.1, expo: 1.25, puntos }, centro: [-0.6, -3.4, 1.6], radio: 9.0, sombras: K.tactil ? 1024 : 2048, cielo: N.cielo, niebla: N.niebla, halos, ...base,
      };
    };
  },
};

/** Por dónde viene el calor: baja del cielo, le pasa al farol por al lado y se queda encima de ella. */
const VUELO: [number, P3][] = [[-0.4, [6.2, 0.5, 4.6]], [0.55, [3.9, -4.3, 2.85]], [1.35, [2.0, -5.9, 1.75]], [2.05, [0.35, -6.6, 1.95]], [2.75, [FA[0] + 0.24, FA[1] - 0.14, LLA[2] + 0.02]], [3.35, [-2.55, -6.62, 1.42]], [4.15, [TUM[0] + 0.05, TUM[1], 1.18]], [4.75, [TUM[0], TUM[1], 0.92]], [5.15, [TUM[0], TUM[1], 0.10]]];
const vuelo = (t: number): P3 => { const L = VUELO; if (t <= L[0]![0]) return L[0]![1]; for (let i = 1; i < L.length; i++) if (t < L[i]![0]) { const u = (t - L[i - 1]![0]) / (L[i]![0] - L[i - 1]![0]), a = L[Math.max(0, i - 2)]![1], b = L[i - 1]![1], c = L[i]![1], d = L[Math.min(L.length - 1, i + 1)]![1]; return b.map((q, k) => 0.5 * (2 * q + (c[k]! - a[k]!) * u + (2 * a[k]! - 5 * q + 4 * c[k]! - d[k]!) * u * u + (3 * q - a[k]! - 3 * c[k]! + d[k]!) * u ** 3)) as P3; } return L[L.length - 1]![1]; };
export const TUMBA3: Toma3 = {
  id: 'a4_tumba', dur: 9.4, antes: 1.2, trae: (({ vigdis: _v, pajuela: _p, ...r }) => r)(trae),
  arma(K) {
    const casa = K.pieza('casa'), pue = K.pieza('puerta'), far = K.pieza('farol'), Q = quieto(K); let antes: ReturnType<typeof camara> | undefined; const A = 2.05, B = 3.72, ENTRA = 5.02;
    return (t, dt) => {
      void dt; const N = noche(t, K.tactil), dentro = sua(ENTRA - 0.12, ENTRA + 0.05, t), viva = 1 - dentro, lat = 0.86 + 0.14 * Math.sin(t * 6.3), lejos = t < A ? 1 : 0, k = t < 2.72 ? 0 : (0.35 + 0.65 * sua(2.72, 3.6, t)) * (1 + 0.9 * golpe(t, 2.72, 3.5)), F = colgado(t + 0.4 * golpe(t, 2.72, 2), k), o = vuelo(t), der = sua(ENTRA + 0.15, 8.9, t) ** 0.8, pul = golpe(t, ENTRA, 1.6), tib = (0.30 + 0.70 * Math.max(0, Math.sin((t - ENTRA) * 2.6)) ** 2) * dentro * (0.4 + 0.6 * (1 - sua(6.5, 9.2, t)));
      const ll: Llama[] = []; if (F.f > 0.05) ll.push(llama(F.p, F.f, 0.7));
      // el calor: una lumbre suelta, con la estela que le queda atrás
      const estelas = viva > 0.02 ? [{ pts: Array.from({ length: 34 }, (_, i) => { const q = vuelo(t - i * (0.022 + 0.010 * lejos)), w = i * 0.0042; return [q[0] + w * Math.sin(t * 7 + i * 0.55), q[1] + w * Math.cos(t * 6 + i * 0.48), q[2] + w * Math.sin(t * 8.3 + i * 0.6)]; }), r: 0.115 + 0.085 * lejos, k: (1.25 + 0.75 * lejos) * viva * lat }] : [];
      const cam = camara([{ t: 0, ojo: [1.55, -12.6, 1.30], mira: [-1.05, -4.6, 2.15], fov: 42, foco: 7.5, abre: 0.006, rolo: 0.6 }, { t: A - 0.01, ojo: [0.95, -12.0, 1.30], mira: [-1.35, -5.4, 1.62], fov: 38, foco: 6.5, abre: 0.006, rolo: 0 },
        { t: A, corte: true, ojo: [-0.42, -6.95, 1.72], mira: [-1.55, -5.95, 1.88], fov: 40, foco: 1.52, abre: 0.013, rolo: -1 }, { t: B - 0.01, ojo: [-0.40, -7.05, 1.74], mira: [-1.75, -6.05, 1.76], fov: 37, foco: 1.60, abre: 0.013, rolo: 0.6 },
        { t: B, corte: true, ojo: [-2.75, -9.55, 1.18], mira: [-3.45, -6.55, 0.72], fov: 40, foco: 3.05, abre: 0.010, rolo: 0.8 }, { t: 9.4, ojo: [-3.05, -8.75, 0.98], mira: [-3.62, -6.5, 0.44], fov: 37, foco: 2.25, abre: 0.011, rolo: 0 }], t, { mano: 0.8, sacude: 0.5 * pul }), previa = antes ?? cam; antes = cam;
      const pu = viva > 0.02 ? 1 : 0, luz: P3 = pu ? o : [TUM[0], TUM[1], 0.42], fo = pu ? viva * lat * (1 + 1.3 * lejos) : 0.55 * tib + 1.8 * pul, puntos = [{ p: luz, r: 7.5, c: [4.4 * fo, 1.85 * fo, 0.52 * fo] as P3, o: 0.3 }, ...(F.f > 0.05 ? [{ p: F.p, r: 8.5, c: [2.9 * F.f, 1.30 * F.f, 0.40 * F.f] as P3, o: 0.35 }] : [])];
      const halos: Halo[] = [{ p: luz, c: [1, 0.44, 0.13], k: (pu ? 0.95 * viva : 0.30 * tib + 1.0 * pul) * lat, r: 1.7 }, { p: F.p, c: [1, 0.46, 0.14], k: 0.72 * F.f, r: 1.9 }, { p: [TUM[0], TUM[1], 0.75], c: [0.62, 0.66, 0.74], k: 0.16 * der, r: 1.35 }]; // (el vaho de la tierra tibia)
      const vaho = der > 0.03 ? [{ n: K.tactil ? 120 : 260, caja: 2.6, tam: 0.010, v: [-0.10, -0.03, 0.55], revuelve: 0.16, c: [1.0, 0.50, 0.17], k: 0.55 * der * (0.4 + 0.6 * tib), puntos: 1.4, centella: 0.35 }] : [];
      return {
        cam, antes: previa, piezas: [{ c: K.pieza('patio'), M: lugar(0, 0, 0), deshace: der, furia: 0 }, { c: casa, M: lugar(0, 0, 0), calor: 0, furia: 0.3 }, { c: pue, M: lugar(-0.505, -2.77, 0.07, 1) }, { c: K.pieza('tumulo'), M: lugar(TUM[0], TUM[1], 0.10, -14), deshace: Math.min(1, der * 1.35), furia: 0.5 * der }, { c: far, M: F.M }, ...Q], llamas: ll, estelas, aire: [...N.aire, ...vaho],
        ab: { ld: N.sol, lc: [0.44, 0.60, 1.02], rd: [-0.72, -0.55, 0.42], rc: [0.060, 0.080, 0.125], cielo: [0.020, 0.029, 0.050], piso: [0.014, 0.019, 0.031], recorte: 1.1, expo: 1.25, puntos }, centro: [-1.6, -4.4, 1.6], radio: 9.0, sombras: K.tactil ? 1024 : 2048, cielo: N.cielo, niebla: N.niebla, halos, ...base,
      };
    };
  },
};
