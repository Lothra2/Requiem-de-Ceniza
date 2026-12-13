// Poderes de otro nivel (13 dic 2026, rama fase3b-poderes, plan de pulido del 3D, fase 3b).
// La auditoría en el juego (modo B, día y noche) dejó doce poderes con nota baja: la armadura de hueso (placas de 2 a 5 puntos),
// la armadura de escarcha (tres astillas), los tiros de la cazadora y del alquimista (sin estela: el proyectil nacía y caía sin
// dejar nada), la estocada, la ráfaga y la patada del monje, los dientes de la tumba y la espiral de huesos del nigromante.
// Todo de pixel a puntos enteros, en el orden del mundo, sin lecturas del lienzo y con topes de piezas (la mitad en táctil).
// Solo es dibujo: daño, alcance, tiempos y la partida no cambian. `__poderes3bViejo` vuelve a todo lo de antes.
//   - Armadura de hueso: una jaula de costillas con vértebras que gira alrededor del pecho (las de atrás detrás del cuerpo, las de
//     adelante a media fuerza para no taparlo), polvo de hueso en el piso y almas moradas que suben.
//   - Armadura de escarcha: seis cristales de hielo facetados que dan vueltas a distintas alturas, el aro de escarcha en el piso y
//     copos que se desprenden.
//   - Flecha certera, Virote perforante y Virote de lastre: el fogonazo al soltar, la estela del proyectil (con la materia de cada
//     uno), la estrella del impacto y lo que queda clavado o el polvo que sube.
//   - Estocada: la cuña de acero que atraviesa al blanco con su punta encendida.
//   - Ráfaga de golpes: cada puño deja su estrella, sus rayas de velocidad y su onda chica.
//   - Patada voladora: el arco de la pierna que queda en el aire y el polvo del despegue.
//   - Dientes de la tumba: el corro de dientes que sube del piso y se cierra sobre el blanco.
//   - Espiral de huesos: la vértebra que gira con su cola de alma.
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { Lote } from './templario';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number } }
const W = () => window as any;
export const poderes3b = () => { const w = W(); return !w.__poderes3bViejo && !w.__sinPoderesVivos && !w.__sinMateria; };
const KT = () => (E.tactil ? 0.5 : 1);
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const luz = () => 0.55 + 0.45 * nochePfx(); // (de día lo que se suma baja: nada lava la pantalla)
const L = new Lote();
const cab = () => (W().__modoAnim === 'b' ? 86 : 64);
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ paletas (ningún canal pasa de 232: nada cuenta como blanco)
const C = {
  hueso: ['#241c12', '#8a7c5e', '#cdbf9c', '#e8dcbc'], alma: ['#12081e', '#4a2a86', '#8a52d4', '#c8a4ee'],
  hielo: ['#10223e', '#3a7ab8', '#7cc4ee', '#d4ecfa'], oro: ['#3a2406', '#b87a14', '#e8a830', '#ffe29a'],
  acero: ['#161a22', '#5a6270', '#9aa2b2', '#c8d0e0'], tierra: ['#2a1a10', '#6a4a30', '#a07a50', '#d0b088'],
  fuego: ['#3a0e04', '#c8480e', '#ff9a2c', '#ffe08a'], puno: ['#4a1004', '#d8501a', '#ffa040', '#ffe6a8'],
};
type Pal = string[];

// ------------------------------------------------------------------ efectos sueltos
interface F { k: string; x: number; y: number; z: number; t: number; d: number; ux: number; uy: number; s: number; sem: number; p: Pal; x2?: number; y2?: number; n?: number }
const fxs: F[] = [];
const TOPE = () => (E.tactil ? 36 : 80);
const TOPE_K: Record<string, number> = { puno: 5, estrella: 14, onda: 10, clavada: 8, dientes: 6 };
function fx(f: Partial<F> & { k: string; x: number; y: number; d: number; p: Pal }) { if (fxs.length >= TOPE()) fxs.shift(); const tk = TOPE_K[f.k]; if (tk && fxs.reduce((n, q) => n + (q.k === f.k ? 1 : 0), 0) >= (E.tactil ? Math.ceil(tk / 2) : tk)) return; fxs.push({ z: 20, t: 0, ux: 1, uy: 0, s: 1, sem: Math.floor(R() * 1e6), ...f } as F); }

// ------------------------------------------------------------------ lo que se sigue cuadro a cuadro
const hist = new WeakMap<object, number[][]>(); // (las últimas posiciones de cada proyectil: x, y, z)
const nuevos = new WeakSet<object>();
const histHeroe: number[][] = []; let saltoAnt = '';
const ESTELA: Record<string, { p: Pal; ancho: number; largo: number }> = {
  flecha_certera: { p: C.oro, ancho: 2, largo: 12 }, virote_perforante: { p: C.acero, ancho: 2, largo: 12 }, virote_lastre: { p: C.tierra, ancho: 3, largo: 8 },
  espiral_huesos: { p: C.alma, ancho: 3, largo: 12 },
};
let jRef: Juego | null = null;

/** Una vez por cuadro, antes de que los módulos de cada clase consuman los golpes (mira `golpesPoder` sin vaciarlo). */
export function seguir3b(j: Juego, dt: number, gp: any[] | undefined) {
  jRef = j;
  if (!poderes3b()) { fxs.length = 0; return; }
  for (let i = fxs.length - 1; i >= 0; i--) { fxs[i].t += dt; if (fxs[i].t >= fxs[i].d) fxs.splice(i, 1); }
  const h = j.heroe as any;
  // los proyectiles con estela: el fogonazo al nacer y la historia de posiciones
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id as string | undefined; if (!id || !ESTELA[id] || !p.deHeroe) continue;
    let v = hist.get(p); if (!v) { v = []; hist.set(p, v); if (!nuevos.has(p)) { nuevos.add(p); const ex = Math.hypot(p.vx, p.vy) || 1; fx({ k: 'suelta', x: p.x, y: p.y, z: p.z ?? 20, d: 0.16, ux: p.vx / ex, uy: p.vy / ex, p: ESTELA[id].p, s: id === 'virote_lastre' ? 1.3 : 1 }); } }
    v.push([p.x, p.y, p.z ?? 20]); if (v.length > ESTELA[id].largo) v.shift(); }
  // la patada voladora: la pierna deja su arco mientras dura el salto
  const sid = h.salto?.hab?.id ?? ''; if (sid === 'patada_voladora') { histHeroe.push([h.x, h.y]); if (histHeroe.length > 9) histHeroe.shift(); if (saltoAnt !== sid) fx({ k: 'despegue', x: h.x, y: h.y, d: 0.5, p: C.puno }); } else histHeroe.length = 0; saltoAnt = sid;
  // los golpes de los poderes (solo se miran: la materia de cada clase los consume después)
  if (gp?.length) for (const ev of gp) golpe(j, ev);
}

function golpe(j: Juego, ev: any) {
  const hab = ev.hab as string, x = ev.x, y = ev.y, z = Math.min(48, (ev.alto ?? 30) * (W().__modoAnim === 'b' ? 1.25 : 1)), ux = ev.ux ?? 1, uy = ev.uy ?? 0, fuerte = ev.crit || ev.mata;
  switch (hab) {
    case 'flecha_certera': fx({ k: 'estrella', x, y, z, d: 0.2, p: C.oro, s: fuerte ? 1.3 : 1, ux, uy }); fx({ k: 'clavada', x, y, z: z * 0.7, d: 1.3, p: C.oro, ux, uy }); break;
    case 'virote_perforante': fx({ k: 'estrella', x, y, z, d: 0.2, p: C.acero, s: fuerte ? 1.3 : 1, ux, uy }); fx({ k: 'clavada', x: x + ux * 0.5, y: y + uy * 0.5, z: z * 0.7, d: 1.1, p: C.acero, ux, uy, s: 1.2 }); fx({ k: 'salida', x: x + ux * 0.9, y: y + uy * 0.9, z, d: 0.3, p: C.acero, ux, uy }); break;
    case 'virote_lastre': fx({ k: 'onda', x, y, d: 0.4, p: C.tierra, s: 1.5 }); fx({ k: 'estrella', x, y, z, d: 0.22, p: C.tierra, s: 1.4, ux, uy }); fx({ k: 'trozos', x, y, z: 10, d: 0.6, p: C.tierra }); break;
    case 'estocada': fx({ k: 'lanza', x: j.heroe.x, y: j.heroe.y, x2: x + ux * 2.4, y2: y + uy * 2.4, z: 34, d: 0.24, p: C.acero, ux, uy }); fx({ k: 'estrella', x, y, z, d: 0.18, p: C.acero, s: 1.2, ux, uy }); break;
    case 'rafaga_golpes': for (let i = 0, n = Math.round((fuerte ? 3 : 2) * KT() + 0.5); i < n; i++) fx({ k: 'puno', x: x + rnd(-0.25, 0.25), y: y + rnd(-0.25, 0.25), z: z * rnd(0.5, 1.1), d: 0.2 + i * 0.03, p: C.puno, ux, uy, t: -i * 0.05 }); fx({ k: 'onda', x, y, d: 0.3, p: C.puno, s: 0.7 }); break;
    case 'patada_voladora': fx({ k: 'estrella', x, y, z, d: 0.22, p: C.puno, s: 1.4, ux, uy }); fx({ k: 'onda', x, y, d: 0.4, p: C.puno, s: 1.2 }); break;
    case 'dientes_tumba': fx({ k: 'dientes', x, y, z: 0, d: 0.8, p: C.hueso, s: ev.hueso ? 1 : 1.1 }); break;
    case 'espiral_huesos': fx({ k: 'estrella', x, y, z, d: 0.2, p: C.alma, s: 1, ux, uy }); break;
  }
}

// ------------------------------------------------------------------ dibujo de cada pieza
function lin(x0: number, y0: number, x1: number, y1: number, c: string, a = 1, w = 1) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) L.r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w, c, a);
}
function estrella(px: number, py: number, p: Pal, r: number, a: number) {
  for (let d = 1; d <= r; d++) { const c = d <= 2 ? p[3] : d < r - 1 ? p[2] : p[1]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) L.r(px + dx * d, py + dy * d, 1, 1, c, a); if (d <= r * 0.55) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) L.r(px + dx * d, py + dy * d, 1, 1, p[2], a * 0.9); }
  L.r(px, py, 1, 1, p[3], a); L.r(px - 1, py - 1, 3, 3, p[1], a * 0.45);
}
const RX = 22.6, RY = 11.3;
function ondaIso(px: number, py: number, r: number, p: Pal, a: number) {
  const n = Math.max(18, Math.round(r * 0.9));
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, x = px + Math.cos(an) * r, y = py + Math.sin(an) * r * 0.5; L.r(x, y + 1, 2, 1, p[0], a * 0.6); L.r(x, y, 1, 1, Math.sin(an) > 0 ? p[3] : p[2], a); }
}

function dibFx(ctx: CanvasRenderingContext2D, f: F, aP: AP) {
  if (f.t < 0) return; const u = f.t / f.d, [px0, py0] = aP(f.x, f.y), px = Math.round(px0), py = Math.round(py0), a = Math.min(1, (1 - u) * 1.4), p = f.p;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  switch (f.k) {
    case 'estrella': estrella(px, py - Math.round(f.z), p, Math.round((5 + 5 * Math.min(1, u * 3)) * f.s), a); L.pinta(ctx); break;
    case 'suelta': { const e = 1 - u, bx = px, by = py - Math.round(f.z), sx = Math.round(f.ux * 3), sy = Math.round(f.uy * 1.5); // (el fogonazo al soltar: cuña corta hacia adelante y cuatro chispas)
      for (let q = 0; q < 6; q++) { const w = Math.max(1, 3 - (q >> 1)); L.r(bx + sx * q - (w >> 1), by + sy * q - (w >> 1), w, w, q < 2 ? p[3] : q < 4 ? p[2] : p[1], e * 0.9 * luz()); }
      for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + f.sem; L.r(bx + Math.cos(an) * (3 + u * 9), by + Math.sin(an) * (2 + u * 6), 1, 1, p[2], e); }
      L.pinta(ctx); break; }
    case 'clavada': { const ang = Math.atan2(f.uy * 0.5, f.ux - f.uy * 0, ), cx = px, cy = py - Math.round(f.z), e = u < 0.7 ? 1 : (1 - u) / 0.3, l = Math.round(9 * f.s), dx = Math.cos(ang), dy = Math.sin(ang);
      lin(cx - dx * l, cy - dy * l + 1, cx + dx * 3, cy + dy * 3 + 1, p[0], e * 0.8, 3); lin(cx - dx * l, cy - dy * l, cx + dx * 3, cy + dy * 3, p[2], e, 1); lin(cx - dx * 2, cy - dy * 2 - 1, cx + dx * 3, cy + dy * 3 - 1, p[3], e * 0.9, 1);
      L.r(cx - dx * l - 1, cy - dy * l - 1, 3, 3, p[1], e); L.r(cx - dx * (l - 1) + 1, cy - dy * (l - 1) - 2, 2, 1, C.hueso[3], e * 0.8); L.pinta(ctx); break; }
    case 'salida': { for (let i = 0; i < 7; i++) { const an = hsh(f.sem, i) * 1.2 - 0.6, v = (1 + hsh(i, f.sem) * 3) * u * 9, x = px + (f.ux * Math.cos(an) - f.uy * Math.sin(an)) * v * 1.4, y = py - Math.round(f.z) + (f.uy * Math.cos(an) + f.ux * Math.sin(an)) * v * 0.7 + u * u * 8; L.r(x, y, 1, 1, i % 2 ? p[3] : p[2], a); } L.pinta(ctx); break; }
    case 'onda': ondaIso(px, py, (6 + 30 * u) * f.s, p, a * 0.9 * luz()); L.pinta(ctx); break;
    case 'trozos': for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + f.sem, v = 14 * u + 2, x = px + Math.cos(an) * v, y = py - 8 - Math.sin(u * 3.1416) * (10 + hsh(i, 3) * 8) + Math.sin(an) * v * 0.45 + u * 10; L.r(x, y + 1, 3, 2, p[0], a); L.r(x, y, 2, 2, i % 2 ? p[2] : p[1], a); L.r(x, y, 1, 1, p[3], a); } L.pinta(ctx); break;
    case 'lanza': { const [qx, qy] = aP(f.x2!, f.y2!), x0 = px, y0 = py - 34, x1 = Math.round(qx), y1 = Math.round(qy) - 34, e = Math.min(1, f.t / 0.05), cola = Math.max(0, (u - 0.25) / 0.75), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
      const ini = 16 + l * cola * 0.85, fin = l * e; if (fin > ini) for (let q = Math.round(ini); q < fin; q++) { const w = Math.max(0, 1 - (q - ini) / Math.max(1, fin - ini)) * 3.4 * (1 - u * 0.5), cx = x0 + ux * q, cy = y0 + uy * q;
        for (let o = -Math.round(w); o <= Math.round(w); o++) L.r(cx + nx * o, cy + ny * o, 1, 1, Math.abs(o) > w - 1 ? p[1] : p[2], a * 0.85); L.r(cx, cy, 1, 1, p[3], a); }
      if (fin > ini) { const tx = x0 + ux * fin, ty = y0 + uy * fin; estrella(Math.round(tx), Math.round(ty), p, 4, a * luz()); }
      L.pinta(ctx); break; }
    case 'puno': { if (f.t < 0) break; const cy = py - Math.round(f.z); for (let q = 1; q <= 4; q++) { const x = px - f.ux * q * 3 * (1 - u * 0.4), y = cy - f.uy * q * 1.5; L.r(x, y, 3 - (q >> 1), 1, q < 3 ? f.p[2] : f.p[1], a * (1 - q * 0.18)); L.r(x, y + 2, 2, 1, f.p[1], a * (1 - q * 0.2) * 0.8); }
      estrella(px, cy, f.p, 4 + Math.round(2 * Math.min(1, u * 4)), a * luz()); L.r(px - 2, cy - 2, 5, 5, f.p[0], a * 0.3); L.pinta(ctx); break; }
    case 'despegue': ondaIso(px, py, 8 + 22 * u, p, a * 0.7); for (let i = 0; i < 7; i++) { const an = (i / 7) * 6.2832 + f.sem, v = 6 + u * 24; L.r(px + Math.cos(an) * v, py - u * 10 * (1 + (i % 3)) + Math.sin(an) * v * 0.4, 2, 2, C.tierra[2], a * 0.7); } L.pinta(ctx); break;
    case 'dientes': { const N = Math.round(7 * (KT() < 1 ? 0.8 : 1)), cierra = Math.min(1, u / 0.35), baja = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1, rr = (0.62 - 0.22 * cierra) * f.s;
      for (let i = 0; i < N; i++) { const an = (i / N) * 6.2832 + f.sem * 0.001, bx = px + Math.cos(an) * rr * RX, by = py + Math.sin(an) * rr * RY, alto = Math.round((10 + hsh(i, f.sem % 97) * 8) * Math.min(1, u * 5) * baja), lean = -Math.cos(an) * cierra * 0.45;
        for (let q = 0; q < alto; q++) { const w = Math.max(1, Math.round(4 * (1 - q / alto))), x = bx + lean * q - (w >> 1), y = by - q;
          L.r(x - 1, y, w + 2, 1, p[0], 0.85); L.r(x, y, w, 1, q > alto - 3 ? p[3] : q > alto * 0.5 ? p[2] : p[1], 1); if (w > 2) L.r(x + 1, y, 1, 1, p[3], 0.7); }
        L.r(bx - 3, by, 7, 2, p[0], 0.55 * baja); } // (la tierra levantada en la base de cada diente)
      L.pinta(ctx); break; }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ las armaduras que se llevan puestas
function hueso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, lado: number) {
  const h = j.heroe, t = j.t, [hx0, hy0] = aP(h.x, h.y), hx = Math.round(hx0), hy = Math.round(hy0), N = E.tactil ? 6 : 8, al = cab() * 0.62, kd = luz();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < N; i++) { const an = t * 1.05 + (i / N) * 6.2832, s = Math.sin(an), c = Math.cos(an); if ((s > 0 ? 1 : -1) !== lado) continue;
    // la costilla flotante: un arco de hueso de 17 puntos que abraza al héroe (abre hacia él), con juntas y canto oscuro; dos alturas
    const cx = hx + Math.round(c * 25), cy = hy - Math.round(al * (i % 2 ? 0.95 : 0.7)) + Math.round(s * 11 + Math.sin(t * 2 + i) * 1.5), a = lado > 0 ? 0.82 : 1, lado2 = c >= 0 ? 1 : -1, ab = Math.abs(s) < 0.35 ? 0.6 : 1; // (de canto se ve más fina)
    for (let q = -9; q <= 9; q++) { const bx = cx + Math.round(lado2 * (3.5 - (q * q) / 20) * ab), y = cy + q, junta = (q + 9) % 6 === 5, fin = Math.abs(q) > 6;
      if (junta) continue; const w = fin ? 2 : 3;
      L.r(bx - 1, y, w + 2, 1, C.hueso[0], a * 0.9); L.r(bx, y, w, 1, q < 0 && !fin ? C.hueso[3] : C.hueso[2], a); }
    L.r(cx - 1, cy + 10, 4, 1, C.hueso[3], a); // (la punta del hueso)
    if ((i + Math.floor(t * 3)) % 5 === 0) L.r(cx + lado2 * 3, cy - 12 - Math.round((t * 12) % 6), 1, 1, C.alma[3], a * kd); } // (el alma que se le escapa)
  L.pinta(ctx);
  if (lado < 0) { // el polvo de hueso en el piso, a trazos que corren
    for (let i = 0; i < 26; i++) { const an = -t * 0.5 + (i / 26) * 6.2832, x = hx + Math.cos(an) * 20, y = hy + 1 + Math.sin(an) * 10; if (i % 2) L.r(x, y, 1, 1, C.hueso[2], 0.6); else L.r(x, y, 2, 1, C.hueso[1], 0.5); }
    L.pinta(ctx);
    // tres almas moradas que suben dentro de la jaula
    for (let k = 0; k < 3; k++) { const v = (t * 0.55 + k / 3) % 1, x = hx + Math.round(Math.sin(t * 1.6 + k * 2.1) * 7), y = hy - Math.round(6 + v * al * 1.1); L.r(x - 1, y - 1, 3, 3, C.alma[1], (1 - v) * 0.5 * kd); L.r(x, y, 1, 1, C.alma[3], (1 - v) * kd); }
    L.pinta(ctx, true); }
  ctx.restore();
}
function escarcha(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, lado: number) {
  const h = j.heroe, t = j.t, [hx0, hy0] = aP(h.x, h.y), hx = Math.round(hx0), hy = Math.round(hy0), N = E.tactil ? 4 : 6, al = cab(), kd = luz();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < N; i++) { const an = -t * 1.25 + (i / N) * 6.2832, s = Math.sin(an), c = Math.cos(an); if ((s > 0 ? 1 : -1) !== lado) continue;
    const cx = hx + Math.round(c * 24), cy = hy - Math.round(al * (0.28 + 0.42 * ((i * 0.37) % 1))) + Math.round(s * 10 + Math.sin(t * 2.2 + i) * 2), a = lado > 0 ? 0.85 : 1, hh = 9 + (i % 3) * 2, ww = 4 + (i % 2);
    // el cristal: un prisma de hielo con punta arriba y abajo, tres caras (la luz de arriba a la izquierda) y el canto oscuro
    for (let q = -hh; q <= hh; q++) { const w = Math.max(1, Math.round(ww * (1 - Math.abs(q) / (hh + 1)) * 1.5)), y = cy + q, x = cx - (w >> 1);
      L.r(x - 1, y, w + 2, 1, C.hielo[0], a * 0.9); L.r(x, y, w, 1, C.hielo[1], a); if (w >= 2) L.r(x, y, Math.max(1, w >> 1), 1, C.hielo[2], a); if (q < 0 && w >= 2) L.r(x, y, 1, 1, C.hielo[3], a); }
    L.r(cx, cy - hh, 1, 1, C.hielo[3], a); if (Math.sin(t * 5 + i * 2.3) > 0.9) L.r(cx - 3, cy - 2, 1, 5, C.hielo[3], a * 0.8), L.r(cx - 4, cy, 3, 1, C.hielo[3], a * 0.8); // (el destello)
    if ((i + Math.floor(t * 4)) % 3 === 0) L.r(cx + Math.round(rnd(-3, 3)), cy + hh + 2 + Math.round((t * 14) % 8), 1, 1, C.hielo[3], 0.7 * kd); } // (copos que se desprenden)
  L.pinta(ctx);
  if (lado < 0) { // el aro de escarcha en el piso: trama de copos y cristalitos
    for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.2832 + t * 0.2, x = hx + Math.cos(an) * 25, y = hy + 1 + Math.sin(an) * 12.5, g = hsh(i, 5); if (g > 0.35) L.r(x, y, 1 + (g > 0.8 ? 1 : 0), 1, g > 0.7 ? C.hielo[3] : C.hielo[2], 0.55); L.r(x, y + 1, 1, 1, C.hielo[0], 0.4); }
    L.pinta(ctx); }
  ctx.restore();
}
function estela(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, p: any, id: string) {
  const v = hist.get(p); if (!v || v.length < 2) return; const e = ESTELA[id], kd = luz();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < v.length - 1; i++) { const k = (i + 1) / v.length, [ax, ay] = aP(v[i][0], v[i][1]), [bx, by] = aP(v[i + 1][0], v[i + 1][1]), za = v[i][2], zb = v[i + 1][2], w = Math.max(1, Math.round(e.ancho * k));
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2));
    for (let s = 0; s < n; s++) { const f = s / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f - (za + (zb - za) * f);
      L.r(x - (w >> 1), y + 1, w, 1, e.p[0], k * 0.7); L.r(x - (w >> 1), y, w, w >= 3 ? 2 : 1, k > 0.75 ? e.p[3] : k > 0.45 ? e.p[2] : e.p[1], k * 0.95); } }
  L.pinta(ctx); L.pinta(ctx, true);
  if (id === 'espiral_huesos') { // la vértebra que gira en la cabeza, con sus apófisis
    const [hx, hy] = aP(p.x, p.y), z = p.z ?? 20, ph = j.t * 14, x = Math.round(hx), y = Math.round(hy - z), c = Math.cos(ph), s = Math.sin(ph);
    L.r(x - 3, y - 2, 7, 5, C.hueso[0], 0.9); L.r(x - 2, y - 1, 5, 3, C.hueso[2], 1); L.r(x - 1, y - 1, 3, 1, C.hueso[3], 1); L.r(x, y, 1, 1, C.alma[1], 1);
    L.r(x + Math.round(c * 5) - 1, y + Math.round(s * 2.5) - 1, 3, 2, C.hueso[2], 1); L.r(x - Math.round(c * 5) - 1, y - Math.round(s * 2.5) - 1, 3, 2, C.hueso[1], 1);
    if (R() < 0.5) L.r(x + Math.round(rnd(-4, 4)), y + Math.round(rnd(2, 6)), 1, 1, C.alma[3], 0.9 * kd); L.pinta(ctx); }
  else { const [hx, hy] = aP(p.x, p.y), z = p.z ?? 20, x = Math.round(hx), y = Math.round(hy - z); L.r(x - 1, y - 1, 3, 3, e.p[1], 0.4 * kd); L.pinta(ctx, true); L.r(x, y, 1, 1, e.p[3], 0.95); L.pinta(ctx); } // (el brillo sumado es solo el color: la punta va tapando, así no lava a blanco)
  ctx.restore();
}
function arcoPatada(ctx: CanvasRenderingContext2D, j: Juego, aP: AP) {
  if (histHeroe.length < 3) return; const kd = luz(), n = histHeroe.length;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < n - 1; i++) { const k = (i + 1) / n, [ax, ay] = aP(histHeroe[i][0], histHeroe[i][1]), [bx, by] = aP(histHeroe[i + 1][0], histHeroe[i + 1][1]);
    for (let q = 0; q < 3; q += 2) { const a = (k * 0.85) * (q === 0 ? 1 : 0.6), c = q === 0 ? C.puno[3] : C.puno[1], alto = 24 + q * 6 - (1 - k) * 8;
      lin(ax, ay - alto, bx, by - alto, c, a * (q === 0 ? kd : 1), Math.max(2, Math.round(k * 3))); } }
  L.pinta(ctx); ctx.restore();
}

// ------------------------------------------------------------------ los ítems del orden del mundo
export function items3b(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!poderes3b()) return [];
  const out: Item[] = [], h = j.heroe as any;
  for (const f of fxs) { if (f.t < 0) continue; const plano = f.k === 'onda' || f.k === 'despegue' || f.k === 'dientes' && false, pr = f.x + f.y;
    out.push({ ax: f.x, ay: f.y, prof: plano ? -1e6 + pr + 0.52 : pr + (f.k === 'dientes' ? 0.45 : 0.12), draw: () => dibFx(ctx, f, aP) }); }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id as string | undefined; if (!id || !ESTELA[id] || !p.deHeroe || !hist.has(p)) continue; out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => estela(ctx, j, aP, p, id) }); }
  if (h.escudoHueso > 0 && !h.muerto) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 0.85, lado }, prof: h.x + h.y + lado * 0.04, draw: () => hueso(ctx, j, aP, lado) });
  if (h.buffs?.armadura_escarcha && !h.muerto) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1, lado }, prof: h.x + h.y + lado * 0.04, draw: () => escarcha(ctx, j, aP, lado) });
  if (histHeroe.length > 2) out.push({ ax: h.x, ay: h.y, prof: h.x + h.y - 0.02, draw: () => arcoPatada(ctx, j, aP) });
  return out;
}
export const __p3b = { fxs };
(window as any).__poderes3b = { fxs };
void jRef;
