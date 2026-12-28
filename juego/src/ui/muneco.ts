// El muñeco del inventario: el héroe de pie en su nicho, con exactamente lo que lleva (el mismo motor y el mismo equipo
// que en el mundo), en pixel art a puntos enteros de la pantalla, con luz de retrato, sombra en el piso, la respiración del
// reposo, el arma viva si la tiene, y se puede girar (arrastrar con el ratón o el dedo, las flechas del teclado o los
// botoncitos del nicho).
//
// Antes era un render liso del motor a doble muestra, reducido a la mitad: borroso, pálido, siempre mirando al mismo lado
// y pintado en el hilo principal cada vez que se cambiaba algo (un tirón de medio segundo).
//
// Cómo se dibuja: todo va a un lienzo propio a la resolución del muñeco (un punto del lienzo = d puntos de la pantalla,
// d entero) y se pega a la pantalla sin suavizado, con la transformación del aparato. El héroe viene pintado a K veces su
// alto (motor/muneco.ts) para que llene el nicho sin ampliar el sprite chico: en 1280 × 720 K≈1,4 y d=1, en 1920 × 1080
// K≈2,1 y d=1, en el iPad y el teléfono d=2 o 3.
import { capaDesgaste, desgasteDe, pegarDesgaste } from '../render/desgaste';
import { fueraArmadura, metaDe, cuadrosClase } from '../render/partes_heroe';
import { mascaraDe } from '../render/electro';
const dsgQ = new WeakMap<object, Cuadro>();
import { ctx, E, pulso } from '../nucleo/lienzo';
import { dedoLocal } from './comun';
import { textoPixel } from './letra_pixel';
import { NICHO } from '../../../src/engine/gotico/hud';
import { cuadrosMuneco, RUMBOS, type CuadroM } from '../motor/muneco';
import { cuadrosVivos } from '../motor/pintor';
import { cuadrosHeroe, dibujar, type Cuadro } from '../motor/assets';
import { equipoVisual, equipoDibujo, firmaVisual, cuerpoDe } from '../juego/heroe';
import { armaViva, llamaArmaAtras, dibujarDerrames, pozoArma, type ElemArma } from '../render/arma_viva';
import { armaGrande, armaGrandeVieja } from '../render/arma_grande';
import { munecoVivoB, cercanoB, type CuadroVivo } from './vigilia_b';
import { lienzoTrabajo } from '../motor/lienzos';
import type { Juego } from '../juego/mundo';

/** Rumbo que mira el muñeco (índice en RUMBOS). De frente, un poco hacia su derecha: se ve la cara y el escudo. */
let rumbo = RUMBOS.indexOf('s');
let arrastre: { x0: number; r0: number } | null = null;
let tPrev = 0, corre = 0, tCorre = 0;
/** Quien lleva el arma viva del muñeco (su estado de llama y su latido, aparte del héroe del mundo). */
const portador = { acc: 'quieto', t: 0, id: 911 };
/** Lo que suelta el arma del muñeco (en puntos del muñeco, no del mundo). */
const pozo: unknown[] = [];
/** El mismo, para lo vivo a su tamaño (render/arma_grande.ts). */
const portadorB = { acc: 'quieto' };
let escenario: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D } | null = null;
let info: Record<string, unknown> = {};
let vestido: { k: string; eq: any; f: string } | null = null;
/** Alto de referencia del héroe en el mundo (ancla del reposo de frente): los del juego miden unos 80. */
const altoRef = (clase: string) => cuadrosHeroe(clase, 'quieto', 's')[0]?.ay ?? 80;

export function girarMuneco(n: number) { rumbo = (((rumbo + n) % 8) + 8) % 8; }
(window as any).__munecoGirar = girarMuneco;
(window as any).__muneco = () => info;

/** El muñeco en el nicho del panel de inventario (x, y: la esquina del panel). `ocupado`: hay algo en la mano (no se arrastra). */
export function munecoInventario(j: Juego, x: number, y: number, t: number, ocupado: boolean) {
  const h = j.heroe, d0 = h.d, N = NICHO;
  const ahora = performance.now() / 1000, dt = tPrev ? Math.min(0.1, ahora - tPrev) : 0.016; tPrev = ahora;
  // ---- girar: arrastrar en el nicho, las flechas o los botoncitos de abajo
  // (tanda 4: en la vista del equipo del táctil las flechas se ven al doble y se tocan en 44 pt, desde su esquina del nicho)
  const BV = giroGrande ? 22 : 11, BT = giroGrande ? Math.max(BV, Math.ceil(dedoLocal())) : 11;
  const nx = x + N.x, ny = y + N.y, B = BV, by = ny + N.h - B - 3, bIzq = nx + 3, bDer = nx + N.w - B - 3;
  const en = (ax: number, ay: number, w: number, hh: number) => E.x >= ax && E.x < ax + w && E.y >= ay && E.y < ay + hh;
  const tIzq: [number, number] = [nx + 3, ny + N.h - 3 - BT], tDer: [number, number] = [nx + N.w - 3 - BT, ny + N.h - 3 - BT];
  if (giroGrande) { const m = ctx.getTransform(), cr = ctx.canvas.getBoundingClientRect(), k = cr.width / ctx.canvas.width; (window as any).__giroMunecoCss = [tIzq, tDer].map(([ax, ay]) => [cr.left + (m.e + ax * m.a) * k, cr.top + (m.f + ay * m.d) * k, BT * m.a * k, BT * m.d * k]); }
  // (acto 1 en 3D) qué se ve puesto: lo que llevas, o tu traje de siempre aunque lleves otra cosa. En la esquina de arriba del nicho, solo si hay algo que esconder
  const trajes = !!(globalThis as any).__acto3d && ['torso', 'cabeza', 'manos', 'pies', 'cinturon'].some((k) => (d0.equipo as any)[k]), tx0 = nx + 3, ty0 = ny + 3;
  if (trajes && !ocupado && E.clicIzq && en(tx0, ty0, BT, BT)) { E.clicIzq = false; if ((d0 as any).traje3d === 'mio') delete (d0 as any).traje3d; else (d0 as any).traje3d = 'mio'; dichoT = t + 2.4; }
  else if (!ocupado && E.clicIzq && en(tIzq[0], tIzq[1], BT, BT)) { E.clicIzq = false; girarMuneco(1); }
  else if (!ocupado && E.clicIzq && en(tDer[0], tDer[1], BT, BT)) { E.clicIzq = false; girarMuneco(-1); }
  else if (!ocupado && E.clicIzq && en(nx, ny, N.w, N.h)) { E.clicIzq = false; arrastre = { x0: E.x, r0: rumbo }; }
  if (arrastre) {
    if (!E.izq) arrastre = null;
    // (arrastrar a la derecha gira el frente hacia la derecha, como un muñeco en una tornamesa)
    else { rumbo = arrastre.r0; girarMuneco(-Math.round((E.x - arrastre.x0) / 20)); }
  }
  if (pulso('ArrowLeft')) girarMuneco(1);
  if (pulso('ArrowRight')) girarMuneco(-1);
  const dir = RUMBOS[rumbo];

  // ---- dónde cae el nicho en la pantalla de verdad (puntos del aparato)
  const m = ctx.getTransform();
  const ins = 3;
  const X0 = Math.ceil(m.a * (nx + ins) + m.e), Y0 = Math.ceil(m.d * (ny + ins) + m.f);
  const X1 = Math.floor(m.a * (nx + N.w - ins) + m.e), Y1 = Math.floor(m.d * (ny + N.h - ins) + m.f);
  const DW = X1 - X0, DH = Y1 - Y0; if (DW < 20 || DH < 20) return;
  // ---- la escala: el héroe ocupa ~78 % del alto del nicho. d entero (puntos de pantalla por punto del muñeco) y K el
  // tamaño al que se pinta (sin pasar de KMAX: más grande el cuerpo del motor no aguanta, mejor puntos dobles)
  const KMAX = (window as any).__munecoKmax ?? 2.2, ref = altoRef(d0.clase), meta = DH * 0.78;
  // (acto 1 en 3D: la heroína del mundo, horneada de cerca, mundo3d/muneco3d.ts)
  const m3 = (globalThis as any).__muneco3d?.(d0.clase, DH) as { d: number; K: number; pinta(c: CanvasRenderingContext2D, px: number, py: number, dir: string, t: number): boolean } | null | undefined; (window as any).__munecoAlto = DH;
  let d = 1; while (meta / (ref * d) > KMAX) d++; if (m3) d = m3.d;
  const K = m3 ? m3.K : Math.max(1, Math.round((meta / (ref * d)) * 10) / 10);
  const sw = Math.floor(DW / d), sh = Math.floor(DH / d);
  const OX = X0 + Math.floor((DW - sw * d) / 2), OY = Y0 + Math.floor((DH - sh * d) / 2);

  // ---- los cuadros: los del muñeco si están, los del equipo anterior mientras se pinta, y si no hay nada todavía el
  // sprite del mundo a escala entera (nunca un hueco)
  // (el equipo visual y su firma se arman solo cuando cambia lo puesto, no en cada cuadro)
  const ke = d0.clase + '|' + (d0.aspecto ? JSON.stringify(d0.aspecto) : '') + '|' + Object.entries(d0.equipo).map(([k, o]) => k + ':' + (o ? o.uid + '.' + o.engarces.length : '')).join(',');
  if (!vestido || vestido.k !== ke) vestido = { k: ke, eq: equipoVisual(d0), f: firmaVisual(d0) };
  // (prueba de movimiento, modo B: el muñeco es el modelo horneado agrandado, no el cuerpo del motor)
  const r = m3 || (globalThis as { __modoAnim?: string }).__modoAnim === 'b' ? { fs: null as CuadroM[] | null, viejo: false, listo: true, progreso: 1 } : cuadrosMuneco(d0.clase, cuerpoDe(d0), vestido.eq, vestido.f, K, dir);
  // (26 dic 2026) con un arma viva, sus cuadros medidos por el pintor: así la llama va por delante de lo que queda atrás y detrás de lo que está delante
  const elV = (h.c.vivo ?? null) as ElemArma | null, gde = !!elV && (elV as string) !== 'fisico' && !armaGrandeVieja();
  let q: CuadroM | null = null, qm: Cuadro | null = null, s = 1, zB = 0, sombraMuneco = false, medido: CuadroVivo | null = null;
  const fase = Math.floor(t * 5.4);
  if (m3) (window as any).__munecoFuente = '3d';
  else if (r.fs?.length) q = r.fs[fase % r.fs.length];
  else if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b' && cuadrosHeroe(d0.clase, 'muneco14', dir).length) {
    // (modo B: el héroe horneado de cerca, del tamaño más cercano al nicho, sin agrandar: nítido y a medida)
    const z = K >= 1.75 ? 2.1 : 1.4, ac = z > 2 ? 'muneco21' : 'muneco14', vv = cuadrosVivos(ac, dir);
    // (con su equipo si ya está pintado. Mientras no, nunca el horneado de salida si lleva otra cosa: el reposo del mundo con su
    // equipo agrandado a puntos enteros, y si tampoco está, la silueta oscura. __munecoMiente lo de antes)
    const base = /^base(\||$)/.test(vestido.f) && !d0.aspecto, miente = (window as any).__munecoMiente;
    const vq = !vv && !base && !miente ? cuadrosVivos('quieto', dir) : null;
    (window as any).__munecoFuente = vv ? 'propio' : base ? 'base' : miente ? 'miente' : vq?.length ? 'reposo' : 'silueta'; // (para las pruebas)
    // (y también sin ella si no entra en el nicho: el nigromante, que es alto, o quien lleva un arma de asta de pie, salían con la cabeza o la punta cortada. `__munecoCortado` lo de antes)
    const caben = sh - Math.max(6, Math.round(sh * 0.085)) - 3, fs0 = vv ?? (base ? cuadrosHeroe(d0.clase, ac, dir) : null), corta = !gde && !(window as any).__munecoCortado && !!fs0?.some((x) => x && x.ay > caben + 1);
    const mv = gde || corta ? munecoVivoB(d0.clase, cuerpoDe(d0), equipoDibujo(d0), vestido.f, ac, dir, gde ? elV! : null, caben) : null;
    if (mv) { qm = medido = cercanoB(mv.fs, Math.floor(fase % Math.max(1, mv.fs.length))); s = 1; zB = mv.zoom; (window as any).__munecoFuente = 'vivo'; }
    else if (vv || base || miente) { const fs = vv ?? cuadrosHeroe(d0.clase, ac, dir); qm = fs[fase % Math.max(1, fs.length)] ?? null; s = 1; zB = z; }
    else if (vq?.length) { qm = vq[fase % vq.length] ?? null; s = Math.max(1, Math.round(z)); zB = s; }
    else { const fs = cuadrosHeroe(d0.clase, ac, dir); qm = fs[fase % Math.max(1, fs.length)] ?? null; s = 1; zB = z; sombraMuneco = true; }
  }
  else { const fs = cuadrosVivos('quieto', dir) ?? cuadrosHeroe(d0.clase, 'quieto', dir); qm = fs[fase % Math.max(1, fs.length)] ?? null; s = Math.max(1, Math.round(K)); }

  // ---- el escenario
  if (!escenario) { const cv = document.createElement('canvas'); escenario = { cv, c: cv.getContext('2d')! }; }
  const { cv, c } = escenario;
  if (cv.width !== sw || cv.height !== sh) { cv.width = sw; cv.height = sh; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, sw, sh);
  // (26 dic 2026) si el arma se sale por un costado del nicho, el muñeco se corre lo justo para el otro (de a poco: al girarlo no salta). `__munecoCortado` lo de antes
  { const w2 = sw / 2 - 3, iz = q ? q.ax : qm ? qm.ax * s : 0, de = q ? q.cv.width - q.ax : qm ? (qm.w - qm.ax) * s : 0, meta2 = (window as any).__munecoCortado ? 0 : de > w2 ? -Math.min(de - w2, Math.max(0, w2 - iz)) : iz > w2 ? Math.min(iz - w2, Math.max(0, w2 - de)) : 0, dtc = Math.max(0, Math.min(0.1, t - tCorre)); tCorre = t; corre += (meta2 - corre) * Math.min(1, dtc * 9); if (Math.abs(meta2 - corre) < 0.4) corre = meta2; }
  const px = Math.round(sw / 2 + corre), py = sh - Math.max(6, Math.round(sh * 0.085));
  const kc = m3 || q ? K : zB || s; // tamaño del cuerpo respecto del sprite del mundo
  // luz de la antorcha detrás, a la altura del pecho: separa la silueta del fondo oscuro del nicho
  {
    const cy = py - ref * kc * 0.55, rr = ref * kc * 0.75, pul = 0.92 + 0.05 * Math.sin(t * 7.3) + 0.03 * Math.sin(t * 17.1);
    const g = c.createRadialGradient(px - rr * 0.15, cy, 1, px, cy, rr);
    g.addColorStop(0, `rgba(255,170,90,${0.2 * pul})`); g.addColorStop(0.55, `rgba(200,110,50,${0.08 * pul})`); g.addColorStop(1, 'rgba(120,60,30,0)');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, sw, sh); c.globalCompositeOperation = 'source-over';
  }
  // el piso: un charco de luz cálida y la sombra a los pies, a puntos enteros (anillos, no un degradé liso)
  pedestal(c, px, py, Math.round(15 * kc), t);
  // ---- el arma viva: lo de detrás del cuerpo, el cuerpo, y encima el filo y su materia
  const ar = d0.equipo.arma as any, el = (h.c.vivo ?? (ar && (ar.rareza === 'unico' || ar.rareza === 'legendario') ? 'acero' : null)) as ElemArma | null;
  const hoja = q ? q.hoja : qm?.hoja ? (qm.hoja as number[]).map((v, i) => (i === 4 || i === 13 ? v : v * s)) : undefined;
  const vivo = !m3 && !!(el && (el as string) !== 'fisico' && hoja && !(window as any).__sinDerrame);
  // (lo vivo se dibuja a la escala del mundo, ampliado K: la llama y las chispas guardan su tamaño respecto del arma)
  const qv = vivo ? ({ hoja: hoja!.map((v, i) => (i === 4 || i === 13 ? v : v / kc)) } as any) : null;
  pozoArma(pozo);
  try {
    if (vivo && !gde) { c.save(); c.translate(px, py); c.scale(kc, kc); llamaArmaAtras(c, portador, qv, 0, 0, 1, el!, h.c.tipoArma, t, dt, 0, 0); c.restore(); }
    const cuerpo = () => {
    if (m3) { m3.pinta(c, px, py, dir, t); return; }
    if (q) c.drawImage(q.cv, px - q.ax, py - q.ay);
    else if (qm && sombraMuneco) { c.save(); c.filter = 'brightness(0.12)'; dibujar(c, qm, px, py, s); c.restore(); }
    else if (qm) dibujar(c, qm, px, py, s);
    // el equipo gastado (render/desgaste.ts), lo mismo que en el mundo
    { const [ga, gr] = desgasteDe(d0); if (ga || gr) {
      // (la cara, la cabeza sin casco y las manos sin guantes no se gastan: el esqueleto del cuadro, render/partes_heroe.ts)
      const qd = q ? (dsgQ.get(q) ?? (dsgQ.set(q, { img: q.cv, atlas: '', x: 0, y: 0, w: q.cv.width, h: q.cv.height, ax: q.ax, ay: q.ay, hoja: q.hoja } as Cuadro), dsgQ.get(q)!)) : qm;
      const nf = q ? r.fs!.length : 0, meta = qd ? (q ? { acc: 'quieto', dir, f: ((fase % nf) * cuadrosClase(d0.clase, 'quieto')) / nf } : metaDe(qd)) : null, Mq = qd && gr ? mascaraDe(qd) : null;
      const fu = Mq ? fueraArmadura(d0, qd!, meta, Mq.a, Mq.w, Mq.h, q ? K : 1) : null;
      const cd = q ? capaDesgaste(qd as any, ga, gr, K, fu) : qm ? capaDesgaste(qm as any, ga, gr, 1, fu) : null;
      if (cd && q) pegarDesgaste(c, cd, px - q.ax, py - q.ay, q.cv.width, q.cv.height);
      else if (cd && qm) pegarDesgaste(c, cd, Math.round(px - qm.ax * s), Math.round(py - qm.ay * s), qm.w * s, qm.h * s);
    } }
    };
    if (vivo && gde && !sombraMuneco) { armaGrande(c, portadorB, { hoja, vivo: medido?.vivo ?? null }, px, py, kc, el!, h.c.tipoArma, t, dt, 1, cuerpo); pozo.length = 0; } else cuerpo();
    if (gde) { /* ya está */ } else if (vivo) {
      c.save(); c.translate(px, py); c.scale(kc, kc);
      armaViva(c, portador, qv, 0, 0, 1, el!, h.c.tipoArma, t, dt, 0, 0, 1, false);
      dibujarDerrames(c, 0, 0, dt);
      c.restore();
    } else pozo.length = 0;
  } finally { pozoArma(); }
  // ---- a la pantalla: a puntos enteros del aparato, sin suavizado
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, 0, 0, sw, sh, OX, OY, sw * d, sh * d);
  ctx.restore();
  // ---- los botoncitos de girar (flechas de pixel, se encienden al pasar)
  for (const [bx, lado] of [[bIzq, -1], [bDer, 1]] as const) flecha(bx, by, B, lado, en(bx, by, B, B) && !ocupado);
  if (trajes) { const enc = en(tx0, ty0, B, B) && !ocupado, mio = (d0 as any).traje3d === 'mio'; percha(tx0, ty0, B, mio, enc); if (enc || t < dichoT) { const q = mio ? [['SE VE', 'TU TRAJE'], ['SHOWING', 'YOUR GARB']][j.idi] : [['SE VE', 'LO QUE LLEVAS'], ['SHOWING', 'WHAT YOU WEAR']][j.idi]; q.forEach((l, i) => textoPixel(l, nx + N.w / 2, ny + N.h - 16 + i * 9, { alin: 'center', color: i ? '#f0d8a0' : '#a08860' })); } }
  // ---- para las pruebas
  const rc = ctx.canvas.getBoundingClientRect(), kx = rc.width / ctx.canvas.width, ky = rc.height / ctx.canvas.height;
  info = { listo: r.listo, viejo: r.viejo, progreso: r.progreso, K, d, dir, mundo: !q, css: [rc.left + X0 * kx, rc.top + Y0 * ky, DW * kx, DH * ky], vivo: vivo ? el : null };
}

/** La sombra a los pies y la luz en el piso del nicho, en anillos de pixel. */
function pedestal(c: CanvasRenderingContext2D, px: number, py: number, rx: number, t: number) {
  const ry = Math.max(3, Math.round(rx * 0.42));
  // el charco de luz de la antorcha (ancho, tenue, cálido)
  const RX = Math.round(rx * 2.3), RY = Math.round(ry * 2.1), pul = 0.9 + 0.1 * Math.sin(t * 5.1);
  c.globalCompositeOperation = 'lighter';
  for (let k = 3; k >= 1; k--) {
    const ex = Math.round((RX * k) / 3), ey = Math.max(1, Math.round((RY * k) / 3));
    c.fillStyle = `rgba(255,150,70,${0.035 * pul})`;
    for (let yy = -ey; yy <= ey; yy++) { const w = Math.round(ex * Math.sqrt(1 - (yy * yy) / (ey * ey + 0.01))); c.fillRect(px - w, py + yy, w * 2 + 1, 1); }
  }
  c.globalCompositeOperation = 'source-over';
  // la sombra: tres anillos, más negra al centro
  for (const [k, a] of [[1, 0.22], [0.72, 0.22], [0.45, 0.25]] as const) {
    const ex = Math.round(rx * k), ey = Math.max(1, Math.round(ry * k));
    c.fillStyle = `rgba(4,2,1,${a})`;
    for (let yy = -ey; yy <= ey; yy++) { const w = Math.round(ex * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ey * ey + 0.01)))); c.fillRect(px - w + 1, py + yy, w * 2 - 1, 1); }
  }
}

let dichoT = -9;
/** El botoncito de qué se ve puesto: una túnica (tu traje, en brasa) o una coraza (lo que llevas, en acero). */
function percha(x: number, y: number, Bv: number, mio: boolean, encima: boolean) {
  const B = 11, { cv, c } = lienzoTrabajo(B, B); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, B, B); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = encima ? 'rgba(40,28,16,0.9)' : 'rgba(14,10,8,0.55)'; c.fillRect(1, 1, B - 2, B - 2); c.fillStyle = encima ? '#c8a050' : '#5a4630'; c.fillRect(0, 1, 1, B - 2); c.fillRect(B - 1, 1, 1, B - 2); c.fillRect(1, 0, B - 2, 1); c.fillRect(1, B - 1, B - 2, 1);
  const L = mio ? ['..##.##..', '.#######.', '##.###.##', '...###...', '..#####..', '..#####..', '.#######.'] : ['.##...##.', '####.####', '#########', '.#######.', '.#######.', '..#####..', '..#####..'], a = mio ? (encima ? '#ffb468' : '#c87038') : encima ? '#e8ecf4' : '#98a0ac'; c.fillStyle = a; L.forEach((f, j) => [...f].forEach((q, i) => { if (q === '#') c.fillRect(1 + i, 2 + j, 1, 1); }));
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, B, B, x, y, Bv, Bv); ctx.imageSmoothingEnabled = su;
}
/** Una flecha de pixel (lado -1 izquierda, 1 derecha) con su placa, en coordenadas del panel. */
function flecha(x: number, y: number, Bv: number, lado: number, encima: boolean) {
  const B = 11, { cv, c } = lienzoTrabajo(B, B);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, B, B); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.fillStyle = encima ? 'rgba(40,28,16,0.9)' : 'rgba(14,10,8,0.55)'; c.fillRect(1, 1, B - 2, B - 2);
  c.fillStyle = encima ? '#c8a050' : '#5a4630'; c.fillRect(0, 1, 1, B - 2); c.fillRect(B - 1, 1, 1, B - 2); c.fillRect(1, 0, B - 2, 1); c.fillRect(1, B - 1, B - 2, 1);
  const col = encima ? '#ffe0a0' : '#a08860', mid = Math.floor(B / 2);
  c.fillStyle = col;
  for (let i = 0; i < 4; i++) { const xx = lado < 0 ? 3 + i : B - 4 - i; c.fillRect(xx, mid - i, 1, i * 2 + 1); }
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, 0, 0, B, B, x, y, Bv, Bv);
  ctx.imageSmoothingEnabled = su;
}
let giroGrande = false;
/** (tanda 4) La vista del equipo del táctil pide las flechas de girar a 44 pt. */
export function fijarGiroGrande(b: boolean) { giroGrande = b; }
