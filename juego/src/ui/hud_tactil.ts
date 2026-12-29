// HUD táctil (teléfono y tablet): se dibuja en vez de la barra de PC cuando la entrada es táctil.
//   Arriba a la izquierda: orbes de vida y maná con su número, el recurso de la clase y la misión en curso.
//   Arriba a la derecha: cinco botones (personaje, bolsa, habilidades, mapa, menú) y el minimapa redondo debajo.
//   Abajo a la derecha: Golpe grande en la esquina, un arco con Poder y tres atajos, y el interruptor Agresivo / Calmo.
//   Abajo al centro: el cinturón de pociones y la experiencia en una línea fina.
//   Abajo a la izquierda: un joystick que aparece donde apoyas el pulgar.
// Todo en tamaños de dedo (44 pt o más), lejos de los bordes laterales (notch e isla) y respetando el área segura.
import { hudPintado, misionPintada } from './hud_piezas';
import { medallonPintado, nombrePintado, conNombres, placaPintada, avisoPlaca, cifraPlaca } from './hud_pintado_tactil';
import { aguanteAro, glifoArmas, fraccionAguante } from './reglas_ui';
import { cambiarArmas, sinArmas2, juegoActivo } from '../juego/armas2';
import { ctx, W, H, E, ESCALA, SEGURO, hudForja, hudRoseton, soltarPalanca } from '../nucleo/lienzo';
import { alternarRegistro } from './registro';
import { disposicionForja, dibujarBaseForja, pocionForja, type DispForja } from './hud_forja_tactil';
import { iconoPixel } from './forja_habilidad';
import { textoPixel } from './letra_pixel';
import { texto, T, TT, dentro, icono, envolver as envolverT, TITULO, cacheRaster, tooltip } from './comun';
import { botonForjado } from '../../../src/engine/gotico/hud';
import { ui, alternar, discoHab, orbeHud, selloNivel, recursoClase, rumboMision, COLOR_POCION, cambiarAgresivo, lineasNivel } from './juego_ui';
import { tituloDe } from '../juego/titulos';
import { hud, type Rect } from './hud_rects';
import { habilidadDe, costoMana, usarPocion, caminarA, rumboPalanca, type Juego } from '../juego/mundo';
import { lineaPasable } from '../mundo/zona';
import type { Habilidad } from '../datos/clases';
import { cant, nivelHab, tiposCinturon, xpPara } from '../juego/heroe';
import { aPant, aMundo } from '../render/escena';
import { Sonido } from '../audio/sonido';
import { pasoPelea, kPelea, kJefe, filaAbierta, abrirFila, esTelefono, movilViejo, recogeAca } from './movil_pelea';

/** Puntos de pantalla a píxeles del lienzo. */
const L = (pt: number) => pt / Math.max(0.1, ESCALA);
const CLAVES = ['filaBtn', 'roseton', 'casaMarca', 'armasBtn', 'registroBtn', 'reliquia', 'casaVida', 'casaMana', 'cartel', 'orbes', 'rastreo', 'botones', 'mini', 'golpe', 'poder', 'hab1', 'hab2', 'hab3', 'agresivo', 'cinturon', 'xp', 'jefe'];
/** Los objetivos de toque de este cuadro, para la auditoría (cada uno debe medir 44 pt o más). */
export const toques: { id: string; r: Rect }[] = [];
let joy: { x0: number; y0: number; activo: boolean; repath: number; /** el toque que todavía no se sabe si es palanca o un toque al suelo: desde cuándo */ espera?: number } | null = null, usoPal = -1e9;
let miniOculto = false, joyUlt: [number, number] | null = null;
(window as any).__aguanteVisto = () => performance.now() - ((window as any).__aguanteVistoT ?? 0) < 300;
let cartel: { txt: [string, string]; t0: number; bajo?: number } | null = null;
/** Muestra un consejo en el cartel centrado (en táctil los consejos no van a la lista de mensajes). */
export function consejoTactil(txt: [string, string]) { cartel = { txt, t0: performance.now() }; }

/** Márgenes en píxeles del lienzo: 50 pt a los lados en horizontal (notch e isla) y el área segura arriba y abajo. */
function margenes() {
  const apaisado = innerWidth > innerHeight;
  return { l: L(Math.max(SEGURO.l, apaisado ? 50 : 12)), r: L(Math.max(SEGURO.r, apaisado ? 50 : 12)), t: L(Math.max(SEGURO.t, 8)), b: L(Math.max(SEGURO.b, 8)) };
}

/** Dónde va cada pieza (la usan el dibujo, la barra del jefe, los mensajes y el minimapa). */
export function disposicion(): ReturnType<typeof disposicionVieja> & Partial<DispForja> {
  return hudForja() ? disposicionForja(margenes()) : disposicionVieja();
}
function disposicionVieja() {
  const m = margenes();
  const O = L(56), B = L(44), gap = L(6);
  const orbes: Rect = [m.l, m.t, O * 2 + gap, O + L(14)];
  const rastreo: Rect = [m.l, orbes[1] + orbes[3] + L(22), Math.max(L(230), 190), Math.max(L(34), 30)]; // con lienzo bajo (iPad ×3) el texto no baja de 9-10 px
  const filaW = B * 5 + gap * 4;
  const botones: Rect = [W - m.r - filaW, m.t, filaW, B];
  const R = L(45);
  const mini: Rect = [botones[0], botones[1] + B + L(8), R * 2, R * 2];
  const G = L(76), S = L(52), A = L(44);
  const gx = W - m.r - G / 2, gy = H - m.b - L(10) - G / 2;
  // el arco: un cuarto de círculo de 110 pt alrededor de Golpe (180°, 150°, 120° y 90°); entre vecinos quedan unos 57 pt
  const rArco = L(110);
  const habs = [180, 210, 240, 270].map((a) => { const r = (a * Math.PI) / 180; return [gx + Math.cos(r) * rArco, gy + Math.sin(r) * rArco] as [number, number]; });
  const agresivo: Rect = [W - m.r - A, habs[3][1] - S / 2 - L(10) - A, A, A];
  const P = L(44), cw = P * 4 + gap * 3;
  // en vertical la pantalla es angosta: el cinturón va a la izquierda para no chocar con el arco
  const cinturon: Rect = [innerWidth > innerHeight ? W / 2 - cw / 2 : m.l, H - m.b - L(8) - P, cw, P];
  const xp: Rect = [m.l, H - m.b - L(4), W - m.l - m.r, L(3)];
  return { m, O, B, gap, orbes, rastreo, botones, mini, R, G, S, A, gx, gy, habs, agresivo, P, cinturon, xp };
}

const circ = (cx: number, cy: number, d: number): Rect => [cx - d / 2, cy - d / 2, d, d];
// ------------------------------------------------------------------ medallones de combate
/** El arma de cada clase para el botón Golpe (el ataque básico no tiene glifo propio) y el color de su vidrio. */
const ARMA_CLASE: Record<string, [string, string]> = {
  berserker: ['hacha', '#8a2a16'], templario: ['espada', '#8a6a24'], monje: ['puno', '#a06a1c'], cazadora: ['arco', '#3c6a2c'],
  druida: ['garra', '#3a6a3a'], nigromante: ['hueso', '#4a3a78'], arcanista: ['orbe', '#2c4c9a'], alquimista: ['frasco', '#2c7a6a'],
};
const aclarar = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(v + (255 - v) * k); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const oscurecer = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(v * (1 - k)); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** Cuándo quedó lista cada habilidad (para el destello al terminar la recarga). */
const listaDesde = new Map<string, number>(), enRecarga = new Set<string>();
interface Med { /** (la arcada) el vitral está tallado en el marco: solo va el ícono en su vidrio, de este radio */ vitral?: number; furia?: boolean; id?: string; hb?: Habilidad; apagado?: boolean; etiqueta?: string; apretado?: boolean; principal?: boolean; recarga?: number; segundos?: number; falta?: number }
/**
 * Un botón de combate como pieza de orfebrería: aro de bronce labrado (muescas, y remaches en el principal), ranura
 * oscura, vidrio engastado del color de la habilidad con su brillo arriba, y el glifo con resplandor. La recarga se lee
 * en el aro (un arco que se va llenando) y sobre el vidrio oscurecido van los segundos. Al quedar lista, un destello.
 * Sin habilidad es un engaste vacío. Todo es círculo: nada de cuadros adentro.
 */
function medallon(cx: number, cy: number, d: number, o: Med = {}) {
  if (o.vitral && hudPintado()) { const g = (o.hb as any)?.glifo; medallonPintado(cx, cy, d, { ...o, signo: g === 'espada' || g === 'escudo' ? (o.id ? undefined : g) : undefined, rojo: g === 'espada' }); return; } // (el HUD pintado, 23 dic 2026)
  const ahora = performance.now();
  if (o.vitral) { medallonVitral(cx, cy, d, o.vitral, o, ahora); return; }
  ctx.save();
  if (o.apretado) { ctx.translate(cx, cy); ctx.scale(0.94, 0.94); ctx.translate(-cx, -cy); }
  const r = d / 2, aro = Math.max(4, d * (o.principal ? 0.085 : 0.075)), ri = r - 1 - aro - 1.5;
  // sombra que lo despega del mundo
  { const g = ctx.createRadialGradient(cx, cy + d * 0.05, r * 0.7, cx, cy + d * 0.05, r * 1.22); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + d * 0.05, r * 1.22, 0, Math.PI * 2); ctx.fill(); }
  if (!o.hb) {
    // engaste vacío: aro fino, vidrio apagado y una cruz
    ctx.fillStyle = 'rgba(10,8,6,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a08050'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, r - aro, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = o.apretado ? 0.9 : 0.5; ctx.strokeStyle = '#c8a868'; ctx.lineWidth = Math.max(1.5, d * 0.028); ctx.lineCap = 'round'; const q = r * 0.2;
    ctx.beginPath(); ctx.moveTo(cx - q, cy); ctx.lineTo(cx + q, cy); ctx.moveTo(cx, cy - q); ctx.lineTo(cx, cy + q); ctx.stroke();
    ctx.restore(); return;
  }
  const col = o.apagado ? '#3a3a3e' : o.hb.color;
  // aro de bronce: luz arriba, sombra abajo
  ctx.fillStyle = '#0a0705'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  // (HUD Rosetón) el aro es de hierro, como los arbotantes y el plomo de los vitrales
  const hi = hudRoseton();
  { const g = ctx.createLinearGradient(cx - r * 0.4, cy - r, cx + r * 0.4, cy + r);
    if (hi) { g.addColorStop(0, o.apretado ? '#e4e8f0' : '#b4b8c2'); g.addColorStop(0.3, '#7c808a'); g.addColorStop(0.62, '#464952'); g.addColorStop(1, '#1e1f24'); }
    else { g.addColorStop(0, o.apretado ? '#fff0c4' : '#f0d49a'); g.addColorStop(0.3, '#c09a5a'); g.addColorStop(0.62, '#7a5a30'); g.addColorStop(1, '#3e2c16'); } ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2); ctx.fill(); }
  // muescas labradas en el aro y remaches en los cuatro puntos del principal
  ctx.strokeStyle = 'rgba(30,18,6,0.55)'; ctx.lineWidth = 1;
  const nm = o.principal ? 32 : 20;
  ctx.beginPath(); for (let q = 0; q < nm; q++) { const a = (q / nm) * Math.PI * 2 + 0.1, c = Math.cos(a), sn = Math.sin(a); ctx.moveTo(cx + c * (r - 2.2), cy + sn * (r - 2.2)); ctx.lineTo(cx + c * (r - aro + 0.6), cy + sn * (r - aro + 0.6)); } ctx.stroke();
  if (o.principal) for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4, x = cx + Math.cos(a) * (r - 1 - aro / 2), y = cy + Math.sin(a) * (r - 1 - aro / 2), rr = aro * 0.36; ctx.fillStyle = '#2a1a0a'; ctx.beginPath(); ctx.arc(x, y + 0.6, rr + 0.8, 0, Math.PI * 2); ctx.fill(); const g = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.4, 0, x, y, rr); g.addColorStop(0, hi ? '#eef0f4' : '#fff4d0'); g.addColorStop(1, hi ? '#5a5e68' : '#a8823e'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); }
  // filo exterior (lo que define el tamaño del botón) y ranura donde asienta el vidrio
  ctx.strokeStyle = hi ? '#6a6e78' : '#a08050'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#080604'; ctx.beginPath(); ctx.arc(cx, cy, ri + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,190,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, ri + 1.9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  // recarga en el aro: lo que ya se cargó, en claro, desde arriba y en sentido horario
  const rec = Math.max(0, Math.min(1, o.recarga ?? 0));
  if (rec > 0) { ctx.strokeStyle = 'rgba(8,6,4,0.72)'; ctx.lineWidth = aro - 1; ctx.beginPath(); ctx.arc(cx, cy, r - 1 - aro / 2, -Math.PI / 2 + (1 - rec) * Math.PI * 2, -Math.PI / 2 + Math.PI * 2); ctx.stroke(); }
  // el vidrio
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.clip();
  { const g = ctx.createRadialGradient(cx - ri * 0.25, cy - ri * 0.3, ri * 0.05, cx, cy, ri * 1.05); g.addColorStop(0, aclarar(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(0.85, oscurecer(col, 0.6)); g.addColorStop(1, oscurecer(col, 0.82)); ctx.fillStyle = g; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  // el icono pintado entero: el fondo de su elemento y el glifo con volumen (antes iba un glifo plano sobre un disco gris)
  if (hudForja()) {
    // con el HUD forjado, el ícono a pixel entero del lienzo (afilado, con su bisel), recortado en el vidrio
    const tr = ctx.getTransform(), k = tr.a, s = Math.max(8, Math.round(ri * 2 * k)), px = Math.round((cx - ri) * k + tr.e), py = Math.round((cy - ri) * k + tr.f);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(iconoPixel(o.hb, s, !!o.apagado), px, py); ctx.restore();
  } else discoHab(o.hb, cx, cy, ri, !!o.apagado);
  // volumen: sombra interior en el borde y brillo de vidrio arriba
  { const g = ctx.createRadialGradient(cx, cy, ri * 0.62, cx, cy, ri); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  { const g = ctx.createLinearGradient(0, cy - ri, 0, cy - ri * 0.1); g.addColorStop(0, 'rgba(255,246,224,0.3)'); g.addColorStop(1, 'rgba(255,246,224,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy - ri * 0.52, ri * 0.74, ri * 0.42, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,240,210,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, ri - 1.5, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  // estados sobre el vidrio
  if (rec > 0) { ctx.fillStyle = 'rgba(4,3,2,0.66)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.furia && !rec) { ctx.fillStyle = 'rgba(120,10,6,0.55)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.falta) { ctx.fillStyle = 'rgba(6,14,70,0.6)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.apretado) { ctx.fillStyle = 'rgba(255,232,180,0.2)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  ctx.restore();
  if (rec > 0 && o.segundos !== undefined) texto(o.segundos >= 9.5 ? String(Math.round(o.segundos)) : o.segundos.toFixed(1), cx, cy + d * 0.09, { alin: 'center', tam: Math.round(d * 0.3), color: '#f4e6c0', fuente: TITULO });
  else if (o.falta) texto(String(Math.ceil(o.falta)), cx, cy + d * 0.09, { alin: 'center', tam: Math.round(d * 0.28), color: '#a8c0ff', fuente: TITULO });
  // destello al quedar lista
  if (o.id) {
    if (rec > 0) enRecarga.add(o.id); else if (enRecarga.delete(o.id)) listaDesde.set(o.id, ahora);
    const e = (ahora - (listaDesde.get(o.id) ?? -1e9)) / 420;
    if (e < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,226,160,${(1 - e) * 0.9})`; ctx.lineWidth = 2 + (1 - e) * 3; ctx.beginPath(); ctx.arc(cx, cy, r + e * d * 0.22, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(255,236,190,${(1 - e) * 0.35})`; ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  }
  // el nombre: una plaquita que monta sobre el borde de abajo
  if (o.etiqueta) {
    const tam = Math.max(8, Math.round(d * (o.principal ? 0.13 : 0.15))); ctx.font = `${tam}px ${TITULO}`;
    const tw = Math.min(d * 0.95, ctx.measureText(o.etiqueta).width + tam * 1.1), th = tam + 5, x = cx - tw / 2, y = cy + r - th * 0.62, rr = th / 2;
    ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.lineTo(x + tw - rr, y); ctx.arc(x + tw - rr, y + rr, rr, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x + rr, y + th); ctx.arc(x + rr, y + rr, rr, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
    ctx.fillStyle = 'rgba(10,7,5,0.94)'; ctx.fill(); ctx.strokeStyle = 'rgba(200,164,100,0.85)'; ctx.lineWidth = 1; ctx.stroke();
    texto(o.etiqueta, cx, y + th - 4, { alin: 'center', tam, color: '#f0dfb4', fuente: TITULO, max: tw - 6 });
  }
  ctx.restore();
}
/**
 * (La arcada) El medallón cuando su vitral está tallado en el marco: el ícono a pixel entero recortado en el vidrio (radio `ri`), el
 * vidrio de color se ve alrededor con su plomo. La recarga oscurece el ícono y corre en sombra por el anillo de vidrio, los segundos
 * encima; sin maná se tiñe de azul, sin furia de rojo; apretado se enciende; al quedar listo, el destello. Sin poder, una cruz.
 */
function medallonVitral(cx: number, cy: number, d: number, ri: number, o: Med, ahora: number) {
  const r = d / 2, tr = ctx.getTransform(), k = tr.a;
  ctx.save();
  if (!o.hb) { ctx.globalAlpha = o.apretado ? 0.95 : 0.6; ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = Math.max(1.5, d * 0.04); const q = ri * 0.45; ctx.beginPath(); ctx.moveTo(cx - q, cy); ctx.lineTo(cx + q, cy); ctx.moveTo(cx, cy - q); ctx.lineTo(cx, cy + q); ctx.stroke(); ctx.restore(); return; }
  // el ícono, a puntos enteros del aparato y recortado en el círculo del vidrio
  { const s = Math.max(8, Math.round(ri * 2 * k)), px = Math.round((cx - ri) * k + tr.e), py = Math.round((cy - ri) * k + tr.f);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.arc(px + s / 2, py + s / 2, s / 2, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(iconoPixel(o.hb, s, !!o.apagado), px, py);
    // un canto oscuro de un punto del aparato entre el ícono y el vidrio de color
    ctx.restore(); }
  ctx.strokeStyle = 'rgba(8,6,4,0.85)'; ctx.lineWidth = Math.max(1, 1.2 / k * 2); ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.stroke();
  const rec = Math.max(0, Math.min(1, o.recarga ?? 0)), anillo = r - ri - 2;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.clip();
  if (rec > 0) { ctx.fillStyle = 'rgba(4,3,2,0.66)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.furia && !rec) { ctx.fillStyle = 'rgba(120,10,6,0.55)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.falta) { ctx.fillStyle = 'rgba(6,14,70,0.6)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  if (o.apretado) { ctx.fillStyle = 'rgba(255,232,180,0.22)'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2); }
  ctx.restore();
  // la recarga en el anillo de vidrio: lo que falta en sombra, desde arriba y en el sentido del reloj
  if (rec > 0 && anillo > 1) { ctx.strokeStyle = 'rgba(6,4,3,0.8)'; ctx.lineWidth = anillo; ctx.beginPath(); ctx.arc(cx, cy, ri + anillo / 2 + 0.5, -Math.PI / 2 + (1 - rec) * Math.PI * 2, -Math.PI / 2 + Math.PI * 2); ctx.stroke(); }
  if (o.apretado) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,220,150,0.35)'; ctx.lineWidth = Math.max(2, anillo); ctx.beginPath(); ctx.arc(cx, cy, ri + anillo / 2, 0, Math.PI * 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  if (rec > 0 && o.segundos !== undefined) textoPixel(o.segundos >= 9.5 ? String(Math.round(o.segundos)) : o.segundos.toFixed(1), cx, cy + L(4), { alin: 'center', escala: 1.1 / ESCALA, color: '#f4e6c0' });
  else if (o.falta) textoPixel(String(Math.ceil(o.falta)), cx, cy + L(4), { alin: 'center', escala: 1.1 / ESCALA, color: '#a8c0ff' });
  if (o.id) {
    if (rec > 0) enRecarga.add(o.id); else if (enRecarga.delete(o.id)) listaDesde.set(o.id, ahora);
    const e = (ahora - (listaDesde.get(o.id) ?? -1e9)) / 420;
    if (e < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,226,160,${(1 - e) * 0.9})`; ctx.lineWidth = 2 + (1 - e) * 3; ctx.beginPath(); ctx.arc(cx, cy, r + e * d * 0.22, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(255,236,190,${(1 - e) * 0.35})`; ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
}
/** (La arcada) El nombre en su tablilla tallada, con la letra de pixel en relieve (unos 9 pt de alto: se lee con el teléfono a un brazo). */
function nombreTablilla(txt: string, cx: number, cy: number, nivel = 1) { if (hudPintado()) { if (conNombres(nivel)) nombrePintado(txt, cx, cy); return; } textoPixel(txt, cx, cy + L(4.5), { alin: 'center', escala: 1.3 / ESCALA, color: '#f0dfb4' }); }
/** El riel que une el arco de habilidades con Golpe: una banda tenue con dos filos, para que lean como una sola pieza. */
function rielArco(gx: number, gy: number, radio: number, ancho: number, rG: number) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(6,4,3,0.42)'; ctx.lineWidth = ancho; ctx.beginPath(); ctx.arc(gx, gy, radio, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(200,164,100,0.22)'; ctx.lineWidth = 1;
  for (const q of [-ancho / 2, ancho / 2]) { ctx.beginPath(); ctx.arc(gx, gy, radio + q, Math.PI * 1.02, Math.PI * 1.48); ctx.stroke(); }
  // halo de Golpe
  ctx.strokeStyle = 'rgba(200,164,100,0.2)'; ctx.beginPath(); ctx.arc(gx, gy, rG + 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
/** Qué signo lleva cada placa en el HUD pintado. */
const SIGNO_BTN: Record<string, string> = { btn_pers: 'pers', btn_inv: 'inv', btn_habs: 'habs', btn_mapa: 'mapa', btn_menu: 'menu', registroBtn: 'registro', filaBtn: 'mas', libroBtn: 'libro' };
function boton(id: string, r: Rect, dibujo: (apretado: boolean) => void, accion: () => void, redondo = false, sinFondo = false, forja?: string) {
  // los redondos se tocan en su círculo; para los encimados cuenta el cuadrado inscrito (las esquinas de la caja están vacías)
  const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, ins = r[2] * 0.7071;
  hud[id] = redondo ? [cx - ins / 2, cy - ins / 2, ins, ins] : r; toques.push({ id, r });
  const enc = redondo ? Math.hypot(E.x - cx, E.y - cy) <= r[2] / 2 : dentro(r[0], r[1], r[2], r[3]);
  if (sinFondo) { dibujo(enc && E.izq); if (enc) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; accion(); } } return; }
  if (id === 'armasBtn' && hudPintado()) { const J = (window as any).__juego?.() as Juego | undefined; placaPintada(r, 'armas', enc && E.izq); if (J) cifraPlaca(r, juegoActivo(J.heroe.d) ? 'II' : 'I'); if (enc) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; accion(); } } return; }
  if (forja !== undefined && !redondo && hudPintado()) { const sg = SIGNO_BTN[id] ?? SIGNO_BTN[forja]; placaPintada(r, sg ?? 'mas', enc && E.izq); if (!sg) dibujo(enc && E.izq); if (enc) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; accion(); } } return; }
  if (forja !== undefined && !redondo) {
    // Los botones cuadrados son de hierro forjado con filete de latón y su pictograma, del mismo taller que los paneles
    // y la barra de PC. Se pintan a la mitad y se doblan a punto entero: así el pixel queda del grano del resto del HUD.
    const n = Math.max(16, Math.round(r[2] / 2)), est = enc && E.izq ? 'presionado' : forja === '' ? 'presionado' : 'normal';
    const c = cacheRaster(`tactil_${forja}_${n}_${enc && E.izq ? 'p' : 'n'}`, () => botonForjado(forja, n, n, est, 'laton'));
    const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, Math.round(r[0] + (r[2] - n * 2) / 2), Math.round(r[1] + (r[3] - n * 2) / 2), n * 2, n * 2); ctx.imageSmoothingEnabled = su;
    dibujo(enc && E.izq);
    if (enc) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; accion(); } }
    return;
  }
  ctx.save(); ctx.globalAlpha = 0.82;
  ctx.fillStyle = enc && E.izq ? '#3a2a18' : '#14100c';
  ctx.beginPath(); if (redondo) ctx.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] / 2, 0, Math.PI * 2); else ctx.rect(r[0], r[1], r[2], r[3]); ctx.fill();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#a08050'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  dibujo(enc && E.izq);
  if (enc) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; accion(); } }
}
/** Iconos simples de los botones de arriba. */
function glifo(tipo: string, r: Rect) {
  const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, s = r[2] * 0.3;
  ctx.save(); ctx.strokeStyle = '#e0c890'; ctx.fillStyle = '#e0c890'; ctx.lineWidth = Math.max(2, s * 0.18); ctx.lineCap = 'round';
  ctx.beginPath();
  if (tipo === 'pers') { ctx.arc(cx, cy - s * 0.45, s * 0.42, 0, Math.PI * 2); ctx.moveTo(cx - s * 0.85, cy + s); ctx.quadraticCurveTo(cx, cy - s * 0.1, cx + s * 0.85, cy + s); }
  else if (tipo === 'inv') { ctx.rect(cx - s * 0.8, cy - s * 0.35, s * 1.6, s * 1.25); ctx.moveTo(cx - s * 0.4, cy - s * 0.35); ctx.quadraticCurveTo(cx, cy - s * 1.1, cx + s * 0.4, cy - s * 0.35); }
  else if (tipo === 'habs') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; const x = cx + Math.cos(a) * s, y = cy + Math.sin(a) * s; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); }
  else if (tipo === 'mapa') { ctx.moveTo(cx - s, cy - s * 0.7); ctx.lineTo(cx - s * 0.33, cy - s); ctx.lineTo(cx + s * 0.33, cy - s * 0.7); ctx.lineTo(cx + s, cy - s); ctx.lineTo(cx + s, cy + s * 0.7); ctx.lineTo(cx + s * 0.33, cy + s); ctx.lineTo(cx - s * 0.33, cy + s * 0.7); ctx.lineTo(cx - s, cy + s); ctx.closePath(); ctx.moveTo(cx - s * 0.33, cy - s); ctx.lineTo(cx - s * 0.33, cy + s * 0.7); ctx.moveTo(cx + s * 0.33, cy - s * 0.7); ctx.lineTo(cx + s * 0.33, cy + s); }
  else { for (const dy of [-0.6, 0, 0.6]) { ctx.moveTo(cx - s * 0.8, cy + dy * s); ctx.lineTo(cx + s * 0.8, cy + dy * s); } }
  ctx.stroke(); ctx.restore();
}

/** El minimapa del táctil. En el teléfono (ui/movil_pelea.ts) va pegado a la esquina de arriba a la derecha (antes flotaba al 70 % del
 *  ancho, junto al héroe) y tocarlo abre el mapa grande; en el iPad y con `__movilPeleaViejo`, como siempre (tocarlo lo esconde). */
let miniRect: Rect | null = null;
function minimapa(P: ReturnType<typeof disposicion>, esquina: boolean, pelea: boolean) {
  if (!esTelefono() || movilViejo()) {
    // minimapa: tocarlo lo esconde y deja un botón para volver a mostrarlo
    const r = miniOculto ? circ(P.mini[0] + P.R, P.mini[1] + L(22), L(44)) : P.mini;
    hud.mini = r; miniRect = miniOculto ? null : P.mini;
    if (miniOculto) { boton('mini', r, () => glifo('mapa', r), () => { miniOculto = false; }, true); }
    else { toques.push({ id: 'mini', r }); } if (!miniOculto && dentro(r[0], r[1], r[2], r[3])) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; miniOculto = true; } }
    return;
  }
  void pelea;
  const r: Rect = [W - P.m.r - P.R * 2, esquina ? P.m.t : P.botones[1] + P.B + L(8), P.R * 2, P.R * 2], q = P.agresivo;
  if (!esquina && q && r[1] + r[3] + L(10) > q[1] && r[0] + r[2] + L(6) > q[0] && r[0] < q[0] + q[2]) r[0] = q[0] - r[2] - L(16); // (con la fila abierta en una pantalla baja el mapa caía encima del interruptor: se corre a su izquierda)
  hud.mini = r; miniRect = r; toques.push({ id: 'mini', r });
  if (Math.hypot(E.x - r[0] - P.R, E.y - r[1] - P.R) <= P.R) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; ui.mapa = true; Sonido.efecto('click'); } }
}
/** La fila de arriba recogida en pelea (teléfono): un solo botón que la abre unos segundos; con un jefe despierto ni el minimapa. */
function filaRecogida(j: Juego, P: ReturnType<typeof disposicion>, jefe: boolean, t: number) {
  const d = j.heroe.d;
  if (jefe && esTelefono()) { miniRect = null; delete hud.mini; } else minimapa(P, true, true);
  const x = jefe || !esTelefono() ? W - P.m.r - P.B : W - P.m.r - P.R * 2 - P.gap * 2 - P.B, r: Rect = [x, P.m.t, P.B, P.B];
  boton('filaBtn', r, () => {
    // tres puntos de latón y una flechita que dice «se abre hacia acá»
    const cx = Math.round(r[0] + r[2] / 2), cy = Math.round(r[1] + r[3] / 2), q = Math.max(2, Math.round(L(3.5))), sp = Math.round(L(8));
    for (const dx of [-sp, 0, sp]) { ctx.fillStyle = '#1a1008'; ctx.fillRect(cx + dx - q / 2 + 1, cy - q / 2 - L(2) + 1, q, q); ctx.fillStyle = '#e0c070'; ctx.fillRect(cx + dx - q / 2, cy - q / 2 - L(2), q, q); }
    ctx.fillStyle = '#c8a050'; for (let i = 0; i < 3; i++) ctx.fillRect(cx - i - 1, Math.round(cy + L(7) - i), 2 * i + 2, 1);
  }, () => { abrirFila(true); Sonido.efecto('click'); }, false, false, 'fila');
  if (d.puntosAtrib > 0 || d.puntosHab > 0) if (hudPintado()) avisoPlaca(r, t); else { ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ffd060' : '#a07020'; ctx.fillRect(r[0] + r[2] - L(10), r[1] + L(2), L(8), L(8)); }
}

/** Las habilidades del arco: Poder primero y después los atajos que no repitan. */
function habsArco(j: Juego): (string | null)[] {
  const d = j.heroe.d, out: (string | null)[] = [d.der];
  for (const id of d.atajos) { if (out.length >= 4) break; if (id && !out.includes(id)) out.push(id); }
  while (out.length < 4) out.push(null);
  return out;
}

/** Se suelta la palanca (el pulgar se levantó, o la otra mano abrió un panel): no se clava, da el último medio paso frenando. */
function frenaJoy(j: Juego) {
  if (!joy) return; const h = j.heroe;
  if (joy.activo && h.camino?.length) { const [cx, cy] = h.camino[0], l = Math.hypot(cx - h.x, cy - h.y) || 1, q = Math.min(0.45, l); h.camino = [[h.x + ((cx - h.x) / l) * q, h.y + ((cy - h.y) / l) * q]]; }
  joy = null; h.correr = true;
}
function pintaPalanca(j: Juego, x0: number, y0: number, kx: number, ky: number, rad: number, corre: boolean, t: number, alfa: number) {
  // la palanca habla el mismo idioma: base de vidrio oscuro con filo de bronce y cuatro marcas, y un pomo de bronce
  ctx.save(); ctx.globalAlpha = alfa;
  { const g = ctx.createRadialGradient(x0, y0, rad * 0.2, x0, y0, rad); g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.46)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x0, y0, rad, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(160,128,80,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x0, y0, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = corre ? 'rgba(255,190,90,0.7)' : 'rgba(200,164,100,0.34)'; ctx.lineWidth = corre ? 1.6 : 1; ctx.beginPath(); ctx.arc(x0, y0, rad * 0.62, 0, Math.PI * 2); ctx.stroke();
  if (alfa === 1) aguanteAro(j, x0, y0, rad, t); // (el aguante, reglas de Diablo 2)
  ctx.fillStyle = 'rgba(220,186,120,0.6)'; for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; ctx.beginPath(); ctx.arc(x0 + Math.cos(a) * rad * 0.82, y0 + Math.sin(a) * rad * 0.82, 1.8, 0, Math.PI * 2); ctx.fill(); }
  const pr = L(21);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(kx, ky + 2, pr + 1, 0, Math.PI * 2); ctx.fill();
  { const g = ctx.createLinearGradient(kx - pr * 0.4, ky - pr, kx + pr * 0.4, ky + pr); g.addColorStop(0, '#f0d49a'); g.addColorStop(0.4, '#b08a4e'); g.addColorStop(1, '#3e2c16'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, pr, 0, Math.PI * 2); ctx.fill(); }
  { const g = ctx.createRadialGradient(kx - pr * 0.2, ky - pr * 0.25, 1, kx, ky, pr * 0.74); g.addColorStop(0, '#4a3a26'); g.addColorStop(1, '#120d08'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, pr * 0.74, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function dibujarHudTactil(j: Juego, t: number) {
  (window as any).__toques = toques;
  for (const k of CLAVES) delete hud[k];
  toques.length = 0; pistaTactil = null;
  // con un panel abierto no se dibuja nada encima (los paneles tienen su X y se cierran tocando fuera)
  if (ui.izq || ui.der) { frenaJoy(j); soltarPalanca(); return; }
  const h = j.heroe, d = h.d, P = disposicion(), f = Math.floor(t * 8) % 8;
  // (el teléfono en pelea, ui/movil_pelea.ts: en pelea la fila de arriba se recoge en un botón y la misión se esconde; con un jefe
  //  despierto también el minimapa, y el dintel va ancho y centrado arriba. `__movilPeleaViejo` lo de antes)
  pasoPelea(j);
  const kp = kPelea(), kj = kJefe(), recoge = (kp > 0.5 || kj > 0.5) && !filaAbierta();
  (window as any).__filaRecogida = recoge;

  // ---------------- arriba a la izquierda: orbes, recurso y misión
  if (P.orbV) {
    // el HUD forjado: marco, orbes en sus casas, rosetón y recurso (hud_forja_tactil.ts); la misión arriba a la izquierda
    dibujarBaseForja(j, P as DispForja, t);
    pistaTactil = rosetonToque(j, (P as DispForja).marca[0], (P as DispForja).marca[1], L(18), t);
    if (!recoge) misionArriba(j);
    // el registro entero: un botón junto a la misión (los mensajes se van solos, pero nada se pierde)
    if (!recoge) { const r = (P as DispForja).registro; boton('registroBtn', r, () => { const x0 = Math.round(r[0] + r[2] / 2 - 9), y0 = Math.round(r[1] + r[3] / 2 - 8); ctx.fillStyle = '#d0aa5c'; for (let q = 0; q < 4; q++) ctx.fillRect(x0, y0 + q * 5, q === 3 ? 11 : 18, 2); }, () => { alternarRegistro(); Sonido.efecto('click'); }, false, false, 'registro'); }
    // el cambio de arma (W en PC): las dos cifras, la activa encendida (reglas de Diablo 2)
    if (!sinArmas2() && !recoge) { const r0 = (P as DispForja).registro, vj = (window as any).__movil3Viejo || (window as any).__armasGlifoViejo, r: Rect = [r0[0] + (r0[2] + L(6)) * (vj ? 1 : 2), r0[1], r0[2], r0[3]]; // (tanda 3: iba debajo del botón del libro, que se pinta en el mismo sitio; ahora al lado. `__armasGlifoViejo` lo de antes)
      boton('armasBtn', r, () => glifoArmas(j, r), () => { cambiarArmas(j); }); }
  } else {
    (window as any).__marcaAlto = 0;
    const [x, y] = P.orbes;
    orbeHud(h.veneno > 0 ? 'veneno' : h.frio > 0 ? 'helado' : 'vida', h.vida / h.vidaMax, x, y, P.O, f);
    orbeHud('mana', h.mana / Math.max(1, h.c.manaMax), x + P.O + P.gap, y, P.O, f);
    const tn = Math.max(10, Math.round(L(12)));
    texto(`${Math.ceil(h.vida)}`, x + P.O * 0.4, y + P.O + L(12), { alin: 'center', tam: tn, color: '#ff9080' });
    texto(`${Math.floor(h.mana)}`, x + P.O * 1.6 + P.gap, y + P.O + L(12), { alin: 'center', tam: tn, color: '#90a8ff' });
    hud.orbes = P.orbes;
    // el rosetón del nivel entre los dos orbes, abajo, donde no tapa el líquido: a punto entero o a medio punto,
    // el tamaño más cerca de unos 36 pt (iPad 1, teléfono 1,5)
    { const obj = L(36) / 27, esc = [1, 1.5, 2, 2.5, 3].reduce((m, e) => (Math.abs(e - obj) < Math.abs(m - obj) ? e : m), 1);
      selloNivel(d, x + P.O + P.gap / 2, y + P.O * 0.93, esc, j.t);
      pistaTactil = rosetonToque(j, x + P.O + P.gap / 2, y + P.O * 0.93, 14 * esc, t);
      // los nombres del mundo esquivan también los lóbulos de abajo del rosetón
      const fondo = y + P.O * 0.93 + 19 * esc; if (fondo > P.orbes[1] + P.orbes[3]) hud.orbes = [P.orbes[0], P.orbes[1], P.orbes[2], fondo - P.orbes[1]]; }
    recursoClase(j, x, P.orbes[1] + P.orbes[3] + L(4), P.orbes[2] + L(60));
    if (!recoge) misionArriba(j);
    // (30 nov 2026) el cambio de arma también en el clásico: a la derecha de la misión, a la altura de su renglón de arriba
    // (`__armasClasicoViejo` lo quita, como antes)
    if (!sinArmas2() && !(window as any).__armasClasicoViejo && !recoge) { const r: Rect = [P.rastreo[0] + P.rastreo[2] + L(8), P.rastreo[1], P.B, P.B]; boton('armasBtn', r, () => glifoArmas(j, r), () => { cambiarArmas(j); }); }
  }

  // ---------------- arriba a la derecha: cinco botones y el minimapa
  if (recoge) filaRecogida(j, P, kj > 0.5, t);
  else {
    const ids: [string, () => void][] = [['pers', () => alternar('pers', 'izq')], ['inv', () => alternar('inv', 'der')], ['habs', () => alternar('habs', 'der')], ['mapa', () => { ui.mapa = !ui.mapa; }], ['menu', () => alternar('menu', 'izq')]];
    ids.forEach(([id, acc], i) => { const r: Rect = [P.botones[0] + i * (P.B + P.gap), P.botones[1], P.B, P.B]; boton('btn_' + id, r, () => {}, () => { acc(); Sonido.efecto('click'); if (filaAbierta()) abrirFila(false); }, false, false, ({ pers: 'personaje', inv: 'inventario', habs: 'habilidades', mapa: 'mapa', menu: 'menu' } as Record<string, string>)[id]); delete hud['btn_' + id]; });
    hud.botones = P.botones;
    if (d.puntosAtrib > 0 || d.puntosHab > 0) for (const [i, ok] of [[0, d.puntosAtrib > 0], [2, d.puntosHab > 0]] as [number, boolean][]) if (ok) if (hudPintado()) avisoPlaca([P.botones[0] + i * (P.B + P.gap), P.botones[1], P.B, P.B], t); else { ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ffd060' : '#a07020'; ctx.fillRect(P.botones[0] + i * (P.B + P.gap) + P.B - L(10), P.botones[1] + L(2), L(8), L(8)); }
    minimapa(P, false, kp > 0.5 || kj > 0.5);
  }

  // ---------------- abajo a la derecha: Golpe, el arco de habilidades y el interruptor
  {
    const hbI = habilidadDe(d.izq), arma = ARMA_CLASE[d.clase];
    // el ataque básico lleva el arma y el color de la clase
    const hbG = hbI.id === 'ataque' && arma ? ({ ...hbI, glifo: arma[0], color: arma[1] } as Habilidad) : hbI;
    const rG = circ(P.gx, P.gy, P.G);
    if (!P.orbV) rielArco(P.gx, P.gy, Math.hypot(P.habs[0][0] - P.gx, P.habs[0][1] - P.gy), P.S * 0.56, P.G / 2);
    // (la arcada) los vitrales están tallados en el marco: solo el ícono en su vidrio, y los nombres en sus tablillas
    const arc = !!P.arc, tb = (P as DispForja).tabla;
    boton('golpe', rG, (ap) => medallon(P.gx, P.gy, P.G, { id: 'golpe', hb: hbG, etiqueta: arc ? undefined : T('Golpe', 'Hit'), apretado: ap, principal: true, vitral: arc ? P.G * 0.345 : undefined }), () => { (ui as any).tactilHab = 'izq'; }, true, true);
    if (arc && tb) { nombreTablilla(T('Golpe', 'Hit'), tb.golpe[0], tb.golpe[1], d.nivel); nombreTablilla(T('Poder', 'Skill'), tb.poder[0], tb.poder[1], d.nivel); }
    habsArco(j).forEach((id, i) => {
      const [cx, cy] = P.habs[i], r = circ(cx, cy, P.S), clave = i === 0 ? 'poder' : 'hab' + i;
      if (!id) { boton(clave, r, (ap) => medallon(cx, cy, P.S, { apretado: ap, vitral: arc ? P.S * 0.36 : undefined }), () => alternar('habs', 'der'), true, true); return; }
      const hb = habilidadDe(id), n = hb.id === 'ataque' ? 1 : nivelHab(d, hb.id, h.c), costo = hb.id === 'ataque' ? 0 : costoMana(j, hb);
      const rc = h.recargas[hb.id] ?? 0;
      boton(clave, r, (ap) => medallon(cx, cy, P.S, { id: clave + hb.id, hb, apagado: n <= 0, etiqueta: i === 0 && !arc ? T('Poder', 'Skill') : undefined, vitral: arc ? P.S * 0.36 : undefined, apretado: ap, recarga: rc > 0 ? rc / (hb.recarga ?? 1) : 0, segundos: rc, falta: rc <= 0 && h.mana < costo ? costo : 0, furia: !!(hb as any).furia && h.furia < (hb as any).furia }),
        () => { if (i === 0) (ui as any).tactilHab = 'der'; else (ui as any).tactilHabId = id; }, true, true);
    });
    // agresivo o calmo: el mismo medallón, espada sobre rojo si ataca solo, escudo sobre acero si espera tu orden
    const ag = !!(d as any).agresivo, r = P.agresivo;
    boton('agresivo', r, (ap) => medallon(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2], { hb: { color: ag ? '#a02818' : '#3c4654', glifo: ag ? 'espada' : 'escudo' } as Habilidad, etiqueta: arc ? undefined : ag ? T('Agresivo', 'Aggressive') : T('Calmo', 'Calm'), vitral: arc ? r[2] * 0.36 : undefined, apretado: ap }), () => cambiarAgresivo(j), true, true);
  }

  // ---------------- abajo al centro: cinturón y experiencia
  {
    const tipos = tiposCinturon(d);
    for (let i = 0; i < 4; i++) {
      const r: Rect = (P as DispForja).celdas?.[i] ?? [P.cinturon[0] + i * (P.P + P.gap), P.cinturon[1], P.P, P.P], o = d.cinturon[i];
      if (P.orbV) { boton('poc' + i, r, (ap) => pocionForja(j, i, r, ap), () => { if (o) usarPocion(j, i); else Sonido.efecto('negado'); }, false, true); delete hud['poc' + i]; continue; }
      boton('poc' + i, r, () => {
        if (o) { icono(o, r[0] + L(4), r[1] + L(4), r[2] - L(8), r[3] - L(8)); texto('×' + cant(o), r[0] + r[2] - L(4), r[1] + r[3] - L(5), { alin: 'right', tam: Math.round(L(10)), color: '#e8dcc0' }); }
        else { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = COLOR_POCION[tipos[i]]; ctx.beginPath(); ctx.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      }, () => { if (o) usarPocion(j, i); else Sonido.efecto('negado'); }, false, false, '');
      delete hud['poc' + i];
    }
    hud.cinturon = P.cinturon;
    const x0 = xpPara(d.nivel), x1 = xpPara(d.nivel + 1), [xx, xy, xw, xh] = P.xp;
    if (!P.orbV) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(xx, xy, xw, xh); ctx.fillStyle = '#c0a040'; ctx.fillRect(xx, xy, xw * Math.max(0, Math.min(1, (d.xp - x0) / Math.max(1, x1 - x0))), xh); }
    hud.xp = P.xp;
  }

  // ---------------- el consejo de la primera vez: un cartel centrado que se cierra al tocarlo o a los 6 s
  // (el teléfono en pelea: ningún consejo encima de una pelea de jefe; `__movilPeleaViejo` lo deja salir como antes)
  if (cartel && kj > 0.5) { cartel = null; delete hud.cartel; }
  if (cartel) {
    const ts = (performance.now() - cartel.t0) / 1000;
    if (ts > 6) { cartel = null; delete hud.cartel; }
    else {
      // abajo al centro, encima del cinturón y entre la zona del pulgar y el arco: no tapa al héroe ni la misión
      // (los primeros 10 minutos: abajo al centro es donde está la pelea; va arriba, al centro, bajo la fila de botones, más chico, y se
      //  va solo a los 6 s o con el primer toque en cualquier lado, sin comerse el toque. `__consejoViejo` el de antes)
      const cv = !!(window as any).__consejoViejo || !!(window as any).__primeros10Viejo;
      // (28 dic 2026: los mensajes de la izquierda quedaban debajo de la tarjeta. Si le caen encima, la tarjeta baja a su lado izquierdo, debajo de ellos y sin tocar al héroe, y los sigue si se van yendo. `__consejoEncima` lo de antes)
      const y0 = P.botones[1] + P.B + L(10), mj = cv || (window as any).__consejoEncima ? undefined : hud.mensajes; if (mj && mj[1] + mj[3] > y0 - L(4) && mj[0] + mj[2] > W / 2 - L(160)) { const q = mj[1] + mj[3] + L(8); cartel.bajo = cartel.bajo === undefined ? q : cartel.bajo + (q - cartel.bajo) * 0.12; }
      const izq = P.m.l, der = cv ? Math.min(...P.habs.map(([hx]) => hx)) - P.S / 2 - L(10) : cartel.bajo ? W / 2 - L(26) : P.botones[0] - L(8);
      const tam = Math.round(L(cv ? 13 : 11)), w = Math.min(L(cv ? 360 : 300), der - izq), ls = TT(cartel.txt), lin = envolverT(ls, w - L(cv ? 28 : 20), tam);
      const hgt = Math.max(L(cv ? 44 : 30), lin.length * tam * 1.35 + L(cv ? 22 : 14)), x = cartel.bajo ? izq : Math.max(izq, Math.min(W / 2 - w / 2, der - w)), y = cv ? P.cinturon[1] - L(12) - hgt : Math.round(cartel.bajo ?? y0);
      if (!cv && ts > 0.3 && (E.clicIzq || E.izq)) { cartel = null; delete hud.cartel; }
      if (cv) hud.cartel = [x, y, w, hgt]; else delete hud.cartel;
      const a = Math.min(1, ts / 0.25, (6 - ts) / 0.5);
      if (cartel) {
        ctx.save(); ctx.globalAlpha = 0.88 * a; ctx.fillStyle = '#100c08'; ctx.fillRect(x, y, w, hgt); ctx.globalAlpha = a; ctx.strokeStyle = '#a08050'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, hgt);
        lin.forEach((l, i) => texto(l, x + w / 2, y + L(cv ? 14 : 9) + tam + i * tam * 1.35 - tam * 0.2, { alin: 'center', tam, color: '#e8dcc0' }));
        ctx.restore();
        if (cv && dentro(x, y, w, hgt)) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; cartel = null; delete hud.cartel; } }
      }
    }
  }

  // ---------------- joystick: aparece donde apoyas el pulgar, abajo a la izquierda, fuera de los botones
  {
    const zona = (x: number, y: number) => x < W * 0.42 && y > H * 0.38 && !Object.values(hud).some((r) => dentro(r[0], r[1], r[2], r[3]) && x >= r[0] && x <= r[0] + r[2]);
    // (29 dic 2026: la palanca tiene su propio dedo, `E.palanca`, y el puntero queda libre para la otra mano: se camina y se pega a la vez. Con el pulgar solo, los dos son el mismo dedo y todo va como siempre. `__unDedoViejo` lo de antes)
    const suyo = E.tactil && !(window as any).__unDedoViejo; E.zonaPalanca = zona; E.zonaT = performance.now(); if (!suyo && E.palanca) E.palanca = null;
    if (!joy && E.palanca?.viva && E.palanca.nueva) { E.palanca.nueva = false; joy = { x0: E.palanca.x, y0: E.palanca.y, activo: false, repath: 0 }; }
    else if (!(joy && suyo) && E.clicIzq && !ui.sobreUI && zona(E.x, E.y) && (E.izq || !suyo)) { joy = { x0: E.x, y0: E.y, activo: false, repath: 0 }; if (suyo && E.dedo !== undefined) { E.palanca = { id: E.dedo, x: E.x, y: E.y, viva: true, activa: false }; joy.espera = performance.now(); } }
    // (al apoyar el pulgar el héroe arrancaba un instante hacia el dedo antes de obedecerle: el toque se guarda hasta saber qué es. Si se levanta enseguida o se queda quieto, era un toque al suelo y vale; si se mueve, era la palanca)
    if (joy?.espera && E.palanca && E.dedo === E.palanca.id) { if (!E.palanca.viva) { if (!joy.activo) { E.x = joy.x0; E.y = joy.y0; E.clicIzq = true; ui.sobreUI = false; } joy.espera = 0; } else if (performance.now() - joy.espera > 260 && !joy.activo) { joy.espera = 0; E.clicIzq = true; } else { E.clicIzq = false; ui.sobreUI = true; } }
    const pal = suyo ? E.palanca : null, viva = pal ? pal.viva : E.izq, jx = pal ? pal.x : E.x, jy = pal ? pal.y : E.y;
    // al soltar no se clava: da el último medio paso frenando
    if (joy && !viva) { frenaJoy(j); E.palanca = null; } else if (!joy && pal && !pal.viva) E.palanca = null;
    // (30 nov 2026) el aguante con la palanca suelta: mientras no está lleno, su aro tenue queda donde estuvo el pulgar
    // (o en la zona del pulgar si todavía no se usó), así se ve también al caminar tocando el suelo. `__aguanteTactilViejo`
    if (!joy?.activo && !(window as any).__aguanteTactilViejo) {
      const cx = joyUlt?.[0] ?? Math.max(P.m.l + L(60), W * 0.16), cy = joyUlt?.[1] ?? H * 0.72;
      ctx.save(); ctx.globalAlpha = 0.7; aguanteAro(j, cx, cy, L(26), t); ctx.restore();
      // (29 dic 2026) en el iPad la palanca se asoma en reposo donde va el pulgar: si no, nadie sabe que está. A los tres segundos de usarla vuelve de a poco. `__palancaEscondida` la quita
      if (suyo && !joy && !esTelefono() && !(window as any).__palancaEscondida) { const a = 0.34 * Math.min(1, Math.max(0, (performance.now() - usoPal - 3000) / 1200)); if (a > 0.01) pintaPalanca(j, cx, cy, cx, cy, L(48), false, t, a); }
      { const a = fraccionAguante(j); if (a.k < 0.999 || a.agotado) (window as any).__aguanteVistoT = performance.now(); }
    }
    if (joy) {
      const dx = jx - joy.x0, dy = jy - joy.y0, dd = Math.hypot(dx, dy), rad = L(48);
      // (responde al primer movimiento del pulgar: 8 puntos, no 14)
      if (!joy.activo && dd > L(8)) { joy.activo = true; h.objetivo = null; }
      if (joy.activo) {
        usoPal = performance.now(); joyUlt = [joy.x0, joy.y0]; if (pal) pal.activa = true; const otro = !!pal && E.dedo !== pal.id; /* (el puntero es de la otra mano) */ if (!otro) ui.sobreUI = true;
        // (movimiento vivo: la cuenta va por el reloj y no por cuadros a 60: con el teléfono a 30 cuadros el rumbo se rehacía cada 0,16 s
        //  y el héroe tardaba el doble en seguir al pulgar. `__palancaVieja` lo de antes)
        { const ah = performance.now(), w = window as any; joy.repath -= w.__palancaVieja || w.__movVivoViejo ? 1 / 60 : Math.min(0.1, Math.max(0, (ah - (w.__joyT ?? ah)) / 1000)); w.__joyT = ah; }
        // la palanca es sensible a cuánto la empujas: hasta el anillo de adentro camina, pasado el anillo corre
        // (con un poco de holgura para que no cambie de paso a cada rato justo en el borde)
        { const kk = dd / rad; if (h.correr ? kk < 0.56 : kk > 0.66) h.correr = !h.correr; }
        // (la otra mano pidió un golpe: el héroe llega, pega, y enseguida vuelve a llevarlo el pulgar)
        if (joy.repath <= 0 && dd > L(5) && !(pal && h.objetivo && !h.objetivo.muerto)) {
          joy.repath = 0.08;
          // la dirección en pantalla, llevada al mundo desde donde está el héroe
          // la palanca es analógica: el héroe va hacia donde apuntas, no solo en ocho rumbos
          const a = Math.atan2(dy, dx);
          if (!(window as any).__palancaPisa) { rumboPalanca(j, Math.cos(a), Math.sin(a)); (h as any).palancaT = j.t; } else {
          const [hx, hy] = aPant(h.x, h.y);
          const [wx, wy] = aMundo(hx + Math.cos(a) * 140, hy + Math.sin(a) * 140);
          caminarA(j, wx, wy); (h as any).palancaT = j.t; // (movimiento vivo: con la palanca el rumbo sigue al pulgar sin la holgura del clic, ver `marchaHeroe`)
          // (tanda 3: el camino de la grilla termina en el medio de la casilla del destino, y el destino corre con el héroe: el rumbo
          //  saltaba hasta 6° a cada casilla y, en diagonal, temblaba entre dos rumbos. Con la línea libre va derecho al punto del
          //  pulgar. `__palancaRumboViejo` lo de antes)
          if (!(window as any).__palancaRumboViejo && !(window as any).__movil3Viejo && lineaPasable(j.zona, h.x, h.y, wx, wy)) h.camino = [[wx, wy]];
          }
        }
        const k = Math.min(1, dd / rad), kx = joy.x0 + (dx / (dd || 1)) * rad * k, ky = joy.y0 + (dy / (dd || 1)) * rad * k;
        pintaPalanca(j, joy.x0, joy.y0, kx, ky, rad, h.correr, t, 1);
      }
    }
  }
  // la pista del rosetón (tocado), encima de todo lo del HUD
  if (pistaTactil) { pistaTactil(); pistaTactil = null; }
}

/**
 * (30 nov 2026) El rosetón del nivel se toca: abre la misma pista que en PC (el nombre con su título, el nivel y la
 * experiencia) unos 5 s; otro toque la cierra. Con título, una brasa chica late junto al rosetón. `__tituloTactilViejo` lo
 * deja como antes (sin toque ni brasa). Devuelve lo que se dibuja al final del HUD (la pista va encima de todo).
 */
let pistaT = -99, pistaTactil: (() => void) | null = null;
function rosetonToque(j: Juego, cx: number, cy: number, rr: number, t: number): (() => void) | null {
  if ((window as any).__tituloTactilViejo) return null;
  const d = j.heroe.d, r = Math.max(rr, L(22)), rect: Rect = [cx - r, cy - r, r * 2, r * 2];
  hud.roseton = rect; toques.push({ id: 'roseton', r: rect });
  if (Math.hypot(E.x - cx, E.y - cy) <= r) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; const ah = performance.now(); pistaT = ah - pistaT < 5000 ? -99 : ah; Sonido.efecto('click'); } }
  if (tituloDe(d)) {
    // la brasa del título: un rombo de pixel arriba a la derecha del rosetón, que respira
    const q = Math.max(2, Math.round(L(3.5))), bx = Math.round(cx + rr * 0.95), by = Math.round(cy - rr * 0.95), a = 0.65 + 0.35 * Math.sin(t * 3.1);
    ctx.save(); ctx.fillStyle = '#1a0c06'; ctx.beginPath(); ctx.moveTo(bx, by - q - 1); ctx.lineTo(bx + q + 1, by); ctx.lineTo(bx, by + q + 1); ctx.lineTo(bx - q - 1, by); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#ff9040'; ctx.beginPath(); ctx.moveTo(bx, by - q); ctx.lineTo(bx + q, by); ctx.lineTo(bx, by + q); ctx.lineTo(bx - q, by); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(bx - 1, by - 1, 2, 2); ctx.restore();
  }
  if (performance.now() - pistaT >= 5000) return null;
  // (la arcada: la Marca está al centro, debajo del héroe; la pista va a su izquierda, sobre el arbotante, y no tapa la pelea)
  const P = disposicion();
  if (P.arc) return () => tooltip(lineasNivel(d), cx - L(170), cy + r * 0.6);
  return () => tooltip(lineasNivel(d), cx, cy - r);
}
(window as any).__pistaTactil = () => performance.now() - pistaT < 5000;

/** La misión en curso (arriba a la izquierda, debajo de los orbes o, con el HUD forjado, en la esquina). */
function misionArriba(j: Juego) {
  const P = disposicion(), r = rumboMision(j);
  if (!r) return;
  const [rx, ry, rw, rh0] = P.rastreo, extra = r.paso && !(window as any).__sinRumbo ? Math.max(L(13), 12) : 0, rh = rh0 + extra;
  if (hudPintado()) { const k = Math.max(L(0.84), 0.78); hud.rastreo = [rx, ry, rw, misionPintada(rx + L(2), ry + L(2), rw, k, r.nombre, r.objetivo, r.vuelve, extra ? r.paso! : null)]; return; }
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(rx, ry, rw, rh); ctx.restore();
  texto(r.nombre, rx + L(6), ry + Math.max(L(13), 12), { tam: Math.max(10, Math.round(L(11))), color: '#ffd080', max: rw - L(10) });
  texto(r.objetivo, rx + L(6), ry + Math.max(L(28), 25), { tam: Math.max(9, Math.round(L(10))), color: r.vuelve ? '#80ff80' : '#d8c8a0', max: rw - L(10) });
  if (extra) texto(r.paso!, rx + L(6), ry + Math.max(L(28), 25) + extra, { tam: Math.max(9, Math.round(L(10))), color: '#a8c0d8', max: rw - L(10) });
  hud.rastreo = [rx, ry, rw, rh];
}
/** Dónde poner la barra del jefe sin pisar los botones de arriba (en táctil). */
export function rectJefeTactil(w: number, h: number): Rect {
  const P = disposicion();
  // (el teléfono en pelea: con el jefe despierto la fila de arriba se recoge y el dintel va ancho y centrado, con el nombre entero; antes
  //  iba apretado entre el botón de armas y el de personaje y se leía «jaldur, el Rey de Escarcha»)
  if (kJefe() > 0.5 && recogeAca()) { const lado = P.m.l + P.B + P.gap, ancho = Math.min(w, W - 2 * lado); return [W / 2 - ancho / 2, P.m.t, ancho, h * (ancho / w)]; }
  const izq = P.orbes[0] + P.orbes[2] + L(10), der = P.botones[0] - L(10);
  const ancho = Math.min(w, der - izq), x = Math.max(izq, Math.min(W / 2 - ancho / 2, der - ancho));
  return [x, P.m.t, ancho, h * (ancho / w)];
}
/** El minimapa redondo (o null si está escondido). */
export const miniTactil = (): { cx: number; cy: number; r: number } | null => { if (!esTelefono() || movilViejo()) { if (miniOculto) return null; const P = disposicion(); return { cx: P.mini[0] + P.R, cy: P.mini[1] + P.R, r: P.R }; } const r = miniRect; return r ? { cx: r[0] + r[2] / 2, cy: r[1] + r[3] / 2, r: r[2] / 2 } : null; };
