// La brasa de las cinemáticas (ui/director.ts): la astilla de Ozmaren que escapa. Todo en la grilla del mundo (una celda
// por punto del dibujo, a puntos enteros del aparato): el núcleo de pixel que late, un fuego de Doom chico que sube de él,
// la estela de celdas que se enfría hacia atrás cuando corre, y chispas que se sueltan. El resplandor sí es blando (es luz).
// (23 dic 2026) Con las hojas del fluido (render/llamas.ts) la brasa es un cometa de verdad: la bola de fuego simulada que mira hacia donde vuela, una cola de llama que
// se retuerce y se enfría a sangre y humo, y cada estallido revienta en fuego y no solo en chispas. `__brasaVieja` vuelve a la de Doom.
import * as D from '../../../src/engine/gotico/fuego_doom';
import { bolaEn, largoFx, hojaDe, llamaDePie, llamasListas, pintaFx } from './llamas';
import { RAMPA_LUZ } from './forma_luz';
import { ondaAire } from './aire';
import { capa, pintarCalor, pegarPixel, moverChispas, dibujarChispas, BANDAS_LLAMA, type Capa, type Chispa } from '../ui/fuego_pixel';

export interface EstadoBrasa { /** el fogonazo de lo que acaba de reventar (0 a 1): levanta lo hundido del cuadro */ flash: number; /** los reventones de fuego vivos (puntos del dibujo) */ bolas: { sx: number; sy: number; t: number; n: string; esc: number }[]; f: D.Fuego; cp: Capa; chispas: Chispa[]; rastro: [number, number, number][]; acum: number; t: number; ult: [number, number] | null; vel: number }
const FW = 22, FH = 34;
export function reiniciarBrasa(): EstadoBrasa {
  const f = D.crearFuego({ ancho: FW, alto: FH, semilla: 31, paleta: 'infierno', forma: { tipo: 'llama', ancho: 0.32, afinar: 0.55 }, altura: 0.7, viento: 0, rafagas: 0.25, turbulencia: 0.5, ruido: 0.4, humo: 0, margen: 2, encendido: 1 });
  return { flash: 0, bolas: [], f, cp: capa(FW, FH), chispas: [], rastro: [], acum: 0, t: 0, ult: null, vel: 0 };
}
const fluida = () => llamasListas() && !(window as any).__brasaVieja;
const h2 = (a: number, b: number) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(X, Y) * (1 - a) + h2(X + 1, Y) * a) * (1 - b) + (h2(X, Y + 1) * (1 - a) + h2(X + 1, Y + 1) * a) * b; };
const TONO = Array.from(RAMPA_LUZ.fuego, (c) => `rgb(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255})`);
/** La cola del cometa: una cinta de llama por donde pasó, ancha y blanca en la cabeza, que se deshilacha y se enfría a sangre y a humo. */
function cola(c: CanvasRenderingContext2D, e: EstadoBrasa, ox: number, oy: number, L: number, w0: number, k: number, t: number) {
  const g = Math.max(1, Math.round(w0 / 5)); let s0 = 0; c.save(); const lotes = new Map<number, number[]>();
  for (let i = 1; i <= L; i++) { const [ax, ay] = e.rastro[i - 1], [bx, by] = e.rastro[i], d = Math.hypot(bx - ax, by - ay); if (d < 0.2) continue; const nx = -(by - ay) / d, ny = (bx - ax) / d, m = Math.max(1, Math.round(d / g));
    for (let q = 0; q < m; q++) { const u = (i - 1 + q / m) / L, x = ax + ((bx - ax) * q) / m, y = ay + ((by - ay) * q) / m, s = s0 + (d * q) / m, w = w0 * Math.pow(1 - u, 0.6) * (0.55 + 0.75 * ruido(s * 0.05 - t * 3, 7)), sw = Math.sin(s * 0.045 - t * 7) * w0 * 0.35 * u;
      for (let v = -w; v <= w; v += g) { const av = Math.abs(v), n = ruido(s * 0.09 + av * 0.13 + t * 9, v * 0.22 + 20) * 0.65 + ruido(s * 0.24 + av * 0.3 + t * 15, v * 0.5) * 0.35, h = (1 - u) ** 1.15 * 1.25 * (1 - (av / (w + 0.5)) ** 2 * 0.75) * (0.62 + 0.86 * n) - 0.14; /* (el ruido va en punta hacia atrás: con filas derechas la cola subiendo se cortaba en tajadas) */ if (h < 0.04) continue; const j = Math.min(6, Math.floor(h * 7)); let l = lotes.get(j); if (!l) lotes.set(j, (l = [])); l.push(Math.round((ox + x + nx * (v + sw)) / g) * g, Math.round((oy + y + ny * (v + sw)) / g) * g); } } s0 += d; }
  for (const [j, l] of [...lotes].sort((a, b) => a[0] - b[0])) { c.globalAlpha = k * (j === 0 ? 0.45 : j === 1 ? 0.8 : 1); c.fillStyle = TONO[j]; c.beginPath(); for (let i = 0; i < l.length; i += 2) c.rect(l[i], l[i + 1], g, g); c.fill(); } c.restore();
}
const COL = BANDAS_LLAMA.map((b) => `rgb(${b[0]},${b[1]},${b[2]})`);

/**
 * Dibuja la brasa. `b` trae su punto en el dibujo del mundo (sx, sy: (x - y) * 16 y (x + y) * 8 - z), su fuerza k (0 a 1)
 * y su tamaño; `o` es aPant(0, 0) (dónde cae el origen del dibujo en la pantalla); `T` los puntos del aparato por punto.
 * Sin `b` (ya se fue) quedan las chispas que soltó hasta que se apaguen.
 */
export function dibujarBrasa(c: CanvasRenderingContext2D, e: EstadoBrasa, b: { sx: number; sy: number; k: number; tam: number } | null, o: [number, number], Tz: number, dt: number, t: number) {
  e.t += dt;
  const [ox, oy] = o;
  if (b && b.k > 0.01) {
    // cuánto corre (puntos del dibujo por segundo): la estela y las chispas salen de eso
    let vx = 0, vy = 0;
    if (e.ult && dt > 0) { vx = (b.sx - e.ult[0]) / dt; vy = (b.sy - e.ult[1]) / dt; }
    e.ult = [b.sx, b.sy]; const v = Math.hypot(vx, vy); e.vel += (v - e.vel) * Math.min(1, dt * 8);
    e.rastro.unshift([b.sx, b.sy, e.t]); while (e.rastro.length > 60) e.rastro.pop();
    // el latido: dos golpes cerca (lub-dub) cada 1,1 s
    const fase = (t % 1.1) / 1.1, lat = Math.exp(-(((fase - 0.05) / 0.05) ** 2)) + 0.7 * Math.exp(-(((fase - 0.22) / 0.05) ** 2));
    // (en los planos abiertos la brasa no puede ser un punto: crece hasta pesar en la pantalla, con la estela de cometa larga)
    const big = Math.max(1, 2.6 / Tz), k = b.k, tam = b.tam * big;
    // el resplandor (blando: es la luz en el aire)
    const R = (26 + 26 * k) * tam * (1 + 0.18 * lat) * (big > 1 ? 1.6 : 1), X = ox + b.sx, Y = oy + b.sy;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, `rgba(255,120,50,${0.55 * k})`); g.addColorStop(0.3, `rgba(220,50,20,${0.28 * k})`); g.addColorStop(1, 'rgba(120,10,0,0)');
    c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2);
    c.restore();
    // la estela: de la cola fría (rojo hondo) a la cabeza (naranja), una celda por punto, más ancha cerca
    const fl = fluida();
    if (fl) { const rr = (5.5 + 5.5 * tam) * (1 + 0.1 * lat) * Math.min(1, 0.45 + k * 0.7), L2 = Math.min(e.rastro.length - 1, Math.round((10 + e.vel / 11) * Math.min(1.6, big))); if (e.vel > 40 && L2 > 2) cola(c, e, ox, oy, L2, rr * 0.95, k, t);
      if (e.vel > 40) bolaEn(c, 'fuego', X, Y, (vx + vy) / Math.SQRT2, (vy - vx) / Math.SQRT2, rr, t, Math.min(1, k * 1.2)); else llamaDePie(c, 'fuego', X, Y + rr * 0.6, rr * 2.1, t, 3, k, Math.min(1, k * 1.3)); }
    if (!fl && e.vel > 40 && e.rastro.length > 2) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const L = Math.min(e.rastro.length - 1, Math.round((8 + e.vel / 14) * big));
      for (let i = L; i >= 1; i--) {
        const [ax, ay] = e.rastro[i], [bx, by] = e.rastro[i - 1], u = i / L;
        const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay)));
        const q = Math.max(1, Math.min(BANDAS_LLAMA.length - 2, Math.round((1 - u) * 7)));
        c.fillStyle = COL[q]; c.globalAlpha = k * (1 - u) * 0.9;
        const gr = Math.max(1, Math.round((u < 0.3 ? 2 : 1) * Math.max(1, tam)));
        for (let s = 0; s < n; s++) { const px = Math.round(ox + ax + ((bx - ax) * s) / n), py = Math.round(oy + ay + ((by - ay) * s) / n); c.fillRect(px - (gr >> 1), py - (gr >> 1), gr, gr); }
      }
      c.restore();
    }
    // el fuego que sube del núcleo (la llama se acuesta hacia atrás cuando corre de costado)
    D.soplar(e.f, Math.max(-1.2, Math.min(1.2, -vx / 160)), 0.3);
    D.encender(e.f, k > 0.2 ? 1 : 0); D.paso(e.f, dt);
    pintarCalor(e.f, e.cp, { brillo: 1.25, umbral: 0.1, alfa: 1, pasadas: 1 });
    const fx = Math.round(ox + b.sx - FW / 2), fy = Math.round(oy + b.sy - FH + 4);
    if (!fl && tam >= 0.6) {
      const gr2 = Math.max(1, Math.round(big)), fx2 = Math.round(ox + b.sx - (FW * gr2) / 2), fy2 = Math.round(oy + b.sy - FH * gr2 + 4 * gr2);
      pegarPixel(e.cp.c, gr2 > 1 ? fx2 : fx, gr2 > 1 ? fy2 : fy, Tz * gr2, Math.min(1, k * 1.1), 'lighter');
    }
    // el núcleo: un disco de pixel que late (blanco, amarillo, naranja y el canto de sangre)
    const r = Math.max(1, Math.round((1.6 + 2.2 * tam) * (0.85 + 0.25 * lat) * Math.min(1, 0.5 + k)));
    const cx = Math.round(ox + b.sx), cy = Math.round(oy + b.sy);
    c.save(); c.globalAlpha = Math.min(1, k * 1.4);
    if (fl) { const rn = Math.max(1, Math.round(r * 0.55)); for (let yy = -rn; yy <= rn; yy++) for (let xx = -rn; xx <= rn; xx++) if (xx * xx + yy * yy <= rn * rn + 0.6) { c.fillStyle = xx * xx + yy * yy <= rn * rn * 0.35 ? TONO[7] ?? '#fff' : TONO[6]; c.fillRect(cx + xx, cy + yy, 1, 1); } }
    else for (let yy = -r - 1; yy <= r + 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
      const d = Math.hypot(xx, yy * 1.05);
      if (d > r + 1) continue;
      c.fillStyle = d > r + 0.3 ? 'rgb(96,8,6)' : d > r - 0.8 ? COL[5] : d > r * 0.45 ? COL[8] : COL[9];
      c.fillRect(cx + xx, cy + yy, 1, 1);
    }
    c.restore();
    // chispas: más cuanto más corre y cuanto más fuerte
    e.acum += dt * (14 + e.vel * 0.18) * k;
    while (e.acum > 1 && e.chispas.length < 140) {
      e.acum -= 1; const a = Math.random() * Math.PI * 2, s = 8 + Math.random() * 30;
      e.chispas.push({ x: b.sx + (Math.random() - 0.5) * 4, y: b.sy + (Math.random() - 0.5) * 4, vx: Math.cos(a) * s - vx * 0.15, vy: Math.sin(a) * s - vy * 0.15 - 8, t: 0, d: 0.4 + Math.random() * 0.9, g: 30, q: 0.85 + Math.random() * 0.15, s: Math.random() < 0.2 ? 2 : 1 });
    }
  } else { e.ult = null; e.rastro.length = 0; }
  for (let i = e.bolas.length - 1; i >= 0; i--) { const q = e.bolas[i]; q.t += dt; if (q.t < 0) continue; if (q.t >= largoFx(q.n)) { e.bolas.splice(i, 1); continue; } pintaFx(c, q.n, 'fuego', Math.floor(q.t * (hojaDe(q.n)?.fps ?? 24)), ox + q.sx, oy + q.sy, { esc: q.esc }); }
  e.flash = Math.max(0, e.flash - dt * 1.7);
  moverChispas(e.chispas, dt, t, 0);
  // (las chispas van en puntos del dibujo desde el origen: sin este corrimiento caían siempre fuera del cuadro y ninguna película las mostraba)
  c.save(); c.translate(ox, oy); dibujarChispas(e.chispas, 0, 0, Tz, 1, t); c.restore();
}
/** Chispas sueltas de un estallido (el pecho que se abre, el golpe contra la torre). */
export function estallido(e: EstadoBrasa, sx: number, sy: number, n: number, fuerza = 1) {
  if (fluida()) { e.flash = Math.max(e.flash, Math.min(1, 0.25 + n / 90)); ondaAire((sx / 16 + sy / 8) / 2, (sy / 8 - sx / 16) / 2, 1.6 + n / 16, { z: 14, amp: Math.min(1.7, 0.6 + n / 70) }); const [h, esc] = n >= 70 ? ['estallido_x', 1] : n >= 40 ? ['estallido_g1', 1] : n >= 26 ? ['estallido_m1', 1] : ['estallido_c2', 1]; e.bolas.push({ sx, sy, t: 0, n: h as string, esc: esc as number }); if (n >= 70) e.bolas.push({ sx: sx - 26, sy: sy - 18, t: -0.12, n: 'estallido_g2', esc: 1 }, { sx: sx + 30, sy: sy - 8, t: -0.2, n: 'estallido_g1', esc: 1 }); }
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = (20 + Math.random() * 90) * fuerza;
    e.chispas.push({ x: sx, y: sy, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7 - 20 * fuerza, t: 0, d: 0.5 + Math.random() * 1.2, g: 60, q: 1, s: Math.random() < 0.3 ? 2 : 1 });
  }
}
