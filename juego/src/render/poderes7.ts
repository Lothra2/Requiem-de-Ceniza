// Los siete que quedaban con el horneado de antes (18 dic 2026, rama poderes-viejos): Sol negro y Cerco de llamas (arcanista),
// Coraza de costillas y Enjambre de vértebras (nigromante), Virote lastrado (alquimista), Ráfaga de golpes (monje) y Flecha
// certera (cazadora). Todo de pixel a puntos enteros, en el orden del mundo, con su materia, su luz y sin lavar la pantalla de día
// (lo que se suma va a la mitad a pleno sol). En táctil va la mitad de piezas. Solo dibujo: daño, alcance, tiempos y la partida no
// cambian. `__poderesViejos7` vuelve a todo lo de antes (el horneado, la materia genérica y lo de cada clase).
//   - Sol negro: el sol apagado cae con su borde de fuego (un eclipse) y su humo; al llegar la onda oscura con el filo al rojo
//     corre por el piso, la roca salta, el cráter queda quemado con grietas al rojo que se enfrían y lenguas de fuego negro.
//   - Cerco de llamas: una empalizada de lenguas de fuego que se levantan de a una alrededor del sitio, cada una con su
//     profundidad (lo de adentro se ve entre las de adelante), con brasas, humo y el piso quemado en el borde.
//   - Coraza de costillas: costillas largas que suben del piso y se curvan alrededor del pecho como una jaula que gira; las de
//     atrás detrás del cuerpo. Cada costilla vale un tramo del escudo: al gastarse se rompe y cae en pedazos.
//   - Enjambre de vértebras: cada una es una columna de vértebras que serpentea unida por un hilo de alma; al pegar se desarma
//     y los huesos quedan en el piso.
//   - Virote lastrado: el plomo pesado que deja aire cortado; al pegar, el golpe seco: polvo, piedra, los surcos del empuje y el
//     virote clavado.
//   - Ráfaga de golpes: cada puño llega de un lado con sus fantasmas y revienta el aire en un aro; los golpes seguidos crecen.
//   - Flecha certera: la flecha con su hilo de oro recto; al pegar la mira de cuatro marcas se cierra sobre el blanco, la flecha
//     queda clavada temblando y saltan astillas y sangre.
import { cajasDe, type Caja } from './bajo_lo_alto';
import { calaveraDeLuz, conFormaLuz } from './forma_luz';
import { bolaDeFuego, llamasListas, nubeEn, ondaEn, polvoEn } from './llamas';
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { Lote } from './templario';
import { hayChoque } from './marcial';
import { rafagaChi } from './monje';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('poderes7'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)
type RGB = [number, number, number];
const W = () => window as any;
export const SIETE = new Set(['sol_negro', 'muro_fuego', 'armadura_hueso', 'virote_lastre', 'rafaga_golpes', 'espiral_huesos', 'flecha_certera']);
/** El escudo de hueso viene de la Coraza de costillas (no del ladrido de Thor). */
export const corazaPropia = (h: any): boolean => !!W().__ladridoCorazaViejo || !!h?.buffs?.armadura_hueso;
(globalThis as any).__corazaPropia = corazaPropia;
export const vivo7 = (id: string | undefined | null) => !!id && SIETE.has(id) && !W().__poderesViejos7 && !W().__sinPoderesVivos && !W().__sinMateria;
(globalThis as any).__vivo7 = vivo7;
const TINTE7: Record<string, [number, number, number]> = { sol_negro: [140, 30, 50], muro_fuego: [230, 100, 24], armadura_hueso: [150, 132, 96], espiral_huesos: [120, 70, 200], virote_lastre: [130, 110, 80], rafaga_golpes: [210, 90, 30], flecha_certera: [208, 150, 40] };
(globalThis as any).__tinte7 = (id: string) => (vivo7(id) ? TINTE7[id] : undefined); // (el color hondo de la carga en la mano, render/peso_poder.ts)
const KT = () => (E.tactil ? 0.5 : 1);
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const luz = () => 0.5 + 0.5 * nochePfx(); // (lo sumado de día a la mitad: nada lava la arena)
const B = () => W().__modoAnim === 'b';
const cab = () => (B() ? 86 : 64);
const ES = () => (B() ? 1.5 : 1.15); // (lo que tiene forma, flechas, virotes y marcas, a la medida de los cuerpos del modo B)
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
let L!: Lote;
const lote = () => (L ??= new Lote());
const rr = Math.round;

// ------------------------------------------------------------------ paletas (lo más claro no pasa de 232 en los tres canales)
const P = {
  fuego: ['#3a0a04', '#8a1a06', '#d0400c', '#ff8a1c', '#ffc848'],
  negro: ['#06020a', '#12060e', '#2a0a1a', '#741420', '#d0501c'],
  hueso: ['#1e160c', '#5e5240', '#9a8c6c', '#cdbf9c', '#e6d9b4'],
  alma: ['#10061c', '#3a1c6a', '#7442c0', '#b08ae8', '#dcc8f8'],
  oro: ['#2a1804', '#8a5a10', '#d09a28', '#f0c858', '#ffe49a'],
  acero: ['#12161c', '#454c58', '#7a8290', '#b0b8c6', '#d8dee8'],
  madera: ['#1a0e06', '#4a2c14', '#7a5028', '#a87a44', '#caa070'],
  plomo: ['#0c0c10', '#2c2e34', '#50545c', '#7c8088', '#a4a8b0'],
  polvo: ['#2a2016', '#5a4a36', '#8a7656', '#b4a07c', '#d2c09c'],
  piel: ['#2a1208', '#6a3418', '#a86438', '#d09060', '#e8b888'],
  venda: ['#3a3020', '#7a6c52', '#b0a280', '#d4c8a8', '#e6dcc0'],
  sangre: ['#2a0404', '#5a0808', '#8a0e0e', '#b81a14', '#d83a24'],
  aire: ['#3a3226', '#8a7c62', '#c8b896', '#e4d8bc', '#ece4d0'],
};

// ------------------------------------------------------------------ primitivas de pixel
function linea(x0: number, y0: number, x1: number, y1: number, c: string, a = 1, g = 1) {
  const n = Math.max(1, rr(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (g - 1) >> 1;
  for (let i = 0; i <= n; i++) lote().r(rr(x0 + ((x1 - x0) * i) / n) - o, rr(y0 + ((y1 - y0) * i) / n) - o, g, g, c, a);
}
/** Un disco a puntos enteros (por filas). */
function disco(cx: number, cy: number, r: number, c: string, a = 1, aplast = 1) {
  const ry = Math.max(1, r * aplast);
  for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) { const w = rr(r * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.35)) ** 2))); if (w > 0) lote().r(rr(cx) - w, rr(cy) + y, w * 2, 1, c, a); }
}
/** Un aro en el piso (radio en casillas) por tramos de pixel: cuerpo, canto oscuro abajo y filo de luz en lo de adelante. */
function aroPiso(cx: number, cy: number, r: number, c0: string, c1: string, c2: string, a: number, g = 2, rota = 0) {
  const rx = r * 22.6, ry = r * 11.3, n = Math.max(18, Math.min(E.tactil ? 36 : 64, rr(rx * 0.6)));
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + rota, x = rr(cx + Math.cos(an) * rx), y = rr(cy + Math.sin(an) * ry), fr = Math.sin(an) > 0;
    lote().r(x - 1, y + 1, g + 1, g, c0, a * 0.8); lote().r(x - 1, y - 1 + (fr ? 0 : 0), g, g, c1, a); if (fr) lote().r(x - 1, y - 1, g, 1, c2, a * 0.9); }
}
const dirPant = (ux: number, uy: number): [number, number] => { const sx = ux - uy, sy = (ux + uy) / 2, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l]; };

/** Una lengua de fuego de pixel, de la base (bx, by) hacia arriba, `H` de alto y `Wd` de ancho, por filas de a dos. */
function llama(bx: number, by: number, H: number, Wd: number, t: number, ph: number, p: string[], a = 1, encendida = 1) {
  // (las filas cambian de ancho a saltos, 14 veces por segundo, y arriba la lengua se parte en dos: no es un cono parejo)
  const Lt = lote(), Hh = H * (0.8 + 0.2 * Math.sin(t * 5.3 + ph) * Math.sin(t * 3.1 + ph * 1.7)), tic = Math.floor(t * 14 + ph * 3);
  for (let yy = 0; yy < Hh; yy += 2) {
    const s = yy / Hh, w = Wd * (1 - s ** 1.35) * (0.72 + 0.42 * hsh(yy + ph * 7, tic)); if (w < 1) break;
    const xo = Math.sin(t * 7 + ph + yy * 0.15) * 3.6 * s + Math.sin(t * 17 + ph * 2 + yy * 0.45) * 1.4 * s, y = rr(by - yy - 2);
    const partes = s > 0.5 && w > 4 ? [[-w * 0.32, w * 0.5, 0], [w * 0.36, w * 0.42, 1.3]] : [[0, w, 0]];
    for (const [dx, ww0, fase] of partes) {
      const cx = bx + xo + dx + (fase ? Math.sin(t * 11 + ph + yy * 0.3) * 1.5 * s : 0), ww = Math.max(1, rr(ww0)), x0 = rr(cx - ww / 2), sl = fase ? s * 1.15 : s;
      Lt.r(x0, y, ww, 2, p[1], a);
      if (sl < 0.85 && ww > 2) { const w2 = Math.max(1, rr(ww * 0.68)); Lt.r(rr(cx - w2 / 2), y, w2, 2, p[2], a); }
      if (sl < 0.6 && ww > 3) { const w3 = Math.max(1, rr(ww * 0.4)); Lt.r(rr(cx - w3 / 2 + 0.5), y, w3, 2, p[3], a * encendida); }
      if (sl < 0.26 && ww > 5) { const w4 = Math.max(1, rr(ww * 0.2)); Lt.r(rr(cx - w4 / 2 + 0.5), y, w4, 2, p[4], a * encendida); }
      if (yy === 0) Lt.r(x0 - 1, y + 1, ww + 2, 1, p[0], a * 0.8); // (el pie oscuro que la planta en el piso)
    }
  }
  for (let k = 0; k < 3; k++) { const u = (t * (1.9 + k * 0.6) + ph * 0.37 + k * 0.33) % 1, y = rr(by - Hh * (0.75 + 0.1 * k) - u * 14), x = rr(bx + Math.sin(t * 9 + ph + k * 3) * 4 + (k - 1) * Wd * 0.2); // (las puntas que se sueltan)
    Lt.r(x, y, u < 0.5 ? 2 : 1, 2, p[u < 0.35 ? 2 : 1], a * (1 - u)); }
}

// ------------------------------------------------------------------ lo suelto: piezas con física y efectos con tiempo
interface Pz { k: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; g: number; ang: number; va: number; reb: number; mancha?: boolean }
const pzs: Pz[] = [];
const TOPE_PZ = () => (E.tactil ? 140 : 320);
function pz(q: Partial<Pz> & { k: string; x: number; y: number; d: number; c: string }) { if (pzs.length >= TOPE_PZ()) pzs.shift(); pzs.push({ z: 0, vx: 0, vy: 0, vz: 0, t: 0, s: 1, g: 300, ang: 0, va: 0, reb: 0, ...q } as Pz); }
interface Fx { k: string; x: number; y: number; z: number; t: number; d: number; ux: number; uy: number; s: number; sem: number; m?: any; n?: number; r?: number; pts?: number[][] }
const fxs: Fx[] = [];
const TOPE_FX = () => (E.tactil ? 50 : 110);
function fx(f: Partial<Fx> & { k: string; x: number; y: number; d: number }) { if (fxs.length >= TOPE_FX()) fxs.shift(); fxs.push({ z: 0, t: 0, ux: 1, uy: 0, s: 1, sem: Math.floor(R() * 1e6), ...f } as Fx); }
const cercano = (j: Juego, x: number, y: number, d0 = 0.8) => { let b: any = null, d = d0; for (const m of j.monstruos as any[]) { if (m.muerto) continue; const e = Math.hypot(m.x - x, m.y - y); if (e < d) { d = e; b = m; } } return b; };
function manchar(j: Juego, x: number, y: number, r: number, color = '#5a0808') { const ms = j.manchas as any[]; if (ms.length > 220) return; ms.push({ x, y, r, color, t: 0, tipo: 'sangre', forma: 'gota', sem: Math.floor(R() * 8), pal: 'rojo' }); }

// ------------------------------------------------------------------ el estado que se sigue
const hist = new WeakMap<object, number[][]>(); // (las posiciones de cada proyectil, en el mundo, con su alto)
const vivos = new Set<any>(); // (proyectiles de estos poderes que se vieron vivos)
const areasVistas = new WeakSet<object>();
interface Sol { x: number; y: number; t: number; cae: number; r: number; dur: number; sem: number; llamas: number[][]; grietas: number[][][] }
const soles: Sol[] = [];
interface Cerco { a: any; x: number; y: number; r: number; t: number; dur: number; pil: number[][]; ox: number; oy: number }
const cercos: Cerco[] = [];
const costillas = { n: 0, max: 0, sube: -9, rota: 0, escAnt: 0, cae: [] as number[], buff: null as any };
const rafaga = new WeakMap<object, { n: number; t: number; i: number }>(); let lado = 1;
// el puño de perfil, mirando a la derecha (o el borde, 2 a 4 la piel de oscuro a claro, v y w la venda)
const PUNO = ['......oooooo..', '..ooooo44444o.', '.o2233344443o.', 'ovv2333333443o', 'ovw2333o33343o', 'ovv2333o33343o', 'ovw22333o3333o', '.ovv2222o2232o', '..oooo22222oo.', '......ooooo...'];
function puno(x: number, y: number, espejo: boolean, a: number, fantasma: string | null) {
  const Lt = lote(), K = ES() * 0.84, w0 = PUNO[0].length, h0 = PUNO.length, w = rr(w0 * K), h = rr(h0 * K), x0 = rr(x - w / 2), y0 = rr(y - h / 2); // (a la medida de los cuerpos: el molde se agranda al punto más cercano)
  const col: Record<string, string> = { o: P.piel[0], '2': P.piel[1], '3': P.piel[2], '4': P.piel[3], v: P.venda[2], w: P.venda[3] };
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const sx = Math.min(w0 - 1, Math.floor(xx / K)), c = PUNO[Math.min(h0 - 1, Math.floor(yy / K))][espejo ? w0 - 1 - sx : sx]; if (c === '.') continue; Lt.r(x0 + xx, y0 + yy, 1, 1, fantasma ?? col[c], a); }
}
let jRef: Juego | null = null;
let aPRef: AP | null = null;

const zDe = (p: any) => (p.hab?.id === 'espiral_huesos' ? (B() ? 40 : 32) : 34);

/** Una vez por cuadro, antes de que los módulos de cada clase vean los golpes: se queda con los de estos siete. */
export function seguir7(j: Juego, dt: number, gp: any[] | undefined) {
  jRef = j; const t = j.t;
  if (W().__poderesViejos7 || W().__sinPoderesVivos || W().__sinMateria) { fxs.length = pzs.length = soles.length = cercos.length = 0; vivos.clear(); costillas.n = 0; return; }
  const h = j.heroe as any;
  // los golpes de estos poderes: los consume este módulo (nada genérico encima)
  if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) { const ev = gp[i]; if (!vivo7(ev.hab)) continue; golpe(j, ev); gp.splice(i, 1); }
  // los proyectiles: su historia, su salida y lo que sueltan en el vuelo
  const ahora = new Set<any>();
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id; if (!p.deHeroe || !vivo7(id)) continue; ahora.add(p);
    let v = hist.get(p); if (!v) { v = []; hist.set(p, v); salida(j, p, id); }
    v.push([p.x, p.y, zDe(p)]); if (v.length > 48) v.shift();
    if (id === 'espiral_huesos' && R() < 0.3 * KT()) pz({ k: 'alma', x: p.x + rnd(-0.1, 0.1), y: p.y + rnd(-0.1, 0.1), z: zDe(p) + rnd(-4, 4), vx: -p.vx * 0.03, vy: -p.vy * 0.03, vz: rnd(6, 18), d: rnd(0.35, 0.7), c: R() < 0.5 ? P.alma[2] : P.alma[3], g: -10 });
    if (id === 'virote_lastre' && R() < 0.4 * KT()) pz({ k: 'polvo', x: p.x, y: p.y, z: 30, vx: -p.vx * 0.05 + rnd(-0.3, 0.3), vy: -p.vy * 0.05 + rnd(-0.3, 0.3), vz: rnd(-10, 6), d: rnd(0.3, 0.55), c: P.polvo[3], s: 2, g: 20 });
  }
  for (const p of vivos) if (!ahora.has(p)) { const id = p.hab?.id, v = hist.get(p);
    if (v && v.length > 2 && (id === 'flecha_certera' || id === 'espiral_huesos')) fx({ k: 'rastro', x: p.x, y: p.y, d: id === 'flecha_certera' ? 0.3 : 0.45, m: { ruta: v.slice(-26), id } }); }
  vivos.clear(); for (const p of ahora) vivos.add(p);
  // las áreas: el Sol negro y el Cerco
  for (const a of j.areas as any[]) {
    if (a.hab === 'sol_negro' && vivo7('sol_negro') && a.caida && !areasVistas.has(a)) { areasVistas.add(a); nuevoSol(a); }
    if (a.hab === 'muro_fuego' && vivo7('muro_fuego') && a.retraso <= 0 && !areasVistas.has(a)) { areasVistas.add(a); nuevoCerco(j, a); }
  }
  for (let i = soles.length - 1; i >= 0; i--) { const s = soles[i]; const ant = s.t; s.t += dt; if (ant < s.cae && s.t >= s.cae) impactoSol(j, s); if (s.t > s.cae + s.dur + 1.6) soles.splice(i, 1);
    else if (s.t > s.cae && s.t < s.cae + s.dur) { if (R() < dt * 7 * KT()) { const an = R() * 6.283, d = Math.sqrt(R()) * 1.5; pz({ k: 'humo', x: s.x + Math.cos(an) * d, y: s.y + Math.sin(an) * d, z: rnd(8, 20), vx: rnd(-0.15, 0.15), vy: rnd(-0.15, 0.15), vz: rnd(16, 30), d: rnd(1.2, 2), c: R() < 0.5 ? '#140a12' : '#241622', s: rr(rnd(3, 5)), g: 0 }); }
      if (R() < dt * 10 * KT()) { const an = R() * 6.283, d = Math.sqrt(R()) * 1.6; pz({ k: 'brasa', x: s.x + Math.cos(an) * d, y: s.y + Math.sin(an) * d, z: rnd(4, 14), vx: rnd(-0.2, 0.2), vy: rnd(-0.2, 0.2), vz: rnd(30, 60), d: rnd(0.6, 1.1), c: R() < 0.5 ? P.negro[4] : '#a0283c', g: -8 }); } } }
  for (let i = cercos.length - 1; i >= 0; i--) { const c = cercos[i]; c.t += dt; if (c.t > c.dur + 0.8) { cercos.splice(i, 1); continue; }
    if (c.t < c.dur) { const n = c.pil.length; if (R() < dt * 26 * KT()) { const q = c.pil[Math.floor(R() * n)]; if (c.t > q[4]) pz({ k: 'brasa', x: c.x + Math.cos(q[0]) * c.r, y: c.y + Math.sin(q[0]) * c.r, z: rnd(14, 30), vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0.3), vz: rnd(40, 80), d: rnd(0.5, 1), c: R() < 0.5 ? P.fuego[3] : P.fuego[4], g: -6 }); }
      if (R() < dt * 4 * KT()) { const q = c.pil[Math.floor(R() * n)]; pz({ k: 'humo', x: c.x + Math.cos(q[0]) * c.r, y: c.y + Math.sin(q[0]) * c.r, z: rnd(34, 44), vx: rnd(-0.1, 0.1), vy: rnd(-0.1, 0.1), vz: rnd(18, 28), d: rnd(1, 1.6), c: R() < 0.5 ? '#2a201c' : '#3a2e28', s: rr(rnd(2, 4)), g: 0 }); } } }
  // la coraza: cuántas costillas quedan según el escudo (cada una vale un tramo); al subir el escudo, suben del piso
  // (recorrido del B, 18 dic 2026: el ladrido de Thor también da `escudoHueso` a cualquier clase y la jaula del nigromante tapaba entera
  // a un berserker o una cazadora en cada pelea. La jaula es de la Coraza; el escudo del ladrido vuelve a las placas de hueso chicas de
  // presencias.ts. `__ladridoCorazaViejo` lo de antes)
  const esc = h.escudoHueso > 0 && !h.muerto && corazaPropia(h) ? h.escudoHueso : 0, N = E.tactil ? 6 : 8;
  if (vivo7('armadura_hueso')) {
    const bf = h.buffs?.armadura_hueso ?? null, nuevo = !!bf && bf !== costillas.buff; costillas.buff = bf; // (cada lanzada llena la jaula de nuevo, aunque el escudo quede más bajo que antes)
    if (esc > 0 && (nuevo || esc > costillas.max + 0.5 || costillas.escAnt <= 0)) { if (costillas.n === 0 || costillas.escAnt <= 0) { costillas.sube = t; subirCostillas(h); } costillas.max = esc; }
    if (esc <= 0) { costillas.max = 0; }
    const quedan = esc > 0 ? Math.max(1, Math.ceil((N * esc) / Math.max(1, costillas.max))) : 0;
    if (quedan < costillas.n && esc >= 0) for (let k = quedan; k < costillas.n; k++) romperCostilla(j, h, k, N);
    costillas.n = quedan; costillas.escAnt = esc; costillas.rota += dt * 0.55;
    if (quedan && R() < dt * 3 * KT()) { const an = R() * 6.283; pz({ k: 'polvo', x: h.x + Math.cos(an) * 0.6, y: h.y + Math.sin(an) * 0.6, z: rnd(30, 60) * cab() / 86, vx: 0, vy: 0, vz: -rnd(8, 20), d: rnd(0.5, 0.9), c: P.hueso[3], s: 1, g: 30 }); }
  } else { costillas.n = 0; costillas.escAnt = esc; }
  // lo suelto
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t >= f.d) fxs.splice(i, 1); }
  for (let i = pzs.length - 1; i >= 0; i--) { const q = pzs[i]; q.t += dt; if (q.t > q.d) { pzs.splice(i, 1); continue; }
    if (q.k === 'humo' || q.k === 'polvo') { q.vx *= Math.exp(-2 * dt); q.vy *= Math.exp(-2 * dt); }
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; q.ang += q.va * dt;
    if (q.z < 0 && q.g > 0) { if (q.mancha && R() < 0.6) { manchar(j, q.x, q.y, rnd(0.06, 0.12)); q.mancha = false; }
      if (q.reb > 0) { q.z = 0; q.vz = -q.vz * 0.35; q.vx *= 0.5; q.vy *= 0.5; q.va *= 0.4; q.reb--; } else { q.z = 0; q.vz = 0; q.vx = 0; q.vy = 0; q.va = 0; if (q.k === 'gota') { pzs.splice(i, 1); } } } }
}

// ------------------------------------------------------------------ al soltar
function salida(j: Juego, p: any, id: string) {
  const h = j.heroe as any, [sx, sy] = [p.vx, p.vy], l = Math.hypot(sx, sy) || 1, ux = sx / l, uy = sy / l;
  if (id === 'flecha_certera') { fx({ k: 'cuerda', x: p.x, y: p.y, z: 34, d: 0.16, ux, uy }); for (let i = 0; i < 4 * KT(); i++) pz({ k: 'chispa', x: p.x, y: p.y, z: 34, vx: ux * rnd(1, 3) + rnd(-0.6, 0.6), vy: uy * rnd(1, 3) + rnd(-0.6, 0.6), vz: rnd(-10, 30), d: rnd(0.15, 0.3), c: P.oro[R() < 0.5 ? 3 : 4], g: 80 }); }
  if (id === 'virote_lastre') { for (let i = 0; i < 6 * KT(); i++) pz({ k: 'humo', x: p.x + ux * 0.2, y: p.y + uy * 0.2, z: 30, vx: ux * rnd(0.3, 1.2) + rnd(-0.4, 0.4), vy: uy * rnd(0.3, 1.2) + rnd(-0.4, 0.4), vz: rnd(4, 18), d: rnd(0.35, 0.6), c: R() < 0.5 ? P.polvo[3] : P.polvo[2], s: rr(rnd(2, 3)), g: 0 }); fx({ k: 'cuerda', x: p.x, y: p.y, z: 32, d: 0.14, ux, uy, s: 1.4 }); }
  if (id === 'espiral_huesos') { for (let i = 0; i < 5 * KT(); i++) pz({ k: 'alma', x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), z: rnd(30, 50), vx: rnd(-0.4, 0.4), vy: rnd(-0.4, 0.4), vz: rnd(10, 30), d: rnd(0.4, 0.7), c: P.alma[3], g: -10 }); }
}

// ------------------------------------------------------------------ al pegar
function golpe(j: Juego, ev: any) {
  const x = ev.x, y = ev.y, z = Math.min(56, ev.alto ?? 30) * (B() ? (ev.hab === 'rafaga_golpes' ? 1.35 : 1.15) : 1), fuerte = ev.crit || ev.mata, m = cercano(j, x, y, 0.3) ?? cercano(j, x, y, 0.9);
  let ux = ev.ux ?? 1, uy = ev.uy ?? 0; { const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; }
  const sangra = !ev.hueso;
  switch (ev.hab) {
    case 'flecha_certera': {
      fx({ k: 'mira', x, y, z, d: 0.42, s: fuerte ? 1.3 : 1 });
      fx({ k: 'clavada', x, y, z: z * rnd(0.75, 1.05), d: 1.3, ux, uy, m: { mon: m, dx: m ? x - m.x : 0, dy: m ? y - m.y : 0, tipo: 'flecha' } });
      for (let i = 0; i < 6 * KT(); i++) pz({ k: 'astilla', x, y, z, vx: -ux * rnd(0.5, 2) + rnd(-1.2, 1.2), vy: -uy * rnd(0.5, 2) + rnd(-1.2, 1.2), vz: rnd(40, 110), d: rnd(0.5, 0.9), c: i % 3 ? P.madera[3] : P.oro[3], g: 340, va: rnd(-20, 20), reb: 1 });
      if (sangra) for (let i = 0; i < (fuerte ? 9 : 5) * KT(); i++) pz({ k: 'gota', x, y, z, vx: ux * rnd(0.4, 2.2) + rnd(-0.5, 0.5), vy: uy * rnd(0.4, 2.2) + rnd(-0.5, 0.5), vz: rnd(10, 70), d: 1.4, c: P.sangre[R() < 0.5 ? 2 : 3], s: R() < 0.3 ? 2 : 1, g: 380, mancha: true });
      break; }
    case 'virote_lastre': {
      fx({ k: 'golpeSeco', x, y, z, d: 0.5, ux, uy, s: fuerte ? 1.3 : 1 });
      fx({ k: 'surcos', x, y, d: 2.6, ux, uy, sem: Math.floor(R() * 1e6) });
      fx({ k: 'clavada', x, y, z: z * 0.9, d: 1.1, ux, uy, m: { mon: m, dx: m ? x - m.x : 0, dy: m ? y - m.y : 0, tipo: 'virote' } });
      for (let i = 0; i < 12 * KT(); i++) { const an = R() * 6.283, alto = i < 4; pz({ k: 'humo', x: x + Math.cos(an) * 0.2, y: y + Math.sin(an) * 0.2, z: alto ? z * rnd(0.6, 1) : rnd(0, 8), vx: Math.cos(an) * rnd(0.5, 1.6) + ux * 1.1, vy: Math.sin(an) * rnd(0.5, 1.6) + uy * 1.1, vz: rnd(8, 26), d: rnd(0.55, 1), c: R() < 0.5 ? P.polvo[2] : P.polvo[3], s: rr(rnd(4, 7)), g: 0 }); }
      for (let i = 0; i < 7 * KT(); i++) pz({ k: 'roca', x, y, z: 4, vx: ux * rnd(0.5, 2) + rnd(-1.5, 1.5), vy: uy * rnd(0.5, 2) + rnd(-1.5, 1.5), vz: rnd(60, 140), d: rnd(0.8, 1.3), c: P.polvo[R() < 0.5 ? 1 : 2], s: R() < 0.4 ? 3 : 2, g: 420, reb: 1 });
      if (sangra) for (let i = 0; i < 4 * KT(); i++) pz({ k: 'gota', x, y, z, vx: ux * rnd(0.6, 1.8) + rnd(-0.4, 0.4), vy: uy * rnd(0.6, 1.8) + rnd(-0.4, 0.4), vz: rnd(10, 50), d: 1.4, c: P.sangre[2], s: 2, g: 380, mancha: true });
      const jj = j as any; jj.sacudida = Math.max(jj.sacudida ?? 0, 0.1);
      break; }
    case 'rafaga_golpes': {
      const st = m ? rafaga.get(m) : null, n = st && j.t - st.t < 0.7 ? st.n + 1 : 0, idx = st && j.t - st.t < 0.02 ? st.i + 1 : 0; if (m) rafaga.set(m, { n, t: j.t, i: idx }); lado = -lado; // (los golpes del mismo cuadro salen de a uno, uno tras otro)
      const k = Math.min(3, n), s = 1 + 0.22 * k + (fuerte ? 0.25 : 0);
      if (hayChoque()) rafagaChi(x, y, z * 0.95, ux, uy, idx); else fx({ k: 'puno', x, y, z: z * (0.92 + 0.08 * ((n % 3) - 1)), d: 0.3, t: -idx * 0.09, ux, uy, s, n: lado });
      if (k >= 2) fx({ k: 'aroPiso', x, y, d: 0.4, t: -idx * 0.09, s: 0.7 + 0.15 * k, m: { p: P.aire } });
      for (let i = 0; i < (3 + k * 2) * KT(); i++) pz({ k: 'polvo', x, y, z: 2, vx: rnd(-1, 1) + ux * 0.6, vy: rnd(-1, 1) + uy * 0.6, vz: rnd(10, 30), d: rnd(0.3, 0.6), c: P.polvo[3], s: 2, g: 40 });
      if (sangra && (k >= 1 || fuerte)) for (let i = 0; i < (2 + k) * KT(); i++) pz({ k: 'gota', x, y, z, vx: ux * rnd(0.6, 2) + rnd(-0.5, 0.5), vy: uy * rnd(0.6, 2) + rnd(-0.5, 0.5), vz: rnd(20, 70), d: 1.4, c: P.sangre[R() < 0.5 ? 2 : 3], s: 1, g: 380, mancha: true });
      const jj = j as any; if (k >= 2) jj.sacudida = Math.max(jj.sacudida ?? 0, 0.08 + 0.03 * k);
      break; }
    case 'espiral_huesos': {
      if (conFormaLuz()) bolaDeFuego(x, y, 23, 'sombra', { z }); // (23 dic 2026: el ánima revienta en jirones)
      fx({ k: 'chasquido', x, y, z, d: 0.24, s: 1.6 });
      const piezas = ['vert', 'astilla', 'vert'];
      for (let i = 0; i < piezas.length * KT(); i++) pz({ k: piezas[i % piezas.length] === 'vert' ? 'vertebra' : 'hueso', x, y, z, vx: ux * rnd(0, 1.6) + rnd(-1.4, 1.4), vy: uy * rnd(0, 1.6) + rnd(-1.4, 1.4), vz: rnd(50, 120), d: rnd(1.8, 2.4), c: P.hueso[3], g: 420, va: rnd(-14, 14), reb: 2, ang: R() * 6.283 });
      for (let i = 0; i < 5 * KT(); i++) { const an = (i / 5) * 6.283; pz({ k: 'alma', x: x + Math.cos(an) * 0.15, y: y + Math.sin(an) * 0.15, z: z + rnd(-6, 6), vx: Math.cos(an) * 0.8, vy: Math.sin(an) * 0.8, vz: rnd(14, 34), d: rnd(0.45, 0.8), c: R() < 0.5 ? P.alma[3] : P.alma[2], g: -10 }); }
      break; }
    case 'sol_negro': { for (let i = 0; i < 3 * KT(); i++) pz({ k: 'brasa', x, y, z, vx: rnd(-1, 1), vy: rnd(-1, 1), vz: rnd(30, 70), d: rnd(0.4, 0.7), c: P.negro[4], g: -10 }); break; }
    case 'muro_fuego': { if (R() < 0.5) for (let i = 0; i < 3 * KT(); i++) pz({ k: 'brasa', x, y, z: z * 0.5, vx: rnd(-0.6, 0.6), vy: rnd(-0.6, 0.6), vz: rnd(30, 70), d: rnd(0.3, 0.6), c: P.fuego[3], g: -10 }); break; }
  }
}

// ------------------------------------------------------------------ el Sol negro
function nuevoSol(a: any) {
  const cae = Math.max(0.05, a.retraso ?? 0.34), sem = Math.floor(R() * 1e6), n = rr(11 * KT()), llamas: number[][] = [];
  for (let i = 0; i < n; i++) { const an = hsh(sem, i) * 6.283, d = 0.35 + Math.sqrt(hsh(i, sem)) * 1.55; llamas.push([Math.cos(an) * d, Math.sin(an) * d, 16 + hsh(sem + i, 3) * 16 * (1.25 - d / 2), 13 + hsh(i, 7) * 6, hsh(i, 11) * 6.283, 0.05 + d * 0.12]); }
  const grietas: number[][][] = [];
  for (let i = 0, ng = 11; i < ng; i++) { let an = (i / ng) * 6.283 + hsh(sem, i + 40) * 0.5, x = 0, y = 0; const pts = [[0, 0]], l = 1.6 + hsh(i, sem + 2) * 1.6;
    for (let k = 0; k < 5; k++) { an += (hsh(k, i + sem) - 0.5) * 0.9; x += (Math.cos(an) * l) / 5; y += (Math.sin(an) * l) / 5; pts.push([x, y]); } grietas.push(pts); }
  soles.push({ x: a.x, y: a.y, t: 0, cae, r: a.radio ?? 4.5, dur: 4, sem, llamas, grietas });
}
function impactoSol(j: Juego, s: Sol) {
  const jj = j as any; jj.sacudida = Math.max(jj.sacudida ?? 0, 0.32); const fl = !W().__poderesDisco && llamasListas(); // (23 dic 2026: el sol muerto revienta con fuego negro simulado, su ola y el polvo del piso)
  if (fl) { bolaDeFuego(s.x, s.y, 62, 'sombra', { z: 8, luz: 0.8 }); ondaEn(s.x, s.y, s.r * 0.95, 'sombra', 0.6); polvoEn(s.x, s.y, 3.6, null, 0.8, -0.06); nubeEn(s.x, s.y, s.r * 0.6, 2.6, 'sombra', 0.45, -0.3); jj.sacudida = Math.max(jj.sacudida, 0.55); }
  for (let i = 0; i < 14 * KT(); i++) { const an = R() * 6.283, v = rnd(1.5, 4.5); pz({ k: 'roca', x: s.x + Math.cos(an) * 0.4, y: s.y + Math.sin(an) * 0.4, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(80, 200), d: rnd(1, 1.6), c: R() < 0.5 ? '#1c1418' : '#3a2a2a', s: R() < 0.4 ? 3 : 2, g: 460, reb: 1, va: rnd(-10, 10) }); }
  if (!fl) for (let i = 0; i < 16 * KT(); i++) { const an = R() * 6.283; pz({ k: 'humo', x: s.x + Math.cos(an) * 0.6, y: s.y + Math.sin(an) * 0.6, z: rnd(4, 14), vx: Math.cos(an) * rnd(1, 2.6), vy: Math.sin(an) * rnd(1, 2.6), vz: rnd(14, 40), d: rnd(0.9, 1.5), c: R() < 0.5 ? '#120810' : '#2a1820', s: rr(rnd(3, 6)), g: 0 }); }
  for (let i = 0; i < 22 * KT(); i++) { const an = R() * 6.283, v = rnd(1, 3.2); pz({ k: 'brasa', x: s.x, y: s.y, z: rnd(6, 20), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(40, 120), d: rnd(0.5, 1), c: R() < 0.4 ? P.negro[4] : R() < 0.5 ? '#a0283c' : '#5a1838', g: 120 }); }
}
function dibSol(ctx: CanvasRenderingContext2D, s: Sol, aP: AP, capa: 'piso' | 'aire' | 'llama', i = 0) {
  const [cx, cy] = aP(s.x, s.y), t = s.t, T = jRef?.t ?? 0, Lt = lote();
  if (capa === 'piso') {
    if (t < s.cae) { const u = t / s.cae; // la sombra que crece donde va a caer
      const r = 0.4 + u * 1.2; for (let y = -rr(r * 11); y <= rr(r * 11); y++) { const w = rr(r * 22.6 * Math.sqrt(Math.max(0, 1 - (y / (r * 11.3 + 0.4)) ** 2))); for (let x = -w; x < w; x += 2) if (((x >> 1) + y) & 1 || u > 0.6) Lt.r(rr(cx) + x, rr(cy) + y, 2, 1, '#0a0408', 0.32 * u); }
      Lt.pinta(ctx); return; }
    const k = t - s.cae, fin = Math.min(1, Math.max(0, (s.dur + 1.6 - k - 0.2) / 1.4));
    // el cráter quemado: un disco a trama de oscuro, más denso al centro
    const rc = 1.75 * Math.min(1, k / 0.12);
    for (let y = -rr(rc * 11.3); y <= rr(rc * 11.3); y++) { const w = rr(rc * 22.6 * Math.sqrt(Math.max(0, 1 - (y / (rc * 11.3 + 0.4)) ** 2)));
      for (let x = -w; x < w; x += 2) { const d = Math.hypot(x / 22.6, y / 11.3) / rc, hx = hsh(x + s.sem, y); if (hx < 1.15 - d) Lt.r(rr(cx) + x, rr(cy) + y, 2, 1, d < 0.45 ? '#07030a' : '#1a0e10', 0.7 * fin); } }
    // la onda oscura que corre por el piso con su filo al rojo
    if (k < 0.55) { const u = k / 0.55, r = 0.4 + (s.r * 0.95 - 0.4) * (1 - (1 - u) ** 2.2), a = 1 - u;
      // (una ola de ceniza oscura que se levanta del piso, no un aro de luz: el cuerpo negro violeta, polvo que sube encima y apenas un filo al rojo, a tramos)
      aroPiso(cx, cy, r, '#06020a', '#1e0818', '#3e0e2c', a, 3); aroPiso(cx, cy, r * 0.96, '#06020a', '#2a0c22', '#2a0c22', a * 0.7, 2);
      const nq = rr(48 * KT()); for (let q = 0; q < nq; q++) { const an = (q / nq) * 6.283 + s.sem, x = cx + Math.cos(an) * r * 22.6, y = cy + Math.sin(an) * r * 11.3, alto = 3 + hsh(q, s.sem) * 9 * (1 - u * 0.6);
        for (let z = 0; z < alto; z += 2) Lt.r(rr(x) - 1, rr(y) - 2 - z, 3, 2, z < 3 ? '#140a10' : z < 7 ? '#2e1e1c' : '#4a3a30', a * (1 - z / (alto + 2)) * 0.85);
        if (hsh(q, s.sem + 9) < 0.3) Lt.r(rr(x), rr(y) - 1, 2, 1, P.negro[4], a); } }
    // las grietas al rojo que se enfrían (de violeta encendido a marca oscura)
    const ab = Math.min(1, k / 0.25), calor = Math.max(0, 1 - k / (s.dur + 0.5));
    for (const g of s.grietas) { const tope = Math.max(1, rr((g.length - 1) * ab));
      for (let q = 0; q < tope; q++) { const [x0, y0] = g[q], [x1, y1] = g[q + 1], a0x = cx + (x0 - y0) * 16, a0y = cy + (x0 + y0) * 8, a1x = cx + (x1 - y1) * 16, a1y = cy + (x1 + y1) * 8, n = Math.max(1, rr(Math.max(Math.abs(a1x - a0x), Math.abs(a1y - a0y))));
        for (let e = 0; e <= n; e += 1) { const x = rr(a0x + ((a1x - a0x) * e) / n), y = rr(a0y + ((a1y - a0y) * e) / n), lejos = q / g.length;
          Lt.r(x - 1, y, 3, 1, '#06020a', 0.85 * fin); Lt.r(x, y, 1, 1, lejos < 0.5 * calor + 0.1 ? P.negro[4] : P.negro[3], (0.4 + 0.6 * calor) * fin * (1 - lejos * 0.5)); } } }
    Lt.pinta(ctx);
    // el resplandor de las grietas: sumado y bajo, a la mitad de día
    if (calor > 0.05) { for (const g of s.grietas) { const [x0, y0] = g[1]; Lt.r(rr(cx + (x0 - y0) * 16) - 1, rr(cy + (x0 + y0) * 8) - 1, 3, 2, '#b8301c', 0.22 * calor * luz() * fin); } Lt.pinta(ctx, true); }
    return;
  }
  if (capa === 'llama') { const k = t - s.cae; if (k < 0) return; const q = s.llamas[i], sube = Math.min(1, Math.max(0, (k - q[5]) / 0.2)), baja = Math.max(0, Math.min(1, (s.dur - k) / 0.8)); if (sube <= 0 || baja <= 0) return;
    const [bx, by] = aP(s.x + q[0], s.y + q[1]); llama(bx, by, q[2] * sube * (0.4 + 0.6 * baja), q[3], T, q[4], P.negro, 0.95, 0.8); Lt.pinta(ctx); return; }
  // en el aire: el sol que cae (el eclipse: la esfera negra, el filo de fuego de un lado, la corona de lenguas y el humo detrás)
  if (t >= s.cae + 0.1) return; const u = Math.min(1, t / s.cae), zc = 300 * (1 - u) ** 1.4, hund = t > s.cae ? (t - s.cae) / 0.1 : 0, R0 = rr(15 + 5 * u), sx = rr(cx - 46 * (1 - u)), sy = rr(cy - zc - R0 * 0.4 + hund * R0);
  for (let q = 1; q < 9; q++) { const yy = sy - q * 9 - R0, xx = sx - q * 2.6 + Math.sin(T * 6 + q) * 2; disco(xx, yy, Math.max(1, R0 * (0.7 - q * 0.05)), q < 3 ? '#1e0c1a' : '#120a12', 0.55 - q * 0.05); } // (el humo negro que deja)
  for (let q = 0; q < 16; q++) { const an = (q / 16) * 6.283 + T * 1.7, l = 3 + 4 * hsh(q, Math.floor(T * 12)), x0 = sx + Math.cos(an) * (R0 + 1), y0 = sy + Math.sin(an) * (R0 + 1); linea(x0, y0, x0 + Math.cos(an) * l, y0 + Math.sin(an) * l, q % 3 ? P.negro[3] : P.negro[4], 0.9); }
  disco(sx, sy, R0 + 1, '#3a0c18', 1); disco(sx, sy, R0, '#06020a', 1); disco(sx - 3, sy - 3, R0 * 0.62, '#100512', 1); disco(sx - 5, sy - 5, R0 * 0.3, '#1c0a1c', 1); // (la esfera apagada, con un poco de volumen)
  for (let q = 0; q < 9; q++) { const an = hsh(q, s.sem) * 6.283, d = hsh(s.sem, q) * R0 * 0.75; disco(sx + Math.cos(an) * d, sy + Math.sin(an) * d, 1 + hsh(q, 4) * 2.5, q % 3 ? '#030106' : '#2a0a18', 1); } // (manchas de ceniza en la cara del sol muerto)
  for (let q = 0; q < 4; q++) { let an = hsh(q, s.sem + 5) * 6.283, x = sx, y = sy; for (let e = 0; e < R0 * 0.8; e++) { an += (hsh(e, q + s.sem) - 0.5) * 0.8; x += Math.cos(an); y += Math.sin(an); if (Math.hypot(x - sx, y - sy) < R0 - 1) Lt.r(rr(x), rr(y), 1, 1, '#5a1022', 0.6 + 0.3 * Math.sin(T * 20 + q)); } } // (las venas que todavía laten adentro)
  for (let q = 0; q < 40; q++) { const an = -0.2 + (q / 40) * 2.6, x = sx + Math.cos(an) * R0, y = sy + Math.sin(an) * R0; Lt.r(rr(x), rr(y), q > 8 && q < 32 ? 2 : 1, 1, q > 12 && q < 28 ? P.fuego[4] : P.fuego[3], 1); } // (el filo de fuego: abajo a la derecha)
  Lt.pinta(ctx);
  for (let q = 0; q < 8; q++) { const an = 0.2 + (q / 8) * 1.8; Lt.r(rr(sx + Math.cos(an) * (R0 + 2)), rr(sy + Math.sin(an) * (R0 + 2)), 2, 2, '#c84018', 0.35 * luz()); } Lt.pinta(ctx, true);
}

// ------------------------------------------------------------------ el Cerco de llamas
function nuevoCerco(j: Juego, a: any) {
  const h = j.heroe as any, n = Math.max(14, rr((E.tactil ? 22 : 40) * (a.radio / 2.5))), pil: number[][] = [], dir = Math.atan2(h.y - a.y, h.x - a.x);
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.283 + R() * 0.05, da = Math.abs(((an - dir + 9.4248) % 6.2832) - 3.1416); // (empieza del lado del héroe y corre alrededor)
    pil.push([an, rnd(28, 48) + (R() < 0.22 ? rnd(8, 16) : 0), rnd(11, 16) * (E.tactil ? 1.3 : 1), R() * 6.283, (da / 3.1416) * 0.32, rnd(0.95, 1.06)]); }
  cercos.push({ a, x: a.x, y: a.y, r: a.radio, t: 0, dur: Math.max(1, a.dur ?? 4), pil, ox: 0, oy: 0 });
}
function dibCercoPiso(ctx: CanvasRenderingContext2D, c: Cerco, aP: AP) {
  const [cx, cy] = aP(c.x, c.y), fin = Math.min(1, Math.max(0, (c.dur + 0.8 - c.t) / 0.8)), Lt = lote();
  // la tierra quemada del borde: una banda a trama, más oscura en la línea de las llamas
  const n = E.tactil ? 60 : 110;
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.283; for (const [dr, cc, aa] of [[-0.22, '#1a100a', 0.45], [0, '#0e0806', 0.7], [0.2, '#1a100a', 0.45]] as [number, string, number][]) { const r = c.r + dr, x = cx + Math.cos(an) * r * 22.6, y = cy + Math.sin(an) * r * 11.3; if (hsh(i, dr * 10 + 3) < 0.85) Lt.r(rr(x) - 1, rr(y), 3, 1, cc, aa * fin); } }
  // la línea de brasa al pie de las llamas
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.283, q = c.pil[Math.floor((i / n) * c.pil.length)]; if (c.t < q[4]) continue; const x = cx + Math.cos(an) * c.r * 22.6, y = cy + Math.sin(an) * c.r * 11.3, lat = 0.6 + 0.4 * Math.sin((jRef?.t ?? 0) * 6 + i);
    Lt.r(rr(x), rr(y), 2, 1, hsh(i, 5) < 0.5 ? P.fuego[2] : P.fuego[3], 0.9 * lat * fin * (c.t < c.dur ? 1 : 0.4)); }
  Lt.pinta(ctx);
}

// ------------------------------------------------------------------ la Coraza de costillas
function subirCostillas(h: any) {
  for (let i = 0; i < 14 * KT(); i++) { const an = R() * 6.283, d = rnd(0.4, 0.9); pz({ k: 'polvo', x: h.x + Math.cos(an) * d, y: h.y + Math.sin(an) * d, z: 1, vx: Math.cos(an) * 0.6, vy: Math.sin(an) * 0.6, vz: rnd(14, 34), d: rnd(0.4, 0.8), c: P.hueso[2], s: 2, g: 30 }); }
  for (let i = 0; i < 8 * KT(); i++) { const an = R() * 6.283; pz({ k: 'alma', x: h.x + Math.cos(an) * 0.6, y: h.y + Math.sin(an) * 0.6, z: rnd(4, 20), vx: 0, vy: 0, vz: rnd(30, 60), d: rnd(0.6, 1), c: P.alma[3], g: -10 }); }
  fx({ k: 'aroPiso', x: h.x, y: h.y, d: 0.5, s: 0.9, m: { p: P.hueso } });
}
function romperCostilla(j: Juego, h: any, k: number, N: number) {
  const an = costillas.rota + (k / N) * 6.283, r = 1.1, x = h.x + Math.cos(an) * r, y = h.y + Math.sin(an) * r, zc = 46 * cab() / 86;
  for (let i = 0; i < 6 * KT(); i++) pz({ k: 'hueso', x, y, z: zc + rnd(-16, 16), vx: Math.cos(an) * rnd(0.3, 1.4) + rnd(-0.4, 0.4), vy: Math.sin(an) * rnd(0.3, 1.4) + rnd(-0.4, 0.4), vz: rnd(20, 70), d: rnd(1.2, 1.8), c: P.hueso[3], g: 420, va: rnd(-14, 14), reb: 1, ang: R() * 6.283 });
  for (let i = 0; i < 6 * KT(); i++) pz({ k: 'polvo', x, y, z: zc + rnd(-10, 10), vx: rnd(-0.6, 0.6), vy: rnd(-0.6, 0.6), vz: rnd(-6, 14), d: rnd(0.4, 0.7), c: P.hueso[3], s: 2, g: 20 });
  fx({ k: 'chasquido', x, y, z: zc, d: 0.2 });
  void j;
}
/** Una costilla: arco de pixel que nace abajo, se curva afuera a la altura del pecho y vuelve adentro arriba. */
function dibCostilla(h: any, aP: AP, k: number, N: number, atras: boolean) {
  const t = jRef?.t ?? 0, sube = Math.min(1, Math.max(0, (t - costillas.sube - k * 0.05) / 0.4)), Lt = lote(), K = cab() / 86;
  if (sube <= 0) return; const an0 = costillas.rota + (k / N) * 6.283, z0 = 14 * K, z1 = 80 * K, pts: [number, number, number][] = [];
  const S = 12;
  for (let q = 0; q <= S; q++) { const s = q / S; if (s > sube) break; const z = z0 + (z1 - z0) * s, r = 0.86 + 0.42 * Math.sin(Math.PI * Math.min(1, s * 1.1)) - 0.12 * s - (s > 0.78 ? (s - 0.78) * 2.2 : 0), an = an0 + 0.55 * s - 0.25,
    dx = Math.cos(an) * r, dy = Math.sin(an) * r, [px, py] = aP(h.x + dx, h.y + dy); pts.push([px, py - z, dx + dy]); }
  if (pts.length < 2) return; const frente = pts[rr(pts.length / 2)][2] > 0; if (frente === atras) return;
  const a = atras ? 0.95 : 0.8, c = atras ? P.hueso[2] : P.hueso[3], cl = atras ? P.hueso[3] : P.hueso[4];
  for (let q = 0; q < pts.length - 1; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1]; linea(x0, y0 + 1, x1, y1 + 1, P.hueso[0], a * 0.9, 4); }
  for (let q = 0; q < pts.length - 1; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1]; linea(x0, y0, x1, y1, c, a, 3); linea(x0, y0 - 1, x1, y1 - 1, cl, a * 0.85, 1); if (q % 3 === 1) lote().r(rr(x0) - 1, rr(y0) - 1, 1, 3, P.hueso[1], a * 0.8); } // (las juntas de la costilla)
  const [ex, ey] = pts[pts.length - 1], [bx, by] = pts[0]; Lt.r(rr(ex) - 1, rr(ey) - 2, 3, 3, P.hueso[0], a); Lt.r(rr(ex) - 1, rr(ey) - 2, 2, 2, cl, a); Lt.r(rr(bx) - 1, rr(by) - 1, 3, 2, P.hueso[1], a); // (los nudos de las puntas)
  if (!atras && nochePfx() > 0.3) Lt.r(rr(ex), rr(ey) - 1, 1, 1, P.alma[4], 0.6 * nochePfx());
}

// ------------------------------------------------------------------ los proyectiles de estos poderes
/** El cuerpo de los proyectiles de estos poderes (lo llama escena.ts antes que los de cada clase). */
export function proyectil7(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  const id = p.hab?.id; if (!p.deHeroe || !vivo7(id)) return false;
  if (id !== 'flecha_certera' && id !== 'virote_lastre' && id !== 'espiral_huesos') return false;
  const [ca1, sa1] = dirPant(p.vx, p.vy), S = id === 'espiral_huesos' ? 1 : ES(), ca = ca1 * S, sa = sa1 * S, st = 1 / S, nace = Math.min(1, (p.t ?? 0) / 0.05), Lt = lote(), y = py - zDe(p);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
  try {
    if (id === 'flecha_certera') { // la flecha: asta, plumas rojas y de oro, la punta de acero con su brillo
      for (let d = -11; d <= 9; d += st) Lt.r(rr(px + ca * d), rr(y + sa * d) + 1, 1, 1, P.madera[0], nace);
      for (let d = -11; d <= 7; d += st) Lt.r(rr(px + ca * d), rr(y + sa * d), 1, 1, d > -3 ? P.madera[3] : P.madera[2], nace);
      for (let d = -11; d <= -6; d += st) for (const s of [-1, 1]) { const o = d < -9 ? 2 : 1; Lt.r(rr(px + ca * d - sa * s * o), rr(y + sa * d + ca * s * o), 1, 1, s > 0 ? '#9a2414' : P.oro[3], nace); }
      for (let d = 8; d <= 11; d += st) { const w = 11 - d; Lt.r(rr(px + ca * d - sa * w * 0.6), rr(y + sa * d + ca * w * 0.6), 1, 1, P.acero[1], nace); Lt.r(rr(px + ca * d + sa * w * 0.6), rr(y + sa * d - ca * w * 0.6), 1, 1, P.acero[2], nace); Lt.r(rr(px + ca * d), rr(y + sa * d), 1, 1, d === 11 ? P.acero[4] : P.acero[3], nace); }
      Lt.pinta(ctx);
      const lat = 0.6 + 0.4 * Math.sin((p.t ?? 0) * 40); Lt.r(rr(px + ca * 11) - 1, rr(y + sa * 11) - 1, 3, 3, P.oro[4], 0.45 * lat * luz()); Lt.pinta(ctx, true);
    } else if (id === 'virote_lastre') { // el virote pesado: asta gruesa, aleta de cuero, aro de latón y la bala de plomo
      for (let d = -9; d <= 4; d += st) { Lt.r(rr(px + ca * d), rr(y + sa * d) + 1, 2, 2, P.madera[0], nace); Lt.r(rr(px + ca * d), rr(y + sa * d), 2, 1, P.madera[2], nace); }
      for (let d = -9; d <= -6; d += st) for (const s of [-1, 1]) Lt.r(rr(px + ca * d - sa * s * 2), rr(y + sa * d + ca * s * 2), 1, 1, '#5a3a20', nace);
      Lt.r(rr(px + ca * 4) - 1, rr(y + sa * 4) - 1, 3, 3, P.oro[2], nace);
      disco(px + ca * 8, y + sa * 8, 3.4, P.plomo[0], nace); disco(px + ca * 8, y + sa * 8, 2.6, P.plomo[2], nace); Lt.r(rr(px + ca * 8) - 1, rr(y + sa * 8) - 2, 2, 1, P.plomo[4], nace);
      Lt.pinta(ctx);
    } else if (aPRef) { // las vértebras: una columna que serpentea por donde pasó, unida por el hilo de alma, la de adelante más grande
      const aP = aPRef!, v = hist.get(p) ?? [[p.x, p.y, zDe(p)]], T = jRef?.t ?? 0, luzV = conFormaLuz(), n = luzV ? 8 : 5, cuerpos: [number, number, number][] = [];
      const [wx, wy] = aP(p.x, p.y), mx = px - wx, my = py - wy; // (lo que corre la mano al nacer, para toda la columna)
      for (let k = 0; k < n; k++) { const i = Math.max(0, v.length - 1 - k * 2), q = v[i]; let [qx, qy] = aP(q[0], q[1]); qx += mx; qy += my; const ond = Math.sin(T * 16 - k * 1.3) * (2 + k * 0.6); cuerpos.push([qx - sa * ond, qy - q[2] + ca * ond * 0.6, luzV ? 1.12 - k * 0.1 : 1 - k * 0.14]); }
      for (let k = 0; k < n - 1; k++) { const [x0, y0] = cuerpos[k], [x1, y1] = cuerpos[k + 1]; linea(x0, y0, x1, y1, P.alma[1], 0.8 * nace, 2); linea(x0, y0, x1, y1, P.alma[3], 0.7 * nace, 1); }
      for (let k = n - 1; k >= 0; k--) { const [x, yy, s] = cuerpos[k], g = T * 14 + k * 0.9, cg = Math.cos(g), r = 4.6 * s + 0.8; const fr = cg > 0;
        disco(x, yy + 1, r + 1, P.hueso[0], nace); disco(x, yy, r, fr ? P.hueso[3] : P.hueso[2], nace); Lt.r(rr(x) - 1, rr(yy) - rr(r) + 1, 2, 1, P.hueso[4], nace); Lt.r(rr(x) - rr(r) + 1, rr(yy), rr(r * 2) - 1, 1, P.hueso[1], nace * 0.7);
        const l = rr((6 + 3 * s) * Math.abs(Math.sin(g))) + 2; Lt.r(rr(x) - l - 1, rr(yy), l - 1, 1, P.hueso[2], nace); Lt.r(rr(x) + rr(r) + 1, rr(yy), l - 1, 1, P.hueso[2], nace); Lt.r(rr(x), rr(yy) - rr(r) - 2, 1, 2, P.hueso[3], nace); // (las apófisis)
        Lt.r(rr(x), rr(yy), 1, 1, P.alma[1], nace); }
      Lt.pinta(ctx); const [hx, hy] = cuerpos[0]; if (luzV) { const s = calaveraDeLuz(ca, sa, 1.25, 'violeta', T * 15, 0.5 + 0.5 * Math.abs(Math.sin(T * 9))); ctx.globalAlpha = nace; ctx.drawImage(s.c, Math.round(hx + ca * 5) - s.ox, Math.round(hy + sa * 5) - s.oy); ctx.globalAlpha = 1; } /* (23 dic 2026: la cabeza es la calavera del ánima, en llamas) */ else Lt.r(rr(hx) - 2, rr(hy) - 1, 1, 1, P.alma[4], 0.9 * nace); Lt.r(rr(hx) + 1, rr(hy) - 1, 1, 1, P.alma[4], 0.9 * nace); Lt.r(rr(hx) - 2, rr(hy) - 2, 5, 3, P.alma[2], 0.25 * luz() * nace); Lt.pinta(ctx, true);
    }
  } finally { ctx.restore(); }
  return true;
}
/** La estela de cada proyectil (va en el orden del mundo, apenas detrás de él). */
function estela(ctx: CanvasRenderingContext2D, p: any, aP: AP) {
  const id = p.hab?.id, v = hist.get(p); if (!v || v.length < 2) return; const Lt = lote();
  if (id === 'flecha_certera') { // el hilo de oro: recto, fino, con su canto oscuro; se apaga desde atrás
    const n = Math.min(v.length, 22), pts = v.slice(-n).map((q) => { const [x, y] = aP(q[0], q[1]); return [x, y - q[2]]; }); pts[pts.length - 1] = (() => { const [x, y] = aP(p.x, p.y); return [x, y - zDe(p)]; })();
    for (let i = 0; i < pts.length - 1; i++) { const k = (i + 1) / pts.length; linea(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, P.oro[0], 0.5 * k); linea(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], k > 0.6 ? P.oro[4] : P.oro[3], 0.85 * k); }
    Lt.pinta(ctx); return; }
  if (id === 'virote_lastre') { // el aire cortado: rayas cortas a los lados del virote y la sombra pesada en el piso
    const [x, y] = aP(p.x, p.y), [ca, sa] = dirPant(p.vx, p.vy), yy = y - zDe(p);
    for (let r = 0; r < 3; r++) { const dd = 12 + r * 7 + ((p.t ?? 0) * 90) % 7, o = r === 1 ? 0 : r === 0 ? -4 : 4; linea(x - ca * dd - sa * o, yy - sa * dd + ca * o * 0.6, x - ca * (dd + 6) - sa * o, yy - sa * (dd + 6) + ca * o * 0.6, P.aire[2], 0.5 - r * 0.1); }
    disco(x, y, 3, '#0a0806', 0.35, 0.5); Lt.pinta(ctx); return; }
  if (id === 'espiral_huesos') { // el hilo de alma por donde pasó
    const n = Math.min(v.length, 30), pts = v.slice(-n).map((q) => { const [x, y] = aP(q[0], q[1]); return [x, y - q[2]]; }), T = jRef?.t ?? 0;
    for (let i = 0; i < pts.length - 1; i++) { const k = (i + 1) / pts.length, o = Math.sin(T * 12 + i * 0.8) * 2 * k; linea(pts[i][0], pts[i][1] + o, pts[i + 1][0], pts[i + 1][1] + o, k > 0.5 ? P.alma[2] : P.alma[1], 0.6 * k); }
    Lt.pinta(ctx); return; }
}

// ------------------------------------------------------------------ los efectos sueltos
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP) {
  const u = f.t / f.d, Lt = lote();
  let [px, py] = aP(f.x, f.y);
  switch (f.k) {
    case 'cuerda': { const cy = py - f.z, [ca, sa] = dirPant(f.ux, f.uy), e = 1 - u; // el chasquido al soltar: dos rayas cortas hacia atrás y un aro chico
      for (const s of [-1, 1]) linea(px - sa * s * 4, cy + ca * s * 3, px - ca * 8 * f.s - sa * s * 7, cy - sa * 8 * f.s + ca * s * 5, f.s > 1 ? P.aire[2] : P.oro[3], e); Lt.pinta(ctx); break; }
    case 'mira': { // la mira de oro: cuatro marcas que se cierran sobre el blanco y su destello en cruz
      const cy = py - f.z, cierra = Math.min(1, u / 0.3), S = ES() * f.s, r = rr((26 - 18 * cierra) * S), a = u < 0.7 ? 1 : (1 - u) / 0.3, l = rr(5 * S);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = rr(px + dx * r), y = rr(cy + dy * r * 0.8);
        if (dx) { const x0 = dx > 0 ? x : x - l; Lt.r(x0 - 1, y - 2, l + 2, 4, P.oro[0], a * 0.9); Lt.r(x0, y - 1, l, 2, P.oro[3], a); Lt.r(x0, y - 1, l, 1, P.oro[4], a); }
        else { const y0 = dy > 0 ? y : y - l; Lt.r(x - 2, y0 - 1, 4, l + 2, P.oro[0], a * 0.9); Lt.r(x - 1, y0, 2, l, P.oro[3], a); Lt.r(x - 1, y0, 1, l, P.oro[4], a); } }
      if (cierra >= 1 && u < 0.62) { const k = (u - 0.3) / 0.32, sz = rr((7 * (1 - k) + 2) * S); Lt.r(rr(px) - sz, rr(cy), sz * 2 + 1, 1, P.oro[4], 1 - k * 0.5); Lt.r(rr(px), rr(cy) - sz, 1, sz * 2 + 1, P.oro[4], 1 - k * 0.5); Lt.r(rr(px) - 1, rr(cy) - 1, 3, 3, P.oro[4], 1 - k); }
      Lt.pinta(ctx); if (cierra >= 1 && u < 0.6) { Lt.r(rr(px) - 3, rr(cy) - 3, 7, 7, P.oro[3], 0.3 * luz()); Lt.pinta(ctx, true); } break; }
    case 'clavada': { // la flecha o el virote que queda clavado (sigue al blanco), tiembla al entrar y se apaga
      const mm = f.m?.mon; if (mm && !mm.muerto) { [px, py] = aP(mm.x + f.m.dx * 0.6, mm.y + f.m.dy * 0.6); f.x = mm.x + f.m.dx * 0.6; f.y = mm.y + f.m.dy * 0.6; }
      const [ca0, sa0] = dirPant(f.ux, f.uy), tiembla = f.t < 0.35 ? Math.sin(f.t * 70) * (1 - f.t / 0.35) * 0.25 : 0, an = Math.atan2(sa0, ca0) + tiembla, S = ES(), ca = Math.cos(an) * S, sa = Math.sin(an) * S, st = 1 / S, cy = py - f.z, a = u < 0.75 ? 1 : (1 - u) / 0.25;
      if (f.m?.tipo === 'virote') { for (let d = -10; d <= -1; d += st) { Lt.r(rr(px + ca * d), rr(cy + sa * d) + 1, 2, 1, P.madera[0], a); Lt.r(rr(px + ca * d), rr(cy + sa * d), 2, 1, P.madera[2], a); } Lt.r(rr(px - ca * 2) - 1, rr(cy - sa * 2) - 1, 3, 3, P.oro[2], a); }
      else { for (let d = -13; d <= -1; d += st) { Lt.r(rr(px + ca * d), rr(cy + sa * d) + 1, 1, 1, P.madera[0], a); Lt.r(rr(px + ca * d), rr(cy + sa * d), 1, 1, P.madera[3], a); } for (let d = -13; d <= -9; d += st) for (const s of [-1, 1]) Lt.r(rr(px + ca * d - sa * s * 2), rr(cy + sa * d + ca * s * 2), 1, 1, s > 0 ? '#9a2414' : P.oro[3], a); }
      Lt.pinta(ctx); break; }
    case 'golpeSeco': { // el lastre: el aire que revienta contra el cuerpo y el aro bajo de polvo en el piso
      const cy = py - f.z, e = 1 - u, r = rr((5 + 18 * Math.sqrt(u)) * f.s * ES());
      if (u < 0.35) for (let q = 0; q < 9; q++) { const an = (q / 9) * 6.283 + f.sem, l0 = 4 + 10 * u, l1 = l0 + 8 * ES(); linea(px + Math.cos(an) * l0, cy + Math.sin(an) * l0 * 0.8, px + Math.cos(an) * l1, cy + Math.sin(an) * l1 * 0.8, q % 2 ? P.polvo[1] : P.plomo[1], (1 - u / 0.35) * 0.9, 2); } // (la estrella oscura del golpe seco: tierra y plomo, sin luz)
      for (let q = 0; q < 14; q++) { const an = (q / 14) * 6.283; Lt.r(rr(px + Math.cos(an) * r), rr(cy + Math.sin(an) * r * 0.7), 2, 1, q % 2 ? P.aire[1] : P.aire[2], e * 0.85); }
      Lt.pinta(ctx); aroPiso(px, py, (0.3 + 1.2 * Math.sqrt(u)) * f.s, P.polvo[0], P.polvo[2], P.polvo[3], e * 0.8, 2); Lt.pinta(ctx); break; }
    case 'surcos': { // dos surcos en el piso hacia donde lo empuja, que se borran
      const a = u < 0.7 ? 0.8 : 0.8 * (1 - u) / 0.3, cre = Math.min(1, f.t / 0.25), [ca, sa] = dirPant(f.ux, f.uy);
      for (const s of [-1, 1]) { const ox = -sa * s * 4, oy = ca * s * 2; for (let d = 0; d < 30 * cre; d++) { const w = hsh(d, f.sem + s) < 0.2 ? 0 : 1; Lt.r(rr(px + ox + ca * d), rr(py + oy + sa * d), 2, 1, P.polvo[0], a * w); Lt.r(rr(px + ox + ca * d), rr(py + oy + sa * d) - 1, 2, 1, P.polvo[3], a * 0.6 * w); } }
      Lt.pinta(ctx); break; }
    case 'puno': { // el puño que llega de un lado con tres fantasmas, revienta en un aro de aire y un abanico de rayas
      const cy = py - f.z, [ca, sa] = dirPant(f.ux, f.uy), lado = f.n ?? 1, llega = Math.min(1, u / 0.3), e = u < 0.3 ? 1 : 1 - (u - 0.3) / 0.7, s = f.s;
      const ox = -ca * 22 * (1 - llega) - sa * lado * 10 * (1 - llega) * 0.7, oy = -sa * 22 * (1 - llega) + ca * lado * 6 * (1 - llega) * 0.7;
      const esp = ca < 0, fist = (x: number, y: number, a: number, fant: boolean) => puno(x, y, esp, a, fant ? '#e0a060' : null);
      if (u < 0.5) for (let g = 2; g >= 1; g--) fist(px + ox - ca * (g * 8 + 6), cy + oy - sa * (g * 8 + 6), 0.16 * (3 - g) * e, true);
      if (u < 0.55) { for (let q = -1; q <= 1; q++) linea(px + ox - ca * 8 - sa * q * 3, cy + oy - sa * 8 + ca * q * 2, px + ox - ca * 24 - sa * q * 3, cy + oy - sa * 24 + ca * q * 2, P.aire[2], 0.6 * e); fist(px + ox - ca * 6, cy + oy - sa * 6, e, false); }
      if (llega >= 1) { const k = (u - 0.3) / 0.7, r = rr((8 + 20 * Math.sqrt(k)) * s * ES() * 0.8), a2 = 1 - k;
        for (let q = 0; q < 26; q++) { const an = (q / 26) * 6.283; const x = px + ca * 4 * k + Math.cos(an) * r * 0.5, y = cy + sa * 4 * k + Math.sin(an) * r; Lt.r(rr(x) - 1, rr(y) + 1, 3, 2, P.aire[0], a2 * 0.7); Lt.r(rr(x), rr(y), 2, 2, q % 2 ? P.aire[3] : P.aire[2], a2); } // (el aro de aire, de canto: el golpe lo aplasta)
        for (let q = 0; q < 6; q++) { const an = Math.atan2(sa, ca) + (q - 2.5) * 0.42, l0 = 6 + 8 * k, l1 = l0 + 6 * s; linea(px + Math.cos(an) * l0, cy + Math.sin(an) * l0, px + Math.cos(an) * l1, cy + Math.sin(an) * l1, P.aire[3], a2 * 0.9); }
        if (k < 0.35) { const st = rr(6 * s * ES()); Lt.r(rr(px) - st, rr(cy), st * 2 + 1, 1, '#ffd9a0', 1 - k / 0.35); Lt.r(rr(px), rr(cy) - st, 1, st * 2 + 1, '#ffd9a0', 1 - k / 0.35); } }
      Lt.pinta(ctx); break; }
    case 'aroPiso': { const p = f.m?.p ?? P.aire, e = 1 - u; aroPiso(px, py, (0.3 + 1.1 * Math.sqrt(u)) * f.s, p[0], p[2], p[3], e * 0.8, 2); Lt.pinta(ctx); break; }
    case 'muerde': { // la vértebra que entra: dos medias lunas de dientes que se cierran sobre el cuerpo
      const cy = py - f.z, cierra = Math.min(1, u / 0.35), a = 1 - Math.max(0, (u - 0.5) / 0.5), r = rr(9 - 5 * cierra);
      for (let q = 0; q < 5; q++) { const x = rr(px - 6 + q * 3); Lt.r(x, rr(cy) - r, 2, 3, P.hueso[3], a); Lt.r(x, rr(cy) - r - 1, 2, 1, P.hueso[0], a); Lt.r(x + 1, rr(cy) + r - 2, 2, 3, P.hueso[3], a); Lt.r(x + 1, rr(cy) + r + 1, 2, 1, P.hueso[0], a); }
      Lt.pinta(ctx); Lt.r(rr(px) - 3, rr(cy) - 2, 7, 4, P.alma[2], 0.3 * a * luz()); Lt.pinta(ctx, true); break; }
    case 'chasquido': { const cy = py - f.z, e = 1 - u, S = f.s; for (let q = 0; q < 7; q++) { const an = (q / 7) * 6.283 + f.sem, l0 = (3 + 4 * u) * S, l1 = (6 + 8 * u) * S; linea(px + Math.cos(an) * l0, cy + Math.sin(an) * l0 * 0.8 + 1, px + Math.cos(an) * l1, cy + Math.sin(an) * l1 * 0.8 + 1, P.hueso[0], e); linea(px + Math.cos(an) * l0, cy + Math.sin(an) * l0 * 0.8, px + Math.cos(an) * l1, cy + Math.sin(an) * l1 * 0.8, q % 2 ? P.hueso[4] : P.hueso[3], e); } Lt.pinta(ctx); break; }
    case 'rastro': { const ruta = f.m.ruta as number[][], e = 1 - u, id = f.m.id, n = ruta.length; // la estela que queda cuando el proyectil se va, que se borra desde atrás
      for (let i = Math.floor(n * u); i < n - 1; i++) { const [x0, y0] = aP(ruta[i][0], ruta[i][1]), [x1, y1] = aP(ruta[i + 1][0], ruta[i + 1][1]), k = (i + 1) / n; linea(x0, y0 - ruta[i][2], x1, y1 - ruta[i + 1][2], id === 'flecha_certera' ? P.oro[3] : P.alma[2], 0.6 * k * e); }
      Lt.pinta(ctx); break; }
  }
}
function dibPz(ctx: CanvasRenderingContext2D, q: Pz, aP: AP) {
  const [px, py] = aP(q.x, q.y), u = q.t / q.d, y = py - q.z, Lt = lote(), a = u < 0.7 ? 1 : (1 - u) / 0.3;
  switch (q.k) {
    case 'gota': Lt.r(rr(px), rr(y), q.s, q.s + (q.vz < -20 ? 1 : 0), q.c, 1); break;
    case 'chispa': Lt.r(rr(px), rr(y), 1, 1, q.c, a); break;
    case 'astilla': { const l = 2, ca = Math.cos(q.ang), sa = Math.sin(q.ang); Lt.r(rr(px), rr(y), 1, 1, q.c, a); Lt.r(rr(px + ca * l), rr(y + sa * l * 0.5), 1, 1, q.c, a); break; }
    case 'hueso': { const ca = Math.cos(q.ang), sa = Math.sin(q.ang) * 0.5; // (un hueso de verdad: la caña con sus dos cabezas)
      for (let e = -3; e <= 3; e++) { Lt.r(rr(px + ca * e), rr(y + sa * e) + 1, 1, 1, P.hueso[0], a); Lt.r(rr(px + ca * e), rr(y + sa * e), 1, 1, P.hueso[3], a); }
      for (const e of [-4, 4]) { Lt.r(rr(px + ca * e) - 1, rr(y + sa * e) - 1, 2, 2, P.hueso[e > 0 ? 4 : 2], a); Lt.r(rr(px + ca * e) - 1, rr(y + sa * e) + 1, 2, 1, P.hueso[0], a); } break; }
    case 'vertebra': { const g = Math.abs(Math.cos(q.ang)); Lt.r(rr(px) - 2, rr(y) - 1, 5, 4, P.hueso[0], a); Lt.r(rr(px) - 1, rr(y) - 1, 3, 3, P.hueso[3], a); Lt.r(rr(px) - 3 - rr(g * 2), rr(y), 1 + rr(g * 2), 1, P.hueso[2], a); Lt.r(rr(px) + 2, rr(y), 1 + rr(g * 2), 1, P.hueso[2], a); break; }
    case 'roca': Lt.r(rr(px), rr(y), q.s, q.s, q.c, a); Lt.r(rr(px), rr(y), q.s, 1, '#6a5a4a', a * 0.6); break;
    case 'polvo': { const s = rr(q.s * (1 + u)); Lt.r(rr(px) - (s >> 1), rr(y) - (s >> 1), s, s, q.c, 0.55 * (1 - u)); break; }
    case 'humo': { const s = rr(q.s * (1 + u * 1.2)); disco(px, y, s, q.c, 0.5 * (1 - u) * (u < 0.15 ? u / 0.15 : 1)); break; }
    case 'brasa': Lt.r(rr(px), rr(y), 1, u < 0.3 ? 2 : 1, q.c, a); break;
    case 'alma': Lt.r(rr(px + Math.sin(q.t * 9 + q.x * 7) * 2), rr(y), 1, u < 0.4 ? 2 : 1, q.c, a * 0.9); break;
  }
}

/** Lo de estos siete en el orden del mundo. */
export function items7(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  const out: Item[] = []; jRef = j; aPRef = aP;
  if (W().__poderesViejos7 || W().__sinPoderesVivos || W().__sinMateria) return out;
  const h = j.heroe as any;
  for (const f of fxs) { if (f.t < 0) continue; const pr = f.x + f.y, plano = f.k === 'surcos' || f.k === 'aroPiso';
    out.push({ que: f.k, mo: 'poderes7', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + pr + 0.52 : pr + (f.k === 'clavada' ? 0.06 : f.k === 'mira' || f.k === 'puno' ? 0.5 : 0.12), draw: () => dibFx(ctx, f, aP) }); }
  // las piezas en cubetas de media casilla (lo del piso con lo plano)
  const cub = new Map<number, Pz[]>(); for (const q of pzs) { if (q.t < 0) continue; const k = Math.floor((q.x + q.y) * 2); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
  for (const [k, v] of cub) out.push({ ax: v[0].x, ay: v[0].y, prof: k / 2 + 0.25, draw: () => { for (const q of v) dibPz(ctx, q, aP); lote().pinta(ctx); } });
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id; if (!p.deHeroe || !vivo7(id) || !hist.has(p)) continue; out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.065, draw: () => estela(ctx, p, aP) }); }
  for (const s of soles) { out.push({ ax: s.x, ay: s.y, prof: -1e6 + s.x + s.y + 0.55, draw: () => dibSol(ctx, s, aP, 'piso') });
    if (s.t < s.cae + 0.1) out.push({ ax: s.x, ay: s.y, prof: s.x + s.y + 1.2, draw: () => dibSol(ctx, s, aP, 'aire') });
    s.llamas.forEach((q, i) => out.push({ ax: s.x + q[0], ay: s.y + q[1], prof: s.x + q[0] + s.y + q[1] + 0.05, draw: () => dibSol(ctx, s, aP, 'llama', i) })); }
  for (const c of cercos) { out.push({ ax: c.x, ay: c.y, prof: -1e6 + c.x + c.y + 0.5, draw: () => dibCercoPiso(ctx, c, aP) });
    const T = j.t, fin = Math.min(1, Math.max(0, (c.dur + 0.3 - c.t) / 0.6));
    for (const q of c.pil) { const x = c.x + Math.cos(q[0]) * c.r * q[5], y = c.y + Math.sin(q[0]) * c.r * q[5];
      out.push({ ax: x, ay: y, prof: x + y + 0.04, draw: () => { const sube = Math.min(1, Math.max(0, (c.t - q[4]) / 0.22)); if (sube <= 0 || fin <= 0) return; const [bx, by] = aP(x, y), fb = Math.min(1, fin * 1.2) * Math.min(1, sube * 2); for (let b = 0; b < 3; b++) { const w = rr(q[2] * 1.5) - b * 4; lote().r(rr(bx - w / 2), rr(by) - 2 - b * 2, w, 2, P.fuego[b + 1], fb); } // (la franja baja que une las lenguas: el muro no se corta)
        llama(bx, by, q[1] * (sube < 1 ? 0.4 + 0.9 * sube : 1) * (0.35 + 0.65 * fin), q[2], T, q[3], P.fuego, 1, 0.9); lote().pinta(ctx);
        lote().r(rr(bx) - 2, rr(by) - 10, 4, 8, P.fuego[4], 0.16 * luz() * fin); lote().pinta(ctx, true); } }); } }
  if (costillas.n > 0 && !h.muerto && vivo7('armadura_hueso')) { const N = E.tactil ? 6 : 8;
    for (let k = 0; k < costillas.n; k++) { out.push({ ax: h.x, ay: h.y, rodea: { r: 0.8, lado: -1 }, prof: h.x + h.y - 0.04, draw: () => { dibCostilla(h, aP, k, N, true); lote().pinta(ctx); } });
      out.push({ ax: h.x, ay: h.y, rodea: { r: 0.8, lado: 1 }, prof: h.x + h.y + 0.04, draw: () => { dibCostilla(h, aP, k, N, false); lote().pinta(ctx); } }); } }
  return out;
}

/** Su luz (en puntos de pantalla), para luces.ts. */
export function luces7(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = []; if (W().__poderesViejos7 || W().__sinPoderesVivos || W().__sinMateria) return out;
  const L0 = 0.55 + 0.45 * nochePfx();
  for (const s of soles) { const [x, y] = aP(s.x, s.y), k = s.t - s.cae;
    if (k < 0) out.push({ x, y, h: 120 * (1 - s.t / s.cae), r: 70, c: [200, 70, 40], k: 0.25 * L0 });
    else { const g = Math.max(0, 1 - k / 0.45); out.push({ x, y, h: 20, r: 90 + 90 * g, c: [210, 60, 50], k: (0.18 + 0.4 * g) * L0 * Math.max(0, Math.min(1, (s.dur - k) / 1.2 + 0.2)) }); } }
  for (const c of cercos) { if (c.t > c.dur + 0.3) continue; const fin = Math.min(1, Math.max(0, (c.dur + 0.3 - c.t) / 0.6)), n = 6; for (let i = 0; i < n; i++) { const an = (i / n) * 6.283, [x, y] = aP(c.x + Math.cos(an) * c.r, c.y + Math.sin(an) * c.r); out.push({ x, y, h: 22, r: 70, c: [255, 120, 40], k: 0.34 * fin * L0 * Math.min(1, c.t / 0.3) }); } }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id; if (!p.deHeroe || !vivo7(id)) continue; const [x, y] = aP(p.x, p.y);
    if (id === 'espiral_huesos') out.push({ x, y, h: zDe(p), r: 30, c: [150, 100, 230], k: 0.12 * L0 });
    if (id === 'flecha_certera') out.push({ x, y, h: 34, r: 26, c: [255, 210, 120], k: 0.16 * L0 }); }
  for (const f of fxs) if (f.k === 'mira' && f.t < 0.25) { const [x, y] = aP(f.x, f.y); out.push({ x, y, h: f.z, r: 34, c: [255, 210, 120], k: 0.3 * (1 - f.t / 0.25) * L0 }); }
  return out;
}
(window as any).__poderes7 = { fxs, pzs, soles, cercos, costillas };
((window as any).__limpiadores ??= []).push(() => { fxs.length = pzs.length = soles.length = cercos.length = 0; vivos.clear(); costillas.n = costillas.max = costillas.escAnt = 0; });
