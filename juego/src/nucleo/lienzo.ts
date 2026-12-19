// El lienzo del juego: resolución lógica (altura ~540-720 px, como los juegos de 800x600 pero más ancha) y entrada.
export const lienzo = document.getElementById('juego') as HTMLCanvasElement;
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
  const tactil = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  if (tactil && Math.min(window.innerWidth, window.innerHeight) < 600) vista = 2;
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
export function vistaJefe(on: boolean, grande = false) {
  const w = window as unknown as { __camJefeVieja?: boolean; __camJefeGrandeVieja?: boolean };
  const tac = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const gr = grande && !w.__camJefeGrandeVieja && tac && Math.min(window.innerWidth, window.innerHeight) < 500;
  const quiere = on && tac && (vista === 2 || (gr && vista === 1)) && !w.__camJefeVieja;
  if (quiere === vistaJefeOn && (!quiere || gr === vistaJefeGrande)) return;
  vistaJefeOn = quiere; vistaJefeGrande = quiere && gr; ajustar();
}
export const vistaJefeActiva = () => vistaJefeOn;
let vistaMirada = false;
export function ajustar() {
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
  const entero = ww >= wh && dh / ke >= 480 / zoom && dh / ke <= 780 / zoom && dw / ke >= (zoom > 1 ? 680 : 760) && (ke / dpr >= k * 0.95 || !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) && !(window as unknown as { __sinEntero?: boolean }).__sinEntero;
  if (entero) { W = Math.min(1600, Math.floor(dw / ke)); H = Math.floor(dh / ke); ESCALA = ke / dpr; }
  // el acercamiento: cada punto del mundo ocupa un número entero de puntos del lienzo (2, o los del aparato si la escala
  // ya es entera), y el lienzo gana resolución para que el mundo acercado salga nítido y no a pixeles desparejos
  ZM = 1; RES = 1;
  const zq = ZOOMS[vistaJefeOn ? (vistaJefeGrande ? 0 : vista === 2 ? 1 : vista) : vista] ?? 1, tactilL = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  if (entero && !tactilL) {
    // en el computador el lienzo va siempre a la resolución de la pantalla (hasta un tope), en las tres vistas: el HUD
    // y los menús salen igual de nítidos lejos, cerca o muy cerca. Cada punto del mundo ocupa n puntos enteros.
    let m = 1; while (m < ke && (ke % m !== 0 || W * H * (ke / m) * (ke / m) > 3.8e6)) m++;
    RES = ke / m;
    if (zq > 1) { const n1 = Math.max(RES + 1, Math.round(RES * 1.3)), n = vista === 2 ? Math.max(n1 + 1, Math.round(RES * 1.6)) : n1; ZM = Math.min(2 * RES, n) / RES; }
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
  // PC con pantalla grande (1080 o más puntos de alto): el lienzo va a la resolución exacta de la pantalla y el mundo se
  // dibuja a 1, 2 o 3 puntos de pantalla por punto (Lejos, Cerca, Muy cerca). Lejos es como se ve en el Artifact: nítido y
  // con más mundo. Antes era 2 como mínimo: a 1920 × 1080 el mundo salía duplicado y con Windows al 125 %, borroso. La
  // barra y los menús van a una escala que se lea (1,5 a 1080: unos 720 de alto lógico). Rick, 18 nov 2026.
  if (!tactilL && ww >= wh && dh >= 900 && !(window as unknown as { __sinNativo?: boolean }).__sinNativo) {
    const s = Math.max(1, Math.min(2.2, dh / 720)), T = pcCerca && vista === 1 ? Math.max(2, Math.round(dh / 360)) : [1, 2, 3][vista] ?? 1;
    // (con el HUD forjado el ancho no se corta en 1600: en 2560 × 1080 quedaba una franja negra a la derecha)
    W = hudForja() ? Math.round(dw / s) : Math.min(1600, Math.round(dw / s)); H = Math.round(dh / s);
    RES = dh / H; ZM = T / RES;
    MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM);
    lienzo.width = dw; lienzo.height = dh;
    lienzo.style.width = `${ww}px`; lienzo.style.height = `${wh}px`; lienzo.style.imageRendering = 'pixelated';
    ESCALA = ww / W;
    ctx.imageSmoothingEnabled = false; ctx.setTransform(RES, 0, 0, RES, 0, 0);
    return;
  }
  MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM);
  lienzo.width = Math.round(W * RES); lienzo.height = Math.round(H * RES);
  lienzo.style.width = `${entero ? (W * ke) / dpr : Math.floor(W * ESCALA)}px`;
  lienzo.style.height = `${entero ? (H * ke) / dpr : Math.floor(H * ESCALA)}px`;
  lienzo.style.imageRendering = entero || Math.abs(ESCALA - Math.round(ESCALA)) < 0.01 ? 'pixelated' : 'auto';
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
}
/** Al empezar cada cuadro: el lienzo dibuja en puntos lógicos aunque tenga más resolución. */
export function baseLienzo() { ctx.setTransform(RES, 0, 0, RES, 0, 0); ctx.imageSmoothingEnabled = false; }
/** Dibuja el mundo acercado: adentro, W y H son el tamaño del mundo visible y todo lo que se pinta sale ×ZM. */
export function enMundo(f: () => void) {
  if (ZM === 1) { f(); return; }
  const w0 = W, h0 = H;
  W = MW; H = MH;
  ctx.save(); ctx.scale(ZM, ZM);
  try { f(); } finally { ctx.restore(); W = w0; H = h0; }
}

/**
 * Dibuja el mundo a `T` puntos del aparato por punto del mundo (las cinemáticas: un acercamiento entero, nítido). Fuera
 * de `f` todo vuelve a la vista de siempre.
 */
export function enMundoA(T: number, f: () => void) {
  const zm0 = ZM, mw0 = MW, mh0 = MH;
  ZM = Math.max(1, Math.round(T)) / RES; MW = Math.ceil(W / ZM); MH = Math.ceil(H / ZM);
  try { enMundo(f); } finally { ZM = zm0; MW = mw0; MH = mh0; }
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
}
export const E: Entrada = { x: 0, y: 0, izq: false, der: false, clicIzq: false, clicDer: false, soltoIzq: false, soltoDer: false, teclas: new Set(), pulsadas: new Set(), rueda: 0, shift: false, ctrl: false, alt: false, tactil: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, texto: '' };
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
  window.addEventListener('blur', () => { E.teclas.clear(); E.izq = E.der = false; });
  // táctil: un dedo es el botón izquierdo, dos dedos el derecho
  lienzo.addEventListener('touchstart', (e) => {
    gesto(); E.tactil = true; const t = e.touches[0]; pos(t.clientX, t.clientY);
    if (e.touches.length >= 2) { E.der = true; E.clicDer = true; E.izq = false; } else { E.izq = true; E.clicIzq = true; E.toqueT = e.timeStamp; }
    e.preventDefault();
  }, { passive: false });
  lienzo.addEventListener('touchmove', (e) => { const t = e.touches[0]; pos(t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
  // en iOS el audio se desbloquea de verdad al levantar el dedo: el gesto también va aquí
  lienzo.addEventListener('touchend', (e) => { gesto(); if (!e.touches.length) { if (E.izq) { E.soltoIzq = true; E.sueltaT = e.timeStamp; } if (E.der) E.soltoDer = true; E.izq = E.der = false; } e.preventDefault(); }, { passive: false });
  window.addEventListener('resize', ajustar);
}
export function finCuadro() { E.clicIzq = E.clicDer = E.soltoIzq = E.soltoDer = false; E.pulsadas.clear(); E.rueda = 0; }
export const pulso = (k: string) => E.pulsadas.has(k);
