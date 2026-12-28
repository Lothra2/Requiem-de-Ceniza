// mallas.mts: las piezas del catálogo (figuras escritas por código) pasadas a mallas de verdad para el acto 1 en 3D.
//   npx tsx juego/herramientas/acto3d/mallas.mts <salida sin extensión> <claves.txt | id|v,id|v...>
// Caras planas exactas (los huecos se cortan de verdad), lo orgánico por redes de superficie, el dibujo de cada material horneado en un
// atlas de un punto por unidad (pixel art de verdad, no una foto) y la oclusión trazada con rayos. Sale <salida>.bin, .json y .png.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { encode } from 'fast-png';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { MeshoptSimplifier as MS2 } from 'meshoptimizer';
const Simp: any = MeshoptSimplifier ?? MS2; await Simp.ready;
type V3 = [number, number, number];
const raiz = new URL('../../../src/engine/gotico/', import.meta.url).pathname;
for (const f of readdirSync(raiz + 'catalogo')) await import(raiz + 'catalogo/' + f);
const { objeto, huellaDe, herramientas, REGISTRO } = await import(raiz + 'objeto.ts'), R = await import(raiz + 'render.ts'), { MATERIALES } = await import(raiz + 'materiales.ts');
(await import('../../hornear/sin_espesor.mts')).sanar(REGISTRO, R.poliedro);
const fbm = R.fbm as (x: number, y: number, z: number) => number;
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a: V3) => Math.hypot(a[0], a[1], a[2]), norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ------------------------------------------------------------------ materiales
const hex = (h: string): V3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rampas = new Map<string, V3[]>();
/** El color sin luz de un material en un punto: el tono medio de su rampa corrido por su dibujo (vetas, juntas, manchas). */
function colorDe(mat: string, p: V3, n: V3, tono: number): V3 {
  if (mat === 'negro') return [1, 1, 1.4]; // (un hueco es un hueco: ninguna luz lo encuentra)
  const m = MATERIALES[mat] ?? MATERIALES.piedra; let r = rampas.get(mat); if (!r) rampas.set(mat, (r = m.rampa.map(hex)));
  const g = (fbm(p[0] * m.escala, p[1] * m.escala, p[2] * m.escala) - 0.5) * m.ruido + (m.patron ? m.patron(p, n) : 0); let s = m.emite ? 0.8 + g + tono : 0.66 + g + tono; s = Math.max(0.05, Math.min(0.999, s));
  const f = s * (r.length - 1), i = Math.min(r.length - 2, Math.floor(f)), k = f - i, a = r[i], b = r[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
/** aspereza, metal, cuánto deja pasar la luz, cuánto brilla solo (0 a 255). */
function respuesta(mat: string): [number, number, number, number] {
  const m = MATERIALES[mat]; if (/luz_dia/.test(mat)) return [200, 0, 0, 100]; if (m?.emite) return [200, 0, 0, /fuego|lava|portal/.test(mat) ? 255 : 190];
  if (/oro|acero|bronce|plata|laton/.test(mat)) return [95, 235, 0, 0]; if (/hierro|metal|cadena/.test(mat)) return [130, 200, 0, 0];
  if (/hoja|pasto|pino|musgo|brezo|flor|helecho|junco|paja|matorral|hierba/.test(mat)) return [190, 0, 150, 0]; if (/tela|lona|bandera|capa|cuerda|lino/.test(mat)) return [215, 0, 110, 0];
  if (/hueso|cera|carne|piel/.test(mat)) return [150, 0, 90, 0]; if (/agua|sangre|vidrio|hielo|cristal|baba/.test(mat)) return [40, 0, 60, 0]; if (/marmol|pulid/.test(mat)) return [80, 0, 0, 0]; if (/cuero|cu_/.test(mat)) return [150, 0, 0, 0];
  return [205, 0, 0, 0];
}
// lo que el mundo pinta con sus propias capas de pixel art (suelos.py): número de capa y su tono medio. El color del material queda como tinte.
const CLASES: [RegExp, number, number][] = [[/^(paja|par_paja_podrida)$/, 3, 62], [/^(corteza|corteza_muerta|arboles_roble)$/, 1, 48], [/^(madera|madera_vieja|ext_madera_gris|par_madera_negra|ext_madera_podrida|mu_madera|for2_madera|ut_duela|rz_madera)$/, 4, 54], [/^(piedra_bloques|par_sillar|par_bloques|mu_bloques|abo_sillar_grueso|ladrillo)$/, 5, 58], [/^(roca|ext_roca|ext_roca_fria|ru_paramo|ru_musgo)$/, 2, 60], [/^(casas_revoque)$/, 7, 104], [/^(teja|pizarra)$/, 8, 50], [/^(piedra|piedra_gris|piedra_musgo|cem_lapida|mu_piedra_clara|mu_piedra_fria|mu_piedra_musgo|abo_lapida|mu_marmol|marmol|bor_paramo|bor_cementerio)$/, 6, 76]];
function claseDe(mat: string): [number, V3] | null { for (const [r, c, med] of CLASES) if (r.test(mat)) { const m = MATERIALES[mat] ?? MATERIALES.piedra, R = m.rampa.map(hex), q = R[Math.min(R.length - 1, Math.floor(R.length * 0.56))], l = (q[0] + q[1] + q[2]) / 3 || 1, k = Math.max(0.55, Math.min(1.7, l / med)), t = (i: number) => Math.max(20, Math.min(250, 128 * k * (1 + (q[i] / l - 1) * 0.55))); return [c, [t(0), t(1), t(2)]]; } return null; }
const LLAMA = /^(fuego|fuego_azul|fuego_verde|lava|luz_vela)$|llama|_fuego/;
/** El humo del catálogo eran esferas: acá solo se anota de dónde sale y lo echa el mundo (nube con volumen). */
const HUMO = /humo|vapor/;
/** Materiales que en el mundo de noche se leen mal y se cambian solo acá: el escudo de tela azul parecía una moneda, va de tablas viejas. */
const CAMBIO: Record<string, [RegExp, string][]> = { par_restos_batalla: [[/^tela_azul$/, 'madera_vieja']] };

// ------------------------------------------------------------------ caras de una figura convexa
interface Cara { pts: V3[]; n: V3 }
interface Solido { caras: Cara[]; planos: [V3, number][]; suave: ((p: V3, n: V3) => V3) | null; mat: string; tono: number; liso: boolean }
function carasConv(planos: [V3, number][], pts: V3[]): Cara[] {
  const out: Cara[] = [];
  for (const [n, d] of planos) { const q = pts.filter((p) => Math.abs(dot(n, p) - d) < 2e-3 * Math.max(1, Math.abs(d))); const u: V3[] = []; for (const p of q) if (!u.some((x) => len(sub(x, p)) < 1e-3)) u.push(p); if (u.length < 3) continue;
    const c: V3 = [0, 0, 0]; for (const p of u) { c[0] += p[0] / u.length; c[1] += p[1] / u.length; c[2] += p[2] / u.length; }
    const t = norm(Math.abs(n[2]) < 0.9 ? cross([0, 0, 1], n) : cross([1, 0, 0], n)), b = cross(n, t); u.sort((p, r) => Math.atan2(dot(sub(p, c), b), dot(sub(p, c), t)) - Math.atan2(dot(sub(r, c), b), dot(sub(r, c), t))); out.push({ pts: u, n }); }
  return out;
}
function solidoDe(p: any): Solido | null {
  const tono = p.tono ?? 0;
  if (p.k === 'conv') return { caras: carasConv(p.planos, p.pts), planos: p.planos, suave: null, mat: p.mat, tono, liso: false };
  if (p.k === 'cono') {
    const rm = Math.max(p.r0, p.r1), N = rm < 0.9 ? 5 : rm < 2 ? 6 : rm < 5 ? 8 : rm < 11 ? 12 : 18, P = (a: number, r: number, h: number): V3 => add(add(add(p.o, p.ex, Math.cos(a) * r), p.ey, Math.sin(a) * r), p.ez, h);
    const caras: Cara[] = [], planos: [V3, number][] = [], k = (p.r1 - p.r0) / p.h, r0 = Math.max(p.r0, 0.02), r1 = Math.max(p.r1, 0.02);
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI, q = [P(a, r0, 0), P(b, r0, 0), P(b, r1, p.h), P(a, r1, p.h)] as V3[]; let n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))); if (dot(n, sub(q[0], p.o)) < 0) n = [-n[0], -n[1], -n[2]]; caras.push({ pts: q, n }); planos.push([n, dot(n, q[0])]); }
    const ar: V3[] = [], ab: V3[] = []; for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI; ar.push(P(a, r1, p.h)); ab.push(P(-a, r0, 0)); } const ez = p.ez as V3, mz: V3 = [-ez[0], -ez[1], -ez[2]];
    if (p.r1 > 0.25) caras.push({ pts: ar, n: ez }); if (p.r0 > 0.25) caras.push({ pts: ab, n: mz }); planos.push([ez, dot(ez, ar[0])], [mz, dot(mz, ab[0])]);
    return { caras, planos, mat: p.mat, tono, liso: rm < 1.6, suave: (q, n) => { if (Math.abs(dot(n, ez)) > 0.985 && Math.abs(k) < 3) return n; const d = sub(q, p.o as V3), h = dot(d, ez), rad = sub(d, [ez[0] * h, ez[1] * h, ez[2] * h]); return len(rad) < 1e-4 ? n : norm(add(norm(rad), ez, -k)); } };
  }
  if (p.k === 'elip') {
    const rm = Math.max(...p.r), sd = rm < 1.2 ? 0 : rm < 6 ? 1 : 2, { v, f } = ico(sd), W = (q: V3): V3 => add(add(add(p.c, p.ex, q[0] * p.r[0]), p.ey, q[1] * p.r[1]), p.ez, q[2] * p.r[2]), caras: Cara[] = [], planos: [V3, number][] = [];
    for (const t of f) { const q = t.map((i) => W(v[i])) as V3[]; let n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))); if (dot(n, sub(q[0], p.c)) < 0) { n = [-n[0], -n[1], -n[2]]; } caras.push({ pts: q, n }); planos.push([n, dot(n, q[0])]); }
    return { caras, planos, mat: p.mat, tono, liso: true, suave: (q) => { const d = sub(q, p.c as V3), l = [dot(d, p.ex) / p.r[0] ** 2, dot(d, p.ey) / p.r[1] ** 2, dot(d, p.ez) / p.r[2] ** 2]; return norm(add(add([p.ex[0] * l[0], p.ex[1] * l[0], p.ex[2] * l[0]], p.ey, l[1]), p.ez, l[2])); } };
  }
  return null;
}
const icos = new Map<number, { v: V3[]; f: number[][] }>();
function ico(s: number): { v: V3[]; f: number[][] } {
  const c = icos.get(s); if (c) return c; const t = (1 + Math.sqrt(5)) / 2; let v: V3[] = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as V3[]).map(norm);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let i = 0; i < s; i++) { const m = new Map<string, number>(), mid = (a: number, b: number) => { const k = a < b ? a + ',' + b : b + ',' + a; let q = m.get(k); if (q === undefined) { v.push(norm([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2])); m.set(k, (q = v.length - 1)); } return q; }; const g: number[][] = []; for (const [a, b, d] of f) { const x = mid(a, b), y = mid(b, d), z = mid(d, a); g.push([a, x, z], [b, y, x], [d, z, y], [x, y, z]); } f = g; }
  const r = { v, f }; icos.set(s, r); return r;
}
/** Parte un polígono por un plano: lo de adentro (n·p <= d) y lo de afuera. */
function partir(q: V3[], n: V3, d: number): [V3[], V3[]] {
  const a: V3[] = [], b: V3[] = [], E = 1e-4; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length], dp = dot(n, p) - d, dr = dot(n, r) - d; if (dp <= E) a.push(p); if (dp >= -E) b.push(p); if ((dp > E && dr < -E) || (dp < -E && dr > E)) { const t = dp / (dp - dr), x: V3 = [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t]; a.push(x); b.push(x); } }
  return [a.length > 2 ? a : [], b.length > 2 ? b : []];
}
const adentro = (q: V3[], s: Solido): V3[] => { let r = q; for (const [n, d] of s.planos) { r = partir(r, n, d)[0]; if (!r.length) break; } return r; };
const afuera = (qs: V3[][], s: Solido): V3[][] => { const out: V3[][] = []; for (const q of qs) { let r = q; for (const [n, d] of s.planos) { const [a, b] = partir(r, n, d); if (b.length) { const area = b.length > 2; if (area) out.push(b); } r = a; if (!r.length) break; } } return out; };
const caja = (s: { caras: Cara[] }): [V3, V3] => { const a: V3 = [1e9, 1e9, 1e9], b: V3 = [-1e9, -1e9, -1e9]; for (const c of s.caras) for (const p of c.pts) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } return [a, b]; };
const chocan = (a: [V3, V3], b: [V3, V3]) => a[0][0] < b[1][0] && a[1][0] > b[0][0] && a[0][1] < b[1][1] && a[1][1] > b[0][1] && a[0][2] < b[1][2] && a[1][2] > b[0][2];

// ------------------------------------------------------------------ lo orgánico: redes de superficie en bloques
function mallaMasa(m: any, cortes: Solido[]): { v: number[]; n: number[]; mat: string[]; tono: number[]; f: number[] } {
  const [cx, cy, cz, Rm] = m.esf as [number, number, number, number], h = Math.max(0.95, Math.min(2.4, Rm / 34)), B = 8, bl = B * h;
  const N = Math.ceil((2 * (Rm + h)) / bl), ox = cx - (N * bl) / 2, oy = cy - (N * bl) / 2, oz = cz - (N * bl) / 2, val = new Map<number, Float32Array>(), S = B + 1, comps = m.comps as any[];
  const dC = (p: V3, L: number[]): [number, number] => { let d = Infinity, mejor = L[0] ?? 0, md = Infinity; for (const i of L) { const c = comps[i], k = c.k ?? m.suave, di = c.f === 'hueso' ? dHueso(c, p) : dBulto(c, p); if (di < md) { md = di; mejor = i; } if (d === Infinity) d = di; else if (k <= 0) d = Math.min(d, di); else { const g = Math.max(k - Math.abs(d - di), 0) / k; d = Math.min(d, di) - g * g * k * 0.25; } }
    for (const s of cortes) { let e = -Infinity; for (const [n, q] of s.planos) e = Math.max(e, dot(n, p) - q); d = Math.max(d, -e); } return [d, mejor]; };
  const listas = new Map<number, number[]>(), id = (x: number, y: number, z: number) => (x * N + y) * N + z;
  for (let bx = 0; bx < N; bx++) for (let by = 0; by < N; by++) for (let bz = 0; bz < N; bz++) { const c: V3 = [ox + (bx + 0.5) * bl, oy + (by + 0.5) * bl, oz + (bz + 0.5) * bl], rb = bl * 0.87 + h, L: number[] = []; let toca = false; for (let i = 0; i < comps.length; i++) { const q = comps[i], e = len(sub(c, q.sc)) - q.sr - rb; if (e < (q.k ?? m.suave)) L.push(i); if (e < 0) toca = true; } if (!toca) continue;
    const a = new Float32Array(S * S * S); let mn = 1e9, mx = -1e9; for (let i = 0, t = 0; i < S; i++) for (let j = 0; j < S; j++) for (let k = 0; k < S; k++, t++) { const d = dC([ox + bx * bl + i * h, oy + by * bl + j * h, oz + bz * bl + k * h], L)[0]; a[t] = d; if (d < mn) mn = d; if (d > mx) mx = d; } if (mn < 0 && mx > 0) { val.set(id(bx, by, bz), a); listas.set(id(bx, by, bz), L); } }
  const v: number[] = [], n: number[] = [], mat: string[] = [], tono: number[] = [], f: number[] = [], vi = new Map<number, number>(), G = N * B, gk = (x: number, y: number, z: number) => (x * (G + 1) + y) * (G + 1) + z;
  const enC = (X: number, Y: number, Z: number): number => { const bx = Math.min(N - 1, Math.floor(X / B)), by = Math.min(N - 1, Math.floor(Y / B)), bz = Math.min(N - 1, Math.floor(Z / B)); const a = val.get(id(bx, by, bz)); return a ? a[((X - bx * B) * S + (Y - by * B)) * S + (Z - bz * B)] : NaN; };
  for (const [k, a] of val) { const bz = k % N, by = Math.floor(k / N) % N, bx = Math.floor(k / (N * N)), L = listas.get(k)!;
    for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) for (let l = 0; l < B; l++) { let s = 0, sx = 0, sy = 0, sz = 0, c = 0; const q = (x: number, y: number, z: number) => a[((i + x) * S + j + y) * S + l + z]; const E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
      for (const e of E) { const d0 = q(e[0], e[1], e[2]), d1 = q(e[3], e[4], e[5]); if (d0 < 0 !== d1 < 0) { const t = d0 / (d0 - d1); sx += e[0] + (e[3] - e[0]) * t; sy += e[1] + (e[4] - e[1]) * t; sz += e[2] + (e[5] - e[2]) * t; c++; } } if (!c) continue; void s;
      const X = bx * B + i, Y = by * B + j, Z = bz * B + l, p: V3 = [ox + (X + sx / c) * h, oy + (Y + sy / c) * h, oz + (Z + sz / c) * h]; vi.set(gk(X, Y, Z), v.length / 3); const e = 0.35, D = (dx: number, dy: number, dz: number) => dC([p[0] + dx, p[1] + dy, p[2] + dz], L)[0], nn = norm([D(e, 0, 0) - D(-e, 0, 0), D(0, e, 0) - D(0, -e, 0), D(0, 0, e) - D(0, 0, -e)]), ci = dC(p, L)[1]; v.push(...p); n.push(...nn); mat.push(comps[ci]?.mat ?? m.mat); tono.push(comps[ci]?.tono ?? m.tono ?? 0); } }
  for (const [k, a] of val) { const bz = k % N, by = Math.floor(k / N) % N, bx = Math.floor(k / (N * N)); void a;
    for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) for (let l = 0; l < B; l++) { const X = bx * B + i, Y = by * B + j, Z = bz * B + l, d0 = enC(X, Y, Z);
      const cara = (d1: number, A: number[], Bq: number[], C: number[], Dq: number[]) => { if (Number.isNaN(d1) || d0 < 0 === d1 < 0) return; const q = [A, Bq, C, Dq].map((w) => vi.get(gk(w[0], w[1], w[2]))); if (q.some((w) => w === undefined)) return; const [a0, b0, c0, e0] = q as number[]; if (d0 < 0) f.push(a0, b0, c0, a0, c0, e0); else f.push(a0, c0, b0, a0, e0, c0); };
      cara(enC(X + 1, Y, Z), [X, Y - 1, Z - 1], [X, Y, Z - 1], [X, Y, Z], [X, Y - 1, Z]); cara(enC(X, Y + 1, Z), [X - 1, Y, Z - 1], [X - 1, Y, Z], [X, Y, Z], [X, Y, Z - 1]); cara(enC(X, Y, Z + 1), [X - 1, Y - 1, Z], [X, Y - 1, Z], [X, Y, Z], [X - 1, Y, Z]); } }
  return { v, n, mat, tono, f };
}
function dHueso(c: any, p: V3): number {
  const [bx, by, bz, l2, rr, a2, il2] = c.pre, px = p[0] - c.a[0], py = p[1] - c.a[1], pz = p[2] - c.a[2]; if (l2 < 1e-9) return Math.sqrt(px * px + py * py + pz * pz) - Math.max(c.r0, c.r1);
  const y = px * bx + py * by + pz * bz, z = y - l2, qx = px * l2 - bx * y, qy = py * l2 - by * y, qz = pz * l2 - bz * y, x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - c.r1; if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - c.r0; return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - c.r0;
}
function dBulto(c: any, p: V3): number { const q = sub(p, c.c), lx = dot(q, c.ex) / c.r[0], ly = dot(q, c.ey) / c.r[1], lz = dot(q, c.ez) / c.r[2], k0 = Math.sqrt(lx * lx + ly * ly + lz * lz), k1 = Math.sqrt((lx / c.r[0]) ** 2 + (ly / c.r[1]) ** 2 + (lz / c.r[2]) ** 2); return k1 < 1e-9 ? -Math.min(...(c.r as number[])) : (k0 * (k0 - 1)) / k1; }

// ------------------------------------------------------------------ rayos (oclusión)
class Rayos {
  t: Float32Array; ix: Uint32Array; nodos: Float32Array[] = []; hijos: number[][] = [];
  constructor(tri: number[]) { this.t = Float32Array.from(tri); const n = tri.length / 9; this.ix = new Uint32Array(n); for (let i = 0; i < n; i++) this.ix[i] = i; if (n) this.arma(0, n); }
  private arma(a: number, b: number): number {
    const T = this.t, bb = new Float32Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let i = a; i < b; i++) for (let k = 0; k < 9; k++) { const q = T[this.ix[i] * 9 + k], e = k % 3; if (q < bb[e]) bb[e] = q; if (q > bb[e + 3]) bb[e + 3] = q; }
    const id = this.nodos.length; this.nodos.push(bb); this.hijos.push([a, b, -1, -1]); if (b - a <= 4) return id; const e = [0, 1, 2].sort((x, y) => bb[y + 3] - bb[y] - (bb[x + 3] - bb[x]))[0], c = (i: number) => T[i * 9 + e] + T[i * 9 + 3 + e] + T[i * 9 + 6 + e]; const s = Array.from(this.ix.subarray(a, b)).sort((x, y) => c(x) - c(y)); this.ix.set(s, a); const m = (a + b) >> 1; const l = this.arma(a, m), r = this.arma(m, b); this.hijos[id] = [a, b, l, r]; return id;
  }
  /** Distancia al primer choque (o `max`). */
  toca(o: V3, d: V3, max: number): boolean {
    if (!this.nodos.length) return false; const st = [0], ix = 1 / (d[0] || 1e-9), iy = 1 / (d[1] || 1e-9), iz = 1 / (d[2] || 1e-9), T = this.t;
    while (st.length) { const i = st.pop()!, b = this.nodos[i]; let t0 = 0, t1 = max; const ax = (b[0] - o[0]) * ix, bx = (b[3] - o[0]) * ix; t0 = Math.max(t0, Math.min(ax, bx)); t1 = Math.min(t1, Math.max(ax, bx)); const ay = (b[1] - o[1]) * iy, by = (b[4] - o[1]) * iy; t0 = Math.max(t0, Math.min(ay, by)); t1 = Math.min(t1, Math.max(ay, by)); const az = (b[2] - o[2]) * iz, bz = (b[5] - o[2]) * iz; t0 = Math.max(t0, Math.min(az, bz)); t1 = Math.min(t1, Math.max(az, bz)); if (t0 > t1) continue;
      const h = this.hijos[i]; if (h[2] >= 0) { st.push(h[2], h[3]); continue; }
      for (let q = h[0]; q < h[1]; q++) { const k = this.ix[q] * 9, e1x = T[k + 3] - T[k], e1y = T[k + 4] - T[k + 1], e1z = T[k + 5] - T[k + 2], e2x = T[k + 6] - T[k], e2y = T[k + 7] - T[k + 1], e2z = T[k + 8] - T[k + 2], px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const inv = 1 / det, tx = o[0] - T[k], ty = o[1] - T[k + 1], tz = o[2] - T[k + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0.02 && t < max) return true; } }
    return false;
  }
}
/** Hacia la cámara del juego (fija): lo que nunca mira hacia ella, o siempre queda tapado por la propia pieza, no gasta dibujo. */
const CAMARA = norm([1, 1, 0.8165]);
function seVe(ray: Rayos, q: V3[], n: V3): boolean {
  if (dot(n, CAMARA) < -0.02) return false; const c: V3 = [0, 0, 0]; for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length; const pts: V3[] = [c]; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; for (const t of [0.12, 0.45, 0.8]) { const m: V3 = [a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5, a[2] + (b[2] - a[2]) * 0.5], e = t === 0.45 ? m : a; pts.push([e[0] + (c[0] - e[0]) * t, e[1] + (c[1] - e[1]) * t, e[2] + (c[2] - e[2]) * t]); } } for (const p of pts) if (!ray.toca(add(p, n, 0.15), CAMARA, 900)) return true; return false;
}
const DIRS: V3[] = []; for (let i = 0; i < 20; i++) { const z = Math.sqrt((i + 0.5) / 20), r = Math.sqrt(1 - z * z), a = i * 2.39996; DIRS.push([Math.cos(a) * r, Math.sin(a) * r, z]); }
function oclusion(ray: Rayos, p: V3, n: V3, plano: boolean): number {
  const t = norm(Math.abs(n[2]) < 0.9 ? cross([0, 0, 1], n) : cross([1, 0, 0], n)), b = cross(n, t), o = add(p, n, 0.12); let c = 0; for (const q of DIRS) { const d: V3 = [t[0] * q[0] + b[0] * q[1] + n[0] * q[2], t[1] * q[0] + b[1] * q[1] + n[1] * q[2], t[2] * q[0] + b[2] * q[1] + n[2] * q[2]]; if (!plano && d[2] < -0.02 && o[2] / -d[2] < 22) { c += 0.75; continue; } if (ray.toca(o, d, 26)) c++; } return 1 - c / DIRS.length;
}

// ------------------------------------------------------------------ el atlas: tiras de un punto por unidad
const AW = +(process.env.AW || 2048); let AH = 0; let px = new Uint8Array(0); const estantes: { y: number; h: number; x: number }[] = [];
const asegurarAlto = (h: number) => { if (h <= AH) return; const nh = Math.ceil(h / 256) * 256, q = new Uint8Array(AW * nh * 4); q.set(px); px = q; AH = nh; };
function hueco(w: number, h: number): [number, number] { let m: { y: number; h: number; x: number } | null = null; for (const e of estantes) if (e.h >= h && e.h <= h * 1.35 + 2 && e.x + w <= AW && (!m || e.h < m.h)) m = e; if (!m) { const y = estantes.length ? estantes[estantes.length - 1].y + estantes[estantes.length - 1].h : 0; m = { y, h, x: 0 }; estantes.push(m); asegurarAlto(y + h); } const r: [number, number] = [m.x, m.y]; m.x += w; return r; }
/* (el rincón blanco: de ahí toman su color liso las piezas, en 1,5, y lo tallado por código, en 24: moldes3d.ts) */
{ const [x, y] = hueco(32, 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const k = ((y + j) * AW + x + i) * 4; px[k] = px[k + 1] = px[k + 2] = px[k + 3] = 255; } }

// ------------------------------------------------------------------ una pieza entera
interface Salida { v: number[]; n: number[]; uv: number[]; c: number[]; m: number[]; f: number[]; fuegos: [number, number, number, number, string][]; humo?: [number, number, number]; res?: any; tex: number }
function convertir(id: string, v: string, f = 0): Salida {
  const d = objeto(id), e: any = d.armar(v, f, herramientas(1)), ps: any[] = Array.isArray(e) ? e : e.piezas, S: Salida = { v: [], n: [], uv: [], c: [], m: [], f: [], fuegos: [], res: Array.isArray(e) ? undefined : e.resplandor, tex: 0 }, plano = !!d.plano;
  for (const [r, m] of CAMBIO[id] ?? []) for (const p of ps) if (r.test(p.mat)) p.mat = m;
  const sol = ps.map((p) => (p.k === 'masa' ? null : solidoDe(p))), cj = sol.map((s) => (s ? caja(s) : null)); const planas: { q: V3[]; n: V3; s: Solido; dentro: boolean }[] = []; const tri: number[] = [];
  const masas: { r: ReturnType<typeof mallaMasa> }[] = [];
  ps.forEach((p, i) => { if (p.resta) return; if (HUMO.test(p.mat)) { const E = R.esferaDe(p); if (!S.humo || E[2] < S.humo[2]) S.humo = [E[0], E[1], E[2]]; return; } const cor: number[] = []; if (LLAMA.test(p.mat)) { const E = R.esferaDe(p); S.fuegos.push([E[0], E[1], E[2], E[3], p.mat]); if (!/lava/.test(p.mat)) return; }
    if (p.k === 'masa') { const [x, y, z, r] = p.esf; for (let k = i + 1; k < ps.length; k++) if (ps[k].resta && cj[k] && chocan(cj[k]!, [[x - r, y - r, z - r], [x + r, y + r, z + r]])) cor.push(k); masas.push({ r: mallaMasa(p, cor.map((k) => sol[k]!)) }); return; }
    const s = sol[i]!; for (let k = i + 1; k < ps.length; k++) if (ps[k].resta && cj[k] && chocan(cj[k]!, cj[i]!)) cor.push(k);
    for (const c of s.caras) { let q: V3[][] = [c.pts]; for (const k of cor) q = afuera(q, sol[k]!); for (const r of q) planas.push({ q: r, n: c.n, s, dentro: false }); }
    for (const k of cor) for (const c of sol[k]!.caras) { let q = adentro(c.pts, s); if (!q.length) continue; let qs = [q]; for (const l of cor) if (l !== k) qs = afuera(qs, sol[l]!); for (const r of qs) planas.push({ q: [...r].reverse(), n: [-c.n[0], -c.n[1], -c.n[2]], s, dentro: true }); } });
  // (lo que queda bajo tierra no se ve nunca)
  const vis = planas.filter((c) => c.q.some((p) => p[2] > -0.5) || plano); for (const c of vis) for (let i = 1; i + 1 < c.q.length; i++) tri.push(...c.q[0], ...c.q[i], ...c.q[i + 1]);
  for (const { r } of masas) for (let i = 0; i < r.f.length; i++) tri.push(r.v[r.f[i] * 3], r.v[r.f[i] * 3 + 1], r.v[r.f[i] * 3 + 2]);
  const ray = new Rayos(tri);
  const grande = tri.length / 9 > 5000; // (un monumento: lo que él mismo tapa siempre tampoco va)
  for (const c of vis) {
    if (!plano && dot(c.n, CAMARA) < -0.2) continue; // (la vista no gira nunca: lo que da la espalda no se ve, y la sombra la tira igual la cara de adelante)
    const { s } = c, suave = s.suave && !c.dentro ? s.suave : null, resp = respuesta(s.mat), b0 = S.v.length / 3; let area = 0; for (let i = 1; i + 1 < c.q.length; i++) area += len(cross(sub(c.q[i], c.q[0]), sub(c.q[i + 1], c.q[0]))) / 2; if (area < 0.02) continue; if (grande && !plano && !seVe(ray, c.q, c.n)) continue;
    const cl = claseDe(s.mat); if (cl) {
      // de su propia capa: las coordenadas van en puntos de la cara (v hacia abajo; en la madera, a lo largo de la tabla)
      const PT = 1.4142; let t: V3 = Math.abs(c.n[2]) < 0.95 ? norm(cross([0, 0, 1], c.n)) : [1, 0, 0], b = cross(t, c.n); if (cl[0] === 4 || cl[0] === 1) { let mu = 0, mv = 0, u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, e: V3 = t, le = 0; for (let i = 0; i < c.q.length; i++) { const d = sub(c.q[(i + 1) % c.q.length], c.q[i]), l = len(d); if (l > le) { le = l; e = norm(d); } } for (const p of c.q) { const u = dot(p, t), v = dot(p, b); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } mu = u1 - u0; mv = v1 - v0; void mu; void mv; b = e; t = norm(cross(c.n, e)); } const q0 = c.q[0], sal = Math.abs(Math.sin(q0[0] * 3.1 + q0[1] * 7.7 + q0[2] * 1.3)) * 90 * (cl[0] === 4 ? 1 : 0); const cen: V3 = [0, 0, 0]; for (const p of c.q) for (let k = 0; k < 3; k++) cen[k] += p[k] / c.q.length; for (const p of c.q) { const n = suave ? suave(p, c.n) : c.n, dc = sub(cen, p), lc = len(dc) || 1, a = 0.42 + 0.58 * oclusion(ray, add(add(p, dc, Math.min(0.3, 5 / lc)), c.n, 0.3), n, plano); /* (la esquina de una pared siempre toca otra cosa: se mira un paso hacia adentro, y del rincón se encarga la luz) */ S.v.push(...p); S.n.push(...n); S.uv.push(((dot(p, t) * PT + sal) % 512 + 1024), ((dot(p, b) * PT + sal * 2) % 512) + 1024); const kt = 1 + s.tono * 1.6; S.c.push(Math.min(255, cl[1][0] * kt), Math.min(255, cl[1][1] * kt), Math.min(255, cl[1][2] * kt), a * 255); S.m.push(resp[0], resp[1], resp[2], cl[0] * 8); }
      // (una cara que pasa de 512 puntos no debe dar la vuelta a mitad: se corre entera)
      const nq = c.q.length, U0 = S.uv.length - nq * 2; for (const k of [0, 1]) { const base = dot(c.q[0], k ? b : t) * PT; for (let i = 0; i < nq; i++) S.uv[U0 + i * 2 + k] = 1400 + (dot(c.q[i], k ? b : t) * PT - base) + (((base + sal * (k + 1)) % 512) + 512) % 512; }
    } else if (s.liso || area < 5 || (!plano && !seVe(ray, c.q, c.n))) { for (const p of c.q) { const n = suave ? suave(p, c.n) : c.n, k = colorDe(s.mat, p, n, s.tono), a = oclusion(ray, add(p, c.n, 0.05), n, plano); S.v.push(...p); S.n.push(...n); S.uv.push(1.5, 1.5); S.c.push(k[0], k[1], k[2], a * 255); S.m.push(...resp); } }
    else {
      // su tira en el atlas: u a lo ancho de la cara, v hacia arriba
      const t: V3 = Math.abs(c.n[2]) < 0.95 ? norm(cross([0, 0, 1], c.n)) : [1, 0, 0], b = cross(c.n, t); let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9; for (const p of c.q) { const u = dot(p, t), w = dot(p, b); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, w); v1 = Math.max(v1, w); } u0 = Math.floor(u0); v0 = Math.floor(v0); const W = Math.min(AW - 2, Math.ceil(u1 - u0) + 1), H = Math.ceil(v1 - v0) + 1, [ax, ay] = hueco(W + 2, H + 2), d0 = dot(c.n, c.q[0]); S.tex += (W + 2) * (H + 2);
      // la oclusión cada 3 puntos y mezclada
      const gw = Math.ceil(W / 3) + 2, gh = Math.ceil(H / 3) + 2, oc = new Float32Array(gw * gh), P = (u: number, w: number): V3 => add(add([t[0] * u, t[1] * u, t[2] * u], b, w), c.n, d0); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const u = Math.max(u0 + 0.3, Math.min(u1 - 0.3, u0 + i * 3)), w = Math.max(v0 + 0.3, Math.min(v1 - 0.3, v0 + j * 3)); oc[j * gw + i] = oclusion(ray, P(u, w), c.n, plano); }
      for (let j = -1; j <= H; j++) for (let i = -1; i <= W; i++) { const u = u0 + Math.max(0, Math.min(W - 1, i)) + 0.5, w = v0 + Math.max(0, Math.min(H - 1, j)) + 0.5, p = P(u, w), n = suave ? suave(p, c.n) : c.n, k = colorDe(s.mat, p, n, s.tono), fx = Math.max(0, i) / 3, fy = Math.max(0, j) / 3, x = Math.min(gw - 2, Math.floor(fx)), y = Math.min(gh - 2, Math.floor(fy)), a = fx - x, e2 = fy - y, o = (oc[y * gw + x] * (1 - a) + oc[y * gw + x + 1] * a) * (1 - e2) + (oc[(y + 1) * gw + x] * (1 - a) + oc[(y + 1) * gw + x + 1] * a) * e2, q = ((ay + 1 + j) * AW + ax + 1 + i) * 4; px[q] = k[0]; px[q + 1] = k[1]; px[q + 2] = k[2]; px[q + 3] = Math.max(0, Math.min(255, o * 255)); }
      for (const p of c.q) { const n = suave ? suave(p, c.n) : c.n; S.v.push(...p); S.n.push(...n); S.uv.push(ax + 1 + dot(p, t) - u0, ay + 1 + dot(p, b) - v0); S.c.push(255, 255, 255, 255); S.m.push(...resp); }
    }
    for (let i = 1; i + 1 < c.q.length; i++) S.f.push(b0, b0 + i, b0 + i + 1);
  }
  for (const { r } of masas) { if (!r.f.length) continue; const nv = r.v.length / 3, pos = Float32Array.from(r.v), col = new Float32Array(nv * 4), res: number[][] = []; const C: number[] = []; for (let i = 0; i < nv; i++) { const p: V3 = [r.v[i * 3], r.v[i * 3 + 1], r.v[i * 3 + 2]], n: V3 = [r.n[i * 3], r.n[i * 3 + 1], r.n[i * 3 + 2]], k = colorDe(r.mat[i], p, n, r.tono[i]); C.push(...k); res.push(respuesta(r.mat[i])); col[i * 4] = k[0] / 255; col[i * 4 + 1] = k[1] / 255; col[i * 4 + 2] = k[2] / 255; }
    let ix = Uint32Array.from(r.f); const tope = Math.min(r.f.length * (nv > 6000 ? 0.3 : nv > 1500 ? 0.42 : 0.6), 3 * (400 + 9 * Math.sqrt(nv) + 0.06 * nv)), meta = Math.max(120, Math.floor(tope / 3) * 3); try { const [q] = Simp.simplifyWithAttributes(ix, pos, 3, col, 4, [0.35, 0.35, 0.35, 0], null, meta, nv > 2500 ? 0.06 : 0.03, []); if (q.length > 60) ix = q; } catch { /* queda entera */ }
    if (!plano) { const q: number[] = []; for (let i = 0; i < ix.length; i += 3) { const A = ix[i] * 3, B = ix[i + 1] * 3, D = ix[i + 2] * 3, n = norm(cross([r.v[B] - r.v[A], r.v[B + 1] - r.v[A + 1], r.v[B + 2] - r.v[A + 2]], [r.v[D] - r.v[A], r.v[D + 1] - r.v[A + 1], r.v[D + 2] - r.v[A + 2]])), m: V3 = [r.n[A] + r.n[B] + r.n[D], r.n[A + 1] + r.n[B + 1] + r.n[D + 1], r.n[A + 2] + r.n[B + 2] + r.n[D + 2]], k = dot(n, m) < 0 ? -1 : 1; if (dot(n, CAMARA) * k > -0.3) q.push(ix[i], ix[i + 1], ix[i + 2]); } ix = Uint32Array.from(q); }
    const de = new Map<number, number>(); const b0 = S.v.length / 3; let c = 0; for (const i of ix) if (!de.has(i)) { de.set(i, c++); const p: V3 = [r.v[i * 3], r.v[i * 3 + 1], r.v[i * 3 + 2]], n: V3 = [r.n[i * 3], r.n[i * 3 + 1], r.n[i * 3 + 2]]; S.v.push(...p); S.n.push(...n); S.uv.push(1.5, 1.5); S.c.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2], oclusion(ray, p, n, plano) * 255); S.m.push(...res[i]); } for (const i of ix) S.f.push(b0 + de.get(i)!); }
  return S;
}

// ------------------------------------------------------------------ todo junto
const [salida, lista] = process.argv.slice(2); const claves = [...new Set((existsSync(lista) ? readFileSync(lista, 'utf8').split(/\s+/) : lista.split(',')).filter(Boolean))]; mkdirSync(salida.replace(/\/[^/]*$/, ''), { recursive: true });
const V: number[] = [], NN: number[] = [], U: number[] = [], C: number[] = [], M: number[] = [], F: number[] = [], J: any = {}; const t0 = Date.now(); let mal = 0;
for (const k of claves) { const [id, va] = k.split('|'), [v, cu] = va.split('#'); /* (id|variante#cuadro) */ const t = Date.now(); let s: Salida; try { s = convertir(id, v, +(cu ?? 0)); } catch (e) { console.log('MAL', k, String((e as any)?.message ?? e).slice(0, 120)); mal++; continue; }
  const d = objeto(id), v0 = V.length / 3, i0 = F.length, a: V3 = [1e9, 1e9, 1e9], b: V3 = [-1e9, -1e9, -1e9]; for (let i = 0; i < s.v.length; i += 3) for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], s.v[i + q]); b[q] = Math.max(b[q], s.v[i + q]); }
  for (const x of s.v) V.push(x); for (const x of s.n) NN.push(x); for (const x of s.uv) U.push(x); for (const x of s.c) C.push(x); for (const x of s.m) M.push(x); for (const x of s.f) F.push(x);
  J[k] = { v: [v0, s.v.length / 3], i: [i0, s.f.length], c: [...a, ...b].map((x) => +x.toFixed(1)), h: huellaDe(d, v), b: d.bloquea ? 1 : 0, p: d.plano ? 1 : 0, ...(s.fuegos.length ? { fuegos: s.fuegos.map((f) => [...f.slice(0, 4).map((x) => +(x as number).toFixed(1)), f[4]]) } : {}), ...(s.humo ? { humo: s.humo.map((x) => +x.toFixed(1)) } : {}), ...(s.res ? { luz: [...s.res.c.map((x: number) => +x.toFixed(1)), s.res.r, s.res.color] } : {}) };
  if (process.env.DICE) console.log(k.padEnd(36), 'puntos', s.v.length / 3, 'triángulos', s.f.length / 3, 'textura', s.tex, (Date.now() - t) + ' ms'); }
// empacado: por punto 24 bytes (posición i16 a 1/32 de unidad, normal i8, uv u16 en puntos del atlas * 16, color u8, materia u8) e índices, todo con meshopt y después deflate
const { MeshoptEncoder: Enc } = await import('meshoptimizer/encoder'); await Enc.ready; const { deflateRawSync } = await import('node:zlib');
{ // cada pieza con sus puntos en el orden en que se usan (se aprieta mejor y la tarjeta los lee de corrido)
  const V2: number[] = [], N2: number[] = [], U2: number[] = [], C2: number[] = [], M2: number[] = [], F2: number[] = []; const claro = new Map<string, Uint32Array>(); let sT = 0, oT = 0; for (const k of Object.keys(J)) { const d = J[k], ix = Uint32Array.from(F.slice(d.i[0], d.i[0] + d.i[1])); if (!ix.length) { d.v = [V2.length / 3, 0]; d.i = [F2.length, 0]; continue; } const [re, un] = Enc.reorderMesh(ix, true, true), inv = new Int32Array(un).fill(-1); re.forEach((q: number, i: number) => { if (q !== 0xffffffff) inv[q] = i; }); const v0 = d.v[0]; d.v = [V2.length / 3, un]; d.i = [F2.length, ix.length]; for (let q = 0; q < un; q++) { const a = v0 + inv[q]; V2.push(V[a * 3], V[a * 3 + 1], V[a * 3 + 2]); N2.push(NN[a * 3], NN[a * 3 + 1], NN[a * 3 + 2]); U2.push(U[a * 2], U[a * 2 + 1]); C2.push(C[a * 4], C[a * 4 + 1], C[a * 4 + 2], C[a * 4 + 3]); M2.push(M[a * 4], M[a * 4 + 1], M[a * 4 + 2], M[a * 4 + 3]); } for (const q of ix) F2.push(q);
    { // la malla de su sombra: los puntos que caen en el mismo sitio se sueldan y se quita lo que no cambia la silueta
      const pos = Float32Array.from(V2.slice(d.v[0] * 3)), de = new Map<string, number>(), ju = new Uint32Array(un); for (let q = 0; q < un; q++) { const c = `${pos[q * 3].toFixed(2)},${pos[q * 3 + 1].toFixed(2)},${pos[q * 3 + 2].toFixed(2)}`, a = de.get(c); if (a === undefined) de.set(c, q); ju[q] = a ?? q; } const w: number[] = []; for (let i = 0; i < ix.length; i += 3) { const a = ju[ix[i]], b = ju[ix[i + 1]], c = ju[ix[i + 2]]; if (a !== b && b !== c && a !== c) w.push(a, b, c); } let r = Uint32Array.from(w); try { const [q] = Simp.simplify(r, pos, 3, Math.max(36, Math.floor(r.length * 0.05) * 3), 0.022, ['Prune']); if (q.length >= 3 && q.length < r.length) r = q; } catch { /* queda entera */ }
      // (lo que sigue pesado se rehace por celdas de una unidad, 1/16 de celda: en la sombra de un fuego eso es menos de un punto)
      const tope = 3 * Math.round(40 + 1.6 * Math.sqrt(w.length / 3)); if (r.length > tope) try { const es = Simp.getScale(pos, 3) || 1; for (const u of [0.7, 1.1, 1.6]) { const [q] = (Simp as any).simplifySloppy(Uint32Array.from(w), pos, 3, null, tope, u / es); if (q.length >= 36 && q.length < r.length) r = q; if (r.length <= tope * 1.6) break; } } catch (e) { console.log('sin aligerar', k, String(e)); } sT += r.length / 3; oT += w.length / 3; claro.set(k, r); } }
  console.log('sombras', oT, 'a', sT, 'triangulos');
  for (const [k, r] of claro) { J[k].s = [F2.length, r.length]; for (const q of r) F2.push(q); }
  V.length = NN.length = U.length = C.length = M.length = F.length = 0; for (const [a, b] of [[V, V2], [NN, N2], [U, U2], [C, C2], [M, M2], [F, F2]]) for (const x of b) a.push(x); }
const nv = V.length / 3, pt = new ArrayBuffer(nv * 24), dv = new DataView(pt); for (let i = 0; i < nv; i++) { const o = i * 24; for (let k = 0; k < 3; k++) { dv.setInt16(o + k * 2, Math.round(Math.max(-1023, Math.min(1023, V[i * 3 + k])) * 32), true); dv.setInt8(o + 8 + k, Math.round(NN[i * 3 + k] * 127)); } dv.setUint16(o + 12, Math.round(U[i * 2] * 16), true); dv.setUint16(o + 14, Math.round(U[i * 2 + 1] * 16), true); for (let k = 0; k < 4; k++) { dv.setUint8(o + 16 + k, Math.max(0, Math.min(255, Math.round(C[i * 4 + k])))); dv.setUint8(o + 20 + k, M[i * 4 + k]); } }
const ia = new Uint32Array(F.length); for (const k of Object.keys(J)) { const d = J[k]; for (const [a, n] of [d.i, d.s ?? [0, 0]]) for (let i = 0; i < n; i++) ia[a + i] = F[a + i] + d.v[0]; } // (corridos: así el índice se aprieta a un byte por triángulo)
const ev = Enc.encodeVertexBuffer(new Uint8Array(pt), nv, 24), ei = Enc.encodeIndexBuffer(new Uint8Array(ia.buffer), ia.length, 4), junto = new Uint8Array(ev.length + ei.length); junto.set(ev); junto.set(ei, ev.length); const fin = deflateRawSync(junto, { level: 9 });
writeFileSync(salida + '.bin', fin); writeFileSync(salida + '.json', JSON.stringify({ v: 2, puntos: nv, indices: F.length, nv: ev.length, ni: ei.length, atlas: [AW, AH], piezas: J })); writeFileSync(salida + '.png', encode({ width: AW, height: AH, data: px.subarray(0, AW * AH * 4), channels: 4 }));
console.log('piezas', Object.keys(J).length, 'mal', mal, 'puntos', nv, 'triángulos', F.length / 3, 'atlas', AW, AH, 'crudo MB', ((nv * 24 + F.length * 4) / 1e6).toFixed(1), 'empacado MB', (fin.length / 1e6).toFixed(2), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
