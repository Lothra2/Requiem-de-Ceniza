// El tiro suelto de los jefes (27 dic 2026). El de la Campana y el de Hjaldur salían pintados de fuego naranja (la bola que vuela usa los tonos de llama, y las recetas «agua» y «nieve» tenían
// los del fuego), y los de fuego eran una zanahoria lisa. Acá cada jefe tira lo suyo, esculpido punto por punto (render/bulto.ts) y con su cola de fluido detrás:
//   la Abadesa y Ozmaren   un pedazo de brasa que rueda, al blanco por delante, con la costra negra que se le suelta en láminas y la llama que lo envuelve
//   Khamer-Ul              un escarabajo de jade con filo de oro y las alas abiertas, envuelto en su fuego verde
//   la Madre Ciénaga       un escupitajo de cieno espeso, con grumos y las hebras que se le estiran
//   Hjaldur                una lanza de hielo que gira: caras planas que destellan, dos astillas pegadas y la niebla helada
//   la Campana             un chorro de agua torcido como una soga, con la cabeza de espuma y las gotas que se le sueltan
// El ahogado, el gigante helado y el dragón de hueso, que tiraban con las mismas dos recetas, llevan el chorro y la lanza en chico, y los que tiran fuego (cultistas, brujos, diablillos) su brasa chica adentro de la llama.
// Nada del juego cambia: ni el daño, ni la velocidad, ni dónde pega. `__tirosViejos` vuelve a lo de antes.
import { bolaCayendo, bolaEn, llamasListas } from './llamas';
import { bulto, pegaBulto, hayBulto, cl01, fb2, ru2, sua, mez, mezc, type Bulto, type Punto } from './bulto';

const G = globalThis as any, PI = Math.PI;
type C2 = CanvasRenderingContext2D;
const N = 32; // rumbos: con 16 la lanza iba torcida respecto de por dónde vuela
/** Lo alto del cuerpo de donde sale cada uno (la mano, la boca, el incensario): baja a la altura del pecho del héroe en el primer tercio de segundo. */
const MANO: Record<string, number> = { abadesa: 84, senor_demonio: 88, rey_sin_sombra: 98, madre_cienaga: 92, rey_escarcha: 87, campana_ahoga: 154 };
/** Cuántas casillas adelante del centro del cuerpo está esa mano: ahí se ve nacer, y al medio segundo ya va por donde pega de verdad. */
const BRAZO: Record<string, number> = { rey_escarcha: 2.7 };

// ------------------------------------------------------------------ de a una por cuadro
// Cada figura cuesta de 3 a 8 ms la primera vez (después es una copia): si faltan varias, se hace una por cuadro y mientras tanto va la que ya esté de ese mismo rumbo.
let ultimo = 0;
function alguna(claves: string[], i: number, hacer: (clave: string, i: number) => Bulto): Bulto | null {
  if (hayBulto(claves[i]!)) return hacer(claves[i]!, i); const t = performance.now(); if (t - ultimo > 11) { const B = hacer(claves[i]!, i); ultimo = performance.now(); const q = (G.__tirosHechos ??= [0, 0, 0]); q[0]++; q[1] += ultimo - t; q[2] = Math.max(q[2], ultimo - t); return B; }
  for (let k = 1; k < claves.length; k++) { const q = (i + k) % claves.length; if (hayBulto(claves[q]!)) return hacer(claves[q]!, q); } return null;
}
const giro = (d: number) => { const a = (d / N) * PI * 2; return [Math.cos(a), Math.sin(a)] as const; };

// ------------------------------------------------------------------ el chorro de agua
const AGUA_N = 8;
function chorro(clave: string, d: number, i: number, k: number, cieno = false): Bulto {
  const [ca, sa] = giro(d), f = (i / AGUA_N) * PI * 2, L = Math.round(40 * k), cab = 9 * k, lado = Math.ceil(L + 8);
  return bulto(clave, lado * 2, lado * 2, lado, lado, (px, py) => {
    const u = px * ca + py * sa, v = -px * sa + py * ca, s = (cab - u) / L; if (s < -0.05 || s > 1.3 || Math.abs(v) > 11 * k) return null;
    let z = NaN, borde = 0, cre = 0;
    // tres hebras que se enroscan y se afinan hacia atrás
    if (s >= 0.02 && s <= 1) for (let h = 0; h < 3; h++) {
      const fi = h * 2.094 + s * 7.2 + f, A = 4.6 * k * sua(0, 0.22, s) * (1 - 0.45 * s), r = Math.max(0.35, (mez(4.7, 0.7, Math.pow(s, 0.72)) + 0.7 * Math.sin(s * 17 - f + h)) * k), dv = v - A * Math.sin(fi); if (Math.abs(dv) >= r) continue;
      const zz = A * Math.cos(fi) + Math.sqrt(r * r - dv * dv); if (Number.isNaN(z) || zz > z) { z = zz; borde = Math.abs(dv) / r; cre = 0.35 + 0.65 * s; }
    }
    // la cabeza: una masa que tiembla, empujada hacia adelante
    { const an = Math.atan2(v, u - 1), R = k * (7.6 + 1.5 * (ru2(Math.cos(an) * 1.7 + 3, Math.sin(an) * 1.7 + i * 0.8) - 0.5)), q = Math.hypot((u - 1) / 1.22, v) / R; if (q < 1) { const zz = Math.sqrt(1 - q * q) * R * 0.95 + 1; if (Number.isNaN(z) || zz > z) { z = zz; borde = q; cre = u > 1 ? 0.45 : 0.15; } } }
    // las gotas que se sueltan
    for (let g = 0; g < 5; g++) { const q = ((i / AGUA_N) + g * 0.2) % 1, gu = cab - L * (0.72 + 0.5 * q), gv = Math.sin(g * 2.4 + 1) * 6.5 * k * (0.5 + q), gr = k * (2.0 - 1.3 * q), l = Math.hypot(u - gu, v - gv); if (l < gr) { z = Math.sqrt(gr * gr - l * l) + 1; borde = l / gr; cre = 0; } }
    if (Number.isNaN(z)) return null; const n = fb2(u * 0.24 + i * 0.9 + 4, v * 0.34 + 2), es = sua(0.52, 0.72, n + cre * 0.16 - 0.04) * sua(0.12, 0.55, cre + borde * 0.35), lu = borde * borde * borde;
    if (cieno) { const gr = sua(0.52, 0.66, ru2(u * 0.30 + 9, v * 0.42 + i * 0.7)); return { z: z + n * 0.7 + gr * 0.9, c: mezc(mezc([0.008, 0.009, 0.002], [0.045, 0.050, 0.009], n), [0.10, 0.092, 0.020], gr * 0.7), b: 0.85, f: 12, e: [0.022 * lu, 0.075 * lu, 0.004 * lu] }; } // (el barro de la Madre: espeso, con grumos, y el canto que deja pasar su luz)
    return { z: z + n * 0.8, c: mezc(mezc([0.004, 0.045, 0.070], [0.020, 0.155, 0.200], n), [0.72, 0.92, 0.94], es * es), b: 1.35, f: 34, e: [0.02 * lu, 0.012 + 0.22 * lu, 0.020 + 0.25 * lu] };
  }, { filo: cieno ? [0.30, 0.55, 0.14] : [0.42, 0.92, 0.96], s: 2 });
}

// ------------------------------------------------------------------ la lanza de hielo
const HIELO_N = 4;
/** Un cristal de seis caras acostado sobre u, de `a` (cola) a `b` (punta), medio ancho `w`, girado `t` sobre su eje: el alto en (u, v), o NaN. */
function cristal(u: number, v: number, a: number, b: number, w: number, t: number): number {
  const m = mez(a, b, 0.52); if (u < a || u > b) return NaN; const an = u > m ? w * (b - u) / (b - m) : w * mez(0.34, 1, cl01((u - a) / (m - a))); if (an <= 0.05) return NaN; let z = 1e9;
  for (let i = 0; i < 6; i++) { const q = t + i * PI / 3, c = Math.cos(q), s = Math.sin(q); if (c > 0.06) z = Math.min(z, (an - v * s) / c); else if (v * s > an) return NaN; } return z > -an && z < 1e8 ? z : NaN;
}
function lanza(clave: string, d: number, i: number, k: number): Bulto {
  const [ca, sa] = giro(d), t = (i / HIELO_N) * PI / 3, lado = Math.ceil(30 * k);
  return bulto(clave, lado * 2, lado * 2, lado, lado, (px, py) => {
    const u = (px * ca + py * sa) / k, v = (-px * sa + py * ca) / k; if (Math.abs(v) > 13 || u < -24 || u > 24) return null; let z = cristal(u, v, -17, 22, 5.6, t), q = 0; // (la mayor y las dos astillas que le nacen de lado)
    for (const [g, du, dv, lar, w] of [[0.30, -13, 3.2, 21, 3.1], [-0.36, -15, -3.0, 18, 2.7]] as const) { const cg = Math.cos(g), sg = Math.sin(g), uu = (u - du) * cg + (v - dv) * sg, vv = -(u - du) * sg + (v - dv) * cg, zz = cristal(uu, vv, -5, lar, w, t * 1.0 + g * 3) - 1.4; if (!Number.isNaN(zz) && (Number.isNaN(z) || zz > z)) { z = zz; q = 1; } }
    if (Number.isNaN(z)) return null; const n = fb2(u * 0.22 + 7, v * 0.30 + 3), ve = sua(0.035, 0.0, Math.abs(fb2(u * 0.16 + 2, v * 0.34 + 9) - 0.5)), es = sua(-4, -15, u + (n - 0.5) * 9), den = cl01(1 - Math.abs(v) / 6);
    return { z: z * k + es * n * 1.4, c: mezc(mezc([0.035, 0.15, 0.30], [0.14, 0.40, 0.60], n * 0.7 + q * 0.2), [0.78, 0.92, 1.0], Math.max(ve * 0.75, es * 0.85)), b: 1.1 * (1 - es * 0.7), f: 14, e: [0.015 + 0.03 * ve, 0.07 + 0.10 * den + 0.10 * ve, 0.14 + 0.20 * den + 0.12 * ve] };
  }, { filo: [0.60, 0.88, 1.0], s: 2 });
}

// ------------------------------------------------------------------ el carbón vivo
const CARBON_N = 8;
/** Un pedazo de brasa que rueda: la piedra al blanco por delante, donde le pega el aire, y encima la costra que se le va soltando en láminas negras. */
function carbon(clave: string, d: number, i: number, R: number, forja: boolean): Bulto {
  const [ca, sa] = giro(d), f = (i / CARBON_N) * PI * 2, cf = Math.cos(f), sf = Math.sin(f), l0 = Math.ceil(R + 4), k = 2.05;
  const r3 = (x: number, y: number, z: number, o: number) => (fb2(x * k + o, y * k + z * 1.31 + o) + fb2(z * k + o * 1.7, x * k - y * 0.83 + o) + fb2(y * k - o, z * k + x * 0.71 + o)) / 3; // (ruido sobre la esfera: tres planos a la vez, para que no se estire en los bordes)
  return bulto(clave, l0 * 2, l0 * 2, l0, l0, (px, py) => {
    const u = px * ca + py * sa, v = -px * sa + py * ca, an = Math.atan2(v, u), b = R * (1 + 0.20 * (ru2(Math.cos(an - f * 0.5) * 1.9 + 5, Math.sin(an - f * 0.5) * 1.9 + 3) - 0.5) * 2 * 0.8) * (u > 0 ? 1 : 1 + 0.10 * (-u / R)), l = Math.hypot(u, v) / b; if (l > 1) return null; const z = Math.sqrt(1 - l * l) * R;
    const x3 = (u * cf - z * sf) / R, y3 = v / R, z3 = (u * sf + z * cf) / R, n = r3(x3, y3, z3, 4), m = r3(x3 * 2.3, y3 * 2.3, z3 * 2.3, 11), fr = cl01(0.5 + 0.55 * (u / R)), co = sua(0.440 + 0.09 * fr, 0.475 + 0.09 * fr, n + (m - 0.5) * 0.22), can = sua(0.10, 0.0, Math.abs(co - 0.5) * 0.4); // (co: dónde queda costra; menos por delante)
    const cal = (0.62 + 0.55 * fr) * (0.72 + 0.56 * m), lla = 1 - co;
    return { z: z + co * 1.9 + (m - 0.5) * 1.6, c: mezc([0.05, 0.012, 0.004], forja ? [0.014, 0.009, 0.008] : [0.034, 0.029, 0.027], co), b: 0.10 * co, f: 24, e: [lla * 1.15 * cal + can * 0.35, lla * (0.20 + 0.62 * cal * cal * fr) * cal + can * 0.07, lla * 0.26 * fr * fr * cal] };
  }, { filo: [0.34, 0.09, 0.02], s: 3, canto: false });
}

// ------------------------------------------------------------------ el escarabajo de jade
function escarabajo(clave: string, d: number, i: number): Bulto {
  const [ca, sa] = giro(d), ale = [0.95, 0.62, 0.30][i]!;
  return bulto(clave, 44, 44, 22, 22, (px, py) => {
    const u = px * ca + py * sa, v = -px * sa + py * ca, av = Math.abs(v), oro: [number, number, number] = [0.60, 0.38, 0.08], jade = (n: number) => mezc([0.010, 0.16, 0.075], [0.06, 0.48, 0.22], n); let P: Punto | null = null; const pon = (z: number, c: [number, number, number], b: number, e?: [number, number, number]) => { if (!P || z > P.z) P = { z, c, b, f: 30, e }; };
    // las alas de gasa, abiertas y borrosas de lo rápido que baten
    { const ax = u + 1, w = 15 * (0.62 + 0.38 * ale), q = Math.hypot((ax + av * (0.62 - ale * 0.55)) / 5.4, (av - w * 0.52) / (w * 0.5)); if (q < 1 && av > 2) { const ne = sua(0.06, 0.0, Math.abs(fb2(u * 0.35 + 3, av * 0.12 + 1) - 0.5)); pon(-2 - q, mezc([0.10, 0.26, 0.13], oro, ne * 0.8 + sua(0.82, 1, q) * 0.9), 0.7, [0.02, 0.10 * (1 - q), 0.03]); } }
    // las patas
    for (const [pu, la, ab] of [[4.5, 8.5, 2.6], [0, 9.5, -0.6], [-4.5, 9, -3.6]] as const) { const t = cl01((av - 3.5) / (la - 3.5)), cu = pu + ab * t * t; if (av > 3 && av < la && Math.abs(u - cu) < 0.85 - 0.35 * t) pon(0.6 - t, mezc(oro, [0.10, 0.06, 0.02], 0.45), 0.5); }
    // los élitros con su línea, el tórax y la cabeza con las palas
    { const q = Math.hypot((u + 3) / 8.2, v / 6.1); if (q < 1) { const n = fb2(u * 0.4 + 6, v * 0.4), li = sua(0.75, 0.25, av), es = sua(0.16, 0.05, Math.abs(((av * 0.42 + 0.25) % 1) - 0.5)); pon(Math.sqrt(1 - q * q) * 6 - li * 1.7, mezc(jade(n), oro, Math.max(sua(0.84, 0.95, q), li * 0.8) * 0.95), 1.25, [0.01, 0.10 + 0.10 * n - es * 0.05, 0.045]); } }
    { const q = Math.hypot((u - 5.6) / 3.7, v / 5.0); if (q < 1) pon(Math.sqrt(1 - q * q) * 5.2 + 0.4, mezc(jade(0.6), oro, sua(0.74, 0.92, q)), 1.25, [0.01, 0.12, 0.05]); }
    { const q = Math.hypot((u - 9.6) / 2.5, v / 3.2); if (q < 1) pon(Math.sqrt(1 - q * q) * 3.6 + 0.3, mezc(oro, jade(0.4), sua(0.7, 0.2, q)), 1.1); const pa = Math.abs(u - 11.6 - (3.2 - av) * 0.25); if (av < 3.4 && av > 0.8 && pa < 0.9) pon(1, oro, 1); }
    return P;
  }, { filo: [0.50, 1.0, 0.45], s: 3 });
}

/** La sombra chica en el piso: dice a qué altura va. */
function sombra(c: C2, x: number, y: number, w: number) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.30; c.fillStyle = '#050304'; for (let j = -2; j <= 2; j++) { const l = Math.round(w * Math.sqrt(1 - (j / 2.6) ** 2)); c.fillRect(Math.round(x) - l, Math.round(y) + j, l * 2, 1); } c.globalAlpha = a0; }

/** Qué figura le toca a este tiro (null: el de siempre). */
export function figuraTiro(p: any): 'agua' | 'hielo' | 'carbon' | 'forja' | 'brasa' | 'jade' | 'barro' | null {
  if (p.deHeroe || p.arco || G.__tirosViejos || typeof p.efecto !== 'string') return null; const id = p.fuente?.def?.id; if (p.efecto === 'pfx:fx_chorro_agua') return 'agua'; if (p.efecto === 'pfx:fx_aliento_escarcha') return 'hielo';
  return id === 'abadesa' ? 'carbon' : id === 'senor_demonio' ? 'forja' : id === 'rey_sin_sombra' ? 'jade' : id === 'madre_cienaga' ? 'barro' : /^(saeta_fuego|pfx:fx_bola_fuego|pfx:fx_aliento_fuego)$/.test(p.efecto) ? 'brasa' : null;
}
/** A qué altura va ahora, en puntos (la luz sale de ahí y no de los pies). */
export const altoTiro = (p: any): number => { const m = MANO[p.fuente?.def?.id ?? ''] ?? 34; return mez(m, 34, sua(0, m > 120 ? 0.52 : 0.36, p.t)); }; // (el chorro de la Campana le sale de la boca, a lo alto)
/** Lo que se ve corrido hacia adelante al salir, en puntos de pantalla (dónde pega no cambia). */
export function brazoTiro(p: any): [number, number] { const b = BRAZO[p.fuente?.def?.id ?? '']; if (!b || p.t > 0.5) return [0, 0]; const l = Math.hypot(p.vx, p.vy) || 1, q = b * (1 - p.t / 0.5); return [((p.vx - p.vy) / l) * 16 * q, ((p.vx + p.vy) / l) * 8 * q]; }
/** Una brasa que cae del techo derecho hacia abajo, en (x, y): la piedra al blanco con su costra, la llama que la envuelve y la raya de lo rápido que baja (`vel` 0 a 1). */
export function brasaCae(c: C2, x: number, y: number, R: number, fase: number, vel = 1): boolean {
  if (G.__tirosViejos || !llamasListas()) return false; const m0 = c.globalCompositeOperation, a0 = c.globalAlpha, d = N / 4, i = Math.floor(fase * 13) % CARBON_N, cl: string[] = []; for (let h = 0; h < CARBON_N; h++) cl.push(`carbon${R}|${d}|${h}`);
  const L = Math.round(R * (3 + 8 * vel)), X = Math.round(x), Y = Math.round(y); c.globalCompositeOperation = 'lighter'; // (la raya: el alma corta y clara adentro de una vaina roja que se afina hacia arriba)
  for (const [w, k, col, al] of [[R * 1.5, 1, '255,84,20', 0.34], [R * 0.8, 0.72, '255,150,54', 0.42], [Math.max(1, R * 0.28), 0.46, '255,232,180', 0.6]] as const) { const h = L * k, g = c.createLinearGradient(0, Y - h, 0, Y); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${al})`); c.fillStyle = g; c.beginPath(); c.moveTo(X - 0.3, Y - h); c.lineTo(X + 0.3, Y - h); c.lineTo(X + w / 2, Y); c.lineTo(X - w / 2, Y); c.closePath(); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = a0; c.imageSmoothingEnabled = false; if (!bolaCayendo(c, 'fuego', x, y, R + 1.6, fase)) bolaEn(c, 'fuego', x, y + 1.5, 1, 1, R + 3.2, fase); // (la piedra de la hoja nueva ya trae su costra)
  if (G.__brasaBulto) { const B = alguna(cl, i, (n, h) => carbon(n, d, h, R, false)); if (B) pegaBulto(c, B, x, y, 1); } c.globalCompositeOperation = m0; c.globalAlpha = a0; return true;
}
/** Pinta el tiro con el piso en (px, py) de pantalla. true si se encargó. */
export function tiroJefe(c: C2, p: any, px: number, py: number): boolean {
  const q = figuraTiro(p); if (!q || !llamasListas()) return false; const jefe = !!p.fuente?.def?.jefe, t = p.t as number, sx = (p.vx - p.vy) * 16, sy = (p.vx + p.vy) * 8, l = Math.hypot(sx, sy) || 1, ux = sx / l, uy = sy / l, d = ((Math.round((Math.atan2(sy, sx) / (PI * 2)) * N) % N) + N) % N;
  const alto = altoTiro(p), bz = brazoTiro(p); px += bz[0]; py += bz[1]; const x = px, y = py - alto, nace = Math.min(1, 0.35 + t * 6), fase = t + (p.id ?? 0) * 0.13, m0 = c.globalCompositeOperation, a0 = c.globalAlpha; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
  sombra(c, px, py, jefe ? 9 : 6);
  const pega = (claves: string[], i: number, hacer: (k: string, i: number) => Bulto) => { const B = alguna(claves, i, hacer); if (B) pegaBulto(c, B, x, y, nace); };
  if (q === 'agua') { const k = jefe ? 1 : 0.78, i = Math.floor(fase * 16) % AGUA_N, cl: string[] = []; for (let h = 0; h < AGUA_N; h++) cl.push(`chorro${k}|${d}|${h}`); pega(cl, i, (n, h) => chorro(n, d, h, k)); }
  else if (q === 'hielo') { const k = jefe ? 1 : 0.76, i = Math.floor(fase * 14) % HIELO_N, cl: string[] = []; for (let h = 0; h < HIELO_N; h++) cl.push(`lanza${k}|${d}|${h}`); bolaEn(c, 'nieve', x - ux * 9 * k, y - uy * 9 * k, p.vx, p.vy, 9.5 * k * nace, fase, 0.62); pega(cl, i, (n, h) => lanza(n, d, h, k)); }
  else if (q === 'carbon' || q === 'forja' || q === 'brasa') { // (la bola con volumen ya trae su costra ardiendo; con la piedra esculpida encima, el anillo de llama y las manchas oscuras hacían cara de calabaza)
    const F = q === 'forja', R = F ? 8 : q === 'brasa' ? 4.5 : 6.5; bolaEn(c, 'fuego', x + ux * 1.5, y + uy * 1.5, p.vx, p.vy, (R + 3.2) * nace, fase);
    if (G.__brasaBulto) { const i = Math.floor(fase * 13) % CARBON_N, cl: string[] = []; for (let h = 0; h < CARBON_N; h++) cl.push(`carbon${R}|${d}|${h}`); pega(cl, i, (n, h) => carbon(n, d, h, R, F)); }
  }
  else if (q === 'jade') { const i = [0, 1, 2, 1][Math.floor(fase * 30) % 4]!, cl = [0, 1, 2].map((h) => `jade${d}|${h}`); bolaEn(c, 'jade', x - ux * 6, y - uy * 6, p.vx, p.vy, 9.5 * nace, fase, 0.88); pega(cl, i, (n, h) => escarabajo(n, d, h)); }
  else { const i = Math.floor(fase * 13) % AGUA_N, cl: string[] = []; for (let h = 0; h < AGUA_N; h++) cl.push(`cieno|${d}|${h}`); pega(cl, i, (n, h) => chorro(n, d, h, 0.96, true)); }
  c.globalCompositeOperation = m0; c.globalAlpha = a0; return true;
}
