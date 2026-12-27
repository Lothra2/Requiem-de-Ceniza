// Acto 2, el muelle: «Oyá soltó las amarras. Nadie habló en todo el viaje.» La barca se despega del muelle con el farol que queda prendido, y se va por el río entre los mangles hacia la primera luz.
import type { Llama } from '../../motor/forja/tarjeta';
import { lugar } from '../../motor/forja/escena';
import { MAT_FIGURA, MAT_OYA, MAT_SET } from './materias';
import { camara, Encapuchado, mez, sua } from './comun';
import type { Toma3 } from './taller';
const set = () => Promise.resolve({ MATERIA: MAT_SET }), CORTE = 3.3;
export const MUELLE3: Toma3 = {
  id: 'a2_muelle', dur: 9.4, antes: 1.2,
  trae: { figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, oya: { fj: 'figura', de: async () => ({ MATERIA: MAT_OYA, Viva: Encapuchado }) }, muelle: { fj: 'set_muelle', de: set }, barca: { fj: 'set_barca', de: set }, farol: { fj: 'set_farol', de: set }, mangle: { fj: 'set_mangle', de: set }, juncos: { fj: 'set_juncos', de: set }, thor: { fj: 'set_thor', de: set }, remo: { fj: 'set_remo', de: set } },
  arma(K) {
    const H = K.vivo('figura', { x: 2.12, y: -0.10, g: 0, alto: -0.08 }), O = K.vivo('oya', { x: -2.75, y: -0.02, g: 0, alto: 0.02 }), h = H.A as unknown as Encapuchado, o = O.A as unknown as Encapuchado; o.k = 0.97;
    const bar = K.pieza('barca'), far = K.pieza('farol'), man = K.pieza('mangle'), jun = K.pieza('juncos'), tho = K.pieza('thor'), rem = K.pieza('remo'); man.poca = true;
    // los mangles a los dos lados del río, cada vez más metidos en la niebla
    const A = [[2.5, 8.6, 20, 1.0], [6.6, 10.4, 140, 1.25], [11.5, 8.9, 260, 1.05], [16.5, 11.6, 80, 1.4], [23, 9.6, 200, 1.25], [31, 12, 310, 1.5], [41, 10, 30, 1.5], [4.2, -7.4, 300, 1.1], [9.4, -9.8, 60, 1.3], [15.2, -8.2, 170, 1.15], [22, -11.4, 250, 1.45], [30, -9.4, 10, 1.4], [40, -13, 120, 1.7], [54, 13, 200, 1.8], [56, -11, 70, 1.8], [-3.5, 9.8, 90, 1.1]];
    const J = [[-1.6, -2.3, 0, 1.0], [-7.4, -2.1, 80, 1.15], [1.6, 7.2, 30, 0.9], [3.2, -5.6, 200, 1.0], [-5.6, -3.3, 140, 1.05], [5.8, 8.6, 260, 1.0], [8.2, -7.6, 20, 1.1]];
    const quietas = [{ c: K.pieza('muelle'), M: lugar(-6.4, 0, 0) }, { c: far, M: lugar(-0.60, -0.40, 2.88, 20) }, ...A.map(([x, y, g, k]) => ({ c: man, M: lugar(x!, y!, -0.45, g!, k!) })), ...J.map(([x, y, g, k]) => ({ c: jun, M: lugar(x!, y!, 0, g!, k!) }))]; let antes: ReturnType<typeof camara> | undefined;
    return (t, dt) => {
      const seg = t >= CORTE, q = Math.max(0, seg ? t + 2.2 : t - 0.5), bx = -3.35 + 0.62 * (q - 1.5 * (1 - Math.exp(-q / 1.5))) + (seg ? 1.7 : 0), by = 2.12 + 0.10 * Math.max(0, bx + 3.35) * 0.55, mece = Math.sin(t * 1.15), bz = 0.018 * Math.sin(t * 1.5), lx = 1.5 * mece, ly = 0.55 * Math.sin(t * 0.9 + 1) + 0.5 * Math.exp(-q) * Math.sin(q * 3);
      h.monta = [bx, by, bz + 0.02]; o.monta = [bx, by, bz + 0.02]; h.pose.cab = [4 + 6 * sua(5, 8, t), 0]; h.pose.torso = 1.2 * mece; h.viento = [-1.3, 0.5, 0.1]; o.pose.torso = 7 + 6 * Math.sin(t * 1.9); o.pose.cab = [2, 0]; o.viento = [-1.2, 0.5, 0.1]; K.mueve(H, t + 40, dt); K.mueve(O, t + 40, dt);
      const re = Math.sin(t * 1.9), G = lugar(bx, by, bz, 0, 1, lx, ly), cz = 1.60 + bz, bo: [number, number, number] = [bx + 3.88, by, cz + 0.02], fl = 0.90 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 15.7), F: [number, number, number] = [-0.60, -0.40, 2.88 - 0.355], B: [number, number, number] = [bo[0], bo[1], bo[2] - 0.355], ll: Llama[] = [{ p: F, a: 0.020, h: 0.095, s: 0.2, lx: 0, lz: 0, luz: 1.5 }, { p: B, a: 0.020, h: 0.095, s: 0.7, lx: -0.012, lz: 0, luz: 1.5 }];
      const cam = camara([{ t: 0, ojo: [2.35, 5.05, 0.62], mira: [-2.2, 1.9, 1.05], fov: 38, foco: 5.0, abre: 0.007, rolo: 0.8 }, { t: CORTE - 0.01, ojo: [2.05, 4.75, 0.78], mira: [-2.05, 1.95, 1.12], fov: 36, foco: 4.6, abre: 0.007, rolo: 0 }, { t: CORTE, corte: true, ojo: [-6.1, -1.75, 1.95], mira: [3.2, 1.55, 1.45], fov: 41, foco: 9.0, abre: 0.006, rolo: -0.6 }, { t: 9.4, ojo: [-5.5, -1.60, 2.25], mira: [4.4, 1.35, 1.62], fov: 39, foco: 11, abre: 0.006, rolo: 0 }], t, { mano: 0.7 }), previa = antes ?? cam; antes = cam;
      const alba = mez(0.8, 1.15, sua(0, 9, t)), sol = [0.80, -0.55, 0.235];
      // las luciérnagas del pantano: prenden y apagan, cada una a su rato
      for (let i = 0; i < 16; i++) { const a = i * 2.399, r = 3.2 + (i % 5) * 1.7, p = Math.max(0, Math.sin(t * (0.9 + (i % 4) * 0.23) + i * 1.9)) ** 3; if (p < 0.03) continue; ll.push({ p: [2.5 + (i - 5) * 0.9 + 0.5 * Math.sin(t * 0.5 + i), 1.2 + Math.sin(a) * r + 0.3 * Math.sin(t * 0.7 + i * 2), 0.5 + 0.9 * Math.abs(Math.sin(i * 1.3)) + 0.2 * Math.sin(t * 0.9 + i)], a: 0.011, h: 0.016, s: (i * 0.137) % 1, lx: 0, lz: 0, luz: 2.2 * p, color: [0.75, 1.0, 0.30] }); }
      return {
        cam, antes: previa, piezas: [{ c: H.gl }, { c: O.gl }, { c: bar, M: G }, { c: tho, M: lugar(bx + 1.36, by + 0.46, bz + 0.355, (seg ? 188 : 38) + 6 * Math.sin(t * 0.7), 1.06, lx * 0.6, 0) }, { c: far, M: lugar(bo[0], bo[1], bo[2], 10 * mece, 1, 5 * mece, 4 * Math.sin(t * 1.3)) }, { c: rem, M: lugar(bx - 2.45, by + 0.36 + 0.10 * re, bz + 1.12, 180 - 10 + 9 * re, 1, 0, 23 - 2 * Math.cos(t * 1.9)) }, ...quietas.map((z) => ({ ...z, furia: 0.8, calor: 1 }))], llamas: ll,
        ab: { ld: sol, lc: [1.02 * alba, 1.34 * alba, 1.10 * alba], rd: [-0.5, 0.75, 0.42], rc: [0.07, 0.11, 0.095], cielo: [0.030, 0.046, 0.040], piso: [0.014, 0.022, 0.018], recorte: 1.0, expo: 1.05, puntos: [{ p: F, r: 6.5, c: [2.6 * fl, 1.22 * fl, 0.40 * fl], o: 0.4 }, { p: B, r: 6.0, c: [2.2 * fl, 1.02 * fl, 0.33 * fl], o: 0.4 }] },
        centro: [bx + 1.5, by - 0.6, 1.4], radio: 9.5, sombras: K.tactil ? 1024 : 2048, cielo: { sol, c: [0.62, 1.0, 0.78], k: 0.30 * alba, polvo: 2.2, cenit: [0.003, 0.007, 0.0055], horizonte: [0.040, 0.066, 0.053], disco: 0, nubes: { cubre: 0.66, densa: 0.7, base: 900, alto: 800, viento: [1, 0.4, 0], luz: [0.8, 1.0, 0.9] } },
        agua: { z: 0, traga: [2.2, 1.5, 1.7], c: [0.004, 0.0085, 0.0062], ola: 0.026, escala: 1.25, espuma: 0, viento: [0.6, 0.2] }, niebla: { c: [0.046, 0.070, 0.057], k: 0.040, alto: 2.0, humo: 0.80, viento: [0.7, 0.2, 0.02], sol: 0.34, amb: 0.75, puntos: 0.75, hasta: 90, g: 0.58 },
        halos: [{ p: F, c: [1, 0.48, 0.16], k: 0.95 * fl, r: 2.0 }, { p: B, c: [1, 0.48, 0.16], k: 0.80 * fl, r: 1.7 }], brillo: 0.10, vineta: 0.78, pelicula: 0.04, satura: 1.12, contraste: 1.24, sombraTinte: [0.95, 1.01, 0.99], tinte: [1.02, 1.0, 0.96], obturador: 0.014, aberra: 0.003,
      };
    };
  },
};
