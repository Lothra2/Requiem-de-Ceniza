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
import { cajasDe, type Caja } from './bajo_lo_alto';
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { Lote } from './templario';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('poderes3b'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)
const W = () => window as any;
export const poderes3b = () => { const w = W(); return !w.__poderes3bViejo && !w.__sinPoderesVivos && !w.__sinMateria; };
// (13 dic, segunda vuelta) los que en la revisión a ciegas no quedaron claramente mejor que el antes vuelven a lo de antes:
// la ráfaga de golpes, el virote de lastre y la espiral de huesos (sus piezas de v2 quedan detrás de `__apagados3bNo` para mirarlas)
const APAGADOS = new Set<string>(['rafaga_golpes', 'espiral_huesos', 'flecha_certera', 'sol_negro', 'muro_fuego', 'armadura_hueso', 'virote_lastre']); // (revisión ciega de la tercera vuelta: pasaron solo la armadura de escarcha, la estocada y el virote perforante; los otros cuatro mejoraron pero no llegaron a 4) // (tercera vuelta: la ráfaga, la espiral y la flecha, con su intento nuevo, no quedaron claramente mejor: vuelven a lo de antes)
export const vivo3b = (id: string) => poderes3b() && (!APAGADOS.has(id) || !!W().__apagados3bNo);
// (tercera vuelta) lo genérico que tapaba estos poderes: el efecto horneado, su estallido de energia.ts (aro y fogonazo) y su luz
// (los lavados rosa y morado, la neblina a los pies). Lo miran poderes_vivos.ts, energia.ts y luces.ts.
const FUERA = new Set(['sol_negro', 'muro_fuego', 'armadura_hueso', 'armadura_escarcha', 'estocada', 'flecha_certera', 'virote_perforante', 'virote_lastre', 'rafaga_golpes', 'espiral_huesos']);
export const fuera3b = (hab: string | undefined) => !!hab && ((FUERA.has(hab) && vivo3b(hab)) || !!(globalThis as any).__vivo7?.(hab)); // (18 dic: los siete de render/poderes7.ts tampoco llevan lo genérico)
(globalThis as any).__fuera3b = fuera3b;
/** Lo que nace cuando un área cae (el Sol negro al pegar, el Cerco) sale sin `hab`: se le pone el de su área para que lo de arriba lo vea. */
export function etiquetar3b(j: Juego) {
  if (!poderes3b()) return; const as = (j.areas as any[]).filter((a) => fuera3b(a.hab)); if (!as.length) return;
  for (const e of j.efectos as any[]) if (!e.hab && e.t < 0.2) for (const a of as) if (Math.hypot(e.x - a.x, e.y - a.y) < (a.radio ?? 2) + 0.5) { e.hab = a.hab; break; } }
(globalThis as any).__etiquetar3b = etiquetar3b;
const KT = () => (E.tactil ? 0.5 : 1);
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const luz = () => 0.55 + 0.45 * nochePfx(); // (de día lo que se suma baja: nada lava la pantalla)
let L!: Lote; // (se crea al primer uso: este módulo lo importan otros que están en un círculo con templario.ts)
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
interface F { k: string; x: number; y: number; z: number; t: number; d: number; ux: number; uy: number; s: number; sem: number; p: Pal; x2?: number; y2?: number; n?: number; ruta?: number[][] }
const fxs: F[] = [];
const TOPE = () => (E.tactil ? 36 : 80);
const TOPE_K: Record<string, number> = { puno: 5, estrella: 14, onda: 10, clavada: 8, dientes: 6, choque: 6, sangreSale: 8, helice: 6, chispas: 8, puno3: 10, vortice: 4, clavo: 6, rastro: 6 };
let nRaf = 0, golpeoAnt = false;
const cercano = (j: Juego, x: number, y: number) => { let b: any = null, d = 0.6; for (const m of j.monstruos as any[]) { if (m.muerto) continue; const e = Math.hypot(m.x - x, m.y - y); if (e < d) { d = e; b = m; } } return b; };
function fx(f: Partial<F> & { k: string; x: number; y: number; d: number; p: Pal }) { if (fxs.length >= TOPE()) fxs.shift(); const tk = TOPE_K[f.k]; if (tk && fxs.reduce((n, q) => n + (q.k === f.k ? 1 : 0), 0) >= (E.tactil ? Math.ceil(tk / 2) : tk)) return; fxs.push({ z: 20, t: 0, ux: 1, uy: 0, s: 1, sem: Math.floor(R() * 1e6), ...f } as F); }

// ------------------------------------------------------------------ lo que se sigue cuadro a cuadro
const hist = new WeakMap<object, number[][]>(); // (las últimas posiciones de cada proyectil: x, y, z)
const nuevos = new WeakSet<object>();
const histHeroe: number[][] = []; let saltoAnt = '';
const ESTELA: Record<string, { p: Pal; ancho: number; largo: number }> = {
  flecha_certera: { p: C.oro, ancho: 2, largo: 30 }, virote_perforante: { p: C.acero, ancho: 2, largo: 12 }, virote_lastre: { p: C.tierra, ancho: 3, largo: 8 },
  espiral_huesos: { p: C.alma, ancho: 3, largo: 40 },
};
let jRef: Juego | null = null;
const vivasEsp = new Set<object>(), vivasFl = new Set<object>();
const zEsp = () => (W().__modoAnim === 'b' ? 40 : 32);

/** Una vez por cuadro, antes de que los módulos de cada clase consuman los golpes (mira `golpesPoder` sin vaciarlo). */
export function seguir3b(j: Juego, dt: number, gp: any[] | undefined) {
  L ??= new Lote();
  etiquetar3b(j);
  jRef = j;
  if (!poderes3b()) { fxs.length = 0; return; }
  for (let i = fxs.length - 1; i >= 0; i--) { fxs[i].t += dt; if (fxs[i].t >= fxs[i].d) fxs.splice(i, 1); }
  const h = j.heroe as any;
  // los proyectiles con estela: el fogonazo al nacer y la historia de posiciones
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id as string | undefined; if (!id || !ESTELA[id] || !p.deHeroe || !vivo3b(id)) continue;
    let v = hist.get(p); if (!v) { v = []; hist.set(p, v); if (!nuevos.has(p)) { nuevos.add(p); const ex = Math.hypot(p.vx, p.vy) || 1; fx({ k: 'suelta', x: p.x, y: p.y, z: p.z ?? 20, d: 0.16, ux: p.vx / ex, uy: p.vy / ex, p: ESTELA[id].p, s: id === 'virote_lastre' ? 1.3 : 1 }); } }
    if (id === 'espiral_huesos') { if (!v.length) v.push([h.x, h.y, zEsp()]); vivasEsp.add(p); }
    if (id === 'flecha_certera') vivasFl.add(p);
    v.push([p.x, p.y, id === 'espiral_huesos' ? zEsp() : p.z ?? 20]); if (v.length > ESTELA[id].largo) v.shift(); }
  // (tercera vuelta) la flecha que llegó deja su estela dorada unos cuadros
  if (vivasFl.size) for (const p of [...vivasFl]) if (!(j.proyectiles as any[]).includes(p)) { vivasFl.delete(p); const v = hist.get(p); if (v && v.length > 1) fx({ k: 'rastro', x: v[v.length - 1][0], y: v[v.length - 1][1], d: 0.42, p: C.oro, ruta: [[h.x, h.y, v[0][2]], ...v] }); }
  // (v2) la vértebra que llegó deja su hélice entera del héroe al blanco: las esquirlas siguen girando y se deshacen desde atrás
  if (vivasEsp.size) for (const p of [...vivasEsp]) if (!(j.proyectiles as any[]).includes(p)) { vivasEsp.delete(p); const v = hist.get(p); if (v && v.length > 1) fx({ k: 'helice', x: v[v.length - 1][0], y: v[v.length - 1][1], d: 0.42, p: C.hueso, ruta: v.slice(), n: 1 }); }
  // la patada voladora: la pierna deja su arco mientras dura el salto
  const sid = h.salto?.hab?.id ?? ''; if (sid === 'patada_voladora') { histHeroe.push([h.x, h.y]); if (histHeroe.length > 9) histHeroe.shift(); if (saltoAnt !== sid) fx({ k: 'despegue', x: h.x, y: h.y, d: 0.5, p: C.puno }); } else histHeroe.length = 0; saltoAnt = sid;
  // (v2) la estocada sale con el golpe del héroe (pegue o falle): la línea hacia el blanco
  const golpea = !!h.golpeo && h.acc === 'atacar'; if (golpea && !golpeoAnt && h.habActual === 'estocada') { const m = h.tobj ?? h.objetivo, tx = m && !m.muerto ? m.x : h.tx ?? h.x + 1, ty = m && !m.muerto ? m.y : h.ty ?? h.y, l = Math.hypot(tx - h.x, ty - h.y) || 1, ux = (tx - h.x) / l, uy = (ty - h.y) / l;
    const z = Math.min(48, Math.min(60, 18 + (m?.radio ?? 0.4) * 40) * (W().__modoAnim === 'b' ? 1.25 : 1)); fx({ k: 'estoque', x: h.x, y: h.y, x2: tx + ux * 2.2, y2: ty + uy * 2.2, z, d: 0.28, p: C.acero, ux, uy }); }
  golpeoAnt = golpea;
  // los golpes de los poderes (solo se miran: la materia de cada clase los consume después)
  if (gp?.length) for (const ev of gp) golpe(j, ev);
}

function golpe(j: Juego, ev: any) {
  if (!vivo3b(ev.hab)) return;
  const hab = ev.hab as string, x = ev.x, y = ev.y, z = Math.min(48, (ev.alto ?? 30) * (W().__modoAnim === 'b' ? 1.25 : 1)), ux = ev.ux ?? 1, uy = ev.uy ?? 0, fuerte = ev.crit || ev.mata;
  switch (hab) {
    case 'flecha_certera': fx({ k: 'clavo', x, y, z, d: 0.3, p: C.oro, ux, uy, s: fuerte ? 1.25 : 1 }); break; // (tercera vuelta: el estallido corto al clavarse; la estela que queda va al morir el proyectil)
    case 'virote_perforante': { const m = cercano(j, x, y); if (m) m.secoT = j.t + 0.3; } fx({ k: 'sangreSale', x: x + ux * 0.35, y: y + uy * 0.35, z, d: 0.7, p: C.acero, ux, uy, s: fuerte ? 1.3 : 1 }); break; // (v2: la salida de cada cuerpo en sangre; la estela recta es la `raya` de alquimista.ts)
    case 'virote_lastre': { const m = cercano(j, x, y); if (m) m.secoT = j.t + 0.35; fx({ k: 'trozos', x, y, z: 4, d: 0.55, p: C.tierra }); break; } // (sin el peine de rayos de alquimista.ts ni el blanco del cuerpo)
    case 'estocada': fx({ k: 'chispas', x: x + ux * 0.4, y: y + uy * 0.4, z, d: 0.24, p: C.acero, ux, uy, s: 1 }); for (const mc of j.manchas as any[]) if (!mc.e3 && mc.t < 0.05 && Math.hypot(mc.x - x, mc.y - y) < 2.2) { mc.e3 = 1; mc.color = '#4a0c08'; mc.r *= 0.55; } break; // (el charco casi negro a los pies: chico y de sangre)
    case 'rafaga_golpes': { const n = E.tactil ? 3 : 4; for (let i = 0; i < n; i++) fx({ k: 'puno3', x, y, z: z * (0.8 + 0.08 * i), d: 0.16, t: -i * 0.045, p: C.puno, ux, uy, s: (nRaf++ % 2 ? 1 : -1) * (0.25 + 0.12 * i) }); break; } // (tercera vuelta: varios puños rápidos, cada uno de otro lado)
    case 'patada_voladora': fx({ k: 'estrella', x, y, z, d: 0.22, p: C.puno, s: 1.4, ux, uy }); fx({ k: 'onda', x, y, d: 0.4, p: C.puno, s: 1.2 }); break;
    case 'dientes_tumba': fx({ k: 'dientes', x, y, z: 0, d: 0.8, p: C.hueso, s: ev.hueso ? 1 : 1.1 }); break;
    case 'espiral_huesos': { if (!fxs.some((q) => q.k === 'vortice' && q.t < 0.5 && Math.hypot(q.x - x, q.y - y) < 0.5)) fx({ k: 'vortice', x, y, z, d: 0.95, p: C.hueso, ux, uy }); break; } // (tercera vuelta: los huesos suben en hélice alrededor del blanco)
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
/** El rumbo en pantalla de un rumbo del mundo (isométrico). */
function dirPant(ux: number, uy: number): [number, number] { const sx = ux - uy, sy = (ux + uy) / 2, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l]; }
/** (v2) La hélice de la espiral de huesos: dos hebras de esquirlas que giran alrededor del camino, con el hilo de alma en medio.
 *  `desde` (0 a 1) es lo que ya se deshizo desde atrás. */
function helice(ctx: CanvasRenderingContext2D, aP: AP, ruta: number[][], t: number, desde: number, ka: number, sem: number, hasta = 1) {
  if (ruta.length < 2) return; const P = ruta.map(([x, y, z]) => { const [a, b] = aP(x, y); return [a, b - z]; });
  { const n = P.length - 1, ax = P[n][0] - P[0][0], ay = P[n][1] - P[0][1], l = Math.hypot(ax, ay) || 1, arco = (hsh(sem, 1) - 0.5) * 22; // (cada una con su curva: las tres no van encimadas)
    for (let i = 1; i < n; i++) { const b = Math.sin((i / n) * Math.PI) * arco; P[i][0] += (-ay / l) * b; P[i][1] += (ax / l) * b; } }
  const lar: number[] = [0]; for (let i = 1; i < P.length; i++) lar.push(lar[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = lar[lar.length - 1]; if (T < 4) return;
  const en = (d: number): [number, number, number, number] => { let i = 1; while (i < lar.length - 1 && lar[i] < d) i++; const k = (d - lar[i - 1]) / Math.max(0.001, lar[i] - lar[i - 1]), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, tx = P[i][0] - P[i - 1][0], ty = P[i][1] - P[i - 1][1], l = Math.hypot(tx, ty) || 1; return [x, y, tx / l, ty / l]; };
  ctx.save(); ctx.imageSmoothingEnabled = false; const kd = luz();
  for (let d = T * desde; d <= T * hasta; d += 2) { const [x, y] = en(d), k = (d / T); L.r(x, y, 1, 1, C.alma[k > 0.7 ? 2 : 1], ka * (0.25 + 0.5 * k) * kd); } // el hilo de alma
  L.pinta(ctx);
  const N = Math.max(4, Math.round(T / 6));
  for (const fr of [-1, 1]) for (let hebra = 0; hebra < 2; hebra++) for (let i = 0; i <= N; i++) { const d = (i / N) * T; if (d < T * desde || d > T * hasta) continue;
    const [x, y, tx, ty] = en(d), ph = d / 7 - t * 16 + hebra * Math.PI, c = Math.cos(ph), sn = Math.sin(ph); if ((c >= 0 ? 1 : -1) !== fr) continue;
    const r = 6 * Math.min(1, d / 14), bx = Math.round(x - ty * sn * r), by = Math.round(y + tx * sn * r - c * 3), k = ka * (0.55 + 0.45 * (d / T));
    if (fr < 0) { L.r(bx, by, 2, 1, C.hueso[1], k * 0.8); continue; } // (la de atrás, oscura y chica)
    const g = hsh(sem + i, hebra) > 0.5; L.r(bx - 1, by - 1, g ? 5 : 4, 4, C.hueso[0], k); L.r(bx, by, g ? 3 : 2, 2, C.hueso[2], k); L.r(bx, by, g ? 2 : 1, 1, C.hueso[3], k); }
  L.pinta(ctx); ctx.restore();
}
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
    case 'chispas': { // (v2) chispas que salen hacia adelante del golpe: rayitas de 2 puntos que se abren y caen
      const [sx, sy] = dirPant(f.ux, f.uy), cy = py - Math.round(f.z), n = Math.round(7 * f.s * KT() + 1);
      for (let i = 0; i < n; i++) { const an = Math.atan2(sy, sx) + (hsh(f.sem, i) - 0.5) * 1.3, v = 70 + 110 * hsh(i, f.sem), tt = f.t, x = px + Math.cos(an) * v * tt, y = cy + Math.sin(an) * v * tt + 140 * tt * tt, ea = Math.max(0, 1 - u * (0.8 + hsh(i, 3) * 0.6));
        L.r(x, y, 1, 1, p[3], ea); L.r(x - Math.cos(an) * 2, y - Math.sin(an) * 2, 1, 1, p[2], ea * 0.8); }
      L.pinta(ctx); break; }
    case 'estoque': { // (v2) la estocada es una línea: recta y afilada en la dirección de la lanza, el pico de luz en la punta; sin halo
      const [qx, qy] = aP(f.x2!, f.y2!), zz = Math.round(f.z), x1 = Math.round(qx), y1 = Math.round(qy) - zz, dx0 = x1 - px, dy0 = y1 - (py - zz), l0 = Math.hypot(dx0, dy0) || 1, ux = dx0 / l0, uy = dy0 / l0;
      const x0 = px + ux * 6, y0 = py - zz + uy * 6, l = l0 - 6, e = Math.min(1, f.t / 0.04), cola = Math.max(0, (u - 0.35) / 0.65), ini = l * cola, fin = l * e;
      if (fin > ini + 1) { for (let q = Math.round(ini); q <= fin; q++) { const k = q / Math.max(1, l), w = (3.6 - 2.8 * k) * (1 - u * 0.35), cx = x0 + ux * q, cy = y0 + uy * q, wi = Math.max(0, Math.round(w / 2));
          for (let o = -wi - 1; o <= wi + 1; o++) { const borde = Math.abs(o) === wi + 1; L.r(cx - uy * o, cy + ux * o, 1, 1, borde ? p[0] : Math.abs(o) <= (wi > 1 ? 1 : 0) ? p[3] : p[2], a * (borde ? 0.75 : 1)); } }
        const tx = Math.round(x0 + ux * fin), ty = Math.round(y0 + uy * fin), kp = a * (0.75 + 0.25 * luz()); // el pico de luz: un rombo chico con su canto y cuatro brazos
        L.r(tx - 2, ty, 5, 1, p[0], kp * 0.8); L.r(tx, ty - 2, 1, 5, p[0], kp * 0.8); L.r(tx - 1, ty, 3, 1, p[3], kp); L.r(tx, ty - 1, 1, 3, p[3], kp);
        for (let d = 3; d <= 6; d++) { const kk = kp * (1 - d / 7); L.r(tx + Math.round(ux * d), ty + Math.round(uy * d), 1, 1, p[3], kk); L.r(tx - Math.round(uy * d * 0.6), ty + Math.round(ux * d * 0.6), 1, 1, p[2], kk * 0.7); L.r(tx + Math.round(uy * d * 0.6), ty - Math.round(ux * d * 0.6), 1, 1, p[2], kk * 0.7); } }
      L.pinta(ctx); break; }
    case 'choque': { // (v2) la ráfaga: el puño encendido que llega de un lado (alternando) y la onda corta con su estallido de rayos en el blanco
      const [sx, sy] = dirPant(f.ux, f.uy), nx = -sy * f.s, ny = sx * f.s, cy = py - Math.round(f.z), lleg = Math.min(1, f.t / 0.05);
      if (lleg < 1 || u < 0.5) { const fx0 = px - sx * 16 * (1 - lleg) + nx * 9 * (1 - lleg) - sx * 3, fy0 = cy - sy * 8 * (1 - lleg) + ny * 9 * (1 - lleg) - sy * 2, fa = lleg < 1 ? 1 : 1 - (u - 0.23) / 0.27;
        for (let q = 1; q <= 5; q++) for (const o of [-3, 0, 3]) L.r(fx0 - sx * q * 4 + nx * q * 2 - sy * o, fy0 - sy * q * 3 + ny * q * 2 + sx * o, 3, 1, q < 3 ? p[2] : p[1], fa * (1 - q * 0.17)); // (las rayas de velocidad)
        L.r(fx0 - 5, fy0 - 4, 10, 9, p[0], fa); L.r(fx0 - 4, fy0 - 3, 8, 7, p[1], fa); L.r(fx0 - 4, fy0 - 3, 7, 5, p[2], fa); L.r(fx0 - 4, fy0 - 3, 7, 1, p[3], fa); for (let q = 0; q < 3; q++) L.r(fx0 - 3 + q * 2, fy0 - 2, 1, 2, p[3], fa); L.r(fx0 - 4, fy0 + 2, 3, 2, p[1], fa); } // (el puño: canto oscuro, encendido, los nudillos claros)
      if (lleg >= 1) { const v = (f.t - 0.05) / (f.d - 0.05), r = 4 + 15 * Math.min(1, v * 1.6), ea = Math.max(0, 1 - v) * a;
        for (let i = 0; i < 22; i++) { const an = (i / 22) * 6.2832, ca = Math.cos(an), sa = Math.sin(an), x = px + (nx * ca * r) + sx * sa * r * 0.35, y = cy + (ny * ca * r) + sy * sa * r * 0.35; L.r(x + 1, y + 1, 2, 2, p[0], ea * 0.6); L.r(x, y, 2, 2, i % 2 ? p[3] : p[2], ea); } // (la onda corta: un aro chico de canto, en el aire)
        for (let i = 0; i < 9; i++) { const an = hsh(f.sem, i) * 6.2832, r0 = 3 + v * 8, r1 = r0 + 5 + 6 * hsh(i, f.sem); L.r(px + Math.cos(an) * r0, cy + Math.sin(an) * r0, 1, 1, p[3], ea); L.r(px + Math.cos(an) * r1, cy + Math.sin(an) * r1, 1, 1, p[2], ea * 0.8); L.r(px + Math.cos(an) * (r0 + r1) / 2, cy + Math.sin(an) * (r0 + r1) / 2, 1, 1, p[2], ea * 0.9); }
        if (v < 0.3) L.r(px - 1, cy - 1, 3, 3, p[3], (1 - v / 0.3) * a); }
      L.pinta(ctx); break; }
    case 'sangreSale': { // (tercera vuelta) el virote sale por detrás: gotas de pixel con su cola, en tonos oscuros y de tamaños distintos, que caen y manchan alargado
      const [sx, sy] = dirPant(f.ux, f.uy), cy = py - Math.round(f.z), n = Math.round(14 * f.s * KT() + 2), TON = ['#2a0404', '#4a0808', '#6a0c0a', '#8a1410', '#a41c14'];
      for (let i = 0; i < n; i++) { const an = Math.atan2(sy, sx) + (hsh(f.sem, i) - 0.5) * 0.8, v = 45 + 120 * hsh(i, f.sem + 1), tt = f.t, g = hsh(i, f.sem + 3), tam = g > 0.75 ? 3 : g > 0.35 ? 2 : 1, col = TON[Math.floor(hsh(i, f.sem + 5) * 4.99)];
        const suelo = py + Math.round((hsh(i, 7) - 0.3) * 6), vy = Math.sin(an) * v + 260 * tt, x = px + Math.cos(an) * v * tt, y0 = cy + Math.sin(an) * v * tt + 260 * tt * tt;
        if (y0 < suelo) { const dl = Math.hypot(Math.cos(an) * v, vy) || 1, cx = (Math.cos(an) * v) / dl, cyy = vy / dl, ea = Math.min(1, 1.5 - u);
          L.r(x - 1, y0 - 1, tam + 1, tam + 1, '#140202', ea * 0.6); L.r(x, y0, tam, tam, col, ea); if (tam > 1) L.r(x, y0, 1, 1, '#c8301c', ea * 0.8); // (la cabeza de la gota, con su brillo)
          for (let k = 1; k <= tam + 1; k++) L.r(x - cx * k * 1.5, y0 - cyy * k * 1.5, 1, 1, col, ea * (1 - k / (tam + 2))); } // (la cola)
        else { const xs = px + Math.cos(an) * v * Math.min(tt, 0.5), w = tam + 1 + Math.round(g * 3); L.r(xs - (w >> 1), suelo, w, 1, '#3a0606', Math.min(0.85, (1 - u) * 1.6)); if (tam > 1) L.r(xs - (w >> 1) + 1, suelo - 1, Math.max(1, w - 2), 1, '#4a0808', Math.min(0.7, (1 - u) * 1.4)); } }
      L.pinta(ctx); break; }
    case 'clavo': { // (tercera vuelta) la flecha se clava: un estallido corto de rayos dorados, astillas que saltan y el punto de luz
      const [sx, sy] = dirPant(f.ux, f.uy), cy = py - Math.round(f.z), e = Math.min(1, f.t / 0.06), ea = Math.max(0, 1 - u * 1.25) * a;
      if (u < 0.5) for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + hsh(f.sem, 1), l = (3 + 4 * hsh(i, f.sem)) * e * f.s; for (let k = 2; k <= l + 2; k++) L.r(px + Math.cos(an) * k, cy + Math.sin(an) * k * 0.8, 1, 1, k < 4 ? p[3] : p[2], ea * (1 - (k - 2) / (l + 2))); }
      for (let i = 0; i < 6; i++) { const an = Math.atan2(-sy, -sx) + (hsh(f.sem, i + 9) - 0.5) * 2.2, v = 40 + 60 * hsh(i, 4), x = px + Math.cos(an) * v * f.t, y = cy + Math.sin(an) * v * f.t + 220 * f.t * f.t; L.r(x, y, 2, 1, i % 2 ? '#8a6038' : '#c8a070', ea); L.r(x + 1, y + 1, 1, 1, '#3a2418', ea * 0.8); }
      if (u < 0.4) { const k = (1 - u / 0.4) * (0.7 + 0.3 * luz()); L.r(px - 1, cy - 1, 3, 3, p[2], k); L.r(px, cy, 1, 1, p[3], k); }
      L.pinta(ctx); break; }
    case 'rastro': { // (tercera vuelta) la estela dorada de la flecha certera que queda unos cuadros y se apaga desde atrás
      const P = f.ruta!.map(([x, y, z]) => { const [qa, qb] = aP(x, y); return [qa, qb - z]; }); const desde = Math.min(1, u * 1.3);
      let tot = 0; const lar = [0]; for (let i = 1; i < P.length; i++) { tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); lar.push(tot); }
      for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round((lar[i] - lar[i - 1]) / 1)); for (let q = 0; q < n; q++) { const d = lar[i - 1] + (lar[i] - lar[i - 1]) * (q / n); if (d < tot * desde) continue; const k = d / Math.max(1, tot), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * (q / n), y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (q / n), ea = (1 - u) * (0.35 + 0.65 * k);
        L.r(x, y + 1, 1, 1, p[0], ea * 0.6); L.r(x, y, 1, 1, k > 0.7 ? p[3] : k > 0.35 ? p[2] : p[1], ea); if (k > 0.5 && (Math.round(d) % 5 === 0)) L.r(x, y - 1, 1, 1, p[2], ea * 0.6); } }
      L.pinta(ctx); break; }
    case 'puno3': { // (tercera vuelta) uno de los puños rápidos de la ráfaga: llega en un rumbo algo distinto con su estela corta y choca
      if (f.t < 0) break; const [sx0, sy0] = dirPant(f.ux, f.uy), an = Math.atan2(sy0, sx0) + f.s, sx = Math.cos(an), sy = Math.sin(an), cy = py - Math.round(f.z), lleg = Math.min(1, f.t / 0.05);
      const fx0 = px - sx * (4 + 18 * (1 - lleg)), fy0 = cy - sy * (3 + 12 * (1 - lleg)), fa = lleg < 1 ? 1 : Math.max(0, 1 - (f.t - 0.05) / 0.11);
      for (let q = 1; q <= 6; q++) for (const o of [-2, 0, 2]) L.r(fx0 - sx * q * 3 - sy * o, fy0 - sy * q * 3 + sx * o, 2, 1, q < 3 ? p[3] : q < 5 ? p[2] : p[1], fa * (1 - q / 7) * (o ? 0.6 : 1)); // (la estela del puño)
      L.r(fx0 - 4, fy0 - 3, 8, 7, p[0], fa); L.r(fx0 - 3, fy0 - 2, 6, 5, '#c88458', fa); L.r(fx0 - 3, fy0 - 2, 6, 1, '#f0c090', fa); L.r(fx0 + Math.round(sx * 2) - 1, fy0 - 2, 2, 3, p[2], fa); // (el puño: canto, piel, nudillos y el filo encendido hacia el golpe)
      if (lleg >= 1 && f.t < 0.11) { const k = 1 - (f.t - 0.05) / 0.06; for (let i = 0; i < 5; i++) { const b = an + (i - 2) * 0.5, r0 = 3, r1 = 7 + 2 * (i % 2); for (let r = r0; r <= r1; r++) L.r(px + Math.cos(b) * r, cy + Math.sin(b) * r, 1, 1, r < 5 ? p[3] : p[2], k); } }
      L.pinta(ctx); break; }
    case 'vortice': { // (tercera vuelta) los huesos suben en hélice alrededor del blanco: dos hebras, la estela morada marca la curva entera
      const cy0 = py, alto = Math.max(44, f.z * 1.8), R1 = 21, R2 = 8, ea = u < 0.75 ? 1 : (1 - u) / 0.25, pos = (tk: number, h2: number) => { const su = Math.min(1, tk / 0.8), an = tk * 7 + h2 * Math.PI; return [px + Math.cos(an) * R1 * (1 - su * 0.3), cy0 - 4 - su * alto + Math.sin(an) * R2, Math.sin(an)]; };
      for (const fr of [-1, 1]) for (let h2 = 0; h2 < 2; h2++) {
        // la estela: la curva que ya recorrió la hebra (de 0 a ahora), cada punto con su profundidad
        const tAhora = Math.min(0.8, f.t); for (let tk = Math.max(0, tAhora - 0.45); tk <= tAhora; tk += 0.008) { const [x, y, sn] = pos(tk, h2); if ((sn >= 0 ? 1 : -1) !== fr) continue; const k = 1 - (tAhora - tk) / 0.45; L.r(x, y, 2, 1, fr > 0 ? (k > 0.6 ? C.alma[3] : C.alma[2]) : C.alma[1], ea * k * (fr > 0 ? 0.9 : 0.55)); }
        // los huesos de la hebra, uno tras otro sobre la curva
        for (let i = 0; i < 4; i++) { const tk = Math.min(0.8, f.t) - i * 0.07; if (tk < 0) continue; const [x, y, sn] = pos(tk, h2); if ((sn >= 0 ? 1 : -1) !== fr) continue;
          if (fr < 0) { L.r(x - 3, y - 1, 7, 3, C.hueso[0], ea * 0.8); L.r(x - 2, y, 5, 1, C.hueso[1], ea * 0.8); continue; }
          L.r(x - 4, y - 2, 9, 5, C.hueso[0], ea); L.r(x - 3, y - 1, 2, 3, C.hueso[2], ea); L.r(x + 2, y - 1, 2, 3, C.hueso[2], ea); L.r(x - 1, y, 3, 1, C.hueso[2], ea); L.r(x - 3, y - 1, 1, 1, C.hueso[3], ea); L.r(x + 2, y - 1, 1, 1, C.hueso[3], ea); } } // (un huesito con sus dos cabezas)
      L.pinta(ctx); break; }

    case 'polvoPie': { // (v2) el lastre arrastra al blanco: polvo que salta de los pies hacia atrás del empuje y se abre
      const [sx, sy] = dirPant(f.ux, f.uy);
      if (u < 0.45) for (let q = 0; q < 4; q++) { const ea = (1 - u / 0.45) * 0.9, oy = -14 - q * 9, l = 10 + 6 * hsh(q, f.sem); L.r(px - sx * (10 + q * 2) - sx * l, py + oy - sy * (5 + q), Math.max(2, Math.round(l)), 1, p[3], ea); } // (las rayas del empuje, detrás del cuerpo)
      for (let i = 0; i < 9; i++) { const back = -(0.3 + hsh(f.sem, i)) , e = Math.min(1, f.t / 0.15), r = Math.round(3 + 4 * e + 3 * hsh(i, 2)), x = px + sx * 14 * back * e + (hsh(i, 5) - 0.5) * 20, y = py + sy * 5 * back * e - Math.round(e * 4 * hsh(i, 9)) + 1, ea = (1 - u) * 0.75;
        L.r(x - r, y - (r >> 1), r * 2, Math.max(1, r), p[1], ea * 0.7); L.r(x - r + 1, y - (r >> 1), r * 2 - 2, 1, p[3], ea * 0.6); }
      L.pinta(ctx); break; }
    case 'helice': { const crece = f.n ? 1 : Math.min(1, f.t / 0.12), deshace = Math.max(0, (u - 0.35) / 0.65); helice(ctx, aP, f.ruta!, f.t, Math.min(1, deshace * 1.1), 1 - u * 0.4, f.sem, crece); break; }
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
// (v2) Las piezas de la coraza: costilla, vértebra, cráneo chico y hueso largo, de pixel, con su canto oscuro, luz a la izquierda
// y sombra de un punto. o canto, d sombra, m medio, l luz, e hueco.
const SPR: Record<string, string[]> = {
  costilla: ['....oo..', '...olmo.', '..olmdo.', '.olmdo..', '.olmo...', 'olmdo...', 'olmo....', 'olmo....', 'olmo....', 'olmdo...', '.olmo...', '.olmdo..', '..olmo..', '..olmdo.', '...olmo.', '....olo.', '.....o..'],
  vertebra: ['..oo.....oo..', '.olmo...omdo.', '.olmmo.omddo.', '..olmmommdo..', '...ollmmdo...', '..ollllmmdo..', '.ollmmmmmddo.', '.olmmmmmmddo.', '..olmmmmddo..', '...odmmddo...', '....ooooo....'],
  craneo: ['...ooooo...', '..ollllmo..', '.olllllmmo.', 'olllllmmmdo', 'oleeemeeedo', 'oleeemeeedo', 'olllmemmmdo', '.olmmemmdo.', '..olmmmdo..', '..odmdmdo..', '...ooooo...'],
  hueso: ['.oo...........oo.', 'olmo.........omdo', 'ollmooooooooommdo', '.ollllllllmmmmdo.', 'olmdoooooooooomdo', 'olmo.........omdo', '.oo...........oo.'],
};
const ORDEN_HUESO = ['placa', 'placa2', 'placa', 'placa3', 'placa', 'placa2', 'placa3'];
// (tercera vuelta) placas de hueso con volumen: canto oscuro, cuatro tonos de la luz a la sombra, la cresta clara y una raja
SPR.placa = ['..ooooo..', '.ollllmo.', 'olllllmdo', 'ollllmmdo', 'olleemmdo', 'ollllmmdo', 'olmmmmddo', '.olmmddo.', '.olmmddo.', '..olddo..', '...ooo...'];
SPR.placa2 = ['.ooooo.', 'ollllmo', 'olllmdo', 'ollmmdo', 'olmmmdo', '.olmdo.', '.olmdo.', '..ooo..'];
SPR.placa3 = ['..oooooo..', '.olllllmo.', 'ollllllmdo', 'olllmmmmdo', 'ollmmmmddo', '.olmmmddo.', '..oooooo..'];
function pieza(k: string, x: number, y: number, espejo: boolean, atras: boolean, a: number) {
  const g = SPR[k], w = g[0].length, h = g.length, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  const col: Record<string, string> = atras ? { o: '#100c08', d: C.hueso[0], m: C.hueso[1], l: '#a8987a', e: '#080604' } : { o: C.hueso[0], d: C.hueso[1], m: C.hueso[2], l: C.hueso[3], e: '#140c08' };
  if (!atras) for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const ch = g[r][espejo ? w - 1 - c : c]; if (ch !== '.') L.r(x0 + c + 1, y0 + r + 1, 1, 1, '#0a0806', a * 0.45); } // (la sombra de un punto)
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const ch = g[r][espejo ? w - 1 - c : c]; if (ch === '.') continue; L.r(x0 + c, y0 + r, 1, 1, col[espejo && ch === 'l' ? 'm' : espejo && ch === 'd' ? 'd' : ch], a); }
}
function hueso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, lado: number) {
  const h = j.heroe, t = j.t, [hx0, hy0] = aP(h.x, h.y), hx = Math.round(hx0), hy = Math.round(hy0), N = E.tactil ? 5 : 7, al = cab(), kd = luz();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < N; i++) { const an = t * 1.05 + (i / N) * 6.2832, s = Math.sin(an), c = Math.cos(an); if ((s > 0 ? 1 : -1) !== lado) continue;
    const alto = al * (0.5 + 0.1 * ((i * 0.618) % 1) - 0.05), cx = hx + c * 26, cy = hy - alto + s * 10 + Math.sin(t * 2 + i) * 1.5, atras = lado < 0;
    L.r(Math.round(cx) - 2, hy + Math.round(s * 9), 5, 1, '#0a0806', 0.35 * (atras ? 0.6 : 1)); // (su sombra en el piso, debajo)
    pieza(ORDEN_HUESO[i % ORDEN_HUESO.length], cx, cy, c >= 0, atras, atras ? 0.85 : 1);
    if ((i + Math.floor(t * 3)) % 5 === 0) L.r(cx + (c >= 0 ? -3 : 3), cy - 8 - Math.round((t * 12) % 6), 1, 1, C.alma[3], 0.9 * kd); } // (el alma que se le escapa)
  L.pinta(ctx);
  if (lado < 0) { // tres almas moradas que suben dentro de la coraza
    for (let k = 0; k < 3; k++) { const v = (t * 0.55 + k / 3) % 1, x = hx + Math.round(Math.sin(t * 1.6 + k * 2.1) * 7), y = hy - Math.round(6 + v * al * 0.9); L.r(x - 1, y - 1, 3, 3, C.alma[1], (1 - v) * 0.5 * kd); L.r(x, y, 1, 1, C.alma[3], (1 - v) * kd); }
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
  if (id === 'espiral_huesos') helice(ctx, aP, v, j.t, 0, 1, 7); // (v2: la hélice de esquirlas mientras vuela)
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (id !== 'espiral_huesos') for (let i = 0; i < v.length - 1; i++) { const k = (i + 1) / v.length, [ax, ay] = aP(v[i][0], v[i][1]), [bx, by] = aP(v[i + 1][0], v[i + 1][1]), za = v[i][2], zb = v[i + 1][2], w = Math.max(1, Math.round(e.ancho * k));
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2));
    for (let s = 0; s < n; s++) { const f = s / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f - (za + (zb - za) * f);
      L.r(x - (w >> 1), y + 1, w, 1, e.p[0], k * 0.7); L.r(x - (w >> 1), y, w, w >= 3 ? 2 : 1, k > 0.75 ? e.p[3] : k > 0.45 ? e.p[2] : e.p[1], k * 0.95); } }
  L.pinta(ctx); L.pinta(ctx, true);
  if (id === 'espiral_huesos') { // la vértebra que gira en la cabeza, con sus apófisis
    const [hx, hy] = aP(p.x, p.y), z = zEsp(), ph = j.t * 14, x = Math.round(hx), y = Math.round(hy - z), c = Math.cos(ph), s = Math.sin(ph);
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
  L ??= new Lote();
  if (!poderes3b()) return [];
  const out: Item[] = [], h = j.heroe as any;
  for (const f of fxs) { if (f.t < 0) continue; const plano = f.k === 'onda' || f.k === 'despegue' || f.k === 'dientes' && false, pr = f.x + f.y;
    out.push({ que: f.k, mo: 'poderes3b', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + pr + 0.52 : f.k === 'estoque' ? Math.max(pr, (f.x2 ?? f.x) + (f.y2 ?? f.y)) + 0.1 : pr + (f.k === 'dientes' ? 0.45 : f.k === 'choque' || f.k === 'helice' ? 0.6 : 0.12), draw: () => dibFx(ctx, f, aP) }); }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id as string | undefined; if (!id || !ESTELA[id] || !p.deHeroe || !hist.has(p) || !vivo3b(id)) continue; out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => estela(ctx, j, aP, p, id) }); }
  if (h.escudoHueso > 0 && !h.muerto && vivo3b('armadura_hueso')) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 0.85, lado }, prof: h.x + h.y + lado * 0.04, draw: () => hueso(ctx, j, aP, lado) });
  if (h.buffs?.armadura_escarcha && !h.muerto) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1, lado }, prof: h.x + h.y + lado * 0.04, draw: () => escarcha(ctx, j, aP, lado) });
  if (histHeroe.length > 2) out.push({ ax: h.x, ay: h.y, prof: h.x + h.y - 0.02, draw: () => arcoPatada(ctx, j, aP) });
  return out;
}
export const __p3b = { fxs };
(window as any).__poderes3b = { fxs };
(globalThis as any).__poderes3bOn = poderes3b; (globalThis as any).__vivo3b = (id: string) => vivo3b(id); // (fuego_especial.ts lo mira sin importar: el import cerraba un círculo)
void jRef;
