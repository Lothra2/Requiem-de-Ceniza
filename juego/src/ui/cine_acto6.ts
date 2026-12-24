// El cierre del acto 6, «La Campana calló» (unos 72 s): la Abadesa de la Sal, atada a la campana mayor de Ysmeral, toca por última
// vez y el bronce se raja; el mar vuelve de golpe a su lugar y levanta el barco de Oyá; en el brazo del héroe la Marca calla un
// momento y vuelve a latir con otra voz, más vieja y con sed; el cielo se rompe como un vidrio sobre la costa y detrás hay escalones
// de oro; arriba, Aun-Saar abre la boca que tiene en el pecho y dice el nombre del héroe; la cámara sube por la Escalera al Trono.
// Cartel del acto 7. Ver ui/director.ts. Canon: CLAUDE.md, "Historia y canon" (sin Ozmaren tira el dios directo, la voz de la Marca
// cambia de dueño).
import { ctx, W, H, RES } from '../nucleo/lienzo';
import { aPant } from '../render/escena';
import { libreCerca, type Zona } from '../mundo/zona';
import { estallido } from '../render/brasa_cine';
import { finalDe } from '../juego/historia';
import { textoGotico, medirGotico } from './texto_gotico';
import { type Guion, type Toma, type Texto, type EstadoToma } from './director';
import { caeRayo, fogonazo, golpeFinal, salpica } from './cine_fuegos';
import { polvoEn } from '../render/llamas';
import { aunListo } from '../render/aun_vivo';
import { aunDe } from '../render/aun_escena';
import { CieloRoto } from '../render/cielo_roto';
import { MarEntra } from '../render/cine_mar';
import { acc } from '../nucleo/accesible';
import { ondaAire } from '../render/aire';
import { linea, anclaJefe, anclaSalida, anclaAgua, despejarPiezas, despejarPies, vez, ceniza, columnaDe, cartel, latido } from './cine_kit';
const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(6, n, t0, t1, o);
const lucesDe = (e: EstadoToma): any[] | null => ((e.j as any)?.lucesCine as any[] | undefined) ?? null;
const ORO: [number, number, number] = [236, 196, 120];
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------ la Campana
/** Los aros de agua que echa cada tañido por el piso (lo plano del piso), hasta que calla. */
function arosTanido(e: EstadoToma, tl: number, hasta: number) {
  const [cx, cy] = aPant(e.ax, e.ay);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let k = 0; k < 6; k++) {
    const t0 = 0.3 + k * 1.15; if (t0 > hasta) break; const u = tl - t0; if (u < 0 || u > 2.4) continue;
    const r = 10 + u * 70, a = (1 - u / 2.4) * 0.7;
    for (let s = 0; s < 120; s++) { const an = (s / 120) * Math.PI * 2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.5; ctx.globalAlpha = a * (0.6 + 0.4 * hash(s + k * 7)); ctx.fillStyle = s % 3 ? '#8ec4c8' : '#d6eef0'; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); }
  }
  ctx.restore();
}
/** La grieta blanca que corre por el bronce de arriba abajo cuando la Abadesa cae (sobre su cuerpo, a pixel), y la sal que se le suelta. */
function grietaBronce(e: EstadoToma, tl: number, t0: number) {
  const u = Math.min(1, Math.max(0, (tl - t0) / 0.5)); if (u <= 0) return;
  const m = e.actores.get('abadesa') as any; if (!m) return;
  const [px, py] = aPant(m.x, m.y); let x = px - 2, y = py - 46;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let s = 0; s < 36 * u; s++) { x += (hash(s) - 0.5) * 2.4 + (s % 9 < 4 ? 0.5 : -0.5); y += 1; ctx.fillStyle = '#1a1210'; ctx.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); ctx.fillStyle = s > 36 * u - 4 ? '#ffffff' : '#e8f2f0'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  ctx.restore();
}
/** La sal: escamas blancas que se le caen a la Abadesa y quedan en el piso (es de sal, como su estatua del arrecife). */
function salAbadesa(e: EstadoToma, x: number, y: number, n: number, dt: number) {
  if (!e.j) return;
  for (let i = 0; i < n; i++) if (Math.random() < dt * 30) e.j.particulas.push({ x: x + (Math.random() - 0.5) * 1.4, y: y + (Math.random() - 0.5) * 1.4, z: 30 + Math.random() * 70, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: -4 - Math.random() * 8, t: 0, dur: 1.8 + Math.random(), color: Math.random() < 0.6 ? '#e8ece8' : '#b8c4c4', tam: 1 + Math.random(), grav: 40, tipo: 'ceniza' } as any);
}

// ------------------------------------------------------------------ el mar que vuelve
/** El agua que vuelve por la arena: una lámina oscura con su línea de espuma que entra desde adelante y rodea el casco (lo plano). */
let marN: { q: MarEntra; c: HTMLCanvasElement; g: CanvasRenderingContext2D; im: ImageData } | null = null;
function marVuelve(e: EstadoToma, tl: number) {
  if ((window as any).__marViejo) { marViejo(e, tl); return; }
  const m = ctx.getTransform().inverse(), a = m.transformPoint(new DOMPoint(0, 0)), b = m.transformPoint(new DOMPoint(ctx.canvas.width, ctx.canvas.height)), x0 = Math.floor(a.x), y0 = Math.floor(a.y), LW = Math.ceil(b.x) - x0 + 1, LH = Math.ceil(b.y) - y0 + 1;
  if (!marN || marN.q.W !== LW || marN.q.H !== LH) { const q = new MarEntra(LW, LH, { l: 0, s: 0.5, ls: 7.6, ss: 2.1 }), c = document.createElement('canvas'); c.width = LW; c.height = LH; marN = { q, c, g: c.getContext('2d')!, im: new ImageData(q.px as any, LW, LH) }; }
  const [cx, cy] = aPant(e.ax, e.ay); if (!marN.q.pinta(tl - 0.6, Math.round(cx) - x0, Math.round(cy) - y0)) return;
  marN.g.putImageData(marN.im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(marN.c, x0, y0); ctx.restore();
}
function marViejo(e: EstadoToma, tl: number) {
  const u = Math.min(1, Math.max(0, (tl - 0.6) / 5.2)), s = 1 - (1 - u) ** 2; if (s <= 0) return;
  const [cx, cy] = aPant(e.ax, e.ay), a = { x: cx - 900, y: cy - 300 }, b = { x: cx + 900, y: cy + 240 };
  const yf = b.y - (b.y - a.y) * 0.95 * s;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(10,26,34,0.82)'; ctx.fillRect(a.x, yf, b.x - a.x, b.y - yf + 2);
  for (let x = Math.floor(a.x); x < b.x; x++) {
    const o = Math.sin(x * 0.13 + tl * 4) * 2 + Math.sin(x * 0.041 - tl * 2) * 3;
    ctx.fillStyle = Math.sin(x * 1.3 + tl * 7) > -0.2 ? '#c8e0e4' : '#6a9aa4'; ctx.fillRect(x, Math.round(yf + o), 1, 2);
    if (Math.sin(x * 0.37 + tl * 3) > 0.7) { ctx.fillStyle = 'rgba(200,224,228,0.55)'; ctx.fillRect(x, Math.round(yf + o) + 3, 1, 3); }
  }
  // las ondas sobre la lámina
  for (let k = 0; k < 60; k++) { const x = a.x + hash(k) * (b.x - a.x), y = yf + 6 + hash(k + 40) * (b.y - yf); if (y > b.y) continue; ctx.fillStyle = 'rgba(120,160,170,0.35)'; ctx.fillRect(Math.round(x + Math.sin(tl * 2 + k) * 3), Math.round(y), 6, 1); }
  ctx.restore();
}

// ------------------------------------------------------------------ la Marca que cambia de dueño
/** La luz de la Marca en el brazo: roja y latiendo, se para, y vuelve en oro reseco, más lenta y honda. */
function marcaDueno(e: EstadoToma, tl: number, hx: number, hy: number) {
  const Ls = lucesDe(e); if (!Ls) return;
  const PARA = 2.6, VUELVE = 3.8;
  let c: [number, number, number], k: number;
  if (tl < PARA) { c = [255, 50, 24]; k = 0.3 + 0.7 * latido(tl); }
  else if (tl < VUELVE) { c = [255, 50, 24]; k = Math.max(0, 0.3 * (1 - (tl - PARA) / 0.3)); }
  else { const f = Math.min(1, (tl - VUELVE) / 0.8); c = [Math.round(255 - 30 * f), Math.round(50 + 140 * f), Math.round(24 + 80 * f)]; k = f * (0.35 + 0.75 * latido((tl - VUELVE) * 0.7)); }
  Ls.push({ id: 'marca', x: e.ax + hx + 0.15, y: e.ay + hy + 0.3, z: 26, r: 160, c, k, sinSombra: false });
}

// ------------------------------------------------------------------ el cielo que se rompe
/**
 * El cielo de lo alto del cuadro (como la raja del acto 4: el isométrico no mira arriba) que se raja como un vidrio desde un punto,
 * todo a pixel en su propio lienzo (a puntos del dibujo, pegado sin suavizar): grietas quebradas de 2 o 3 puntos que se ramifican
 * sin orden, con el filo de oro de un lado y la sombra del otro; los pedazos entre grietas se sueltan y caen girando sobre el mar
 * con su canto claro y su reflejo; y por los huecos la luz de oro con tramos de losas de mármol de canto dorado que suben en
 * perspectiva y se pierden en la luz.
 */
// (rehecho: el vidrio se raja en tramos RECTOS quebrados en ángulo, radiales desde el punto y anillos que los cortan, gruesos cerca
//  y finos lejos; los pedazos del medio caen girando y destellan; por el hueco domina la escalera de oro en caracol hacia la luz)
interface Vidrio { rad: [number, number][][]; largo: number[]; ramas: [number, number][][]; anillos: ([number, number][] | null)[][]; celdas: { poli: [number, number][]; anillo: number; t0: number; sem: number; cae: boolean }[] }
let lienzoCielo: { c: HTMLCanvasElement; g: CanvasRenderingContext2D; f: HTMLCanvasElement; fg: CanvasRenderingContext2D } | null = null;
let vidrio: Vidrio | null = null;
const NR = 14, RADIOS = [0, 18, 40, 68, 104, 150];
/** Se pinta a puntos de 2 del dibujo: el grano del pixel art, no líneas finas de vector. */
const PX = 2;
function armarVidrio(): Vidrio {
  let sem = 23; const rnd = () => { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; };
  const ang = Array.from({ length: NR }, (_, i) => (i / NR) * Math.PI * 2 + (rnd() - 0.5) * 0.36);
  // los radiales: rectos de anillo a anillo y quebrados en cada uno; no todos llegan igual de lejos
  const rad: [number, number][][] = ang.map((a0) => { let a = a0; return RADIOS.map((r, k) => { if (k) a += (rnd() - 0.5) * 0.3; const rr = r * (k ? 0.84 + rnd() * 0.32 : 0); return [Math.cos(a) * rr, Math.sin(a) * rr * 0.62] as [number, number]; }); });
  const largo = ang.map(() => 3 + Math.floor(rnd() * 3));
  // astillas: tramos cortos que salen de un quiebre en ángulo (35 a 60 grados), rectos
  const ramas: [number, number][][] = [];
  rad.forEach((R, i) => { for (let k = 2; k < largo[i]; k++) if (rnd() < 0.5) { const [x, y] = R[k], an = Math.atan2(y / 0.62, x) + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.45), L = 12 + rnd() * 22, m = 0.45 + rnd() * 0.2; const p1: [number, number] = [x + Math.cos(an) * L * m, y + Math.sin(an) * L * m * 0.62], an2 = an + (rnd() - 0.5) * 0.5; ramas.push([[x, y], p1, [p1[0] + Math.cos(an2) * L * (1 - m), p1[1] + Math.sin(an2) * L * (1 - m) * 0.62]]); } });
  // los anillos: tramos rectos con un quiebre entre dos radiales vecinos; cerca casi todos, lejos sueltos
  const anillos = RADIOS.map((_, k) => ang.map((_, i) => {
    const j = (i + 1) % NR; if (!k || k > Math.min(largo[i], largo[j]) || rnd() > (k <= 2 ? 1 : k === 3 ? 0.7 : 0.4)) return null;
    const A = rad[i][k], B = rad[j][k], m: [number, number] = [(A[0] + B[0]) / 2 * (1.02 + (rnd() - 0.5) * 0.16) + (rnd() - 0.5) * 4, (A[1] + B[1]) / 2 * (1.02 + (rnd() - 0.5) * 0.16)]; return [A, m, B] as [number, number][];
  }));
  // los pedazos: entre dos radiales y dos anillos; caen los de adentro y algunos del tercer anillo (el hueco queda dentado)
  const celdas: Vidrio['celdas'] = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < NR; i++) {
    const j = (i + 1) % NR, ext = anillos[k + 1][i] ?? [rad[i][k + 1], rad[j][k + 1]], int = k ? anillos[k][i] ?? [rad[i][k], rad[j][k]] : [rad[i][0]];
    celdas.push({ poli: [...int, ...ext.slice().reverse()], anillo: k, t0: k * 0.5 + rnd() * 0.5, sem: i * 7 + k * 31, cae: k < 2 || rnd() < 0.55 });
  }
  return { rad, largo, ramas, anillos, celdas };
}
/** Un tramo recto a pixel, de `w` puntos, con la sombra abajo y el filo (de oro cuando ya hay luz detrás) arriba. */
function tramo(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, oro: boolean, k = 1) {
  const L = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let s2 = 0; s2 <= L * k; s2++) {
    const X = Math.round(x0 + (x1 - x0) * s2 / L), Y = Math.round(y0 + (y1 - y0) * s2 / L);
    g.fillStyle = '#010204'; g.fillRect(X, Y + 1, w, w);
    g.fillStyle = w > 1 ? '#8fa4bc' : '#6c809a'; g.fillRect(X, Y, w, w);
    g.fillStyle = oro ? '#ffcf70' : '#dfe9f6'; g.fillRect(X, Y, w, 1);
    if (w > 2 && s2 % 3 === 0) { g.fillStyle = oro ? '#fff4cc' : '#ffffff'; g.fillRect(X, Y, 1, 1); }
  }
}
const gruesoDe = (d: number, E2: number) => (d < 30 * E2 ? 3 : d < 70 * E2 ? 2 : 1);
let cieloN: { q: CieloRoto; c: HTMLCanvasElement; g: CanvasRenderingContext2D; im: ImageData; hz: HTMLCanvasElement[]; HV: number } | null = null;
/** El lienzo del cielo nuevo (`render/cielo_roto.ts`), a puntos de 2 del dibujo y del tamaño de la pantalla: se arma una vez por tamaño. */
function cieloDe() {
  const m = ctx.getTransform().inverse(), a = m.transformPoint(new DOMPoint(0, 0)), b = m.transformPoint(new DOMPoint(ctx.canvas.width, ctx.canvas.height)), LW = Math.ceil((b.x - a.x) / PX), HV = Math.ceil((b.y - a.y) / PX);
  if (!cieloN || cieloN.q.W !== LW || cieloN.HV !== HV) {
    const q = new CieloRoto(LW, Math.round(HV * 0.6), HV), c = document.createElement('canvas'); c.width = LW; c.height = HV; const g = c.getContext('2d')!;
    const hz = q.haz.map((d) => { const l = document.createElement('canvas'); l.width = LW; l.height = HV; const lg = l.getContext('2d')!, im = lg.createImageData(LW, HV); im.data.set(d); lg.putImageData(im, 0, 0); return l; });
    cieloN = { q, c, g, im: new ImageData(q.px as any, LW, HV), hz, HV };
  }
  return { ...cieloN, a };
}
/** Los relámpagos que encienden las nubes por dentro: a los 0,6 y 1,6 s (con los que caen al mar). */
const rayoEn = (tl: number) => { let v = 0, x = 0.45; for (const [t, q] of [[0.6, 0.4], [1.6, 0.58]]) { const u = tl - t; if (u < 0 || u > 0.9) continue; const k = (u < 0.07 ? 1 : u < 0.13 ? 0.25 : Math.exp(-(u - 0.13) * 6)) * (acc.destellos ? 1 : 0.4); if (k > v) { v = k; x = q; } } return [v, x]; };
function cieloRoto(e: EstadoToma, tl: number) {
  if ((window as any).__cieloViejo) { cieloViejo(e, tl); return; }
  const { q, c, g, im, hz, a } = cieloDe(), [ry, rx] = rayoEn(tl), t = tl * 1.0; q.pinta(t, ry, rx); g.putImageData(im, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false; const ab = Math.min(1, Math.max(0, (tl - CieloRoto.REVIENTA) / 0.7)); ctx.globalAlpha = Math.min(1, tl / 0.4); ctx.drawImage(c, a.x, a.y, c.width * PX, c.height * PX);
  // los haces, por encima del mar: dos juegos que se cruzan despacio
  if (ab > 0) { ctx.globalCompositeOperation = 'lighter'; for (const [i, l] of hz.entries()) { ctx.globalAlpha = ab * (0.62 + 0.3 * Math.sin(tl * 0.9 + i * 2.6)); ctx.drawImage(l, a.x, a.y, l.width * PX, l.height * PX); } }
  ctx.restore();
}
/** El punto del mundo (respecto del ancla) que cae en un punto del lienzo del cielo. */
function delCielo(e: EstadoToma, x: number, y: number): [number, number] { const { a } = cieloDe(), [px, py] = aPant(e.ax, e.ay), X = a.x + x * PX - px, Y = a.y + y * PX - py; return [(X / 16 + Y / 8) / 2, (Y / 8 - X / 16) / 2]; }
function cieloViejo(e: EstadoToma, tl: number) {
  const m = ctx.getTransform().inverse(), a = m.transformPoint(new DOMPoint(0, 0)), b = m.transformPoint(new DOMPoint(ctx.canvas.width, ctx.canvas.height));
  const LW = Math.ceil((b.x - a.x) / PX), LH = Math.ceil(((b.y - a.y) * 0.56) / PX), cx = Math.round(LW * 0.52), cy = Math.round(LH * 0.6), E2 = Math.max(0.5, LW / 340);
  if (!lienzoCielo) { const c = document.createElement('canvas'), f = document.createElement('canvas'); lienzoCielo = { c, g: c.getContext('2d')!, f, fg: f.getContext('2d')! }; }
  const { c, g, f, fg } = lienzoCielo; if (c.width !== LW || c.height !== LH) { c.width = f.width = LW; c.height = f.height = LH; }
  const V = (vidrio ??= armarVidrio()), P = (p: [number, number]): [number, number] => [cx + p[0] * E2, cy + p[1] * E2];
  const raja = Math.max(0, (tl - 0.5) / 1.8), cae = Math.max(0, tl - 3.0);
  g.clearRect(0, 0, LW, LH); g.imageSmoothingEnabled = false;
  { const gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, 'rgba(4,6,12,1)'); gr.addColorStop(0.8, 'rgba(10,16,28,0.9)'); gr.addColorStop(1, 'rgba(10,16,28,0)'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH); }
  const caida = (cl: Vidrio['celdas'][0]) => (cl.cae ? cae - cl.t0 : -1);
  const huecas = V.celdas.filter((cl) => caida(cl) > 0);
  // las grietas: los radiales corren desde el punto; los anillos y las astillas aparecen cuando el radial pasa por ahí
  const oro = cae > 0, frente = raja * (RADIOS.length - 1);
  V.rad.forEach((R, i) => {
    const lleg = frente * (0.8 + 0.35 * hash(i));
    for (let k = 1; k <= V.largo[i]; k++) { const kk = Math.min(1, lleg - (k - 1)); if (kk <= 0) break; const [x0, y0] = P(R[k - 1]), [x1, y1] = P(R[k]); tramo(g, x0, y0, x1, y1, gruesoDe(Math.hypot(x0 - cx, y0 - cy), E2), oro || (i + k) % 3 === 0, kk); }
  });
  V.anillos.forEach((fila, k) => fila.forEach((tr) => { if (!tr) return; const kk = Math.min(1, (frente - k - 0.3) * 1.6); if (kk <= 0) return; const d = Math.hypot(tr[0][0], tr[0][1]) * E2, w = Math.max(1, gruesoDe(d, E2) - 1); tramo(g, ...P(tr[0]), ...P(tr[1]), w, oro, kk); tramo(g, ...P(tr[1]), ...P(tr[2]), w, oro, kk); }));
  V.ramas.forEach((r, i) => { const kk = Math.min(1, frente - 2.2 - hash(i + 40)); if (kk <= 0) return; tramo(g, ...P(r[0]), ...P(r[1]), 1, oro, kk); tramo(g, ...P(r[1]), ...P(r[2]), 1, oro, kk); });
  if (huecas.length) {
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1; fg.clearRect(0, 0, LW, LH); fg.imageSmoothingEnabled = false;
    // la luz de atrás: el punto blanco arriba, el oro y el fondo pardo hondo
    const lx = cx + 2 * E2, ly = cy - 22 * E2, gl = fg.createRadialGradient(lx, ly, 0, lx, ly, 120 * E2); gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.08, '#fff0c0'); gl.addColorStop(0.3, '#e8a840'); gl.addColorStop(0.65, '#7a4612'); gl.addColorStop(1, '#1c0c04'); fg.fillStyle = gl; fg.fillRect(0, 0, LW, LH);
    // la escalera de oro: losas grandes en caracol que suben hacia la luz, a contraluz (oscuras con el canto de oro encendido); la
    // más cercana abajo y grande, las de arriba chicas y perdidas en la luz
    const N = 26;
    for (let k = N - 1; k >= 0; k--) {
      const u = k / N, an = 1.9 + u * Math.PI * 3.1, rr = (40 - 34 * u) * E2;
      const x = Math.round(lx + Math.cos(an) * rr), y = Math.round(ly + 58 * E2 * (1 - u) ** 1.2 + Math.sin(an) * rr * 0.34);
      const w = Math.max(2, Math.round(20 * E2 * (1 - u * 0.8))), h = Math.max(1, Math.round(w * 0.42)), gr2 = Math.max(1, Math.round(w * 0.24)), niebla = Math.min(0.85, u * u * 0.9);
      fg.globalAlpha = 1;
      fg.fillStyle = '#1c1008'; fg.beginPath(); fg.moveTo(x - w, y); fg.lineTo(x, y + h); fg.lineTo(x, y + h + gr2); fg.lineTo(x - w, y + gr2); fg.closePath(); fg.fill();
      fg.fillStyle = '#3c2814'; fg.beginPath(); fg.moveTo(x + w, y); fg.lineTo(x, y + h); fg.lineTo(x, y + h + gr2); fg.lineTo(x + w, y + gr2); fg.closePath(); fg.fill();
      fg.fillStyle = '#7a6448'; fg.beginPath(); fg.moveTo(x - w, y); fg.lineTo(x, y - h); fg.lineTo(x + w, y); fg.lineTo(x, y + h); fg.closePath(); fg.fill();
      // (el mármol de arriba con su veta; el canto de atrás, el que mira a la luz, encendido de oro; los de adelante en oro apagado)
      fg.fillStyle = '#9a8464'; fg.fillRect(x - Math.round(w * 0.5), y - 1, Math.round(w * 0.6), 1);
      for (let i = 0; i <= w; i++) { const dy = Math.round((i / w) * h); fg.fillStyle = '#ffd880'; fg.fillRect(x - w + i, y - dy, 1, 1); fg.fillRect(x + w - i, y - dy, 1, 1); fg.fillStyle = '#a87428'; fg.fillRect(x - w + i, y + dy, 1, 1); fg.fillRect(x + w - i, y + dy, 1, 1); }
      if (niebla > 0.02) { fg.globalAlpha = niebla; fg.fillStyle = '#ffe8b0'; fg.beginPath(); fg.moveTo(x - w - 1, y); fg.lineTo(x, y - h - 1); fg.lineTo(x + w + 1, y); fg.lineTo(x + w + 1, y + gr2); fg.lineTo(x, y + h + gr2 + 1); fg.lineTo(x - w - 1, y + gr2); fg.closePath(); fg.fill(); }
    }
    fg.globalAlpha = 1;
    fg.globalCompositeOperation = 'destination-in'; fg.beginPath();
    for (const cl of huecas) { cl.poli.forEach((p, i) => { const [X, Y] = P(p); i ? fg.lineTo(Math.round(X), Math.round(Y)) : fg.moveTo(Math.round(X), Math.round(Y)); }); fg.closePath(); }
    fg.fillStyle = '#000'; fg.fill(); fg.globalCompositeOperation = 'source-over';
    g.drawImage(f, 0, 0);
  }
  if (tl > 0.3 && !huecas.length) { g.fillStyle = '#ffffff'; g.fillRect(cx - 1, cy - 1, 3, 3); }
  // los pedazos que caen: vidrio del cielo, con el canto claro y un reflejo; giran (se ponen de canto y vuelven) y destellan
  for (const cl of V.celdas) {
    const u = caida(cl); if (u <= 0 || u > 3.6) continue;
    const mx = cl.poli.reduce((q, p) => q + p[0], 0) / cl.poli.length, my = cl.poli.reduce((q, p) => q + p[1], 0) / cl.poli.length;
    const giro = u * (hash(cl.sem) - 0.5) * 3.4, vuelta = Math.cos(u * (2.2 + hash(cl.sem + 1) * 2) + hash(cl.sem + 2) * 6), esc = Math.max(0.3, 1 - u * 0.16);
    const X = Math.round(cx + mx * E2 * (1 + u * 0.35)), Y = Math.round(cy + my * E2 + (u * u * 30 + u * 6) * E2);
    g.save(); g.translate(X, Y); g.rotate(giro); g.scale(esc * Math.max(0.12, Math.abs(vuelta)), esc);
    g.beginPath(); cl.poli.forEach(([x, y], i) => (i ? g.lineTo((x - mx) * E2, (y - my) * E2) : g.moveTo((x - mx) * E2, (y - my) * E2))); g.closePath();
    g.fillStyle = vuelta > 0 ? 'rgba(26,40,66,0.92)' : 'rgba(14,22,40,0.92)'; g.fill(); g.lineWidth = 1; g.strokeStyle = vuelta > 0 ? '#c8daf0' : '#7a90ac'; g.stroke();
    // (un reflejo en diagonal por el vidrio)
    g.clip(); g.fillStyle = 'rgba(200,220,245,0.35)'; g.fillRect(-40 * E2, -2 * E2 + (vuelta * 6 * E2), 80 * E2, Math.max(1, E2));
    const brilla = Math.max(0, (Math.abs(vuelta) - 0.86) / 0.14);
    if (brilla > 0) { g.globalAlpha = brilla; g.fillStyle = '#fff0c8'; g.fillRect(-80 * E2, -80 * E2, 160 * E2, 160 * E2); }
    g.restore();
    if (brilla > 0.5) { const L = Math.max(2, Math.round(3 * E2 * brilla)); g.fillStyle = '#ffffff'; g.fillRect(X - L, Y, L * 2 + 1, 1); g.fillRect(X, Y - L, 1, L * 2 + 1); }
  }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(a.x), Math.round(a.y), LW * PX, LH * PX);
  if (cae > 0) { ctx.globalCompositeOperation = 'lighter'; const k = Math.min(1, cae / 1.5), X = a.x + cx * PX, Y = a.y + cy * PX, R = LW * PX * 0.3, gr = ctx.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, `rgba(255,210,120,${0.22 * k})`); gr.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = gr; ctx.fillRect(X - R, Y - R, R * 2, R * 2); }
  ctx.restore();
  void e;
}

// ------------------------------------------------------------------ la boca del pecho
/** Dónde queda el pecho de Aun-Saar sobre su ancla (puntos del dibujo hacia arriba). */
export const PECHO = 130;
/**
 * La boca que tiene en el pecho, sobre la que ya trae el cuerpo (la tapa entera): cerrada es la carne pálida del pecho con la
 * costura; al abrirse la carne se parte en vertical con los labios húmedos oscuros (con su brillo), una hilera de dientes finos a
 * cada lado y una garganta que alumbra de oro desde adentro. `k` lo que se abrió, 0 a 1; `sonrie` tira de las comisuras. Guarda
 * dónde quedó en la pantalla (`e.mem.boca`, puntos lógicos) para que el nombre se escriba delante.
 */
export function bocaPecho(e: EstadoToma, k: number, tl: number, sonrie = 0, habla = 0) {
  const m = e.actores.get('aun') as any; if (!m) return;
  // (24 dic 2026: el dios en vivo trae su propia boca en el costado, con sus dientes: aquí solo se le dice cuánto abrirla. Habla a sílabas y, cuando sonríe, aprieta los dientes)
  const vi = aunListo() ? aunDe(m) : null, bo = vi?.A.sitio.boca;
  if (vi && bo) {
    const sil = habla > 0 ? 0.36 + 0.86 * Math.abs(Math.sin(tl * 7.3 + 1.7 * Math.sin(tl * 2.9))) * habla : 0; m.bocaCine = habla > 0 ? sil : k * (0.92 + 0.12 * Math.sin(tl * 5.2)) * (1 - 0.72 * sonrie);
    const [px, py] = aPant(m.x, m.y), T = ctx.getTransform(), q = T.transformPoint(new DOMPoint(px + bo[0] - bo[1], py - 1.2247449 * bo[2] + 0.5 * (bo[0] + bo[1]))); e.mem.boca = [q.x / RES, q.y / RES, T.a / RES]; e.mem.bocaVista = [bo[0] - bo[1], 1.2247449 * bo[2] - 0.5 * (bo[0] + bo[1])];
    const Lz = lucesDe(e); if (Lz && k > 0) Lz.push({ id: 'boca', x: m.x + bo[0] / 16 + 0.5, y: m.y + bo[1] / 16 + 0.5, z: bo[2] * 1.1, r: 120, c: [255, 170, 80], k: 0.5 * k, sinSombra: true }); return;
  }
  const [px, py] = aPant(m.x, m.y), X = Math.round(px), Y = Math.round(py - PECHO);
  const T = ctx.getTransform(); const q = T.transformPoint(new DOMPoint(X, Y)); e.mem.boca = [q.x / RES, q.y / RES, T.a / RES];
  const ALTO = 27, ANCHO = 13, lat = 0.8 + 0.2 * Math.sin(tl * 5), ruido = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // la carne del pecho que tapa la boca del cuerpo (con su grano y sus pliegues)
  for (let dy = -ALTO - 3; dy <= ALTO + 3; dy++) {
    const f = 1 - (dy / (ALTO + 3.5)) ** 2, w = Math.round(ANCHO * Math.sqrt(Math.max(0, f)) + 2); if (w <= 0) continue;
    for (let dx = -w; dx < w; dx++) { const n = ruido(dx, dy); ctx.fillStyle = Math.abs(dx) > w - 2 ? '#6e625a' : n < 0.15 ? '#7e7066' : n > 0.85 ? '#b2a296' : (dy + dx * 0.3) % 6 === 0 ? '#86786c' : '#9c8e82'; ctx.fillRect(X + dx, Y + dy, 1, 1); }
  }
  // la costura (cerrada)
  ctx.fillStyle = '#3a2620'; ctx.fillRect(X, Y - ALTO + 2, 1, ALTO * 2 - 4);
  if (k > 0) {
    const alto = Math.round(ALTO * Math.min(1, k * 1.1)), abre = k;
    for (let dy = -alto; dy <= alto; dy++) {
      const f = 1 - (dy / (alto + 0.5)) ** 2, w = Math.round((ANCHO - 3) * Math.pow(Math.max(0, f), 0.6) * abre), cur = Math.round(sonrie * Math.pow(Math.abs(dy) / Math.max(1, alto), 2) * 4);
      if (w <= 0) { ctx.fillStyle = '#3a2620'; ctx.fillRect(X, Y + dy, 1, 1); continue; }
      const x0 = X - w - cur, x1 = X + w + cur;
      // los labios: oscuros y húmedos, con el brillo del lado de la luz
      ctx.fillStyle = '#2a0808'; ctx.fillRect(x0 - 2, Y + dy, 2, 1); ctx.fillRect(x1, Y + dy, 2, 1);
      if ((dy + 30) % 7 < 2) { ctx.fillStyle = '#c06a5a'; ctx.fillRect(x0 - 2, Y + dy, 1, 1); }
      ctx.fillStyle = '#5a1410'; ctx.fillRect(x0, Y + dy, 1, 1); ctx.fillRect(x1 - 1, Y + dy, 1, 1);
      // la garganta: oscura en la orilla y de oro hacia el fondo
      for (let dx = x0 + 1; dx < x1 - 1; dx++) { const r = Math.abs(dx - X) / Math.max(1, w) * 0.7 + Math.abs(dy) / alto * 0.5; ctx.fillStyle = r > 0.8 ? '#1a0303' : r > 0.55 ? '#4a0c06' : r > 0.32 ? '#a04a14' : r > 0.16 ? '#e09a3a' : '#ffe2a0'; ctx.fillRect(dx, Y + dy, 1, 1); }
      // los dientes: finos y en hilera, uno por fila con un hueco cada tanto
      if (Math.abs(dy) < alto - 1 && (dy + 40) % 4 !== 3) { ctx.fillStyle = (dy + 40) % 2 ? '#e8dcc4' : '#c8b8a0'; ctx.fillRect(x0 + 1, Y + dy, 2, 1); ctx.fillRect(x1 - 3, Y + dy, 2, 1); }
    }
    ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(X, Y, 0, X, Y, 34); gr.addColorStop(0, `rgba(255,190,90,${0.4 * k * lat})`); gr.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = gr; ctx.fillRect(X - 34, Y - 34, 68, 68);
  }
  ctx.restore();
  const Ls = lucesDe(e); if (Ls && k > 0) Ls.push({ id: 'boca', x: m.x + 0.4, y: m.y + 0.4, z: PECHO, r: 140, c: [255, 190, 100], k: 0.8 * k * lat, sinSombra: true });
}
/** El nombre del héroe, en oro y grande, que la boca dice: se escribe delante de ella, en el medio, late y se deshace en ceniza. */
function nombreDicho(e: EstadoToma, tl: number, t0: number, rajado: boolean) {
  const b = e.mem.boca; if (!b || tl < t0) return;
  const u = tl - t0, k = Math.min(1, u / 0.8) * (1 - Math.max(0, (u - 3.6) / 1.2)); if (k <= 0) return;
  const completo = (e.heroe.nombre || '').toUpperCase(), nombre = rajado ? completo.slice(0, Math.ceil(completo.length * 0.6)) : completo;
  const vivo = !!e.mem.bocaVista, tam = Math.max(44, Math.round(H / (vivo ? 7 : 6.2))), x = vivo ? W / 2 : b[0], y = b[1] + tam * (vivo ? 1.62 : 0.36);
  ctx.save(); ctx.globalAlpha = k;
  // (una sombra que lo despega de la boca: se lee a la primera)
  const yc = y - tam * 0.36, gr = ctx.createRadialGradient(x, yc, 0, x, yc, tam * Math.max(2, nombre.length * 0.45)); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x - tam * 6, yc - tam * 2, tam * 12, tam * 4);
  // (con el dios en vivo cada letra le sale de la boca, chica y al rojo, y cae a su lugar debajo; el nombre entero queda latiendo)
  const llega = 0.5 + nombre.length * 0.07;
  if (vivo && u < llega + 0.1) {
    const op = { alin: 'center', tono: ORO } as any, an = [...nombre].map((c) => medirGotico(c, tam, op).w), tot = medirGotico(nombre, tam, op).w, sep = nombre.length > 1 ? (tot - an.reduce((q, w) => q + w, 0)) / (nombre.length - 1) : 0; let cx = x - tot / 2;
    [...nombre].forEach((c, i) => { const v = Math.max(0, Math.min(1, (u - i * 0.07) / 0.5)), fx = cx + an[i]! / 2; cx += an[i]! + sep; if (v <= 0 || c === ' ') return; const q = 1 - (1 - v) ** 2.4, px = b[0] + (fx - b[0]) * q, py = b[1] + (y - b[1]) * q - Math.sin(v * Math.PI) * tam * 0.5, t2 = v < 0.4 ? tam * 0.45 : v < 0.75 ? tam * 0.72 : tam; ctx.globalAlpha = Math.min(1, v * 5); textoGotico(c, px, py, t2, { alin: 'center', tono: v < 0.7 ? 'brasa' : ORO, brillo: 0.9 * (1 - v) } as any); });
  } else textoGotico(nombre, x, y, tam, { alin: 'center', tono: ORO, brillo: 0.3 + 0.25 * latido(u) } as any);
  ctx.restore(); if (vivo) b[1] = yc;
  if (u > 3.4) { ctx.save(); ctx.fillStyle = '#c8a060'; for (let i = 0; i < 60; i++) { const v = u - 3.4; ctx.globalAlpha = Math.max(0, 1 - v / 1.4) * hash(i); ctx.fillRect(Math.round(x + (hash(i) - 0.5) * tam * nombre.length * 0.7), Math.round(b[1] - v * 40 * hash(i + 3)), 2, 2); } ctx.restore(); }
}

// ------------------------------------------------------------------ anclas
/** En el barco varado: un punto libre cerca del medio del pueblo (donde va el barco, la pieza `cine_barco` del acto 5). */
const anclaCubierta = (z: Zona): [number, number] => { const q = libreCerca(z, z.W / 2, z.H / 2); return [q[0] + 0.5, q[1] + 0.5]; };
const CUBIERTA = 30 + 4, BARCO_ATRAS = 1.2, PROA: [number, number] = [2.5, -2.5];
const ponerBarco = (e: EstadoToma) => {
  despejarPies(e, 0, 0, 13); const z = e.z;
  if (z) z.objetos = z.objetos.filter((o) => !/fuente|torre|pabellon/.test(o.id) || Math.hypot(o.cx - e.ax, o.cy - e.ay) > 26);
  if (z && !z.objetos.some((o) => o.capa === 'cine')) z.objetos.push({ id: 'cine_barco', v: 'varado', cx: e.ax - 0.5 - BARCO_ATRAS, cy: e.ay - 0.5 - BARCO_ATRAS, hw: 1, hh: 1, bloquea: false, capa: 'cine' } as any);
};

// ------------------------------------------------------------------ el guion
/**
 * Tu nombre: de cerca la boca habla y el nombre se escribe en oro delante de ella. Una toma por variante (la línea cambia): sin
 * elección, destruir (el nombre sale a medias: le falta un pedazo) o absorber (la boca sonríe antes).
 */
function tomaNombre(fin: 'destruir' | 'absorber' | null, n: number): Toma {
  return {
    id: 'nombre' + (fin ? '_' + fin : ''), dur: 8, zona: 'a7_trono', ancla: anclaJefe, entra: 0.2, sale: 0.8, oscuridad: 0.92, hundir: 0.76,
    omitir: (e) => (finalDe(e.heroe) ?? null) !== fin,
    cam: [{ t: 0, x: 0.35, y: -0.05, alt: 158, zoom: 3, fy: 0.5 }, { t: 8, x: 0.3, y: -0.1, alt: 164, c: 'suave' }],
    actores: [{ id: 'aun', tipo: 'mon', mon: 'aun_saar', claves: [{ t: 0, x: 0, y: 0, dir: 's', acc: 'quieto' }] }],
    focos: [{ de: 'aun', z: PECHO, r: 150 }],
    luces: [{ id: 'arriba', color: [230, 190, 110], sombra: true, claves: [{ t: 0, x: 0.5, y: 0.5, z: 260, r: 260, k: 0.55 }] }],
    sonidos: [{ t: 1.6, id: 'coro_vesperio', cine: true, tono: 0.5, vol: 0.8 }, { t: 1.6, id: 'sub', cine: true }],
    mundo: (e, tl) => bocaPecho(e, 1, tl, fin === 'absorber' ? Math.min(1, tl / 1.4) * (tl < 1.7 ? 1 : 0) : 0, tl > 1.6 && tl < 5.2 ? Math.min(1, (tl - 1.6) * 5, (5.2 - tl) * 3) : 0),
    pantalla: (e, tl) => nombreDicho(e, tl, 1.6, fin === 'destruir'),
    textos: [L(n, 2.6, 7.8)],
  };
}
const HX = -3.2, HY = 0.4;
const sala = { zona: 'a6_catedral2', ancla: anclaJefe } as const;
const trono = { zona: 'a7_trono', ancla: anclaJefe } as const;
const tomas: Toma[] = [
  {
    // la Campana: la Abadesa de la Sal atada a la campana toca; el golpe corta a ×3, cae, el bronce se raja y el tañido se corta
    id: 'campana', dur: 10, ...sala, entra: 1.6, sale: 0.4, oscuridad: 0.84, hundir: 0.6,
    cam: [{ t: 0, x: 3.2, y: 1.4, alt: 62, zoom: 2, fy: 0.52 }, { t: 3.05, x: 2.2, y: 0.5, alt: 64, c: 'suave' }, { t: 3.06, x: 1.2, y: -0.4, alt: 60, zoom: 3, fy: 0.5 }, { t: 9.6, x: 1.0, y: -0.3, alt: 46, c: 'suave' }],
    actores: [
      { id: 'abadesa', tipo: 'mon', mon: 'campana_ahoga', sombra: ['#e4e8e2', 0.38], claves: [{ t: 0, x: 0, y: 0, mira: [3, -0.6], acc: 'especial', dur: 1.15, bucle: true }, { t: 3.55, acc: 'morir', ritmo: 0.36 }] },
      { id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: HX + 1.3, y: HY + 0.5, mira: [0, 0] }, { t: 2.2, x: HX + 1.3, y: HY + 0.5 }, { t: 3.0, x: HX, y: HY, c: 'lineal' }, { t: 3.0, acc: 'atacar', dur: 0.62, mira: [0, 0] }, { t: 3.8, acc: 'quieto', mira: [0, 0] }] },
      { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 3.4, y: 1.8, mira: [0, 0] }, { t: 1.2, acc: 'especial', dur: 0.9, mira: [0, 0] }, { t: 2.1, acc: 'quieto', mira: [0, 0] }] },
    ],
    focos: [{ de: 'abadesa', z: 70, r: 220 }, { de: 'heroe', z: 34, r: 120, k: 0.85 }],
    primer: [{ id: columnaDe, fx: 0.07, fy: 1.12, par: 1.8 }, { id: columnaDe, fx: 0.95, fy: 1.2, par: 2.2, espejo: true }],
    luces: [
      { id: 'mar', color: [90, 190, 180], sombra: true, claves: [{ t: 0, x: -2, y: 2.5, z: 80, r: 280, k: 0.7 }, { t: 5.6, k: 0.7 }, { t: 9, k: 0.35, c: 'suave' }] },
      { id: 'sal', color: [220, 230, 235], claves: [{ t: 0, x: 1.5, y: 1.5, z: 160, r: 300, k: 0.3 }] },
    ],
    sonidos: [...[0.3, 1.45, 2.6].map((t, i) => ({ t, id: 'campana', cine: true, tono: 0.62, vol: 0.7 + i * 0.1 })), { t: 3.3, id: 'coro_muerte', cine: true, tono: 0.8 }, { t: 3.3, id: 'golpe_metal' }, { t: 5.8, id: 'campana', cine: true, tono: 0.5, vol: 1 }, { t: 5.8, id: 'golpe', cine: true }],
    temblores: [[0.3, 0.25, 2], [1.45, 0.25, 2], [2.6, 0.3, 3], [3.3, 0.25, 3], [5.8, 1.3, 8]],
    suelo: (e, tl) => arosTanido(e, tl, 5.8),
    paso: (e, tl, dt) => { for (const [i, q] of [0.3, 1.45, 2.6].entries()) vez(e, 'tane' + i, tl, q, () => ondaAire(e.ax, e.ay, 8, { z: 60, amp: 1.3, d: 0.9, rgb: [170, 226, 214] })); vez(e, 'golpe', tl, 3.3, () => golpeFinal(e, 0.2, 0.1, 'agua', 2.2)); vez(e, 'raja', tl, 5.8, () => { ondaAire(e.ax, e.ay, 13, { z: 40, amp: 1.8, d: 1.3, n: 3, cada: 0.16, rgb: [200, 240, 230] }); salpica(e, 0.1, 0.1, 2.8, 'agua', 70, { gotas: 46 }); salpica(e, 0.1, 0.1, 1.7, 'agua', 100, { t: -0.07, gotas: 34 }); polvoEn(e.ax, e.ay, 4, 'agua'); fogonazo(e, 0.8); }); const m = e.actores.get('abadesa') as any; if (m) salAbadesa(e, m.x, m.y, tl > 5.6 ? 3 : 1, dt); },
    mundo: (e, tl) => grietaBronce(e, tl, 5.8),
    textos: [L(0, 6.2, 9.7)],
  },
  {
    // el mar vuelve: el agua entra de golpe por la arena y rodea el barco de Oyá; ella se agarra en la proa
    id: 'mar', dur: 9, zona: 'a6_barco', ancla: anclaCubierta, objetos: ['cine_barco|varado'], entra: 0.5, sale: 0.6, oscuridad: 0.84, hundir: 0.5, lucesZona: 0.3,
    preparar: ponerBarco,
    cam: [{ t: 0, x: 1.0, y: -0.2, alt: 70, zoom: 2, fy: 0.62 }, { t: 9, x: 1.6, y: -0.8, alt: 76, c: 'suave' }],
    actores: [{ id: 'oya', tipo: 'sprite', sprite: 'oya', claves: [{ t: 0, x: PROA[0], y: PROA[1], dir: 's' }, { t: 1.4, dir: 'se' }, { t: 4.4, dir: 'n' }] }],
    focos: [{ de: [0.6, -0.6], z: 40, r: 320, k: 0.8 }, { de: 'oya', z: 70, r: 120 }],
    luces: [
      { id: 'farol', color: [255, 176, 100], sombra: true, titila: 0.2, claves: [{ t: 0, x: 5.0, y: -4.8, z: 44, r: 190, k: 0.95 }] },
      { id: 'luna', color: [120, 140, 180], sombra: true, claves: [{ t: 0, x: -6, y: 4, z: 200, r: 800, k: 0.6 }] },
    ],
    sonidos: [{ t: 0.6, id: 'mar_parte', cine: true, vol: 0.7 }],
    temblores: [[1.2, 2.4, 4]],
    paso: (e, tl) => { const m = e.actores.get('oya') as any; if (m) m.alto = CUBIERTA; for (const [i, q] of [1.3, 1.6, 1.95, 2.4, 3.0, 3.7].entries()) vez(e, 'ola' + i, tl, q, () => { const a = 0.6 + i * 1.9; salpica(e, Math.cos(a) * 5.5, Math.sin(a) * 5.5, 2.2, 'agua', 70 + 14 * (i % 3), { gotas: 34 }); }); },
    suelo: (e, tl) => marVuelve(e, tl),
    textos: [L(1, 2.6, 8.6)],
  },
  {
    // la voz cambia de dueño: el héroe solo junto a la campana rajada; la Marca se para y vuelve a latir en oro
    id: 'voz', dur: 8, ...sala, entra: 0.4, sale: 0.6, oscuridad: 0.92, hundir: 0.74,
    cam: [{ t: 0, x: HX - 0.1, y: HY + 0.2, alt: 30, zoom: 3, fy: 0.52 }, { t: 8, x: HX - 0.1, y: HY + 0.25, alt: 32, c: 'suave' }],
    actores: [
      { id: 'abadesa', tipo: 'mon', mon: 'campana_ahoga', claves: [{ t: 0, x: 0, y: 0, dir: 's', acc: 'morir', ritmo: 60 }] },
      { id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: HX, y: HY, mira: [0, 0] }, { t: 4.2, dir: 's' }] },
    ],
    focos: [{ de: 'heroe', z: 30, r: 150 }],
    sonidos: [...[0.3, 1.4, 2.5].map((t) => ({ t, id: 'latido', cine: true })), { t: 3.8, id: 'sub', cine: true }, ...[4.2, 5.8, 7.4].map((t) => ({ t, id: 'latido', cine: true, tono: 0.7, vol: 1.3 }))],
    paso: (e, tl, dt) => {
      marcaDueno(e, tl, HX, HY);
      // la ceniza violeta que quedaba en el aire se apaga cuando la Marca calla
      if (e.j && tl < 2.6 && Math.random() < dt * 10) ceniza(e.j, e.ax + HX, e.ay + HY, 1, '#9e86c8');
      vez(e, 'vuelve', tl, 3.8, () => estallido(e.brasa, (e.ax + HX - e.ay - HY) * 16, (e.ax + HX + e.ay + HY) * 8 - 26, 18, 0.4));
    },
    textos: [L(2, 4.0, 7.8, { tono: ORO })],
  },
  {
    // el cielo se rompe sobre la costa: lo alto del cuadro se raja como un vidrio y los pedazos caen al mar; detrás, oro y escalones
    id: 'cielo', dur: 9, zona: 'a6_costa', ancla: anclaAgua(/agua/, true), entra: 0.6, sale: 0.6, oscuridad: 0.8, hundir: 0.4, sinClima: ['fx_lluvia', 'fx_tormenta'],
    cam: [{ t: 0, x: 0, y: 0, alt: 150, zoom: 1, fy: 0.72 }, { t: 9, x: -0.6, y: -0.6, alt: 170, c: 'suave' }],
    focos: [{ de: [-4, -4], z: 200, r: 460, k: 0.6 }],
    luces: [
      { id: 'luna', color: [120, 140, 180], claves: [{ t: 0, x: 0, y: 0, z: 500, r: 900, k: 0.35 }] },
      { id: 'oro', color: [255, 200, 110], sombra: true, claves: [{ t: 0, x: -8, y: -8, z: 600, r: 1100, k: 0 }, { t: 3.2, k: 0 }, { t: 5.2, k: 0.75, c: 'sale' }] },
    ],
    sonidos: [{ t: 0.6, id: 'hielo_cruje', cine: true, tono: 1.6 }, { t: 1.6, id: 'hielo_cruje', cine: true, tono: 1.3 }, { t: 3.2, id: 'sub', cine: true }, { t: 3.4, id: 'coro_vesperio', cine: true, tono: 1.2, vol: 0.5 }],
    temblores: [[0.6, 0.3, 2], [1.6, 0.3, 3], [3.2, 2.0, 7]],
    // (el vidrio del cielo estalla con luz y cada pedazo grande levanta su surtidor donde toca el mar)
    paso: (e, tl) => {
      vez(e, 'rompe', tl, 3.2, () => { fogonazo(e, 1); ondaAire(e.ax - 4, e.ay - 4, 18, { z: 260, amp: 1.8, d: 1.6, rgb: [255, 226, 160] }); });
      for (const [i, q] of [0.6, 1.6].entries()) vez(e, 'cruje' + i, tl, q, () => caeRayo(e, -5 + i * 2, -5 + i, { alto: 380, r: 2.4, flash: 0.6 }));
      if ((window as any).__cieloViejo) return; const G = (e.mem.golpes ??= cieloDe().q.golpes(11)) as { t: number; x: number; y: number; m: number }[];
      for (const [i, q] of G.entries()) vez(e, 'pedazo' + i, tl, q.t, () => { const [x, y] = delCielo(e, q.x, q.y); salpica(e, x, y, 0.7 + Math.min(1.3, q.m / 26), 'agua', 30 + Math.min(46, q.m * 1.2), { gotas: 26 }); });
    },
    mundo: (e, tl) => cieloRoto(e, tl),
    textos: [L(3, 2.0, 8.6)],
  },
  {
    // el trono: Aun-Saar quieto en lo oscuro; en el pecho se le abre la boca
    id: 'trono', dur: 9, ...trono, entra: 0.8, sale: 0.4, oscuridad: 0.9, hundir: 0.7,
    cam: [{ t: 0, x: 2.4, y: 2.4, alt: 90, zoom: 1, fy: 0.55 }, { t: 5.5, x: 1.2, y: 1.2, alt: 110, c: 'suave' }, { t: 5.51, x: 0.4, y: 0.4, alt: 186, zoom: 2, fy: 0.52 }, { t: 9, x: 0.3, y: 0.2, alt: 176, c: 'suave' }],
    actores: [{ id: 'aun', tipo: 'mon', mon: 'aun_saar', claves: [{ t: 0, x: 0, y: 0, dir: 's', acc: 'quieto' }] }],
    focos: [{ de: 'aun', z: 70, r: 200 }],
    luces: [{ id: 'arriba', color: [230, 190, 110], sombra: true, claves: [{ t: 0, x: 0.5, y: 0.5, z: 260, r: 260, k: 0.7 }] }],
    sonidos: [{ t: 0, id: 'dron_marca', cine: true, tono: 0.6 }, { t: 5.5, id: 'sub', cine: true }],
    // (una estatua apagada con la cabeza caída; a los 3,6 s se le prende la primera grieta, la corona echa a andar, alza la cabeza y recién ahí se abre la boca)
    paso: (e, tl, dt) => { const m = e.actores.get('aun') as any; if (m) { const u = Math.min(1, Math.max(0, (tl - 3.6) / 2.1)); m.apagaCine = 1 - u * u * (3 - 2 * u); } if (e.j && Math.random() < dt * 25) ceniza(e.j, e.ax, e.ay, 1, '#8a7a6a'); },
    mundo: (e, tl) => bocaPecho(e, Math.min(1, Math.max(0, (tl - 5.6) / 2.4)), tl),
    textos: [L(4, 1.2, 8.6)],
  },
  tomaNombre(null, 5), tomaNombre('destruir', 6), tomaNombre('absorber', 7),
  {
    // la Escalera al Trono: la cámara sube por el caracol hasta la gloria con el trono a contraluz
    id: 'escalera', dur: 10, zona: 'a7_jardin', ancla: anclaSalida('a7_escaleras'), entra: 0.8, sale: 1.4, oscuridad: 0.55, hundir: 0.35,
    preparar: (e) => { if (e.z) despejarPiezas(e.z, 'a7_escaleras'); },
    cam: [{ t: 0, x: 8, y: 8, alt: 180, zoom: 0.6, fy: 0.62 }, { t: 10, x: 2, y: 2, alt: 760, c: 'suave' }],
    focos: [{ de: [-4, -4], z: 600, r: 520, k: 0.7 }],
    luces: [{ id: 'gloria', color: [255, 220, 150], claves: [{ t: 0, x: -4, y: -4, z: 800, r: 1200, k: 0.5 }, { t: 10, k: 0.9 }] }],
    sonidos: [{ t: 0.3, id: 'coro_vesperio', cine: true, tono: 0.6, vol: 0.6 }],
  },
  { id: 'acto7', dur: 7, entra: 0, sale: 1.4, sonidos: [{ t: 0.35, id: 'titulo', cine: true }], pantalla: (_e, tl) => cartel(tl, 7, 7) },
];

export const CINE_ACTO6: Guion = { id: 'acto6', acto: 6, tomas };
void W;
