// Acto 5, la elección, de cerca: la Brasa late sobre la mano del héroe. O la aprieta hasta que deja de latir (`PUNO3`), o se la bebe la mano y el fuego le corre por las costuras hacia el pecho (`BEBE3`).
import type { Llama } from '../../motor/forja/tarjeta';
import { MAT_FIGURA, MAT_MANO } from './materias';
import { camara, Encapuchado, golpe, mez, sua } from './comun';
import { Mano3 } from './mano3';
import type { Taller3, Toma3 } from './taller';
const lub = (t: number) => { const f = ((t % 1.05) + 1.05) % 1.05; return Math.exp(-(((f - 0.10) / 0.055) ** 2)) + 0.62 * Math.exp(-(((f - 0.34) / 0.07) ** 2)); };
const trae = { mano: { fj: 'mano', de: async () => ({ MATERIA: MAT_MANO, Viva: Mano3 }) }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) } };
const arma = (puno: boolean) => (K: Taller3) => {
  const M = K.vivo('mano', {}), m = M.A as unknown as Mano3, H = K.vivo('figura', { x: -5.5, y: 0.75, g: 0, alto: -13.4 }), h = H.A as unknown as Encapuchado; h.k = 10.3; let antes: ReturnType<typeof camara> | undefined; const D = puno ? 5.4 : 2.7;
  return (t: number, dt: number) => {
    // cuánto vive la Brasa, cuánto se cierra la mano y los tirones de la lucha
    const ci = puno ? sua(1.05, 2.25, t) : 0, lu = puno ? golpe(t, 2.45, 6) + 0.9 * golpe(t, 2.88, 7) + 1.2 * golpe(t, 3.28, 6) : 0, mu = puno ? sua(3.42, 3.66, t) : sua(0.75, 2.35, t), abre = puno ? sua(4.25, 5.3, t) : 0, la = lub(t + 0.5), vi = Math.max(0, (0.62 + 0.55 * la) * (1 - mu) + lu * 0.9 * (1 - mu)), bebe = puno ? 0 : sua(0.35, 2.5, t);
    m.dedos = [0, 1, 2, 3].map((i) => { const q = puno ? sua(1.05 + (3 - i) * 0.10, 2.15 + (3 - i) * 0.07, t) : 0; return mez(0.16 + i * 0.03, 0.93 + i * 0.02, q) - 0.10 * lu * (1 - 0.4 * i / 3) - 0.30 * abre * (1 + i * 0.1) + (puno ? 0 : 0.10 * sua(1.6, 2.6, t)); }); m.pulgar = puno ? mez(0.05, 1, sua(1.35, 2.35, t)) - 0.08 * lu - 0.45 * abre : 0.05; m.tiembla = ci * (1 - sua(3.4, 3.9, t)) * 0.9 + lu * 1.4 + (puno ? 0 : 0.7 * bebe); m.muneca = [mez(0, 10, ci) - 5 * lu, 2 * lu, mez(0, -4, ci)];
    m.br = puno ? [mez(0.66, 0.60, ci), mez(0.02, 0.02, ci), mez(0.46 + 0.035 * Math.sin(t * 2.1), 0.235, ci)] : [0.62, 0.02, mez(0.46, 0.20, sua(0.6, 2.2, t))]; m.gira = t * mez(0.7, 0.05, ci); m.tam = puno ? 1 - 0.35 * mu : 1 - 0.92 * mu; K.mueve(M, t + 20, dt); h.pose.cab = [16, 0]; h.viento = [0.4, 0.2, 0]; K.mueve(H, t + 20, dt);
    const B = [...m.br] as [number, number, number], L = vi * (0.93 + 0.07 * Math.sin(t * 23)), ll: Llama[] = []; if (vi > 0.05 && ci < 0.75) for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.10 : 0; ll.push({ p: [B[0] + Math.cos(a) * r, B[1] + Math.sin(a) * r, B[2] + 0.02], a: 0.075, h: (0.30 + 0.12 * Math.sin(t * 7 + i * 2)) * (0.4 + 0.7 * vi) * (1 - ci), s: (i * 0.137) % 1, lx: 0.03 * Math.sin(t * 3 + i), lz: 0, luz: 1.4 * (1 - ci) }); }
    // las chispas que se le escapan en cada tirón
    if (puno) for (const [t0, n] of [[2.45, 12], [2.88, 10], [3.28, 18]] as const) for (let i = 0; i < n; i++) { const q = t - t0; if (q < 0 || q > 0.55) continue; const a = i * 2.399 + t0 * 7, v = 1.6 + (i % 5) * 0.55, x = B[0] + 0.25 + Math.cos(a) * v * q * 0.8 + 0.5 * q, y = B[1] + Math.sin(a) * v * q, z = B[2] + 0.12 + (0.9 + (i % 3) * 0.5) * q - 2.2 * q * q; ll.push({ p: [x, y, z], a: 0.012, h: 0.022, s: (i * 0.31) % 1, lx: 0, lz: 0, luz: 3.2 * (1 - q / 0.55) }); }
    type P3 = [number, number, number]; const cam = camara(puno ? [{ t: 0, ojo: [3.05, 2.05, 2.05], mira: [0.42, 0.02, 0.20], fov: 34, foco: 3.35, abre: 0.013, rolo: 1.5 }, { t: 2.3, ojo: [2.80, 1.85, 1.75], mira: [0.50, 0.06, 0.26], fov: 32, foco: 3.05, abre: 0.013, rolo: 0 }, { t: D, ojo: [2.55, 1.85, 1.62], mira: [0.50, 0.06, 0.28], fov: 33, foco: 2.90, abre: 0.013, rolo: -1 }] : [{ t: 0, ojo: [2.85, 1.80, 1.85], mira: [0.30, 0.02, 0.24], fov: 36, foco: 3.1, abre: 0.013, rolo: -1 }, { t: 1.15, ojo: [2.20, 2.25, 1.85], mira: [-0.40, 0.06, 0.26], fov: 37, foco: 3.3, abre: 0.013, rolo: 0 }, /* (corre a la par del fuego, de costado: mirando brazo arriba se veía dónde termina la manga) */ { t: D, ojo: [-0.85, 3.00, 1.45], mira: [-1.95, 0.05, 0.20], fov: 34, foco: 3.35, abre: 0.013, rolo: 2 }], t, { mano: 0.8, sacude: 0.55 * lu + 0.5 * bebe * (puno ? 0 : 1) }), previa = antes ?? cam; antes = cam;
    /* (el mismo rojo que su fuego en a5_cae.ts: en ámbar no casaba con la pintura de la que viene) */ const co: [number, number, number] = [6.0 * L, 1.68 * L, 0.29 * L], pe = puno ? 0.55 * (1 - mu) : 0.30 + 3.2 * sua(1.6, 2.5, t) * (0.85 + 0.15 * Math.sin(t * 19));
    return {
      cam, antes: previa, piezas: [{ c: M.gl, calor: Math.min(1.25, vi) * (1 - mu), furia: bebe }, { c: H.gl }], llamas: ll, tapan: m.capsulas(),
      ab: { ld: [-0.30, 0.55, 0.78], lc: [0.20, 0.22, 0.28], rd: [-0.72, -0.55, 0.42], rc: [0.30, 0.31, 0.38], cielo: [0.0085, 0.0095, 0.0125], piso: [0.006, 0.005, 0.005], recorte: 1.1, expo: 1.15, puntos: [{ p: B, r: 7.5, c: co, o: 0.25 }, { p: [-3.55, 0.75, 1.1] as P3, r: 5.5, c: [4.9 * pe, 1.35 * pe, 0.24 * pe] as P3, o: 0.2 }] },
      centro: [0, 0, 0.2], radio: 4.2, sombras: 1024, niebla: { c: [0.013, 0.011, 0.010], k: 0.075, alto: 9, base: 0, humo: 0.6, viento: [0.2, 0.1, 0.8], sol: 0.10, amb: 0.5, puntos: 1.0, hasta: 14, g: 0.3 },
      halos: [{ p: B, c: [1.0, 0.29, 0.05] as P3, k: 1.15 * L * (1 + 0.8 * ci), r: 3.4 }, { p: [-4.0, 0.75, 1.1] as P3, c: [1.0, 0.27, 0.045] as P3, k: 0.34 * pe, r: 1.7 }], cielo: { sol: [0, 0, 1], c: [0, 0, 0], k: 0, cenit: [0.0014, 0.0014, 0.0018], horizonte: [0.0018, 0.0016, 0.0016] },
      brillo: 0.13, vineta: 0.85, pelicula: 0.04, satura: 1.14, contraste: 1.24, sombraTinte: [0.97, 0.99, 1.04], tinte: [1.03, 1.0, 0.95], obturador: 0.012, aberra: 0.003,
    };
  };
};
export const PUNO3: Toma3 = { id: 'a5_puno', dur: 5.4, antes: 0.8, trae, arma: arma(true) };
export const BEBE3: Toma3 = { id: 'a5_bebe', dur: 2.7, antes: 0.8, trae, arma: arma(false) };
