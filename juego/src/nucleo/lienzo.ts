// El lienzo del juego: resolución lógica (altura ~540-720 px, como los juegos de 800x600 pero más ancha) y entrada.
import { esIOS } from '../motor/memoria_tactil';
export const lienzo = document.getElementById('juego') as HTMLCanvasElement;
/** (iPad) el último que hizo clic fue un ratón o un trackpad de verdad. */
let raton = false;
/**
 * ¿Se juega con el dedo? (29 dic 2026, Rick en su iPad: «no tengo control de movimiento con la mano izquierda, está complejo solo señalando cada vez como en el PC») Un iPad con teclado, trackpad o lápiz dice que su puntero es fino, y el juego lo tomaba
 * por un computador: el panel de PC, sin palanca ni botones. En los aparatos de Apple que se tocan manda con qué lo tocas: siempre el dedo, salvo que haga clic un trackpad (y al volver a tocar, vuelve). En lo demás, lo de siempre. `__ipadViejo` lo de antes.
 */
export const dedo = (): boolean => (esIOS && !(globalThis as any).__ipadViejo ? !raton : typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
export const ctx = lienzo.getContext('2d', { alpha: false })!;
export let W = 960, H = 540, ESCALA = 1;
/** El acercamiento del mundo (solo el mundo: el HUD y los menús no cambian), el tamaño del mundo visible y los puntos del lienzo por punto lógico. */
export let ZM = 1, MW = 960, MH = 540, RES = 1;
/**
 * Cuánto tapa el HUD abajo, en puntos lógicos: la cámara pone al héroe en el medio de lo que queda arriba (aPant usa
 * (MH - ALTO_HUD / ZM) / 2). 96 es el de siempre. El HUD forjado (ui/hud_forja.ts) pone el alto de su panel.
 */
export let ALTO_HUD = 96;
export function fijarAltoHud(a: number) { ALTO_HUD = a; }
/**
 * El HUD de abajo. Desde el 18 dic 2026 el de por omisión es el Rosetón (la arcada en ruinas del concepto que eligió Rick:
 * ui/roseton_panel.ts, que va sobre el mismo HUD forjado). El campo opcional opciones.hud elige: sin el campo (o 'forja',
 * lo que guardaba antes elegir el de por omisión) el Rosetón; 'forjado' el forjado del 20 nov; 'clasico' la barra de
 * siempre. window.__hudNuevo (true o false) manda por encima, para las pruebas, y window.__hudRosetonViejo = true vuelve
 * al forjado con el Rosetón elegido.
 */
export type ModoHud = 'roseton' | 'forjado' | 'clasico';
const aModo = (v: unknown): ModoHud => (v === 'clasico' ? 'clasico' : v === 'forjado' ? 'forjado' : 'roseton');
let hudModo: ModoHud = 'roseton';
try { hudModo = aModo(JSON.parse(localStorage.getItem('marca.opciones') ?? '{}').hud); } catch { /* nada */ }
export function fijarHud(v: string | undefined) { hudModo = aModo(v); }
export const modoHud = () => hudModo;
const hudOpcion = () => hudModo !== 'clasico';
export const hudForja = () => { const w = (window as unknown as { __hudNuevo?: boolean }).__hudNuevo; return w ?? hudOpcion(); };
/** El Rosetón (dentro del forjado): el de por omisión. */
export const hudRoseton = () => hudForja() && hudModo === 'roseton' && !(window as unknown as { __hudRosetonViejo?: boolean }).__hudRosetonViejo;

/** Área segura del teléfono (notch, isla, barra de inicio) en puntos de pantalla, leída de env(safe-area-inset-*). */
export const SEGURO = { l: 0, r: 0, t: 0, b: 0 };
let divSeguro: HTMLDivElement | null = null;
function leerSeguro() {
  try {
    if (!divSeguro) { divSeguro = document.createElement('div'); divSeguro.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(divSeguro); }
    const c = getComputedStyle(divSeguro);
    SEGURO.l = parseFloat(c.paddingLeft) || 0; SEGURO.r = parseFloat(c.paddingRight) || 0; SEGURO.t = parseFloat(c.paddingTop) || 0; SEGURO.b = parseFloat(c.paddingBottom) || 0;
    // (pruebas: `__seguro = {l, r, t, b}` hace de cuenta que el aparato tiene esa área segura: el iPhone acostado trae 59 a los lados y 21 abajo)
    const sf = (window as unknown as { __seguro?: Partial<typeof SEGURO> }).__seguro; if (sf) Object.assign(SEGURO, sf);
  } catch { /* nada */ }
}
/**
 * La vista: cuánto se acerca la cámara. 0 = clásica (unos 640 puntos de alto: se ve mucho mundo y el héroe queda chico),
 * 1 = cerca (×1,3), 2 = muy cerca (×1,6 a ×2: el héroe ocupa casi el doble). Se acerca solo el mundo: el HUD, los paneles y
 * los menús quedan del mismo tamaño, así sirve igual en el teléfono, donde antes no había lugar para acercar todo el lienzo.
 * Se guarda con las opciones.
 */
const ZOOMS = [1, 1.3, 1.6];
let vista = 0, vistaGuardada = false;
let vistaJefeOn = false; // (jefes flojo: la vista que se abre en la pelea con el jefe en el teléfono, ver vistaJefe)
try { const v = JSON.parse(localStorage.getItem('marca.opciones') ?? '{}').vista; vistaGuardada = v != null; vista = Math.max(0, Math.min(2, v ?? 0)); } catch { /* nada */ }
/**
 * (los primeros 10 minutos, 11 dic 2026) En el teléfono el héroe quedaba chico: sin una vista elegida por el jugador, el
 * teléfono (táctil y con el lado corto de menos de 600 puntos) arranca en "Muy cerca" (×1,6). La vista que el jugador ya
 * guardó manda siempre; el PC y la tableta no cambian. `__zoomMovilViejo` (o `__primeros10Viejo`) lo de antes.
 */
function vistaPorOmision() {
  const w = globalThis as any;
  if (vistaGuardada || w.__zoomMovilViejo || w.__primeros10Viejo) return;
  const tactil = dedo();
  if (tactil && (Math.min(window.innerWidth, window.innerHeight) < 600 || (w.__acto3d && !w.__ipadViejo))) vista = 2; // (en 3D la tableta también: en «Lejos» el héroe medía un onceavo del alto, y en el PC mide un octavo)
  // (12 dic 2026, Rick: "no veo nada como Diablo 2") en el PC el héroe medía unos 45 puntos de pantalla a 720 y a 1080: en
  // Diablo 2 ocupa cerca de un octavo del alto. Sin vista guardada el PC arranca en "Cerca" y, en pantallas de 900 o más de
  // alto, a tantos puntos por punto como pida un octavo del alto (3 a 1080, 4 a 1440). `__zoomPcViejo` lo de antes.
  else if (!tactil && !w.__zoomPcViejo) { vista = 1; pcCerca = true; }
}
let pcCerca = false;
export const vistaActual = () => vista;
export function fijarVista(v: number) { vistaGuardada = true; pcCerca = false; vista = Math.max(0, Math.min(2, v | 0)); ajustar(); }
/** (jefes flojo, 18 dic) En el teléfono, con la vista «Muy cerca», el jefe del modo B no entraba con el héroe: la cabeza de Hjaldur, de
 *  Ozmaren y de la Madre quedaba bajo la barra de arriba. Mientras dura la pelea con el jefe la vista se abre un paso (×1,3) y al
 *  terminar vuelve. Solo en táctil y solo desde «Muy cerca»; el paso es entero (el pixel art no se deforma). `__camJefeVieja` lo apaga. */
/** (el teléfono en pelea, 19 dic 2026) Aun-Saar mide 361 puntos del mundo: aun a ×1,3 era una columna de luz cortada por arriba. Con `grande`
 *  (un jefe más alto que 205 puntos: a ×1,3 no entra con el dintel arriba y el héroe sobre el cinturón) la vista se abre hasta «Lejos» (×1) en el teléfono, desde «Muy cerca» o «Cerca». `__camJefeGrandeVieja`
 *  lo deja en el paso de siempre. */
let vistaJefeGrande = false;
/** (tanda 4) la vista del jefe gigante: el acercamiento por debajo de ×1 (1 si no hace falta) */
let vistaJefeZg = 1;
const G4 = () => globalThis as any;
const viejoL4 = (b: string) => !!(G4().__movil4Viejo || G4()[b]);
/**
 * (tanda 4 de la revisión de Fable) Aun-Saar mide 361 puntos del mundo: aun a ×1 no entraba con el héroe a 4,5 casillas (le faltaban
 * unos 40 puntos arriba). Con `alto` (lo más alto que se le vio al jefe) la vista del teléfono se abre lo justo para que entre con el
 * dintel arriba, el héroe sobre el cinturón y hasta unas 7 casillas entre los dos: el mundo va a menos de ×1 pero cada punto del mundo
 * es un punto del lienzo (el lienzo gana resolución: nada desparejo, lo agranda el navegador como siempre en el teléfono). Nunca vuelve a
 * acercarse durante la pelea (no salta). `__jefeEnteroViejo` (o `__movil4Viejo`) lo de antes (×1).
 */
function zoomGigante(alto: number): number {
  if (viejoL4('__jefeEnteroViejo') || !(alto > 0)) return 1;
  // (27 dic 2026) Los jefes esculpidos miden de 130 a 210 puntos: a ×1,3 la cabeza de Hjaldur y la de Khamer-Ul quedaban detrás de la barra de vida, y con la cuenta del gigante el héroe quedaba diminuto. La
  // vista se abre lo justo para que entren enteros con el héroe a unas 4,5 casillas, y nunca a menos de ×0,8. `__camJefe3dVieja` lo de antes
  if (alto <= 260 && !G4().__camJefe3dVieja) { const z = (H - 48 - Math.max(128, ((window as any).__marcaAlto ?? 0) + 6)) / (alto + 68); return z >= 1 ? 1 : Math.max(0.8, Math.floor(z * 50) / 50); }
  const z = (H - 60 - Math.max(150, ((window as any).__marcaAlto ?? 0) + 6)) / (alto + 16 + 85); // (la arcada: el héroe sobre el bloque de la Marca)
  return z >= 1 ? 1 : Math.max(0.55, Math.floor(z * 50) / 50);
}
/**
 * (24 dic 2026, Rick en su iPhone: «estoy como detrás de algo») Frente al monumento de un acto, con la vista «Muy cerca», el teléfono solo
 * veía los pies de la obra. Con calma (sin pelea) la vista se abre como con los jefes: lo justo para que entre desde los pies del héroe hasta
 * la cima, nunca a menos de ×0,8 (el héroe no se pierde). `alto` son los puntos del mundo de los pies a la cima, 0 cierra. `__vistaMonVieja` lo de antes.
 */
function zoomMonumento(alto: number): number { const z = (H - 14 - Math.max(118, ((window as any).__marcaAlto ?? 0) + 14)) / (alto + 10); return z >= 1 ? 1 : Math.max(0.8, Math.floor(z * 50) / 50); }
/**
 * (25 dic 2026) En el PC la vista de fábrica es «Cerca»: a 1080 se ven 360 puntos del mundo a lo alto y frente a un coloso se le veían las rodillas. Con calma, delante de un monumento o de un
 * hito que no entra, el mundo pasa a menos puntos de pantalla por punto (siempre enteros): los que hagan falta para que quepa de los pies del héroe a la cima, y nunca menos de la mitad.
 * `vistaMonT` son esos puntos (0: nada abierto). `__vistaMonPcVieja` lo de antes.
 */
let vistaMonT = 0;
/** (acto 1 en 3D) el mundo de three.js se pinta a unos 540 puntos de alto en Cerca: el héroe ocupa un séptimo de la pantalla y cada punto es entero. */
const paso3d = (dh: number) => Math.max(1, Math.round(dh / [720, 540, 400][vista]));
const pasoPc = (dh: number) => (globalThis as any).__acto3d ? paso3d(dh) : (pcCerca && vista === 1 ? Math.max(2, Math.round(dh / 360)) : [1, 2, 3][vista] ?? 1);
function pasoMonumento(alto: number): number { const dh = Math.round(window.innerHeight * (window.devicePixelRatio || 1)), T0 = pasoPc(dh); return Math.max(1, Math.ceil(T0 / 2), Math.min(T0 - 1, Math.floor((dh * 0.86) / (alto + 22)))); }
export function vistaJefe(on: boolean, grande = false, alto = 0, monumento = 0) {
  const w = window as unknown as { __camJefeVieja?: boolean; __camJefeGrandeVieja?: boolean };
  const tac = dedo();
  // (24 dic 2026: en el PC, con un jefe gigante, la vista también se abre un paso: de cerca Aun-Saar quedaba con la cabeza detrás del dintel. `__camJefePcVieja` lo de antes)
  const pc = grande && !tac && !(w as any).__camJefePcVieja;
  const mon = !on && monumento > 0 && tac && vista > 0 && !(w as any).__vistaMonVieja && Math.min(window.innerWidth, window.innerHeight) < 500;
  if (mon) {
    const zm = Math.min(vistaJefeOn && vistaJefeGrande ? vistaJefeZg : 1, zoomMonumento(monumento)), dm = trans?.dest;
    if (dm ? dm.on && dm.gr && dm.zg === zm : vistaJefeOn && vistaJefeGrande && vistaJefeZg === zm) return;
    cambiarVista(() => { vistaJefeOn = true; vistaJefeGrande = true; vistaJefeZg = zm; });
    return;
  }
  if (!on && monumento > 0 && !tac && vista > 0 && !(w as any).__vistaMonVieja && !(w as any).__vistaMonPcVieja) {
    const t = pasoMonumento(monumento), dm = trans?.dest, ya = dm ? (dm.on && dm.gr ? dm.mt : 0) : vistaJefeOn && vistaJefeGrande ? vistaMonT : 0;
    if (ya && ya <= t) return; // (nunca vuelve a acercarse mientras está delante)
    cambiarVista(() => { vistaJefeOn = true; vistaJefeGrande = true; vistaJefeZg = 1; vistaMonT = t; });
    return;
  }
  const gr = pc || (grande && !w.__camJefeGrandeVieja && tac && Math.min(window.innerWidth, window.innerHeight) < 500);
  const quiere = on && (pc ? vista > 0 : tac && (vista === 2 || (gr && vista === 1) || (gr && zoomGigante(alto) < 1))) && !w.__camJefeVieja;
  const zg = quiere && gr && !pc ? Math.min(vistaJefeOn && vistaJefeGrande ? vistaJefeZg : 1, zoomGigante(alto)) : 1;
  const d = trans?.dest; // (si ya va camino de esto, que siga)
  if (d ? d.on === quiere && d.gr === (quiere && gr) && d.zg === zg && !d.mt : quiere === vistaJefeOn && (!quiere || gr === vistaJefeGrande) && zg === vistaJefeZg && !vistaMonT) return;
  cambiarVista(() => { vistaJefeOn = quiere; vistaJefeGrande = quiere && gr; vistaJefeZg = zg; vistaMonT = 0; });
}
// ---- (tanda 4) la vista del jefe se abre y se cierra en medio segundo, no de golpe. Mientras dura, el mundo se pinta con un acercamiento
// de más (f ≥ 1) alrededor del centro de la cámara: al abrir se cambia enseguida y f baja de lo de antes a 1; al cerrar f sube hasta lo
// que va a ser y recién ahí se cambia. `__vistaGolpeVieja` (o `__movil4Viejo`) lo de antes.
const TRANS_S = 0.5;
let trans: null | { t0: number; z0: number; z1: number; aplicar: (() => void) | null; dest?: { on: boolean; gr: boolean; zg: number; mt: number } } = null;
let zmVisto = 0;
function cambiarVista(poner: () => void) {
  if (viejoL4('__vistaGolpeVieja') || !ZM) { poner(); ajustar(); trans = null; return; }
  const z0 = trans ? zoomVisto() : ZM;
  // lo que va a ser: se prueba con la cuenta sin tocar el lienzo
  const antes = { on: vistaJefeOn, gr: vistaJefeGrande, zg: vistaJefeZg, mt: vistaMonT };
  poner(); const z1 = zoomDe();
  if (z1 <= z0 + 1e-6) { ajustar(); trans = { t0: performance.now() / 1000, z0, z1: ZM, aplicar: null }; }
  else { const nuevo = { on: vistaJefeOn, gr: vistaJefeGrande, zg: vistaJefeZg, mt: vistaMonT }; vistaJefeOn = antes.on; vistaJefeGrande = antes.gr; vistaJefeZg = antes.zg; vistaMonT = antes.mt;
    trans = { t0: performance.now() / 1000, z0, z1, dest: nuevo, aplicar: () => { vistaJefeOn = nuevo.on; vistaJefeGrande = nuevo.gr; vistaJefeZg = nuevo.zg; vistaMonT = nuevo.mt; ajustar(); } }; }
}
const suave = (u: number) => u * u * (3 - 2 * u);
/** El acercamiento que se ve ahora (con la transición). */
function zoomVisto(): number { if (!trans) return ZM; const u = Math.min(1, (performance.now() / 1000 - trans.t0) / TRANS_S); return trans.z0 + (trans.z1 - trans.z0) * suave(u); }
/** Una vez por cuadro, antes del mundo: avanza la transición de la vista (y al cerrar, cambia cuando llega). */
export function pasoVista() {
  if (!trans) { zmVisto = ZM; return; }
  const u = (performance.now() / 1000 - trans.t0) / TRANS_S;
  zmVisto = zoomVisto();
  if (u >= 1) { const ap = trans.aplicar; trans = null; if (ap) ap(); zmVisto = ZM; }
}
/** El acercamiento de más que lleva el mundo en este cuadro (1 sin transición). */
export const extraVista = () => (trans && zmVisto > 0 ? zmVisto / ZM : 1);
(globalThis as any).__vistaTrans = () => ({ trans: !!trans, zmVisto, ZM, extra: extraVista() });
export const vistaJefeActiva = () => vistaJefeOn;
let vistaMirada = false;
/** El acercamiento del mundo que daría `ajustar` con lo que está puesto ahora, sin tocar el lienzo. */
function zoomDe(): number { const z0 = ZM, r0 = RES, w0 = W, h0 = H, e0 = ESCALA, mw = MW, mh = MH; ajustar(true); const z = ZM; ZM = z0; RES = r0; W = w0; H = h0; ESCALA = e0; MW = mw; MH = mh; return z; }
export function ajustar(soloCuenta: boolean = false) {
  leerSeguro();
  // (las banderas de las pruebas se ponen antes de cargar: se mira una vez, al primer ajuste)
  if (!vistaMirada) { vistaMirada = true; vistaPorOmision(); }
  const ww = window.innerWidth, wh = window.innerHeight;
  // altura lógica cerca de 620 (como los juegos de 800x600): en pantallas grandes se agranda
  const k0 = Math.max(wh / 640, 0.78);
  // (el acercamiento no pasa de lo que deja un lienzo de 680 × 400: menos que eso los paneles no entran)
  const zoom = 1;
  const k = k0 * zoom;
  const h = wh / k;
  const w = ww / k;
  W = Math.round(Math.min(Math.max(w, 640), 1600));
  H = Math.round(h);
  // en vertical el ancho mínimo de 640 dejaba un cuadrado chiquito en el medio: se estira el alto para llenar la pantalla
  if (ww < wh && w < 640) H = Math.round(Math.min(1400, (640 * wh) / ww));
  ESCALA = Math.min(ww / W, wh / H);
  // escala entera en píxeles del aparato: cada píxel del lienzo mide exactamente 2 o 3 píxeles de la pantalla, así el
  // pixel art no sale desparejo ni titila con la cámara. Solo si el alto lógico queda en un rango jugable (480 a 780) y,
  // en pantallas táctiles, si no achica el juego: en el teléfono el texto ya va justo y se queda con la escala de antes.
  const dpr = window.devicePixelRatio || 1, dw = Math.round(ww * dpr), dh = Math.round(wh * dpr);
  const ke = Math.max(1, Math.round((dh * zoom) / 600));
  const entero = ww >= wh && dh / ke >= 480 / zoom && dh / ke <= 780 / zoom && dw / ke >= (zoom > 1 ? 680 : 760) && (ke / dpr >= k * 0.95 || !dedo()) && !(window as unknown as { __sinEntero?: boolean }).__sinEntero;
  if (entero) { W = Math.min(1600, Math.floor(dw / ke)); H = Math.floor(dh / ke); ESCALA = ke / dpr; }
  // el acercamiento: cada punto del mundo ocupa un número entero de puntos del lienzo (2, o los del aparato si la escala
  // ya es entera), y el lienzo gana resolución para que el mundo acercado salga nítido y no a pixeles desparejos
  ZM = 1; RES = 1; let fino = false;
  const zq = ZOOMS[vistaJefeOn ? (vistaJefeGrande ? 0 : vista === 2 ? 1 : vista) : vista] ?? 1, tactilL = dedo();
  // (acto 1 en 3D, táctil) el héroe mide el doble de puntos que el de antes: con «Muy cerca» llenaba un tercio del teléfono. Se ven unas 390 filas del mundo (más en Cerca y en Lejos), y cada punto mide 3 del lienzo, que en un
  // teléfono de triple densidad es casi un punto exacto de la pantalla
  const filas3 = (globalThis as any).__acto3d && tactilL && ww >= wh ? (vistaJefeOn && vistaJefeGrande ? 540 : [540, 460, 390][vista]!) * (Math.min(ww, wh) >= 600 ? 1.36 : 1) : 0; // (delante de un monumento o de un jefe grande la vista se abre)
  if (filas3) { ZM = entero ? Math.max(1, Math.round(dh / filas3)) / ke : Math.max(0.8, H / filas3); let q = entero ? Math.round(ZM * ke) : 3; const tope = (globalThis as any).__m3dLienzo ?? 3.1e6; while (q > 1 && W * H * (q / ZM) ** 2 > tope) q--; RES = q / ZM; fino = true; }
  else if (entero && !tactilL) {
    // en el computador el lienzo va siempre a la resolución de la pantalla (hasta un tope), en las tres vistas: el HUD
    // y los menús salen igual de nítidos lejos, cerca o muy cerca. Cada punto del mundo ocupa n puntos enteros.
    let m = 1; while (m < ke && (ke % m !== 0 || W * H * (ke / m) * (ke / m) > 3.8e6)) m++;
    RES = ke / m;
    if (zq > 1) { const n1 = Math.max(RES + 1, Math.round(RES * 1.3)), n = vista === 2 ? Math.max(n1 + 1, Math.round(RES * 1.6)) : n1; ZM = Math.min(2 * RES, n) / RES; }
  } else if (vistaJefeOn && vistaJefeGrande && vistaJefeZg < 1) {
    // (tanda 4) el jefe gigante: un punto del mundo es un punto del lienzo, y el lienzo crece (lo achica el navegador)
    ZM = vistaJefeZg; RES = 1 / vistaJefeZg; const TOPE = 2.4e6; if (W * H * RES * RES > TOPE) RES = Math.sqrt(TOPE / (W * H));
  } else if (zq > 1) {
    const TOPE = 2.4e6;
    if (entero) {
      // T = puntos del aparato por punto del mundo; m = puntos del aparato por punto del lienzo (divide a T)
      const nivel = (T0: number): number => {
        for (let T = T0; T <= ke * 2; T++) for (let m = Math.min(ke, T); m >= 1; m--) if (T % m === 0 && W * H * (ke / m) * (ke / m) <= TOPE) { ZM = T / ke; RES = ke / m; return T; }
        ZM = 2; RES = 1; return ke * 2;
      };
      const T1 = nivel(Math.max(ke + 1, Math.round(ke * zq)));
      if (vista === 2) nivel(Math.max(T1 + 1, Math.round(ke * zq)));
    } else { ZM = zq; RES = 2 / zq; if (W * H * RES * RES > TOPE) RES = Math.sqrt(TOPE / (W * H)); }
  }
  // (23 dic 2026, el iPad) el lienzo quedaba en un punto por cada tres o cuatro de la pantalla: el HUD pintado y las letras salían a
  // cuadritos. Ahora cada punto del mundo mide uno más del lienzo mientras entre en el tope (el mundo sigue a puntos enteros y el
  // navegador lleva el lienzo a la pantalla suavizado). `__ipadLienzoViejo` lo de antes
  if (!filas3 && entero && tactilL && Math.min(ww, wh) >= 600 && !(window as unknown as { __ipadLienzoViejo?: boolean }).__ipadLienzoViejo) for (;;) { const T = ZM * RES, n = Math.round(T) + 1; if (Math.abs(T - Math.round(T)) > 0.01 || n / ZM >= ke || W * H * (n / ZM) * (n / ZM) > 2.4e6) break; RES = n / ZM; fino = true; }
  // PC con pantalla grande (1080 o más puntos de alto): el lienzo va a la resolución exacta de la pantalla y el mundo se
  // dibuja a 1, 2 o 3 puntos de pantalla por punto (Lejos, Cerca, Muy cerca). Lejos es como se ve en el Artifact: nítido y
  // con más mundo. Antes era 2 como mínimo: a 1920 × 1080 el mundo salía duplicado y con Windows al 125 %, borroso. La
  // barra y los menús van a una escala que se lea (1,5 a 1080: unos 720 de alto lógico). Rick, 18 nov 2026.
  if (!tactilL && ww >= wh && dh >= 900 && !(window as unknown as { __sinNativo?: boolean }).__sinNativo) {
    const s = Math.max(1, Math.min(2.2, dh / 720)), T0 = pasoPc(dh), T = vistaJefeOn && vistaJefeGrande ? (vistaMonT ? Math.min(vistaMonT, T0) : Math.max(1, T0 - 1)) : T0;
    // (con el HUD forjado el ancho no se corta en 1600: en 2560 × 1080 quedaba una franja negra a la derecha)
    W = hudForja() ? Math.round(dw / s) : Math.min(1600, Math.round(dw / s)); H = Math.round(dh / s);
    RES = dh / H; ZM = T / RES;
    MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM);
    if (soloCuenta) return;
    lienzo.width = dw; lienzo.height = dh;
    lienzo.style.width = `${ww}px`; lienzo.style.height = `${wh}px`; lienzo.style.imageRendering = 'pixelated';
    ESCALA = ww / W;
    ctx.imageSmoothingEnabled = false; ctx.setTransform(RES, 0, 0, RES, 0, 0);
    return;
  }
  MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM);
  if (soloCuenta) return;
  lienzo.width = Math.round(W * RES); lienzo.height = Math.round(H * RES);
  lienzo.style.width = `${entero ? (W * ke) / dpr : Math.floor(W * ESCALA)}px`;
  lienzo.style.height = `${entero ? (H * ke) / dpr : Math.floor(H * ESCALA)}px`;
  lienzo.style.imageRendering = (entero && !fino) || Math.abs(ESCALA - Math.round(ESCALA)) < 0.01 ? 'pixelated' : 'auto';
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
}
/** Al empezar cada cuadro: el lienzo dibuja en puntos lógicos aunque tenga más resolución. */
export function baseLienzo() { ctx.setTransform(RES, 0, 0, RES, 0, 0); ctx.imageSmoothingEnabled = false; }
/** Dibuja el mundo acercado: adentro, W y H son el tamaño del mundo visible y todo lo que se pinta sale ×ZM. */
export function enMundo(f: () => void) {
  const ex = extraVista();
  if (ZM === 1 && ex === 1) { f(); return; }
  const w0 = W, h0 = H;
  W = MW; H = MH;
  ctx.save();
  // (tanda 4: la vista del jefe que se abre o se cierra, alrededor del centro de la cámara)
  if (ex !== 1) { const fx = w0 / 2, fy = (h0 - ALTO_HUD) / 2; ctx.translate(fx, fy); ctx.scale(ex, ex); ctx.translate(-fx, -fy); }
  ctx.scale(ZM, ZM);
  try { f(); } finally { ctx.restore(); W = w0; H = h0; }
}

/**
 * Dibuja el mundo a `T` puntos del aparato por punto del mundo (las cinemáticas: un acercamiento entero, nítido). Fuera
 * de `f` todo vuelve a la vista de siempre.
 */
export function enMundoA(T: number, f: () => void) {
  // (27 dic 2026: la vista del jefe se empieza a cerrar en el último cuadro de su caída y la película arranca ahí mismo. La toma tiene su propio acercamiento: con el de la vista a medio cerrar encima
  // salía encogida en un cuadro al medio, con negro alrededor)
  const zm0 = ZM, mw0 = MW, mh0 = MH, tr = trans;
  ZM = Math.max(1, Math.round(T)) / RES; MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM); trans = null;
  try { enMundo(f); } finally { ZM = zm0; MW = mw0; MH = mh0; trans = tr; }
}
/** Puntos del aparato por punto del mundo en la vista de siempre. */
export const puntosMundo = () => ZM * RES;

export interface Entrada {
  x: number; y: number;
  izq: boolean; der: boolean;
  /** Clics de este cuadro (se limpian al final del cuadro). */
  clicIzq: boolean; clicDer: boolean; soltoIzq: boolean; soltoDer: boolean;
  teclas: Set<string>;
  pulsadas: Set<string>;
  rueda: number;
  shift: boolean; ctrl: boolean; alt: boolean;
  tactil: boolean;
  /** Táctil: cuándo se apoyó y cuándo se levantó el dedo (tiempo del evento, no del cuadro: con un cuadro lento un toque
   * corto parecía sostenido). */
  toqueT?: number; sueltaT?: number;
  texto: string;
  /** Táctil: qué dedo es el puntero (x, y, izq). */
  dedo?: number;
  /** El pulgar que sostiene la palanca, aparte del puntero: así se camina con una mano y se pega con la otra. Lo pone y lo saca el HUD (hud_tactil.ts). `activa`: ya se movió y lleva al héroe. `nueva`: cayó mientras otro dedo era el puntero. */
  palanca?: { id: number; x: number; y: number; viva: boolean; activa: boolean; nueva?: boolean } | null;
  /** ¿Este punto es de la palanca? (el HUD lo dice en cada cuadro, y cuándo) */
  zonaPalanca?: (x: number, y: number) => boolean; zonaT?: number;
}
/** Los dedos que sostenían la palanca cuando se abrió un panel: siguen apoyados pero ya no son nadie. */
const sueltos = new Set<number>();
/** La palanca se va (se abrió un panel, cayó el héroe). */
export function soltarPalanca() { if (E.palanca?.viva) sueltos.add(E.palanca.id); E.palanca = null; }
/** ¿El héroe va llevado por la palanca? */
export const palancaMueve = () => !!E.palanca?.viva && E.palanca.activa;
export const E: Entrada = { x: 0, y: 0, izq: false, der: false, clicIzq: false, clicDer: false, soltoIzq: false, soltoDer: false, teclas: new Set(), pulsadas: new Set(), rueda: 0, shift: false, ctrl: false, alt: false, tactil: dedo(), texto: '' };
let alGesto: (() => void) | null = null;
export const alPrimerGesto = (f: () => void) => { alGesto = f; };
const gesto = () => { if (alGesto) { try { alGesto(); } catch { /* sin audio */ } } };

function pos(cx: number, cy: number) {
  const r = lienzo.getBoundingClientRect();
  E.x = ((cx - r.left) / r.width) * W;
  E.y = ((cy - r.top) / r.height) * H;
}
export function instalarEntrada() {
  // el menú del navegador no sale nunca: el clic derecho es del juego
  lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('mousemove', (e) => { pos(e.clientX, e.clientY); E.shift = e.shiftKey; });
  lienzo.addEventListener('mousedown', (e) => {
    gesto(); pos(e.clientX, e.clientY); E.tactil = false; E.shift = e.shiftKey; E.ctrl = e.ctrlKey;
    if (esIOS && !raton && matchMedia('(any-pointer: fine)').matches) { raton = true; ajustar(); } // (el trackpad del iPad: ahí sí, el panel de computador)
    if (e.button === 0) { E.izq = true; E.clicIzq = true; } else if (e.button === 2) { E.der = true; E.clicDer = true; }
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) { E.izq = false; E.soltoIzq = true; } else if (e.button === 2) { E.der = false; E.soltoDer = true; } });
  lienzo.addEventListener('wheel', (e) => { E.rueda += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', (e) => {
    gesto();
    if ((document.activeElement as HTMLElement)?.id === 'nombre' && e.key !== 'Enter' && e.key !== 'Escape') return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!E.teclas.has(k)) E.pulsadas.add(k);
    E.teclas.add(k); E.shift = e.shiftKey; E.ctrl = e.ctrlKey; E.alt = e.altKey;
    if (['Tab', 'Alt', ' ', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10'].includes(k) || (e.ctrlKey && k !== 'r')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; E.teclas.delete(k); E.shift = e.shiftKey; E.alt = e.altKey; E.ctrl = e.ctrlKey; });
  window.addEventListener('blur', () => { E.teclas.clear(); E.izq = E.der = false; if (E.palanca) E.palanca.viva = false; });
  // táctil: un dedo es el botón izquierdo, dos dedos el derecho
  // (29 dic 2026, Rick en el iPad: «no tengo control de movimiento con la mano izquierda») Y el pulgar de la palanca va aparte: mientras la sostiene, el otro dedo es un puntero entero (Golpe, un poder, una poción, un enemigo) y se camina y se
  // pega a la vez. Antes el segundo dedo era siempre el clic derecho, soltaba la palanca y había que volver a apoyar el pulgar. `__unDedoViejo` lo de antes
  const uno = () => !!(window as any).__unDedoViejo, punto = (t: Touch): [number, number] => { const r = lienzo.getBoundingClientRect(); return [((t.clientX - r.left) / r.width) * W, ((t.clientY - r.top) / r.height) * H]; };
  lienzo.addEventListener('touchstart', (e) => {
    gesto(); E.tactil = true; e.preventDefault(); if (raton) { raton = false; ajustar(); } const n = e.changedTouches[0], P = E.palanca;
    if (!uno()) {
      if (P?.viva && n.identifier !== P.id) { E.dedo = n.identifier; pos(n.clientX, n.clientY); E.izq = true; E.clicIzq = true; E.toqueT = e.timeStamp; return; }
      if (!P?.viva && E.izq && e.touches.length > 1 && E.zonaPalanca && performance.now() - (E.zonaT ?? 0) < 400) { const [x, y] = punto(n); if (E.zonaPalanca(x, y)) { E.palanca = { id: n.identifier, x, y, viva: true, activa: false, nueva: true }; return; } }
    }
    const vivos = [...e.touches].filter((q) => !sueltos.has(q.identifier)), t = vivos[0] ?? n; pos(t.clientX, t.clientY); E.dedo = t.identifier;
    if (vivos.length >= 2) { E.der = true; E.clicDer = true; E.izq = false; } else { E.izq = true; E.clicIzq = true; E.toqueT = e.timeStamp; }
  }, { passive: false });
  lienzo.addEventListener('touchmove', (e) => {
    e.preventDefault(); const P = E.palanca; if (uno()) { const t = e.touches[0]; pos(t.clientX, t.clientY); return; }
    for (const q of e.touches) { if (P && q.identifier === P.id) [P.x, P.y] = punto(q); if (q.identifier === E.dedo) pos(q.clientX, q.clientY); }
  }, { passive: false });
  // en iOS el audio se desbloquea de verdad al levantar el dedo: el gesto también va aquí. (`touchcancel`: el sistema se llevó el dedo con un gesto suyo, y sin esto el héroe seguía caminando solo)
  const levanta = (e: TouchEvent) => {
    gesto(); e.preventDefault(); const quedan = new Set([...e.touches].map((q) => q.identifier)), P = E.palanca; for (const id of [...sueltos]) if (!quedan.has(id)) sueltos.delete(id);
    if (!uno()) { if (P && !quedan.has(P.id)) P.viva = false; if (E.izq && E.dedo !== undefined && !quedan.has(E.dedo)) { E.soltoIzq = true; E.sueltaT = e.timeStamp; E.izq = false; } }
    if (!e.touches.length) { if (E.izq) { E.soltoIzq = true; E.sueltaT = e.timeStamp; } if (E.der) E.soltoDer = true; E.izq = E.der = false; }
  };
  lienzo.addEventListener('touchend', levanta, { passive: false }); lienzo.addEventListener('touchcancel', levanta, { passive: false });
  window.addEventListener('resize', () => ajustar());
}
export function finCuadro() { E.clicIzq = E.clicDer = E.soltoIzq = E.soltoDer = false; E.pulsadas.clear(); E.rueda = 0; }
export const pulso = (k: string) => E.pulsadas.has(k);
