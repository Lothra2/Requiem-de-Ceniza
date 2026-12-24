// La barra de vida chica sobre cada enemigo herido o en pelea (Rick, 21 nov 2026: "ponle barra de salud a los enemigos
// para ver más fácil cómo están de energía"). Pixel art a puntos enteros del aparato: canto oscuro, el relleno de sangre
// con su luz arriba y su sombra abajo, el tramo recién quitado en pálido que baja después (como el dintel del jefe) y la
// placa del color de lo que es: común sin placa, campeón azul, único oro, jefe de zona oro con su gema de brasa. Los
// invocados del héroe y Thor la llevan verde, solo heridos. Los jefes de acto no: ya tienen su dintel arriba.
//
// Se anota al pintar cada cuerpo (escena.ts, `anotarBarra`) y se dibuja encima del mundo después de la luz, antes de los
// números de daño y de las frases (que la tapan: nunca al revés). Respeta la niebla: solo lo que está en una baldosa ya
// explorada y dentro de la pantalla. Nada se guarda: el estado de cada barra vive en un WeakMap del monstruo.
// `__sinBarras` la apaga; `__barrasCosto` junta lo que cuesta dibujarlas ({ n, ms, cuadros }).
//
// Pulido (21 nov 2026, "acomodá lo flojo"): en Lejos medían 20 a 30 puntos de ancho y 5 o 6 de alto. Ahora tienen un mínimo
// en puntos de pantalla de verdad (CSS: `MIN_W` de ancho y `MIN_H` de alto del canal, se pasa a puntos del aparato con lo que
// mide el lienzo en la página), así se leen igual en 720, en 1080 y en el teléfono. Y dos enemigos pegados ya no las enciman:
// se apilan hacia arriba en orden (la del de adelante queda en su sitio, la del de atrás sube lo justo), con su corrimiento
// suavizado por barra (sin saltos entre cuadros) y un margen más ancho para soltar la pila que para armarla (no tiembla en el
// borde). `__barrasEncimadas` vuelve a lo de antes (sin apilar), `__barrasChicas` al tamaño de antes.
import { gemasInmune } from './reglas_mundo';
import { mascaraDe, arribaCuerpo } from './electro';
import { imgDe, type Cuadro } from '../motor/assets';
import { ctx, W, H } from '../nucleo/lienzo';
import type { Juego, Monstruo } from '../juego/mundo';
import { hudPintado } from '../ui/hud_piezas';

/** 0 siempre, 1 en pelea (por omisión), 2 nunca. Lo fija Opciones (`opciones.barrasVida`, campo opcional). */
export const barrasVida = { modo: 1 as 0 | 1 | 2 };
(window as any).__barrasVida = barrasVida;

interface Estado { k: number; tras: number; trasT: number; golpeT: number; a: number; t: number; off: number; offT: number; /** el pedazo que se desprendió: de dónde a dónde (0 a 1) y a qué hora */ caen?: [number, number, number][] }
const estados = new WeakMap<Monstruo, Estado>();
const medida = { t: -1e9, k: 1 };
const pendientes: { m: Monstruo; x: number; y: number }[] = [];

/**
 * Cuánto sube la cabeza sobre los pies en el cuadro del reposo (puntos del cuadro). Lo de siempre es el alto del cuadro (`ay`).
 * En el modo B los cuerpos del 3D llevan el arma de asta parada en el reposo (el guardia, los lanceros, los de báculo): el
 * cuadro llega a la punta y la barra quedaba 25 a 30 puntos sobre la cabeza. Ahí la cabeza es la primera fila de la silueta
 * con un ancho de cuerpo (un tercio del más ancho; el asta o la vara son de 2 o 3 puntos). `__barraAlturaVieja` lo de antes.
 */
const cabezas = new WeakMap<object, number>();
export function altoCabeza(fq: Cuadro | undefined, q: { ay: number }): number {
  const b = fq ?? q;
  if ((globalThis as any).__modoAnim !== 'b' || (window as any).__barraAlturaVieja || !fq || !imgDe(fq)) return b.ay;
  const ya = cabezas.get(fq); if (ya !== undefined) return ya;
  const M = mascaraDe(fq); if (!M) return b.ay;
  const r = fq.ay - arribaCuerpo(M); cabezas.set(fq, r); return r;
}

/** Lo llama escena.ts al pintar un monstruo o un invocado vivo: dónde queda su cabeza en el mundo visible. */
export function anotarBarra(m: Monstruo, x: number, y: number) {
  if (barrasVida.modo === 2 || (window as any).__sinBarras) return;
  if (pendientes.length < 200) pendientes.push({ m, x, y });
}

// la placa por clase de enemigo: [borde, luz del borde]; null = sin placa (solo el canto)
type Tipo = 'comun' | 'campeon' | 'unico' | 'zona' | 'aliado';
const PLACA: Record<Tipo, [string, string] | null> = {
  comun: null,
  campeon: ['#3f5fd0', '#8ea8ff'],
  unico: ['#a8822c', '#f0d488'],
  zona: ['#b08a34', '#ffe39a'],
  aliado: null,
};
// relleno: [cuerpo, luz de arriba, sombra de abajo, la punta encendida]
const SANGRE = ['#a81616', '#e8483a', '#5c0a0a', '#ffc0a8'];
const VERDE = ['#2e9a44', '#86e092', '#145a24', '#d8ffd0'];
const ANCHO: Record<Tipo, number> = { comun: 20, campeon: 24, unico: 28, zona: 32, aliado: 18 };
/** El mínimo en puntos CSS de la pantalla: ancho del canal y alto del canal (sin el canto ni la placa). */
const MIN_W: Record<Tipo, number> = { comun: 34, campeon: 40, unico: 46, zona: 54, aliado: 28 };
const MIN_H: Record<Tipo, number> = { comun: 4, campeon: 5, unico: 5, zona: 5, aliado: 3 };

function tipoDe(m: Monstruo): Tipo {
  if (m.dueno) return 'aliado';
  if (m.jefeZona) return 'zona';
  if (m.calidad >= 2) return 'unico';
  if (m.calidad === 1) return 'campeon';
  return 'comun';
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ---- la barra forjada (24 dic 2026, Rick: "hit points o cómo se llame, también puedes mejorarlo"). Antes era un renglón de bloques de pixel al lado de un HUD pintado. Ahora es un
// canal de hierro con su bisel, la sangre adentro con su cuerpo de líquido, y se entiende sin leer: el golpe la enciende, el pedazo que se llevó se desprende y cae, lo que lo está
// comiendo le cambia el color (verde el veneno, azul el frío, brasas si arde). El campeón la lleva de acero azul, el único de oro con púas y el jefe de zona con su gema de brasa.
// Se arma una vez por medida (el marco y el líquido) y por cuadro son unos pocos drawImage. `__barrasPixel` vuelve a la de bloques.
/** [ancho, alto, marco] en puntos CSS. */
const MED: Record<Tipo, [number, number, number]> = { comun: [36, 4, 1], campeon: [46, 5, 1.7], unico: [54, 5.4, 1.9], zona: [66, 6.4, 2.2], aliado: [30, 3, 0.9] };
const HIERRO: Record<Tipo, [string, string, string]> = { comun: ['#6d655c', '#2b2622', '#0a0706'], aliado: ['#5d6a5c', '#232a22', '#070a06'], campeon: ['#8fb0f0', '#2c4a9c', '#0a1230'], unico: ['#ffe39a', '#9a7022', '#2c1a06'], zona: ['#ffe9ae', '#a87a26', '#301a06'] };
type Liq = 'sangre' | 'verde' | 'veneno' | 'frio' | 'fuego';
const LIQ: Record<Liq, [string, string, string, string]> = { sangre: ['#ff7a5c', '#c81e16', '#7a0c0a', '#3c0505'], verde: ['#b8f0a8', '#3fae48', '#1c6426', '#0a2c0e'], veneno: ['#dcf08c', '#7cb428', '#3c6a10', '#1a3206'], frio: ['#e0f4ff', '#58a8e0', '#22588c', '#0c2440'], fuego: ['#ffd27a', '#e8641c', '#9a2408', '#460a04'] };
const marcos = new Map<string, HTMLCanvasElement>(), liquidos = new Map<string, HTMLCanvasElement>();
function marcoBarra(tipo: Tipo, w: number, h: number, fr: number, u: number): HTMLCanvasElement {
  const k = `${tipo}|${w}|${h}|${fr}`; let c = marcos.get(k); if (c) return c; const M = Math.ceil(7 * u), [cl, me, os] = HIERRO[tipo], W2 = w + fr * 2, H2 = h + fr * 2, pu = tipo === 'zona' ? 5.5 * u : tipo === 'unico' ? 4.5 * u : tipo === 'campeon' ? 3 * u : 1.2 * u;
  c = document.createElement('canvas'); c.width = W2 + M * 2; c.height = H2 + M * 2; const g = c.getContext('2d')!; g.translate(M, M);
  // la forma: un canal con las puntas en punta de lanza
  const forma = (e: number, p: number) => { g.beginPath(); g.moveTo(-e, -e); g.lineTo(W2 + e, -e); g.lineTo(W2 + e + p, H2 / 2); g.lineTo(W2 + e, H2 + e); g.lineTo(-e, H2 + e); g.lineTo(-e - p, H2 / 2); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 2.4 * u; g.shadowOffsetY = 1.1 * u; g.fillStyle = os; forma(0.9 * u, pu); g.fill(); g.restore();
  { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, cl); gr.addColorStop(0.34, me); gr.addColorStop(0.7, os); gr.addColorStop(1, me); g.fillStyle = gr; forma(0, pu * 0.8); g.fill(); }
  if (tipo !== 'comun' && tipo !== 'aliado') { // (las púas de arriba y los remaches de las puntas)
    g.fillStyle = me; for (const x of tipo === 'campeon' ? [W2 / 2] : [W2 * 0.2, W2 * 0.8]) { g.beginPath(); g.moveTo(x - 2 * u, 0); g.lineTo(x, -2.6 * u); g.lineTo(x + 2 * u, 0); g.closePath(); g.fill(); }
    for (const x of [-pu * 0.28, W2 + pu * 0.28]) { g.fillStyle = os; g.beginPath(); g.arc(x, H2 / 2, 1.25 * u, 0, 7); g.fill(); g.fillStyle = cl; g.beginPath(); g.arc(x - 0.25 * u, H2 / 2 - 0.3 * u, 0.7 * u, 0, 7); g.fill(); } }
  // el canal hundido
  { const gr = g.createLinearGradient(0, fr, 0, fr + h); gr.addColorStop(0, '#050202'); gr.addColorStop(0.45, '#170907'); gr.addColorStop(1, '#2a120d'); g.fillStyle = gr; g.fillRect(fr, fr, w, h); g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(fr, fr, w, Math.max(1, Math.round(u * 0.6))); }
  if (tipo === 'zona' || tipo === 'unico') { // (la gema de la clave: brasa el jefe de zona, un ojo de oro viejo el único)
    const gx = W2 / 2, gy = -1.4 * u, R = (tipo === 'zona' ? 3.6 : 2.6) * u; g.fillStyle = os; g.beginPath(); g.moveTo(gx - R * 1.35, gy); g.lineTo(gx, gy - R * 1.25); g.lineTo(gx + R * 1.35, gy); g.lineTo(gx, gy + R * 1.25); g.closePath(); g.fill(); g.fillStyle = cl; g.beginPath(); g.moveTo(gx - R, gy); g.lineTo(gx, gy - R * 0.95); g.lineTo(gx + R, gy); g.lineTo(gx, gy + R * 0.95); g.closePath(); g.fill(); const gr = g.createRadialGradient(gx - R * 0.2, gy - R * 0.25, 0, gx, gy, R * 0.75); if (tipo === 'zona') { gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(0.4, '#ff6a24'); gr.addColorStop(1, '#5c0e04'); } else { gr.addColorStop(0, '#fff0c0'); gr.addColorStop(0.5, '#b8862c'); gr.addColorStop(1, '#3c2408'); } g.fillStyle = gr; g.beginPath(); g.moveTo(gx - R * 0.68, gy); g.lineTo(gx, gy - R * 0.64); g.lineTo(gx + R * 0.68, gy); g.lineTo(gx, gy + R * 0.64); g.closePath(); g.fill(); }
  if (marcos.size > 60) marcos.delete(marcos.keys().next().value!); marcos.set(k, c); return c;
}
/** El líquido: su luz de arriba, su cuerpo y su fondo (una tira de ancho 1 por alto y color). */
function liquido(t: Liq, h: number): HTMLCanvasElement { const k = t + h; let c = liquidos.get(k); if (c) return c; c = document.createElement('canvas'); c.width = 1; c.height = h; const g = c.getContext('2d')!, q = LIQ[t], gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, q[1]); gr.addColorStop(0.18, q[0]); gr.addColorStop(0.42, q[1]); gr.addColorStop(0.78, q[2]); gr.addColorStop(1, q[3]); g.fillStyle = gr; g.fillRect(0, 0, 1, h); liquidos.set(k, c); return c; }
function barraForjada(j: Juego, m: Monstruo, st: Estado, tipo: Tipo, k: number, X0: number, Y0: number, w: number, h: number, fr: number, u: number) {
  const g = ctx, t = j.t, dg = t - st.golpeT, M = Math.ceil(7 * u), sac = dg < 0.16 && tipo !== 'aliado' ? Math.round(Math.sin(dg * 90 + m.id) * (1 - dg / 0.16) * 1.6 * u) : 0, x0 = X0 + fr + sac, y0 = Y0 + fr; g.globalAlpha = st.a; g.drawImage(marcoBarra(tipo, w, h, fr, u), X0 - M + sac, Y0 - M);
  const q: Liq = tipo === 'aliado' ? 'verde' : m.veneno > 0 ? 'veneno' : m.congelado > 0 || m.frio > 0 ? 'frio' : (m as any).quema > 0 ? 'fuego' : 'sangre', nk = Math.max(k > 0 ? Math.max(1, Math.round(u)) : 0, Math.round(w * k)), nt = Math.round(w * st.tras);
  // lo recién quitado: se queda pálido un momento y se vacía hacia la sangre que queda
  if (nt > nk) { g.fillStyle = '#f4d8b0'; g.fillRect(x0 + nk, y0, nt - nk, h); g.fillStyle = 'rgba(120,30,16,.5)'; g.fillRect(x0 + nk, y0 + Math.ceil(h * 0.6), nt - nk, h - Math.ceil(h * 0.6)); }
  if (nk > 0) { const L = liquido(q, h), bajo = k < 0.25 && tipo !== 'aliado' ? 0.5 + 0.5 * Math.sin(t * 9 + m.id) : 0; g.drawImage(L, 0, 0, 1, h, x0, y0, nk, h);
    g.globalCompositeOperation = 'lighter';
    if (tipo !== 'comun' && tipo !== 'aliado') { const br = ((t * 0.28 + m.id * 0.37) % 1.6) * w, a = Math.max(0, br - 7 * u), b = Math.min(nk, br); if (b > a) { g.fillStyle = 'rgba(255,190,150,.28)'; g.fillRect(x0 + a, y0, b - a, h); } } // (el brillo que corre por el líquido de los fuertes)
    if (bajo) { g.fillStyle = `rgba(255,70,40,${0.38 * bajo})`; g.fillRect(x0, y0, nk, h); }
    if (dg < 0.11) { g.fillStyle = `rgba(255,236,214,${0.85 * (1 - dg / 0.11)})`; g.fillRect(x0, y0, nk, h); }
    g.fillStyle = LIQ[q][0]; g.globalAlpha = st.a * 0.85; const pu = Math.max(1, Math.round(u * 0.9)); g.fillRect(x0 + nk - pu, y0, pu, h); g.globalAlpha = st.a;
    if (q === 'fuego') for (let i = 0; i < 4; i++) { const v = (t * 1.5 + i * 0.27 + m.id * 0.13) % 1, X = x0 + ((i * 0.31 + m.id * 0.17 + Math.floor(t * 1.5 + i * 0.27) * 0.41) % 1) * nk, s2 = Math.max(1, Math.round(u * (1.5 - v))); g.fillStyle = v < 0.5 ? '#ffd070' : '#ff7a24'; g.globalAlpha = st.a * (1 - v); g.fillRect(Math.round(X), Math.round(y0 - v * 6 * u), s2, s2); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = st.a; }
  if (tipo !== 'comun' && tipo !== 'aliado') { g.fillStyle = 'rgba(0,0,0,.5)'; const uu = Math.max(1, Math.round(u * 0.6)); for (const v of [0.25, 0.5, 0.75]) g.fillRect(x0 + Math.round(w * v), y0, uu, h); }
  // el pedazo que se desprendió: se ladea, cae y se apaga
  if (st.caen?.length) { st.caen = st.caen.filter((c) => t - c[2] < 0.5); for (const [a, b, t0] of st.caen) { const v = t - t0; if (v < 0) continue; const A = x0 + w * a, L = Math.max(1, w * (b - a)); g.save(); g.globalAlpha = st.a * Math.max(0, 1 - v / 0.5); g.translate(A + L / 2 + 10 * u * v, y0 + h / 2 + (90 * v * v - 9 * v) * u); g.rotate(v * 0.9); g.fillStyle = v < 0.08 ? '#fff4e0' : '#e8553c'; g.fillRect(-L / 2, -h / 2, L, h); g.fillStyle = 'rgba(60,4,2,.55)'; g.fillRect(-L / 2, h * 0.12, L, h * 0.38); g.restore(); } }
  { const uu = Math.max(1, Math.round(u)), r = (xu: number, yu: number, a: number, b: number, c: string) => { g.fillStyle = c; g.fillRect(X0 + sac + xu * uu, Y0 + yu * uu, a * uu, b * uu); }; gemasInmune(m, r, Math.ceil((w + fr * 2) / uu) + 3, Math.ceil((h + fr * 2) / uu)); }
}

/** Dibuja las barras anotadas en este cuadro (dentro del pase del mundo). */
export function dibujarBarras(j: Juego) {
  if (!pendientes.length) { (window as any).__barrasVistas = []; return; }
  const t0 = performance.now();
  const modo = barrasVida.modo, z = j.zona, h = j.heroe, enPelea = j.t - h.tCombate < 5;
  const T = ctx.getTransform(), P = Math.max(1, Math.round(T.a));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  let n = 0; const vistas: { id: number; tipo: string; x: number; y: number; w: number; a: number }[] = [];
  // los puntos del aparato por punto CSS (el lienzo puede ir a otra resolución que la página: el teléfono va a 3)
  // (se mide una vez por segundo: leer la caja del lienzo en cada cuadro fuerza el diseño de la página)
  const ahora = performance.now();
  if (ahora - medida.t > 1000) { const rc = ctx.canvas.getBoundingClientRect(); medida.k = rc.width > 0 ? ctx.canvas.width / rc.width : 1; medida.t = ahora; }
  const devCss = medida.k;
  const chicas = !!(window as any).__barrasChicas, encimadas = !!(window as any).__barrasEncimadas, fina = hudPintado() && !(window as any).__barrasPixel && !chicas;
  interface Barra { m: Monstruo; st: Estado; tipo: Tipo; k: number; wu: number; hu: number; bord: number; totW: number; totH: number; X0: number; Y0: number; ay: number }
  const bs: Barra[] = [];
  for (const { m, x, y } of pendientes) {
    if (m.muerto || m === j.jefe || m.def.jefe || m.vidaMax <= 0) continue;
    const k = clamp(m.vida / m.vidaMax, 0, 1);
    let st = estados.get(m);
    if (!st) { st = { k, tras: k, trasT: -9, golpeT: -99, a: 0, t: j.t, off: 0, offT: 0 }; estados.set(m, st); }
    const dt = clamp(j.t - st.t, 0, 0.1); st.t = j.t;
    if (k < st.k - 0.0005) { st.golpeT = j.t; st.trasT = j.t; if (st.k - k > 0.05) { (st.caen ??= []).push([k, st.k, j.t]); if (st.caen.length > 4) st.caen.shift(); } }
    if (k > st.tras) st.tras = k;
    st.k = k; if (j.t - st.trasT > 0.4) st.tras = Math.max(k, st.tras - dt * 0.9);
    // ¿se ve? lo que está en lo no explorado no lleva barra, aunque el cuerpo se pinte debajo de la niebla
    const bx = Math.floor(m.x / 5), by = Math.floor(m.y / 5);
    const visto = bx >= 0 && by >= 0 && bx < z.tw && by < z.th && !!z.explorado[by * z.tw + bx];
    const tipo = tipoDe(m), herido = k < 0.999;
    let quiere = 0;
    if (!visto || m.estado === 'surgir' || (m as any).surgiendo > 0) quiere = 0;
    else if (tipo === 'aliado') quiere = herido ? 1 : 0;
    else if (modo === 0) quiere = 1;
    else quiere = j.t - st.golpeT < 4 || (herido && m.estado === 'perseguir' && enPelea) ? 1 : 0;
    st.a = quiere > st.a ? Math.min(1, st.a + dt / 0.12) : Math.max(0, st.a - dt / 0.5);
    if (st.a <= 0.01) { st.off = 0; continue; }
    // a puntos del aparato, con el mínimo legible en pantalla
    const esc = m.escala ?? 1;
    let wu = clamp(Math.round((ANCHO[tipo] * Math.sqrt(esc)) / 2) * 2, 16, 44), hu = tipo === 'comun' || tipo === 'aliado' ? 3 : 4;
    if (!chicas) {
      wu = Math.max(wu, Math.ceil((MIN_W[tipo] * Math.sqrt(Math.min(1.6, esc)) * devCss) / P / 2) * 2);
      hu = Math.max(hu, Math.ceil((MIN_H[tipo] * devCss) / P));
    }
    const placa = PLACA[tipo], bord = placa ? 1 : 0, dx = T.a * x + T.c * y + T.e, dy = T.b * x + T.d * y + T.f;
    // (24 dic) la barra forjada: a puntos del aparato, con lo que mide en la pantalla; la pila de abajo la lleva en unidades de P
    if (fina) { const q = MED[tipo], an = Math.max(q[0] * Math.sqrt(Math.min(1.7, esc)) * devCss, ANCHO[tipo] * 0.92 * Math.sqrt(esc) * T.a), w = Math.round(an / 2) * 2, h2 = Math.max(3, Math.round(q[1] * devCss)), fr = Math.max(1, Math.round(q[2] * devCss)); const X0 = Math.round(dx - w / 2) - fr, totW = (w + fr * 2) / P, totH = (h2 + fr * 2) / P, Y0 = Math.round(dy - h2 - fr * 2 - 3 * devCss); if (X0 + w < 0 || Y0 + 40 < -400 * P || X0 > ctx.canvas.width || Y0 > ctx.canvas.height) continue; bs.push({ m, st, tipo, k, wu: w, hu: h2, bord: fr, totW, totH, X0, Y0, ay: dy }); continue; }
    const totW = wu + 2 + bord * 2, totH = hu + 2 + bord * 2;
    const X0 = Math.round(dx - (totW * P) / 2), Y0 = Math.round(dy) - totH * P - 3 * P;
    if (X0 + totW * P < 0 || Y0 + totH * P < -400 * P || X0 > W * 4 * P + 4000 || Y0 > H * 4 * P + 4000) continue;
    bs.push({ m, st, tipo, k, wu, hu, bord, totW, totH, X0, Y0, ay: dy });
  }
  // ---- la pila: de adelante (más abajo en pantalla) hacia atrás; la de atrás sube lo justo para no tapar a la de adelante
  bs.sort((a, b) => b.ay - a.ay || a.m.id - b.m.id);
  const puestas: { x0: number; x1: number; y0: number; y1: number }[] = [];
  for (const b of bs) {
    const st = b.st, dt = clamp(j.t - ((st as any).tOff ?? j.t), 0, 0.1); (st as any).tOff = j.t;
    let Y = b.Y0;
    if (!encimadas) {
      const w = b.totW * P, h = b.totH * P, gap = P, suelta = st.offT > 0 ? 3 * P : 0; // (para soltarse pide más aire que para apilarse)
      for (let it = 0; it < 16; it++) {
        let choca = false;
        for (const q of puestas) {
          if (b.X0 + w + gap + suelta <= q.x0 || b.X0 >= q.x1 + gap + suelta) continue;
          if (Y + h + gap + suelta <= q.y0 || Y >= q.y1 + gap + suelta) continue;
          Y = Math.min(Y, q.y0 - h - gap); choca = true;
        }
        if (!choca) break;
      }
      st.offT = b.Y0 - Y;
      // suave: sube y baja en unas décimas, nunca de un salto (la primera vez que aparece va directo a su sitio)
      st.off = st.a < 0.2 && st.off === 0 ? st.offT : st.off + (st.offT - st.off) * Math.min(1, dt * 14);
      if (Math.abs(st.off - st.offT) < 0.5) st.off = st.offT;
      puestas.push({ x0: b.X0, x1: b.X0 + w, y0: Y, y1: Y + h });
    } else { st.off = 0; st.offT = 0; }
    (b as any).Y = b.Y0 - Math.round(st.off / P) * P;
  }
  // ---- dibujar: las de atrás primero (las de adelante quedan encima mientras se acomodan)
  for (let bi = bs.length - 1; bi >= 0; bi--) {
    const b = bs[bi], { m, st, tipo, k, wu, hu, bord, totW, totH, X0 } = b, Y0 = (b as any).Y as number, placa = PLACA[tipo];
    if (fina) { barraForjada(j, m, st, tipo, k, X0, Y0, wu, hu, bord, devCss); n++; vistas.push({ id: m.id, tipo, x: X0, y: Y0, w: wu + bord * 2, a: st.a }); continue; }
    const r = (xu: number, yu: number, w: number, hh: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(X0 + xu * P, Y0 + yu * P, w * P, hh * P); };
    ctx.globalAlpha = st.a;
    if (placa) {
      r(0, 0, totW, totH, placa[0]);
      r(1, 0, totW - 2, 1, placa[1]);
      // las esquinas cortadas: la placa se lee forjada, no un rectángulo
      ctx.clearRect(X0, Y0, P, P); ctx.clearRect(X0 + (totW - 1) * P, Y0, P, P); ctx.clearRect(X0, Y0 + (totH - 1) * P, P, P); ctx.clearRect(X0 + (totW - 1) * P, Y0 + (totH - 1) * P, P, P);
    }
    // el canto oscuro y el canal vacío
    r(bord, bord, wu + 2, hu + 2, '#0b0706');
    r(bord + 1, bord + 1, wu, hu, '#24100c');
    const cx = bord + 1, cy = bord + 1, nk = Math.round(wu * k), nt = Math.round(wu * st.tras), col = tipo === 'aliado' ? VERDE : SANGRE;
    if (nt > nk) r(cx + nk, cy, nt - nk, hu, '#e8c8a0');
    if (nk > 0) {
      const bajo = k < 0.25 && tipo !== 'aliado' ? 0.5 + 0.5 * Math.sin(j.t * 9 + m.id) : 0;
      r(cx, cy, nk, hu, bajo ? `rgb(${Math.round(168 + 60 * bajo)},${Math.round(22 + 26 * bajo)},20)` : col[0]);
      r(cx, cy, nk, 1, col[1]);
      if (hu >= 3) r(cx, cy + hu - 1, nk, 1, col[2]);
      r(cx + nk - 1, cy, 1, hu, col[3]);
    }
    // marcas en los cuartos en las barras largas (las de los élites)
    if (tipo !== 'comun' && tipo !== 'aliado' && wu >= 26) for (const q of [0.25, 0.5, 0.75]) { const qx = Math.round(wu * q); if (qx < nk) r(cx + qx, cy, 1, hu, 'rgba(0,0,0,0.45)'); }
    // el jefe de zona: la gema de brasa en la clave de arriba y dos remaches en las puntas
    if (tipo === 'zona') {
      const gx = Math.floor(totW / 2) - 1;
      r(gx - 1, -2, 4, 3, '#2a1408'); r(gx, -3, 2, 1, '#2a1408'); r(gx, -2, 2, 2, '#d8401c'); r(gx, -2, 1, 1, '#ffb070');
      r(-1, 1, 1, totH - 2, placa![0]); r(totW, 1, 1, totH - 2, placa![0]);
    }
    gemasInmune(m, r, totW, totH); // (la inmunidad: una gema del color del elemento, gris si está quebrada)
    n++; vistas.push({ id: m.id, tipo, x: X0, y: Y0, w: totW * P, a: st.a });
  }
  ctx.restore();
  pendientes.length = 0; (window as any).__barrasVistas = vistas;
  const c = ((window as any).__barrasCosto ??= { n: 0, ms: 0, cuadros: 0 });
  c.n += n; c.ms += performance.now() - t0; c.cuadros++;
}
