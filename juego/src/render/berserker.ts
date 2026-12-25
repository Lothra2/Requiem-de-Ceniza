// Los poderes del berserker rehechos (5 dic 2026, Rick juega el modo B). Como los del templario y la arcanista (render/templario.ts,
// render/arcanista.ts): cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo),
// lo que queda en el piso un rato y su luz en luces.ts. El berserker es la furia: sangre, ira, hachazos pesados, gritos y cantos de
// escarcha. Tres materias:
// - El golpe pesado: el piso que se raja hacia donde iba el hachazo, la sangre que sale en abanico y cae en charcos, piedras y polvo
//   que saltan, el golpe de cámara hacia el blanco y un respiro corto (el hitstop). El Hachazo gemelo deja la cruz de los dos tajos, el
//   de barrido el surco en el piso, la Ejecución el hacha del verdugo que cae de lo alto y se clava, el Salto del lobo el cráter, el
//   Remolino las rayas que su filo raya en el piso al girar, Desatar la furia el estallido rojo con el piso partido y la Ira del jarl
//   el pisotón que abre la tierra a su radio y la furia que le sale del cuerpo mientras dura.
// - Los gritos y los cantos se ven alrededor de él: ondas de sonido en el aire que salen del pecho y se abren a su radio (dentadas el
//   rugido y el alarido, de bronce el bramido, verdes y a compás de remo el canto del remero, de hierro con las placas que se le
//   cierran encima la piel de yunque, de oro y largas el cuerno), el aro en el piso a la misma medida y la marca sobre cada enemigo
//   que tocan (el miedo, el valor encogido). El Canto del último invierno hiela el piso a su radio, levanta púas de hielo y la nieve.
// - La sangre: el Desgarro deja al blanco sangrando, la Sangría y el Río carmesí beben (la sangre vuelve al héroe en hilos), la Marea
//   roja es una ola de verdad con su cresta, el Torrente deja el reguero, el Pacto el sello de sangre bajo los pies.
// `__berserkerVieja` vuelve a todo lo de antes. Solo es dibujo y sonido: daño, alcance, tiempos y la partida no cambian.
import { cajasDe, type Caja } from './bajo_lo_alto';
import { colorDePaletas, fluidoDe, llamasListas, polvoEn, hogueraDe, ponerFx, sitioFx, tocaFx } from './llamas';
import { coronaEn, hayCorona } from './corona';
import { burbujaL } from './burbujas';
import { hayAire, ondaAire } from './aire';
import type { Juego, Efecto } from '../juego/mundo';
import { ponerMancha } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { Lote, aro, grietasDe, pintaMat, aura, mezcla, type Pal, type Grieta } from './templario';
import { manoAhora } from './peso_poder';
import { conFormaLuz, hachaDeLuz } from './forma_luz';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('berserker'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const berserkerViva = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__berserkerVieja; };
const HABS_B = new Set(['tajo_salvaje', 'doble_golpe', 'hachazo_ancho', 'salto_lobo', 'desatar', 'ejecucion', 'torbellino', 'ira_jarl', 'rugido', 'bramido', 'grito_guerra',
  'canto_remero', 'piel_hierro', 'cuerno_ancestros', 'alarido', 'canto_invierno', 'desgarro', 'sangria', 'marea_roja', 'pacto_herida', 'torrente_sangre', 'rio_carmesi']);
export const esBerserker = (hab: string | undefined) => !!hab && HABS_B.has(hab);
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
export const heroeBerserker = () => berserkerViva() && jRef?.heroe?.d?.clase === 'berserker';

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
// (ningún filo lleva los tres canales en 225 o más: el héroe y el blanco no se lavan a blanco)
const PAL: Record<string, Pal> = {
  sangre: { o: '#1a0204', c: '#b0101c', l: '#ff6a4a', e: '#5a0408', rgb: [220, 30, 30] },
  furia: { o: '#2a0602', c: '#e0401a', l: '#ffb050', e: '#801008', rgb: [255, 90, 30] },
  tierra: { o: '#140c06', c: '#4a3a2a', l: '#9a8062', e: '#2a1e14', rgb: [200, 150, 100] },
  acero: { o: '#14161c', c: '#8a909c', l: '#e0d8c8', e: '#4a4e58', rgb: [200, 205, 215] },
  rugido: { o: '#2a1e08', c: '#c89a3c', l: '#ffdc90', e: '#6a4614', rgb: [240, 190, 90] },
  bronce: { o: '#24140a', c: '#c8782c', l: '#ffc070', e: '#6a3810', rgb: [240, 150, 60] },
  remero: { o: '#0a2218', c: '#4a9a6a', l: '#b8e8a0', e: '#1e5a3a', rgb: [120, 220, 150] },
  hierro: { o: '#0e1014', c: '#5e646e', l: '#a4aab4', e: '#33373e', rgb: [150, 155, 170] }, // (hondo: con la luz encima, sobre la túnica clara del B, el filo claro quedaba blanco)
  oro: { o: '#2a1a06', c: '#d09a38', l: '#ffdc88', e: '#7a4e14', rgb: [255, 200, 100] },
  alarido: { o: '#2a2008', c: '#e0bc60', l: '#ffe8a8', e: '#7a5a18', rgb: [255, 220, 130] },
  hielo: { o: '#0e2440', c: '#6ab4ea', l: '#cce6f8', e: '#2e6aa8', rgb: [150, 210, 255] },
  escarcha: { o: '#20405c', c: '#9cc6e6', l: '#cae2f4', e: '#5a92c0', rgb: [190, 225, 255] },
};
// el bronce de los anillos del bramido, sumado sobre la arena: más rojo que el de las ondas (sumado, el otro quedaba amarillo)
const ANILLO_BRONCE: Pal = { o: '#1e0c04', c: '#a8441a', l: '#e07a30', e: '#5a2008', rgb: [230, 120, 50] };
const ANILLO_FURIA: Pal = { o: '#1a0402', c: '#a02a0c', l: '#d86020', e: '#4a1004', rgb: [230, 80, 30] };
const ANILLO_SANGRE: Pal = { o: '#140102', c: '#8a0a10', l: '#c02a1c', e: '#3a0204', rgb: [200, 30, 30] };
const ANILLO_ACERO: Pal = { o: '#0e1014', c: '#4a4e58', l: '#8a909c', e: '#24262c', rgb: [180, 185, 195] };
// el hierro del hacha del verdugo, más hondo que el acero de los golpes (se lee de lejos sobre la arena)
const HACHA: Pal = { o: '#0a0b0e', c: '#5c626e', l: '#c4c8d0', e: '#2c3038', rgb: [190, 195, 205] };
const C_SANGRE = ['#7a0608', '#a80c10', '#c81818', '#5a0406'];
const C_ROCA = ['#5a4a38', '#7a6650', '#3e3226', '#8a7860'];
const LA = new Lote();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const ry = (r: number) => r * 11.3, rx = (r: number) => r * 22.6;
/** Ángulo en pantalla de un rumbo del mundo. */
const angPant = (ux: number, uy: number) => Math.atan2((ux + uy) / 2, ux - uy);
/** El pecho de un cuerpo en pantalla (el B tiene los cuerpos más altos). */
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));
const altoHeroe = () => (modoB() ? 50 : 40);

// ---------------------------------------------------------------- el hacha del verdugo (armada una vez por rumbo)
// 0 nada, 1 cuerpo oscuro (el mango), 2 color (el hierro), 3 filo claro, 4 lo encendido (la sangre del filo), 5 el color en sombra
type FnForma = (u: number, v: number) => number;
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // el mango largo atado, la cabeza ancha de un lado con el filo curvo (manchado de sangre) y la púa de atrás
  hacha: { R: 40, f: (u, v) => { const a = Math.abs(v);
    if (u >= 14 && u <= 34) { const filo = 4 + 18 * Math.sin(((u - 14) / 20) * Math.PI) ** 0.6; if (v >= 0 && v <= filo) { if (v > filo - 2.2) return u > 18 && u < 30 ? 4 : 3; if (v > filo - 4) return 2; return v < filo * 0.45 ? 5 : 2; }
      if (v < 0 && v > -6 && u > 20 && u < 28) return v < -4.5 ? 3 : 5; }
    if (u >= -30 && u < 36 && a <= 1.6) return (Math.floor((u + 40) / 3) % 3 === 0) ? 5 : 1;
    if (u >= -34 && u < -30 && a <= 2.6) return 3; return 0; } },
  // la placa de hierro de la Piel de yunque, de canto con su remache
  placa: { R: 9, f: (u, v) => { const cv = v + (u * u) * 0.06, a = Math.abs(cv), w = 6 - Math.abs(cv) * 0.4; if (Math.abs(u) > w || a > 3) return 0; if (Math.hypot(Math.abs(u) - 3.5, cv) < 1) return 4; if (a > 2.2) return cv < 0 ? 3 : 1; return cv < 0 ? 2 : 5; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = p.l) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s;
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
// (lo que no cambia de un cuadro al otro se hornea una vez en su lienzo y se pega)
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>(), hornoGr = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
// (las grietas horneadas van en su propio cajón chico: cada golpe trae las suyas y, en el de siempre, lo llenaban y lo vaciaban, y se
// volvían a hornear las púas, el polvo y las marcas cada pocos segundos)
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void, M = horno, tope = 900) {
  let s = M.get(k); if (s) return s; if (M.size > tope) { if (M === horno) M.clear(); else { const k0 = M.keys().next().value; if (k0 !== undefined) M.delete(k0); } }
  { const w0 = window as any; if (w0.__medirBerserker) { const pk = (w0.__berserkerKind ??= {}); pk.hornos = (pk.hornos ?? 0) + 1; } }
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; M.set(k, s); return s;
}
/** Una bocanada de polvo redonda de pixel: el canto oscuro, el cuerpo y el tercio de arriba más claro. Horneada por radio y colores. */
function bocanada(r: number, cuerpo: string, luz: string, canto: string) {
  const rq = Math.max(2, Math.round(r / 2) * 2), W = rq * 2 + 4;
  return hornea(`bo|${rq}|${cuerpo}|${luz}|${canto}`, W, W, W / 2, W / 2, (Lq, ox, oy) => {
    const ry2 = rq * 0.82; for (let yy = -Math.ceil(ry2) - 1; yy <= ry2 + 1; yy++) { const k = 1 - (yy / (ry2 + 1)) ** 2; if (k <= 0) continue; const w = Math.round((rq + 1) * Math.sqrt(k) * (0.86 + 0.14 * hsh(rq + yy, 4))); Lq.r(ox - w, oy + yy, w * 2, 1, canto, 0.7); }
    for (let yy = -Math.floor(ry2); yy <= ry2; yy++) { const k = 1 - (yy / ry2) ** 2; if (k <= 0) continue; const w = Math.round(rq * Math.sqrt(k) * (0.84 + 0.16 * hsh(rq + yy, 2))); if (w <= 0) continue;
      Lq.r(ox - w, oy + yy, w * 2, 1, cuerpo, 1); if (yy < -ry2 * 0.3) Lq.r(ox - Math.round(w * 0.8), oy + yy, Math.round(w * 1.1), 1, luz, 1); }
  });
}
/** La escarcha del canto: una mancha helada en el piso con el borde comido y estrellas de hielo (horneada por radio). */
function escarchaImg(r: number) {
  const rq = Math.round(r * 4) / 4, W = Math.ceil(rx(rq) * 2) + 6, H = Math.ceil(ry(rq) * 2) + 6;
  return hornea(`esc|${rq}`, W, H, W / 2, H / 2, (L, ox, oy) => {
    const RX = rx(rq), RY = ry(rq);
    for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue; const w0 = RX * k * (0.78 + 0.22 * hsh(y * 0.37, 1)), w1 = RX * k * (0.78 + 0.22 * hsh(y * 0.41, 2));
      L.r(ox - w0, oy + y, Math.max(1, Math.round(w0 + w1)), 1, PAL.escarcha.o, 0.32); if (k > 0.25) L.r(ox - w0 * 0.86, oy + y, Math.max(1, Math.round((w0 + w1) * 0.86)), 1, PAL.escarcha.c, 0.26); }
    const n = Math.round(rq * 9); for (let i = 0; i < n; i++) { const an = hsh(i, 7) * 6.2832, d = Math.sqrt(hsh(i, 9)) * 0.92, x = ox + Math.cos(an) * RX * d, y = oy + Math.sin(an) * RY * d, l = 2 + Math.round(hsh(i, 3) * 3);
      L.r(x - l, y, l * 2 + 1, 1, PAL.escarcha.l, 0.75); L.r(x, y - Math.ceil(l / 2), 1, l + 1, PAL.escarcha.l, 0.75); L.r(x - 1, y - 1, 3, 3, PAL.hielo.c, 0.5); }
  });
}
/** El sello de sangre del Pacto bajo los pies: el aro, la gota del medio y las marcas de las heridas (horneado por radio). */
function selloSangre(r: number) {
  const rq = Math.round(r * 4) / 4, W = Math.ceil(rx(rq) * 2) + 10, H = Math.ceil(ry(rq) * 2) + 10;
  return hornea(`sello|${rq}`, W, H, W / 2, H / 2, (L, ox, oy) => {
    const p = PAL.sangre; aro(L, ox, oy, rq, 3, p, 1); aro(L, ox, oy, rq * 0.72, 2, p, 0.85, false);
    for (let i = 0; i < 3; i++) { const a0 = (i / 3) * 6.2832 - Math.PI / 2, a1 = a0 + 6.2832 / 3; for (let k = 0; k <= 18; k++) { const u = k / 18, an = a0 + (a1 - a0) * u, x = ox + Math.cos(a0) * rx(rq * 0.72) * (1 - u) + Math.cos(a1) * rx(rq * 0.72) * u, y = oy + Math.sin(a0) * ry(rq * 0.72) * (1 - u) + Math.sin(a1) * ry(rq * 0.72) * u; void an; L.r(x - 1, y, 3, 2, k % 6 === 0 ? p.l : p.c, 0.9); } }
    for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832, x = ox + Math.cos(an) * rx(rq * 0.88), y = oy + Math.sin(an) * ry(rq * 0.88); L.r(x - 2, y - 1, 5, 2, p.o, 0.9); L.r(x - 1, y - 1, 3, 1, p.l, 0.9); }
    L.r(ox - 3, oy - 4, 6, 8, p.o, 0.9); L.r(ox - 2, oy - 3, 4, 6, p.c, 1); L.r(ox - 1, oy - 5, 2, 2, p.c, 1); L.r(ox - 1, oy - 2, 1, 2, p.l, 1);
  });
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'grieta' | 'onda' | 'grito' | 'impacto' | 'hacha' | 'cicatriz' | 'surco' | 'raya' | 'polvo' | 'roca' | 'gota' | 'estallido' | 'marca' | 'escarcha' | 'pua' | 'fuente'
  | 'hierve' | 'bebe' | 'latido' | 'placa' | 'sello' | 'ola' | 'sangra' | 'sombraSalto' | 'nieve' | 'sonido' | 'banda' | 'anillo';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; g?: Grieta[]; m?: any; vx?: number; vy?: number; vz?: number; ang?: number; hecho?: boolean; c?: string; n?: number; jag?: number; z0?: number; x0?: number; y0?: number; dd?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 150 : 300);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { furia: 'fuego', tierra: 'tierra', acero: 'piedra', hierro: 'piedra', rugido: 'tierra', alarido: 'tierra', bronce: 'tierra', oro: 'luz', remero: 'animas', hielo: 'frio', escarcha: 'frio' }); // (la sangre, lo de siempre: gotas y anillo; los gritos empujan el polvo, no fuego)
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (o.k === 'fuente' && hayCorona()) { const s = o.s ?? 1; coronaEn(o.x, o.y, 0.62 * s, 'sangre', { alto: 30 * s, d: 0.44, t: o.t ?? 0, gotas: 26 }); return null; } if (fluidoDe(o as any, fluido((o as any).p ?? PAL.sangre))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.sangre, ...o } as Fx; fxs.push(f); return f; }
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; marcas.clear(); manchasSeg = 0; });
(window as any).__berserkerFx = fxs;
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
/** Un sonido que llega más tarde (con el reloj del juego, no con setTimeout). */
const sonLuego = (id: string, x: number, y: number, vol: number, tono: number, retraso: number) => fx({ k: 'sonido', x, y, d: retraso + 0.05, t: -retraso, c: id, s: vol, r: tono });
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
/** El respiro del golpe pesado (lo baja el reloj del juego, como el de siempre). */
const respiro = (v: number) => { if (jRef) (jRef as any).congela = Math.max((jRef as any).congela ?? 0, v); };
/** El golpe de cámara hacia donde va el golpe (lo baja acc.temblor). */
function patada(ux: number, uy: number, k: number) { if (!jRef) return; const sx = ux - uy, sy = (ux + uy) / 2, l = Math.hypot(sx, sy) || 1; (jRef as any).patada = { dx: sx / l, dy: sy / l, k, t: performance.now() }; }
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); return true; }
const cerca = (j: Juego, x: number, y: number, r = 0.9) => { let b: any = null, bd = r; for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } return b; };
const enRadio = (j: Juego, x: number, y: number, r: number) => (j.monstruos as any[]).filter((m) => !m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) <= r && tocaFx(x, y, m));
// (las manchas de sangre que deja en el piso: el sistema de siempre de mundo.ts, con su tope; aquí además a lo sumo 14 por segundo)
let manchasSeg = 0;
function mancha(x: number, y: number, r: number, forma: 'charco' | 'salpicadura' | 'gota' | 'rastro', ang = 0, tipo: 'sangre' | 'hielo' = 'sangre') {
  if (!jRef || manchasSeg > (E.tactil ? 7 : 14)) return; manchasSeg++;
  ponerMancha(jRef, { x, y, r, color: tipo === 'hielo' ? '#a8d0ec' : '#6a0a0a', t: 0, tipo, forma, ang, sem: Math.floor(R() * 8), pal: 'rojo', ...(forma === 'charco' ? { rmax: r * 1.4 } : {}) });
}

// ---------------------------------------------------------------- recetas
/** La sangre que sale en abanico hacia (ux, uy): gotas con su peso que caen y manchan el piso. */
function sangre(x: number, y: number, z: number, n: number, ux = 0, uy = 0, abre = 1.6, v0 = 1.5, v1 = 4.5, sube = 160) {
  const base = Math.atan2(uy, ux), nn = Math.round(n * KT());
  for (let i = 0; i < nn; i++) { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1); fx({ k: 'gota', x, y, z: z + rnd(-5, 5), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), d: 2.6, s: R() < 0.3 ? 3 : 2, c: C_SANGRE[Math.floor(R() * C_SANGRE.length)] }); }
}
/** Piedras que saltan del piso con su canto oscuro, rebotan una vez y quedan un rato. */
function rocas(x: number, y: number, n: number, v0: number, v1: number, sube = 180, r0 = 0) {
  for (let i = 0, nn = Math.round(n * KT()); i < nn; i++) { const an = R() * 6.2832, v = rnd(v0, v1), rr = r0 * Math.sqrt(R()); fx({ k: 'roca', x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.5, sube), d: 1.6, s: R() < 0.4 ? 3 : 2, c: C_ROCA[Math.floor(R() * C_ROCA.length)] }); }
}
/** Bocanadas de polvo que suben y se abren (n de ellas, en corro de radio r o juntas). */
function polvo(x: number, y: number, n: number, r: number, tam = 7, d = 1.1, c = 0) {
  const cols = c === 1 ? ['#5a1010', '#8a2a20', '#2a0606'] : c === 2 ? ['#a8c4dc', '#d0e2f0', '#48627a'] : ['#7a6a52', '#a8967a', '#3a2e22'];
  for (let i = 0, nn = Math.round(n * KT()); i < nn; i++) { const an = (i / Math.max(1, nn)) * 6.2832 + R() * 0.5, rr = r * rnd(0.6, 1); fx({ k: 'polvo', x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: rnd(2, 8), vx: Math.cos(an) * rnd(0.4, 1.2), vy: Math.sin(an) * rnd(0.4, 1.2), d: d * rnd(0.8, 1.2), s: tam * rnd(0.7, 1.2), m: cols, t: -R() * 0.06 }); }
}
/** La raja recta hacia donde iba el golpe (y dos ramas): la grieta pesada del hachazo. */
function fisura(x: number, y: number, ux: number, uy: number, largo: number, p: Pal, d: number, ramas = 2) {
  let s = Math.floor(R() * 1e6); const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const base = Math.atan2(uy, ux), gs: Grieta[] = [];
  const una = (an0: number, l: number, x0 = 0, y0 = 0) => { const pts: [number, number][] = [[x0, y0]]; let an = an0, xx = x0, yy = y0; const tr = 5; for (let k = 0; k < tr; k++) { an += (r() - 0.5) * 0.6; xx += Math.cos(an) * l / tr; yy += Math.sin(an) * l / tr; pts.push([xx, yy]); } gs.push({ pts }); return pts; };
  const pr = una(base, largo); una(base + Math.PI, largo * 0.35);
  for (let i = 0; i < ramas; i++) { const q = pr[1 + Math.floor(r() * 3)]; una(base + (r() < 0.5 ? 1 : -1) * rnd(0.6, 1.1), largo * rnd(0.3, 0.5), q[0], q[1]); }
  fx({ k: 'grieta', x, y, d, g: gs, p, s: 12 });
}
/** El golpe pesado en el blanco: el reventón de pixel en capas, la raja hacia adelante, la sangre, las piedras y el polvo. */
function golpePesado(j: Juego, x: number, y: number, z: number, ux: number, uy: number, peso: number, fuerte: boolean, p = PAL.furia, hueso = false) {
  const k = peso * (fuerte ? 1.35 : 1);
  fx({ k: 'impacto', x, y, z, d: 0.3 + 0.06 * k, s: 0.5 + k * 1.75, p, ang: angPant(ux, uy) }); if (hayAire() && llamasListas()) { // (el hachazo es peso, no magia: el polvo que salta, el aire que empuja y la sangre que se abre del cuerpo)
    polvoEn(x, y, 0.85 + 0.55 * k, null, 0.85); ondaAire(x, y, 1.5 + 0.8 * k, { z: 10, d: 0.3, amp: 0.6 + 0.25 * k }); if (!hueso) coronaEn(x, y, 0.42 + 0.2 * k, 'sangre', { z: z * 0.72, alto: 9 + 6 * k, d: 0.26 + 0.05 * k, dir: 0.75, ux, uy, gotas: 10 + 8 * k, fino: true });
  } else { fx({ k: 'onda', x, y, d: 0.36, r: 1 + 0.7 * k, p, s: 2.2 }); fx({ k: 'anillo', x, y, d: 0.4, r: 1.5 + 0.9 * k, s: 0.32, p: p === PAL.sangre ? ANILLO_SANGRE : ANILLO_FURIA }); }
  // el tajo que queda marcado sobre el blanco, cruzado al golpe (el hachazo se lee en el cuerpo, no solo en la media luna)
  fx({ k: 'cicatriz', x, y, z: z + 2, d: 0.34, ang: angPant(ux, uy) + (R() < 0.5 ? 1.15 : -1.15), p, s: 0.9 + 0.35 * k });
  fisura(x, y, ux, uy, 1.6 + 1.2 * k, p === PAL.sangre ? PAL.sangre : PAL.furia, 1.6 + k);
  if (!hueso) { sangre(x, y, z, 6 + 8 * k, ux, uy, 1.4, 1.5, 3.5 + 1.5 * k, 150); mancha(x + ux * (0.5 + 0.2 * k), y + uy * (0.5 + 0.2 * k), 0.45 + 0.2 * k, 'salpicadura', Math.atan2(uy, ux)); }
  rocas(x + ux * 0.4, y + uy * 0.4, 2 + 3 * k, 1, 2.5 + k, 150);
  polvo(x, y, Math.round(1 + k), 0.4, 5 + 2 * k, 0.8);
  patada(ux, uy, 2.5 + 2.5 * k); sacude(0.08 + 0.1 * k); respiro(fuerte ? 0.05 + 0.02 * k : 0.02 + 0.015 * k);
  void j;
}
/** Las ondas del grito alrededor del héroe (en el aire, desde el pecho) y su aro en el piso. */
function grito(h: any, r: number, p: Pal, n: number, d: number, jag: number, gap = 0.12) {
  // (23 dic 2026: el grito no se ve, se ve lo que mueve: el aire que deforma, los trazos y el polvo barrido del piso; los óvalos de línea se leían como un radar)
  if (hayAire() && llamasListas()) { ondaAire(h.x, h.y, r * 1.12, { z: 22, d: 0.3 + d * 0.32, rgb: p.rgb, n: Math.min(3, n), cada: gap * 1.25, amp: 0.8 + 0.09 * r }); if (p !== PAL.hielo) polvoEn(h.x, h.y, r * 0.92, p === PAL.sangre ? 'sangre' : p === PAL.remero ? 'animas' : null, 0.85); return; }
  for (let i = 0; i < n; i++) fx({ k: 'grito', x: h.x, y: h.y, d, t: -i * gap, r, p, jag, m: h });
  fx({ k: 'onda', x: h.x, y: h.y, d: d * 0.9, r, p, s: 2.6, m: { suma: true } }); fx({ k: 'onda', x: h.x, y: h.y, d: d, t: -gap * 1.5, r: r * 0.7, p, s: 1.6, m: { suma: true } });
  for (let i = 0; i < Math.min(2, n); i++) fx({ k: 'banda', x: h.x, y: h.y, d: d * 0.95, t: -i * gap * 2, r, p });
}
/** La marca sobre cada enemigo que tocó el grito: el miedo (rugido), el valor encogido (bramido), el miedo helado (el canto). */
const marcas = new Map<any, { k: string; hasta: number; p: Pal }>();
function marcar(j: Juego, x: number, y: number, r: number, k: string, dur: number, p: Pal) {
  // (el bramido es una maldición del juego: sin el humo morado y la calavera del maldito, que son del nigromante; su marca es la de aquí)
  for (const m of enRadio(j, x, y, r)) { if (k === 'debil' && m.maldicion) m.maldicion.sinHumo = true; const v = marcas.get(m); if (!v || v.hasta < j.t + dur) marcas.set(m, { k, hasta: j.t + dur, p }); if (marcas.size > (E.tactil ? 6 : 12)) break; }
}
/** La sangre que vuelve al héroe en hilos (la Sangría, la Ejecución, el Río carmesí). */
function bebe(x: number, y: number, z: number, n: number, retraso = 0) {
  for (let i = 0, nn = Math.round(n * KT()); i < nn; i++) fx({ k: 'bebe', x, y, z: z + rnd(-6, 6), d: rnd(0.4, 0.6), t: -retraso - i * 0.03, x0: rnd(-0.25, 0.25), y0: rnd(-0.25, 0.25), s: R() < 0.4 ? 2 : 1, c: C_SANGRE[Math.floor(R() * 3)] });
}
/** La ola de sangre: la cresta que corre del héroe a su radio, con gotas que suelta y los charcos que deja. */
function ola(x: number, y: number, r: number, d: number, retraso = 0) {
  if (hayCorona()) { coronaEn(x, y, r, 'sangre', { d: d * 0.95, t: -retraso, alto: 13 + 7 * Math.sqrt(r), gotas: 14 + 9 * r }); return; } // (la lámina que se levanta y se rompe en gotas, render/corona.ts)
  fx({ k: 'ola', x, y, d: d + retraso, t: -retraso, r, p: PAL.sangre });
  for (let i = 0, n = Math.round(7 * KT()); i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.6, rr = r * rnd(0.65, 1); fx({ k: 'gota', x: x + Math.cos(an) * rr * 0.4, y: y + Math.sin(an) * rr * 0.4, z: 8, vx: Math.cos(an) * rnd(2, 4), vy: Math.sin(an) * rnd(2, 4), vz: rnd(120, 240), d: 2.4, t: -retraso - d * 0.3, s: 2, c: C_SANGRE[Math.floor(R() * 3)] }); }
}

/** Un golpe de un poder del berserker en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeBerserker(ev: any): boolean {
  if (!berserkerViva() || !esBerserker(ev.hab) || !jRef) return false;
  const j = jRef, h = j.heroe, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = !!(ev.crit || ev.mata), t = j.t, hab = ev.hab as string, ux = ev.ux || 1, uy = ev.uy || 0, hueso = !!ev.hueso;
  switch (hab) {
    case 'tajo_salvaje': golpePesado(j, x, y, z, ux, uy, 1.1, fuerte); son('golpe_metal', x, y, 0.35, 0.7); return false;
    case 'doble_golpe': {
      // la cruz de los dos tajos: cada golpe deja su raya en el aire sobre el blanco, la segunda cruzada
      const segundo = !unaVez('dobleA' + Math.round(x * 3) + Math.round(y * 3), t, 0.4);
      fx({ k: 'cicatriz', x, y, z: z + 4, d: 0.5, ang: angPant(ux, uy) + (segundo ? -0.9 : 0.9), p: PAL.furia, s: segundo ? 1.15 : 1 });
      golpePesado(j, x, y, z, ux, uy, segundo ? 0.9 : 0.6, fuerte); if (segundo) son('golpe_metal', x, y, 0.3, 0.85); return false;
    }
    case 'hachazo_ancho': {
      if (ev.area) { if (!hueso) sangre(x, y, z, 5, ux, uy, 1.6, 1.2, 3); rocas(x, y, 2, 1, 2.5); return true; }
      golpePesado(j, x, y, z, ux, uy, 0.9, fuerte);
      // el surco del barrido en el piso, alrededor del blanco, del lado del héroe
      fx({ k: 'surco', x, y, d: 1.6, r: 1.8, ang: Math.atan2(uy, ux), p: PAL.tierra });
      polvo(x, y, 5, 1.4, 6, 1); return false;
    }
    case 'ejecucion': {
      if (!unaVez('ejec', t, 0.4)) return false;
      // el hacha del verdugo que cae de lo alto y se clava (lo pesado cae con ella, en seguir)
      const ya = fxs.find((q) => q.k === 'hacha' && q.t < 0.6); if (ya) ya.m = { fuerte }; else fx({ k: 'hacha', x, y, z: 0, d: 0.95, t: 0.1, ang: angPant(ux, uy), p: HACHA, m: { fuerte } });
      if (!hueso) { fx({ k: 'fuente', x, y, d: 0.9, s: fuerte ? 1.4 : 1.1 }); mancha(x, y, 0.9, 'charco'); bebe(x, y, z, 10, 0.25); }
      return false;
    }
    case 'desgarro': {
      golpePesado(j, x, y, z, ux, uy, 0.55, fuerte, PAL.sangre, hueso);
      // queda sangrando: gotas que le caen un rato y manchan donde va
      const m = cerca(j, x, y); if (m && !hueso) fx({ k: 'sangra', x, y, z, d: 2.4, m });
      return false;
    }
    case 'sangria': {
      golpePesado(j, x, y, z, ux, uy, 0.6, fuerte, PAL.sangre, hueso);
      if (!hueso) { bebe(x, y, z, 12); fx({ k: 'latido', x: h.x, y: h.y, d: 0.5, t: -0.45, p: PAL.sangre }); }
      return false;
    }
    case 'salto_lobo': case 'torrente_sangre': {
      // cada uno que aplasta al caer: su sangre y su piedra (lo del piso va con el efecto de la llegada)
      if (!hueso) sangre(x, y, z, 8, ux, uy, 1.8, 2, 4.5, 180); rocas(x, y, 2, 1.5, 3); if (hab === 'torrente_sangre' && !hueso) mancha(x + ux * 0.6, y + uy * 0.6, 0.6, 'salpicadura', Math.atan2(uy, ux));
      return true;
    }
    case 'torbellino': {
      // el filo que pasa: la sangre sale de lado (tangente al giro), chispas de acero
      const tx = -(y - h.y), ty = x - h.x, l = Math.hypot(tx, ty) || 1;
      if (!hueso) sangre(x, y, z, 7, tx / l, ty / l, 1.2, 2, 4.5, 120); fx({ k: 'impacto', x, y, z, d: 0.24, s: fuerte ? 1.3 : 0.9, p: PAL.acero, ang: angPant(tx / l, ty / l) });
      fx({ k: 'cicatriz', x, y, z: z + 2, d: 0.3, ang: angPant(tx / l, ty / l), p: PAL.acero, s: 0.9 }); rocas(x, y, 2, 1.5, 3, 120);
      return true;
    }
    case 'desatar': case 'alarido': case 'canto_invierno': case 'marea_roja': case 'rio_carmesi': case 'ira_jarl': {
      // lo que reparte la nova: cada blanco con lo suyo, contenido (la nova grande va en el efecto)
      const pp = hab === 'canto_invierno' ? PAL.hielo : hab === 'alarido' ? PAL.alarido : hab === 'desatar' || hab === 'ira_jarl' ? PAL.furia : PAL.sangre;
      if (hab === 'canto_invierno') { fx({ k: 'escarcha', x, y, d: 3.5, r: 0.7 }); for (let i = 0; i < 1; i++) fx({ k: 'pua', x: x + rnd(-0.5, 0.5), y: y + rnd(-0.5, 0.5), d: 1.8, t: -0.1 - R() * 0.2, s: rnd(14, 24), r: rnd(-0.3, 0.3) }); return true; }
      if (hab === 'rio_carmesi') { if (!hueso) { fx({ k: 'fuente', x, y, d: 0.8, s: 1, t: -R() * 0.1 }); fx({ k: 'hierve', x, y, d: 2.6, r: 0.8 }); mancha(x, y, 0.7, 'charco'); bebe(x, y, z, 6, 0.2); } return true; }
      if (hab === 'marea_roja') { if (!hueso) { sangre(x, y, z, 7, ux, uy, 1.4, 1.5, 3.5); mancha(x + ux * 0.4, y + uy * 0.4, 0.55, 'salpicadura', Math.atan2(uy, ux)); } return true; }
      if (!hueso && pp !== PAL.alarido) sangre(x, y, z, hab === 'ira_jarl' ? 3 : 5, ux, uy, 1.6, 1.5, 3.5); rocas(x, y, hab === 'ira_jarl' ? 1 : 2, 1, 2.5); fx({ k: 'impacto', x, y, z, d: 0.2, s: 0.6, p: pp, ang: angPant(ux, uy) });
      return true;
    }
  }
  return false;
}

/** Un efecto nuevo de un poder del berserker: true si se encargó (no va la materia de siempre). */
export function efectoBerserker(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!berserkerViva() || !esBerserker(e.hab)) return false;
  const h = j.heroe as any, x = e.x, y = e.y, t = j.t, id = e.id, enH = Math.hypot(x - h.x, y - h.y) < 0.7;
  switch (e.hab) {
    case 'rugido': if (!enH || !unaVez('rug', t, 0.4)) return true;
      // el rugido: ondas dentadas de ocre que salen del pecho a 5 casillas, el polvo que levanta y la marca del miedo en cada uno
      grito(h, 5, PAL.rugido, 4, 0.7, 0.55, 0.09); polvo(h.x, h.y, 10, 2.6, 6, 0.9);
      sacude(0.25); son('rugido_jefe', h.x, h.y, 0.32, 1.35); return true;
    case 'bramido': if (!enH || !unaVez('bram', t, 0.4)) return true;
      // el bramido: cuatro anillos de bronce gruesos que barren el piso a su radio (se leen como el grito que encoge el valor), las
      // ondas en el aire y la marca del valor encogido en cada uno
      grito(h, 6.4, ANILLO_BRONCE, 3, 1.1, 0.3, 0.2); if (!hayAire()) for (let i = 0; i < 4; i++) fx({ k: 'anillo', x: h.x, y: h.y, d: 1.3 - i * 0.08, t: -i * 0.17, r: 7 - i * 0.6, s: 0.6 - i * 0.07, p: ANILLO_BRONCE });
      polvo(h.x, h.y, 6, 2.2, 7, 0.9); marcar(j, h.x, h.y, 5, 'debil', 4, PAL.bronce);
      sacude(0.18); son('campana', h.x, h.y, 0.3, 0.45); return true;
    case 'grito_guerra': if (!enH || !unaVez('grg', t, 0.4)) return true;
      grito(h, 3.2, PAL.furia, 3, 0.6, 0.35, 0.1); if (hayAire()) { for (let i = 0, n = Math.round(9 * KT()); i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.4; const sq = sitioFx(h.x, h.y, h.x + Math.cos(an) * 1.05, h.y + Math.sin(an) * 1.05); if (sq) ponerFx(hogueraDe(9 + 6 * R(), i)[0], 'fuego', sq[0], sq[1], { d: 0.55 + 0.35 * R(), t: -0.05 - 0.12 * R(), luz: i % 3 ? 0 : 0.6, sem: i * 41 }); } } else fx({ k: 'estallido', x: h.x, y: h.y, z: altoHeroe(), d: 0.4, s: 0.8, p: PAL.furia, n: 10 });
      sacude(0.15); son('golpe_carne', h.x, h.y, 0.25, 0.6); return true;
    case 'canto_remero': if (!enH || !unaVez('rem', t, 0.5)) return true;
      // el canto del remero: tres tiempos de remo, cada uno una onda verde lenta y su aro
      for (let i = 0; i < 3; i++) { fx({ k: 'grito', x: h.x, y: h.y, d: 0.9, t: -i * 0.42, r: 3.6, p: PAL.remero, jag: 0, m: h, n: 1 }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.85, t: -i * 0.42, r: 3.4, p: PAL.remero, s: 1 }); }
      for (let i = 0; i < 3; i++) sonLuego('curar', h.x, h.y, 0.22, 0.75 + i * 0.12, i * 0.42);
      // la vida que sube con el canto: motas verdes que suben del piso alrededor, a compás
      for (let i = 0, n = Math.round(24 * KT()); i < n; i++) { const an = R() * 6.2832, rr = rnd(0.3, 1.6); fx({ k: 'estallido', x: h.x + Math.cos(an) * rr, y: h.y + Math.sin(an) * rr, z: rnd(2, 20), d: rnd(0.8, 1.3), t: -(i % 3) * 0.42 - R() * 0.15, s: 0, p: PAL.remero, n: 0, vz: rnd(40, 80) }); }
      fx({ k: 'onda', x: h.x, y: h.y, d: 1.6, r: 1.2, p: PAL.remero, s: 0, m: { runas: true } });
      return true;
    case 'piel_hierro': if (!enH || !unaVez('piel', t, 0.5)) return true;
      // las placas de hierro que se le cierran encima con su chispa, y el grito gris
      grito(h, 2.6, PAL.hierro, 3, 0.55, 0.1, 0.1); fx({ k: 'onda', x: h.x, y: h.y, d: 1.2, r: 1.1, p: PAL.hierro, s: 0, m: { runas: true } });
      for (let i = 0, n = 6; i < n; i++) fx({ k: 'placa', x: h.x, y: h.y, d: 0.75, t: -i * 0.03, ang: (i / n) * 6.2832, z: altoHeroe() * rnd(0.55, 1.2), m: h });
      son('golpe_metal', h.x, h.y, 0.45, 0.7); sonLuego('bloqueo', h.x, h.y, 0.4, 0.8, 0.3); return true;
    case 'cuerno_ancestros': if (!enH || !unaVez('cuer', t, 0.5)) return true;
      // el cuerno: ondas de oro largas y lentas que llegan lejos, y el aro de runas que queda en el piso
      grito(h, 6, PAL.oro, 3, 1.15, 0.05, 0.22); fx({ k: 'onda', x: h.x, y: h.y, d: 1.6, r: 2.6, p: PAL.oro, s: 0, m: { runas: true } });
      sacude(0.15); son('grito_guerra', h.x, h.y, 0.3, 0.55); son('trueno', h.x, h.y, 0.15, 1.6); return true;
    case 'pacto_herida': if (!enH || !unaVez('pacto', t, 0.5)) return true;
      // el pacto: el sello de sangre bajo los pies, la sangre que cae de la mano y el latido
      fx({ k: 'sello', x: h.x, y: h.y, d: 2.4, r: 1.5 }); fx({ k: 'latido', x: h.x, y: h.y, d: 0.55, p: PAL.sangre });
      { const mn = manoAhora(); fx({ k: 'sangra', x: h.x, y: h.y, z: mn ? Math.max(20, altoHeroe() * 0.9) : altoHeroe() * 0.9, d: 1.6, m: h }); }
      grito(h, 2, PAL.sangre, 2, 0.5, 0.2, 0.12); son('golpe_carne', h.x, h.y, 0.4, 0.75); return true;
    case 'alarido': if (!enH || !unaVez('ala', t, 0.4)) return true;
      // el alarido: ondas dentadas rápidas que rompen el piso, polvo y piedras
      grito(h, 5, PAL.alarido, 4, 0.5, 0.7, 0.07); fx({ k: 'grieta', x: h.x, y: h.y, d: 2.2, g: grietasDe(8, 3.92, Math.floor(R() * 1e6)), p: PAL.tierra, s: 9 });
      polvo(h.x, h.y, 7, 3.2, 8, 1); rocas(h.x, h.y, 8, 1.5, 4, 180, 2.5); sacude(0.35); respiro(0.04);
      son('explosion', h.x, h.y, 0.3, 0.75); return true;
    case 'canto_invierno': if (!enH || !unaVez('inv', t, 0.8)) return true;
      // el canto que hiela: ondas frías lentas a 8 casillas, la escarcha a su radio, púas de hielo que salen en olas y la nieve
      grito(h, 8, PAL.hielo, 2, 1.3, 0.15, 0.32); fx({ k: 'escarcha', x: h.x, y: h.y, d: 5, r: 6.5 });
      for (let i = 0, n = Math.round(9 * KT()); i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.3, rr = rnd(1.5, 6.5); fx({ k: 'pua', x: h.x + Math.cos(an) * rr, y: h.y + Math.sin(an) * rr, d: 1.9, t: -0.15 - rr * 0.08, s: rnd(18, 34), r: Math.cos(an) * 0.25 }); }
      fx({ k: 'nieve', x: h.x, y: h.y, d: 3.4, r: 7 });
      sacude(0.5); respiro(0.06); son('hielo_impacto', h.x, h.y, 0.55, 0.6); sonLuego('hielo_impacto', h.x, h.y, 0.35, 0.85, 0.26); return true;
    case 'desatar': if (!enH || !unaVez('des', t, 0.5)) return true;
      // la furia desatada: el estallido rojo de rayos, dos ondas, el piso partido que brilla, piedras y polvo
      fx({ k: 'estallido', x: h.x, y: h.y, z: altoHeroe() * 0.8, d: 0.45, s: 1.6, p: PAL.furia, n: 16 });
      fx({ k: 'onda', x: h.x, y: h.y, d: 0.45, r: 3.5, p: PAL.furia, s: 1.5 }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.55, t: -0.08, r: 2.4, p: PAL.sangre, s: 1.2 });
      fx({ k: 'grieta', x: h.x, y: h.y, d: 2.6, g: grietasDe(9, 4.62, Math.floor(R() * 1e6)), p: PAL.furia, s: 9 });
      rocas(h.x, h.y, 10, 2, 5, 220, 1.5); polvo(h.x, h.y, 5, 3, 10, 1);
      sacude(0.45); respiro(0.06); patada(0, 1, 4); son('explosion', h.x, h.y, 0.35, 0.8); son('grito_guerra', h.x, h.y, 0.3, 0.8); return true;
    case 'ira_jarl': if (!enH || !unaVez('jarl', t, 0.8)) return true;
      // el pisotón del jarl: la tierra se abre a su radio (grietas que brillan de furia), tres ondas, el muro de polvo y las piedras
      fx({ k: 'grieta', x: h.x, y: h.y, d: 3.4, g: grietasDe(14, 6.44, Math.floor(R() * 1e6)), p: PAL.furia, s: 9 });
            for (let i = 0; i < 3; i++) fx({ k: 'onda', x: h.x, y: h.y, d: 0.6, t: -i * 0.1, r: 4.5 - i * 1.1, p: i ? PAL.tierra : PAL.furia, s: 1.8 });
      fx({ k: 'estallido', x: h.x, y: h.y, z: altoHeroe() * 0.45, d: 0.5, s: 1.8, p: PAL.sangre, n: 14 });
      polvo(h.x, h.y, 3, 4.2, 12, 1.2); rocas(h.x, h.y, 6, 2, 6, 260, 3);
      sacude(0.8); respiro(0.08); patada(0, 1, 7); son('explosion', h.x, h.y, 0.5, 0.6); return true;
    case 'marea_roja': if (!enH || !unaVez('marea', t, 0.4)) return true;
      ola(h.x, h.y, 3.5, 0.6); polvo(h.x, h.y, 6, 1.5, 6, 0.8, 1); for (let i = 0; i < 5; i++) { const an = (i / 5) * 6.2832 + R(), rr = rnd(1.5, 3.2); mancha(h.x + Math.cos(an) * rr, h.y + Math.sin(an) * rr, rnd(0.4, 0.7), 'salpicadura', an); }
      sacude(0.25); son('golpe_carne', h.x, h.y, 0.5, 0.6); return true;
    case 'rio_carmesi': if (!enH || !unaVez('rio', t, 0.8)) return true;
      // el río: dos olas a su radio, el charco grande que hierve bajo él y la sangre de todos que vuelve
      ola(h.x, h.y, 4.5, 0.6); ola(h.x, h.y, 6, 0.8, 0.14); fx({ k: 'hierve', x: h.x, y: h.y, d: 3, r: 2 }); mancha(h.x, h.y, 1.6, 'charco');
      fx({ k: 'grieta', x: h.x, y: h.y, d: 2.4, g: grietasDe(10, 4.2, Math.floor(R() * 1e6)), p: PAL.sangre, s: 9 }); fx({ k: 'latido', x: h.x, y: h.y, d: 0.6, t: -0.55, p: PAL.sangre });
      sacude(0.55); respiro(0.06); son('explosion', h.x, h.y, 0.3, 0.55); son('golpe_carne', h.x, h.y, 0.55, 0.55); return true;
    case 'salto_lobo': if (!/onda_aterrizaje/.test(id) || !unaVez('salto' + Math.round(x * 2) + Math.round(y * 2), t, 0.3)) return true;
      // la caída: el cráter, las grietas, dos ondas, las piedras y el anillo de polvo
      fx({ k: 'grieta', x, y, d: 2.6, g: grietasDe(10, 3.78, Math.floor(R() * 1e6)), p: PAL.tierra, s: 9 });
      fx({ k: 'grieta', x, y, d: 2.0, g: grietasDe(5, 1.96, Math.floor(R() * 1e6)), p: PAL.furia, s: 9 });
      fx({ k: 'onda', x, y, d: 0.45, r: 2.6, p: PAL.tierra, s: 1.5 }); fx({ k: 'onda', x, y, d: 0.5, t: -0.07, r: 1.7, p: PAL.furia, s: 1.2 });
      fx({ k: 'impacto', x, y, z: 10, d: 0.3, s: 1.4, p: PAL.furia, ang: 0 });
      rocas(x, y, 12, 2, 5, 240, 1); polvo(x, y, 7, 2.4, 9, 1.1); mancha(x, y, 0.4, 'gota');
      sacude(0.5); respiro(0.06); patada(0, 1, 6); son('explosion', x, y, 0.32, 0.7); return true;
    case 'torrente_sangre': if (!/polvo_carga/.test(id) || !unaVez('torr' + Math.round(x * 2) + Math.round(y * 2), t, 0.3)) return true;
      // la llegada: la ola de sangre hacia adelante, la fuente, la onda y las grietas rojas
      { const d = h.dir as string, ang = ({ n: -0.785, ne: 0, e: 0.785, se: 1.571, s: 2.356, so: 3.142, o: -2.356, no: -1.571 } as Record<string, number>)[d] ?? 0, ux = Math.cos(ang), uy = Math.sin(ang);
        fx({ k: 'fuente', x: x + ux * 0.6, y: y + uy * 0.6, d: 0.8, s: 1.3 }); ola(x + ux * 0.4, y + uy * 0.4, 2.2, 0.45);
        fisura(x, y, ux, uy, 2.4, PAL.sangre, 2.4, 3); sangre(x, y, 20, 18, ux, uy, 1.4, 2.5, 6, 200);
        mancha(x + ux * 0.9, y + uy * 0.9, 1, 'salpicadura', ang); polvo(x, y, 6, 1.2, 6, 0.9, 1); rocas(x, y, 8, 2, 4.5, 200);
        sacude(0.45); respiro(0.06); patada(ux, uy, 6); son('golpe_carne', x, y, 0.6, 0.6); son('explosion', x, y, 0.2, 0.9); }
      return true;
    case 'torbellino': if (!enH || !unaVez('torbI', t, 1)) return true;
      // al arrancar el giro: el aro de acero que barre el piso, la arena que levanta en corro y el golpe de cámara
      fx({ k: 'anillo', x: h.x, y: h.y, d: 0.5, r: 2.4, s: 0.35, p: ANILLO_ACERO }); polvo(h.x, h.y, 8, 1.8, 8, 0.9); rocas(h.x, h.y, 6, 2, 4, 160, 1.6);
      sacude(0.2); son('golpe_metal', h.x, h.y, 0.3, 0.55); return true;
    case 'tajo_salvaje': case 'doble_golpe': case 'hachazo_ancho': case 'ejecucion': case 'desgarro': case 'sangria': return false; // (la salpicadura de siempre sigue)
  }
  return true;
}
/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). */
export function ocultoBerserker(e: any): boolean {
  if (!berserkerViva() || !esBerserker(e?.hab)) return false;
  // las ondas horneadas de los gritos (iguales en todos) y el aro del aterrizaje: ahora las ondas propias y el cráter
  if (/^(grito_guerra|onda_aterrizaje|polvo_carga|nova_sangre|nova_escarcha|pfx:fx_(grito|onda|nova))/.test(e.id)) return e.hab !== 'torbellino';
  if (e.id === 'pfx:fx_congelar') return true; // (el bloque de hielo horneado del congelado, casi blanco: el Canto ya pone su escarcha y sus púas en cada uno)
  if (/aura_furia|chispas_curacion/.test(e.id) && /^(grito_guerra|canto_remero|pacto_herida)$/.test(e.hab)) return true;
  return false;
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
let golpeoAnt = false, tRaya = 0, tReguero = 0, tFuria = 0, saltoAnt: any = null, segT = 0;
export function seguirBerserker(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirBerserker && w.__berserkerMs) { const d = performance.now() - t0; w.__berserkerMs.ms += d; const pk = (w.__berserkerKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!berserkerViva()) { fxs.length = 0; return; }
  segT += dt; if (segT > 1) { segT = 0; manchasSeg = 0; }
  const h = j.heroe as any, mio = h.d.clase === 'berserker';
  if (mio) {
    // el golpe con el hacha: la raja corta, la sangre y el polvo en el blanco, con su peso
    const ahora = !!h.golpeo && h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual);
    if (ahora && !golpeoAnt && !h.c?.distancia) { const m = h.tobj; if (m && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) < 3) {
      const ux = m.x - h.x, uy = m.y - h.y, l = Math.hypot(ux, uy) || 1, z = pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40));
      golpePesado(j, m.x, m.y, z, ux / l, uy / l, 0.6, false, PAL.furia, m.def?.sonido === 'hueso'); } }
    golpeoAnt = ahora;
    // (los que hiela el Canto: el bloque de hielo horneado del juego queda a cargo de este módulo, que no lo pinta)
    for (const e of j.efectos as any[]) if (e.id === 'pfx:fx_congelar' && !e.hab) e.hab = 'canto_invierno';
    // la Ejecución: el hacha del verdugo empieza a caer antes, así llega justo cuando el hachazo pega
    if (h.acc === 'atacar' && h.habActual === 'ejecucion' && !h.golpeo && h.tobj && !h.tobj.muerto && h.golpeEn - h.t <= 0.17 && h.golpeEn - h.t > 0 && unaVez('ejecA', j.t, 0.5)) { const m = h.tobj, ux = m.x - h.x, uy = m.y - h.y, l = Math.hypot(ux, uy) || 1; fx({ k: 'hacha', x: m.x, y: m.y, d: 0.95, t: 0.17 - (h.golpeEn - h.t), ang: angPant(ux / l, uy / l), p: HACHA, m: {} }); }
    // el Remolino: el filo raya el piso alrededor mientras gira, y las chispas del acero salen de lado
    if (h.torbellino > 0) { tRaya -= dt; while (tRaya <= 0) { tRaya += E.tactil ? 0.07 : 0.035; const an = j.t * 15 + R() * 0.4, rr = rnd(1.1, 1.8); fx({ k: 'raya', x: h.x + Math.cos(an) * rr, y: h.y + Math.sin(an) * rr, d: 1.3, ang: an + Math.PI / 2, p: PAL.tierra, s: rnd(0.7, 1.2) }); }
      if (R() < 0.6 * KT()) polvo(h.x, h.y, 1, 1.9, 7, 0.9);
      // cada media vuelta: el silbido del hierro y un golpe chico de cámara (el peso del giro)
      if (unaVez('giroV', j.t, 0.21)) { son('tajo', h.x, h.y, 0.22, 0.5 + R() * 0.08); sacude(0.07); }
      // las chispas del acero que roza el piso, que salen de lado (tangentes al giro)
      if (R() < 0.7 * KT()) { const an = j.t * 15, rr = 1.6, cx = h.x + Math.cos(an) * rr, cy = h.y + Math.sin(an) * rr, tx = -Math.sin(an), ty = Math.cos(an); for (let q = 0; q < 3; q++) fx({ k: 'roca', x: cx, y: cy, z: 3, vx: tx * rnd(2, 4) + rnd(-0.6, 0.6), vy: ty * rnd(2, 4) + rnd(-0.6, 0.6), vz: rnd(60, 140), d: 0.5, s: 1, c: R() < 0.5 ? '#ffb050' : '#e0401a', m: 1 }); } }
    // el Torrente: el reguero de sangre por donde pasa
    const s = h.salto;
    if (s?.hab?.id === 'torrente_sangre') { tReguero -= dt; if (tReguero <= 0) { tReguero = 0.03; mancha(h.x + rnd(-0.15, 0.15), h.y + rnd(-0.15, 0.15), rnd(0.25, 0.4), 'rastro', Math.atan2(s.y1 - s.y0, s.x1 - s.x0)); sangre(h.x, h.y, 20, 2, 0, 0, 6.3, 0.5, 1.5, 80); } }
    // el Salto del lobo: la sombra que crece donde va a caer
    if (s?.hab?.id === 'salto_lobo' && s !== saltoAnt) fx({ k: 'sombraSalto', x: s.x1, y: s.y1, d: s.T + 0.04, r: 1.4 });
    saltoAnt = s;
    // la furia del jarl mientras dura (y el clamor de sangre, más contenido): brasas rojas que le salen del cuerpo
    const jarl = h.buffs?.ira_jarl, clamor = h.buffs?.grito_guerra || h.buffs?.pacto_herida;
    if (jarl || clamor) { tFuria -= dt; if (tFuria <= 0) { tFuria = (jarl ? 0.09 : 0.16) / KT(); const an = R() * 6.2832, rr = rnd(0.15, 0.45);
      fx({ k: 'estallido', x: h.x + Math.cos(an) * rr, y: h.y + Math.sin(an) * rr, z: rnd(8, altoHeroe() * 1.1), d: rnd(0.6, 1), s: 0, p: jarl ? PAL.furia : PAL.sangre, n: 0, vz: rnd(30, 60) }); } }
  }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t > f.d) { fxs.splice(i, 1); continue; } if (f.t < 0) continue;
    if (f.k === 'sonido') { if (!f.hecho) { f.hecho = true; son(f.c!, f.x, f.y, f.s, f.r); } continue; }
    if ((f.k === 'gota' || f.k === 'roca') && !f.hecho) { f.vz = (f.vz ?? 0) - (f.k === 'gota' ? 520 : 600) * dt; f.z += f.vz * dt; f.x += (f.vx ?? 0) * dt; f.y += (f.vy ?? 0) * dt;
      if (f.z <= 0) { f.z = 0; if (f.k === 'roca' && (f.vz ?? 0) < -120 && !f.m) { f.vz = -(f.vz ?? 0) * 0.3; f.vx = (f.vx ?? 0) * 0.4; f.vy = (f.vy ?? 0) * 0.4; f.m = 1; } else { f.hecho = true; f.t = 0; f.d = f.k === 'gota' ? 0.9 : f.s === 1 ? 0.15 : 1.1; if (f.k === 'gota' && R() < 0.22) mancha(f.x, f.y, rnd(0.15, 0.3), 'gota'); } } }
    if (f.k === 'polvo') { f.x += (f.vx ?? 0) * dt; f.y += (f.vy ?? 0) * dt; f.vx = (f.vx ?? 0) * (1 - 2 * dt); f.vy = (f.vy ?? 0) * (1 - 2 * dt); f.z += 14 * dt; }
    if (f.k === 'estallido' && f.n === 0) f.z += (f.vz ?? 40) * dt;
    if (f.k === 'sangra') { const m = f.m; if (m) { if (m.muerto && m !== j.heroe) f.d = Math.min(f.d, f.t); f.x = m.x; f.y = m.y; } if (R() < dt * (E.tactil ? 10 : 20)) fx({ k: 'gota', x: f.x + rnd(-0.12, 0.12), y: f.y + rnd(-0.12, 0.12), z: f.z * rnd(0.6, 1), vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0.3), vz: rnd(-10, 20), d: 2, s: 2, c: C_SANGRE[Math.floor(R() * 3)] }); }
    if (f.k === 'hacha' && !f.hecho && f.t >= 0.17) { f.hecho = true; const fu = !!f.m?.fuerte, ang = f.ang ?? 0, ux = Math.cos(ang), uy = Math.sin(ang);
      // el hacha llega: lo pesado cae con ella (la raja, la sangre, las piedras, la cámara y el respiro largo)
      fx({ k: 'grieta', x: f.x, y: f.y, d: 2.6, g: grietasDe(7, 2.66, Math.floor(R() * 1e6)), p: PAL.sangre, s: 9 });
      fx({ k: 'onda', x: f.x, y: f.y, d: 0.4, r: 1.6, p: PAL.sangre, s: 1.3 }); fx({ k: 'impacto', x: f.x, y: f.y, z: 26, d: 0.32, s: fu ? 1.8 : 1.5, p: PAL.sangre, ang: 0 });
      sangre(f.x, f.y, 26, 18, 0, 0, 6.3, 1.5, 4.5, 220); rocas(f.x, f.y, 8, 1.5, 4, 200); polvo(f.x, f.y, 6, 0.9, 6, 1);
      sacude(0.4); respiro(fu ? 0.09 : 0.07); patada(0, 1, 6); void ux; void uy; son('golpe_metal', f.x, f.y, 0.7, 0.62); son('explosion', f.x, f.y, 0.18, 1.1); }
  }
  // las marcas que vencieron o cuyo dueño murió
  for (const [m, v] of marcas) if (v.hasta < j.t || m.muerto) marcas.delete(m);
}

// ---------------------------------------------------------------- el dibujo de cada cosa
/** Las grietas del golpe pesado, gruesas (las de templario.ts son de un punto y sobre la arena no se leían): el labio oscuro y
 *  ancho, la raja del color, al rojo cerca del golpe mientras está fresca, y fría a marca oscura después. Se afinan hacia la punta. */
function grietasB(L: Lote, cx: number, cy: number, gs: Grieta[], u: number, calor: number, p: Pal, a: number) {
  for (const g of gs) { const tope = Math.max(1, Math.round((g.pts.length - 1) * u));
    for (let k = 0; k < tope; k++) { const [x0, y0] = g.pts[k], [x1, y1] = g.pts[k + 1], sx0 = (x0 - y0) * 16, sy0 = (x0 + y0) * 8, sx1 = (x1 - y1) * 16, sy1 = (x1 + y1) * 8;
      const pasos = Math.max(1, Math.round(Math.max(Math.abs(sx1 - sx0), Math.abs(sy1 - sy0)))), fin = k / Math.max(1, g.pts.length - 1), gr = fin < 0.34 ? 2 : fin < 0.7 ? 1 : 0;
      for (let q = 0; q <= pasos; q++) { const x = cx + sx0 + ((sx1 - sx0) * q) / pasos, y = cy + sy0 + ((sy1 - sy0) * q) / pasos;
        L.r(x - 1 - gr, y - 1, 3 + gr * 2, 2 + (gr > 1 ? 1 : 0), p.o, a * 0.85);
        L.r(x - (gr >> 1), y, 1 + gr, 1, calor > 0.45 && fin < 0.5 ? p.l : calor > 0.1 ? p.c : p.e, a * (calor > 0.1 ? 1 : 0.7)); } } }
}
/** Un anillo lleno en el piso entre el radio r - g y r (en casillas), fila a fila: el anillo de sonido grueso de los gritos. */
function anilloBanda(L: Lote, cx: number, cy: number, r: number, g: number, c: string, a: number, paso = 1) {
  const RX = rx(r), RY = ry(r), ri = Math.max(0, r - g), IX = rx(ri), IY = ry(ri);
  for (let yy = -Math.floor(RY); yy <= RY; yy += paso) { const w = Math.round(RX * Math.sqrt(Math.max(0, 1 - (yy / RY) ** 2))); if (w <= 0) continue;
    const wi = IY > 0 && Math.abs(yy) < IY ? Math.round(IX * Math.sqrt(Math.max(0, 1 - (yy / IY) ** 2))) : 0;
    if (wi > 0) { L.r(cx - w, cy + yy, w - wi, paso, c, a); L.r(cx + wi, cy + yy, w - wi, paso, c, a); } else L.r(cx - w, cy + yy, w * 2, paso, c, a); }
}
/** Pegar un lienzo horneado sin save/restore (con decenas de piedras, polvo y púas a la vez el save/restore costaba más que el dibujo). */
function pegaR(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  if (a <= 0.03) return; const op = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled; ctx.globalAlpha = Math.min(1, a); ctx.imageSmoothingEnabled = false; ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = op; ctx.imageSmoothingEnabled = sm;
}
/** Qué mitad del aro del grito se pinta (1 la de atrás, 2 la de adelante, 0 todo): cada una va en su lugar del orden. */
let mitadGrito = 0;
/** La altura del centro de la onda de un grito (sale del pecho y baja hacia el piso mientras se abre). */
const gritoCy = (f: Fx, hy: number) => { const u = Math.max(0, f.t / f.d), e = 1 - (1 - u) ** 2; return hy - altoHeroe() * (0.95 - 0.55 * e); };
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego) {
  const L = LA, u = Math.max(0, f.t / f.d), fin = 1 - u, [px, py] = aP(f.x, f.y), p = f.p;
  switch (f.k) {
    case 'grieta': { const ab = Math.min(1, f.t * (f.s || 3)), calor = Math.max(0, 1 - f.t / (f.d * 0.55)), al = Math.min(1, fin * 2.2);
      // (abierta del todo se pega horneada, en dos tonos; armarla punto a punto cada cuadro costaba)
      if (ab >= 1) { const cq = calor > 0.3 ? 0.5 : 0; /* (dos tonos: cada tono es otro horneado y en la Ira encimada costaba) */ let M = 4; for (const g of f.g!) for (const [gx, gy] of g.pts) M = Math.max(M, Math.abs((gx - gy) * 16), Math.abs((gx + gy) * 8)); M = Math.ceil(M) + 6;
        pegaR(ctx, hornea(`gr|${f.sem}|${cq}|${p.c}`, M * 2, M * 2, M, M, (Lq, ox, oy) => grietasB(Lq, ox, oy, f.g!, 1, cq, p, 1), hornoGr, 48), px, py, al); break; }
      grietasB(L, px, py, f.g!, ab, calor, p, al); L.pinta(ctx); break; }
    case 'onda': { const e = 1 - (1 - Math.min(1, u * 1.15)) ** 3, r = Math.max(0.15, f.r * e);
      if (f.m?.runas) { const k = Math.min(1, f.t / 0.25); aro(L, px, py, f.r, 2, p, fin * 0.9 * k); for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.2832 + f.t * 0.6, x = px + Math.cos(an) * rx(f.r), y = py + Math.sin(an) * ry(f.r); L.r(x - 2, y - 3, 5, 6, p.o, fin * 0.8 * k); L.r(x - 1, y - 2, 3, 4, (i % 3) ? p.c : p.l, fin * k); L.r(x, y - 3, 1, 6, p.l, fin * 0.8 * k); } L.pinta(ctx); break; }
      aro(L, px, py, r, Math.max(2, Math.round(2 + f.s * (1 - u) * 2)), p, Math.min(1, fin * 1.4)); if (u < 0.5) aro(L, px, py, r * 0.86, 1, p, (0.5 - u) * 1.4, false); L.pinta(ctx);
      // (los gritos: encima el filo del aro sumado como luz, así se lee sobre la arena naranja)
      if (f.m?.suma) { aro(L, px, py, r, Math.max(1, Math.round(1 + f.s * (1 - u))), { ...p, c: p.l }, Math.min(1, fin * 1.2) * 0.55, false, 0, 6.2832, false); L.pinta(ctx, true); } break; }
    case 'grito': { const m = f.m, [hx, hy] = m ? aP(m.x, m.y) : [px, py], e = 1 - (1 - u) ** 2, R0 = 0.35 + (f.r - 0.35) * e, RX = rx(R0) * 0.94, RY = RX * 0.56, cy = gritoCy(f, hy), a = Math.min(1, fin * 1.4) * (u < 0.08 ? u / 0.08 : 1);
      // la onda de sonido: un aro en el aire de trazo de pixel, quebrado en tramos (los huecos dicen que es sonido), dentado si es
      // áspero; adelante el filo claro arriba y el cuerpo oscuro abajo, atrás más tenue; se afina y se apaga al abrirse
      const jag = f.jag ?? 0, per = 2 * Math.PI * RX, paso = f.r > 5 ? 4.5 : 3, n = Math.max(24, Math.min(E.tactil ? 70 : 130, Math.round(per / paso))), g = fin > 0.7 ? 3 : fin > 0.35 ? 2 : 1, tramo = Math.max(6, Math.round(n / 14));
      for (let i = 0; i < n; i++) { const tr = Math.floor(i / tramo); if (hsh(f.sem + tr, 3) < 0.24) continue; const an = (i / n) * 6.2832, zz = jag ? (((i % 8) < 4 ? (i % 4) : 4 - (i % 4)) - 2) * jag * 1.4 : 0,
        x = Math.round(hx + Math.cos(an) * (RX + zz)), y = Math.round(cy + Math.sin(an) * (RY + zz * 0.56)), frente = Math.sin(an) > -0.15, aa = a * (frente ? 1 : 0.55); if (mitadGrito && (Math.sin(an) >= 0) !== (mitadGrito === 2)) continue;
        L.r(x, y + g, 2, 1, p.o, aa * 0.75); L.r(x, y, 2, g, p.c, aa); if (frente && (i & 1)) L.r(x, y - 1, 2, 1, p.l, aa * 0.85);
        // la estela de la onda: un segundo trazo fino detrás del frente y el aire que tiembla entre los dos (puntos sueltos del color)
        if ((i & 1) === 0) { const k2 = 0.86, x2 = Math.round(hx + Math.cos(an) * (RX + zz) * k2), y2 = Math.round(cy + Math.sin(an) * (RY + zz * 0.56) * k2); L.r(x2, y2, 2, 1, p.c, aa * 0.55); L.r(x2, y2 + 1, 2, 1, p.o, aa * 0.35); }
        if (hsh(f.sem + i, 7) < 0.18) { const k3 = 0.88 + 0.1 * hsh(i, f.sem), x3 = Math.round(hx + Math.cos(an) * RX * k3), y3 = Math.round(cy + Math.sin(an) * RY * k3); L.r(x3, y3, 1, 1, p.l, aa * 0.5); } }
      L.pinta(ctx); break; }
    case 'impacto': { const k = f.s, R0 = Math.round((8 + 10 * k) * (0.55 + u)), al = fin, ang = f.ang ?? 0, z = py - f.z, Rf = Math.max(2, Math.round(R0 * (0.62 - 0.3 * u)));
      // el reventón del golpe: un halo oscuro que tapa, un núcleo chico del color (no un disco: se leía como una mancha naranja) y
      // rayos gruesos y quebrados hacia donde iba el golpe, con el filo claro en la raíz; más largos cuanto más pesa
      aura(L, px, z, R0 * 1.3, R0 * 0.8, p.o, al * 0.9);
      for (let yy = -Rf; yy <= Rf; yy++) { const w = Math.round(Rf * Math.sqrt(Math.max(0, 1 - (yy / Rf) ** 2)) * (0.65 + 0.35 * hsh(f.sem, yy))); if (w > 0) L.r(px - w, z + yy, w * 2, 1, u < 0.3 ? p.c : p.e, al * 0.85); }
      const nr = 9; for (let i = 0; i < nr; i++) { const lado = i % 3 === 2, an = ang + (i - (nr - 1) / 2) * (lado ? 0.42 : 0.24) + (hsh(f.sem, i) - 0.5) * 0.2, l = R0 * (1.5 + hsh(f.sem, i + 9) * 1.8) * (0.55 + u * 0.9) * (lado ? 0.6 : 1);
        for (let q = Rf * 0.6; q < l; q += 2) { const qu = q / l, quie = (hsh(f.sem + i, Math.floor(q / 7)) - 0.5) * 3, x = px + Math.cos(an) * q - Math.sin(an) * quie, y = z + (Math.sin(an) * q + Math.cos(an) * quie) * 0.7, w = qu > 0.7 ? 1 : qu > 0.35 ? 2 : 3;
          L.r(x - 1, y - 1, w + 2, w + 1, p.o, al * 0.75); L.r(x, y, w, Math.max(1, w - 1), qu < 0.3 ? p.l : p.c, al); } }
      if (u < 0.25) { L.r(px - 3, z - 1, 7, 3, p.l, 1 - u / 0.25); L.r(px - 1, z - 3, 3, 7, p.l, 1 - u / 0.25); }
      L.pinta(ctx); break; }
    case 'cicatriz': { const ang = f.ang ?? 0, l = 22 * f.s, k = Math.min(1, f.t / 0.06), al = fin, z = py - f.z, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let q = -l * k; q <= l * k; q += 1) { const x = px + ca * q, y = z + sa * q, th = Math.max(1, Math.round(3 * (1 - Math.abs(q) / l))); L.r(x - 1, y - 1, 3, th + 2, p.o, al * 0.8); L.r(x, y, 2, th, Math.abs(q) < l * 0.5 ? p.l : p.c, al); }
      L.pinta(ctx); break; }
    case 'surco': { const ang = f.ang ?? 0, a0 = ang - 1.3, a1 = ang + 1.3, al = Math.min(1, fin * 1.6), n = 30, r = f.r * Math.min(1, f.t / 0.12);
      for (let i = 0; i <= n; i++) { const an = a0 + (a1 - a0) * (i / n), x = px + Math.cos(an) * rx(r) - Math.cos(ang) * rx(f.r) * 0.6, y = py + Math.sin(an) * ry(r) - Math.sin(ang) * ry(f.r) * 0.6, th = i < 3 || i > n - 3 ? 1 : 2;
        L.r(x - 2, y, 5, th + 1, p.o, al * 0.85); L.r(x - 1, y, 3, th, p.e, al); if (i % 3 === 0) L.r(x, y - 1, 2, 1, p.l, al * 0.7); }
      L.pinta(ctx); break; }
    case 'raya': { const ang = f.ang ?? 0, sx = Math.cos(ang) * 16 - Math.sin(ang) * 16, sy = (Math.cos(ang) + Math.sin(ang)) * 8, l = Math.hypot(sx, sy) || 1, al = Math.min(1, fin * 1.5), n = Math.round(10 * f.s);
      for (let q = -n; q <= n; q++) { const cv = (q / n) ** 2 * 3, x = px + (sx / l) * q, y = py + (sy / l) * q + cv; L.r(x - 1, y, 3, 1, p.o, al * 0.8); if (Math.abs(q) < n * 0.6) L.r(x, y - 1, 2, 1, u < 0.25 ? PAL.furia.c : p.c, al * 0.8); } L.pinta(ctx); break; }
    case 'polvo': { const cols = f.m as string[], s = f.s * (0.6 + u * 0.9), img = bocanada(s, cols[0], cols[1], cols[2]); pegaR(ctx, img, px, py - f.z, fin * 0.8); break; }
    case 'roca': { const z = py - f.z, s = f.s, al = f.hecho ? fin : 1, op = ctx.globalAlpha; ctx.globalAlpha = 0.3; if (!f.hecho && f.z > 1) { ctx.fillStyle = '#000000'; ctx.fillRect(Math.round(px) - 1, Math.round(py), s + 1, 1); } ctx.globalAlpha = al * 0.85; ctx.fillStyle = '#120c08'; ctx.fillRect(Math.round(px) - 1, Math.round(z) - 1, s + 2, s + 2); ctx.globalAlpha = al; ctx.fillStyle = f.c!; ctx.fillRect(Math.round(px), Math.round(z), s, s); ctx.globalAlpha = op; break; }
    case 'gota': { const z = py - f.z, al = f.hecho ? fin * 0.8 : 1, op = ctx.globalAlpha; ctx.globalAlpha = al; ctx.fillStyle = f.c!; if (f.hecho) ctx.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); else ctx.fillRect(Math.round(px), Math.round(z), f.s, f.s + ((f.vz ?? 0) < -60 ? 1 : 0)); ctx.globalAlpha = op; break; }
    case 'estallido': {
      if (f.n === 0) { const z = py - f.z, al = fin; L.r(px - 1, z - 1, 3, 3, p.o, al * 0.6); L.r(px, z, 2, 2, u < 0.4 ? p.l : p.c, al); L.pinta(ctx); break; }
      // la furia que revienta: rayos quebrados que salen del cuerpo y corren hacia afuera (cada uno un tramo que se va), por capas,
      // sin centro blanco
      const z = py - f.z, n = Math.round((f.n ?? 12) * (E.tactil ? 0.7 : 1)), R0 = 18 + 34 * f.s, e = 1 - (1 - u) ** 2, al = Math.min(1, fin * 1.8);
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + (hsh(f.sem, i) - 0.5) * 0.5, l = R0 * (0.6 + 0.7 * hsh(f.sem, i + 3)), q0 = l * (0.15 + 0.75 * e), q1 = Math.min(l, q0 + l * 0.45);
        let qx = 0, qy = 0; for (let q = q0; q < q1; q += 2) { const k2 = Math.floor(q / 6), quie = (hsh(f.sem + i, k2) - 0.5) * 5, x = px + Math.cos(an) * q - Math.sin(an) * quie, y = z + (Math.sin(an) * q + Math.cos(an) * quie) * 0.72, w = q > q0 + (q1 - q0) * 0.6 ? 1 : 2;
          L.r(x - 1, y - 1, w + 2, 3, p.o, al * 0.75); L.r(x, y, w, 2, q < q0 + (q1 - q0) * 0.35 ? p.l : p.c, al); qx = x; qy = y; }
        if (qx) L.r(qx, qy, 2, 2, p.e, al); }
      L.pinta(ctx); break; }
    case 'hacha': if (conFormaLuz()) { // (23 dic 2026: el hacha de un verdugo hecha de sangre que arde. Cae dando la vuelta, se entierra con el mango tirado hacia el héroe y se deshace en llamas)
        const ladoH = Math.cos(f.ang ?? 0) >= 0 ? 1 : -1, k = Math.min(1, f.t / 0.17), e = k * k, z = (1 - e) * 190, fin1 = -Math.PI / 2 - ladoH * 0.72, giro = fin1 - ladoH * 3.5 * (1 - e), lh = (ladoH > 0 ? -1 : 1) as 1 | -1, fu = f.m?.fuerte ? 2 : 1.75, q = f.t - 0.17, fuera = Math.max(0, (f.t - (f.d - 0.42)) / 0.42), a0 = ctx.globalAlpha;
        L.r(px - Math.round(26 * e), py - 1, Math.round(52 * e), 3, '#000000', 0.4 * e * (1 - fuera)); L.pinta(ctx);
        if (k < 1) { for (let g = 4; g >= 0; g--) { const e1 = Math.max(0, k - g * 0.085) ** 2, s = hachaDeLuz(fin1 - ladoH * 3.5 * (1 - e1), lh, fu, 'sangre', f.t * 18, [0, 1]); ctx.globalAlpha = a0 * (g ? 0.34 - 0.07 * g : 1); ctx.drawImage(s.c, Math.round(px - (1 - e1) * ladoH * 46) - s.ox, Math.round(py - (1 - e1) * 190) - s.oy); } ctx.globalAlpha = a0; break; }
        const s = hachaDeLuz(giro, lh, fu, 'sangre', f.t * 11, fuera > 0 ? [0, 1] : null), tiembla = q < 0.24 ? Math.round(Math.sin(q * 95) * 3 * (1 - q / 0.24)) : 0; ctx.save(); ctx.beginPath(); ctx.rect(px - 160, py - 220, 320, 222); ctx.clip(); ctx.globalAlpha = a0 * (1 - fuera) ** 0.8; ctx.drawImage(s.c, px + tiembla - s.ox, Math.round(py - 4 - fuera * 8) - s.oy); if (q < 0.1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (1 - q / 0.1) * 0.8; ctx.drawImage(s.c, px + tiembla - s.ox, py - 4 - s.oy); } ctx.restore(); void z; break; }
      { const ang = f.ang ?? 0, k = Math.min(1, f.t / 0.17), e = k * k, z = (1 - e) * 170, giro = -1.2 + 1.2 * e + Math.PI / 2 + (Math.cos(ang) > 0 ? 0 : 0), al = f.t > f.d - 0.25 ? (f.d - f.t) / 0.25 : 1;
      // el hacha cae girando, llega con el filo abajo y se queda clavada (hundida un tercio en el piso)
      if (k < 1) { for (let g = 1; g <= 3; g++) pegaR(ctx, spriteGira('hacha', giro - g * 0.18, 1.35, HACHA, PAL.sangre.c), px, py - z - 50 - g * 14, 0.18 * (4 - g)); L.r(px - 22 * e, py - 1, 44 * e, 3, '#000000', 0.35 * e); L.pinta(ctx); }
      else { const sh = Math.min(1, (f.t - 0.17) / 0.06), tiembla = f.t < 0.35 ? Math.round(Math.sin(f.t * 90) * 2 * (1 - (f.t - 0.17) / 0.18)) : 0; L.r(px - 18, py, 36, 3, '#000000', 0.4 * al); L.pinta(ctx);
        ctx.save(); ctx.beginPath(); ctx.rect(px - 80, py - 180, 160, 180 + 2); ctx.clip(); pegaR(ctx, spriteGira('hacha', giro, 1.35, HACHA, PAL.sangre.c), px + tiembla, py - 50 + 10 * sh, al); ctx.restore(); break; }
      pegaR(ctx, spriteGira('hacha', giro, 1.35, HACHA, PAL.sangre.c), px, py - z - 50, 1); break; }
    case 'fuente': { const al = fin, s = f.s, alto = Math.round(46 * s * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.85 + 0.15));
      // el chorro de sangre que sube del blanco y se abre arriba en gotas
      for (let k = 0; k < alto; k += 2) { const w = Math.max(1, Math.round((3 + 2 * s) * (1 - k / alto * 0.6))), wob = Math.round(Math.sin(k * 0.3 + f.t * 20) * 1.2); L.r(px - w + wob - 1, py - k - 1, w * 2 + 2, 3, PAL.sangre.o, al * 0.8); L.r(px - w + wob, py - k, w * 2, 2, k > alto * 0.7 ? PAL.sangre.l : PAL.sangre.c, al); }
      for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.4, q = u * 30 * s, x = px + Math.cos(an) * q, y = py - alto + Math.sin(an) * q + u * u * 40; L.r(x, y, 2, 2, PAL.sangre.c, al); }
      L.pinta(ctx); break; }
    case 'hierve': { const al = Math.min(1, fin * 2), n = Math.round(f.r * 6 * KT());
      // el charco que hierve: burbujas que crecen y revientan (el charco lo pone ponerMancha)
      for (let i = 0; i < n; i++) { const fase = (f.t * 1.8 + hsh(f.sem, i)) % 1, an = hsh(f.sem, i + 7) * 6.2832, d = Math.sqrt(hsh(f.sem, i + 3)) * f.r, x = px + Math.cos(an) * rx(d), y = py + Math.sin(an) * ry(d), s = Math.round(1 + fase * 3);
        if (fase < 0.85) { burbujaL(L, x, y - s, Math.min(4, s), PAL.sangre.c, PAL.sangre.l, PAL.sangre.o, al); }
        else { L.r(x - 3, y - 2, 2, 2, PAL.sangre.c, al); L.r(x + 2, y - 3, 2, 2, PAL.sangre.c, al); } }
      L.pinta(ctx); break; }
    case 'bebe': { const h = j.heroe, [hx, hy] = aP(h.x, h.y), k = Math.min(1, f.t / f.d), e = k * k * (3 - 2 * k), x0 = px + f.x0! * 16, y0 = py - f.z, x1 = hx, y1 = hy - altoHeroe() * 0.85, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(e * Math.PI) * 26;
      for (let g = 0; g < 3; g++) { const e2 = Math.max(0, e - g * 0.05), xg = x0 + (x1 - x0) * e2, yg = y0 + (y1 - y0) * e2 - Math.sin(e2 * Math.PI) * 26; L.r(xg, yg, f.s, f.s, g ? PAL.sangre.e : f.c!, 1 - g * 0.3); }
      L.r(x - 1, y - 1, f.s + 2, f.s + 2, PAL.sangre.o, 0.5); L.pinta(ctx); break; }
    case 'latido': { const h = j.heroe, [hx, hy] = aP(h.x, h.y), z = hy - altoHeroe() * 0.8, e = 1 - (1 - u) ** 2, R0 = 8 + 18 * e, al = fin;
      // el latido en el pecho cuando llega la sangre: dos aros de pixel rojos que se abren
      for (let r = 0; r < 2; r++) { const rr = R0 * (1 - r * 0.35), n = 24; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, x = hx + Math.cos(an) * rr, y = z + Math.sin(an) * rr * 0.75; L.r(x - 1, y, 3, 2, PAL.sangre.o, al * 0.7); L.r(x, y, 2, 1, r ? PAL.sangre.l : PAL.sangre.c, al); } }
      L.pinta(ctx); break; }
    case 'placa': { const h = f.m ?? j.heroe, [hx, hy] = aP(h.x, h.y), k = Math.min(1, f.t / 0.28), e = k * k, an = (f.ang ?? 0) + f.t * 2, rr = 34 * (1 - e) + 8, x = hx + Math.cos(an) * rr, y = hy - f.z + Math.sin(an) * rr * 0.5, al = f.t > f.d - 0.2 ? (f.d - f.t) / 0.2 : 1;
      pegaR(ctx, spriteGira('placa', an + 1.57, 1.5, PAL.hierro), x, y, al);
      if (k >= 1 && f.t < 0.4) { const q = (f.t - 0.28) / 0.12; for (let c = 0; c < 4; c++) { const a2 = c * 1.57 + f.sem, d2 = 3 + q * 9; L.r(x + Math.cos(a2) * d2, y + Math.sin(a2) * d2 * 0.7, 2, 2, c & 1 ? PAL.furia.l : PAL.furia.c, 1 - q); } L.r(x - 3, y - 1, 7, 2, PAL.hierro.l, 0.8 * (1 - q)); L.pinta(ctx); } break; }
    case 'sello': { const k = Math.min(1, f.t / 0.2), al = Math.min(1, fin * 1.6) * k; pegaR(ctx, selloSangre(f.r * (0.7 + 0.3 * k)), px, py, al * 0.9); break; }
    case 'escarcha': { const k = Math.min(1, f.t / 0.35), al = Math.min(1, fin * 1.8);
      // (horneada una vez a su radio entero y agrandada a puntos enteros mientras crece: hornear cada radio de la grande costaba 1 ms por cuadro)
      if (k >= 1) { pegaR(ctx, escarchaImg(f.r), px, py, al); break; }
      const s0 = escarchaImg(f.r), sc = 0.4 + 0.6 * k, w = Math.round(s0.c.width * sc), hh = Math.round(s0.c.height * sc), op = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled;
      ctx.globalAlpha = Math.min(1, al); ctx.imageSmoothingEnabled = false; ctx.drawImage(s0.c, Math.round(px - s0.ox * sc), Math.round(py - s0.oy * sc), w, hh); ctx.globalAlpha = op; ctx.imageSmoothingEnabled = sm; break; }
    case 'pua': { const k = Math.min(1, f.t / 0.12), al = Math.round((f.t > f.d - 0.4 ? (f.d - f.t) / 0.4 : 1) * 4) / 4, vis = Math.min(1, k) * (f.t > f.d - 0.4 ? 0.6 + 0.4 * al : 1); if (al <= 0.03) break;
      // la púa de hielo a puntos en el lote (sale del piso mostrando primero la punta y se hunde): pegar 15 lienzos chicos costaba
      // más de 1 ms en la nube; en el lote van todas juntas en pocos rellenos
      const h = Math.max(2, Math.round(f.s / 2) * 2), an = Math.max(2, Math.round(h / 7)), iq = Math.round(f.r * 5) / 5, hv = Math.max(1, Math.round(h * vis)), q = PAL.hielo, sombra = mezcla(q.c, q.o, 0.45);
      // (de a dos filas: la mitad de rectángulos; el canto oscuro es un rectángulo detrás del cuerpo)
      for (let kk = h - hv + ((h - hv) & 1); kk < h; kk += 2) { const uu = kk / h, w = Math.max(1, Math.round(an * (uu < 0.65 ? 1 - uu * 0.3 : (1 - uu) * 2.2))), ox = Math.round(iq * kk), y = py - kk + (h - hv) - 1;
        L.r(px - w - 1 + ox, y, w * 2 + 2, 2, q.o, al * 0.85); L.r(px - w + ox, y, w, 2, uu > 0.85 ? q.l : q.c, al); L.r(px + ox, y, w, 2, sombra, al); if (uu < 0.8) L.r(px - 1 + ox, y, 1, 2, q.l, al * 0.8); }
      L.r(px - an - 1, py, an * 2 + 2, 1, q.o, al * 0.6); L.pinta(ctx); break; }
    case 'nieve': { const n = Math.round(18 * KT()), al = Math.min(1, fin * 2) * Math.min(1, f.t / 0.3);
      for (let i = 0; i < n; i++) { const fase = (f.t * 0.6 + hsh(f.sem, i)) % 1, an = hsh(f.sem, i + 5) * 6.2832, d = Math.sqrt(hsh(f.sem, i + 11)) * f.r, x = px + Math.cos(an) * rx(d) + Math.sin(f.t * 2 + i) * 4, y = py + Math.sin(an) * ry(d) - (1 - fase) * 120;
        L.r(x, y, 2, 2, i % 3 ? PAL.escarcha.l : PAL.hielo.c, al * (fase < 0.9 ? 1 : (1 - fase) * 10)); }
      L.pinta(ctx); break; }
    case 'ola': { const e = 1 - (1 - Math.min(1, u * 1.2)) ** 2, r = Math.max(0.2, f.r * e), al = Math.min(1, fin * 1.8), n = Math.max(28, Math.min(E.tactil ? 48 : 90, Math.round(rx(r) * 0.6)));
      // la cresta de sangre: detrás de ella la lámina de sangre que corre (oscura, a medias), la cresta gruesa y desigual que se
      // rompe en gotas de pie, con su espuma clara arriba y la sombra delante
      if (u < 0.75) { const r2 = r * 0.92, RX = rx(r2), RY = ry(r2); for (let yy = -Math.floor(RY); yy <= RY; yy += 2) { const w = Math.round(RX * Math.sqrt(Math.max(0, 1 - (yy / RY) ** 2))), w0 = Math.round(w * 0.72); if (w <= 0) continue; L.r(px - w, py + yy, w - w0, 2, PAL.sangre.e, al * 0.45); L.r(px + w0, py + yy, w - w0, 2, PAL.sangre.e, al * 0.45); } }
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, ondu = Math.sin(an * 7 + f.sem) * 0.06 + Math.sin(an * 13) * 0.03, x = px + Math.cos(an) * rx(r) * (1 + ondu), y = py + Math.sin(an) * ry(r) * (1 + ondu), hv = hsh(f.sem, i),
        alto = Math.round((4 + 9 * (1 - e)) * (0.5 + hv) * Math.min(1, fin * 1.6) + 1), w = Math.max(2, Math.round(rx(r) * 6.2832 / n) + 1);
        L.r(x - w / 2, y + 1, w, 2, PAL.sangre.o, al * 0.85); L.r(x - w / 2, y - alto, w, alto + 1, hv > 0.5 ? PAL.sangre.c : '#8a0a12', al); L.r(x - w / 2, y - alto, w, 1, PAL.sangre.l, al * (hv > 0.3 ? 0.9 : 0.4));
        if (hv > 0.78) { const sube = Math.round((6 + 10 * hv) * Math.sin(Math.min(1, u * 2.5) * Math.PI)); L.r(x - 1, y - alto - sube - 1, 3, 3, PAL.sangre.o, al * 0.7); L.r(x, y - alto - sube, 2, 2, PAL.sangre.c, al); } }
      L.pinta(ctx); break; }
    case 'banda': { const e = 1 - (1 - Math.min(1, u * 1.15)) ** 3, r = Math.max(0.2, f.r * e), al = Math.min(1, fin * 1.3) * 0.32, RX = rx(r), RY = ry(r), w0 = 0.8;
      // la onda que corre por el piso: una banda llena entre el 78 y el 100 % del radio, tramada en filas (se lee como el frente del grito)
      for (let yy = -Math.floor(RY); yy <= RY; yy += 2) { const k = Math.sqrt(Math.max(0, 1 - (yy / RY) ** 2)), w = Math.round(RX * k), wi = Math.abs(yy) < RY * w0 ? Math.round(RX * w0 * Math.sqrt(Math.max(0, 1 - (yy / (RY * w0)) ** 2))) : 0; if (w <= 0) continue;
        if (wi > 0) { L.r(px - w, py + yy, w - wi, 2, p.c, al); L.r(px + wi, py + yy, w - wi, 2, p.c, al); } else L.r(px - w, py + yy, w * 2, 2, p.c, al); }
      L.pinta(ctx, true); break; }
    case 'anillo': { const e = 1 - (1 - Math.min(1, u * 1.45)) ** 3, r = Math.max(0.3, f.r * e), g = Math.max(0.08, f.s * (1 - 0.55 * u)), al = Math.min(1, fin * 1.5) * (u < 0.06 ? u / 0.06 : 1);
      // el anillo de sonido que barre el piso: la sombra fina por fuera (tapa), el resplandor ancho y tenue, el cuerpo del color y el
      // filo sumados como luz (en el piso: el héroe se pinta encima y no se lava)
      aro(L, px, py, r + 0.06, 1, p, al * 0.5, false, 0, 6.2832, true); L.pinta(ctx);
      anilloBanda(L, px, py, r + g * 0.6, g * 2.6, p.e, Math.round(al * 0.32 * 10) / 10, 2); anilloBanda(L, px, py, r, g, p.c, al * 0.85, 2); anilloBanda(L, px, py, r - g * 0.22, g * 0.34, p.l, al * 0.75, 2); L.pinta(ctx, true); break; }
    case 'sangra': break;
    case 'sombraSalto': { const k = Math.min(1, f.t / f.d), r = f.r * (0.3 + 0.7 * k); for (let yy = -Math.floor(ry(r)); yy <= ry(r); yy++) { const w = Math.round(rx(r) * Math.sqrt(Math.max(0, 1 - (yy / ry(r)) ** 2))); if (w > 0) L.r(px - w, py + yy, w * 2, 1, '#000000', 0.12 + 0.28 * k); }
      aro(L, px, py, r * 1.05, 1, PAL.furia, 0.4 + 0.5 * k, false); L.pinta(ctx); break; }
    case 'marca': break;
  }
}
/** La marca sobre la cabeza de un enemigo tocado por un grito (horneada por clase). */
function marcaImg(k: string, p: Pal) {
  return hornea(`marca|${k}`, 19, 17, 9, 8, (L, ox, oy) => {
    if (k === 'debil') { for (let i = 0; i < 2; i++) { const y = oy - 5 + i * 5; for (let q = -6; q <= 6; q++) { const yy = Math.round(y + (6 - Math.abs(q)) * 0.55); L.r(ox + q - 1, yy - 1, 3, 4, p.o, 0.9); L.r(ox + q, yy, 1, 2, i ? p.c : p.l, 1); } } return; }
    if (k === 'helado') { L.r(ox - 5, oy - 1, 11, 3, p.o, 0.8); L.r(ox - 1, oy - 5, 3, 11, p.o, 0.8); L.r(ox - 4, oy, 9, 1, p.l, 1); L.r(ox, oy - 4, 1, 9, p.l, 1); L.r(ox - 3, oy - 3, 1, 1, p.c, 1); L.r(ox + 3, oy + 3, 1, 1, p.c, 1); L.r(ox + 3, oy - 3, 1, 1, p.c, 1); L.r(ox - 3, oy + 3, 1, 1, p.c, 1); return; }
    // el miedo: el rayo dentado del susto
    const pts = [[0, -6], [-3, -1], [1, -1], [-2, 6]]; for (let s = 0; s < pts.length - 1; s++) { const [x0, y0] = pts[s], [x1, y1] = pts[s + 1], n = 8; for (let q = 0; q <= n; q++) { const x = ox + x0 + (x1 - x0) * q / n, y = oy + y0 + (y1 - y0) * q / n; L.r(x - 1, y - 1, 4, 3, p.o, 0.9); L.r(x, y, 2, 1, s === 0 ? p.l : p.c, 1); } }
  });
}

// (la carga y el fogonazo del pecho, peso_poder.ts: el color de cada poder tenía mucho blanco y, sumado, lavaba el pecho)
const TINTE: Record<string, RGB> = { canto_invierno: [70, 150, 220], alarido: [210, 160, 70], piel_hierro: [120, 128, 142], cuerno_ancestros: [210, 150, 60], rugido: [200, 150, 60], bramido: [180, 110, 50],
  canto_remero: [70, 160, 100], grito_guerra: [220, 70, 30], pacto_herida: [180, 20, 30], rio_carmesi: [190, 20, 30], ira_jarl: [220, 70, 30], desatar: [220, 60, 24], marea_roja: [180, 20, 30] };
export function tinteBerserker(j: Juego, hab: string | undefined, col: number[] | null): boolean {
  if (!berserkerViva() || j.heroe.d.clase !== 'berserker' || !hab || !TINTE[hab]) return false;
  if (col) { const t = TINTE[hab]; col[0] = t[0]; col[1] = t[1]; col[2] = t[2]; } return true;
}
/** El Remolino de hierro mientras gira: tres medias lunas de acero que dan la vuelta alrededor del héroe con su estela, el filo claro
 *  afuera y el cuerpo oscuro adentro; las de atrás detrás del cuerpo y las de adelante delante. */
function giroAcero(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any; if (!(h.torbellino > 0) || h.d.clase !== 'berserker') return;
  const [hx, hy] = aP(h.x, h.y), base = j.t * 15, z = altoHeroe() * 0.55, hp = h.x + h.y, hx0 = h.x, hy0 = h.y, cy = hy - z, tac = E.tactil, RO = 2.1, RI = 0.95;
  // dos hojas de hierro que barren: cada una deja detrás su abanico de acero (la banda entre 1,15 y 1,95 casillas, llena, que se
  // apaga hacia la cola), el filo claro en el canto de afuera y en la punta, el cuerpo oscuro en el de adentro y la sangre que lleva
  // el filo a media banda. Pintada a puntos seguidos (sin huecos); la mitad de atrás detrás del cuerpo y la de adelante delante.
  const hoja = (an0: number, frente: boolean) => () => { const L = LA, arco = 2.9, n = tac ? 40 : 76, nr = tac ? 4 : 7;
    for (let q = 0; q <= n; q++) { const cola = q / n, an = an0 - cola * arco, sn = Math.sin(an); if ((sn > 0) !== frente) continue; const ca = Math.cos(an), al = Math.round((1 - cola) ** 1.1 * 8) / 8; // (a octavos: cada alfa es otro relleno)
      const ro = RO - cola * 0.12, ri = RI + cola * 0.35;
      for (let k = 0; k <= nr; k++) { const rr = ri + (ro - ri) * (k / nr), x = hx + ca * rx(rr), y = cy + sn * ry(rr), borde = k === 0 || k === nr;
        // el cuerpo del abanico de acero, con rayas de luz que corren (el brillo que deja el filo) y la sangre a media banda en la cola
        const raya = !borde && (k % 2 === 1) && cola < 0.75, c = borde ? PAL.acero.o : raya ? (cola < 0.3 ? PAL.acero.l : PAL.acero.c) : k === 4 && cola > 0.25 ? PAL.sangre.c : cola < 0.2 ? PAL.acero.c : PAL.acero.e;
        L.r(x - 1, y - 1, 3, 3, c, al * (borde ? 0.75 : raya ? 0.9 : 0.6)); }
      const xo = hx + ca * rx(ro), yo = cy + sn * ry(ro); L.r(xo - 1, yo - 2, 3, 2, cola < 0.45 ? PAL.acero.l : PAL.acero.c, al); }
    // la cabeza de la hoja: el hierro macizo en la punta del abanico
    { const sn = Math.sin(an0); if ((sn > 0) === frente) { const ca = Math.cos(an0); for (let k = 0; k <= 16; k++) { const rr = RI + (RO + 0.12 - RI) * (k / 16), x = hx + ca * rx(rr), y = cy + sn * ry(rr); L.r(x - 2, y - 2, 5, 5, PAL.acero.o, 0.9); } for (let k = 0; k <= 16; k++) { const rr = RI + (RO + 0.12 - RI) * (k / 16), x = hx + ca * rx(rr), y = cy + sn * ry(rr); L.r(x - 1, y - 1, 3, 3, k > 12 ? PAL.acero.l : k > 5 ? PAL.acero.c : PAL.acero.e, 1); } } }
    L.pinta(ctx); };
  for (let a = 0; a < 2; a++) { const an0 = base + a * Math.PI; out.push({ ax: hx0, ay: hy0, rodea: { r: RO, lado: -1 }, prof: hp - 0.05, draw: hoja(an0, false), k: 'giro' } as Item, { ax: hx0, ay: hy0, rodea: { r: RO, lado: 1 }, prof: hp + 0.3, draw: hoja(an0, true), k: 'giro' } as Item); }
  // en el piso: la sombra pesada de la rueda y el aro del barrido que tiembla, con la arena que levanta
  out.push({ prof: -1e6 + hp + 0.6, draw: () => { const L = LA; for (let yy = -Math.floor(ry(1.9)); yy <= ry(1.9); yy += 2) { const w = Math.round(rx(1.9) * Math.sqrt(Math.max(0, 1 - (yy / ry(1.9)) ** 2))); if (w > 0) L.r(hx - w, hy + yy, w * 2, 2, '#000000', 0.18); }
    aro(L, hx, hy, 1.95 + 0.08 * Math.sin(j.t * 40), 3, PAL.tierra, 0.8, true, base, base + 5); aro(L, hx, hy, 1.95, 2, PAL.acero, 0.6, true, base, base + 2.4); L.pinta(ctx); }, k: 'giro' } as Item);
}
/** Todo lo del berserker en el orden del mundo. */
export function itemsBerserker(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!berserkerViva()) return [];
  const out: Item[] = [], hp = j.heroe.x + j.heroe.y;
  for (const f of fxs) { if (f.t < 0 || f.k === 'sangra' || f.k === 'marca' || f.k === 'sonido') continue;
    const plano = f.k === 'grieta' || f.k === 'onda' || f.k === 'banda' || f.k === 'anillo' || f.k === 'surco' || f.k === 'raya' || f.k === 'escarcha' || f.k === 'sello' || f.k === 'sombraSalto' || f.k === 'hierve' || (f.k === 'gota' && f.hecho) || (f.k === 'roca' && f.hecho), pr = f.x + f.y;
    const prof = plano ? -1e6 + pr + 0.6 : f.k === 'grito' ? (Math.sin(0) > 1 ? 0 : hp - 0.05) : f.k === 'bebe' || f.k === 'latido' || f.k === 'placa' ? hp + 0.2 : f.k === 'ola' ? pr + 0.1 : pr + (f.k === 'impacto' || f.k === 'cicatriz' ? 0.3 : f.k === 'hacha' ? (conFormaLuz() ? 0.95 : 0.3) : 0.05);
    // el grito: la mitad de atrás del aro va detrás del héroe y la de adelante delante (cada mitad en su lugar del orden)
    if (f.k === 'grito') { const mitad = (abajo: boolean) => () => { mitadGrito = abajo ? 2 : 1; dibFx(ctx, f, aP, j); mitadGrito = 0; };
      out.push({ que: f.k, mo: 'berserker', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: 1.5, lado: -1 }, prof: hp - 0.05, draw: mitad(false), k: 'grito' } as Item, { ax: f.x, ay: f.y, rodea: { r: 1.5, lado: 1 }, prof: hp + 0.3, draw: mitad(true), k: 'grito' } as Item); continue; }
    out.push({ que: f.k, mo: 'berserker', caja: CJ[f.k], ax: f.x, ay: f.y, prof, draw: () => dibFx(ctx, f, aP, j), k: f.k } as Item); }
  giroAcero(ctx, j, aP, out);
  for (const [m, v] of marcas) { const [mx, my] = aP(m.x, m.y), z = altoCuerpo(m) + 10 + Math.round(Math.sin(j.t * 6 + m.id) * 2), al = Math.min(1, (v.hasta - j.t) * 2);
    out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.4, draw: () => pegaR(ctx, marcaImg(v.k, v.p), mx, my - z, al), k: 'marca' } as Item); }
  const w = window as any; if (w.__medirBerserker) { w.__berserkerMs ??= { ms: 0, cuadros: 0 }; w.__berserkerMs.cuadros++; { const pk = (w.__berserkerKind ??= {}); for (const it of out) { const kk = 'n_' + ((it as any).k ?? 'otro'); pk[kk] = (pk[kk] ?? 0) + 1; } } for (const it of out) { const d = it.draw, k = (it as any).k ?? 'otro'; it.draw = () => { const t0 = performance.now(); d(); const dt = performance.now() - t0; w.__berserkerMs.ms += dt; const pk = (w.__berserkerKind ??= {}); pk[k] = (pk[k] ?? 0) + dt; }; } }
  return out;
}

/** Las luces del berserker (contenidas: rojas y bajas, no lavan al héroe ni al blanco). */
export function lucesBerserker(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!berserkerViva()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'impacto') out.push({ x: px, y: py, h: f.z, r: 40 + 30 * f.s, c: f.p.rgb, k: 0.45 * (1 - u) });
    else if (f.k === 'estallido' && f.n) out.push({ x: px, y: py, h: f.z, r: 60 + 30 * f.s, c: f.p.rgb, k: 0.2 * (1 - u) });
    else if (f.k === 'grieta' && f.p === PAL.furia && f.t < f.d * 0.5) out.push({ x: px, y: py, h: 4, r: 80, c: PAL.furia.rgb, k: 0.28 * (1 - f.t / (f.d * 0.5)) }); // (r fijo: `s` es la velocidad con que se abre)
    else if (f.k === 'escarcha' && f.r > 2) out.push({ x: px, y: py, h: 6, r: 160, c: PAL.hielo.rgb, k: 0.08 * (1 - u) });
    else if (f.k === 'grito' && f.n !== 1 && u < 0.4 && f.p !== PAL.hierro && f.p !== PAL.hielo) out.push({ x: px, y: py, h: 40, r: 70, c: f.p.rgb, k: 0.12 * (1 - u / 0.4) }); } // (la piel de yunque sin luz: la túnica clara del héroe quedaba blanca)
  const h = j.heroe as any; if (h.d.clase === 'berserker' && h.buffs?.ira_jarl) { const [hx, hy] = aP(h.x, h.y); out.push({ x: hx, y: hy, h: 8, r: 80, c: PAL.furia.rgb, k: 0.18 + 0.06 * Math.sin(j.t * 8) }); } // (baja y al piso: alta le encendía la túnica clara)
  return out.slice(0, 14);
}
/** El canto del cuerpo de la mejora (presencias.ts, `rimHeroe`): con la Ira del jarl o la Piel de yunque, del color hondo y a menos de
 *  la mitad (la túnica del B es casi blanca y el canto entero la dejaba blanca); undefined deja el de siempre. */
export function rimBerserker(j: Juego): [RGB, number] | null | undefined {
  if (!heroeBerserker()) return undefined; const b = j.heroe.buffs as any; if (!b?.ira_jarl && !b?.piel_hierro) return undefined;
  // (sin canto: aun a 0,3 la silueta corrida sobre la túnica casi blanca del B la llevaba sobre el 6 %; la furia y las placas ya dicen la mejora)
  return null;
}
(globalThis as any).__rimBerserker = rimBerserker;
/** El color de lo que acude al conjurar y del fogonazo del pecho (energia.ts): el hondo de cada poder, o null. */
(globalThis as any).__conjuroBerserker = (j: Juego, hab: string | undefined): RGB | null => (heroeBerserker() && j.heroe.d.clase === 'berserker' && hab && TINTE[hab] ? TINTE[hab] : null);
// (peso_poder.ts y presencias.ts lo llaman por aquí: importarlo armaba un ciclo de módulos con templario.ts)
(globalThis as any).__tinteBerserker = tinteBerserker; (globalThis as any).__heroeBerserker = heroeBerserker;
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__berserkerPrueba = { fx, grietasDe, golpePesado, grito, ola, PAL };
