// Los árboles que ya no están vivos y lo que les creció encima (25 dic 2026). El de las telarañas eran cápsulas con una reja de sogas; el de la jaula, una pajarera; los secos y
// los quemados, tocones de plastilina; los hongos, de cuento de hadas (sombrero morado, lunares). Mismos nombres, variantes y huella. La garra es la del camposanto y los hilos,
// los de seda.ts. Todo se arma a su tamaño final: `conTejido` lo devuelve achicado a `armar` porque objeto.ts lo vuelve a agrandar al registrar.
import { herramientas, type Arma, type ObjetoDef, type Pieza } from '../objeto';
import { MATERIALES } from '../materiales';
import { bulto, hueso, KZ, masa, ruido, type Comp, type Render, type V3 } from '../render';
import { G, bajoTierra, calavera, cuervo, huesos, matas, musgo, raiz } from '../kit_muerte';
import { curva, garra, type Garra } from './arbol_garra';
import { comba, conHilos, escalar, girar90, largo, mz, type Hilo } from './seda';
import { capullo, pano, presa, type Tejido } from './telaranas';

const TAU = Math.PI * 2, M = MATERIALES, az = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k, en = (a: Arma, x: number, y: number) => x + a.r() * (y - x);
const veta = (k = 1) => (p: V3) => (ruido(p[0] * 0.75, p[1] * 0.75, p[2] * 0.05) - 0.5) * 0.55 * k - (ruido(p[0] * 2.2, p[1] * 2.2, p[2] * 0.3) > 0.66 ? 0.16 * k : 0);
Object.assign(M, {
  am_ceniza: { rampa: ['#0b0a09', '#171513', '#25221e', '#35312b', '#474139', '#5b5449', '#70685b', '#877e6f'], ruido: 0.4, escala: 0.35, patron: veta() },
  am_selva: { rampa: ['#080706', '#110f0c', '#1b1813', '#27231b', '#342f24', '#423b2e', '#524939'], ruido: 0.45, escala: 0.35, patron: veta() },
  am_carbon: { rampa: ['#040303', '#0a0808', '#121010', '#1c1917', '#292522', '#38332f', '#4a443f'], ruido: 0.5, escala: 0.4, brillo: 0.12, patron: (p: V3) => veta(0.8)(p) - (ruido(p[0] * 0.55, p[1] * 0.55, p[2] * 0.42) > 0.7 ? 0.2 : 0) },
  am_podrida: { rampa: ['#0a0807', '#15110d', '#221b15', '#31271e', '#423528', '#544434', '#685542'], ruido: 0.5, escala: 0.4, patron: veta(1.1) },
  am_hierro: { rampa: ['#0e0a08', '#1f1611', '#35261c', '#4e382a', '#69503e', '#866c57', '#a58d76'], ruido: 0.5, escala: 0.9, brillo: 0.35, patron: (p: V3) => (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7) - 0.5) * 0.3 },
  hg_centro: { rampa: ['#0b0706', '#170f0b', '#261a13', '#37271c', '#493526', '#5d4633'], ruido: 0.4, escala: 0.8 },
  hg_ocre: { rampa: ['#17100a', '#2a1e13', '#40301f', '#58432c', '#71593c', '#8b714f'], ruido: 0.35, escala: 0.8 },
  hg_canto: { rampa: ['#231f19', '#3d362b', '#595041', '#776c59', '#968a73', '#b3a78e', '#cdc2a9'], ruido: 0.25, escala: 0.8 },
  hg_poros: { rampa: ['#15110d', '#272019', '#3c3227', '#534637', '#6b5b48'], ruido: 0.5, escala: 1.6 },
  hg_tinta: { rampa: ['#020202', '#070607', '#0e0c0e', '#171418', '#262127', '#3d353f'], ruido: 0.15, escala: 0.6, brillo: 0.9 },
  hg_palido: { rampa: ['#28251f', '#433e35', '#635c4f', '#857c6b', '#a79d89', '#c5bba6', '#ded6c3'], ruido: 0.22, escala: 0.7, patron: (p: V3) => (ruido(p[0] * 0.9, p[1] * 0.9, p[2] * 0.35) - 0.5) * 0.35 },
  hg_carne: { rampa: ['#1d1715', '#362b27', '#54443d', '#776257', '#998374', '#b8a492', '#d3c3b1'], ruido: 0.25, escala: 0.6, brillo: 0.2 },
  hg_gota: { rampa: ['#100102', '#260304', '#430609', '#650b0e', '#8a1314', '#c23a32'], ruido: 0.1, escala: 0.8, brillo: 1 },
  hg_dedo: { rampa: ['#1a0405', '#380a0b', '#5c1312', '#821f1a', '#a63226', '#c5523c', '#dd7c5e'], ruido: 0.25, escala: 0.9, brillo: 0.55 },
  hg_noche: { rampa: ['#07080b', '#0f1218', '#191e27', '#252c38', '#333c4a', '#434e5e'], ruido: 0.3, escala: 0.6, brillo: 0.35 },
  hg_tallo: { rampa: ['#0f1113', '#1c2023', '#2d3337', '#41494e', '#586167', '#727c81'], ruido: 0.25, escala: 0.6, brillo: 0.2 },
});

/** Azar propio de cada variante: con el de la semilla todos los árboles salían con los brazos en el mismo sitio. */
export const propio = (id: string, v: string) => { let h = 7; for (const c of id + '|' + v) h = (h * 31 + c.charCodeAt(0)) % 99991; return herramientas(h); };
/** Da `armar` y `pintar` a una pieza con hilos. `esc`: cuánto la agranda objeto.ts por su nombre. */
export function conTejido(fn: (v: string, f: number, a: Arma) => Tejido, esc = 1): Pick<ObjetoDef, 'armar' | 'pintar'> {
  const t = (v: string, f: number, a: Arma) => fn(v.replace(/_y$/, ''), f, a);
  return {
    armar: (v, f, a) => { const q = t(v, f, a), ps = escalar(q.ps, 1 / esc); bajoTierra(ps); return q.luz ? { piezas: ps, resplandor: q.luz } : ps; },
    pintar: (v, f, seed) => { const q = t(v, f, herramientas(seed)), y = v.endsWith('_y'), ps = y ? girada(q.ps) : [...q.ps]; bajoTierra(ps); const R = globalThis as any, antes = R.__relieve; R.__relieve = true; const r = conHilos(ps, y ? girar90(q.hs) : q.hs, { luz: q.tras && !q.tinta ? undefined : q.luz }); q.tras?.(r); R.__relieve = antes; return antes ? r : { img: r.img, ancla: r.ancla }; },
  };
}
/** 90 grados (x pasa a y): cada pieza girada en su sitio. */
function girada(ps: Pieza[]): Pieza[] {
  const R = (v: V3): V3 => [-v[1], v[0], v[2]];
  return ps.map((p): Pieza => {
    if (p.k === 'conv') return { ...p, planos: p.planos.map(([n, d]) => [R(n), d] as [V3, number]), pts: p.pts.map(R) };
    if (p.k === 'cono') return { ...p, o: R(p.o), ex: R(p.ex), ey: R(p.ey), ez: R(p.ez) };
    if (p.k === 'elip') return { ...p, c: R(p.c), ex: R(p.ex), ey: R(p.ey), ez: R(p.ez) };
    return girarMasa(p, R);
  });
}
const girarMasa = (p: Extract<Pieza, { k: 'masa' }>, R: (v: V3) => V3): Pieza => masa(p.comps.map((q): Comp => (q.f === 'hueso' ? hueso(R(q.a), R(q.b), q.r0, q.r1, { mat: q.mat, tono: q.tono, k: q.k }) : bulto(R(q.c), q.r, { mat: q.mat, tono: q.tono, k: q.k, ejes: [R(q.ex), R(q.ey), R(q.ez)] }))), { mat: p.mat, tono: p.tono, suave: p.suave });

// ------------------------------------------------------------------ el árbol de las telarañas
/** Carpas de seda entre los dedos de cada mano, paños de brazo a brazo y cortinas que bajan: el árbol entero amortajado. */
export function arbolSeda(v: string, _f: number, a: Arma): Tejido {
  const { ps, g } = raiz(a), hs: Hilo[] = [];
  const t = garra(g, 158, 9, { tor: 1, brazos: 5, abre: 0.4, L: 1.1, dedos: 1, mat: 'am_selva' }); musgo(g.sub(0, 0, 0, 40), 4, -6, 6, 10, 1, 18, 'abo_musgo'); matas(g, 8, 20, 17);
  const B = t.brazos, hebra = (p: V3, q: V3, c: number, al: number, l: number) => hs.push({ pts: comba(p, q, c), a: al, l }), dedo = (b: Garra['brazos'][0]) => { const d = b.dedos[Math.floor(a.r() * b.dedos.length)], k = a.r() * (d.length - 1.01), i = Math.floor(k); return mz(d[i], d[i + 1], k - i); }, brazo = (b: Garra['brazos'][0], x: number) => { const k = Math.max(0, Math.min(0.999, x)) * (b.br.length - 1), i = Math.floor(k); return mz(b.br[i], b.br[i + 1], k - i); };
  for (const b of B) {
    for (let i = 0; i < 250; i++) { const p = dedo(b), q = a.r() < 0.6 ? dedo(b) : brazo(b, en(a, 0.4, 1)); if (largo(p, q) > 62) continue; hebra(p, q, en(a, 0, 3), en(a, 0.05, 0.15), en(a, 0.55, 0.95)); }
    for (let i = 0; i < 22; i++) hebra(dedo(b), a.r() < 0.5 ? dedo(b) : brazo(b, en(a, 0.3, 1)), en(a, 0.5, 4), en(a, 0.32, 0.62), en(a, 0.6, 0.85));
    // lo que cuelga de los dedos y del brazo
    for (let i = 0; i < 15; i++) { const p = a.r() < 0.6 ? dedo(b) : brazo(b, a.r()), n = Math.min(p[2] - 2, en(a, 6, 34) * (a.r() < 0.2 ? 1.8 : 1)); hs.push({ pts: [p, [p[0] + az(a, 1.4), p[1] + az(a, 0.6), p[2] - n * 0.6], [p[0] + az(a, 3), p[1] + az(a, 1), p[2] - n]], a: en(a, 0.25, 0.55), l: 0.72 }); }
  }
  // paños entre brazos vecinos (los que miran a la cámara) y del brazo al tronco
  const orden = [...B].sort((p, q) => q.br[4][0] + q.br[4][1] - p.br[4][0] - p.br[4][1]);
  B.forEach((b, i) => { const c = B[(i + 1) % B.length], m = mz(b.br[3], c.br[3], 0.5); if (m[0] + m[1] < -26) return; pano(a, hs, (t0) => brazo(b, 0.25 + t0 * 0.75), (t0) => brazo(c, 0.25 + t0 * 0.75), { cables: 5, cruces: 16, velo: 420, tirantes: 0, baja: 7, panza: 1, lobulos: [[0.08, 0.5, 0.3, 0.5], [0.92, 0.5, 0.3, 0.5]], huecos: [[en(a, 0.35, 0.65), en(a, 0.4, 0.75), 0.17, 0.2]] }); });
  for (const b of orden.slice(0, 3)) { const lado = b.br[3], pie: V3 = [lado[0] * 0.55 + az(a, 4), lado[1] * 0.55 + az(a, 4), 0]; pano(a, hs, (k) => { const q = mz([t.tronco[0][0], t.tronco[0][1], 6], t.tronco[5], k); return [q[0] + Math.sign(lado[0]) * 4, q[1] + Math.sign(lado[1]) * 4, q[2]]; }, (k) => (k < 0.25 ? mz(pie, brazo(b, 0.95), k) : mz(pie, brazo(b, 0.95), k)), { cables: 7, cruces: 24, velo: 760, tirantes: 5, baja: 5, panza: 2, huecos: [[0.55, 0.42, 0.24, 0.2]] }); }
  if (v === 'con_capullos') {
    const k = [...B].filter((b) => b.br[4][0] + b.br[4][1] > -14 && b.br[4][2] > 74).sort((p, q) => Math.abs(q.br[4][0] - q.br[4][1]) - Math.abs(p.br[4][0] - p.br[4][1]))[0] ?? orden[0], q = brazo(k, 0.98); presa(a, ps, hs, [q[0], q[1] + 1, q[2] - 66], 48, 0, 1, true); hebra(q, [q[0], q[1], q[2] - 7], 0, 0.8, 0.8); hebra([q[0] + 3, q[1], q[2] + 1], [q[0], q[1], q[2] - 7], 0, 0.6, 0.7);
    for (const [b, x, L, r, n] of [[1, 0.9, 24, 5, 12], [1, 0.55, 14, 3.4, 8], [2, 0.88, 19, 4.2, 14], [3, 0.8, 26, 5.4, 9], [0, 0.5, 13, 3.1, 7], [4, 0.85, 17, 4, 10]] as const) { const p = brazo(orden[b], x); capullo(a, ps, hs, [p[0], p[1] + 1, p[2] - 1.5], n, L, r, az(a, 1)); }
  }
  for (let i = 0; i < 110; i++) { const w = a.r() * TAU, d = en(a, 8, 30), n = en(a, 5, 14), u = a.r() * TAU, p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.3]; hs.push({ pts: [p, [p[0] + Math.cos(u) * n, p[1] + Math.sin(u) * n, 0.3]], a: en(a, 0.05, 0.16), l: 0.7 }); }
  calavera(g.sub(17, 13, 0, 30), 3.4); huesos(g, 4, 8, 6, 14, 12, 0.9, 4); return { ps, hs };
}

/** Un arbolito vencido por el peso de lo que cuelga: devuelve por dónde va su lomo. */
export function vencido(g: G): V3[] {
  const a = g.a, L = curva([-19, 9, 0], -0.62, 1.5, 1.75, 108, 9, 1, a), cs: Comp[] = []; for (let i = 1; i < L.length; i++) cs.push(g.hu(L[i - 1], L[i], 4.6 * (1 - (i - 1) * 0.088), 4.6 * (1 - i * 0.088)));
  for (let i = 0; i < 5; i++) { const w = (i / 5) * TAU + a.r(), r = en(a, 9, 15); cs.push(g.hu([L[0][0], L[0][1], 5], [L[0][0] + Math.cos(w) * r, L[0][1] + Math.sin(w) * r, -0.8], 2.8, 0.5)); } for (const [i, w, l] of [[4, 2.2, 24], [6, -0.8, 21], [7, 1.9, 15]] as const) { const r = curva(L[i], w, 0.9, 1.7, l, 4, w, a); for (let k = 1; k < 5; k++) cs.push(g.hu(r[k - 1], r[k], 1.6 * (1 - (k - 1) * 0.2), Math.max(0.35, 1.6 * (1 - k * 0.23)))); }
  g.masa(cs, { mat: 'am_selva', suave: 1.5 }); return L;
}
// ------------------------------------------------------------------ secos, quemados y el de la jaula
/** Soga trenzada de a dos puntos. */
export const soga = (hs: Hilo[], pts: V3[], c = 1) => { const T: [number, number, number][] = [[92, 74, 50], [58, 45, 30]]; for (let i = 1; i < pts.length; i++) { const n = Math.max(1, Math.round(largo(pts[i - 1], pts[i]) / 1.6)); for (let k = 0; k < n; k++) hs.push({ pts: [mz(pts[i - 1], pts[i], k / n), mz(pts[i - 1], pts[i], (k + 1) / n)], a: 1 * c, l: 0.5, w: 2, c: T[(k + i) % 2] }); } };
/** Líquenes y barbas que cuelgan de los brazos. */
function barbas(a: Arma, hs: Hilo[], t: Garra, n: number, l = 0.3) { for (let i = 0; i < n; i++) { const b = t.brazos[Math.floor(a.r() * t.brazos.length)], d = a.r() < 0.5 ? b.br : b.dedos[Math.floor(a.r() * b.dedos.length)], k = Math.floor(a.r() * (d.length - 1)), p = mz(d[k], d[k + 1], a.r()), m = en(a, 4, 15); for (let j = 0; j < 3; j++) { const dx = az(a, 1.6); hs.push({ pts: [[p[0] + dx, p[1], p[2]], [p[0] + dx + az(a, 1), p[1], p[2] - m * en(a, 0.4, 1)]], a: en(a, 0.4, 0.75), l: l * en(a, 0.7, 1.2), c: [78 + az(a, 14), 80 + az(a, 12), 64 + az(a, 10)] }); } } }
export function arbolSeco(v: string): Tejido {
  const a = propio('seco', v), { ps, g } = raiz(a), hs: Hilo[] = [], mat = 'am_ceniza'; let t: Garra;
  if (v === 'torcido') t = garra(g, 122, 9, { tor: 1.7, brazos: 4, inclina: 0.5, abre: 0.35, L: 1.25, mat });
  else if (v === 'partido') {
    t = garra(g, 136, 9.6, { tor: 0.5, brazos: 1, partido: true, mat });
    // la copa que se vino abajo, todavía agarrada del astillón
    const c = g.sub(13, 3, 9, -24, 80, 'y').sub(0, 0, 0, 0, 0); garra(c, 112, 6.8, { tor: 0.6, brazos: 4, L: 1.05, sinRaices: true, mat }); const z = t.tronco[7][2]; for (let i = 0; i < 7; i++) { const w = a.r() * TAU, r = 5 * a.r(); g.poli([[Math.cos(w) * r - 1.2, Math.sin(w) * r, z * 0.88], [Math.cos(w) * r + 1.2, Math.sin(w) * r, z * 0.88], [Math.cos(w) * r, Math.sin(w) * r + 1.2, z * 0.88], [Math.cos(w) * r * 1.3, Math.sin(w) * r * 1.3, z + en(a, 6, 17)]], { mat: 'am_podrida', tono: 0.1 }); }
  } else t = garra(g, v === 'ahorcado' ? 146 : 152, v === 'ahorcado' ? 8.2 : 7.6, { tor: v === 'ahorcado' ? 0.8 : 1, brazos: v === 'ahorcado' ? 4 : 5, abre: v === 'ahorcado' ? 0.45 : 0.1, L: v === 'ahorcado' ? 1.15 : 1, mat });
  if (v === 'ahorcado') { // la soga que sobró: el nudo, el lazo vacío y otra cortada
    const b = [...t.brazos].filter((x) => x.br[3][0] + x.br[3][1] > -30).sort((p, q) => Math.abs(q.br[3][0] - q.br[3][1]) - Math.abs(p.br[3][0] - p.br[3][1]))[0] ?? t.brazos[0], p = b.br[3], z = p[2] - 34, R = 4.4; soga(hs, [[p[0], p[1], p[2] + b.r * 0.5], [p[0], p[1], z + R + 5]]); for (let i = 0; i < 4; i++) soga(hs, [[p[0] - 1.2, p[1] + 1.2, z + R + 1 + i * 1.5], [p[0] + 1.2, p[1] - 1.2, z + R + 1.6 + i * 1.5]]);
    const L: V3[] = []; for (let i = 0; i <= 14; i++) { const w = (i / 14) * TAU + Math.PI / 2; L.push([p[0] + Math.cos(w) * R * 0.72, p[1] - Math.cos(w) * R * 0.72, z + Math.sin(w) * R * 1.25 - 1]); } soga(hs, L); const q = b.br[2]; soga(hs, [[q[0], q[1], q[2] + 2], [q[0] + 0.6, q[1] + 0.6, q[2] - 13]]); for (let i = 0; i < 5; i++) hs.push({ pts: [[q[0] + 0.6, q[1] + 0.6, q[2] - 13], [q[0] + az(a, 2.4), q[1] + 0.6, q[2] - 18]], a: 0.8, l: 0.5, c: [92, 74, 50] });
    const m = t.puntas.reduce((x, y) => (y[2] > x[2] ? y : x)); cuervo(g.sub(m[0], m[1], m[2] - 0.6, 40), 'posado', 0, 8, 0.85);
  }
  barbas(a, hs, t, v === 'partido' ? 10 : 20); musgo(g.sub(0, 0, 0, 40), 4, -5, 5, 8, 1, 16, 'abo_musgo'); matas(g, 5, 14, 12); return { ps, hs };
}
/** La brasa que sigue viva en las grietas: venas sobre el carbón ya pintado, más encendidas hacia el pie, y la ceniza que se levanta. */
export function venas(r: Render, z0: number, z1: number, k: number, fase = 0) {
  const W = r.img.w, H = r.img.h, D = r.img.data, A = r.alt!.data, N = r.rel!.data, [ax, ay] = r.ancla, R: [number, number, number][] = [[58, 10, 4], [122, 26, 8], [196, 62, 16], [244, 132, 40], [255, 206, 112]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = (y * W + x) * 4; if (D[b + 3] !== 255 || A[b + 3] !== 255) continue; const z = A[b] + A[b + 1] / 255; if (z < z0 || z > z1) continue; const sx = x - ax, s2 = 2 * (y - ay + KZ * z), X = (s2 + sx) / 2, Y = (s2 - sx) / 2;
    const n = Math.abs(ruido(X * 0.24 + 3, Y * 0.24, z * 0.085 + 5) - 0.5), zona = ruido(X * 0.06 + fase, Y * 0.06, z * 0.035 + 9), f = 1 - (z - z0) / (z1 - z0), w = (0.012 + 0.05 * k * f) * Math.max(0, (zona - 0.36) * 2.6); if (w <= 0.004) continue;
    if (n < w) { const t = Math.min(0.999, (1 - n / w) * (0.45 + 0.55 * f) + 0.12) * (R.length - 1), i = Math.floor(t), e = t - i; for (let c = 0; c < 3; c++) D[b + c] = R[i][c] + (R[i + 1][c] - R[i][c]) * e; N[b + 3] = 128; }
    else if (n < w * 2.6) { const e = (1 - (n - w) / (w * 1.6)) * 0.42; D[b] += (120 - D[b]) * e; D[b + 1] += (34 - D[b + 1]) * e; D[b + 2] += (12 - D[b + 2]) * e; }
  }
}
export function arbolQuemado(v: string): Tejido {
  const a = propio('quemado', v), { ps, g } = raiz(a), hs: Hilo[] = [], vivo = v !== 'carbon', tocon = v === 'muñon', mat = 'am_carbon', t = tocon ? garra(g, 104, 12.5, { tor: 0.6, brazos: 1, partido: true, L: 0.6, dedos: -1, mat }) : garra(g, 146, 9, { tor: 0.7, brazos: 4, abre: 0.05, L: 0.82, dedos: -1, mat });
  // astillas del corte y ramas que no quedaron enteras
  const z = t.tronco[7][2]; if (tocon) for (let i = 0; i < 9; i++) { const w = a.r() * TAU, r = 6.4 * Math.sqrt(a.r()), c = t.tronco[7]; g.poli([[c[0] + Math.cos(w) * r - 1.4, c[1] + Math.sin(w) * r, z * 0.82], [c[0] + Math.cos(w) * r + 1.4, c[1] + Math.sin(w) * r, z * 0.82], [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r + 1.6, z * 0.82], [c[0] + Math.cos(w) * r * 1.15, c[1] + Math.sin(w) * r * 1.15, z + en(a, 4, 20)]], { mat }); }
  if (tocon) { const c = t.tronco[7], e = t.tronco[4]; g.masa([g.hu([e[0], e[1], e[2]], [c[0], c[1], z + 14], 3.2, 4.6)], { mat: 'negro', resta: true }); g.elip(e[0], e[1], e[2] + 9, 4.4, 4.4, 3, { mat: 'abo_brasa', tono: 0.1 }); }
  for (let i = 0; i < 9; i++) { const w = a.r() * TAU, d = en(a, 13, 25), l = en(a, 5, 12), u = a.r() * TAU, p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 1]; g.palo(p, [p[0] + Math.cos(u) * l, p[1] + Math.sin(u) * l, en(a, 0.6, 2.4)], en(a, 0.8, 1.7), { mat, r1: 0.4 }); }
  for (let i = 0; i < 240; i++) { const w = a.r() * TAU, d = 27 * Math.sqrt(a.r()), n = en(a, 1.5, 5), u = a.r() * TAU, p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.2], c = 34 + a.r() * 46; hs.push({ pts: [p, [p[0] + Math.cos(u) * n, p[1] + Math.sin(u) * n, 0.2]], a: en(a, 0.1, 0.4) * (1 - d / 32), l: 0.5, c: [c, c * 0.95, c * 0.9] }); }
  if (vivo) { // chispas en las puntas y en la ceniza
    for (const p of t.puntas) if (a.r() < 0.75) hs.push({ pts: [[p[0], p[1], p[2] + 0.6], [p[0] + az(a, 1.5), p[1], p[2] + 1]], a: 0.9, l: 1, c: a.r() < 0.5 ? [236, 112, 34] : [190, 58, 18], brasa: true }); for (let i = 0; i < 34; i++) { const w = a.r() * TAU, d = en(a, 7, 24), p: V3 = [Math.cos(w) * d, Math.sin(w) * d * 0.9, 0.5]; hs.push({ pts: [p, [p[0] + az(a, 1.6), p[1], 0.5]], a: en(a, 0.5, 0.95), l: 1, c: a.r() < 0.4 ? [250, 156, 60] : [176, 48, 16], brasa: true }); }
  }
  return { ps, hs, luz: vivo ? { c: [2, 2, tocon ? 24 : 20], r: tocon ? 62 : 56, color: '#d0441c' } : undefined, tras: vivo ? (r) => venas(r, 0.5, tocon ? 66 : 104, tocon ? 1.5 : 1.1) : undefined };
}
/** La jaula con forma de hombre que colgaban en los caminos: flejes de hierro que siguen el cuerpo, su cadena y, según la variante, quien la ocupa. */
function jaula(a: Arma, g: G, hs: Hilo[], ps: Pieza[], c: V3, v: string) {
  const H = 58, S: [number, number][] = [[0, 5.2], [5, 6.4], [16, 6.6], [27, 8.2], [34, 7.4], [42, 9.8], [47, 8.4], [50, 5.4], [54, 5.4], [58, 0.8]], R = (z: number) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < z) i++; const [z0, r0] = S[i], [z1, r1] = S[i + 1]; return r0 + (r1 - r0) * Math.max(0, Math.min(1, (z - z0) / (z1 - z0))); }, k = g.sub(c[0], c[1], c[2] - H * 1.12, 40).esc(1.12), nB = 8, puerta = v === 'abierta' ? [0, 1] : [];
  for (let i = 0; i < nB; i++) { const w = (i / nB) * TAU, ab = puerta.includes(i); if (ab) continue; const cs: Comp[] = []; for (let j = 1; j <= 14; j++) { const z0 = ((j - 1) / 14) * H, z1 = (j / 14) * H; cs.push(k.hu([Math.cos(w) * R(z0), Math.sin(w) * R(z0) * 0.86, z0], [Math.cos(w) * R(z1), Math.sin(w) * R(z1) * 0.86, z1], 0.8, 0.8)); } k.masa(cs, { mat: 'am_hierro', suave: 0.3, tono: az(a, 0.05) }); }
  for (const z of [0.4, 16, 28, 42, 50]) { const cs: Comp[] = [], n = 18; for (let i = 0; i < n; i++) { const w0 = (i / n) * TAU, w1 = ((i + 1) / n) * TAU; if (puerta.length && z > 1 && z < 50 && w0 < (1.5 / nB) * TAU) continue; cs.push(k.hu([Math.cos(w0) * (R(z) + 0.4), Math.sin(w0) * (R(z) + 0.4) * 0.86, z], [Math.cos(w1) * (R(z) + 0.4), Math.sin(w1) * (R(z) + 0.4) * 0.86, z], 1.05, 1.05)); } k.masa(cs, { mat: 'am_hierro', suave: 0.2, tono: 0.07 }); }
  if (puerta.length) { const h = k.sub(R(42) * 0.95, -1.5, 0, 62); for (const y of [0, 5.4]) h.palo([y, 0, 3], [y, 0, 48], 0.8, { mat: 'am_hierro' }); for (const z of [3.5, 16, 28, 42, 47.5]) h.palo([0, 0, z], [5.4, 0, z], 0.9, { mat: 'am_hierro', tono: 0.05 }); }
  k.cil(0, 0, -0.6, 5.4, 1.1, { mat: 'am_hierro', tono: -0.1 });
  if (v === 'con_huesos') { // el que se quedó: sentado sobre sus huesos, la frente contra el hierro
    const m = 'hg_canto', col: V3[] = [[-1.5, 0, 25], [-2.2, 0.4, 31], [-1, 0.6, 37], [0.8, 0.8, 43]]; for (let i = 1; i < 4; i++) k.palo(col[i - 1], col[i], 1.05, { mat: m }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const z = 40 - i * 2.4, x = 0.2 - i * 0.25; k.palo([x - 0.6, 0.6, z + 1], [x + 1, s * 4.4 + 0.5, z], 0.62, { mat: m, tono: -0.05 }); k.palo([x + 1, s * 4.4 + 0.5, z], [x + 4, s * 2.2 + 0.4, z - 1.6], 0.55, { mat: m, tono: -0.08 }); }
    k.elip(-1.4, 0, 24.5, 3.4, 4.6, 2.2, { mat: m, tono: -0.05 }); for (const s of [-1, 1]) { const ro: V3 = [4.4, s * 3, 17], pie: V3 = [0.8, s * 2.6, 2.4]; k.palo([-0.6, s * 2.6, 23.5], ro, 1.1, { mat: m }); k.palo(ro, pie, 1, { mat: m, tono: -0.04 }); k.elip(2, s * 2.7, 1.8, 2.3, 1.1, 0.9, { mat: m, tono: -0.06 }); }
    calavera(k.sub(2.2, 0.8, 42.6, 6, 26, 'y'), 4.5, 'mu_hueso', true, 0.12); const mano: V3 = [11.5, 3.2, 31]; k.palo([1.4, 5, 41], [7.4, 4.8, 35], 0.9, { mat: m }); k.palo([7.4, 4.8, 35], mano, 0.75, { mat: m }); for (let i = 0; i < 4; i++) k.palo(mano, [mano[0] + 1.2, mano[1] - 1 + i * 0.7, mano[2] - 3.4], 0.38, { mat: m }); k.palo([1.4, -4.2, 41], [2.4, -5.6, 32], 0.9, { mat: m, tono: -0.05 }); k.palo([2.4, -5.6, 32], [4.6, -3.6, 25], 0.75, { mat: m, tono: -0.05 });
    for (let i = 0; i < 26; i++) { const z = en(a, 24, 42), p = k.P(az(a, 3) + 1.5, az(a, 4.5), z), n = en(a, 4, 13); hs.push({ pts: [p, [p[0] + az(a, 1), p[1], p[2] - n]], a: en(a, 0.5, 0.85), l: 0.4, c: [54 + az(a, 12), 46 + az(a, 9), 40 + az(a, 8)] }); }
  } else if (v === 'abierta') { const s = g.sub(c[0] + 2, c[1] + 9, 0, 20); huesos(s, 7, 10, 8, 0, 0, 0.9, 7); calavera(s.sub(7, 5, 0, 40), 3.5); }
}
export function arbolJaula(v: string): Tejido {
  const a = propio('jaula', v), { ps, g } = raiz(a), hs: Hilo[] = [], t = garra(g, 162, 10, { tor: 0.75, brazos: 4, abre: 0.05, mat: 'am_ceniza' }), b = t.tronco[6], cs: Comp[] = [];
  // el brazo largo, de lado a la cámara, del que cuelga
  const br: V3[] = [[b[0], b[1], b[2] - 6], [b[0] + 13, b[1] - 6, b[2] + 9], [b[0] + 27, b[1] - 11, b[2] + 15], [b[0] + 41, b[1] - 18, b[2] + 14], [b[0] + 54, b[1] - 21, b[2] + 7]], rr = [5.6, 4.6, 3.8, 2.9, 0.7]; for (let i = 1; i < 5; i++) cs.push(g.hu(br[i - 1], br[i], rr[i - 1], rr[i])); for (const [i, w, L] of [[2, 1.1, 20], [3, -0.5, 24], [3, 0.6, 17]] as const) { const r = curva(br[i], w - 0.4, 0.9, 1.9, L, 4, w * 3, a); for (let k = 1; k < 5; k++) cs.push(g.hu(r[k - 1], r[k], 1.5 * (1 - (k - 1) * 0.2), Math.max(0.35, 1.5 * (1 - k * 0.23)))); } g.masa(cs, { mat: 'am_ceniza', suave: 2 });
  const p = br[3], c: V3 = [p[0] - 2, p[1] + 1, Math.max(70, p[2] - 19)]; for (let i = 0, n = Math.round((p[2] - c[2]) / 2.1); i <= n; i++) g.elip(c[0] + 0.6, c[1], c[2] + 0.6 + i * 2.1, i % 2 ? 0.55 : 1.15, i % 2 ? 1.15 : 0.55, 1.45, { mat: 'am_hierro', tono: i % 2 ? -0.03 : 0.12 }); g.cil(p[0] - 1.4, p[1] + 1, p[2] - 2.6, 3.7, 1.7, { mat: 'am_hierro', eje: [0.9, -0.42, 0.05] });
  jaula(a, g, hs, ps, c, v); if (v !== 'abierta') cuervo(g.sub(br[2][0] + 3, br[2][1] - 1, br[2][2] + 3.2, 52), v === 'vacia' ? 'posado' : 'grazna', 3, 8, 0.95); barbas(a, hs, t, 14); musgo(g.sub(0, 0, 0, 40), 4, -5, 5, 9, 1, 14, 'abo_musgo'); matas(g, 5, 15, 13); return { ps, hs };
}
