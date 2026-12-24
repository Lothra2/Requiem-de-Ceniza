// La hoguera que arde de verdad (24 dic 2026). Rick: "donde hay fuego recuerda que tenemos código de fuego, hay uno en las aldeas que está como chimbo". Los fuegos del
// mapa eran una hoja de cuadros en lazo (o, pasados doce en el teléfono, la llama horneada de siempre): todos los del mismo tamaño ardían igual y ninguno sabía del viento.
// Esto es un fluido chico por cada fuego: el aire caliente sube y arrastra al de los costados (una malla gruesa con presión), se enrosca en remolinos que estrangulan la llama
// y le cortan las lenguas, y el calor viaja por ahí punto por punto a la escala del mundo, se enfría y se apaga con el borde nítido. Nace de una boca ovalada (la leña, el
// cuenco), nunca se repite, dos fuegos nunca se parecen, se dobla con las ráfagas y con quien le pasa corriendo al lado.
// Sin DOM: lo pinta render/fuego_vivo.ts y se mira sin navegador con `npx tsx juego/herramientas/t5110_hoguera_lab.mts`.

const TAB = (() => { const t = new Float32Array(256 * 256); let s = 1234567; for (let i = 0; i < t.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; t[i] = (s >>> 0) / 4294967296; } return t; })();
/** Ruido suave de 0 a 1 (tabla de 256 x 256). */
export function ruidoF(x: number, y: number): number {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), x0 = X & 255, x1 = (X + 1) & 255, y0 = (Y & 255) << 8, y1 = ((Y + 1) & 255) << 8;
  return (TAB[y0 + x0] * (1 - a) + TAB[y0 + x1] * a) * (1 - b) + (TAB[y1 + x0] * (1 - a) + TAB[y1 + x1] * a) * b;
}
export interface OpHoguera { /** ancho de la boca y alto de la llama, en puntos del mundo */ ancho: number; alto: number; sem?: number; /** cuánto se aplasta la boca (0,5 un cuenco visto desde la cámara; 0 una mecha) */ boca?: number; /** 0 a 1: cuánto se parte en lenguas */ bravo?: number }

export class Hoguera {
  readonly w: number; readonly h: number; /** centro de la boca en la grilla */ readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number; readonly alto: number;
  T: Float32Array; private T2: Float32Array; private G: number; private gw: number; private gh: number; private u: Float32Array; private v: Float32Array; private f: Float32Array; private en: Float32Array;
  t = 0; sem: number; /** 0 a 1: cuán vivo está (al encenderse y al apagarse) */ vida = 1; private vc: number; private bravo: number;
  /** El calor de este cuadro, su media lenta y hacia dónde se inclina (para la luz). */ calor = 0; medio = 0; lado = 0;
  /** Lo que lo empuja de costado (puntos por segundo): el viento y quien pasa. */ viento = 0; soplo = 0; private pulso = 0; private y0 = 0; private sube = 0;
  constructor(o: OpHoguera) {
    this.rx = Math.max(1.2, o.ancho / 2); this.ry = Math.max(0.8, this.rx * (o.boca ?? 0.42)); this.alto = o.alto; this.sem = o.sem ?? Math.random() * 1000; this.bravo = o.bravo ?? (o.alto > 48 ? 0.76 : 1);
    this.w = Math.ceil(this.rx * 2 + o.alto * 0.5 + 6) | 1; this.h = Math.ceil(o.alto * 1.5 + this.ry * 2 + 4); this.cx = (this.w - 1) / 2; this.cy = this.h - this.ry - 1.5; this.y0 = this.h;
    this.G = o.alto > 60 ? 4 : o.alto > 26 ? 3 : 2; this.gw = Math.ceil(this.w / this.G) + 3; this.gh = Math.ceil(this.h / this.G) + 3; const n = this.gw * this.gh, N = this.w * this.h;
    this.T = new Float32Array(N); this.T2 = new Float32Array(N); this.u = new Float32Array(n); this.v = new Float32Array(n); this.f = new Float32Array(n); this.en = new Float32Array(n);
    this.vc = 17 * Math.sqrt(o.alto) + 6;
  }
  /** Aviva (o ahoga, negativo) la llama un momento: una rama que se parte, una ráfaga. */
  aviva(k: number) { this.pulso += k; }
  paso(dt: number) {
    const { w, h, G, gw, gh, u, v, f, en } = this; dt = Math.min(0.06, dt); this.t += dt; const t = this.t, s = this.sem, vc = this.vc, B = this.rx * 2, al = this.alto; this.pulso *= Math.exp(-dt * 3.2); const viv = this.vida * (1 + 0.35 * this.pulso);
    this.sube += vc * dt; const Sy = this.sube; // (lo que ya subió el aire: los remolinos y los huecos viajan con la llama)
    // ---- el aire: sube cada vez más rápido y se tuerce en remolinos de tres tamaños que viajan con él (el potencial en una malla gruesa y su rotor: nada se junta ni se abre de más)
    const f1 = 1 / Math.max(6, B * 0.8), f2 = 1 / Math.max(4, Math.min(16, B * 0.4)), f3 = 1 / Math.max(2.6, Math.min(8, B * 0.2)), br = this.bravo, ancha = Math.min(1, Math.max(0, (B - 10) / 26));
    for (let gy = 0; gy < gh; gy++) { const Y = (gy - 1) * G, a = Math.max(0, (this.cy - Y) / al), k = (0.16 + 0.84 * Math.min(1, a * 1.5)) * br; for (let gx = 0; gx < gw; gx++) { const X = (gx - 1) * G, i = gy * gw + gx;
      f[i] = ((ruidoF(X * f1 + s, (Y + Sy * 0.62) * f1 * 0.5) - 0.5) * 0.62 / f1 + (ruidoF(X * f2 + s * 1.7, (Y + Sy * 0.8) * f2 * 0.42 + 9) - 0.5) * (0.62 + 0.3 * ancha) / f2 + (ruidoF(X * f3 + s * 2.3, (Y + Sy * 0.92) * f3 * 0.45 + 31) - 0.5) * (0.5 + 0.35 * ancha) / f3) * vc * k;
      en[i] = 0.5 * ruidoF(X * f2 * 1.5 + s + 5, (Y + Sy * 0.9) * f2 * 0.34) + 0.5 * ruidoF(X * f3 * 1.35 + s + 60, (Y + Sy) * f3 * 0.3); } }
    const vi = this.viento + this.soplo, iG2 = 1 / (2 * G);
    for (let gy = 1; gy < gh - 1; gy++) { const Y = (gy - 1) * G, a = Math.max(0, (this.cy - Y) / al), sv = vc * (0.42 + 0.58 * Math.sqrt(Math.min(1.2, a))); for (let gx = 1; gx < gw - 1; gx++) { const X = (gx - 1) * G - this.cx, i = gy * gw + gx, q = X / (this.rx + 1);
      // (el aire de los costados entra: la llama se cierra en punta hacia arriba)
      u[i] = (f[i + gw] - f[i - gw]) * iG2 - q * vc * (0.16 + 0.2 * a) * (1 - 0.55 * ancha) * (Math.abs(q) > 1.7 ? 0.4 : 1) + vi * (0.15 + a * 1.1); v[i] = -(f[i + 1] - f[i - 1]) * iG2 - sv * (1 - 0.32 * Math.min(1.4, q * q)); } }
    // ---- el calor: cada punto mira de dónde viene y se enfría, más donde pasa un hueco (de ahí salen las lenguas y lo que se suelta) y cuanto más tibio (el borde queda de una pieza)
    const T = this.T, T2 = this.T2, enf = dt * vc / al / Math.max(0.2, viv), iG = 1 / G, rxx = this.rx + al * 0.3 + Math.abs(vi) * 0.25; let suma = 0, sx = 0, arriba = h; const yA = Math.max(1, Math.min(this.y0 - 10, h - 2)); for (let y = 0; y < yA; y++) T2.fill(0, y * w, y * w + w);
    for (let y = yA; y < h - 1; y++) { const fy = y * iG + 1, Y = fy | 0, b = fy - Y, a0 = Math.max(0, (this.cy - y) / al), ec = 0.24 + 0.9 * Math.min(1.3, a0) + Math.max(0, 1 - y / (h * 0.17)) * 7; let hay = 0; T2.fill(0, y * w, y * w + w);
      const x0 = Math.max(1, Math.floor(this.cx - rxx)), x1 = Math.min(w - 2, Math.ceil(this.cx + rxx));
      for (let x = x0; x <= x1; x++) { const fx = x * iG + 1, X = fx | 0, a = fx - X, q = Y * gw + X, c0 = (1 - a) * (1 - b), c1 = a * (1 - b), c2 = (1 - a) * b, c3 = a * b, U = u[q] * c0 + u[q + 1] * c1 + u[q + gw] * c2 + u[q + gw + 1] * c3, V = v[q] * c0 + v[q + 1] * c1 + v[q + gw] * c2 + v[q + gw + 1] * c3;
        let px = x - U * dt, py = y - V * dt; px = px < 0 ? 0 : px > w - 1.01 ? w - 1.01 : px; py = py < 0 ? 0 : py > h - 1.01 ? h - 1.01 : py; const PX = px | 0, PY = py | 0, m = px - PX, o = py - PY, z = PY * w + PX, t0 = T[z], t1 = T[z + 1], t2 = T[z + w], t3 = T[z + w + 1]; if (t0 + t1 + t2 + t3 <= 0.02) continue;
        let q1 = (t0 * (1 - m) + t1 * m) * (1 - o) + (t2 * (1 - m) + t3 * m) * o; const E = en[q] * c0 + en[q + 1] * c1 + en[q + gw] * c2 + en[q + gw + 1] * c3, hueco = Math.max(0, E - 0.38 + 0.05 * ancha); q1 += (q1 - 0.42) * q1 * (1 - q1) * 0.7; const fz = 1 - Math.min(1, q1); q1 -= enf * (ec * (0.35 + 5.2 * hueco) + 0.9 * fz * fz); if (q1 > 0.03) { T2[y * w + x] = q1; hay += q1; sx += q1 * (x - this.cx); } }
      if (hay > 0) { suma += hay; if (y < arriba) arriba = y; } }
    // ---- la boca: el calor nace en un óvalo, a golpes y con huecos (la leña no arde pareja)
    const ex = this.rx, ey = this.ry; if (viv > 0.02) for (let y = Math.max(1, Math.floor(this.cy - ey)); y <= Math.min(h - 2, Math.ceil(this.cy + ey)); y++) for (let x = Math.max(1, Math.floor(this.cx - ex)); x <= Math.min(w - 2, Math.ceil(this.cx + ex)); x++) { const a = (x - this.cx) / ex, b = (y - this.cy) / ey, r = a * a + b * b; if (r > 1) continue;
      const n = 0.6 * ruidoF(x * f2 * 1.25 + s, y * 0.1 + t * 2.1) + 0.4 * ruidoF(x * f3 + s * 2, t * 4.7 + y * 0.2), e = Math.min(1.04, (0.36 - 0.42 * ancha + (1.12 + 0.55 * ancha) * n) * (1.12 - 0.5 * r * r)) * Math.min(1, viv * 1.4); if (e <= 0.1) continue; const i = y * w + x; if (e > T2[i]) T2[i] = e; }
    this.T = T2; this.T2 = T; this.y0 = arriba; this.calor = suma / (this.rx * 2 * al * 0.42); this.medio = this.medio ? this.medio + (this.calor - this.medio) * Math.min(1, dt * 0.7) : this.calor; this.lado = suma ? sx / suma : 0; this.soplo *= Math.exp(-dt * 2.4);
  }
  /** Los índices (0 nada, 1 a 9 del rojo hondo al blanco) de este cuadro en `o` como color ABGR. */
  pinta(o: Uint32Array, R: Uint32Array) {
    const { T, w, h } = this; for (let y = 0, i = 0; y < h; y++) { const a = Math.max(0, Math.min(1.2, (this.cy - y) / this.alto)), k0 = 8.9 - 3.2 * a; for (let x = 0; x < w; x++, i++) { const q = T[i]; if (q < 0.12) { o[i] = 0; continue; } const k = (q - 0.12) * k0; o[i] = R[k >= 8 ? 8 : k | 0]; } }
  }
}

/** La llama de una vela: una gota que se estira y se encoge, con la punta que se ladea despacio; de vez en cuando se ahoga y vuelve. Escribe los mismos tonos que la hoguera en un cuadro de `w` x `h` con el pabilo en (cx, cy). Devuelve cuánto alumbra. */
export function pintaVela(o: Uint32Array, w: number, h: number, cx: number, cy: number, alto: number, t: number, sem: number, viento: number, R: Uint32Array): number {
  o.fill(0); const ahoga = Math.max(0, ruidoF(t * 0.55, sem) - 0.72) * 2.6, k = (0.86 + 0.3 * (ruidoF(t * 3.1, sem + 9) - 0.5) + 0.22 * (ruidoF(t * 8.3, sem + 21) - 0.5)) * (1 - ahoga), H = Math.max(2, alto * 1.16 * k), lado = ((ruidoF(t * 1.35, sem + 33) - 0.5) * 2.1 + (ruidoF(t * 5.2, sem + 47) - 0.5) * 0.9 + viento * 0.05) * Math.min(1.5, alto / 6);
  for (let r = 0; r < H; r++) { const u = r / H, y = Math.round(cy - r); if (y < 0) break; const a = u < 0.16 ? 0.75 : 1.5 * Math.pow(1 - u, 0.62) * Math.min(1.35, 0.62 + alto * 0.085), X = cx + lado * u * u * 1.35; for (let x = Math.ceil(X - a); x <= Math.floor(X + a); x++) { if (x < 0 || x >= w) continue; const d = Math.abs(x - X) / (a + 0.35); let c = u < 0.1 ? 5 : 8.4 - u * 4.4 - d * d * 3.2; if (u > 0.82) c = Math.min(c, 3.6); o[y * w + x] = R[Math.max(1, Math.min(8, Math.round(c)))]; } }
  return k;
}
