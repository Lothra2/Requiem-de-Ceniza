// La intro del juego y la llegada al Refugio hechas en el motor, con el mismo director de las películas de los actos (Rick, 2 dic
// 2026: "los videos intro están como geométricos", "la catedral sale como pegada ahí"). Antes eran las diapositivas 3D de la
// Forja (ui/cine.ts, la clave 'intro' de portada.json) y, al crear un héroe, la carta ilustrada del acto 1 con la catedral
// recortada encima. Ahora todo pasa en las zonas de verdad del acto 1: el páramo, Santa Oria en su camposanto con su niebla y
// sus vitrales, la nave, el claustro, el Refugio y el fondo del pozo.
//
// - GUION_INTRO (unos 83 s): las once líneas de siempre de la intro (las mismas de portada.json, sin texto nuevo), cada una con
//   su toma. Sin partida: el héroe es el de muestra (`heroeIntro`), y en la toma de "Tú también la tienes" va a contraluz.
// - GUION_LLEGADA (unos 33 s): al crear un héroe, antes del Refugio. Santa Oria herida, el valle que no duerme (la línea de la
//   carta del acto 1, partida en dos), el cartel del acto I y el héroe con Thor que llega caminando al fuego del Refugio: la
//   última toma termina con la vista del juego (el mismo acercamiento, sin franjas ni viñeta, la antorcha y la gente del
//   pueblo donde están) y el juego sigue desde ahí.
// `__introVieja` vuelve a las dos de antes. Canon: CLAUDE.md, "Historia y canon".
import { ctx, W, H } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { aPant, olvidarCubetas } from '../render/escena';
import { libreCerca, pasable, type Zona } from '../mundo/zona';
import { INTRO } from '../mundo/actos';
import { nuevoHeroe, type DatosHeroe } from '../juego/heroe';
import type { Npc } from '../juego/mundo';
import { estallido } from '../render/brasa_cine';
import type { Guion, Toma, Texto, EstadoToma } from './director';
import { anclaFachada, anclaCruz, vitralesArden } from './cine_acto1';
import { piezasDe, despejarPiezas, vez, soltarCuervos, dibujarCuervos, latido, cartel, despejarPies, charco } from './cine_kit';

/** ¿La intro y la llegada van como películas del motor? (`__introVieja` vuelve a las de antes) */
export const introPeli = () => !(globalThis as any).__introVieja;

// ------------------------------------------------------------------ los textos (los de siempre)
/** Las líneas de la intro: las de portada.json (las de INTRO, con la sexta partida en dos como allá). */
const LINEAS: [string, string][] = (() => {
  const L = INTRO.slice(0, 5);
  const [es5, en5] = INTRO[5];
  L.push([es5.split('. ')[0] + '.', en5.split('. ')[0] + '.'], [es5.split('. ').slice(1).join('. '), en5.split('. ').slice(1).join('. ')]);
  return [...L, ...INTRO.slice(6)];
})();
const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => ({ t0, t1, es: LINEAS[n][0], en: LINEAS[n][1], ...o });
/** La línea de la carta del acto 1 (ui/menus.ts, NARRA_ACTO1), partida en sus dos frases. */
const LLEGA: [string, string][] = [
  ['La brasa cayó sobre Santa Oria.', 'The ember fell on Santa Oria.'],
  ['Desde entonces el valle no duerme, y los muertos tampoco.', 'Since then the valley does not sleep, and neither do the dead.'],
];
const LL = (n: number, t0: number, t1: number): Texto => ({ t0, t1, es: LLEGA[n][0], en: LLEGA[n][1] });

/** El héroe de la intro (no hay partida todavía): siempre el mismo, así las zonas salen iguales. */
export function heroeIntro(): DatosHeroe { const d = nuevoHeroe('templario', 'Muestra'); (d as any).id = 'intro_cine'; return d; }

// ------------------------------------------------------------------ anclas
/** El centro de la sala más grande de una mazmorra (donde se paran los grupos más grandes). */
const anclaSala = (z: Zona): [number, number] => { const s = [...z.spawns].sort((a, b) => (b.grupos ?? 0) - (a.grupos ?? 0))[0]; const q = s ? libreCerca(z, s.cx, s.cy) : libreCerca(z, z.W / 2, z.H / 2); return [q[0] + 0.5, q[1] + 0.5]; };
/** La fogata grande del Refugio. */
const anclaFogata = (z: Zona): [number, number] => { const o = z.objetos.find((q) => q.id === 'camp_fogata' && q.v === 'grande') ?? z.objetos.find((q) => /fogata/.test(q.id)); return o ? [o.cx + 0.5, o.cy + 0.5] : [z.W / 2, z.H / 2]; };
/** El ruedo del fondo del pozo. */
const anclaPozo = (z: Zona): [number, number] => { const s = z.spawns.find((q) => q.tipo === 'jefe'); return s ? [s.cx + 0.5, s.cy + 0.5] : [z.W / 2, z.H / 2]; };

/** La catedral como era antes de la brasa (las piezas de la copia de la zona pasan a la variante entera). */
function catedralEntera(z: Zona) { for (const o of piezasDe(z, 'a1_abadia1')) if (/catedral/.test(o.id)) o.v = 'entera'; }
const CATEDRAL_ENTERA = ['abo_catedral_cabecera|entera', 'abo_catedral_nave|entera', 'abo_catedral_fachada|entera'];

// ------------------------------------------------------------------ lo que cae del cielo y lo que sube del piso
/** Nieve fina (el invierno que el valle temía): copos que caen alrededor de la cámara. */
function nieve(e: EstadoToma, dt: number, n = 26) {
  const j = e.j; if (!j) return;
  const cx = (e.mem.cx ?? e.ax), cy = (e.mem.cy ?? e.ay);
  for (let i = 0; i < n * dt * 2; i++) j.particulas.push({ x: cx + (Math.random() - 0.5) * 44, y: cy + (Math.random() - 0.5) * 44, z: 120 + Math.random() * 260, vx: 0.35 + Math.random() * 0.3, vy: -0.2 + Math.random() * 0.2, vz: -22 - Math.random() * 16, t: 0, dur: 9, color: Math.random() < 0.5 ? '#d8dce6' : '#aab0c0', tam: Math.random() < 0.3 ? 2 : 1.4, grav: 0, tipo: 'ceniza' } as any);
}
/** Ceniza gris que cae (el valle quemado) o brasas que suben del piso ("arder sin fuego"). */
function ceniza(e: EstadoToma, dt: number, n: number, sube = false, r = 18) {
  const j = e.j; if (!j) return;
  const cx = (e.mem.cx ?? e.ax), cy = (e.mem.cy ?? e.ay);
  for (let i = 0; i < n * dt; i++) {
    const x = cx + (Math.random() - 0.5) * r * 2, y = cy + (Math.random() - 0.5) * r * 2;
    if (sube) j.particulas.push({ x, y, z: 1, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, vz: 10 + Math.random() * 18, t: 0, dur: 2 + Math.random() * 2.2, color: Math.random() < 0.3 ? '#ffb050' : Math.random() < 0.6 ? '#e0501a' : '#902010', tam: Math.random() < 0.2 ? 1.6 : 1, grav: -2, tipo: 'ceniza' } as any);
    else j.particulas.push({ x, y, z: 90 + Math.random() * 160, vx: 0.2 + Math.random() * 0.2, vy: 0.1, vz: -12 - Math.random() * 10, t: 0, dur: 12, color: Math.random() < 0.5 ? '#7a7470' : '#4e4a48', tam: 1, grav: 0, tipo: 'ceniza' } as any);
  }
}
/** La cámara de la toma en casillas (para centrar lo que cae alrededor de lo que se ve). */
function seguirCam(e: EstadoToma) { const c = (window as any).__cineMundo; if (!c) return; e.mem.cx = (c.cam.x / 16 + c.cam.y / 8) / 2 + (c.MW / 32 + c.MH / 16) / 2; e.mem.cy = (c.cam.y / 8 - c.cam.x / 16) / 2 + (c.MH / 16 - c.MW / 32) / 2; }

// ------------------------------------------------------------------ los ojos que se abren en el fondo del pozo
function ojos(e: EstadoToma, tl: number, t0: number, z = 140, sep = 30) {
  const k = Math.max(0, Math.min(1, (tl - t0) / 1.6)); if (k <= 0) return;
  const [px, py] = aPant(e.ax, e.ay), y = Math.round(py - z);
  const ab = k < 0.25 ? k / 0.25 * 0.35 : 0.35 + 0.65 * Math.min(1, (k - 0.25) / 0.75), parpa = Math.sin(tl * 0.8) > 0.985 ? 0.2 : 1;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // un resplandor rojo hondo detrás (es luz: blando)
  { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(px, y, 0, px, y, 110); g.addColorStop(0, `rgba(160,30,10,${0.35 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(px - 110, y - 110, 220, 220); ctx.globalCompositeOperation = 'source-over'; }
  for (const s of [-1, 1]) {
    const cx = Math.round(px + s * sep), alto = Math.max(1, Math.round(9 * ab * parpa)), largo = 18;
    // la cuenca: un óvalo rasgado, más ancho que alto, inclinado hacia el medio
    for (let i = -largo; i <= largo; i++) {
      const u = i / largo, hh = Math.round(alto * Math.sqrt(Math.max(0, 1 - u * u))), yy = y + Math.round(-s * u * 2);
      if (hh <= 0) continue;
      ctx.fillStyle = '#7a1206'; ctx.fillRect(cx + i, yy - hh - 1, 1, hh * 2 + 2);
      ctx.fillStyle = '#e0501a'; ctx.fillRect(cx + i, yy - hh, 1, hh * 2);
      if (Math.abs(u) < 0.6) { ctx.fillStyle = '#ffd890'; ctx.fillRect(cx + i, yy - Math.max(0, hh - 2), 1, Math.max(1, (hh - 2) * 2)); }
    }
    // la pupila: una raya negra vertical
    if (alto >= 3) { ctx.fillStyle = '#140302'; ctx.fillRect(cx - 1, y - alto + 1, 2, alto * 2 - 2); }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ los monjes
const MONJE = (id: string, x: number, y: number, extra: Partial<{ dx: number; dy: number; t1: number; mira: [number, number]; alfa: number }> = {}) => ({
  id, tipo: 'sprite' as const, sprite: 'cine_monje', sombra: ['#0e0906', 0.6] as [string, number],
  claves: extra.dx !== undefined ? [{ t: 0, x, y }, { t: extra.t1 ?? 8, x: x + extra.dx, y: y + (extra.dy ?? 0), c: 'lineal' as const }] : [{ t: 0, x, y, mira: extra.mira ?? [0, 0] as [number, number] }],
});

// ------------------------------------------------------------------ la intro
/** Saca lo suelto de alrededor de un punto (la copia de la zona de la película) sin tocar lo que da luz ni lo que es obra. */
function despejar(e: EstadoToma, x: number, y: number, r: number, guardar = /hito|catedral|muro|verja|cerca|arb_|macizo|fogata|columna|pilar|velas/) {
  const z = e.z; if (!z) return; const X = e.ax + x, Y = e.ay + y;
  z.objetos = z.objetos.filter((o) => guardar.test(o.id) || Math.hypot(o.cx + 0.5 - X, o.cy + 0.5 - Y) > r); olvidarCubetas(z);
}
/** El tiempo de la toma (la copia de la zona: lo de la zona vuelve en las tomas que no lo piden): lluvia, nieve o ceniza que cae. */
function tiempo(e: EstadoToma, o: { lluvia?: boolean; nieve?: boolean; ceniza?: boolean } | null) {
  const z = e.z as any; if (!z) return; z.clima0 ??= { lluvia: z.lluvia, nieve: z.nieve, ceniza: z.ceniza };
  const b = o ? { lluvia: !!o.lluvia, nieve: !!o.nieve, ceniza: !!o.ceniza } : z.clima0; z.lluvia = b.lluvia; z.nieve = b.nieve; z.ceniza = b.ceniza;
}
/** El valle de antes: sin los muertos, la sangre ni los castigos que la zona tiene ahora (la copia de la zona de la película). */
const MUERTE = /gore|sangre|cadaver|muert|ahorcad|empalad|desollad|calaver|craneo|osamenta|hueso|horca|jaula|patibulo|potro|pica|estaca|tumba_abierta|charca|fosa|restos|bandido|carreta_rota|caravana|^mis_|^mon_|^sed_|barricada|cuervos|bebido/;
function sinMuerte(e: EstadoToma) { const z = e.z; if (!z) return; z.objetos = z.objetos.filter((o) => !(o.capa && /matanza|horror|relato|macabro|castigo|vineta|trampa/.test(o.capa)) && !MUERTE.test(o.id)); olvidarCubetas(z); }
/** El lugar más abierto cerca de (x, y): la celda con más piso libre a su alrededor (radio 3), buscando hasta `busca` celdas. */
function abierto(z: Zona, x: number, y: number, busca = 12): [number, number] {
  let mejor: [number, number] = [x, y], nota = -1e9;
  // lo que ocupa cada pieza (un tramo de arcada de 5 x 1 tapa con sus columnas aunque su ancla quede lejos)
  const ocupa = new Set<number>();
  for (const o of z.objetos) { if (/decal|charco|sangre|gore|sendero/.test(o.id)) continue; const w = Math.max(1, o.hw), h = Math.max(1, o.hh); for (let v = Math.floor(o.cy - h / 2); v <= Math.ceil(o.cy + h / 2); v++) for (let u = Math.floor(o.cx - w / 2); u <= Math.ceil(o.cx + w / 2); u++) ocupa.add(v * z.W + u); }
  for (let dy = -busca; dy <= busca; dy++) for (let dx = -busca; dx <= busca; dx++) {
    const X = Math.round(x + dx), Y = Math.round(y + dy); if (!pasable(z, X, Y)) continue;
    let n = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (pasable(z, X + u, Y + v)) n++;
    // (lo que queda entre la cámara y el punto, hacia +x +y, tapa: una columna delante del golpe)
    for (let k = 1; k <= 7; k++) for (let w = -2; w <= 2; w++) { const cx = X + k + w, cy = Y + k - w; if (!pasable(z, cx, cy) || ocupa.has(cy * z.W + cx)) n -= 6; }
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (ocupa.has((Y + v) * z.W + X + u)) n -= 6;
    const q = n * 10 - Math.hypot(dx, dy); if (q > nota) { nota = q; mejor = [X + 0.5, Y + 0.5]; }
  }
  return mejor;
}
const anclaAbierta = (z: Zona): [number, number] => { const [x, y] = anclaSala(z); return abierto(z, x, y); };
/** El resplandor rojo que baja de arriba del cuadro (el cielo que se abrió, fuera de la vista): es luz, blando. */
function resplandorArriba(k: number) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.75); g.addColorStop(0, `rgba(255,70,24,${0.42 * k})`); g.addColorStop(0.35, `rgba(170,30,12,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/** El fogonazo de pantalla (el cielo que se abre, el golpe en el claustro), bajado con los destellos suaves. */
function fogonazo(k: number, color = '255,90,40') { if (k <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, k) * acc.destellos; ctx.fillStyle = `rgb(${color})`; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/** Las velas que quedaron donde estaban los hermanos (la nave vacía al amanecer). */
const VELAS_HERMANOS: [number, number][] = [[-1.4, -0.4], [0.4, -1.6], [1.3, 0.8], [-0.4, 1.8], [2.4, -0.6], [-2.2, 1.0]];
const HERMANOS: [number, number][] = [[-1.4, -0.4], [0.4, -1.6], [1.3, 0.8], [-0.4, 1.8], [2.4, -0.6], [-2.2, 1.0]];

const tomasIntro: Toma[] = [
  {
    // el valle antes: el páramo en paz bajo la nieve fina; la cámara corre despacio por el camino
    id: 'valle', dur: 8, zona: 'a1_paramo', ancla: anclaCruz, entra: 2.2, sale: 0.8, oscuridad: 0.52, hundir: 0.28, sinClima: ['fx_lluvia'],
    preparar: (e) => { tiempo(e, { nieve: true }); sinMuerte(e); },
    cam: [{ t: 0, x: 6, y: 11, alt: 100, zoom: 0.9, fy: 0.6 }, { t: 8, x: 2.4, y: 6.4, alt: 120, c: 'suave' }],
    luces: [{ id: 'luna', color: [170, 185, 230], claves: [{ t: 0, x: 0, y: 0, z: 500, r: 900, k: 0.6 }] }],
    sonidos: [{ t: 0, id: 'organo_valle', cine: true }],
    paso: (e, _tl, dt) => { seguirCam(e); nieve(e, dt, 140); },
    textos: [L(0, 1.4, 7.4)],
  },
  {
    // Santa Oria al alba: la catedral entera en su camposanto y los hermanos que suben con sus velas a la puerta; las campanas
    id: 'abadia', dur: 8.5, zona: 'a1_cementerio', ancla: anclaFachada, objetos: CATEDRAL_ENTERA, entra: 0.8, sale: 0.7, oscuridad: 0.5, hundir: 0.3,
    preparar: (e) => { tiempo(e, null); sinMuerte(e); if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); despejar(e, 0.4, 5, 4); } },
    cam: [{ t: 0, x: 5, y: 7, alt: 200, zoom: 0.9, fy: 0.55 }, { t: 8.5, x: 3, y: 4.5, alt: 250, c: 'suave' }],
    actores: [MONJE('m1', 0.9, 7.4, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m2', -0.4, 8.6, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m3', 1.0, 9.8, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m4', -0.2, 11.0, { dx: -0.5, dy: -4.2, t1: 8.5 })],
    focos: [{ de: [0, 0], z: 240, r: 460, k: 0.6 }, { de: 'm2', z: 30, r: 180, k: 0.7 }],
    luces: [
      { id: 'alba', color: [200, 175, 170], claves: [{ t: 0, x: 8, y: 8, z: 420, r: 900, k: 0.42 }] },
      { id: 'velas', color: [255, 170, 90], sombra: true, titila: 0.15, claves: [{ t: 0, x: 0.4, y: 8.6, z: 34, r: 140, k: 0.7 }, { t: 8.5, x: -0.1, y: 4.4, c: 'lineal' }] },
    ],
    sonidos: [{ t: 0.2, id: 'canto_alba', cine: true }, { t: 1.7, id: 'campana', cine: true }, { t: 4.0, id: 'campana', cine: true, tono: 0.94 }, { t: 6.3, id: 'campana', cine: true, tono: 0.89 }],
    textos: [L(1, 1.0, 8.0)],
  },
  {
    // la nave de noche: los hermanos de pie en silencio con sus velas, mirando el altar; la cámara pasa entre ellos
    id: 'hermanos', dur: 7.5, zona: 'a1_abadia1', ancla: anclaAbierta, entra: 0.7, sale: 0.7, oscuridad: 0.9, hundir: 0.55,
    preparar: (e) => { sinMuerte(e); despejar(e, 0, 0, 4.5, /muro|columna|pilar/); },
    cam: [{ t: 0, x: 3.2, y: 2.6, alt: 40, zoom: 2.2, fy: 0.56 }, { t: 7.5, x: 1.6, y: 1.0, alt: 44, c: 'suave' }],
    actores: HERMANOS.map(([x, y], i) => ({ ...MONJE('h' + i, x, y, { mira: [-6, -6] }), sombra: ['#0a0604', 0.72] as [string, number] })),
    focos: [{ de: [0.3, 0.2], z: 30, r: 220 }],
    luces: [
      ...HERMANOS.map(([x, y], i) => ({ id: 'vela' + i, color: [255, 150, 70] as [number, number, number], titila: 0.2, claves: [{ t: 0, x: x + 0.35, y: y + 0.35, z: 26, r: 56, k: 0.45 }] })),
      { id: 'frio', color: [100, 120, 180], claves: [{ t: 0, x: -3, y: -3, z: 220, r: 300, k: 0.2 }] },
    ],
    sonidos: [{ t: 0, id: 'sub', cine: true, vol: 0.5 }],
    textos: [L(2, 0.9, 7.1)],
  },
  {
    // la noche de la última cosecha: tormenta sobre el páramo, y desde arriba (fuera del cuadro) una luz roja que lo baña todo
    // y echa las sombras hacia abajo: el cielo se abrió; los cuervos se espantan
    id: 'cielo', dur: 6.5, zona: 'a1_paramo', ancla: anclaCruz, entra: 0.5, sale: 0.3, oscuridad: 0.86, hundir: 0.25,
    preparar: (e) => tiempo(e, null),
    cam: [{ t: 0, x: 2, y: 6, alt: 110, zoom: 1.2, fy: 0.6 }, { t: 6.5, x: 1.6, y: 5.2, alt: 150, c: 'sale' }],
    luces: [
      { id: 'cielo', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: -8, y: -8, z: 700, r: 1400, k: 0 }, { t: 1.9, k: 0 }, { t: 2.0, k: 1.0, c: 'entra' }, { t: 3.2, k: 0.7 }, { t: 6.5, k: 0.65 }] },
      { id: 'luna', color: [110, 120, 170], claves: [{ t: 0, x: 4, y: 4, z: 400, r: 700, k: 0.25 }, { t: 2.0, k: 0.05 }] },
    ],
    sonidos: [{ t: 0, id: 'cielo_abre', cine: true }, { t: 1.95, id: 'trueno', vol: 1 }],
    temblores: [[1.95, 0.7, 4]],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 2.05, () => soltarCuervos(e, 0, 0, 14)); },
    mundo: (e, _tl, dt) => dibujarCuervos(e, dt),
    pantalla: (_e, tl) => { resplandorArriba(tl < 1.9 ? 0 : Math.min(1, (tl - 1.9) / 0.3) * (0.75 + 0.25 * Math.sin(tl * 7))); fogonazo(tl > 1.95 && tl < 2.3 ? (2.3 - tl) / 0.35 * 0.22 : 0); },
    textos: [L(3, 2.4, 6.3)],
  },
  {
    // la brasa cae, lenta, sobre el valle: entra por arriba del cuadro y la cámara la sigue bajar hasta Santa Oria
    id: 'cae', dur: 7, zona: 'a1_cementerio', ancla: anclaFachada, objetos: CATEDRAL_ENTERA, entra: 0.3, sale: 0.5, oscuridad: 0.82, hundir: 0.45,
    preparar: (e) => { if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); } },
    cam: [{ t: 0, x: 7, y: 7, alt: 620, zoom: 0.8, fy: 0.5 }, { t: 6.6, x: 4, y: 4, alt: 330, c: 'suave' }, { t: 7, x: 4, y: 4, alt: 320 }],
    brasa: [{ t: 0, x: 3, y: -2, z: 1000, k: 1, tam: 3 }, { t: 7, x: 0.6, y: -1.2, z: 460, k: 1, tam: 3.2, c: 'sale' }],
    focos: [{ de: 'brasa', r: 320 }],
    luces: [{ id: 'cielo', color: [255, 60, 24], claves: [{ t: 0, x: -8, y: -8, z: 900, r: 1400, k: 0.4 }, { t: 7, k: 0.25 }] }],
    sonidos: [{ t: 0.3, id: 'brasa_vuela', cine: true }],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 3.5, () => soltarCuervos(e, 1, 4, 8)); },
    mundo: (e, _tl, dt) => dibujarCuervos(e, dt),
    pantalla: () => resplandorArriba(0.5),
    textos: [L(4, 1.0, 6.6)],
  },
  {
    // cayó en el claustro: dos hermanos en el patio de noche alzan la cabeza, y el golpe
    id: 'claustro', dur: 5.5, zona: 'a1_abadia2', ancla: anclaAbierta, entra: 0.25, sale: 0.15, oscuridad: 0.88, hundir: 0.5,
    preparar: (e) => { despejar(e, 0, 0, 6, /muro|arco/); despejar(e, 6, 6, 6.5, /muro|arco/); },
    cam: [{ t: 0, x: 3, y: 3, alt: 80, zoom: 2, fy: 0.55 }, { t: 1.4, x: 2.6, y: 2.6, alt: 90 }, { t: 1.41, x: 1.5, y: 1.5, alt: 40, zoom: 3 }, { t: 5.5, x: 1.2, y: 1.2, alt: 36, c: 'sale' }],
    actores: [MONJE('c1', 2.2, -0.4, { mira: [0, 0] }), MONJE('c2', -0.6, 2.3, { mira: [0, 0] })], filo: 0.35,
    brasa: [{ t: 0, x: 0, y: 0, z: 420, k: 1, tam: 1.8 }, { t: 1.4, z: 4, k: 1, tam: 1.8, c: 'entra' }, { t: 5.5, z: 3, k: 0.8, tam: 1.2 }],
    focos: [{ de: 'brasa', r: 260 }],
    luces: [{ id: 'golpe', color: [255, 110, 40], sombra: true, claves: [{ t: 0, x: 0, y: 0, z: 14, r: 100, k: 0 }, { t: 1.4, k: 0 }, { t: 1.45, r: 420, k: 1.4 }, { t: 2.6, r: 240, k: 0.7 }, { t: 5.5, r: 200, k: 0.55 }] }],
    sonidos: [{ t: 1.4, id: 'explosion', vol: 1 }, { t: 1.55, id: 'trueno', vol: 1 }, { t: 1.42, id: 'golpe', cine: true }, { t: 1.42, id: 'sub', cine: true }],
    temblores: [[1.4, 0.9, 7]],
    paso: (e, tl, dt) => {
      vez(e, 'golpe', tl, 1.4, () => { estallido(e.brasa, (e.ax - e.ay) * 16, (e.ax + e.ay) * 8 - 4, 90, 1.5); charco(e, 'quema', 0, 0, 1.2, 2.4); const m = e.j?.manchas[e.j.manchas.length - 1] as any; if (m) { m.color = '#140a06'; m.pal = 'ceniza'; } });
      if (tl > 1.4) { e.mem.cx = e.ax; e.mem.cy = e.ay; ceniza(e, dt, 30, true, 1.6); }
    },
    pantalla: (_e, tl) => fogonazo(tl > 1.4 && tl < 1.75 ? (1.75 - tl) / 0.35 * 0.6 : 0, '255,140,60'),
    textos: [L(5, 1.7, 5.4)],
  },
  {
    // y las campanas doblaron solas: la fachada de noche, los vitrales que se encienden de abajo arriba, los cuervos
    id: 'campanas', dur: 7, zona: 'a1_cementerio', ancla: anclaFachada, objetos: CATEDRAL_ENTERA, entra: 0.2, sale: 0.7, oscuridad: 0.66, hundir: 0.5,
    preparar: (e) => { if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); } },
    cam: [{ t: 0, x: 3.0, y: 3.0, alt: 360, zoom: 1.1, fy: 0.5 }, { t: 7, x: 2.4, y: 1.8, alt: 420, c: 'suave' }],
    focos: [{ de: [0, 0], z: 330, r: 420 }],
    primer: [{ id: 'abo_arbol_muerto|retorcido', fx: 0.06, fy: 1.08, par: 1.7 }, { id: 'cem2_cruz_celta_alta|musgo', fx: 0.95, fy: 1.1, par: 2.1, mas: 2 }],
    luces: [
      { id: 'nave', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 80, r: 280, k: 0.3 }, { t: 3.5, z: 320, r: 400, k: 0.8 }, { t: 7, z: 360, r: 420, k: 0.65 }] },
      { id: 'luna', color: [130, 150, 210], claves: [{ t: 0, x: 6, y: 6, z: 500, r: 900, k: 0.42 }] },
    ],
    sonidos: [{ t: 0.6, id: 'campana', cine: true }, { t: 3.3, id: 'campana', cine: true, tono: 0.94 }, { t: 5.9, id: 'campana', cine: true, tono: 0.89 }, { t: 3.4, id: 'zumbido', cine: true }],
    temblores: [[0.6, 0.35, 1], [3.3, 0.35, 1], [5.9, 0.35, 1]],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 0.7, () => soltarCuervos(e, 0, 0, 16)); },
    mundo: (e, tl, dt) => { if (e.z) vitralesArden(e.z, Math.min(1, tl / 3.5), 0.5 + 0.5 * Math.min(1, tl / 3.5), tl); dibujarCuervos(e, dt); },
    textos: [L(6, 0.9, 6.6)],
  },
  {
    // al amanecer: la misma nave, vacía; solo quedan las velas donde estaban los hermanos, y del piso suben brasas sin fuego
    id: 'vacia', dur: 8, zona: 'a1_abadia1', ancla: anclaAbierta, objetos: ['cem_velas_sin_llama|tres'], entra: 0.9, sale: 0.7, oscuridad: 0.8, hundir: 0.5,
    preparar: (e) => {
      sinMuerte(e); despejar(e, 0, 0, 4.5, /muro|columna|pilar/); if (!e.z) return;
      olvidarCubetas(e.z); for (const [x, y] of VELAS_HERMANOS) e.z.objetos.push({ id: 'cem_velas_sin_llama', v: 'tres', cx: Math.floor(e.ax + x), cy: Math.floor(e.ay + y), hw: 1, hh: 1, bloquea: false } as any);
    },
    cam: [{ t: 0, x: 3.2, y: 2.6, alt: 36, zoom: 3, fy: 0.56 }, { t: 8, x: 0.9, y: 0.6, alt: 52, c: 'suave' }],
    focos: [{ de: [0.3, 0.2], z: 24, r: 240, k: 0.8 }],
    luces: [
      { id: 'alba', color: [140, 150, 190], claves: [{ t: 0, x: -3, y: -4, z: 300, r: 500, k: 0.1 }] },
      { id: 'ascuas', color: [255, 80, 30], sombra: true, claves: [{ t: 0, x: 0.3, y: 0.3, z: 4, r: 120, k: 0 }, { t: 3.5, k: 0 }, { t: 7.5, r: 300, k: 0.7 }] },
    ],
    sonidos: [{ t: 0, id: 'dron_marca', cine: true, vol: 0.6 }],
    paso: (e, tl, dt) => { e.mem.cx = e.ax + 0.3; e.mem.cy = e.ay + 0.3; if (tl > 3.4) ceniza(e, dt, 18 + (tl - 3.4) * 22, true, 4.5); },
    textos: [L(7, 0.9, 7.5)],
  },
  {
    // los que sobrevivieron: la gente del Refugio alrededor del fuego, bajo la ceniza que cae
    id: 'sobrevivientes', dur: 7.5, zona: 'a1_refugio', ancla: anclaFogata, entra: 0.8, sale: 0.6, oscuridad: 0.84, hundir: 0.42, sinClima: ['fx_lluvia'],
    preparar: (e) => { tiempo(e, { ceniza: true }); despejar(e, 0, 0, 4); },
    cam: [{ t: 0, x: 3.8, y: 3.8, alt: 44, zoom: 2.2, fy: 0.56 }, { t: 7.5, x: 2.4, y: 2.4, alt: 40, c: 'suave' }],
    actores: [
      { id: 'odran', tipo: 'sprite', sprite: 'odran', claves: [{ t: 0, x: 2.9, y: 0.5, mira: [0, 0] }] },
      { id: 'lys', tipo: 'sprite', sprite: 'lys', claves: [{ t: 0, x: -0.8, y: 2.9, mira: [0, 0] }] },
      { id: 'brannoc', tipo: 'sprite', sprite: 'brannoc', claves: [{ t: 0, x: -2.8, y: -0.6, mira: [0, 0] }] },
      { id: 'ysolde', tipo: 'sprite', sprite: 'ysolde', claves: [{ t: 0, x: 0.6, y: -2.9, mira: [0, 0] }] },
      { id: 'tomas', tipo: 'sprite', sprite: 'tomas', claves: [{ t: 0, x: 2.3, y: 2.2, mira: [0, 0] }] },
    ],
    focos: [{ de: [0, 0], z: 20, r: 260 }],
    sonidos: [{ t: 0, id: 'organo_sur', cine: true, vol: 0.8 }],
    paso: (e, _tl, dt) => { e.mem.cx = e.ax; e.mem.cy = e.ay; ceniza(e, dt, 18, false, 7); },
    textos: [L(8, 0.9, 7.1)],
  },
  {
    // tú también la tienes: alguien de pie junto al fuego, de espaldas, a contraluz; la Marca le late en el brazo
    id: 'tu', dur: 8, zona: 'a1_refugio', ancla: anclaFogata, entra: 0.6, sale: 0.5, oscuridad: 0.9, hundir: 0.66, filo: 0.8, sinClima: ['fx_lluvia'],
    preparar: (e) => { tiempo(e, { ceniza: true }); despejar(e, 2.6, 0.6, 2.5); despejar(e, 4.5, 2.5, 3); },
    cam: [{ t: 0, x: 3.6, y: 1.8, alt: 36, zoom: 2, fy: 0.58 }, { t: 3.8, x: 3.2, y: 1.3, alt: 32, c: 'suave' }, { t: 3.81, x: 2.9, y: 0.9, alt: 30, zoom: 3 }, { t: 8, x: 2.85, y: 0.85, alt: 28 }],
    actores: [{ id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 2.6, y: 0.6, mira: [0, 0] }] }],
    focos: [{ de: 'heroe', z: 30, r: 150, k: 0.85 }],
    luces: [{ id: 'marca', color: [255, 50, 24], sombra: true, claves: [{ t: 0, x: 2.9, y: 0.8, z: 26, r: 120, k: 0.4 }] }],
    sonidos: [...[0.6, 1.7, 2.8, 3.9, 5.0, 6.1, 7.2].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.8 + i * 0.08 }))],
    paso: (e, tl, dt) => { const Ls = (e.j as any)?.lucesCine as any[] | undefined; const m = Ls?.find((l) => l.id === 'marca'); if (m) m.k = 0.2 + 0.85 * latido(tl - 0.6); e.mem.cx = e.ax + 2.6; e.mem.cy = e.ay + 0.6; if (latido(tl - 0.6) > 0.8) ceniza(e, dt, 40, true, 0.5); },
    textos: [L(9, 1.2, 7.6)],
  },
  {
    // el fondo del pozo: lo que enterraron los primeros hermanos; algo late debajo de la piedra y abre los ojos
    id: 'pozo', dur: 9.5, zona: 'a1_pozo', ancla: anclaPozo, entra: 1.2, sale: 2.2, oscuridad: 0.96, hundir: 0.78,
    preparar: (e) => despejar(e, 0, 0, 6),
    cam: [{ t: 0, x: 2.6, y: 2.6, alt: 70, zoom: 2.5, fy: 0.6 }, { t: 9.5, x: 1.0, y: 1.0, alt: 120, c: 'suave' }],
    focos: [{ de: [0, 0], z: 20, r: 200, k: 0.5 }],
    luces: [{ id: 'sello', color: [255, 50, 20], sombra: true, claves: [{ t: 0, x: 0, y: 0, z: 2, r: 140, k: 0 }, { t: 1.5, k: 0.15 }, { t: 6, r: 260, k: 0.7, c: 'entra' }] }],
    sonidos: [{ t: 0, id: 'fondo_pozo', cine: true }, { t: 1.6, id: 'latido', cine: true }, { t: 2.7, id: 'latido', cine: true }, { t: 2.2, id: 'trueno', vol: 0.7 }, { t: 3.8, id: 'latido', cine: true }, { t: 4.9, id: 'latido', cine: true, vol: 1.2 }, { t: 6.0, id: 'rugido_jefe', vol: 0.9 }],
    temblores: [[2.2, 0.8, 2], [6.0, 1.0, 3]],
    paso: (e, tl, dt) => {
      const Ls = (e.j as any)?.lucesCine as any[] | undefined; const m = Ls?.find((l) => l.id === 'sello'); if (m && tl > 1.5) m.k *= 0.6 + 0.6 * latido(tl - 1.6);
      e.mem.cx = e.ax; e.mem.cy = e.ay; if (tl > 2) ceniza(e, dt, 6 + tl * 3, true, 2.5);
    },
    mundo: (e, tl) => ojos(e, tl, 5.6),
    textos: [L(10, 1.4, 8.8)],
  },
];
export const GUION_INTRO: Guion = { id: 'intro', acto: 1, tomas: tomasIntro };

// ------------------------------------------------------------------ la llegada al Refugio
/** Dónde queda el héroe en el juego al llegar (lo anota main.ts antes de la película): la última toma termina ahí. */
interface Destino { x: number; y: number; dir: string; thor: [number, number] | null; thorDir?: string; npcs: Npc[] }
let destino: Destino | null = null;
export function prepararLlegada(d: Destino) { destino = d; }
/** El héroe al llegar (relativo a la fogata, que es el ancla de la toma). */
const llegaA = (z: Zona): [number, number] => destino ? [destino.x, destino.y] : anclaFogata(z);
/** Dónde arranca a caminar: hacia la entrada del este, por el camino que viene del páramo. */
const desde = (z: Zona, x: number, y: number): [number, number] => { const e = z.entradas.e ?? [x + 12, y]; const k = 0.62; const q = libreCerca(z, x + (e[0] - x) * k, y + (e[1] - y) * k); return [q[0] + 0.5, q[1] + 0.5]; };

const tomasLlegada: Toma[] = [
  {
    // Santa Oria herida: la fachada en la niebla, los vitrales que todavía laten, los cuervos
    id: 'santa_oria', dur: 8, zona: 'a1_cementerio', ancla: anclaFachada, entra: 1.6, sale: 0.7, oscuridad: 0.6, hundir: 0.5,
    preparar: (e) => { if (e.z) despejarPiezas(e.z, 'a1_abadia1'); },
    cam: [{ t: 0, x: 5, y: 5, alt: 330, zoom: 0.7, fy: 0.52 }, { t: 8, x: 3.4, y: 3.0, alt: 380, c: 'suave' }],
    focos: [{ de: [0, 0], z: 300, r: 440 }],
    primer: [{ id: 'abo_arbol_muerto|retorcido', fx: 0.05, fy: 1.08, par: 1.7 }, { id: 'cem2_cruz_hierro|inclinada', fx: 0.93, fy: 1.12, par: 2.2, mas: 2 }],
    luces: [
      { id: 'nave', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 300, r: 380, k: 0.35 }] },
      { id: 'luna', color: [130, 150, 210], claves: [{ t: 0, x: 6, y: 6, z: 500, r: 900, k: 0.45 }] },
    ],
    sonidos: [{ t: 0, id: 'organo_pozo', cine: true }, { t: 2.5, id: 'campana', cine: true, tono: 0.9, vol: 0.6 }],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 2.6, () => soltarCuervos(e, 0, 0, 10)); },
    mundo: (e, tl, dt) => { if (e.z) vitralesArden(e.z, 1, 0.35 + 0.25 * latido(tl), tl); dibujarCuervos(e, dt); },
    textos: [LL(0, 1.6, 7.6)],
  },
  {
    // el valle que no duerme: los muertos andan por el páramo en la niebla; la cámara pasa por el camino
    id: 'muertos', dur: 8.5, zona: 'a1_paramo', ancla: (z) => { const e = z.entradas.e ?? [z.W * 0.8, z.H / 2]; const q = libreCerca(z, e[0] - 18, e[1] - 6); return [q[0] + 0.5, q[1] + 0.5]; },
    entra: 0.8, sale: 0.8, oscuridad: 0.78, hundir: 0.45,
    preparar: (e) => despejarPies(e, 0, 0, 6),
    cam: [{ t: 0, x: 6, y: 6, alt: 60, zoom: 1.4, fy: 0.55 }, { t: 8.5, x: 1.5, y: 2, alt: 70, c: 'suave' }],
    actores: [
      { id: 'z1', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: -2, y: 3 }, { t: 8.5, x: -0.4, y: 1.4, c: 'lineal' }] },
      { id: 'z2', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: 2.5, y: -1.5 }, { t: 8.5, x: 1.2, y: -0.4, c: 'lineal' }] },
      { id: 'z3', tipo: 'mon', mon: 'penitente', claves: [{ t: 0, x: -3.5, y: -2.4 }, { t: 8.5, x: -2.4, y: -1.0, c: 'lineal' }] },
      { id: 'z4', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: 3.6, y: 2.8 }, { t: 8.5, x: 2.2, y: 2.0, c: 'lineal' }] },
    ],
    focos: [{ de: [0, 0], z: 40, r: 320, k: 0.6 }],
    luces: [{ id: 'luna', color: [120, 140, 200], claves: [{ t: 0, x: 4, y: 4, z: 400, r: 700, k: 0.3 }] }],
    sonidos: [{ t: 1.2, id: 'grunido', vol: 0.5 }, { t: 4.6, id: 'grunido', vol: 0.4 }],
    textos: [LL(1, 1.0, 8.0)],
  },
  {
    id: 'acto1', dur: 5.5, entra: 0, sale: 1.0,
    sonidos: [{ t: 0.35, id: 'titulo', cine: true }],
    pantalla: (_e, tl) => cartel(tl, 5.5, 1),
  },
  {
    // la llegada: el héroe y Thor entran caminando por el camino del este hasta el fuego; la cámara baja hasta la vista del
    // juego y se van las franjas: el juego sigue desde este cuadro
    id: 'refugio', dur: 9.5, zona: 'a1_refugio', ancla: llegaA, entra: 1.0, sale: 0, oscuridad: undefined, alJuego: 1.6, antorcha: true,
    preparar: (e) => {
      if (!e.z || !e.j) return;
      // la gente del pueblo donde la puso el juego (y Thor, que llega con el héroe)
      e.j.npcs = (destino?.npcs ?? []).map((n) => ({ ...n }));
      const [x0, y0] = desde(e.z, e.ax, e.ay), h = e.toma.actores![0];
      const fx = x0 - e.ax, fy = y0 - e.ay, L0 = Math.hypot(fx, fy) || 1, cerca = Math.min(0.9, L0 * 0.1);
      // (a paso parejo, como camina en el juego; el último trecho frena)
      h.claves = [{ t: 0, x: fx, y: fy }, { t: 6.7, x: (fx / L0) * cerca, y: (fy / L0) * cerca, c: 'lineal' }, { t: 7.6, x: 0, y: 0, c: 'sale' }, { t: 7.7, dir: (destino?.dir ?? 's') as any }];
      const tp = destino?.thor ?? [e.ax + 1, e.ay + 0.6], t = e.toma.actores![1];
      t.claves = [{ t: 0, x: fx + 1.2, y: fy + 0.8 }, { t: 6.9, x: (tp[0] - e.ax) * 1.15 + 0.3, y: (tp[1] - e.ay) * 1.15 + 0.3, c: 'lineal' }, { t: 7.8, x: tp[0] - e.ax, y: tp[1] - e.ay, c: 'sale' }, { t: 7.9, dir: (destino?.thorDir ?? 's') as any }];
      const c = e.toma.cam!; const mx = (x0 - e.ax) * 0.5, my = (y0 - e.ay) * 0.5;
      c[0].x = mx; c[0].y = my; c[1].x = 0; c[1].y = 0;
    },
    cam: [{ t: 0, x: 0, y: 0, alt: 60, zoom: 0 }, { t: 7.9, x: 0, y: 0, alt: 0, c: 'suave' }],
    actores: [{ id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 0, y: 0 }] }, { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 1, y: 0.6 }] }],
    sonidos: [{ t: 0.2, id: 'organo_sur', cine: true, vol: 0.6 }],
  },
];
export const GUION_LLEGADA: Guion = { id: 'llegada', acto: 1, tomas: tomasLlegada, sinEsperarPintor: true };
