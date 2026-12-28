// La llegada puesta en el juego: el cartel del principio (el nombre sobre la tormenta viva, esperando el primer toque, que además le da permiso al sonido), la toma sin corte de entrada3d.ts con el nombre del lugar,
// y al terminar el HUD que aparece. Un toque o una tecla la acortan.
import { ctx, E, MW, MH, W, H, ESCALA, SEGURO, enMundo, pulso, ALTO_HUD, ZM } from '../nucleo/lienzo';
import { boton } from '../ui/comun';
import { textoGotico, medirGotico } from '../ui/texto_gotico';
import { Sonido } from '../audio/sonido';
import { actualizar, type Juego } from '../juego/mundo';
import { m3, RAIZ } from './escena3d';
import { Entrada3D } from './entrada3d';
import { Fogata3D } from './fogata3d';
import { ZONAS } from '../mundo/actos';

let L: Entrada3D | null = null, espera = false, t0 = 0, alfa = 0, corta = 0, velo = 0, foto: { img: HTMLCanvasElement; w: number; h: number } | null = null; const logo: Record<string, HTMLImageElement> = {};
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const pide = (n: string) => { if (logo[n]) return logo[n]; const i = new Image(); i.src = new URL(`./mov/extra/portada/nombre/${n}.webp`, document.baseURI).href; return (logo[n] = i); };
const ef = (id: string, o: any) => { try { Sonido.efecto(id, o); } catch { /* sin sonido */ } };
/** Dónde está el fuego que se mira (el de los lugares con nombre de fuego, o el centro). */
const hogar = (j: Juego): [number, number] => { const l = (((j.zona as any).lugares ?? []) as { cx: number; cy: number; papel?: string }[]).find((q) => q.papel === 'hito'); return l ? [l.cx + 0.5, l.cy + 0.5] : [j.heroe.x - 5, j.heroe.y - 5]; };
/** Trae la catedral y deja la toma lista (con la pantalla del viaje puesta). */
export async function prepararLlegada(j: Juego) { if (!m3.M || (globalThis as any).__sinLlegada3d) return; try { for (let i = 0; i < 3; i++) actualizar(j, 0.03); /* (que Thor ya esté) */ L = j.zona.id === 'a1_paramo' ? await Entrada3D.arma(m3.M, j, RAIZ) : new Fogata3D(m3.M, j, hogar(j)); espera = true; t0 = 0; alfa = 0; velo = 0; pide(j.idi === 1 ? 'en' : 'es'); pide((j.idi === 1 ? 'en' : 'es') + '_g'); L.suena = (q, f) => { if (q === 'trueno') ef('trueno', { vol: 0.5 * f, tono: 0.8, dist: 14 }); else if (q === 'rayo') { ef('trueno', { vol: 1.1, tono: 0.72 }); ef('explosion', { vol: 0.55, tono: 0.55, dist: 10 }); setTimeout(() => ef('jefe_brasa_cae', { vol: 0.5, tono: 0.6 }), 420); } else if (q === 'aguja') ef('explosion', { vol: 0.5, tono: 0.5, dist: 12 }); else if (q === 'portal') ef('portal', { vol: 0.9 }); else if (q === 'paso') { ef('paso', { vol: 0.9 }); } else if (q === 'prende') { ef('golpe_metal', { vol: 0.5, tono: 0.7 }); ef('fuego_lanzar', { vol: 0.8, tono: 0.85 }); ef('campana', { vol: 0.35, tono: 0.6 }); } }; } catch (e) { console.warn('sin llegada', e); L = null; } }
export const llegando = () => !!L;
/** ¿Está puesta la portada, esperando el toque? (main.ts le dibuja el cursor: sin él los botones se tocaban a ciegas) */
export const enPortada = () => !!L && espera;
/** Lo que la portada sabe de tus partidas (lo pone main.ts): lo que lleva esta y qué hacen sus dos botones. Sin resumen no sale nada (la primera visita). `__portadaSinPartidas` la deja como antes. */
export const partidas3d: { resumen: [string, string] | null; nueva: boolean; deCero: (() => void) | null; otra: (() => void) | null } = { resumen: null, nueva: false, deCero: null, otra: null };
let pregunta = false, botones: [number, number, number, number][] = [];
const conPartidas = () => !!partidas3d.resumen && !(globalThis as any).__portadaSinPartidas;
const enBoton = () => botones.some(([x, y, w, h]) => E.x >= x && E.x <= x + w && E.y >= y && E.y <= y + h);
/** El resumen y los botones de la portada, y la pregunta antes de empezar de cero. `clic`: el toque de este cuadro. */
function pintaPartidas(en: boolean, k: number, clic: boolean, yEntra: number, tam: number) {
  const l = (v: number) => v / ESCALA, ml = Math.max(16, l(Math.max(SEGURO.l, E.tactil ? 30 : 0))), mr = Math.max(16, l(Math.max(SEGURO.r, E.tactil ? 30 : 0))), mb = Math.max(14, l(SEGURO.b + (E.tactil ? 8 : 0))), bh = Math.max(E.tactil ? l(44) : 30, H * 0.052), bw = Math.min(W * 0.25, Math.max(170, H * 0.36)), tb = E.tactil ? Math.max(15, l(12.5)) : Math.max(11, Math.min(17, H * 0.0235)), T2 = (a: string, b: string) => (en ? b : a);
  const pon = (s: string, x: number, y: number, w: number, tono: string, id: string) => { botones.push([x, y, w, bh]); const antes = E.clicIzq; E.clicIzq = clic; const si = boton(s, x, y, w, bh, { gotico: true, tono: tono as any, tam: tb, id }); E.clicIzq = antes; if (si) ef('click', { vol: 0.8 }); return si; };
  botones = []; ctx.save(); ctx.globalAlpha = k;
  if (!pregunta) {
    { /* (una sombra blanda detrás: sobre la hierba clara no se leía) */ const an = Math.min(W * 0.46, H * 0.86), al = tam * 4.6, cx = W / 2, cy = yEntra - tam * 1.2; ctx.save(); ctx.translate(cx, cy); ctx.scale(1, al / an); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, an / 2); g.addColorStop(0, 'rgba(2,2,4,.74)'); g.addColorStop(0.55, 'rgba(2,2,4,.5)'); g.addColorStop(1, 'rgba(2,2,4,0)'); ctx.fillStyle = g; ctx.fillRect(-an / 2, -an / 2, an, an); ctx.restore(); }
    textoGotico(partidas3d.resumen![en ? 1 : 0], W / 2, yEntra - tam * 1.8, Math.max(E.tactil ? l(11.5) : 12, tam * 0.8), { alin: 'center', tono: 'hueso' as any, max: W * 0.8 });
    ctx.globalAlpha = k * (0.66 + 0.34 * Math.sin(t0 * 2.6)); textoGotico(E.tactil ? T2('Toca para entrar', 'Touch to enter') : T2('Clic para entrar', 'Click to enter'), W / 2, yEntra, tam * 1.15, { alin: 'center', tono: 'brasa' as any, brillo: 0.5 }); ctx.globalAlpha = k;
    if (partidas3d.deCero && !partidas3d.nueva && pon(T2('Empezar de cero', 'Start over'), ml, H - mb - bh, bw, 'ceniza', 'acto_de_cero')) pregunta = true;
    if (partidas3d.otra && pon(T2('Otra partida', 'Other save'), W - mr - bw, H - mb - bh, bw, 'ceniza', 'acto_otra')) partidas3d.otra();
  } else {
    ctx.globalAlpha = 0.8 * k; ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = k; const t = Math.max(18, Math.min(40, H * 0.056)), y = H * 0.38;
    textoGotico(T2('¿Empezar el acto de cero?', 'Start the act over?'), W / 2, y, t, { alin: 'center', tono: 'brasa' as any, brillo: 0.5, max: W * 0.86 });
    textoGotico(T2('Tu partida de ahora no se borra.', 'Your current save is not erased.'), W / 2, y + t * 1.35, t * 0.5, { alin: 'center', tono: 'hueso' as any, max: W * 0.86 });
    textoGotico(T2('Queda aparte y vuelves a ella desde esta portada.', 'It stays aside and you can return to it from this screen.'), W / 2, y + t * 2.1, t * 0.5, { alin: 'center', tono: 'hueso' as any, max: W * 0.86 });
    const s = Math.max(12, W * 0.02), yb = y + t * 3.1; if (pon(T2('Sí, de cero', 'Yes, start over'), W / 2 - s / 2 - bw, yb, bw, 'brasa', 'acto_si')) { pregunta = false; partidas3d.deCero?.(); } if (pon(T2('Volver', 'Back'), W / 2 + s / 2, yb, bw, 'ceniza', 'acto_no')) pregunta = false;
  }
  ctx.restore();
}
/** Un cuadro de la llegada. Devuelve falso cuando ya se juega. */
export function pasoLlegada(j: Juego, dt: number): boolean {
  const M = m3.M; if (!L || !M || j.zona !== M.z) { L = null; return false; } const e = L, en = j.idi === 1; t0 += dt; const clic = E.clicIzq || E.clicDer, tecla = pulso('Escape') || pulso(' ') || pulso('Enter'); E.clicIzq = E.clicDer = false; const suyo = espera && conPartidas() && (pregunta || (clic && enBoton())), toco = (clic || tecla) && !suyo; if (tecla && pregunta) pregunta = false;
  if (espera) { alfa += (1 - alfa) * Math.min(1, dt * 1.6); if (toco && t0 > 0.35) { espera = false; e.t = Math.max(e.t, 0.6); ef('campana', { vol: 0.5, tono: 0.5 }); } } else if (toco && e.t > 0.9 && e.t < e.hito.fin - 1.4 && !corta) corta = 0.0001; if (corta > 0) { corta += dt; if (corta > 0.28 && e.t < e.hito.fin - 1.3) e.t = e.hito.fin - 1.3; if (corta > 0.62) corta = 0; }
  if (espera) { const t = e.t; e.paso(dt, j); e.t = Math.min(0.6, t + dt * 0.25); } else e.paso(dt, j);
  const C = M.ultima ?? [(j.heroe.x - j.heroe.y) * 16, (j.heroe.x + j.heroe.y) * 8 - 30]; enMundo(() => { const w = Math.ceil(MW) + 2, h = Math.ceil(MH) + 2, fin = e.acabo, c = fin ? null : e.encuadra(C[0], C[1], w + (w % 2), h + (h % 2)), f = M.dibuja(j, dt, C[0], C[1], MW, MH, false, c); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'copy'; ctx.drawImage(f.img, MW / 2 - f.w / 2 - f.rx, MH / 2 - f.h / 2 - f.ry, f.w, f.h); ctx.restore(); foto = { img: f.img, w: f.w, h: f.h }; });
  // el negro, el cartel y el nombre del lugar
  const fog = e instanceof Fogata3D, vl = fog ? 0.13 : 0.28, neg = Math.max(espera ? 1 - (1 - vl) * alfa : t0 < 0 ? 1 : vl * (1 - ss(0.6, 1.7, e.t)), corta > 0 ? Math.min(1, corta / 0.24) * (1 - ss(0.3, 0.62, corta)) : 0); if (neg > 0.004) { ctx.save(); ctx.globalAlpha = neg; ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  { const k = espera ? alfa : 1 - ss(0.6, 1.5, e.t); if (k > 0.01) { const a = pide(en ? 'en' : 'es'), g = pide((en ? 'en' : 'es') + '_g'), w = Math.min(W * 0.6, H * 1.25), h = w * 586 / 1500, x = W / 2 - w / 2, y = H * 0.36 - h / 2; ctx.save(); ctx.globalAlpha = k; if (a.complete && a.naturalWidth) ctx.drawImage(a, x, y, w, h); if (g.complete && g.naturalWidth) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * (0.42 + 0.3 * Math.sin(t0 * 1.9) + 0.12 * Math.sin(t0 * 7.3)); ctx.drawImage(g, x, y, w, h); } ctx.restore(); const tam = Math.max(13, Math.min(26, H * 0.034)); ctx.save(); ctx.globalAlpha = k; textoGotico(en ? 'Act I in 3D' : 'Acto I en 3D', W / 2, H * 0.36 + h * (fog ? 0.56 : 0.62), tam, { alin: 'center', tono: 'hueso' as any }); if (espera && !conPartidas()) { ctx.globalAlpha = k * (0.62 + 0.38 * Math.sin(t0 * 2.6)); textoGotico(E.tactil ? (en ? 'Touch to enter' : 'Toca para entrar') : en ? 'Click to enter' : 'Clic para entrar', W / 2, H * (fog ? 0.93 : 0.8), tam * 1.15, { alin: 'center', tono: 'brasa' as any, brillo: 0.5 }); } ctx.restore(); if (espera && conPartidas()) pintaPartidas(en, Math.min(1, k * k), clic && t0 > 0.35, H * (fog ? 0.93 : 0.8), tam); } }
  { const N = e.hito.nombre, k = espera ? 0 : ss(N[0], N[1], e.t) * (1 - ss(N[2], N[3], e.t)); if (k > 0.01) { const nz = ZONAS[j.zona.id].nombre, tam = Math.max(22, Math.min(52, H * 0.068)), s = j.zona.id === 'a1_paramo' ? (en ? 'Velmora Moor' : 'El Páramo de Velmora') : nz[en ? 1 : 0], y = H * 0.17; ctx.save(); ctx.globalAlpha = k; const m = medirGotico(s, tam); textoGotico(en ? 'Act I' : 'Acto I', W / 2, y - tam * 1.05, tam * 0.44, { alin: 'center', tono: 'hueso' as any }); textoGotico(s, W / 2, y, tam, { alin: 'center', tono: 'brasa' as any, brillo: 0.6 }); ctx.fillStyle = 'rgba(214,170,110,.55)'; const an = m.w * 0.62 * ss(N[0] + 0.2, N[1] + 0.5, e.t); ctx.fillRect(W / 2 - an / 2, Math.round(y + tam * 0.3), an, Math.max(1, Math.round(H / 540))); ctx.restore(); } }
  if (!espera && e.hito.fin > 6 && e.t > 1 && e.t < e.hito.fin - 1.2) { ctx.save(); ctx.globalAlpha = 0.5 * ss(1, 2.4, e.t); textoGotico(E.tactil ? (en ? 'Touch to skip' : 'Toca para saltar') : en ? 'Click to skip' : 'Clic para saltar', W - 14, H - 14, Math.max(10, H * 0.021), { alin: 'right', tono: 'ceniza' as any }); ctx.restore(); }
  if (e.acabo) { e.tira(); L = null; velo = 1; (j.heroe.d as any).llego3d = 1; /* (la próxima vez, junto al fuego) */ } void ALTO_HUD; void ZM; return true;
}
/** El HUD entra de a poco: encima suyo queda, yéndose, el mundo que ya se veía. */
export function veloHud(dt: number) { if (velo <= 0 || !foto) return; velo -= dt / 0.9; if (velo <= 0) { foto = null; return; } const f = foto, k = ss(0, 1, velo); enMundo(() => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = k; ctx.drawImage(f.img, MW / 2 - f.w / 2, MH / 2 - f.h / 2, f.w, f.h); ctx.restore(); }); }
(globalThis as any).__llegada3d = { estado: () => (L ? { espera, t: L.t } : null), va: (t: number) => { if (L) { espera = false; L.t = t; } }, /** la tarjeta se reinició a mitad de la toma: se pasa directo al juego */ corta: () => { if (L) { try { L.tira(); } catch { /* era del mundo viejo */ } L = null; espera = false; velo = 0; foto = null; } } };
