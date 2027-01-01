// El sello de un poder: una medalla de la misma piedra del altar, metida en su hueco, con el dibujo del poder en relieve. De acá salen las dos formas de verlo: el relieve que se talla en la losa (hab_talla.ts) y la foto suelta
// (la que lleva el dedo, la de la ficha, la de elegir un botón y la de la losa a oscuras). Las activas son redondas, las pasivas un rombo, las auras tienen el canto en ondas y la definitiva es más grande y con ocho lóbulos.
import type { Habilidad } from '../datos/clases';
import { iconoPintado } from '../ui/iconos_hab';

export type V3 = [number, number, number];
export type FormaSello = 'medalla' | 'rombo' | 'aura' | 'corona';
export const formaDe = (hb: Habilidad): FormaSello => (hb.definitiva ? 'corona' : hb.tipo === 'pasiva' ? 'rombo' : hb.tipo === 'aura' ? 'aura' : 'medalla');
/** Cuánto sale del centro, en radios. */
export const SALE: Record<FormaSello, number> = { medalla: 1, rombo: 1.16, aura: 1.02, corona: 1.3 };
/** De qué color arde cada elemento (luz, puede pasar de uno). */
export const ARDE: Record<string, V3> = { fuego: [1, 0.36, 0.07], frio: [0.30, 0.72, 1], rayo: [0.58, 0.70, 1], veneno: [0.42, 0.95, 0.18], sombra: [0.66, 0.30, 1], luz: [1, 0.78, 0.34], sangre: [1, 0.10, 0.07], fisico: [1, 0.60, 0.30] };
export const colorDe = (hb: Habilidad): V3 => ARDE[hb.elem] ?? ARDE.fisico;
/** Qué es cada punto: el fondo de la medalla, su dibujo, su canto, y el foso que la rodea (por donde entra la sangre). */
export const CAMPO = 2, DIBUJO = 3, ARO = 4, FOSO = 6;
export interface Relieve { n: number; c: number; /** altura, en unidades de la losa */ Z: Float32Array; K: Uint8Array; /** lo claro del dibujo, y en el fondo lo cerca que está de él */ G: Uint8Array; /** cuándo le llega la sangre desde su puerta (abajo) */ S: Uint8Array }
const guarda = new Map<string, Relieve>(), fotos = new Map<string, HTMLCanvasElement>();
/** A cuánto está el borde (negativo: adentro), en puntos. */
function borde(f: FormaSello, x: number, y: number, R: number) {
  if (f === 'rombo') { const u = Math.abs(x), v = Math.abs(y), s = u + v; return (s - R * 1.16) * Math.SQRT1_2 + 0.055 * R * (1 - Math.abs(u - v) / Math.max(1e-3, s)); }
  const r = Math.hypot(x, y), a = Math.atan2(y, x); if (f === 'aura') return r - R * (0.965 + 0.055 * Math.cos(a * 12)); if (f === 'corona') return r - R * 1.3 * (0.885 + 0.115 * Math.pow(Math.abs(Math.cos(a * 4)), 0.7)); return r - R;
}
/** El relieve de una medalla de radio `R` (puntos). `puerta`: por dónde le entra la sangre (radianes, 0 a la derecha, abajo es PI / 2). */
export function relieve(hb: Habilidad, R: number, puerta = Math.PI / 2): Relieve {
  const k = `${hb.id}|${hb.glifo}|${R.toFixed(2)}|${puerta.toFixed(2)}`, ya = guarda.get(k); if (ya) return ya;
  const f = formaDe(hb), c = Math.ceil(R * SALE[f] + 3), n = c * 2, Z = new Float32Array(n * n), K = new Uint8Array(n * n), G = new Uint8Array(n * n), S = new Uint8Array(n * n), b = Math.max(1.9, R * 0.17);
  // el dibujo, tres veces más fino y promediado: así el bisel sale parejo
  const q = 3, l = Math.round(R * (f === 'rombo' ? 1.46 : f === 'corona' ? 2.08 : 1.74)), cv = iconoPintado(hb, l * q, false, true, true), D = cv.getContext('2d')!.getImageData(0, 0, l * q, l * q).data, al = new Float32Array(l * l), lu = new Float32Array(l * l); let lo = 1, hi = 0;
  for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { let a = 0, s = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const o = ((y * q + j) * l * q + x * q + i) * 4, w = D[o + 3] / 255, v = (D[o] * 0.34 + D[o + 1] * 0.5 + D[o + 2] * 0.16) / 255; /* (el contorno negro del ícono no es cuerpo) */ const m = w * Math.min(1, Math.max(0, (v - 0.10) * 9)); a += m; s += v * m; } al[y * l + x] = a / (q * q); lu[y * l + x] = a > 0.01 ? s / a : 0; if (a > 4) { lo = Math.min(lo, lu[y * l + x]); hi = Math.max(hi, lu[y * l + x]); } }
  const en = (x: number, y: number) => (x >= 0 && y >= 0 && x < l && y < l ? al[y * l + x] : 0), dx = c - l / 2, cer = new Float32Array(n * n).fill(99);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const px = x + 0.5 - c, py = y + 0.5 - c, d = borde(f, px, py, R), i = y * n + x; if (d > 2.4) continue; let an = Math.atan2(py, px) - puerta; an = Math.abs(Math.atan2(Math.sin(an), Math.cos(an))) / Math.PI;
    if (d > 0) { /* el foso */ Z[i] = -0.30 * Math.sin(Math.min(1, d / 2.1) * Math.PI); K[i] = d < 2.05 ? FOSO : 0; G[i] = Math.round(255 * Math.sin(Math.min(1, d / 2.1) * Math.PI)); S[i] = Math.round(an * 250); continue; }
    const lado = Math.round(x - dx), alto = Math.round(y - dx), a = d < -b * 0.9 ? en(lado, alto) : 0, v = a > 0.01 ? (lu[alto * l + lado] - lo) / Math.max(0.15, hi - lo) : 0, r = Math.hypot(px, py) / R;
    const aro = d > -b ? 0.17 * Math.sqrt(Math.max(0, 1 - Math.pow((d + b * 0.5) / (b * 0.5), 2))) : 0, campo = 0.17 - 0.05 * Math.min(1, r) * (f === 'rombo' ? 0 : 1); Z[i] = d > -b ? 0.19 + aro : campo;
    if (a > 0.32) { const e = Math.min(1, (a - 0.2) * 1.6), dentro = Math.min(en(lado - 1, alto), en(lado + 1, alto), en(lado, alto - 1), en(lado, alto + 1)); Z[i] = Math.max(Z[i], campo + e * (0.10 + 0.07 * Math.min(1, dentro * 1.3)) + 0.10 * (v - 0.45) * e); K[i] = DIBUJO; G[i] = Math.round(40 + 215 * Math.min(1, v) * (0.55 + 0.45 * Math.min(1, dentro * 1.2))); cer[i] = 0; } else K[i] = d > -b ? ARO : CAMPO;
    S[i] = Math.round(Math.min(1, (0.5 - 0.5 * (px * Math.cos(puerta) + py * Math.sin(puerta)) / (R * SALE[f]))) * 250);
  }
  // en el fondo, lo cerca que está cada punto del dibujo: por ahí se derrama su luz
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; cer[i] = Math.min(cer[i], cer[i - 1] + 1, cer[i - n] + 1, cer[i - n - 1] + 1.41, cer[i - n + 1] + 1.41); } for (let y = n - 2; y > 0; y--) for (let x = n - 2; x > 0; x--) { const i = y * n + x; cer[i] = Math.min(cer[i], cer[i + 1] + 1, cer[i + n] + 1, cer[i + n + 1] + 1.41, cer[i + n - 1] + 1.41); }
  for (let i = 0; i < n * n; i++) if (K[i] === CAMPO || K[i] === ARO) G[i] = Math.round(255 * Math.exp(-cer[i] * 3.1 / R));
  const s: Relieve = { n, c, Z, K, G, S }; if (guarda.size > 260) guarda.delete(guarda.keys().next().value!); guarda.set(k, s); return s;
}
const ruido = (x: number, y: number) => { let h = Math.imul(x * 374761393 + y * 668265263, 1274126177); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000; };
/** La medalla suelta, alumbrada por una vela que está arriba a la izquierda. `arde`: 0 piedra apagada, 1 a todo fuego. `tibia`: la que se puede aprender. */
export function fotoSello(hb: Habilidad, R: number, arde: number, tibia = false, A = 13): HTMLCanvasElement {
  const q = Math.round(arde * 5) / 5, k = `${hb.id}|${hb.glifo}|${R.toFixed(1)}|${q}|${tibia ? 1 : 0}`, ya = fotos.get(k); if (ya) return ya; const r = relieve(hb, R), { n, Z, K, G } = r, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d')!, I = x.createImageData(n, n), o = I.data, co = colorDe(hb), L = [-0.50, -0.62, 0.60], dim = q > 0 ? 1 : tibia ? 0.95 : 0.66;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * n + i, k4 = K[p]; if (!k4) continue; const z = (a: number, b: number) => Z[Math.max(0, Math.min(n - 1, b)) * n + Math.max(0, Math.min(n - 1, a))], gx = (z(i - 1, j) - z(i + 1, j)) * A * 0.62, gy = (z(i, j - 1) - z(i, j + 1)) * A * 0.62, m = Math.hypot(gx, gy, 1), nl = Math.max(0, (gx * L[0] + gy * L[1] + L[2]) / m), es = Math.pow(nl, 14) * 0.35, b = (k4 === FOSO ? 0.10 : k4 === DIBUJO ? 0.44 : k4 === ARO ? 0.40 : 0.24) * (0.88 + 0.24 * ruido(i, j)), g = G[p] / 255;
    const c = [b * (nl * 1.55 + 0.16) + es, b * (nl * 1.18 + 0.17) + es * 0.8, b * (nl * 0.84 + 0.20) + es * 0.55]; for (let t = 0; t < 3; t++) { c[t] *= dim; if (q > 0) { if (k4 === DIBUJO) { const w = Math.pow(g, 2.2) * 0.75 * q; c[t] = c[t] * (1 - 0.8 * q) + (co[t] * (1 - w) + w) * (0.34 + 0.80 * g) * (0.45 + 0.60 * q); } else if (k4 === FOSO) c[t] = c[t] * 0.5 + [0.52, 0.03, 0.02][t] * g; else c[t] += co[t] * g * g * (k4 === ARO ? 0.22 : 0.42) * q; } else if (tibia) { if (k4 === FOSO) c[t] += [0.50, 0.04, 0.03][t] * g; else if (k4 === DIBUJO) c[t] += [0.20, 0.10, 0.05][t]; } }
    const tr = ((((i & 3) ^ (j & 3)) * 5) % 16) / 16 - 0.5; for (let t = 0; t < 3; t++) o[p * 4 + t] = Math.round(Math.max(0, Math.min(1, Math.floor(Math.pow(Math.min(1, c[t]), 0.80) * 34 + tr * 0.8 + 0.5) / 34)) * 255); o[p * 4 + 3] = 255; }
  x.putImageData(I, 0, 0); if (fotos.size > 300) fotos.delete(fotos.keys().next().value!); fotos.set(k, cv); return cv;
}
