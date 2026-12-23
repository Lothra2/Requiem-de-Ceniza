// Los rayos (23 dic 2026). Rick: "rayos sean rayos increíbles". El de antes era una línea quebrada de un punto que se volvía a tirar 24 veces
// por segundo: titilaba, no pegaba. Este es una descarga de verdad: un canal grueso con el alma blanca, su árbol de ramas que se afinan y
// se parten, el resplandor en anillos tramados alrededor (pixel, no humo), y pega en tres golpes por el MISMO canal (el rayo de verdad vuelve a
// bajar por donde abrió), cada uno con el detalle corrido; entre golpe y golpe queda el canal violeta que se apaga, y al final se corta en
// pedazos. Al tocar tierra corre por el piso. Cada golpe se arma una vez en un lienzo chico (0,2 a 1 ms) y se pega: diez rayos a la vez no
// frenan nada. Lo usan todos los arcos del juego (`arco_cadena`). `__rayoViejo` vuelve al de antes.
type P = [number, number];
const G = globalThis as any;
function azar(s: number) { let x = s | 0; return () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
/** Seis tonos: lo más hondo del resplandor, dos medios, el cuerpo, lo claro y el alma. En frío (`F`) y recién pegado (`C`). */
type Pal = { C: number[][]; F: number[][]; halo: [number, number, number] };
const hx = (s: string) => s.split(' ').map((x) => [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]);
const PALES: Record<string, Pal> = {
  rayo: { C: hx('1c2a90 3450dc 5a86ff 9cc0ff dcebff ffffff'), F: hx('160c48 2c1c84 4a34c4 7460f0 a89cff d4ccff'), halo: [70, 110, 255] },
  violeta: { C: hx('3a1478 6428c8 9a56ff c896ff eed8ff ffffff'), F: hx('200a44 401880 662cb8 8e50e4 b88cff dcc8ff'), halo: [130, 70, 255] },
  luz: { C: hx('6a4408 b47c18 f0b83c ffdc7c fff4cc ffffff'), F: hx('3c2406 6e480e a8761e d8a640 f4cf7c ffecc0'), halo: [255, 200, 90] },
  sombra: { C: hx('240a40 4a1a80 7a34c0 ac64ec d8acff fbeaff'), F: hx('10041e 260c44 40186c 5e2a94 8248bc ac78dc'), halo: [120, 50, 210] },
  sangre: { C: hx('4a0408 8c0c10 cc2418 f0503a ff9c84 ffe4d8'), F: hx('240204 4a080a 781012 a42018 c84430 e47c68'), halo: [220, 40, 30] },
  veneno: { C: hx('1a4408 34800e 60bc1c 9ae840 d2ff8c faffe4'), F: hx('0c2004 1e440a 367014 549c20 80c43c b4e47c'), halo: [110, 220, 50] },
};
interface Golpe { cv: HTMLCanvasElement | null; visto: number; w: number; h: number; ox: number; oy: number; ax: number; ay: number; bx: number; by: number }
interface Rayo { gs: (Golpe | null)[]; sem: number; esq: number[] }
const rayos = new WeakMap<object, Rayo>();
// ------------------------------------------------------------------ lienzos en rueda (no se crean ni se sueltan: Safari tarda en juntarlos)
interface Turno { c: HTMLCanvasElement; g: Golpe | null }
const rueda: Turno[] = []; let turno = 0;
/** Un lienzo de la rueda para un golpe. Primero uno que ya no se ve (su golpe no se dibujó en 0,4 s); con todos ocupados se hace otro, hasta 120. Antes se
 *  daban de a turno y, con una tormenta entera de rayitos, el rayo grande perdía su lienzo a mitad: se veía el pedazo de otro, cortado a cuchillo. */
function lienzo(w: number, h: number): Turno {
  const ya = performance.now(), n = rueda.length; let s: Turno | null = null; for (let i = 0; i < n; i++) { const r = rueda[(turno + i) % n]; if (!r.g || ya - r.g.visto > 400) { s = r; turno = (turno + i + 1) % n; break; } }
  if (!s) { if (n < 120) { s = { c: document.createElement('canvas'), g: null }; rueda.push(s); } else { s = rueda[turno % n]; turno = (turno + 1) % n; } } if (s.g) s.g.cv = null; s.g = null; if (s.c.width < w) s.c.width = w; if (s.c.height < h) s.c.height = h; return s;
}

/** El esqueleto del canal: desplazamientos fijos del punto medio, los mismos en cada golpe (así vuelve por donde abrió) más un poco nuevo. */
function canal(a: P, b: P, fijo: () => number, nuevo: () => number, desv: number, niveles: number, corre: number): P[] {
  let p: P[] = [a, b], d = desv; for (let n = 0; n < niveles; n++) { const o: P[] = [p[0]]; for (let i = 1; i < p.length; i++) { const s = p[i - 1], q = p[i], dx = q[0] - s[0], dy = q[1] - s[1], l = Math.hypot(dx, dy) || 1, m = ((fijo() - 0.5) + (nuevo() - 0.5) * corre * (n / niveles)) * d * l; o.push([(s[0] + q[0]) / 2 - (dy / l) * m, (s[1] + q[1]) / 2 + (dx / l) * m], q); } p = o; d *= 0.75; } return p;
}
const claves = new Map<string, Uint32Array>();
function clavesDe(n: string) { let t = claves.get(n); if (t) return t; t = new Uint32Array(12); const p = PALES[n] ?? PALES.rayo; for (let i = 0; i < 6; i++) { const al = i === 0 ? 84 : i === 1 ? 172 : 255; /* (con el canto casi opaco el rayo se leía como un tubo con su contorno) */ for (const [k, c] of [[i, p.C[i]], [6 + i, p.F[i]]] as [number, number[]][]) t[k] = ((al << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; } claves.set(n, t); return t; }
let rejilla = new Float32Array(0);
interface Trazo { p: P[]; e0: number; e1: number }
function armar(e: any, a: P, b: P, n: number, sem: number): Golpe | null {
  const cielo = !!e.cielo, chico = !!e.chico, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 3) return null; const r = azar(sem * 977 + 5), v = azar(sem * 31 + n * 7919 + 3), corto = chico || cielo ? 0 : Math.max(0, Math.min(1, (140 - L) / 95)), fuerza = (n === 0 ? 1 : n === 1 ? 0.92 : 0.7) * (chico ? 0.42 : e.corro ? 0.74 : cielo ? 1.15 : 0.86 - 0.26 * corto), T: Trazo[] = []; // (`corto`: entre dos cuerpos pegados el mismo grueso se leía como un tubo de neón: más fino y más quebrado)
  const niv = L > 240 ? 7 : L > 120 ? 6 : L > 50 ? 5 : 4, pr = canal(a, b, r, v, e.corro ? 0.3 : cielo ? 0.31 : 0.3 + 0.26 * corto, niv + (corto > 0.4 ? 1 : 0), 0.7 + 0.5 * corto); T.push({ p: pr, e0: fuerza * (cielo ? 1.1 : 0.95), e1: fuerza });
  // el árbol: ramas que salen hacia adelante, más largas arriba, cada una con las suyas
  const rama = (p: P, ang: number, l: number, en: number, hondo: number) => { const f: P = [p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l], q = canal(p, f, r, v, 0.42, l > 40 ? 4 : 3, 0.8); T.push({ p: q, e0: en, e1: en * 0.35 }); if (hondo > 0) for (let i = 0, m = 1 + Math.floor(r() * 2.2); i < m; i++) { const s = q[1 + Math.floor(r() * (q.length - 2))]; rama(s, ang + (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.6), l * (0.35 + r() * 0.3), en * 0.62, hondo - 1); } };
  if (!chico) { const A = Math.atan2(b[1] - a[1], b[0] - a[0]), nr = Math.max(2, Math.min(cielo ? 9 : 6, Math.round(L / (cielo ? 30 : 34)))), tope = e.corro ? 0.66 : cielo ? 0.8 : 0.9; for (let i = 0; i < nr; i++) { const u = (i + 0.2 + r() * 0.6) / nr * tope, s = pr[Math.max(1, Math.floor(u * (pr.length - 1)))], l = Math.min(cielo ? 96 : 54, L * (0.12 + 0.26 * r()) * (1 - u * 0.5)); rama(s, A + (r() < 0.5 ? -1 : 1) * (0.32 + r() * 0.62), l, fuerza * (0.36 + 0.26 * r()), l > 26 ? 2 : 1); } }
  // a tierra: corre por el piso en todas direcciones (achatado: el piso es isométrico)
  if (e.suelo && !e.corro) { const m = chico ? 2 : cielo ? 8 : 5; for (let i = 0; i < m; i++) { const an = (i / m) * 6.283 + r() * 0.9, l = (chico ? 7 : cielo ? 22 : 13) * (0.6 + 0.9 * r()), f: P = [b[0] + Math.cos(an) * l, b[1] + Math.sin(an) * l * 0.5], q = canal(b, f, r, v, 0.6, 3, 1); T.push({ p: q, e0: fuerza * 0.6, e1: fuerza * 0.12 }); if (cielo && r() < 0.6) { const s = q[4]; T.push({ p: canal(s, [s[0] + Math.cos(an + 0.9 * (r() < 0.5 ? -1 : 1)) * l * 0.5, s[1] + Math.sin(an + 0.7) * l * 0.25], r, v, 0.6, 2, 1), e0: fuerza * 0.36, e1: fuerza * 0.1 }); } } }
  const RM = chico ? 5 : e.corro ? 8 : cielo ? 10.5 : 9 - 4 * corto, PW = cielo ? 2.3 : 1.7; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const t of T) for (const q of t.p) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  x0 = Math.floor(x0 - RM) - 1; y0 = Math.floor(y0 - RM) - 1; /* (a punto entero: con el radio en 10,5 el dibujo caía media fila corrido y el rayo salía partido a cuchillo, o no salía) */ const w = Math.min(900, Math.ceil(x1 + RM) + 2 - x0), h = Math.min(900, Math.ceil(y1 + RM) + 2 - y0), N = w * h; if (w < 2 || h < 2) return null; if (rejilla.length < N) rejilla = new Float32Array(N); else rejilla.fill(0, 0, N); const g = rejilla;
  for (const t of T) { const m = t.p.length - 1; for (let i = 0; i < m; i++) { const en = (t.e0 + (t.e1 - t.e0) * (i / m)) * (cielo ? 0.74 + 0.42 * Math.abs(Math.sin(i * 1.9 + sem) * Math.sin(i * 0.53 + sem * 0.7)) : 1), R = Math.max(1, RM * Math.min(1, en) * 0.95); let X = Math.round(t.p[i][0]) - x0, Y = Math.round(t.p[i][1]) - y0; const X1 = Math.round(t.p[i + 1][0]) - x0, Y1 = Math.round(t.p[i + 1][1]) - y0, dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1; let er = dx + dy, salto = 0;
      for (let q = 0; q < 700; q++) { // (el resplandor cada dos puntos: alcanza y cuesta la mitad)
        const Ri = salto++ & 1 ? 1 : Math.ceil(R); for (let oy = -Ri; oy <= Ri; oy++) { const yy = Y + oy; if (yy < 0 || yy >= h) continue; for (let ox = -Ri; ox <= Ri; ox++) { const xx = X + ox; if (xx < 0 || xx >= w) continue; const d = Math.sqrt(ox * ox + oy * oy); if (d > R + 0.5) continue; const val = d < 0.5 ? 0.62 + 0.42 * en : d < 1.2 ? (en > 0.8 ? 0.62 + 0.3 * en : 0.3 + 0.42 * en) : en * 0.62 * Math.pow(1 - (d - 1) / R, PW), k = yy * w + xx; if (val > g[k]) g[k] = val; } }
        if (X === X1 && Y === Y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; X += sx; } if (e2 <= dx) { er += dx; Y += sy; } } } }
  const tu = lienzo(w * 2, h), cv = tu.c, c = cv.getContext('2d')!, im = c.createImageData(w * 2, h), o = new Uint32Array(im.data.buffer), W2 = w * 2, cl = clavesDe(e.el ?? (e.violeta ? 'violeta' : 'rayo'));
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) { const q = g[k]; if (q < 0.05) continue; const t = BAYER[((y + y0) & 3) * 4 + ((x + x0) & 3)], f = q * 6 - 0.45, i0 = Math.floor(f), fr = f - i0, i = fr > 0.62 ? i0 + 1 : fr < 0.38 ? i0 : fr - 0.12 + (t - 0.5) * 0.24 > 0.38 ? i0 + 1 : i0; let n2 = i; if (n2 < 0) { if (q * 6 < t * 0.9 + 0.1) continue; n2 = 0; } n2 = Math.min(5, n2);
    const z = y * W2 + x; o[z] = cl[n2]; o[z + w] = cl[6 + n2]; }
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height); c.putImageData(im, 0, 0);
  return (tu.g = { cv, visto: performance.now(), w, h, ox: x0, oy: y0, ax: a[0], ay: a[1], bx: b[0], by: b[1] });
}
/** Los tres golpes: cuándo empieza cada uno (parte de lo que dura) y cuánto brilla. */
const GOLPES = [0, 0.3, 0.6], FZ = [1, 0.95, 0.72];
/** Dibuja el rayo `e` de a a b (puntos de pantalla). `capa`: 1 solo los trazos, 2 solo los resplandores (3: nada, la estrella va con el trazo). */
export function rayoVivo(ctx: CanvasRenderingContext2D, e: any, a: P, b: P, halo: HTMLCanvasElement, capa: number, noche: number) {
  const dur = Math.max(0.3, e.dur ?? 0.4), u = e.t / dur; if (u >= 1 || u < 0) return; let R = rayos.get(e); if (!R) { R = { gs: [null, null, null], sem: (e.sem ?? 7) | 0, esq: [] }; rayos.set(e, R); }
  const chico = !!e.chico, n = chico ? (u < 0.5 ? 0 : 1) : u < GOLPES[1] ? 0 : u < GOLPES[2] ? 1 : 2, du = (u - (chico ? n * 0.5 : GOLPES[n])) * dur; let q = R.gs[n];
  // (los que siguen a dos cuerpos: si se corrieron mucho desde que se armó, se vuelve a armar)
  if (!q || !q.cv || Math.abs(q.ax - a[0]) + Math.abs(q.ay - a[1]) > 26 && !e.quieto || Math.abs(q.bx - b[0]) + Math.abs(q.by - b[1]) > 26 && !e.quieto) { q = armar(e, a, b, n, R.sem); R.gs[n] = q; if (!q) return; } q.visto = performance.now(); const cvQ = q.cv!;
  const mx = Math.round((a[0] - q.ax + b[0] - q.bx) / 2), my = Math.round((a[1] - q.ay + b[1] - q.by) / 2), X = q.ox + mx, Y = q.oy + my, pega = du < 0.045, k = FZ[n] * (pega ? 1 : Math.max(0, 1 - (du - 0.045) / 0.16)), cola = u > 0.78 ? Math.max(0, 1 - (u - 0.78) / 0.22) : 1, a0 = ctx.globalAlpha; ctx.save(); ctx.imageSmoothingEnabled = false;
  if (capa !== 3 && capa !== 2) { ctx.globalCompositeOperation = 'source-over';
    // el canal que queda (violeta), que al final se corta en pedazos; y encima el golpe, blanco, los primeros instantes
    ctx.globalAlpha = a0 * (0.5 + 0.35 * k) * cola * (chico ? 0.8 : 1);
    if (cola < 1) { const s = azar(R.sem + 77), P0 = 11; for (let y = 0; y < q.h; y += P0) if (s() < cola * 1.15) ctx.drawImage(cvQ, q.w, y, q.w, Math.min(P0, q.h - y), X, Y + y, q.w, Math.min(P0, q.h - y)); } else ctx.drawImage(cvQ, q.w, 0, q.w, q.h, X, Y, q.w, q.h);
    if (k > 0.04) { ctx.globalAlpha = a0 * Math.min(1, k * 1.1) * (e.hondo ? 0.55 : 1); ctx.drawImage(cvQ, 0, 0, q.w, q.h, X, Y, q.w, q.h); } }
  if (capa !== 1 && capa !== 3 && !e.hondo) { ctx.globalCompositeOperation = 'lighter'; const kd = (0.4 + 0.6 * noche) * (e.corro ? 0.5 : 1) * (e.suave ? 0.6 : 1), rb = (chico ? 7 : e.cielo ? 46 : 26) * (pega ? 1.15 : 0.7); ctx.globalAlpha = Math.min(1, k * (chico ? 0.4 : 0.75) * kd); ctx.drawImage(halo, b[0] - rb, b[1] - rb * 0.8, rb * 2, rb * 1.6); if (!chico) { const ra = 11; ctx.globalAlpha = Math.min(1, k * 0.5 * kd); if (!e.cielo) ctx.drawImage(halo, a[0] - ra, a[1] - ra, ra * 2, ra * 2);
      // el aire alrededor del canal: una banda ancha y tenue de punta a punta
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.globalAlpha = Math.min(1, k * (e.cielo ? 0.34 : 0.2) * kd); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(an); const gr = e.cielo ? 44 : 24; ctx.drawImage(halo, -L * 0.62, -gr, L * 1.24, gr * 2); } }
  ctx.restore();
}
G.__rayos = { armar, PALES };
