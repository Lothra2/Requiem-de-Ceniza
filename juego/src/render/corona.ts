// La corona de líquido (23 dic 2026). La ola de sangre del berserker eran tiras macizas alrededor de un óvalo (en los costados se leían como
// ladrillos) y el frasco que se rompía soltaba gas pero nada mojado. Esto es lo que hace un líquido al reventar contra el piso: una lámina que se
// levanta en corro y se abre hacia afuera, con dedos arriba, que se adelgaza, se agujerea, se corta en hilos y termina en gotas que caen con su peso.
// Se arma por cuadro (20 por segundo) en un lienzo de la rueda: la mitad de atrás va detrás de los cuerpos y la de adelante, delante.
// `__sinCorona` vuelve a lo de antes de cada uno.
import { E } from '../nucleo/lienzo';

const G = globalThis as any;
export type ElLiq = 'sangre' | 'veneno' | 'acido' | 'agua' | 'aceite' | 'escarcha' | 'mercurio' | 'lava' | 'barro' | 'oscuro';
/** Siete tonos, de lo hondo al brillo mojado. */
const TONOS: Record<ElLiq, string> = {
  sangre: '180103 340406 5a080a 8a0e10 b8181a e04a34 ffc4a4',
  veneno: '0a1804 173208 285610 3e8018 5cae22 9ae048 ecffb8',
  acido: '141a02 2c3606 505e0a 7c8c12 aabc20 dcea52 fdffc8',
  agua: '081c28 10323e 1c5060 2e7486 4e9cae 92d0da f0ffff',
  aceite: '0a0604 1a0e06 30190a 4c2a10 704218 b07a34 ffe0a0',
  escarcha: '0a1c3a 153560 25588e 3f86bc 6fb4de b4e0f6 ffffff',
  mercurio: '14161c 282c36 444a56 6a727e 98a0ac ccd2da ffffff',
  lava: '2a0602 5a1004 981c06 d83c0c f87a1c ffc04a fff4c0',
  barro: '120b05 24170b 3a2714 543a20 72522e 9a7848 d8bc88',
  oscuro: '08040e 160a24 2a1444 432068 643494 9c62cc ecc8ff',
};
const tablas = new Map<string, Uint32Array>();
function tabla(el: ElLiq) { let t = tablas.get(el); if (t) return t; t = new Uint32Array(7); TONOS[el].split(' ').forEach((s, i) => { const n = parseInt(s, 16); t![i] = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }); tablas.set(el, t); return t; }
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
/** Ruido suave en un aro (se cierra solo): `n` lóbulos alrededor. */
function aroR(s: number, an: number, n: number) { const f = ((an / 6.28318) % 1 + 1) % 1 * n, i = Math.floor(f), u = f - i, k = u * u * (3 - 2 * u); return hsh(s, i % n) * (1 - k) + hsh(s, (i + 1) % n) * k; }

interface Gota { an: number; r: number; z: number; vr: number; vz: number; t0: number; g: number; cae: number }
export interface Corona { x: number; y: number; r: number; el: ElLiq; t: number; d: number; alto: number; sem: number; ux: number; uy: number; dir: number; gs: Gota[]; cv: [HTMLCanvasElement, HTMLCanvasElement] | null; cu: number; ox: number; oy: number; w: number; h: number; fino: boolean; z: number }
const vivas: Corona[] = []; ((window as any).__limpiadores ??= []).push(() => { vivas.length = 0; });
const rueda: HTMLCanvasElement[] = []; let turno = 0;
function lienzo(w: number, h: number) { const N = 32; let c = rueda[turno % N]; if (!c) { c = document.createElement('canvas'); rueda[turno % N] = c; } turno++; if (c.width < w) c.width = w; if (c.height < h) c.height = h; return c; }
const PX = 22.63, PY = 11.31, GRAV = 520;
export const hayCorona = () => !G.__sinCorona && G.__modoAnim === 'b';
/**
 * Una corona en (x, y) que llega a `radio` casillas. `alto`: lo que sube la lámina en puntos. `ux, uy` y `dir` (0 a 1): hacia dónde va la mayor parte (el
 * golpe que viene de un lado). `t` negativo: espera. `z`: a qué altura revienta (en un cuerpo; sin película en el piso).
 */
export function coronaEn(x: number, y: number, radio: number, el: ElLiq, o: { alto?: number; d?: number; t?: number; ux?: number; uy?: number; dir?: number; gotas?: number; fino?: boolean; z?: number } = {}): boolean {
  if (!hayCorona()) return false; if (vivas.length >= (E.tactil ? 6 : 12)) vivas.shift();
  const sem = Math.floor(Math.random() * 1e5), d = o.d ?? 0.34 + 0.09 * Math.sqrt(radio), alto = o.alto ?? 12 + 9 * Math.sqrt(radio), dir = o.dir ?? 0, a0 = Math.atan2(o.uy ?? 0, o.ux ?? 1), ng = Math.round((o.gotas ?? 10 + 9 * radio) * (E.tactil ? 0.55 : 1)), gs: Gota[] = [];
  for (let i = 0; i < ng; i++) { const an = dir > 0 && hsh(sem, i) < dir ? a0 + (hsh(sem, i + 40) - 0.5) * 2 : (i / ng) * 6.28318 + hsh(sem, i + 9) * 0.5, u0 = 0.12 + 0.5 * hsh(sem, i + 77), e = 1 - (1 - u0) ** 2.2, vz = alto * (4.5 + 5 * hsh(sem, i + 21)), t0 = u0 * d; gs.push({ an, r: radio * e * (0.92 + 0.1 * hsh(sem, i + 3)), z: alto * (0.5 + 0.5 * hsh(sem, i + 5)), vr: radio * (0.5 + 1.1 * hsh(sem, i + 13)) / d * 0.55, vz, t0, g: hsh(sem, i + 31) < 0.3 ? 3 : hsh(sem, i + 31) < 0.7 ? 2 : 1, cae: 0 }); const q = gs[i]; q.cae = (q.vz + Math.sqrt(q.vz * q.vz + 2 * GRAV * q.z)) / GRAV; }
  vivas.push({ x, y, r: radio, el, t: o.t ?? 0, d, alto, sem, ux: o.ux ?? 1, uy: o.uy ?? 0, dir, gs, cv: null, cu: -1, ox: 0, oy: 0, w: 0, h: 0, fino: !!o.fino, z: o.z ?? 0 }); return true;
}
/** Lo que dura con las gotas que faltan caer. */
const total = (c: Corona) => c.d + 0.42;
export function moverCoronas(dt: number) { for (let i = vivas.length - 1; i >= 0; i--) { const c = vivas[i]; c.t += dt; if (c.t >= total(c)) vivas.splice(i, 1); } }

/** Pinta el cuadro de ahora en sus dos lienzos (atrás y adelante). */
function pintar(c: Corona) {
  const t = c.t, u = Math.min(1, t / c.d), e = 1 - (1 - u) ** 2.2, r = Math.max(0.08, c.r * e), MX = Math.ceil(c.r * 1.75 * PX) + 14, MY = Math.ceil(c.r * 1.75 * PY) + 8, MZ = Math.ceil(c.alto * 2.6) + 12;
  c.w = MX * 2; c.h = MY * 2 + MZ; c.ox = MX; c.oy = MY + MZ; const W = c.w, H = c.h, N = W * H, T = tabla(c.el), fr = Math.max(1, Math.round(c.r / 1.5 * 2) / 2) /* (el grano va por vuelta: en un anillo de cinco casillas cada lóbulo medía medio cuerpo y se leía como papel recortado) */, im = [new Uint32Array(N), new Uint32Array(N)];
  const pon = (capa: number, x: number, y: number, i: number) => { x = Math.round(x) + c.ox; y = Math.round(y) + c.oy; if (x >= 0 && y >= 0 && x < W && y < H) im[capa][y * W + x] = T[i < 0 ? 0 : i > 6 ? 6 : i]; };
  // lo que corre por el piso detrás de la lámina: una película con estrías que se va rompiendo en hilos
  if (u < 0.95 && !c.z) { const RX = r * PX, RY = r * PY, corte = 0.12 + 0.75 * u; for (let yy = -Math.floor(RY); yy <= RY; yy++) { const w = Math.floor(RX * Math.sqrt(Math.max(0, 1 - (yy / RY) ** 2))); for (let xx = -w; xx <= w; xx++) { const q = Math.hypot(xx / RX, yy / RY), an = Math.atan2(yy / RY, xx / RX); if (q < corte * (0.55 + 0.45 * aroR(c.sem + 4, an, Math.round(13 * fr)))) continue;
        const estria = 0.72 * aroR(c.sem + 7, an + q * 0.25, Math.round(46 * fr)) + 0.28 * aroR(c.sem + 8, an - q * 0.4 + 2, Math.round(97 * fr)), fl = 0.42 + 0.7 * u - 0.3 * q; if (estria < fl) continue; pon(0, xx, yy, q > 0.9 ? 3 : estria > 0.86 && q > 0.55 ? 4 : estria > 0.62 ? 2 : 1); } } }
  // la lámina: de atrás para adelante, de la base al borde
  if (u < 1) {
    const sube = Math.sin(Math.min(1, u * 1.18 + 0.1) * Math.PI) ** 0.8, n = Math.ceil(6.28318 * r * PX * 1.35), abre = 0.16 + 0.34 * u, orden: number[] = [];
    for (let i = 0; i < n; i++) orden.push(-Math.PI / 2 + (i & 1 ? 1 : -1) * Math.ceil(i / 2) / n * 6.28318 * 1); // (de la punta de atrás a la de adelante, por los dos lados)
    for (const an of orden) {
      const ca = Math.cos(an), sa = Math.sin(an), lob = aroR(c.sem, an, Math.round(9 * fr)), dedo = aroR(c.sem + 1, an, Math.round(21 * fr)), fino = aroR(c.sem + 2, an, Math.round(57 * fr));
      // (en casillas el ángulo de pantalla no es el del mundo; para el lado del golpe alcanza con comparar en pantalla)
      const haciaP = c.dir > 0 ? Math.cos(an - Math.atan2((c.ux + c.uy) / 2, c.ux - c.uy)) : 0, k = c.dir > 0 ? Math.max(0.12, 1 - c.dir + c.dir * (0.35 + 0.95 * haciaP)) : 1;
      const h = c.alto * sube * (0.34 + 0.4 * lob + 1.05 * Math.max(0, dedo - 0.52) ** 0.9 * 1.5 + 0.12 * fino) * k; if (h < 1.2) continue;
      const rr = r * (0.94 + 0.12 * lob), capa = sa >= 0 ? 1 : 0, m = Math.ceil(Math.max(h * 1.25, rr * abre * PX * 1.5)); // (los pasos que hagan falta para que no queden filas vacías donde la lámina se acuesta)
      // la luz: arriba a la izquierda; de la mitad de atrás se ve la cara de adentro, de la de adelante la de afuera
      const lz = capa ? -ca * 0.55 - 0.05 : ca * 0.45 + 0.35;
      for (let q = 0; q <= m; q++) { const v = q / m, z = v * h, rz = rr * (1 + abre * v * v * (0.7 + 0.6 * dedo)), hueco = aroR(c.sem + 11, an + v * 0.16, Math.round(74 * fr)) + 0.35 * hsh(Math.floor(v * 7) + c.sem, Math.floor(an * 40));
        if (hueco < (u - 0.3) * 1.5 * (0.35 + v)) continue; // (se adelgaza y se corta en hilos, primero arriba)
        const veta = aroR(c.sem + 5, an + v * 0.1 + u * 0.3, Math.round(64 * fr)); let i = 2.1 + lz * 1.5 + (veta - 0.5) * 2.3 + v * 0.9; if (v > 0.9) i = 5.2 + (veta > 0.55 ? 1 : 0); else if (v < 0.14) i = 0.8; if (veta > 0.93 && v > 0.3) i += 1.6;
        pon(capa, ca * rz * PX, sa * rz * PY - z, Math.round(i)); }
    }
  }
  // las gotas: cada una con su canto, y cuando caen, su salpicada de tres puntos
  for (const q of c.gs) { const s = t - q.t0; if (s < 0) continue; const ca = Math.cos(q.an), sa = Math.sin(q.an); if (s < q.cae) { const rr = q.r + q.vr * s, z = q.z + q.vz * s - GRAV * s * s / 2, x = ca * rr * PX, y = sa * rr * PY - z, capa = sa >= 0 ? 1 : 0, g = q.g, vy = q.vz - GRAV * s;
      if (g === 1) { pon(capa, x, y, 4); if (Math.abs(vy) > 90) pon(capa, x, y + (vy > 0 ? 1 : -1), 2); }
      else if (g === 2) { pon(capa, x, y, 5); pon(capa, x + 1, y, 4); pon(capa, x, y + 1, 3); pon(capa, x + 1, y + 1, 2); if (Math.abs(vy) > 110) { pon(capa, x, y + (vy > 0 ? 2 : -1), 2); } }
      else { for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) pon(capa, x + xx, y + yy, xx + yy < 0 ? 4 : xx + yy > 0 ? 1 : 3); pon(capa, x - 1, y - 1, 6); if (Math.abs(vy) > 110) { pon(capa, x, y + (vy > 0 ? 2 : -2), 2); pon(capa, x, y + (vy > 0 ? 3 : -3), 1); } } }
    else if (s < q.cae + 0.11 && q.g > 1) { const rr = q.r + q.vr * q.cae, x = ca * rr * PX, y = sa * rr * PY, k = (s - q.cae) / 0.11, a = 1 + 3 * k; pon(1, x - a, y - 1 - 2 * Math.sin(k * 3.1), 4); pon(1, x + a, y - 1 - 2 * Math.sin(k * 3.1), 4); pon(1, x, y, 3); pon(1, x + 1, y, 2); } }
  // un canto oscuro por fuera de lo que tiene cuerpo: despega de la arena y de la nieve
  if (!c.fino) { const o = T[0] & 0xffffff | (0xb0 << 24); for (const m of im) { const sale: number[] = []; for (let y = 1; y < H - 1; y++) for (let x = 1, k = y * W + 1; x < W - 1; x++, k++) if (!m[k] && (m[k - W] && m[k - W - 1] && m[k - W + 1])) sale.push(k); for (const k of sale) m[k] = o >>> 0; } }
  c.cv = [lienzo(W, H), lienzo(W, H)]; c.cv.forEach((cv, i) => { const g = cv.getContext('2d')!; g.clearRect(0, 0, cv.width, cv.height); g.putImageData(new ImageData(new Uint8ClampedArray(im[i].buffer), W, H), 0, 0); });
}
type AP = (x: number, y: number) => [number, number];
export function itemsCoronas(ctx: CanvasRenderingContext2D, aP: AP): { prof: number; draw: () => void; ax: number; ay: number }[] {
  const out: any[] = []; for (const c of vivas) { if (c.t < 0) continue; const cu = Math.floor(c.t * 20); if (cu !== c.cu || !c.cv) { c.cu = cu; pintar(c); }
    const cv = c.cv!, dib = (i: number) => () => { const [px, py] = aP(c.x, c.y), s = ctx.imageSmoothingEnabled, a = ctx.globalAlpha; ctx.imageSmoothingEnabled = false; const f = total(c) - c.t; if (f < 0.1) ctx.globalAlpha = a * f / 0.1; ctx.drawImage(cv[i], 0, 0, c.w, c.h, Math.round(px) - c.ox, Math.round(py - c.z) - c.oy, c.w, c.h); ctx.imageSmoothingEnabled = s; ctx.globalAlpha = a; };
    const m = Math.min(1.6, c.r * 0.6); const caja = [-c.ox, -c.z - c.oy, c.w - c.ox, c.h - c.oy - c.z]; out.push({ prof: c.x + c.y - m, ax: c.x, ay: c.y, caja, draw: dib(0) }, { prof: c.x + c.y + m, ax: c.x, ay: c.y, caja, draw: dib(1) }); }
  return out;
}
G.__coronas = { vivas, poner: coronaEn };
