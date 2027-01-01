// Fuera del juego: intro, menú principal, elegir y crear héroe, opciones y pantalla de carga.
import { spriteVesperio } from '../datos/vesperio';
import { laminaClase, precargarArteClases } from './arte_clase';
import { tituloDe } from '../juego/titulos';
import { cartaApagada, etiquetaApagada, vigiliaApagada } from './reglas_ui';
import { sinExtremo } from '../juego/cadaveres';
import { cuadrosDeFirma, retratoVivo, retratoB, RETRATO_K } from '../motor/pintor';
import { equipoVisual, equipoDibujo, firmaVisual, cuerpoDe } from '../juego/heroe';
import { abrirExportar, abrirImportar, abrirCopias } from './traslado';
import { renglonMenu, abrirInstalar, instalada } from '../nucleo/instalar';
import { avanceSinRed, ayudaSinRed, dichoSinRed, mideSinRed, sinRed, tocaSinRed } from '../nucleo/sin_red';
import { viejo4 } from './movil4';
import { acc } from '../nucleo/accesible';
import { lab, hayGPU } from '../render/luz_gpu';
import { fijarImagen, cineGL } from '../render/cine_gl';
import { prefsRecoger } from '../juego/mundo';
import { barrasVida } from '../render/barras_vida';
import { PRUEBA, modoAnim, fijarModoAnim } from '../prueba';
import { taller, viejo3 } from './movil3';
/** (tanda 3) Opciones sin lo del taller: el modo A o B, los nombres técnicos; con `?taller` o `__opcionesTallerViejo` como antes */
const sinTaller = () => !taller() && !viejo3('__opcionesTallerViejo');
import { ctx, W, H, E, RES, ESCALA, SEGURO, vistaActual, fijarVista, fijarHud, ajustar, modoHud } from '../nucleo/lienzo';
import { texto, T, TT, IDI, boton, dentro, envolver, TITULO, fijarIdioma, anotarToque, DEDO } from './comun';
import { textoGotico, gotica, medirGotico } from './texto_gotico';
import { cuadrosHeroe, cuadrosPiso, variantePiso, cuadrosRetrato, RETRATO_ALTO, objetoMeta, dibujar, dibujarTenido, cuadrosMonstruo } from '../motor/assets';
import { generarPaisaje, type MapaGotico } from '../../../src/engine/gotico/index';
import { CLASES, nombreClaseDe } from '../datos/clases';
import { INTRO, ENTREACTO, REVELACION, OPCIONES_BRASA, TRAS_ELEGIR, type FinalElegido } from '../mundo/actos';
import { EPILOGOS, type Final } from '../mundo/decisiones';
import { siguienteCiclo, type DatosHeroe } from '../juego/heroe';
import { R, rng } from '../nucleo/azar';
import { Sonido } from '../audio/sonido';
import { vozOpciones } from '../audio/voz';
import { dibujarPortada, tituloFijo, dibujarCarta, prepararCarta } from './portada';
import { avivarNombre } from './nombre_vivo';
import { cargaForja } from './barra_forja';
import { catedralPant } from './portada_pixel';
import { ilustrada } from './portada_ilustrada';
import { brasaRenglon } from './brasa_menu';
import { heroeVigilia, heroeCarta, brasaCanto, forjaNueva, vigiliaVieja, infoVigilia, medidasVigilia } from './vigilia';
import { FICHA } from './seleccion';
import { rasterGotico, puntoGotico } from './letra_gotica';
import { pegarGotico } from './letra_forjada';
import { herraje, dibujarHerraje } from './menu_forja';
import { opcionesForja, precalentarOpciones, type ItemOpc } from './opciones_forja';
import { menusViejos, pegar as pegarForja, zocalo, nicho, selloCaliente, dibujarPanel } from './forja_menu';
export { reiniciarOpciones } from './opciones_forja';

/** Las tres caras del HUD, en el orden de la fila de Opciones. */
const HUDS = ['roseton', 'forjado', 'clasico'] as const;
export interface Opciones { /** (página del acto en 3D, PC) el doble de detalle por figura */ detalle3d?: 'fino'; /** (página del acto en 3D, PC) el tamaño del puntero; sin el campo, el mediano */ puntero?: 'chico' | 'grande'; general: number; musica: number; efectos: number; horror: number; idioma: 0 | 1; brillo: number; vista?: number; temblor?: number; destellos?: 0 | 1; luz?: 0 | 1; /** la luz avanzada la prendió el jugador a mano: la guardia no se la apaga */ luzElegida?: 1; recogerEquipo?: 0 | 1; /** el HUD: sin el campo (o 'forja') el Rosetón, 'forjado' el forjado del 20 nov, 'clasico' la barra de siempre */ hud?: 'forja' | 'forjado' | 'clasico'; /** barras de vida sobre los enemigos (sin el campo: 'pelea') */ barras?: 'siempre' | 'pelea' | 'nunca'; /** volumen de la voz del héroe, 0 a 1 (0 sin voz; sin el campo 0,8) */ voz?: number; /** la imagen: 'cine' (la tubería de la tarjeta, render/cine_gl.ts) o, sin el campo, la clásica */ imagen?: 'clasica' | 'cine' }
export const opciones: Opciones = { general: 0.8, musica: 0.6, efectos: 0.8, horror: 0.8, idioma: 0, brillo: 1, temblor: 1, destellos: 0 };
/** ¿Es la página del acto en 3D? */
const EN3D = !!(globalThis as any).__acto3d; const fijarDetalle3d = () => { if (EN3D) (globalThis as any).__fino3d = opciones.detalle3d === 'fino' ? 2 : 1; };
const fijarAcc = () => { fijarDetalle3d(); acc.temblor = Math.max(0, Math.min(1, opciones.temblor ?? 1)); acc.destellos = opciones.destellos ? 0.3 : 1; lab.on = hayGPU && (opciones.luz ?? 1) === 1; fijarImagen(opciones.imagen); prefsRecoger.equipo = opciones.recogerEquipo === 1; barrasVida.modo = opciones.barras === 'siempre' ? 0 : opciones.barras === 'nunca' ? 2 : 1; vozOpciones.vol = Math.max(0, Math.min(1, opciones.voz ?? 0.8)); };
export function cargarOpciones() { try { Object.assign(opciones, JSON.parse(localStorage.getItem('marca.opciones') ?? '{}')); } catch { /* nada */ } fijarIdioma(opciones.idioma); aplicarVolumen(); fijarAcc(); }
export function guardarOpciones() { fijarAcc(); try { localStorage.setItem('marca.opciones', JSON.stringify(opciones)); } catch { /* nada */ } }
export const aplicarVolumen = () => Sonido.volumen(opciones.general, opciones.musica, opciones.efectos, opciones.horror ?? 0.8);

// ------------------------------------------------------------------ escenas pintadas con los assets (para intro y menú)
interface Escena { mapa: MapaGotico; seed: number }
const escenas = new Map<string, Escena>();
function escena(id: string, seed = 3): Escena { const k = id + seed; let e = escenas.get(k); if (!e) { e = { mapa: generarPaisaje(id, seed), seed }; escenas.set(k, e); } return e; }
function pintarMapa(m: MapaGotico, camX: number, camY: number, t: number, extra?: (aP: (x: number, y: number) => [number, number]) => { prof: number; draw: () => void }[], zoom = 1) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  const aP = (x: number, y: number): [number, number] => [(x - y) * 16 - camX + W / 2, (x + y) * 8 - camY + H / 2];
  const f25 = Math.floor(t * 25);
  for (let by = 0; by < m.alto; by++) for (let bx = 0; bx < m.ancho; bx++) {
    const p = m.pisos[by * m.ancho + bx]; if (!p) continue;
    const fs = cuadrosPiso(p.id, variantePiso(p.id, p.v, bx, by)); if (!fs.length) continue;
    const [px, py] = aP(bx * 5 + 2.5, by * 5 + 2.5); dibujar(ctx, fs[Math.floor(f25 / 4) % fs.length], px, py);
  }
  const items: { prof: number; draw: () => void }[] = [];
  for (const o of m.objetos) {
    if (sinPortal && o.id.includes('portal')) continue;
    const meta = objetoMeta(o.id, o.v); if (!meta || !meta.f.length) continue;
    const [px, py] = aP(o.cx + 0.5, o.cy + 0.5);
    items.push({ prof: o.cx + o.cy, draw: () => dibujar(ctx, meta.f[Math.floor(f25 / meta.t) % meta.f.length], px, py) });
  }
  if (extra) items.push(...extra(aP));
  items.sort((a, b) => a.prof - b.prof);
  for (const i of items) i.draw();
  ctx.restore();
  return aP;
}
function oscuridad(k: number, luces: [number, number, number][] = []) {
  ctx.save();
  const c = document.createElement('canvas'); void c;
  ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of luces) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,120,40,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.restore();
}
function vineta() { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const gotas = Array.from({ length: 140 }, () => ({ x: R(), y: R(), v: 0.6 + R() * 0.6 }));
function lluvia(t: number, k = 1) {
  ctx.strokeStyle = `rgba(150,160,190,${0.3 * k})`; ctx.beginPath();
  for (const g of gotas) { const y = ((g.y + t * g.v * 1.2) % 1) * H, x = ((g.x - t * 0.12 * g.v) % 1 + 1) % 1 * W; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 14); }
  ctx.stroke();
}
function brasas(t: number, n = 40, sube = true) {
  const r = rng(7);
  for (let i = 0; i < n; i++) { const x = r() * W, v = 20 + r() * 50, y = ((r() * H - (sube ? t * v : -t * v)) % H + H) % H; ctx.fillStyle = r() < 0.5 ? '#ff8030' : '#ffd060'; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i)); ctx.fillRect(x + Math.sin(t + i) * 10, y, 2, 2); }
  ctx.globalAlpha = 1;
}
/** El título que se enciende. k de 0 a 1; `forja` 0..1 para que las brasas formen las letras (intro). */
/** El título: el de letras forjadas de la Forja si ya llegó (salvo la intro, donde las brasas forman las letras viejas). */
export function logo(x: number, y: number, k: number, _t: number, tam = 54, _forja?: number) { tituloFijo(x, y, Math.min(W * 0.62, tam * 10.5, (H * 0.42) / 0.6), k); }

// ------------------------------------------------------------------ intro
// Cinemática por tomas: cada una con su cámara (paneo, zoom lento, sacudida), luz que titila y ceniza.
const SPRITE_OZMAREN = 'jefe_ozmaren';
const TOMAS: { dur: number; dibujar: (t: number, k: number) => void; lineas: number[] }[] = [];
let tomasListas = false;
const suave = (u: number) => u * u * (3 - 2 * u);
const titila = (t: number, s = 0) => 0.9 + Math.sin(t * 11 + s) * 0.04 + Math.sin(t * 23 + s * 2) * 0.03 + (R() - 0.5) * 0.03;
let sacudir = 0;
const ceniza = Array.from({ length: 120 }, () => ({ x: R(), y: R(), v: 0.3 + R() * 0.7, s: R() }));
function lluviaCeniza(t: number, k = 1, brasa = 0.25) {
  for (const c of ceniza) {
    const y = ((c.y + t * c.v * 0.06) % 1) * H, x = (((c.x + Math.sin(t * 0.7 + c.s * 9) * 0.01 - t * 0.012 * c.v) % 1) + 1) % 1 * W;
    const viva = c.s < brasa;
    ctx.globalAlpha = k * (viva ? 0.5 + 0.5 * Math.sin(t * 4 + c.s * 30) : 0.55);
    ctx.fillStyle = viva ? '#ff9040' : '#8a8478';
    ctx.fillRect(x, y, viva ? 2 : 2 + c.v, viva ? 2 : 1.5);
  }
  ctx.globalAlpha = 1;
}
function camara(f: () => void, zoom: number, cx = W / 2, cy = H / 2) {
  ctx.save();
  if (sacudir > 0) ctx.translate((R() - 0.5) * sacudir * 14 * acc.temblor, (R() - 0.5) * sacudir * 10 * acc.temblor);
  ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  f(); ctx.restore();
}
function destello(k: number, c = '255,240,210') { if (k <= 0) return; ctx.fillStyle = `rgba(${c},${Math.min(1, k)})`; ctx.fillRect(0, 0, W, H); }
function cielo(t: number, rojo: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${8 + rojo * 70},${6 + rojo * 12},${14})`); g.addColorStop(1, '#020203');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(3); for (let i = 0; i < 180; i++) { ctx.fillStyle = `rgba(255,255,255,${(0.15 + r() * 0.6) * (1 - rojo * 0.6) * (0.7 + 0.3 * Math.sin(t * 2 + i))})`; ctx.fillRect(r() * W, r() * H * 0.75, 1, 1); }
  // nubes bajas que toman el color de la brasa
  const rn = rng(9);
  for (let i = 0; i < 9; i++) { const x = ((rn() * W * 1.4 + t * (8 + i * 2)) % (W * 1.4)) - W * 0.2, y = H * (0.12 + rn() * 0.35), rr = 120 + rn() * 160; const g2 = ctx.createRadialGradient(x, y, 0, x, y, rr); g2.addColorStop(0, `rgba(${30 + rojo * 160},${20 + rojo * 40},${30},${0.35})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}
function abadiaSilueta(x: number, y: number, k: number, ventanas: number, t: number) {
  ctx.fillStyle = '#030203';
  ctx.fillRect(x - 90 * k, y - 60 * k, 180 * k, 60 * k);
  for (const [dx, w, h] of [[-80, 26, 120], [54, 26, 140], [-14, 30, 90]] as [number, number, number][]) {
    ctx.fillRect(x + dx * k, y - h * k, w * k, h * k);
    ctx.beginPath(); ctx.moveTo(x + (dx - 4) * k, y - h * k); ctx.lineTo(x + (dx + w / 2) * k, y - (h + 50) * k); ctx.lineTo(x + (dx + w + 4) * k, y - h * k); ctx.fill();
  }
  ctx.fillStyle = `rgba(255,170,70,${ventanas * titila(t)})`;
  for (const [dx, dy] of [[-72, 80], [-72, 50], [62, 100], [62, 70], [-6, 60], [-40, 30], [30, 30]]) ctx.fillRect(x + dx * k, y - dy * k, 4 * k, 9 * k);
}
function suelo(rojo: number) {
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 16) ctx.lineTo(x, H * 0.8 - Math.sin(x * 0.01) * 26 - Math.sin(x * 0.031) * 10); ctx.lineTo(W, H); ctx.fill();
  if (rojo > 0) { const g = ctx.createLinearGradient(0, H * 0.7, 0, H); g.addColorStop(0, `rgba(255,90,20,${rojo * 0.25})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3); }
}
interface Chispa { x: number; y: number; vx: number; vy: number; t: number; d: number; c: string }
const chispasIntro: Chispa[] = [];
function chispasPaso(dt: number) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = chispasIntro.length - 1; i >= 0; i--) { const c = chispasIntro[i]; c.t += dt; if (c.t > c.d) { chispasIntro.splice(i, 1); continue; } c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 90 * dt; ctx.globalAlpha = 1 - c.t / c.d; ctx.fillStyle = c.c; ctx.fillRect(c.x, c.y, 2, 2); }
  ctx.restore();
}
let ultT = 0;
function armarTomas() {
  if (tomasListas) return; tomasListas = true;
  const T0 = (dur: number, lineas: number[], f: (t: number, k: number) => void) => TOMAS.push({ dur, dibujar: f, lineas });
  // 1: el valle al anochecer, la cámara baja despacio
  T0(8, [0], (t, k) => { const m = escena('bosque', 5).mapa; camara(() => pintarMapa(m, 10 + t * 16, 290 + t * 5, t, undefined, 1.6 + suave(k) * 0.35), 1); oscuridad(0.25 + k * 0.1); lluvia(t, 0.5); });
  // 2: la abadía y los monjes, velas que titilan
  T0(9, [1], (t, k) => {
    const m = escena('catedral', 2).mapa;
    camara(() => pintarMapa(m, -60 + t * 12, 330 - t * 6, t, (aP) => [0, 1, 2].map((i) => { const [x, y] = aP(9 + i * 3, 12); return { prof: 21 + i * 3, draw: () => dibujar(ctx, cuadrosMonstruo('cultista', 'quieto', 's')[Math.floor(t * 5 + i) % 4], x, y) }; }), 1.7 + k * 0.2), 1);
    oscuridad(0.58, [[W * 0.3, H * 0.5, 170 * titila(t)], [W * 0.7, H * 0.45, 160 * titila(t, 2)]]);
  });
  // 3: el voto, empuje lento hacia la vela
  T0(7, [2], (t, k) => { const m = escena('catedral', 7).mapa; camara(() => pintarMapa(m, 60 - t * 6, 340, t, undefined, 1.8 + suave(k) * 0.5), 1); oscuridad(0.76, [[W / 2, H / 2, 200 * titila(t)]]); });
  // 4: el cielo se abre y la brasa cae como un meteoro sobre la abadía
  T0(13, [3, 4], (t) => {
    const dt = Math.max(0, t - ultT); ultT = t;
    const rojo = Math.min(1, Math.max(0, (t - 2) / 3));
    const impacto = 9.6, u = Math.min(1, Math.max(0, (t - 3.6) / (impacto - 3.6)));
    const ax = W * 0.46, ay = H * 0.66;
    const zoom = 1 + suave(Math.min(1, t / impacto)) * 0.22;
    if (t >= impacto && t - dt < impacto) { sacudir = 1.6; Sonido.efecto('explosion', { vol: 1 }); Sonido.efecto('trueno', { vol: 1 }); for (let i = 0; i < 120; i++) { const a = -Math.PI * R(); chispasIntro.push({ x: ax, y: ay - 40, vx: Math.cos(a) * (80 + R() * 260), vy: Math.sin(a) * (120 + R() * 240), t: 0, d: 1 + R() * 2, c: R() < 0.5 ? '#ffb040' : '#ff5010' }); } }
    sacudir = Math.max(0, sacudir - dt * 0.8);
    camara(() => {
      cielo(t, rojo);
      // la grieta en el cielo
      if (t > 2) { const kk = Math.min(1, (t - 2) / 1.5); ctx.strokeStyle = `rgba(255,140,50,${0.7 * kk})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.8, 0); for (let i = 1; i < 7; i++) ctx.lineTo(W * 0.8 + Math.sin(i * 7) * 22, H * 0.035 * i * kk); ctx.stroke(); }
      // la brasa: cae acelerando con su estela
      if (t > 3.6 && t < impacto) {
        const e = u * u, x = W * 0.8 + (ax - W * 0.8) * e, y = H * 0.02 + (ay - 40 - H * 0.02) * e;
        const dx = ax - W * 0.8, dy = ay - 40 - H * 0.02, L = Math.hypot(dx, dy);
        for (let i = 0; i < 40; i++) { const v = i / 40, l = (40 + 260 * u) * v; ctx.fillStyle = `rgba(255,${120 + v * 100},${40 + v * 40},${(1 - v) * 0.55})`; ctx.beginPath(); ctx.arc(x - (dx / L) * l + Math.sin(t * 30 + i) * 2 * v, y - (dy / L) * l, 9 * (1 - v) + 1, 0, Math.PI * 2); ctx.fill(); }
        const g = ctx.createRadialGradient(x, y, 0, x, y, 90 + u * 60); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(0.15, 'rgba(255,150,50,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300);
        if (R() < 0.8) chispasIntro.push({ x, y, vx: (R() - 0.5) * 60, vy: -R() * 40, t: 0, d: 0.6 + R() * 0.6, c: '#ffa040' });
      }
      abadiaSilueta(ax, ay, 1.1, t < impacto ? 0.7 : 0, t);
      if (t >= impacto) {
        const q = t - impacto;
        // onda expansiva y la abadía ardiendo
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255,170,80,${Math.max(0, 0.8 - q * 0.5)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ax, ay, 60 + q * 420, 18 + q * 120, 0, 0, Math.PI * 2); ctx.stroke();
        const g = ctx.createRadialGradient(ax, ay - 50, 0, ax, ay - 50, 260 * titila(t)); g.addColorStop(0, 'rgba(255,170,60,0.75)'); g.addColorStop(0.4, 'rgba(255,70,20,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(ax - 300, ay - 320, 600, 500);
        ctx.restore();
      }
      suelo(t >= impacto ? 1 : rojo * 0.4);
      chispasPaso(dt);
    }, zoom, ax, ay - 60);
    if (t >= impacto) destello(1 - (t - impacto) / 0.7);
  });
  // 5: el claustro y la brasa en el piso; campanas que doblan solas
  T0(8, [5], (t, k) => {
    const m = escena('catedral', 11).mapa; sacudir = t < 0.8 ? 0.6 : Math.max(0, sacudir - 0.01);
    camara(() => pintarMapa(m, 0, 300 + t * 3, t, undefined, 2.1 - suave(k) * 0.25), 1);
    oscuridad(0.72, [[W / 2, H * 0.55, 230 * titila(t)]]);
    const g = ctx.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, 46 * titila(t, 3)); g.addColorStop(0, 'rgba(255,230,140,1)'); g.addColorStop(0.3, 'rgba(255,100,20,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 50, H * 0.55 - 50, 100, 100);
    if (Math.floor(t * 0.6) !== Math.floor((t - 1 / 60) * 0.6)) Sonido.efecto('campana', { vol: 0.8 });
    lluviaCeniza(t, Math.min(1, t / 3), 0.3);
  });
  // 6: los muertos se levantan bajo la ceniza
  T0(8, [6], (t, k) => {
    const m = escena('cementerio', 4).mapa;
    camara(() => pintarMapa(m, 20 + t * 7, 320, t, (aP) => [[8, 10], [13, 9], [16, 14], [10, 15]].map(([x, y], i) => { const [px, py] = aP(x, y); const fs = cuadrosMonstruo('zombi', t > 2 + i ? 'caminar' : 'morir', 's'); const f = t > 2 + i ? Math.floor(t * 8) % 8 : Math.max(0, fs.length - 1 - Math.floor((t - i * 0.5) * 4 * (fs.length / 8))); return { prof: x + y, draw: () => dibujar(ctx, fs[Math.max(0, Math.min(fs.length - 1, f))], px, py) }; }), 1.8 + k * 0.15), 1);
    oscuridad(0.62); lluviaCeniza(t, 1, 0.15);
  });
  // 7: los sobrevivientes alrededor del fuego
  T0(7, [7], (t, k) => { const m = escena('campamento', 6).mapa; camara(() => pintarMapa(m, 70 - t * 9, 380, t, undefined, 1.75 + k * 0.15), 1); oscuridad(0.5, [[W / 2, H / 2, 260 * titila(t)]]); lluviaCeniza(t, 0.8, 0.4); });
  // 8: tú. Las ocho clases en silueta, la luz del fuego las va encendiendo
  T0(9, [8], (t, k) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const paso = Math.min(130, W / 9), pan = (0.5 - suave(k)) * paso * 0.8;
    const esc = Math.min(0.9, H / 520);
    CLASES.forEach((c, i) => {
      const ret = cuadrosRetrato(c.id, 2); const q = ret.length ? ret[cuadroPresentar(t + 40 - i * 0.9, ret.length, 6.2)] : cuadrosHeroe(c.id, 'quieto', 's')[0];
      const x = W / 2 + (i - 3.5) * paso + pan, y = H * 0.74 + (i % 2) * 14;
      const a = Math.min(1, Math.max(0, (t - i * 0.3) / 1.2));
      const luz = Math.min(1, Math.max(0, (t - 3 - i * 0.25) / 2));
      ctx.globalAlpha = a; dibujarTenido(ctx, q, x, y, '#000', 1 - luz * 0.75, ret.length ? Math.max(1, Math.round((esc * 240 * RES) / RETRATO_ALTO)) / RES : esc * 2); ctx.globalAlpha = 1;
    });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(W / 2, H * 0.85, 0, W / 2, H * 0.85, 360 * titila(t)); g.addColorStop(0, 'rgba(255,100,30,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    brasas(t, 50); lluviaCeniza(t, 0.6, 0.5);
  });
  // 9: en el fondo del pozo algo abre los ojos. Relámpagos que dejan ver la silueta de Ozmaren
  T0(10, [9], (t) => {
    const dt = Math.max(0, t - ultT); ultT = t;
    const flashes = [2.2, 3.1, 6];
    let luz = 0; for (const f of flashes) if (t > f) luz = Math.max(luz, Math.max(0, 1 - (t - f) / (f === 6 ? 1.2 : 0.25)));
    if (flashes.some((f) => t >= f && t - dt < f)) { Sonido.efecto(t > 5 ? 'rugido_jefe' : 'trueno', { vol: 1 }); sacudir = t > 5 ? 1.4 : 0.4; }
    sacudir = Math.max(0, sacudir - dt);
    camara(() => {
      ctx.fillStyle = '#030102'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W / 2, H * 0.95, 0, W / 2, H * 0.95, H * 0.8); g.addColorStop(0, `rgba(120,20,5,${0.5 + Math.sin(t * 2) * 0.1})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const fs = cuadrosMonstruo(SPRITE_OZMAREN, 'quieto', 's'); const q = fs[Math.floor(t * 4) % Math.max(1, fs.length)];
      const esc = Math.min(2.6, (H * 0.8) / Math.max(1, q?.h ?? 200)), x = W / 2, y = H * 0.92;
      if (q) {
        dibujarTenido(ctx, q, x, y, '#000', 1 - luz * 0.5, esc);
        if (luz > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = luz * 0.5; dibujarTenido(ctx, q, x, y, '#ff5020', 1, esc); ctx.restore(); }
        // los ojos, siempre encendidos desde que despierta
        if (t > 4.4) { const o = Math.min(1, (t - 4.4) / 0.6), ey = y - q.ay * esc * 0.53; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const dx of [-11, 11]) { const gg = ctx.createRadialGradient(x + dx * esc, ey, 0, x + dx * esc, ey, 18); gg.addColorStop(0, `rgba(255,220,120,${o})`); gg.addColorStop(0.3, `rgba(255,90,20,${o * 0.8})`); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.fillRect(x + dx * esc - 18, ey - 18, 36, 36); } ctx.restore(); }
      }
      lluviaCeniza(t, 0.7, 0.6);
    }, 1 + suave(Math.min(1, t / 10)) * 0.15, W / 2, H * 0.4);
    destello(luz * 0.8, '255,200,170');
  });
  // título
  // el título se forja desde la ceniza: las brasas suben y se juntan en las letras, con un golpe cuando cierran
  T0(9, [], (t) => { sacudir = Math.max(0, sacudir - 0.02); if (t >= 3.6 && t - 1 / 60 < 3.6) { Sonido.efecto('trueno', { vol: 0.6 }); sacudir = 0.5; } ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); camara(() => { brasas(t, 50); lluviaCeniza(t, 0.6, 0.3); tituloFijo(W / 2, H / 2, Math.min(W * 0.62, (H * 0.55) / 0.6), Math.min(1, t / 4.2)); }, 1); });
}
export function introDuracion() { armarTomas(); return TOMAS.reduce((s, x) => s + x.dur, 0); }
/** Escribe la línea letra por letra. */
function maquina(s: string, tl: number) { return s.slice(0, Math.max(0, Math.floor(tl * 30))); }
/** Devuelve true cuando terminó. */
export function dibujarIntro(t: number): boolean {
  armarTomas();
  let acc = 0, i = 0;
  while (i < TOMAS.length && t > acc + TOMAS[i].dur) { acc += TOMAS[i].dur; i++; }
  if (i >= TOMAS.length) return true;
  const tl = t - acc, tm = TOMAS[i];
  if (tl < ultT) ultT = 0;
  tm.dibujar(tl, tl / tm.dur);
  vineta();
  // franjas de cine
  const fr = Math.round(H * 0.07); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, fr); ctx.fillRect(0, H - fr, W, fr);
  // fundidos
  const f = Math.min(1, tl / 1.2, (tm.dur - tl) / 1.2);
  ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, f)})`; ctx.fillRect(0, 0, W, H);
  // la voz: a máquina, una o dos líneas por toma
  const ls = tm.lineas;
  if (ls.length) {
    const parte = ls.length > 1 ? (tl < tm.dur / 2 ? 0 : 1) : 0;
    const d0 = ls.length > 1 ? (parte ? tm.dur / 2 : 0) : 0, d1 = ls.length > 1 ? (parte ? tm.dur : tm.dur / 2) : tm.dur;
    const k = Math.min(1, Math.max(0, (d1 - tl - 0.3) / 0.8));
    const linea = INTRO[ls[parte]];
    if (linea) {
      ctx.globalAlpha = k;
      envolver(maquina(TT(linea), tl - d0 - 0.7), Math.min(760, W - 80), 20, TITULO).forEach((l, n) => texto(l, W / 2, H - fr - 52 + n * 26, { alin: 'center', tam: 20, color: '#e8dcc0', fuente: TITULO }));
      ctx.globalAlpha = 1;
    }
  }
  texto(E.tactil && !viejo3('__pistasTecladoViejas') ? T('Toca para saltar', 'Tap to skip') : T('Clic o Esc para saltar', 'Click or Esc to skip'), W - 16, H - 14, { alin: 'right', tam: 11, color: '#5a5040' });
  return false;
}

// ------------------------------------------------------------------ menú principal
export function dibujarFondoMenu(t: number) {
  const m = escena('campamento', 9).mapa;
  pintarMapa(m, Math.sin(t * 0.05) * 60, 420 + Math.cos(t * 0.04) * 30, t);
  oscuridad(0.62, [[W / 2, H * 0.55, 300]]);
  lluvia(t, 0.6);
  brasas(t, 30);
  vineta();
}
/** Estado del menú de la portada: qué renglón está encendido y cuánto lleva así (para que la raya crezca y la brasa prenda). */
const menuP = { sel: 0, k: [0, 0, 0, 0, 0, 0], t0: -1, ult: 0, precal: false, heroeK: 0 };
/** (dic 2026) La portada AAA: renglones en hueso, el héroe sin mancha negra y sin pisar la catedral. `__portadaAAAViejo` lo de antes. */
const aaaMenu = () => !(window as any).__portadaAAAViejo;
/** La franja tibia del renglón encendido (hecha una vez por tamaño): se apaga a la derecha y se funde arriba y abajo. */
const franjas = new Map<string, HTMLCanvasElement>();
function franjaMenu(w: number, h: number) {
  w = Math.round(w); h = Math.round(h); const k = w + 'x' + h; let c = franjas.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const lx = g.createLinearGradient(0, 0, w, 0); lx.addColorStop(0, 'rgba(200,96,32,0.34)'); lx.addColorStop(0.45, 'rgba(190,90,30,0.16)'); lx.addColorStop(1, 'rgba(190,90,30,0)');
  g.fillStyle = lx; g.fillRect(0, 0, w, h);
  const ly = g.createLinearGradient(0, 0, 0, h); ly.addColorStop(0, 'rgba(0,0,0,0)'); ly.addColorStop(0.3, 'rgba(0,0,0,1)'); ly.addColorStop(0.7, 'rgba(0,0,0,1)'); ly.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = ly; g.fillRect(0, 0, w, h);
  if (franjas.size > 8) franjas.clear(); franjas.set(k, c); return c;
}
/** El paño de sombra del menú, hecho una vez por tamaño: oscuro a la izquierda, se deshace a la derecha y en los bordes. */
let pano: HTMLCanvasElement | null = null;
function panoMenu(w: number, h: number) {
  w = Math.round(w); h = Math.round(h);
  if (pano && pano.width === w && pano.height === h) return pano;
  const c = pano ?? document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const lx = g.createLinearGradient(0, 0, w, 0);
  lx.addColorStop(0, 'rgba(4,2,2,0)'); lx.addColorStop(30 / w, 'rgba(4,2,2,0.84)'); lx.addColorStop(0.5, 'rgba(5,2,2,0.7)'); lx.addColorStop(0.8, 'rgba(6,3,2,0.3)'); lx.addColorStop(1, 'rgba(6,3,2,0)');
  g.fillStyle = lx; g.fillRect(0, 0, w, h);
  const ly = g.createLinearGradient(0, 0, 0, h), f = Math.min(0.3, 70 / h);
  ly.addColorStop(0, 'rgba(0,0,0,0)'); ly.addColorStop(f, 'rgba(0,0,0,1)'); ly.addColorStop(1 - f, 'rgba(0,0,0,1)'); ly.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = ly; g.fillRect(0, 0, w, h);
  return (pano = c);
}
/**
 * El menú de la portada: una columna a la izquierda, sobre la franja oscura del camposanto, sin tapar la catedral.
 * Cada renglón es un título grabado; el encendido lleva una brasa viva a su lado, se dora y le crece una raya debajo.
 * Arriba de todo, Continuar: tu último héroe de pie junto a su fuego, a un toque de volver a jugar.
 */
export function menuPrincipal(t: number, hayPartidas: boolean, ultimo?: DatosHeroe | null): string | null {
  const pt = dibujarPortada(performance.now() / 1000);
  if (!pt) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); brasas(t, 30); return null; }
  const alfa = pt.botones; if (alfa <= 0) { menuP.t0 = -1; return null; }
  if (menuP.t0 < 0) menuP.t0 = t;
  if (t - menuP.t0 > 2.5 && !menuP.precal) { menuP.precal = true; precalentarMenus(); }
  const dt = Math.min(0.05, Math.max(0, t - menuP.ult)); menuP.ult = t;
  const filas: { id: string; s: string; sub?: string; sub2?: [string, string] }[] = [];
  const subG = !(window as any).__menuViejo && !(window as any).__letraVieja;
  if (ultimo) filas.push({ id: 'continuar', s: T('Continuar', 'Continue'), sub: `${ultimo.nombre} · ${TT(nombreClaseDe(ultimo))} · ${T('Nivel', 'Level')} ${ultimo.nivel} · ${T('Acto', 'Act')} ${ultimo.acto}`,
    // (en la letra gótica el detalle va en dos renglones: el nombre, y debajo la clase, el nivel y el acto; en uno no entraba)
    sub2: [ultimo.nombre, `${TT(nombreClaseDe(ultimo))} · ${T('Nivel', 'Level')} ${ultimo.nivel} · ${T('Acto', 'Act')} ${ultimo.acto}`] });
  filas.push({ id: 'jugar', s: hayPartidas ? T('Héroes', 'Heroes') : T('Nueva partida', 'New game') });
  filas.push({ id: 'intro', s: T('Ver la intro', 'Watch intro') });
  filas.push({ id: 'opciones', s: T('Opciones', 'Options') });
  { const ins = renglonMenu(IDI === 1); if (ins) filas.push({ id: 'instalar', s: ins }); }
  filas.push({ id: 'idioma', s: IDI ? 'Español' : 'English' });
  // (11 dic 2026: en el teléfono acostado cada renglón medía unos 27 pt de alto; ahora 44 pt para el dedo, y el bloque baja casi
  //  hasta el borde (a la izquierda no choca con el título, que va al medio). `__menuChicoViejo` lo de antes)
  const dedo44 = E.tactil && !(window as any).__menuChicoViejo;
  const angosto = W < 760, tam = Math.max(17, Math.min(25, H * 0.034)), paso = Math.max(Math.round(tam * 2.05), dedo44 ? Math.ceil(44 / Math.max(0.1, ESCALA)) : 0), altoSub = ultimo ? Math.round(tam * (subG ? 1.55 : 0.95)) : 0;
  const alto = filas.length * paso + altoSub, ancho = Math.min(W - 40, Math.max(300, tam * 15));
  const x0 = angosto ? Math.round(W / 2 - ancho / 2) : Math.round(Math.max(28, W * 0.065)), y0 = Math.round(dedo44 && paso > Math.round(tam * 2.05) ? Math.max(8, H - alto - 14) : Math.min(H - alto - 46, Math.max(H * 0.5, H - alto - 70)));
  let r: string | null = null;
  ctx.save(); ctx.globalAlpha = alfa;
  // el paño: una sombra que se deshace hacia la derecha, con un filo de oro viejo a la izquierda y sus dos remates
  // (difuminado también arriba y abajo: el rectángulo de antes cortaba las ruinas del horizonte con una raya)
  ctx.drawImage(panoMenu(ancho + 86 + 60, alto + 40 + 80), x0 - 26 - 30, y0 - 22 - 40);
  const filo = ctx.createLinearGradient(0, y0 - 22, 0, y0 + alto + 18);
  filo.addColorStop(0, 'rgba(200,150,70,0)'); filo.addColorStop(0.5, 'rgba(214,168,88,0.95)'); filo.addColorStop(1, 'rgba(200,150,70,0)');
  const conHierro = herraje() && !(window as any).__menuViejo;
  if (!conHierro) { ctx.fillStyle = filo; ctx.fillRect(x0 - 14, y0 - 22, 2, alto + 40); }
  const rombo = (x: number, y: number, q: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - q); ctx.lineTo(x + q, y); ctx.lineTo(x, y + q); ctx.lineTo(x - q, y); ctx.closePath(); ctx.fill(); };
  if (!conHierro) { rombo(x0 - 13, y0 - 22, 5, '#d8aa5a'); rombo(x0 - 13, y0 + alto + 18, 5, '#d8aa5a'); }
  else { let ys = y0; for (let i = 0; i < filas.length; i++) { const h = paso + (i === 0 && filas[i].sub ? altoSub : 0); if (i === Math.min(menuP.sel, filas.length - 1)) { ys += Math.round(tam * 1.18) + Math.floor((paso - Math.round(tam * 2.05)) / 2) - tam * 0.40; break; } ys += h; } dibujarHerraje(x0 - 4, y0 - 14, y0 + alto + 8, ys, alfa, t, dt); }
  // quién está encendido: el que tiene el puntero encima; si ninguno, el último que lo tuvo (o el primero)
  let y = y0;
  filas.forEach((fl, n) => {
    const h = paso + (n === 0 && fl.sub ? altoSub : 0), enc = dentro(x0 - 16, y, ancho + 30, h);
    if (enc) { if (menuP.sel !== n) avivarNombre(0.20); menuP.sel = n; } // (el fuego del nombre acusa cada renglón)
    const act = menuP.sel === n;
    menuP.k[n] = Math.max(0, Math.min(1, menuP.k[n] + (act ? dt * 5.5 : -dt * 4)));
    const k = suave(menuP.k[n]), entra = suave(Math.max(0, Math.min(1, (t - menuP.t0 - n * 0.09) / 0.45)));
    const tx = x0 + 26 + k * 10 - (1 - entra) * 26, ty = y + Math.round(tam * 1.18) + Math.floor((paso - Math.round(tam * 2.05)) / 2), grande = n === 0 && !!fl.sub;
    ctx.globalAlpha = alfa * entra;
    // el fondo del encendido: una franja tibia que se apaga hacia la derecha
    if (k > 0.01 && !conHierro) { ctx.globalAlpha = alfa * entra * k; ctx.drawImage(franjaMenu(ancho + 12, h - 6), x0 - 12, y + 3); ctx.globalAlpha = alfa * entra; }
    // la brasa: un rombo que late, con su halo y dos chispas que suben (con el herraje, la astilla de la vara)
    if (k > 0.01 && !conHierro) {
      const bx = x0 + 6, by = ty - tam * 0.34, lat = 0.75 + 0.25 * Math.sin(t * 9 + n) + 0.1 * Math.sin(t * 23);
      const hg = ctx.createRadialGradient(bx, by, 0, bx, by, 20 * k); hg.addColorStop(0, `rgba(255,150,50,${0.55 * k * lat})`); hg.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = hg; ctx.fillRect(bx - 22, by - 22, 44, 44);
      rombo(bx, by, 5.5 * k, '#ff8a2a'); rombo(bx, by, 2.6 * k, '#fff0b0');
      for (let c = 0; c < 3; c++) { const u = (t * 0.9 + c * 0.37 + n * 0.2) % 1; ctx.fillStyle = `rgba(255,${170 + c * 25},90,${(1 - u) * 0.9 * k})`; ctx.fillRect(Math.round(bx + Math.sin(u * 7 + c * 2) * 5), Math.round(by - 6 - u * 26), 2, 2); }
    }
    // el título: grabado (sombra dura abajo), dorado y con resplandor cuando está encendido
    const tamF = Math.round(tam * (grande ? 1.16 : 1));
    ctx.font = `700 ${tamF}px ${TITULO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const brasa = !(window as any).__menuViejo, gotica = brasa && !(window as any).__letraVieja;
    const S = gotica ? fl.s.toUpperCase() : fl.s.toUpperCase().split('').join(' ');
    let wt: number;
    if (gotica) {
      // la letra gótica de pixel (letra_gotica.ts): hierro frío sin elegir, oro de brasa encendido, a puntos enteros
      const kp = puntoGotico(tamF, ctx.getTransform().a), cel = kp / ctx.getTransform().a, r = rasterGotico(S);
      const ox = tx - 2 * cel, oy = ty - (r.base + 1) * cel, a0 = ctx.globalAlpha;
      if (k > 0.01) brasaRenglon(fl.id, S, tamF, TITULO, tx, ty, k, t, 'atras', true);
      if (k < 0.99) pegarGotico(S, aaaMenu() ? 'hueso' : 'hierro', 'grande', ox, oy, kp, a0);
      if (k > 0.01) pegarGotico(S, 'brasa', 'grande', ox, oy, kp, a0 * k);
      wt = (r.w - 4) * cel;
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillText(S, tx + 1, ty + 2);
      // el canto de brasa: la llama de pixel que lame el renglón por detrás (brasa_menu.ts)
      if (k > 0.01 && brasa) { brasaRenglon(fl.id, S, tamF, TITULO, tx, ty, k, t, 'atras'); ctx.font = `700 ${tamF}px ${TITULO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
      if (k > 0.01) { ctx.shadowColor = `rgba(255,140,40,${(brasa ? 0.5 : 0.85) * k})`; ctx.shadowBlur = (brasa ? 10 : 16) * k; }
      const tg = ctx.createLinearGradient(0, ty - tam, 0, ty + 2);
      tg.addColorStop(0, k > 0.5 ? '#fff3c8' : '#d6c6a0'); tg.addColorStop(0.55, k > 0.5 ? '#f0c060' : '#b09a70'); tg.addColorStop(1, k > 0.5 ? '#b0702a' : '#7a6848');
      ctx.fillStyle = tg; ctx.fillText(S, tx, ty); ctx.shadowBlur = 0;
      wt = ctx.measureText(S).width;
    }
    if (k > 0.01 && brasa) brasaRenglon(fl.id, S, tamF, TITULO, tx, ty, k, t, 'adelante', gotica);
    // la raya que crece debajo, con su rombo en la punta
    if (k > 0.01) { const lg = ctx.createLinearGradient(tx, 0, tx + wt * k, 0); lg.addColorStop(0, 'rgba(230,180,90,0.95)'); lg.addColorStop(1, 'rgba(230,180,90,0.15)'); ctx.fillStyle = lg; ctx.fillRect(tx, ty + 7, wt * k, 1.5); rombo(tx + wt * k + 5, ty + 7.5, 2.6, `rgba(240,200,110,${k})`); }
    if (fl.sub) {
      // el detalle de Continuar (nombre, clase, nivel, acto) en la letra gótica: hueso, oro cuando el renglón está encendido
      if (gotica && fl.sub2) {
        textoGotico(fl.sub2[0], tx + 1, ty + Math.round(tam * 1.02), Math.round(tam * 0.62), { tono: k > 0.5 ? 'oro' : 'hueso', max: ancho - 30 });
        textoGotico(fl.sub2[1], tx + 1, ty + Math.round(tam * 1.62), Math.round(tam * 0.5), { tono: k > 0.5 ? 'hueso' : 'ceniza', max: ancho - 30 });
      }
      else { ctx.font = `500 ${Math.round(tam * 0.56)}px ${TITULO}`; ctx.fillStyle = k > 0.5 ? '#e8c890' : '#9a8a68'; ctx.fillText(fl.sub, tx + 1, ty + Math.round(tam * 0.95)); }
    }
    ctx.globalAlpha = alfa;
    ((window as any).__menuFilas ??= {})[fl.id] = [x0 + ancho / 2, y + h / 2];
    if (enc && E.clicIzq && alfa > 0.6) { r = fl.id; avivarNombre(0.9); Sonido.efecto('click'); }
    y += h;
  });
  // tu héroe junto al menú: de pie, alumbrado desde abajo por su fuego
  // (AAA) el héroe no se planta encima de la catedral (pantallas angostas): si no cabe a su lado, no va
  // (portada ilustrada) la ilustración ya tiene su escena a la izquierda (el árbol y los ahorcados): el héroe ahí la tapaba; va en la vigilia
  const ilusSinHeroe = ilustrada() && !(window as any).__heroePortadaIlus;
  const heroeCabe = !ilusSinHeroe && (!aaaMenu() || !catedralPant || x0 + ancho + 40 + 60 < catedralPant[0]);
  if (ultimo && !angosto && heroeCabe) {
    const fs = cuadrosHeroe(ultimo.clase, 'quieto', 'so');
    if (fs.length) {
      // (abajo, al pie de la columna, donde el piso es oscuro: más arriba quedaba flotando sobre las ruinas)
      const hx = x0 + ancho + 40, hy = y0 + alto + 6, esc = Math.max(1.5, Math.min(2.5, H / 330));
      const lg = ctx.createRadialGradient(hx, hy, 4, hx, hy, 120); lg.addColorStop(0, `rgba(255,130,40,${0.34 + 0.06 * Math.sin(t * 7)})`); lg.addColorStop(1, 'rgba(255,110,30,0)');
      ctx.fillStyle = lg; ctx.fillRect(hx - 130, hy - 130, 260, 200);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(hx, hy, 30 * esc * 0.5, 9 * esc * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      // en grande y con su equipo (retrato pintado a ese tamaño); mientras se pinta, el sprite del juego ampliado
      const ret = retratoVivo(ultimo.clase, cuerpoDe(ultimo as any), equipoVisual(ultimo as any), firmaVisual(ultimo as any));
      // (modo B de la prueba: el héroe del 3D en pixel, no el retrato liso del motor)
      // (con su equipo de verdad: pintado por el 3D; mientras se pinta, el del diseño)
      const fB = modoAnim() === 'b' ? firmaVisual(ultimo as any) : '';
      const pintadoB = !fB || fB === 'base' ? null : retratoB(ultimo.clase, cuerpoDe(ultimo as any), equipoDibujo(ultimo as any), fB);
      const retB = !fB ? [] : pintadoB ?? cuadrosHeroe(ultimo.clase, 'muneco26', 'so');
      // (mientras el 3D pinta su equipo: su silueta oscura con el filo de la fogata, como la vigilia; nunca el del diseño)
      const silB = !!fB && fB !== 'base' && !pintadoB && !(window as any).__menusViejos;
      // (AAA) mientras el 3D pinta su equipo no va la mancha negra (en el PC de Rick se quedaba así y era lo primero que se
      // veía): el héroe aparece cuando está pintado, de a poco
      if (silB && aaaMenu()) { menuP.heroeK = 0; }
      else if (retB.length && aaaMenu()) { menuP.heroeK = Math.min(1, (menuP.heroeK ?? 0) + dt * 1.4); ctx.globalAlpha = alfa * suave(menuP.heroeK); }
      if (silB && aaaMenu()) { /* nada */ }
      else if (retB.length) {
        ctx.imageSmoothingEnabled = false; const qb = retB[Math.floor(t * 6) % retB.length], eb = Math.max(1, Math.round(esc * 1.25 / 2.6 * 2) / 2);
        if (silB) { ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 5); dibujarTenido(ctx, qb, hx + 1, hy, '#ff7a2a', 1, eb); ctx.globalAlpha = 1; dibujarTenido(ctx, qb, hx, hy, '#0a0708', 1, eb); }
        else dibujar(ctx, qb, hx, hy, eb);
      }
      else if (ret?.length) { ctx.imageSmoothingEnabled = true; (ctx as any).imageSmoothingQuality = 'high'; dibujar(ctx, ret[Math.floor(t * 2.6) % ret.length], hx, hy, (esc * 1.25) / RETRATO_K); }
      else { ctx.imageSmoothingEnabled = false; dibujar(ctx, fs[Math.floor(t * 6) % fs.length], hx, hy, esc); }
    }
  }
  ctx.restore();
  texto(T('Un juego hecho en casa para la familia Gutierrez', 'A homemade game for the Gutierrez family'), angosto ? W / 2 : W - 24, H - 18, { alin: angosto ? 'center' : 'right', tam: 11, color: '#7a6a4c' });
  return r;
}

// ------------------------------------------------------------------ elegir héroe
// ---- piezas comunes de las pantallas de menú: títulos grabados, rombos y rayas de oro
const rombo2 = (x: number, y: number, q: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - q); ctx.lineTo(x + q, y); ctx.lineTo(x, y + q); ctx.lineTo(x - q, y); ctx.closePath(); ctx.fill(); };
/** Un título grabado en oro (Cinzel, mayúsculas espaciadas), con sombra dura y, si se pide, resplandor de brasa. */
function grabado(sx: string, x: number, y: number, tam: number, o: { alin?: CanvasTextAlign; brillo?: number; apagado?: boolean } = {}) {
  // (pulido del 21 nov 2026: en la letra gótica de pixel, oro o ceniza; `__letraVieja` vuelve a Cinzel espaciada)
  if (gotica()) return textoGotico(sx, x, y, tam, { alin: o.alin, tono: o.apagado ? 'ceniza' : 'oro', brillo: o.brillo });
  ctx.save(); ctx.font = `700 ${Math.round(tam)}px ${TITULO}`; ctx.textAlign = o.alin ?? 'left'; ctx.textBaseline = 'alphabetic';
  const S = sx.toUpperCase().split('').join(' ');
  ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillText(S, x + 1, y + 2);
  if (o.brillo) { ctx.shadowColor = `rgba(255,140,40,${0.8 * o.brillo})`; ctx.shadowBlur = 18 * o.brillo; }
  const g = ctx.createLinearGradient(0, y - tam, 0, y + 2);
  if (o.apagado) { g.addColorStop(0, '#b8a888'); g.addColorStop(1, '#6e5e44'); } else { g.addColorStop(0, '#fff3c8'); g.addColorStop(0.55, '#f0c060'); g.addColorStop(1, '#a86a28'); }
  ctx.fillStyle = g; ctx.fillText(S, x, y); const w = ctx.measureText(S).width; ctx.restore(); return w;
}
/** Una raya de oro que se apaga en las puntas, con su rombo al centro. */
function rayaOro(x: number, y: number, w: number, a = 1) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(214,168,88,0)'); g.addColorStop(0.5, `rgba(214,168,88,${0.9 * a})`); g.addColorStop(1, 'rgba(214,168,88,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, 1.5); rombo2(x + w / 2, y + 0.75, 4, `rgba(232,186,100,${a})`);
}
/** El fondo de las pantallas de menú: el campamento casi a oscuras, con un pozo de luz de fuego donde se pide. */
/**
 * Detrás de la vigilia y de Opciones el portal azul del campamento quedaba justo al lado del héroe elegido (en la cadera
 * de la arcanista se leía como un orbe horneado en su gesto): ahí no se pinta (`__portalFondo` lo vuelve a poner).
 */
let sinPortal = false;
function fondoVigilia(t: number, lx: number, ly: number, r: number) {
  sinPortal = !(window as any).__portalFondo; try { dibujarFondoMenu(t); } finally { sinPortal = false; }
  ctx.fillStyle = 'rgba(6,4,4,0.5)'; ctx.fillRect(0, 0, W, H);
  const parpa = 1 + Math.sin(t * 8.3) * 0.04 + Math.sin(t * 13.1) * 0.03;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(lx, ly); ctx.scale(1, 0.5);
  const g = ctx.createRadialGradient(0, 0, 6, 0, 0, r * parpa); g.addColorStop(0, 'rgba(255,140,50,0.5)'); g.addColorStop(0.5, 'rgba(200,80,24,0.22)'); g.addColorStop(1, 'rgba(160,50,10,0)');
  ctx.fillStyle = g; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); ctx.restore();
  // la franja de arriba y la de abajo, para que los títulos y la galería se lean
  const a = ctx.createLinearGradient(0, 0, 0, H * 0.22); a.addColorStop(0, 'rgba(0,0,0,0.7)'); a.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = a; ctx.fillRect(0, 0, W, H * 0.22);
  const b = ctx.createLinearGradient(0, H * 0.62, 0, H); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, 'rgba(0,0,0,0.92)'); ctx.fillStyle = b; ctx.fillRect(0, H * 0.62, W, H * 0.38);
}
/** El canto de un nicho (el arco apuntado de la carta) como camino de 0 a 1 por su largo, para la brasa que lo recorre. */
const caminos = new Map<string, (u: number) => [number, number]>();
function caminoArco(x: number, y: number, w: number, h: number): (u: number) => [number, number] {
  const k = [x, y, w, h].map((v) => Math.round(v * 4)).join(','); let f = caminos.get(k); if (f) return f;
  const r = w / 2, pts: [number, number][] = [], q = (a: [number, number], c: [number, number], b: [number, number], n: number) => { for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); } };
  pts.push([x, y + h]); for (let i = 1; i <= 12; i++) pts.push([x, y + h - ((h - r * 0.9) * i) / 12]);
  q([x, y + r * 0.9], [x, y + r * 0.1], [x + r, y], 14); q([x + r, y], [x + w, y + r * 0.1], [x + w, y + r * 0.9], 14);
  for (let i = 1; i <= 12; i++) pts.push([x + w, y + r * 0.9 + ((h - r * 0.9) * i) / 12]);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1];
  f = (u: number) => { const d = ((u % 1) + 1) % 1 * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const e = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * e, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * e]; };
  if (caminos.size > 40) caminos.clear(); caminos.set(k, f); return f;
}
const selP = { k: [] as number[], h: [] as number[], ult: 0, t0: -1, sel: -1, tCambio: 0, desde: 0 };
const horas = (seg: number) => { const m = Math.floor((seg ?? 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
/**
 * Elegir héroe: la vigilia. El héroe elegido de pie junto al fuego, grande; a su lado su nombre grabado y lo que lleva
 * vivido (nivel, acto, horas, muertes, oro); abajo, la galería de tus héroes en nichos de piedra, con uno vacío para el próximo.
 */
export function dibujarSeleccion(t: number, heroes: DatosHeroe[], sel: number): { accion: 'jugar' | 'crear' | 'borrar' | 'volver' | 'dificultad' | null; sel: number } {
  let accion: 'jugar' | 'crear' | 'borrar' | 'volver' | 'dificultad' | null = null;
  t = (window as any).__tSel ?? t; // (las pruebas fijan el reloj de esta pantalla)
  const viejo = vigiliaVieja();
  const dt = Math.min(0.05, Math.max(0, t - selP.ult)); selP.ult = t; if (dt === 0 || selP.t0 < 0 || t - selP.t0 > 600 || t < selP.t0) selP.t0 = t;
  if (selP.sel !== sel) { selP.sel = sel; selP.tCambio = t; }
  const chico = H < 520 || W < 760, pant: Record<string, [number, number]> = ((window as any).__pantalla = {});
  (window as any).__toquesMenu = {};
  // ---- medidas
  const nichoH = Math.round(chico ? Math.max(74, H * 0.23) : Math.min(150, H * 0.2)), nichoW = Math.round(nichoH * 0.78), galY = H - nichoH - (chico ? 8 : 20);
  const hx = Math.round(chico ? W * 0.27 : W * 0.33), hy = Math.round(galY - (chico ? 14 : 34)), esc = Math.max(1.5, Math.min(3, Math.floor(((galY - (chico ? 60 : 110)) / 92) * 2) / 2));
  fondoVigilia(t, viejo ? hx : hx - (chico ? 50 : 70), hy, chico ? 190 : 300);
  brasas(t, 26);
  // ---- cabecera
  const tt = chico ? 17 : 24; grabado(T('Tus héroes', 'Your heroes'), W / 2, chico ? 26 : 46, tt, { alin: 'center' }); rayaOro(W / 2 - 150, (chico ? 26 : 46) + 9, 300);
  const vx0 = chico && E.tactil ? Math.max(14, SEGURO.l / Math.max(0.1, ESCALA)) : 14;
  if (boton('‹ ' + T('Volver', 'Back'), vx0, chico ? 8 : 20, chico ? 96 : 120, chico ? 26 : 32, { tam: 13, gotico: true, id: 'volver' })) accion = 'volver';
  pant.volver = [vx0 + 50, (chico ? 8 : 20) + 14];
  const hr = heroes[sel];
  // ---- el héroe: de pie junto a su fuego, con su equipo si el pintor ya lo tiene
  if (hr && !viejo) {
    // la vigilia (ui/vigilia.ts): de pie junto a su fogata, vestido con lo que lleva, vivo
    const alto = medidasVigilia().alto;
    heroeVigilia(hr, hx, hy, alto, t, t - selP.tCambio, chico);
    if (hr.apagado && !sinExtremo()) vigiliaApagada(hx, hy, alto); // (una sola vida: el que se apagó queda gris, sin su color)
    (window as any).__vigilia = () => ({ ...infoVigilia, tCambio: selP.tCambio });
    // (12 dic 2026) la lámina pintada de su clase arriba a la izquierda, lejos del fuego y del héroe; no en el teléfono (no hay
    // hueco) ni si eligió el otro cuerpo (la pintura es la de la clase). `__claseSinArte` sin ella.
    if (!chico && !menusViejos() && !(hr as any).aspecto?.genero) {
      precargarArteClases([hr.clase]);
      const x0 = 30, y0 = 78; laminaClase('vigilia', hr.clase, x0, y0, Math.min(196, hx - 150 - x0), Math.min(300, galY - 150 - y0), t, { luz: FICHA[hr.clase]?.luz, pul: 0.85 + 0.15 * Math.sin(t * 7.3) });
    }
  }
  if (hr) {
    const entra = suave(Math.max(0, Math.min(1, (t - selP.tCambio) / 0.35)));
    if (viejo) {
    const vivo = cuadrosDeFirma((window as any).__firmaSel ?? '', 'quieto', 's');
    const fs = vivo?.length ? vivo : cuadrosHeroe(hr.clase, 'quieto', 's');
    ctx.fillStyle = `rgba(0,0,0,${0.6 * entra})`; ctx.beginPath(); ctx.ellipse(hx, hy, 26 * esc * 0.62, 8 * esc * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    const ret = retratoVivo(hr.clase, cuerpoDe(hr as any), equipoVisual(hr as any), firmaVisual(hr as any));
    if (ret?.length) { ctx.save(); ctx.globalAlpha = entra; ctx.imageSmoothingEnabled = true; (ctx as any).imageSmoothingQuality = 'high'; dibujar(ctx, ret[Math.floor(t * 2.6) % ret.length], hx, hy + (1 - entra) * 10, esc / RETRATO_K); ctx.restore(); }
    else if (fs.length) { ctx.save(); ctx.globalAlpha = entra; ctx.imageSmoothingEnabled = false; dibujar(ctx, fs[Math.floor(t * 6) % fs.length], hx, hy + (1 - entra) * 10, esc); ctx.restore(); }
    // la brasa a sus pies y las chispas que suben
    for (let c = 0; c < 9; c++) { const u = (t * 0.45 + c * 0.113) % 1, sx = hx + 60 * esc * 0.36 + Math.sin(u * 9 + c * 1.7) * 14; ctx.fillStyle = `rgba(255,${150 + (c % 3) * 30},70,${(1 - u) * 0.85})`; ctx.fillRect(Math.round(sx), Math.round(hy + 6 - u * 130 * esc * 0.4), 2, 2); }
    rombo2(hx + 60 * esc * 0.36, hy + 6, 7 + Math.sin(t * 9) * 1.2, '#ff8a2a'); rombo2(hx + 60 * esc * 0.36, hy + 6, 3.2, '#fff0b0');
    }
    // ---- su ficha (pulido del 21 nov 2026: antes eran el nombre, una fila de clase y seis cifras iguales, todo en Cinzel). En
    // la letra gótica y con jerarquía: el nombre en oro grande con su resplandor, la clase en su color (la dificultad y el
    // ciclo en sangre), el nivel destacado a la izquierda en su nicho y el resto en dos filas más chicas, y los botones.
    const fx = Math.round(chico ? W * 0.47 : W * 0.54), fw = Math.min(W - fx - (chico ? 52 : 20), chico ? 380 : 470); let fy = Math.round(chico ? 50 : H * 0.19);
    const lc = FICHA[hr.clase]?.luz ?? [200, 176, 136], colC: [number, number, number] = [Math.round(lc[0] * 0.55 + 200 * 0.45), Math.round(lc[1] * 0.55 + 176 * 0.45), Math.round(lc[2] * 0.55 + 136 * 0.45)];
    const dif = hr.dificultad ? [T('Normal', 'Normal'), T('Pesadilla', 'Nightmare'), T('Infierno', 'Hell')][hr.dificultad] : '', cic = hr.ciclo ? T('Ciclo', 'Cycle') + ' ' + (hr.ciclo + 1) : '';
    // (menús forjados: la ficha va en su panel de piedra y hierro, no flotando sobre el campamento; el alto se cuenta antes)
    if (gotica() && !menusViejos()) {
      const tn0 = chico ? 30 : Math.min(52, Math.max(36, H * 0.066)), fin0 = (hr.actosHechos ?? []).includes(7), tact0 = E.tactil;
      const jh0 = chico ? (tact0 ? 44 : 36) : 50, bh0 = chico ? (tact0 ? 44 : 30) : 32;
      let alto = Math.round(tn0 * 0.78) + (tituloDe(hr) ? (chico ? 16 : 24) : 0) + (chico ? 20 : 30) + (chico ? 9 : 14) + (chico ? 10 : 18) + (chico ? 58 : 86) + (chico ? 12 : 22) + jh0;
      if (!chico) alto += 14 + bh0 + (fin0 ? 40 : 0); else if (fin0) alto += 8 + bh0;
      const px0 = chico ? 14 : 26, py0 = chico ? 10 : 22, pw0 = fw + px0 * 2, ph0 = alto + py0 * 2 - (chico ? 2 : 4);
      // detrás, un velo de noche que lo despega del campamento; el panel encima, con la luz de la fogata que le pega de lado
      const gv = ctx.createRadialGradient(fx + fw / 2, fy + alto / 2, 20, fx + fw / 2, fy + alto / 2, Math.max(pw0, ph0) * 0.85); gv.addColorStop(0, 'rgba(4,3,3,0.55)'); gv.addColorStop(1, 'rgba(4,3,3,0)');
      ctx.fillStyle = gv; ctx.fillRect(fx - px0 - 60, fy - py0 - 60, pw0 + 120, ph0 + 120);
      dibujarPanel(Math.round(fx - px0), Math.round(fy - py0), Math.round(pw0), Math.round(ph0));
      // la piedra en penumbra (es de noche junto al fuego): el campo se hunde un poco más que el marco, para que el oro se lea
      { const ix = Math.round(fx - px0) + 7, iy = Math.round(fy - py0) + 7, iw = Math.round(pw0) - 14, ih = Math.round(ph0) - 14, gd = ctx.createLinearGradient(ix, 0, ix + iw, 0);
        gd.addColorStop(0, 'rgba(10,6,4,0.30)'); gd.addColorStop(1, 'rgba(10,6,4,0.52)'); ctx.fillStyle = gd; const ch = 12; ctx.beginPath(); ctx.moveTo(ix + ch, iy); ctx.lineTo(ix + iw - ch, iy); ctx.lineTo(ix + iw, iy + ch); ctx.lineTo(ix + iw, iy + ih - ch); ctx.lineTo(ix + iw - ch, iy + ih); ctx.lineTo(ix + ch, iy + ih); ctx.lineTo(ix, iy + ih - ch); ctx.lineTo(ix, iy + ch); ctx.closePath(); ctx.fill(); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createLinearGradient(fx - px0, 0, fx - px0 + pw0 * 0.45, 0); gl.addColorStop(0, `rgba(255,120,40,${0.07 + 0.02 * Math.sin(t * 7)})`); gl.addColorStop(1, 'rgba(255,90,30,0)');
      ctx.fillStyle = gl; ctx.fillRect(fx - px0, fy - py0, pw0 * 0.45, ph0); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = entra;
    if (gotica()) {
      const tn = chico ? 30 : Math.min(52, Math.max(36, H * 0.066));
      fy += Math.round(tn * 0.78); textoGotico(hr.nombre, fx + (1 - entra) * 18, fy, tn, { tono: 'oro', brillo: 0.5, max: fw });
      { const ti = tituloDe(hr); if (ti) { fy += chico ? 16 : 24; textoGotico(TT(ti.n), fx + 2 + (1 - entra) * 18, fy, chico ? 12 : 17, { tono: 'brasa', brillo: 0.3, max: fw }); } } // (héroe propio: su título)
      fy += chico ? 20 : 30;
      let xx = fx + 2; const tc = chico ? 12 : 16;
      xx += textoGotico(TT(nombreClaseDe(hr)), xx, fy, tc, { tono: viejo ? 'hueso' : colC });
      for (const extra of [dif, cic]) if (extra) { xx += textoGotico(' · ', xx, fy, tc, { tono: 'ceniza' }); xx += textoGotico(extra, xx, fy, tc, { tono: 'sangre' }); }
      fy += chico ? 9 : 14; { const g = ctx.createLinearGradient(fx, 0, fx + fw, 0); g.addColorStop(0, 'rgba(214,168,88,0.9)'); g.addColorStop(1, 'rgba(214,168,88,0)'); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, 1.5); rombo2(fx, fy + 0.75, 4, '#e8ba64'); }
      // el nivel en su nicho: la cifra grande, con el rótulo encima
      fy += chico ? 10 : 18;
      const nw = chico ? 70 : 112, nh = chico ? 62 : 86;
      if (!menusViejos()) pegarForja(zocalo(nw, nh), fx - 2, fy - 2); // (menús forjados: el nivel en su nicho hundido de hierro y latón)
      else { const g = ctx.createLinearGradient(0, fy, 0, fy + nh); g.addColorStop(0, 'rgba(60,34,16,0.55)'); g.addColorStop(1, 'rgba(10,6,4,0.25)'); ctx.fillStyle = g; ctx.fillRect(fx, fy, nw, nh);
        ctx.strokeStyle = 'rgba(214,168,88,0.55)'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(fx) + 0.5, Math.round(fy) + 0.5, nw - 1, nh - 1); }
      rombo2(fx + nw / 2, fy, 3.5, '#e8ba64'); rombo2(fx + nw / 2, fy + nh, 3.5, '#e8ba64');
      textoGotico(T('Nivel', 'Level'), fx + nw / 2, fy + (chico ? 15 : 22), chico ? 10 : 12, { alin: 'center', tono: 'ceniza', talla: 'menuda' });
      textoGotico(String(hr.nivel), fx + nw / 2, fy + nh * 0.62, chico ? 30 : 44, { alin: 'center', medio: true, tono: 'oro', brillo: 0.35, max: nw - 8 });
      // lo demás en dos filas de tres: la cifra en hueso y su rótulo menudo
      const datos: [string, string][] = [[String(hr.acto), T('Acto', 'Act')], [horas(hr.jugado), T('Jugado', 'Played')], [String(hr.muertes ?? 0), T('Muertes', 'Deaths')], [String((hr as any).oro ?? 0), T('Oro', 'Gold')], [String((hr.actosHechos ?? []).length) + ' / 7', T('Actos hechos', 'Acts done')]];
      const gx = fx + nw + (chico ? 12 : 20), gw = fw - nw - (chico ? 12 : 20), cw = gw / 3, dh = nh / 2;
      // (las cinco cifras a la misma talla: la más grande en que entran todas)
      const tv = [chico ? 17 : 28, chico ? 14 : 19, chico ? 12 : 15].find((tt) => datos.every(([v]) => medirGotico(v, tt, { talla: 'grande' }).w <= cw - 18)) ?? 12;
      datos.forEach(([v, n], q) => {
        const dx = gx + (q % 3) * cw, dy = fy + Math.floor(q / 3) * dh;
        textoGotico(v, dx, dy + dh * 0.5, tv, { tono: 'hueso', talla: 'grande', max: cw - 6 });
        textoGotico(n, dx, dy + dh * 0.5 + (chico ? 11 : 16), chico ? 8 : 10, { tono: 'ceniza', max: cw - 6 });
      });
      fy += nh + (chico ? 12 : 22);
    } else {
      const tn = chico ? 24 : Math.min(44, Math.max(30, H * 0.058));
      fy += tn; grabado(hr.nombre, fx + (1 - entra) * 18, fy, tn, { brillo: 0.5 });
      const colClase = viejo ? '#c8b088' : `rgb(${colC[0]},${colC[1]},${colC[2]})`;
      fy += chico ? 17 : 24; texto(`${TT(nombreClaseDe(hr))}${dif ? ' · ' + dif : ''}${cic ? ' · ' + cic : ''}`, fx + 2, fy, { tam: chico ? 12 : 15, color: hr.dificultad ? '#ff9070' : colClase, fuente: TITULO });
      fy += chico ? 8 : 14; { const g = ctx.createLinearGradient(fx, 0, fx + fw, 0); g.addColorStop(0, 'rgba(214,168,88,0.9)'); g.addColorStop(1, 'rgba(214,168,88,0)'); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, 1.5); rombo2(fx, fy + 0.75, 4, '#e8ba64'); }
      const datos: [string, string][] = [[String(hr.nivel), T('Nivel', 'Level')], [String(hr.acto), T('Acto', 'Act')], [horas(hr.jugado), T('Jugado', 'Played')], [String(hr.muertes ?? 0), T('Muertes', 'Deaths')], [String((hr as any).oro ?? 0), T('Oro', 'Gold')], [String((hr.actosHechos ?? []).length) + ' / 7', T('Actos hechos', 'Acts done')]];
      const cols = chico ? 6 : 3, cw = fw / cols, dh = chico ? 34 : 58; fy += chico ? 8 : 18;
      datos.forEach(([v, n], q) => { const dx = fx + (q % cols) * cw, dy = fy + Math.floor(q / cols) * dh; grabado(v, dx, dy + (chico ? 15 : 24), chico ? 14 : 22); texto(n.toUpperCase(), dx + 1, dy + (chico ? 27 : 42), { tam: chico ? 8 : 10, color: '#8a7a5a', fuente: TITULO }); });
      fy += Math.ceil(datos.length / cols) * dh + (chico ? 4 : 10);
    }
    ctx.restore();
    // ---- jugar: la placa grande, con su brasa; borrar al lado, chico y en ceniza (en sangre cuando pide confirmar)
    const tact = E.tactil, jw = Math.min(fw, chico ? 180 : 280), jh = chico ? (tact ? 44 : 36) : 50;
    // (una sola vida: la Marca se apagó y no se juega más; se mira)
    if (hr.apagado && !sinExtremo()) { textoGotico(T('La Marca se apagó', 'The Mark has gone out'), fx, fy + jh * 0.62, chico ? 14 : 20, { tono: 'ceniza', max: fw }); texto(T(`Cayó en el nivel ${hr.apagado.nivel}. Una sola vida.`, `Fell at level ${hr.apagado.nivel}. One life only.`), fx, fy + jh - 1, { tam: chico ? 10 : 12, color: '#a89888' }); }
    else if (boton(T('Jugar', 'Play'), fx, fy, jw, jh, { tam: chico ? 18 : 24, color: '#ffe9b0', gotico: true, tono: 'oro', id: 'jugar' })) accion = 'jugar';
    pant.jugar = [fx + jw / 2, fy + jh / 2];
    const lat = 0.6 + 0.4 * Math.sin(t * 3); if ((!hr.apagado || sinExtremo()) && menusViejos()) { ctx.strokeStyle = `rgba(255,150,50,${0.35 * lat})`; ctx.lineWidth = 2; ctx.strokeRect(fx - 3, fy - 3, jw + 6, jh + 6); }
    if (hr.extremo && !hr.apagado && !sinExtremo()) texto(T('Una sola vida', 'One life only'), fx + jw + 10, fy + jh / 2 + 4, { tam: 12, color: '#ff9070' });
    const seguro = (window as any).__borrar === hr.id, bh2 = chico ? (tact ? 44 : 30) : 32;
    const bw2 = chico ? 130 : 160, by2 = chico ? fy + (jh - bh2) / 2 : fy + jh + 14, bx2 = chico ? fx + jw + 12 : fx;
    const fin = (hr.actosHechos ?? []).includes(7);
    if (fin && boton(T('Volver a empezar: ', 'Start over: ') + TT(siguienteCiclo(hr)), chico ? fx : bx2, chico ? fy + jh + 8 : by2 + bh2 + 10, chico ? 260 : 280, chico ? bh2 : 30, { tam: 12, color: '#ff8060', gotico: true, tono: 'sangre', id: 'empezar' })) accion = 'dificultad';
    if (boton(seguro ? T('¿Seguro? Otra vez', 'Sure? Again') : T('Borrar héroe', 'Delete hero'), chico ? bx2 : fx + jw - bw2, by2, bw2, bh2, { tam: 12, color: seguro ? '#ff6060' : '#a89878', gotico: true, tono: seguro ? 'sangre' : 'ceniza', id: 'borrar' })) accion = 'borrar';
  } else {
    grabado(T('Todavía no hay héroes', 'No heroes yet'), W / 2, H * 0.42, chico ? 18 : 26, { alin: 'center', apagado: true });
    texto(T('Enciende el primero en el nicho vacío.', 'Light the first one in the empty niche.'), W / 2, H * 0.42 + 30, { alin: 'center', tam: 14, color: '#a09070' });
  }
  // ---- la galería: un nicho de piedra por héroe y uno vacío para el próximo
  const n = heroes.length + 1, sep = chico ? 8 : 14, caben = Math.max(2, Math.floor((W - 40 + sep) / (nichoW + sep)));
  if (sel < selP.desde) selP.desde = sel; if (sel >= selP.desde + caben - 1) selP.desde = Math.max(0, sel - caben + 2); selP.desde = Math.max(0, Math.min(selP.desde, Math.max(0, n - caben)));
  const vis = Math.min(n, caben), gx0 = Math.round(W / 2 - (vis * nichoW + (vis - 1) * sep) / 2);
  // (todos los nombres de las cartas en la misma talla: si alguno no entra en la grande, van todos en la menuda)
  let tallaCarta: 'grande' | 'menuda' = 'grande';
  for (let q = 0; q < vis; q++) { const h3 = heroes[selP.desde + q]; if (h3 && medirGotico(h3.nombre, chico ? 10 : 12, { max: nichoW - 10 }).talla === 'menuda') tallaCarta = 'menuda'; }
  for (let q = 0; q < vis; q++) {
    const i = selP.desde + q, x = gx0 + q * (nichoW + sep), nuevo = i >= heroes.length, act = i === sel && !nuevo, enc = dentro(x, galY, nichoW, nichoH);
    selP.k[i] = Math.max(0, Math.min(1, (selP.k[i] ?? 0) + (act || enc ? dt * 6 : -dt * 4))); const k = suave(selP.k[i]), y = galY - k * (chico ? 4 : 8);
    // (lo que el ratón tiene encima, aparte de la elegida: la carta se enciende)
    selP.h[i] = Math.max(0, Math.min(1, (selP.h[i] ?? 0) + (enc && !E.tactil ? dt * 7 : -dt * 4))); const kh = viejo ? 0 : suave(selP.h[i]);
    // el nicho: un arco apuntado de piedra oscura con filo de oro
    const arco = () => { const r = nichoW / 2; ctx.beginPath(); ctx.moveTo(x, y + nichoH); ctx.lineTo(x, y + r * 0.9); ctx.quadraticCurveTo(x, y + r * 0.1, x + r, y); ctx.quadraticCurveTo(x + nichoW, y + r * 0.1, x + nichoW, y + r * 0.9); ctx.lineTo(x + nichoW, y + nichoH); ctx.closePath(); };
    ctx.save();
    if (k > 0.02) { ctx.shadowColor = `rgba(255,130,40,${0.6 * k})`; ctx.shadowBlur = 18 * k; }
    const g = ctx.createLinearGradient(0, y, 0, y + nichoH); g.addColorStop(0, act ? '#3a2616' : '#1c1612'); g.addColorStop(1, '#090706'); ctx.fillStyle = g; arco(); ctx.fill(); ctx.shadowBlur = 0;
    // la elegida respira (su luz sube y baja como la brasa) y la que tiene el ratón encima se enciende
    const resp = act && !viejo ? 0.75 + 0.25 * Math.sin(t * 2.1) : 1;
    if (!nuevo || k > 0.02) { ctx.save(); arco(); ctx.clip(); const lg = ctx.createRadialGradient(x + nichoW / 2, y + nichoH * 0.86, 2, x + nichoW / 2, y + nichoH * 0.86, nichoH * 0.8); lg.addColorStop(0, `rgba(255,130,40,${(0.16 + 0.3 * k) * resp + 0.22 * kh})`); lg.addColorStop(1, 'rgba(255,110,30,0)'); ctx.fillStyle = lg; ctx.fillRect(x, y, nichoW, nichoH); ctx.restore(); }
    if (menusViejos()) { ctx.lineWidth = act ? 2 : 1; ctx.strokeStyle = act ? '#f0c060' : k > 0.3 || kh > 0.3 ? '#c09a58' : '#5e4c30'; arco(); ctx.stroke(); }
    else { // (menús forjados) el arco de hierro con su filete de latón; la elegida al rojo que respira, la del ratón tibia
      const nc = nicho(nichoW, nichoH); pegarForja(nc, x - 2, y - 2);
      const kc = act ? 0.55 + 0.2 * Math.sin(t * 2.1) : 0.35 * Math.max(k, kh);
      if (kc > 0.02) pegarForja(selloCaliente(nc), x - 2, y - 2, kc);
    }
    if (act && !viejo) brasaCanto(caminoArco(x, y, nichoW, nichoH), t, 0.9);
    rombo2(x + nichoW / 2, y, act ? 5 : 3.5, act ? '#ffb050' : '#8a7046');
    if (nuevo) {
      const cx = x + nichoW / 2, cy = y + nichoH * 0.5, q2 = nichoH * 0.13;
      if (!viejo) { ctx.save(); arco(); ctx.clip(); forjaNueva(cx, cy, y + nichoH * 0.9, nichoW, t, Math.max(k, kh)); ctx.restore(); } ctx.strokeStyle = k > 0.3 ? '#ffd080' : '#8a7046'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - q2, cy); ctx.lineTo(cx + q2, cy); ctx.moveTo(cx, cy - q2); ctx.lineTo(cx, cy + q2); ctx.stroke();
      if (gotica()) textoGotico(T('Nuevo héroe', 'New hero'), cx, y + nichoH - (chico ? 12 : 14), chico ? 9 : 11, { alin: 'center', tono: k > 0.3 ? 'oro' : 'ceniza', encendido: Math.max(0, kh - 0.3), max: nichoW - 10 });
      else texto(T('Nuevo héroe', 'New hero').toUpperCase(), cx, y + nichoH - (chico ? 8 : 14), { alin: 'center', tam: chico ? 8 : 10, color: k > 0.3 ? '#ffe0a0' : '#9a8866', fuente: TITULO });
      anotarToque('crear', nichoW, nichoH);
      pant.crear = [cx, galY + nichoH / 2];
      if (enc && E.clicIzq) { accion = 'crear'; Sonido.efecto('click'); }
    } else {
      // (los pies van más arriba que antes y el héroe un poco más chico: casi tocaban el nombre)
      const nueva = gotica(), h2 = heroes[i], fs = cuadrosHeroe(h2.clase, 'quieto', 'so'), e2 = Math.max(0.6, (nichoH - (nueva ? (chico ? 36 : 54) : chico ? 30 : 44)) / 88);
      ctx.save(); arco(); ctx.clip(); if (!act) ctx.globalAlpha = 0.62 + 0.38 * Math.max(k, kh); ctx.imageSmoothingEnabled = false;
      // con su equipo (el reposo del mundo pintado a la escala de la carta); vivo si es la elegida o la que tiene el ratón
      if (!viejo) { const pies = nueva ? (chico ? 27 : 42) : chico ? 22 : 34, r = nichoW / 2, techo = (dx: number) => { const u = Math.sqrt(Math.max(0, r - Math.abs(dx)) / r); return nichoH - pies - (1 - u) * (1 - u) * 0.9 * r - 2 * u * (1 - u) * 0.1 * r - 3; }; // (el arco de la carta, por dentro)
        heroeCarta(h2, x + r, y + nichoH - pies, e2 * 84, t, act || kh > 0.2, (act ? 0.22 * resp : 0) + 0.3 * kh, i, techo); }
      else if (fs.length) dibujar(ctx, fs[Math.floor(t * 6 + i * 2) % fs.length], x + nichoW / 2, y + nichoH - (chico ? 20 : 30), e2);
      cartaApagada(h2, x, y, nichoW, nichoH, t); ctx.restore();
      if (nueva) {
        // el nombre en la letra gótica (oro la elegida, hueso las demás) y el nivel menudo debajo; lo que no entra se achica
        textoGotico(h2.nombre, x + nichoW / 2, y + nichoH - (chico ? 19 : 18), chico ? 10 : 12, { alin: 'center', tono: act ? 'oro' : 'hueso', talla: tallaCarta, encendido: act ? 0 : Math.max(0, kh - 0.3) * 0.8, max: nichoW - 10 });
        // (héroe propio: el título va menudo entre los pies y el nombre; en el teléfono no entra y va una brasa en la carta)
        const ti2 = tituloDe(h2); if (ti2 && chico) rombo2(x + nichoW - 8, y + nichoH - 6, 2.5, '#ff9040');
        else if (ti2) textoGotico(TT(ti2.n), x + nichoW / 2, y + nichoH - 31, 8, { alin: 'center', tono: 'brasa', talla: 'menuda', max: nichoW - 12 });
        textoGotico(h2.apagado && !sinExtremo() ? etiquetaApagada() : `${T('Nv', 'Lv')} ${h2.nivel}`, x + nichoW / 2, y + nichoH - (chico ? 7 : 6), chico ? 8 : 9, { alin: 'center', tono: h2.apagado || h2.dificultad ? 'sangre' : 'ceniza', talla: 'menuda' });
      } else {
        texto(h2.nombre.toUpperCase(), x + nichoW / 2, y + nichoH - (chico ? 9 : 15), { alin: 'center', tam: chico ? 9 : 11, color: act ? '#fff0c0' : '#c8b890', fuente: TITULO, max: nichoW - 8 });
        texto(`${T('Nv', 'Lv')} ${h2.nivel}`, x + nichoW / 2, y + nichoH - (chico ? 1 : 4), { alin: 'center', tam: chico ? 8 : 9, color: h2.dificultad ? '#ff9070' : '#8a7a5a', fuente: TITULO });
      }
      anotarToque('heroe' + i, nichoW, nichoH);
      pant['heroe' + i] = [x + nichoW / 2, galY + nichoH / 2];
      if (enc && E.clicIzq && !act) { sel = i; E.clicIzq = false; Sonido.efecto('click'); (window as any).__borrar = null; }
    }
    ctx.restore();
  }
  // flechas si hay más héroes que nichos
  if (selP.desde > 0) grabado('‹', gx0 - 22, galY + nichoH / 2 + 8, 24, { apagado: true });
  if (selP.desde + vis < n) grabado('›', gx0 + vis * (nichoW + sep) - sep + 8, galY + nichoH / 2 + 8, 24, { apagado: true });
  return { accion, sel };
}

// crear héroe: ver seleccion.ts
export { dibujarCrear } from './seleccion';
import { cuadroPresentar } from './seleccion';

// ------------------------------------------------------------------ opciones
const opcP = { agarra: '' };
/**
 * Opciones: una losa grabada en el centro. Cada volumen es una vara de hierro con su tramo al rojo y una brasa por
 * perilla (se arrastra, y muestra su tanto por ciento); el idioma y la pantalla completa son llaves de dos posiciones.
 */
/** Las filas de Opciones para el tablero forjado (opciones_forja.ts): cada una pone y guarda lo de siempre. */
export function itemsOpciones(): ItemOpc[] {
  const g = () => { guardarOpciones(); };
  const vara = (id: keyof Opciones, sec: number, nom: string): ItemOpc => ({ id: id as string, sec, nom, tipo: 'vara', ayuda: '', val: () => (opciones[id] as number | undefined) ?? (id === 'voz' ? 0.8 : 0), fijar: (v) => { (opciones as any)[id] = v; aplicarVolumen(); g(); } });
  const llave = (id: string, sec: number, nom: string, ops: string[], val: () => number, fijar: (q: number) => void, no?: (q: number) => boolean): ItemOpc => ({ id, sec, nom, tipo: 'llave', ops, ayuda: '', val, fijar, no });
  const MODOS = ['actual', 'b'] as const;
  const its: (ItemOpc | null)[] = [
    vara('general', 0, T('General', 'Master')), vara('musica', 0, T('Música', 'Music')), vara('efectos', 0, T('Efectos', 'Effects')),
    vara('horror', 0, T('Horror', 'Horror')), vara('voz', 0, T('Voz del héroe', 'Hero voice')),
    vara('brillo', 1, T('Brillo', 'Brightness')),
    llave('vista', 1, T('Vista', 'View'), [T('Lejos', 'Far'), T('Cerca', 'Near'), T('Muy cerca', 'Closest')], () => vistaActual(), (q) => { opciones.vista = q; g(); fijarVista(q); }),
    // (la página del acto en 3D tiene su propia luz: ahí la llave es cuánto detalle lleva cada figura)
    EN3D && !E.tactil ? llave('detalle', 1, T('Detalle', 'Detail'), [T('Pixel', 'Pixel'), T('Fino', 'Fine')], () => (opciones.detalle3d === 'fino' ? 1 : 0), (q) => { if (q) opciones.detalle3d = 'fino'; else delete opciones.detalle3d; fijarDetalle3d(); g(); }) : null,
    EN3D && !E.tactil ? llave('puntero', 1, T('Puntero', 'Pointer'), [T('Chico', 'Small'), T('Mediano', 'Medium'), T('Grande', 'Large')], () => (opciones.puntero === 'chico' ? 0 : opciones.puntero === 'grande' ? 2 : 1), (q) => { if (q === 1) delete opciones.puntero; else opciones.puntero = q ? 'grande' : 'chico'; g(); }) : null,
    EN3D ? null : llave('luz', 1, T('Luz', 'Light'), [T('Clásica', 'Classic'), hayGPU ? T('Avanzada', 'Advanced') : sinTaller() ? T('No disponible', 'Unavailable') : T('Sin GPU', 'No GPU')], () => (hayGPU && (opciones.luz ?? 1) === 1 ? 1 : 0), (q) => { opciones.luz = q as 0 | 1; if (q) opciones.luzElegida = 1; else delete opciones.luzElegida; g(); }, (q) => q === 1 && !hayGPU),
    EN3D ? null : llave('imagen', 1, T('Imagen', 'Image'), [T('Clásica', 'Classic'), cineGL.soportado ? T('Cine', 'Cinema') : sinTaller() ? T('No disponible', 'Unavailable') : T('Sin WebGL2', 'No WebGL2')], () => (cineGL.on ? 1 : 0), (q) => { opciones.imagen = q === 1 ? 'cine' : 'clasica'; cineGL.porUrl = null; cineGL.apagadaPorLenta = false; g(); }, (q) => q === 1 && !cineGL.soportado),
    (PRUEBA || import.meta.env.DEV) && !sinTaller()
      ? llave('movimiento', 1, T('Movimiento', 'Movement'), [T('Antes', 'Before'), T('Ahora', 'Now')], () => MODOS.indexOf(modoAnim() as 'actual' | 'b'), (q) => { fijarModoAnim(MODOS[q]); try { (window as any).__guardarYa?.(); } catch { /* nada */ } setTimeout(() => { const u = new URL(location.href); u.searchParams.delete('modo'); location.replace(u.toString()); }, 150); })
      : filaPantalla(llave),
    // (en el teléfono, en 3D, seis filas no caben a 44 puntos: el idioma está a la vista en el menú de la página y acá le deja su lugar a jugar sin internet)
    EN3D && E.tactil && sinRed.hay ? null : llave('idioma', 2, T('Idioma', 'Language'), ['Español', 'English'], () => (IDI ? 1 : 0), (q) => { opciones.idioma = q as 0 | 1; fijarIdioma(opciones.idioma); g(); }),
    llave('recoger', 2, T('Recoger equipo', 'Pick up gear'), [sinTaller() && E.tactil ? T('Al tocarlo', 'On tap') : T('Con clic', 'On click'), T('Al pasar', 'Walk over')], () => (opciones.recogerEquipo === 1 ? 1 : 0), (q) => { opciones.recogerEquipo = q as 0 | 1; g(); }),
    llave('hud', 3, sinTaller() ? T('Panel', 'HUD') : 'HUD', [T('Rosetón', 'Rose window'), T('Forjado', 'Forged'), T('Clásico', 'Classic')], () => HUDS.indexOf(modoHud()), (q) => { if (q === 0) delete opciones.hud; else opciones.hud = HUDS[q] as 'forjado' | 'clasico'; fijarHud(opciones.hud); ajustar(); g(); }),
    llave('barras', 3, T('Barras de vida', 'Health bars'), [T('Siempre', 'Always'), T('En pelea', 'In combat'), T('Nunca', 'Never')], () => (opciones.barras === 'siempre' ? 0 : opciones.barras === 'nunca' ? 2 : 1), (q) => { opciones.barras = (['siempre', 'pelea', 'nunca'] as const)[q]; g(); }),
    vara('temblor', 4, T('Temblor', 'Shake')),
    llave('destellos', 4, T('Destellos', 'Flashes'), [T('Normales', 'Normal'), T('Suaves', 'Soft')], () => (opciones.destellos ? 1 : 0), (q) => { opciones.destellos = q as 0 | 1; g(); }),
    { id: 'partida', sec: 5, nom: T('Guardado', 'Save file'), tipo: 'accion', ops: [T('Sacar', 'Export'), T('Traer', 'Import'), T('Copias', 'Backups')], ayuda: '', val: () => 0, fijar: (q) => { if (q === 0) void abrirExportar(IDI === 1); else if (q === 1) abrirImportar(IDI === 1); else abrirCopias(IDI === 1); } },
    EN3D && sinRed.hay ? (void mideSinRed(), { id: 'sinred', sec: 5, nom: T('Sin internet', 'Offline'), tipo: 'vara' as const, ayuda: '', val: avanceSinRed, fijar: () => tocaSinRed(), txt: () => dichoSinRed(IDI === 1), dice: ayudaSinRed }) : null,
  ];
  return its.filter((x): x is ItemOpc => !!x);
}
/**
 * (tanda 4 de la revisión de Fable) Pantalla (Ventana, Completa) salía en el iPhone, donde Safari no tiene pantalla completa: tocarla no
 * hacía nada. Ahora, donde el navegador no la tiene, la fila lleva a lo que sí sirve: agregar el juego a la pantalla de inicio (abre el
 * panel de instalar, con los pasos de Safari), y ya instalado no sale (la app ya va a pantalla entera). `__pantallaCompletaVieja` lo de antes.
 */
function soportaCompleta(): boolean {
  if (typeof document === 'undefined') return false;
  const de = document.documentElement as any;
  return !!(document.fullscreenEnabled || (document as any).webkitFullscreenEnabled) && !!(de.requestFullscreen || de.webkitRequestFullscreen);
}
function pedirCompleta(q: number) {
  const d = document as any, de = document.documentElement as any;
  try { if (q === 0) (d.exitFullscreen ?? d.webkitExitFullscreen)?.call(d); else (de.requestFullscreen ?? de.webkitRequestFullscreen)?.call(de); } catch { /* nada */ }
}
function filaPantalla(llave: (id: string, sec: number, nom: string, ops: string[], val: () => number, fijar: (q: number) => void) => ItemOpc): ItemOpc | null {
  const completa = () => (typeof document !== 'undefined' && (document.fullscreenElement || (document as any).webkitFullscreenElement) ? 1 : 0);
  const sin = W_.__pantallaSinCompleta === true || !soportaCompleta();
  if (viejo4('__pantallaCompletaVieja') || !sin || !E.tactil) return llave('pantalla', 1, T('Pantalla', 'Screen'), [T('Ventana', 'Window'), T('Completa', 'Full')], completa, pedirCompleta);
  if (instalada()) return null;
  return { id: 'pantalla_inicio', sec: 1, nom: T('Pantalla completa', 'Full screen'), tipo: 'accion', ops: [T('Agregar a inicio', 'Add to Home')], ayuda: '', val: () => 0, fijar: () => abrirInstalar(IDI === 1) };
}
const W_ = globalThis as any;
const fondoOpciones = () => { const pt = dibujarPortada(performance.now() / 1000, { sinTitulo: true }); if (!pt) { fondoVigilia(performance.now() / 1000, W / 2, H * 0.62, 320); } return true; };
/** Hornea el tablero de Opciones mientras la portada está quieta (así al abrir no hay tirón). */
export function precalentarMenus() { if (!(window as any).__menusViejos) precalentarOpciones(itemsOpciones()); }
export function dibujarOpciones(t: number, fondo: boolean): 'volver' | null {
  // (el tablero forjado; `__menusViejos` vuelve a la losa de antes)
  if (!(window as any).__menusViejos) return opcionesForja(t, fondo, itemsOpciones(), fondoOpciones);
  const chico = H < 520, got = gotica();
  // en el teléfono (táctil y bajo) va en rejilla de tres columnas con el rótulo encima: así cada mando mide 44 puntos de
  // pantalla (en una columna de 15 filas cada fila quedaba en 18 puntos: no se podía tocar bien)
  const rejilla = chico && E.tactil && W >= 600 && !(window as any).__opcionesViejas;
  if (fondo) { fondoVigilia(t, W / 2, H * 0.62, 320); brasas(t, 22); } else { ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(0, 0, W, H); }
  const pant: Record<string, [number, number]> = ((window as any).__pantalla = {});
  (window as any).__toquesMenu = {};
  const D44 = DEDO();
  // ---- la disposición: cada mando en su celda (el rótulo, dónde va el mando y de qué tamaño)
  interface Celda { lx: number; ly: number; vx: number; vy: number; vw: number; vh: number; pct: [number, number]; arriba: boolean }
  const FILAS = 16, VARAS = 7;
  let w: number, h: number, x: number, y: number, tituloY: number, celda: (i: number) => Celda, sepY = -1, volverR: [number, number, number, number];
  if (rejilla) {
    const mg = Math.max(SEGURO.l / Math.max(0.1, ESCALA), SEGURO.r / Math.max(0.1, ESCALA), 46), cab = Math.max(56, D44 + 24), rows = 4, cols = 4, gap = 12;
    x = Math.round(mg - 18); w = Math.round(W - 2 * x); y = 4; h = H - 8; tituloY = y + 30;
    const gx = mg, gw = W - 2 * mg, cw = (gw - gap * (cols - 1)) / cols, top = y + cab, rh = (H - 10 - top) / rows;
    celda = (i: number) => { const c = Math.floor(i / rows), r = i % rows, cx = gx + c * (cw + gap), cy = top + r * rh; const vh = Math.max(D44, Math.min(rh - 16, D44 + 4)); return { lx: cx, ly: cy + 11, vx: cx, vy: cy + 14, vw: cw, vh, pct: [cx + cw, cy + 11], arriba: true }; };
    volverR = [mg - 4, y + 4, 112, D44];
  } else {
    const cab = chico ? 44 : 74, pie = chico ? 46 : 70, sep = chico ? 10 : 34;
    const fh = Math.max(18, Math.min(chico ? (H < 420 ? 21 : 26) : H < 800 ? 35 : 43, Math.floor((H - 12 - cab - sep - pie) / FILAS)));
    w = Math.min(W - 24, chico ? 560 : 600); h = Math.min(H - 12, cab + fh * FILAS + sep + pie); x = Math.round(W / 2 - w / 2); y = Math.round(H / 2 - h / 2);
    tituloY = y + (chico ? 28 : 46);
    const lx = x + (chico ? 22 : 36), vx = x + w * 0.44, vw = w * 0.56 - (chico ? 70 : 96);
    celda = (i: number) => { const yy = y + cab + i * fh + (i >= VARAS ? (chico ? 6 : 18) : 0); return { lx, ly: yy + fh / 2, vx, vy: yy, vw, vh: fh, pct: [x + w - (chico ? 20 : 34), yy + fh / 2], arriba: false }; };
    sepY = y + cab + VARAS * fh + (chico ? 2 : 6);
    const bw = chico ? 150 : 200, bh = chico ? 30 : 40;
    volverR = [W / 2 - bw / 2, y + h - pie / 2 - bh / 2 - (chico ? 0 : 4), bw, bh];
  }
  // la losa: esquinas cortadas, hierro oscuro, doble filo de oro y rombos en los cuatro costados
  const c = 14, losa = (m: number) => { ctx.beginPath(); ctx.moveTo(x + c + m, y + m); ctx.lineTo(x + w - c - m, y + m); ctx.lineTo(x + w - m, y + c + m); ctx.lineTo(x + w - m, y + h - c - m); ctx.lineTo(x + w - c - m, y + h - m); ctx.lineTo(x + c + m, y + h - m); ctx.lineTo(x + m, y + h - c - m); ctx.lineTo(x + m, y + c + m); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(34,26,20,0.97)'); g.addColorStop(0.5, 'rgba(18,14,11,0.97)'); g.addColorStop(1, 'rgba(8,6,5,0.98)'); ctx.fillStyle = g; losa(0); ctx.fill(); ctx.restore();
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#b08a4a'; losa(0); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(176,138,74,0.35)'; losa(5); ctx.stroke();
  for (const [rx, ry] of [[x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2]]) rombo2(rx, ry, 6, '#e0b060');
  grabado(T('Opciones', 'Options'), W / 2, tituloY, rejilla ? 20 : chico ? 18 : 26, { alin: 'center', brillo: 0.4 }); rayaOro(W / 2 - 130, tituloY + (chico ? 6 : 10), 260);
  let n = 0;
  const rotulo = (sx: string, cc: Celda) => {
    if (got) textoGotico(sx, cc.lx, cc.ly, rejilla ? 10 : chico ? 12 : 14, { tono: 'hueso', medio: !cc.arriba, max: cc.arriba ? cc.vw * 0.7 : w * 0.4 });
    else texto(sx.toUpperCase(), cc.lx, cc.arriba ? cc.ly + 4 : cc.ly + 4, { tam: chico ? 11 : 13, color: '#d8c8a0', fuente: TITULO });
  };
  const vara = (nom: string, k: keyof Opciones) => {
    const cc = celda(n++); rotulo(nom, cc);
    const v = (opciones[k] as number | undefined) ?? (k === 'voz' ? 0.8 : 0), cy = cc.vy + cc.vh / 2, vx = cc.vx + (cc.arriba ? 10 : 0), vw = cc.vw - (cc.arriba ? 20 : 0), enc = dentro(vx - 12, cc.vy, vw + 24, cc.vh);
    anotarToque(k as string, vw + 24, cc.vh);
    if (E.izq && (opcP.agarra === k || (enc && !opcP.agarra))) { opcP.agarra = k; (opciones as any)[k] = Math.max(0, Math.min(1, (E.x - vx) / vw)); aplicarVolumen(); guardarOpciones(); }
    const act = opcP.agarra === k || enc;
    ctx.fillStyle = '#050403'; ctx.fillRect(vx - 1, cy - 4, vw + 2, 8); ctx.fillStyle = '#231b14'; ctx.fillRect(vx, cy - 3, vw, 6);
    const tg = ctx.createLinearGradient(vx, 0, vx + vw * v, 0); tg.addColorStop(0, '#6a2408'); tg.addColorStop(0.7, '#d0601a'); tg.addColorStop(1, '#ffc060'); ctx.fillStyle = tg; ctx.fillRect(vx, cy - 3, vw * v, 6);
    ctx.fillStyle = 'rgba(255,230,170,0.25)'; ctx.fillRect(vx, cy - 3, vw * v, 2);
    for (let q = 1; q < 4; q++) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(Math.round(vx + (vw * q) / 4), cy - 3, 1, 6); }
    const px = vx + vw * v, lat = 0.8 + 0.2 * Math.sin(t * 9 + vx);
    const hg = ctx.createRadialGradient(px, cy, 0, px, cy, act ? 22 : 15); hg.addColorStop(0, `rgba(255,150,50,${(act ? 0.7 : 0.4) * lat})`); hg.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = hg; ctx.fillRect(px - 24, cy - 24, 48, 48);
    rombo2(px, cy, act ? 9 : 7.5, '#1a0e06'); rombo2(px, cy, act ? 7.5 : 6, '#ff8a2a'); rombo2(px, cy, 3, '#fff0b0');
    const pt = `${Math.round(v * 100)} %`;
    if (got) textoGotico(pt, cc.pct[0], cc.pct[1], rejilla ? 10 : chico ? 12 : 14, { alin: 'right', medio: !cc.arriba, tono: act ? 'brasa' : 'hueso' });
    else texto(pt, cc.pct[0], cc.pct[1] + 5, { alin: 'right', tam: chico ? 12 : 14, color: act ? '#ffe0a0' : '#b8a480', fuente: TITULO });
    pant[k as string] = [vx + vw / 2, cy];
  };
  if (!E.izq) opcP.agarra = '';
  vara(T('Volumen general', 'Master volume'), 'general');
  vara(T('Música', 'Music'), 'musica');
  vara(T('Efectos', 'Effects'), 'efectos');
  vara(T('Horror', 'Horror'), 'horror');
  vara(T('Voz del héroe', 'Hero voice'), 'voz');
  vara(T('Brillo', 'Brightness'), 'brillo');
  vara(T('Temblor', 'Shake'), 'temblor');
  if (sepY > 0) rayaOro(x + 40, sepY, w - 80, 0.5);
  // llave de dos o tres posiciones: la elegida al rojo, la otra apagada
  const llave = (nom: string, ops: string[], cual: number, id: string): number | null => {
    const cc = celda(n++); rotulo(nom, cc); let r: number | null = null;
    const gap = cc.arriba ? 6 : 8, tw = cc.arriba ? (cc.vw - gap * (ops.length - 1)) / ops.length : Math.min(150, (w * 0.56 - (chico ? 30 : 40) - (ops.length - 2) * 8) / ops.length);
    const th = cc.arriba ? cc.vh : cc.vh - (chico ? 6 : 12), ty = cc.arriba ? cc.vy : cc.vy + (cc.vh - th) / 2;
    ops.forEach((o, q) => { const bx = cc.vx + q * (tw + gap), sel2 = q === cual, enc = dentro(bx, ty, tw, th);
      anotarToque(id + q, tw, th);
      const gg = ctx.createLinearGradient(0, ty, 0, ty + th); gg.addColorStop(0, sel2 ? '#5a2a10' : '#1e1812'); gg.addColorStop(1, sel2 ? '#2a1206' : '#0c0a08'); ctx.fillStyle = gg; ctx.fillRect(bx, ty, tw, th);
      ctx.strokeStyle = sel2 ? '#f0b858' : enc ? '#a08450' : '#4e4028'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, ty + 0.5, tw - 1, th - 1);
      if (sel2) rombo2(bx + 9, ty + th / 2, 3.5, '#ffb050');
      if (got) textoGotico(o, bx + tw / 2 + (sel2 ? 4 : 0), ty + th / 2, rejilla ? 11 : chico ? 10 : 12, { alin: 'center', medio: true, max: tw - (sel2 ? 16 : 6), tono: sel2 ? 'brasa' : enc ? 'hueso' : 'ceniza' });
      else texto(o.toUpperCase(), bx + tw / 2 + (sel2 ? 5 : 0), ty + th / 2 + 4, { alin: 'center', tam: chico ? 10 : 12, color: sel2 ? '#fff0c0' : enc ? '#d8c8a0' : '#8a7a5c', fuente: TITULO });
      if (enc && E.clicIzq && !sel2) { r = q; Sonido.efecto('click'); }
      pant[id + q] = [bx + tw / 2, ty + th / 2]; });
    return r;
  };
  const li = llave(T('Idioma', 'Language'), ['Español', 'English'], IDI ? 1 : 0, 'idioma');
  if (li !== null) { opciones.idioma = li as 0 | 1; fijarIdioma(opciones.idioma); guardarOpciones(); E.clicIzq = false; }
  // la vista: cuánto se acerca la cámara (el héroe y el mundo más grandes; se ve menos alrededor)
  const lv = llave(T('Vista', 'View'), [T('Lejos', 'Far'), T('Cerca', 'Near'), T('Muy cerca', 'Closest')], vistaActual(), 'vista');
  if (lv !== null) { opciones.vista = lv; guardarOpciones(); fijarVista(lv); E.clicIzq = false; }
  // la luz: clásica (la de siempre) o avanzada (cada fuego ilumina los cuerpos y los muros según su relieve; tarjeta gráfica)
  const lz = llave(T('Luz', 'Light'), [T('Clásica', 'Classic'), hayGPU ? T('Avanzada', 'Advanced') : sinTaller() ? T('No disponible', 'Unavailable') : T('Sin GPU', 'No GPU')], hayGPU && (opciones.luz ?? 1) === 1 ? 1 : 0, 'luz');
  if (lz !== null && (lz === 0 || hayGPU)) { opciones.luz = lz as 0 | 1; if (lz) opciones.luzElegida = 1; else delete opciones.luzElegida; guardarOpciones(); E.clicIzq = false; }
  const lim = llave(T('Imagen', 'Image'), [T('Clásica', 'Classic'), T('Cine', 'Cinema')], cineGL.on ? 1 : 0, 'imagen');
  if (lim !== null) { opciones.imagen = lim === 1 ? 'cine' : 'clasica'; cineGL.porUrl = null; guardarOpciones(); E.clicIzq = false; }
  const ld = llave(T('Destellos', 'Flashes'), [T('Normales', 'Normal'), T('Suaves', 'Soft')], opciones.destellos ? 1 : 0, 'destellos');
  if (ld !== null) { opciones.destellos = ld as 0 | 1; guardarOpciones(); E.clicIzq = false; }
  // el HUD: el forjado (por omisión) o la barra de siempre
  const lh = llave(sinTaller() ? T('Panel', 'HUD') : 'HUD', [T('Rosetón', 'Rose window'), T('Forjado', 'Forged'), T('Clásico', 'Classic')], HUDS.indexOf(modoHud()), 'hud');
  if (lh !== null) { if (lh === 0) delete opciones.hud; else opciones.hud = HUDS[lh] as 'forjado' | 'clasico'; fijarHud(opciones.hud); ajustar(); guardarOpciones(); E.clicIzq = false; }
  // las barras de vida sobre los enemigos: siempre, solo en pelea (por omisión) o nunca
  const lb = llave(T('Barras de vida', 'Health bars'), [T('Siempre', 'Always'), T('En pelea', 'In combat'), T('Nunca', 'Never')], opciones.barras === 'siempre' ? 0 : opciones.barras === 'nunca' ? 2 : 1, 'barras');
  if (lb !== null) { opciones.barras = (['siempre', 'pelea', 'nunca'] as const)[lb]; guardarOpciones(); E.clicIzq = false; }
  // el equipo del piso: solo con clic (como en Diablo) o también al pasarle por encima, el mágico o mejor
  const lr = llave(T('Recoger equipo', 'Pick up gear'), [sinTaller() && E.tactil ? T('Al tocarlo', 'On tap') : T('Con clic', 'On click'), T('Al pasar', 'Walk over')], opciones.recogerEquipo === 1 ? 1 : 0, 'recoger');
  if (lr !== null) { opciones.recogerEquipo = lr as 0 | 1; guardarOpciones(); E.clicIzq = false; }
  const completa = typeof document !== 'undefined' && !!document.fullscreenElement;
  if ((PRUEBA || import.meta.env.DEV) && !sinTaller()) {
    // la prueba de movimiento: en el lugar de Pantalla (no cambia la rejilla del teléfono), cómo se mueven los cuerpos.
    // Cambiar recarga el juego (los atlas del modo y lo pintado son otros); la partida de la prueba se guarda antes.
    const MODOS = ['actual', 'b'] as const;
    const lm = llave(T('Movimiento', 'Movement'), [T('Antes', 'Before'), T('Ahora', 'Now')], MODOS.indexOf(modoAnim() as 'actual' | 'b'), 'movimiento');
    if (lm !== null) { E.clicIzq = false; fijarModoAnim(MODOS[lm]); try { (window as any).__guardarYa?.(); } catch { /* nada */ } setTimeout(() => { const u = new URL(location.href); u.searchParams.delete('modo'); location.replace(u.toString()); }, 150); }
  } else {
    const lp = llave(T('Pantalla', 'Screen'), [T('Ventana', 'Window'), T('Completa', 'Full')], completa ? 1 : 0, 'pantalla');
    if (lp !== null) { E.clicIzq = false; try { if (lp === 0) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* nada */ } }
  }
  // la partida: sacarla como código o traerla de otro sitio (el guardado es de cada dirección web)
  const lt = llave(T('Partida', 'Save'), [T('Sacar', 'Export'), T('Traer', 'Import'), T('Copias', 'Backups')], -1, 'partida');
  if (lt !== null) { E.clicIzq = false; E.izq = false; if (lt === 0) void abrirExportar(IDI === 1); else if (lt === 1) abrirImportar(IDI === 1); else abrirCopias(IDI === 1); }
  const [bx, by, bw, bh] = volverR;
  pant.volver = [bx + bw / 2, by + bh / 2];
  if (boton((rejilla ? '‹ ' : '') + T('Volver', 'Back'), bx, by, bw, bh, { tam: chico ? 14 : 16, gotico: true, id: 'volver' })) { E.clicIzq = false; return 'volver'; }
  // créditos de terceros (licencia MIT)
  if (!rejilla) texto(T('Efectos: pixelfx (MIT) de Patch, Hugo Duprez y Hollow Crown', 'Effects: pixelfx (MIT) by Patch, Hugo Duprez and Hollow Crown'), W / 2, Math.min(H - 4, y + h + 14), { alin: 'center', tam: 10, color: '#7a6a50' });
  return null;
}

export function pantallaCarga(k: number, msg: string, t: number) {
  if (!(window as any).__cargaVieja && cargaForja(k, msg, t)) { document.getElementById('carga0')?.remove(); return; } // (barra_forja.ts: el nombre que late y la hoja de hierro)
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  brasas(t, 20);
  // pensado para pantallas bajas (teléfono apaisado): título arriba con su alto acotado y la barra abajo con margen
  const th = Math.min(H * 0.5, 300), tw = Math.min(W * 0.62, th / 0.6);
  const ty = Math.max(8, H * 0.06) + (tw * 0.6) / 2;
  tituloFijo(W / 2, ty, tw, 0.9);
  const w = Math.min(420, W - 80), x = W / 2 - w / 2, y = Math.max(ty + (tw * 0.6) / 2 + 16, H - 78);
  ctx.fillStyle = '#140f0b'; ctx.fillRect(x, y, w, 12); ctx.fillStyle = '#a0401a'; ctx.fillRect(x, y, w * k, 12);
  ctx.strokeStyle = '#5a4a30'; ctx.strokeRect(x + 0.5, y + 0.5, w, 12);
  texto(msg, W / 2, y + 34, { alin: 'center', tam: 13, color: '#a09070' });
}

// ------------------------------------------------------------------ entre actos, la revelación y los finales
// Usan la misma máquina que la intro: escenas pintadas con los assets, cámara lenta, franjas de cine y la voz a máquina.
const DUR_TOMA = 7;
/** Cámara al centro de la escena (cada bloque son 5 baldosas de 8 px de alto). */
const centroY = (m: MapaGotico) => ((m.ancho + m.alto) / 2) * 5 * 8;
/** Una figura en la toma: el heraldo pálido, la silueta de Ozmaren o el dios dorado. */
function figura(id: string, t: number, x: number, y: number, k: number) {
  const sprite = id === 'heraldo' ? spriteVesperio() : SPRITE_OZMAREN;
  const fs = cuadrosMonstruo(sprite, id === 'heraldo' ? 'caminar' : 'quieto', id === 'heraldo' ? 'o' : 's'); const q = fs[Math.floor(t * (id === 'heraldo' ? 8 : 4)) % Math.max(1, fs.length)];
  if (!q) return;
  if (id === 'heraldo') { ctx.globalAlpha = 0.65 * k; dibujarTenido(ctx, q, x - t * 14, y, '#e8e0ff', 0.75, 1.6); ctx.globalAlpha = 1; return; }
  const esc = Math.min(2.2, (H * 0.6) / Math.max(1, q.h));
  dibujarTenido(ctx, q, x, y + H * 0.25, '#000', 0.85, esc);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * k * (0.7 + 0.3 * Math.sin(t * 3));
  dibujarTenido(ctx, q, x, y + H * 0.25, id === 'aun_saar' ? '#ffd060' : '#ff5020', 1, esc); ctx.restore();
}
function lluviaDe(escenaId: string, t: number) {
  if (escenaId === 'nieve') lluviaCeniza(t, 1, 0); else if (escenaId === 'infierno' || escenaId === 'fortaleza') lluviaCeniza(t, 1, 0.45);
  else if (escenaId === 'cementerio' || escenaId === 'catedral' || escenaId === 'campamento') lluvia(t, 0.5); else lluviaCeniza(t, 0.5, 0.15);
}
/** Franjas, viñeta, fundidos y la línea escrita a máquina. */
function marcoCine(linea: string | null, tl: number, dur: number) {
  vineta();
  const fr = Math.round(H * 0.07); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, fr); ctx.fillRect(0, H - fr, W, fr);
  const f = Math.min(1, tl / 1.2, (dur - tl) / 1.2);
  ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, f)})`; ctx.fillRect(0, 0, W, H);
  // (el renglón de abajo queda siempre a la misma altura y los largos crecen hacia arriba: con 3 o 4 renglones el texto
  // se metía en la franja negra. Cuántos son sale de la línea entera, no de lo ya escrito, para que no salte al tipear)
  if (linea) { const ancho = Math.min(760, W - 80), n = envolver(linea, ancho, 20, TITULO).length, y0 = H - fr - 26 - Math.max(1, n - 1) * 26;
    envolver(maquina(linea, tl - 0.7), ancho, 20, TITULO).forEach((l, k) => texto(l, W / 2, y0 + k * 26, { alin: 'center', tam: 20, color: '#e8dcc0', fuente: TITULO })); }
  texto(E.tactil && !viejo3('__pistasTecladoViejas') ? T('Toca para saltar', 'Tap to skip') : T('Clic o Esc para saltar', 'Click or Esc to skip'), W - 16, H - 14, { alin: 'right', tam: 11, color: '#5a5040' });
}
/** Cinemática al cerrar un acto. Devuelve true cuando terminó. */
const DUR_CARTA = 7.5;
const cartaEsp = { acto: -1, desde: -1, ult: 0 };
const NARRA_ACTO1: [string, string] = ['La brasa cayó sobre Santa Oria. Desde entonces el valle no duerme, y los muertos tampoco.', 'The ember fell on Santa Oria. Since then the valley does not sleep, and neither do the dead.'];
export function dibujarEntreacto(acto: number, t: number, eleccion?: FinalElegido): boolean {
  const todas = ENTREACTO[acto] ?? [];
  // primero la carta ilustrada del acto que empieza, con su nombre y la primera línea de la narración
  prepararCarta(acto + 1);
  // (en una partida nueva la carta del acto 1 casi nunca llegó en el primer cuadro y el entreacto se cerraba solo: se
  // espera hasta 3 s en negro a que baje, y la carta corre desde que se ve. `__cartaSinEspera` vuelve a lo de antes)
  if (!(window as any).__cartaSinEspera) {
    if (cartaEsp.acto !== acto || t < cartaEsp.ult) { cartaEsp.acto = acto; cartaEsp.desde = -1; }
    cartaEsp.ult = t;
    if (cartaEsp.desde < 0) {
      if (dibujarCarta(acto + 1, 0, '', DUR_CARTA)) cartaEsp.desde = t;
      else if (t < 3) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return false; }
      else cartaEsp.desde = 0;
    }
    t = Math.max(0, t - cartaEsp.desde);
  }
  if (t < DUR_CARTA) {
    const t0 = todas[0]; const linea = t0 ? (eleccion && t0.textoSegun?.[eleccion]) || t0.texto : acto === 0 ? NARRA_ACTO1 : null;
    if (dibujarCarta(acto + 1, t, linea ? TT(linea) : '', DUR_CARTA)) return false;
  }
  // después de la carta siguen las tomas (sin la primera, que ya se leyó en la carta); si la carta no llegó, todas
  let tomas = todas;
  if (t >= DUR_CARTA) { tomas = todas.slice(1); t -= DUR_CARTA; }
  const i = Math.floor(t / DUR_TOMA);
  if (i >= tomas.length) return true;
  const tm = tomas[i], tl = t - i * DUR_TOMA, k = tl / DUR_TOMA;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const m = escena(tm.escena, tm.seed).mapa;
  camara(() => pintarMapa(m, (i % 2 ? -1 : 1) * (tl * 6 - 20), centroY(m) - 20 + tl * 4, t, undefined, 1.6 + suave(k) * 0.3), 1);
  oscuridad(tm.escena === 'infierno' ? 0.45 : 0.6, [[W / 2, H * 0.55, 220 * titila(t)]]);
  if (tm.figura) figura(tm.figura, tl, W * 0.62, H * 0.62, Math.min(1, tl / 2));
  lluviaDe(tm.escena, t);
  if (tm.escena === 'infierno' || tm.escena === 'arcano') brasas(t, 30);
  const linea = (eleccion && tm.textoSegun?.[eleccion]) || tm.texto;
  marcoCine(TT(linea), tl, DUR_TOMA);
  texto(`${T('Acto', 'Act')} ${acto + 1}`, W / 2, Math.round(H * 0.07) + 30, { alin: 'center', tam: 13, color: `rgba(200,170,120,${Math.min(1, tl / 2) * 0.8})`, fuente: TITULO });
  return false;
}
/** Una brasa que late en el centro (la Brasa de Ozmaren). */
function brasaViva(t: number, x: number, y: number, k: number, gris = 0) {
  const r = (38 + Math.sin(t * 5) * 6) * (1 - gris * 0.6);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
  if (gris > 0) { g.addColorStop(0, `rgba(180,180,180,${k})`); g.addColorStop(0.3, `rgba(90,90,90,${0.6 * k})`); }
  else { g.addColorStop(0, `rgba(255,230,160,${k})`); g.addColorStop(0.25, `rgba(255,110,30,${0.8 * k})`); }
  g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
}
const DUR_REV = 7;
/** Al caer Ozmaren: la revelación y la elección. Devuelve la elección (una vez) o 'fin' cuando termina el desenlace. */
export function dibujarRevelacion(t: number, eleccion: FinalElegido | null): FinalElegido | 'fin' | null {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const m = escena('infierno', 5).mapa;
  camara(() => pintarMapa(m, -10 + Math.min(t, 30) * 1.5, centroY(m), t, undefined, 1.8), 1);
  oscuridad(0.8);
  if (eleccion) {
    brasaViva(t, W / 2, H * 0.45, 1, eleccion === 'destruir' ? Math.min(1, t / 3) : 0);
    if (eleccion === 'absorber') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.min(W, 200 + t * 120)); g.addColorStop(0, `rgba(255,90,20,${Math.max(0, 0.4 - t * 0.04)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    brasas(t, 40, eleccion === 'absorber');
    marcoCine(TT(TRAS_ELEGIR[eleccion]), t, 9);
    return t > 9 ? 'fin' : null;
  }
  brasaViva(t, W / 2, H * 0.45, Math.min(1, t / 2));
  brasas(t, 30);
  const n = REVELACION.length, i = Math.min(n - 1, Math.floor(t / DUR_REV));
  if (t < n * DUR_REV) { marcoCine(TT(REVELACION[i]), t - i * DUR_REV, DUR_REV); return null; }
  // la elección
  vineta();
  texto(TT(REVELACION[n - 1]).split('. ')[0] + '.', W / 2, H * 0.68, { alin: 'center', tam: 16, color: '#c8b890', fuente: TITULO });
  let r: FinalElegido | null = null;
  const bw = 230, by = H * 0.74;
  if (boton(TT(OPCIONES_BRASA.destruir), W / 2 - bw - 20, by, bw, 40, { tam: 16, color: '#c0d0e0' })) r = 'destruir';
  if (boton(TT(OPCIONES_BRASA.absorber), W / 2 + 20, by, bw, 40, { tam: 16, color: '#ffa060' })) r = 'absorber';
  return r;
}
/** Al entregar la Corona: el epílogo del final que te tocó, con el párrafo de Vigdis antes de la última línea. Devuelve true cuando terminó. */
export function dibujarFinal(t: number, final: Final = 'vigilia', vigdis?: string, ecos: [string, string][] = []): boolean {
  const ep = EPILOGOS[final];
  const lineas = [...ep.lineas]; if (vigdis === 'salvar' || vigdis === 'sacrificar') lineas.splice(lineas.length - 1, 0, ep.vigdis[vigdis]);
  if (ecos.length) lineas.splice(lineas.length - 1, 0, ...ecos.slice(0, 3)); // (hasta dos de los encargos y la de Vesperio, ver `ecosFinal`)
  const dur = 7.5, i = Math.floor(t / dur);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (i >= lineas.length) {
    const k = Math.min(1, (t - lineas.length * dur) / 2);
    brasas(t, 40, ep.arde);
    logo(W / 2, H * 0.4, k, t, Math.min(56, W / 16));
    texto(TT(ep.titulo), W / 2, H * 0.54, { alin: 'center', tam: 20, color: `rgba(220,200,160,${k})`, fuente: TITULO });
    texto(T('Fin', 'The End'), W / 2, H * 0.6, { alin: 'center', tam: 14, color: `rgba(180,160,120,${k})`, fuente: TITULO });
    return t > lineas.length * dur + 7;
  }
  const tl = t - i * dur;
  const esc = ep.escenas[Math.min(2, Math.floor(i * 3 / lineas.length))];
  const m = escena(esc, 3 + i).mapa;
  camara(() => pintarMapa(m, (i % 2 ? -1 : 1) * (tl * 5 - 15), centroY(m) + 10 - tl * 3, t, undefined, 1.7 + suave(tl / dur) * 0.2), 1);
  oscuridad(ep.arde ? 0.62 : 0.5, [[W / 2, H * 0.5, 240 * titila(t)]]);
  if (final === 'vigilia' || final === 'corona_fria') { lluvia(t, final === 'corona_fria' ? 0.5 : 0.25); ctx.fillStyle = final === 'corona_fria' ? 'rgba(150,170,200,0.16)' : 'rgba(120,130,150,0.1)'; ctx.fillRect(0, 0, W, H); }
  if (final === 'cielo') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 60; k++) { const sx = ((k * 137.5) % 1) * W, sy = ((t * (30 + (k % 7) * 8) + k * 41) % (H + 40)) - 20; ctx.fillStyle = `rgba(255,${200 + (k % 3) * 20},120,${0.25 + (k % 5) * 0.08})`; ctx.fillRect(((sx + k * 53) % W), sy, 2, 4); } ctx.restore(); }
  if (ep.arde) { brasas(t, 40); if (i < 2) figura('aun_saar', tl, W / 2, H * 0.5, 1); }
  if (i === lineas.length - 1) { const g = ctx.createRadialGradient(W * 0.72, H * 0.2, 0, W * 0.72, H * 0.2, 40 + Math.sin(t * 6) * 4); const k = Math.min(1, tl / 1.2); const c = ep.arde ? '255,90,20' : final === 'cielo' ? '255,220,140' : '160,190,230'; g.addColorStop(0, `rgba(255,230,190,${k})`); g.addColorStop(0.3, `rgba(${c},${0.6 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  marcoCine(TT(lineas[i]), tl, dur);
  return false;
}

/**
 * Después del epílogo: volver a empezar con todo lo tuyo (Nueva Partida+) o quedarte en este mundo.
 * Devuelve 'empezar', 'quedarse' o null mientras decide.
 */
export function dibujarCiclo(t: number, d: DatosHeroe): 'empezar' | 'quedarse' | null {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  brasas(t, 60, true);
  const k = Math.min(1, t / 1.5);
  texto(T('La rueda vuelve a girar', 'The wheel turns again'), W / 2, H * 0.24, { alin: 'center', tam: 30, color: `rgba(240,200,140,${k})`, fuente: TITULO });
  const lin = [
    ['La sed no muere. Solo duerme hasta que alguien vuelve a cantar de noche.', 'Thirst does not die. It only sleeps until someone sings at night again.'],
    ['Puedes bajar otra vez a Velmora con todo lo que ganaste: tu nivel, tus armas, tu bolsa, tu oro, tu baúl y Thor.', 'You can descend to Velmora again with everything you earned: your level, your weapons, your pack, your gold, your chest and Thor.'],
    ['La historia empieza de nuevo, los monstruos son más duros y el botín, mejor.', 'The story starts over, the monsters are harder and the loot is better.'],
  ] as [string, string][];
  lin.forEach((l, i) => texto(TT(l), W / 2, H * 0.34 + i * 26, { alin: 'center', tam: 14, color: `rgba(200,180,150,${Math.min(1, Math.max(0, t - 0.6 - i * 0.5))})` }));
  if (t < 2) return null;
  let r: 'empezar' | 'quedarse' | null = null;
  if (boton(T('Volver a empezar: ', 'Start over: ') + TT(siguienteCiclo(d)), W / 2 - 160, H * 0.56, 320, 42, { tam: 16, color: '#ff8060' })) r = 'empezar';
  if (boton(T('Quedarme en este mundo', 'Stay in this world'), W / 2 - 160, H * 0.56 + 56, 320, 34, { tam: 14 })) r = 'quedarse';
  texto(T('Siempre puedes volver a empezar desde la lista de héroes.', 'You can always start over from the hero list.'), W / 2, H * 0.56 + 112, { alin: 'center', tam: 12, color: '#7a6a50' });
  return r;
}
